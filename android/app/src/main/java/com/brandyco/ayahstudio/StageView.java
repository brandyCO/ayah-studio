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
    final java.util.List<StageFly> flies = new java.util.ArrayList<>();
    /** Pictures and feelings by "scope|key": shared by every character of one look and size (stageActor.ts). */
    final Map<String, Object> lib = new java.util.HashMap<>();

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
        for (Iterator<StageBendy> it = figures.values().iterator(); it.hasNext(); ) {
            StageBendy f = it.next();
            if (f.draw(c, now)) more = true;
            if (f.gone(now)) { f.recycle(); it.remove(); }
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
        for (Iterator<StageFly> it = flies.iterator(); it.hasNext(); ) { if (it.next().draw(c, now)) more = true; else it.remove(); }
        if (more) { last = now; postInvalidateOnAnimation(); } else last = 0;
    }
}
