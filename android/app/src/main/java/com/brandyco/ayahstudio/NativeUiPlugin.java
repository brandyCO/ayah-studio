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

import com.getcapacitor.JSArray;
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
    /** Art by key, rasterised once by the page; held up to a memory budget (Sentry AYAH-STUDIO-P: the phone killed the
     *  app for memory while it was on screen). */
    static final ArtCache arts = new ArtCache();

    /** Pictures in memory, least recently drawn first. Past the budget, pictures also kept on disk (`disk`) and not drawn
     *  for a few seconds are let go of: a drawing that misses one decodes it again from the file (`loadArt`). A picture
     *  with no file is never let go of here (nothing could bring it back), nor one drawn in the last seconds (a screen
     *  holding more than the budget would otherwise decode and drop its own pictures in turn). Bitmaps are never recycled:
     *  a view may still be drawing one; dropping the reference is enough. */
    static final class ArtCache {
        private static final class E { final Bitmap b; final int bytes; long used; E(Bitmap b) { this.b = b; bytes = b.getAllocationByteCount(); used = android.os.SystemClock.uptimeMillis(); } }
        private final LinkedHashMap<String, E> m = new LinkedHashMap<>(64, 0.75f, true);
        private long bytes, budget = 48L << 20;
        void budget(long b) { synchronized (this) { budget = b; trimTo(b, 4000); } }
        Bitmap get(String k) { synchronized (this) { E e = m.get(k); if (e == null) return null; e.used = android.os.SystemClock.uptimeMillis(); return e.b; } }
        boolean containsKey(String k) { synchronized (this) { return m.containsKey(k); } }
        void put(String k, Bitmap b) { synchronized (this) { E o = m.put(k, new E(b)); if (o != null) bytes -= o.bytes; bytes += b.getAllocationByteCount(); trimTo(budget, 4000); } }
        void remove(String k) { synchronized (this) { E o = m.remove(k); if (o != null) bytes -= o.bytes; } }
        long bytes() { synchronized (this) { return bytes; } }
        /** Lets go of kept-on-disk pictures not drawn for `idle` ms, oldest first, until at most `to` bytes are held. */
        void trimTo(long to, long idle) {
            synchronized (this) {
                if (bytes <= to) return;
                long now = android.os.SystemClock.uptimeMillis();
                for (java.util.Iterator<Map.Entry<String, E>> it = m.entrySet().iterator(); it.hasNext() && bytes > to; ) {
                    Map.Entry<String, E> x = it.next();
                    if (now - x.getValue().used < idle || !disk.containsKey(x.getKey())) continue;
                    bytes -= x.getValue().bytes; it.remove();
                }
            }
        }
    }

    /** The phone asks for memory back (AppActivity.onTrimMemory): pictures go down to what is on screen, and the page is
     *  told (`trim`), so it lets go of the screens it keeps hidden. */
    static void trim(int level) {
        if (level >= android.content.ComponentCallbacks2.TRIM_MEMORY_UI_HIDDEN) arts.trimTo(0, 0);
        else if (level >= android.content.ComponentCallbacks2.TRIM_MEMORY_RUNNING_LOW) arts.trimTo(0, 3000);
        else arts.trimTo(arts.budget / 2, 3000);
        NativeUiPlugin me = self;
        if (me != null && level >= android.content.ComponentCallbacks2.TRIM_MEMORY_RUNNING_LOW) { JSObject e = new JSObject(); e.put("level", level); me.notifyListeners("trim", e); }
    }

    private final Handler main = new Handler(Looper.getMainLooper());
    private final Map<String, Surf> surfs = new LinkedHashMap<>();
    private volatile float dpr = 1f; private volatile boolean rtl;
    /** Every call that changes the screens goes through one line (`onUi`): a tree is parsed and laid out here, off the
     *  main thread, so a native animation never waits behind a new tree (the main thread only swaps it in), and the
     *  calls still reach the main thread in the order the page made them. */
    private final java.util.concurrent.ExecutorService kitQ = java.util.concurrent.Executors.newSingleThreadExecutor(r -> { Thread t = new Thread(r, "kit-layout"); t.setPriority(Thread.NORM_PRIORITY - 1); return t; });
    /** Width (CSS px) each surface was last laid out at, for laying its next tree out ahead. */
    private final Map<String, Float> widths = new ConcurrentHashMap<>();
    private void onUi(Runnable r) { kitQ.execute(() -> main.post(r)); }
    private static final PathInterpolator EASE = new PathInterpolator(0.2f, 0.9f, 0.25f, 1.06f);
    private static final PathInterpolator CSS_EASE = new PathInterpolator(0.25f, 0.1f, 0.25f, 1f);

    private final class Surf {
        final String sid; FrameLayout root; ScrollView sv; FrameLayout content;
        NativeUi.KitView body, top, dock; float topH, dockB, h; boolean scroll, doc = true; long lastScroll;
        android.animation.ValueAnimator scrollAnim; // a scroll the app asked for (move sy): a finger stops it
        final Map<String, EditText> fields = new HashMap<>();
        Surf(String sid) { this.sid = sid; }
    }

    @Override public void load() {
        self = this;
        // A sixth of what the phone lets the app hold (its large heap), between 24 and 64 MB: ~43 MB on a 256 MB phone.
        try {
            android.app.ActivityManager am = (android.app.ActivityManager) getContext().getSystemService(Context.ACTIVITY_SERVICE);
            int mb = am.isLowRamDevice() ? 96 : am.getLargeMemoryClass();
            arts.budget(Math.max(24L, Math.min(64L, mb / 6)) << 20);
        } catch (Throwable ignored) { }
    }

    /** The app's night mode changed while it runs (Settings → Appearance, or the phone's own mode with "system"): the
     *  web view keeps the prefers-color-scheme it was made with, so the page is told (src/scheme.ts forceScheme). */
    @Override protected void handleOnConfigurationChanged(android.content.res.Configuration c) {
        super.handleOnConfigurationChanged(c);
        // From the app's own mode, not `c`: with dark or light chosen, the phone's own switch still arrives here first.
        boolean night = appNight();
        // the window behind the page: SystemBars (told first) has just set it to the splash colour
        if (getActivity() instanceof AppActivity) ((AppActivity) getActivity()).nightInPlace(night);
        JSObject e = new JSObject(); e.put("night", night);
        notifyListeners("night", e);
    }
    /** The scheme the app is in (or about to be in): its chosen mode, the phone's own with "system". */
    private boolean appNight() {
        String m = getContext().getSharedPreferences("appearance", android.content.Context.MODE_PRIVATE).getString("mode", "system");
        return m.equals("dark") || (!m.equals("light") && AppActivity.isNight(android.content.res.Resources.getSystem()));
    }

    /** Settings → Appearance: "dark" (new installs), "light" or "system"; read back with no mode. */
    @PluginMethod public void appearance(PluginCall call) {
        android.content.SharedPreferences p = getContext().getSharedPreferences("appearance", android.content.Context.MODE_PRIVATE);
        String m = call.getString("mode");
        if (m != null && (m.equals("dark") || m.equals("light") || m.equals("system")) && !m.equals(p.getString("mode", null))) {
            p.edit().putString("mode", m).commit();
            main.post(() -> {
                android.app.Activity a = getActivity();
                // AppCompat switches the night mode in place (the activity handles uiMode: its resources change and
                // onConfigurationChanged runs, which tells the page below). Making the activity again (as before)
                // started the whole app again: a blank cream / black page for seconds, a phone busy for a minute at 6x
                // (QA run 203). The page now changes its own scheme (src/scheme.ts); only the window is set here.
                AppActivity.applyAppearance(getContext());
                if (a instanceof AppActivity) ((AppActivity) a).nightInPlace(appNight());
            });
        }
        // Kit text size: the page asks for its scale (1–1.3×, from the phone's text size and Easy mode) before any screen
        // it lays out with it; trees parsed after this call use it (calls run in order, update parses after).
        Double ts = call.getDouble("ts");
        if (ts != null && ts > 0) NativeUi.TS = (float) Math.max(1, Math.min(1.3, ts));
        JSObject r = new JSObject(); r.put("mode", p.getString("mode", "system"));
        r.put("night", appNight()); // the page tells its style sheets (src/scheme.ts)
        r.put("fontScale", getContext().getResources().getConfiguration().fontScale); r.put("ts", NativeUi.TS);
        call.resolve(r);
    }

    /**
     * A shared-element move between two kit screens (path coin → lesson → reward): the node `from.id` of surface
     * `from.sid` is drawn into a picture, which springs to where node `to.id` of surface `to.sid` is laid (scaling to
     * its size) while that node waits unseen, then hands over. Call it right before showing / updating the screen that
     * holds `to`; it waits up to ~0.5 s for that screen to be laid. Never fails the call: no move is just no move.
     */
    @PluginMethod public void hero(PluginCall call) {
        final JSObject f = call.getObject("from"), t = call.getObject("to");
        final int ms = call.getInt("ms", 420);
        if (f == null || t == null) { call.resolve(); return; }
        onUi(() -> {
            try {
                android.app.Activity act = getActivity();
                NativeUi.KitView fk = kitWith(surfs.get(f.getString("sid")), f.getString("id"));
                if (act == null || fk == null) { call.resolve(); return; }
                float[] r = fk.placeOf(f.getString("id"));
                int[] at = new int[2]; fk.getLocationInWindow(at);
                final ViewGroup decor = (ViewGroup) act.getWindow().getDecorView();
                final android.widget.ImageView iv = new android.widget.ImageView(getContext());
                iv.setImageBitmap(fk.snap(r));
                final float sx = at[0] + r[0] * dpr, sy = at[1] + r[1] * dpr, sw = r[2] * dpr, sh = r[3] * dpr;
                // Pinned to the window's own corner, and put in place again once laid: the window keeps room for the status bar
                // (its padding), so set only before that the picture waited a status bar too low, seen twice under itself.
                decor.addView(iv, new FrameLayout.LayoutParams(Math.max(1, Math.round(sw)), Math.max(1, Math.round(sh)), android.view.Gravity.TOP | android.view.Gravity.LEFT));
                iv.setX(sx); iv.setY(sy); iv.setPivotX(0); iv.setPivotY(0); iv.setZ(1000);
                iv.addOnLayoutChangeListener(new View.OnLayoutChangeListener() {
                    @Override public void onLayoutChange(View v, int l, int tp, int r2, int b, int ol, int ot, int or, int ob) { v.removeOnLayoutChangeListener(this); v.setX(sx); v.setY(sy); }
                });
                fly(iv, decor, t.getString("sid"), t.getString("id"), sw, sh, ms, 0);
            } catch (Throwable e) { android.util.Log.w("NativeUi", "hero", e); }
            call.resolve();
        });
    }
    private NativeUi.KitView kitWith(Surf s, String id) {
        if (s == null || id == null) return null;
        for (NativeUi.KitView k : new NativeUi.KitView[] { s.body, s.top, s.dock }) if (k != null && k.placeOf(id) != null) return k;
        return null;
    }
    private void fly(android.widget.ImageView iv, ViewGroup decor, String sid, String id, float sw, float sh, int ms, int tries) {
        NativeUi.KitView tk = kitWith(surfs.get(sid), id);
        if (tk == null || !tk.isLaidOut()) {
            if (tries < 30) { main.postDelayed(() -> fly(iv, decor, sid, id, sw, sh, ms, tries + 1), 16); return; }
            iv.animate().alpha(0).setDuration(120).withEndAction(() -> decor.removeView(iv)).start(); return;
        }
        float[] r = tk.placeOf(id);
        int[] at = new int[2]; tk.getLocationInWindow(at);
        // Never stretched (QA run 149: a round coin landed as a flat full-width oval): the picture keeps its shape, fitted
        // inside the target's box and centred, and fades into it over the second half while the target shows.
        final float tw = r[2] * dpr, th = r[3] * dpr, k = Math.min(tw / sw, th / sh);
        final int dur = Math.max(120, ms);
        tk.hideId = id; tk.invalidate();
        iv.animate().x(at[0] + r[0] * dpr + (tw - sw * k) / 2).y(at[1] + r[1] * dpr + (th - sh * k) / 2).scaleX(k).scaleY(k)
            .setDuration(dur).setInterpolator(EASE).start();
        main.postDelayed(() -> { if (id.equals(tk.hideId)) { tk.hideId = null; tk.invalidate(); } }, dur / 2);
        android.animation.ObjectAnimator fade = android.animation.ObjectAnimator.ofFloat(iv, View.ALPHA, 1f, 0f);
        fade.setStartDelay(dur / 2); fade.setDuration(dur / 2 + 90);
        fade.addListener(new AnimatorListenerAdapter() { @Override public void onAnimationEnd(Animator a) { decor.removeView(iv); } });
        fade.start();
    }


    /** How far the shown scrolling surface is scrolled (px), or -1 when none is. */
    /** The scroll of the screen on top (a page over a screen: the page's), which the stage's characters move with. The
     *  first one found was often the screen under a page (Marwan 2026-12-08: the rival page's characters sat under their
     *  circles, by the scroll of Goals beneath). */
    int scrolled() {
        Surf top = null; int best = -1;
        for (Surf s : surfs.values()) {
            if (!(s.scroll && s.doc && s.sv != null && s.root.getVisibility() == View.VISIBLE && s.root.getParent() instanceof ViewGroup)) continue;
            int i = ((ViewGroup) s.root.getParent()).indexOfChild(s.root);
            if (i >= best) { best = i; top = s; }
        }
        return top == null ? -1 : top.sv.getScrollY();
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

    /** Pictures no longer wanted let go of (the room's try-on pictures once the decorate sheet closes): memory only. */
    /** Text onto the clipboard: a tap on a kit screen is not a tap on the page, so the page's clipboard refuses it (QA 8 Dec:
     *  the hadith page's Copy did nothing). */
    @PluginMethod public void clip(PluginCall call) {
        final String text = call.getString("text", "");
        getActivity().runOnUiThread(() -> {
            try {
                android.content.ClipboardManager cm = (android.content.ClipboardManager) getContext().getSystemService(Context.CLIPBOARD_SERVICE);
                if (cm == null) { call.reject("no clipboard"); return; }
                cm.setPrimaryClip(android.content.ClipData.newPlainText("Monaya", text));
                call.resolve();
            } catch (Exception e) { call.reject(String.valueOf(e)); }
        });
    }

    @PluginMethod public void drop(PluginCall call) {
        JSONArray ks = call.getArray("keys");
        if (ks != null) for (int i = 0; i < ks.length(); i++) { String k = ks.optString(i, null); if (k != null) arts.remove(k); }
        call.resolve();
    }

    // Pictures kept across app starts (Marwan 2026-12-07: "everything from the phone's memory, like Duolingo"): each art is
    // also written to files/ui-art (its key in index.txt), and `kept` loads them back for the same build, language and
    // pixel ratio (`tag`), so a screen after a fresh start needs no picture drawn again.
    private static final Object keepLock = new Object();
    static final Map<String, String> disk = new ConcurrentHashMap<>();
    private static final java.util.Set<String> loading = java.util.Collections.newSetFromMap(new ConcurrentHashMap<>());
    /** A kept picture asked for by a drawing: decoded off the main thread, then the screens draw again. */
    static void loadArt(String key) {
        final String path = disk.get(key);
        if (path == null || !loading.add(key)) return;
        new Thread(() -> {
            try { Bitmap b = android.graphics.BitmapFactory.decodeFile(path); if (b != null) { arts.put(key, b); NativeUiPlugin me = self; if (me != null) me.refresh(); } else disk.remove(key); }
            catch (Throwable e) { disk.remove(key); } finally { loading.remove(key); }
        }).start();
    }
    private java.io.File artDir() { java.io.File d = new java.io.File(getContext().getFilesDir(), "ui-art"); d.mkdirs(); return d; }
    private static String hash(String k) {
        try { byte[] h = java.security.MessageDigest.getInstance("SHA-1").digest(k.getBytes("UTF-8")); StringBuilder b = new StringBuilder(); for (byte x : h) b.append(String.format("%02x", x)); return b.toString(); }
        catch (Exception e) { return Integer.toHexString(k.hashCode()); }
    }
    private void keep(String key, String png) {
        if (key.indexOf('\n') >= 0 || key.indexOf('\t') >= 0) return;
        synchronized (keepLock) {
            try {
                java.io.File d = artDir(), f = new java.io.File(d, hash(key) + ".png");
                if (f.exists()) { disk.put(key, f.getPath()); return; }
                long size = 0; java.io.File[] all = d.listFiles(); if (all != null) for (java.io.File x : all) size += x.length();
                if (size > 60L << 20) return; // ~120 MB at most; a new build starts it again
                try (java.io.FileOutputStream o = new java.io.FileOutputStream(f)) { o.write(android.util.Base64.decode(png, android.util.Base64.DEFAULT)); }
                try (java.io.FileWriter w = new java.io.FileWriter(new java.io.File(d, "index.txt"), true)) { w.write(hash(key) + "\t" + key + "\n"); }
                disk.put(key, f.getPath()); // now it can be let go of from memory and decoded again when drawn
            } catch (Throwable e) { /* kept next time */ }
        }
    }
    private static String readText(java.io.File f) throws java.io.IOException {
        try (java.io.FileInputStream in = new java.io.FileInputStream(f)) {
            java.io.ByteArrayOutputStream o = new java.io.ByteArrayOutputStream(); byte[] b = new byte[8192]; int n;
            while ((n = in.read(b)) > 0) o.write(b, 0, n);
            return o.toString("UTF-8");
        }
    }
    @PluginMethod public void kept(PluginCall call) {
        final String tag = call.getString("tag", "");
        new Thread(() -> {
            JSONArray keys = new JSONArray();
            try {
                synchronized (keepLock) {
                    java.io.File d = artDir(), t = new java.io.File(d, "tag.txt"), ix = new java.io.File(d, "index.txt");
                    String was = t.exists() ? readText(t).trim() : "";
                    if (!tag.equals(was)) {
                        java.io.File[] all = d.listFiles(); if (all != null) for (java.io.File x : all) x.delete();
                        try (java.io.FileOutputStream o = new java.io.FileOutputStream(t)) { o.write(tag.getBytes("UTF-8")); }
                    } else if (ix.exists()) {
                        for (String line : readText(ix).split("\n")) {
                            int i = line.indexOf('\t'); if (i <= 0) continue;
                            String h = line.substring(0, i), key = line.substring(i + 1);
                            if (arts.containsKey(key)) { keys.put(key); continue; }
                            java.io.File f = new java.io.File(d, h + ".png");
                            if (!f.exists()) continue;
                            disk.put(key, f.getPath()); keys.put(key); // decoded when first drawn (loadArt())
                        }
                    }
                }
            } catch (Throwable e) { /* nothing kept */ }
            JSObject r = new JSObject(); r.put("keys", keys); call.resolve(r);
        }).start();
    }
    /** Art that arrived after a tree was drawn: drawn again. */
    private void refresh() { main.post(() -> { for (Surf s : surfs.values()) for (View v : new View[] { s.body, s.top, s.dock }) if (v != null) v.invalidate(); }); }

    private NativeUi.KitView kit(String sid) {
        NativeUi.KitView v = new NativeUi.KitView(getContext(), dpr, rtl, (a, hold) -> {
            JSObject e = new JSObject(); e.put("sid", sid); e.put("a", a); e.put("tap", a);
            Surf s = surfs.get(sid); e.put("y", s != null && s.sv != null ? s.sv.getScrollY() / dpr : 0);
            notifyListeners(hold ? "hold" : "tap", e);
        });
        // a stroke written on a pad (`tr`): its points, 0–1 across and down the pad, x then y
        v.onTrace((id, pts) -> {
            JSObject e = new JSObject(); e.put("sid", sid); e.put("tr", id);
            JSArray a = new JSArray(); for (float f : pts) a.put(Double.valueOf(Math.round(f * 1000) / 1000.0)); // put(Object): put(double) throws JSONException
            e.put("pts", a);
            notifyListeners("trace", e);
        });
        return v;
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
        widths.put(s.sid, w);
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
            final Surf ss = s;
            s.sv.setOnTouchListener((v, ev) -> { if (ev.getActionMasked() == android.view.MotionEvent.ACTION_DOWN && ss.scrollAnim != null) ss.scrollAnim.cancel(); return false; });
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
        // TalkBack reads the kit's own views (NativeUi's AccessibilityNodeProvider), so a screen reader no longer sends a screen
        // back to the page (there is no page screen behind the phone's any more: it showed nothing).
        final String sid = call.getString("sid");
        if (sid == null) { call.reject("no sid"); return; }
        final float d = call.getFloat("dpr", 1f);
        final boolean r = Boolean.TRUE.equals(call.getBoolean("rtl", false));
        final JSObject o = call.getData();
        onUi(() -> {
            try {
                WebView wv = web();
                if (wv == null || !(wv.getParent() instanceof ViewGroup)) { call.reject("no page"); return; }
                ViewGroup parent = (ViewGroup) wv.getParent();
                // `keep`: a tab screen put away (hide) comes back as the phone still holds it, nothing sent or laid out
                // again: a tab opened twice shows in the first frame (QA 12 Dec). The page then sends what changed.
                if (o.optBoolean("keep", false)) {
                    Surf k = surfs.get(sid);
                    if (k == null || k.root.getParent() != parent || k.root.getTag() == null) { call.reject("not kept"); return; }
                    if (k.scroll && k.doc) { // back above the screens shown since (the stage follows the topmost one)
                        final int y = k.sv == null ? 0 : k.sv.getScrollY();
                        parent.removeView(k.root);
                        int at = parent.indexOfChild(wv) + 1;
                        for (int i = parent.getChildCount() - 1; i >= at; i--) if (isScrollRoot(parent.getChildAt(i))) { at = i + 1; break; }
                        parent.addView(k.root, at);
                        final Surf fk = k;
                        if (fk.sv != null && y > 0) fk.sv.post(() -> fk.sv.scrollTo(0, y));
                    }
                    k.root.animate().cancel();
                    k.root.setAlpha(1f); k.root.setTranslationX(0); k.root.setTranslationY(0); k.root.setVisibility(View.VISIBLE);
                    Float kw = widths.get(sid);
                    call.resolve(laid(k, kw != null && kw > 0 ? kw : wv.getWidth() / dpr));
                    return;
                }
                dpr = d; rtl = r;
                Surf s = surfs.get(sid);
                int keepY = -1;
                if (s == null) { s = new Surf(sid); s.root = new ClearRoot(getContext()); surfs.put(sid, s); }
                else if (s.sv != null) keepY = s.sv.getScrollY();
                boolean scrolls = o.optBoolean("scroll", false);
                s.doc = o.optBoolean("doc", true); /* false: it scrolls a box of its own, not the page */
                if (s.root.getParent() != parent || s.scroll != scrolls) {
                    if (s.root.getParent() instanceof ViewGroup) ((ViewGroup) s.root.getParent()).removeView(s.root);
                    // A whole screen lies right over the page, under the stage (its characters stand on it) and the
                    // mushaf; a bar or a card on top of everything.
                    // A sheet that scrolls a box of its own (doc false) stays a layer on top, over its dimmed backdrop.
                    if (scrolls && s.doc) { /* over the page and over the screens shown before it (a dialog over its screen), under the stage */
                        // Right above the last screen shown (as the iPhone does), not after the first run of them: a view
                        // between two screens put a page under the screen it opened over, and the stage followed that
                        // screen's scroll (QA 8 Dec: the rival page's circles empty when opened from a scrolled Goals).
                        int at = parent.indexOfChild(wv) + 1;
                        for (int i = parent.getChildCount() - 1; i >= at; i--) if (isScrollRoot(parent.getChildAt(i))) { at = i + 1; break; }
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
        final boolean depth = o.optBoolean("depth", false);
        kitQ.execute(() -> {
            // parsed and laid out here, at the width the surface had (or is given), so the main thread only swaps it in
            final NativeUi.N body = tree(o, "body"), top = tree(o, "top"), dock = tree(o, "dock");
            Float w0 = o.has("w") ? Float.valueOf((float) o.optDouble("w", 0)) : widths.get(sid);
            final float pd = dpr; final boolean pr = rtl;
            NativeUi.Pre pb = null, pt = null, pk = null;
            if (w0 != null && w0 > 0) {
                try { pb = body == null ? null : NativeUi.prelay(body, w0, pd, pr); pt = top == null ? null : NativeUi.prelay(top, w0, pd, pr); pk = dock == null ? null : NativeUi.prelay(dock, w0, pd, pr); }
                catch (Throwable e) { pb = pt = pk = null; } // laid out on the main thread instead, as before
            }
            final NativeUi.Pre fb = pb, ft = pt, fk = pk;
            main.post(() -> applyUpdate(call, sid, o, slide, depth, body, top, dock, fb, ft, fk));
        });
    }

    private void applyUpdate(PluginCall call, String sid, JSObject o, int slide, boolean depth, NativeUi.N body, NativeUi.N top, NativeUi.N dock, NativeUi.Pre pb, NativeUi.Pre pt, NativeUi.Pre pk) {
        {
            Surf s = surfs.get(sid);
            WebView wv = web();
            if (s == null || wv == null) { call.reject("not shown"); return; }
            double w = o.optDouble("w", s.root.getWidth() / dpr);
            if (o.has("h") || o.has("w")) { // a bar whose content grew (or shrank) takes its new size
                if (o.has("h") && o.optDouble("h", 0) > 0) s.h = (float) o.optDouble("h", s.h); // 0 = a screen keeps the page's height
                ViewGroup.LayoutParams rp = s.root.getLayoutParams();
                if (rp != null && (rp.width != px(w, dpr) || rp.height != px(s.h, dpr))) { rp.width = px(w, dpr); rp.height = px(s.h, dpr); s.root.setLayoutParams(rp); }
            }
            // The dock's room can change while shown (the player bar came up or went, QA gate 2026-12-07: the course
            // path's tour card stayed under it): read on every update, not only on show.
            if (o.has("dockB")) {
                float nb = (float) o.optDouble("dockB", s.dockB);
                if (nb != s.dockB) {
                    s.dockB = nb;
                    if (s.dock != null && s.dock.getLayoutParams() instanceof FrameLayout.LayoutParams) {
                        FrameLayout.LayoutParams lp = (FrameLayout.LayoutParams) s.dock.getLayoutParams(); lp.bottomMargin = px(nb, dpr); s.dock.setLayoutParams(lp);
                    }
                    if (s.scroll && s.body != null && s.body.getLayoutParams() instanceof FrameLayout.LayoutParams) {
                        FrameLayout.LayoutParams lp = (FrameLayout.LayoutParams) s.body.getLayoutParams(); lp.bottomMargin = px(nb, dpr); s.body.setLayoutParams(lp);
                    }
                }
            }
            NativeUi.KitView old = s.body;
            ViewGroup holder = old != null && old.getParent() instanceof ViewGroup ? (ViewGroup) old.getParent() : null;
            if (slide != 0 && old != null && holder != null && body != null) {
                // The next card comes in from the end side (start side for -1) while the old one leaves.
                NativeUi.KitView next = kit(sid); if (pb != null) next.set(pb); else next.set(body);
                s.body = next;
                if (top != null && s.top != null) { if (pt != null) s.top.set(pt); else s.top.set(top); }
                if (dock != null && s.dock != null) { if (pk != null) s.dock.set(pk); else s.dock.set(dock); }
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
                // depth: the new step glides over the old one, which falls back a third of the way, shrinks and fades (a stack
                // of full-screen steps); both on the render thread, so the motion holds 60 fps while the new step settles.
                next.animate().translationX(0).setDuration(depth ? 380 : 320).setInterpolator(EASE).withLayer().start();
                if (depth) { old.setPivotX(old.getWidth() / 2f); old.setPivotY(Math.min(old.getHeight(), s.h * dpr) / 2f); next.setElevation(2 * dpr); }
                // depth: the old step is gone from sight early (fades in .18 s) so the two never read as one jumble.
                if (depth) android.animation.ObjectAnimator.ofFloat(old, "alpha", 1f, 0f).setDuration(180).start();
                android.view.ViewPropertyAnimator va = old.animate().translationX(depth ? -dist * 0.28f : -dist).scaleX(depth ? 0.94f : 1f).scaleY(depth ? 0.94f : 1f);
                if (!depth) va.alpha(0f);
                va.setDuration(depth ? 300 : 320).setInterpolator(depth ? CSS_EASE : EASE).withLayer().setListener(new AnimatorListenerAdapter() {
                    @Override public void onAnimationEnd(Animator a) { holder.removeView(old); }
                }).start();
                call.resolve(laid);
                return;
            }
            if (body != null && s.body != null) { if (pb != null) s.body.set(pb); else s.body.set(body); }
            if (top != null && s.top != null) { if (pt != null) s.top.set(pt); else s.top.set(top); }
            if (dock != null && s.dock != null) { if (pk != null) s.dock.set(pk); else s.dock.set(dock); }
            boolean needBuild = (body != null && s.body == null) || (top != null && s.top == null) || (dock != null && s.dock == null);
            if (needBuild) { int y = s.sv == null ? 0 : s.sv.getScrollY(); build(s, o, w, s.h); final Surf fs = s; if (fs.sv != null) fs.sv.post(() -> fs.sv.scrollTo(0, y)); call.resolve((JSObject) s.root.getTag()); return; }
            JSObject laid = laid(s, (float) w);
            if (s.body != null && s.body.getLayoutParams() instanceof FrameLayout.LayoutParams && s.scroll) {
                FrameLayout.LayoutParams lp = (FrameLayout.LayoutParams) s.body.getLayoutParams();
                lp.topMargin = px(s.topH, dpr); s.body.setLayoutParams(lp);
            }
            call.resolve(laid);
        }
    }

    @PluginMethod public void move(PluginCall call) {
        final String sid = call.getString("sid");
        final JSObject o = call.getData();
        onUi(() -> {
            Surf s = surfs.get(sid); WebView wv = web();
            if (s == null || wv == null) { call.reject("not shown"); return; }
            int ms = o.optInt("ms", 0);
            // ease: "css" = the web's own `ease` curve (bars that slide as the page's did), else the kit's soft overshoot
            android.view.ViewPropertyAnimator a = s.root.animate().setDuration(Math.max(0, ms)).setInterpolator("css".equals(o.optString("ease")) ? CSS_EASE : EASE);
            if (o.has("x")) a.x(wv.getLeft() + px(o.optDouble("x", 0), dpr));
            if (o.has("y")) a.y(wv.getTop() + px(o.optDouble("y", 0), dpr));
            if (o.has("op")) a.alpha((float) o.optDouble("op", 1));
            a.start();
            // sy: the scrolling body glides to that place (decelerating), on the phone's clock; a finger on it stops the glide
            if (o.has("sy") && s.sv != null) {
                final ScrollView sv = s.sv; final int to = Math.max(0, px(o.optDouble("sy", 0), dpr));
                if (s.scrollAnim != null) s.scrollAnim.cancel();
                s.scrollAnim = null;
                if (ms <= 0) sv.scrollTo(0, to);
                else {
                    android.animation.ValueAnimator va = android.animation.ValueAnimator.ofInt(sv.getScrollY(), to);
                    va.setDuration(ms); va.setInterpolator(new android.view.animation.DecelerateInterpolator(1.6f));
                    va.addUpdateListener(an -> sv.scrollTo(0, (int) an.getAnimatedValue()));
                    s.scrollAnim = va; va.start();
                }
            }
            call.resolve();
        });
    }

    @PluginMethod public void hide(PluginCall call) {
        final String sid = call.getString("sid");
        onUi(() -> {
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
        onUi(() -> {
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
            f.setTextSize(android.util.TypedValue.COMPLEX_UNIT_PX, (float) o.optDouble("z", 16) * NativeUi.TS * dpr);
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
        onUi(() -> {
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
        onUi(() -> {
            Surf s = surfs.remove(sid);
            if (s != null && s.root.getParent() instanceof ViewGroup) ((ViewGroup) s.root.getParent()).removeView(s.root);
            told.remove(sid); widths.remove(sid);
            call.resolve();
        });
    }

    /** A surface's root: once faded out (a sheet closing, a note going) it never takes a tap, as on the iPhone, where a
     *  view under 0.01 alpha is passed by. One left behind clear took every tap (QA run 142: no tab answered). */
    static final class ClearRoot extends FrameLayout {
        ClearRoot(android.content.Context c) { super(c); }
        @Override public boolean dispatchTouchEvent(android.view.MotionEvent e) {
            if (getAlpha() < 0.02f) return false;
            return super.dispatchTouchEvent(e);
        }
    }
}
