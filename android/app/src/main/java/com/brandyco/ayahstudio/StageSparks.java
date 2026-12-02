package com.brandyco.ayahstudio;

import android.graphics.Bitmap;
import android.graphics.Canvas;
import android.graphics.Color;
import android.graphics.Paint;
import android.graphics.Path;
import android.graphics.PorterDuff;
import android.graphics.PorterDuffXfermode;
import android.graphics.RadialGradient;
import android.graphics.RectF;
import android.graphics.Shader;

import java.util.ArrayList;
import java.util.Random;

/**
 * The reward moments' light particles (src/ui/sparksCore.ts written again for the native stage): a burst of glowing
 * sparks and four-point glints that fly out, slow down and drift with a little gravity, twinkling as they fade, then a
 * few slow motes rising. Sprites drawn once, added with light (additive), never more than `cap` at once. Placed over
 * the page's own particle canvas (CSS pixels of that box, scaled here).
 */
final class StageSparks {
    private static final class P { float x, y, vx, vy, life, max, size, tw, g; int spr; boolean star; }
    private final ArrayList<P> ps = new ArrayList<>();
    private final Bitmap[] sprites;
    private final int ncol;
    private final Random rnd = new Random();
    private final Paint paint = new Paint(Paint.FILTER_BITMAP_FLAG);
    private final RectF dst = new RectF();
    float x, y, w, h, scale = 1; // the box in view pixels; `scale` = view pixels per CSS pixel
    private int cap;
    private final boolean lite;
    private boolean mote, off;
    private long lastMote, last, offAt; private float offMs = 1;

    StageSparks(int[] colors, boolean lite) {
        this.lite = lite;
        cap = lite ? 110 : 220;
        ncol = Math.max(1, colors.length);
        sprites = new Bitmap[ncol * 2];
        for (int i = 0; i < ncol; i++) {
            int c = colors.length > 0 ? colors[i] : Color.WHITE;
            sprites[i * 2] = sprite(c, false);
            sprites[i * 2 + 1] = sprite(c, true);
        }
        paint.setXfermode(new PorterDuffXfermode(PorterDuff.Mode.ADD));
    }

    private static Bitmap sprite(int color, boolean star) {
        int px = 64; float r = px / 2f;
        Bitmap b = Bitmap.createBitmap(px, px, Bitmap.Config.ARGB_8888);
        Canvas c = new Canvas(b);
        Paint p = new Paint(Paint.ANTI_ALIAS_FLAG);
        if (star) {
            p.setShader(new RadialGradient(r, r, r, new int[] {Color.WHITE, color, 0}, new float[] {0, 0.25f, 1}, Shader.TileMode.CLAMP));
            Path path = new Path();
            for (int i = 0; i < 8; i++) {
                double a = i * Math.PI / 4 - Math.PI / 2;
                float rad = i % 2 == 1 ? r * 0.16f : r;
                float px1 = r + rad * (float) Math.cos(a), py1 = r + rad * (float) Math.sin(a);
                if (i == 0) path.moveTo(px1, py1); else path.lineTo(px1, py1);
            }
            path.close();
            c.drawPath(path, p);
        } else {
            int mid = (color & 0x00ffffff) | (Math.round(0.35f * Color.alpha(color)) << 24);
            p.setShader(new RadialGradient(r, r, r, new int[] {Color.WHITE, color, mid, 0}, new float[] {0, 0.2f, 0.5f, 1}, Shader.TileMode.CLAMP));
            c.drawRect(0, 0, px, px, p);
        }
        b.prepareToDraw();
        return b;
    }

    private float rand(float a, float b) { return a + rnd.nextFloat() * (b - a); }

    /** A burst at (bx, by), CSS pixels inside the box. */
    void burst(float bx, float by, int n, float power) {
        n = Math.min(lite ? (n + 1) / 2 : n, Math.max(0, cap - ps.size()));
        for (int i = 0; i < n; i++) {
            double a = rand(0, (float) (Math.PI * 2));
            P p = new P();
            p.star = i % 4 == 0;
            float v = rand(140, 420) * power * (p.star ? 0.8f : 1);
            p.x = bx; p.y = by; p.vx = (float) Math.cos(a) * v; p.vy = (float) Math.sin(a) * v - rand(40, 120) * power;
            p.max = rand(1.1f, 2.1f); p.size = p.star ? rand(16, 28) : rand(6, 14);
            p.spr = rnd.nextInt(ncol) * 2; p.tw = rand(0, 6); p.g = rand(120, 220);
            ps.add(p);
        }
    }
    void motes(boolean on) { mote = on; }
    void off(float ms, long now) { off = true; offMs = Math.max(1, ms); offAt = now; mote = false; }
    boolean gone(long now) { return (off && now - offAt >= offMs) || (off && ps.isEmpty()); }

    /** Draws a frame; true while anything is left to draw. */
    boolean draw(Canvas c, long now) {
        float dt = last != 0 ? Math.min(0.05f, (now - last) / 1000f) : 1 / 60f;
        last = now;
        if (mote && now - lastMote > 140) {
            lastMote = now;
            P p = new P();
            float cw = w / scale, ch = h / scale;
            p.x = rand(cw * 0.2f, cw * 0.8f); p.y = ch * rand(0.45f, 0.62f); p.vx = rand(-6, 6); p.vy = rand(-26, -14);
            p.max = rand(2.6f, 4); p.size = rand(5, 10); p.spr = rnd.nextInt(ncol) * 2; p.tw = rand(0, 6); p.g = -2;
            ps.add(p);
        }
        if (ps.isEmpty()) return mote;
        float fadeAll = off ? 1 - StageEase.clamp((now - offAt) / offMs) : 1;
        c.save();
        c.clipRect(x, y, x + w, y + h);
        for (int i = ps.size() - 1; i >= 0; i--) {
            P p = ps.get(i);
            p.life += dt;
            if (p.life >= p.max) { ps.remove(i); continue; }
            float drag = (float) Math.pow(p.star ? 0.2 : 0.12, dt);
            p.vx *= drag;
            p.vy = p.vy * drag + p.g * dt;
            p.x += p.vx * dt;
            p.y += p.vy * dt;
            float k = p.life / p.max;
            float fade = k < 0.08f ? k / 0.08f : (float) Math.pow(1 - k, 1.4);
            float twinkle = p.star ? 0.65f + 0.35f * (float) Math.sin(p.tw + p.life * 14) : 1;
            float s = p.size * (p.star ? 1 - k * 0.4f : 1 - k * 0.6f) * scale;
            paint.setAlpha(Math.round(Math.max(0, Math.min(1, fade * twinkle * fadeAll)) * 255));
            float cx = x + p.x * scale, cy = y + p.y * scale;
            dst.set(cx - s / 2, cy - s / 2, cx + s / 2, cy + s / 2);
            c.drawBitmap(sprites[p.spr + (p.star ? 1 : 0)], null, dst, paint);
        }
        c.restore();
        return !ps.isEmpty() || mote;
    }
}
