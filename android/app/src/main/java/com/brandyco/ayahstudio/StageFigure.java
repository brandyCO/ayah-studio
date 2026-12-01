package com.brandyco.ayahstudio;

import android.graphics.Bitmap;
import android.graphics.BitmapFactory;
import android.graphics.Canvas;
import android.graphics.Color;
import android.graphics.Paint;
import android.graphics.PorterDuff;
import android.graphics.PorterDuffXfermode;
import android.graphics.RectF;
import android.util.Base64;

import org.json.JSONArray;
import org.json.JSONObject;

import java.util.LinkedHashMap;

/**
 * One character on the native stage: the live character of the page (src/ui/actor.ts) drawn by Android. Its parts are
 * pictures the page drew once at this phone's pixel size (src/native/stageBuild.ts); they move as the page's layers
 * move: the idle loops of figure.css (breathing, the head's sway, the shadow, blinks, the eyes glancing round), the
 * hop, nod and glance of actor.ts, and rig.ts's feelings (body springs, jointed arms on the arm's clock, the pose's
 * face), whose numbers the page works out and hands over (stageActor.ts). Everything is in the drawing's units
 * (200 × 262, the ground at 250) scaled to the place the page left for it.
 */
final class StageFigure {
    static final class Part {
        Bitmap bm; float x, y, w, h; float ox, oy;
    }
    static final class Eyes {
        Part whole, white, pupil, lid; boolean blink; float cx, cy, sx = 1, sy = 1;
    }
    /** A piece of a feeling's arms (stageActor.ts NNode). */
    static final class Node {
        char k; float x, y, w, h, ox, oy, rot; char c;
        float[] r, t, s; int col; String img; float ix, iy, iw, ih;
        String mask; float mx, my, mw, mh;
        int[] showAt; float[] showV;
        Node[] kids;
    }
    static final class Gesture {
        float ms; float[] sq, lift, tilt, dip; String face; float faceMs; boolean wave;
        boolean rig, one; Node[] behind, mid, over; float[] p, f;
    }

    private final StageView stage;
    final boolean kid;
    /** This character's look and size: its pictures and feelings are the stage's `lib` entries under it. */
    private final String scope;
    private final long t0;

    // Where (px in the stage), how big, and the slide in / out.
    float x, y, w;
    boolean placed;
    private float slide; private long slideAt; private float slideMs, slideDelay;
    private boolean leaving; private float leaveDx; private long leaveAt; private float leaveMs;
    private long readyAt = 0;

    // Moves.
    private String face = ""; private long faceTill;
    private long hopAt = Long.MIN_VALUE / 2; private float hopH = 21, hopMs = 560;
    private long nodAt = Long.MIN_VALUE / 2; private float nodDeg = 6;
    private long glAt = Long.MIN_VALUE / 2; private float glDir = 1, glMs = 1300;
    private Gesture g; private long gAt;

    private final Paint bmp = new Paint(Paint.ANTI_ALIAS_FLAG | Paint.FILTER_BITMAP_FLAG);
    private final Paint fill = new Paint(Paint.ANTI_ALIAS_FLAG);
    private final Paint maskPaint = new Paint(Paint.FILTER_BITMAP_FLAG);
    private final RectF rf = new RectF();
    private final float[] v3 = new float[3], v2 = new float[2], v1 = new float[1];

    StageFigure(StageView stage, boolean kid, String scope, long now) {
        this.stage = stage;
        this.kid = kid;
        this.scope = scope + "|";
        this.t0 = now;
        maskPaint.setXfermode(new PorterDuffXfermode(PorterDuff.Mode.DST_IN));
    }

    // ---------- what the page hands over
    static Part part(JSONObject o) {
        if (o == null) return null;
        String png = o.optString("png", "");
        if (png.isEmpty()) return null;
        byte[] b = Base64.decode(png, Base64.DEFAULT);
        Part p = new Part();
        p.bm = BitmapFactory.decodeByteArray(b, 0, b.length);
        if (p.bm == null) return null;
        p.bm.prepareToDraw();
        p.x = (float) o.optDouble("x"); p.y = (float) o.optDouble("y");
        p.w = (float) o.optDouble("w"); p.h = (float) o.optDouble("h");
        JSONArray a = o.optJSONArray("o");
        if (a != null) { p.ox = (float) a.optDouble(0); p.oy = (float) a.optDouble(1); }
        return p;
    }

    /** A part read from what the page sent (decoded off the main thread): a Part, Eyes, or null. */
    static Object read(String key, JSONObject o) {
        if (!key.startsWith("e|")) return part(o);
        if (o == null) return null;
        Eyes e = new Eyes();
        e.whole = part(o.optJSONObject("whole")); e.white = part(o.optJSONObject("white"));
        e.pupil = part(o.optJSONObject("pupil")); e.lid = part(o.optJSONObject("lid"));
        e.blink = o.optBoolean("blink", true);
        JSONArray c = o.optJSONArray("c"), s = o.optJSONArray("s");
        if (c != null) { e.cx = (float) c.optDouble(0); e.cy = (float) c.optDouble(1); }
        if (s != null) { e.sx = (float) s.optDouble(0); e.sy = (float) s.optDouble(1); }
        return e;
    }

    private Part P(String key) { Object o = stage.lib.get(scope + key); return o instanceof Part ? (Part) o : null; }
    private Eyes E(String key) { Object o = stage.lib.get(scope + key); return o instanceof Eyes ? (Eyes) o : null; }
    private boolean has(String key) { return stage.lib.containsKey(scope + key); }

    private static float[] floats(JSONArray a) {
        if (a == null) return null;
        float[] f = new float[a.length()];
        for (int i = 0; i < f.length; i++) f[i] = (float) a.optDouble(i);
        return f;
    }

    private static int color(String s) {
        try { return Color.parseColor(s); } catch (Exception e) { return Color.BLACK; }
    }

    private static Node[] nodes(JSONArray a) {
        if (a == null) return new Node[0];
        Node[] out = new Node[a.length()];
        for (int i = 0; i < out.length; i++) {
            JSONObject o = a.optJSONObject(i);
            Node n = new Node();
            n.k = o.optString("k", "g").charAt(0);
            n.x = (float) o.optDouble("x", 0); n.y = (float) o.optDouble("y", 0);
            n.w = (float) o.optDouble("w", 0); n.h = (float) o.optDouble("h", 0);
            n.ox = (float) o.optDouble("ox", 0); n.oy = (float) o.optDouble("oy", 0);
            n.rot = (float) o.optDouble("rot", 0);
            n.c = o.optString("c", "p").charAt(0);
            n.r = floats(o.optJSONArray("r")); n.t = floats(o.optJSONArray("t")); n.s = floats(o.optJSONArray("s"));
            n.col = color(o.optString("col", "#000000"));
            n.img = o.has("img") ? o.optString("img") : null;
            n.ix = (float) o.optDouble("ix", 0); n.iy = (float) o.optDouble("iy", 0);
            n.iw = (float) o.optDouble("iw", 0); n.ih = (float) o.optDouble("ih", 0);
            JSONObject m = o.optJSONObject("mask");
            if (m != null) {
                n.mask = m.optString("img");
                n.mx = (float) m.optDouble("ix"); n.my = (float) m.optDouble("iy");
                n.mw = (float) m.optDouble("iw"); n.mh = (float) m.optDouble("ih");
            }
            JSONArray sh = o.optJSONArray("show");
            if (sh != null) {
                n.showAt = new int[sh.length()]; n.showV = new float[sh.length()];
                for (int j = 0; j < sh.length(); j++) {
                    JSONArray kv = sh.optJSONArray(j);
                    n.showAt[j] = kv.optInt(0); n.showV[j] = (float) kv.optDouble(1);
                }
            }
            n.kids = nodes(o.optJSONArray("kids"));
            out[i] = n;
        }
        return out;
    }

    static Gesture gesture(JSONObject o) {
        Gesture x = new Gesture();
        x.ms = (float) o.optDouble("ms");
        JSONObject F = o.optJSONObject("F");
        if (F != null) { x.sq = floats(F.optJSONArray("sq")); x.lift = floats(F.optJSONArray("lift")); x.tilt = floats(F.optJSONArray("tilt")); x.dip = floats(F.optJSONArray("dip")); }
        x.face = o.optString("face", ""); x.faceMs = (float) o.optDouble("faceMs", 0);
        x.wave = o.optBoolean("wave", false);
        JSONObject r = o.optJSONObject("rig");
        if (r != null) {
            x.rig = true; x.one = r.optBoolean("one", false);
            x.behind = nodes(r.optJSONArray("behind")); x.mid = nodes(r.optJSONArray("mid")); x.over = nodes(r.optJSONArray("over"));
            x.p = floats(r.optJSONArray("p")); x.f = floats(r.optJSONArray("f"));
        }
        return x;
    }

    // ---------- moves
    void show(float x, float y, float w, float dx, float delay, float ms, long now) {
        this.x = x; this.y = y; this.w = w; placed = true;
        slide = dx; slideDelay = delay; slideMs = ms; slideAt = now;
    }
    void move(float x, float y, float w) { this.x = x; this.y = y; this.w = w; }
    void hide(float dx, float ms, long now) { leaving = true; leaveDx = dx; leaveMs = Math.max(1, ms); leaveAt = now; }
    boolean gone(long now) { return leaving && now - leaveAt >= leaveMs; }
    void recycle() { eyeCache.clear(); }
    /** New pictures came in: eyes put together before them may be out of date. */
    void changed() { eyeCache.clear(); }

    void act(String a, JSONObject o, long now) {
        switch (a) {
            case "hop": hopAt = now; hopH = (float) o.optDouble("height", 21); hopMs = (float) o.optDouble("ms", 560); break;
            case "nod": nodAt = now; nodDeg = (float) o.optDouble("deg", 6); break;
            case "glance": glAt = now; glDir = (float) o.optDouble("dir", 1); glMs = (float) o.optDouble("ms", 1300); break;
            case "face": {
                String k = o.optString("key", "");
                if (k.isEmpty()) { faceTill = 0; break; }
                face = k; faceTill = now + (long) o.optDouble("ms", 1600);
                break;
            }
            case "play": {
                Object v = stage.lib.get(scope + "g|" + o.optString("key"));
                if (!(v instanceof Gesture)) break;
                Gesture x = (Gesture) v;
                g = x; gAt = now;
                hopAt = Long.MIN_VALUE / 2; nodAt = Long.MIN_VALUE / 2;
                if (!x.face.isEmpty() && P("h|" + x.face) != null) { face = x.face; faceTill = now + (long) x.faceMs; }
                break;
            }
            case "stop": g = null; break;
        }
    }

    private boolean ready() {
        return P("b|") != null && P("h|") != null && has("e|");
    }

    // ---------- drawing
    private static final float[] BOB_O = {0, .5f, 1};
    private static final float[][] BOB = {{0, 1, 1}, {-3, 1.01f, .99f}, {0, 1, 1}};
    private static final float[][] SHADOW = {{1, 1, .16f}, {.94f, .9f, .24f}, {1, 1, .16f}};
    private static final float[] SWAY_O = {0, .3f, .62f, 1};
    private static final float[][] SWAY = {{0, 0}, {2.2f, 0}, {-1.6f, .5f}, {0, 0}};
    private static final float[] BLINK_O = {0, .28f, .295f, .31f, .76f, .775f, .79f, .83f, .845f, .86f, 1};
    private static final float[][] BLINK = {{1}, {1}, {.1f}, {1}, {1}, {.1f}, {1}, {1}, {.1f}, {1}, {1}};
    private static final float[] DART_O = {0, .209f, .21f, .329f, .33f, .579f, .58f, .659f, .66f, .779f, .78f, .919f, .92f, .969f, .97f, 1};
    private static final float[][] DART = {{0, 0}, {0, 0}, {-4.5f, 0}, {-4.5f, 0}, {0, 0}, {0, 0}, {4, -2.5f}, {4, -2.5f}, {4.5f, 0}, {4.5f, 0}, {0, 0}, {0, 0}, {-3, 1.5f}, {-3, 1.5f}, {0, 0}, {0, 0}};
    private static final float[] HOP_O = {0, .16f, .42f, .72f, .86f, 1};
    private static final StageEase[] HOP_SEG = {null, StageEase.HOP_UP, null, null, null};
    private static final float[] HOPSH_O = {0, .16f, .42f, .72f, 1};
    private static final float[][] HOPSH = {{1}, {1.06f}, {.45f}, {1.1f}, {1}};
    private static final float[] NOD_O = {0, .35f, .7f, 1};
    private static final float[] GL_O = {0, .25f, .7f, 1};

    /** Draws this moment; true while it should keep being drawn. */
    boolean draw(Canvas c, long now) {
        if (!placed) return false;
        if (!ready()) return leaving;
        if (readyAt == 0) readyAt = now;
        float alpha = StageEase.clamp((now - readyAt) / 200f), dx = 0;
        if (slideMs > 0 || slide != 0) {
            float p = slideMs > 0 ? StageEase.clamp((now - slideAt - slideDelay) / slideMs) : 1;
            float e = StageEase.SLIDE.at(p);
            dx = slide * (1 - e);
            alpha *= StageEase.clamp(e);
        }
        if (leaving) {
            float p = StageEase.clamp((now - leaveAt) / leaveMs);
            dx += leaveDx * StageEase.IN.at(p);
            alpha *= 1 - p;
        }
        if (alpha <= 0) return true;
        int a255 = Math.round(alpha * 255);
        bmp.setAlpha(a255);

        float t = now - t0;
        // A feeling playing now.
        Gesture G = g;
        float ge = G != null ? now - gAt : 0;
        if (G != null && ge >= G.ms) { g = G = null; }
        float sq = 0, lift = 0, tilt = 0, dip = 0;
        if (G != null) {
            float s = ge / 1000f;
            sq = StageEase.sample(G.sq, s, 30); lift = StageEase.sample(G.lift, s, 30);
            tilt = StageEase.sample(G.tilt, s, 30); dip = StageEase.sample(G.dip, s, 30);
        }
        String fc = now < faceTill ? face : "";
        if (!fc.isEmpty() && (P("h|" + fc) == null || !has("e|" + fc))) fc = "";
        boolean posing = G != null && G.rig;
        boolean waving = G != null && G.wave && P("b|wave") != null && P("a|wave") != null;
        float pk = 0, fk = 0; int frame = 0;
        if (posing) {
            float fi = ge / 1000f * 60;
            frame = (int) fi;
            pk = StageEase.sample(G.p, ge / 1000f, 60); fk = StageEase.sample(G.f, ge / 1000f, 60);
        }

        c.save();
        float u = w / 200f;
        c.translate(x + dx, y);
        c.scale(u, u);

        // The ground shadow: it breathes, shrinks in a hop and while lifted in a feeling.
        StageEase.key(BOB_O, SHADOW, null, StageEase.IN_OUT, (t % 3200) / 3200f, v3);
        float hp = (now - hopAt) / hopMs;
        boolean hopping = G == null && hp >= 0 && hp < 1;
        float hs = hopping ? StageEase.key(HOPSH_O, HOPSH, null, null, hp, v1)[0] : 1;
        hs *= 1 - lift / 40f;
        c.save();
        c.translate(100, 247.8f);
        c.scale(v3[0] * hs, v3[1] * hs);
        fill.setColor(Color.BLACK);
        fill.setAlpha(Math.round(v3[2] * a255));
        float rx = kid ? 46 : 56;
        rf.set(-rx, -5.2f, rx, 5.2f);
        c.drawOval(rf, fill);
        c.restore();

        // The mover (a hop or a feeling's body), then the breathing, both about the feet.
        c.save();
        c.translate(100, 250);
        if (hopping) {
            float[] k = StageEase.key(HOP_O, hopKeys(), HOP_SEG, null, StageEase.HOP.at(hp), v3);
            c.translate(0, k[0]); c.scale(k[1], k[2]);
        } else if (G != null) {
            float sy = 1 + sq, sx = (float) (1 / Math.sqrt(Math.max(.5f, sy)));
            c.translate(0, -lift); c.scale(sx, sy);
        }
        StageEase.key(BOB_O, BOB, null, StageEase.IN_OUT, (t % 3200) / 3200f, v3);
        c.translate(0, v3[0]); c.scale(v3[1], v3[2]);
        c.translate(-100, -250);

        if (posing) drawNodes(c, G.behind, pk, fk, frame, a255);
        drawPart(c, P(posing ? "B|" + (G.one ? 1 : 0) : waving ? "b|wave" : "b|"));
        if (posing) drawNodes(c, G.mid, pk, fk, frame, a255);

        // The head: its sway, then nods, glances and the feeling's tilt and dip, about the neck.
        float hy = kid ? 147.2f : 125;
        c.save();
        c.translate(100, hy);
        StageEase.key(SWAY_O, SWAY, null, StageEase.IN_OUT, (t % 7400) / 7400f, v2);
        c.translate(0, v2[1]); c.rotate(v2[0]);
        float nodR = 0, nodY = 0;
        float np = (now - nodAt) / 560f;
        if (np >= 0 && np < 1) {
            float[][] NOD = {{0, 0}, {-nodDeg, 2}, {nodDeg * .5f, 0}, {0, 0}};
            StageEase.key(NOD_O, NOD, null, StageEase.IN_OUT, np, v2);
            nodR += v2[0]; nodY += v2[1];
        }
        float gp = (now - glAt) / glMs, glX = 0;
        if (gp >= 0 && gp < 1) {
            float[][] GL = {{0}, {glDir * 4}, {glDir * 4}, {0}};
            nodR += StageEase.key(GL_O, GL, null, StageEase.IN_OUT, gp, v1)[0];
            if (gp >= .15f && gp < .7f) glX = glDir * 4;
        }
        if (G != null) { nodR -= tilt; nodY += dip - lift * .15f; }
        c.translate(0, nodY); c.rotate(nodR);
        c.translate(-100, -hy);
        drawPart(c, P("h|" + fc));
        Eyes e = E("e|" + fc);
        if (e != null) {
            float bl = e.blink ? StageEase.key(BLINK_O, BLINK, null, StageEase.EASE, (t % 8400) / 8400f, v1)[0] : 1;
            c.save();
            if (glX != 0) c.translate(glX * e.sx, 0);
            if (bl != 1) { c.translate(e.cx, e.cy); c.scale(1, bl); c.translate(-e.cx, -e.cy); }
            if (e.whole != null) drawPart(c, e.whole);
            else {
                StageEase.key(DART_O, DART, null, null, (t % 11600) / 11600f, v2);
                drawEyes(c, e, fc, v2[0], v2[1]);
            }
            c.restore();
        }
        drawPart(c, P("o|" + fc));
        c.restore();

        if (!waving && !(posing && !G.one)) drawPart(c, P("f|"));
        if (posing) drawNodes(c, G.over, pk, fk, frame, a255);
        if (waving) {
            drawPart(c, P("u|wave"));
            Part arm = P("a|wave");
            if (arm != null) {
                float n = ge / 500f, q = StageEase.IN_OUT.at(n % 1);
                float ang = ((int) Math.floor(n)) % 2 == 1 ? 12 - 26 * q : -14 + 26 * q;
                c.save(); c.translate(arm.ox, arm.oy); c.rotate(ang); c.translate(-arm.ox, -arm.oy);
                drawPart(c, arm);
                c.restore();
            }
        }
        c.restore();
        c.restore();
        return true;
    }

    private float[][] hopKeys() {
        return new float[][] {{0, 1, 1}, {4, 1.08f, .9f}, {-hopH, .94f, 1.08f}, {2, 1.12f, .86f}, {-3, .98f, 1.03f}, {0, 1, 1}};
    }

    private void drawPart(Canvas c, Part p) {
        if (p == null || p.bm == null) return;
        rf.set(p.x, p.y, p.x + p.w, p.y + p.h);
        c.drawBitmap(p.bm, null, rf, bmp);
    }

    // The whites, the pupils where they look (inside the whites) and the lids, put together once per look.
    private final LinkedHashMap<String, Part> eyeCache = new LinkedHashMap<>();
    private void drawEyes(Canvas c, Eyes e, String fc, float dx, float dy) {
        if (e.white == null || e.pupil == null) return;
        String id = fc + "|" + dx + "|" + dy;
        Part m = eyeCache.get(id);
        if (m == null) {
            Part W = e.white, L = e.lid;
            float x0 = Math.min(W.x, L != null ? L.x : W.x), y0 = Math.min(W.y, L != null ? L.y : W.y);
            float x1 = Math.max(W.x + W.w, L != null ? L.x + L.w : 0), y1 = Math.max(W.y + W.h, L != null ? L.y + L.h : 0);
            float k = W.bm.getWidth() / W.w;
            Bitmap bm = Bitmap.createBitmap(Math.max(1, Math.round((x1 - x0) * k)), Math.max(1, Math.round((y1 - y0) * k)), Bitmap.Config.ARGB_8888);
            Canvas g = new Canvas(bm);
            Paint p = new Paint(Paint.FILTER_BITMAP_FLAG);
            RectF r = new RectF();
            r.set((e.pupil.x + dx * e.sx - x0) * k, (e.pupil.y + dy * e.sy - y0) * k, (e.pupil.x + dx * e.sx - x0 + e.pupil.w) * k, (e.pupil.y + dy * e.sy - y0 + e.pupil.h) * k);
            g.drawBitmap(e.pupil.bm, null, r, p);
            r.set((W.x - x0) * k, (W.y - y0) * k, (W.x - x0 + W.w) * k, (W.y - y0 + W.h) * k);
            p.setXfermode(new PorterDuffXfermode(PorterDuff.Mode.DST_IN));
            g.drawBitmap(W.bm, null, r, p);
            p.setXfermode(new PorterDuffXfermode(PorterDuff.Mode.DST_OVER));
            g.drawBitmap(W.bm, null, r, p);
            p.setXfermode(null);
            if (L != null) { r.set((L.x - x0) * k, (L.y - y0) * k, (L.x - x0 + L.w) * k, (L.y - y0 + L.h) * k); g.drawBitmap(L.bm, null, r, p); }
            m = new Part(); m.bm = bm; m.x = x0; m.y = y0; m.w = x1 - x0; m.h = y1 - y0;
            if (eyeCache.size() > 24) eyeCache.clear();
            eyeCache.put(id, m);
        }
        drawPart(c, m);
    }

    // ---------- a feeling's jointed arms (figure.css places each piece; rig.ts moves them)
    private void drawNodes(Canvas c, Node[] ns, float pk, float fk, int frame, int a255) {
        if (ns == null) return;
        for (Node n : ns) drawNode(c, n, pk, fk, frame, a255);
    }

    private static float lerp(float[] v, float k) { return v[0] + (v[1] - v[0]) * k; }

    private void drawNode(Canvas c, Node n, float pk, float fk, int frame, int a255) {
        if (n.showAt != null) {
            float v = n.showV[0];
            for (int i = 0; i < n.showAt.length; i++) if (frame >= n.showAt[i]) v = n.showV[i];
            if (v <= 0) return;
        }
        float k = n.c == 'f' ? fk : pk;
        c.save();
        c.translate(n.x + n.ox, n.y + n.oy);
        if (n.t != null) c.translate(lerp(n.t, k), 0);
        float rot = n.rot + (n.r != null ? lerp(n.r, k) : 0);
        if (rot != 0) c.rotate(rot);
        if (n.s != null) c.scale(lerp(n.s, k), 1);
        c.translate(-n.ox, -n.oy);
        switch (n.k) {
            case 'r':
                fill.setColor(n.col); fill.setAlpha(Math.round(Color.alpha(n.col) / 255f * a255));
                rf.set(0, 0, n.w, n.h); c.drawRect(rf, fill);
                break;
            case 'd':
                fill.setColor(n.col); fill.setAlpha(Math.round(Color.alpha(n.col) / 255f * a255));
                c.drawCircle(n.w / 2, n.h / 2, n.w / 2, fill);
                break;
            case 'i': {
                Part p = n.img != null ? P(n.img) : null;
                if (p != null && p.bm != null) { rf.set(n.ix, n.iy, n.ix + n.iw, n.iy + n.ih); c.drawBitmap(p.bm, null, rf, bmp); }
                break;
            }
            default:
                break;
        }
        if (n.kids != null && n.kids.length > 0) {
            Part m = n.mask != null ? P(n.mask) : null;
            if (m != null && m.bm != null) {
                // A sleeve's shade lies only on its cloth: the pieces drawn on their own, then cut to the cloth's shape.
                int sc = c.saveLayer(-n.w, -n.h, 2 * n.w, 2 * n.h, null);
                for (Node q : n.kids) drawNode(c, q, pk, fk, frame, a255);
                rf.set(n.mx, n.my, n.mx + n.mw, n.my + n.mh);
                Paint cl = clear();
                c.drawRect(-n.w, -n.h, 2 * n.w, rf.top, cl);
                c.drawRect(-n.w, rf.bottom, 2 * n.w, 2 * n.h, cl);
                c.drawRect(-n.w, rf.top, rf.left, rf.bottom, cl);
                c.drawRect(rf.right, rf.top, 2 * n.w, rf.bottom, cl);
                c.drawBitmap(m.bm, null, rf, maskPaint);
                c.restoreToCount(sc);
            } else for (Node q : n.kids) drawNode(c, q, pk, fk, frame, a255);
        }
        c.restore();
    }

    private Paint clearPaint;
    /** Clears what lies outside the mask picture's own box (DST_IN only touches where the picture is drawn). */
    private Paint clear() {
        if (clearPaint == null) { clearPaint = new Paint(); clearPaint.setXfermode(new PorterDuffXfermode(PorterDuff.Mode.CLEAR)); }
        return clearPaint;
    }

}
