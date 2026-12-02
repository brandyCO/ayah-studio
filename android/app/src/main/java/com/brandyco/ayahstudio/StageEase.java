package com.brandyco.ayahstudio;

/** Easing and keyframes as CSS and the Web Animations do them, for the native stage (src/ui/folkPlay.ts has the same). */
final class StageEase {
    private final float ax, bx, cx, ay, by, cy;

    StageEase(float x1, float y1, float x2, float y2) {
        cx = 3 * x1; bx = 3 * (x2 - x1) - cx; ax = 1 - cx - bx;
        cy = 3 * y1; by = 3 * (y2 - y1) - cy; ay = 1 - cy - by;
    }

    float at(float x) {
        if (x <= 0 || x >= 1) return x;
        float t = x;
        for (int i = 0; i < 6; i++) {
            float X = ((ax * t + bx) * t + cx) * t - x;
            float d = (3 * ax * t + 2 * bx) * t + cx;
            if (Math.abs(d) < 1e-6f) break;
            t -= X / d;
        }
        t = Math.max(0, Math.min(1, t));
        return ((ay * t + by) * t + cy) * t;
    }

    static final StageEase EASE = new StageEase(0.25f, 0.1f, 0.25f, 1f);
    static final StageEase IN_OUT = new StageEase(0.42f, 0f, 0.58f, 1f);
    static final StageEase IN = new StageEase(0.42f, 0f, 1f, 1f);
    static final StageEase HOP = new StageEase(0.3f, 0.7f, 0.4f, 1f);
    static final StageEase HOP_UP = new StageEase(0.3f, 0f, 0.6f, 1f);
    /** onboard.ts: a screen sliding in (a little past, then back). */
    static final StageEase SLIDE = new StageEase(0.2f, 0.9f, 0.3f, 1.15f);

    static float clamp(float v) { return v < 0 ? 0 : v > 1 ? 1 : v; }

    /**
     * The values at progress p (0–1) of keyframes: offsets[i], values[i][...], each segment eased by seg[i] (or
     * `ease` when null), as CSS does it.
     */
    static float[] key(float[] off, float[][] val, StageEase[] seg, StageEase ease, float p, float[] out) {
        int i = 0;
        while (i < off.length - 2 && p > off[i + 1]) i++;
        float o0 = off[i], o1 = off[i + 1];
        float q = o1 > o0 ? clamp((p - o0) / (o1 - o0)) : 1;
        StageEase e = seg != null && seg[i] != null ? seg[i] : ease;
        if (e != null) q = e.at(q);
        float[] a = val[i], b = val[i + 1];
        for (int j = 0; j < a.length; j++) out[j] = a[j] + (b[j] - a[j]) * q;
        return out;
    }

    /** A sampled series (n a second) at time `s` seconds, straight lines between samples. */
    static float sample(float[] v, float s, float rate) {
        if (v == null || v.length == 0) return 0;
        float f = s * rate;
        if (f <= 0) return v[0];
        int i = (int) f;
        if (i >= v.length - 1) return v[v.length - 1];
        float u = f - i;
        return v[i] + (v[i + 1] - v[i]) * u;
    }
}
