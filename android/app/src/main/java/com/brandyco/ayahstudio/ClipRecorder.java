package com.brandyco.ayahstudio;

import android.annotation.SuppressLint;
import android.media.AudioFormat;
import android.media.AudioRecord;
import android.media.MediaCodec;
import android.media.MediaFormat;
import android.media.MediaMuxer;
import android.media.MediaRecorder;
import android.os.ParcelFileDescriptor;
import android.system.Os;
import android.system.OsConstants;
import android.util.Base64;

import java.io.File;
import java.io.FileDescriptor;
import java.io.FileInputStream;
import java.nio.ByteBuffer;
import java.nio.ByteOrder;

/**
 * Recite mode's whole-ayah clips (Android 13+): Android lets one app capture the microphone at a time, so while the
 * reciter has opted in the app records itself (16 kHz mono) into a 60 s ring and hands the same sound to the speech
 * recogniser through a pipe (RecognizerIntent.EXTRA_AUDIO_SOURCE). The pipe is non-blocking: a recogniser that stops
 * reading never holds the recording up. A clip is cut on the recorder's own clock (ms since it started) and encoded
 * to Ogg Opus (~2 KB a second) off the main thread. Nothing is written anywhere but a temp file that is deleted.
 */
final class ClipRecorder {
    static final int RATE = 16000;
    private static final int RING = RATE * 60;
    private final short[] ring = new short[RING];
    private long total = 0; // samples recorded so far (the clock)
    private AudioRecord rec;
    private Thread thread;
    private volatile boolean running;
    private FileDescriptor pipeOut; // write end of the current utterance's pipe
    private ParcelFileDescriptor pipeOutPfd, pipeInPfd;
    private final Object lock = new Object();
    private long pipeEnd = -1; // the clock when the last pipe closed: the next one starts there (no word lost in a restart)

    @SuppressLint("MissingPermission") // only started once RECORD_AUDIO is granted (SpeechPlugin)
    boolean start() {
        if (running) return true;
        int min = AudioRecord.getMinBufferSize(RATE, AudioFormat.CHANNEL_IN_MONO, AudioFormat.ENCODING_PCM_16BIT);
        if (min <= 0) return false;
        try {
            rec = new AudioRecord(MediaRecorder.AudioSource.VOICE_RECOGNITION, RATE, AudioFormat.CHANNEL_IN_MONO,
                AudioFormat.ENCODING_PCM_16BIT, Math.max(min, RATE));
            if (rec.getState() != AudioRecord.STATE_INITIALIZED) { rec.release(); rec = null; return false; }
            rec.startRecording();
        } catch (Exception e) { if (rec != null) rec.release(); rec = null; return false; }
        running = true;
        thread = new Thread(this::loop, "recite-rec");
        thread.start();
        return true;
    }

    private void loop() {
        short[] buf = new short[320]; // 20 ms
        byte[] bytes = new byte[640];
        while (running) {
            int n = rec.read(buf, 0, buf.length);
            if (n <= 0) { if (n < 0) break; continue; }
            FileDescriptor out;
            synchronized (lock) {
                for (int i = 0; i < n; i++) ring[(int) ((total + i) % RING)] = buf[i];
                total += n;
                out = pipeOut;
            }
            if (out != null) {
                for (int i = 0; i < n; i++) { bytes[2 * i] = (byte) buf[i]; bytes[2 * i + 1] = (byte) (buf[i] >> 8); }
                try { Os.write(out, bytes, 0, 2 * n); } catch (Exception ignored) { /* full (EAGAIN) or closed: drop */ }
            }
        }
    }

    long nowMs() { synchronized (lock) { return total * 1000 / RATE; } }
    boolean on() { return running; }

    /** A fresh pipe for the next utterance; returns the read end for the recogniser (null: could not). */
    ParcelFileDescriptor newPipe() {
        closePipe();
        try {
            ParcelFileDescriptor[] p = ParcelFileDescriptor.createPipe();
            FileDescriptor w = p[1].getFileDescriptor();
            Os.fcntlInt(w, OsConstants.F_SETFL, Os.fcntlInt(w, OsConstants.F_GETFL, 0) | OsConstants.O_NONBLOCK);
            synchronized (lock) {
                // what was said while the recogniser restarted (≤ 1.5 s, the pipe holds 64 KB) goes in first
                long from = pipeEnd < 0 ? total : Math.max(pipeEnd, Math.max(total - RATE * 3 / 2, total - RING + 1));
                int n = (int) (total - from);
                if (n > 0) {
                    byte[] b = new byte[2 * n];
                    for (int i = 0; i < n; i++) { short v = ring[(int) ((from + i) % RING)]; b[2 * i] = (byte) v; b[2 * i + 1] = (byte) (v >> 8); }
                    try { Os.write(w, b, 0, b.length); } catch (Exception ignored) { }
                }
                pipeOut = w; pipeOutPfd = p[1]; pipeInPfd = p[0];
            }
            return p[0];
        } catch (Exception e) { return null; }
    }

    void closePipe() {
        ParcelFileDescriptor a, b;
        synchronized (lock) { a = pipeOutPfd; b = pipeInPfd; if (a != null) pipeEnd = total; pipeOut = null; pipeOutPfd = null; pipeInPfd = null; }
        try { if (a != null) a.close(); } catch (Exception ignored) { }
        try { if (b != null) b.close(); } catch (Exception ignored) { }
    }

    void stop() {
        running = false;
        closePipe();
        try { if (thread != null) thread.join(300); } catch (InterruptedException ignored) { }
        try { if (rec != null) { rec.stop(); rec.release(); } } catch (Exception ignored) { }
        rec = null; thread = null;
        synchronized (lock) { total = 0; pipeEnd = -1; }
    }

    /** The samples between two clock times (clamped to what the ring still holds); null if none. */
    short[] slice(long fromMs, long toMs) {
        synchronized (lock) {
            long a = Math.max(Math.max(0, total - RING + RATE / 10), fromMs * RATE / 1000), b = Math.min(total, toMs * RATE / 1000);
            if (b - a < RATE / 4) return null;
            short[] s = new short[(int) (b - a)];
            for (int i = 0; i < s.length; i++) s[i] = ring[(int) ((a + i) % RING)];
            return s;
        }
    }

    /** Ogg Opus, base64; null if the phone has no Opus encoder. Runs on the caller's (background) thread. */
    static String opus(short[] pcm, File dir) {
        File f = null;
        MediaCodec enc = null;
        MediaMuxer mux = null;
        try {
            f = File.createTempFile("clip", ".ogg", dir);
            MediaFormat fmt = MediaFormat.createAudioFormat(MediaFormat.MIMETYPE_AUDIO_OPUS, RATE, 1);
            fmt.setInteger(MediaFormat.KEY_BIT_RATE, 16000);
            enc = MediaCodec.createEncoderByType(MediaFormat.MIMETYPE_AUDIO_OPUS);
            enc.configure(fmt, null, null, MediaCodec.CONFIGURE_FLAG_ENCODE);
            enc.start();
            mux = new MediaMuxer(f.getAbsolutePath(), MediaMuxer.OutputFormat.MUXER_OUTPUT_OGG);
            MediaCodec.BufferInfo info = new MediaCodec.BufferInfo();
            int track = -1, pos = 0;
            boolean inDone = false, started = false;
            final int CHUNK = 320;
            for (int guard = 0; guard < 100000; guard++) {
                if (!inDone) {
                    int ii = enc.dequeueInputBuffer(5000);
                    if (ii >= 0) {
                        ByteBuffer in = enc.getInputBuffer(ii);
                        int n = Math.min(CHUNK, pcm.length - pos);
                        if (in != null && n > 0) {
                            in.clear();
                            in.order(ByteOrder.LITTLE_ENDIAN);
                            for (int i = 0; i < n; i++) in.putShort(pcm[pos + i]);
                            enc.queueInputBuffer(ii, 0, n * 2, (long) pos * 1_000_000L / RATE, 0);
                            pos += n;
                        } else {
                            enc.queueInputBuffer(ii, 0, 0, (long) pos * 1_000_000L / RATE, MediaCodec.BUFFER_FLAG_END_OF_STREAM);
                            inDone = true;
                        }
                    }
                }
                int oi = enc.dequeueOutputBuffer(info, 5000);
                if (oi == MediaCodec.INFO_OUTPUT_FORMAT_CHANGED) {
                    track = mux.addTrack(enc.getOutputFormat());
                    mux.start();
                    started = true;
                } else if (oi >= 0) {
                    ByteBuffer out = enc.getOutputBuffer(oi);
                    boolean config = (info.flags & MediaCodec.BUFFER_FLAG_CODEC_CONFIG) != 0;
                    if (started && !config && info.size > 0 && out != null) {
                        out.position(info.offset); out.limit(info.offset + info.size);
                        mux.writeSampleData(track, out, info);
                    }
                    enc.releaseOutputBuffer(oi, false);
                    if ((info.flags & MediaCodec.BUFFER_FLAG_END_OF_STREAM) != 0) break;
                }
            }
            if (!started) return null;
            mux.stop(); mux.release(); mux = null;
            enc.stop(); enc.release(); enc = null;
            byte[] bytes = new byte[(int) f.length()];
            try (FileInputStream is = new FileInputStream(f)) { int off = 0; while (off < bytes.length) { int r = is.read(bytes, off, bytes.length - off); if (r < 0) break; off += r; } }
            return Base64.encodeToString(bytes, Base64.NO_WRAP);
        } catch (Exception e) {
            return null;
        } finally {
            try { if (mux != null) mux.release(); } catch (Exception ignored) { }
            try { if (enc != null) enc.release(); } catch (Exception ignored) { }
            if (f != null) //noinspection ResultOfMethodCallIgnored
                f.delete();
        }
    }
}
