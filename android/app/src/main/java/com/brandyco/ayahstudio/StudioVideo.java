package com.brandyco.ayahstudio;

import android.graphics.Bitmap;
import android.graphics.ColorSpace;
import android.graphics.ImageFormat;
import android.hardware.HardwareBuffer;
import android.media.Image;
import android.media.ImageReader;
import android.media.MediaCodec;
import android.media.MediaExtractor;
import android.media.MediaFormat;
import android.os.Handler;
import android.os.HandlerThread;
import java.io.File;
import java.nio.ByteBuffer;
import java.util.ArrayDeque;
import java.util.concurrent.LinkedBlockingQueue;
import java.util.concurrent.TimeUnit;

/**
 * A background video's frames, exactly at the time asked (scenes.ts videoTime): decoded by the phone's video decoder
 * into GPU buffers that are drawn as hardware bitmaps (no copy through memory). Frames are asked in order while
 * exporting; a jump back (a loop) or far ahead seeks to the key frame before and decodes forward.
 * Never any sound (rule 3): only the video track is read.
 */
final class StudioVideo {
    final float duration;
    final int width, height, rotation;
    private final MediaExtractor ex = new MediaExtractor();
    private MediaCodec codec;
    private ImageReader reader;
    private final HandlerThread thread = new HandlerThread("studio-video");
    private final LinkedBlockingQueue<Image> arrived = new LinkedBlockingQueue<>();
    private final ArrayDeque<Image> held = new ArrayDeque<>();
    private Bitmap frame;
    private long framePts = Long.MIN_VALUE;
    private long frameUs = 33_333;
    private boolean inEos, outEos;
    private final MediaCodec.BufferInfo info = new MediaCodec.BufferInfo();

    StudioVideo(File f) throws Exception {
        ex.setDataSource(f.getPath());
        int track = -1;
        MediaFormat fmt = null;
        for (int i = 0; i < ex.getTrackCount(); i++) {
            MediaFormat m = ex.getTrackFormat(i);
            String mime = m.getString(MediaFormat.KEY_MIME);
            if (mime != null && mime.startsWith("video/")) { track = i; fmt = m; break; }
        }
        if (track < 0) throw new Exception("no video track");
        ex.selectTrack(track);
        width = fmt.getInteger(MediaFormat.KEY_WIDTH);
        height = fmt.getInteger(MediaFormat.KEY_HEIGHT);
        rotation = fmt.containsKey(MediaFormat.KEY_ROTATION) ? fmt.getInteger(MediaFormat.KEY_ROTATION) : 0;
        duration = fmt.containsKey(MediaFormat.KEY_DURATION) ? fmt.getLong(MediaFormat.KEY_DURATION) / 1e6f : 0;
        if (fmt.containsKey(MediaFormat.KEY_FRAME_RATE)) {
            try { frameUs = Math.round(1e6 / fmt.getInteger(MediaFormat.KEY_FRAME_RATE)); } catch (Exception ignored) {}
        }
        thread.start();
        reader = ImageReader.newInstance(width, height, ImageFormat.PRIVATE, 5, HardwareBuffer.USAGE_GPU_SAMPLED_IMAGE);
        reader.setOnImageAvailableListener((r) -> {
            Image im = r.acquireNextImage();
            if (im != null) arrived.offer(im);
        }, new Handler(thread.getLooper()));
        codec = MediaCodec.createDecoderByType(fmt.getString(MediaFormat.KEY_MIME));
        codec.configure(fmt, reader.getSurface(), null, 0);
        codec.start();
    }

    /** The frame for the last seek (a hardware bitmap; valid until the frame after next is decoded). */
    Bitmap frame() { return frame; }

    /** Decodes up to video time `sec` (the last frame at or before it). Blocks until the frame is there. */
    void seek(float sec) {
        long target = Math.max(0, Math.round(sec * 1e6));
        if (frame != null && target >= framePts && target < framePts + frameUs) return;
        try {
            if (frame == null || target < framePts || target > framePts + 2_000_000) {
                ex.seekTo(target, MediaExtractor.SEEK_TO_PREVIOUS_SYNC);
                codec.flush();
                inEos = outEos = false;
            }
            long deadline = System.nanoTime() + 3_000_000_000L;
            while (!outEos && System.nanoTime() < deadline) {
                if (!inEos) {
                    int i = codec.dequeueInputBuffer(2000);
                    if (i >= 0) {
                        ByteBuffer b = codec.getInputBuffer(i);
                        int n = ex.readSampleData(b, 0);
                        if (n < 0) { codec.queueInputBuffer(i, 0, 0, 0, MediaCodec.BUFFER_FLAG_END_OF_STREAM); inEos = true; }
                        else { codec.queueInputBuffer(i, 0, n, ex.getSampleTime(), 0); ex.advance(); }
                    }
                }
                int o = codec.dequeueOutputBuffer(info, 2000);
                if (o < 0) continue;
                boolean eos = (info.flags & MediaCodec.BUFFER_FLAG_END_OF_STREAM) != 0;
                long pts = info.presentationTimeUs;
                boolean show = info.size > 0 && (pts + frameUs > target || eos);
                codec.releaseOutputBuffer(o, show);
                if (show) {
                    Image im = arrived.poll(500, TimeUnit.MILLISECONDS);
                    if (im != null) take(im, pts);
                    if (pts + frameUs > target) return;
                }
                if (eos) { outEos = true; return; }
            }
        } catch (Exception e) {
            // Keep the last good frame.
        }
    }

    private void take(Image im, long pts) {
        HardwareBuffer hb = im.getHardwareBuffer();
        Bitmap b = hb != null ? Bitmap.wrapHardwareBuffer(hb, ColorSpace.get(ColorSpace.Named.SRGB)) : null;
        if (hb != null) hb.close();
        if (b == null) { im.close(); return; }
        frame = b;
        framePts = pts;
        held.addLast(im);
        // The encoder may still be drawing the frame before: keep two, close older ones.
        while (held.size() > 2) held.removeFirst().close();
    }

    void release() {
        try { codec.stop(); } catch (Exception ignored) {}
        try { codec.release(); } catch (Exception ignored) {}
        for (Image im : held) im.close();
        held.clear();
        Image im;
        while ((im = arrived.poll()) != null) im.close();
        try { reader.close(); } catch (Exception ignored) {}
        ex.release();
        thread.quitSafely();
    }
}
