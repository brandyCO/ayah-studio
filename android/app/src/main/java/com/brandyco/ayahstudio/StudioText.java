package com.brandyco.ayahstudio;

import android.graphics.Bitmap;
import android.graphics.BlendMode;
import android.graphics.Canvas;
import android.graphics.Color;
import android.graphics.Paint;
import android.graphics.Rect;
import android.graphics.RectF;
import android.graphics.RenderEffect;
import android.graphics.RenderNode;
import android.graphics.Shader;
import java.util.ArrayList;
import java.util.Iterator;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import org.json.JSONArray;
import org.json.JSONObject;

/**
 * Quran text, translation, name + reference and the Monaya mark, drawn by the phone's own text engine with the
 * King Fahd Complex font (rules 1, 5, 7: whole words, letters joined as the font shapes them, colour and light only).
 * A port of src/engine/effects.ts drawText + textCache.ts: each block is drawn once into a picture with its
 * legibility shadow, then each frame only places pictures, so effects cost the same on every phone.
 */
final class StudioText {
    private final StudioRender r;
    private final float W;
    private final String fx;
    private final List<Item> items = new ArrayList<>();

    static final class Item {
        float t0, t1, g0, g1, size, lh, top, op;
        String[] lines;
        String font, dir;
        int color;
        // highlight
        int first; int[] counts; String[] words; float[][] seq; int hlColor; boolean hl;
        String key;
        float[] wordsAt; // 'recite': reel time each word starts, or null
        JSONArray tj; // tajweed colours per line: {before, word, spans: [[from, to, colour]]}
    }

    /** A picture of a band of the frame, W units wide, from y0 (paint coordinates) down h units, k px a unit. */
    static final class Sprite { Bitmap bmp; float k, y0, h, w; float[] meta = new float[0]; }

    StudioText(StudioRender r, JSONObject spec) throws Exception {
        this.r = r;
        this.W = r.W;
        fx = spec.optString("fx", "fade");
        JSONArray a = spec.getJSONArray("text");
        for (int i = 0; i < a.length(); i++) {
            JSONObject o = a.getJSONObject(i);
            Item it = new Item();
            it.t0 = (float) o.getDouble("t0"); it.t1 = (float) o.getDouble("t1");
            it.g0 = (float) o.getDouble("g0"); it.g1 = (float) o.getDouble("g1");
            it.size = (float) o.getDouble("size"); it.lh = (float) o.getDouble("lh"); it.top = (float) o.getDouble("top");
            it.op = (float) o.optDouble("op", 1);
            JSONArray ls = o.getJSONArray("lines");
            it.lines = new String[ls.length()];
            for (int j = 0; j < ls.length(); j++) it.lines[j] = ls.getString(j);
            it.font = o.getString("font"); it.dir = o.getString("dir");
            it.color = Studio.color(o.getString("color"));
            JSONObject hl = o.optJSONObject("hl");
            if (hl != null) {
                it.hl = true;
                it.first = hl.getInt("first");
                JSONArray cs = hl.getJSONArray("counts");
                it.counts = new int[cs.length()];
                for (int j = 0; j < cs.length(); j++) it.counts[j] = cs.getInt(j);
                JSONArray ws = hl.getJSONArray("words");
                it.words = new String[ws.length()];
                for (int j = 0; j < ws.length(); j++) it.words[j] = ws.getString(j);
                JSONArray sq = hl.getJSONArray("seq");
                it.seq = new float[sq.length()][];
                for (int j = 0; j < sq.length(); j++) {
                    JSONArray x = sq.getJSONArray(j);
                    it.seq[j] = new float[] { (float) x.getDouble(0), (float) x.getDouble(1), (float) x.getDouble(2) };
                }
                it.hlColor = Studio.color(hl.getString("color"));
            }
            JSONArray wa = o.optJSONArray("words");
            if (wa != null && wa.length() > 0) {
                it.wordsAt = new float[wa.length()];
                for (int j = 0; j < wa.length(); j++) it.wordsAt[j] = (float) wa.getDouble(j);
            }
            JSONArray tj = o.optJSONArray("tj");
            if (tj != null && tj.length() > 0) it.tj = tj;
            it.key = it.font + "|" + it.size + "|" + it.lh + "|" + it.dir + "|" + it.color + "|" + String.join("\n", it.lines);
            items.add(it);
        }
    }

    // ---------------------------------------------------------------- picture cache (textCache.ts)
    private final LinkedHashMap<String, Sprite> cache = new LinkedHashMap<>(16, 0.75f, true);
    private long used = 0;
    private static final long BUDGET = 24_000_000L; // pixels
    private Sprite get(String key) { return cache.get(key); }
    private void keep(String key, Sprite s) {
        cache.put(key, s);
        used += (long) s.bmp.getWidth() * s.bmp.getHeight();
        Iterator<Map.Entry<String, Sprite>> it = cache.entrySet().iterator();
        while (used > BUDGET && cache.size() > 4 && it.hasNext()) {
            Map.Entry<String, Sprite> e = it.next();
            if (e.getValue() == s) continue;
            used -= (long) e.getValue().bmp.getWidth() * e.getValue().bmp.getHeight();
            e.getValue().bmp.recycle();
            it.remove();
            blurNodes.remove(e.getKey());
        }
    }
    void release() {
        for (Sprite s : cache.values()) s.bmp.recycle();
        cache.clear();
        blurNodes.clear();
    }
    void frameStart() {}

    interface Painter { void paint(Canvas g, float k, List<Float> meta); }

    /** Painted in pixels: the painter gets k (px a unit) and draws with y measured from y0 (so y = (u - y0) k). */
    private Sprite sprite(String key, float k, float y0, float y1, Painter p) {
        String full = key + "|" + k + "|" + y0 + "|" + y1;
        Sprite hit = get(full);
        if (hit != null) return hit;
        int cw = Math.max(1, (int) Math.ceil(W * k)), ch = Math.max(1, (int) Math.ceil((y1 - y0) * k));
        Bitmap b = Bitmap.createBitmap(cw, ch, Bitmap.Config.ARGB_8888);
        Canvas g = new Canvas(b);
        g.translate(0, -y0 * k);
        List<Float> meta = new ArrayList<>();
        p.paint(g, k, meta);
        Sprite s = new Sprite();
        Bitmap hw = b.copy(Bitmap.Config.HARDWARE, false);
        if (hw != null) { b.recycle(); b = hw; }
        s.bmp = b; s.k = k; s.y0 = y0; s.h = ch / k; s.w = cw / k;
        s.meta = new float[meta.size()];
        for (int i = 0; i < meta.size(); i++) s.meta[i] = meta.get(i);
        keep(full, s);
        return s;
    }

    private final Paint put = new Paint(Paint.ANTI_ALIAS_FLAG | Paint.FILTER_BITMAP_FLAG);
    /** textCache.ts put(): the sprite at (x, y) in frame units, or only its part src (frame units, paint coordinates). */
    private void put(Canvas c, Sprite s, float x, float y, float alpha, RectF src) {
        if (alpha <= 0.001f) return;
        put.setAlpha(Math.round(255 * Math.min(1, alpha)));
        float dx = x, dy = y + s.y0;
        if (src == null) {
            c.drawBitmap(s.bmp, null, new RectF(dx, dy, dx + s.w, dy + s.h), put);
            return;
        }
        float sx0 = Math.max(0, src.left), sx1 = Math.min(s.w, src.right);
        float sy0 = Math.max(0, src.top - s.y0), sy1 = Math.min(s.h, src.bottom - s.y0);
        if (sx1 - sx0 <= 0 || sy1 - sy0 <= 0) return;
        c.drawBitmap(s.bmp, new Rect(Math.round(sx0 * s.k), Math.round(sy0 * s.k), Math.round(sx1 * s.k), Math.round(sy1 * s.k)),
            new RectF(dx + sx0, dy + sy0, dx + sx1, dy + sy1), put);
    }

    /** A blurred copy of a sprite (sigma in frame units), blurred by the GPU each frame from a kept display list. */
    private final Map<String, RenderNode> blurNodes = new LinkedHashMap<>();
    private void putBlurred(Canvas c, String key, Sprite s, float sigma, float x, float y, float alpha) {
        String full = key + "|blur" + sigma + "|" + s.k;
        RenderNode n = blurNodes.get(full);
        if (n == null) {
            n = new RenderNode("blur");
            n.setPosition(0, 0, s.bmp.getWidth(), s.bmp.getHeight());
            float rr = StudioRender.radiusOf(sigma * s.k);
            n.setRenderEffect(RenderEffect.createBlurEffect(rr, rr, Shader.TileMode.DECAL));
            Canvas g = n.beginRecording();
            g.drawBitmap(s.bmp, 0, 0, null);
            n.endRecording();
            blurNodes.put(full, n);
        }
        n.setAlpha(Math.min(1, alpha));
        c.save();
        c.translate(x, y + s.y0);
        c.scale(1 / s.k, 1 / s.k);
        c.drawRenderNode(n);
        c.restore();
    }

    // ---------------------------------------------------------------- drawing a block (effects.ts drawText)
    private static final Map<String, float[]> SPEC = new java.util.HashMap<>();
    static {
        SPEC.put("fade", new float[] { 0.6f, 0.35f }); SPEC.put("rise", new float[] { 0.6f, 0.3f }); SPEC.put("descend", new float[] { 0.6f, 0.3f });
        SPEC.put("blur-in", new float[] { 0.8f, 0.35f }); SPEC.put("focus", new float[] { 0.9f, 0.35f }); SPEC.put("mist", new float[] { 1.1f, 0.6f });
        SPEC.put("dissolve", new float[] { 0.7f, 0.6f }); SPEC.put("glow", new float[] { 0.7f, 0.4f }); SPEC.put("bloom", new float[] { 0.6f, 0.4f });
        SPEC.put("sweep", new float[] { 0.6f, 0.35f }); SPEC.put("ink", new float[] { 1.4f, 0.35f }); SPEC.put("lines", new float[] { 0.5f, 0.35f });
        SPEC.put("drift", new float[] { 0.8f, 0.4f }); SPEC.put("settle", new float[] { 0.9f, 0.35f }); SPEC.put("zoom", new float[] { 0.9f, 0.35f });
        SPEC.put("push", new float[] { 0.7f, 0.4f }); SPEC.put("still", new float[] { 0.12f, 0.12f });
        SPEC.put("cascade", new float[] { 1.0f, 0.35f }); SPEC.put("recite", new float[] { 0.7f, 0.35f }); SPEC.put("goldline", new float[] { 1.0f, 0.35f });
    }

    void draw(Canvas c, float t, float k) {
        for (Item it : items) if (t >= it.t0 && t < it.t1) {
            float[] m = it.font.equals("ar") ? r.arPose(t) : r.enPose(t);
            if (m == null) { block(c, it, t, k); continue; }
            c.save();
            float s = StudioRender.apply(c, m);
            block(c, it, t, k * s);
            c.restore();
        }
    }

    private Paint textPaint(Item it, float k) {
        Paint p = Studio.fontPaint(it.font, it.size * k);
        p.setColor(it.color);
        p.setTextAlign(Paint.Align.CENTER);
        return p;
    }
    /** Legibility shadow (effects.ts setTextShadow): dark under light text, a soft light halo under dark text. */
    static void shadow(Paint p, int color, float blurUnits, float k) {
        boolean dark = Studio.luminance(color) < 0.18;
        p.setShadowLayer(Studio.shadowRadius(blurUnits * k), 0, 0, dark ? Color.argb(0.6f, 1, 1, 1) : Color.argb(0.55f, 0, 0, 0));
    }

    private void block(Canvas c, Item b, float t, float k) {
        float d = Math.max(0.001f, b.g1 - b.g0);
        float[] sp = SPEC.containsKey(fx) ? SPEC.get(fx) : SPEC.get("fade");
        float enter = sp[0], exit = sp[1];
        float age = t - b.g0;
        float p = StudioRender.easeOut(StudioRender.clamp01(age / Math.min(enter, d * 0.4f)));
        float q = StudioRender.smooth(StudioRender.clamp01((b.g1 - t) / Math.min(exit, d * 0.25f)));
        float km = Math.min(1, d / 1.5f);
        float alpha = Math.min(p, q), dy = 0, scale = 1, blur = 0, glow = 0;
        float ink = -1, sweep = -1;
        boolean stagger = false;
        final boolean motion = fx.equals("recite") || fx.equals("cascade") || fx.equals("goldline");
        if (motion) alpha = q;
        switch (fx) {
            case "rise": dy = (1 - p) * 36 * km; break;
            case "descend": dy = -(1 - p) * 30 * km; break;
            case "blur-in": blur = (1 - p) * 10; break;
            case "focus": blur = (1 - p) * 8; scale = 1 + 0.04f * (1 - p); break;
            case "mist": blur = (1 - p) * 14 + (1 - q) * 10; dy = (1 - p) * 16 * km; break;
            case "dissolve": blur = (1 - p) * 5 + (1 - q) * 8; break;
            case "glow": glow = 0.5f + 0.25f * (float) Math.sin((2 * Math.PI * age) / 3.4); break;
            case "bloom": glow = 1 - StudioRender.easeOut(StudioRender.clamp01(age / Math.min(1.8f, d * 0.6f))); break;
            case "sweep": sweep = StudioRender.clamp01((age - Math.min(enter, d * 0.4f) * 0.5f) / Math.min(1.8f, d * 0.7f)); break;
            case "ink": ink = StudioRender.smooth(StudioRender.clamp01(age / Math.min(1.6f, d * 0.6f))); alpha = q; break;
            case "lines": stagger = true; break;
            case "drift": dy = 10 - 20 * StudioRender.clamp01(age / d); break;
            case "settle": scale = 1 + 0.06f * (1 - p); break;
            case "zoom": scale = 0.95f + 0.05f * p; break;
            case "push": scale = 1 + 0.03f * StudioRender.clamp01(age / d); break;
            default: break;
        }
        if (alpha <= 0.001f) return;
        final float K = Math.max(0.05f, Math.round(k * 50) / 50f);
        final float lineH = b.size * b.lh;
        final float blockH = b.lines.length * lineH;
        final float pad = Math.round(b.size * 0.9f + 44);
        final boolean rtl = b.dir.equals("rtl");
        final boolean showTj = b.tj != null && (ink < 0 || ink >= 1);
        Sprite base = sprite(b.key + (showTj ? "|base|tj" : "|base"), K, -pad, blockH + pad, (g, kk, meta) -> {
            Paint tp = textPaint(b, kk);
            shadow(tp, b.color, 14, kk);
            for (int i = 0; i < b.lines.length; i++) {
                g.drawText(b.lines[i], W / 2 * kk, Studio.middle(tp, lineH * (i + 0.5f) * kk), tp);
                meta.add(tp.measureText(b.lines[i]) / kk);
            }
            if (showTj) tajweed(g, b, kk, lineH);
        });
        final float[] widths = base.meta;
        c.save();
        float A = alpha * b.op;
        if (scale != 1) {
            float cy = b.top + blockH / 2;
            c.translate(W / 2, cy);
            c.scale(scale, scale);
            c.translate(-W / 2, -cy);
        }
        float top = b.top + dy;
        if (glow > 0.01f) {
            Sprite halo = sprite(b.key + "|halo", K, -pad, blockH + pad, (g, kk, meta) -> {
                Paint tp = textPaint(b, kk);
                tp.setShadowLayer(Studio.shadowRadius(28 * kk), 0, 0, b.color | 0xff000000);
                for (int i = 0; i < b.lines.length; i++) g.drawText(b.lines[i], W / 2 * kk, Studio.middle(tp, lineH * (i + 0.5f) * kk), tp);
            });
            put(c, halo, 0, top, A * Math.min(1, glow), null);
        }
        if (blur > 0.05f) {
            float[] lv = { 0, 6, 14 };
            int i = blur >= lv[1] ? 1 : 0;
            float f = StudioRender.clamp01((blur - lv[i]) / (lv[i + 1] - lv[i]));
            // (1 − f)·a + f·b with added light, then the block's alpha.
            int s = c.saveLayerAlpha(0, top + base.y0, W, top + base.y0 + base.h, Math.round(255 * Math.min(1, A)));
            if (i == 0) put(c, base, 0, top, 1 - f, null); else putBlurred(c, b.key, base, lv[i], 0, top, 1 - f);
            put.setBlendMode(BlendMode.PLUS);
            if (f > 0.01f) {
                if (i + 1 == 0) put(c, base, 0, top, f, null);
                else {
                    // RenderNodes take their own blend: draw them in a layer added on top.
                    int s2 = c.saveLayer(0, top + base.y0, W, top + base.y0 + base.h, plusPaint());
                    putBlurred(c, b.key, base, lv[i + 1], 0, top, f);
                    c.restoreToCount(s2);
                }
            }
            put.setBlendMode(BlendMode.SRC_OVER);
            c.restoreToCount(s);
        } else if (motion) {
            drawMotion(c, b, base, A, top, age, pad, widths, K);
        } else if (stagger) {
            float step = Math.min(0.35f, (d * 0.3f) / b.lines.length);
            float win = Math.min(enter, d * 0.4f);
            for (int i = 0; i < b.lines.length; i++) {
                float pi = StudioRender.easeOut(StudioRender.clamp01((age - i * step) / win));
                float al = Math.min(pi, q) * b.op;
                if (al > 0.001f) put(c, base, 0, top + (1 - pi) * 20 * km, al,
                    new RectF(0, lineH * i - (i > 0 ? 0 : pad), W, lineH * (i + 1) + (i == b.lines.length - 1 ? pad : 0)));
            }
        } else if (ink >= 0 && ink < 1) {
            float E = 110; int N = 8;
            float total = 0;
            for (float w : widths) total += w + E;
            float at = ink * total;
            for (int i = 0; i < b.lines.length; i++) {
                float len = widths[i] + E;
                float f = Math.min(at, len);
                at -= len;
                if (f <= 0) continue;
                if (f - E > 0) span(c, base, i, -80, f - E, top, A, widths, lineH, b.size, rtl);
                for (int s = 0; s < N; s++) span(c, base, i, f - E + (s * E) / N, f - E + ((s + 1) * E) / N, top, A * (1 - (s + 0.5f) / N), widths, lineH, b.size, rtl);
            }
        } else {
            put(c, base, 0, top, A, null);
        }
        if (b.hl && (ink < 0 || ink >= 1) && (!motion || motionDone(b, age, widths))) highlight(c, b, t, top, A, K, lineH, rtl);
        if (sweep > 0 && sweep < 1) {
            final float OFF = 4000;
            Sprite light = sprite(b.key + "|sweep", K, -pad, blockH + pad, (g, kk, meta) -> {
                Paint tp = textPaint(b, kk);
                tp.setShadowLayer(Studio.shadowRadius(20 * kk), OFF * kk, 0, Color.argb(0.95f, 1, 248 / 255f, 230 / 255f));
                for (int i = 0; i < b.lines.length; i++) g.drawText(b.lines[i], (W / 2 - OFF) * kk, Studio.middle(tp, lineH * (i + 0.5f) * kk), tp);
            });
            float B = 150; int N = 10;
            for (int i = 0; i < b.lines.length; i++) {
                float cc = sweep * (widths[i] + 2 * B) - B;
                for (int s = 0; s < N; s++)
                    span(c, light, i, cc - B + 2 * B * ((float) s / N), cc - B + 2 * B * ((float) (s + 1) / N), top, A * (float) Math.sin(Math.PI * ((s + 0.5f) / N)), widths, lineH, b.size, rtl);
            }
        }
        c.restore();
    }

    // ---------------------------------------------------------------- motion text (effects.ts MOTION / drawMotion)
    /** CSS cubic-bezier(x1, y1, x2, y2) as a function of x. */
    private static float bez(float x, float x1, float y1, float x2, float y2) {
        if (x <= 0) return 0;
        if (x >= 1) return 1;
        float cx = 3 * x1, bx = 3 * (x2 - x1) - cx, ax = 1 - cx - bx;
        float cy = 3 * y1, by = 3 * (y2 - y1) - cy, ay = 1 - cy - by;
        float lo = 0, hi = 1, u = x;
        for (int i = 0; i < 18; i++) { u = (lo + hi) / 2; if (((ax * u + bx) * u + cx) * u < x) lo = u; else hi = u; }
        return ((ay * u + by) * u + cy) * u;
    }
    private static float emph(float x) { return bez(x, 0.05f, 0.7f, 0.1f, 1); }
    private static float std(float x) { return bez(x, 0.2f, 0, 0, 1); }
    private static final float LINE_DUR = 1.15f, LINE_GAP = 0.3f, EDGE = 140;
    private static final int GOLD = 0xfff6d38a;
    private static float lineDur(float w) { return LINE_DUR + w / 2400; }

    private boolean motionDone(Item b, float age, float[] widths) {
        if (!fx.equals("goldline")) return age >= 0.15f;
        float mw = 0;
        for (float w : widths) mw = Math.max(mw, w);
        return age >= (b.lines.length - 1) * LINE_GAP + lineDur(mw);
    }

    /** Every word's slice of the block in reading order, from the middle of the space before it to the middle of
     *  the space after it (outer words reach past the line). x0, x1, line per word. */
    private final Map<String, float[]> boxCache = new java.util.HashMap<>();
    private float[] wordBoxes(Item b, float[] widths) {
        float[] hit = boxCache.get(b.key);
        if (hit != null) return hit;
        Paint m = Studio.fontPaint(b.font, b.size);
        boolean rtl = b.dir.equals("rtl");
        List<Float> out = new ArrayList<>();
        for (int li = 0; li < b.lines.length; li++) {
            List<String> words = new ArrayList<>();
            for (String w : b.lines[li].split(" ")) if (!w.isEmpty()) words.add(w);
            float w = li < widths.length ? widths[li] : m.measureText(b.lines[li]);
            float start = rtl ? W / 2 + w / 2 : W / 2 - w / 2;
            int n = words.size();
            float[] ends = new float[n], begins = new float[n];
            String pre = "";
            for (int i = 0; i < n; i++) {
                begins[i] = i > 0 ? m.measureText(pre + " ") : 0;
                pre = i > 0 ? pre + " " + words.get(i) : words.get(i);
                ends[i] = m.measureText(pre);
            }
            for (int i = 0; i < n; i++) {
                float d0 = i > 0 ? (ends[i - 1] + begins[i]) / 2 : -90;
                float d1 = i < n - 1 ? (ends[i] + begins[i + 1]) / 2 : w + 90;
                if (rtl) { out.add(start - d1); out.add(start - d0); } else { out.add(start + d0); out.add(start + d1); }
                out.add((float) li);
            }
        }
        float[] r = new float[out.size()];
        for (int i = 0; i < r.length; i++) r[i] = out.get(i);
        if (boxCache.size() > 400) boxCache.clear();
        boxCache.put(b.key, r);
        return r;
    }

    private void drawMotion(Canvas c, Item b, Sprite base, float A, float top, float age, float pad, float[] widths, float K) {
        final float lineH = b.size * b.lh;
        final int n = b.lines.length;
        final boolean rtl = b.dir.equals("rtl");
        if (fx.equals("goldline")) { goldLine(c, b, base, A, top, age, pad, widths, K, lineH, rtl); return; }
        final boolean recite = fx.equals("recite");
        // cascade: dur 1.0, gap 0.09, scale 1.2, blur 6, push 0.02 · recite: dur 0.7, rise 0.55 × size, masked, halo 0.75, push 0.035
        final float dur = recite ? 0.7f : 1.0f, gap = recite ? 0.075f : 0.09f, scale0 = recite ? 1 : 1.2f, push = recite ? 0.035f : 0.02f;
        final float bloom = recite ? 0.75f : 0;
        if (recite && b.wordsAt == null) {
            // No word times for this block (a translation without them): it comes in whole, softly.
            float p = emph(StudioRender.clamp01(age / 0.7f));
            put(c, base, 0, top + (1 - p) * 8, A * p, null);
            return;
        }
        float[] boxes = wordBoxes(b, widths);
        int count = boxes.length / 3;
        float[] starts = new float[count];
        for (int i = 0; i < count; i++)
            starts[i] = recite ? Math.max(0, b.wordsAt[Math.min(i, b.wordsAt.length - 1)] - b.g0) : i * gap;
        Sprite halo = bloom > 0 ? sprite(b.key + "|halo", K, -pad, n * lineH + pad, (g, kk, meta) -> {
            Paint tp = textPaint(b, kk);
            tp.setShadowLayer(Studio.shadowRadius(28 * kk), 0, 0, b.color | 0xff000000);
            for (int i = 0; i < b.lines.length; i++) g.drawText(b.lines[i], W / 2 * kk, Studio.middle(tp, lineH * (i + 0.5f) * kk), tp);
        }) : null;
        c.save();
        float life = Math.max(1, (count > 0 ? starts[count - 1] : 0) + 3);
        float ps = 1 + push * emph(StudioRender.clamp01(age / life));
        float bcy = top + (n * lineH) / 2;
        c.translate(W / 2, bcy); c.scale(ps, ps); c.translate(-W / 2, -bcy);
        float rise = recite ? 0.55f * b.size : 0;
        for (int i = 0; i < count; i++) {
            float x0 = boxes[i * 3], x1 = boxes[i * 3 + 1];
            int line = (int) boxes[i * 3 + 2];
            float raw = (age - starts[i]) / dur;
            float p = emph(StudioRender.clamp01(raw));
            float op = raw <= 0 ? 0 : Math.min(1, p * 1.25f);
            if (op * A <= 0.002f) continue;
            float ry0 = line > 0 ? lineH * line : -pad, ry1 = line < n - 1 ? lineH * (line + 1) : n * lineH + pad;
            RectF clip = recite && raw > 0 && raw < 1
                ? new RectF(x0, lineH * line - b.size * 0.15f, x1, lineH * (line + 1) + b.size * 0.25f)
                : new RectF(x0, ry0, x1, ry1);
            float y = top + (raw <= 0 ? 0 : (1 - p) * rise);
            c.save();
            if (scale0 != 1 && p < 1) {
                float cx = (x0 + x1) / 2, cy = top + lineH * (line + 0.5f), s = scale0 + (1 - scale0) * p;
                c.translate(cx, cy); c.scale(s, s); c.translate(-cx, -cy);
            }
            if (halo != null && raw > 0) {
                float since = age - starts[i];
                float lb = bloom * Math.min(1, since / 0.25f) * (float) Math.pow(Math.max(0, 1 - since / 1.4f), 1.6);
                if (lb > 0.01f) put(c, halo, 0, y, A * lb, new RectF(x0, ry0, x1, ry1));
            }
            float f = raw > 0 && raw < 1 ? Math.min(1, (1 - p) * 1.4f) : 0;
            if (f > 0.01f) {
                c.save();
                c.clipRect(clip.left, y + clip.top, clip.right, y + clip.bottom);
                putBlurred(c, b.key, base, 6, 0, y, A * op * f);
                c.restore();
            }
            put(c, base, 0, y, A * op * (1 - f), clip);
            c.restore();
        }
        c.restore();
    }

    /** Golden line: each line uncovered in reading order behind a soft edge, a band of warm light riding the edge. */
    private void goldLine(Canvas c, Item b, Sprite base, float A, float top, float age, float pad, float[] widths, float K, float lineH, boolean rtl) {
        final int n = b.lines.length;
        Sprite gold = sprite(b.key + "|gold", K, -pad, n * lineH + pad, (g, kk, meta) -> {
            Paint tp = textPaint(b, kk);
            tp.setColor(GOLD);
            tp.setShadowLayer(Studio.shadowRadius(22 * kk), 0, 0, (GOLD & 0x00ffffff) | (Math.round(0.9f * 255) << 24));
            for (int i = 0; i < b.lines.length; i++) g.drawText(b.lines[i], W / 2 * kk, Studio.middle(tp, lineH * (i + 0.5f) * kk), tp);
        });
        final int N = 10;
        for (int i = 0; i < n; i++) {
            float w = i < widths.length ? widths[i] : 0;
            float p = std(StudioRender.clamp01((age - i * LINE_GAP) / lineDur(w)));
            if (p <= 0) continue;
            float ry0 = i > 0 ? lineH * i : -pad, ry1 = i < n - 1 ? lineH * (i + 1) : n * lineH + pad;
            float start = rtl ? W / 2 + w / 2 + 70 : W / 2 - w / 2 - 70;
            float run = w + 140 + EDGE, fd = p * run;
            if (fd - EDGE > 0) gspan(c, base, -40, fd - EDGE, start, rtl, top, ry0, ry1, A);
            for (int s = 0; s < N; s++)
                gspan(c, base, fd - EDGE + (s * EDGE) / N, fd - EDGE + ((s + 1) * EDGE) / N, start, rtl, top, ry0, ry1, A * (1 - (s + 0.5f) / N));
            if (p < 1) {
                float B = 2 * EDGE;
                for (int s = 0; s < N; s++) {
                    float u = (s + 0.5f) / N;
                    float al = A * (float) Math.pow(Math.sin(Math.PI * Math.min(1, u * 1.15f)), 1.5) * 0.9f * Math.min(1, (1 - p) * 6);
                    gspan(c, gold, fd - EDGE - B + B * ((float) s / N), fd - EDGE - B + B * ((float) (s + 1) / N), start, rtl, top, ry0, ry1, al);
                }
            }
        }
    }
    private void gspan(Canvas c, Sprite s, float d0, float d1, float start, boolean rtl, float top, float y0, float y1, float alpha) {
        float x0 = rtl ? start - d1 : start + d0;
        put(c, s, 0, top, alpha, new RectF(x0, y0, x0 + (d1 - d0), y1));
    }

    /** effects.ts drawTajweed: each coloured word drawn again over its place, clipped to each letter range (measured
     *  with a ZWJ after the prefix so letters keep their joined forms). Colour only, never the text (rules 1, 7). */
    private void tajweed(Canvas g, Item b, float kk, float lineH) {
        boolean rtl = b.dir.equals("rtl");
        Paint tp = textPaint(b, kk);
        tp.setTextAlign(rtl ? Paint.Align.RIGHT : Paint.Align.LEFT);
        for (int li = 0; li < b.tj.length() && li < b.lines.length; li++) {
            JSONArray items = b.tj.optJSONArray(li);
            if (items == null || items.length() == 0) continue;
            float lineW = tp.measureText(b.lines[li]);
            float y = lineH * (li + 0.5f) * kk;
            float by = Studio.middle(tp, y);
            for (int j = 0; j < items.length(); j++) {
                JSONObject it = items.optJSONObject(j);
                String before = it.optString("before", ""), word = it.optString("word", "");
                float pre = before.isEmpty() ? 0 : tp.measureText(before + " ");
                int[] cps = word.codePoints().toArray();
                float wordW = tp.measureText(word);
                float x = rtl ? W / 2 * kk + lineW / 2 - pre : W / 2 * kk - lineW / 2 + pre;
                JSONArray spans = it.optJSONArray("spans");
                for (int q = 0; spans != null && q < spans.length(); q++) {
                    JSONArray sp = spans.optJSONArray(q);
                    int s0 = sp.optInt(0), s1 = sp.optInt(1);
                    float a0 = at(tp, cps, s0, wordW), a1 = Math.max(a0 + kk, at(tp, cps, s1, wordW));
                    float pad = b.size * kk;
                    g.save();
                    if (rtl) g.clipRect(x - a1, y - pad, x - a0, y + pad); else g.clipRect(x + a0, y - pad, x + a1, y + pad);
                    tp.setColor(Studio.color(sp.optString(2)));
                    g.drawText(word, x, by, tp);
                    g.restore();
                }
            }
        }
    }
    private static float at(Paint tp, int[] cps, int k, float wordW) {
        if (k <= 0) return 0;
        if (k >= cps.length) return wordW;
        return tp.measureText(new String(cps, 0, k) + "\u200d");
    }

    private Paint plus;
    private Paint plusPaint() { if (plus == null) { plus = new Paint(); plus.setBlendMode(BlendMode.PLUS); } return plus; }

    /** Line i between d0 and d1 from its reading start (the right edge for Arabic). */
    private void span(Canvas c, Sprite s, int i, float d0, float d1, float top, float alpha, float[] widths, float lineH, float size, boolean rtl) {
        float w = i < widths.length ? widths[i] : 0;
        float start = rtl ? W / 2 + w / 2 : W / 2 - w / 2;
        float x0 = rtl ? start - d1 : start + d0;
        put(c, s, 0, top, alpha, new RectF(x0, lineH * (i + 0.5f) - size * 1.2f, x0 + Math.abs(d1 - d0), lineH * (i + 0.5f) + size * 1.2f));
    }

    /** render.ts highlightAt + the word in the highlight colour over its place (only its colour changes, rule 7). */
    private void highlight(Canvas c, Item b, float t, float top, float A, float K, float lineH, boolean rtl) {
        float[] cur = null;
        for (float[] x : b.seq) { if (x[1] > t) break; cur = x; }
        int last = b.first;
        for (int n : b.counts) last += n;
        last -= 1;
        if (cur == null || cur[0] < b.first || cur[0] > last || (cur[2] > cur[1] && t > cur[2] + 0.35f)) return;
        int at = b.first, w = (int) cur[0];
        for (int line = 0; line < b.counts.length; line++) {
            int n = b.counts[line];
            if (w < at + n) {
                StringBuilder before = new StringBuilder();
                for (int j = at; j < w; j++) { if (before.length() > 0) before.append(' '); before.append(b.words[j]); }
                final String pre = before.toString(), word = b.words[w];
                final int ln = line;
                float y0 = lineH * (line + 0.5f) - b.size * 1.2f - 30, y1 = lineH * (line + 0.5f) + b.size * 1.2f + 30;
                Sprite s = sprite(b.key + "|hl|" + line + "|" + pre + "|" + word + "|" + b.hlColor, K, y0, y1, (g, kk, meta) -> {
                    Paint tp = textPaint(b, kk);
                    float lineW = tp.measureText(b.lines[ln]) / kk;
                    float preW = pre.isEmpty() ? 0 : tp.measureText(pre + " ") / kk;
                    float hx = rtl ? W / 2 + lineW / 2 - preW : W / 2 - lineW / 2 + preW;
                    tp.setTextAlign(rtl ? Paint.Align.RIGHT : Paint.Align.LEFT);
                    tp.setColor(b.hlColor);
                    tp.setShadowLayer(Studio.shadowRadius(18 * kk), 0, 0, (b.hlColor & 0x00ffffff) | (Math.round(0.55f * 255) << 24));
                    g.drawText(word, hx * kk, Studio.middle(tp, lineH * (ln + 0.5f) * kk), tp);
                });
                put(c, s, 0, top, A * Math.min(1, (t - cur[1]) / 0.12f), null);
                return;
            }
            at += n;
        }
    }

    // ---------------------------------------------------------------- name + reference, Monaya mark
    void title(Canvas c, float top, String name, String ref, float nameSz, float refSz, float nameH, int color, float k) {
        final float K = Math.max(0.05f, Math.round(k * 50) / 50f);
        Sprite s = sprite("title|" + nameH + "|" + nameSz + "|" + refSz + "|" + color + "|" + name + "|" + ref, K, -40, nameH + refSz * 1.4f + 40, (g, kk, meta) -> {
            if (nameH > 0 && name != null) {
                Paint np = Studio.fontPaint("name", nameSz * kk);
                np.setColor(color);
                np.setTextAlign(Paint.Align.CENTER);
                shadow(np, color, 14, kk);
                g.drawText(name, W / 2 * kk, Studio.middle(np, nameSz * 0.7f * kk), np);
            }
            Paint rp = Studio.uiPaint(refSz * kk, true);
            rp.setColor(color);
            rp.setAlpha(Math.round(255 * 0.9f));
            rp.setTextAlign(Paint.Align.CENTER);
            shadow(rp, color, 14, kk);
            g.drawText(ref, W / 2 * kk, Studio.middle(rp, (nameH + refSz * 0.7f) * kk), rp);
        });
        put(c, s, 0, top, 1, null);
    }

    void watermark(Canvas c, float y, float wmX, float k) {
        final float K = Math.max(0.05f, Math.round(k * 50) / 50f);
        Sprite s = sprite("wm", K, -40, 40, (g, kk, meta) -> {
            Paint p = Studio.uiPaint(26 * kk, true);
            p.setColor(Color.WHITE);
            p.setTextAlign(Paint.Align.CENTER);
            shadow(p, Color.WHITE, 14, kk);
            g.drawText("Monaya", W / 2 * kk, Studio.middle(p, 0), p);
            meta.add(p.measureText("Monaya") / kk / 2);
        });
        float hw = s.meta.length > 0 ? s.meta[0] : 60;
        float cx = wmX < 0 ? W / 2 : Math.min(r.sx1 - hw, Math.max(r.sx0 + hw, r.sx0 + wmX * (r.sx1 - r.sx0)));
        put(c, s, cx - W / 2, y, 0.6f, null);
    }
}
