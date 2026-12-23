package com.brandyco.ayahstudio;

import android.graphics.Bitmap;
import android.graphics.BitmapFactory;
import android.os.Build;
import android.util.Base64;
import android.view.MotionEvent;
import android.view.View;
import android.view.ViewGroup;
import android.webkit.WebView;

import com.getcapacitor.JSArray;
import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;

import org.json.JSONObject;

/**
 * Native mushaf page turning (src/native/mushafNative.ts, MushafView): the page hands over its pages' pictures and
 * where they are; MushafView turns them under the finger. Pictures are decoded here, off the main thread (straight into
 * graphics memory on Android 8+, so the first frame of a swipe never waits for an upload). Anything that goes wrong
 * here switches the phone's page turning off for the visit (event `fail`, reported to Sentry by the page) and the
 * page's own swiping takes over.
 */
@CapacitorPlugin(name = "Mushaf")
public class MushafPlugin extends Plugin {
    private static MushafPlugin live;
    private MushafView view;
    private volatile boolean broken;

    @Override public void load() { live = this; }

    /** AppActivity.dispatchTouchEvent: the pages' view when it may want this touch (else null). */
    static MushafView watching() {
        MushafPlugin p = live;
        if (p == null || p.broken || p.view == null || p.view.getParent() == null) return null;
        return p.view.on || !p.view.idle() ? p.view : null;
    }

    /** Something went wrong in the phone's page turning: off for this visit, the page's own swiping instead. */
    static void fail(Throwable t) {
        MushafPlugin p = live;
        if (p == null || p.broken) return;
        p.broken = true;
        try { if (p.view != null) p.view.clearAll(); } catch (Throwable ignored) { /* already failing */ }
        JSObject o = new JSObject();
        o.put("error", String.valueOf(t));
        p.notifyListeners("fail", o);
    }

    private MushafView view() {
        if (view != null && view.getParent() != null) return view;
        WebView web = getBridge().getWebView();
        if (web == null || !(web.getParent() instanceof ViewGroup)) return null;
        ViewGroup parent = (ViewGroup) web.getParent();
        view = new MushafView(getContext());
        view.out = new MushafView.Out() {
            @Override public void turn(int page, int turn) { JSObject o = new JSObject(); o.put("page", page); o.put("turn", turn); notifyListeners("turn", o); }
            @Override public void moving(boolean on) { JSObject o = new JSObject(); o.put("on", on); notifyListeners("moving", o); }
            @Override public void reciteTap(int key) { JSObject o = new JSObject(); o.put("key", key); notifyListeners("reciteTap", o); }
        };
        // Right above the page: the characters' stage and the native tab bar stay above it.
        parent.addView(view, parent.indexOfChild(web) + 1, new ViewGroup.LayoutParams(ViewGroup.LayoutParams.MATCH_PARENT, ViewGroup.LayoutParams.MATCH_PARENT));
        web.setOnTouchListener(this::webTouch);
        return view;
    }

    private boolean zoomTouch;
    private final android.graphics.Matrix zInv = new android.graphics.Matrix();
    /** The web view's touches while the page is zoomed (MushafView.zs): it gets each where it falls on the page unzoomed,
     *  so a tap, a long press and a selection land on the word under the finger. */
    private boolean webTouch(View web, MotionEvent e) {
        try {
            int a = e.getActionMasked();
            if (a == MotionEvent.ACTION_DOWN) { MushafView v = view; zoomTouch = v != null && !broken && v.mapsTouch(e, web, zInv); }
            if (!zoomTouch) return false;
            if (a == MotionEvent.ACTION_UP || a == MotionEvent.ACTION_CANCEL) zoomTouch = false;
            MotionEvent c = MotionEvent.obtain(e);
            try { c.transform(zInv); web.onTouchEvent(c); } finally { c.recycle(); }
            return true;
        } catch (Throwable t) { zoomTouch = false; return false; }
    }

    private interface UI { void run(MushafView v) throws Exception; }
    private void ui(PluginCall call, UI f) {
        if (broken) { call.reject("off"); return; }
        getActivity().runOnUiThread(() -> {
            try {
                MushafView v = view();
                if (v != null) f.run(v);
                call.resolve();
            } catch (Throwable e) { fail(e); call.reject(String.valueOf(e)); }
        });
    }

    private static Bitmap decode(String b64) {
        if (b64 == null || b64.isEmpty()) return null;
        byte[] bytes = Base64.decode(b64, Base64.DEFAULT);
        BitmapFactory.Options o = new BitmapFactory.Options();
        if (Build.VERSION.SDK_INT >= 26) o.inPreferredConfig = Bitmap.Config.HARDWARE;
        Bitmap b = BitmapFactory.decodeByteArray(bytes, 0, bytes.length, o);
        if (b != null && Build.VERSION.SDK_INT < 26) b.prepareToDraw();
        return b;
    }

    private static int color(String c, int dflt) {
        if (c == null || c.length() < 7) return dflt;
        try { return (int) Long.parseLong(c.substring(1), 16) | (c.length() == 7 ? 0xff000000 : 0); } catch (Exception e) { return dflt; }
    }

    private static float[] floats(JSArray a) {
        if (a == null) return new float[0];
        float[] f = new float[a.length()];
        for (int i = 0; i < f.length; i++) f[i] = (float) a.optDouble(i, 0);
        return f;
    }

    private static int[] ints(JSONObject o, String k) {
        org.json.JSONArray a = o.optJSONArray(k);
        if (a == null) return null;
        int[] v = new int[a.length()];
        for (int i = 0; i < v.length; i++) v[i] = a.optInt(i, 0);
        return v;
    }

    @PluginMethod
    public void arm(PluginCall call) {
        final JSObject o = call.getData();
        ui(call, (v) -> {
            float dpr = (float) o.optDouble("dpr", 1);
            int[] a = new int[2], b = new int[2];
            getBridge().getWebView().getLocationInWindow(a);
            v.getLocationInWindow(b);
            v.dpr = dpr;
            // On whole pixels, as the web view's compositor puts the page (a page at y 10 on a 2.75 screen sits at 28, not 27.5).
            v.vx = Math.round((float) o.optDouble("x") * dpr) + a[0] - b[0];
            v.vy = Math.round((float) o.optDouble("y") * dpr) + a[1] - b[1];
            float ow = v.vw, oh = v.vh;
            v.vw = (float) o.optDouble("w") * dpr;
            v.vh = (float) o.optDouble("h") * dpr;
            if (v.zs != 1 && (Math.abs(ow - v.vw) > 1 || Math.abs(oh - v.vh) > 1)) v.resetZoom(); // the window changed: the whole page
            v.gap = (float) o.optDouble("gap", 16);
            v.on = o.optBoolean("on");
            v.page = o.optInt("page", 1);
            v.count = o.optInt("count", 604);
            v.jsTurn = o.optInt("turn", 0);
            v.ready = o.optBoolean("ready");
            v.reduce = o.optBoolean("reduce");
            v.play = ints(o, "play");
            v.sel = ints(o, "sel");
            v.rest = o.optBoolean("rest");
            org.json.JSONArray hs = o.optJSONArray("holes");
            float[] holes = new float[hs == null ? 0 : hs.length() / 4 * 4];
            for (int i = 0; i < holes.length; i++) {
                float n = (float) hs.optDouble(i, 0) * dpr;
                int k = i % 4;
                holes[i] = k == 0 ? n + a[0] - b[0] : k == 1 ? n + a[1] - b[1] : n;
            }
            v.holes = holes;
            JSONObject c = o.optJSONObject("colors");
            if (c != null) {
                v.cPlay = color(c.optString("play"), 0x2100a080);
                v.cWord = color(c.optString("word"), 0xff0a6e55);
                v.cSel = color(c.optString("sel"), 0x22000000);
                v.cBack = color(c.optString("back"), v.cBack);
                v.cSkel = color(c.optString("skel"), v.cSkel);
            }
            v.armed();
        });
    }

    private static java.util.Set<Integer> keys(JSONObject o, String k) {
        java.util.Set<Integer> set = new java.util.HashSet<>();
        org.json.JSONArray a = o.optJSONArray(k);
        if (a != null) for (int i = 0; i < a.length(); i++) set.add(a.optInt(i, 0));
        return set;
    }

    /** Recite mode (MushafRecite; src/ui/recite.ts): its state, sent whole each time something changes. The area and
     *  the glow's line in CSS px of the web view, as arm's; words as keys s * 1e6 + a * 1000 + position. */
    @PluginMethod
    public void recite(PluginCall call) {
        final JSObject o = call.getData();
        ui(call, (v) -> {
            MushafRecite r = v.recite;
            if (!o.optBoolean("on")) { if (r.on) v.reciteEnds(); return; }
            boolean was = r.on, wasBig = r.big;
            int[] a = new int[2], b = new int[2];
            getBridge().getWebView().getLocationInWindow(a);
            v.getLocationInWindow(b);
            float dpr = v.dpr;
            r.ax = (float) o.optDouble("x") * dpr + a[0] - b[0];
            r.ay = (float) o.optDouble("y") * dpr + a[1] - b[1];
            r.aw = (float) o.optDouble("w") * dpr;
            r.ah = (float) o.optDouble("h") * dpr;
            double gy = o.optDouble("glowY", -1);
            r.glowY = gy < 0 ? -1 : (float) gy * dpr + a[1] - b[1];
            r.big = o.optBoolean("big"); r.hide = o.optBoolean("hide"); r.listen = o.optBoolean("listen");
            r.from = o.optInt("from", v.page); r.to = Math.max(r.from, o.optInt("to", r.from)); r.lens = o.optInt("lens", 0);
            r.said = keys(o, "said"); r.bad = keys(o, "bad"); r.dots = keys(o, "dots"); r.gold = keys(o, "gold"); r.green = keys(o, "green");
            r.orange.clear(); // tajweed slips: [key, x0, x1, …], the letter's share of its word from the right
            org.json.JSONArray og = o.optJSONArray("orange");
            if (og != null) for (int i = 0; i + 2 < og.length(); i += 3) r.orange.put(og.optInt(i), new float[] { (float) og.optDouble(i + 1), (float) og.optDouble(i + 2) });
            JSONObject c = o.optJSONObject("colors");
            if (c != null) {
                r.cInk = color(c.optString("ink"), r.cInk); r.cSaid = color(c.optString("said"), r.cSaid); r.cBad = color(c.optString("bad"), r.cBad);
                r.cGold = color(c.optString("gold"), r.cGold); r.cGreen = color(c.optString("green"), r.cGreen); r.cLens = color(c.optString("lens"), r.cLens);
                r.cGlowA = color(c.optString("glowA"), r.cGlowA); r.cGlowB = color(c.optString("glowB"), r.cGlowB); r.cGlowC = color(c.optString("glowC"), r.cGlowC);
                r.cBack = color(c.optString("back"), 0); r.cOrange = color(c.optString("orange"), r.cOrange);
            }
            r.on = true;
            if (!was) v.reciteStarts();
            r.set(was && wasBig);
        });
    }

    // Light mode's fine paper grain: a tile at the screen's scale (`gsig` names it, "" none), sent once and repeated
    // here over each paper the page sends, so the view draws one picture a sheet in light mode as in dark. Baked into
    // the page's picture it made 3.4 MB of noise, encoded again at every send (light mode lagged where dark did not).
    private Bitmap grainBm; private String grainSig = "";

    @PluginMethod
    public void paper(PluginCall call) {
        try {
            final float m = call.getFloat("m", 0f), w = call.getFloat("w", 0f), h = call.getFloat("h", 0f);
            final int back = color(call.getString("back"), 0xff000000);
            final String gsig = call.getString("gsig"), gd = call.getString("grain");
            if (gd != null && !gd.isEmpty()) {
                // kept the plain way (not a hardware bitmap): a shader repeats it while the paper is composed
                byte[] bytes = Base64.decode(gd, Base64.DEFAULT);
                Bitmap g = BitmapFactory.decodeByteArray(bytes, 0, bytes.length);
                if (g != null) { if (grainBm != null && grainBm != g) grainBm.recycle(); grainBm = g; grainSig = gsig == null ? "" : gsig; keepGrain(grainSig, bytes); }
            } else if (gsig != null && gsig.isEmpty() && grainBm != null) { grainBm.recycle(); grainBm = null; grainSig = ""; }
            else if (gsig != null && !gsig.isEmpty() && !gsig.equals(grainSig)) {
                // kept from an earlier start: the page need not make it and pass it over again (it held up the first screen)
                Bitmap g = keptGrain(gsig);
                if (g != null) { if (grainBm != null) grainBm.recycle(); grainBm = g; grainSig = gsig; }
            }
            final boolean wants = gsig != null && !gsig.isEmpty();
            final boolean need = wants && (grainBm == null || !gsig.equals(grainSig));
            final Bitmap bm = wants && !need ? grained(call.getString("png"), grainBm, m, w, h) : decode(call.getString("png"));
            if (bm == null) { call.reject("no picture"); return; }
            if (broken) { call.reject("off"); return; }
            getActivity().runOnUiThread(() -> {
                try {
                    MushafView v = view();
                    if (v != null) v.putPaper(bm, m, w, h, back);
                    JSObject r = new JSObject(); r.put("need", need); call.resolve(r);
                } catch (Throwable e) { fail(e); call.reject(String.valueOf(e)); }
            });
        } catch (Throwable e) { fail(e); call.reject(String.valueOf(e)); }
    }

    /** The grain tile on disk (app cache), by its name: one file, the latest tile. */
    private java.io.File grainFile() { return new java.io.File(getContext().getCacheDir(), "paper-grain.png"); }
    private java.io.File grainName() { return new java.io.File(getContext().getCacheDir(), "paper-grain.sig"); }
    private void keepGrain(String sig, byte[] png) {
        try {
            java.io.File f = grainFile(), t = new java.io.File(f.getPath() + ".part");
            grainName().delete(); // the name goes last, so a half-written pair is never taken
            try (java.io.FileOutputStream o = new java.io.FileOutputStream(t)) { o.write(png); }
            if (!t.renameTo(f)) return;
            try (java.io.FileOutputStream o = new java.io.FileOutputStream(grainName())) { o.write(sig.getBytes("UTF-8")); }
        } catch (Throwable ignored) { /* the page sends it again next time */ }
    }
    private Bitmap keptGrain(String sig) {
        try {
            java.io.File n = grainName(), f = grainFile();
            if (!n.exists() || !f.exists()) return null;
            byte[] b = new byte[(int) Math.min(256, n.length())];
            int len;
            try (java.io.FileInputStream i = new java.io.FileInputStream(n)) { len = Math.max(0, i.read(b)); }
            if (!sig.equals(new String(b, 0, len, "UTF-8"))) return null;
            return BitmapFactory.decodeFile(f.getPath());
        } catch (Throwable e) { return null; }
    }

    /** The paper with the grain tile repeated over the sheet inside its shadow margin, from the sheet's top left. */
    private static Bitmap grained(String b64, Bitmap tile, float m, float w, float h) {
        if (b64 == null || b64.isEmpty()) return null;
        byte[] bytes = Base64.decode(b64, Base64.DEFAULT);
        BitmapFactory.Options o = new BitmapFactory.Options();
        o.inMutable = true;
        Bitmap b = BitmapFactory.decodeByteArray(bytes, 0, bytes.length, o);
        if (b == null) return null;
        float d = b.getWidth() / Math.max(1f, w + 2 * m), at = Math.round(m * d);
        android.graphics.BitmapShader sh = new android.graphics.BitmapShader(tile, android.graphics.Shader.TileMode.REPEAT, android.graphics.Shader.TileMode.REPEAT);
        android.graphics.Matrix mx = new android.graphics.Matrix(); mx.setTranslate(at, at); sh.setLocalMatrix(mx);
        android.graphics.Paint p = new android.graphics.Paint(android.graphics.Paint.FILTER_BITMAP_FLAG); p.setShader(sh);
        new android.graphics.Canvas(b).drawRect(at, at, at + Math.round(w * d), at + Math.round(h * d), p);
        if (Build.VERSION.SDK_INT >= 26) { Bitmap hw = b.copy(Bitmap.Config.HARDWARE, false); if (hw != null) { b.recycle(); return hw; } }
        b.prepareToDraw();
        return b;
    }

    @PluginMethod
    public void page(PluginCall call) {
        try {
            final MushafView.Pic p = new MushafView.Pic();
            p.bm = decode(call.getString("png"));
            if (p.bm == null) { call.reject("no picture"); return; }
            p.w = call.getFloat("w", 0f); p.h = call.getFloat("h", 0f);
            p.words = floats(call.getArray("words"));
            p.bas = floats(call.getArray("bas"));
            p.sig = call.getString("sig", "");
            final int n = call.getInt("page", 0);
            ui(call, (v) -> v.putPage(n, p));
        } catch (Throwable e) { fail(e); call.reject(String.valueOf(e)); }
    }

    /** A page laid out and drawn by the phone itself (MushafPage) from the bundled page file and its TTF page font, in
     *  place of the page's picture of it. Rejects "no font" when the TTF is not on the phone yet (the page then sends
     *  its picture). Off the main thread; the picture goes into graphics memory on Android 8+. */
    @PluginMethod
    public void draw(PluginCall call) {
        final int n = call.getInt("page", 0);
        final float w = call.getFloat("w", 0f), h = call.getFloat("h", 0f), dpr = call.getFloat("dpr", 1f), lh = call.getFloat("lh", 0f);
        final String sig = call.getString("sig", "");
        final JSONObject c = call.getObject("colors", new JSObject());
        if (broken) { call.reject("off"); return; }
        new Thread(() -> {
            try {
                MushafPage.Face face = MushafFonts.face(getContext(), n);
                if (face == null) { call.reject("no font"); return; }
                MushafPage.Ink ink = new MushafPage.Ink();
                ink.ink = color(c.optString("ink"), 0xff000000);
                ink.frameLine = color(c.optString("frameLine"), 0xb30a6e55);
                ink.frameOutline = color(c.optString("frameOutline"), 0x660a6e55);
                ink.frameFill = color(c.optString("frameFill"), 0x120a6e55);
                MushafPage.Data d = MushafPage.data(getContext(), n);
                MushafPage.Layout L = MushafPage.layout(getContext(), n, d, face, w, h, lh);
                Bitmap bm = MushafPage.draw(getContext(), L, face, ink, w, h, dpr);
                if (Build.VERSION.SDK_INT >= 26) { Bitmap hw = bm.copy(Bitmap.Config.HARDWARE, false); if (hw != null) { bm.recycle(); bm = hw; } }
                else bm.prepareToDraw();
                final MushafView.Pic p = new MushafView.Pic();
                p.bm = bm; p.w = w; p.h = h; p.sig = sig;
                p.words = MushafPage.words(L);
                p.bas = MushafPage.bas(L);
                p.L = L; p.face = face; p.ink = ink; // recite mode draws the words again, large, from the page's layout; a zoomed page its sharp part
                JSObject out = new JSObject();
                out.put("f", L.f); out.put("lh", L.lh); out.put("words", L.words.size());
                getActivity().runOnUiThread(() -> {
                    try { MushafView v = view(); if (v != null) v.putPage(n, p); call.resolve(out); }
                    catch (Throwable e) { fail(e); call.reject(String.valueOf(e)); }
                });
            } catch (Throwable e) { call.reject(String.valueOf(e)); } // the page sends its picture instead
        }, "mushaf-draw").start();
    }

    // --- page views for Learn (MushafPageView; src/native/mushafPageView.ts) ---

    private final java.util.Map<String, MushafPageView> views = new java.util.HashMap<>();

    private static Integer colorOrNull(JSONObject o, String k) {
        String c = o.optString(k, null);
        return c == null || c.isEmpty() ? null : color(c, 0);
    }

    @PluginMethod
    public void view(PluginCall call) {
        final JSObject o = call.getData();
        final String id = o.optString("id", "");
        final float dpr = (float) o.optDouble("dpr", 1), w = (float) o.optDouble("w"), h = (float) o.optDouble("h");
        final float pageH = (float) o.optDouble("pageH", h);
        final org.json.JSONArray ps = o.optJSONArray("pages");
        if (broken) { call.reject("off"); return; }
        if (id.isEmpty() || ps == null || ps.length() == 0 || w <= 0 || h <= 0) { call.reject("bad view"); return; }
        new Thread(() -> {
            try {
                java.util.List<MushafPageView.Pg> pages = new java.util.ArrayList<>();
                for (int i = 0; i < ps.length(); i++) {
                    int n = ps.getInt(i);
                    MushafPage.Face face = MushafFonts.face(getContext(), n);
                    if (face == null) { call.reject("no font"); return; }
                    MushafPageView.Pg pg = new MushafPageView.Pg();
                    pg.page = n; pg.face = face; pg.top = i * pageH;
                    pg.L = MushafPage.layout(getContext(), n, MushafPage.data(getContext(), n), face, w, pageH, 0);
                    pages.add(pg);
                }
                java.util.Map<String, MushafPageView.Style> styles = new java.util.HashMap<>();
                JSONObject so = o.optJSONObject("styles");
                if (so != null) for (java.util.Iterator<String> it = so.keys(); it.hasNext(); ) {
                    String k = it.next();
                    JSONObject v = so.optJSONObject(k);
                    if (v == null) continue;
                    MushafPageView.Style st = new MushafPageView.Style();
                    st.bg = colorOrNull(v, "bg"); st.ring = colorOrNull(v, "ring"); st.ink = colorOrNull(v, "ink");
                    st.bar = colorOrNull(v, "bar"); st.underColor = colorOrNull(v, "underColor");
                    st.alpha = (float) v.optDouble("alpha", 1); st.underW = (float) v.optDouble("underWidth", 1.5);
                    st.under = v.optString("under", null);
                    styles.put(k, st);
                }
                JSONObject c = o.optJSONObject("colors");
                getActivity().runOnUiThread(() -> {
                    try {
                        WebView web = getBridge().getWebView();
                        if (web == null || !(web.getParent() instanceof ViewGroup)) { call.reject("no web view"); return; }
                        ViewGroup parent = (ViewGroup) web.getParent();
                        MushafPageView v = views.get(id);
                        boolean fresh = v == null || v.getParent() == null;
                        if (fresh) {
                            v = new MushafPageView(getContext(), id);
                            v.out = new MushafPageView.Out() {
                                @Override public void tap(String key, int page, int line) { JSObject e = new JSObject(); e.put("id", id); e.put("key", key == null ? JSONObject.NULL : key); e.put("page", page); e.put("line", line); notifyListeners("viewTap", e); }
                                @Override public void scrolled(float y) { JSObject e = new JSObject(); e.put("id", id); e.put("y", y); notifyListeners("viewScroll", e); }
                                @Override public void failed(String why) { JSObject e = new JSObject(); e.put("id", id); e.put("error", why); notifyListeners("viewFail", e); }
                            };
                            parent.addView(v, parent.indexOfChild(web) + 1, new ViewGroup.LayoutParams(Math.round(w * dpr), Math.round(h * dpr)));
                            v.setZ(1f); // over a kit screen (its root at 0) that leaves the view's place free, under its sheets
                            views.put(id, v);
                        } else {
                            ViewGroup.LayoutParams lp = v.getLayoutParams();
                            lp.width = Math.round(w * dpr); lp.height = Math.round(h * dpr);
                            v.setLayoutParams(lp);
                        }
                        int[] a = new int[2], b = new int[2];
                        web.getLocationInWindow(a);
                        parent.getLocationInWindow(b);
                        v.setX((float) o.optDouble("x") * dpr + a[0] - b[0]);
                        v.setY((float) o.optDouble("y") * dpr + a[1] - b[1]);
                        v.dpr = dpr; v.w = w; v.h = h; v.pageH = pageH;
                        v.pages = pages;
                        v.styles.clear(); v.styles.putAll(styles);
                        if (c != null) {
                            v.cPaper = color(c.optString("paper"), 0xfffffbf2); v.cInk = color(c.optString("ink"), 0xff000000);
                            v.cFrameLine = color(c.optString("frameLine"), 0xb30a6e55); v.cFrameOutline = color(c.optString("frameOutline"), 0x660a6e55);
                            v.cFrameFill = color(c.optString("frameFill"), 0x120a6e55);
                        }
                        v.setVisibility(o.optBoolean("hidden") ? View.INVISIBLE : View.VISIBLE);
                        if (o.has("scroll")) v.scrollTo((float) o.optDouble("scroll"), false);
                        else v.scrollTo(v.scrollY(), false); // keep the place, inside the new height
                        v.invalidate();
                        JSObject res = new JSObject();
                        res.put("pageH", pageH); res.put("height", v.height());
                        call.resolve(res);
                    } catch (Throwable e) { call.reject(String.valueOf(e)); }
                });
            } catch (Throwable e) { call.reject(String.valueOf(e)); }
        }, "mushaf-view").start();
    }

    private interface ViewUI { void run(MushafPageView v) throws Exception; }
    private void onView(PluginCall call, ViewUI f) {
        String id = call.getString("id", "");
        getActivity().runOnUiThread(() -> {
            try { MushafPageView v = views.get(id); if (v != null) f.run(v); call.resolve(); }
            catch (Throwable e) { call.reject(String.valueOf(e)); }
        });
    }

    private static void states(java.util.Map<String, String> into, JSONObject set, boolean clear) {
        if (clear) into.clear();
        if (set == null) return;
        for (java.util.Iterator<String> it = set.keys(); it.hasNext(); ) {
            String k = it.next(), v = set.optString(k, "");
            if (v.isEmpty() || v.equals("normal")) into.remove(k); else into.put(k, v);
        }
    }

    @PluginMethod
    public void words(PluginCall call) {
        final JSONObject set = call.getObject("set", new JSObject());
        final boolean clear = Boolean.TRUE.equals(call.getBoolean("clear", false));
        onView(call, (v) -> { states(v.words, set, clear); v.invalidate(); });
    }

    @PluginMethod
    public void lines(PluginCall call) {
        final JSONObject set = call.getObject("set", new JSObject());
        final boolean clear = Boolean.TRUE.equals(call.getBoolean("clear", false));
        onView(call, (v) -> { states(v.lines, set, clear); v.invalidate(); });
    }

    @PluginMethod
    public void scrollTo(PluginCall call) {
        final float y = call.getFloat("y", 0f);
        final boolean smooth = Boolean.TRUE.equals(call.getBoolean("smooth", false));
        onView(call, (v) -> { if (smooth) v.smoothTo(y); else v.scrollTo(y, false); });
    }

    @PluginMethod
    public void viewOff(PluginCall call) {
        String id = call.getString("id", "");
        getActivity().runOnUiThread(() -> {
            MushafPageView v = views.remove(id);
            if (v != null && v.getParent() instanceof ViewGroup) ((ViewGroup) v.getParent()).removeView(v);
            call.resolve();
        });
    }

    @PluginMethod
    public void off(PluginCall call) {
        getActivity().runOnUiThread(() -> { try { if (view != null) view.clearAll(); } catch (Throwable ignored) { /* gone */ } call.resolve(); });
    }

    @PluginMethod
    public void stat(PluginCall call) {
        getActivity().runOnUiThread(() -> {
            JSObject o = new JSObject();
            MushafView v = view;
            o.put("frames", v == null ? 0 : v.frames); o.put("slow", v == null ? 0 : v.slow);
            o.put("worst", v == null ? 0 : v.worst); o.put("ms", v == null ? 0 : v.ms);
            if (v != null) { v.frames = 0; v.slow = 0; v.worst = 0; v.ms = 0; }
            call.resolve(o);
        });
    }

    // --- page fonts for the native reader (MushafFonts; src/native/qcfTtf.ts) ---

    @PluginMethod
    public void font(PluginCall call) {
        int page = call.getInt("page", 0), keep = call.getInt("keep", 60);
        String b64 = call.getString("ttf");
        if (b64 == null) { call.reject("no font"); return; }
        new Thread(() -> {
            try { MushafFonts.put(getContext(), page, Base64.decode(b64, Base64.DEFAULT), keep); call.resolve(); }
            catch (Throwable e) { call.reject(String.valueOf(e)); }
        }, "mushaf-font").start();
    }

    @PluginMethod
    public void fonts(PluginCall call) {
        new Thread(() -> {
            JSObject o = new JSObject();
            JSArray a = new JSArray();
            for (int p : MushafFonts.pages(getContext())) a.put(p);
            o.put("pages", a);
            call.resolve(o);
        }, "mushaf-fonts").start();
    }

    /** The touch, before the page: true when the phone keeps it (AppActivity then hands the page nothing, or a cancel
     *  first when the phone has just taken the swipe over). */
    static boolean touch(MotionEvent e, Runnable cancelPage) {
        MushafView v = watching();
        if (v == null) return false;
        int r;
        try { r = v.peek(e); } catch (Throwable t) { fail(t); return false; }
        if (r == MushafView.CLAIM) { cancelPage.run(); return true; }
        return r == MushafView.TAKE;
    }

    static View current() { MushafPlugin p = live; return p == null ? null : p.view; }
}
