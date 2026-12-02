package com.brandyco.ayahstudio;

import android.graphics.Canvas;
import android.graphics.Color;
import android.graphics.LinearGradient;
import android.graphics.Paint;
import android.graphics.Path;
import android.graphics.RectF;
import android.graphics.Shader;

import java.util.ArrayList;
import java.util.List;
import java.util.Random;

/**
 * The streak moment's flame drawn by Android (src/ui/streakMoment.ts and flatFireCore.ts drawFire, line for line):
 * yesterday's grey flame melts into a puddle that fills with colour, leaps up trailing ribbons, dives back down with a
 * splash and a shockwave, shoots up tall and springs back to rest, then burns with a face. The page keeps the number,
 * the words, the week and the sounds; it starts this clock and moves it on a tap.
 */
final class StageFlame {
    // Beats (ms from the start), as streakMoment.ts.
    static final float MELT = 520, CHARGE = 820, LAUNCH = 1080, LAND = 1900, SHOOT = 1960, SETTLE = 2180;

    static final class Shape {
        float w, h, lean, bump, sq;
        Shape(float w, float h, float lean, float bump, float sq) { this.w = w; this.h = h; this.lean = lean; this.bump = bump; this.sq = sq; }
    }
    static final class Look { int rim, top, bottom, inTop, inBottom, core; }
    static final class Bit { float x, y, vx, vy, r, life, max; boolean comma; }

    static final Shape REST = new Shape(66, 170, 9, 52, 1), PUDDLE = new Shape(84, 88, 0, 0, .42f);
    static final float TAU = (float) (Math.PI * 2);

    final Look fire, grey;
    final boolean face;
    float x, y, w, h; // the canvas's place on the stage (px)
    private final long born;
    private long t0, offAt; private float offMs; private boolean off;
    private long lastNow;
    private final List<Bit> bits = new ArrayList<>();
    private final List<float[]> trail = new ArrayList<>();
    private final Random rnd = new Random();
    private final Paint p = new Paint(Paint.ANTI_ALIAS_FLAG);
    private final Path path = new Path();
    private final RectF rf = new RectF();
    private int a255 = 255;

    StageFlame(Look fire, Look grey, boolean face, long now) {
        this.fire = fire; this.grey = grey; this.face = face; this.t0 = now; this.born = now;
    }

    void at(float t, long now) { t0 = now - (long) t; prevTt = t; trail.clear(); }
    void off(float ms, long now) { off = true; offMs = Math.max(1, ms); offAt = now; }
    boolean gone(long now) { return off && now - offAt >= offMs; }

    private static float clamp(float v) { return StageEase.clamp(v); }
    private static float ease(float v) { float q = 1 - clamp(v); return 1 - q * q * q; }
    private static float easeIn(float v) { float q = clamp(v); return q * q; }
    private static float lerp(float a, float b, float t) { return a + (b - a) * t; }
    private static Shape mix(Shape a, Shape b, float t) { return new Shape(lerp(a.w, b.w, t), lerp(a.h, b.h, t), lerp(a.lean, b.lean, t), lerp(a.bump, b.bump, t), lerp(a.sq, b.sq, t)); }
    private static float spring(float from, float to, float s, float f, float damp) { return to + (from - to) * (float) (Math.exp(-damp * s) * Math.cos(TAU * f * s)); }

    private float[] headAt(float tt) {
        float u = clamp((tt - LAUNCH) / (LAND - LAUNCH));
        float up = u < .55f ? ease(u / .55f) : 1 - easeIn((u - .55f) / .45f);
        float yy = -40 - 270 * up;
        float swirl = (float) (Math.sin(u * TAU * 1.6f) * 74 * Math.sin(Math.PI * Math.min(1, u * 1.3f)));
        return new float[] {swirl, yy, u};
    }

    /** Draws this moment; true while it should keep being drawn. */
    boolean draw(Canvas c, long now) {
        float tt = now - t0;
        float dt = lastNow == 0 ? 0 : Math.min(.05f, (now - lastNow) / 1000f);
        lastNow = now;
        // In with the moment's own fade (cel.css cel-in, 0.3 s), out with it.
        float alpha = clamp((now - born) / 300f) * (off ? 1 - clamp((now - offAt) / offMs) : 1);
        a255 = Math.round(alpha * 255);
        float k = Math.min(w / 300f, h / 400f);
        c.save();
        c.translate(x + w / 2, y + h - 12 * k);
        c.scale(k, k);
        Shape s;
        float lit = 1;
        boolean show = true;
        if (tt < MELT) { s = REST; lit = 0; }
        else if (tt < CHARGE) { s = mix(REST, PUDDLE, easeIn((tt - MELT) / (CHARGE - MELT))); lit = 0; }
        else if (tt < LAUNCH) {
            float q = (tt - CHARGE) / (LAUNCH - CHARGE);
            float sn = (float) Math.sin(q * Math.PI);
            s = new Shape(PUDDLE.w * (1 + .08f * sn), PUDDLE.h, PUDDLE.lean, PUDDLE.bump, PUDDLE.sq * (1 - .18f * sn));
            lit = ease(q * 1.4f);
        } else if (tt < LAND) { s = PUDDLE; show = false; }
        else if (tt < SHOOT) { s = new Shape(96, 80, 0, 0, lerp(.3f, .5f, (tt - LAND) / (SHOOT - LAND))); }
        else if (tt < SETTLE) {
            float q = ease((tt - SHOOT) / (SETTLE - SHOOT));
            s = new Shape(lerp(96, 50, q), lerp(40, 330, q), lerp(0, -8, q), lerp(0, 90, q), lerp(.5f, 1, q));
        } else {
            float sec = (tt - SETTLE) / 1000f;
            float fl = (float) (Math.sin(tt / 210) * .035f + Math.sin(tt / 83) * .015f);
            s = new Shape(spring(50, REST.w, sec, 2.2f, 4.4f), spring(330, REST.h, sec, 2.4f, 4) * (1 + fl),
                spring(-8, REST.lean, sec, 1.6f, 3) + (float) Math.sin(tt / 340) * 5,
                spring(90, REST.bump, sec, 2.8f, 4) * (1 + (float) Math.sin(tt / 170 + 1) * .08f), 1);
        }
        boolean leaping = tt >= LAUNCH && tt < LAND;
        float gw = (show ? s.w : 44) * (leaping ? .6f + .4f * Math.abs(headAt(tt)[2] * 2 - 1) : 1);
        p.setShader(null); p.setStyle(Paint.Style.FILL);
        if (tt < CHARGE) { p.setColor(Color.BLACK); p.setAlpha(Math.round(.1f * a255)); }
        else { p.setColor(fire.bottom); p.setAlpha(Math.round(.3f * a255)); }
        rf.set(-gw * 1.2f, 4 - 10, gw * 1.2f, 4 + 10);
        c.drawOval(rf, p);

        // Shockwave on landing: a half ring opening out.
        if (tt >= LAND && tt < LAND + 600) {
            float q = (tt - LAND) / 600, e = ease(q);
            p.setStyle(Paint.Style.STROKE); p.setColor(fire.inBottom); p.setAlpha(Math.round((1 - q) * a255));
            p.setStrokeWidth(16 * (1 - q) + 2);
            float rx = 50 + 140 * e, ry = 40 + 130 * e;
            rf.set(-rx, -10 - ry, rx, -10 + ry);
            c.drawArc(rf, 180, 180, false, p);
            p.setStyle(Paint.Style.FILL);
        }

        if (show) {
            drawFire(c, 0, 0, s, grey, 1, 255);
            if (lit > 0) drawFire(c, 0, 0, s, fire, 1, Math.round(lit * 255));
            if (face && tt > SETTLE + 150) drawFace(c, s, tt, clamp((tt - SETTLE - 150) / 250));
        }

        // The leap: a little flame trailing ribbons.
        if (tt >= LAUNCH && tt < LAND + 40) {
            float[] hd = headAt(tt);
            trail.add(new float[] {hd[0], hd[1]});
            if (trail.size() > 16) trail.remove(0);
            ribbon(c, trail, 9, fire.inBottom);
            float ph = tt / 70;
            List<float[]> twin = new ArrayList<>();
            for (int i = 0; i < trail.size(); i++) {
                float[] q = trail.get(i);
                twin.add(new float[] {q[0] + (float) Math.cos(ph - i * .5f) * 40 * ((float) i / trail.size()), q[1] + (float) Math.sin(ph - i * .5f) * 14});
            }
            ribbon(c, twin, 4, fire.inBottom);
            float ang = 0;
            if (trail.size() > 2) { float[] q = trail.get(trail.size() - 3); ang = (float) Math.atan2(hd[0] - q[0], -(hd[1] - q[1])); }
            c.save(); c.translate(hd[0], hd[1] + 18); c.rotate((float) Math.toDegrees(ang * .35f));
            drawFire(c, 0, 0, new Shape(15, 44, 3, 12, 1), fire, 1, 255);
            c.restore();
            if (rnd.nextFloat() < dt * 22) addBit(hd[0], hd[1], (rnd.nextFloat() - .5f) * 200, (rnd.nextFloat() - .3f) * 160, 4 + rnd.nextFloat() * 4, .5f, true);
        } else trail.clear();

        // The beats' throws (the page's own beats, timed on this clock).
        if (prevTt < LAUNCH && tt >= LAUNCH) fling(0, -20, 6, 260, false);
        if (prevTt < LAND && tt >= LAND) fling(0, -6, 14, 420, true);
        prevTt = tt;

        // Embers rising off the flame while it burns.
        if (tt > SETTLE && rnd.nextFloat() < dt * 4)
            addBit((rnd.nextFloat() - .5f) * 40, -REST.h * .8f, (rnd.nextFloat() - .5f) * 30, -60 - rnd.nextFloat() * 50, 3 + rnd.nextFloat() * 2.5f, 1.2f, false);
        int j = 0;
        for (int i = 0; i < bits.size(); i++) {
            Bit b = bits.get(i);
            b.life += dt;
            if (b.life >= b.max) continue;
            b.vx *= 1 - 2 * dt; b.vy = b.vy * (1 - 2 * dt) + (b.comma ? 380 : -10) * dt;
            b.x += b.vx * dt; b.y += b.vy * dt;
            float f = b.life / b.max, r = b.r * (f < .2f ? .5f + f * 2.5f : 1 - (f - .2f) / .8f);
            p.setColor(fire.inBottom);
            if (!b.comma) { p.setAlpha(Math.round((1 - f) * a255)); c.drawCircle(b.x, b.y, r * .8f, p); }
            else { p.setAlpha(a255); c.drawCircle(b.x, b.y, Math.max(.1f, r) * .75f, p); }
            bits.set(j++, b);
        }
        while (bits.size() > j) bits.remove(bits.size() - 1);
        c.restore();
        return true;
    }
    private float prevTt = -1;

    private void addBit(float x, float y, float vx, float vy, float r, float max, boolean comma) {
        Bit b = new Bit(); b.x = x; b.y = y; b.vx = vx; b.vy = vy; b.r = r; b.max = max; b.comma = comma; bits.add(b);
    }

    private void fling(float x, float y, int n, float speed, boolean flat) {
        for (int i = 0; i < n; i++) {
            double a = flat ? (i % 2 == 1 ? Math.PI : 0) + (rnd.nextFloat() - .5f) * .8f - (i % 2 == 1 ? -.35f : .35f) : -Math.PI / 2 + (rnd.nextFloat() - .5f) * 2.4f;
            float sp = speed * (.5f + rnd.nextFloat() * .6f);
            addBit(x, y, (float) Math.cos(a) * sp, (float) Math.sin(a) * sp * (flat ? .5f : 1) - (flat ? 160 : 0), 5 + rnd.nextFloat() * 6, .55f + rnd.nextFloat() * .4f, true);
        }
    }

    /** A ribbon along the points (oldest first), widest at the head, tapering to nothing. */
    private void ribbon(Canvas c, List<float[]> pts, float wd, int color) {
        p.setShader(null); p.setStyle(Paint.Style.STROKE); p.setStrokeCap(Paint.Cap.ROUND); p.setStrokeJoin(Paint.Join.ROUND);
        p.setColor(color); p.setAlpha(a255);
        for (int i = 1; i < pts.size(); i++) {
            p.setStrokeWidth(wd * 2 * (float) Math.pow((float) i / (pts.size() - 1), 1.2));
            float[] a = pts.get(i - 1), b = pts.get(i);
            c.drawLine(a[0], a[1], b[0], b[1], p);
        }
        p.setStyle(Paint.Style.FILL);
    }

    /** Two round eyes with a shine, rosy cheeks and a small smile on the flame's body; it blinks now and then. */
    private void drawFace(Canvas c, Shape sh, float tt, float a) {
        float cx = sh.lean * .12f, cy = -sh.w * 1.3f, e = sh.w * .13f, gap = sh.w * .34f;
        float ph = tt % 3400, blink = ph < 130 ? Math.abs(ph - 65) / 65 : 1;
        int al = Math.round(a * a255);
        p.setShader(null); p.setStyle(Paint.Style.FILL);
        p.setColor(Color.argb(Math.round(.45f * al), 255, 120, 120));
        for (int sx = -1; sx <= 1; sx += 2) { rf.set(cx + sx * gap * 1.35f - e * 1.1f, cy + e * 1.7f - e * .65f, cx + sx * gap * 1.35f + e * 1.1f, cy + e * 1.7f + e * .65f); c.drawOval(rf, p); }
        p.setColor(Color.argb(al, 0x4a, 0x24, 0x10));
        float ey = e * 1.3f * Math.max(.12f, blink);
        for (int sx = -1; sx <= 1; sx += 2) { rf.set(cx + sx * gap - e, cy - ey, cx + sx * gap + e, cy + ey); c.drawOval(rf, p); }
        if (blink > .6f) { p.setColor(Color.argb(al, 255, 255, 255)); for (int sx = -1; sx <= 1; sx += 2) c.drawCircle(cx + sx * gap + e * .32f, cy - e * .45f, e * .36f, p); }
        p.setStyle(Paint.Style.STROKE); p.setStrokeWidth(e * .55f); p.setStrokeCap(Paint.Cap.ROUND);
        p.setColor(Color.argb(al, 0x4a, 0x24, 0x10));
        float r = e * .85f;
        rf.set(cx - r, cy + e * 1.1f - r, cx + r, cy + e * 1.1f + r);
        c.drawArc(rf, 36, 108, false, p);
        p.setStyle(Paint.Style.FILL);
    }

    // ---------- flatFireCore.ts drawFire / flamePath
    private void flamePath(Path c, float x, float y, Shape s) {
        float R = s.w, sq = s.sq, lean = s.lean;
        float H = Math.max(s.h, R * 1.05f), rise = H - R;
        float cy = y - R * sq;
        float Tx = x + R * .12f + lean, Ty = y - H * sq;
        float sh = Math.min(R * .22f, s.bump * .18f);
        c.moveTo(x + R, cy);
        c.cubicTo(x + R, cy - rise * .55f * sq, Tx + R * .32f, Ty + rise * .28f * sq, Tx, Ty);
        c.cubicTo(Tx - R * .42f, Ty + rise * .3f * sq, x - R - sh, cy - rise * .42f * sq, x - R, cy);
        rf.set(x - R, cy - R * sq, x + R, cy + R * sq);
        c.arcTo(rf, 180, -180, false);
        c.close();
    }

    private void fill(Canvas c, Shape sh, float x, float yy, int top, int bottom, float round, int al) {
        p.setShader(new LinearGradient(0, yy - sh.h * sh.sq, 0, yy, top, bottom, Shader.TileMode.CLAMP));
        p.setStyle(Paint.Style.FILL_AND_STROKE);
        p.setStrokeWidth(round); p.setStrokeJoin(Paint.Join.ROUND);
        p.setAlpha(al);
        path.reset();
        flamePath(path, x, yy, sh);
        c.drawPath(path, p);
        p.setShader(null); p.setStyle(Paint.Style.FILL);
    }

    private void drawFire(Canvas c, float x, float y, Shape s, Look look, float drop, int al255) {
        int al = Math.round(al255 / 255f * a255);
        if (al <= 0) return;
        float soft = Math.min(s.w * .22f, Math.max(s.h, s.w) * .2f);
        float base = y - soft * .5f * s.sq;
        fill(c, s, x, base, look.top, look.bottom, soft, al);
        Shape in = new Shape(s.w * .7f, Math.max(s.w * .75f, s.h * .68f), s.lean * .55f, s.bump * .5f, s.sq);
        fill(c, in, x, base - s.w * .08f * s.sq, look.inTop, look.inBottom, soft * .75f, al);
        if (drop > 0) {
            float r = s.w * .3f * drop, cx = x + s.lean * .1f, cy = base - s.w * .62f * s.sq;
            p.setShader(null); p.setStyle(Paint.Style.FILL); p.setColor(look.core); p.setAlpha(al);
            path.reset();
            path.moveTo(cx, cy - r * 1.75f * s.sq);
            path.cubicTo(cx + r * .35f, cy - r * 1.25f * s.sq, cx + r, cy - r * .7f * s.sq, cx + r, cy);
            rf.set(cx - r, cy - r * s.sq, cx + r, cy + r * s.sq);
            path.arcTo(rf, 0, 180, false);
            path.cubicTo(cx - r, cy - r * .7f * s.sq, cx - r * .35f, cy - r * 1.25f * s.sq, cx, cy - r * 1.75f * s.sq);
            c.drawPath(path, p);
        }
    }
}
