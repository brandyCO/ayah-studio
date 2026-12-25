package com.brandyco.ayahstudio;

import android.animation.Animator;
import android.animation.AnimatorListenerAdapter;
import android.animation.ValueAnimator;
import android.graphics.Bitmap;
import android.graphics.Canvas;
import android.graphics.Color;
import android.graphics.Rect;
import android.os.Build;
import android.os.Handler;
import android.os.Looper;
import android.view.PixelCopy;
import android.view.View;
import android.view.ViewGroup;
import android.view.animation.PathInterpolator;
import android.webkit.WebView;
import android.widget.FrameLayout;
import android.widget.ImageView;

import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;

/**
 * The app's frame moved natively (src/native/shellMove.ts; going native, phase 3): screens sliding in and out, sheets
 * rising. `freeze` lays a picture of the window, exactly as it is on the glass, over the page; the page then changes
 * underneath, unseen; `play` moves the picture and the page itself (the web view's own transform, nothing redrawn) on
 * Android's animation clock, so a busy page never stutters the move. Whatever goes wrong, the picture goes and the
 * page shows as it is: it never stays frozen (`SAFETY`).
 */
@CapacitorPlugin(name = "Shell")
public class ShellPlugin extends Plugin {
    private static final long SAFETY = 1500; // ms a picture may wait for its move
    private final Handler main = new Handler(Looper.getMainLooper());
    private ImageView pic;   // the frozen picture
    private View shade;      // the darkening over what is left behind / the sheet's dim
    private FrameLayout band; // the sheet's rise: the picture, cut off at the sheet's moving top
    private Bitmap shot, spare;
    private ValueAnimator anim;
    private View hiddenStage;
    private final Runnable safety = this::end;
    // The smoothness meter (`stat`): the last move's frames, slow ones (> 20 ms apart), the worst gap, its length.
    private long statLast, statStart; private int statFrames, statSlow; private float statWorst;
    // iOS-like ease out: fast start, long soft landing.
    private static final PathInterpolator EASE = new PathInterpolator(0.2f, 0.85f, 0.25f, 1f);

    private WebView web() { return getBridge() == null ? null : getBridge().getWebView(); }

    /** Everything back as the page is: picture gone, page in place, the native stage drawn again. */
    private void end() {
        main.removeCallbacks(safety);
        if (anim != null) { ValueAnimator a = anim; anim = null; a.removeAllListeners(); a.removeAllUpdateListeners(); a.cancel(); }
        WebView w = web();
        if (w != null) { w.setTranslationX(0); w.setTranslationY(0); }
        if (hiddenStage != null) { hiddenStage.setAlpha(1); hiddenStage = null; }
        for (View v : new View[] { band, pic, shade }) {
            if (v != null && v.getParent() instanceof ViewGroup) ((ViewGroup) v.getParent()).removeView(v);
        }
        if (band != null) band.removeAllViews();
        band = null; pic = null; shade = null;
        if (shot != null) { spare = shot; shot = null; } // kept for the next picture (no 10 MB allocation per move)
    }

    private Bitmap bitmap(int w, int h) {
        if (spare != null && !spare.isRecycled() && spare.getWidth() == w && spare.getHeight() == h) { Bitmap b = spare; spare = null; return b; }
        if (spare != null) { spare.recycle(); spare = null; }
        return Bitmap.createBitmap(w, h, Bitmap.Config.ARGB_8888);
    }

    /** The page's own place in its parent (the system bars' room included). */
    private static ViewGroup.MarginLayoutParams same(View web) {
        ViewGroup.MarginLayoutParams lp = new ViewGroup.MarginLayoutParams(web.getWidth(), web.getHeight());
        lp.leftMargin = web.getLeft(); lp.topMargin = web.getTop();
        return lp;
    }

    /** The native stage (StageView) beside the page, if any. */
    private View stageOf(ViewGroup parent) {
        for (int i = 0; i < parent.getChildCount(); i++) if (parent.getChildAt(i) instanceof StageView) return parent.getChildAt(i);
        return null;
    }

    @PluginMethod
    public void freeze(PluginCall call) {
        getActivity().runOnUiThread(() -> {
            try {
                end();
                WebView w = web();
                if (w == null || !(w.getParent() instanceof ViewGroup) || w.getWidth() <= 0 || w.getHeight() <= 0) { call.reject("no page"); return; }
                // A screen the phone scrolls (ScreenPlugin) is in the picture taken now: its own view goes, so the move
                // carries the picture and the page alone.
                final ScreenPlugin scr = ScreenPlugin.self;
                final ViewGroup parent = (ViewGroup) w.getParent();
                final Bitmap b = bitmap(w.getWidth(), w.getHeight());
                final Runnable place = () -> {
                    try {
                        if (w.getParent() != parent) { spare = b; call.reject("moved"); return; }
                        shot = b;
                        pic = new ImageView(getContext());
                        pic.setScaleType(ImageView.ScaleType.FIT_XY);
                        pic.setImageBitmap(b);
                        pic.setClickable(true); // taps wait until the move is over
                        pic.setImportantForAccessibility(View.IMPORTANT_FOR_ACCESSIBILITY_NO);
                        parent.addView(pic, parent.indexOfChild(w) + 1, same(w));
                        if (scr != null) scr.dropNow();
                        main.postDelayed(safety, SAFETY);
                        call.resolve();
                    } catch (Exception e) { end(); call.reject(String.valueOf(e)); }
                };
                if (Build.VERSION.SDK_INT >= 26) {
                    int[] at = new int[2];
                    w.getLocationInWindow(at);
                    Rect r = new Rect(at[0], at[1], at[0] + w.getWidth(), at[1] + w.getHeight());
                    // The window as shown (the page with the native tab bar and characters over it), straight off the glass.
                    PixelCopy.request(getActivity().getWindow(), r, b, (res) -> {
                        if (res == PixelCopy.SUCCESS) place.run();
                        else { spare = b; call.reject("copy " + res); }
                    }, main);
                } else {
                    w.draw(new Canvas(b));
                    place.run();
                }
            } catch (Exception e) { end(); call.reject(String.valueOf(e)); }
        });
    }

    @PluginMethod
    public void thaw(PluginCall call) {
        getActivity().runOnUiThread(() -> { end(); call.resolve(); });
    }

    /** kind: push (the new screen slides in over the old), pop (the old slides away), up (a sheet rises from the
     *  bottom; `top`: its top, CSS px; `dim`: its backdrop #aarrggbb), down (a sheet closing, `top` as up), fade. */
    @PluginMethod
    public void play(PluginCall call) {
        final String kind = call.getString("kind", "fade");
        final boolean rtl = Boolean.TRUE.equals(call.getBoolean("rtl", false));
        final float dpr = call.getFloat("dpr", 1f);
        final float top = call.getFloat("top", 0f) * dpr;
        final int ms = Math.max(60, Math.min(800, call.getInt("ms", 300)));
        int dimC;
        try { dimC = Color.parseColor(call.getString("dim", "#73000000")); } catch (Exception e) { dimC = 0x73000000; }
        final int dim = dimC;
        getActivity().runOnUiThread(() -> {
            try {
                WebView w = web();
                if (pic == null || w == null || !(w.getParent() instanceof ViewGroup)) { end(); call.resolve(); return; }
                main.removeCallbacks(safety);
                main.postDelayed(safety, ms + 900L);
                ViewGroup parent = (ViewGroup) w.getParent();
                // One move per picture: a second play would find it inside the last one's band and lose that band on the screen.
                if (pic.getParent() != parent) { end(); call.resolve(); return; }
                hiddenStage = stageOf(parent);
                if (hiddenStage != null) hiddenStage.setAlpha(0); // characters come back where the page puts them
                final float W = w.getWidth(), H = w.getHeight(), dir = rtl ? -1 : 1;
                shade = new View(getContext());
                shade.setImportantForAccessibility(View.IMPORTANT_FOR_ACCESSIBILITY_NO);
                ValueAnimator.AnimatorUpdateListener step;
                long dur = ms;
                switch (kind) {
                    case "push": {
                        // The picture goes under the page; the page slides in from the side over it.
                        parent.removeView(pic);
                        int i = parent.indexOfChild(w);
                        parent.addView(pic, i, same(w));
                        shade.setBackgroundColor(Color.BLACK); shade.setAlpha(0);
                        parent.addView(shade, i + 1, same(w));
                        w.setTranslationX(dir * W);
                        step = (a) -> { float e = (float) a.getAnimatedValue();
                            w.setTranslationX(dir * W * (1 - e)); pic.setTranslationX(-dir * W * 0.28f * e); shade.setAlpha(0.14f * e); };
                        break;
                    }
                    case "pop": {
                        int i = parent.indexOfChild(pic);
                        shade.setBackgroundColor(Color.BLACK); shade.setAlpha(0.14f);
                        parent.addView(shade, i, same(w)); // over the page, under the picture
                        w.setTranslationX(-dir * W * 0.28f);
                        step = (a) -> { float e = (float) a.getAnimatedValue();
                            w.setTranslationX(-dir * W * 0.28f * (1 - e)); pic.setTranslationX(dir * W * e); shade.setAlpha(0.14f * (1 - e)); };
                        break;
                    }
                    case "up": {
                        final float rise = Math.max(1, H - top);
                        // The picture (and the dim over it) only above the sheet's moving top; the page, with the
                        // sheet open in it, rises from below.
                        // The band shows the picture in a new view of its own. The page's parent is a CoordinatorLayout, which keeps a
                        // list of its children until its next measure: the frozen view moved into the band took FrameLayout params,
                        // and a view removed from that parent before the next frame (thaw, a fast next move) made it read them as its
                        // own and close the app (ClassCastException, QA gate fast moves 2026-12-25). Left with its own params, the
                        // removed view is harmless there, as any child the CoordinatorLayout lets go of.
                        int i = parent.indexOfChild(pic);
                        ImageView face = new ImageView(getContext());
                        face.setScaleType(ImageView.ScaleType.FIT_XY);
                        face.setImageBitmap(shot);
                        face.setImportantForAccessibility(View.IMPORTANT_FOR_ACCESSIBILITY_NO);
                        parent.removeView(pic);
                        pic = face;
                        band = new FrameLayout(getContext());
                        band.setClickable(true);
                        band.setImportantForAccessibility(View.IMPORTANT_FOR_ACCESSIBILITY_NO);
                        band.addView(pic, new FrameLayout.LayoutParams((int) W, (int) H));
                        shade.setBackgroundColor(dim); shade.setAlpha(0);
                        band.addView(shade, new FrameLayout.LayoutParams((int) W, (int) H));
                        parent.addView(band, i, same(w));
                        band.setClipBounds(new Rect(0, 0, (int) W, (int) H));
                        w.setTranslationY(rise);
                        final Rect clip = new Rect();
                        step = (a) -> { float e = (float) a.getAnimatedValue();
                            float dy = rise * (1 - e);
                            w.setTranslationY(dy);
                            clip.set(0, 0, (int) W, (int) Math.ceil(top + dy));
                            band.setClipBounds(clip);
                            shade.setAlpha(Math.min(1, e * 1.4f)); };
                        break;
                    }
                    case "down": {
                        // A sheet closing: the page (sheet closed) is already underneath; the picture's part above the
                        // sheet (the dimmed screen) fades, the sheet's part slides down off the screen.
                        final float fall = Math.max(1, H - top);
                        ImageView low = new ImageView(getContext());
                        low.setScaleType(ImageView.ScaleType.FIT_XY);
                        low.setImageBitmap(shot);
                        low.setImportantForAccessibility(View.IMPORTANT_FOR_ACCESSIBILITY_NO);
                        parent.addView(low, parent.indexOfChild(pic) + 1, same(w));
                        low.setClipBounds(new Rect(0, (int) Math.floor(top), (int) W, (int) H));
                        pic.setClipBounds(new Rect(0, 0, (int) W, (int) Math.ceil(top)));
                        shade = low;
                        dur = Math.min(ms, 260);
                        step = (a) -> { float e = (float) a.getAnimatedValue();
                            pic.setAlpha(1 - e); low.setTranslationY(fall * e); };
                        break;
                    }
                    default: {
                        dur = Math.min(ms, 220);
                        step = (a) -> pic.setAlpha(1 - (float) a.getAnimatedValue());
                    }
                }
                final ValueAnimator a = ValueAnimator.ofFloat(0, 1);
                a.setDuration(dur);
                a.setInterpolator(EASE);
                a.addUpdateListener(step);
                statFrames = 0; statSlow = 0; statWorst = 0; statLast = 0;
                a.addUpdateListener((x) -> {
                    long t = System.nanoTime();
                    if (statLast == 0) statStart = t;
                    else { float g = (t - statLast) / 1e6f; statFrames++; if (g > 20) statSlow++; if (g > statWorst) statWorst = g; }
                    statLast = t;
                });
                a.addListener(new AnimatorListenerAdapter() {
                    @Override public void onAnimationEnd(Animator x) {
                        if (anim != a) return;
                        if ("up".equals(kind) && band != null) {
                            // Hand over to the page's own backdrop (same colour): a short fade, never a jump.
                            final View b = band;
                            anim = null;
                            b.animate().alpha(0).setDuration(110).withEndAction(() -> { if (band == b) end(); }).start();
                        } else end();
                    }
                });
                anim = a;
                // Starts with the next frame, once the page's new frame is on the glass; never when the move was ended before that
                // frame came (another screen opened, or the phone's back): its pictures are gone by then, and its first step
                // closed the app (QA 2026-12-25, 12x).
                w.postOnAnimation(() -> { if (anim == a) a.start(); });
                call.resolve();
            } catch (Exception e) { end(); call.reject(String.valueOf(e)); }
        });
    }

    @PluginMethod
    public void stat(PluginCall call) {
        getActivity().runOnUiThread(() -> {
            com.getcapacitor.JSObject o = new com.getcapacitor.JSObject();
            o.put("frames", statFrames); o.put("slow", statSlow); o.put("worst", Math.round(statWorst));
            o.put("ms", statLast == 0 ? 0 : Math.round((statLast - statStart) / 1e6));
            call.resolve(o);
        });
    }

    @Override
    protected void handleOnPause() {
        main.post(this::end);
        super.handleOnPause();
    }
}
