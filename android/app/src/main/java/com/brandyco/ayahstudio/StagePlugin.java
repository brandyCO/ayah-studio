package com.brandyco.ayahstudio;

import android.graphics.Color;
import android.view.View;
import android.view.ViewGroup;
import android.view.animation.AnimationUtils;
import android.webkit.WebView;

import com.getcapacitor.JSArray;
import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;

import org.json.JSONObject;

import java.util.ArrayList;
import java.util.List;

/**
 * The native stage (src/native/stage.ts): the page asks for a character or the streak flame in a place it left empty,
 * and StageView draws it there over the page. Pictures are decoded here, off the main thread; everything that touches
 * the view runs on the main thread. Places come in CSS pixels of the page and become the view's pixels here.
 */
@CapacitorPlugin(name = "Stage")
public class StagePlugin extends Plugin {
    private StageView stage;

    private interface UI { void run(StageView s, long now); }
    private void ui(PluginCall call, UI f) {
        getActivity().runOnUiThread(() -> {
            try {
                StageView s = view();
                if (s != null) { f.run(s, AnimationUtils.currentAnimationTimeMillis()); s.kick(); }
                call.resolve();
            } catch (Exception e) { call.reject(String.valueOf(e)); }
        });
    }

    /** A new page (a reload) starts with an empty stage: the old page's characters, sparks and path people have nobody
     *  left to move or end them (QA run 334: a moment's character stayed over the app after a reload). */
    @Override public void load() {
        // Added once the bridge is built: plugins load inside Bridge's constructor, and Bridge.Builder then replaces the
        // listener list with its own (setWebViewListeners), so a listener added here at once was dropped (QA run 338).
        new android.os.Handler(android.os.Looper.getMainLooper()).post(() -> getBridge().addWebViewListener(new com.getcapacitor.WebViewListener() {
            @Override public void onPageStarted(WebView w) {
                getActivity().runOnUiThread(() -> {
                    StageView s = stage;
                    android.util.Log.w("NativeUiCheck", "stage page start: stage=" + (s != null) + " figures=" + (s == null ? 0 : s.figures.size()));
                    if (s == null) return;
                    for (StageBendy f : s.figures.values()) f.recycle();
                    for (StageSuit f : s.suits.values()) f.recycle();
                    s.figures.clear(); s.flames.clear(); s.sparks.clear(); s.flies.clear(); s.suits.clear();
                    s.remotes.clear(); s.remoteImgs.clear(); s.lib.clear();
                    s.invalidate();
                });
            }
        }));
    }

    /** The stage, laid over the page the first time it is needed. */
    private StageView view() {
        if (stage != null && stage.getParent() != null) return stage;
        WebView web = getBridge().getWebView();
        if (web == null || !(web.getParent() instanceof ViewGroup)) return null;
        ViewGroup parent = (ViewGroup) web.getParent();
        stage = new StageView(getContext());
        stage.web = web;
        stage.setBackgroundColor(Color.TRANSPARENT);
        parent.addView(stage, parent.indexOfChild(web) + 1, new ViewGroup.LayoutParams(ViewGroup.LayoutParams.MATCH_PARENT, ViewGroup.LayoutParams.MATCH_PARENT));
        return stage;
    }

    /** CSS pixels of the page → this view's pixels: [x, y, w, h]. */
    private float[] place(StageView s, JSONObject r, float dpr) {
        int[] a = new int[2], b = new int[2];
        View web = getBridge().getWebView();
        web.getLocationInWindow(a);
        s.getLocationInWindow(b);
        return new float[] {
            (float) r.optDouble("x") * dpr + a[0] - b[0], (float) r.optDouble("y") * dpr + a[1] - b[1],
            (float) r.optDouble("w") * dpr, (float) r.optDouble("h") * dpr };
    }

    private android.graphics.RectF clipOf(StageView s, JSONObject r, float dpr) {
        if (r == null) return null;
        float[] p = place(s, r, dpr);
        return new android.graphics.RectF(p[0], p[1], p[0] + p[2], p[1] + p[3]);
    }

    /** CSS pixels of the page itself (scroll included) → its pixels: drawn by StageView less the scroll right now. */
    private static float[] inPage(JSONObject r, float dpr) {
        return new float[] { (float) r.optDouble("x") * dpr, (float) r.optDouble("y") * dpr, (float) r.optDouble("w") * dpr, (float) r.optDouble("h") * dpr };
    }

    /** Where it is and where it may draw: in the page's own coordinates when pinned to the page (stageAuto.ts). */
    private void at(StageView s, StageBendy f, PluginCall call, JSONObject r, float dpr, boolean show, float dx, float delay, float ms, long now) {
        boolean doc = Boolean.TRUE.equals(call.getBoolean("doc", false));
        float[] p = doc ? inPage(r, dpr) : place(s, r, dpr);
        if (show) f.show(p[0], p[1], p[2], dx * dpr, delay, ms, now); else if (ms > 0) f.glide(p[0], p[1], p[2], ms, now); else f.move(p[0], p[1], p[2]);
        JSONObject c = call.getObject("clip");
        if (doc) {
            f.clip = c == null ? null : rectOf(inPage(c, dpr));
            f.vclip = clipOf(s, call.getObject("vclip"), dpr);
        } else { f.clip = clipOf(s, c, dpr); f.vclip = null; }
        f.doc = doc;
    }
    private static android.graphics.RectF rectOf(float[] p) { return new android.graphics.RectF(p[0], p[1], p[0] + p[2], p[1] + p[3]); }

    /** On or off without forgetting it (stageAuto.ts: scrolling, a sheet over it, off screen). */
    @PluginMethod
    public void see(PluginCall call) {
        int id = call.getInt("id", 0);
        boolean on = call.getBoolean("on", true);
        ui(call, (s, now) -> { StageBendy f = s.figures.get(id); if (f != null) f.see(on, now); });
    }

    @PluginMethod
    public void clear(PluginCall call) {
        ui(call, (s, now) -> { s.figures.clear(); s.flames.clear(); s.sparks.clear(); s.flies.clear(); s.lib.clear(); s.remotes.clear(); s.remoteImgs.clear(); });
    }

    @PluginMethod
    public void actor(PluginCall call) {
        int id = call.getInt("id", 0);
        String scope = call.getString("scope", "");
        boolean bold = Boolean.TRUE.equals(call.getBoolean("bold", false));
        String hold = call.getString("hold", "none");
        float phase = call.getFloat("phase", 0f);
        JSObject r = call.getObject("rig");
        JSArray fa = call.getArray("feel");
        float[] feel = {0.8f, 1.25f, 0.75f, 0.85f, 0.8f};
        if (fa != null) for (int i = 0; i < 5 && i < fa.length(); i++) feel[i] = (float) fa.optDouble(i, feel[i]);
        if (r == null) { call.resolve(); return; }
        final StageBendy.Rig rig = StageBendy.rig(r);
        ui(call, (s, now) -> s.figures.put(id, new StageBendy(s, scope, rig, feel, bold, hold, phase)));
    }

    @PluginMethod
    public void parts(PluginCall call) {
        String scope = call.getString("scope", "") + "|";
        JSArray list = call.getArray("list");
        // Decoded here, off the main thread.
        final List<String> keys = new ArrayList<>();
        final List<Object> vals = new ArrayList<>();
        if (list != null) for (int i = 0; i < list.length(); i++) {
            JSONObject o = list.optJSONObject(i);
            if (o == null) continue;
            String key = o.optString("key");
            keys.add(key);
            vals.add(StageBendy.read(key, o.optJSONObject("part")));
        }
        ui(call, (s, now) -> {
            for (int i = 0; i < keys.size(); i++) s.lib.put(scope + keys.get(i), vals.get(i));
            for (StageBendy f : s.figures.values()) f.changed();
        });
    }

    @PluginMethod
    public void track(PluginCall call) {
        String key = call.getString("scope", "") + "|t|" + call.getString("key", "");
        final StageBendy.Track x = StageBendy.track(call.getData());
        ui(call, (s, now) -> s.lib.put(key, x));
    }

    @PluginMethod
    public void show(PluginCall call) {
        int id = call.getInt("id", 0);
        JSObject r = call.getObject("rect");
        float dpr = call.getFloat("dpr", 1f), dx = call.getFloat("dx", 0f), delay = call.getFloat("delay", 0f), ms = call.getFloat("ms", 0f);
        ui(call, (s, now) -> {
            StageBendy f = s.figures.get(id);
            if (f == null || r == null) return;
            at(s, f, call, r, dpr, true, dx, delay, ms, now);
        });
    }

    @PluginMethod
    public void move(PluginCall call) {
        int id = call.getInt("id", 0);
        JSObject r = call.getObject("rect");
        float dpr = call.getFloat("dpr", 1f);
        ui(call, (s, now) -> {
            StageBendy f = s.figures.get(id);
            if (f == null || r == null) return;
            at(s, f, call, r, dpr, false, 0, 0, call.getFloat("ms", 0f), now);
        });
    }

    @PluginMethod
    public void hide(PluginCall call) {
        int id = call.getInt("id", 0);
        float dx = call.getFloat("dx", 0f), ms = call.getFloat("ms", 0f);
        float dpr = getContext().getResources().getDisplayMetrics().density;
        ui(call, (s, now) -> {
            StageBendy f = s.figures.get(id);
            if (f == null) return;
            if (ms <= 0) s.figures.remove(id); else f.hide(dx * dpr, ms, now);
        });
    }

    // ---- Costumes (src/native/suit.ts): read off the main thread, then played on the stage from their film.
    private final java.util.concurrent.ExecutorService suitIo = java.util.concurrent.Executors.newSingleThreadExecutor();

    /** `src`: a costume's file (.suit, docs/costume-file.md) under the app's web files (public/…) or a full path on the phone; `rect` where (CSS px),
     *  `paper` its own colour behind it, `t0` where in its film it starts. Answers its size and how long it took. */
    @PluginMethod
    public void suit(PluginCall call) {
        int id = call.getInt("id", 0);
        String src = call.getString("src", "");
        JSObject r = call.getObject("rect");
        float dpr = call.getFloat("dpr", 1f);
        boolean paper = Boolean.TRUE.equals(call.getBoolean("paper", false)), doc = Boolean.TRUE.equals(call.getBoolean("doc", false)), held = Boolean.TRUE.equals(call.getBoolean("still", false));
        double t0 = call.getDouble("t0") == null ? 0 : call.getDouble("t0");
        if (r == null || src.isEmpty()) { call.reject("rect and src"); return; }
        android.content.res.AssetManager assets = getContext().getAssets();
        suitIo.execute(() -> {
            try {
                long a = System.nanoTime();
                byte[] file;
                try (java.io.InputStream in = src.startsWith("/") ? new java.io.FileInputStream(src) : assets.open("public/" + src)) {
                    java.io.ByteArrayOutputStream o = new java.io.ByteArrayOutputStream(); byte[] buf = new byte[65536]; for (int n; (n = in.read(buf)) > 0; ) o.write(buf, 0, n); file = o.toByteArray();
                }
                long tRead = System.nanoTime();
                Suit suit = new Suit(file);
                long tParse = System.nanoTime();
                // Played once across the opening and the loop here, off the screen's thread, so a file that cannot play is refused
                // with its reason (the page then keeps its still picture) instead of failing while drawn.
                for (int k = 0; k <= 24; k++) suit.to((suit.open + suit.loop) * k / 24f);
                suit.to(0);
                long tWarm = System.nanoTime();
                SuitPainter paint = new SuitPainter(suit, StageSuit.px(suit.view, (float) r.optDouble("w") * dpr, (float) r.optDouble("h") * dpr), true);
                long tPaint = System.nanoTime();
                double ms = (tPaint - a) / 1e6;
                // where the loading time went (the app check reads it): reading the file, its head, the trial run, the pictures
                String steps = Math.round((tRead - a) / 1e6) + "/" + Math.round((tParse - tRead) / 1e6) + "/" + Math.round((tWarm - tParse) / 1e6) + "/" + Math.round((tPaint - tWarm) / 1e6);
                getActivity().runOnUiThread(() -> {
                    StageView s = view();
                    if (s == null) { paint.recycle(); call.reject("no stage"); return; }
                    long now = AnimationUtils.currentAnimationTimeMillis();
                    StageSuit old = s.suits.remove(id); if (old != null) old.recycle();
                    StageSuit f = new StageSuit(paint, paper, t0, now); f.doc = doc; f.held = held;
                    // (made ready unseen: nothing drawn or counted until `suitMove` turns it on, at the moment its page is laid)
                    f.on = !Boolean.FALSE.equals(call.getBoolean("on", true));
                    float[] p = doc ? inPage(r, dpr) : place(s, r, dpr); f.x = p[0]; f.y = p[1]; f.w = p[2]; f.h = p[3];
                    f.clip = clipOf(s, call.getObject("clip"), dpr);
                    s.suits.put(id, f); s.kick();
                    JSObject o = new JSObject(); o.put("ms", Math.round(ms)); int pts = 0; for (Suit.Part q : suit.parts) pts += q.points;
                    o.put("parts", suit.parts.length); o.put("points", pts); o.put("seconds", suit.open + suit.loop); o.put("opening", suit.open); o.put("kb", file.length / 1024); o.put("mb", paint.memory() / 1048576.0); o.put("steps", steps); o.put("pics", suit.picAt.length);
                    call.resolve(o);
                });
            } catch (Exception e) { call.reject("costume " + src + " cannot play: " + e); }
        });
    }

    @PluginMethod
    public void suitMove(PluginCall call) {
        int id = call.getInt("id", 0);
        JSObject r = call.getObject("rect");
        float dpr = call.getFloat("dpr", 1f);
        Boolean on = call.getBoolean("on"), still = call.getBoolean("still");
        Double t0 = call.getDouble("t0");
        ui(call, (s, now) -> {
            StageSuit f = s.suits.get(id);
            if (f == null) return;
            if (r != null) { float[] p = f.doc ? inPage(r, dpr) : place(s, r, dpr); f.x = p[0]; f.y = p[1]; f.w = p[2]; f.h = p[3]; }
            if (on != null) f.on = on;
            // (let go of its still, it plays on from that moment)
            if (still != null && still != f.held) { f.held = still; if (!still) { f.t0 = f.suit.still; f.start = now; } }
            // (started again from a moment of its own, e.g. its beginning once a hidden one is shown)
            if (t0 != null) { f.held = false; f.t0 = t0; f.start = now; }
        });
    }

    @PluginMethod
    public void suitHide(PluginCall call) {
        int id = call.getInt("id", 0);
        ui(call, (s, now) -> { StageSuit f = s.suits.remove(id); if (f != null) f.recycle(); });
    }

    /** Its own work per frame since the last ask (ms): frames, average, slowest; then counted again. */
    @PluginMethod
    public void suitStat(PluginCall call) {
        int id = call.getInt("id", 0);
        getActivity().runOnUiThread(() -> {
            JSObject o = new JSObject(); StageView s = stage; StageSuit f = s == null ? null : s.suits.get(id);
            if (f != null) { o.put("frames", f.frames); o.put("avg", f.frames == 0 ? 0 : f.ownMs / f.frames); o.put("worst", f.ownWorst); f.frames = 0; f.ownMs = 0; f.ownWorst = 0; }
            call.resolve(o);
        });
    }

    @PluginMethod
    public void act(PluginCall call) {
        int id = call.getInt("id", 0);
        String a = call.getString("a", "");
        JSObject o = call.getData();
        if ("fire".equals(a)) { // decoded here, off the main thread
            final android.graphics.Bitmap front = png(call.getString("front"));
            ui(call, (s, now) -> { StageBendy f = s.figures.get(id); if (f != null) f.fire(o, front, now); });
            return;
        }
        ui(call, (s, now) -> { StageBendy f = s.figures.get(id); if (f != null) f.act(a, o, now); });
    }

    private static int color(JSONObject o, String k) {
        try { return Color.parseColor(o.optString(k, "#000000")); } catch (Exception e) { return Color.BLACK; }
    }

    @PluginMethod
    public void flame(PluginCall call) {
        int id = call.getInt("id", 0);
        JSObject r = call.getObject("rect"), look = call.getObject("look");
        float dpr = call.getFloat("dpr", 1f);
        boolean face = Boolean.TRUE.equals(call.getBoolean("face", false));
        String grey = call.getString("grey", "#c9c9c9"), greyIn = call.getString("greyIn", "#e9e9e9");
        ui(call, (s, now) -> {
            if (r == null || look == null) return;
            StageFlame.Look fire = new StageFlame.Look();
            fire.rim = color(look, "rim"); fire.top = color(look, "top"); fire.bottom = color(look, "bottom");
            fire.inTop = color(look, "inTop"); fire.inBottom = color(look, "inBottom"); fire.core = color(look, "core");
            StageFlame.Look g = new StageFlame.Look();
            int gr, gi;
            try { gr = Color.parseColor(grey); } catch (Exception e) { gr = 0xffc9c9c9; }
            try { gi = Color.parseColor(greyIn); } catch (Exception e) { gi = 0xffe9e9e9; }
            g.rim = gr; g.top = gi; g.bottom = gi; g.inTop = gr; g.inBottom = gr; g.core = Color.WHITE;
            StageFlame f = new StageFlame(fire, g, face, now);
            float[] p = place(s, r, dpr);
            f.x = p[0]; f.y = p[1]; f.w = p[2]; f.h = p[3];
            s.flames.put(id, f);
        });
    }

    @PluginMethod
    public void flameAt(PluginCall call) {
        int id = call.getInt("id", 0);
        float t = call.getFloat("t", 0f);
        ui(call, (s, now) -> { StageFlame f = s.flames.get(id); if (f != null) f.at(t, now); });
    }

    @PluginMethod
    public void flameOff(PluginCall call) {
        int id = call.getInt("id", 0);
        float ms = call.getFloat("ms", 0f);
        ui(call, (s, now) -> { StageFlame f = s.flames.get(id); if (f != null) { if (ms <= 0) s.flames.remove(id); else f.off(ms, now); } });
    }

    /** The Light flying into the counter (celebrate.ts flyLight): from (x0, y0) to (x1, y1), CSS pixels of the page. */
    @PluginMethod
    public void fly(PluginCall call) {
        float x0 = call.getFloat("x0", 0f), y0 = call.getFloat("y0", 0f), x1 = call.getFloat("x1", 0f), y1 = call.getFloat("y1", 0f);
        float dpr = call.getFloat("dpr", 1f);
        int n = Math.max(1, Math.min(40, call.getInt("n", 6)));
        int core = col(call.getString("core")), mid = col(call.getString("mid")), edge = col(call.getString("edge"));
        ui(call, (s, now) -> {
            JSObject z = new JSObject(); z.put("x", 0); z.put("y", 0); z.put("w", 0); z.put("h", 0);
            float[] p = place(s, z, dpr);
            s.flies.add(new StageFly(x0, y0, x1, y1, n, core, mid, edge, p[0], p[1], dpr, now));
        });
    }
    private static int col(String c) { try { return Color.parseColor(c == null ? "#ffffffff" : c); } catch (Exception e) { return Color.WHITE; } }

    // ---------- the native tab bar (src/native/shellBar.ts, ShellBar.java)
    private ShellBar bar;
    private ShellBar barView() {
        if (bar != null && bar.getParent() != null) return bar;
        WebView web = getBridge().getWebView();
        if (web == null || !(web.getParent() instanceof ViewGroup)) return null;
        ViewGroup parent = (ViewGroup) web.getParent();
        bar = new ShellBar(getContext());
        bar.onTap = (i) -> { JSObject o = new JSObject(); o.put("i", i); notifyListeners("barTap", o); };
        // Above the page and the stage (characters never draw over the bar).
        int at = stage != null && stage.getParent() == parent ? parent.indexOfChild(stage) + 1 : parent.indexOfChild(web) + 1;
        parent.addView(bar, at, new ViewGroup.LayoutParams(ViewGroup.LayoutParams.MATCH_PARENT, ViewGroup.LayoutParams.MATCH_PARENT));
        // Raised over the mushaf's own page (MushafView, Z 0) and the Learn page view (Z 1), under kit sheets (Z 2): the
        // order of adding alone left the page over the bar when the reader opened first (Marwan 2026-12-07: the title bar
        // came down, the tab bar did not).
        bar.setZ(1.5f);
        return bar;
    }
    private static android.graphics.Bitmap png(String b64) {
        if (b64 == null || b64.isEmpty()) return null;
        byte[] d = android.util.Base64.decode(b64, android.util.Base64.DEFAULT);
        return android.graphics.BitmapFactory.decodeByteArray(d, 0, d.length);
    }

    private static android.graphics.Bitmap cut(android.graphics.Bitmap b, float x, float y, float w, float h) {
        if (b == null) return null;
        int l = Math.max(0, Math.round(x)), t = Math.max(0, Math.round(y));
        int r = Math.min(b.getWidth(), Math.round(x + w)), bt = Math.min(b.getHeight(), Math.round(y + h));
        if (r <= l || bt <= t) return null;
        return android.graphics.Bitmap.createBitmap(b, l, t, r - l, bt - t);
    }

    /** The bar's pictures and places (decoded here, off the main thread). */
    @PluginMethod
    public void bar(PluginCall call) {
        float dpr = call.getFloat("dpr", 1f), w = call.getFloat("w", 0f), h = call.getFloat("h", 0f), y = call.getFloat("y", 0f);
        boolean reduce = Boolean.TRUE.equals(call.getBoolean("reduce", false));
        android.graphics.Bitmap bg = png(call.getString("bg")), offAll = png(call.getString("off")), onAll = png(call.getString("on"));
        float top = call.getFloat("top", 0f);
        JSArray list = call.getArray("items");
        int n = list == null ? 0 : list.length();
        ShellBar.Item[] items = new ShellBar.Item[n];
        for (int i = 0; i < n; i++) {
            JSONObject o = list.optJSONObject(i);
            ShellBar.Item it = new ShellBar.Item();
            if (o != null) {
                it.x = (float) o.optDouble("x"); it.y = (float) o.optDouble("y"); it.w = (float) o.optDouble("w"); it.h = (float) o.optDouble("h");
                it.hy = (float) o.optDouble("hy"); it.label = o.optString("label");
                // Each button cut out of the bar's two pictures (its place there: x, y + top).
                it.off = cut(offAll, it.x * dpr, (it.y + top) * dpr, it.w * dpr, it.h * dpr);
                it.on = cut(onAll, it.x * dpr, (it.y + top) * dpr, it.w * dpr, it.h * dpr);
            }
            items[i] = it;
        }
        if (offAll != null) offAll.recycle();
        if (onAll != null) onAll.recycle();
        if (bg == null) { call.reject("no picture"); return; }
        getActivity().runOnUiThread(() -> {
            ShellBar b = barView();
            if (b == null) { call.reject("no page"); return; }
            int[] a = new int[2], c = new int[2];
            getBridge().getWebView().getLocationInWindow(a);
            b.getLocationInWindow(c);
            b.set(bg, items, w, h, y + (a[1] - c[1]) / dpr, dpr, reduce);
            call.resolve();
        });
    }

    @PluginMethod
    public void barState(PluginCall call) {
        int active = call.getInt("active", -1);
        boolean hidden = Boolean.TRUE.equals(call.getBoolean("hidden", false)), hop = Boolean.TRUE.equals(call.getBoolean("hop", false));
        getActivity().runOnUiThread(() -> { ShellBar b = barView(); if (b != null) b.state(active, hidden, hop); call.resolve(); });
    }

    @PluginMethod
    public void barOff(PluginCall call) {
        getActivity().runOnUiThread(() -> { if (bar != null) bar.off(); call.resolve(); });
    }

    /** Whether the bar the page thinks is up really draws (QA run 140: it went away on Goals after a cold open with no
     *  call from the page): in the page's parent, shown, with its pictures, and what lies over its band. The page sends
     *  the pictures again when it is not drawing (shellBar.ts). */
    @PluginMethod
    public void barCheck(PluginCall call) {
        getActivity().runOnUiThread(() -> {
            JSObject o = new JSObject();
            WebView web = getBridge().getWebView();
            ViewGroup parent = web != null && web.getParent() instanceof ViewGroup ? (ViewGroup) web.getParent() : null;
            ShellBar b = bar;
            boolean attached = b != null && parent != null && b.getParent() == parent;
            o.put("attached", attached);
            o.put("made", b != null);
            if (b != null) {
                o.put("vis", b.getVisibility()); o.put("z", b.getZ()); o.put("alpha", b.getAlpha());
                o.put("drawn", b.drawsNow()); o.put("away", b.away()); o.put("w", b.getWidth()); o.put("h", b.getHeight());
                // the band's top in the page's view (px), where the page's own bar is at (innerHeight - its height) x dpr
                int[] wa = new int[2], ba = new int[2];
                if (web != null) web.getLocationInWindow(wa);
                b.getLocationInWindow(ba);
                o.put("top", Math.round(b.bandTop() + ba[1] - wa[1])); o.put("bh", Math.round(b.bandH()));
                o.put("slide", b.slideNow()); o.put("draws", b.draws()); o.put("drawAgo", b.drawnAgo());
                o.put("pics", b.pics()); o.put("hits", b.hits());
            }
            JSArray over = new JSArray();
            if (attached) {
                int bi = parent.indexOfChild(b);
                float bz = b.getZ(), top = b.getY() + b.bandTop(), bot = top + b.bandH();
                for (int i = 0; i < parent.getChildCount(); i++) {
                    View c = parent.getChildAt(i);
                    if (c == b || c.getVisibility() != View.VISIBLE || c.getAlpha() <= 0.01f) continue;
                    float cz = c.getZ();
                    if (!(cz > bz || (cz == bz && i > bi))) continue;
                    float ct = c.getY(), cb = ct + c.getHeight(), cl = c.getX(), cr = cl + c.getWidth();
                    // off to the side (a sheet's dim before it slides in, a note waiting at x = 2 widths) covers nothing
                    if (cb <= top || ct >= bot || c.getWidth() <= 0 || cr <= b.getX() || cl >= b.getX() + b.getWidth()) continue;
                    over.put(c.getClass().getSimpleName() + "@z" + cz + ":" + Math.round(ct) + "-" + Math.round(cb));
                }
            }
            o.put("over", over);
            call.resolve(o);
        });
    }

    /** The reward moments' particles (src/ui/sparks.ts): their box, colours (#aarrggbb) and whether light. */
    @PluginMethod
    public void sparks(PluginCall call) {
        int id = call.getInt("id", 0);
        JSObject r = call.getObject("rect");
        float dpr = call.getFloat("dpr", 1f);
        boolean lite = Boolean.TRUE.equals(call.getBoolean("lite", false));
        JSArray ca = call.getArray("colors");
        int n = ca == null ? 0 : ca.length();
        int[] cols = new int[n];
        for (int i = 0; i < n; i++) { try { cols[i] = Color.parseColor(ca.optString(i, "#ffffffff")); } catch (Exception e) { cols[i] = Color.WHITE; } }
        ui(call, (s, now) -> {
            if (r == null) return;
            StageSparks f = new StageSparks(cols, lite);
            float[] p = place(s, r, dpr);
            f.x = p[0]; f.y = p[1]; f.w = p[2]; f.h = p[3]; f.scale = dpr;
            s.sparks.put(id, f);
        });
    }

    /** A burst, motes on / off, or off (fading over `ms`). */
    @PluginMethod
    public void sparksDo(PluginCall call) {
        int id = call.getInt("id", 0);
        String a = call.getString("a", "");
        float x = call.getFloat("x", 0f), y = call.getFloat("y", 0f), power = call.getFloat("power", 1f), ms = call.getFloat("ms", 0f);
        int n = call.getInt("n", 0);
        boolean on = Boolean.TRUE.equals(call.getBoolean("on", false));
        ui(call, (s, now) -> {
            StageSparks f = s.sparks.get(id);
            if (f == null) return;
            if ("burst".equals(a)) f.burst(x, y, n, power);
            else if ("motes".equals(a)) f.motes(on);
            else if ("off".equals(a)) { if (ms <= 0) s.sparks.remove(id); else f.off(ms, now); }
        });
    }

    /** The live opening's pack (src/native/openingPack.ts): kept in a file, played by StageOpening from the next start. */
    @PluginMethod
    public void saveOpening(PluginCall call) {
        String pack = call.getString("pack", "");
        new Thread(() -> {
            try { StageOpening.save(getContext(), pack); call.resolve(); }
            catch (Exception e) { call.reject(String.valueOf(e)); }
        }, "opening-save").start();
    }

    // ---------- the Learn path's people (src/native/remoteFolk.ts, StageRemote)
    @PluginMethod
    public void remote(PluginCall call) {
        int id = call.getInt("id", 0), w = Math.max(1, call.getInt("w", 1)), h = Math.max(1, call.getInt("h", 1));
        ui(call, (s, now) -> { if (!s.remotes.containsKey(id)) s.remotes.put(id, new StageRemote(w, h)); });
    }

    @PluginMethod
    public void remoteDrop(PluginCall call) {
        int id = call.getInt("id", 0);
        ui(call, (s, now) -> s.remotes.remove(id));
    }

    /** A picture the frames use, by id (decoded here, off the main thread). */
    @PluginMethod
    public void remoteImg(PluginCall call) {
        int i = call.getInt("i", 0);
        android.graphics.Bitmap b = png(call.getString("d"));
        if (b == null) { call.resolve(); return; }
        ui(call, (s, now) -> s.remoteImgs.put(i, b));
    }

    @PluginMethod
    public void remoteFrames(PluginCall call) {
        int id = call.getInt("id", 0);
        double t0 = call.getDouble("t0", 0d), dt = call.getDouble("dt", 50d), pnow = call.getDouble("pnow", 0d);
        boolean from = Boolean.TRUE.equals(call.getBoolean("from", false)), still = Boolean.TRUE.equals(call.getBoolean("still", false));
        String data = call.getString("data", "");
        // Read here, off the main thread.
        final List<Integer> sigs = new ArrayList<>();
        final List<float[]> fs;
        try { fs = StageRemote.decode(android.util.Base64.decode(data, android.util.Base64.DEFAULT), sigs); }
        catch (Exception e) { call.reject("bad frames"); return; }
        ui(call, (s, now) -> { StageRemote r = s.remotes.get(id); if (r != null) r.add(fs, sigs, t0, dt, from, still, pnow, now); });
    }

    /** Where the people may draw: under the page's top bar, above its Continue button and the tab bar (CSS px). */
    @PluginMethod
    public void remoteBand(PluginCall call) {
        float top = call.getFloat("top", 0f), bottom = call.getFloat("bottom", 1e6f), dpr = call.getFloat("dpr", 1f);
        ui(call, (s, now) -> { s.bandTop = top; s.bandBottom = bottom; s.remoteDpr = dpr; });
    }

    /** A living picture (src/native/livingNative.ts, StageLiving): its parts, their pictures' ids and loops, as JSON. */
    @PluginMethod
    public void remoteLiving(PluginCall call) {
        int id = call.getInt("id", 0);
        String data = call.getString("data", "");
        new Thread(() -> {
            StageLiving lv;
            try { lv = new StageLiving(data, 0); } catch (Exception e) { call.reject("bad picture"); return; }
            ui(call, (s, now) -> {
                StageRemote r = s.remotes.get(id);
                if (r == null) { r = new StageRemote(200, 200); s.remotes.put(id, r); }
                r.living = lv.at(now);
            });
        }).start();
    }

    /** A person's place in the page (CSS px from its top left, scroll included), or off (something lies over them). */
    @PluginMethod
    public void remotePlace(PluginCall call) {
        int id = call.getInt("id", 0);
        boolean on = Boolean.TRUE.equals(call.getBoolean("on", false));
        float x = call.getFloat("x", 0f), y = call.getFloat("y", 0f), w = call.getFloat("w", 0f);
        ui(call, (s, now) -> {
            StageRemote r = s.remotes.get(id);
            if (r == null) return;
            r.on = on;
            if (on) { r.x = x; r.y = y; r.cw = w; }
        });
    }

    @PluginMethod
    public void stat(PluginCall call) {
        getActivity().runOnUiThread(() -> {
            JSObject o = new JSObject();
            StageView s = stage;
            o.put("frames", s != null ? s.frames : 0);
            o.put("slow", s != null ? s.slow : 0);
            o.put("worst", s != null ? s.worst : 0);
            o.put("ms", s != null ? s.ms : 0);
            if (s != null) { s.frames = 0; s.slow = 0; s.worst = 0; s.ms = 0; }
            call.resolve(o);
        });
    }
}
