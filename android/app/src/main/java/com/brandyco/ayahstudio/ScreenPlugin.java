package com.brandyco.ayahstudio;

import android.annotation.SuppressLint;
import android.content.Context;
import android.graphics.Bitmap;
import android.graphics.BitmapFactory;
import android.graphics.Color;
import android.graphics.drawable.GradientDrawable;
import android.os.Handler;
import android.os.Looper;
import android.util.Base64;
import android.view.GestureDetector;
import android.view.MotionEvent;
import android.view.View;
import android.view.ViewGroup;
import android.view.accessibility.AccessibilityManager;
import android.webkit.WebView;
import android.widget.FrameLayout;
import android.widget.ImageView;
import android.widget.ScrollView;

import com.getcapacitor.JSArray;
import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;

import org.json.JSONArray;
import org.json.JSONObject;

import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;

/**
 * Whole screens scrolled by the phone (src/native/screenNative.ts; going native, phase 4). The page hands over
 * pictures of its own blocks; they are stacked in a native ScrollView over the page (the system's fling and edge
 * stretch), the sticky top bar pinned above, so nothing on the screen can lag behind its scrolling. A tap is told back
 * (the element's number) and the page answers it itself, after `release` has let touches through to it again. Off with
 * a screen reader (the page's own labels are what it reads).
 */
@CapacitorPlugin(name = "Screen")
public class ScreenPlugin extends Plugin {
    static ScreenPlugin self;
    private final Handler main = new Handler(Looper.getMainLooper());
    private final ExecutorService decoder = Executors.newSingleThreadExecutor();
    private Root root;
    private ScrollView scroll;
    private FrameLayout content, bar;
    private View press;
    private float dpr = 1f;
    private boolean rtl;
    private final Map<Integer, ImageView> views = new HashMap<>();
    private final Map<Integer, Bitmap> pics = new HashMap<>();
    private final List<float[]> taps = new ArrayList<>(); // i, x, y, w, h, r, pin
    private long lastSent;

    @Override public void load() { self = this; }

    /** How far the phone has scrolled the screen it shows (px), or -1 while the page scrolls itself. StageView moves
     *  the characters, people and pictures pinned to the page by this, so they ride the native scroll exactly. Kept
     *  until the view is taken away (`gone`), by when the page stands at the same place. Main thread. */
    int scrolled() { return root != null && root.getParent() != null && scroll != null ? scroll.getScrollY() : -1; }

    /** The page's root: takes no touches once released (the page answers them). */
    private static class Root extends FrameLayout {
        boolean released;
        Root(Context c) { super(c); }
        @Override public boolean dispatchTouchEvent(MotionEvent e) { return !released && super.dispatchTouchEvent(e); }
        @Override public boolean onInterceptTouchEvent(MotionEvent e) { return released || super.onInterceptTouchEvent(e); }
    }

    private WebView web() { return getBridge() == null ? null : getBridge().getWebView(); }

    /** Taken away at once (a native slide's picture already holds it; ShellPlugin.freeze). */
    void dropNow() {
        if (root != null && root.getParent() instanceof ViewGroup) ((ViewGroup) root.getParent()).removeView(root);
        if (root != null) root.released = true;
    }

    private static int px(double css, float dpr) { return Math.round((float) css * dpr); }

    private Bitmap decode(String b64) {
        try {
            byte[] b = Base64.decode(b64, Base64.DEFAULT);
            return BitmapFactory.decodeByteArray(b, 0, b.length);
        } catch (Exception e) { return null; }
    }

    /** The pictures sent (decoded off the main thread), placed. */
    private void place(JSArray parts, Runnable done) {
        final List<JSONObject> list = new ArrayList<>();
        try { for (int i = 0; i < parts.length(); i++) list.add(parts.getJSONObject(i)); } catch (Exception ignored) { }
        decoder.execute(() -> {
            final Map<Integer, Bitmap> fresh = new HashMap<>();
            for (JSONObject p : list) {
                String img = p.optString("img", "");
                if (!img.isEmpty()) { Bitmap b = decode(img); if (b != null) fresh.put(p.optInt("id"), b); }
            }
            main.post(() -> {
                if (content == null) { done.run(); return; }
                for (JSONObject p : list) {
                    int id = p.optInt("id");
                    Bitmap b = fresh.containsKey(id) ? fresh.get(id) : pics.get(id);
                    if (b == null) continue;
                    pics.put(id, b);
                    boolean pin = p.optBoolean("pin"), live = p.optBoolean("live");
                    ImageView v = views.get(id);
                    FrameLayout into = pin ? bar : content;
                    if (v == null || v.getParent() != into) {
                        if (v != null && v.getParent() instanceof ViewGroup) ((ViewGroup) v.getParent()).removeView(v);
                        v = new ImageView(getContext());
                        v.setScaleType(ImageView.ScaleType.FIT_XY);
                        v.setImportantForAccessibility(View.IMPORTANT_FOR_ACCESSIBILITY_NO);
                        views.put(id, v);
                        into.addView(v);
                    }
                    v.setImageBitmap(b);
                    v.setZ(live ? 100 : (float) p.optDouble("z", 1));
                    FrameLayout.LayoutParams lp = new FrameLayout.LayoutParams(px(p.optDouble("w"), dpr), px(p.optDouble("h"), dpr));
                    lp.leftMargin = px(p.optDouble("x"), dpr); lp.topMargin = px(p.optDouble("y"), dpr);
                    v.setLayoutParams(lp);
                }
                done.run();
            });
        });
    }

    private void setTaps(JSArray a) {
        if (a == null) return;
        taps.clear();
        try {
            for (int i = 0; i < a.length(); i++) {
                JSONObject t = a.getJSONObject(i);
                taps.add(new float[] { t.optInt("i"), (float) t.optDouble("x"), (float) t.optDouble("y"), (float) t.optDouble("w"), (float) t.optDouble("h"), (float) t.optDouble("r"), t.optBoolean("pin") ? 1 : 0 });
            }
        } catch (Exception ignored) { }
    }

    /** The smallest tappable box holding the point (CSS px, content or bar coordinates). */
    private float[] hit(float x, float y, boolean pin) {
        float[] best = null;
        for (float[] t : taps) {
            if ((t[6] == 1) != pin) continue;
            if (x >= t[1] && x <= t[1] + t[3] && y >= t[2] && y <= t[2] + t[4] && (best == null || t[3] * t[4] < best[3] * best[4])) best = t;
        }
        return best;
    }

    private void showPress(float[] t, FrameLayout in) {
        hidePress();
        if (t == null || in == null) return;
        press = new View(getContext());
        GradientDrawable d = new GradientDrawable();
        d.setColor(0x14000000);
        d.setCornerRadius(t[5] * dpr);
        press.setBackground(d);
        press.setZ(200);
        FrameLayout.LayoutParams lp = new FrameLayout.LayoutParams(px(t[3], dpr), px(t[4], dpr));
        lp.leftMargin = px(t[1], dpr); lp.topMargin = px(t[2], dpr);
        in.addView(press, lp);
    }
    private void hidePress() { if (press != null && press.getParent() instanceof ViewGroup) ((ViewGroup) press.getParent()).removeView(press); press = null; }

    @SuppressLint("ClickableViewAccessibility")
    private void touches(FrameLayout in, boolean pin) {
        final float[][] down = new float[1][];
        GestureDetector g = new GestureDetector(getContext(), new GestureDetector.SimpleOnGestureListener() {
            @Override public boolean onDown(MotionEvent e) { down[0] = hit(e.getX() / dpr, e.getY() / dpr, pin); return true; }
            @Override public void onShowPress(MotionEvent e) { showPress(down[0], in); }
            @Override public boolean onSingleTapUp(MotionEvent e) {
                float[] t = down[0];
                if (t == null) return false;
                showPress(t, in);
                main.postDelayed(ScreenPlugin.this::hidePress, 160);
                JSObject o = new JSObject(); o.put("i", (int) t[0]);
                notifyListeners("tap", o);
                return true;
            }
        });
        in.setOnTouchListener((v, e) -> {
            boolean r = g.onTouchEvent(e);
            if (e.getActionMasked() == MotionEvent.ACTION_CANCEL || (e.getActionMasked() == MotionEvent.ACTION_UP && press != null)) main.postDelayed(this::hidePress, 120);
            return r;
        });
    }

    private void sendScroll(boolean now) {
        long t = System.currentTimeMillis();
        if (!now && t - lastSent < 100) return;
        lastSent = t;
        JSObject o = new JSObject(); o.put("y", scroll == null ? 0 : scroll.getScrollY() / dpr);
        notifyListeners("scroll", o);
    }

    @PluginMethod
    public void show(PluginCall call) {
        AccessibilityManager am = (AccessibilityManager) getContext().getSystemService(Context.ACCESSIBILITY_SERVICE);
        if (am != null && am.isTouchExplorationEnabled()) { call.reject("screen reader"); return; }
        final float d = call.getFloat("dpr", 1f);
        final double h = call.getDouble("h", 0.0), y = call.getDouble("y", 0.0), top = call.getDouble("top", 0.0);
        final String bg = call.getString("bg", "#ff000000");
        final boolean isRtl = Boolean.TRUE.equals(call.getBoolean("rtl", false));
        final JSArray parts = call.getArray("parts");
        final JSArray tp = call.getArray("taps");
        getActivity().runOnUiThread(() -> {
            try {
                WebView w = web();
                if (w == null || !(w.getParent() instanceof ViewGroup)) { call.reject("no page"); return; }
                ViewGroup parent = (ViewGroup) w.getParent();
                dpr = d; rtl = isRtl;
                if (root != null && root.getParent() instanceof ViewGroup) ((ViewGroup) root.getParent()).removeView(root);
                root = new Root(getContext());
                try { root.setBackgroundColor(Color.parseColor(bg)); } catch (Exception e) { root.setBackgroundColor(Color.BLACK); }
                scroll = new ScrollView(getContext());
                scroll.setVerticalScrollBarEnabled(false);
                scroll.setOverScrollMode(View.OVER_SCROLL_IF_CONTENT_SCROLLS);
                content = new FrameLayout(getContext());
                content.setMinimumHeight(px(h, dpr));
                JSObject grad = call.getObject("grad");
                if (grad != null) content.setBackground(gradient(grad, dpr));
                scroll.addView(content, new FrameLayout.LayoutParams(ViewGroup.LayoutParams.MATCH_PARENT, px(h, dpr)));
                bar = new FrameLayout(getContext());
                root.addView(scroll, new FrameLayout.LayoutParams(ViewGroup.LayoutParams.MATCH_PARENT, ViewGroup.LayoutParams.MATCH_PARENT));
                root.addView(bar, new FrameLayout.LayoutParams(ViewGroup.LayoutParams.MATCH_PARENT, px(top, dpr)));
                bar.setZ(4);
                touches(content, false);
                touches(bar, true);
                scroll.setOnScrollChangeListener((v, sx, sy, ox, oy) -> { hidePress(); sendScroll(false); main.removeCallbacks(settled); main.postDelayed(settled, 140); });
                // Views of an earlier show of this screen: their pictures are kept (`pics`), the views made again.
                views.clear();
                setTaps(tp);
                ViewGroup.MarginLayoutParams lp = new ViewGroup.MarginLayoutParams(w.getWidth(), w.getHeight());
                lp.leftMargin = w.getLeft(); lp.topMargin = w.getTop();
                place(parts, () -> {
                    if (root == null) { call.reject("gone"); return; }
                    parent.addView(root, parent.indexOfChild(w) + 1, lp);
                    scroll.post(() -> scroll.scrollTo(0, px(y, dpr)));
                    call.resolve();
                });
            } catch (Exception e) { call.reject(String.valueOf(e)); }
        });
    }
    private final Runnable settled = () -> sendScroll(true);

    /** The screen's own top-to-bottom gradient behind the blocks (Learn's sky), held to its first / last colour
     *  outside y0…y1. */
    private static android.graphics.drawable.Drawable gradient(JSObject g, float d) {
        try {
            final float y0 = (float) g.getDouble("y0") * d, y1 = (float) g.getDouble("y1") * d;
            JSONArray st = g.getJSONArray("stops");
            final int[] cs = new int[st.length()]; final float[] pos = new float[st.length()];
            for (int i = 0; i < st.length(); i++) { JSONArray e = st.getJSONArray(i); pos[i] = (float) e.getDouble(0); cs[i] = Color.parseColor(e.getString(1)); }
            android.graphics.drawable.ShapeDrawable sd = new android.graphics.drawable.ShapeDrawable(new android.graphics.drawable.shapes.RectShape());
            sd.setShaderFactory(new android.graphics.drawable.ShapeDrawable.ShaderFactory() {
                @Override public android.graphics.Shader resize(int w, int h) {
                    return new android.graphics.LinearGradient(0, y0, 0, Math.max(y0 + 1, y1), cs, pos, android.graphics.Shader.TileMode.CLAMP);
                }
            });
            return sd;
        } catch (Exception e) { return null; }
    }

    @PluginMethod
    public void update(PluginCall call) {
        final JSArray parts = call.getArray("parts");
        final JSArray gone = call.getArray("gone");
        final JSArray tp = call.getArray("taps");
        final Double h = call.getDouble("h"), top = call.getDouble("top");
        getActivity().runOnUiThread(() -> {
            if (content == null) { call.reject("not shown"); return; }
            if (gone != null) {
                try {
                    for (int i = 0; i < gone.length(); i++) {
                        int id = gone.getInt(i);
                        ImageView v = views.remove(id);
                        if (v != null && v.getParent() instanceof ViewGroup) ((ViewGroup) v.getParent()).removeView(v);
                        pics.remove(id);
                    }
                } catch (Exception ignored) { }
            }
            if (h != null) { ViewGroup.LayoutParams lp = content.getLayoutParams(); lp.height = px(h, dpr); content.setLayoutParams(lp); }
            if (top != null) { ViewGroup.LayoutParams lp = bar.getLayoutParams(); lp.height = px(top, dpr); bar.setLayoutParams(lp); }
            setTaps(tp);
            place(parts, call::resolve);
        });
    }

    @PluginMethod
    public void release(PluginCall call) {
        getActivity().runOnUiThread(() -> {
            hidePress();
            if (root != null) root.released = true;
            if (scroll != null) scroll.fling(0); // a fling still running stops where it is
            JSObject o = new JSObject(); o.put("y", scroll == null ? 0 : scroll.getScrollY() / dpr);
            call.resolve(o);
        });
    }

    @PluginMethod
    public void gone(PluginCall call) {
        final boolean forget = Boolean.TRUE.equals(call.getBoolean("forget", false));
        getActivity().runOnUiThread(() -> {
            main.removeCallbacks(settled);
            hidePress();
            if (root != null && root.getParent() instanceof ViewGroup) ((ViewGroup) root.getParent()).removeView(root);
            root = null; scroll = null; content = null; bar = null;
            views.clear();
            if (forget) pics.clear();
            call.resolve();
        });
    }
}
