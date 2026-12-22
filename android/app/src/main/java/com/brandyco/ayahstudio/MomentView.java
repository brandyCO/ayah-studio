package com.brandyco.ayahstudio;

import android.annotation.SuppressLint;
import android.content.Context;
import android.graphics.Bitmap;
import android.graphics.Canvas;
import android.graphics.Color;
import android.graphics.LinearGradient;
import android.graphics.Matrix;
import android.graphics.Paint;
import android.graphics.Path;
import android.graphics.PorterDuff;
import android.graphics.PorterDuffXfermode;
import android.graphics.RadialGradient;
import android.graphics.Rect;
import android.graphics.RectF;
import android.graphics.Shader;
import android.view.Choreographer;
import android.view.MotionEvent;
import android.view.View;

import org.json.JSONArray;
import org.json.JSONObject;

import java.util.ArrayList;
import java.util.Iterator;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;

/**
 * The reward moments' player (src/native/moment.ts): full screen over the page, under the native stage. It plays a
 * scene the page described once (layers, cues of keyframed moves, timers, tap regions) on the display's own clock, so
 * a busy page never stutters a moment. The engine follows src/native/momentSim.ts line for line (its reference, checked
 * in Chromium); places are CSS pixels of the page, turned into this view's pixels by `k`.
 */
public class MomentView extends View implements Choreographer.FrameCallback {
    public interface Events { void ev(int id, String n, int c, float x, float y); void buzz(long[] p); }

    final Map<Integer, Bitmap> pics;
    final Events out;
    final LinkedHashMap<Integer, Player> scenes = new LinkedHashMap<>();
    /** Run each frame before drawing (the plugin keeps the view under the stage if the stage came later). */
    Runnable each;
    private boolean ticking = false;
    private double now = 0;
    // The smoothness meter: frames, slow ones (> 20 ms apart), the worst gap, their length.
    int statFrames, statSlow; double statWorst, statMs, statLast;
    private final Paint paint = new Paint(Paint.ANTI_ALIAS_FLAG | Paint.FILTER_BITMAP_FLAG);
    private final Matrix mx = new Matrix();
    private final RectF rf = new RectF();
    private final Rect src = new Rect();
    private final float[] mv = new float[9];

    public MomentView(Context c, Map<Integer, Bitmap> pics, Events out) {
        super(c);
        this.pics = pics;
        this.out = out;
        setImportantForAccessibility(IMPORTANT_FOR_ACCESSIBILITY_NO);
        current = this;
    }

    /** Time spent off the screen: the moments' clock stands still meanwhile, so a moment picks up where it was. While
     *  the app was in the background the frame loop used to run on for a moment left open (a chest waiting for its tap),
     *  and Android closed the app for using CPU there (Sentry AYAH-STUDIO-1T, 15 Dec). */
    private static double offMs = 0, offFrom = 0;
    static double clock() { return StageClock.held ? StageClock.t + StageClock.momentOff : liveClock(); }
    static double liveClock() { return System.nanoTime() / 1e6 - offMs; }
    /** the newest moment view (the QA recorder moves it on with a held clock, StagePlugin.clock) */
    static MomentView current;

    @Override protected void onWindowVisibilityChanged(int v) {
        super.onWindowVisibilityChanged(v);
        if (v != VISIBLE) {
            if (offFrom == 0) offFrom = System.nanoTime() / 1e6;
            Choreographer.getInstance().removeFrameCallback(this);
            ticking = false;
        } else {
            if (offFrom > 0) { offMs += System.nanoTime() / 1e6 - offFrom; offFrom = 0; }
            if (!scenes.isEmpty()) kick();
        }
    }

    void kick() {
        if (ticking || offFrom > 0) return;
        ticking = true;
        statLast = 0;
        Choreographer.getInstance().postFrameCallback(this);
    }

    @Override public void doFrame(long nanos) {
        double t = StageClock.held ? StageClock.t + StageClock.momentOff : nanos / 1e6 - offMs;
        if (statLast > 0) {
            double d = t - statLast;
            statFrames++; statMs += d; if (d > 20) statSlow++; if (d > statWorst) statWorst = d;
        }
        statLast = t;
        now = t;
        if (each != null) each.run();
        Iterator<Map.Entry<Integer, Player>> it = scenes.entrySet().iterator();
        while (it.hasNext()) {
            Map.Entry<Integer, Player> e = it.next();
            Player p = e.getValue();
            p.tick(t);
            if (p.fadeMs > 0 && t - p.fadeFrom >= p.fadeMs) { it.remove(); out.ev(e.getKey(), "gone", 0, 0, 0); }
        }
        invalidate();
        if (!scenes.isEmpty()) Choreographer.getInstance().postFrameCallback(this);
        else ticking = false;
    }

    void stopAll() {
        Choreographer.getInstance().removeFrameCallback(this);
        ticking = false;
        scenes.clear();
    }

    @SuppressLint("ClickableViewAccessibility")
    @Override public boolean onTouchEvent(MotionEvent e) {
        if (scenes.isEmpty()) return false;
        if (e.getActionMasked() == MotionEvent.ACTION_DOWN) {
            float k = scale();
            double t = clock();
            for (Player p : new ArrayList<>(scenes.values())) p.tap(e.getX() / k, e.getY() / k, t);
            kick();
        }
        return true; // the page under a moment never takes a touch
    }

    /** View px per CSS px (the scene was laid out at the page's width). */
    private float scale() {
        for (Player p : scenes.values()) if (p.s.w > 0) return getWidth() / p.s.w;
        return getResources().getDisplayMetrics().density;
    }

    private final Matrix mmx = new Matrix();
    private final RectF mrf = new RectF();
    private final Paint mpaint = new Paint(Paint.ANTI_ALIAS_FLAG | Paint.FILTER_BITMAP_FLAG);
    private static final PorterDuffXfermode DST_IN = new PorterDuffXfermode(PorterDuff.Mode.DST_IN);

    @Override protected void onDraw(Canvas c) {
        if (scenes.isEmpty()) return;
        float k = scale();
        double t = now > 0 ? now : clock();
        for (Player p : scenes.values()) {
            final float fade = p.fadeMs > 0 ? (float) Math.max(0, 1 - (t - p.fadeFrom) / p.fadeMs) : 1f;
            p.frame(t, (l, m, op, v) -> {
                if (l.mk < 0) { draw(c, k, l, m, op * fade, v); return; }
                // Masked: drawn into a layer the size of the mask's box, then kept only where the mask's picture is.
                Layer ml = p.s.layers[l.mk];
                Bitmap mb = pics.get(ml.i);
                if (mb == null) return;
                float[] n = p.mats[l.mk];
                mv[0] = n[0] * k; mv[1] = n[2] * k; mv[2] = n[4] * k; mv[3] = n[1] * k; mv[4] = n[3] * k; mv[5] = n[5] * k; mv[6] = 0; mv[7] = 0; mv[8] = 1;
                mmx.setValues(mv);
                mrf.set(0, 0, ml.w, ml.h);
                mmx.mapRect(mrf);
                int sc = c.saveLayer(mrf, null);
                draw(c, k, l, m, op * fade, v);
                c.save();
                c.concat(mmx);
                rf.set(0, 0, ml.w, ml.h);
                mpaint.setXfermode(DST_IN);
                c.drawBitmap(mb, null, rf, mpaint);
                c.restore();
                c.restoreToCount(sc);
            });
        }
    }

    private void draw(Canvas c, float k, Layer l, float[] m, float op, double v) {
        c.save();
        c.scale(k, k);
        mv[0] = m[0]; mv[1] = m[2]; mv[2] = m[4];
        mv[3] = m[1]; mv[4] = m[3]; mv[5] = m[5];
        mv[6] = 0; mv[7] = 0; mv[8] = 1;
        mx.setValues(mv);
        c.concat(mx);
        int a = Math.round(Math.max(0, Math.min(1, op)) * 255);
        paint.setShader(null);
        paint.setAlpha(255);
        switch (l.k) {
            case 1: {
                int col = l.c;
                paint.setColor(Color.argb(Math.round(Color.alpha(col) * op), Color.red(col), Color.green(col), Color.blue(col)));
                rf.set(0, 0, l.w, l.h);
                c.drawRect(rf, paint);
                break;
            }
            case 2: {
                Bitmap b = pics.get(l.i);
                if (b == null) break;
                String s = (l.pre ? "+" : "") + Math.round(v);
                float pw = l.pw > 0 ? l.pw : l.gw; // the '+' advances by its own width, as text does
                float W = s.length() * l.gw - (l.pre ? l.gw - pw : 0);
                float x0 = l.al == 0 ? 0 : l.al == 2 ? l.w - W : (l.w - W) / 2;
                float cw = b.getWidth() / 11f;
                paint.setAlpha(a);
                for (int i = 0; i < s.length(); i++) {
                    char ch = s.charAt(i);
                    int j = ch == '+' ? 10 : ch == '-' ? -1 : ch - '0';
                    if (j >= 0) {
                        src.set(Math.round(j * cw), 0, Math.round((j + 1) * cw), b.getHeight());
                        float sx = j == 10 ? x0 - (l.gw - pw) / 2 : x0;
                        rf.set(sx, 0, sx + l.gw, l.h);
                        c.drawBitmap(b, src, rf, paint);
                    }
                    x0 += j == 10 ? pw : l.gw;
                }
                break;
            }
            case 3: case 4: case 5:
                paint.setColor(Color.BLACK);
                paint.setAlpha(a);
                light(c, l, k);
                break;
            default: {
                Bitmap b = pics.get(l.i);
                if (b == null) break;
                paint.setAlpha(a);
                rf.set(0, 0, l.w, l.h);
                c.drawBitmap(b, null, rf, paint);
            }
        }
        c.restore();
    }

    /** The light layers (kinds 3–5), as momentSim.ts `light()`; shaders made once per layer. */
    private void light(Canvas c, Layer l, float k) {
        if (l.k == 3) {
            float rx = l.rx * l.w, ry = l.ry * l.h;
            if (rx <= 0 || ry <= 0) return;
            if (l.shader == null) l.shader = new RadialGradient(0, 0, rx, l.stCol, l.stOff, Shader.TileMode.CLAMP);
            paint.setShader(l.shader);
            c.save();
            c.translate(l.cx * l.w, l.cy * l.h);
            c.scale(1, ry / rx);
            float kk = rx / ry;
            rf.set(-l.cx * l.w, -l.cy * l.h * kk, -l.cx * l.w + l.w, -l.cy * l.h * kk + l.h * kk);
            c.drawRect(rf, paint);
            c.restore();
        } else if (l.k == 4) {
            if (l.shader == null) {
                double an = Math.toRadians(l.an);
                float dx = (float) Math.sin(an), dy = (float) -Math.cos(an);
                float L = Math.abs(l.w * dx) + Math.abs(l.h * dy);
                l.shader = new LinearGradient(l.w / 2 - dx * L / 2, l.h / 2 - dy * L / 2, l.w / 2 + dx * L / 2, l.h / 2 + dy * L / 2, l.stCol, l.stOff, Shader.TileMode.CLAMP);
            }
            paint.setShader(l.shader);
            rf.set(0, 0, l.w, l.h);
            c.drawRect(rf, paint);
        } else {
            // The ray wheel: its wedges are painted once into a picture (on the CPU) and that picture is what turns.
            // Drawing the gradient path itself every frame made the GPU rasterise an anti-aliased concave path while
            // it rotated, and a software GPU (the emulator's) died on it as a chest opened.
            if (l.baked == null) {
                float cx = l.w / 2, cy = l.h / 2, R = (float) Math.hypot(cx, cy);
                if (R <= 0) return;
                float bk = Math.max(0.25f, Math.min(k, 2048f / Math.max(l.w, l.h)));
                Bitmap bm = Bitmap.createBitmap(Math.max(1, Math.round(l.w * bk)), Math.max(1, Math.round(l.h * bk)), Bitmap.Config.ARGB_8888);
                Canvas g = new Canvas(bm);
                g.scale(bk, bk);
                int base = l.c;
                int[] cols = new int[l.stCol.length];
                for (int i = 0; i < cols.length; i++) {
                    float ka = Color.alpha(l.stCol[i]) / 255f;
                    cols[i] = Color.argb(Math.round(Color.alpha(base) * ka), Color.red(base), Color.green(base), Color.blue(base));
                }
                Paint p = new Paint(Paint.ANTI_ALIAS_FLAG);
                p.setShader(new RadialGradient(cx, cy, R, cols, l.stOff, Shader.TileMode.CLAMP));
                Path path = new Path();
                RectF ov = new RectF(cx - R, cy - R, cx + R, cy + R);
                for (float d = 0; l.sp > 0 && d < 360; d += l.sp) {
                    path.moveTo(cx, cy);
                    path.arcTo(ov, d - 90, l.wd);
                    path.close();
                }
                g.drawPath(path, p);
                bm.prepareToDraw();
                l.baked = bm;
            }
            rf.set(0, 0, l.w, l.h);
            c.drawBitmap(l.baked, null, rf, paint);
            return;
        }
        paint.setShader(null);
    }

    // ------------------------------------------------------------------ the scene, as momentSim.ts reads it

    static final class Layer {
        int k, i = -1, c = 0, al = 1, p = -1, mk = -1;
        boolean pre;
        float gw = 10, pw, v, x, y, w, h, ox = .5f, oy = .5f, op = 1;
        float cx = .5f, cy = .5f, rx = .5f, ry = .5f, an = 180, sp = 22, wd = 7;
        int[] stCol; float[] stOff;
        Shader shader; Bitmap baked;
    }
    static final class Track { int p; double[] t, v; double[][] e; boolean c0, c1; }
    static final class Anim { int l, it; double d, dl; double[] ae; boolean fb; Track[] tr; int props; }
    static final class Cue {
        String n; Anim[] a; double[] evAt; String[] ev; double[] hpAt; long[][] hp;
        double[] goAt, goJit; String[] goCue, goGroup; double[] rgAt; int[] rgR; boolean[] rgOn; String[] cx; boolean fin;
    }
    static final class Region { float[] r; boolean on, rep; String[] seq; String ev; }
    static final class SceneData { float w, h; Layer[] layers; Map<String, Cue> cues = new java.util.HashMap<>(); Region[] regions; String start; }

    private static double[] dArr(JSONArray a) { double[] o = new double[a.length()]; for (int i = 0; i < o.length; i++) o[i] = a.optDouble(i); return o; }
    private static double[] ease(JSONArray a) { return a == null || a.length() != 4 ? null : dArr(a); }
    private static int col(String s) {
        try { return Color.parseColor(s); } catch (Exception e) { return 0; }
    }

    /** One cue (also one the page adds while the scene plays: `cue` with its definition). */
    static Cue parseCue(JSONObject j) throws Exception {
        Cue c = new Cue();
        c.n = j.getString("n");
        JSONArray as = j.getJSONArray("a");
        c.a = new Anim[as.length()];
        for (int q = 0; q < as.length(); q++) {
            JSONObject x = as.getJSONObject(q);
            Anim a = new Anim();
            a.l = x.getInt("l"); a.d = Math.max(1, x.optDouble("d", 1)); a.dl = x.optDouble("dl", 0); a.it = x.optInt("it", 1);
            a.ae = ease(x.optJSONArray("ae")); a.fb = x.optInt("fb", 0) == 1;
            JSONArray tr = x.getJSONArray("tr");
            a.tr = new Track[tr.length()];
            for (int z = 0; z < tr.length(); z++) {
                JSONObject y = tr.getJSONObject(z);
                Track t = new Track();
                t.p = y.getInt("p"); t.t = dArr(y.getJSONArray("t")); t.v = dArr(y.getJSONArray("v"));
                JSONArray e = y.getJSONArray("e");
                t.e = new double[e.length()][];
                for (int w = 0; w < e.length(); w++) t.e[w] = e.isNull(w) ? null : ease(e.optJSONArray(w));
                t.c0 = y.optInt("c0", 0) == 1; t.c1 = y.optInt("c1", 0) == 1;
                a.tr[z] = t;
                a.props |= 1 << t.p;
            }
            c.a[q] = a;
        }
        JSONArray ev = j.getJSONArray("ev");
        c.evAt = new double[ev.length()]; c.ev = new String[ev.length()];
        for (int q = 0; q < ev.length(); q++) { c.evAt[q] = ev.getJSONArray(q).getDouble(0); c.ev[q] = ev.getJSONArray(q).getString(1); }
        JSONArray hp = j.getJSONArray("hp");
        c.hpAt = new double[hp.length()]; c.hp = new long[hp.length()][];
        for (int q = 0; q < hp.length(); q++) {
            c.hpAt[q] = hp.getJSONArray(q).getDouble(0);
            JSONArray pt = hp.getJSONArray(q).getJSONArray(1);
            c.hp[q] = new long[pt.length()];
            for (int z = 0; z < pt.length(); z++) c.hp[q][z] = pt.getLong(z);
        }
        JSONArray go = j.getJSONArray("go");
        int g = go.length();
        c.goAt = new double[g]; c.goJit = new double[g]; c.goCue = new String[g]; c.goGroup = new String[g];
        for (int q = 0; q < g; q++) { JSONArray y = go.getJSONArray(q); c.goAt[q] = y.getDouble(0); c.goCue[q] = y.getString(1); c.goJit[q] = y.optDouble(2, 0); c.goGroup[q] = y.optString(3, ""); }
        JSONArray rg = j.getJSONArray("rg");
        int r = rg.length();
        c.rgAt = new double[r]; c.rgR = new int[r]; c.rgOn = new boolean[r];
        for (int q = 0; q < r; q++) { JSONArray y = rg.getJSONArray(q); c.rgAt[q] = y.getDouble(0); c.rgR[q] = y.getInt(1); c.rgOn[q] = y.getInt(2) == 1; }
        JSONArray cx = j.optJSONArray("cx");
        c.cx = new String[cx == null ? 0 : cx.length()];
        for (int q = 0; q < c.cx.length; q++) c.cx[q] = cx.getString(q);
        c.fin = j.optInt("fin", 0) == 1;
        return c;
    }

    static SceneData parse(String json) throws Exception {
        JSONObject o = new JSONObject(json);
        SceneData s = new SceneData();
        s.w = (float) o.optDouble("w", 0); s.h = (float) o.optDouble("h", 0);
        s.start = o.optString("start", "in");
        JSONArray ls = o.getJSONArray("layers");
        s.layers = new Layer[ls.length()];
        for (int i = 0; i < ls.length(); i++) {
            JSONObject j = ls.getJSONObject(i);
            Layer l = new Layer();
            l.k = j.optInt("k", 0); l.i = j.optInt("i", -1);
            if (j.has("c")) l.c = col(j.getString("c"));
            l.gw = (float) j.optDouble("gw", 10); l.pw = (float) j.optDouble("pw", 0); l.al = j.optInt("al", 1); l.pre = j.optInt("pre", 0) == 1; l.v = (float) j.optDouble("v", 0);
            l.cx = (float) j.optDouble("cx", .5); l.cy = (float) j.optDouble("cy", .5); l.rx = (float) j.optDouble("rx", .5); l.ry = (float) j.optDouble("ry", .5);
            l.an = (float) j.optDouble("an", 180); l.sp = (float) Math.max(1, j.optDouble("sp", 22)); l.wd = (float) j.optDouble("wd", 7);
            l.x = (float) j.optDouble("x"); l.y = (float) j.optDouble("y"); l.w = (float) j.optDouble("w"); l.h = (float) j.optDouble("h");
            l.ox = (float) j.optDouble("ox", .5); l.oy = (float) j.optDouble("oy", .5); l.p = j.optInt("p", -1); l.mk = j.optInt("mk", -1); l.op = (float) j.optDouble("op", 1);
            JSONArray st = j.optJSONArray("st");
            int n = st == null ? 0 : st.length();
            if (n == 1) n = 2;
            l.stCol = new int[Math.max(2, n)]; l.stOff = new float[Math.max(2, n)];
            if (st != null && st.length() > 0) {
                for (int q = 0; q < l.stCol.length; q++) {
                    JSONArray e = st.getJSONArray(Math.min(q, st.length() - 1));
                    l.stOff[q] = (float) e.optDouble(0); l.stCol[q] = col(e.optString(1));
                    if (q > 0 && l.stOff[q] < l.stOff[q - 1]) l.stOff[q] = l.stOff[q - 1];
                }
                if (st.length() == 1) { l.stOff[0] = 0; l.stOff[1] = 1; }
            } else { l.stOff[1] = 1; }
            s.layers[i] = l;
        }
        JSONArray cs = o.getJSONArray("cues");
        for (int i = 0; i < cs.length(); i++) { Cue c = parseCue(cs.getJSONObject(i)); s.cues.put(c.n, c); }
        JSONArray rs = o.getJSONArray("regions");
        s.regions = new Region[rs.length()];
        for (int i = 0; i < rs.length(); i++) {
            JSONObject j = rs.getJSONObject(i);
            Region g = new Region();
            JSONArray r = j.optJSONArray("r");
            if (r != null && r.length() == 4) g.r = new float[] { (float) r.getDouble(0), (float) r.getDouble(1), (float) r.getDouble(2), (float) r.getDouble(3) };
            g.on = j.optInt("on", 0) == 1; g.rep = j.optInt("rep", 0) == 1; g.ev = j.optString("ev", "");
            JSONArray q = j.getJSONArray("seq");
            g.seq = new String[q.length()];
            for (int z = 0; z < q.length(); z++) g.seq[z] = q.getString(z);
            s.regions[i] = g;
        }
        return s;
    }

    /** Cubic bezier easing (the CSS one): y for x in 0…1. */
    static double bezier(double[] e, double x) {
        if (e == null) return x;
        if (x <= 0) return 0; if (x >= 1) return 1;
        double cx = 3 * e[0], bx = 3 * (e[2] - e[0]) - cx, ax = 1 - cx - bx;
        double cy = 3 * e[1], by = 3 * (e[3] - e[1]) - cy, ay = 1 - cy - by;
        double t = x;
        for (int i = 0; i < 8; i++) {
            double fx = ((ax * t + bx) * t + cx) * t - x;
            double d = (3 * ax * t + 2 * bx) * t + cx;
            if (Math.abs(fx) < 1e-5) break;
            if (Math.abs(d) < 1e-6) break;
            t -= fx / d;
        }
        if (t < 0 || t > 1) {
            double lo = 0, hi = 1; t = x;
            for (int i = 0; i < 24; i++) { double fx = ((ax * t + bx) * t + cx) * t; if (fx < x) lo = t; else hi = t; t = (lo + hi) / 2; }
        }
        return ((ay * t + by) * t + cy) * t;
    }

    /** A begun move: its keys with the layer's values where it starts / ends from wherever it was (c0 / c1). */
    static final class Run {
        Anim a; double start, begin; int props; double[] from;
        double[][] T, V; double[][][] E; // per track
    }
    static final class Timer { double at; String cue, group; }
    static final class Beat { double at; int kind; String n; long[] p; int r; boolean on; }
    interface Draw { void draw(Layer l, float[] m, float op, double v); }

    static final class Player {
        final SceneData s;
        final int id;
        final Events out;
        final double[][] base;
        final List<List<Run>> runs = new ArrayList<>(), wait = new ArrayList<>();
        List<Timer> timers = new ArrayList<>();
        final int[] taps; final boolean[] regionOn;
        final List<Beat> pending = new ArrayList<>();
        double fadeFrom = 0, fadeMs = 0;
        final float[][] mats; private final float[] ops; private final double[] vals = new double[7];

        Player(SceneData s, int id, Events out) {
            this.s = s; this.id = id; this.out = out;
            base = new double[s.layers.length][];
            for (int i = 0; i < s.layers.length; i++) {
                base[i] = new double[] { 0, 0, 0, 1, 1, s.layers[i].op, s.layers[i].v };
                runs.add(new ArrayList<>()); wait.add(new ArrayList<>());
            }
            taps = new int[s.regions.length]; regionOn = new boolean[s.regions.length];
            for (int i = 0; i < s.regions.length; i++) regionOn[i] = s.regions[i].on;
            mats = new float[s.layers.length][6]; ops = new float[s.layers.length];
        }

        double value(int l, int p, double now) {
            List<Run> rs = runs.get(l);
            for (int i = rs.size() - 1; i >= 0; i--) { Run r = rs.get(i); if ((r.props & (1 << p)) != 0) return sample(r, p, now); }
            return base[l][p];
        }
        double sample(Run r, int p, double now) {
            Anim a = r.a;
            double t = Math.max(0, now - r.start - a.dl);
            double k;
            if (a.it > 0 && t >= a.d * a.it) k = 1; else { k = t / a.d; k -= Math.floor(k); }
            double u = bezier(a.ae, k);
            int ti = 0;
            while (ti < a.tr.length && a.tr[ti].p != p) ti++;
            if (ti == a.tr.length) return base[a.l][p];
            double[] T = r.T[ti], V = r.V[ti]; double[][] E = r.E[ti];
            if (u <= T[0]) return V[0];
            for (int i = 0; i < T.length - 1; i++) {
                if (u <= T[i + 1]) {
                    double span = T[i + 1] - T[i];
                    double f = span > 0 ? (u - T[i]) / span : 1;
                    return V[i] + (V[i + 1] - V[i]) * bezier(E[i], f);
                }
            }
            return V[V.length - 1];
        }
        double endOf(Run r, int p) { return sample(r, p, r.start + r.a.dl + r.a.d * r.a.it + 1); }

        void startAnim(Anim a, double now) {
            Run r = new Run();
            r.a = a; r.start = now; r.begin = now + (a.fb ? 0 : a.dl); r.props = a.props;
            List<Run> w = wait.get(a.l);
            int i = w.size();
            while (i > 0 && w.get(i - 1).begin > r.begin) i--;
            w.add(i, r);
            promote(a.l, now);
        }
        void promote(int l, double now) {
            List<Run> w = wait.get(l);
            while (!w.isEmpty() && w.get(0).begin <= now) begin(l, w.remove(0), now);
        }
        void begin(int l, Run r, double now) {
            r.from = new double[7];
            for (int p = 0; p < 7; p++) r.from[p] = value(l, p, now);
            Anim a = r.a;
            r.T = new double[a.tr.length][]; r.V = new double[a.tr.length][]; r.E = new double[a.tr.length][][];
            for (int q = 0; q < a.tr.length; q++) {
                Track tr = a.tr[q];
                ArrayList<Double> T = new ArrayList<>(), V = new ArrayList<>(); ArrayList<double[]> E = new ArrayList<>();
                for (int z = 0; z < tr.t.length; z++) { T.add(tr.t[z]); V.add(tr.v[z]); E.add(z < tr.e.length ? tr.e[z] : null); }
                if (tr.c0) { if (T.get(0) > 0) { T.add(0, 0.0); V.add(0, r.from[tr.p]); E.add(0, null); } else V.set(0, r.from[tr.p]); }
                if (tr.c1) { if (T.get(T.size() - 1) < 1) { T.add(1.0); V.add(r.from[tr.p]); E.add(null); } else V.set(V.size() - 1, r.from[tr.p]); }
                r.T[q] = new double[T.size()]; r.V[q] = new double[V.size()]; r.E[q] = new double[E.size()][];
                for (int z = 0; z < T.size(); z++) { r.T[q][z] = T.get(z); r.V[q][z] = V.get(z); r.E[q][z] = E.get(z); }
            }
            List<Run> rs = runs.get(l);
            for (int i = rs.size() - 1; i >= 0; i--) {
                rs.get(i).props &= ~r.props;
                if (rs.get(i).props == 0) rs.remove(i);
            }
            rs.add(r);
        }

        void cue(String n, double now) {
            Cue c = s.cues.get(n);
            if (c != null) runCue(c, now);
        }
        void runCue(Cue c, double now) {
            if (c.fin) finishAll(now);
            if (c.cx.length > 0) {
                List<Timer> keep = new ArrayList<>();
                for (Timer t : timers) { boolean drop = false; for (String g : c.cx) if (g.equals(t.group)) drop = true; if (!drop) keep.add(t); }
                timers = keep;
            }
            for (Anim a : c.a) startAnim(a, now);
            for (int i = 0; i < c.ev.length; i++) { Beat b = new Beat(); b.at = now + c.evAt[i]; b.kind = 0; b.n = c.ev[i]; pending.add(b); }
            for (int i = 0; i < c.hp.length; i++) { Beat b = new Beat(); b.at = now + c.hpAt[i]; b.kind = 1; b.p = c.hp[i]; pending.add(b); }
            for (int i = 0; i < c.rgR.length; i++) { Beat b = new Beat(); b.at = now + c.rgAt[i]; b.kind = 2; b.r = c.rgR[i]; b.on = c.rgOn[i]; pending.add(b); }
            for (int i = 0; i < c.goCue.length; i++) {
                Timer t = new Timer(); t.at = now + c.goAt[i] + Math.random() * c.goJit[i]; t.cue = c.goCue[i]; t.group = c.goGroup[i];
                timers.add(t);
            }
        }
        void finishAll(double now) {
            for (int l = 0; l < runs.size(); l++) {
                for (Run r : wait.get(l)) begin(l, r, now);
                wait.get(l).clear();
                List<Run> rs = runs.get(l);
                for (int i = 0; i < rs.size(); i++) {
                    Run r = rs.get(i);
                    if (r.a.it == 0) continue;
                    for (int p = 0; p < 7; p++) if ((r.props & (1 << p)) != 0) base[l][p] = endOf(r, p);
                    rs.remove(i--);
                }
            }
            pending.clear();
        }

        void tick(double now) {
            if (!pending.isEmpty()) {
                pending.sort((a, b) -> Double.compare(a.at, b.at));
                while (!pending.isEmpty() && pending.get(0).at <= now) {
                    Beat b = pending.remove(0);
                    if (b.kind == 0) out.ev(id, b.n, 0, 0, 0);
                    else if (b.kind == 1) out.buzz(b.p);
                    else if (b.r >= 0 && b.r < regionOn.length) regionOn[b.r] = b.on;
                }
            }
            if (!timers.isEmpty()) {
                List<Timer> due = new ArrayList<>(), keep = new ArrayList<>();
                for (Timer t : timers) (t.at <= now ? due : keep).add(t);
                timers = keep;
                for (Timer t : due) cue(t.cue, now);
            }
            for (int l = 0; l < runs.size(); l++) {
                promote(l, now);
                List<Run> rs = runs.get(l);
                for (int i = 0; i < rs.size(); i++) {
                    Run r = rs.get(i);
                    if (r.a.it == 0 || now - r.start - r.a.dl < r.a.d * r.a.it) continue;
                    for (int p = 0; p < 7; p++) if ((r.props & (1 << p)) != 0) base[l][p] = endOf(r, p);
                    rs.remove(i--);
                }
            }
        }

        void tap(float x, float y, double now) {
            Region[] R = s.regions;
            for (int i = R.length - 1; i >= 0; i--) {
                if (!regionOn[i]) continue;
                float[] r = R[i].r;
                if (r != null && !(x >= r[0] && x <= r[0] + r[2] && y >= r[1] && y <= r[1] + r[3])) continue;
                int n = ++taps[i];
                String[] seq = R[i].seq;
                String cue = n - 1 < seq.length ? seq[n - 1] : (R[i].rep && seq.length > 0 ? seq[seq.length - 1] : null);
                out.ev(id, R[i].ev, n, x, y);
                if (cue != null) cue(cue, now);
                return;
            }
        }

        /** Each layer's place on screen (2D matrix a b c d e f, CSS px) and opacity. */
        void frame(double now, Draw draw) {
            Layer[] L = s.layers;
            for (int i = 0; i < L.length; i++) {
                Layer l = L[i];
                for (int p = 0; p < 7; p++) vals[p] = value(i, p, now);
                float px = l.x + l.ox * l.w, py = l.y + l.oy * l.h;
                double rad = Math.toRadians(vals[2]);
                float cs = (float) Math.cos(rad), sn = (float) Math.sin(rad);
                float sx = (float) vals[3], sy = (float) vals[4];
                float a = cs * sx, b = sn * sx, c = -sn * sy, d = cs * sy;
                float e = px + (float) vals[0] + a * (-l.ox * l.w) + c * (-l.oy * l.h);
                float f = py + (float) vals[1] + b * (-l.ox * l.w) + d * (-l.oy * l.h);
                float o = (float) Math.max(0, Math.min(1, vals[5]));
                float[] m = mats[i];
                if (l.p >= 0 && l.p < i) {
                    float[] n = mats[l.p];
                    m[0] = n[0] * a + n[2] * b; m[1] = n[1] * a + n[3] * b;
                    m[2] = n[0] * c + n[2] * d; m[3] = n[1] * c + n[3] * d;
                    m[4] = n[0] * e + n[2] * f + n[4]; m[5] = n[1] * e + n[3] * f + n[5];
                    o *= ops[l.p];
                } else { m[0] = a; m[1] = b; m[2] = c; m[3] = d; m[4] = e; m[5] = f; }
                ops[i] = o;
                if (o > 0.002f) draw.draw(l, m, o, vals[6]);
            }
        }
    }
}
