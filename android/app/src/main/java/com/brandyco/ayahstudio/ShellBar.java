package com.brandyco.ayahstudio;

import android.content.Context;
import android.graphics.Bitmap;
import android.graphics.Canvas;
import android.graphics.Paint;
import android.graphics.RectF;
import android.view.MotionEvent;
import android.view.View;
import android.view.animation.AnimationUtils;

/**
 * The native tab bar (src/native/shellBar.ts; going native, phase 3): the page's own bar drawn from its pictures at
 * the bottom of the page, pressed, hopping and sliding on Android's animation clock. It takes a touch only on a
 * button (everything else goes through to the page), and a tap clicks the page's button (event `barTap`).
 */
public class ShellBar extends View {
    interface Tap { void tap(int i); }

    static final class Item { float x, y, w, h, hy; Bitmap off, on; String label; }

    private Item[] items = new Item[0];
    private Bitmap bg;
    private float bw, bh, by, dpr = 1;
    private boolean reduce;
    private int active = -1, pressed = -1;
    private boolean hidden, shown;
    // Animation clocks (ms): slide, press per button, hop.
    private long slideAt; private float slideFrom, slide; // slide: 0 shown … 1 put away
    private final long[] pressAt = new long[8];
    private final float[] pressFrom = new float[8], press = new float[8];
    private final boolean[] down = new boolean[8];
    private long hopAt; private int hopI = -1;
    private final Paint paint = new Paint(Paint.FILTER_BITMAP_FLAG);
    private final RectF dst = new RectF();
    Tap onTap;

    public ShellBar(Context c) {
        super(c);
        setImportantForAccessibility(IMPORTANT_FOR_ACCESSIBILITY_NO);
        setWillNotDraw(false);
    }

    private static long now() { return AnimationUtils.currentAnimationTimeMillis(); }

    void set(Bitmap bg, Item[] items, float w, float h, float y, float dpr, boolean reduce) {
        if (this.bg != null && this.bg != bg) this.bg.recycle();
        for (Item it : this.items) { if (it.off != null) it.off.recycle(); if (it.on != null) it.on.recycle(); }
        this.bg = bg; this.items = items; bw = w; bh = h; by = y; this.dpr = dpr; this.reduce = reduce;
        shown = true;
        invalidate();
    }

    void state(int active, boolean hidden, boolean hop) {
        long t = now();
        if (hidden != this.hidden) { slideFrom = slide; slideAt = t; this.hidden = hidden; }
        if (hop && active >= 0 && active != this.active && !reduce) { hopI = active; hopAt = t; }
        this.active = active;
        shown = true;
        setVisibility(VISIBLE);
        postInvalidateOnAnimation();
    }

    void off() { shown = false; pressed = -1; setVisibility(GONE); }

    /** Shown with its pictures (StagePlugin.barCheck); `away()`: slid out of sight (the mushaf put it away). */
    boolean drawsNow() { return shown && bg != null && getVisibility() == VISIBLE; }
    boolean away() { return hidden; }
    /** The bar's band in this view, px. */
    float bandTop() { return by * dpr; }
    float bandH() { return bh * dpr; }

    private static float clamp(float v) { return v < 0 ? 0 : v > 1 ? 1 : v; }
    private static float easeOut(float t) { float q = 1 - clamp(t); return 1 - q * q * q; }
    /** The app's --ease-spring: a quick rise past the end and back. */
    private static float spring(float t) { t = clamp(t); return (float) (1 - Math.exp(-6 * t) * Math.cos(9.5 * t)); }

    @Override protected void onDraw(Canvas c) {
        if (!shown || bg == null) return;
        long t = now();
        boolean more = false;
        // Slide (styles.css `.tabbar` transition: .2s ease).
        float target = hidden ? 1 : 0;
        float st = clamp((t - slideAt) / 200f);
        slide = slideFrom + (target - slideFrom) * easeOut(st);
        if (st < 1) more = true;
        float top = by * dpr + slide * (bh + 48) * dpr;
        // Still fully away on the first frame of coming back up (the frame's clock can be at or before the moment
        // state() was called): ask for the next frame anyway, or the bar stayed away until something else drew it
        // (Marwan 2026-12-07: "the top bar drops down and the main nav doesn't come up").
        if (slide >= 1) { if (more) postInvalidateOnAnimation(); return; }
        dst.set(0, top, bw * dpr, top + bh * dpr);
        c.drawBitmap(bg, null, dst, paint);
        for (int i = 0; i < items.length && i < 8; i++) {
            Item it = items[i];
            Bitmap b = i == active ? it.on : it.off;
            if (b == null) continue;
            // Press: down to .95 in 100 ms, back up on the spring in 200 ms.
            float pt = clamp((t - pressAt[i]) / (down[i] ? 100f : 220f));
            float to = down[i] ? 0.12f : 0; // a chunky press (owner 2026-12-02, Duolingo-style bar)
            press[i] = pressFrom[i] + (to - pressFrom[i]) * (down[i] ? easeOut(pt) : spring(pt));
            if (pt < 1) more = true;
            float sx = 1 - press[i], sy = 1 - press[i], ty = 0;
            // The hop (styles.css tab-hop, .5 s): squashed tall, up 7 px, wide and low, settle.
            if (i == hopI) {
                float k = (t - hopAt) / 500f;
                if (k < 1) {
                    more = true;
                    float hx, hyy, hty;
                    if (k < 0.35f) { float u = easeOut(k / 0.35f); hx = 0.8f + 0.2f * u; hyy = 1.15f - 0.15f * u; hty = -7 * u; }
                    else if (k < 0.6f) { float u = easeOut((k - 0.35f) / 0.25f); hx = 1 + 0.12f * u; hyy = 1 - 0.12f * u; hty = -7 * (1 - u); }
                    else { float u = spring((k - 0.6f) / 0.4f); hx = 1.12f - 0.12f * u; hyy = 0.88f + 0.12f * u; hty = 0; }
                    sx *= hx; sy *= hyy; ty = hty;
                } else hopI = -1;
            }
            float l = it.x * dpr, tp = top + it.y * dpr, w = it.w * dpr, h = it.h * dpr;
            c.save();
            c.translate(0, ty * dpr);
            c.scale(sx, sy, l + w / 2, tp + h); // about the bottom middle, like the page's transform-origin
            dst.set(l, tp, l + w, tp + h);
            c.drawBitmap(b, null, dst, paint);
            c.restore();
        }
        if (more) postInvalidateOnAnimation();
    }

    private int hit(float x, float y) {
        if (!shown || hidden || slide > 0.01f) return -1;
        float top = by * dpr;
        for (int i = 0; i < items.length && i < 8; i++) {
            Item it = items[i];
            float l = it.x * dpr, t = top + (it.y + it.hy) * dpr, r = l + it.w * dpr, b = top + (it.y + it.h) * dpr;
            if (x >= l && x < r && y >= t && y < b) return i;
        }
        return -1;
    }

    private void pressTo(int i, boolean on) {
        if (i < 0 || i >= 8 || down[i] == on) return;
        pressFrom[i] = press[i]; pressAt[i] = now(); down[i] = on;
        postInvalidateOnAnimation();
    }

    @Override public boolean onTouchEvent(MotionEvent e) {
        switch (e.getActionMasked()) {
            case MotionEvent.ACTION_DOWN: {
                int i = hit(e.getX(), e.getY());
                if (i < 0) return false; // not a button: the page takes it
                pressed = i; pressTo(i, true);
                return true;
            }
            case MotionEvent.ACTION_MOVE: {
                if (pressed >= 0) pressTo(pressed, hit(e.getX(), e.getY()) == pressed);
                return pressed >= 0;
            }
            case MotionEvent.ACTION_UP: {
                int i = pressed; pressed = -1;
                if (i < 0) return false;
                pressTo(i, false);
                if (hit(e.getX(), e.getY()) == i) {
                    if (onTap != null) onTap.tap(i);
                }
                return true;
            }
            case MotionEvent.ACTION_CANCEL:
                if (pressed >= 0) pressTo(pressed, false);
                pressed = -1;
                return true;
            default: return pressed >= 0;
        }
    }
}
