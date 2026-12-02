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
        };
        // Right above the page: the characters' stage and the native tab bar stay above it.
        parent.addView(view, parent.indexOfChild(web) + 1, new ViewGroup.LayoutParams(ViewGroup.LayoutParams.MATCH_PARENT, ViewGroup.LayoutParams.MATCH_PARENT));
        return view;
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
            v.vx = (float) o.optDouble("x") * dpr + a[0] - b[0];
            v.vy = (float) o.optDouble("y") * dpr + a[1] - b[1];
            v.vw = (float) o.optDouble("w") * dpr;
            v.vh = (float) o.optDouble("h") * dpr;
            v.gap = (float) o.optDouble("gap", 16);
            v.on = o.optBoolean("on");
            v.page = o.optInt("page", 1);
            v.count = o.optInt("count", 604);
            v.jsTurn = o.optInt("turn", 0);
            v.ready = o.optBoolean("ready");
            v.reduce = o.optBoolean("reduce");
            v.play = ints(o, "play");
            v.sel = ints(o, "sel");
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

    @PluginMethod
    public void paper(PluginCall call) {
        try {
            final Bitmap bm = decode(call.getString("png"));
            final float m = call.getFloat("m", 0f), w = call.getFloat("w", 0f), h = call.getFloat("h", 0f);
            final int back = color(call.getString("back"), 0xff000000);
            if (bm == null) { call.reject("no picture"); return; }
            ui(call, (v) -> v.putPaper(bm, m, w, h, back));
        } catch (Throwable e) { fail(e); call.reject(String.valueOf(e)); }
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
                JSObject out = new JSObject();
                out.put("f", L.f); out.put("lh", L.lh); out.put("words", L.words.size());
                getActivity().runOnUiThread(() -> {
                    try { MushafView v = view(); if (v != null) v.putPage(n, p); call.resolve(out); }
                    catch (Throwable e) { fail(e); call.reject(String.valueOf(e)); }
                });
            } catch (Throwable e) { call.reject(String.valueOf(e)); } // the page sends its picture instead
        }, "mushaf-draw").start();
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
