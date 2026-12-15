package com.brandyco.ayahstudio;

import android.content.Context;
import android.graphics.Bitmap;
import android.graphics.Canvas;
import android.graphics.Paint;
import android.graphics.PorterDuff;
import android.graphics.PorterDuffColorFilter;
import android.graphics.RectF;
import android.graphics.Region;
import android.os.Build;
import android.view.MotionEvent;
import android.view.View;
import android.view.animation.AnimationUtils;

import java.util.HashMap;
import java.util.Iterator;
import java.util.Map;

/**
 * Native mushaf page turning (src/native/mushafNative.ts; going native, owner 2026-12-02). It lies over the page's
 * window onto the mushaf, hidden until a swipe: AppActivity hands it every touch before the page sees it (peek), and
 * once a finger has clearly moved sideways (10 CSS px, before a long press would select), it takes the swipe — the page
 * gets a cancel, exactly as when a finger slides off — and moves the sheets itself, on Android's own animation clock,
 * whatever the page is busy with. Released past 22 % of the width or flung (0.35 px/ms), it lands on the next page in
 * 140–300 ms carrying the finger's speed (cubic-bezier(.22,.8,.24,1), as the page's own slide) and tells the page
 * (`turn`); otherwise it springs back in 220 ms. It stays over the page until the page says it shows the page landed
 * on, then hides, so the hand-over shows nothing. A finger landing meanwhile is its own (chained flips).
 *
 * What it draws are the page's pictures of its own pages (bench/nmushaf.ts plays the same thing in a browser): the
 * paper (with the sheet's shadow), then, from each word's place, the selection and the recited ayah's tint, the ink,
 * and the recited word in the accent colour (its own ink, tinted). A page with no picture yet is drawn as the page's
 * placeholder (15 soft lines), so a swipe never waits.
 *
 * The reader at rest (native reader, step 3): while the page says nothing moves on it (`rest`) and the phone holds the
 * current page's picture, it stays up and draws that page itself, so a turn lands with no hand-over at all. The page
 * underneath stays laid out exactly the same (its taps, long presses and selection still reach it: this view never
 * takes a touch); whatever the page lays over the pages (`holes`: pills, hints, toasts) is left out of the drawing, so
 * the page's own pixels show there.
 */
public class MushafView extends View {
    static final int PASS = 0, TAKE = 1, CLAIM = 2;

    static final class Pic { Bitmap bm; float[] words = new float[0], bas = new float[0]; float w, h; String sig; MushafPage.Layout L; MushafPage.Face face; }

    interface Out { void turn(int page, int turn); void moving(boolean on); void reciteTap(int key); }

    // From the page (MushafPlugin.arm): CSS px of the web view, converted with dpr.
    boolean on;
    int page = 1, count = 604, jsTurn;
    boolean ready, reduce;
    float vx, vy, vw, vh, gap = 16, dpr = 1; // the pages' window in this view's pixels; gap in CSS px
    int[] play, sel; // [s, a, w] / [s, lo, hi]
    int cPlay, cWord, cSel, cBack = 0xff000000, cSkel = 0x14000000;
    Bitmap paper; float pm, pw, ph;
    boolean rest; float[] holes = new float[0]; // x, y, w, h in this view's pixels
    final Map<Integer, Pic> pics = new HashMap<>();
    Out out;
    /** Recite mode (MushafRecite): while on, this view is up and draws the recitation instead of the page at rest. */
    final MushafRecite recite = new MushafRecite(this);

    // Gesture and animation state.
    private static final int IDLE = 0, WATCH = 1, DRAG = 2, SETTLE = 3, HOLD = 4;
    private int mode = IDLE, cur = 1, turn;
    private float off; // CSS px, + : the finger moved right (the next page comes in from the left)
    private float downX, downY, trackX, trackV; private long downT, trackT; private int pointer = -1;
    private long animT, holdT; private float animFrom, animTo; private int animMs, animTarget;
    private final int[] me = new int[2];
    private static final StageEase SLIDE = new StageEase(0.22f, 0.8f, 0.24f, 1f);

    // The smoothness meter (Mushaf.stat): frames drawn while sheets moved, slow ones (> 20 ms apart), the worst gap.
    private long last; int frames, slow; float worst, ms;

    private final Paint bmp = new Paint(Paint.FILTER_BITMAP_FLAG), paperP = new Paint(Paint.FILTER_BITMAP_FLAG);
    private final Paint tint = new Paint(Paint.FILTER_BITMAP_FLAG);
    private final Paint fill = new Paint(Paint.ANTI_ALIAS_FLAG);
    private final RectF r = new RectF();

    public MushafView(Context c) {
        super(c);
        setImportantForAccessibility(IMPORTANT_FOR_ACCESSIBILITY_NO);
        setWillNotDraw(false);
        setVisibility(INVISIBLE);
    }

    private static long now() { return AnimationUtils.currentAnimationTimeMillis(); }
    private boolean valid(int p) { return p >= 1 && p <= count; }
    boolean idle() { return mode == IDLE; }
    int reciteCur() { return cur; }
    /** Recite mode starts: a sheet still moving lands where it is, then this view stays up for the recitation. */
    void reciteStarts() { if (mode != IDLE && mode != WATCH) { if (mode == SETTLE) land(); hide(); } mode = IDLE; pointer = -1; atRest(); }
    /** Recite mode ends: the page at rest again, or out of the way. */
    void reciteEnds() { recite.off(); atRest(); }
    /** The current or another page's sheet with its ink at `alpha` (the paper stays): Recite mode's words leaving it. */
    void sheetAlpha(Canvas c, int q, int alpha) { bmp.setAlpha(alpha); try { sheet(c, q, vx, vy); } finally { bmp.setAlpha(255); } }

    /** The page at rest is the phone's to draw: nothing moves on it and the phone holds its picture. */
    private boolean restOk() {
        Pic p = pics.get(page);
        return on && rest && ready && paper != null && p != null && p.bm != null && !p.bm.isRecycled() && cur == page && jsTurn >= turn;
    }
    /** Back on screen after the app was left: draw again (or step aside) at once. */
    @Override protected void onWindowVisibilityChanged(int v) {
        super.onWindowVisibilityChanged(v);
        if (v == VISIBLE) { atRest(); if (getVisibility() == VISIBLE) invalidate(); }
    }

    /** At rest: up, drawing the page, or out of the way. */
    private void atRest() {
        if (mode != IDLE && mode != WATCH) return;
        if (recite.on || restOk()) { if (getVisibility() != VISIBLE) setVisibility(VISIBLE); invalidate(); }
        else if (getVisibility() != INVISIBLE) setVisibility(INVISIBLE);
    }

    /** A new state from the page. A page the phone turned to and the page has not taken yet is kept. */
    void armed() {
        if (jsTurn >= turn) {
            if (mode == HOLD && page == cur && ready) hide();
            else if (mode == IDLE || mode == WATCH) cur = page;
        }
        for (Iterator<Map.Entry<Integer, Pic>> it = pics.entrySet().iterator(); it.hasNext(); ) {
            Map.Entry<Integer, Pic> e = it.next();
            int k = e.getKey();
            if (recite.on && k >= recite.from - 1 && k <= recite.to + 1) continue; // the pages being recited stay
            if (Math.abs(k - cur) > 3 && Math.abs(k - page) > 2) { recycle(e.getValue().bm); it.remove(); }
        }
        if (mode != IDLE && mode != WATCH) postInvalidateOnAnimation(); else atRest();
    }

    void putPage(int p, Pic pic) {
        Pic old = pics.put(p, pic);
        if (old != null && old.bm != pic.bm) recycle(old.bm);
        if (recite.on) recite.rebuild();
        if (mode != IDLE && mode != WATCH) postInvalidateOnAnimation(); else atRest();
    }

    void putPaper(Bitmap b, float m, float w, float h, int back) {
        if (paper != null && paper != b) recycle(paper);
        paper = b; pm = m; pw = w; ph = h; cBack = back;
        if (mode != IDLE && mode != WATCH) postInvalidateOnAnimation(); else atRest();
    }

    void clearAll() {
        on = false;
        recite.off();
        hide();
        for (Pic p : pics.values()) recycle(p.bm);
        pics.clear();
        if (paper != null) { recycle(paper); paper = null; }
    }

    private static void recycle(Bitmap b) { if (b != null && !b.isRecycled()) b.recycle(); }

    private void show() {
        if (getVisibility() != VISIBLE) setVisibility(VISIBLE);
        postInvalidateOnAnimation();
    }

    private void hide() {
        boolean was = mode != IDLE && mode != WATCH;
        mode = IDLE; off = 0; pointer = -1;
        last = 0;
        if (was && out != null) out.moving(false);
        if (recite.on || restOk()) invalidate(); else setVisibility(INVISIBLE);
    }

    // ---------- the finger, before the page sees it

    /** Every touch on the window, first (AppActivity.dispatchTouchEvent): PASS to the page, TAKE it, or CLAIM it (the
     *  page gets a cancel, then nothing more of this finger). */
    int peek(MotionEvent e) {
        int a = e.getActionMasked();
        // The activity's events are in window coordinates: into this view's.
        getLocationInWindow(me);
        int pi = a == MotionEvent.ACTION_DOWN || pointer < 0 ? 0 : e.findPointerIndex(pointer);
        if (pi < 0) pi = 0;
        float x = e.getX(pi) - me[0], y = e.getY(pi) - me[1];
        if (recite.on) return recite.peek(e, x, y); // no swiping while reciting
        boolean in = x >= vx && x < vx + vw && y >= vy && y < vy + vh && !inHole(x, y);
        if (a == MotionEvent.ACTION_DOWN) {
            if ((mode == SETTLE || mode == HOLD) && in) {
                // A swipe while a sheet still lands (or the page has not caught up): it lands now, this finger is ours.
                if (mode == SETTLE) land();
                boolean wasIdle = mode == IDLE;
                off = 0; mode = DRAG; startTrack(e, x, y);
                show();
                if (wasIdle && out != null) out.moving(true);
                return TAKE;
            }
            if (mode == SETTLE || mode == HOLD) { pointer = -1; return PASS; } // a tap elsewhere (the bars) while a sheet lands
            if (!on || paper == null || !pics.containsKey(cur) || !in) { mode = IDLE; pointer = -1; return PASS; }
            mode = WATCH; startTrack(e, x, y);
            return PASS;
        }
        if (pointer < 0) return PASS;
        if (a == MotionEvent.ACTION_POINTER_DOWN) {
            if (mode == WATCH) { mode = IDLE; pointer = -1; return PASS; }
            return mode == DRAG ? TAKE : PASS;
        }
        if (a == MotionEvent.ACTION_MOVE) {
            if (e.findPointerIndex(pointer) < 0) return mode == DRAG ? TAKE : PASS;
            float dx = (x - downX) / dpr, dy = (y - downY) / dpr;
            if (mode == WATCH) {
                if (Math.hypot(dx, dy) < 10) return PASS;
                if (on && Math.abs(dx) > Math.abs(dy) && e.getEventTime() - downT < 400) {
                    mode = DRAG; show();
                    if (out != null) out.moving(true);
                    move(e, x, dx);
                    return CLAIM;
                }
                mode = IDLE; pointer = -1;
                return PASS;
            }
            if (mode == DRAG) { move(e, x, dx); return TAKE; }
            return PASS;
        }
        if (a == MotionEvent.ACTION_UP || a == MotionEvent.ACTION_CANCEL || a == MotionEvent.ACTION_POINTER_UP) {
            if (a == MotionEvent.ACTION_POINTER_UP && e.getPointerId(e.getActionIndex()) != pointer) return mode == DRAG ? TAKE : PASS;
            if (mode == WATCH) { mode = IDLE; pointer = -1; return PASS; }
            if (mode != DRAG) { pointer = -1; return PASS; }
            float dx = (x - downX) / dpr;
            release(dx, e.getEventTime() - trackT > 80 ? 0 : trackV, a == MotionEvent.ACTION_CANCEL);
            pointer = -1;
            return TAKE;
        }
        return mode == DRAG ? TAKE : PASS;
    }

    private boolean inHole(float x, float y) {
        float[] h = holes;
        for (int i = 0; i + 3 < h.length; i += 4) if (x >= h[i] && x < h[i] + h[i + 2] && y >= h[i + 1] && y < h[i + 1] + h[i + 3]) return true;
        return false;
    }

    private void startTrack(MotionEvent e, float x, float y) {
        pointer = e.getPointerId(0);
        downX = x; downY = y; downT = e.getEventTime();
        trackX = x; trackT = downT; trackV = 0;
    }

    private void move(MotionEvent e, float x, float dx) {
        long t = e.getEventTime();
        float dt = t - trackT;
        // The finger's speed in CSS px/ms, smoothed as the page's own swipe does (selection.ts).
        if (dt > 0) { trackV = 0.7f * ((x - trackX) / dpr / dt) + 0.3f * trackV; trackX = x; trackT = t; }
        off = valid(cur + (dx > 0 ? 1 : -1)) ? dx : dx * 0.25f; // resistance at the first and last page
        postInvalidateOnAnimation();
    }

    private void release(float dx, float v, boolean cancelled) {
        int dir = dx > 0 ? 1 : -1, target = cur + dir;
        float W = vw / dpr + gap;
        boolean fling = Math.abs(v) > 0.35f && Math.signum(v) == dir;
        mode = SETTLE; animT = now(); animFrom = off;
        if (!cancelled && valid(target) && (Math.abs(dx) > W * 0.22f || fling)) {
            float rest = Math.max(0, W - Math.abs(dx)), sp = Math.abs(v);
            animMs = reduce ? 1 : Math.round(Math.min(300, Math.max(140, sp > 0.3f ? (rest / sp) * 1.6f : 160 + 140 * (rest / W))));
            animTo = dir * W; animTarget = target;
            turn++;
            if (out != null) out.turn(target, turn);
        } else { animMs = reduce ? 1 : 220; animTo = 0; animTarget = cur; }
        postInvalidateOnAnimation();
    }

    private void land() {
        off = 0;
        if (animTarget != cur) { cur = animTarget; mode = HOLD; holdT = now(); if (jsTurn >= turn && page == cur && ready) hide(); }
        else hide();
    }

    // ---------- drawing

    @Override protected void onDraw(Canvas c) {
        try { frame(c); } catch (Throwable t) { MushafPlugin.fail(t); }
    }

    private void frame(Canvas c) {
        if (recite.on) { if (recite.draw(c)) postInvalidateOnAnimation(); return; }
        if (mode == IDLE || mode == WATCH) { if (restOk()) still(c); return; }
        long t = now();
        if (last != 0) { float d = t - last; frames++; ms += d; if (d > 20) slow++; if (d > worst) worst = d; }
        last = t;
        boolean more = mode == DRAG;
        if (mode == SETTLE) {
            float p = Math.min(1, (t - animT) / (float) animMs);
            off = animFrom + (animTo - animFrom) * SLIDE.at(p);
            if (p >= 1) land(); else more = true;
            if (mode == IDLE) return;
        }
        if (mode == HOLD) {
            if (t - holdT > 2500) { hide(); return; } // the page never answered: its own page shows again
            more = true;
        }
        c.save();
        c.clipRect(vx, vy, vx + vw, vy + vh);
        c.drawColor(cBack);
        float W = vw + gap * dpr;
        for (int q : new int[] { cur + 1, cur - 1, cur }) {
            if (!valid(q)) continue;
            float x = vx + (cur - q) * W + off * dpr;
            if (x + vw + 24 * dpr <= vx || x - 24 * dpr >= vx + vw) continue;
            sheet(c, q, x, vy);
        }
        c.restore();
        if (more) postInvalidateOnAnimation(); else last = 0;
    }

    /** The page at rest, with the page's own overlays left showing through. */
    private void still(Canvas c) {
        c.save();
        c.clipRect(vx, vy, vx + vw, vy + vh);
        float[] h = holes;
        for (int i = 0; i + 3 < h.length; i += 4) {
            if (Build.VERSION.SDK_INT >= 26) c.clipOutRect(h[i], h[i + 1], h[i] + h[i + 2], h[i + 1] + h[i + 3]);
            else c.clipRect(h[i], h[i + 1], h[i] + h[i + 2], h[i + 1] + h[i + 3], Region.Op.DIFFERENCE);
        }
        c.drawColor(cBack);
        sheet(c, cur, vx, vy);
        c.restore();
    }

    private void sheet(Canvas c, int q, float x, float y) {
        if (paper != null) { r.set(x - pm * dpr, y - pm * dpr, x + (pw + pm) * dpr, y + (ph + pm) * dpr); c.drawBitmap(paper, null, r, paperP); }
        Pic p = pics.get(q);
        if (p == null || p.bm == null || p.bm.isRecycled()) { skeleton(c, x, y); return; }
        // A picture made for another page size (the reader's window changed; its new picture is on its way): shown
        // scaled to the page as it is now, never left smaller than its paper, which read as a squashed page.
        if (pw > 0 && ph > 0 && (Math.abs(p.w - pw) > 1 || Math.abs(p.h - ph) > 1)) {
            float s = Math.min(pw / p.w, ph / p.h), ox = (pw - p.w * s) / 2;
            r.set(x + ox * dpr, y, x + (ox + p.w * s) * dpr, y + p.h * s * dpr);
            c.drawBitmap(p.bm, null, r, bmp); return; // no selection or recited tint until it fits
        }
        float[] wd = p.words;
        if (sel != null) {
            fill.setColor(cSel);
            float s2 = 2 * dpr;
            for (int i = 0; i + 8 < wd.length; i += 9) if (wd[i] == sel[0] && wd[i + 1] >= sel[1] && wd[i + 1] <= sel[2]) {
                r.set(x + wd[i + 3] * dpr - s2, y + wd[i + 4] * dpr - s2, x + (wd[i + 3] + wd[i + 5]) * dpr + s2, y + (wd[i + 4] + wd[i + 6]) * dpr + s2);
                c.drawRoundRect(r, 6 * dpr, 6 * dpr, fill);
            }
        }
        boolean word = false; float wx = 0, wy = 0, ww = 0, wh = 0;
        if (play != null) {
            fill.setColor(cPlay);
            if (play[1] == 0) {
                for (int i = 0; i + 4 < p.bas.length; i += 5) if (p.bas[i] == play[0]) c.drawRect(x + p.bas[i + 1] * dpr, y + p.bas[i + 2] * dpr, x + (p.bas[i + 1] + p.bas[i + 3]) * dpr, y + (p.bas[i + 2] + p.bas[i + 4]) * dpr, fill);
            } else for (int i = 0; i + 8 < wd.length; i += 9) if (wd[i] == play[0] && wd[i + 1] == play[1]) {
                c.drawRect(x + wd[i + 3] * dpr, y + wd[i + 4] * dpr, x + (wd[i + 3] + wd[i + 5]) * dpr, y + (wd[i + 4] + wd[i + 6]) * dpr, fill);
                if (play[2] > 0 && wd[i + 2] == play[2]) { word = true; wx = wd[i + 3]; wy = wd[i + 7]; ww = wd[i + 5]; wh = wd[i + 8]; }
            }
        }
        r.set(x, y, x + p.w * dpr, y + p.h * dpr);
        if (!word) { c.drawBitmap(p.bm, null, r, bmp); return; }
        // The recited word in the accent colour: the ink without it, then its own ink tinted.
        float l = x + wx * dpr, tp = y + wy * dpr, rt = l + ww * dpr, bt = tp + wh * dpr;
        c.save();
        if (Build.VERSION.SDK_INT >= 26) c.clipOutRect(l, tp, rt, bt);
        else c.clipRect(l, tp, rt, bt, Region.Op.DIFFERENCE);
        c.drawBitmap(p.bm, null, r, bmp);
        c.restore();
        c.save();
        c.clipRect(l, tp, rt, bt);
        if (tint.getColorFilter() == null || tintColor != cWord) { tintColor = cWord; tint.setColorFilter(new PorterDuffColorFilter(cWord, PorterDuff.Mode.SRC_IN)); }
        c.drawBitmap(p.bm, null, r, tint);
        c.restore();
    }
    private int tintColor;

    /** The page's own placeholder: 15 soft lines (styles.css .mushaf-page.loading / .skel-line). */
    private void skeleton(Canvas c, float x, float y) {
        fill.setColor(cSkel);
        float w = vw / dpr, h = vh / dpr, lh = (h - 36) / 15, hh = Math.max(10, (h / 15) * 0.32f);
        for (int i = 0; i < 15; i++) {
            float lw = (w - 44) * (i == 14 ? 0.58f : 1);
            float l = x + ((w - lw) / 2) * dpr, tp = y + (18 + lh * (i + 0.5f) - hh / 2) * dpr;
            r.set(l, tp, l + lw * dpr, tp + hh * dpr);
            c.drawRoundRect(r, hh / 2 * dpr, hh / 2 * dpr, fill);
        }
    }

    @Override public boolean dispatchTouchEvent(MotionEvent e) { return false; } // touches come through peek()
    @Override public boolean onTouchEvent(MotionEvent e) { return false; }
}
