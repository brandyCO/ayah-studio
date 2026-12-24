package com.brandyco.ayahstudio;

import android.graphics.Bitmap;
import android.graphics.Canvas;
import android.graphics.PixelFormat;
import android.media.Image;
import android.media.ImageReader;
import android.media.MediaCodec;
import android.media.MediaCodecInfo;
import android.media.MediaFormat;
import android.media.MediaMuxer;
import android.view.Surface;
import java.io.File;
import java.io.FileOutputStream;
import java.io.RandomAccessFile;
import java.nio.ByteBuffer;
import java.nio.ByteOrder;
import java.util.ArrayList;
import java.util.List;
import java.util.concurrent.atomic.AtomicBoolean;
import org.json.JSONObject;

/**
 * Makes the MP4 on the phone: each frame drawn by StudioRender straight onto the hardware H.264 encoder's input
 * surface (GPU canvas, no copy through memory), the recitation (a 16-bit WAV the Studio hands over) encoded to AAC
 * 128 kbps, both muxed by MediaMuxer. 30 fps, 1080 or 720 on the short side, like src/engine/export.ts.
 */
final class StudioExport {
    interface Progress { void at(float f); }

    static final int FPS = 30;

    static final class Result { File video; File cover; int frames; long ms; }

    static Result run(JSONObject spec, File dir, File wav, File out, int height, float coverAt, AtomicBoolean cancel, Progress progress) throws Exception {
        long t0 = System.currentTimeMillis();
        float W = (float) spec.getDouble("W"), H = (float) spec.getDouble("H");
        float k = (height * 9f / 16f) / Math.min(W, H);
        int ow = even(Math.round(W * k)), oh = even(Math.round(H * k));
        k = ow / W;
        float from = (float) spec.optDouble("from", 0), to = (float) spec.optDouble("to", spec.getDouble("dur"));
        int first = Math.round(from * FPS);
        int frames = (int) Math.ceil(to * FPS) - first;

        StudioRender render = new StudioRender(spec, dir, k);
        Result res = new Result();
        res.video = out;
        res.frames = frames;
        try {
            if (coverAt >= 0) res.cover = cover(render, coverAt, ow, oh, k, new File(out.getParentFile(), out.getName() + ".jpg"));

            // Audio first (small): AAC packets kept in memory, written once the muxer starts.
            final List<Packet> audio = new ArrayList<>();
            final MediaFormat[] audioFmt = new MediaFormat[1];
            if (wav != null && wav.exists()) audioFmt[0] = encodeAudio(wav, from, to, audio, cancel);

            MediaFormat vf = MediaFormat.createVideoFormat(MediaFormat.MIMETYPE_VIDEO_AVC, ow, oh);
            vf.setInteger(MediaFormat.KEY_COLOR_FORMAT, MediaCodecInfo.CodecCapabilities.COLOR_FormatSurface);
            vf.setInteger(MediaFormat.KEY_BIT_RATE, height >= 1920 ? 6_000_000 : 3_500_000);
            vf.setInteger(MediaFormat.KEY_FRAME_RATE, FPS);
            vf.setInteger(MediaFormat.KEY_I_FRAME_INTERVAL, 2);
            vf.setInteger(MediaFormat.KEY_MAX_B_FRAMES, 0); // output order = drawing order, so times can be given here
            MediaCodec enc = MediaCodec.createEncoderByType(MediaFormat.MIMETYPE_VIDEO_AVC);
            enc.configure(vf, null, null, MediaCodec.CONFIGURE_FLAG_ENCODE);
            Surface surface = enc.createInputSurface();
            enc.start();
            final MediaMuxer mux = new MediaMuxer(out.getPath(), MediaMuxer.OutputFormat.MUXER_OUTPUT_MPEG_4);
            final Exception[] failed = new Exception[1];
            Thread drain = new Thread(() -> {
                MediaCodec.BufferInfo bi = new MediaCodec.BufferInfo();
                int vTrack = -1;
                long n = 0;
                try {
                    while (true) {
                        int o = enc.dequeueOutputBuffer(bi, 10_000);
                        if (o == MediaCodec.INFO_OUTPUT_FORMAT_CHANGED) {
                            vTrack = mux.addTrack(enc.getOutputFormat());
                            int aTrack = audioFmt[0] != null ? mux.addTrack(audioFmt[0]) : -1;
                            mux.start();
                            if (aTrack >= 0) for (Packet p : audio) mux.writeSampleData(aTrack, p.data, p.info);
                            audio.clear();
                        } else if (o >= 0) {
                            ByteBuffer b = enc.getOutputBuffer(o);
                            boolean cfg = (bi.flags & MediaCodec.BUFFER_FLAG_CODEC_CONFIG) != 0;
                            if (!cfg && bi.size > 0 && vTrack >= 0) {
                                bi.presentationTimeUs = n++ * 1_000_000L / FPS;
                                mux.writeSampleData(vTrack, b, bi);
                            }
                            enc.releaseOutputBuffer(o, false);
                            if ((bi.flags & MediaCodec.BUFFER_FLAG_END_OF_STREAM) != 0) break;
                        } else if (cancel.get() && o == MediaCodec.INFO_TRY_AGAIN_LATER && n == 0 && vTrack < 0) {
                            // nothing yet; keep waiting until the drawing side stops
                        }
                    }
                } catch (Exception e) {
                    failed[0] = e;
                }
            }, "studio-encode");
            drain.start();
            try {
                for (int i = 0; i < frames; i++) {
                    if (cancel.get()) throw new InterruptedException("cancelled");
                    if (failed[0] != null) throw failed[0];
                    float t = (first + i) / (float) FPS;
                    render.prepare(t);
                    Canvas c = surface.lockHardwareCanvas();
                    try {
                        c.scale(k, k);
                        render.frameStart();
                        render.draw(c, t, k);
                    } finally {
                        surface.unlockCanvasAndPost(c);
                    }
                    if (i % 5 == 0) progress.at(i / (float) frames);
                }
                enc.signalEndOfInputStream();
                drain.join(30_000);
                if (failed[0] != null) throw failed[0];
            } finally {
                if (drain.isAlive()) { try { enc.signalEndOfInputStream(); } catch (Exception ignored) {} drain.join(5_000); }
                try { enc.stop(); } catch (Exception ignored) {}
                enc.release();
                surface.release();
                try { mux.stop(); } catch (Exception ignored) {}
                mux.release();
            }
            progress.at(1);
        } catch (Exception e) {
            out.delete();
            throw e;
        } finally {
            render.release();
        }
        res.ms = System.currentTimeMillis() - t0;
        return res;
    }

    private static int even(int x) { return x % 2 == 0 ? x : x + 1; }

    static final class Packet { ByteBuffer data; MediaCodec.BufferInfo info; }

    /** The cover frame as a JPEG: drawn on the GPU into an image reader, then copied once. */
    static File cover(StudioRender render, float t, int ow, int oh, float k, File out) {
        ImageReader ir = ImageReader.newInstance(ow, oh, PixelFormat.RGBA_8888, 1);
        try {
            render.prepare(t);
            Canvas c = ir.getSurface().lockHardwareCanvas();
            c.scale(k, k);
            render.frameStart();
            render.draw(c, t, k);
            ir.getSurface().unlockCanvasAndPost(c);
            Image im = null;
            for (int i = 0; i < 100 && im == null; i++) { im = ir.acquireLatestImage(); if (im == null) Thread.sleep(10); }
            if (im == null) return null;
            Image.Plane pl = im.getPlanes()[0];
            int stride = pl.getRowStride() / pl.getPixelStride();
            Bitmap b = Bitmap.createBitmap(stride, oh, Bitmap.Config.ARGB_8888);
            b.copyPixelsFromBuffer(pl.getBuffer());
            im.close();
            Bitmap crop = Bitmap.createBitmap(b, 0, 0, ow, oh);
            try (FileOutputStream f = new FileOutputStream(out)) { crop.compress(Bitmap.CompressFormat.JPEG, 92, f); }
            return out;
        } catch (Exception e) {
            return null;
        } finally {
            ir.close();
        }
    }

    /** 16-bit PCM WAV → AAC-LC 128 kbps, only [from, to). */
    static MediaFormat encodeAudio(File wav, float from, float to, List<Packet> outp, AtomicBoolean cancel) throws Exception {
        RandomAccessFile f = new RandomAccessFile(wav, "r");
        try {
            byte[] hdr = new byte[12];
            f.readFully(hdr);
            int rate = 48000, ch = 2, bits = 16;
            long dataAt = -1, dataLen = 0;
            while (f.getFilePointer() + 8 <= f.length()) {
                byte[] h = new byte[8];
                f.readFully(h);
                ByteBuffer bb = ByteBuffer.wrap(h).order(ByteOrder.LITTLE_ENDIAN);
                String id = new String(h, 0, 4, "US-ASCII");
                long len = bb.getInt(4) & 0xffffffffL;
                if (id.equals("fmt ")) {
                    byte[] fm = new byte[(int) len];
                    f.readFully(fm);
                    ByteBuffer m = ByteBuffer.wrap(fm).order(ByteOrder.LITTLE_ENDIAN);
                    ch = m.getShort(2); rate = m.getInt(4); bits = m.getShort(14);
                } else if (id.equals("data")) { dataAt = f.getFilePointer(); dataLen = Math.min(len, f.length() - dataAt); break; }
                else f.seek(f.getFilePointer() + len + (len & 1));
            }
            if (dataAt < 0 || bits != 16) throw new Exception("unsupported audio");
            int frameBytes = ch * 2;
            long start = Math.min(dataLen, (long) Math.floor(from * rate) * frameBytes);
            long end = Math.min(dataLen, (long) Math.ceil(to * rate) * frameBytes);
            f.seek(dataAt + start);
            long left = end - start;

            MediaFormat af = MediaFormat.createAudioFormat(MediaFormat.MIMETYPE_AUDIO_AAC, rate, ch);
            af.setInteger(MediaFormat.KEY_AAC_PROFILE, MediaCodecInfo.CodecProfileLevel.AACObjectLC);
            af.setInteger(MediaFormat.KEY_BIT_RATE, 128_000);
            af.setInteger(MediaFormat.KEY_MAX_INPUT_SIZE, 16384);
            MediaCodec enc = MediaCodec.createEncoderByType(MediaFormat.MIMETYPE_AUDIO_AAC);
            enc.configure(af, null, null, MediaCodec.CONFIGURE_FLAG_ENCODE);
            enc.start();
            MediaFormat outFmt = null;
            MediaCodec.BufferInfo bi = new MediaCodec.BufferInfo();
            long frameIndex = 0;
            boolean inEos = false;
            byte[] buf = new byte[16384];
            try {
                while (true) {
                    if (cancel.get()) throw new InterruptedException("cancelled");
                    if (!inEos) {
                        int i = enc.dequeueInputBuffer(10_000);
                        if (i >= 0) {
                            ByteBuffer ib = enc.getInputBuffer(i);
                            int n = (int) Math.min(Math.min(ib.capacity(), buf.length), left);
                            n -= n % frameBytes;
                            long pts = frameIndex * 1_000_000L / rate;
                            if (n <= 0) { enc.queueInputBuffer(i, 0, 0, pts, MediaCodec.BUFFER_FLAG_END_OF_STREAM); inEos = true; }
                            else {
                                f.readFully(buf, 0, n);
                                ib.clear();
                                ib.put(buf, 0, n);
                                enc.queueInputBuffer(i, 0, n, pts, 0);
                                left -= n;
                                frameIndex += n / frameBytes;
                            }
                        }
                    }
                    int o = enc.dequeueOutputBuffer(bi, 10_000);
                    if (o == MediaCodec.INFO_OUTPUT_FORMAT_CHANGED) outFmt = enc.getOutputFormat();
                    else if (o >= 0) {
                        ByteBuffer ob = enc.getOutputBuffer(o);
                        if ((bi.flags & MediaCodec.BUFFER_FLAG_CODEC_CONFIG) == 0 && bi.size > 0) {
                            Packet p = new Packet();
                            p.data = ByteBuffer.allocateDirect(bi.size);
                            ob.position(bi.offset);
                            ob.limit(bi.offset + bi.size);
                            p.data.put(ob);
                            p.data.flip();
                            p.info = new MediaCodec.BufferInfo();
                            p.info.set(0, bi.size, bi.presentationTimeUs, bi.flags & ~MediaCodec.BUFFER_FLAG_END_OF_STREAM);
                            outp.add(p);
                        }
                        enc.releaseOutputBuffer(o, false);
                        if ((bi.flags & MediaCodec.BUFFER_FLAG_END_OF_STREAM) != 0) break;
                    }
                }
            } finally {
                enc.stop();
                enc.release();
            }
            return outFmt;
        } finally {
            f.close();
        }
    }
}
