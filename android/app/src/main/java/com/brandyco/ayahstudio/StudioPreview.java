package com.brandyco.ayahstudio;

import android.content.Context;
import android.graphics.Canvas;
import android.graphics.Color;
import android.graphics.SurfaceTexture;
import android.media.AudioAttributes;
import android.media.MediaPlayer;
import android.media.MediaTimestamp;
import android.os.Handler;
import android.os.HandlerThread;
import android.os.Looper;
import android.view.Choreographer;
import android.view.Surface;
import android.view.TextureView;
import java.io.File;
import org.json.JSONObject;

/**
 * The Studio's preview drawn by the phone (owner 2026-12-24, "make the Studio native … even the backend of it"): the
 * same StudioRender the native export draws with, so preview = export. Drawn on its own thread at the screen's pixel
 * size into a TextureView placed over the page's stage; the recitation plays here too (the same WAV the export takes),
 * and its clock moves the picture. The page keeps the project and the timeline: it sends the reel description after
 * each edit and asks to play, pause and seek; the time comes back about 15 times a second.
 */
final class StudioPreview extends TextureView implements TextureView.SurfaceTextureListener {
    interface Out { void time(float t, boolean playing); void ended(); void failed(String why); void ready(); }

    private final HandlerThread thread = new HandlerThread("studio-preview");
    private final Handler h;
    private Choreographer choreo;
    Out out;
    float dpr = 1;

    // Owned by the render thread
    private Surface surface;
    private int sw, sh;
    private StudioRender render;
    private float duration;
    private MediaPlayer player;
    private volatile boolean playing;
    private boolean dirty = true, tick;
    private float t, startAt; // reel time shown; where play started (no audio: the wall clock)
    private long startNs;
    private long lastReport;

    StudioPreview(Context c) {
        super(c);
        setOpaque(true);
        setSurfaceTextureListener(this);
        thread.start();
        h = new Handler(thread.getLooper());
        h.post(() -> choreo = Choreographer.getInstance());
    }

    // ------------------------------------------------------------------ from the page (any thread)
    /** A new reel description (and recitation): built on the render thread; the old one stays until it is ready. */
    void load(JSONObject spec, File dir, String wav, int widthPx) {
        h.post(() -> {
            try {
                float k = (sw > 0 ? sw : widthPx) / (float) spec.getDouble("W");
                StudioRender r = new StudioRender(spec, dir, Math.max(0.2f, k));
                if (render != null) render.release();
                render = r;
                duration = (float) spec.optDouble("dur", 0);
                if (wav != null) {
                    // A new recitation (an edit moved the audio) while playing: carry on from the same reel time.
                    float cur = now();
                    openAudio(new File(dir, wav));
                    if (playing) { t = cur; startPlay(); }
                }
                dirty = true;
                schedule();
                if (out != null) out.ready();
            } catch (Throwable e) {
                if (out != null) out.failed(String.valueOf(e));
            }
        });
    }

    void play(float from) { h.post(() -> { t = clampT(from); startPlay(); }); }
    void pause() { h.post(() -> { if (playing) { t = now(); stopPlay(); dirty = true; schedule(); report(true); } }); }
    void seek(float to) {
        h.post(() -> {
            t = clampT(to);
            if (playing) startPlay(); else { dirty = true; schedule(); }
        });
    }

    void close() {
        h.post(() -> {
            stopPlay();
            if (player != null) { player.release(); player = null; }
            if (render != null) { render.release(); render = null; }
            if (surface != null) { surface.release(); surface = null; }
            thread.quitSafely();
        });
    }

    // ------------------------------------------------------------------ audio + clock
    private void openAudio(File f) {
        if (player != null) { player.release(); player = null; }
        if (!f.exists()) return;
        try {
            MediaPlayer m = new MediaPlayer();
            m.setAudioAttributes(new AudioAttributes.Builder().setUsage(AudioAttributes.USAGE_MEDIA).setContentType(AudioAttributes.CONTENT_TYPE_SPEECH).build());
            m.setDataSource(f.getPath());
            m.prepare();
            player = m;
        } catch (Exception e) {
            player = null; // the picture still plays on the wall clock
        }
    }

    private float clampT(float x) { return Math.max(0, duration > 0 ? Math.min(x, duration) : x); }

    private void startPlay() {
        playing = true;
        startAt = t;
        startNs = System.nanoTime();
        if (player != null) {
            try {
                player.seekTo(Math.round(t * 1000), MediaPlayer.SEEK_CLOSEST);
                player.start();
            } catch (Exception ignored) {}
        }
        schedule();
    }

    private void stopPlay() {
        playing = false;
        if (player != null) { try { if (player.isPlaying()) player.pause(); } catch (Exception ignored) {} }
    }

    /** Reel time now: the recitation's own clock while it plays (smooth: its timestamp, moved on by the system clock). */
    boolean isPlaying() { return playing; }

    float now() {
        if (!playing) return t;
        if (player != null) {
            try {
                MediaTimestamp ts = player.getTimestamp();
                if (ts != null && ts.getMediaClockRate() > 0) {
                    long us = ts.getAnchorMediaTimeUs() + Math.round((System.nanoTime() - ts.getAnchorSystemNanoTime()) / 1000.0 * ts.getMediaClockRate());
                    return clampT(us / 1e6f);
                }
                return clampT(player.getCurrentPosition() / 1000f);
            } catch (Exception ignored) {}
        }
        return clampT(startAt + (System.nanoTime() - startNs) / 1e9f);
    }

    // ------------------------------------------------------------------ drawing
    private final Choreographer.FrameCallback frame = new Choreographer.FrameCallback() {
        @Override public void doFrame(long ns) {
            tick = false;
            if (playing) {
                t = now();
                if (duration > 0 && t >= duration - 1e-3) { t = duration; stopPlay(); report(true); if (out != null) out.ended(); }
                dirty = true;
            }
            if (dirty) draw();
            report(false);
            if (playing) schedule();
        }
    };

    private void schedule() {
        if (tick || choreo == null) return;
        tick = true;
        choreo.postFrameCallback(frame);
    }

    private void draw() {
        if (surface == null || render == null || sw == 0) return;
        dirty = false;
        float k = sw / render.W;
        try {
            render.prepare(t);
            Canvas c = surface.lockHardwareCanvas();
            try {
                c.drawColor(Color.BLACK);
                c.scale(k, k);
                render.frameStart();
                render.draw(c, t, k);
            } finally {
                surface.unlockCanvasAndPost(c);
            }
        } catch (Throwable e) {
            if (out != null) out.failed(String.valueOf(e));
        }
    }

    private void report(boolean force) {
        long n = System.nanoTime();
        if (!force && (!playing || n - lastReport < 66_000_000L)) return;
        lastReport = n;
        if (out != null) out.time(t, playing);
    }

    // ------------------------------------------------------------------ the view's surface (UI thread)
    @Override public void onSurfaceTextureAvailable(SurfaceTexture st, int w, int hh) {
        Surface s = new Surface(st);
        h.post(() -> { surface = s; sw = w; sh = hh; dirty = true; schedule(); });
    }
    @Override public void onSurfaceTextureSizeChanged(SurfaceTexture st, int w, int hh) {
        h.post(() -> { sw = w; sh = hh; dirty = true; schedule(); });
    }
    @Override public boolean onSurfaceTextureDestroyed(SurfaceTexture st) {
        final Object lock = new Object();
        final boolean[] done = { false };
        h.post(() -> {
            if (surface != null) { surface.release(); surface = null; }
            synchronized (lock) { done[0] = true; lock.notifyAll(); }
        });
        synchronized (lock) { long end = System.currentTimeMillis() + 500; while (!done[0] && System.currentTimeMillis() < end) { try { lock.wait(50); } catch (InterruptedException e) { break; } } }
        return true;
    }
    @Override public void onSurfaceTextureUpdated(SurfaceTexture st) {}
}
