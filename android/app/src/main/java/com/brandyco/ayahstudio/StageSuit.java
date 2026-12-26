package com.brandyco.ayahstudio;

import android.graphics.Canvas;
import android.graphics.Paint;
import android.graphics.RectF;

/**
 * A costume on the native stage (StageView): its film played in a place the page left for it, fitted into its own frame
 * (Suit.view), on its paper or see-through. Drawn on the render thread like the characters; only while it is on.
 */
final class StageSuit {
    final Suit suit; final SuitPainter paint; float x, y, w, h; RectF clip; boolean on = true, paper, doc, held; long start; double t0;
    private final Paint bg = new Paint();
    // Its own work per frame (ms), for Stage.suitStat: how many, all together, the slowest.
    int frames; double ownMs, ownWorst;

    StageSuit(SuitPainter p, boolean paper, double t0, long now) { paint = p; suit = p.suit; this.paper = paper; this.t0 = t0; start = now; bg.setColor(0xFF000000 | Integer.parseInt(suit.paper.replace("#", ""), 16)); }

    /** Pixels a unit for a place `w` x `h`: the size its pictures are decoded at. */
    static float px(float[] view, float w, float h) { return Math.min(w / view[2], h / view[3]); }

    boolean draw(Canvas c, long now) {
        if (!on || w <= 0 || h <= 0) return false;
        long a = System.nanoTime();
        // (held: its best still moment (Suit.still, after the opening), drawn without asking for another frame; a card shows it
        // while another costume plays)
        double t = held ? suit.still : t0 + (now - start) / 1000.0;
        suit.to((float) t);
        float[] v = suit.view; float k = px(v, w, h), ox = x + (w - v[2] * k) / 2 - v[0] * k, oy = y + (h - v[3] * k) / 2 - v[1] * k;
        int sc = c.save();
        if (clip != null) c.clipRect(clip);
        c.clipRect(x, y, x + w, y + h);
        if (paper) c.drawRect(x, y, x + w, y + h, bg);
        c.translate(ox, oy); c.scale(k, k);
        paint.draw(c);
        c.restoreToCount(sc);
        // (him turning is seen only in the opening: its pictures go once it is over)
        paint.opened(t > suit.open + 0.5);
        double ms = (System.nanoTime() - a) / 1e6; frames++; ownMs += ms; if (ms > ownWorst) ownWorst = ms;
        return !held;
    }

    void recycle() { paint.recycle(); }
}
