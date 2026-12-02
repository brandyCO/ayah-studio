package com.brandyco.ayahstudio;

import android.annotation.SuppressLint;
import android.content.Context;
import android.graphics.Bitmap;
import android.graphics.BitmapFactory;
import android.graphics.Color;
import android.animation.ValueAnimator;
import android.graphics.drawable.GradientDrawable;
import android.view.animation.PathInterpolator;
import android.os.Handler;
import android.os.Looper;
import android.util.Base64;
import android.view.GestureDetector;
import android.view.MotionEvent;
import android.view.View;
import android.view.ViewGroup;
import android.view.accessibility.AccessibilityManager;
import android.webkit.WebView;
import android.graphics.Rect;
import android.widget.FrameLayout;
import android.widget.HorizontalScrollView;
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
    private FrameLayout content, bar, fixd;
    private View press;
    private float dpr = 1f;
    private boolean rtl;
    private final Map<Integer, ImageView> views = new HashMap<>();
    private final Map<Integer, Bitmap> pics = new HashMap<>();
    private final List<float[]> taps = new ArrayList<>(); // i, x, y, w, h, r, pin, hold
    private final Map<Integer, double[]> sticks = new HashMap<>(); // sticky inside the screen: top, bottom, box top, box bottom, y, h
    // Rows that scroll sideways (Notifications' tabs): the whole row's picture in a sideways scroll of its own.
    private final Map<Integer, HorizontalScrollView> strips = new HashMap<>();
    private final Map<Integer, float[]> stripAt = new HashMap<>(); // x, y, w, h, where the page had it scrolled, bar
    private final GestureDetector[] detectors = new GestureDetector[3]; // content, bar, fixed
    private long lastSent;

    @Override public void load() { self = this; }

    /** How far the phone has scrolled the screen it shows (px), or -1 while the page scrolls itself. StageView moves
     *  the characters, people and pictures pinned to the page by this, so they ride the native scroll exactly. Kept
     *  until the view is taken away (`gone`), by when the page stands at the same place. Main thread. */
    int scrolled() { return root != null && root.getParent() != null && scroll != null ? scroll.getScrollY() : -1; }

    // Side by side panes (Ranks' League · Friends · Global): a sideways drag moves this one and the picture of the one
    // beside it with the finger; let go past its point it slides on and the page is told (`page`), else springs back.
    private final ImageView[] side = new ImageView[2]; // [0] the pane on the left, [1] on the right
    private boolean pager, paging;
    private double paneTop, paneBar;
    private ValueAnimator slide;

    /** The page's root: takes no touches once released (the page answers them); takes a sideways drag between panes. */
    /** The layer of what stays put: takes a touch only where it has something to tap. */
    private class Fixed extends FrameLayout {
        Fixed(Context c) { super(c); }
        @Override public boolean dispatchTouchEvent(MotionEvent e) {
            if (e.getActionMasked() == MotionEvent.ACTION_DOWN && hit(e.getX() / dpr, e.getY() / dpr, 2) == null) return false;
            return super.dispatchTouchEvent(e);
        }
    }

    private class Root extends FrameLayout {
        boolean released;
        private float x0, y0, dx; private long t0; private int axis; // 0 undecided, 1 sideways, 2 up and down
        Root(Context c) { super(c); }
        @Override public boolean dispatchTouchEvent(MotionEvent e) { return !released && !paging && super.dispatchTouchEvent(e); }
        @Override public boolean onInterceptTouchEvent(MotionEvent e) {
            if (released) return true;
            if (!pager) return super.onInterceptTouchEvent(e);
            switch (e.getActionMasked()) {
                case MotionEvent.ACTION_DOWN: x0 = e.getX(); y0 = e.getY(); axis = inStrip(e) ? 2 : 0; dx = 0; break;
                case MotionEvent.ACTION_MOVE:
                    if (axis == 0) {
                        float ax = Math.abs(e.getX() - x0), ay = Math.abs(e.getY() - y0);
                        if (ax < 10 * dpr && ay < 10 * dpr) break;
                        axis = ax > ay * 1.2f ? 1 : 2;
                        if (axis == 1) { x0 = e.getX(); t0 = System.currentTimeMillis(); dragStart(); return true; }
                    }
                    break;
                default: break;
            }
            return super.onInterceptTouchEvent(e);
        }
        @SuppressLint("ClickableViewAccessibility")
        @Override public boolean onTouchEvent(MotionEvent e) {
            if (axis != 1) return super.onTouchEvent(e);
            int a = e.getActionMasked();
            if (a == MotionEvent.ACTION_MOVE) { dx = e.getX() - x0; dragTo(dx); }
            else if (a == MotionEvent.ACTION_UP || a == MotionEvent.ACTION_CANCEL) { axis = 0; dragEnd(dx, System.currentTimeMillis() - t0, a == MotionEvent.ACTION_CANCEL); }
            return true;
        }
    }

    /** A touch on a sideways row: it scrolls the row, never the panes. */
    private boolean inStrip(MotionEvent e) {
        Rect r = new Rect();
        for (HorizontalScrollView h : strips.values()) if (h.getGlobalVisibleRect(r) && r.contains((int) e.getRawX(), (int) e.getRawY())) return true;
        return false;
    }

    private float width() { return root == null ? 0 : root.getWidth(); }
    private void dragStart() {
        hidePress();
        if (slide != null) slide.cancel();
        float y = (float) Math.max(paneTop - (scroll == null ? 0 : scroll.getScrollY() / dpr), paneBar) * dpr;
        for (ImageView v : side) if (v != null) v.setTranslationY(y);
    }
    /** `dx` px: this pane and the ones beside it moved together (held back at the first and last). */
    private void dragTo(float dx) {
        ImageView to = dx < 0 ? side[1] : side[0];
        float d = to == null || to.getDrawable() == null ? dx / 4 : dx, w = width();
        if (scroll != null) scroll.setTranslationX(d);
        if (side[0] != null) side[0].setTranslationX(d - w);
        if (side[1] != null) side[1].setTranslationX(d + w);
    }
    private void dragEnd(float dx, long ms, boolean cancel) {
        float w = width();
        ImageView to = dx < 0 ? side[1] : side[0];
        boolean fling = Math.abs(dx / dpr) / Math.max(1, ms) > 0.45f;
        boolean go = !cancel && to != null && to.getDrawable() != null && (Math.abs(dx) > w * 0.22f || (fling && Math.abs(dx) > 30 * dpr));
        float from = scroll == null ? 0 : scroll.getTranslationX(), end = go ? (dx < 0 ? -w : w) : 0;
        if (go) paging = true;
        slide = ValueAnimator.ofFloat(from, end);
        slide.setDuration(go ? Math.round(Math.max(150, 300 * (1 - Math.abs(dx) / w))) : 240);
        slide.setInterpolator(new PathInterpolator(.22f, .8f, .24f, 1f));
        slide.addUpdateListener((an) -> {
            float d = (float) an.getAnimatedValue();
            if (scroll != null) scroll.setTranslationX(d);
            if (side[0] != null) side[0].setTranslationX(d - w);
            if (side[1] != null) side[1].setTranslationX(d + w);
        });
        if (go) slide.addListener(new android.animation.AnimatorListenerAdapter() {
            @Override public void onAnimationEnd(android.animation.Animator an) { JSObject o = new JSObject(); o.put("s", dx < 0 ? 1 : -1); notifyListeners("page", o); }
        });
        slide.start();
    }

    /** The panes beside this one (`sides`: s -1 left, 1 right, img or null when there is none) and where they stand. */
    private void setSides(PluginCall call) {
        JSObject pg = call.getObject("pager");
        if (pg == null) return;
        pager = pg.optBoolean("on");
        paneTop = pg.optDouble("top", 0); paneBar = pg.optDouble("bar", 0);
        final JSArray sides = call.getArray("sides");
        if (sides == null) return;
        final List<JSONObject> list = new ArrayList<>();
        try { for (int i = 0; i < sides.length(); i++) list.add(sides.getJSONObject(i)); } catch (Exception ignored) { }
        decoder.execute(() -> {
            final Bitmap[] got = new Bitmap[2]; final boolean[] set = new boolean[2];
            for (JSONObject o : list) {
                int k = o.optInt("s") < 0 ? 0 : 1;
                if (!o.has("img")) continue;
                set[k] = true;
                String img = o.isNull("img") ? "" : o.optString("img", "");
                got[k] = img.isEmpty() ? null : decode(img);
            }
            main.post(() -> {
                if (root == null) return;
                for (int k = 0; k < 2; k++) {
                    if (!set[k]) continue;
                    if (side[k] == null) {
                        side[k] = new ImageView(getContext());
                        side[k].setScaleType(ImageView.ScaleType.FIT_START);
                        side[k].setImportantForAccessibility(View.IMPORTANT_FOR_ACCESSIBILITY_NO);
                        side[k].setZ(1);
                        root.addView(side[k], new FrameLayout.LayoutParams(ViewGroup.LayoutParams.MATCH_PARENT, ViewGroup.LayoutParams.MATCH_PARENT));
                        side[k].setTranslationX(k == 0 ? -root.getWidth() - 1e4f : root.getWidth() + 1e4f);
                    }
                    side[k].setImageBitmap(got[k]);
                }
            });
        });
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
                    FrameLayout into = pin ? bar : p.optBoolean("fix") && fixd != null ? fixd : content;
                    JSONArray hx = p.optJSONArray("hx");
                    if (hx != null && hx.length() == 2) { strip(id, p, hx, b, into, pin); continue; }
                    ImageView v = views.get(id);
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
                    JSONArray st = p.optJSONArray("st");
                    if (st != null && st.length() == 4) sticks.put(id, new double[] { st.optDouble(0), st.optDouble(1), st.optDouble(2), st.optDouble(3), p.optDouble("y"), p.optDouble("h") });
                    else sticks.remove(id);
                }
                applySticks();
                done.run();
            });
        });
    }

    @SuppressLint("ClickableViewAccessibility")
    private void strip(int id, JSONObject p, JSONArray hx, Bitmap b, FrameLayout into, boolean pin) {
        ImageView old = views.remove(id);
        if (old != null && old.getParent() instanceof ViewGroup) ((ViewGroup) old.getParent()).removeView(old);
        float full = (float) hx.optDouble(0), x = (float) p.optDouble("x"), y = (float) p.optDouble("y"), w = (float) p.optDouble("w"), h = (float) p.optDouble("h");
        HorizontalScrollView hs = strips.get(id);
        float[] at = stripAt.get(id);
        if (hs == null || hs.getParent() != into) {
            if (hs != null && hs.getParent() instanceof ViewGroup) ((ViewGroup) hs.getParent()).removeView(hs);
            hs = new HorizontalScrollView(getContext());
            hs.setHorizontalScrollBarEnabled(false);
            hs.setOverScrollMode(View.OVER_SCROLL_IF_CONTENT_SCROLLS);
            hs.setImportantForAccessibility(View.IMPORTANT_FOR_ACCESSIBILITY_NO);
            ImageView iv = new ImageView(getContext());
            iv.setScaleType(ImageView.ScaleType.FIT_XY);
            hs.addView(iv);
            final HorizontalScrollView me = hs;
            // Taps and long presses on the row's chips: the layer's own detector, in the layer's coordinates.
            hs.setOnTouchListener((v, e) -> {
                GestureDetector g = detectors[pin ? 1 : 0]; // (a row of the content or the bar)
                if (g != null) { MotionEvent c = MotionEvent.obtain(e); c.offsetLocation(me.getLeft() - me.getScrollX(), me.getTop()); g.onTouchEvent(c); c.recycle(); }
                if (e.getActionMasked() == MotionEvent.ACTION_MOVE && press != null && Math.abs(me.getScrollX() - (int) (stripAt.get(id)[4] * dpr)) > 0) hidePress();
                return false;
            });
            into.addView(hs);
            strips.put(id, hs);
            at = new float[] { x, y, w, h, (float) hx.optDouble(1), pin ? 1 : 0 };
            final int off = px(at[4], dpr);
            hs.post(() -> me.scrollTo(off, 0));
        }
        at = new float[] { x, y, w, h, at[4], pin ? 1 : 0 };
        stripAt.put(id, at);
        hs.setZ((float) p.optDouble("z", 1));
        FrameLayout.LayoutParams lp = new FrameLayout.LayoutParams(px(w, dpr), px(h, dpr));
        lp.leftMargin = px(x, dpr); lp.topMargin = px(y, dpr);
        hs.setLayoutParams(lp);
        JSONArray st = p.optJSONArray("st");
        if (st != null && st.length() == 4) sticks.put(id, new double[] { st.optDouble(0), st.optDouble(1), st.optDouble(2), st.optDouble(3), y, h });
        else sticks.remove(id);
        ImageView iv = (ImageView) hs.getChildAt(0);
        iv.setImageBitmap(b);
        iv.setLayoutParams(new FrameLayout.LayoutParams(px(full, dpr), px(h, dpr)));
    }

    /** A point (CSS px, content) on a block that shows stuck: where that spot stands unstuck (taps are kept there). */
    private float unstuck(float y) {
        float best = y, z = -1;
        for (Map.Entry<Integer, double[]> e : sticks.entrySet()) {
            View v = views.get(e.getKey());
            if (v == null) v = strips.get(e.getKey());
            if (v == null) continue;
            double[] k = e.getValue();
            float t = v.getTranslationY() / dpr;
            if (t != 0 && y >= k[4] + t && y <= k[4] + t + k[5] && v.getZ() >= z) { z = v.getZ(); best = y - t; }
        }
        return best;
    }

    /** How far (CSS px) the sideways row under the point has been scrolled since the page drew it (0 elsewhere). */
    private float moved(float x, float y, int layer) {
        for (Map.Entry<Integer, float[]> e : stripAt.entrySet()) {
            float[] a = e.getValue();
            HorizontalScrollView h = strips.get(e.getKey());
            if (h == null || (int) a[5] != layer) continue;
            if (x >= a[0] && x <= a[0] + a[2] && y >= a[1] && y <= a[1] + a[3]) return h.getScrollX() / dpr - a[4];
        }
        return 0;
    }

    private void setTaps(JSArray a) {
        if (a == null) return;
        taps.clear();
        try {
            for (int i = 0; i < a.length(); i++) {
                JSONObject t = a.getJSONObject(i);
                taps.add(new float[] { t.optInt("i"), (float) t.optDouble("x"), (float) t.optDouble("y"), (float) t.optDouble("w"), (float) t.optDouble("h"), (float) t.optDouble("r"), t.optBoolean("pin") ? 1 : t.optBoolean("fix") ? 2 : 0, t.optBoolean("hold") ? 1 : 0 });
            }
        } catch (Exception ignored) { }
    }

    /** The smallest tappable box holding the point (CSS px, content or bar coordinates). */
    private float[] hit(float x, float y, int layer) {
        float y0 = y;
        if (layer == 0) y = unstuck(y);
        float d = moved(x, y, layer);
        float[] t = pick(x + d, y, layer);
        if (t == null || (d == 0 && y == y0)) return t;
        float[] c = t.clone(); c[1] -= d; c[2] += y0 - y; // where it shows now (the press)
        return c;
    }
    private float[] pick(float x, float y, int layer) {
        float[] best = null;
        for (float[] t : taps) {
            if ((int) t[6] != layer) continue;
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
    private void touches(FrameLayout in, int layer) {
        final float[][] down = new float[1][];
        GestureDetector g = detectors[layer] = new GestureDetector(getContext(), new GestureDetector.SimpleOnGestureListener() {
            @Override public boolean onDown(MotionEvent e) { down[0] = hit(e.getX() / dpr, e.getY() / dpr, layer); return true; }
            @Override public void onShowPress(MotionEvent e) { showPress(down[0], in); }
            @Override public void onLongPress(MotionEvent e) {
                float[] t = down[0];
                if (t == null || t.length < 8 || t[7] != 1) return;
                hidePress();
                JSObject o = new JSObject(); o.put("i", (int) t[0]);
                notifyListeners("hold", o);
            }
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

    /** Sticky blocks kept where CSS keeps them (CSS px): within their box, under `top` / above `bottom` of the screen. */
    private void applySticks() {
        if (scroll == null) return;
        double sy = scroll.getScrollY() / dpr, vh = scroll.getHeight() / dpr;
        for (Map.Entry<Integer, double[]> e : sticks.entrySet()) {
            View v = views.get(e.getKey());
            if (v == null) v = strips.get(e.getKey());
            if (v == null) continue;
            double[] k = e.getValue();
            double y = k[4], h = k[5];
            if (k[0] >= 0) y = Math.max(y, Math.min(sy + k[0], k[3] - h));
            if (k[1] >= 0) y = Math.min(y, Math.max(sy + vh - k[1] - h, k[2]));
            v.setTranslationY((float) ((y - k[4]) * dpr));
        }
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
                side[0] = side[1] = null; paging = false; pager = false;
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
                // What stays put on the screen (a dock above the tab bar): over everything, touches passing through it
                // wherever it has nothing to tap.
                fixd = new Fixed(getContext());
                root.addView(fixd, new FrameLayout.LayoutParams(ViewGroup.LayoutParams.MATCH_PARENT, ViewGroup.LayoutParams.MATCH_PARENT));
                fixd.setZ(5);
                touches(content, 0);
                touches(bar, 1);
                touches(fixd, 2);
                scroll.setOnScrollChangeListener((v, sx, sy, ox, oy) -> { hidePress(); applySticks(); sendScroll(false); main.removeCallbacks(settled); main.postDelayed(settled, 140); });
                // Views of an earlier show of this screen: their pictures are kept (`pics`), the views made again.
                views.clear(); sticks.clear(); strips.clear(); stripAt.clear();
                setTaps(tp);
                ViewGroup.MarginLayoutParams lp = new ViewGroup.MarginLayoutParams(w.getWidth(), w.getHeight());
                lp.leftMargin = w.getLeft(); lp.topMargin = w.getTop();
                setSides(call);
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
                        sticks.remove(id);
                    }
                } catch (Exception ignored) { }
            }
            if (h != null) { ViewGroup.LayoutParams lp = content.getLayoutParams(); lp.height = px(h, dpr); content.setLayoutParams(lp); }
            if (top != null) { ViewGroup.LayoutParams lp = bar.getLayoutParams(); lp.height = px(top, dpr); bar.setLayoutParams(lp); }
            setTaps(tp);
            setSides(call);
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
            JSObject hx = new JSObject();
            for (Map.Entry<Integer, HorizontalScrollView> e : strips.entrySet()) hx.put(String.valueOf(e.getKey()), e.getValue().getScrollX() / dpr);
            o.put("hx", hx);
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
            if (slide != null) slide.cancel();
            root = null; scroll = null; content = null; bar = null; fixd = null; side[0] = side[1] = null; paging = false; pager = false;
            views.clear();
            sticks.clear(); strips.clear(); stripAt.clear();
            if (forget) pics.clear();
            call.resolve();
        });
    }
}
