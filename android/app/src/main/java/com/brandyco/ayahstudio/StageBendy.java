package com.brandyco.ayahstudio;

import android.graphics.Bitmap;
import android.graphics.BitmapFactory;
import android.graphics.Canvas;
import android.graphics.Color;
import android.graphics.ColorMatrix;
import android.graphics.ColorMatrixColorFilter;
import android.graphics.Matrix;
import android.graphics.Paint;
import android.graphics.Path;
import android.graphics.PorterDuff;
import android.graphics.PorterDuffXfermode;
import android.graphics.RectF;
import android.util.Base64;

import org.json.JSONArray;
import org.json.JSONObject;

import java.util.LinkedHashMap;

/**
 * One character on the native stage, moved like rubber: src/ui/bendy.ts (`Bendy`) and src/ui/bendyStage.ts (`BendyStage`)
 * written again line for line, on Android's own canvas. The body bends along a curve and squashes, the head rides it on a
 * spring, the arms are soft hoses to hands that chase their targets on springs. What each move asks of the body (its
 * "wants") is worked out by the page once and handed over as a track of numbers (src/native/stageActor.ts `trackOf`);
 * the idle breath, blinks and glances are worked out here. Everything is in the drawing's units (200 × 262, the ground
 * at 250) scaled to the place the page left for it.
 */
final class StageBendy {
    // ---------- the pictures (src/native/stageBuild.ts)
    static final class Part { Bitmap bm; float x, y, w, h; }
    static final class Eyes { Part whole, white, pupil, lid; boolean blink; float cx, cy, sx = 1, sy = 1; }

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

    // ---------- the rig and the moves (stageActor.ts)
    static final class Rig {
        boolean kid, cape; float[][] sh = new float[2][], rest = new float[2][]; float len, w, ws, r; float[] face;
        int sleeve, shade, skin, skinD;
        /** The anime finish (figure.ts setAnime): the sleeve's cel colour, and the hand at rest drawn as figure.ts animeHand. */
        boolean anime; int cel;
    }
    /** A move: `n` frames of TRACK_F numbers, 60 a second; its faces by index. */
    static final class Track { int n; float[] d; String[] faces; }
    /** Numbers per frame (stageActor.ts TRACK_F): the body's 28, then the whole character's move (tx, ty, rot, yaw, sc),
     *  then where the pupils look up or down and the hem's flare, then each hand's depth and whether it goes over the head
     *  onto the face. */
    static final int F = 39;
    /** The numbers per frame before the whole character's move (an opening kept from an older version). */
    static final int F0 = 28;
    /** The numbers per frame before the pupils' height and the hem (a track kept from an older version). */
    static final int F1 = 33;
    /** The numbers per frame before the hands' depth and the hands on the face (a track kept from an older version). */
    static final int F2 = 35;
    /** The whole character's move at rest (tx, ty, rot, yaw, sc), then the pupils' height and the hem's flare. */
    private static final float[] MOVE0 = {0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0};
    /** A turn round is drawn from TURN_N pictures (bendy.ts TURN_N), 22.5 degrees apart. */
    static final int TURN_N = 16;
    /** How far in front of the body a hand is carried while turned (bendy.ts HAND_Z). */
    private static final float HAND_Z = 10;
    static int turnIndex(float yaw) { int i = Math.round(yaw / (360f / TURN_N)) % TURN_N; return i < 0 ? i + TURN_N : i; }
    static final float NUL = 9999;
    static final String[] SHAPES = {"fist", "open", "cup", "point", "thumb", "raise", "palm", "wave"};

    private static int color(String s, int def) { try { return Color.parseColor(s); } catch (Exception e) { return def; } }
    private static float[] pt(JSONArray a) { return a == null ? new float[] {0, 0} : new float[] {(float) a.optDouble(0), (float) a.optDouble(1)}; }

    static Rig rig(JSONObject o) {
        Rig R = new Rig();
        R.kid = o.optBoolean("kid", false); R.cape = o.optBoolean("cape", false);
        JSONArray sh = o.optJSONArray("sh"), rest = o.optJSONArray("rest"), face = o.optJSONArray("face");
        for (int i = 0; i < 2; i++) { R.sh[i] = pt(sh != null ? sh.optJSONArray(i) : null); R.rest[i] = pt(rest != null ? rest.optJSONArray(i) : null); }
        R.face = face == null ? null : new float[] {(float) face.optDouble(0), (float) face.optDouble(1), (float) face.optDouble(2)};
        R.len = (float) o.optDouble("len", 60); R.w = (float) o.optDouble("w", 20); R.ws = (float) o.optDouble("ws", 24); R.r = (float) o.optDouble("r", 13);
        R.sleeve = color(o.optString("sleeve"), Color.WHITE); R.shade = color(o.optString("shade"), Color.LTGRAY);
        R.skin = color(o.optString("skin"), 0xffd9a27a); R.skinD = color(o.optString("skinD"), 0x2e000000);
        R.anime = !o.isNull("cel") && o.has("cel"); if (R.anime) R.cel = color(o.optString("cel"), R.shade);
        return R;
    }

    static Track track(JSONObject o) {
        Track t = new Track();
        t.n = Math.max(1, o.optInt("n", 1));
        JSONArray d = o.optJSONArray("data"), f = o.optJSONArray("faces");
        t.d = new float[t.n * F];
        // Each track's own stride: a track of F0 numbers a frame (before the whole character's move) is laid out with
        // the move at rest.
        int st = d != null && d.length() == t.n * F0 ? F0 : d != null && d.length() == t.n * F1 ? F1 : d != null && d.length() == t.n * F2 ? F2 : F;
        for (int i = 0; i < t.n; i++) {
            for (int j = 0; j < F; j++) {
                int k = i * st + j;
                t.d[i * F + j] = j < st && d != null && k < d.length() ? (float) d.optDouble(k) : j >= F0 ? MOVE0[j - F0] : 0;
            }
        }
        t.faces = new String[f == null ? 1 : f.length()];
        if (f == null) t.faces[0] = "";
        else for (int i = 0; i < t.faces.length; i++) t.faces[i] = f.optString(i, "");
        return t;
    }

    /** What a gesture asks of the body at a moment (bendy.ts `Want`). */
    static final class Want {
        float lift, sq = 1, bulge, bend, hip, tilt, dip, snap = 1, arm = 1, wob = 1, lookX, lookY, flare;
        /** The whole character's move (bendy.ts Want tx, ty, rot, yaw, sc). */
        float tx, ty, rot, yaw, sc = 1;
        final float[][] hands = new float[2][2]; final boolean[] hasHand = new boolean[2];
        final boolean[] open = new boolean[2];
        final float[][] at = new float[2][2]; final boolean[] hasAt = new boolean[2];
        final float[][] el = new float[2][2]; final boolean[] hasEl = new boolean[2];
        /** Each hand's depth (arm lengths, + towards the viewer) and whether it goes over the head (bendy.ts hz, front). */
        final float[] hz = new float[2]; final boolean[] front = new boolean[2];
        final String[] shape = new String[2];
        String face = "";
        void reset() {
            lift = 0; sq = 1; bulge = 0; bend = 0; hip = 0; tilt = 0; dip = 0; snap = 1; arm = 1; wob = 1; lookX = 0; lookY = 0; flare = 0; face = "";
            tx = 0; ty = 0; rot = 0; yaw = 0; sc = 1;
            for (int i = 0; i < 2; i++) { hasHand[i] = false; open[i] = false; hasAt[i] = false; hasEl[i] = false; shape[i] = null; hz[i] = 0; front[i] = false; }
        }
        void frame(Track t, int i) {
            float[] d = t.d; int o = Math.max(0, Math.min(t.n - 1, i)) * F;
            lift = d[o]; sq = d[o + 1]; bulge = d[o + 2]; bend = d[o + 3]; hip = d[o + 4]; tilt = d[o + 5]; dip = d[o + 6];
            snap = d[o + 7]; arm = d[o + 8]; wob = d[o + 9];
            for (int j = 0; j < 2; j++) {
                hasHand[j] = d[o + 10 + 2 * j] != NUL; hands[j][0] = d[o + 10 + 2 * j]; hands[j][1] = d[o + 11 + 2 * j];
                open[j] = d[o + 14 + j] != 0;
                hasAt[j] = d[o + 16 + 2 * j] != NUL; at[j][0] = d[o + 16 + 2 * j]; at[j][1] = d[o + 17 + 2 * j];
                hasEl[j] = d[o + 20 + 2 * j] != NUL; el[j][0] = d[o + 20 + 2 * j]; el[j][1] = d[o + 21 + 2 * j];
                int s = (int) d[o + 24 + j];
                shape[j] = s >= 0 && s < SHAPES.length ? SHAPES[s] : null;
            }
            int fi = (int) d[o + 26];
            face = fi >= 0 && fi < t.faces.length ? t.faces[fi] : "";
            lookX = d[o + 27];
            tx = d[o + 28]; ty = d[o + 29]; rot = d[o + 30]; yaw = d[o + 31]; sc = d[o + 32];
            lookY = d[o + 33]; flare = d[o + 34];
            hz[0] = d[o + 35]; hz[1] = d[o + 36]; front[0] = d[o + 37] != 0; front[1] = d[o + 38] != 0;
        }
        /**
         * The move at `fr` frames in (a fraction): blended between the two frames either side, so the phone's frame times
         * (whole milliseconds, any refresh rate) never fall on one frame twice and skip the next. What cannot be blended
         * (a hand coming or going, its shape, the face) is the earlier frame's.
         */
        void frame(Track t, float fr) {
            int i = (int) Math.floor(fr);
            frame(t, i);
            float u = fr - i;
            if (i < 0 || i + 1 >= t.n || u < 1e-3f) return;
            float[] d = t.d; int o = (i + 1) * F;
            lift = mix(lift, d[o], u); sq = mix(sq, d[o + 1], u); bulge = mix(bulge, d[o + 2], u); bend = mix(bend, d[o + 3], u);
            hip = mix(hip, d[o + 4], u); tilt = mix(tilt, d[o + 5], u); dip = mix(dip, d[o + 6], u);
            snap = mix(snap, d[o + 7], u); arm = mix(arm, d[o + 8], u); wob = mix(wob, d[o + 9], u);
            for (int j = 0; j < 2; j++) {
                if (hasHand[j] && d[o + 10 + 2 * j] != NUL) { hands[j][0] = mix(hands[j][0], d[o + 10 + 2 * j], u); hands[j][1] = mix(hands[j][1], d[o + 11 + 2 * j], u); }
                if (hasAt[j] && d[o + 16 + 2 * j] != NUL) { at[j][0] = mix(at[j][0], d[o + 16 + 2 * j], u); at[j][1] = mix(at[j][1], d[o + 17 + 2 * j], u); }
                if (hasEl[j] && d[o + 20 + 2 * j] != NUL) { el[j][0] = mix(el[j][0], d[o + 20 + 2 * j], u); el[j][1] = mix(el[j][1], d[o + 21 + 2 * j], u); }
            }
            lookX = mix(lookX, d[o + 27], u);
            tx = mix(tx, d[o + 28], u); ty = mix(ty, d[o + 29], u); rot = turn(rot, d[o + 30], u); yaw = turn(yaw, d[o + 31], u);
            sc = mix(sc, d[o + 32], u); lookY = mix(lookY, d[o + 33], u); flare = mix(flare, d[o + 34], u);
            hz[0] = mix(hz[0], d[o + 35], u); hz[1] = mix(hz[1], d[o + 36], u);
        }
        private static float mix(float a, float b, float u) { return a + (b - a) * u; }
        /** an angle in degrees, the short way round */
        private static float turn(float a, float b, float u) { float d = b - a; d -= 360f * Math.round(d / 360f); return a + d * u; }
    }

    static final class Spring {
        float x, v, k, c;
        Spring(float x, float k, float c) { this.x = x; this.k = k; this.c = c; }
        void step(float target, float dt) { v += (k * (target - x) - c * v) * dt; x += v * dt; }
    }

    // ---------- the character
    private final StageView stage;
    private final String scope;
    final Rig R;
    private final boolean bold;
    private final boolean[] free;
    /** FEELS: k, damp, bend, arms, head. */
    private final float fk, fdamp, fbend, farms, fhead;

    private final Spring lift, sq, bulge, bend, hip, tilt, hx, hy, hs, dip, flare;
    private final Spring[][] hands = new Spring[2][2];
    /** Each hand's depth (arm lengths) and whether it goes over the head onto the face, this frame (bendy.ts hzv, fr). */
    private final float[] hzv = new float[2]; private final boolean[] fr = new boolean[2];
    private final Spring[] elw = new Spring[2];
    private final float[][] elT = new float[2][]; // null: no drawn elbow
    /** bendy.ts elE: the drawn elbow eased to a new pose's (a pose following another moved it in one frame). */
    private final float[][] elE = new float[2][];
    private final String[] shape = new String[2];
    private final boolean[] open = new boolean[2];
    private float ao;
    private final float[] look = new float[2];
    private final float[] neck = new float[2];
    /** The clock (seconds): the breath, the blinks, the glances. */
    private float t;
    private String face = "";
    private final float[] headC;
    private final float[] hL = {1, 0, 0, 1};
    private static final float BASE = 250;
    /** Where the whole character turns and scales about (bendy.ts PIVOT). */
    private static final float PX = 100, PY = 160;
    /** The whole character's move this frame (the gesture's own path, no spring). */
    private float mtx, mty, mrot, myaw, msc = 1;
    /** While turned: cos and sin of the turn drawn (the arms are carried round with it); `yon` false otherwise. */
    private boolean yon; private float yc = 1, ys;
    /** Where each hand was last drawn while turned (its smear comes from how fast it went), and the frame's time step. */
    private final float[][] ph = new float[2][2]; private final boolean[] hasPh = new boolean[2];
    /** the hands' last speed: a second drawing at the same moment (two invalidates in one frame, a held clock) keeps the smear */
    private final float[][] pv = new float[2][2]; private boolean sameNow;
    /** The turned picture drawn last (its index): the frame it steps to the next one the hands jump with it (bendy.ts pti). */
    private int pti = -1;
    private float lastDt = 1 / 60f;

    // What it is doing.
    private Track cur; private long curAt;
    private String faceO; private long faceTill;
    private final Want w = new Want();

    // Where (px in the stage), how big, the slide in / out.
    float x, y, wd;
    boolean placed;
    private float slide; private long slideAt; private float slideMs, slideDelay;
    private boolean leaving; private float leaveDx; private long leaveAt; private float leaveMs;
    private long readyAt, last;
    /** Arrives at full strength (it comes in from off screen, a leap from below the edge: a fade would show it as a ghost). */
    boolean pop;

    private final Paint bmp = new Paint(Paint.ANTI_ALIAS_FLAG | Paint.FILTER_BITMAP_FLAG);
    private final Paint fill = new Paint(Paint.ANTI_ALIAS_FLAG);
    private final Paint stroke = new Paint(Paint.ANTI_ALIAS_FLAG);
    private final Path path = new Path();
    private final RectF rf = new RectF();
    private final Matrix mx = new Matrix();
    private final float[] mv = new float[9];
    private float[] mesh = new float[0];
    private int a255 = 255;

    StageBendy(StageView stage, String scope, Rig R, float[] feel, boolean bold, String hold, float phase) {
        this.stage = stage;
        this.scope = scope + "|";
        this.R = R;
        this.bold = bold;
        fk = feel[0]; fdamp = feel[1]; fbend = feel[2]; farms = feel[3]; fhead = feel[4];
        free = "two".equals(hold) ? new boolean[] {false, false} : "one".equals(hold) ? new boolean[] {true, false} : new boolean[] {true, true};
        t = phase;
        float k = fk, c = fdamp;
        dip = new Spring(0, 200 * k, 15 * c);
        // The hem: soft and lightly damped, so it trails the body and swings past (bendy.ts flare).
        flare = new Spring(0, 260, 9);
        for (int i = 0; i < 2; i++) elw[i] = new Spring(0, 220, 26);
        lift = new Spring(0, 900 * k, 40 * c); sq = new Spring(1, 520 * k, 15 * c); bulge = new Spring(0, 420 * k, 14 * c);
        bend = new Spring(0, 160 * k, 11 * c); hip = new Spring(0, 200 * k, 12 * c); tilt = new Spring(0, 140 * k, 10 * c);
        neck[0] = 100; neck[1] = R.kid ? 147.2f : 125;
        hx = new Spring(neck[0], 380 * k, 15 * c); hy = new Spring(neck[1], 380 * k, 15 * c); hs = new Spring(1, 300 * k, 9 * c);
        for (int i = 0; i < 2; i++) { hands[i][0] = new Spring(R.rest[i][0], 150 * k, 10.5f * c); hands[i][1] = new Spring(R.rest[i][1], 150 * k, 10.5f * c); }
        headC = R.face == null ? null : new float[] {R.face[0] - neck[0], R.face[1] - neck[1], R.face[2]};
        stroke.setStyle(Paint.Style.STROKE);
        stroke.setStrokeJoin(Paint.Join.ROUND);
    }

    private Object lib(String key) { return stage.lib.get(scope + key); }
    private Part P(String key) { Object o = lib(key); return o instanceof Part ? (Part) o : null; }
    private Eyes E(String key) { Object o = lib(key); return o instanceof Eyes ? (Eyes) o : null; }
    private boolean has(String key) { return stage.lib.containsKey(scope + key); }
    private Part rest() { return P("b|"); }
    private Part body() { return "two".equals(holdName()) ? null : P(free[1] ? "b|wave" : "b|one"); }
    private String holdName() { return !free[0] ? "two" : !free[1] ? "one" : "none"; }
    private boolean ready() { return has("b|") && P("h|") != null && has("e|"); }

    // ---------- what the page asks
    void show(float x, float y, float w, float dx, float delay, float ms, long now) {
        this.x = x; this.y = y; this.wd = w; placed = true;
        slide = dx; slideDelay = delay; slideMs = ms; slideAt = now;
    }
    void move(float x, float y, float w) { if (gMs > 0) { gtx = x; gty = y; gtw = w; return; } this.x = x; this.y = y; this.wd = w; }
    /** Glides to a new place and size over `ms` (a screen whose character changes place, onboarding). */
    void glide(float x, float y, float w, float ms, long now) {
        if (!placed || ms <= 0) { gMs = 0; move(x, y, w); return; }
        gx = this.x; gy = this.y; gw = this.wd; gtx = x; gty = y; gtw = w; gAt = now; gMs = ms;
    }
    private float gx, gy, gw, gtx, gty, gtw, gMs; private long gAt;
    /** Where it may draw (its place's scrolling box, above the tab bar), null for anywhere. */
    android.graphics.RectF clip;
    /** Pinned to the page (stageAuto.ts): x, y and `clip` are in the page's own pixels, StageView moves it with the
     *  page's scroll, and `vclip` (this view's pixels) is the part of the window it may draw in. */
    boolean doc;
    android.graphics.RectF vclip;
    /** Off while the page scrolls it, is under a sheet or off screen (the page shows its still picture then). */
    boolean seen = true;
    void see(boolean on, long now) { if (on && !seen) { last = 0; seenAt = pop ? now - 160 : now; } seen = on; }
    private long seenAt;
    void hide(float dx, float ms, long now) { leaving = true; leaveDx = dx; leaveMs = Math.max(1, ms); leaveAt = now; }
    boolean gone(long now) { return leaving && now - leaveAt >= leaveMs; }
    void recycle() { eyeCache.clear(); }
    /** New pictures came in: eyes put together before them may be out of date. */
    void changed() { eyeCache.clear(); }

    // ---------- inside the flame (powerUp.ts): lit in the flame's colours (its gradient map as a colour matrix, blended
    // by k over `ms`), and the flame's low base drawn again over the feet (`front`, box units), so it stands in the fire.
    private float[] fireM; private float fireK0, fireK1, fireMs; private long fireAt;
    private Bitmap frontBm; private final RectF frontR = new RectF(); private float frontOp0, frontOp1, frontMs; private long frontAt;
    private final Paint layerP = new Paint(); private final float[] cmv = new float[20]; private float cmK = -1;
    void fire(JSONObject o, Bitmap front, long now) {
        JSONArray m = o.optJSONArray("m");
        if (m != null && m.length() == 20) { fireM = new float[20]; for (int i = 0; i < 20; i++) fireM[i] = (float) m.optDouble(i, 0); }
        fireK0 = fireK(now); fireK1 = (float) o.optDouble("k", 0); fireMs = (float) o.optDouble("ms", 0); fireAt = now;
        if (front != null) {
            frontBm = front;
            frontR.set((float) o.optDouble("fx"), (float) o.optDouble("fy"), (float) (o.optDouble("fx") + o.optDouble("fw")), (float) (o.optDouble("fy") + o.optDouble("fh")));
        }
        if (o.has("fop")) { frontOp0 = frontOp(now); frontOp1 = (float) o.optDouble("fop", 0); frontMs = (float) o.optDouble("fms", 0); frontAt = now; }
    }
    private float fireK(long now) {
        float p = fireMs > 0 ? StageEase.clamp((now - fireAt) / fireMs) : 1, q = 1 - p;
        return fireK0 + (fireK1 - fireK0) * (1 - q * q * q);
    }
    private float frontOp(long now) {
        float p = frontMs > 0 ? StageEase.clamp((now - frontAt) / frontMs) : 1;
        return frontOp0 + (frontOp1 - frontOp0) * p;
    }

    void act(String a, JSONObject o, long now) {
        switch (a) {
            case "play": {
                Object v = lib("t|" + o.optString("key"));
                if (v instanceof Track) { cur = (Track) v; curAt = now; }
                break;
            }
            case "face": {
                String k = o.optString("key", "");
                if (k.isEmpty()) { faceO = null; break; }
                faceO = k; faceTill = now + (long) o.optDouble("ms", 1600);
                break;
            }
            case "stop": cur = null; break;
        }
    }

    // ---------- the moment's wants (bendyStage.ts `want()`)
    private void want(long now) {
        if (cur != null) {
            float fr = (now - curAt) * 0.06f; // frames of 1/60 s, with the fraction between two
            int i = (int) fr;
            // A move that ends off screen (a leap that drops back down) is held at its last frame while it fades out,
            // never sprung back to where it stood.
            if (i >= cur.n && leaving) { w.frame(cur, cur.n - 1); return; }
            if (i >= cur.n) cur = null;
            else { w.frame(cur, fr); return; }
        }
        w.reset();
        float T = t, amp = bold ? 1 : 0.8f, B = 3.2f;
        w.sq = 1 + 0.016f * amp * (float) Math.sin(T * Math.PI * 2 / B);
        w.bulge = 0.022f * amp * (float) Math.sin(T * Math.PI * 2 / B);
        w.bend = 2 * amp * (float) Math.sin(T * Math.PI * 2 / 4.6);
        w.tilt = -1.6f * (float) Math.sin(T * Math.PI * 2 / 7.4 + 0.8);
    }
    private static final float[][] DART = {{0, 0, 0}, {0.21f, -4.5f, 0}, {0.33f, 0, 0}, {0.58f, 4, -2.5f}, {0.66f, 4.5f, 0}, {0.78f, 0, 0}, {0.92f, -3, 1.5f}, {0.97f, 0, 0}};

    // ---------- the body's curve: a point at height v (0 = the feet, 1 = the neck) and its width there
    private float H() { return BASE - neck[1]; }
    private float bx(float v) { return (bend.x * v * v + hip.x * (float) Math.sin(Math.PI * Math.min(1, Math.max(0, v)))) * fbend; }
    private float wx(float v) { float sy = Math.max(0.5f, sq.x); return (float) (1 / Math.sqrt(sy)) * (1 + bulge.x * (float) Math.sin(Math.PI * Math.min(1, Math.max(0, v))) + flare.x * hemK(v)); }
    /** How much of the hem's flare a height of the body takes (bendy.ts hemK): all of it at the hem (0.12), easing in
     *  from the feet on the ground and gone by the waist. */
    private static float hemK(float v) {
        if (v <= 0 || v >= 0.7f) return 0;
        float f = Math.max(0, (v - 0.12f) / 0.58f);
        return (float) Math.sin(Math.PI / 2 * Math.min(1, v / 0.12f)) * (1 - f) * (1 - f);
    }
    private float Y(float v) { return BASE - lift.x - v * H() * sq.x; }
    private final float[] atO = new float[2];
    /** Where a point of the resting body (box units) is now (into `o`). */
    private float[] at(float x, float y, float[] o) { float v = (BASE - y) / H(); o[0] = 100 + (x - 100) * wx(v) + bx(v); o[1] = Y(v); return o; }

    /** Moves the springs on by `dt` seconds (bendy.ts `step()`). */
    private void step(float dt) {
        int n = Math.max(1, (int) Math.ceil(dt / (1 / 480f)));
        float h = dt / n;
        for (int i = 0; i < 2; i++) elT[i] = w.hasEl[i] && free[i] ? w.el[i] : null;
        for (int i = 0; i < n; i++) tick(h);
        t += dt; face = w.face; open[0] = w.open[0]; open[1] = w.open[1];
        mtx = w.tx; mty = w.ty; mrot = w.rot; myaw = w.yaw; msc = w.sc;
        for (int i = 0; i < 2; i++) shape[i] = w.shape[i] != null ? w.shape[i] : w.open[i] ? "open" : null;
        // The rubber arms take over as soon as a free hand is asked to move, and hand back to the drawn ones once both
        // hands are home and still.
        if (rest() != null) {
            // No cross-fade (bendy.ts): the rubber arms take over at once, and hand back only once home and still.
            boolean busy = false, home = true;
            if (body() == null && (free[0] || free[1])) { ao = 0; return; }
            for (int i = 0; i < 2; i++) {
                if (!free[i]) continue;
                if (w.hasAt[i] || w.hasHand[i]) { busy = true; break; }
                float[] r = at(R.rest[i][0], R.rest[i][1], atO);
                Spring X = hands[i][0], Yy = hands[i][1];
                double d = Math.hypot(X.x - r[0], Yy.x - r[1]), sp = Math.hypot(X.v, Yy.v);
                if (d > R.r * 0.22f || sp > 40) busy = true;
                if (d > R.r * 0.05f || sp > 10) home = false;
            }
            if (busy) ao = 1; else if (home) ao = Math.max(0, ao - dt / 0.18f);
        } else ao = 1;
    }
    private boolean settled() {
        Spring[] sp = {sq, bulge, bend, hip, tilt, hs, dip, flare};
        for (Spring s : sp) if (Math.abs(s.v) >= 0.02f) return false;
        for (Spring[] h : hands) if (Math.abs(h[0].v) + Math.abs(h[1].v) >= 0.5f) return false;
        return ao == 0;
    }
    private final float[] nk = new float[2], S = new float[2], T2 = new float[2], fc = new float[3];
    private void tick(float dt) {
        float snap = w.snap;
        lift.x = w.lift;
        Spring[] loose = {sq, bulge, bend, hip, tilt};
        float c0q = sq.c, c0b = bulge.c, c0e = bend.c, c0h = hip.c, c0t = tilt.c;
        if (w.wob != 1) for (Spring s : loose) s.c *= w.wob;
        float k0 = sq.k, cq = sq.c; sq.k = k0 * snap; if (bold) sq.c = cq * (float) Math.sqrt(snap);
        sq.step(w.sq, dt); sq.k = k0; sq.c = cq;
        bulge.step(w.bulge, dt); bend.step(w.bend, dt); hip.step(w.hip, dt); tilt.step(w.tilt, dt); dip.step(w.dip, dt);
        flare.step(w.flare, dt);
        for (int i = 0; i < 2; i++) {
            elw[i].step(elT[i] != null ? 1 : 0, dt);
            float[] T = elT[i], E = elE[i];
            if (T != null && (E == null || elw[i].x < 0.02f)) elE[i] = new float[]{T[0], T[1]};
            else if (T != null) { float a = 1 - (float) Math.exp(-dt * 16); E[0] += (T[0] - E[0]) * a; E[1] += (T[1] - E[1]) * a; }
        }
        if (w.wob != 1) { sq.c = c0q; bulge.c = c0b; bend.c = c0e; hip.c = c0h; tilt.c = c0t; }
        // The head chases the top of the body's curve, and squashes after the body does.
        at(100, neck[1], nk);
        hx.step(nk[0], dt); hy.step(nk[1], dt); hs.step(sq.x, dt);
        float ox = hx.x - nk[0], oy = hy.x - nk[1], od = (float) Math.hypot(ox, oy), M = (bold ? 5 : 3.5f) * fhead;
        if (od > M) { hx.x = nk[0] + ox / od * M; hy.x = nk[1] + oy / od * M; hx.v *= 0.6f; hy.v *= 0.6f; }
        for (int i = 0; i < 2; i++) {
            boolean ab = free[i] && w.hasAt[i];
            at(R.sh[i][0], R.sh[i][1], S);
            boolean hw = free[i] && !ab && w.hasHand[i];
            // A raised hand reaches further (the head is big against the arm): up beside the head (bendy.ts reachUp).
            float hy0 = hw ? w.hands[i][1] : 0;
            float up = !hw || hy0 >= 0 ? 1 : R.kid ? 1.4f : 1 + 0.45f * Math.min(1, Math.max(0, (-hy0 - 0.4f) / 0.5f));
            boolean onFace = hw && w.front[i];
            fr[i] = onFace; hzv[i] = hw ? w.hz[i] : 0;
            if (ab) at(w.at[i][0], w.at[i][1], T2);
            else if (hw) { T2[0] = S[0] + w.hands[i][0] * R.len; T2[1] = S[1] + w.hands[i][1] * up * R.len; }
            else at(R.rest[i][0], R.rest[i][1], T2);
            // A raised hand goes beside the head, never over the face (unless it is meant to be on it: bendy.ts front).
            if (hw && headC != null && !onFace) {
                faceAt(fc);
                float ex = T2[0] - fc[0], ey = T2[1] - fc[1], ed = (float) Math.hypot(ex, ey); if (ed == 0) ed = 1;
                float m = fc[2] + R.r * (w.open[i] ? 1.55f : 1.15f);
                if (ed < m) {
                    float sd = i == 1 ? 1 : -1, ux = ex * sd > 0 ? ex / ed : sd * 0.7f, uy = ex * sd > 0 ? ey / ed : -0.7f;
                    T2[0] = fc[0] + ux * m; T2[1] = fc[1] + uy * m;
                }
            }
            Spring X = hands[i][0], Yy = hands[i][1];
            float hk = X.k, hc = X.c;
            X.k = Yy.k = hk * w.arm; X.c = Yy.c = hc * (float) Math.sqrt(w.arm) * (bold ? 1.15f : 1);
            X.step(T2[0], dt); Yy.step(T2[1], dt); X.k = Yy.k = hk; X.c = Yy.c = hc;
            // On its way too: it slides round the face, never over it.
            if (headC != null && !ab && !onFace) {
                faceAt(fc);
                float ex = X.x - fc[0], ey = Yy.x - fc[1], ed = (float) Math.hypot(ex, ey); if (ed == 0) ed = 1;
                float m = fc[2] + R.r * (w.open[i] ? 1.45f : 1.05f);
                if (ed < m && ey < fc[2] * 1.1f) {
                    float ux = ex / ed, uy = ey / ed, vin = X.v * ux + Yy.v * uy;
                    X.x = fc[0] + ux * m; Yy.x = fc[1] + uy * m;
                    if (vin < 0) { X.v -= vin * ux; Yy.v -= vin * uy; }
                }
            }
            // Hands never go through the floor.
            float floor = 250 - lift.x - R.r;
            if (Yy.x > floor) { Yy.x = floor; if (Yy.v > 0) Yy.v *= -0.2f; }
        }
    }
    /** The face as a circle where it is now (into `o`: x, y, r). */
    private void faceAt(float[] o) {
        float[] C = headC;
        float sc = (float) Math.max(Math.hypot(hL[0], hL[1]), Math.hypot(hL[2], hL[3]));
        o[0] = hx.x + hL[0] * C[0] + hL[2] * C[1]; o[1] = hy.x + dip.x + hL[1] * C[0] + hL[3] * C[1]; o[2] = C[2] * sc;
    }

    // ---------- drawing
    /** Draws this moment; true while it should keep being drawn. */
    boolean draw(Canvas c, long now) {
        if (!placed) return false;
        if (gMs > 0) {
            float p = StageEase.clamp((now - gAt) / gMs), q = 1 - p, e = 1 - q * q * q * (1 - 1.6f * p);
            x = gx + (gtx - gx) * e; y = gy + (gty - gy) * e; wd = gw + (gtw - gw) * e;
            if (p >= 1) { gMs = 0; x = gtx; y = gty; wd = gtw; }
        }
        if (!seen) return leaving;
        if (!ready()) return leaving;
        if (readyAt == 0) readyAt = pop ? now - 200 : now;
        float alpha = StageEase.clamp((now - readyAt) / 200f), dx = 0;
        if (slideMs > 0 || slide != 0) {
            float p = slideMs > 0 ? StageEase.clamp((now - slideAt - slideDelay) / slideMs) : 1;
            float e = StageEase.SLIDE.at(p);
            dx = slide * (1 - e);
            alpha *= StageEase.clamp(e);
        }
        if (seenAt != 0) alpha *= StageEase.clamp((now - seenAt) / 160f);
        if (leaving) {
            float p = StageEase.clamp((now - leaveAt) / leaveMs);
            dx += leaveDx * StageEase.IN.at(p);
            alpha *= 1 - p;
        }
        float dt = last != 0 ? Math.min(0.05f, Math.max(0, (now - last) / 1000f)) : 1 / 60f;
        sameNow = last != 0 && now == last;
        last = now; if (!sameNow) lastDt = Math.max(1 / 240f, dt);
        want(now);
        // The face: the move's, else one asked for (for a while), else the resting one; only once its pictures are in.
        if (faceO != null && now > faceTill) faceO = null;
        String f = !w.face.isEmpty() ? w.face : faceO != null ? faceO : "";
        if (!f.isEmpty() && P("h|" + f) == null) f = "";
        w.face = f;
        // The pupils dart round at rest (not while acting or showing a face).
        look[0] = 0; look[1] = 0;
        if (cur == null && faceO == null) {
            float p = (t % 11.6f) / 11.6f;
            for (float[] d : DART) if (p >= d[0]) { look[0] = d[1]; look[1] = d[2]; }
        } else if (cur != null) { look[0] = w.lookX; look[1] = w.lookY; }
        step(dt);
        if (alpha <= 0) return true;
        a255 = Math.round(alpha * 255);
        bmp.setAlpha(a255);

        c.save();
        if (clip != null) c.clipRect(clip);
        float u = wd / 200f;
        c.translate(x + dx, y);
        c.scale(u, u);
        shadow(c);
        boolean moved = mtx != 0 || mty != 0 || mrot != 0 || msc != 1;
        int ms0 = moved ? c.save() : 0;
        if (moved) {
            c.translate(mtx + PX, -mty + PY);
            if (mrot != 0) c.rotate(mrot);
            if (msc != 1) c.scale(msc == 0 ? 0.001f : msc, msc == 0 ? 0.001f : msc);
            c.translate(-PX, -PY);
        }
        float k = fireM != null ? fireK(now) : 0;
        if (k > 0.002f) {
            if (Math.abs(k - cmK) > 0.001f) {
                for (int i = 0; i < 20; i++) cmv[i] = k * fireM[i] + (1 - k) * (i % 6 == 0 && i < 19 ? 1 : 0);
                layerP.setColorFilter(new ColorMatrixColorFilter(new ColorMatrix(cmv)));
                cmK = k;
            }
            rf.set(-60, -140, 260, 280);
            c.saveLayer(rf, layerP);
            paint(c);
            c.restore();
        } else paint(c);
        if (moved) c.restoreToCount(ms0);
        float fo = frontBm != null ? frontOp(now) : 0;
        if (fo > 0.002f) {
            bmp.setAlpha(Math.round(fo * a255));
            c.drawBitmap(frontBm, null, frontR, bmp);
            bmp.setAlpha(a255);
        }
        c.restore();
        return true;
    }

    /** The shadow on the ground, smaller while up (outside the flame's light, as the web's .sf-shadow). */
    private void shadow(Canvas c) {
        // None while the character is still below its ground (a leap coming up from under the screen).
        float up = Math.max(0, lift.x + mty), sk = Math.max(0, 1 - up / 130);
        if (mty <= -4 || sk <= 0) return;
        c.save(); c.translate(100 + mtx, 247.8f); c.scale(sk * wx(0) * msc, sk * msc);
        float rx = R.kid ? 46 : 56;
        rf.set(-rx, -5.2f, rx, 5.2f);
        fill.setColor(Color.BLACK); fill.setAlpha(Math.round(0.16f * Math.max(0, 1 - up / 100) * a255));
        c.drawOval(rf, fill);
        c.restore();
    }

    /** The body's turned picture's pose (the arms that act are left off it, as the pose's body). */
    private String turnPose() { String h = holdName(); return "two".equals(h) ? "" : "one".equals(h) ? "one" : "wave"; }
    private void paint(Canvas c) {
        int ti = turnIndex(myaw);
        if (ti != 0) {
            Part tb = P("b|" + turnPose() + "|y" + ti), th = P("h|" + face + "|y" + ti);
            if (th == null) th = P("h||y" + ti);
            if (tb != null && th != null) { turnedPaint(c, tb, th, (float) (ti * 2 * Math.PI / TURN_N)); return; }
        }
        yon = false; hasPh[0] = hasPh[1] = false; pti = -1;
        boolean cape = R.cape, live = ao > 0 || rest() == null;
        Part rs = rest();
        // Handing back (the hands home and still): the resting picture whole, the rubber arms fading out over it
        // (bendy.ts): the resting picture is never drawn over a rubber arm.
        boolean fading = rs != null && ao < 1;
        int full = a255, armA = fading ? Math.round(ao * a255) : a255;
        Arm[] arms = new Arm[2];
        if (live) for (int i = 0; i < 2; i++) if (free[i]) arms[i] = arm(i);
        float[][] smear = new float[2][];
        if (live && bold && !fading) for (int i = 0; i < 2; i++) if (arms[i] != null) smear[i] = smearOf(i);
        // A sleeve lies behind the body while its hand is near home (as the drawn arms do at rest) and swings in front
        // of it as the hand moves away (bendy.ts `front`).
        a255 = armA;
        if (cape) for (Arm A : arms) if (A != null) hose(c, A, 1);
        if (!cape) for (Arm A : arms) if (A != null) hose(c, A, 0);
        a255 = full;
        warp(c, fading || !live ? rs : body(), 1);
        if (!cape) for (int i = 0; i < 2; i++) if (arms[i] != null) {
            float f = front(i);
            if (f > 0.01f) { a255 = Math.round(armA * f); hose(c, arms[i], 0); }
        }
        a255 = armA;
        if (!cape) for (int i = 0; i < 2; i++) if (arms[i] != null && !fr[i]) hand(c, arms[i], i);
        a255 = full;
        head(c);
        Part fore = P("f|");
        if (fore != null) { float fa = free[1] ? 1 - ao : 1; if (fa > 0.01f) warp(c, fore, fa); }
        a255 = armA;
        if (cape) for (Arm A : arms) if (A != null) hose(c, A, 2);
        for (int i = 0; i < 2; i++) if (smear[i] != null && arms[i] != null) streak(c, arms[i].H, smear[i]);
        if (cape) for (int i = 0; i < 2; i++) if (arms[i] != null) hand(c, arms[i], i);
        // A hand on the face (bendy.ts front): its sleeve and hand over the head.
        if (!cape) for (int i = 0; i < 2; i++) if (arms[i] != null && fr[i]) { hose(c, arms[i], 0); hand(c, arms[i], i); }
        a255 = full;
    }

    /** The character turned round (bendy.ts `turnedFigure`): the pictures drawn at that angle, the rubber arms carried
     *  round with it, the far arm behind the body, the near one in front; a hand going fast smears. */
    private void turnedPaint(Canvas c, Part body, Part head, float psi) {
        yc = (float) Math.cos(psi); ys = (float) Math.sin(psi); yon = true;
        boolean cape = R.cape;
        int ti = Math.round((float) (psi * TURN_N / (2 * Math.PI)));
        boolean stepped = ti != pti && !sameNow; if (!sameNow) pti = ti;
        Arm[] arms = new Arm[2]; float[] z = new float[2]; float[][] sm = new float[2][];
        for (int i = 0; i < 2; i++) {
            if (!free[i]) continue;
            Arm A = arm(i); arms[i] = A;
            z[i] = -(R.sh[i][0] - 100) * ys + 4 * yc;
            if (!sameNow || !hasPh[i]) {
                boolean k = hasPh[i] && !stepped;
                pv[i][0] = k ? (A.H[0] - ph[i][0]) / lastDt : 0; pv[i][1] = k ? (A.H[1] - ph[i][1]) / lastDt : 0;
                ph[i][0] = A.H[0]; ph[i][1] = A.H[1]; hasPh[i] = true;
            }
            float vx = pv[i][0], vy = pv[i][1];
            sm[i] = bold ? smearAt(A.H[0], A.H[1], vx, vy) : null;
        }
        for (int i = 0; i < 2; i++) if (arms[i] != null && z[i] < 0) { hose(c, arms[i], 0); hand(c, arms[i], i); }
        warp(c, body, 1);
        // A cape lies over the shoulders from every side (bendy.ts): the whole arm under it, the forearm and hand over it.
        nearArms(c, arms, z, sm, false, 0, !cape);
        head(c, head);
        if (cape) nearArms(c, arms, z, sm, false, 2, true);
        nearArms(c, arms, z, sm, true, 0, true);
    }
    /** A near hand raised above the shoulder is beside the head, nearer the viewer than the head: its arm goes over it
     *  (bendy.ts `above`); so does a hand meant to be on the face. */
    private boolean above(int i, Arm A) { return fr[i] || (Math.abs(ys) > (yc < 0 ? 0.5f : 0.8f) && A.H[1] < A.S[1] - 0.3f * R.len); }
    /** The near arms: those going over the head (`over`) or the rest. */
    private void nearArms(Canvas c, Arm[] arms, float[] z, float[][] sm, boolean over, int part, boolean withHand) {
        for (int i = 0; i < 2; i++) if (arms[i] != null && z[i] >= 0 && above(i, arms[i]) == over) {
            hose(c, arms[i], part);
            if (!withHand) continue;
            if (sm[i] != null) streak(c, arms[i].H, sm[i]);
            hand(c, arms[i], i);
        }
    }

    private final float[] frO = new float[2];
    /** How far in front of the body a sleeve lies: 0 near home, 1 once the hand has moved a good way off. */
    private float front(int i) {
        float[] r = at(R.rest[i][0], R.rest[i][1], frO);
        float q = StageEase.clamp(((float) Math.hypot(hands[i][0].x - r[0], hands[i][1].x - r[1]) / R.len - 0.08f) / 0.37f);
        return q * q * (3 - 2 * q);
    }

    /** A picture of the body (box units at rest) drawn along the body's curve: one mesh, a row per slice. */
    private void warp(Canvas c, Part p, float alpha) {
        if (p == null || p.bm == null) return;
        float hw = p.w / 2, vr = 0;
        float v0 = (BASE - p.y - p.h) / H(), dv = p.h / H() / 8, w0 = wx(v0);
        for (int j = 0; j < 8; j++) { float w1 = wx(v0 + dv * (j + 1)); vr += Math.abs(w1 - w0); w0 = w1; }
        int N = Math.min(72, Math.max(10, (int) Math.ceil(hw * vr / 0.35f)));
        int need = (N + 1) * 4;
        if (mesh.length < need) mesh = new float[need];
        for (int j = 0; j <= N; j++) {
            float yy = p.y + p.h * j / N, v = (BASE - yy) / H(), a = wx(v), b = bx(v), Yv = Y(v);
            mesh[j * 4] = 100 + (p.x - 100) * a + b; mesh[j * 4 + 1] = Yv;
            mesh[j * 4 + 2] = 100 + (p.x + p.w - 100) * a + b; mesh[j * 4 + 3] = Yv;
        }
        bmp.setAlpha(Math.round(alpha * a255));
        c.drawBitmapMesh(p.bm, 1, N, mesh, 0, null, 0, bmp);
        bmp.setAlpha(a255);
    }

    private final float[] M = new float[6];
    private void head(Canvas c) { head(c, null); }
    /** `turned`: the head drawn turned round, its face already on it (no eyes or face over it). */
    private void head(Canvas c, Part turned) {
        String f = face;
        Part h = turned; if (h == null) h = P("h|" + f); if (h == null) h = P("h|");
        Eyes e = turned != null ? null : E("e|" + f); if (e == null && turned == null) e = E("e|");
        Part o = turned != null ? null : P("h|" + f) != null ? P("o|" + f) : P("o|");
        float slope = 2 * bend.x * fbend / (H() * sq.x);
        double ang = Math.atan(slope) * 0.9 + tilt.x * fhead * Math.PI / 180;
        float cl = R.cape ? 0.6f : 1;
        float hsx = Math.max(0.6f, hs.x), k0 = 1 + (hsx - 1) * (bold ? 0.6f * cl : 0.45f) * fhead, k = bold ? Math.min(1.18f, Math.max(0.82f, k0)) : k0;
        float ca = (float) Math.cos(ang), sa = (float) Math.sin(ang), qx = (float) (1 / Math.sqrt(k));
        M[0] = ca * qx; M[1] = sa * qx; M[2] = -sa * k; M[3] = ca * k;
        if (bold) {
            float vx = hx.v, vy = hy.v, sp = (float) Math.hypot(vx, vy), st = 1 + Math.min(0.22f * cl, Math.max(0, sp - 80) * 0.0009f * cl * fhead);
            if (st > 1.002f) {
                float ux = vx / sp, uy = vy / sp, q = (float) (1 / Math.sqrt(st)), S0 = q + (st - q) * ux * ux, S1 = (st - q) * ux * uy, S3 = q + (st - q) * uy * uy;
                float a = S0 * M[0] + S1 * M[1], b = S1 * M[0] + S3 * M[1], cc = S0 * M[2] + S1 * M[3], d = S1 * M[2] + S3 * M[3];
                M[0] = a; M[1] = b; M[2] = cc; M[3] = d;
            }
        }
        M[4] = hx.x - M[0] * neck[0] - M[2] * neck[1]; M[5] = hy.x + dip.x - M[1] * neck[0] - M[3] * neck[1];
        hL[0] = M[0]; hL[1] = M[1]; hL[2] = M[2]; hL[3] = M[3];
        if (h != null && R.cape) cape(c, h);
        c.save();
        concat(c, M[0], M[1], M[2], M[3], M[4], M[5]);
        if (h != null && !R.cape) drawPart(c, h);
        if (e != null) {
            float blink = f.isEmpty() ? blink() : 1;
            c.save();
            float wow = "wow".equals(f) ? 1.14f : 1;
            float fe = bold ? Math.min(1.15f, Math.max(0.8f, 1 + (hsx - 1) * 0.4f)) * wow : 1;
            float fx = bold ? ("wow".equals(f) ? 1.12f : 1) / (float) Math.sqrt(fe / wow) : 1;
            if (blink != 1 || fe != 1) { c.translate(e.cx, e.cy); c.scale(fx, blink * fe); c.translate(-e.cx, -e.cy); }
            if (e.whole != null) drawPart(c, e.whole);
            else drawEyes(c, e, f, look[0], look[1]);
            c.restore();
        }
        if (o != null) drawPart(c, o);
        c.restore();
    }
    private void concat(Canvas c, float a, float b, float cc, float d, float e, float f) {
        mv[0] = a; mv[1] = cc; mv[2] = e; mv[3] = b; mv[4] = d; mv[5] = f; mv[6] = 0; mv[7] = 0; mv[8] = 1;
        mx.setValues(mv);
        c.concat(mx);
    }
    /** A head with a cape: above the chin it turns with the head; below, the cloth is pulled from the head's place to
     *  the body's, row by row, so it always lies on the shoulders however the body bends. */
    private void cape(Canvas c, Part h) {
        float ys = Math.max(h.y, neck[1] - 8), ye = Math.min(h.y + h.h, R.sh[0][1] + 4), yb = h.y + h.h;
        float x0 = h.x, x1 = h.x + h.w;
        float vr = 0, w0 = capeX(x1, ys, ys, ye) - capeX(x0, ys, ys, ye);
        for (int j = 0; j < 8; j++) { float yy = ys + (yb - ys) * (j + 1) / 8, w1 = capeX(x1, yy, ys, ye) - capeX(x0, yy, ys, ye); vr += Math.abs(w1 - w0) / 2; w0 = w1; }
        int N = Math.min(64, Math.max(12, (int) Math.ceil(vr / 0.35f)));
        // One mesh over the whole picture: rows above the chin follow the head alone.
        int rows = N + (ys > h.y + 0.5f ? 2 : 0);
        int need = (rows + 1) * 4;
        if (mesh.length < need) mesh = new float[need];
        float[] q = new float[2];
        for (int j = 0; j <= rows; j++) {
            float yy = h.y + h.h * j / rows;
            capeMap(x0, yy, ys, ye, q); mesh[j * 4] = q[0]; mesh[j * 4 + 1] = q[1];
            capeMap(x1, yy, ys, ye, q); mesh[j * 4 + 2] = q[0]; mesh[j * 4 + 3] = q[1];
        }
        c.drawBitmapMesh(h.bm, 1, rows, mesh, 0, null, 0, bmp);
    }
    private final float[] cq = new float[2];
    private float capeX(float x, float y, float ys, float ye) { capeMap(x, y, ys, ye, cq); return cq[0]; }
    private void capeMap(float x, float y, float ys, float ye, float[] o) {
        float uu = Math.min(1, Math.max(0, (y - ys) / Math.max(1, ye - ys))), ww = uu * uu * (3 - 2 * uu);
        float v = (BASE - y) / H(), bw = 1 + (wx(v) - 1) * 0.4f, bX = 100 + (x - 100) * bw + bx(v), bY = Y(v);
        float hxx = M[0] * x + M[2] * y + M[4], hyy = M[1] * x + M[3] * y + M[5];
        o[0] = hxx + (bX - hxx) * ww; o[1] = hyy + (bY - hyy) * ww;
    }
    private float blink() { float q = (t % 4.2f) / 4.2f; return q > 0.6f && q < 0.64f ? 0.12f + 0.88f * Math.abs(q - 0.62f) / 0.02f : 1; }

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
            bm.prepareToDraw();
            m = new Part(); m.bm = bm; m.x = x0; m.y = y0; m.w = x1 - x0; m.h = y1 - y0;
            if (eyeCache.size() > 40) eyeCache.clear();
            eyeCache.put(id, m);
        }
        drawPart(c, m);
    }

    // ---------- the arms: a soft hose from the shoulder (on the curve) to the hand, bowed outward and dragged behind
    static final class Arm { final float[] S = new float[2], C = new float[2], W = new float[2], H = new float[2]; float ang; float sd; }
    /** A hand moving fast: [a, Px, Py, ux, uy], or null. Never into the face. */
    private float[] smearOf(int i) { Spring X = hands[i][0], Yy = hands[i][1]; return smearAt(X.x, Yy.x, X.v, Yy.v); }
    /** A hand at (Hx, Hy) moving at (vx, vy) units a second: its smear, or null. */
    private float[] smearAt(float Hx, float Hy, float vx, float vy) {
        float sp = (float) Math.hypot(vx, vy), a = Math.min(1, Math.max(0, (sp - 520) / 480));
        if (a <= 0) return null;
        float r = R.r, ux = vx / sp, uy = vy / sp;
        float L = Math.min(sp * 0.03f, r * 1.7f) * a;
        if (headC != null) {
            faceAt(fc);
            float m = fc[2] + r * 1.05f;
            for (int k = 1; k <= 8; k++) {
                float d = L * k / 8, qx = Hx - ux * d, qy = Hy - uy * d;
                if (Math.hypot(qx - fc[0], qy - fc[1]) < m) { L = L * (k - 1) / 8; break; }
            }
        }
        if (L < r * 0.25f) return null;
        return new float[] {a, Hx - ux * L, Hy - uy * L, ux, uy};
    }
    /** The hand's smear: the hand itself drawn out back along its path, narrowing to a round end. */
    private void streak(Canvas c, float[] H, float[] m) {
        float r = R.r, nx = -m[4], ny = m[3], tt = r * (1 - 0.32f * m[0]);
        float an = (float) Math.toDegrees(Math.atan2(ny, nx));
        fill.setColor(R.skin); fill.setAlpha(Math.round(Color.alpha(R.skin) / 255f * a255));
        path.reset();
        path.moveTo(H[0] + nx * r, H[1] + ny * r); path.lineTo(m[1] + nx * tt, m[2] + ny * tt);
        rf.set(m[1] - tt, m[2] - tt, m[1] + tt, m[2] + tt);
        path.arcTo(rf, an, 180, false);
        path.lineTo(H[0] - nx * r, H[1] - ny * r); path.close();
        c.drawPath(path, fill);
    }
    private Arm arm(int i) {
        Arm A = new Arm();
        float sd = i == 1 ? 1 : -1;
        at(R.sh[i][0], R.sh[i][1], A.S);
        Spring X = hands[i][0], Yy = hands[i][1];
        A.H[0] = X.x; A.H[1] = Yy.x;
        if (yon) {
            // Turned round (bendy.ts): the shoulder and the hand carried round the body, the hand a little in front of it,
            // the elbow bowing out from the side the shoulder now shows on (seen from the side: backwards).
            A.S[0] = 100 + (A.S[0] - 100) * yc; A.H[0] = 100 + (A.H[0] - 100) * yc + (HAND_Z + hzv[i] * R.len) * ys;
            float q = (R.sh[i][0] - 100) * yc;
            sd = Math.abs(q) > 8 ? Math.signum(q) : ys > 0 ? -1 : 1;
        }
        float dx = A.H[0] - A.S[0], dy = A.H[1] - A.S[1], d = (float) Math.hypot(dx, dy); if (d == 0) d = 1;
        float L = R.len, a = d < L ? d * (float) Math.sqrt((L / d - 1) * 3 / 8) : 0;
        float nx = -dy / d, ny = dx / d;
        if (nx * sd + ny * 0.25f < 0) { nx = -nx; ny = -ny; }
        float vp = (X.v * nx + Yy.v * ny) * -0.03f * farms;
        float bow = Math.max(-26, Math.min(30, 2 * a + 3 + vp));
        A.C[0] = A.S[0] + dx / 2 + nx * bow; A.C[1] = A.S[1] + dy / 2 + ny * bow;
        float ew = elw[i].x; float[] eT = elE[i] != null ? elE[i] : elT[i];
        if (ew > 0.001f && eT != null) {
            float[] E = at(eT[0], eT[1], new float[2]);
            float cex = 2 * E[0] - (A.S[0] + A.H[0]) / 2, cey = 2 * E[1] - (A.S[1] + A.H[1]) / 2, k = Math.min(1, ew);
            A.C[0] += (cex - A.C[0]) * k + nx * vp * 0.5f * k; A.C[1] += (cey - A.C[1]) * k + ny * vp * 0.5f * k;
        }
        float cx = A.H[0] - A.C[0], cy = A.H[1] - A.C[1], cd = (float) Math.hypot(cx, cy); if (cd == 0) cd = 1;
        // bendy.ts: near the hand (or pointing back at the shoulder) the bend's direction swings, so the hand leans to
        // the shoulder-to-hand line (the cuff covered the fist for two frames of the 5 in a row's punch).
        float sx = A.H[0] - A.S[0], sy = A.H[1] - A.S[1], sdd = (float) Math.hypot(sx, sy); if (sdd == 0) sdd = 1;
        float dot = (cx * sx + cy * sy) / (cd * sdd);
        float lw = Math.min(1, Math.max(0, Math.max((R.r * 1.6f - cd) / (R.r * 1.2f), (0.25f - dot) / 0.5f)));
        if (lw > 0) {
            cx = cx / cd * (1 - lw) + sx / sdd * lw; cy = cy / cd * (1 - lw) + sy / sdd * lw;
            cd = (float) Math.hypot(cx, cy); if (cd == 0) cd = 1;
        }
        A.W[0] = A.H[0] - cx / cd * R.r * 0.55f; A.W[1] = A.H[1] - cy / cd * R.r * 0.55f;
        A.ang = (float) Math.atan2(cy, cx); A.sd = sd;
        return A;
    }
    /** part: 0 all, 1 the upper arm, 2 the forearm. */
    /** bendy.ts hose: a forearm over a cape is square at the elbow but round at the wrist, as the hand is cut where a round
     *  sleeve end lies over it (animeHand): a square end there left a hole in the hand. */
    private void wristEnd(Canvas c, int part, int col, float w, float x, float y) {
        if (part != 2) return;
        int fc = fill.getColor(), fa = fill.getAlpha();
        fill.setColor(col); fill.setAlpha(Math.round(Color.alpha(col) / 255f * a255)); c.drawCircle(x, y, w / 2, fill);
        fill.setColor(fc); fill.setAlpha(fa);
    }
    private void hose(Canvas c, Arm A, int part) {
        float p0x = A.S[0], p0y = A.S[1], p1x = A.C[0], p1y = A.C[1], p2x = A.W[0], p2y = A.W[1];
        if (part != 0) {
            float mxx = (p0x + 2 * p1x + p2x) / 4, myy = (p0y + 2 * p1y + p2y) / 4;
            if (part == 1) { p1x = (p0x + p1x) / 2; p1y = (p0y + p1y) / 2; p2x = mxx; p2y = myy; }
            else { p0x = mxx; p0y = myy; p1x = (A.C[0] + A.W[0]) / 2; p1y = (A.C[1] + A.W[1]) / 2; }
        }
        path.reset(); path.moveTo(p0x, p0y); path.quadTo(p1x, p1y, p2x, p2y);
        stroke.setStrokeCap(part == 2 ? Paint.Cap.BUTT : Paint.Cap.ROUND);
        stroke.setColor(R.shade); stroke.setAlpha(Math.round(Color.alpha(R.shade) / 255f * a255)); stroke.setStrokeWidth(R.ws);
        c.drawPath(path, stroke); wristEnd(c, part, R.shade, R.ws, p2x, p2y);
        if (!R.anime) {
            stroke.setColor(R.sleeve); stroke.setAlpha(Math.round(Color.alpha(R.sleeve) / 255f * a255)); stroke.setStrokeWidth(R.w);
            c.drawPath(path, stroke); wristEnd(c, part, R.sleeve, R.w, p2x, p2y);
            return;
        }
        // Anime (figure.ts arm5): the sleeve in its cel colour, the lit cloth narrower and laid 3.5 units towards the light
        // over it, so the underside shows as a hard step. A forearm's square end over a cape stays where it is.
        stroke.setColor(R.cel); stroke.setAlpha(Math.round(Color.alpha(R.cel) / 255f * a255)); stroke.setStrokeWidth(R.w);
        c.drawPath(path, stroke); wristEnd(c, part, R.cel, R.w, p2x, p2y);
        float o = -3.5f * (R.r / 25), q0 = part == 2 ? 0 : o;
        path.reset(); path.moveTo(p0x + q0, p0y + q0); path.quadTo(p1x + o, p1y + o, p2x + o, p2y + o);
        stroke.setColor(R.sleeve); stroke.setAlpha(Math.round(Color.alpha(R.sleeve) / 255f * a255)); stroke.setStrokeWidth(R.w * (31f / 38f));
        c.drawPath(path, stroke); wristEnd(c, part, R.sleeve, R.w * (31f / 38f), p2x + o, p2y + o);
    }
    /** bendy.ts openHand: the open hand's fingers (index to little: where they start across the palm, their angle, length). */
    private static final float[] OH_Y = {11, 3.6f, -3.8f, -11}, OH_A = {15, 5, -6, -18}, OH_L = {26, 30, 28, 21};
    private void hand(Canvas c, Arm A, int i) {
        float x = A.H[0], y = A.H[1];
        String sh = shape[i];
        fill.setColor(R.skin); fill.setAlpha(Math.round(Color.alpha(R.skin) / 255f * a255));
        if (sh != null && !sh.equals("open") && !sh.equals("fist") && !sh.equals("wave")) { drawnHand(c, x, y, A.ang, A.sd, sh); return; }
        if ("open".equals(sh) || "wave".equals(sh) || (sh == null && open[i])) openHand(c, x, y, A.ang, A.sd, "wave".equals(sh) ? 1.15f : 1f);
        else if (R.anime) animeHand(c, x, y, A.ang, A.sd);
        else c.drawCircle(x, y, R.r, fill);
    }
    /** hands.ts openHandSpec: a palm, four fingers fanned a little and the thumb lower on the side towards the body. */
    private void openHand(Canvas c, float x, float y, float ang, float sd, float spread) {
        float k = R.r / 25, t = sd < 0 ? -1 : 1;
        double th = Math.toRadians(58 * t);
        float[][] sil = new float[6][];
        sil[0] = new float[] {0, 2, 0, 19, 21};
        sil[1] = new float[] {1, -2, 15 * t, -2 + (float) Math.cos(th) * 21, 15 * t + (float) Math.sin(th) * 21, 12.5f};
        for (int j = 0; j < 4; j++) {
            double a = Math.toRadians(OH_A[j] * t * spread); float y0 = OH_Y[j] * t;
            sil[2 + j] = new float[] {1, 13, y0, 13 + (float) Math.cos(a) * OH_L[j], y0 + (float) Math.sin(a) * OH_L[j], 11.5f};
        }
        c.save(); c.translate(x, y); c.rotate((float) Math.toDegrees(ang)); c.scale(k, k);
        handSpec(c, sil, null, null, -1.4f, 1.6f * t);
        c.restore();
    }
    /** hands.ts handCanvas: the outline once in the skin's shade, then in the skin moved by (sx, sy); the parts lying on
     *  the hand the same way; then the creases in the shade. A shape: {0, cx, cy, rx, ry} an ellipse, {1, x0, y0, x1, y1,
     *  w} a stroke with round ends, {2, x, y, w, h, r} a rounded box. Hand units, in the frame the caller set. */
    private void handSpec(Canvas c, float[][] sil, float[][] inner, float[][] lines, float sx, float sy) {
        int skin = fill.getColor(), skinA = fill.getAlpha(), sa = Math.round(Color.alpha(R.skinD) / 255f * a255);
        stroke.setStrokeCap(Paint.Cap.ROUND);
        for (float[][] ps : new float[][][] {sil, inner}) {
            if (ps == null) continue;
            for (int pass = 0; pass < 2; pass++) {
                int col = pass == 0 ? R.skinD : skin, al = pass == 0 ? sa : skinA;
                float dx = pass == 0 ? 0 : sx, dy = pass == 0 ? 0 : sy;
                fill.setColor(col); fill.setAlpha(al); stroke.setColor(col); stroke.setAlpha(al);
                for (float[] q : ps) {
                    if (q[0] == 0) { arcF.set(q[1] - q[3] + dx, q[2] - q[4] + dy, q[1] + q[3] + dx, q[2] + q[4] + dy); c.drawOval(arcF, fill); }
                    else if (q[0] == 1) { stroke.setStrokeWidth(q[5]); c.drawLine(q[1] + dx, q[2] + dy, q[3] + dx, q[4] + dy, stroke); }
                    else { rf.set(q[1] + dx, q[2] + dy, q[1] + q[3] + dx, q[2] + q[4] + dy); c.drawRoundRect(rf, q[5], q[5], fill); }
                }
            }
        }
        fill.setColor(skin); fill.setAlpha(skinA);
        if (lines != null) {
            stroke.setColor(R.skinD); stroke.setAlpha(sa); stroke.setStrokeWidth(2.6f);
            for (float[] l : lines) c.drawLine(l[0] + sx, l[1] + sy, l[2] + sx, l[3] + sy, stroke);
        }
    }
    private final Path clipP = new Path(), palmP = new Path();
    private final RectF arcF = new RectF();
    /** figure.ts `animeHand` (bendy.ts animeHand): the palm along the forearm with the fingers together (two creases part
     *  them), the thumb towards the body (or the head, raised), its underside a hard step darker; hand units, x along the
     *  forearm. Drawn over the sleeve, so the sleeve's end is left out of it, as in the drawing where the sleeve lies over it. */
    private void animeHand(Canvas c, float x, float y, float ang, float sd) {
        float k = R.r / 25, sn = (float) Math.sin(ang), wx = -0.55f * 25, hw = R.ws / 2 / k;
        float t = Math.abs(sn) > 0.3f ? Math.signum(sd * sn) : Math.signum((float) -Math.cos(ang));
        if (t == 0) t = 1;
        int sa = Math.round(Color.alpha(R.skinD) / 255f * a255);
        c.save();
        c.translate(x, y); c.rotate((float) Math.toDegrees(ang)); c.scale(k, k);
        clipP.reset(); clipP.setFillType(Path.FillType.EVEN_ODD); clipP.addRect(-60, -60, 60, 60, Path.Direction.CW);
        clipP.moveTo(-40, -hw); clipP.lineTo(wx, -hw); arcF.set(wx - hw, -hw, wx + hw, hw); clipP.arcTo(arcF, -90, 180, false);
        clipP.lineTo(-40, hw); clipP.close();
        c.clipPath(clipP);
        palmP.reset(); palmP.moveTo(-15, -15); palmP.quadTo(-15, -19, -7, -19.5f); palmP.lineTo(7, -20); palmP.quadTo(25, -20, 25, 0);
        palmP.quadTo(25, 20, 7, 20); palmP.lineTo(-7, 19.5f); palmP.quadTo(-15, 19, -15, 15); palmP.close();
        c.drawPath(palmP, fill);
        c.save(); c.clipPath(palmP);
        path.reset(); path.moveTo(-30, t * 10); path.quadTo(6, t * 15, 40, t * 7); path.lineTo(40, t * 40); path.lineTo(-30, t * 40); path.close();
        int skin = fill.getColor(), skinA = fill.getAlpha();
        fill.setColor(R.skinD); fill.setAlpha(sa); c.drawPath(path, fill); fill.setColor(skin); fill.setAlpha(skinA);
        c.restore();
        stroke.setColor(R.skinD); stroke.setAlpha(sa); stroke.setStrokeWidth(2.6f); stroke.setStrokeCap(Paint.Cap.ROUND);
        c.drawLine(14, -t * 6.5f, 22, -t * 6.5f, stroke); c.drawLine(15, t * 1f, 22, t * 1f, stroke); c.drawLine(16, t * 8.5f, 22, t * 8.5f, stroke);
        path.reset(); path.moveTo(-9, -t * 13); path.quadTo(-2, -t * 26, 9, -t * 24); path.quadTo(15, -t * 22.5f, 12, -t * 17);
        path.quadTo(6, -t * 13, 1, -t * 9); path.close(); c.drawPath(path, fill);
        path.reset(); path.moveTo(-1, -t * 11); path.quadTo(5, -t * 15.5f, 10, -t * 16.5f); c.drawPath(path, stroke);
        c.restore();
    }
    private void cap(Canvas c, float ax, float ay, float bx, float by, float w, float k) {
        stroke.setStrokeCap(Paint.Cap.ROUND); stroke.setColor(R.skin); stroke.setAlpha(fill.getAlpha()); stroke.setStrokeWidth(w * k);
        c.drawLine(ax, ay, bx, by, stroke);
    }
    /** The drawing's own hands (figure.ts `hand5`): a cupped palm, a point, a thumbs up, a raised open hand, a flat palm. */
    private void drawnHand(Canvas c, float x, float y, float ang, float sd, String sh) {
        float k = R.r / 25, ux = (float) Math.cos(ang), uy = (float) Math.sin(ang);
        c.save();
        switch (sh) {
            case "cup":
                c.translate(x, y); c.rotate(sd * 8); c.scale(k, k);
                path.reset(); path.moveTo(-23, -9); path.quadTo(-23, -13, -19, -13); path.lineTo(19, -13); path.quadTo(23, -13, 23, -9);
                path.quadTo(23, 15, 0, 15); path.quadTo(-23, 15, -23, -9); path.close(); c.drawPath(path, fill);
                break;
            case "palm":
                c.translate(x, y - 6 * k); c.rotate(-sd * 10); c.scale(k, k); rf.set(-31, -10, 31, 10); c.drawRoundRect(rf, 10, 10, fill);
                break;
            case "thumb": {
                // hands.ts thumbSpec: upright, three creases for the four curled fingers.
                float i = sd < 0 ? 1 : -1;
                c.translate(x, y); c.scale(k, k);
                handSpec(c, new float[][] {{2, -23, -17, 46, 40, 16}, {1, i * 11, -8, i * 8, -45, 17}}, null,
                    new float[][] {{-i * 20, -4, i * 4, -4}, {-i * 20, 5, i * 4, 5}, {-i * 20, 14, i * 4, 14}}, -1.5f, -1.7f);
                break;
            }
            case "point": {
                // hands.ts pointSpec: a fist, the index out on the side that is up, the thumb tucked across.
                float top = ux * sd < 0 ? 1 : -1, t = sd * top < 0 ? -1 : 1;
                c.translate(x, y); c.rotate((float) Math.toDegrees(ang)); c.scale(k, k);
                handSpec(c, new float[][] {{0, 3, 0, 20, 21}, {1, 6, 10 * t, 44, 10 * t, 14.5f}}, new float[][] {{1, -6, 15 * t, 11, 2 * t, 11.5f}},
                    new float[][] {{13, 2.5f * t, 21, 2.5f * t}, {14, -5 * t, 22, -5 * t}, {13, -12.5f * t, 20, -12.5f * t}}, -1.4f, 1.6f * t);
                break;
            }
            case "raise": {
                float tx = -sd * 0.94f, ty = -0.34f;
                cap(c, x - ux * 6 * k, y - uy * 6 * k, x + ux * 20 * k, y + uy * 20 * k, 31, k);
                cap(c, x - ux * 4 * k, y - uy * 4 * k, x - ux * 4 * k + tx * 17 * k, y - uy * 4 * k + ty * 17 * k, 13, k);
                break;
            }
            default: c.drawCircle(x, y, R.r, fill);
        }
        c.restore();
    }
}
