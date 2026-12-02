package com.brandyco.ayahstudio;

import android.graphics.Bitmap;
import android.graphics.Canvas;
import android.graphics.Paint;
import android.graphics.RadialGradient;
import android.graphics.RectF;
import android.graphics.Shader;

/**
 * The Light just claimed flying into the Light counter (celebrate.ts `flyLight`, written again for the native stage):
 * the same dots, paths and timing, so the page's counter bumps and ticks land as each one arrives.
 */
final class StageFly {
    private final float[] sx, sy, mx, my, dur, size;
    private final boolean[] done;
    private final float x0, y0, x1, y1, ox, oy, scale;
    private final long t0;
    private final Bitmap spr;
    private final Paint paint = new Paint(Paint.FILTER_BITMAP_FLAG);
    private final RectF dst = new RectF();

    /** Points in CSS pixels of the page; (ox, oy) = the page's top left in view pixels, `scale` view px per CSS px. */
    StageFly(float x0, float y0, float x1, float y1, int n, int core, int mid, int edge, float ox, float oy, float scale, long now) {
        this.x0 = x0; this.y0 = y0; this.x1 = x1; this.y1 = y1; this.ox = ox; this.oy = oy; this.scale = scale; t0 = now;
        sx = new float[n]; sy = new float[n]; mx = new float[n]; my = new float[n]; dur = new float[n]; size = new float[n]; done = new boolean[n];
        for (int i = 0; i < n; i++) {
            float r = 18 + (i % 4) * 10;
            sx[i] = x0 + (float) Math.cos(i * 2.4) * r; sy[i] = y0 + (float) Math.sin(i * 2.4) * r;
            mx[i] = (sx[i] + x1) / 2 + (i % 2 == 1 ? 60 : -60); my[i] = Math.min(sy[i], y1) - 40;
            dur[i] = 820 + i * 45; size[i] = i == 0 ? 34 : 20;
        }
        spr = Bitmap.createBitmap(48, 48, Bitmap.Config.ARGB_8888);
        Paint p = new Paint(Paint.ANTI_ALIAS_FLAG);
        int m95 = (mid & 0x00ffffff) | (Math.round(0.95f * 255) << 24), e35 = (edge & 0x00ffffff) | (Math.round(0.35f * 255) << 24), e0 = edge & 0x00ffffff;
        p.setShader(new RadialGradient(24, 24, 24, new int[] {core, m95, e35, e0}, new float[] {0, 0.3f, 0.65f, 1}, Shader.TileMode.CLAMP));
        new Canvas(spr).drawRect(0, 0, 48, 48, p);
        spr.prepareToDraw();
    }

    private static float ease(float t) { return t < 0.5f ? 4 * t * t * t : 1 - (float) Math.pow(-2 * t + 2, 3) / 2; }

    /** Draws a frame; false once every dot has arrived. */
    boolean draw(Canvas c, long now) {
        int left = 0;
        for (int i = 0; i < sx.length; i++) {
            if (done[i]) continue;
            float p = Math.min(1, (now - t0) / dur[i]);
            float x, y, s, o;
            if (p < 0.25f) { float k = ease(p / 0.25f); x = x0 + (sx[i] - x0) * k; y = y0 + (sy[i] - y0) * k; s = 0.3f + 0.9f * k; o = k; }
            else {
                float k = ease((p - 0.25f) / 0.75f), u = 1 - k;
                x = u * u * sx[i] + 2 * u * k * mx[i] + k * k * x1; y = u * u * sy[i] + 2 * u * k * my[i] + k * k * y1;
                s = 1.2f - 0.7f * k; o = 1 - 0.1f * k;
            }
            float w = size[i] * s * scale, cx = ox + x * scale, cy = oy + y * scale;
            paint.setAlpha(Math.round(Math.max(0, Math.min(1, o)) * 255));
            dst.set(cx - w / 2, cy - w / 2, cx + w / 2, cy + w / 2);
            c.drawBitmap(spr, null, dst, paint);
            if (p >= 1) done[i] = true; else left++;
        }
        return left > 0;
    }
}
