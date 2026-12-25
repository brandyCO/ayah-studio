package com.brandyco.ayahstudio;

import android.content.Intent;
import android.graphics.ImageDecoder;
import android.graphics.drawable.Animatable2;
import android.graphics.drawable.AnimatedImageDrawable;
import android.graphics.drawable.Drawable;
import android.os.Build;
import android.animation.Animator;
import android.animation.AnimatorListenerAdapter;
import android.os.Bundle;
import android.os.Handler;
import android.os.Looper;
import android.os.SystemClock;
import android.util.DisplayMetrics;
import android.util.Log;
import android.view.Gravity;
import android.view.MotionEvent;
import android.view.ViewGroup;
import android.view.animation.DecelerateInterpolator;
import android.widget.FrameLayout;
import android.widget.ImageView;
import androidx.core.splashscreen.SplashScreen;
import android.webkit.RenderProcessGoneDetail;
import android.webkit.WebView;
import com.getcapacitor.BridgeActivity;
import com.getcapacitor.WebViewListener;

public class AppActivity extends BridgeActivity {
    /** Dark by default for new installs (Marwan 2026-12-07); a phone updated from an earlier version keeps following the
     *  phone, as before. Settings → Appearance changes it (NativeUiPlugin.appearance). The app's night mode is what the
     *  web view reports as prefers-color-scheme, so the page, the native screens and the splash all follow it. */
    static void applyAppearance(android.content.Context c) {
        android.content.SharedPreferences p = c.getSharedPreferences("appearance", MODE_PRIVATE);
        String m = p.getString("mode", null);
        if (m == null) {
            boolean updated = false;
            try { android.content.pm.PackageInfo i = c.getPackageManager().getPackageInfo(c.getPackageName(), 0); updated = i.firstInstallTime != i.lastUpdateTime; } catch (Exception ignored) { }
            m = updated ? "system" : "dark";
            p.edit().putString("mode", m).apply();
        }
        androidx.appcompat.app.AppCompatDelegate.setDefaultNightMode("dark".equals(m) ? androidx.appcompat.app.AppCompatDelegate.MODE_NIGHT_YES
            : "light".equals(m) ? androidx.appcompat.app.AppCompatDelegate.MODE_NIGHT_NO : androidx.appcompat.app.AppCompatDelegate.MODE_NIGHT_FOLLOW_SYSTEM);
    }
    static boolean isNight(android.content.res.Resources r) {
        return (r.getConfiguration().uiMode & android.content.res.Configuration.UI_MODE_NIGHT_MASK) == android.content.res.Configuration.UI_MODE_NIGHT_YES;
    }
    /** Settings → Appearance turned the app day / night, in place (NativeUiPlugin.appearance): the window behind the
     *  page takes the new colour (SystemBars, told of the change first, set it to the splash colour) and the status /
     *  navigation bar icons follow; the page retints itself (src/scheme.ts). No restart, no opening. */
    void nightInPlace(boolean night) {
        if (isFinishing()) return;
        getWindow().setBackgroundDrawable(new android.graphics.drawable.ColorDrawable(night ? 0xff07130f : 0xffffffff));
        androidx.core.view.WindowInsetsControllerCompat c = androidx.core.view.WindowCompat.getInsetsController(getWindow(), getWindow().getDecorView());
        c.setAppearanceLightStatusBars(!night);
        c.setAppearanceLightNavigationBars(!night);
    }
    static final String EXTRA_HASH = "ayahstudio.hash";
    private static String pendingHash = null;
    /** The opening (owner 2026-11-14: "make a motion animation that's premium"; every web-drawn opening lagged,
     *  because the phone is busiest exactly while the app starts). Android 9+: res/raw/opening.webp, the rigged
     *  character pre-rendered at 60 fps (scripts/opening_anim.py --webp), plays on a full-screen layer on the splash
     *  colour as an AnimatedImageDrawable: its frames are decoded on a worker thread and drawn by the render thread, so
     *  the app starting underneath cannot make it stutter, and it opens in milliseconds (the Lottie version took 1.5-3 s
     *  to parse and stuttered on the owner's phone, 2026-11-15). He holds his last pose until the first screen is drawn
     *  underneath (LaunchPlugin.ready), then the layer fades out. Not ready within 2.5 s, or Android 8 and older: the
     *  still character instead, so the screen is never empty. */
    private static volatile boolean firstUp = false;
    static void firstScreen() { firstUp = true; }
    /** The opening has left the screen (owner 2026-11-30, "laggy opening animation"): the web app used to start its
     *  start-up work (sync, sign-in, the tabs built ahead…) as soon as its first screen was drawn, while the character
     *  was still playing on top, and the two fought for the phone. LaunchPlugin.ready now answers only once the opening
     *  is gone, so that work waits until then. */
    private static boolean openingGone = true;
    private static final java.util.List<Runnable> whenGone = new java.util.ArrayList<>();
    static void onOpeningGone(Runnable r) {
        synchronized (whenGone) { if (!openingGone) { whenGone.add(r); return; } }
        r.run();
    }
    private static void openingDone() {
        java.util.List<Runnable> run;
        synchronized (whenGone) { openingGone = true; run = new java.util.ArrayList<>(whenGone); whenGone.clear(); }
        for (Runnable r : run) r.run();
    }
    private static final long WAIT_PICTURE = 2500, MAX_SPLASH = 6000, MAX_OPENING = 9000;
    // res/raw/opening.webp holds only the box the character moves in (scripts/opening_anim.py --webp prints these):
    // the whole frame is FULL_W x FULL_H, the stored part starts at CROP_X, CROP_Y. Smaller frames decode faster.
    private static final int OPENING_FULL_W = 1016, OPENING_FULL_H = 850, OPENING_CROP_X = 280, OPENING_CROP_Y = 146,
        OPENING_CROP_W = 458, OPENING_CROP_H = 670;
    private volatile AnimatedImageDrawable opening = null;
    /** The live opening with the user's own character (StageOpening), when the page has handed one over. */
    private volatile StageOpening live = null;
    private volatile boolean noPicture = false;

    /** The app address a widget tap asked for, once (DailyPlugin.takeLaunchHash). */
    static synchronized String takeHash() {
        String h = pendingHash;
        pendingHash = null;
        return h;
    }

    private static synchronized void keepHash(Intent intent) {
        String h = intent == null ? null : intent.getStringExtra(EXTRA_HASH);
        if (h != null && h.startsWith("#/")) pendingHash = h;
        // Taken once: a recreate (appearance, a renderer gone) hands the same intent back and must not go there again.
        if (h != null) intent.removeExtra(EXTRA_HASH);
    }

    /** Native mushaf page turning (MushafPlugin / MushafView) sees each touch before the page does: once it takes a
     *  sideways swipe over, the page gets a cancel and nothing more of that finger. */
    @Override
    public boolean dispatchTouchEvent(MotionEvent ev) {
        MomentPlugin.touched(ev); // automatic moments wait for a still screen (src/quiet.ts)
        if (MushafPlugin.touch(ev, () -> {
            MotionEvent c = MotionEvent.obtain(ev);
            c.setAction(MotionEvent.ACTION_CANCEL);
            super.dispatchTouchEvent(c);
            c.recycle();
        })) return true;
        return super.dispatchTouchEvent(ev);
    }

    /** The app's night mode is set before AppCompat wraps the base context, so the activity, its theme and the web view
     *  start in it. Set in onCreate it came after that wrapping: the web view still reported prefers-color-scheme light
     *  and a new install drew every screen light on a phone in light mode (QA gate 2026-12-07, Android 13). */
    @Override
    protected void attachBaseContext(android.content.Context base) {
        applyAppearance(base);
        super.attachBaseContext(base);
    }

    @Override
    public void onCreate(Bundle savedInstanceState) {
        ExitsPlugin.catchCrashes(this);
        registerPlugin(MediaScanPlugin.class);
        registerPlugin(DailyPlugin.class);
        registerPlugin(BgDownloadPlugin.class);
        registerPlugin(PlaybackServicePlugin.class);
        registerPlugin(WidgetsPlugin.class);
        registerPlugin(AppIconPlugin.class);
        registerPlugin(SpeechPlugin.class);
        registerPlugin(FontPackPlugin.class);
        registerPlugin(LaunchPlugin.class);
        registerPlugin(ExitsPlugin.class);
        registerPlugin(StagePlugin.class);
        registerPlugin(MushafPlugin.class);
        registerPlugin(ShellPlugin.class);
        registerPlugin(MomentPlugin.class);
        registerPlugin(ScreenPlugin.class);
        registerPlugin(NativeUiPlugin.class);
        registerPlugin(ReviewPlugin.class);
        registerPlugin(ShakePlugin.class);
        registerPlugin(HapticPlugin.class);
        registerPlugin(BillingPlugin.class);
        registerPlugin(StudioPlugin.class);
        registerPlugin(ClassCheckPlugin.class);
        keepHash(getIntent());
        firstUp = false;
        final long start = SystemClock.uptimeMillis();
        final boolean animate = Build.VERSION.SDK_INT >= 28 && savedInstanceState == null; // older: the still splash (res/drawable/splash_anim.xml)
        if (animate) { synchronized (whenGone) { openingGone = false; } } else openingDone();
        if (animate) {
            new Thread(() -> {
                try {
                    // The live opening first (owner 2026-12-02, "make it live native"); the video when none is kept yet.
                    StageOpening p = StageOpening.load(this);
                    if (p != null) {
                        live = p;
                        Log.i("AyahOpening", "live ready in " + (SystemClock.uptimeMillis() - start) + " ms");
                        return;
                    }
                    // From the bytes, not createSource(getResources(), …): a res/raw picture counts as 160 dpi, so the
                    // decoder enlarged every frame to the screen density (3x: nine times the pixels to decode, 60 times
                    // a second), which made it lag on mid-range phones (owner, 2026-11-20). Its own size, pixel for pixel.
                    byte[] bytes;
                    try (java.io.InputStream in = getResources().openRawResource(R.raw.opening)) {
                        java.io.ByteArrayOutputStream out = new java.io.ByteArrayOutputStream(800 * 1024);
                        byte[] buf = new byte[64 * 1024];
                        for (int n; (n = in.read(buf)) > 0; ) out.write(buf, 0, n);
                        bytes = out.toByteArray();
                    }
                    Drawable d = ImageDecoder.decodeDrawable(ImageDecoder.createSource(java.nio.ByteBuffer.wrap(bytes)));
                    if (d instanceof AnimatedImageDrawable) opening = (AnimatedImageDrawable) d;
                    else noPicture = true;
                    Log.i("AyahOpening", "ready in " + (SystemClock.uptimeMillis() - start) + " ms, ok=" + (opening != null));
                } catch (Exception | OutOfMemoryError e) {
                    noPicture = true;
                    Log.w("AyahOpening", "could not open the opening", e);
                }
            }, "opening").start();
        } else {
            noPicture = true;
        }
        SplashScreen splash = SplashScreen.installSplashScreen(this);
        splash.setKeepOnScreenCondition(() -> {
            long now = SystemClock.uptimeMillis();
            if (!noPicture && opening == null && live == null && now >= start + WAIT_PICTURE) noPicture = true;
            if (!noPicture) return opening == null && live == null;
            return !animate && !firstUp && now < start + MAX_SPLASH; // Android 9+: the still character takes over at once
        });
        splash.setOnExitAnimationListener((v) -> {
            if (!noPicture && live != null) {
                Log.i("AyahOpening", "playing live after " + (SystemClock.uptimeMillis() - start) + " ms");
                playLive(live, start);
            } else if (!noPicture && opening != null) {
                Log.i("AyahOpening", "playing after " + (SystemClock.uptimeMillis() - start) + " ms");
                playOpening(opening, start);
            } else {
                Log.i("AyahOpening", "still picture after " + (SystemClock.uptimeMillis() - start) + " ms");
                if (!animate) {
                    v.getView().animate().alpha(0f).setDuration(200)
                        .setInterpolator(new DecelerateInterpolator()).withEndAction(() -> { v.remove(); plainBackground(); openingDone(); }).start();
                    return;
                }
                showStill(start);
            }
            v.remove(); // the layer, same colour, is already on top: no flash
        });
        super.onCreate(savedInstanceState);
        // Made again (appearance, a renderer gone): no opening, so the window takes its day / night colour at once
        // instead of the splash violet until the first screen.
        if (savedInstanceState != null) plainBackground();
        // No stretch past the end of a page: Android 12+ stretched the whole web view, the tab bar with it.
        try { getBridge().getWebView().setOverScrollMode(android.view.View.OVER_SCROLL_NEVER); } catch (Exception ignored) { }
        survivePageCrash();
        if (animate) {
            // On top from the first frame: between the system splash and the opening the (white) web view never shows.
            ensureCover();
            new Handler(Looper.getMainLooper()).postDelayed(() -> {
                if (cover != null && !coverUsed) { removeCover(); }
            }, MAX_OPENING + 1000);
        }
    }

    private FrameLayout cover;
    private boolean coverUsed;

    private FrameLayout ensureCover() {
        if (cover != null) return cover;
        final ViewGroup decor = (ViewGroup) getWindow().getDecorView();
        cover = new FrameLayout(this);
        cover.setBackgroundColor(getResources().getColor(R.color.splash_background, getTheme()));
        cover.setClickable(true);
        decor.addView(cover, new ViewGroup.LayoutParams(ViewGroup.LayoutParams.MATCH_PARENT,
            ViewGroup.LayoutParams.MATCH_PARENT));
        return cover;
    }

    private void removeCover() {
        if (cover == null) { openingDone(); return; }
        ((ViewGroup) getWindow().getDecorView()).removeView(cover);
        cover = null;
        plainBackground();
        openingDone();
    }

    /** The still character (splash_icon) pops in on the splash colour, holds until the first screen, then fades. */
    private void showStill(long start) {
        coverUsed = true;
        final FrameLayout layer = ensureCover();
        final ImageView pic = new ImageView(this);
        pic.setImageResource(R.drawable.splash_icon);
        int size = (int) (288 * getResources().getDisplayMetrics().density);
        layer.addView(pic, new FrameLayout.LayoutParams(size, size, Gravity.CENTER));
        pic.setScaleX(0.8f);
        pic.setScaleY(0.8f);
        pic.setAlpha(0f);
        pic.animate().scaleX(1f).scaleY(1f).alpha(1f).setDuration(320)
            .setInterpolator(new android.view.animation.OvershootInterpolator(1.4f)).start();
        final Handler h = new Handler(Looper.getMainLooper());
        h.postDelayed(new Runnable() {
            @Override
            public void run() {
                if (!firstUp && SystemClock.uptimeMillis() < start + MAX_OPENING) {
                    h.postDelayed(this, 40);
                    return;
                }
                layer.animate().alpha(0f).setDuration(250).setInterpolator(new DecelerateInterpolator())
                    .withEndAction(AppActivity.this::removeCover).start();
            }
        }, 600);
    }

    /** The theme keeps the window in the splash colour while starting; afterwards the usual day / night colour. */
    private void plainBackground() {
        boolean night = isNight(getResources());
        getWindow().setBackgroundDrawable(new android.graphics.drawable.ColorDrawable(night ? 0xff07130f : 0xffffffff));
    }

    /** The live opening (StageOpening): played by the native character player, held until the first screen is up. */
    private void playLive(StageOpening p, long start) {
        coverUsed = true;
        final FrameLayout layer = ensureCover();
        OpeningSurface drawn = null;
        try { drawn = p.play(layer); } catch (Exception | OutOfMemoryError e) { Log.w("AyahOpening", "live opening failed", e); }
        final OpeningSurface sv = drawn;
        final long min = SystemClock.uptimeMillis() + p.minMs();
        final Handler h = new Handler(Looper.getMainLooper());
        h.postDelayed(new Runnable() {
            @Override
            public void run() {
                long now = SystemClock.uptimeMillis();
                if (!(now >= min && firstUp) && now < start + MAX_OPENING) {
                    h.postDelayed(this, 40);
                    return;
                }
                // He and the word fade on their own thread (a surface over the window ignores the layer's alpha).
                if (sv != null) sv.leave(250, null);
                layer.animate().alpha(0f).setDuration(250).setInterpolator(new DecelerateInterpolator())
                    .withEndAction(() -> { removeCover(); if (sv != null) sv.end(); live = null; }).start();
            }
        }, 40);
    }

    private void playOpening(AnimatedImageDrawable pic, long start) {
        coverUsed = true;
        final FrameLayout layer = ensureCover();
        final ImageView view = new ImageView(this);
        view.setScaleType(ImageView.ScaleType.FIT_CENTER);
        view.setImageDrawable(pic);
        pic.setRepeatCount(0); // once, then he holds the last frame
        DisplayMetrics m = getResources().getDisplayMetrics();
        // The stored picture's own pixels (decoded from its bytes, so no density scaling).
        int cw = OPENING_CROP_W, ch = OPENING_CROP_H;
        float ratio = (float) OPENING_FULL_H / OPENING_FULL_W;
        int w = (int) Math.min(m.widthPixels * 0.94f, m.heightPixels * 0.66f / ratio); // the whole frame's width on screen
        float s = (float) w / OPENING_FULL_W;
        FrameLayout.LayoutParams lp = new FrameLayout.LayoutParams(Math.round(cw * s), Math.round(ch * s), Gravity.CENTER);
        layer.addView(view, lp);
        // Put the stored part where it sits inside the whole frame, the frame centred and a little high.
        view.setTranslationX((OPENING_CROP_X + cw / 2f - OPENING_FULL_W / 2f) * s);
        view.setTranslationY((OPENING_CROP_Y + ch / 2f - OPENING_FULL_H / 2f) * s - 0.05f * m.heightPixels);
        final boolean[] played = { false };
        pic.registerAnimationCallback(new Animatable2.AnimationCallback() {
            @Override
            public void onAnimationEnd(Drawable d) { played[0] = true; }
        });
        pic.start(); // decoded on a worker thread and drawn by the render thread: a busy app start cannot make it stutter
        final Handler h = new Handler(Looper.getMainLooper());
        h.postDelayed(new Runnable() {
            @Override
            public void run() {
                long now = SystemClock.uptimeMillis();
                if (!(played[0] && firstUp) && now < start + MAX_OPENING) {
                    h.postDelayed(this, 40);
                    return;
                }
                layer.animate().alpha(0f).setDuration(250).setInterpolator(new DecelerateInterpolator())
                    .withEndAction(() -> {
                        pic.stop();
                        removeCover();
                        opening = null;
                    }).start();
            }
        }, 40);
    }

    /**
     * The page (WebView renderer) can die on its own: killed by Android to free memory, or crashed. Capacitor leaves
     * that event unhandled, and then Android closes the whole app ("I was listening to Quran and suddenly it forced
     * stop", owner 2026-11-24). Instead: note why (sent to Sentry on the next start, ExitsPlugin), let the media
     * notification go (its sound died with the page) and start the page again in place.
     */
    private void survivePageCrash() {
        getBridge().addWebViewListener(new WebViewListener() {
            @Override
            public boolean onRenderProcessGone(WebView view, RenderProcessGoneDetail detail) {
                boolean crashed = Build.VERSION.SDK_INT >= 26 && detail != null && detail.didCrash();
                int priority = Build.VERSION.SDK_INT >= 26 && detail != null ? detail.rendererPriorityAtExit() : -1;
                ExitsPlugin.rendererGone(AppActivity.this, crashed, priority, PlaybackService.isRunning());
                Log.w("AyahStudio", "page renderer gone, crashed=" + crashed + " priority=" + priority);
                try { stopService(PlaybackService.intent(AppActivity.this, PlaybackService.ACTION_SHOW)); } catch (Exception ignored) { }
                // A dead WebView cannot be used again: take it out and rebuild the activity (and with it the page).
                try {
                    ViewGroup parent = (ViewGroup) view.getParent();
                    if (parent != null) parent.removeView(view);
                    view.destroy();
                } catch (Exception ignored) { }
                if (!isFinishing()) recreate();
                return true; // handled: the app stays open
            }
        });
    }

    @Override
    public void onStop() {
        super.onStop();
        // The icon of the chosen theme colours (AppIcons), only when the app is really left: switched while the activity
        // is made again (appearance, a renderer gone), turning off the launcher entry the task came from took the app
        // off the screen (QA gate 2026-12-07: the day / night switch sent it to the home screen after a theme change).
        if (!isChangingConfigurations()) AppIcons.apply(this);
        FontDownloadWorker.start(this); // the rest of the mushaf carries on downloading with the app left or closed
    }

    /** The phone wants memory back (Sentry AYAH-STUDIO-P: killed for memory while on screen): kit pictures go down to
     *  what is drawn now and the page lets go of the screens it keeps hidden (NativeUiPlugin.trim → event `trim`). */
    @Override
    public void onTrimMemory(int level) {
        super.onTrimMemory(level);
        try { NativeUiPlugin.trim(level); } catch (Throwable ignored) { }
    }

    @Override
    protected void onNewIntent(Intent intent) {
        super.onNewIntent(intent);
        keepHash(intent);
    }
}
