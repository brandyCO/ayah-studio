package com.brandyco.ayahstudio;

import android.graphics.Bitmap;
import android.graphics.BitmapFactory;
import android.graphics.BitmapShader;
import android.graphics.BlendMode;
import android.graphics.Canvas;
import android.graphics.Color;
import android.graphics.ColorMatrix;
import android.graphics.ColorMatrixColorFilter;
import android.graphics.LinearGradient;
import android.graphics.Paint;
import android.graphics.RadialGradient;
import android.graphics.Rect;
import android.graphics.RectF;
import android.graphics.RenderEffect;
import android.graphics.RenderNode;
import android.graphics.Shader;
import java.io.File;
import java.util.ArrayList;
import java.util.List;
import org.json.JSONArray;
import org.json.JSONObject;

/**
 * The reel's frame at time t, drawn by the phone (owner 2026-12-24: the Studio native, "even the backend of it").
 * A line-for-line port of src/engine/render.ts + scenes.ts (background, transitions, finishing layers, name +
 * reference, credit, Monaya mark) from the description src/native/studio/reelSpec.ts makes; text effects are in
 * StudioText. Drawn in frame units (1080 × 1920 for 9:16) on a canvas scaled to the output, so preview = export.
 * Android 12+ (RenderEffect for blur); older phones keep the web engine.
 */
final class StudioRender {
    final JSONObject spec;
    final float W, H;
    final float sx0, sx1, sy0, sy1;
    final File dir;
    private final List<Span> spans = new ArrayList<>();
    private final String tr;
    private final boolean kb;
    private final float slowmo;
    private final Media[] media;
    private final JSONObject[] clips;
    private final StudioText text;
    private final Bitmap grainTile;
    private final List<Title> titles = new ArrayList<>();
    private final float nameSz, refSz, nameH;
    private final int titleColor;
    private final Paint p = new Paint(Paint.ANTI_ALIAS_FLAG | Paint.FILTER_BITMAP_FLAG);

    static final class Span { float from, to, tOut; int entry; }
    static final class Title { float t0, t1, top; String name, ref; }
    static final class Media { String k; int color; Bitmap image; StudioVideo video; float d; }

    StudioRender(JSONObject spec, File dir, float k) throws Exception {
        this.spec = spec;
        this.dir = dir;
        W = (float) spec.getDouble("W");
        H = (float) spec.getDouble("H");
        JSONObject safe = spec.getJSONObject("safe");
        sx0 = (float) safe.getDouble("x0"); sx1 = (float) safe.getDouble("x1");
        sy0 = (float) safe.getDouble("y0"); sy1 = (float) safe.getDouble("y1");
        JSONObject bg = spec.getJSONObject("bg");
        JSONArray sp = bg.getJSONArray("spans");
        for (int i = 0; i < sp.length(); i++) {
            JSONObject o = sp.getJSONObject(i);
            Span s = new Span();
            s.from = (float) o.getDouble("from"); s.to = (float) o.getDouble("to");
            s.tOut = (float) o.getDouble("tOut"); s.entry = o.getInt("entry");
            spans.add(s);
        }
        tr = bg.getString("tr");
        kb = bg.optBoolean("kb", true);
        slowmo = (float) bg.optDouble("slowmo", 1);
        JSONArray ms = bg.getJSONArray("media");
        media = new Media[ms.length()];
        for (int i = 0; i < ms.length(); i++) {
            JSONObject o = ms.getJSONObject(i);
            Media m = new Media();
            m.k = o.getString("k");
            if (m.k.equals("color")) m.color = Studio.color(o.optString("c", "#000000"));
            else if (m.k.equals("image")) m.image = decodeImage(new File(dir, o.getString("f")), (int) (W * k * 1.15f), (int) (H * k * 1.15f));
            else if (m.k.equals("video")) { m.video = new StudioVideo(new File(dir, o.getString("f"))); m.d = (float) o.optDouble("d", m.video.duration); }
            media[i] = m;
        }
        JSONArray cl = bg.optJSONArray("clips");
        clips = new JSONObject[media.length];
        for (int i = 0; cl != null && i < cl.length() && i < clips.length; i++) clips[i] = cl.optJSONObject(i);
        readPoses();
        text = new StudioText(this, spec);
        grainTile = makeGrain();
        JSONObject ts = spec.getJSONObject("titleStyle");
        nameSz = (float) ts.getDouble("name"); refSz = (float) ts.getDouble("ref");
        nameH = (float) ts.getDouble("nameH");
        titleColor = Studio.color(ts.getString("color"));
        JSONArray tt = spec.getJSONArray("titles");
        for (int i = 0; i < tt.length(); i++) {
            JSONObject o = tt.getJSONObject(i);
            Title t = new Title();
            t.t0 = (float) o.getDouble("t0"); t.t1 = (float) o.getDouble("t1"); t.top = (float) o.getDouble("top");
            t.name = o.isNull("name") ? null : o.getString("name"); t.ref = o.getString("ref");
            titles.add(t);
        }
    }

    void release() {
        for (Media m : media) {
            if (m == null) continue;
            if (m.video != null) m.video.release();
            if (m.image != null) m.image.recycle();
        }
        text.release();
    }

    static Bitmap decodeImage(File f, int w, int h) {
        BitmapFactory.Options o = new BitmapFactory.Options();
        o.inJustDecodeBounds = true;
        BitmapFactory.decodeFile(f.getPath(), o);
        int s = 1;
        while (o.outWidth / (s * 2) >= w && o.outHeight / (s * 2) >= h) s *= 2;
        o.inJustDecodeBounds = false;
        o.inSampleSize = s;
        Bitmap b = BitmapFactory.decodeFile(f.getPath(), o);
        if (b == null) return null;
        Bitmap hw = b.copy(Bitmap.Config.HARDWARE, false);
        if (hw != null) { b.recycle(); return hw; }
        return b;
    }

    // ---------------------------------------------------------------- helpers
    static float clamp01(float x) { return Math.min(1, Math.max(0, x)); }
    static float smooth(float x) { return x * x * (3 - 2 * x); }
    static float easeOut(float x) { return 1 - (1 - x) * (1 - x) * (1 - x); }
    /** RenderEffect blur takes a "radius" that HWUI turns into sigma = 0.57735 r + 0.5. */
    static float radiusOf(float sigma) { return Math.max(0.01f, (sigma - 0.5f) / 0.57735f); }

    private void fill(Canvas c, int color) { p.reset(); p.setColor(color); c.drawRect(0, 0, W, H, p); }
    private void fill(Canvas c, Shader s, BlendMode m, float alpha) {
        p.reset();
        p.setShader(s);
        if (m != null) p.setBlendMode(m);
        p.setAlpha(Math.round(255 * clamp01(alpha)));
        c.drawRect(0, 0, W, H, p);
        p.setShader(null);
    }

    // ---------------------------------------------------------------- the frame
    /** Video frames visible at t, decoded and ready (call before draw; export waits for it). */
    void prepare(float t) {
        Span[] ab = scenesAt(t);
        for (Span s : ab) {
            if (s == null) continue;
            Media m = media[s.entry];
            if (m != null && m.video != null) m.video.seek(videoTime(s, t, clips[s.entry], m.d, slowmo));
        }
    }

    // ---------------------------------------------------------------- the user's moves (reelSpec.ts posesOf)
    private float poseFps = 30;
    private float[] poseBg, poseAr, poseEn, poseTitle;
    private static float[] floats(JSONArray a) {
        if (a == null) return null;
        float[] out = new float[a.length()];
        for (int i = 0; i < out.length; i++) out[i] = (float) a.optDouble(i);
        return out;
    }
    private void readPoses() {
        JSONObject p = spec.optJSONObject("poses");
        if (p == null) return;
        poseFps = (float) p.optDouble("fps", 30);
        poseBg = floats(p.optJSONArray("bg")); poseAr = floats(p.optJSONArray("ar"));
        poseEn = floats(p.optJSONArray("en")); poseTitle = floats(p.optJSONArray("title"));
    }
    private final float[] poseOut = new float[3];
    /** The map p' = s·p + (tx, ty) at t (between two samples: interpolated), or null when not moved. */
    float[] poseAt(float[] a, float t) {
        if (a == null || a.length < 3) return null;
        int n = a.length / 3;
        float f = Math.max(0, t * poseFps);
        int i = Math.min(n - 1, (int) Math.floor(f));
        int j = Math.min(n - 1, i + 1);
        float u = Math.min(1, f - i);
        for (int q = 0; q < 3; q++) poseOut[q] = a[i * 3 + q] + (a[j * 3 + q] - a[i * 3 + q]) * u;
        if (poseOut[0] == 1 && poseOut[1] == 0 && poseOut[2] == 0) return null;
        return poseOut;
    }
    /** Applies a pose to the canvas; returns the scale (for sharp text) or 1. */
    static float apply(Canvas c, float[] m) {
        if (m == null) return 1;
        c.translate(m[1], m[2]);
        c.scale(m[0], m[0]);
        return m[0];
    }
    float[] arPose(float t) { return poseAt(poseAr, t); }
    float[] enPose(float t) { return poseAt(poseEn, t); }

    void draw(Canvas c, float t, float k) {
        c.save();
        if (poseBg != null) {
            c.save();
            float s = apply(c, poseAt(poseBg, t));
            drawScenes(c, t, k * s);
            c.restore();
        } else drawScenes(c, t, k);
        JSONObject fin = spec.optJSONObject("fin");
        // The filter of the scene on screen: its own, else the reel's (changes mid-transition).
        Span sc = spans.isEmpty() ? null : spans.get(spans.size() - 1);
        for (Span s : spans) if (t < s.to - s.tOut / 2) { sc = s; break; }
        JSONObject own = sc != null ? fin.optJSONArray("own").optJSONObject(sc.entry) : null;
        JSONArray grade = own != null && !own.isNull("grade") ? own.optJSONArray("grade") : fin.optJSONArray("grade");
        if (grade != null) for (int i = 0; i < grade.length(); i++) {
            JSONArray l = grade.optJSONArray(i);
            p.reset();
            p.setBlendMode(blend(l.optString(0)));
            p.setColor(Studio.color(l.optString(1)));
            c.drawRect(0, 0, W, H, p);
        }
        if (!fin.isNull("vignette")) vignette(c, (float) fin.optDouble("vignette", 0.5));
        if (!fin.isNull("grain")) grain(c, t, (float) fin.optDouble("grain", 0.5));
        scrim(c, (float) fin.optDouble("scrim", 1));
        text.draw(c, t, k);
        drawTitle(c, t, k);
        JSONObject cr = spec.optJSONObject("credit");
        if (cr != null) {
            Paint q = Studio.uiPaint(32, true);
            q.setColor(Color.WHITE);
            q.setAlpha(Math.round(255 * 0.92f));
            q.setTextAlign(Paint.Align.CENTER);
            c.drawText(cr.optString("text"), W / 2, Studio.middle(q, (float) cr.optDouble("y")), q);
        }
        JSONObject wm = spec.optJSONObject("wm");
        if (wm != null) text.watermark(c, (float) wm.optDouble("y"), wm.isNull("x") ? -1 : (float) wm.optDouble("x"), k);
        c.restore();
    }

    static BlendMode blend(String op) {
        switch (op) {
            case "soft-light": return BlendMode.SOFT_LIGHT;
            case "saturation": return BlendMode.SATURATION;
            case "overlay": return BlendMode.OVERLAY;
            case "screen": return BlendMode.SCREEN;
            case "multiply": return BlendMode.MULTIPLY;
            case "color": return BlendMode.COLOR;
            case "lighter": return BlendMode.PLUS;
            default: return BlendMode.SRC_OVER;
        }
    }

    // ---------------------------------------------------------------- finishing layers (render.ts)
    private void scrim(Canvas c, float k) {
        fill(c, Color.argb(Math.min(0.9f, 0.22f * k), 0, 0, 0));
        int[] cols = new int[] { a(0.45f, k), a(0.05f, k), a(0.25f, k), a(0.25f, k), a(0.05f, k), a(0.5f, k) };
        fill(c, new LinearGradient(0, 0, 0, H, cols, new float[] { 0, 0.16f, 0.3f, 0.7f, 0.86f, 1 }, Shader.TileMode.CLAMP), null, 1);
    }
    private static int a(float x, float k) { return Color.argb(Math.min(0.9f, x * k), 0, 0, 0); }

    private void vignette(Canvas c, float amount) {
        float r0 = Math.min(W, H) * (0.45f - amount * 0.2f), r1 = (float) Math.hypot(W, H) / 2;
        int edge = Color.argb(Math.min(0.95f, amount * 1.1f), 0, 0, 0);
        fill(c, new RadialGradient(W / 2, H / 2, r1, new int[] { 0, 0, edge }, new float[] { 0, r0 / r1, 1 }, Shader.TileMode.CLAMP), null, 1);
    }

    private static Bitmap makeGrain() {
        int[] px = new int[256 * 256];
        long seed = 7;
        for (int i = 0; i < px.length; i++) {
            seed = (seed * 16807) % 2147483647;
            int v = (int) (seed / 2147483647.0 * 255);
            px[i] = Color.rgb(v, v, v);
        }
        return Bitmap.createBitmap(px, 256, 256, Bitmap.Config.ARGB_8888);
    }
    private void grain(Canvas c, float t, float amount) {
        int step = (int) Math.floor(t * 12);
        float ox = -((step * 97) % 256), oy = -((step * 57) % 256);
        BitmapShader s = new BitmapShader(grainTile, Shader.TileMode.REPEAT, Shader.TileMode.REPEAT);
        android.graphics.Matrix m = new android.graphics.Matrix();
        m.setTranslate(ox, oy);
        s.setLocalMatrix(m);
        fill(c, s, BlendMode.OVERLAY, 0.14f * amount);
    }

    /** adjust.ts with the browser's filters: contrast(1 + c/2) saturate(1 + s), then warmth in soft light. */
    private void adjust(Canvas c, JSONObject a) {
        float con = (float) a.optDouble("c", 0), sat = (float) a.optDouble("s", 0), w = (float) a.optDouble("w", 0);
        // Applied to what is already drawn: the frame so far is copied through the colour filter in a layer.
        if (Math.abs(con) >= 0.005f || Math.abs(sat) >= 0.005f) {
            ColorMatrix m = new ColorMatrix();
            m.setSaturation(1 + sat);
            float cc = 1 + con * 0.5f, off = 127.5f * (1 - cc);
            ColorMatrix cm = new ColorMatrix(new float[] { cc, 0, 0, 0, off, 0, cc, 0, 0, off, 0, 0, cc, 0, off, 0, 0, 0, 1, 0 });
            m.postConcat(cm);
            pendingFilter = new ColorMatrixColorFilter(m);
        }
        if (Math.abs(w) >= 0.005f) {
            pendingWarm = w;
        }
    }
    ColorMatrixColorFilter pendingFilter;
    float pendingWarm;

    // ---------------------------------------------------------------- scenes (scenes.ts)
    Span[] scenesAt(float t) {
        for (int i = 0; i < spans.size(); i++) {
            Span s = spans.get(i), nx = i + 1 < spans.size() ? spans.get(i + 1) : null;
            if (t < s.to || nx == null) {
                if (nx != null && s.tOut > 0 && t >= nx.from) return new Span[] { s, nx };
                return new Span[] { s, null };
            }
        }
        return new Span[] { spans.get(spans.size() - 1), null };
    }
    private float progress(Span a, float t) {
        Span[] ab = scenesAt(t);
        return ab[1] == null ? 0 : (t - ab[1].from) / a.tOut;
    }

    static float videoTime(Span s, float t, JSONObject clip, float duration, float speed) {
        float lt = Math.max(0, t - s.from) * speed;
        float in = clip != null ? (float) clip.optDouble("in", 0) : 0;
        float start = Math.min(Math.max(0, in), Math.max(0, duration - 0.1f));
        float avail = Math.max(0.1f, duration - start);
        float slot = (s.to - s.from) * speed;
        String fit = clip != null ? clip.optString("fit", "loop") : "loop";
        if (fit.equals("hold") || (fit.equals("loop") && avail >= slot)) return Math.min(start + lt, duration - 1 / 60f);
        float rate = fit.equals("slow") ? Math.max(0.25f / speed, Math.min(1, avail / slot)) : 1;
        return start + ((lt * rate) % avail);
    }

    static final float BLUR_MAX = 24;

    /** The whole background, under the adjust filter when there is one (which reelSpec resolves per scene). */
    private void drawScenes(Canvas c, float t, float k) {
        pendingFilter = null;
        pendingWarm = 0;
        // The adjust filter must apply to the background only: work out which one applies first.
        JSONObject fin = spec.optJSONObject("fin");
        Span sc = spans.isEmpty() ? null : spans.get(spans.size() - 1);
        for (Span s : spans) if (t < s.to - s.tOut / 2) { sc = s; break; }
        JSONObject own = sc != null ? fin.optJSONArray("own").optJSONObject(sc.entry) : null;
        JSONObject adj = own != null && !own.isNull("adjust") ? own.optJSONObject("adjust") : fin.optJSONObject("adjust");
        if (adj != null) adjust(c, adj);
        if (pendingFilter != null) {
            Paint lp = new Paint();
            lp.setColorFilter(pendingFilter);
            c.saveLayer(0, 0, W, H, lp);
            scenes(c, t, k);
            c.restore();
        } else scenes(c, t, k);
        if (pendingWarm != 0) {
            p.reset();
            p.setBlendMode(BlendMode.SOFT_LIGHT);
            p.setColor(pendingWarm > 0 ? 0xffff9a3c : 0xff3c8cff);
            p.setAlpha(Math.round(255 * Math.abs(pendingWarm) * 0.55f));
            c.drawRect(0, 0, W, H, p);
        }
        pendingFilter = null;
        pendingWarm = 0;
    }

    interface Paint2 { void paint(Canvas c); }

    /** Draws `paint` blurred by `sigma` frame units with `alpha`, through a RenderNode with a blur effect. */
    private void blurred(Canvas c, Paint2 paint, float sigma, float alpha, float k) {
        float r = sigma * k;
        if (r < 0.5f) {
            int s = c.saveLayerAlpha(0, 0, W, H, Math.round(255 * alpha));
            paint.paint(c);
            c.restoreToCount(s);
            return;
        }
        RenderNode n = node();
        n.setPosition(0, 0, Math.round(W * k), Math.round(H * k));
        n.setRenderEffect(RenderEffect.createBlurEffect(radiusOf(r), radiusOf(r), Shader.TileMode.CLAMP));
        n.setAlpha(alpha);
        Canvas g = n.beginRecording();
        g.scale(k, k);
        paint.paint(g);
        n.endRecording();
        c.save();
        c.scale(1 / k, 1 / k);
        c.drawRenderNode(n);
        c.restore();
    }
    private final List<RenderNode> nodes = new ArrayList<>();
    private int nodeAt = 0;
    private RenderNode node() {
        if (nodeAt >= nodes.size()) nodes.add(new RenderNode("studio"));
        return nodes.get(nodeAt++);
    }
    void frameStart() { nodeAt = 0; text.frameStart(); }

    private int rot = 0; // the picture's rotation (a phone video filmed upright), applied when drawn
    /** The bitmap into dst (its upright size), turned by `rot`. */
    private void img(Canvas c, Bitmap b, RectF d) {
        if (rot == 0) { c.drawBitmap(b, null, d, p); return; }
        c.save();
        c.translate(d.centerX(), d.centerY());
        c.rotate(rot);
        float w = (rot % 180 == 0) ? d.width() : d.height(), h = (rot % 180 == 0) ? d.height() : d.width();
        c.drawBitmap(b, null, new RectF(-w / 2, -h / 2, w / 2, h / 2), p);
        c.restore();
    }
    private void cover(Canvas c, Bitmap b, float sw, float sh, float zoom, float panY, float dx) {
        float s = Math.max(W / sw, H / sh) * zoom;
        float dw = sw * s, dh = sh * s;
        p.reset(); p.setFilterBitmap(true); p.setAntiAlias(true);
        img(c, b, new RectF((W - dw) / 2 + dx, (H - dh) / 2 + panY, (W - dw) / 2 + dx + dw, (H - dh) / 2 + panY + dh));
    }
    private void containSoft(Canvas c, Bitmap b, float sw, float sh, float zoom, float panY, float dx) {
        // A soft copy filling the frame (the picture shrunk to 1/40 and stretched back), then the whole picture.
        int tw = Math.max(8, Math.round(W / 40)), th = Math.max(8, Math.round(H / 40));
        Bitmap soft = rot % 180 == 0 ? softCopy(b, tw, th) : softCopy(b, th, tw);
        p.reset(); p.setFilterBitmap(true);
        img(c, soft, new RectF(-W * 0.05f, -H * 0.05f, W * 1.05f, H * 1.05f));
        fill(c, Color.argb(0.25f, 0, 0, 0));
        float s = Math.min(W / sw, H / sh) * zoom;
        float dw = sw * s, dh = sh * s;
        p.reset(); p.setFilterBitmap(true);
        img(c, b, new RectF((W - dw) / 2 + dx, (H - dh) / 2 + panY, (W - dw) / 2 + dx + dw, (H - dh) / 2 + panY + dh));
    }
    private Bitmap softSrc, softOut;
    private Bitmap softCopy(Bitmap b, int tw, int th) {
        if (softSrc == b && softOut != null && b.getConfig() == Bitmap.Config.HARDWARE) return softOut;
        Bitmap sw = b.getConfig() == Bitmap.Config.HARDWARE ? b.copy(Bitmap.Config.ARGB_8888, false) : b;
        Bitmap out = Bitmap.createBitmap(tw, th, Bitmap.Config.ARGB_8888);
        Canvas g = new Canvas(out);
        float kk = Math.max((float) tw / sw.getWidth(), (float) th / sw.getHeight());
        Paint q = new Paint(Paint.FILTER_BITMAP_FLAG);
        float dw = sw.getWidth() * kk, dh = sw.getHeight() * kk;
        g.drawBitmap(sw, null, new RectF((tw - dw) / 2, (th - dh) / 2, (tw - dw) / 2 + dw, (th - dh) / 2 + dh), q);
        if (sw != b) sw.recycle();
        softSrc = b;
        softOut = out;
        return out;
    }

    private void drawScene(Canvas c, Span s, float t, float zoom0, float dx, float dy, float k, boolean noBlur) {
        Media m = media[s.entry];
        JSONObject adj = clips[s.entry];
        float blur = adj != null && !noBlur ? (float) adj.optDouble("blur", 0) : 0;
        float zoom = zoom0 * (blur > 0 || (adj != null && adj.optDouble("blur", 0) > 0) ? 1 + ((adj != null ? (float) adj.optDouble("blur", 0) : 0) * BLUR_MAX * 3) / W : 1);
        boolean isColor = m != null && m.k.equals("color");
        fill(c, isColor ? m.color : Color.BLACK);
        if (blur > 0 && !isColor) {
            final float z0 = zoom0, fdx = dx, fdy = dy;
            blurred(c, (g) -> drawScene(g, s, t, z0, fdx, fdy, k, true), blur * BLUR_MAX, 1, k);
            return;
        }
        boolean whole = adj != null && adj.optBoolean("whole", false);
        if (m != null && m.k.equals("image") && m.image != null) {
            float pr = clamp01((t - s.from) / Math.max(s.to - s.from, 1));
            boolean still = !(adj != null && adj.has("kb") ? adj.optBoolean("kb", kb) : kb);
            float q = still ? 0 : pr;
            float z = (whole ? 1 + 0.04f * q : (still ? 1 : 1.04f) + 0.08f * q) * zoom;
            float py = (whole ? -10 : -30) * q + dy;
            if (whole) containSoft(c, m.image, m.image.getWidth(), m.image.getHeight(), z, py, dx);
            else cover(c, m.image, m.image.getWidth(), m.image.getHeight(), z, py, dx);
        } else if (m != null && m.k.equals("video") && m.video != null) {
            Bitmap f = m.video.frame();
            if (f != null) {
                rot = m.video.rotation;
                float vw = rot % 180 == 0 ? f.getWidth() : f.getHeight(), vh = rot % 180 == 0 ? f.getHeight() : f.getWidth();
                if (whole) containSoft(c, f, vw, vh, zoom, dy, dx);
                else cover(c, f, vw, vh, zoom, dy, dx);
                rot = 0;
            }
        } else if (isColor) {
            fill(c, Studio.radial(W / 2, H * 0.45f, H * 0.75f, new int[] { Color.argb(0.07f, 1, 1, 1), Color.argb(0.07f, 1, 1, 1), Color.argb(0.25f, 0, 0, 0) },
                new float[] { 0, 100 / (H * 0.75f), 1 }), null, 1);
        }
        float br = adj != null ? (float) adj.optDouble("b", 0) : 0;
        if (Math.abs(br) > 0.005f) {
            p.reset();
            if (br < 0) p.setColor(Color.argb(-br * 0.85f, 0, 0, 0));
            else { p.setBlendMode(BlendMode.SCREEN); p.setColor(Color.argb(br * 0.45f, 1, 1, 1)); }
            c.drawRect(0, 0, W, H, p);
        }
    }

    private static final float[][] CLOUDS = {
        { 0.15f, 0.05f, 0.5f, 0.55f }, { 0.6f, -0.08f, 0.6f, 0.5f }, { 0.95f, 0.1f, 0.5f, 0.6f }, { 0.35f, 0.28f, 0.55f, 0.5f }, { 0.8f, 0.35f, 0.45f, 0.55f },
        { 0.05f, 0.45f, 0.45f, 0.5f }, { 0.5f, 0.55f, 0.65f, 0.45f }, { 0.25f, -0.25f, 0.5f, 0.5f }, { 0.75f, -0.3f, 0.55f, 0.55f }, { 0.45f, 0.8f, 0.5f, 0.5f },
    };

    private void scenes(Canvas c, float t, float k) {
        Span[] ab = scenesAt(t);
        Span a = ab[0], b = ab[1];
        if (b == null) { drawScene(c, a, t, 1, 0, 0, k, false); return; }
        float pr = smooth(clamp01((t - b.from) / a.tOut));
        float bump = (float) Math.sin(Math.PI * pr);
        switch (tr) {
            case "cut":
                drawScene(c, pr < 0.5f ? a : b, t, 1, 0, 0, k, false);
                return;
            case "blur":
                blurred(c, (g) -> drawScene(g, a, t, 1, 0, 0, k, false), pr * 18, 1, k);
                blurred(c, (g) -> drawScene(g, b, t, 1, 0, 0, k, false), (1 - pr) * 18, pr, k);
                return;
            case "black":
            case "white":
                drawScene(c, pr < 0.5f ? a : b, t, 1, 0, 0, k, false);
                fill(c, tr.equals("black") ? Color.argb(bump, 0, 0, 0) : Color.argb(0.9f * bump, 246 / 255f, 241 / 255f, 231 / 255f));
                return;
            case "zoom": {
                drawScene(c, a, t, 1 + 0.15f * pr, 0, 0, k, false);
                int s = c.saveLayerAlpha(0, 0, W, H, Math.round(255 * pr));
                drawScene(c, b, t, 1.08f - 0.08f * pr, 0, 0, k, false);
                c.restoreToCount(s);
                return;
            }
            case "parallax": {
                drawScene(c, a, t, 1 + 0.08f * pr, 0, -70 * pr, k, false);
                int s = c.saveLayerAlpha(0, 0, W, H, Math.round(255 * pr));
                drawScene(c, b, t, 1 + 0.08f * (1 - pr), 0, 70 * (1 - pr), k, false);
                c.restoreToCount(s);
                return;
            }
            case "wipe": {
                float F = 260, x = W + F - pr * (W + 2 * F);
                drawScene(c, a, t, 1, 0, 0, k, false);
                int s = c.saveLayer(0, 0, W, H, null);
                drawScene(c, b, t, 1, 0, 0, k, false);
                fill(c, new LinearGradient(x - F, 0, x, 0, 0x00000000, 0xff000000, Shader.TileMode.CLAMP), BlendMode.DST_IN, 1);
                c.restoreToCount(s);
                return;
            }
            case "iris": {
                float F = 260, R = pr * ((float) Math.hypot(W / 2, H / 2) + F);
                drawScene(c, a, t, 1, 0, 0, k, false);
                int s = c.saveLayer(0, 0, W, H, null);
                drawScene(c, b, t, 1, 0, 0, k, false);
                float r0 = Math.max(0, R - F), r1 = Math.max(1, R);
                fill(c, new RadialGradient(W / 2, H / 2, r1, new int[] { 0xff000000, 0xff000000, 0x00000000 }, new float[] { 0, r0 / r1, 1 }, Shader.TileMode.CLAMP), BlendMode.DST_IN, 1);
                c.restoreToCount(s);
                return;
            }
            default: {
                drawScene(c, a, t, 1, 0, 0, k, false);
                int s = c.saveLayerAlpha(0, 0, W, H, Math.round(255 * pr));
                drawScene(c, b, t, 1, 0, 0, k, false);
                c.restoreToCount(s);
            }
        }
        if (tr.equals("leak")) {
            float cx = W * (1.15f - 1.3f * pr), cy = H * 0.32f;
            fill(c, Studio.radial(cx, cy, H * 0.75f, new int[] { Color.argb(0.6f * bump, 1, 190 / 255f, 110 / 255f), Color.argb(0.25f * bump, 1, 130 / 255f, 70 / 255f), Color.argb(0, 1, 120 / 255f, 60 / 255f) },
                new float[] { 0, 0.45f, 1 }), BlendMode.SCREEN, 1);
        } else if (tr.equals("lightbloom")) {
            fill(c, Studio.radial(W / 2, H * 0.45f, H * 0.8f, new int[] { Color.argb(0.75f * bump, 1, 236 / 255f, 196 / 255f), Color.argb(0.35f * bump, 1, 200 / 255f, 130 / 255f), Color.argb(0, 1, 184 / 255f, 92 / 255f) },
                new float[] { 0, 0.4f, 1 }), BlendMode.SCREEN, 1);
        } else if (tr.equals("clouddrift")) {
            for (float[] cl : CLOUDS) {
                float cy = H * (cl[1] + 0.9f - 1.8f * pr), r = W * cl[2];
                c.save();
                c.translate(W * cl[0], cy);
                c.scale(1, cl[3]);
                p.reset();
                p.setShader(Studio.radial(0, 0, r, new int[] { Color.argb(0.85f * bump, 240 / 255f, 234 / 255f, 246 / 255f), Color.argb(0.45f * bump, 225 / 255f, 216 / 255f, 238 / 255f), Color.argb(0, 225 / 255f, 216 / 255f, 238 / 255f) },
                    new float[] { 0, 0.6f, 1 }));
                c.drawRect(-r, -r, r, r, p);
                c.restore();
            }
        } else if (tr.equals("mist")) {
            float[][] banks = { { 0.2f, 0.3f, 0.55f, 1 }, { 0.75f, 0.5f, 0.6f, -1 }, { 0.4f, 0.75f, 0.5f, 1 }, { 0.6f, 0.15f, 0.45f, -1 } };
            for (float[] m : banks) {
                float cx = W * m[0] + m[3] * 120 * (pr - 0.5f), cy = H * m[1];
                fill(c, new RadialGradient(cx, cy, H * m[2], Color.argb(0.55f * bump, 232 / 255f, 236 / 255f, 240 / 255f), Color.argb(0, 232 / 255f, 236 / 255f, 240 / 255f), Shader.TileMode.CLAMP), null, 1);
            }
        }
    }

    // ---------------------------------------------------------------- name + reference (always shown: rule 2)
    private void drawTitle(Canvas c, float t, float k) {
        Title cur = null;
        for (Title x : titles) if (t >= x.t0 && t < x.t1) { cur = x; break; }
        if (cur == null && !titles.isEmpty()) cur = titles.get(t <= 0 ? 0 : titles.size() - 1);
        if (cur == null) return;
        c.save();
        float s = apply(c, poseAt(poseTitle, t));
        text.title(c, cur.top, cur.name, cur.ref, nameSz, refSz, nameH, titleColor, k * s);
        c.restore();
    }
}
