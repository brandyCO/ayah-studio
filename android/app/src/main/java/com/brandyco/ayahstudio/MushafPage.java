package com.brandyco.ayahstudio;

import android.content.Context;
import android.graphics.Bitmap;
import android.graphics.Canvas;
import android.graphics.Paint;
import android.graphics.Path;
import android.graphics.RectF;
import android.graphics.Typeface;
import android.util.LruCache;

import org.json.JSONArray;
import org.json.JSONObject;

import java.io.ByteArrayOutputStream;
import java.io.InputStream;
import java.nio.charset.StandardCharsets;
import java.util.ArrayList;
import java.util.List;

/**
 * A mushaf page laid out and drawn by the phone (going native, owner 2026-12-02), line for line as
 * src/native/mushafLayout.ts, the spec checked against the web reader (scripts/mushaf-layout-check.mjs: every word's box
 * within 0.1 CSS px). The text is the page's own glyph codes from the bundled page file (public/data/mushaf/p{N}.json,
 * written by the build) in its own QCF V2 page font (MushafFonts, the page's woff2 unpacked as TTF); surah names and
 * the Bismillah are the outlines of public/data/shapes/ (scripts/make-mushaf-shapes.py). Nothing is re-typed: a word
 * is drawn whole, as one run of its codes. All sizes in CSS px; the canvas is scaled by the screen's density.
 */
final class MushafPage {
    private MushafPage() {}

    static final class Word { int s, a, p, line; String text; float x, y, w, h, base, lineTop, lineH; }
    static final class Frame { int s; float x, y, w, h, r, nameX, nameBase, namePx; }
    static final class Bas { int s; float lineX, lineY, lineW, lineH, x, y, w, h; }
    static final class Layout { float f, lh, height, rowH; final List<Float> rows = new ArrayList<>(); final List<Word> words = new ArrayList<>(); final List<Frame> frames = new ArrayList<>(); final List<Bas> bas = new ArrayList<>(); }
    /** Path ops: 0 move x y, 1 line x y, 2 quad x1 y1 x y, 3 cubic x1 y1 x2 y2 x y, 4 close. */
    static final class Shape { float[] d; float upm, asc, desc, adv, w, h, mx = Float.NaN, my = Float.NaN; } // mx / my: the ink's middle (font units, y up)
    /** A page file: its lines (h = a surah header, b = a Bismillah, else segments [s, a, glyphs]) and each segment's
     *  first word position in its ayah (st). */
    static final class Data { final List<Object> lines = new ArrayList<>(); int[] st; }
    static final class Seg { int s, a; String glyphs; }
    /** The page font with its hhea metrics (what the web reader's Chromium uses for these fonts). */
    static final class Face { Typeface tf; float upm, asc, desc; }
    static final class Ink { int ink, frameLine, frameOutline, frameFill; }

    private static final float PAD_Y = 5, PAD_X = 8, BASE = 30;

    // ---------- data (bundled with the app's web files)

    private static final LruCache<Integer, Data> pages = new LruCache<>(12);
    private static final LruCache<Integer, Shape> names = new LruCache<>(16);
    private static Shape basmala;

    private static String asset(Context c, String path) throws Exception {
        try (InputStream in = c.getAssets().open("public/" + path)) {
            ByteArrayOutputStream o = new ByteArrayOutputStream();
            byte[] b = new byte[16384];
            for (int n; (n = in.read(b)) > 0; ) o.write(b, 0, n);
            return o.toString(StandardCharsets.UTF_8.name());
        }
    }

    static Data data(Context c, int page) throws Exception {
        Data d = pages.get(page);
        if (d != null) return d;
        JSONObject o = new JSONObject(asset(c, "data/mushaf/p" + page + ".json"));
        d = new Data();
        JSONArray ls = o.getJSONArray("lines");
        for (int i = 0; i < ls.length(); i++) {
            JSONArray l = ls.getJSONArray(i);
            Object first = l.get(0);
            if (first instanceof String) { d.lines.add(new Object[] { first, l.getInt(1) }); continue; }
            List<Seg> segs = new ArrayList<>();
            for (int k = 0; k < l.length(); k++) {
                JSONArray g = l.getJSONArray(k);
                Seg s = new Seg(); s.s = g.getInt(0); s.a = g.getInt(1); s.glyphs = g.getString(2);
                segs.add(s);
            }
            d.lines.add(segs);
        }
        JSONArray st = o.getJSONArray("st");
        d.st = new int[st.length()];
        for (int i = 0; i < d.st.length; i++) d.st[i] = st.getInt(i);
        pages.put(page, d);
        return d;
    }

    private static float[] ops(JSONArray a) {
        float[] f = new float[a.length()];
        for (int i = 0; i < f.length; i++) f[i] = (float) a.optDouble(i, 0);
        return f;
    }

    static Shape name(Context c, int surah) {
        Shape s = names.get(surah);
        if (s != null) return s;
        try {
            JSONObject o = new JSONObject(asset(c, String.format(java.util.Locale.ROOT, "data/shapes/s%03d.json", surah)));
            s = new Shape();
            s.d = ops(o.getJSONArray("d"));
            s.upm = (float) o.getDouble("upm"); s.asc = (float) o.getDouble("asc"); s.desc = (float) o.getDouble("desc"); s.adv = (float) o.getDouble("adv"); if (o.has("mx") && o.has("my")) { s.mx = (float) o.getDouble("mx"); s.my = (float) o.getDouble("my"); }
            names.put(surah, s);
            return s;
        } catch (Exception e) { return null; }
    }

    static synchronized Shape basmala(Context c) throws Exception {
        if (basmala != null) return basmala;
        JSONObject o = new JSONObject(asset(c, "data/shapes/bismillah.json"));
        Shape s = new Shape();
        s.d = ops(o.getJSONArray("d"));
        s.w = (float) o.getDouble("w"); s.h = (float) o.getDouble("h");
        basmala = s;
        return s;
    }

    // ---------- layout (mushafLayout.ts layoutPage)

    private static final class W { int s, a, p; String text; }

    static float baselineIn(float box, float px, float upm, float asc, float desc) {
        float A = asc * px / upm, D = desc * px / upm;
        return (box - px) / 2 + (px - (A + D)) / 2 + A;
    }

    private static float measure(Paint pt, String t, float px) { pt.setTextSize(px); return pt.measureText(t); }

    /** `lh` > 0: the web reader's line height (the page fitted at another height); else from the page's height. */
    static Layout layout(Context c, int page, Data d, Face face, float boxW, float boxH, float lhGiven) throws Exception {
        boolean opening = page <= 2;
        float lh = lhGiven > 0 ? lhGiven : (float) Math.floor((boxH - 2 * PAD_Y) / 15);
        float inner = boxW - 2 * PAD_X;
        Paint pt = textPaint(face.tf);
        // Each text line's words in order (right to left on the page), with their ayah and word position.
        List<List<W>> lines = new ArrayList<>();
        int k = 0;
        for (Object l : d.lines) {
            if (!(l instanceof List)) continue;
            List<W> ws = new ArrayList<>();
            for (Object o : (List<?>) l) {
                Seg sg = (Seg) o;
                int pos = k < d.st.length ? d.st[k] : 1;
                k++;
                for (String g : sg.glyphs.split(" ")) { W w = new W(); w.s = sg.s; w.a = sg.a; w.p = pos++; w.text = g; ws.add(w); }
            }
            lines.add(ws);
        }
        float widest = 1;
        for (List<W> l : lines) {
            float w = 0;
            for (W x : l) w += measure(pt, x.text, BASE);
            if (opening) w += 0.25f * BASE * (l.size() - 1);
            widest = Math.max(widest, Math.round(w)); // the reader measures with scrollWidth, a whole number
        }
        float width = inner * (opening ? 0.8f : 1);
        Layout L = new Layout();
        float f = (float) (Math.floor(Math.min((BASE * width) / widest, lh * 0.72f) * 4) / 4);
        L.f = f; L.lh = lh;
        int n = d.lines.size();
        float room = boxH - 2 * PAD_Y;
        float LH = n * lh > room ? room / n : lh; // more lines than fit share the height (flex-shrink), fewer are centred
        L.height = boxH; L.rowH = LH;
        float top = PAD_Y + (room - n * LH) / 2;
        float left = PAD_X, right = boxW - PAD_X;
        float base = baselineIn(f, f, face.upm, face.asc, face.desc);
        int ti = 0, lineSurah = 0;
        Shape bs = basmala(c);
        for (Object l : d.lines) {
            L.rows.add(top);
            if (l instanceof Object[]) {
                Object[] hb = (Object[]) l;
                int sn = (Integer) hb[1];
                if ("h".equals(hb[0])) {
                    lineSurah = sn;
                    float fw = inner - 12, fh = lh * 0.8f, fx = left + 6, fy = top + (LH - fh) / 2, px = lh * 0.62f;
                    Shape nm = name(c, lineSurah);
                    Frame fr = new Frame();
                    fr.s = lineSurah; fr.x = fx; fr.y = fy; fr.w = fw; fr.h = fh; fr.r = fh / 2; fr.nameX = fx + fw / 2; fr.namePx = px;
                    fr.nameBase = fy + (nm != null ? baselineIn(fh, px, nm.upm, nm.asc, nm.desc) : fh / 2);
                    if (nm != null && !Float.isNaN(nm.mx)) { float nk = px / nm.upm; fr.nameX += (nm.adv / 2 - nm.mx) * nk; fr.nameBase = fy + fh / 2 + nm.my * nk; } // the ink centred
                    L.frames.add(fr);
                } else {
                    float bh = lh * 0.8f, bw = bh * bs.w / bs.h;
                    Bas b = new Bas();
                    b.s = lineSurah != 0 ? lineSurah : sn;
                    b.lineX = left; b.lineY = top; b.lineW = inner; b.lineH = LH;
                    b.x = left + (inner - bw) / 2; b.y = top + (LH - bh) / 2; b.w = bw; b.h = bh;
                    L.bas.add(b);
                }
            } else {
                List<W> ws = lines.get(ti++);
                float[] wd = new float[ws.size()];
                float sum = 0;
                for (int i = 0; i < wd.length; i++) { wd[i] = measure(pt, ws.get(i).text, f); sum += wd[i]; }
                float gap, x; // x: the right edge of the next word (right to left)
                if (opening) { gap = 0.25f * f; float total = sum + gap * (ws.size() - 1); x = right - (inner - total) / 2; }
                else if (ws.size() > 1 && sum < inner) { gap = (inner - sum) / (ws.size() - 1); x = right; }
                else { gap = 0; x = right; } // one word, or a line wider than the page: from the right edge
                float y = top + (LH - f) / 2;
                for (int i = 0; i < wd.length; i++) {
                    W src = ws.get(i);
                    x -= wd[i];
                    Word w = new Word();
                    w.s = src.s; w.a = src.a; w.p = src.p; w.text = src.text; w.line = L.rows.size() - 1;
                    w.x = x; w.y = y; w.w = wd[i]; w.h = f; w.base = y + base; w.lineTop = top; w.lineH = LH;
                    L.words.add(w);
                    x -= gap;
                }
            }
            top += LH;
        }
        return L;
    }

    private static Paint textPaint(Typeface tf) {
        // Unhinted advances at the exact size, as the web reader measures and places them.
        Paint p = new Paint(Paint.ANTI_ALIAS_FLAG | Paint.SUBPIXEL_TEXT_FLAG | Paint.LINEAR_TEXT_FLAG);
        p.setTypeface(tf);
        p.setTextAlign(Paint.Align.LEFT);
        return p;
    }

    // ---------- drawing (mushafLayout.ts drawPage): the ink layer MushafView turns

    static void trace(Path p, float[] d, float ox, float oy, float sx, float sy) {
        p.reset();
        for (int i = 0; i < d.length; ) {
            int op = (int) d[i++];
            if (op == 0) { p.moveTo(ox + d[i] * sx, oy + d[i + 1] * sy); i += 2; }
            else if (op == 1) { p.lineTo(ox + d[i] * sx, oy + d[i + 1] * sy); i += 2; }
            else if (op == 2) { p.quadTo(ox + d[i] * sx, oy + d[i + 1] * sy, ox + d[i + 2] * sx, oy + d[i + 3] * sy); i += 4; }
            else if (op == 3) { p.cubicTo(ox + d[i] * sx, oy + d[i + 1] * sy, ox + d[i + 2] * sx, oy + d[i + 3] * sy, ox + d[i + 4] * sx, oy + d[i + 5] * sy); i += 6; }
            else p.close();
        }
    }

    /** The page's ink, at `dpr` device pixels per CSS px, on a clear bitmap (the paper is MushafView's). */
    static Bitmap draw(Context c, Layout L, Face face, Ink ink, float boxW, float boxH, float dpr) throws Exception {
        Bitmap bm = Bitmap.createBitmap(Math.max(1, Math.round(boxW * dpr)), Math.max(1, Math.round(boxH * dpr)), Bitmap.Config.ARGB_8888);
        Canvas cv = new Canvas(bm);
        cv.scale(dpr, dpr);
        drawInk(c, cv, L, face, ink, dpr, true);
        return bm;
    }

    /** Frames, names and the Bismillah, then (with `words`) every word in the ink colour, onto a canvas in CSS px. */
    static void drawInk(Context c, Canvas cv, Layout L, Face face, Ink ink, float dpr, boolean words) throws Exception {
        Paint fill = new Paint(Paint.ANTI_ALIAS_FLAG);
        fill.setStyle(Paint.Style.FILL);
        Paint line = new Paint(Paint.ANTI_ALIAS_FLAG);
        line.setStyle(Paint.Style.STROKE);
        RectF r = new RectF();
        Path path = new Path();
        for (Frame fr : L.frames) {
            // outline 1px, 2.5px outside; fill; border 1.5px inside the box (styles.css .surah-frame).
            float e = 3f;
            line.setColor(ink.frameOutline); line.setStrokeWidth(1);
            r.set(fr.x - e, fr.y - e, fr.x + fr.w + e, fr.y + fr.h + e);
            float re = Math.min(fr.r + e, (fr.h + 2 * e) / 2);
            cv.drawRoundRect(r, re, re, line);
            fill.setColor(ink.frameFill);
            r.set(fr.x, fr.y, fr.x + fr.w, fr.y + fr.h);
            cv.drawRoundRect(r, fr.r, fr.r, fill);
            line.setColor(ink.frameLine); line.setStrokeWidth(1.5f);
            r.set(fr.x + 0.75f, fr.y + 0.75f, fr.x + fr.w - 0.75f, fr.y + fr.h - 0.75f);
            cv.drawRoundRect(r, fr.r - 0.75f, fr.r - 0.75f, line);
            Shape nm = name(c, fr.s);
            if (nm != null) {
                float k = fr.namePx / nm.upm;
                trace(path, nm.d, fr.nameX - nm.adv * k / 2, snap(fr.nameBase, dpr), k, -k);
                fill.setColor(ink.ink);
                cv.drawPath(path, fill);
            }
        }
        Shape bs = basmala(c);
        for (Bas b : L.bas) {
            trace(path, bs.d, b.x, b.y, b.w / bs.w, b.h / bs.h);
            fill.setColor(ink.ink);
            cv.drawPath(path, fill);
        }
        if (!words) return;
        Paint pt = textPaint(face.tf);
        pt.setColor(ink.ink);
        pt.setTextSize(L.f);
        for (Word w : L.words) cv.drawText(w.text, w.x, snap(w.base, dpr), pt);
    }

    static Paint wordPaint(Face face, float f) { Paint p = textPaint(face.tf); p.setTextSize(f); return p; }

    static float snap(float v, float dpr) { return Math.round(v * dpr) / dpr; }

    /** The words as MushafView takes them: [s, a, p, x, y, w, h, lineTop, lineHeight]…; Bismillah lines [s, x, y, w, h]…. */
    static float[] words(Layout L) {
        float[] o = new float[L.words.size() * 9];
        int i = 0;
        for (Word w : L.words) { o[i++] = w.s; o[i++] = w.a; o[i++] = w.p; o[i++] = w.x; o[i++] = w.y; o[i++] = w.w; o[i++] = w.h; o[i++] = w.lineTop; o[i++] = w.lineH; }
        return o;
    }

    static float[] bas(Layout L) {
        float[] o = new float[L.bas.size() * 5];
        int i = 0;
        for (Bas b : L.bas) { o[i++] = b.s; o[i++] = b.lineX; o[i++] = b.lineY; o[i++] = b.lineW; o[i++] = b.lineH; }
        return o;
    }
}
