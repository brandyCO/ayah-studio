package com.brandyco.ayahstudio;

import android.content.Context;
import android.graphics.Canvas;
import android.graphics.Paint;
import android.graphics.PixelFormat;
import android.graphics.PorterDuff;
import android.graphics.RectF;
import android.os.Build;
import android.os.Handler;
import android.os.HandlerThread;
import android.os.Process;
import android.os.SystemClock;
import android.util.Log;
import android.view.Choreographer;
import android.view.SurfaceHolder;
import android.view.SurfaceView;
import android.view.animation.OvershootInterpolator;

import org.json.JSONObject;

/**
 * The live opening drawn on its own thread (Marwan 2026-12-02: "opening animation not always smooth"). StageOpening
 * used to play on a StageView, whose frames are drawn by the main thread, and the main thread is the busiest part of
 * the phone exactly while the app starts (the web view, the plugins, the first screen). Here a surface of its own is
 * drawn by a thread that does nothing else, at the display's own beat (a Choreographer on that thread): the pop, the
 * salam, the breathing and "ayah studio" rising in all run there, so the app starting can never make him stutter.
 * Leaving: he and the word fade out on that thread while the cover under them fades on the main one.
 */
final class OpeningSurface extends SurfaceView implements SurfaceHolder.Callback, Choreographer.FrameCallback {
    private final StageOpening pack;
    private final StageBendy fig;
    private final float ox, oy, s;
    private final HandlerThread thread = new HandlerThread("opening-draw", Process.THREAD_PRIORITY_DISPLAY);
    private final Handler handler;
    private final Object lock = new Object();
    private final OvershootInterpolator pop = new OvershootInterpolator(1.3f), rise = new OvershootInterpolator(1.4f);
    private final Paint wordPaint = new Paint(Paint.FILTER_BITMAP_FLAG | Paint.ANTI_ALIAS_FLAG);
    private final RectF wordRect = new RectF();
    private boolean alive, greeted, failed;
    private long t0;
    private volatile long leaveAt;
    private volatile Runnable gone;

    OpeningSurface(Context c, StageOpening p, StageView lib, float ox, float oy, float s) {
        super(c);
        pack = p;
        this.ox = ox; this.oy = oy; this.s = s;
        fig = new StageBendy(lib, p.scope, p.rig, p.feel, false, p.hold, 0);
        setZOrderOnTop(true);
        getHolder().setFormat(PixelFormat.TRANSLUCENT);
        getHolder().addCallback(this);
        thread.start();
        handler = new Handler(thread.getLooper());
    }

    /** Fades him and the word out over `ms` on the drawing thread; `done` runs on the main thread once he is gone. */
    void leave(long ms, Runnable done) {
        gone = done;
        handler.post(() -> {
            long now = SystemClock.uptimeMillis();
            // He fades as one picture (drawn into a layer below): fading each part on its own let the body go before
            // the eyes and mouth, which floated for a moment (Marwan 5 Dec).
            leaveAt = now;
        });
    }

    @Override public void surfaceCreated(SurfaceHolder holder) {
        handler.post(() -> {
            synchronized (lock) { alive = true; }
            if (t0 == 0) {
                t0 = SystemClock.uptimeMillis();
                fig.show(ox, oy, 200 * s, 0, 0, 0, t0);
                try { fig.act("face", new JSONObject().put("key", "happy").put("ms", 1e9), t0); } catch (Exception ignored) { }
            }
            Choreographer.getInstance().postFrameCallback(this);
        });
    }
    @Override public void surfaceChanged(SurfaceHolder holder, int format, int width, int height) { }
    @Override public void surfaceDestroyed(SurfaceHolder holder) {
        // Waits for a frame being drawn: the surface may not be touched once this returns.
        synchronized (lock) { alive = false; }
    }

    /** Stops the thread once the view is gone. */
    void end() {
        synchronized (lock) { alive = false; }
        thread.quitSafely();
    }

    @Override public void doFrame(long nanos) {
        long now = SystemClock.uptimeMillis();
        boolean more;
        synchronized (lock) {
            if (!alive || failed) return;
            more = draw(now);
        }
        if (more) Choreographer.getInstance().postFrameCallback(this);
        else { Runnable r = gone; gone = null; if (r != null) post(r); }
    }

    private boolean draw(long now) {
        SurfaceHolder h = getHolder();
        Canvas c;
        try { c = Build.VERSION.SDK_INT >= 26 ? h.lockHardwareCanvas() : h.lockCanvas(); }
        catch (Exception e) { Log.w("AyahOpening", "surface", e); failed = true; return false; }
        if (c == null) return true;
        boolean more = true;
        try {
            c.drawColor(0, PorterDuff.Mode.CLEAR);
            float t = now - t0;
            // The salam once he has popped up, then happy again with the hand still on the heart.
            if (!greeted && t >= StageOpening.GREET_AT * 1000) {
                greeted = true;
                try {
                    fig.act("play", new JSONObject().put("key", "greet"), now);
                    fig.act("face", new JSONObject().put("key", "happy").put("ms", 1e9), now);
                } catch (Exception ignored) { }
            }
            // The pop: up out of his place with a little overshoot, from his feet.
            float k = t < 20 ? 0.01f : Math.max(0.01f, pop.getInterpolation(Math.min(1f, (t - 20) / 240f)));
            long lv = leaveAt;
            float fa = lv == 0 ? 1f : Math.max(0f, 1f - (now - lv) / 250f);
            int sc = fa < 1f ? c.saveLayerAlpha(null, Math.round(255 * fa)) : c.save();
            c.scale(k, k, ox + 100 * s, oy + 250 * s);
            if (fa > 0f) fig.draw(c, now);
            c.restoreToCount(sc);
            // "ayah studio" rises in under him (and leaves with him).
            StageBendy.Part w = pack.word;
            if (w != null && w.bm != null && t > 200) {
                float q = Math.min(1f, (t - 200) / 280f), e = rise.getInterpolation(q);
                float a = Math.min(1f, q * 1.6f);
                long la = leaveAt;
                if (la != 0) a *= Math.max(0f, 1f - (now - la) / 250f);
                float ws = 0.9f + 0.1f * e, cx = ox + (w.x + w.w / 2f) * s, cy = oy + (w.y + w.h / 2f) * s + 10 * s * (1 - e);
                float hw = w.w * s * ws / 2f, hh = w.h * s * ws / 2f;
                wordRect.set(cx - hw, cy - hh, cx + hw, cy + hh);
                wordPaint.setAlpha(Math.round(255 * a));
                c.drawBitmap(w.bm, null, wordRect, wordPaint);
            }
            long la = leaveAt;
            if (la != 0 && now - la > 260) more = false;
        } catch (Exception | OutOfMemoryError e) {
            Log.w("AyahOpening", "opening frame", e);
            failed = true; more = false;
        } finally {
            try { h.unlockCanvasAndPost(c); } catch (Exception ignored) { }
        }
        return more;
    }
}
