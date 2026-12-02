package com.brandyco.ayahstudio;

import android.graphics.Bitmap;
import android.graphics.Canvas;
import android.graphics.Matrix;
import android.graphics.Paint;
import android.graphics.Path;
import android.graphics.RadialGradient;
import android.graphics.Rect;
import android.graphics.RectF;
import android.graphics.Shader;

import java.nio.ByteBuffer;
import java.nio.ByteOrder;
import java.util.ArrayList;
import java.util.List;
import java.util.Map;

/**
 * A person of the Learn path played by the phone (src/native/remoteFolk.ts): the page records their frames a couple of
 * seconds ahead (src/native/rec.ts) and this replays them on the phone's own clock, easing between two frames of the
 * same kind, at the person's place in the page as the page scrolls right now (read from the WebView every frame), so
 * they move with the path exactly and a busy page never makes them stutter. src/native/replay.ts is the same, line for
 * line (the browser mirror and the page's own fallback).
 */
public class StageRemote {
    static final class Frame { final long t; final float[] f; final int sig; Frame(long t, float[] f, int sig) { this.t = t; this.f = f; this.sig = sig; } }

    final int w, h;
    final List<Frame> frames = new ArrayList<>();
    /** The page's clock less ours (the smallest delay seen). */
    double off = -1e12;
    boolean still, on;
    /** Place in the page (CSS px, scroll included) and width on the page. */
    float x, y, cw;
    private float[] mix = new float[0];
    /** Set for a living picture (StageLiving) instead of recorded frames. */
    StageLiving living;

    StageRemote(int w, int h) { this.w = w; this.h = h; }

    /** remoteFolk.ts `encode` read back: each frame's list and kind. */
    static List<float[]> decode(byte[] bytes, List<Integer> sigs) {
        ByteBuffer b = ByteBuffer.wrap(bytes).order(ByteOrder.LITTLE_ENDIAN);
        int len = bytes.length / 4;
        float[] d = new float[len];
        b.asFloatBuffer().get(d);
        List<float[]> out = new ArrayList<>();
        int i = 0;
        float[] prev = null;
        while (i + 3 <= len) {
            int n = (int) d[i], sig = (int) d[i + 1], kind = (int) d[i + 2];
            i += 3;
            float[] f;
            if (kind == 1 && prev != null) {
                f = prev.clone();
                int m = (int) d[i++];
                for (int j = 0; j < m && i + 1 < len; j++) { int at = (int) d[i]; if (at >= 0 && at < f.length) f[at] = d[i + 1]; i += 2; }
            } else {
                if (n < 0 || i + n > len) break;
                f = new float[n];
                System.arraycopy(d, i, f, 0, n);
                i += n;
            }
            out.add(f);
            sigs.add(sig);
            prev = f;
        }
        return out;
    }

    /** New frames from `t0` (page clock), `dt` apart; `from` replaces what was there from t0 on. */
    void add(List<float[]> fs, List<Integer> sigs, double t0, double dt, boolean from, boolean still, double pnow, long now) {
        off = Math.max(off, pnow - now);
        this.still = still;
        if (from) for (int k = frames.size() - 1; k >= 0; k--) if (frames.get(k).t >= t0) frames.remove(k);
        for (int j = 0; j < fs.size(); j++) frames.add(new Frame(Math.round(t0 + j * dt), fs.get(j), sigs.get(j)));
    }

    /** Draws the frame for `now`; (ox, oy) = the page's top left on this view, less its scroll; k = view px per CSS px. */
    void draw(Canvas c, long now, float ox, float oy, float dpr, Map<Integer, Bitmap> imgs, Paint p, Path path, Matrix mt) {
        if (!on) return;
        if (living != null) {
            float k = (cw / w) * dpr;
            int sc = c.save();
            c.translate(ox + x * dpr, oy + y * dpr);
            c.scale(k, k);
            try { living.draw(c, now, imgs, p); } catch (RuntimeException e) { /* a bad picture: skip it */ }
            c.restoreToCount(sc);
            return;
        }
        if (frames.isEmpty()) return;
        double t = now + off;
        while (frames.size() > 2 && frames.get(1).t <= t) frames.remove(0);
        Frame a = frames.get(0), b = frames.size() > 1 ? frames.get(1) : null;
        if (still || t <= a.t) b = null;
        float[] f = a.f;
        if (b != null) {
            float q = (float) Math.min(1, (t - a.t) / Math.max(1, b.t - a.t));
            if (b.sig != a.sig || b.f.length != a.f.length) f = q < 0.5f ? a.f : b.f;
            else if (q > 0) {
                if (mix.length != a.f.length) mix = new float[a.f.length];
                for (int i = 0; i < mix.length; i++) mix[i] = a.f[i] + (b.f[i] - a.f[i]) * q;
                f = mix;
            }
        }
        float k = (cw / w) * dpr;
        int sc = c.save();
        c.translate(ox + x * dpr, oy + y * dpr);
        c.scale(k, k);
        try { replay(c, f, imgs, p, path, mt); } catch (RuntimeException e) { /* a bad frame: skip it */ }
        c.restoreToCount(sc);
    }

    private static final Rect SRC = new Rect();
    private static final RectF DST = new RectF();
    private static final float[] M9 = new float[9];

    /** replay.ts `replay`: the frame's ops on `c` (its matrix = where the person's canvas sits). */
    static void replay(Canvas c, float[] o, Map<Integer, Bitmap> imgs, Paint p, Path path, Matrix mt) {
        final float[] m9 = M9;
        int i = 0, n = o.length;
        while (i < n) {
            int op = (int) o[i++];
            if (op == 1) {
                int id = (int) o[i]; float a = o[i + 1]; i += 2;
                mat(o, i, mt, m9); i += 6;
                float sx = o[i], sy = o[i + 1], sw = o[i + 2], sh = o[i + 3]; i += 4;
                Bitmap im = imgs.get(id);
                if (im == null) continue;
                p.reset(); p.setFilterBitmap(true); p.setAlpha(alpha(a));
                SRC.set(Math.round(sx), Math.round(sy), Math.round(sx + sw), Math.round(sy + sh));
                DST.set(sx, sy, sx + sw, sy + sh);
                int sc = c.save(); c.concat(mt); c.drawBitmap(im, SRC, DST, p); c.restoreToCount(sc);
            } else if (op == 2 || op == 3) {
                float a = o[i++];
                p.reset(); p.setAntiAlias(true);
                i = paint(o, i, p, a);
                if (op == 3) {
                    float lw = o[i++]; int cap = (int) o[i++];
                    p.setStyle(Paint.Style.STROKE); p.setStrokeWidth(lw);
                    p.setStrokeCap(cap == 1 ? Paint.Cap.ROUND : cap == 2 ? Paint.Cap.SQUARE : Paint.Cap.BUTT);
                } else p.setStyle(Paint.Style.FILL);
                mat(o, i, mt, m9); i += 6;
                i = path(o, i, path);
                int sc = c.save(); c.concat(mt); c.drawPath(path, p); c.restoreToCount(sc);
            } else if (op == 4) {
                mat(o, i, mt, m9); i += 6;
                i = path(o, i, path);
                path.transform(mt);
                c.clipPath(path);
            } else if (op == 5) c.save();
            else if (op == 6) c.restore();
            else return; // unknown: stop rather than misread the rest
        }
    }

    private static int alpha(float a) { return Math.max(0, Math.min(255, Math.round(a * 255))); }
    private static int col(float[] o, int at, float a) {
        int r = Math.max(0, Math.min(255, Math.round(o[at] * 255))), g = Math.max(0, Math.min(255, Math.round(o[at + 1] * 255)));
        int b = Math.max(0, Math.min(255, Math.round(o[at + 2] * 255)));
        return (alpha(o[at + 3] * a) << 24) | (r << 16) | (g << 8) | b;
    }

    private static void mat(float[] o, int i, Matrix mt, float[] m9) {
        m9[0] = o[i]; m9[1] = o[i + 2]; m9[2] = o[i + 4];
        m9[3] = o[i + 1]; m9[4] = o[i + 3]; m9[5] = o[i + 5];
        m9[6] = 0; m9[7] = 0; m9[8] = 1;
        mt.setValues(m9);
    }

    /** The paint (solid colour or radial gradient) with the op's alpha; returns the index after it. */
    private static int paint(float[] o, int i, Paint p, float a) {
        if ((int) o[i++] == 0) { p.setColor(col(o, i, a)); return i + 4; }
        float r0 = o[i + 2], x1 = o[i + 3], y1 = o[i + 4], r1 = o[i + 5];
        i += 6;
        int k = (int) o[i++];
        int[] cols = new int[Math.max(2, k)];
        float[] pos = new float[cols.length];
        // A canvas gradient runs from circle 0 to circle 1; Android's runs from a centre. The folk draw theirs from a
        // point (r0 = 0) or with one centre, so the stops are put where they fall between r0 and r1 from circle 1's centre.
        float s0 = r1 > 0 ? Math.max(0, Math.min(1, r0 / r1)) : 0;
        for (int j = 0; j < k; j++) {
            pos[j] = s0 + o[i] * (1 - s0);
            cols[j] = col(o, i + 1, 1);
            i += 5;
        }
        if (k == 1) { cols[1] = cols[0]; pos[1] = 1; }
        if (k == 0) { p.setColor(0); return i; }
        p.setColor(0xff000000);
        p.setAlpha(alpha(a));
        p.setShader(new RadialGradient(x1, y1, Math.max(0.01f, r1), cols, pos, Shader.TileMode.CLAMP));
        return i;
    }

    private static int path(float[] o, int i, Path path) {
        int n = (int) o[i++], end = Math.min(o.length, i + n);
        path.reset();
        while (i < end) {
            int c = (int) o[i++];
            if (c == 0) { path.moveTo(o[i], o[i + 1]); i += 2; }
            else if (c == 1) { path.lineTo(o[i], o[i + 1]); i += 2; }
            else if (c == 2) { path.quadTo(o[i], o[i + 1], o[i + 2], o[i + 3]); i += 4; }
            else if (c == 3) { path.cubicTo(o[i], o[i + 1], o[i + 2], o[i + 3], o[i + 4], o[i + 5]); i += 6; }
            else path.close();
        }
        return end;
    }
}
