package com.brandyco.ayahstudio;

import android.content.Context;
import android.graphics.Bitmap;
import android.graphics.BitmapFactory;
import android.os.Build;
import android.os.SystemClock;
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

import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;

/**
 * Reward moments played by the phone (src/native/moment.ts): pictures are decoded here off the main thread and kept by
 * id; a scene is read off the main thread and played by MomentView, laid over the page and under the native stage
 * (StageView: the user's character and the sparks stand in front of the moment). The native tab bar (ShellBar) is
 * hidden while a moment covers the screen, as the web moment covers the page's own.
 */
@CapacitorPlugin(name = "Moment")
public class MomentPlugin extends Plugin {
    private final Map<Integer, Bitmap> pics = new ConcurrentHashMap<>();
    private final ExecutorService decode = Executors.newFixedThreadPool(2);
    private final ExecutorService read = Executors.newSingleThreadExecutor();
    private MomentView view;
    private volatile int page;
    private View hiddenBar; private int barWas;
    private View stage; private float stageZ;

    private final MomentView.Events events = new MomentView.Events() {
        @Override public void ev(int id, String n, int c, float x, float y) {
            JSObject o = new JSObject();
            o.put("id", id); o.put("n", n);
            if (c > 0) { o.put("c", c); o.put("x", x); o.put("y", y); }
            notifyListeners("ev", o);
            if ("gone".equals(n)) getActivity().runOnUiThread(MomentPlugin.this::tidy);
        }
        @Override public void buzz(long[] p) { vibrate(p); }
    };

    private WebView web() { return getBridge() == null ? null : getBridge().getWebView(); }

    /** A new page (a reload: a language change, a renderer rebuilt) owns no moment yet: one left playing by the old page
     *  had nobody to end it and covered the app for good, taking every tap (QA run 334). */
    @Override public void load() {
        // Added once the bridge is built: plugins load inside Bridge's constructor, and Bridge.Builder then replaces the
        // listener list with its own (setWebViewListeners), so a listener added here at once was dropped (QA run 338).
        new android.os.Handler(android.os.Looper.getMainLooper()).post(() -> getBridge().addWebViewListener(new com.getcapacitor.WebViewListener() {
            @Override public void onPageStarted(WebView w) {
                page++;
                getActivity().runOnUiThread(() -> {
                    android.util.Log.w("NativeUiCheck", "moment page start: view=" + (view != null) + " scenes=" + (view == null ? 0 : view.scenes.size()));
                    if (view != null) { view.stopAll(); view.invalidate(); }
                    tidy();
                    pics.clear();
                });
            }
        }));
    }

    /** The moment's view, placed over the page and just under the native stage (kept there if the stage comes later). */
    private MomentView view() {
        WebView w = web();
        if (w == null || !(w.getParent() instanceof ViewGroup)) return null;
        ViewGroup parent = (ViewGroup) w.getParent();
        if (view == null) {
            view = new MomentView(getContext(), pics, events);
            view.setClickable(true);
            view.each = () -> { if (view.getParent() instanceof ViewGroup) order((ViewGroup) view.getParent()); };
        }
        if (view.getParent() != parent) {
            if (view.getParent() instanceof ViewGroup) ((ViewGroup) view.getParent()).removeView(view);
            // Over everything of the page (a native screen too), under the stage (order() keeps it there).
            parent.addView(view, place(w));
        } else {
            // Already there: its params are the parent's own kind (a CoordinatorLayout's once added); plain margin params set
            // on it directly crashed the next measure (ClassCastException, Marwan 2026-12-06 on sign-in and Listen).
            ViewGroup.LayoutParams cur = view.getLayoutParams();
            ViewGroup.MarginLayoutParams want = place(w);
            if (cur instanceof ViewGroup.MarginLayoutParams) {
                ViewGroup.MarginLayoutParams m = (ViewGroup.MarginLayoutParams) cur;
                m.width = want.width; m.height = want.height; m.leftMargin = want.leftMargin; m.topMargin = want.topMargin;
                view.setLayoutParams(m);
            } else { parent.removeView(view); parent.addView(view, want); }
        }
        order(parent);
        return view;
    }
    private static ViewGroup.MarginLayoutParams place(View w) {
        ViewGroup.MarginLayoutParams lp = new ViewGroup.MarginLayoutParams(w.getWidth() > 0 ? w.getWidth() : ViewGroup.LayoutParams.MATCH_PARENT,
            w.getHeight() > 0 ? w.getHeight() : ViewGroup.LayoutParams.MATCH_PARENT);
        lp.leftMargin = w.getLeft(); lp.topMargin = w.getTop();
        return lp;
    }
    /** Just under the stage (the character over the moment), over everything else of the page; the tab bar hidden. */
    private void order(ViewGroup parent) {
        int me = parent.indexOfChild(view), stage = -1;
        for (int i = 0; i < parent.getChildCount(); i++) {
            View c = parent.getChildAt(i);
            if (c instanceof StageView && stage < 0) stage = i;
            if (c instanceof ShellBar && hiddenBar == null && c.getVisibility() == View.VISIBLE) { hiddenBar = c; barWas = c.getVisibility(); c.setVisibility(View.INVISIBLE); }
        }
        // Kit sheets and cards are raised (Z 2): the moment, and the stage with its characters, above them while it plays.
        view.setZ(60);
        if (stage >= 0 && this.stage == null) { this.stage = parent.getChildAt(stage); stageZ = this.stage.getZ(); this.stage.setZ(61); }
        // Right under the stage: anything else between us (a native screen added later) goes under the moment.
        if (stage >= 0 && me != stage - 1) {
            parent.removeView(view);
            int at = 0;
            for (int i = 0; i < parent.getChildCount(); i++) if (parent.getChildAt(i) instanceof StageView) { at = i; break; }
            parent.addView(view, at, view.getLayoutParams());
        } else if (stage < 0 && me != parent.getChildCount() - 1) {
            boolean above = false; // nothing of the page over the moment
            for (int i = me + 1; i < parent.getChildCount(); i++) if (!(parent.getChildAt(i) instanceof ShellBar)) above = true;
            if (above) { parent.removeView(view); parent.addView(view, view.getLayoutParams()); }
        }
    }
    /** Once the last scene is gone: the view leaves, the tab bar comes back. */
    private void tidy() {
        if (view != null && view.scenes.isEmpty()) {
            if (view.getParent() instanceof ViewGroup) ((ViewGroup) view.getParent()).removeView(view);
            if (hiddenBar != null) { hiddenBar.setVisibility(barWas); hiddenBar = null; }
            if (stage != null) { stage.setZ(stageZ); stage = null; }
        }
    }

    /** A cue's vibrate() pattern as the phone's own system haptics (Haptics.java). */
    private void vibrate(long[] p) {
        getActivity().runOnUiThread(() -> Haptics.pattern(view != null ? view : getActivity().getWindow().getDecorView(), p));
    }

    @PluginMethod
    public void img(PluginCall call) {
        final int i = call.getInt("i", -1);
        final String d = call.getString("d");
        if (i < 0 || d == null) { call.reject("no picture"); return; }
        final int g = page;
        decode.execute(() -> {
            try {
                byte[] b = android.util.Base64.decode(d, android.util.Base64.DEFAULT);
                BitmapFactory.Options o = new BitmapFactory.Options();
                o.inPreferredConfig = Bitmap.Config.ARGB_8888;
                Bitmap bm = BitmapFactory.decodeByteArray(b, 0, b.length, o);
                if (bm == null) { call.reject("bad picture"); return; }
                bm.prepareToDraw(); // uploaded to the GPU now, not in the frame it first shows
                if (g != page) { call.reject("page gone"); return; } // the old page's picture: its id may be the new page's
                pics.put(i, bm);
                call.resolve();
                getActivity().runOnUiThread(() -> { if (view != null) view.invalidate(); });
            } catch (Throwable e) { call.reject(String.valueOf(e)); }
        });
    }

    @PluginMethod
    public void play(PluginCall call) {
        final int id = call.getInt("id", 0);
        final String scene = call.getString("scene");
        if (scene == null) { call.reject("no scene"); return; }
        read.execute(() -> {
            final MomentView.SceneData s;
            try { s = MomentView.parse(scene); } catch (Exception e) { call.reject("scene " + e); return; }
            getActivity().runOnUiThread(() -> {
                try {
                    MomentView v = view();
                    if (v == null) { call.reject("no page"); return; }
                    MomentView.Player p = new MomentView.Player(s, id, events);
                    v.scenes.put(id, p);
                    p.cue(s.start, MomentView.clock());
                    v.kick();
                    call.resolve();
                } catch (Exception e) { call.reject(String.valueOf(e)); }
            });
        });
    }

    @PluginMethod
    public void cue(PluginCall call) {
        final int id = call.getInt("id", 0);
        final String n = call.getString("n", "");
        final String def = call.getString("def");
        MomentView.Cue c = null;
        if (def != null) {
            try { c = MomentView.parseCue(new org.json.JSONObject(def)); } catch (Exception e) { call.reject("cue " + e); return; }
        }
        final MomentView.Cue made = c;
        getActivity().runOnUiThread(() -> {
            if (view != null) {
                MomentView.Player p = view.scenes.get(id);
                if (p != null) {
                    if (made != null) p.s.cues.put(made.n, made);
                    p.cue(n, MomentView.clock()); view.kick();
                }
            }
            call.resolve();
        });
    }

    @PluginMethod
    public void end(PluginCall call) {
        final int id = call.getInt("id", 0);
        final double ms = call.getDouble("ms", 260.0);
        getActivity().runOnUiThread(() -> {
            MomentView.Player p = view == null ? null : view.scenes.get(id);
            if (p != null) { p.fadeFrom = MomentView.clock(); p.fadeMs = Math.max(1, ms); view.kick(); }
            else events.ev(id, "gone", 0, 0, 0);
            call.resolve();
        });
    }

    @PluginMethod
    public void forget(PluginCall call) {
        JSArray ids = call.getArray("ids");
        try { if (ids != null) for (int i = 0; i < ids.length(); i++) pics.remove(ids.getInt(i)); } catch (Exception ignored) { }
        call.resolve();
    }

    // Every touch in the app, the phone's own screens, sheets and mushaf too (AppActivity.dispatchTouchEvent): automatic
    // moments wait until the person has left the screen alone (src/quiet.ts whenStill; their touches never reach the page).
    private static final long START = SystemClock.uptimeMillis();
    private static volatile long lastDown = START;
    private static final long[] downs = new long[8];
    private static int di;
    public static void touched(MotionEvent ev) {
        if (ev.getActionMasked() != MotionEvent.ACTION_DOWN) return;
        long t = SystemClock.uptimeMillis();
        lastDown = t;
        synchronized (downs) { downs[di] = t; di = (di + 1) % downs.length; }
    }

    @PluginMethod
    public void still(PluginCall call) {
        long now = SystemClock.uptimeMillis();
        int n = 0;
        synchronized (downs) { for (long d : downs) if (d > 0 && now - d < 30000) n++; }
        JSObject o = new JSObject();
        o.put("ms", now - lastDown);
        o.put("n", n);
        o.put("up", now - START);
        call.resolve(o);
    }

    @PluginMethod
    public void stat(PluginCall call) {
        getActivity().runOnUiThread(() -> {
            JSObject o = new JSObject();
            MomentView v = view;
            o.put("frames", v == null ? 0 : v.statFrames);
            o.put("slow", v == null ? 0 : v.statSlow);
            o.put("worst", v == null ? 0 : Math.round(v.statWorst));
            o.put("ms", v == null ? 0 : Math.round(v.statMs));
            if (v != null) { v.statFrames = 0; v.statSlow = 0; v.statWorst = 0; v.statMs = 0; }
            call.resolve(o);
        });
    }

    @Override protected void handleOnDestroy() {
        if (view != null) view.stopAll();
        decode.shutdownNow(); read.shutdownNow();
    }
}
