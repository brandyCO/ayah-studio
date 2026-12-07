package com.brandyco.ayahstudio;

import android.animation.Animator;
import android.animation.AnimatorListenerAdapter;
import android.content.Context;
import android.graphics.Bitmap;
import android.graphics.Color;
import android.graphics.LinearGradient;
import android.graphics.Shader;
import android.graphics.drawable.ShapeDrawable;
import android.graphics.drawable.shapes.RectShape;
import android.os.Handler;
import android.util.Base64;
import android.graphics.BitmapFactory;
import android.os.Looper;
import android.view.View;
import android.view.ViewGroup;
import android.view.accessibility.AccessibilityManager;
import android.view.animation.PathInterpolator;
import android.webkit.WebView;
import android.widget.EditText;
import android.widget.FrameLayout;
import android.text.Editable;
import android.text.InputType;
import android.text.TextWatcher;
import android.view.inputmethod.EditorInfo;
import android.view.inputmethod.InputMethodManager;
import android.widget.ScrollView;

import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.ActivityCallback;
import com.getcapacitor.annotation.CapacitorPlugin;
import androidx.activity.result.ActivityResult;

import org.json.JSONArray;
import org.json.JSONObject;

import java.util.HashMap;
import java.util.LinkedHashMap;
import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;

/**
 * The shared native kit's host (src/native/nativeUi.ts; going native, the Duolingo way). The page sends trees of
 * boxes, texts, art and character slots; each surface (by `sid`) is drawn by NativeUi.KitView over the web view at a
 * window rect: a whole screen the phone scrolls (`scroll`: body, a `top` pinned above, a `dock` fixed near the
 * bottom) or a bar / card that stays put. Taps come back as the node's own `tap` string. Where each node with an id
 * and each character slot was laid out is told back (`laid`), so the stage (StageView) can pin characters on them;
 * StageView follows the scroll of the surface shown through `scrolled()`.
 */
@CapacitorPlugin(name = "NativeUi")
public class NativeUiPlugin extends Plugin {
    static volatile NativeUiPlugin self;
    /** Art by key, rasterised once by the page. */
    static final Map<String, Bitmap> arts = new ConcurrentHashMap<>();

    private final Handler main = new Handler(Looper.getMainLooper());
    private final Map<String, Surf> surfs = new LinkedHashMap<>();
    private float dpr = 1f; private boolean rtl;
    private static final PathInterpolator EASE = new PathInterpolator(0.2f, 0.9f, 0.25f, 1.06f);
    private static final PathInterpolator CSS_EASE = new PathInterpolator(0.25f, 0.1f, 0.25f, 1f);

    private final class Surf {
        final String sid; FrameLayout root; ScrollView sv; FrameLayout content;
        NativeUi.KitView body, top, dock; float topH, dockB, h; boolean scroll, doc = true; long lastScroll;
        final Map<String, EditText> fields = new HashMap<>();
        Surf(String sid) { this.sid = sid; }
    }

    @Override public void load() { self = this; }

    /** Settings → Appearance: "dark" (new installs), "light" or "system"; read back with no mode. */
    @PluginMethod public void appearance(PluginCall call) {
        android.content.SharedPreferences p = getContext().getSharedPreferences("appearance", android.content.Context.MODE_PRIVATE);
        String m = call.getString("mode");
        if (m != null && (m.equals("dark") || m.equals("light") || m.equals("system")) && !m.equals(p.getString("mode", null))) {
            p.edit().putString("mode", m).apply();
            main.post(() -> AppActivity.applyAppearance(getContext()));
        }
        JSObject r = new JSObject(); r.put("mode", p.getString("mode", "system")); call.resolve(r);
    }

    // ---- Art kept on the phone across starts (Marwan 2026-12-07: "how does Duolingo make everything fast?"): every
    // picture a screen drew is written once to files/kitart under a hash of its key; on the next start the page is
    // told which keys are kept (never drawing them again) and each is decoded the first time a screen shows it. The
    // page's salt (build, language, theme, screen density) changing empties it, so no stale picture is ever shown.
    static final Map<String, java.io.File> kept = new ConcurrentHashMap<>();
    private static final java.util.Set<String> loading = java.util.Collections.newSetFromMap(new ConcurrentHashMap<>());
    private static final java.util.concurrent.ExecutorService artIo = java.util.concurrent.Executors.newSingleThreadExecutor();
    private static volatile java.io.File artDir; private static volatile boolean artOn;
    private static String hash(String k) {
        try { byte[] d = java.security.MessageDigest.getInstance("SHA-1").digest(k.getBytes("UTF-8")); StringBuilder b = new StringBuilder(); for (byte x : d) b.append(String.format("%02x", x)); return b.toString(); }
        catch (Exception e) { return Integer.toHexString(k.hashCode()); }
    }
    @PluginMethod public void artKept(PluginCall call) {
        final String salt = call.getString("salt", "");
        final java.io.File dir = new java.io.File(getContext().getFilesDir(), "kitart");
        artIo.execute(() -> {
            JSArrayCompat out = new JSArrayCompat();
            try {
                dir.mkdirs();
                java.io.File idx = new java.io.File(dir, "index.txt");
                java.util.List<String[]> rows = new java.util.ArrayList<>();
                boolean same = false;
                if (idx.exists()) {
                    try (java.io.BufferedReader r = new java.io.BufferedReader(new java.io.InputStreamReader(new java.io.FileInputStream(idx), "UTF-8"))) {
                        String first = r.readLine(); same = salt.equals(first);
                        String ln; while (same && (ln = r.readLine()) != null) { int t = ln.indexOf('\t'); if (t > 0) rows.add(new String[] { ln.substring(0, t), ln.substring(t + 1) }); }
                    }
                }
                java.util.Map<String, String> byHash = new java.util.LinkedHashMap<>();
                for (String[] row : rows) { java.io.File f = new java.io.File(dir, row[0] + ".png"); if (f.exists()) byHash.put(row[0], row[1]); }
                java.io.File[] files = dir.listFiles();
                if (!same && files != null) for (java.io.File f : files) f.delete();
                else if (files != null) {
                    // Kept to ~1200 pictures: the ones not used for longest go first.
                    java.util.List<java.io.File> pngs = new java.util.ArrayList<>();
                    for (java.io.File f : files) if (f.getName().endsWith(".png")) { if (!byHash.containsKey(f.getName().replace(".png", ""))) f.delete(); else pngs.add(f); }
                    if (pngs.size() > 1200) {
                        java.util.Collections.sort(pngs, (a, b) -> Long.compare(a.lastModified(), b.lastModified()));
                        for (int i = 0; i < pngs.size() - 900; i++) { byHash.remove(pngs.get(i).getName().replace(".png", "")); pngs.get(i).delete(); }
                    }
                }
                try (java.io.Writer w = new java.io.OutputStreamWriter(new java.io.FileOutputStream(idx), "UTF-8")) {
                    w.write(salt); w.write('\n');
                    for (Map.Entry<String, String> e : byHash.entrySet()) { w.write(e.getKey()); w.write('\t'); w.write(e.getValue()); w.write('\n'); }
                }
                kept.clear();
                for (Map.Entry<String, String> e : byHash.entrySet()) { kept.put(e.getValue(), new java.io.File(dir, e.getKey() + ".png")); out.put(e.getValue()); }
                artDir = dir; artOn = true;
            } catch (Throwable e) { artOn = false; }
            JSObject res = new JSObject(); res.put("keys", out.arr); call.resolve(res);
        });
    }
    /** A tiny JSONArray holder (JSArray's constructor can throw). */
    private static final class JSArrayCompat { final JSONArray arr = new JSONArray(); void put(String s) { arr.put(s); } }
    private static void keep(String key, String png) {
        if (!artOn || artDir == null || kept.containsKey(key)) return;
        artIo.execute(() -> {
            try {
                String hx = hash(key);
                java.io.File f = new java.io.File(artDir, hx + ".png");
                try (java.io.FileOutputStream o = new java.io.FileOutputStream(f)) { o.write(Base64.decode(png, Base64.DEFAULT)); }
                try (java.io.Writer w = new java.io.OutputStreamWriter(new java.io.FileOutputStream(new java.io.File(artDir, "index.txt"), true), "UTF-8")) {
                    w.write(hx); w.write('\t'); w.write(key.replace('\n', ' ')); w.write('\n');
                }
                kept.put(key, f);
            } catch (Throwable ignored) { /* the picture is still in memory */ }
        });
    }
    /** A kept picture a screen wants that is not in memory yet: decoded off the main thread, then drawn. */
    static void wantKept(String key) {
        java.io.File f = kept.get(key);
        if (f == null || !loading.add(key)) return;
        artIo.execute(() -> {
            try { Bitmap b = BitmapFactory.decodeFile(f.getPath()); if (b != null) { arts.put(key, b); f.setLastModified(System.currentTimeMillis()); NativeUiPlugin s = self; if (s != null) s.refresh(); } else kept.remove(key); }
            catch (Throwable ignored) { kept.remove(key); }
            finally { loading.remove(key); }
        });
    }

    /** How far the shown scrolling surface is scrolled (px), or -1 when none is. */
    int scrolled() {
        for (Surf s : surfs.values()) if (s.scroll && s.doc && s.sv != null && s.root.getParent() != null && s.root.getVisibility() == View.VISIBLE) return s.sv.getScrollY();
        return -1;
    }

    private boolean isScrollRoot(View v) { for (Surf o : surfs.values()) if (o.root == v && o.scroll && o.doc) return true; return false; }

    private WebView web() { return getBridge() == null ? null : getBridge().getWebView(); }
    private static int px(double v, float d) { return (int) Math.round(v * d); }

    @PluginMethod public void font(PluginCall call) {
        final String name = call.getString("name"), data = call.getString("data");
        if (name == null || data == null) { call.reject("no font"); return; }
        new Thread(() -> { try { NativeUi.font(getContext(), name, data); call.resolve(); } catch (Throwable e) { call.reject("font " + e); } }).start();
    }

    @PluginMethod public void art(PluginCall call) {
        final String key = call.getString("key"), png = call.getString("png");
        if (key == null || png == null) { call.reject("no art"); return; }
        new Thread(() -> {
            // Never left unanswered (an OutOfMemoryError is not an Exception): a screen waits for this answer.
            try { Bitmap b = NativeUi.decode(png); if (b == null) { call.reject("bad art"); return; } arts.put(key, b); call.resolve(); refresh(); keep(key, png); }
            catch (Throwable e) { call.reject("art " + e); }
        }).start();
    }
    /** Art that arrived after a tree was drawn: drawn again. */
    private void refresh() { main.post(() -> { for (Surf s : surfs.values()) for (View v : new View[] { s.body, s.top, s.dock }) if (v != null) v.invalidate(); }); }

    private NativeUi.KitView kit(String sid) {
        return new NativeUi.KitView(getContext(), dpr, rtl, (a, hold) -> {
            JSObject e = new JSObject(); e.put("sid", sid); e.put("a", a); e.put("tap", a);
            Surf s = surfs.get(sid); e.put("y", s != null && s.sv != null ? s.sv.getScrollY() / dpr : 0);
            notifyListeners(hold ? "hold" : "tap", e);
        });
    }

    private static NativeUi.N tree(JSObject o, String k) {
        try { JSONObject j = o.getJSONObject(k); return j == null ? null : NativeUi.parse(j); } catch (Exception e) { return null; }
    }

    private static ShapeDrawable gradient(JSONObject g, float d) {
        try {
            final float y0 = (float) g.getDouble("y0") * d, y1 = (float) g.getDouble("y1") * d;
            JSONArray st = g.getJSONArray("stops");
            final int[] cs = new int[st.length()]; final float[] pos = new float[st.length()];
            for (int i = 0; i < st.length(); i++) { JSONArray e = st.getJSONArray(i); pos[i] = (float) e.getDouble(0); cs[i] = NativeUi.col(e.getString(1)); }
            ShapeDrawable sd = new ShapeDrawable(new RectShape());
            sd.setShaderFactory(new ShapeDrawable.ShaderFactory() {
                @Override public Shader resize(int w, int h) { return new LinearGradient(0, y0, 0, Math.max(y0 + 1, y1), cs, pos, Shader.TileMode.CLAMP); }
            });
            return sd;
        } catch (Exception e) { return null; }
    }

    /** Lays every tree out at the surface's width and says where its pieces went (CSS px from the surface's top left,
     *  the body as unscrolled) and how tall the body is. */
    private JSObject laid(Surf s, float w) {
        JSObject out = new JSObject(); JSONObject places = new JSONObject();
        float bodyH = 0;
        try {
            if (s.top != null) { NativeUi.Box b = s.top.layNow(w); s.topH = b == null ? 0 : b.h; s.top.places(places); }
            if (s.body != null) {
                NativeUi.Box b = s.body.layNow(w); bodyH = b == null ? 0 : b.h;
                JSONObject bp = new JSONObject(); s.body.places(bp);
                float off = s.scroll ? s.topH : 0;
                for (java.util.Iterator<String> it = bp.keys(); it.hasNext(); ) {
                    String k = it.next(); JSONArray r = bp.getJSONArray(k);
                    places.put(k, new JSONArray().put(r.getDouble(0)).put(r.getDouble(1) + off).put(r.getDouble(2)).put(r.getDouble(3)));
                }
            }
            if (s.dock != null) {
                NativeUi.Box b = s.dock.layNow(w); float dh = b == null ? 0 : b.h, dy = s.h - s.dockB - dh;
                JSONObject dp = new JSONObject(); s.dock.places(dp);
                for (java.util.Iterator<String> it = dp.keys(); it.hasNext(); ) {
                    String k = it.next(); JSONArray r = dp.getJSONArray(k);
                    places.put(k, new JSONArray().put(r.getDouble(0)).put(r.getDouble(1) + dy).put(r.getDouble(2)).put(r.getDouble(3)));
                }
            }
        } catch (Exception ignored) { }
        out.put("laid", places); out.put("h", bodyH);
        return out;
    }

    private void place(Surf s, double x, double y, double w, double h, WebView wv) {
        // Keep the parent's own kind of params (the page's parent is a CoordinatorLayout: FrameLayout params crash it)
        ViewGroup.LayoutParams lp = s.root.getLayoutParams();
        if (lp == null) lp = new ViewGroup.LayoutParams(px(w, dpr), px(h, dpr));
        lp.width = px(w, dpr); lp.height = px(h, dpr);
        s.root.setLayoutParams(lp);
        s.root.setX(wv.getLeft() + px(x, dpr)); s.root.setY(wv.getTop() + px(y, dpr));
    }

    /** The dock sits `dockB` CSS px over the bottom; the top bar at the top; both over the scrolled body. */
    private void build(Surf s, JSObject o, double w, double h) {
        Context cx = getContext();
        for (EditText f : s.fields.values()) if (f.getParent() instanceof ViewGroup) ((ViewGroup) f.getParent()).removeView(f);
        s.root.removeAllViews(); s.sv = null; s.content = null;
        s.body = null; s.top = null; s.dock = null;
        NativeUi.N body = tree(o, "body"), top = tree(o, "top"), dock = tree(o, "dock");
        String bg = o.getString("bg");
        if (bg != null) s.root.setBackgroundColor(NativeUi.col(bg)); else s.root.setBackground(null);
        if (body != null) { s.body = kit(s.sid); s.body.set(body); }
        if (top != null) { s.top = kit(s.sid); s.top.set(top); }
        if (dock != null) { s.dock = kit(s.sid); s.dock.set(dock); }
        JSObject laid = laid(s, (float) w); // heights first: the pinned bar's room above the body
        if (s.scroll) {
            s.sv = new ScrollView(cx);
            s.sv.setVerticalScrollBarEnabled(false);
            s.sv.setOverScrollMode(View.OVER_SCROLL_NEVER);
            s.content = new FrameLayout(cx);
            if (s.body != null) {
                FrameLayout.LayoutParams lp = new FrameLayout.LayoutParams(ViewGroup.LayoutParams.MATCH_PARENT, ViewGroup.LayoutParams.WRAP_CONTENT);
                lp.topMargin = px(s.topH, dpr);
                lp.bottomMargin = px(s.dockB, dpr);
                // The sky is the screen's own background, as on the web: from the screen's top (behind the top bar), at least
                // the screen's height (fillViewport), scrolling with the body.
                try { JSONObject g = o.getJSONObject("grad"); ShapeDrawable sd = g == null ? null : gradient(g, dpr); if (sd != null) { s.content.setBackground(sd); s.sv.setFillViewport(true); } } catch (Exception ignored) { }
                s.content.addView(s.body, lp);
            }
            s.sv.addView(s.content, new FrameLayout.LayoutParams(ViewGroup.LayoutParams.MATCH_PARENT, ViewGroup.LayoutParams.WRAP_CONTENT));
            s.root.addView(s.sv, new FrameLayout.LayoutParams(ViewGroup.LayoutParams.MATCH_PARENT, ViewGroup.LayoutParams.MATCH_PARENT));
            s.sv.setOnScrollChangeListener((v, sx, sy, ox, oy) -> {
                long now = android.os.SystemClock.uptimeMillis();
                if (now - s.lastScroll < 90) { main.removeCallbacks(scrollTold(s)); main.postDelayed(scrollTold(s), 100); return; }
                s.lastScroll = now; tellScroll(s);
            });
        } else if (s.body != null) {
            s.root.addView(s.body, new FrameLayout.LayoutParams(ViewGroup.LayoutParams.MATCH_PARENT, ViewGroup.LayoutParams.WRAP_CONTENT));
        }
        if (s.top != null) { s.root.addView(s.top, new FrameLayout.LayoutParams(ViewGroup.LayoutParams.MATCH_PARENT, ViewGroup.LayoutParams.WRAP_CONTENT)); s.top.setZ(4); }
        if (s.dock != null) {
            FrameLayout.LayoutParams lp = new FrameLayout.LayoutParams(ViewGroup.LayoutParams.MATCH_PARENT, ViewGroup.LayoutParams.WRAP_CONTENT, android.view.Gravity.BOTTOM);
            lp.bottomMargin = px(s.dockB, dpr);
            s.root.addView(s.dock, lp); s.dock.setZ(5);
        }
        s.root.setTag(laid);
        ViewGroup host = s.content != null ? s.content : s.root;
        for (EditText f : s.fields.values()) host.addView(f);
    }
    private final Map<String, Runnable> told = new HashMap<>();
    private Runnable scrollTold(Surf s) {
        Runnable r = told.get(s.sid);
        if (r == null) { r = () -> tellScroll(s); told.put(s.sid, r); }
        return r;
    }
    private void tellScroll(Surf s) {
        if (s.sv == null) return;
        JSObject e = new JSObject(); e.put("sid", s.sid); e.put("a", ""); e.put("y", s.sv.getScrollY() / dpr);
        notifyListeners("scroll", e);
    }

    @PluginMethod public void show(PluginCall call) {
        AccessibilityManager am = (AccessibilityManager) getContext().getSystemService(Context.ACCESSIBILITY_SERVICE);
        if (am != null && am.isTouchExplorationEnabled()) { call.reject("screen reader"); return; }
        final String sid = call.getString("sid");
        if (sid == null) { call.reject("no sid"); return; }
        final float d = call.getFloat("dpr", 1f);
        final boolean r = Boolean.TRUE.equals(call.getBoolean("rtl", false));
        final JSObject o = call.getData();
        getActivity().runOnUiThread(() -> {
            try {
                WebView wv = web();
                if (wv == null || !(wv.getParent() instanceof ViewGroup)) { call.reject("no page"); return; }
                ViewGroup parent = (ViewGroup) wv.getParent();
                dpr = d; rtl = r;
                Surf s = surfs.get(sid);
                int keepY = -1;
                if (s == null) { s = new Surf(sid); s.root = new FrameLayout(getContext()); surfs.put(sid, s); }
                else if (s.sv != null) keepY = s.sv.getScrollY();
                boolean scrolls = o.optBoolean("scroll", false);
                s.doc = o.optBoolean("doc", true); /* false: it scrolls a box of its own, not the page */
                if (s.root.getParent() != parent || s.scroll != scrolls) {
                    if (s.root.getParent() instanceof ViewGroup) ((ViewGroup) s.root.getParent()).removeView(s.root);
                    // A whole screen lies right over the page, under the stage (its characters stand on it) and the
                    // mushaf; a bar or a card on top of everything.
                    // A sheet that scrolls a box of its own (doc false) stays a layer on top, over its dimmed backdrop.
                    if (scrolls && s.doc) { /* over the page and over the screens shown before it (a dialog over its screen), under the stage */
                        int at = parent.indexOfChild(wv) + 1;
                        while (at < parent.getChildCount() && isScrollRoot(parent.getChildAt(at))) at++;
                        parent.addView(s.root, at);
                    } else parent.addView(s.root);
                }
                double x = o.optDouble("x", 0), y = o.optDouble("y", 0), w = o.optDouble("w", wv.getWidth() / dpr), h0 = o.optDouble("h", 0), h = h0 > 0 ? h0 : wv.getHeight() / dpr; // 0 = the whole page (a screen)
                s.scroll = scrolls; s.h = (float) h; s.dockB = (float) o.optDouble("dockB", 0);
                s.root.setZ(scrolls && s.doc ? 0 : (float) o.optDouble("z", 2)); s.root.setAlpha((float) o.optDouble("op", 1)); s.root.setVisibility(View.VISIBLE);
                s.root.setTranslationX(0); s.root.setTranslationY(0);
                place(s, x, y, w, h, wv);
                build(s, o, w, h);
                final Surf fs = s;
                final int at = o.has("at") ? px(o.optDouble("at", 0), dpr) : keepY;
                if (fs.sv != null && at > 0) fs.sv.post(() -> fs.sv.scrollTo(0, at));
                call.resolve((JSObject) s.root.getTag());
            } catch (Exception e) { call.reject(String.valueOf(e)); }
        });
    }

    @PluginMethod public void update(PluginCall call) {
        final String sid = call.getString("sid");
        final JSObject o = call.getData();
        final int slide = o.optInt("slide", 0);
        getActivity().runOnUiThread(() -> {
            Surf s = surfs.get(sid);
            WebView wv = web();
            if (s == null || wv == null) { call.reject("not shown"); return; }
            double w = o.optDouble("w", s.root.getWidth() / dpr);
            if (o.has("h") || o.has("w")) { // a bar whose content grew (or shrank) takes its new size
                if (o.has("h") && o.optDouble("h", 0) > 0) s.h = (float) o.optDouble("h", s.h); // 0 = a screen keeps the page's height
                ViewGroup.LayoutParams rp = s.root.getLayoutParams();
                if (rp != null && (rp.width != px(w, dpr) || rp.height != px(s.h, dpr))) { rp.width = px(w, dpr); rp.height = px(s.h, dpr); s.root.setLayoutParams(rp); }
            }
            NativeUi.KitView old = s.body;
            ViewGroup holder = old != null && old.getParent() instanceof ViewGroup ? (ViewGroup) old.getParent() : null;
            NativeUi.N body = tree(o, "body"), top = tree(o, "top"), dock = tree(o, "dock");
            if (slide != 0 && old != null && holder != null && body != null) {
                // The next card comes in from the end side (start side for -1) while the old one leaves.
                NativeUi.KitView next = kit(sid); next.set(body);
                s.body = next;
                if (top != null && s.top != null) s.top.set(top);
                if (dock != null && s.dock != null) s.dock.set(dock);
                JSObject laid = laid(s, (float) w);
                // The new card sits under the new top: a step whose top grew or shrank (the onboarding's question screens
                // pin the character and its bubble in the top) must not keep the old card's margin, or it is drawn under
                // the top while its places (the character's) are told for where it should be.
                ViewGroup.LayoutParams olp = old.getLayoutParams();
                ViewGroup.LayoutParams nlp = olp;
                if (olp instanceof FrameLayout.LayoutParams) {
                    FrameLayout.LayoutParams f0 = (FrameLayout.LayoutParams) olp, f1 = new FrameLayout.LayoutParams(f0);
                    if (s.scroll) f1.topMargin = px(s.topH, dpr);
                    nlp = f1;
                }
                holder.addView(next, nlp);
                if (s.sv != null) s.sv.scrollTo(0, 0);
                float dist = (float) w * dpr * (rtl ? -1 : 1) * slide;
                next.setTranslationX(dist);
                next.animate().translationX(0).setDuration(320).setInterpolator(EASE).start();
                old.animate().translationX(-dist).alpha(0f).setDuration(320).setInterpolator(EASE).setListener(new AnimatorListenerAdapter() {
                    @Override public void onAnimationEnd(Animator a) { holder.removeView(old); }
                }).start();
                call.resolve(laid);
                return;
            }
            if (body != null && s.body != null) s.body.set(body);
            if (top != null && s.top != null) s.top.set(top);
            if (dock != null && s.dock != null) s.dock.set(dock);
            boolean needBuild = (body != null && s.body == null) || (top != null && s.top == null) || (dock != null && s.dock == null);
            if (needBuild) { int y = s.sv == null ? 0 : s.sv.getScrollY(); build(s, o, w, s.h); final Surf fs = s; if (fs.sv != null) fs.sv.post(() -> fs.sv.scrollTo(0, y)); call.resolve((JSObject) s.root.getTag()); return; }
            JSObject laid = laid(s, (float) w);
            if (s.body != null && s.body.getLayoutParams() instanceof FrameLayout.LayoutParams && s.scroll) {
                FrameLayout.LayoutParams lp = (FrameLayout.LayoutParams) s.body.getLayoutParams();
                lp.topMargin = px(s.topH, dpr); s.body.setLayoutParams(lp);
            }
            call.resolve(laid);
        });
    }

    @PluginMethod public void move(PluginCall call) {
        final String sid = call.getString("sid");
        final JSObject o = call.getData();
        getActivity().runOnUiThread(() -> {
            Surf s = surfs.get(sid); WebView wv = web();
            if (s == null || wv == null) { call.reject("not shown"); return; }
            int ms = o.optInt("ms", 0);
            // ease: "css" = the web's own `ease` curve (bars that slide as the page's did), else the kit's soft overshoot
            android.view.ViewPropertyAnimator a = s.root.animate().setDuration(Math.max(0, ms)).setInterpolator("css".equals(o.optString("ease")) ? CSS_EASE : EASE);
            if (o.has("x")) a.x(wv.getLeft() + px(o.optDouble("x", 0), dpr));
            if (o.has("y")) a.y(wv.getTop() + px(o.optDouble("y", 0), dpr));
            if (o.has("op")) a.alpha((float) o.optDouble("op", 1));
            a.start();
            call.resolve();
        });
    }

    @PluginMethod public void hide(PluginCall call) {
        final String sid = call.getString("sid");
        getActivity().runOnUiThread(() -> {
            Surf s = surfs.get(sid);
            JSObject r = new JSObject(); r.put("y", s == null || s.sv == null ? 0 : s.sv.getScrollY() / dpr);
            if (s != null) s.root.setVisibility(View.GONE);
            call.resolve(r);
        });
    }

    /**
     * A real text field over a box of a surface (`x`, `y`, `w`, `h`: CSS px of the surface's body, as `laid` tells
     * them), scrolling with it. Each edit is told as `field` {sid, fid, value, submit}; Enter sends submit true.
     */
    @PluginMethod public void field(PluginCall call) {
        final String sid = call.getString("sid"), fid = call.getString("fid");
        final JSObject o = call.getData();
        getActivity().runOnUiThread(() -> {
            Surf s = surfs.get(sid);
            if (s == null || fid == null) { call.reject("no surface"); return; }
            EditText f = s.fields.get(fid);
            boolean fresh = f == null;
            if (fresh) {
                f = new EditText(getContext());
                f.setBackground(null); f.setSingleLine(true); f.setPadding(0, 0, 0, 0);
                f.setGravity(android.view.Gravity.CENTER_VERTICAL | android.view.Gravity.START);
                final EditText ff = f;
                f.addTextChangedListener(new TextWatcher() {
                    public void beforeTextChanged(CharSequence a, int b, int c, int d) { }
                    public void onTextChanged(CharSequence a, int b, int c, int d) { }
                    public void afterTextChanged(Editable e) { if (!Boolean.TRUE.equals(ff.getTag())) tellField(sid, fid, e.toString(), false); }
                });
                f.setOnEditorActionListener((v, id, ev) -> { tellField(sid, fid, ff.getText().toString(), true); return false; });
                s.fields.put(fid, f);
                ViewGroup host = s.content != null ? s.content : s.root;
                host.addView(f);
            }
            boolean num = o.optBoolean("num", false), email = o.optBoolean("email", false);
            int lines = o.optInt("lines", 1);
            f.setSingleLine(lines <= 1);
            if (lines > 1) { f.setMaxLines(Integer.MAX_VALUE); f.setGravity(android.view.Gravity.TOP | android.view.Gravity.START); }
            else f.setGravity(android.view.Gravity.CENTER_VERTICAL | android.view.Gravity.START);
            f.setInputType(num ? InputType.TYPE_CLASS_NUMBER
                : email ? InputType.TYPE_CLASS_TEXT | InputType.TYPE_TEXT_VARIATION_EMAIL_ADDRESS
                : InputType.TYPE_CLASS_TEXT | InputType.TYPE_TEXT_FLAG_CAP_SENTENCES | (lines > 1 ? InputType.TYPE_TEXT_FLAG_MULTI_LINE : 0));
            String enter = o.optString("enter", "done");
            f.setImeOptions(("search".equals(enter) ? EditorInfo.IME_ACTION_SEARCH : "go".equals(enter) ? EditorInfo.IME_ACTION_GO : EditorInfo.IME_ACTION_DONE) | EditorInfo.IME_FLAG_NO_EXTRACT_UI);
            f.setTextSize(android.util.TypedValue.COMPLEX_UNIT_PX, (float) o.optDouble("z", 16) * dpr);
            f.setTextColor(NativeUi.col(o.optString("c", "#ff1f2a37")));
            f.setHintTextColor(NativeUi.col(o.optString("hc", "#ff8a8f98")));
            f.setHint(o.optString("hint", ""));
            f.setTextDirection(o.has("rtl") ? (o.optBoolean("rtl") ? View.TEXT_DIRECTION_RTL : View.TEXT_DIRECTION_LTR) : View.TEXT_DIRECTION_FIRST_STRONG);
            try { NativeUi.N fn = new NativeUi.N(); fn.wt = 700; android.graphics.Typeface tf = NativeUi.face(fn); if (tf != null) f.setTypeface(tf); } catch (Throwable ignored) { }
            if (o.has("value") && !o.optString("value", "").equals(f.getText().toString())) {
                f.setTag(Boolean.TRUE); f.setText(o.optString("value", "")); f.setSelection(f.getText().length()); f.setTag(null);
            }
            FrameLayout.LayoutParams lp = new FrameLayout.LayoutParams(px(o.optDouble("w", 100), dpr), px(o.optDouble("h", 40), dpr));
            float bodyTop = 0; // `laid` already counts the pinned bar above a scrolling body
            lp.leftMargin = px(o.optDouble("x", 0), dpr); lp.topMargin = (int) (px(o.optDouble("y", 0), dpr) + bodyTop);
            f.setLayoutParams(lp); f.setZ(6);
            if (o.optBoolean("focus", false)) {
                final EditText ff = f;
                f.post(() -> { ff.requestFocus(); InputMethodManager im = (InputMethodManager) getContext().getSystemService(Context.INPUT_METHOD_SERVICE); if (im != null) im.showSoftInput(ff, InputMethodManager.SHOW_IMPLICIT); });
            }
            call.resolve();
        });
    }
    /**
     * A picture from the gallery (a screenshot for feedback): the system's own picker, then the picture shrunk to
     * `max` px (1600) on its long side as JPEG, told back as base64 (`b64`), or nothing when the person cancels.
     */
    @PluginMethod public void pickImage(PluginCall call) {
        android.content.Intent i = new android.content.Intent(android.content.Intent.ACTION_GET_CONTENT);
        i.setType("image/*"); i.addCategory(android.content.Intent.CATEGORY_OPENABLE);
        startActivityForResult(call, android.content.Intent.createChooser(i, null), "picked");
    }
    @ActivityCallback private void picked(PluginCall call, ActivityResult r) {
        if (call == null) return;
        android.net.Uri uri = r.getData() == null ? null : r.getData().getData();
        if (r.getResultCode() != android.app.Activity.RESULT_OK || uri == null) { call.resolve(new JSObject()); return; }
        final int max = call.getInt("max", 1600);
        new Thread(() -> {
            try (java.io.InputStream in = getContext().getContentResolver().openInputStream(uri)) {
                Bitmap b = android.graphics.BitmapFactory.decodeStream(in);
                if (b == null) { call.reject("no image"); return; }
                float k = Math.min(1f, max / (float) Math.max(b.getWidth(), b.getHeight()));
                if (k < 1f) b = Bitmap.createScaledBitmap(b, Math.round(b.getWidth() * k), Math.round(b.getHeight() * k), true);
                java.io.ByteArrayOutputStream out = new java.io.ByteArrayOutputStream();
                b.compress(Bitmap.CompressFormat.JPEG, 82, out);
                JSObject o = new JSObject();
                o.put("b64", android.util.Base64.encodeToString(out.toByteArray(), android.util.Base64.NO_WRAP));
                o.put("w", b.getWidth()); o.put("h", b.getHeight());
                call.resolve(o);
            } catch (Throwable e) { call.reject("no image"); }
        }).start();
    }
    @PluginMethod public void fieldGone(PluginCall call) {
        final String sid = call.getString("sid"), fid = call.getString("fid");
        getActivity().runOnUiThread(() -> {
            Surf s = surfs.get(sid);
            EditText f = s == null ? null : s.fields.remove(fid);
            if (f != null) {
                InputMethodManager im = (InputMethodManager) getContext().getSystemService(Context.INPUT_METHOD_SERVICE);
                if (im != null) im.hideSoftInputFromWindow(f.getWindowToken(), 0);
                if (f.getParent() instanceof ViewGroup) ((ViewGroup) f.getParent()).removeView(f);
            }
            call.resolve();
        });
    }
    private void tellField(String sid, String fid, String value, boolean submit) {
        JSObject e = new JSObject(); e.put("sid", sid); e.put("fid", fid); e.put("value", value); e.put("submit", submit);
        notifyListeners("field", e);
    }

    @PluginMethod public void gone(PluginCall call) {
        final String sid = call.getString("sid");
        getActivity().runOnUiThread(() -> {
            Surf s = surfs.remove(sid);
            if (s != null && s.root.getParent() instanceof ViewGroup) ((ViewGroup) s.root.getParent()).removeView(s.root);
            told.remove(sid);
            call.resolve();
        });
    }
}
