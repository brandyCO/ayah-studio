package com.brandyco.ayahstudio;

import android.content.Context;
import android.graphics.Canvas;
import android.view.MotionEvent;
import android.view.View;
import android.view.animation.AnimationUtils;

import java.util.Iterator;
import java.util.LinkedHashMap;
import java.util.Map;

/**
 * The native stage (owner 2026-12-01, "can't we make the animations and characters native?"): one see-through view
 * over the whole page that draws the characters (StageBendy) and the streak flame (StageFlame) on Android's own
 * render thread, where the page left an empty place for them (src/native/stage.ts). It never takes a touch: every
 * tap goes through to the page underneath. It draws only while something is on it.
 */
public class StageView extends View {
    final Map<Integer, StageBendy> figures = new LinkedHashMap<>();
    final Map<Integer, StageFlame> flames = new LinkedHashMap<>();
    final Map<Integer, StageSparks> sparks = new LinkedHashMap<>();
    /** Costumes played from their film (StageSuit, Suit). */
    final Map<Integer, StageSuit> suits = new LinkedHashMap<>();
    final java.util.List<StageFly> flies = new java.util.ArrayList<>();
    /** Pictures and feelings by "scope|key": shared by every character of one look and size (stageActor.ts). */
    final Map<String, Object> lib = new java.util.HashMap<>();
    /** The Learn path's people played here (StageRemote), their pictures by id, and where they may draw. */
    final Map<Integer, StageRemote> remotes = new LinkedHashMap<>();
    final Map<Integer, android.graphics.Bitmap> remoteImgs = new java.util.HashMap<>();
    float bandTop, bandBottom = 1e9f, remoteDpr = 1;
    android.webkit.WebView web;
    private final android.graphics.Paint rp = new android.graphics.Paint();
    private final android.graphics.Path rpath = new android.graphics.Path();
    private final android.graphics.Matrix rm = new android.graphics.Matrix();
    private final int[] la = new int[2], lb = new int[2];

    // The smoothness meter (Stage.stat): frames drawn, slow ones (> 20 ms apart), the worst gap, the time covered.
    private long last;
    int frames, slow;
    float worst, ms;

    public StageView(Context c) {
        super(c);
        setClickable(false);
        setFocusable(false);
        setImportantForAccessibility(IMPORTANT_FOR_ACCESSIBILITY_NO);
        setWillNotDraw(false);
    }

    @Override public boolean dispatchTouchEvent(MotionEvent e) { return false; }
    @Override public boolean onTouchEvent(MotionEvent e) { return false; }

    /** Something changed: draw a frame (and keep drawing while anything moves). */
    void kick() { postInvalidateOnAnimation(); }

    @Override
    protected void onDraw(Canvas c) {
        long now = AnimationUtils.currentAnimationTimeMillis();
        if (last != 0) {
            float d = now - last;
            frames++; ms += d;
            if (d > 20) slow++;
            if (d > worst) worst = d;
        }
        boolean more = false;
        // The page's top left on this view less its scroll right now: what the page's own pixels are moved by (the
        // people of the Learn path and characters pinned to the page move with a fling exactly).
        float ox = 0, oy = 0;
        if (web != null) {
            web.getLocationInWindow(la);
            getLocationInWindow(lb);
            // A screen the phone scrolls (ScreenPlugin) lies exactly over the page: its scroll, not the page's.
            ScreenPlugin sp = ScreenPlugin.self;
            int sy = sp == null ? -1 : sp.scrolled();
            if (sy < 0 && NativeUiPlugin.self != null) sy = NativeUiPlugin.self.scrolled(); // a kit screen (nativeUi.ts)
            ox = la[0] - lb[0] - web.getScrollX(); oy = la[1] - lb[1] - (sy >= 0 ? sy : web.getScrollY());
        }
        for (Iterator<StageBendy> it = figures.values().iterator(); it.hasNext(); ) {
            StageBendy f = it.next();
            if (f.doc) {
                int sc = c.save();
                if (f.vclip != null) c.clipRect(f.vclip);
                c.translate(ox, oy);
                if (f.draw(c, now)) more = true;
                c.restoreToCount(sc);
            } else if (f.draw(c, now)) more = true;
            if (f.gone(now)) { f.recycle(); it.remove(); }
        }
        for (Iterator<StageSuit> it = suits.values().iterator(); it.hasNext(); ) {
            StageSuit f = it.next(); int sc = c.save();
            // A costume file the reader cannot play (a value it never set, a part out of range) is dropped, never the app.
            try { if (f.doc) c.translate(ox, oy); if (f.draw(c, now)) more = true; }
            catch (RuntimeException e) { android.util.Log.w("Stage", "costume dropped", e); f.recycle(); it.remove(); }
            c.restoreToCount(sc);
        }
        for (Iterator<StageFlame> it = flames.values().iterator(); it.hasNext(); ) {
            StageFlame f = it.next();
            if (f.draw(c, now)) more = true;
            if (f.gone(now)) it.remove();
        }
        for (Iterator<StageSparks> it = sparks.values().iterator(); it.hasNext(); ) {
            StageSparks f = it.next();
            if (f.draw(c, now)) more = true;
            if (f.gone(now)) it.remove();
        }
        if (!remotes.isEmpty() && web != null) {
            int sc = c.save();
            c.clipRect(0, la[1] - lb[1] + bandTop * remoteDpr, getWidth(), la[1] - lb[1] + bandBottom * remoteDpr);
            for (StageRemote r : remotes.values()) if (r.on && (r.living != null || !r.frames.isEmpty())) { r.draw(c, now, ox, oy, remoteDpr, remoteImgs, rp, rpath, rm); more = true; }
            c.restoreToCount(sc);
        }
        for (Iterator<StageFly> it = flies.iterator(); it.hasNext(); ) { if (it.next().draw(c, now)) more = true; else it.remove(); }
        if (more) { last = now; postInvalidateOnAnimation(); } else last = 0;
    }
}
