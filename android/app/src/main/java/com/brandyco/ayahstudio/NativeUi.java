package com.brandyco.ayahstudio;

import android.annotation.SuppressLint;
import android.content.Context;
import android.graphics.Bitmap;
import android.graphics.BitmapFactory;
import android.graphics.Canvas;
import android.graphics.Color;
import android.graphics.LinearGradient;
import android.graphics.Paint;
import android.graphics.Path;
import android.graphics.RectF;
import android.graphics.Shader;
import android.graphics.Typeface;
import android.os.Build;
import android.text.Layout;
import android.text.StaticLayout;
import android.text.TextDirectionHeuristics;
import android.text.TextPaint;
import android.text.TextUtils;
import android.util.Base64;
import android.view.MotionEvent;
import android.view.VelocityTracker;
import android.view.View;
import android.view.animation.AnimationUtils;

import org.json.JSONArray;
import org.json.JSONObject;

import java.io.File;
import java.io.FileOutputStream;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

/**
 * The one native screen kit (owner 2026-12-02: "we are heading in the Duolingo direction", "even scrolling screens,
 * any screen"). A screen is a tree of boxes in rows and columns, text, art and character slots (src/native/nativeUi.ts,
 * the spec): built, laid out (`lay()` is nativeUi.ts's lay() line for line), drawn and touched here. Text is measured
 * with StaticLayout in the app's own fonts (Nunito, Noto Sans Arabic, KFGQPC as TTF). One view draws a whole tree
 * (one display list: scrolling it costs nothing). NativeUiPlugin hosts the trees over the page.
 */
public final class NativeUi {
    private NativeUi() { }

    /** A node of the tree (nativeUi.ts `N`). */
    static final class N {
        char t; String k; char d = 'c'; float gap; float[] p = new float[4]; char al, jc, self; Float w, h, pw; float minH, grow, dx; boolean fit, wrap, hs, hx;
        /** a column at most this tall whose children scroll inside it (0: none) */
        float vs;
        Boolean rtl;
        Float[] abs; int bg; float[] gp; int[] gc; float ga; float[] r = new float[4]; float bdw; int bdc; float edgeH; int edgeC; float shY, shB; int shC; boolean hasSh, hasBg, hasG, hasBd, hasEdge;
        float op = 1; boolean clip; List<N> kids = new ArrayList<>(); String tap, hold, label, id, anim;
        /** a pad to write on with a finger (`tr`: its id): each stroke is drawn in ink (`c`, `z` thick) and sent back (`trace`) */
        String tr;
        /** seconds before a once-per-key anim (or a ring's sweep) starts */
        float ad;
        /** a progress ring in the box (nativeUi.ts `ring`): share, stroke, share it sweeps from (NaN: none); its colours */
        float[] ring; int ringTrack, ringArc;
        String s; float z = 15, lh; int wt = 700, c = 0xff1f2a37; char f = 'u', ta = 's'; int ln; float ls; String img, code;
        /** A living picture (src/native/livingKit.ts): its parts as StageLiving reads them, part `i` drawn from art `lvi[i]`. */
        String lv; String[] lvi; StageLiving living; Map<Integer, Bitmap> lvImgs;
        StaticLayout text; boolean textRtl;
        N copy() {
            N n = new N(); n.t = t; n.k = k; n.d = d; n.gap = gap; n.p = p; n.al = al; n.jc = jc; n.self = self; n.w = w; n.h = h; n.pw = pw; n.minH = minH; n.grow = grow; n.dx = dx; n.fit = fit; n.wrap = wrap; n.hs = hs; n.hx = hx; n.vs = vs; n.rtl = rtl;
            n.abs = abs; n.bg = bg; n.gp = gp; n.gc = gc; n.ga = ga; n.r = r; n.bdw = bdw; n.bdc = bdc; n.edgeH = edgeH; n.edgeC = edgeC; n.shY = shY; n.shB = shB; n.shC = shC; n.hasSh = hasSh; n.hasBg = hasBg; n.hasG = hasG; n.hasBd = hasBd; n.hasEdge = hasEdge;
            n.op = op; n.clip = clip; n.kids = kids; n.tap = tap; n.hold = hold; n.label = label; n.id = id; n.anim = anim; n.s = s; n.z = z; n.lh = lh; n.wt = wt; n.c = c; n.f = f; n.ta = ta; n.ln = ln; n.ls = ls; n.img = img; n.code = code; n.lv = lv; n.lvi = lvi; n.living = living; n.lvImgs = lvImgs; n.tr = tr; n.ad = ad; n.ring = ring; n.ringTrack = ringTrack; n.ringArc = ringArc;
            return n;
        }
    }
    static int col(String s) {
        // #aarrggbb as the page sends it; #rrggbb (opaque) and any other form Android reads as a fallback
        try {
            if (s.length() == 7) return 0xff000000 | (int) Long.parseLong(s.substring(1), 16);
            return (int) Long.parseLong(s.substring(1), 16);
        } catch (Exception e) { try { return android.graphics.Color.parseColor(s); } catch (Exception e2) { return 0; } }
    }
    private static char ch(JSONObject o, String k, char def) { String v = o.optString(k, ""); return v.isEmpty() ? def : v.charAt(0); }
    private static Float opt(JSONObject o, String k) { return o.has(k) && !o.isNull(k) ? (float) o.optDouble(k) : null; }
    private static String str(JSONObject o, String k) { return o.has(k) && !o.isNull(k) ? o.optString(k) : null; }

    /** Living pictures by their parts (the same picture in a new tree keeps its clock: born at 0, the loops run on the frame clock). */
    // Trees are parsed and laid out off the main thread (NativeUiPlugin.update), so what layout shares is thread-safe.
    private static final Map<String, StageLiving> LIVINGS = java.util.Collections.synchronizedMap(new HashMap<>());
    private static final Paint LV_PAINT = new Paint(Paint.ANTI_ALIAS_FLAG | Paint.FILTER_BITMAP_FLAG);

    static N parse(JSONObject o) {
        N n = new N();
        n.t = ch(o, "t", 'b'); n.k = str(o, "k"); n.d = ch(o, "d", 'c'); n.gap = (float) o.optDouble("gap", 0);
        JSONArray p = o.optJSONArray("p"); if (p != null) for (int i = 0; i < 4; i++) n.p[i] = (float) p.optDouble(i, 0);
        n.al = ch(o, "al", '\0'); n.jc = ch(o, "jc", 's'); n.self = ch(o, "self", '\0');
        n.w = opt(o, "w"); n.h = opt(o, "h"); n.pw = opt(o, "pw"); n.minH = (float) o.optDouble("minH", 0); n.grow = (float) o.optDouble("grow", 0);
        n.fit = o.optBoolean("fit"); n.hx = o.optBoolean("hx"); n.wrap = o.optBoolean("wrap"); n.hs = o.optBoolean("hs"); n.vs = (float) o.optDouble("vs", 0); n.dx = (float) o.optDouble("dx", 0);
        if (o.has("rtl")) n.rtl = o.optBoolean("rtl");
        JSONArray a = o.optJSONArray("abs");
        if (a != null) { n.abs = new Float[4]; for (int i = 0; i < 4; i++) n.abs[i] = a.isNull(i) ? null : (float) a.optDouble(i); }
        if (o.has("bg")) { n.bg = col(o.optString("bg")); n.hasBg = true; }
        JSONObject g = o.optJSONObject("g");
        if (g != null) {
            JSONArray st = g.optJSONArray("s");
            if (st != null) { n.gp = new float[st.length()]; n.gc = new int[st.length()]; for (int i = 0; i < st.length(); i++) { JSONArray e = st.optJSONArray(i); n.gp[i] = (float) e.optDouble(0); n.gc[i] = col(e.optString(1)); } n.ga = (float) g.optDouble("a", 180); n.hasG = true; }
        }
        Object r = o.opt("r");
        if (r instanceof JSONArray) for (int i = 0; i < 4; i++) n.r[i] = (float) ((JSONArray) r).optDouble(i, 0);
        else if (r instanceof Number) { float v = ((Number) r).floatValue(); n.r = new float[] { v, v, v, v }; }
        JSONArray bd = o.optJSONArray("bd"); if (bd != null) { n.bdw = (float) bd.optDouble(0); n.bdc = col(bd.optString(1)); n.hasBd = true; }
        JSONArray ed = o.optJSONArray("edge"); if (ed != null) { n.edgeH = (float) ed.optDouble(0); n.edgeC = col(ed.optString(1)); n.hasEdge = true; }
        JSONArray sh = o.optJSONArray("sh"); if (sh != null) { n.shY = (float) sh.optDouble(0); n.shB = (float) sh.optDouble(1); n.shC = col(sh.optString(2)); n.hasSh = true; }
        n.op = (float) o.optDouble("op", 1); n.clip = o.optBoolean("clip");
        n.tap = str(o, "tap"); n.hold = str(o, "hold"); n.label = str(o, "label"); n.id = str(o, "id"); n.anim = str(o, "anim");
        n.ad = (float) o.optDouble("ad", 0);
        JSONArray rg = o.optJSONArray("ring");
        if (rg != null) { n.ring = new float[] { (float) rg.optDouble(0, 0), (float) rg.optDouble(1, 6), rg.isNull(4) || rg.length() < 5 ? Float.NaN : (float) rg.optDouble(4) }; n.ringTrack = col(rg.optString(2)); n.ringArc = col(rg.optString(3)); }
        n.s = str(o, "s"); n.z = (float) o.optDouble("z", 15); n.lh = (float) o.optDouble("lh", 0); n.wt = o.optInt("wt", 700);
        if (o.has("c")) n.c = col(o.optString("c"));
        n.f = ch(o, "f", 'u'); n.ta = ch(o, "ta", 's'); n.ln = o.optInt("ln", 0); n.ls = (float) o.optDouble("ls", 0);
        final float ts = TS;
        if (n.t == 'x' && ts != 1f) { n.z *= ts; n.lh *= ts; n.ls *= ts; }
        n.img = str(o, "img"); n.code = str(o, "code"); n.tr = str(o, "tr");
        n.lv = str(o, "lv");
        if (n.lv != null) {
            JSONArray li = o.optJSONArray("lvi");
            n.lvi = new String[li != null ? li.length() : 0];
            for (int i = 0; i < n.lvi.length; i++) n.lvi[i] = li.optString(i);
            n.living = LIVINGS.get(n.lv);
            if (n.living == null) {
                try { n.living = new StageLiving(n.lv, 0); if (LIVINGS.size() > 48) LIVINGS.clear(); LIVINGS.put(n.lv, n.living); }
                catch (Exception e) { n.lv = null; }
            }
            n.lvImgs = new HashMap<>();
        }
        JSONArray k = o.optJSONArray("kids");
        if (k != null) for (int i = 0; i < k.length(); i++) { JSONObject c = k.optJSONObject(i); if (c != null) n.kids.add(parse(c)); }
        return n;
    }

    // —— Fonts: the app's own, sent once as TTF (`font`) ——
    private static final Map<String, File> fontFiles = new java.util.concurrent.ConcurrentHashMap<>();
    private static final Map<String, Typeface> faces = new java.util.concurrent.ConcurrentHashMap<>();
    /** A font file in use is memory-mapped by the Typefaces made from it: it is never written over. The same font sent
     *  again (the page reloaded: a language change, a renderer gone) is left as it is; a changed one is written beside it
     *  and renamed into place, so a face still drawing keeps its own copy. Writing the file again in place truncated it
     *  under the faces drawing on the UI thread, which crashes with SIGBUS (Sentry AYAH-STUDIO-N, a likely cause). */
    static void font(Context cx, String name, String b64) {
        try {
            byte[] bytes = Base64.decode(b64, Base64.DEFAULT);
            File f = new File(cx.getCacheDir(), "ui-" + name + ".ttf");
            if (f.length() == bytes.length && same(f, bytes)) { fontFiles.put(name, f); return; }
            File part = new File(cx.getCacheDir(), "ui-" + name + ".ttf.part");
            try (FileOutputStream out = new FileOutputStream(part)) { out.write(bytes); out.getFD().sync(); }
            if (!part.renameTo(f)) { part.delete(); return; }
            fontFiles.put(name, f);
            faces.clear();
        } catch (Exception ignored) { }
    }
    private static boolean same(File f, byte[] b) {
        try (java.io.FileInputStream in = new java.io.FileInputStream(f)) {
            byte[] buf = new byte[65536];
            int at = 0;
            for (int k; (k = in.read(buf)) > 0; at += k) {
                if (at + k > b.length) return false;
                for (int i = 0; i < k; i++) if (buf[i] != b[at + i]) return false;
            }
            return at == b.length;
        } catch (Exception e) { return false; }
    }
    private static final java.util.regex.Pattern AR = java.util.regex.Pattern.compile("[\\u0600-\\u06ff\\u0750-\\u077f\\u08a0-\\u08ff\\ufb50-\\ufdef\\ufe70-\\ufeff]");
    static boolean arabic(String s) { return s != null && AR.matcher(s).find(); }
    static Typeface face(N n) {
        boolean ar = arabic(n.s);
        String name = n.f == 'q' ? "UthmanicHafs" : n.f == 'a' ? "AmiriQuran" : ar ? (n.wt >= 600 ? "ArabicUI-b" : "ArabicUI") : n.f == 's' ? "system" : n.f == 'r' ? "serif" : "Nunito";
        String key = name + n.wt;
        Typeface t = faces.get(key);
        if (t != null) return t;
        if (name.equals("system") || name.equals("serif")) { // the web's system-ui body text / its serif translations: the phone's own
            Typeface base = name.equals("serif") ? Typeface.SERIF : Typeface.SANS_SERIF;
            t = Build.VERSION.SDK_INT >= 28 ? Typeface.create(base, Math.max(100, Math.min(900, n.wt)), false)
                : Typeface.create(base, n.wt >= 600 ? Typeface.BOLD : Typeface.NORMAL);
            faces.put(key, t);
            return t;
        }
        File file = fontFiles.get(name);
        try {
            if (file != null) {
                if (Build.VERSION.SDK_INT >= 26) {
                    Typeface.Builder b = new Typeface.Builder(file);
                    if (name.equals("Nunito")) b.setFontVariationSettings("'wght' " + n.wt);
                    t = b.build();
                } else {
                    t = Typeface.createFromFile(file);
                    if (n.wt >= 600) t = Typeface.create(t, Typeface.BOLD);
                }
            }
        } catch (Exception ignored) { t = null; }
        if (t == null) t = Typeface.create(Typeface.DEFAULT, n.wt >= 600 ? Typeface.BOLD : Typeface.NORMAL);
        faces.put(key, t);
        return t;
    }

    // —— Layout (nativeUi.ts lay()) ——
    static final class Box { float x, y, w, h, hsMax, vsMax; List<Box> kids; }
    private static final ThreadLocal<TextPaint> TP = ThreadLocal.withInitial(() -> new TextPaint(Paint.ANTI_ALIAS_FLAG));
    /** Kit text follows the phone's text size and Easy mode (1–1.3×, nativeUi.ts textScale(), set by appearance {ts}):
     *  applied to text nodes when they are parsed, so layout and drawing need nothing more. */
    static volatile float TS = 1f;

    /** An Arabic-script text in a right-to-left screen keeps a right-to-left base even when it starts with a Latin word
     *  ("Monaya …"): first-strong would lay that line out left to right, putting the Latin word and the full stop at the
     *  wrong ends. Texts with no Arabic letter (a price, an English name) still follow their first strong letter. */
    static boolean hasArabic(String s) {
        for (int i = 0; i < s.length(); i++) { char c = s.charAt(i); if (c >= '\u0600' && c <= '\u06FF' || c >= '\u0750' && c <= '\u077F' || c >= '\uFB50' && c <= '\uFDFF' || c >= '\uFE70' && c <= '\uFEFC') return true; }
        return false;
    }

    static StaticLayout textLayout(N n, float maxW, float d, boolean rtl) {
        final TextPaint tp = TP.get();
        tp.setTypeface(face(n));
        tp.setTextSize(n.z * d);
        tp.setColor(n.c);
        tp.setLetterSpacing(n.ls != 0 ? n.ls / n.z : 0);
        int w = Math.max(1, (int) Math.ceil(maxW * d));
        String s = n.s == null ? "" : n.s;
        CharSequence cs = s;
        if (s.indexOf('\uFDFA') >= 0) { // ﷺ at the text's own size (Saws)
            android.text.SpannableString sp = new android.text.SpannableString(s);
            for (int i = s.indexOf('\uFDFA'); i >= 0; i = s.indexOf('\uFDFA', i + 1)) sp.setSpan(new Saws(), i, i + 1, android.text.Spanned.SPAN_EXCLUSIVE_EXCLUSIVE);
            cs = sp;
        }
        StaticLayout.Builder b = StaticLayout.Builder.obtain(cs, 0, cs.length(), new TextPaint(tp), w)
                .setAlignment(Layout.Alignment.ALIGN_NORMAL).setIncludePad(false)
                .setTextDirection(rtl && hasArabic(s) ? TextDirectionHeuristics.RTL : rtl ? TextDirectionHeuristics.FIRSTSTRONG_RTL : TextDirectionHeuristics.FIRSTSTRONG_LTR);
        Paint.FontMetrics fm = tp.getFontMetrics();
        float natural = fm.descent - fm.ascent;
        float lh = (n.lh > 0 ? n.lh : Math.round(n.z * 1.3f)) * d;
        b.setLineSpacing(lh - natural, 1f);
        if (n.ln > 0) b.setMaxLines(n.ln).setEllipsize(TextUtils.TruncateAt.END);
        StaticLayout l = b.build();
        // Tells the emulator check (scripts/screen-check.mjs) about text cut with "…", once per text.
        if (n.ln > 0 && l.getLineCount() > 0 && l.getEllipsisCount(l.getLineCount() - 1) > 0 && cutSeen.add(s))
            android.util.Log.w("NativeUiCheck", "cut " + Math.round(maxW) + "px: " + s);
        return l;
    }
    /** ﷺ (U+FDFA): the phone's Arabic face draws it as one long ligature taller than the line (Marwan's screenshot,
     *  2026-12-07), so it is drawn scaled until its ink fits the line's height, centred on the text. */
    static final class Saws extends android.text.style.ReplacementSpan {
        private final android.graphics.Rect ink = new android.graphics.Rect();
        private float k(Paint p) {
            p.getTextBounds("\uFDFA", 0, 1, ink);
            Paint.FontMetrics fm = p.getFontMetrics();
            float room = (fm.descent - fm.ascent) * 0.9f;
            return ink.height() > room && ink.height() > 0 ? room / ink.height() : 1f;
        }
        @Override public int getSize(Paint p, CharSequence t, int start, int end, Paint.FontMetricsInt fm) {
            if (fm != null) p.getFontMetricsInt(fm); // the line keeps the text's own height
            return Math.round(p.measureText("\uFDFA") * k(p));
        }
        @Override public void draw(Canvas c, CharSequence t, int start, int end, float x, int top, int y, int bottom, Paint p) {
            float k = k(p);
            Paint.FontMetrics fm = p.getFontMetrics();
            float mid = y + (fm.ascent + fm.descent) / 2, inkMid = (ink.top + ink.bottom) / 2f * k;
            int s = c.save();
            c.translate(x, k < 1 ? mid - inkMid : y); c.scale(k, k);
            c.drawText("\uFDFA", 0, 0, p);
            c.restoreToCount(s);
        }
    }
    private static final java.util.Set<String> cutSeen = java.util.Collections.synchronizedSet(new java.util.HashSet<>());
    static float[] measure(N n, float maxW, float d, boolean rtl) {
        StaticLayout l = textLayout(n, maxW, d, rtl);
        float w = 0;
        for (int i = 0; i < l.getLineCount(); i++) w = Math.max(w, l.getLineWidth(i));
        float lh = n.lh > 0 ? n.lh : Math.round(n.z * 1.3f);
        return new float[] { Math.min(maxW, (float) Math.ceil(w / d)), l.getLineCount() * lh };
    }

    static Box lay(N n, float maxW, float d, boolean rtl) {
        Box out = new Box();
        if (n.rtl != null) rtl = n.rtl;
        if (n.t == 'x') { float[] s = measure(n, n.w != null ? n.w : maxW, d, rtl); out.w = n.w != null ? n.w : s[0]; out.h = n.h != null ? n.h : s[1]; return out; }
        if (n.t != 'b') { out.w = n.w != null ? n.w : maxW; out.h = n.h != null ? n.h : out.w; return out; }
        float[] p = n.p; float g = n.gap;
        float W = n.w != null ? n.w : n.pw != null ? maxW * n.pw : maxW, inner = Math.max(0, W - p[1] - p[3]);
        List<N> flow = new ArrayList<>();
        for (N k : n.kids) if (k.abs == null) flow.add(k);
        List<Box> boxes = new ArrayList<>();
        float cw = 0, chh, hsMax = 0;
        if (n.d == 'r' && n.wrap) {
            Box[] all = new Box[flow.size()];
            for (int i = 0; i < all.length; i++) all[i] = lay(flow.get(i), inner, d, rtl);
            float y = 0; int i = 0;
            while (i < all.length) {
                int j = i; float lw = 0, lh = 0;
                while (j < all.length && (j == i || lw + g + all[j].w <= inner + 0.5f)) { lw += (j > i ? g : 0) + all[j].w; lh = Math.max(lh, all[j].h); j++; }
                float x = n.jc == 'c' ? (inner - lw) / 2 : n.jc == 'e' ? inner - lw : 0;
                for (int q = i; q < j; q++) {
                    char al = flow.get(q).self != '\0' ? flow.get(q).self : n.al != '\0' ? n.al : 'c';
                    all[q].x = x; all[q].y = y + (al == 's' ? 0 : al == 'e' ? lh - all[q].h : (lh - all[q].h) / 2);
                    x += all[q].w + g;
                }
                cw = Math.max(cw, lw); y += lh + (j < all.length ? g : 0); i = j;
            }
            chh = y;
            // A row that fits its content places its lines against its widest line, not the room it was given.
            if (n.fit && n.w == null && n.pw == null) { float sh = n.jc == 'c' ? (inner - cw) / 2 : n.jc == 'e' ? inner - cw : 0; if (sh != 0) for (Box s : all) s.x -= sh; }
            if (!n.fit) cw = inner;
            for (Box s : all) boxes.add(s);
        } else if (n.d == 'r') {
            Box[] sizes = new Box[flow.size()];
            float used = 0, gs = 0;
            for (int i = 0; i < flow.size(); i++) { N k = flow.get(i); if (k.grow == 0) { sizes[i] = lay(k, inner, d, rtl); used += sizes[i].w; } gs += k.grow; }
            used += g * Math.max(0, flow.size() - 1);
            float left = Math.max(0, inner - used);
            for (int i = 0; i < flow.size(); i++) if (sizes[i] == null) {
                N k = flow.get(i).copy();
                if (k.w == null) k.w = gs > 0 ? left * flow.get(i).grow / gs : 0;
                sizes[i] = lay(k, inner, d, rtl);
            }
            chh = 0; float total = 0;
            for (Box s : sizes) { chh = Math.max(chh, s.h); total += s.w; }
            total += g * Math.max(0, sizes.length - 1);
            float x = 0, step = g, free = gs > 0 || (n.fit && n.w == null && n.pw == null) ? 0 : Math.max(0, inner - total); // a row that fits its content has no room to spread
            if (n.jc == 'c') x = free / 2; else if (n.jc == 'e') x = free; else if (n.jc == 'b' && sizes.length > 1) step = g + free / (sizes.length - 1);
            for (int i = 0; i < sizes.length; i++) {
                N k = flow.get(i);
                char al = k.self != '\0' ? k.self : n.al != '\0' ? n.al : 'c';
                float hh = sizes[i].h;
                if (al == 'x' && k.h == null) { N c2 = k.copy(); c2.h = chh; c2.w = sizes[i].w; Box r2 = lay(c2, inner, d, rtl); r2.h = chh; sizes[i] = r2; hh = chh; }
                float y = al == 's' || al == 'x' ? 0 : al == 'e' ? chh - hh : (chh - hh) / 2;
                sizes[i].x = x; sizes[i].y = y;
                x += sizes[i].w + step;
            }
            cw = n.fit ? total : inner;
            if (n.hs) hsMax = Math.max(0, total - inner); // a row that scrolls sideways (the web's overflow-x: auto)
            for (Box s : sizes) boxes.add(s);
        } else {
            float y = 0;
            for (int i = 0; i < flow.size(); i++) {
                N k = flow.get(i);
                char al = k.self != '\0' ? k.self : n.al != '\0' ? n.al : 'x';
                boolean fitKid = al != 'x' || k.fit || n.fit;
                N kk = k;
                if (fitKid && k.t == 'b') { kk = k.copy(); kk.fit = true; }
                Box s = lay(kk, inner, d, rtl);
                if (!fitKid && (k.t == 'b' || k.t == 'x') && k.w == null) s.w = inner;
                s.x = al == 'c' ? (inner - s.w) / 2 : al == 'e' ? inner - s.w : 0;
                s.y = y;
                y += s.h + (i < flow.size() - 1 ? g : 0);
                cw = Math.max(cw, s.w);
                boxes.add(s);
            }
            chh = y;
            if (!n.fit) cw = inner;
            else { float ref = n.w != null || n.pw != null ? inner : cw;
                for (int i = 0; i < flow.size(); i++) { /* a fitting column places its children against its own width */
                N k = flow.get(i); Box b = boxes.get(i);
                char al = k.self != '\0' ? k.self : n.al != '\0' ? n.al : 'x';
                b.x = al == 'c' ? (ref - b.w) / 2 : al == 'e' ? ref - b.w : 0;
            } }
        }
        float w = n.w != null ? n.w : n.fit ? cw + p[1] + p[3] : W;
        float h = Math.max(n.h != null ? n.h : chh + p[0] + p[2], n.minH), vsMax = 0;
        if (n.vs > 0 && n.d != 'r') { float full = chh + p[0] + p[2]; if (n.h == null) h = Math.max(Math.min(full, n.vs), n.minH); vsMax = Math.max(0, full - h); } // a column that scrolls inside itself
        float extra = h - (chh + p[0] + p[2]); // a fixed height too (an icon centred in its round button)
        if (extra > 0.5f) for (int i = 0; i < boxes.size(); i++) { /* room a minimum height adds */
            N k = flow.get(i);
            char c = n.d == 'r' ? (k.self != '\0' ? k.self : n.al != '\0' ? n.al : 'c') : n.jc;
            boxes.get(i).y += c == 'c' ? extra / 2 : c == 'e' ? extra : c == 'b' && boxes.size() > 1 ? extra * i / (boxes.size() - 1) : 0;
        }
        for (Box b : boxes) { b.x += p[3]; b.y += p[0]; }
        if (rtl) for (Box b : boxes) b.x = w - b.x - b.w;
        List<Box> over = new ArrayList<>();
        for (N k : n.kids) {
            if (k.abs == null) continue;
            Float[] a = k.abs;
            Float L = rtl ? a[1] : a[3], R = rtl ? a[3] : a[1];
            Float kw = k.w != null ? k.w : (L != null && R != null ? w - L - R : null);
            N kk = k.copy();
            if (kw != null) kk.w = kw; else kk.fit = true;
            Box s = lay(kk, w, d, rtl);
            float kh = k.h != null ? k.h : (a[0] != null && a[2] != null ? h - a[0] - a[2] : s.h);
            s.h = kh;
            s.x = L != null ? L : R != null ? w - R - s.w : (w - s.w) / 2;
            s.y = a[0] != null ? a[0] : a[2] != null ? h - a[2] - kh : (h - kh) / 2;
            over.add(s);
        }
        out.w = w; out.h = h; out.hsMax = hsMax; out.vsMax = vsMax; out.kids = new ArrayList<>();
        int fi = 0, oi = 0;
        for (N k : n.kids) out.kids.add(k.abs != null ? over.get(oi++) : boxes.get(fi++));
        return out;
    }

    /** A tree laid out ahead for a width, a pixel ratio and a direction (off the main thread). */
    static final class Pre {
        final N n; final Box box; final int laidW; final float d; final boolean rtl, animated;
        Pre(N n, Box box, int laidW, float d, boolean rtl, boolean animated) { this.n = n; this.box = box; this.laidW = laidW; this.d = d; this.rtl = rtl; this.animated = animated; }
    }
    static Pre prelay(N n, float w, float d, boolean rtl) {
        Box b = lay(n, w, d, rtl); boolean[] an = { false };
        KitView.textsOf(n, b, d, rtl, an);
        return new Pre(n, b, Math.round(w * d), d, rtl, an[0]);
    }

    /** One view drawing a whole tree: taps (a Duolingo press: the piece sinks onto its edge), places told back. */
    @SuppressLint("ViewConstructor")
    public static final class KitView extends View {
        public interface On { void tap(String a, boolean hold); }
        N root; Box box; private final float d; private final boolean rtl; private final On on;
        /** A node not drawn while its picture flies in (NativeUiPlugin.hero). */
        String hideId;
        private float laidW = -1;
        private N pressed; private float px0, py0; private boolean held, animated;
        // The web's press boing (press.ts): released, a button springs back from 0.94 past its size and settles.
        private N boing; private long boingT0;
        private static float boingAt(float t) { // spring 0.94 → 1, stiffness 420, damping 13, mass 1
            final double w = Math.sqrt(420), z = 13 / (2 * w), wd = w * Math.sqrt(1 - z * z);
            return (float) (1 - 0.06 * Math.exp(-z * w * t) * (Math.cos(wd * t) + (z * w / wd) * Math.sin(wd * t)));
        }
        private final Paint paint = new Paint(Paint.ANTI_ALIAS_FLAG);
        private final Path path = new Path(); private final RectF rf = new RectF(), ringRf = new RectF();
        private final Runnable hold;

        public KitView(Context c, float dpr, boolean rtl, On on) {
            super(c); d = dpr; this.rtl = rtl; this.on = on; setWillNotDraw(false);
            hold = () -> { if (pressed != null && pressed.hold != null) { held = true; on.tap(pressed.hold, true); pressed = null; invalidate(); } };
        }

        public void set(N n) { root = n; laidW = -1; requestLayout(); invalidate(); accDirty(); }
        /** A tree laid out ahead, off the main thread (NativeUiPlugin.update): taken as it is when laid for this view's
         *  pixel ratio and direction, else laid out again here as before. */
        public void set(Pre p) {
            if (p.d != d || p.rtl != rtl) { set(p.n); return; }
            root = p.n; box = p.box; laidW = p.laidW; animated = p.animated; requestLayout(); invalidate(); accDirty();
        }
        /** Laid out at `w` CSS px now (the host needs its height and places before it is attached); a tree already laid
         *  at this width (ahead, or by the last measure) is not laid out again. */
        public Box layNow(float w) {
            if (root == null) return null;
            if (box != null && laidW == Math.round(w * d)) return box;
            box = lay(root, w, d, rtl); laidW = Math.round(w * d); boolean[] an = { false }; textsOf(root, box, rtl, an); animated = an[0];
            return box;
        }
        @Override protected void onMeasure(int ws, int hs) {
            int w = MeasureSpec.getSize(ws);
            try { if (root != null && w > 0 && laidW != w) layNow(w / d); }
            catch (Throwable t) { android.util.Log.e("NativeUi", "lay", t); root = null; box = null; }
            setMeasuredDimension(w, box == null ? 0 : (int) Math.ceil(box.h * d));
        }
        private void textsOf(N n, Box b, boolean dir, boolean[] an) { textsOf(n, b, d, dir, an); }
        static void textsOf(N n, Box b, float d, boolean dir, boolean[] an) {
            if (n.rtl != null) dir = n.rtl;
            if (n.anim != null && !n.anim.equals("fill") && !n.anim.equals("pop") && !n.anim.equals("tryon") && !n.anim.equals("drop") && !n.anim.equals("xf") && !n.anim.equals("up") && !n.anim.equals("shake") && !n.anim.equals("fling") && !n.anim.equals("sheen") && !n.anim.equals("in") && !n.anim.equals("out") && !n.anim.equals("tip") && !n.anim.equals("tipu") && !n.anim.equals("wash") && !n.anim.equals("slide") && !n.anim.equals("fade") && !n.anim.startsWith("up_") && !n.anim.startsWith("dn_")) an[0] = true;
            if (n.living != null) an[0] = true;
            if (n.t == 'x') { n.text = textLayout(n, b.w, d, dir); n.textRtl = dir; return; }
            if (b.kids == null) return;
            for (int i = 0; i < n.kids.size(); i++) textsOf(n.kids.get(i), b.kids.get(i), d, dir, an);
        }
        /** Where each node with an `id` (or a character slot) was put: CSS px from this view's top left. */
        void places(JSONObject out) { if (root != null && box != null) places(root, box, 0, 0, out); }
        /** One node's place (x, y, w, h in CSS px from this view's top left), or null. */
        float[] placeOf(String id) {
            JSONObject o = new JSONObject(); places(o);
            JSONArray a = o.optJSONArray(id);
            return a == null ? null : new float[] { (float) a.optDouble(0), (float) a.optDouble(1), (float) a.optDouble(2), (float) a.optDouble(3) };
        }
        /** That place drawn into a picture of its own (what flies in a hero move). */
        android.graphics.Bitmap snap(float[] r) {
            int w = Math.max(1, Math.round(r[2] * d)), h = Math.max(1, Math.round(r[3] * d));
            android.graphics.Bitmap bm = android.graphics.Bitmap.createBitmap(w, h, android.graphics.Bitmap.Config.ARGB_8888);
            Canvas c = new Canvas(bm); c.translate(-r[0] * d, -r[1] * d); draw(c);
            return bm;
        }
        private void places(N n, Box b, float x, float y, JSONObject out) {
            x += b.x + (rtl ? -n.dx : n.dx); y += b.y;
            String key = n.id != null ? n.id : n.t == 'a' ? "slot:" + n.code : null;
            if (key != null) { try { out.put(key, new JSONArray().put(x).put(y).put(b.w).put(b.h)); } catch (Exception ignored) { } }
            if (b.kids == null) return;
            for (int i = 0; i < n.kids.size(); i++) places(n.kids.get(i), b.kids.get(i), x, y, out);
        }

        @Override protected void onDraw(Canvas c) {
            if (root == null || box == null) return;
            int s0 = c.save();
            try { c.scale(d, d); draw(c, root, box, 0, 0, 1f); }
            catch (Throwable t) { android.util.Log.e("NativeUi", "draw", t); root = null; }
            c.restoreToCount(s0);
            if (animated) postInvalidateOnAnimation();
        }
        private void round(float x, float y, float w, float h, float[] r) {
            path.reset(); rf.set(x, y, x + w, y + h);
            if (r[0] < 0) { path.addOval(rf, Path.Direction.CW); return; } // an ellipse filling the box (the path's coins)
            float m = Math.min(w, h) / 2;
            float a = Math.min(r[0], m), b = Math.min(r[1], m), cc = Math.min(r[2], m), dd = Math.min(r[3], m);
            path.addRoundRect(rf, new float[] { a, a, b, b, cc, cc, dd, dd }, Path.Direction.CW);
        }
        static final java.util.HashMap<String, float[]> FILLS = new java.util.HashMap<>();
        static final java.util.HashMap<String, Float> POPS = new java.util.HashMap<>();
        static final float SHEEN_EVERY = 7f, SHEEN_PASS = 0.9f;
        /** Motion is on unless the phone turned animations off (Settings → remove animations). */
        static boolean motionOn() { return Build.VERSION.SDK_INT < 26 || android.animation.ValueAnimator.areAnimatorsEnabled(); }
    /** scale x, scale y, lift (share of the height) of a try-on hop at p in 0..1. */
    static float[] tryAt(float p) {
        double sx, sy, ty = 0;
        if (p < 0.14) { double q = p / 0.14; sx = 1 + 0.10 * q; sy = 1 - 0.12 * q; }
        else if (p < 0.46) { double q = (p - 0.14) / 0.32, s = Math.sin(Math.PI * q), r = Math.pow(1 - q, 3); sx = 1 + 0.10 * r - 0.06 * s; sy = 1 - 0.12 * r + 0.10 * s; ty = -0.09 * s; }
        else { double u = (p - 0.46) / 0.54, d = Math.exp(-4 * u) * Math.cos(2.5 * Math.PI * u); sx = 1 + 0.08 * d; sy = 1 - 0.10 * d; }
        return new float[] { (float) sx, (float) sy, (float) ty };
    }
        /** A damped spring from s0 to 1 at p (nativeUi.ts springAt). */
        static float springAt(float p, float s0, float k, float w) { return 1 + (s0 - 1) * (float) Math.exp(-k * p) * (float) Math.cos(w * Math.PI * p); }
        private static float fillAt(float[] f, float t) {
            float p = Math.min(1, Math.max(0, (t - f[2]) / 0.9f)), q = p - 1;
            float e = 1 + 2.2f * q * q * q + 1.2f * q * q; // ease out with a small overshoot
            return f[0] + (f[1] - f[0]) * e;
        }
        private static int alpha(int c, float a) { return Color.argb(Math.round(Color.alpha(c) * a), Color.red(c), Color.green(c), Color.blue(c)); }
        private void draw(Canvas c, N n, Box b, float x, float y, float a) {
            x += b.x + (rtl ? -n.dx : n.dx); y += b.y;
            a *= n.op;
            if (a < 0.01f || (hideId != null && hideId.equals(n.id))) return;
            int sc0 = c.save();
            if (n.anim != null) {
                float t = AnimationUtils.currentAnimationTimeMillis() / 1000f;
                if (n.anim.equals("bob")) c.translate(0, (float) (-2.5 + 2.5 * Math.cos(t * Math.PI * 2 / 1.8)));
                else if (n.anim.equals("star")) {
                    // The loading star (styles.css .spinner): turns a quarter, swelling .78 → 1.08 → .78, every 1.1 s.
                    float q = (t % 1.1f) / 1.1f, e = (float) (0.5 - 0.5 * Math.cos(q * Math.PI * 2)), s = 0.78f + 0.30f * e; // e: 0 → 1 at the middle → 0
                    float cx = x + b.w / 2, cy = y + b.h / 2;
                    float hq = q < 0.5f ? q * 2 : (q - 0.5f) * 2, he = (float) (0.5 - 0.5 * Math.cos(hq * Math.PI));
                    c.rotate(45 * (q < 0.5f ? he : 1 + he), cx, cy);
                    c.scale(s, s, cx, cy); a *= 0.75f + 0.25f * e;
                }
                else if (n.anim.equals("pulse")) { float s = 1 + 0.04f * (float) Math.sin(t * Math.PI * 2 / 2.2); c.scale(s, s, x + b.w / 2, y + b.h / 2); }
                else if (n.anim.equals("pop") && n.k != null) {
                    // A one-off pop when this key first shows (a count going up): 1 → 1.08 → 1 over .25 s. A wide box grows at
                    // most 8 px (QA run 149: a full-width answer grew past the screen's edge and showed as a square strip).
                    Float p0 = POPS.get(n.k);
                    if (p0 == null) { p0 = t; if (POPS.size() > 64) POPS.clear(); POPS.put(n.k, p0); }
                    float pp = (t - p0) / 0.25f, amp = Math.min(0.08f, 8f / Math.max(1f, Math.max(b.w, b.h)));
                    if (pp < 1) { float s = 1 + amp * (float) Math.sin(Math.PI * pp); c.scale(s, s, x + b.w / 2, y + b.h / 2); postInvalidateOnAnimation(); }
                }
                else if (n.anim.equals("drop") && n.k != null) {
                    // A row dropping into place when it first shows (a card opened in place): slides down 12 px and fades in, .26 s.
                    Float p0 = POPS.get(n.k);
                    if (p0 == null) { p0 = t; if (POPS.size() > 64) POPS.clear(); POPS.put(n.k, p0); }
                    float pp = (t - p0) / 0.26f;
                    if (pp < 1) { float q = 1 - pp, e = 1 - q * q * q; c.translate(0, -12 * (1 - e)); a *= e; postInvalidateOnAnimation(); }
                }
                else if (n.anim.equals("xf") && n.k != null) {
                    // "xf": fades in over what was there when this key first shows (a pinned card changing unit: the old card
                    // stays under it, so its colour crossfades), .42 s, decelerating.
                    Float p0 = POPS.get(n.k);
                    if (p0 == null) { p0 = t; if (POPS.size() > 64) POPS.clear(); POPS.put(n.k, p0); }
                    float pp = (t - p0) / 0.42f;
                    if (pp < 1) { float q = 1 - pp; a *= 1 - q * q; postInvalidateOnAnimation(); }
                }
                else if ((n.anim.equals("up") || n.anim.equals("shake")) && n.k != null) {
                    // "up": a panel sliding up from the bottom with a quick spring (Duolingo's answer panel), .3 s.
                    // "shake": a wrong choice shaken sideways, .35 s.
                    Float p0 = POPS.get(n.k);
                    if (p0 == null) { p0 = t; if (POPS.size() > 64) POPS.clear(); POPS.put(n.k, p0); }
                    boolean up = n.anim.equals("up");
                    float pp = (t - p0) / (up ? 0.3f : 0.35f);
                    if (pp < 1) {
                        if (up) { float q = 1 - pp; float e = 1 - q * q * q + 0.06f * (float) Math.sin(Math.PI * pp); c.translate(0, b.h * (1 - e)); }
                        else c.translate(8 * (1 - pp) * (float) Math.sin(pp * Math.PI * 4), 0);
                        postInvalidateOnAnimation();
                    }
                }
                else if (n.anim.equals("tryon") && n.k != null) {
                    // A piece tried on (the builder's character): squash, hop, land and wobble about the feet, once per look, .75 s.
                    Float p0 = POPS.get(n.k);
                    if (p0 == null) { p0 = t; if (POPS.size() > 64) POPS.clear(); POPS.put(n.k, p0); }
                    float pp = (t - p0) / 0.75f;
                    if (pp < 1) { float[] v = tryAt(pp); c.translate(0, v[2] * b.h); c.scale(v[0], v[1], x + b.w / 2, y + b.h); postInvalidateOnAnimation(); }
                }
                else if (n.anim.equals("fling") && n.k != null) {
                    // A lid thrown off when this key first shows: up and over to the side, turning, .55 s; then it stays there.
                    Float p0 = POPS.get(n.k);
                    if (p0 == null) { p0 = t; if (POPS.size() > 64) POPS.clear(); POPS.put(n.k, p0); }
                    float pp = Math.min(1, (t - p0) / 0.55f), q = 1 - pp, e = 1 - q * q * q;
                    c.translate(b.w * 0.10f * e, -b.h * 0.34f * e + b.h * 0.06f * (float) Math.sin(Math.PI * pp) * -1);
                    c.rotate(16 * e, x + b.w / 2, y + b.h / 2);
                    if (pp < 1) postInvalidateOnAnimation();
                }
                else if (n.anim.equals("sheen") && n.k != null) {
                    // The Devoted crest: no transform (Marwan 2026-12-14: no flip or spin); this only marks when the key first
                    // showed, so its passing light (drawn with the picture below) starts a second later.
                    if (!POPS.containsKey(n.k)) { if (POPS.size() > 64) POPS.clear(); POPS.put(n.k, t); }
                }
                else if (n.anim.equals("wiggle")) {
                    // A ready chest: a short wobble about its foot every 2.6 s, then still.
                    float q = (t % 2.6f) / 0.7f;
                    if (q < 1) { float ox = x + b.w / 2, oy = y + b.h; c.rotate(9 * (float) Math.sin(4 * Math.PI * q) * (1 - q), ox, oy); float s = 1 + 0.05f * (float) Math.sin(Math.PI * q); c.scale(s, s, ox, oy); }
                }
                else if ((n.anim.equals("in") || n.anim.equals("out") || n.anim.equals("tip") || n.anim.equals("tipu")) && n.k != null) {
                    // Once per key, `ad` seconds after it first shows (nativeUi.ts mockAnim, the spec): "in" springs into view
                    // from half its size; "out" swells a little and fades, then stays away; "tip" / "tipu" a card springing out
                    // of its tail at its top / bottom (Duolingo's lesson popover).
                    Float p0 = POPS.get(n.k);
                    if (p0 == null) { p0 = t; if (POPS.size() > 64) POPS.clear(); POPS.put(n.k, p0); }
                    boolean out = n.anim.equals("out"), in = n.anim.equals("in");
                    float pp = (t - p0 - n.ad) / (out ? 0.28f : in ? 0.55f : 0.34f);
                    if (pp < 1) postInvalidateOnAnimation();
                    if (out) { if (pp >= 1) a = 0; else if (pp > 0) { float s = 1 + 0.18f * pp; c.scale(s, s, x + b.w / 2, y + b.h / 2); a *= 1 - pp; } }
                    else if (pp <= 0) a = 0;
                    else if (pp < 1) {
                        float s = in ? springAt(pp, 0.5f, 5, 3) : springAt(pp, 0.7f, 5, 2.5f);
                        c.scale(s, s, x + b.w / 2, n.anim.equals("tip") ? y : n.anim.equals("tipu") ? y + b.h : y + b.h / 2);
                        a *= Math.min(1, pp / (in ? 0.2f : 0.25f));
                    }
                    if (a < 0.01f) { c.restoreToCount(sc0); return; }
                }
                else if ((n.anim.equals("wash") || n.anim.equals("slide")) && n.k != null) {
                    // Once per key, `ad` s after it first shows (nativeUi.ts mockAnim, the spec). "wash": colour poured down from
                    // the top (a unit opening from its divider): grows from its top edge over .6 s, then fades over .5 s and
                    // stays away. "slide": a banner sliding down into place, fading in, .42 s. Hidden before.
                    Float p0 = POPS.get(n.k);
                    if (p0 == null) { p0 = t; if (POPS.size() > 64) POPS.clear(); POPS.put(n.k, p0); }
                    boolean wash = n.anim.equals("wash");
                    float tt = t - p0 - n.ad, pp = tt / (wash ? 0.6f : 0.42f);
                    if (tt < (wash ? 1.1f : 0.42f)) postInvalidateOnAnimation();
                    if (pp <= 0) a = 0;
                    else if (wash) {
                        if (pp < 1) { float q = 1 - pp, e = 1 - q * q * q; c.scale(1, Math.max(0.001f, e), x, y); }
                        else { float f = (tt - 0.6f) / 0.5f; if (f >= 1) a = 0; else a *= 1 - f; }
                    } else if (pp < 1) { float q = 1 - pp, e = 1 - q * q * q; c.translate(0, -Math.min(b.h * 0.6f, 48) * (1 - e)); a *= Math.min(1, pp / 0.4f); }
                    if (a < 0.01f) { c.restoreToCount(sc0); return; }
                }
                else if ((n.anim.equals("fade") || n.anim.startsWith("up_") || n.anim.startsWith("dn_")) && n.k != null) {
                    // A pinned card changing to another (nativeUi.ts mockAnim, the spec), once per key after `ad` s: "fade" comes in
                    // over .3 s (the new card's colour over the old); "up_in" / "dn_in" rise from below / drop from above into place
                    // and "up_out" / "dn_out" leave upward / downward, 14 px, .25 s (in decelerates, out accelerates and stays away).
                    Float p0 = POPS.get(n.k);
                    if (p0 == null) { p0 = t; if (POPS.size() > 64) POPS.clear(); POPS.put(n.k, p0); }
                    boolean fade = n.anim.equals("fade"), out = n.anim.endsWith("_out");
                    float dur = fade ? 0.3f : 0.25f, tt = t - p0 - n.ad, pp = tt / dur;
                    if (tt < dur) postInvalidateOnAnimation();
                    if (pp <= 0) { if (!out) a = 0; }
                    else if (pp >= 1) { if (out) a = 0; }
                    else {
                        float q = 1 - pp, e = out ? pp * pp : 1 - q * q * q;
                        if (fade) a *= e;
                        else { float dd = n.anim.startsWith("up_") ? -1 : 1; c.translate(0, out ? dd * 14 * e : -dd * 14 * (1 - e)); a *= out ? 1 - e : e; }
                    }
                    if (a < 0.01f) { c.restoreToCount(sc0); return; }
                }
                else if (n.anim.equals("fill") && n.k != null) {
                    // A progress fill grows to its width from where it last stood (0 the first time), with a little overshoot.
                    float[] f = FILLS.get(n.k);
                    if (f == null || f[1] != b.w) { float from = f == null ? 0 : fillAt(f, t); f = new float[] { from, b.w, t }; FILLS.put(n.k, f); }
                    float w = fillAt(f, t);
                    if (t - f[2] < 0.9f) postInvalidateOnAnimation();
                    if (b.w > 0) c.scale(Math.max(0.001f, w / b.w), 1, rtl ? x + b.w : x, y);
                }
            }
            boolean down = n == pressed && !holdsActor(n);
            if (n == boing) {
                float bt = (AnimationUtils.currentAnimationTimeMillis() - boingT0) / 1000f;
                if (bt < 0.7f) { float s = boingAt(bt); c.scale(s, s, x + b.w / 2, y + b.h / 2); postInvalidateOnAnimation(); } else boing = null;
            }
            if (n.t == 'b') {
                float sink = down && n.hasEdge ? Math.max(0, n.edgeH - 2) : 0;
                if (n.hasSh) { round(x, y, b.w, b.h, n.r); paint.setShader(null); paint.setColor(alpha(0xff000000, 0.004f)); paint.setShadowLayer(Math.max(0.1f, n.shB / 2), 0, n.shY, alpha(Color.alpha(n.shC) == 255 ? (n.shC & 0x00ffffff) | 0xfe000000 : n.shC, a)); /* a see-through shadow colour keeps its own alpha, not the paint's */ c.drawPath(path, paint); paint.clearShadowLayer(); }
                if (n.hasEdge) { // only outside the box, like a CSS box-shadow: a see-through fill must not show the edge through it
                    c.save(); round(x, y, b.w, b.h, n.r);
                    if (android.os.Build.VERSION.SDK_INT >= 26) c.clipOutPath(path); else c.clipPath(path, android.graphics.Region.Op.DIFFERENCE);
                    round(x, y + n.edgeH, b.w, b.h, n.r); paint.setShader(null); paint.setColor(alpha(n.edgeC, a)); c.drawPath(path, paint); c.restore();
                }
                y += sink;
                if (n.hasBg || n.hasG) {
                    round(x, y, b.w, b.h, n.r);
                    if (n.hasG) {
                        double ang = Math.toRadians(n.ga); float vx = (float) Math.sin(ang), vy = (float) -Math.cos(ang), L = Math.abs(b.w * vx) + Math.abs(b.h * vy);
                        int[] cs = new int[n.gc.length]; for (int i = 0; i < cs.length; i++) cs[i] = alpha(n.gc[i], a);
                        // A shader is drawn at the paint's own alpha: whatever the last colour left there (the shadow pass's
                        // 0.004, a see-through edge) made the gradient all but vanish (QA run 203: Ranks' league card in light
                        // was only its shadow, white text on pale mint). The stops already carry the alpha.
                        paint.setColor(0xff000000);
                        paint.setShader(new LinearGradient(x + b.w / 2 - vx * L / 2, y + b.h / 2 - vy * L / 2, x + b.w / 2 + vx * L / 2, y + b.h / 2 + vy * L / 2, cs, n.gp, Shader.TileMode.CLAMP));
                    } else { paint.setShader(null); paint.setColor(alpha(n.bg, a)); }
                    c.drawPath(path, paint);
                    paint.setShader(null);
                }
                if (n.ring != null) {
                    // A progress ring (nativeUi.ts `ring`): the track, then the share from the top, clockwise (mirrored right to
                    // left); with a share to sweep from, it fills from there once per key, `ad` seconds after it first shows.
                    float sw = n.ring[1], f = n.ring[0];
                    if (!Float.isNaN(n.ring[2]) && n.k != null) {
                        float t = AnimationUtils.currentAnimationTimeMillis() / 1000f;
                        Float p0 = POPS.get("ring:" + n.k);
                        if (p0 == null) { p0 = t; if (POPS.size() > 64) POPS.clear(); POPS.put("ring:" + n.k, p0); }
                        float pp = Math.min(1, Math.max(0, (t - p0 - n.ad) / 0.7f)), q = 1 - pp;
                        f = n.ring[2] + (f - n.ring[2]) * (1 - q * q * q);
                        if (pp < 1) postInvalidateOnAnimation();
                    }
                    RectF ro = ringRf; ro.set(x + sw / 2, y + sw / 2, x + b.w - sw / 2, y + b.h - sw / 2);
                    paint.setShader(null); paint.setStyle(Paint.Style.STROKE); paint.setStrokeWidth(sw); paint.setStrokeCap(Paint.Cap.ROUND);
                    paint.setColor(alpha(n.ringTrack, a)); c.drawOval(ro, paint);
                    if (f > 0.001f) { paint.setColor(alpha(n.ringArc, a)); c.drawArc(ro, -90, (rtl ? -360 : 360) * Math.min(1, f), false, paint); }
                    paint.setStrokeCap(Paint.Cap.BUTT); paint.setStyle(Paint.Style.FILL);
                }
                if (n.hasBd) { float h2 = n.bdw / 2; round(x + h2, y + h2, b.w - n.bdw, b.h - n.bdw, n.r); paint.setStyle(Paint.Style.STROKE); paint.setStrokeWidth(n.bdw); paint.setColor(alpha(n.bdc, a)); c.drawPath(path, paint); paint.setStyle(Paint.Style.FILL); }
                if (down && !n.hasEdge && (n.hasBg || n.hasG)) { round(x, y, b.w, b.h, n.r); paint.setColor(0x14000000); c.drawPath(path, paint); }
                int sc = c.save();
                if (n.clip) { round(x, y, b.w, b.h, n.r); c.clipPath(path); }
                if (down && !n.hasEdge && !n.hasBg && !n.hasG) c.scale(0.96f, 0.96f, x + b.w / 2, y + b.h / 2); // art pressed: a small squeeze
                float kx = x;
                if (n.hs) { c.clipRect(x, y - 8, x + b.w, y + b.h + 8); kx += hsShift(n, b); }
                float ky = y;
                if (n.vs > 0) { c.clipRect(x, y, x + b.w, y + b.h); ky -= vsOffOf(n, b); }
                if (n.living != null) livingAt(c, n, b, x, y);
                if (b.kids != null) for (int i = 0; i < n.kids.size(); i++) draw(c, n.kids.get(i), b.kids.get(i), kx, ky, a);
                if (n.tr != null) ink(c, n, b, x, y, a);
                c.restoreToCount(sc);
            } else if (n.t == 'x' && n.text != null) {
                StaticLayout l = n.text;
                c.translate(x, y);
                // Each line is placed on its own (centred / end-aligned lines move by different amounts), so the whole
                // layout is drawn once per line, clipped to that line's band. The bands meet exactly: a band reaching into
                // its neighbour showed the tops of the next line's letters there at the wrong place (Marwan 2026-12-07:
                // dots over the translation's letters). Lines that all move alike are drawn in one go.
                int lines = l.getLineCount(), last = lines - 1;
                float[] shifts = new float[lines];
                boolean alike = true;
                for (int i = 0; i < lines; i++) {
                    float lw = l.getLineWidth(i) / d;
                    boolean right = n.textRtl;
                    float start = right ? b.w - lw : 0, end = right ? 0 : b.w - lw;
                    float lx = n.ta == 'c' ? (b.w - lw) / 2 : n.ta == 'e' ? end : start;
                    shifts[i] = lx - l.getLineLeft(i) / d;
                    if (Math.abs(shifts[i] - shifts[0]) > 0.01f) alike = false;
                }
                // StaticLayout puts each line's font box at the line's top, so a face taller than the line (Noto Sans
                // Arabic: 2.1 em against the kit's 1.3 em lines) drew its text ~0.4 em low: Arabic labels ran into the
                // next line and were cut (QA gate 2026-12-07). The web (and the iPhone kit) centre the font box in the line
                // (CSS half-leading): the text is moved by the same amount here; the lines' bands stay where they are.
                Paint.FontMetrics tfm = l.getPaint().getFontMetrics();
                float lineH = (n.lh > 0 ? n.lh : Math.round(n.z * 1.3f)) * d;
                float lead = (lineH - (tfm.descent - tfm.ascent)) / 2 / d;
                float outT = Math.max(2, n.z * 0.3f), outB = Math.max(4, n.z * 0.35f); // ink past the first / last line, as on the web
                for (int i = 0; i < lines; i++) {
                    if (alike && i > 0) break;
                    float shift = shifts[i];
                    int s2 = c.save();
                    float pad = n.hasSh ? n.shB : 0; // a text halo (`sh` on a text: the web's text-shadow glow) reaches out
                    float top = alike || i == 0 ? l.getLineTop(0) / d - outT - pad : l.getLineTop(i) / d;
                    float bottom = alike || i == last ? l.getLineBottom(last) / d + outB + pad : l.getLineBottom(i) / d;
                    c.clipRect(-2 - pad, top, b.w + 2 + pad, bottom);
                    c.translate(shift, lead);
                    c.scale(1 / d, 1 / d);
                    l.getPaint().setColor(n.c);
                    l.getPaint().setAlpha(Math.round(Color.alpha(n.c) * a));
                    if (n.hasSh) { // drawn twice under the text with a soft shadow in the halo colour, then the text itself
                        l.getPaint().setShadowLayer(Math.max(0.1f, n.shB / 2) * d, 0, n.shY * d, alpha(n.shC, a));
                        l.draw(c); l.draw(c);
                        l.getPaint().clearShadowLayer();
                    }
                    l.draw(c);
                    c.restoreToCount(s2);
                }
            } else if (n.t == 'i' && n.img != null) {
                Bitmap bm = NativeUiPlugin.arts.get(n.img);
                if (bm == null) NativeUiPlugin.loadArt(n.img);
                if (bm != null) {
                    float ph = -1;
                    if ("sheen".equals(n.anim) && motionOn()) {
                        // A soft light passes over the picture every 7 s (.9 s each), clipped to the picture's own shape; between
                        // passes the view sleeps until the next one (no frame every vsync).
                        Float p0 = n.k != null ? POPS.get(n.k) : null;
                        float t = AnimationUtils.currentAnimationTimeMillis() / 1000f, since = t - (p0 != null ? p0 : 0) - 1.0f;
                        if (since >= 0) { ph = since % SHEEN_EVERY; if (ph < SHEEN_PASS) postInvalidateOnAnimation(); else { postInvalidateDelayed(Math.max(16, Math.round((SHEEN_EVERY - ph) * 1000))); ph = -1; } }
                        else postInvalidateDelayed(Math.max(16, Math.round(-since * 1000)));
                    }
                    rf.set(x, y, x + b.w, y + b.h); paint.setFilterBitmap(true);
                    int sl = ph >= 0 ? c.saveLayer(rf, null) : -1;
                    paint.setShader(null); paint.setAlpha(Math.round(255 * a)); c.drawBitmap(bm, null, rf, paint); paint.setAlpha(255);
                    if (sl >= 0) {
                        float q = ph / SHEEN_PASS, e = q * q * (3 - 2 * q), span = b.w + b.h, cx = x - b.h + span * 1.2f * e - span * 0.1f;
                        int glow = alpha(0xfffff6d8, 0.85f * a);
                        paint.setShader(new LinearGradient(cx - b.w * 0.35f, y, cx + b.w * 0.35f, y + b.h, new int[] { 0x00ffffff, glow, 0x00ffffff }, new float[] { 0, 0.5f, 1 }, Shader.TileMode.CLAMP));
                        paint.setXfermode(new android.graphics.PorterDuffXfermode(android.graphics.PorterDuff.Mode.SRC_ATOP));
                        c.drawRect(rf, paint);
                        paint.setXfermode(null); paint.setShader(null);
                        c.restoreToCount(sl);
                    }
                }
            }
            c.restoreToCount(sc0);
        }

        /** A living picture in its box (a 200 box, its parts' loops on the frame clock), drawn from the kit's own art. */
        private void livingAt(Canvas c, N n, Box b, float x, float y) {
            for (int i = 0; i < n.lvi.length; i++) {
                if (n.lvImgs.containsKey(i)) continue;
                Bitmap bm = NativeUiPlugin.arts.get(n.lvi[i]);
                if (bm != null) n.lvImgs.put(i, bm); else NativeUiPlugin.loadArt(n.lvi[i]);
            }
            int s = c.save();
            c.translate(x, y); c.scale(b.w / 200f, b.h / 200f);
            try { n.living.draw(c, AnimationUtils.currentAnimationTimeMillis(), n.lvImgs, LV_PAINT); } catch (RuntimeException e) { /* a bad picture: skipped */ }
            c.restoreToCount(s);
        }

        /** The deepest node with a tap under (x, y) CSS px. */
        private N hit(N n, Box b, float x, float y, float px, float py) {
            x += b.x + (rtl ? -n.dx : n.dx); y += b.y;
            boolean in = px >= x && py >= y && px <= x + b.w && py <= y + b.h;
            if (!in && (n.t != 'b' || !hasAbs(n))) return null;
            float kx = n.hs ? x + hsShift(n, b) : x, ky = n.vs > 0 ? y - vsOffOf(n, b) : y;
            if (n.vs > 0 && !in) return null; // (what scrolled out of the column is not there)
            if (b.kids != null) for (int i = n.kids.size() - 1; i >= 0; i--) { N r = hit(n.kids.get(i), b.kids.get(i), kx, ky, px, py); if (r != null) return r; }
            return in && (n.tap != null || n.hold != null) ? n : null;
        }
        // —— rows that scroll sideways (`hs`): their place kept by id across new trees, dragged and flung like a list
        private final java.util.Map<String, Float> hsOff = new HashMap<>();
        private N hsN; private Box hsB; private float hsStart; private boolean hsDrag;
        private VelocityTracker vt; private final android.widget.OverScroller fling = new android.widget.OverScroller(getContext());
        private static String hsKey(N n) { return n.id != null ? n.id : "hs"; }
        private float hsOffOf(N n, Box b) { Float o = hsOff.get(hsKey(n)); return o == null ? 0 : Math.max(0, Math.min(b.hsMax, o)); }
        /** How far the children move: left as it scrolls on (right in a right-to-left row). */
        private float hsShift(N n, Box b) { float o = hsOffOf(n, b); return rtl ? o : -o; }
        private boolean hsFind(N n, Box b, float x, float y, float px, float py) {
            x += b.x + (rtl ? -n.dx : n.dx); y += b.y;
            if (px < x || py < y || px > x + b.w || py > y + b.h || b.kids == null) return false;
            float kx = n.hs ? x + hsShift(n, b) : x, ky = n.vs > 0 ? y - vsOffOf(n, b) : y;
            for (int i = n.kids.size() - 1; i >= 0; i--) if (hsFind(n.kids.get(i), b.kids.get(i), kx, ky, px, py)) return true;
            if (n.hs && b.hsMax > 0) { hsN = n; hsB = b; return true; }
            return false;
        }
        // —— columns that scroll inside themselves (`vs`): kept by id like `hs`; a drag that starts in one is theirs
        private final java.util.Map<String, Float> vsOff = new HashMap<>();
        private N vsN; private Box vsB; private float vsStart; private boolean vsDrag;
        private final android.widget.OverScroller vfling = new android.widget.OverScroller(getContext());
        private static String vsKey(N n) { return n.id != null ? n.id : "vs"; }
        private float vsOffOf(N n, Box b) { Float o = vsOff.get(vsKey(n)); return o == null ? 0 : Math.max(0, Math.min(b.vsMax, o)); }
        private boolean vsFind(N n, Box b, float x, float y, float px, float py) {
            x += b.x + (rtl ? -n.dx : n.dx); y += b.y;
            if (px < x || py < y || px > x + b.w || py > y + b.h || b.kids == null) return false;
            float kx = n.hs ? x + hsShift(n, b) : x, ky = n.vs > 0 ? y - vsOffOf(n, b) : y;
            for (int i = n.kids.size() - 1; i >= 0; i--) if (vsFind(n.kids.get(i), b.kids.get(i), kx, ky, px, py)) return true;
            if (n.vs > 0 && b.vsMax > 0) { vsN = n; vsB = b; return true; }
            return false;
        }
        @Override public void computeScroll() {
            if (hsN != null && !hsDrag && fling.computeScrollOffset()) { hsOff.put(hsKey(hsN), fling.getCurrX() / d); postInvalidateOnAnimation(); }
            if (vsN != null && !vsDrag && vfling.computeScrollOffset()) { vsOff.put(vsKey(vsN), vfling.getCurrY() / d); postInvalidateOnAnimation(); }
        }
        private static boolean hasAbs(N n) { for (N k : n.kids) if (k.abs != null) return true; return false; }
        private static Box find(N n, Box b, N want) {
            if (n == want) return b;
            if (b == null || b.kids == null) return null;
            for (int i = 0; i < n.kids.size() && i < b.kids.size(); i++) { Box r = find(n.kids.get(i), b.kids.get(i), want); if (r != null) return r; }
            return null;
        }

        // —— pads written on with a finger (`tr`): the strokes of each pad (by its id, 0–1 of its box) stay drawn until a
        // tree brings a pad with another id; each finished stroke goes back to the page (`trace`).
        public interface OnTrace { void trace(String id, float[] pts); }
        private OnTrace onTrace;
        public void onTrace(OnTrace f) { onTrace = f; }
        static final java.util.Map<String, List<float[]>> INK = new HashMap<>();
        private N trN; private float trX, trY, trW, trH; private float[] trPts = new float[64]; private int trLen;
        private final Paint inkP = new Paint(Paint.ANTI_ALIAS_FLAG);
        private boolean trFind(N n, Box b, float x, float y, float px, float py) {
            x += b.x + (rtl ? -n.dx : n.dx); y += b.y;
            if (px < x || py < y || px > x + b.w || py > y + b.h) return false;
            if (n.tr != null) { trN = n; trX = x; trY = y; trW = Math.max(1, b.w); trH = Math.max(1, b.h); return true; }
            if (b.kids == null) return false;
            float kx = n.hs ? x + hsShift(n, b) : x, ky = n.vs > 0 ? y - vsOffOf(n, b) : y;
            for (int i = n.kids.size() - 1; i >= 0; i--) if (trFind(n.kids.get(i), b.kids.get(i), kx, ky, px, py)) return true;
            return false;
        }
        private void trAdd(float px, float py) {
            float u = Math.max(0, Math.min(1, (px - trX) / trW)), v = Math.max(0, Math.min(1, (py - trY) / trH));
            if (trLen >= 2 && Math.abs(u - trPts[trLen - 2]) * trW < 1.5f && Math.abs(v - trPts[trLen - 1]) * trH < 1.5f) return;
            if (trLen + 2 > trPts.length) trPts = java.util.Arrays.copyOf(trPts, trPts.length * 2);
            trPts[trLen++] = u; trPts[trLen++] = v;
        }
        private void stroke(Canvas c, float[] pts, int len, float x, float y, float w, float h) {
            if (len < 2) return;
            if (len == 2) { c.drawCircle(x + pts[0] * w, y + pts[1] * h, inkP.getStrokeWidth() / 2, inkFill()); return; }
            Path ph = new Path(); ph.moveTo(x + pts[0] * w, y + pts[1] * h);
            for (int i = 2; i + 1 < len; i += 2) ph.lineTo(x + pts[i] * w, y + pts[i + 1] * h);
            c.drawPath(ph, inkP);
        }
        private Paint inkFill() { Paint f = new Paint(inkP); f.setStyle(Paint.Style.FILL); return f; }
        private void ink(Canvas c, N n, Box b, float x, float y, float a) {
            inkP.setStyle(Paint.Style.STROKE); inkP.setStrokeCap(Paint.Cap.ROUND); inkP.setStrokeJoin(Paint.Join.ROUND);
            inkP.setStrokeWidth(n.z); inkP.setColor(alpha(n.c, a));
            List<float[]> done = INK.get(n.tr);
            if (done != null) for (float[] s : done) stroke(c, s, s.length, x, y, b.w, b.h);
            if (trN != null && n.tr.equals(trN.tr)) stroke(c, trPts, trLen, x, y, b.w, b.h);
        }

        // —— TalkBack and a finger's reach (accessibility). The tree is one view, so each button and each text that is not
        // inside a button is offered to TalkBack as a virtual view: a button reads its `label` (or the texts inside it) and
        // says "button", a large bold text is a heading, a double tap runs the tap, a double tap and hold the hold. The
        // places are worked out as `hit()` does, so what TalkBack frames is where a finger presses.
        private static final class Acc { N n; float x, y, w, h; String say; boolean btn, shown; }
        private List<Acc> acc;
        private int accFocus = -1, accHover = -1;
        private android.view.accessibility.AccessibilityNodeProvider accProv;
        private boolean accOn() {
            android.view.accessibility.AccessibilityManager am = (android.view.accessibility.AccessibilityManager) getContext().getSystemService(Context.ACCESSIBILITY_SERVICE);
            return am != null && am.isEnabled();
        }
        /** The tree or a scroll changed: TalkBack asks again (only while a service listens). */
        void accDirty() {
            acc = null;
            if (getParent() != null && accOn()) {
                try { getParent().notifySubtreeAccessibilityStateChanged(this, this, android.view.accessibility.AccessibilityEvent.CONTENT_CHANGE_TYPE_SUBTREE); } catch (Throwable ignored) { }
            }
        }
        private List<Acc> accList() {
            if (acc != null) return acc;
            List<Acc> out = new ArrayList<>();
            if (root != null && box != null) accWalk(root, box, 0, 0, -1e9f, 1e9f, out);
            acc = out;
            return out;
        }
        private void accWalk(N n, Box b, float x, float y, float top, float bot, List<Acc> out) {
            if (n.op <= 0.01f || (n.id != null && n.id.equals(hideId))) return;
            x += b.x + (rtl ? -n.dx : n.dx); y += b.y;
            boolean btn = n.tap != null || n.hold != null;
            if (btn || (n.label != null && !n.label.isEmpty())) {
                String say = n.label != null && !n.label.isEmpty() ? n.label : accTexts(n, new StringBuilder()).toString().trim();
                if (!say.isEmpty() || btn) {
                    Acc a = new Acc(); a.n = n; a.x = x; a.y = y; a.w = b.w; a.h = b.h; a.say = say; a.btn = btn;
                    a.shown = y + b.h > top && y < bot && b.w > 0 && b.h > 0;
                    out.add(a);
                }
                return; // a button is read as one: its texts are its name
            }
            if (n.t == 'x') {
                if (n.s != null && !n.s.trim().isEmpty()) {
                    Acc a = new Acc(); a.n = n; a.x = x; a.y = y; a.w = b.w; a.h = b.h; a.say = n.s.trim();
                    a.shown = y + b.h > top && y < bot && b.w > 0 && b.h > 0;
                    out.add(a);
                }
                return;
            }
            if (b.kids == null) return;
            float kx = n.hs ? x + hsShift(n, b) : x, ky = n.vs > 0 ? y - vsOffOf(n, b) : y;
            if (n.vs > 0) { top = Math.max(top, y); bot = Math.min(bot, y + b.h); }
            for (int i = 0; i < n.kids.size(); i++) accWalk(n.kids.get(i), b.kids.get(i), kx, ky, top, bot, out);
        }
        private static StringBuilder accTexts(N n, StringBuilder sb) {
            if (n.op <= 0.01f) return sb;
            if (n.t == 'x' && n.s != null && !n.s.trim().isEmpty()) { if (sb.length() > 0) sb.append(", "); sb.append(n.s.trim()); return sb; }
            if (n.label != null && !n.label.isEmpty() && n.tap == null) { if (sb.length() > 0) sb.append(", "); sb.append(n.label); return sb; }
            for (N k : n.kids) accTexts(k, sb);
            return sb;
        }
        private int accAt(float px, float py) {
            List<Acc> l = accList();
            for (int i = l.size() - 1; i >= 0; i--) { Acc a = l.get(i); if (a.shown && px >= a.x && py >= a.y && px <= a.x + a.w && py <= a.y + a.h) return i; }
            return -1;
        }
        private android.graphics.Rect accRect(Acc a) {
            return new android.graphics.Rect(Math.round(a.x * d), Math.round(a.y * d), Math.round((a.x + a.w) * d), Math.round((a.y + a.h) * d));
        }
        private void accSend(int id, int type) {
            List<Acc> l = accList();
            if (id < 0 || id >= l.size() || getParent() == null || !accOn()) return;
            Acc a = l.get(id);
            android.view.accessibility.AccessibilityEvent ev = android.view.accessibility.AccessibilityEvent.obtain(type);
            ev.setPackageName(getContext().getPackageName());
            ev.setClassName(a.btn ? "android.widget.Button" : "android.widget.TextView");
            ev.setSource(this, id);
            ev.getText().add(a.say);
            ev.setEnabled(true);
            getParent().requestSendAccessibilityEvent(this, ev);
        }
        @Override public boolean dispatchHoverEvent(MotionEvent e) {
            if (!accOn() || root == null || box == null) return super.dispatchHoverEvent(e);
            int id = accAt(e.getX() / d, e.getY() / d);
            switch (e.getActionMasked()) {
                case MotionEvent.ACTION_HOVER_ENTER: case MotionEvent.ACTION_HOVER_MOVE:
                    if (id != accHover) {
                        int was = accHover; accHover = id;
                        if (id >= 0) accSend(id, android.view.accessibility.AccessibilityEvent.TYPE_VIEW_HOVER_ENTER);
                        if (was >= 0) accSend(was, android.view.accessibility.AccessibilityEvent.TYPE_VIEW_HOVER_EXIT);
                    }
                    return id >= 0 || super.dispatchHoverEvent(e);
                case MotionEvent.ACTION_HOVER_EXIT:
                    if (accHover >= 0) { accSend(accHover, android.view.accessibility.AccessibilityEvent.TYPE_VIEW_HOVER_EXIT); accHover = -1; }
                    return true;
                default: return super.dispatchHoverEvent(e);
            }
        }
        /** The first column that scrolls (a sheet's list): TalkBack's scroll gestures move it a screenful. */
        private N accVs(N n, Box b, Box[] at) {
            if (n.vs > 0 && b.vsMax > 0) { at[0] = b; return n; }
            if (b.kids == null) return null;
            for (int i = 0; i < n.kids.size(); i++) { N r = accVs(n.kids.get(i), b.kids.get(i), at); if (r != null) return r; }
            return null;
        }
        @Override public android.view.accessibility.AccessibilityNodeProvider getAccessibilityNodeProvider() {
            if (accProv == null) accProv = new android.view.accessibility.AccessibilityNodeProvider() {
                @Override public android.view.accessibility.AccessibilityNodeInfo createAccessibilityNodeInfo(int id) {
                    if (id == View.NO_ID) {
                        acc = null;
                        android.view.accessibility.AccessibilityNodeInfo info = android.view.accessibility.AccessibilityNodeInfo.obtain(KitView.this);
                        onInitializeAccessibilityNodeInfo(info);
                        List<Acc> l = accList();
                        for (int i = 0; i < l.size(); i++) info.addChild(KitView.this, i);
                        if (root != null && box != null) {
                            Box[] at = new Box[1]; N v = accVs(root, box, at);
                            if (v != null) {
                                float o = vsOffOf(v, at[0]);
                                if (o < at[0].vsMax) info.addAction(android.view.accessibility.AccessibilityNodeInfo.AccessibilityAction.ACTION_SCROLL_FORWARD);
                                if (o > 0) info.addAction(android.view.accessibility.AccessibilityNodeInfo.AccessibilityAction.ACTION_SCROLL_BACKWARD);
                                info.setScrollable(true);
                            }
                        }
                        return info;
                    }
                    List<Acc> l = accList();
                    if (id < 0 || id >= l.size()) return null;
                    Acc a = l.get(id);
                    android.view.accessibility.AccessibilityNodeInfo info = android.view.accessibility.AccessibilityNodeInfo.obtain(KitView.this, id);
                    info.setPackageName(getContext().getPackageName());
                    info.setClassName(a.btn ? "android.widget.Button" : "android.widget.TextView");
                    info.setParent(KitView.this);
                    android.graphics.Rect r = accRect(a);
                    info.setBoundsInParent(r);
                    int[] loc = new int[2]; getLocationOnScreen(loc);
                    android.graphics.Rect sr = new android.graphics.Rect(r); sr.offset(loc[0], loc[1]);
                    info.setBoundsInScreen(sr);
                    android.graphics.Rect vis = new android.graphics.Rect();
                    boolean onScreen = a.shown && getGlobalVisibleRect(vis) && android.graphics.Rect.intersects(vis, sr);
                    info.setVisibleToUser(onScreen);
                    if (a.btn) info.setContentDescription(a.say); else info.setText(a.say);
                    if (!a.btn && Build.VERSION.SDK_INT >= 28 && a.n.t == 'x' && a.n.z >= 20 && a.n.wt >= 700) info.setHeading(true);
                    info.setEnabled(true); info.setFocusable(true); info.setImportantForAccessibility(true);
                    if (a.n.tap != null) { info.setClickable(true); info.addAction(android.view.accessibility.AccessibilityNodeInfo.AccessibilityAction.ACTION_CLICK); }
                    if (a.n.hold != null) { info.setLongClickable(true); info.addAction(android.view.accessibility.AccessibilityNodeInfo.AccessibilityAction.ACTION_LONG_CLICK); }
                    if (accFocus == id) { info.setAccessibilityFocused(true); info.addAction(android.view.accessibility.AccessibilityNodeInfo.AccessibilityAction.ACTION_CLEAR_ACCESSIBILITY_FOCUS); }
                    else info.addAction(android.view.accessibility.AccessibilityNodeInfo.AccessibilityAction.ACTION_ACCESSIBILITY_FOCUS);
                    return info;
                }
                @Override public boolean performAction(int id, int action, android.os.Bundle args) {
                    if (id == View.NO_ID) {
                        if (action == android.view.accessibility.AccessibilityNodeInfo.ACTION_SCROLL_FORWARD || action == android.view.accessibility.AccessibilityNodeInfo.ACTION_SCROLL_BACKWARD) {
                            if (root == null || box == null) return false;
                            Box[] at = new Box[1]; N v = accVs(root, box, at);
                            if (v == null) return false;
                            float step = 0.8f * at[0].h * (action == android.view.accessibility.AccessibilityNodeInfo.ACTION_SCROLL_FORWARD ? 1 : -1);
                            vsOff.put(vsKey(v), Math.max(0, Math.min(at[0].vsMax, vsOffOf(v, at[0]) + step)));
                            invalidate(); accDirty();
                            return true;
                        }
                        return performAccessibilityAction(action, args);
                    }
                    List<Acc> l = accList();
                    if (id < 0 || id >= l.size()) return false;
                    Acc a = l.get(id);
                    switch (action) {
                        case android.view.accessibility.AccessibilityNodeInfo.ACTION_CLICK:
                            if (a.n.tap == null) return false;
                            final String t = a.n.tap; post(() -> on.tap(t, false)); return true;
                        case android.view.accessibility.AccessibilityNodeInfo.ACTION_LONG_CLICK:
                            if (a.n.hold == null) return false;
                            final String hd = a.n.hold; post(() -> on.tap(hd, true)); return true;
                        case android.view.accessibility.AccessibilityNodeInfo.ACTION_ACCESSIBILITY_FOCUS:
                            if (accFocus == id) return false;
                            if (accFocus >= 0) accSend(accFocus, android.view.accessibility.AccessibilityEvent.TYPE_VIEW_ACCESSIBILITY_FOCUS_CLEARED);
                            accFocus = id; requestRectangleOnScreen(accRect(a)); invalidate();
                            accSend(id, android.view.accessibility.AccessibilityEvent.TYPE_VIEW_ACCESSIBILITY_FOCUSED);
                            return true;
                        case android.view.accessibility.AccessibilityNodeInfo.ACTION_CLEAR_ACCESSIBILITY_FOCUS:
                            if (accFocus != id) return false;
                            accFocus = -1; invalidate();
                            accSend(id, android.view.accessibility.AccessibilityEvent.TYPE_VIEW_ACCESSIBILITY_FOCUS_CLEARED);
                            return true;
                        default: return false;
                    }
                }
            };
            return accProv;
        }

        /** A tap that lands just beside a small button (under 48 × 48, Android's least) still presses it: the nearest such
         *  button whose box grown to 48 holds the finger, unless something drawn over it is where the finger is. */
        private static final float REACH = 48;
        private int ord, nearOrd, nearEnd, topOrd;
        private N near; private float nearDist;
        private N hitNear(float px, float py) {
            near = null; nearDist = Float.MAX_VALUE; ord = 0; topOrd = -1;
            nearWalk(root, box, 0, 0, px, py, -1e9f, 1e9f);
            if (near == null) return null;
            return topOrd > nearEnd ? null : near; // (a box painted later, over the button, is under the finger)
        }
        private void nearWalk(N n, Box b, float x, float y, float px, float py, float top, float bot) {
            int me = ord++;
            if (n.op <= 0.01f) { skipOrd(n); return; }
            x += b.x + (rtl ? -n.dx : n.dx); y += b.y;
            boolean in = px >= x && py >= y && px <= x + b.w && py <= y + b.h && py >= top && py <= bot;
            if (in && (n.hasBg || n.hasG || n.img != null || n.hasBd)) topOrd = me;
            if (n.tap != null && (b.w < REACH || b.h < REACH) && y + b.h > top && y < bot) {
                float gw = Math.max(b.w, REACH), gh = Math.max(b.h, REACH), cx = x + b.w / 2, cy = y + b.h / 2;
                if (Math.abs(px - cx) <= gw / 2 && Math.abs(py - cy) <= gh / 2) {
                    float dd = (px - cx) * (px - cx) + (py - cy) * (py - cy);
                    if (dd < nearDist) { nearDist = dd; near = n; nearOrd = me; skipOrd(n); nearEnd = ord - 1; return; }
                }
            }
            if (b.kids == null) return;
            float kx = n.hs ? x + hsShift(n, b) : x, ky = n.vs > 0 ? y - vsOffOf(n, b) : y;
            if (n.vs > 0) { top = Math.max(top, y); bot = Math.min(bot, y + b.h); }
            for (int i = 0; i < n.kids.size(); i++) nearWalk(n.kids.get(i), b.kids.get(i), kx, ky, px, py, top, bot);
        }
        private void skipOrd(N n) { for (N k : n.kids) { ord++; skipOrd(k); } }

        @SuppressLint("ClickableViewAccessibility")
        @Override public boolean onTouchEvent(MotionEvent e) {
            if (root == null || box == null) return false;
            if (trN != null && e.getActionMasked() != MotionEvent.ACTION_DOWN) {
                int act = e.getActionMasked();
                if (act == MotionEvent.ACTION_MOVE) { for (int i = 0; i < e.getHistorySize(); i++) trAdd(e.getHistoricalX(i) / d, e.getHistoricalY(i) / d); trAdd(e.getX() / d, e.getY() / d); postInvalidateOnAnimation(); return true; }
                if (act == MotionEvent.ACTION_UP || act == MotionEvent.ACTION_CANCEL) {
                    if (act == MotionEvent.ACTION_UP) trAdd(e.getX() / d, e.getY() / d);
                    float[] s = java.util.Arrays.copyOf(trPts, trLen);
                    String id = trN.tr; trN = null; trLen = 0;
                    if (act == MotionEvent.ACTION_UP && s.length >= 2) {
                        List<float[]> l = INK.get(id);
                        if (l == null) { if (INK.size() > 8) INK.clear(); l = new ArrayList<>(); INK.put(id, l); }
                        l.add(s);
                        if (onTrace != null) onTrace.trace(id, s);
                    }
                    invalidate();
                    return true;
                }
                return true;
            }
            switch (e.getActionMasked()) {
                case MotionEvent.ACTION_DOWN:
                    px0 = e.getX(); py0 = e.getY(); held = false; hsDrag = false; vsDrag = false;
                    trN = null; trLen = 0;
                    if (trFind(root, box, 0, 0, e.getX() / d, e.getY() / d)) {
                        pressed = null; trAdd(e.getX() / d, e.getY() / d);
                        if (getParent() != null) getParent().requestDisallowInterceptTouchEvent(true); // the pen writes, the screen stays
                        invalidate();
                        return true;
                    }
                    pressed = hit(root, box, 0, 0, e.getX() / d, e.getY() / d);
                    if (pressed == null) pressed = hitNear(e.getX() / d, e.getY() / d);
                    hsN = null; hsB = null; vsN = null; vsB = null;
                    boolean side = hsFind(root, box, 0, 0, e.getX() / d, e.getY() / d);
                    boolean upDown = vsFind(root, box, 0, 0, e.getX() / d, e.getY() / d);
                    if (pressed == null && !side && !upDown) return false;
                    if (side) fling.forceFinished(true);
                    if (upDown) { vfling.forceFinished(true); if (getParent() != null) getParent().requestDisallowInterceptTouchEvent(true); } // the column scrolls, not the screen
                    if (side || upDown) { if (vt != null) vt.recycle(); vt = VelocityTracker.obtain(); vt.addMovement(e); }
                    if (pressed != null) { removeCallbacks(hold); postDelayed(hold, 450); }
                    invalidate();
                    return true;
                case MotionEvent.ACTION_MOVE: {
                    float mx = e.getX() - px0, my = e.getY() - py0;
                    if (vt != null) vt.addMovement(e);
                    if (hsN != null && !hsDrag && Math.abs(mx) > 10 * d && Math.abs(mx) > Math.abs(my)) {
                        hsDrag = true; hsStart = hsOffOf(hsN, hsB);
                        if (getParent() != null) getParent().requestDisallowInterceptTouchEvent(true);
                    }
                    if (hsDrag) { hsOff.put(hsKey(hsN), Math.max(0, Math.min(hsB.hsMax, hsStart + (rtl ? mx : -mx) / d))); postInvalidateOnAnimation(); }
                    if (vsN != null && !vsDrag && !hsDrag && Math.abs(my) > 10 * d && Math.abs(my) > Math.abs(mx)) { vsDrag = true; vsStart = vsOffOf(vsN, vsB); }
                    if (vsDrag) { vsOff.put(vsKey(vsN), Math.max(0, Math.min(vsB.vsMax, vsStart - my / d))); postInvalidateOnAnimation(); }
                    if (pressed != null && (Math.abs(mx) > 10 * d || Math.abs(my) > 10 * d)) { pressed = null; removeCallbacks(hold); invalidate(); }
                    return true;
                }
                case MotionEvent.ACTION_UP:
                    removeCallbacks(hold);
                    if (hsDrag && vt != null) {
                        vt.addMovement(e); vt.computeCurrentVelocity(1000);
                        float v = vt.getXVelocity();
                        hsDrag = false;
                        fling.fling(Math.round(hsOffOf(hsN, hsB) * d), 0, Math.round(rtl ? v : -v), 0, 0, Math.round(hsB.hsMax * d), 0, 0);
                        postInvalidateOnAnimation();
                    }
                    if (vsDrag && vt != null) {
                        vt.addMovement(e); vt.computeCurrentVelocity(1000);
                        float v = vt.getYVelocity();
                        vsDrag = false;
                        vfling.fling(0, Math.round(vsOffOf(vsN, vsB) * d), 0, Math.round(-v), 0, 0, 0, Math.round(vsB.vsMax * d));
                        postInvalidateOnAnimation();
                    }
                    if (vt != null) { vt.recycle(); vt = null; }
                    if (pressed != null && !held && pressed.tap != null) {
                        final String t = pressed.tap;
                        if (!pressed.hx) Haptics.feel(this, "tap"); // (hx: the action gives its own feel, an answer's)
                        Box pb = find(root, box, pressed);
                        if (pb != null && !holdsActor(pressed) && (Build.VERSION.SDK_INT < 26 || android.animation.ValueAnimator.areAnimatorsEnabled()) && (pb.w < 0.92f * box.w || pb.h < 72)) { boing = pressed; boingT0 = AnimationUtils.currentAnimationTimeMillis(); }
                        postDelayed(() -> on.tap(t, false), 70); // the piece is seen rising again first
                    }
                    pressed = null; invalidate();
                    return true;
                default:
                    removeCallbacks(hold); pressed = null; hsDrag = false; vsDrag = false; if (vt != null) { vt.recycle(); vt = null; } invalidate();
                    return true;
            }
        }
    }

    /** A box holding a character (its slot) never sinks or springs when pressed: the character, drawn by the stage over
     *  it, would stay put while the box moved (Marwan 2026-12-05, the streak card). */
    static boolean holdsActor(N n) { if (n == null) return false; if (n.t == 'a') return true; if (n.kids != null) for (N k : n.kids) if (holdsActor(k)) return true; return false; }
    static Bitmap decode(String b64) {
        try { byte[] b = Base64.decode(b64, Base64.DEFAULT); return BitmapFactory.decodeByteArray(b, 0, b.length); } catch (Exception e) { return null; }
    }
}
