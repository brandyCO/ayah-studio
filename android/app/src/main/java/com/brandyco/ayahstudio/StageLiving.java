package com.brandyco.ayahstudio;

import android.graphics.Bitmap;
import android.graphics.Canvas;
import android.graphics.Matrix;
import android.graphics.Paint;
import android.graphics.Path;
import android.graphics.RectF;

import org.json.JSONArray;
import org.json.JSONObject;

import java.util.Map;

/**
 * A living picture of the Learn path (src/ui/livingPics.ts) played by the phone (src/native/livingNative.ts): the page
 * draws each part once at the phone's pixel size; this plays only the loops on those pictures, on the phone's own clock,
 * so the scenes move at 60 fps on every phone, slow ones included. The same rules as the web's Web Animations: per part
 * translate · rotate · scale about its pivot, a loop's keyframes per property (missing ends at rest), each segment
 * eased by the keyframe it starts at, a later loop wins a property, nothing before a loop's delay; children move with
 * their parent, inside its round window if it has one. Box units: 200 = the picture's width.
 */
final class StageLiving {
    /** One property's track in a loop: offsets, values, and the easing (cubic-bezier, or linear) of each segment. */
    static final class Track { int prop; float[] t, v; float[][] e; }
    static final class Loop { float d, delay; Track[] tr; }
    static final class Part {
        int img, parent, depth; float bx, by, bw, bh, ox, oy, op; float[] round; Loop[] loops; boolean kids;
        final float[] val = new float[6]; final Matrix m = new Matrix(); float alpha;
    }
    // x, y, r, sx, sy, op
    static final int X = 0, Y = 1, R = 2, SX = 3, SY = 4, OP = 5;

    final Part[] parts;
    long born;

    /** Its clock starts now (the moment it reaches the stage). */
    StageLiving at(long now) { born = now; return this; }

    StageLiving(String json, long now) throws Exception {
        born = now;
        JSONArray a = new JSONObject(json).getJSONArray("parts");
        parts = new Part[a.length()];
        for (int i = 0; i < parts.length; i++) {
            JSONObject o = a.getJSONObject(i);
            Part p = new Part();
            p.img = o.getInt("i"); p.parent = o.optInt("p", -1);
            JSONArray b = o.getJSONArray("b");
            p.bx = (float) b.getDouble(0); p.by = (float) b.getDouble(1); p.bw = (float) b.getDouble(2); p.bh = (float) b.getDouble(3);
            JSONArray og = o.optJSONArray("o");
            p.ox = og != null ? (float) og.getDouble(0) : 100; p.oy = og != null ? (float) og.getDouble(1) : 100;
            p.op = (float) o.optDouble("op", 1);
            JSONArray rd = o.optJSONArray("rd");
            if (rd != null) p.round = new float[] { (float) rd.getDouble(0), (float) rd.getDouble(1), (float) rd.getDouble(2) };
            JSONArray ls = o.optJSONArray("a");
            p.loops = new Loop[ls != null ? ls.length() : 0];
            for (int j = 0; j < p.loops.length; j++) {
                JSONObject lo = ls.getJSONObject(j);
                Loop l = new Loop();
                l.d = Math.max(1, (float) lo.getDouble("d")); l.delay = (float) lo.optDouble("dl", 0);
                JSONArray tr = lo.getJSONArray("tr");
                l.tr = new Track[tr.length()];
                for (int k = 0; k < l.tr.length; k++) {
                    JSONObject to = tr.getJSONObject(k);
                    Track t = new Track();
                    t.prop = to.getInt("p");
                    JSONArray tt = to.getJSONArray("t"), vv = to.getJSONArray("v"), ee = to.getJSONArray("e");
                    t.t = new float[tt.length()]; t.v = new float[tt.length()]; t.e = new float[tt.length()][];
                    for (int q = 0; q < t.t.length; q++) {
                        t.t[q] = (float) tt.getDouble(q); t.v[q] = (float) vv.getDouble(q);
                        JSONArray eq = ee.optJSONArray(q);
                        if (eq != null) t.e[q] = new float[] { (float) eq.getDouble(0), (float) eq.getDouble(1), (float) eq.getDouble(2), (float) eq.getDouble(3) };
                    }
                    l.tr[k] = t;
                }
                p.loops[j] = l;
            }
            p.depth = p.parent >= 0 && p.parent < i ? parts[p.parent].depth + 1 : 0;
            if (p.parent >= 0 && p.parent < i) parts[p.parent].kids = true;
            parts[i] = p;
        }
    }

    private static final RectF DST = new RectF();
    private final Path clip = new Path();
    private final int[] saves = new int[16];

    /** Draws the picture at `ms` since it came alive, on `c` already set to box units. */
    void draw(Canvas c, long now, Map<Integer, Bitmap> imgs, Paint p) {
        float ms = now - born;
        int depth = 0;
        for (Part q : parts) {
            // Back out of the parts this one is not inside.
            while (depth > q.depth) c.restoreToCount(saves[--depth]);
            eval(q, ms);
            Part up = q.parent >= 0 ? parts[q.parent] : null;
            q.m.reset();
            q.m.preTranslate(q.ox + q.val[X], q.oy + q.val[Y]);
            q.m.preRotate(q.val[R]);
            q.m.preScale(q.val[SX], q.val[SY]);
            q.m.preTranslate(-q.ox, -q.oy);
            q.alpha = Math.max(0, Math.min(1, q.val[OP])) * (up != null ? up.alpha : 1);
            Bitmap im = imgs.get(q.img);
            int sc = c.save();
            c.concat(q.m);
            if (im != null && q.alpha > 0.002f) {
                p.reset(); p.setFilterBitmap(true); p.setAlpha(Math.round(q.alpha * 255));
                DST.set(q.bx, q.by, q.bx + q.bw, q.by + q.bh);
                c.drawBitmap(im, null, DST, p);
            }
            if (q.kids && depth < saves.length) {
                if (q.round != null) { clip.reset(); clip.addCircle(q.round[0], q.round[1], q.round[2], Path.Direction.CW); c.clipPath(clip); }
                saves[depth++] = sc; // children draw inside this part's matrix (and window)
            } else c.restoreToCount(sc);
        }
        while (depth > 0) c.restoreToCount(saves[--depth]);
    }

    /** The part's values at `ms`: rest, then each loop past its delay (a later loop wins a property). */
    private static void eval(Part q, float ms) {
        float[] v = q.val;
        v[X] = 0; v[Y] = 0; v[R] = 0; v[SX] = 1; v[SY] = 1; v[OP] = q.op;
        for (Loop l : q.loops) {
            if (ms < l.delay) continue;
            float ph = ((ms - l.delay) % l.d) / l.d;
            for (Track t : l.tr) v[t.prop] = at(t, ph, rest(t.prop, q.op));
        }
    }
    private static float rest(int prop, float op) { return prop == SX || prop == SY ? 1 : prop == OP ? op : 0; }

    private static float at(Track t, float ph, float rest) {
        int n = t.t.length;
        // Missing ends are the rest value (as the web fills them from the underlying style).
        float t0 = 0, v0 = rest; float[] e0 = null;
        if (n > 0 && t.t[0] <= 0) { v0 = t.v[0]; e0 = t.e[0]; }
        int i = n > 0 && t.t[0] <= 0 ? 1 : 0;
        for (; i < n; i++) {
            if (ph <= t.t[i]) return seg(v0, t.v[i], (ph - t0) / Math.max(1e-6f, t.t[i] - t0), e0);
            t0 = t.t[i]; v0 = t.v[i]; e0 = t.e[i];
        }
        return t0 >= 1 ? v0 : seg(v0, rest, (ph - t0) / Math.max(1e-6f, 1 - t0), e0);
    }
    private static float seg(float a, float b, float q, float[] e) {
        if (e != null) q = bezier(e[0], e[1], e[2], e[3], q);
        return a + (b - a) * q;
    }
    /** cubic-bezier(x1, y1, x2, y2) at x = q. */
    static float bezier(float x1, float y1, float x2, float y2, float q) {
        if (q <= 0) return 0;
        if (q >= 1) return 1;
        float s = q;
        for (int i = 0; i < 8; i++) {
            float x = cb(x1, x2, s) - q, dx = dcb(x1, x2, s);
            if (Math.abs(x) < 1e-5f) break;
            if (Math.abs(dx) < 1e-6f) break;
            s -= x / dx;
        }
        if (s < 0 || s > 1 || Math.abs(cb(x1, x2, s) - q) > 1e-3f) { // fall back to halving
            float lo = 0, hi = 1; s = q;
            for (int i = 0; i < 24; i++) { if (cb(x1, x2, s) < q) lo = s; else hi = s; s = (lo + hi) / 2; }
        }
        return cb(y1, y2, s);
    }
    private static float cb(float a, float b, float s) { return ((1 - 3 * b + 3 * a) * s + (3 * b - 6 * a)) * s * s + 3 * a * s; }
    private static float dcb(float a, float b, float s) { return 3 * (1 - 3 * b + 3 * a) * s * s + 2 * (3 * b - 6 * a) * s + 3 * a; }
}
