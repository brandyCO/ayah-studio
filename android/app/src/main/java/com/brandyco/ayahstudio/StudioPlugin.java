package com.brandyco.ayahstudio;

import android.os.Build;
import android.view.ViewGroup;
import android.webkit.WebView;
import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;
import java.io.File;
import java.util.concurrent.ConcurrentHashMap;
import java.util.concurrent.atomic.AtomicBoolean;
import org.json.JSONObject;

/**
 * The Studio's own engine on the phone (src/native/studio/studioNative.ts): makes the reel's MP4 from the reel
 * description (reelSpec.ts), the media files and the recitation the Studio put in the cache folder "studio/".
 * Android 12+ (older phones keep the web engine: `ready` says no).
 */
@CapacitorPlugin(name = "Studio")
public class StudioPlugin extends Plugin {
    private final ConcurrentHashMap<Integer, AtomicBoolean> running = new ConcurrentHashMap<>();

    @Override
    public void load() { Studio.init(getContext()); }

    private File dir() {
        File d = new File(getContext().getCacheDir(), "studio");
        if (!d.exists()) d.mkdirs();
        return d;
    }

    @PluginMethod
    public void ready(PluginCall call) {
        JSObject r = new JSObject();
        r.put("ok", Build.VERSION.SDK_INT >= 31);
        r.put("dir", dir().getAbsolutePath());
        r.put("v", 1);
        call.resolve(r);
    }

    @PluginMethod
    public void export(PluginCall call) {
        final int id = call.getInt("id", 0);
        final String specText = call.getString("spec");
        final String wavName = call.getString("wav");
        final String outName = call.getString("out", "reel-" + id + ".mp4");
        final int height = call.getInt("height", 1920);
        final float coverAt = call.getFloat("cover", -1f);
        if (specText == null) { call.reject("spec is required"); return; }
        if (Build.VERSION.SDK_INT < 31) { call.reject("needs Android 12"); return; }
        final AtomicBoolean cancel = new AtomicBoolean(false);
        running.put(id, cancel);
        new Thread(() -> {
            try {
                JSONObject spec = new JSONObject(specText);
                File d = dir();
                File out = new File(d, outName);
                StudioExport.Result r = StudioExport.run(spec, d, wavName != null ? new File(d, wavName) : null, out, height, coverAt, cancel, (f) -> {
                    JSObject ev = new JSObject();
                    ev.put("id", id);
                    ev.put("f", f);
                    notifyListeners("progress", ev);
                });
                JSObject res = new JSObject();
                res.put("path", r.video.getAbsolutePath());
                res.put("cover", r.cover != null ? r.cover.getAbsolutePath() : null);
                res.put("frames", r.frames);
                res.put("ms", r.ms);
                call.resolve(res);
            } catch (InterruptedException e) {
                call.reject("cancelled", "cancelled");
            } catch (Throwable e) {
                call.reject(String.valueOf(e.getMessage()), "failed");
            } finally {
                running.remove(id);
            }
        }, "studio-export").start();
    }

    @PluginMethod
    public void cancel(PluginCall call) {
        AtomicBoolean c = running.get(call.getInt("id", 0));
        if (c != null) c.set(true);
        call.resolve();
    }

    /** Removes files the Studio put in its cache folder (by name), e.g. an export already saved. */
    @PluginMethod
    public void drop(PluginCall call) {
        try {
            org.json.JSONArray names = call.getArray("names");
            for (int i = 0; names != null && i < names.length(); i++) {
                File f = new File(dir(), names.getString(i));
                if (f.getCanonicalPath().startsWith(dir().getCanonicalPath())) f.delete();
            }
        } catch (Exception ignored) {}
        call.resolve();
    }

    // ------------------------------------------------------------------ the preview (StudioPreview)
    private StudioPreview preview;

    /** Places the preview over the page's stage (CSS px of the web view) and loads the reel description. */
    @PluginMethod
    public void previewOpen(PluginCall call) {
        final String specText = call.getString("spec");
        final String wav = call.getString("wav");
        getActivity().runOnUiThread(() -> {
            try {
                WebView web = getBridge().getWebView();
                if (web == null || !(web.getParent() instanceof ViewGroup)) { call.reject("no web view"); return; }
                ViewGroup parent = (ViewGroup) web.getParent();
                float dpr = getContext().getResources().getDisplayMetrics().density;
                if (preview == null || preview.getParent() == null) {
                    preview = new StudioPreview(getContext());
                    preview.out = new StudioPreview.Out() {
                        @Override public void time(float t, boolean playing) { JSObject e = new JSObject(); e.put("t", t); e.put("playing", playing); notifyListeners("previewTime", e); }
                        @Override public void ended() { notifyListeners("previewEnded", new JSObject()); }
                        @Override public void failed(String why) { JSObject e = new JSObject(); e.put("error", why); notifyListeners("previewFail", e); }
                        @Override public void ready() { notifyListeners("previewReady", new JSObject()); }
                    };
                    parent.addView(preview, parent.indexOfChild(web) + 1, new ViewGroup.LayoutParams(1, 1));
                    preview.setZ(1f);
                }
                place(call, parent, web, dpr);
                if (timeline != null) timeline.follow(preview);
                if (specText != null) preview.load(new JSONObject(specText), dir(), wav, Math.round(call.getDouble("w", 1.0).floatValue() * dpr));
                call.resolve();
            } catch (Exception e) { call.reject(String.valueOf(e)); }
        });
    }

    private void place(PluginCall call, ViewGroup parent, WebView web, float dpr) { place(preview, call, parent, web, dpr); }
    private void place(android.view.View preview, PluginCall call, ViewGroup parent, WebView web, float dpr) {
        ViewGroup.LayoutParams lp = preview.getLayoutParams();
        lp.width = Math.max(1, Math.round(call.getDouble("w", 1.0).floatValue() * dpr));
        lp.height = Math.max(1, Math.round(call.getDouble("h", 1.0).floatValue() * dpr));
        preview.setLayoutParams(lp);
        int[] a = new int[2], b = new int[2];
        web.getLocationInWindow(a);
        parent.getLocationInWindow(b);
        preview.setX(call.getDouble("x", 0.0).floatValue() * dpr + a[0] - b[0]);
        preview.setY(call.getDouble("y", 0.0).floatValue() * dpr + a[1] - b[1]);
        preview.setVisibility(call.getBoolean("hidden", false) ? android.view.View.INVISIBLE : android.view.View.VISIBLE);
    }

    @PluginMethod
    public void previewMove(PluginCall call) {
        getActivity().runOnUiThread(() -> {
            WebView web = getBridge().getWebView();
            if (preview != null && web != null && web.getParent() instanceof ViewGroup) place(call, (ViewGroup) web.getParent(), web, getContext().getResources().getDisplayMetrics().density);
            call.resolve();
        });
    }

    /** A new reel description after an edit (and the recitation file when it changed). */
    @PluginMethod
    public void previewSpec(PluginCall call) {
        try {
            if (preview != null) preview.load(new JSONObject(call.getString("spec")), dir(), call.getString("wav"), Math.max(1, preview.getWidth()));
            call.resolve();
        } catch (Exception e) { call.reject(String.valueOf(e)); }
    }

    @PluginMethod
    public void previewPlay(PluginCall call) { if (preview != null) preview.play(call.getDouble("t", 0.0).floatValue()); call.resolve(); }
    @PluginMethod
    public void previewPause(PluginCall call) { if (preview != null) preview.pause(); call.resolve(); }
    @PluginMethod
    public void previewSeek(PluginCall call) { if (preview != null) preview.seek(call.getDouble("t", 0.0).floatValue()); call.resolve(); }

    @PluginMethod
    public void previewClose(PluginCall call) {
        getActivity().runOnUiThread(() -> {
            if (preview != null) {
                preview.close();
                if (preview.getParent() instanceof ViewGroup) ((ViewGroup) preview.getParent()).removeView(preview);
                preview = null;
            }
            call.resolve();
        });
    }

    // ------------------------------------------------------------------ the timeline (StudioTimeline)
    private StudioTimeline timeline;

    /** Places the timeline over the page's (CSS px of the web view); the page's canvas under it keeps the gestures. */
    @PluginMethod
    public void timelineOpen(PluginCall call) {
        getActivity().runOnUiThread(() -> {
            WebView web = getBridge().getWebView();
            if (web == null || !(web.getParent() instanceof ViewGroup)) { call.reject("no web view"); return; }
            ViewGroup parent = (ViewGroup) web.getParent();
            if (timeline == null || timeline.getParent() == null) {
                timeline = new StudioTimeline(getContext());
                parent.addView(timeline, parent.indexOfChild(web) + 1, new ViewGroup.LayoutParams(1, 1));
                timeline.setZ(1f);
            }
            place(timeline, call, parent, web, getContext().getResources().getDisplayMetrics().density);
            timeline.follow(preview);
            call.resolve();
        });
    }
    @PluginMethod
    public void timelineSpec(PluginCall call) {
        try {
            final JSONObject spec = new JSONObject(call.getString("spec"));
            getActivity().runOnUiThread(() -> { if (timeline != null) { timeline.setSpec(spec); timeline.follow(preview); } call.resolve(); });
        } catch (Exception e) { call.reject(String.valueOf(e)); }
    }
    @PluginMethod
    public void timelineView(PluginCall call) {
        final float l = call.getDouble("left", 0.0).floatValue(), pp = call.getDouble("pps", 60.0).floatValue(), v = call.getDouble("vy", 0.0).floatValue();
        getActivity().runOnUiThread(() -> { if (timeline != null) timeline.setView(l, pp, v); call.resolve(); });
    }
    /** The waveform's peaks: float32 little-endian, base64, `rate` a second. */
    @PluginMethod
    public void timelinePeaks(PluginCall call) {
        try {
            byte[] b = android.util.Base64.decode(call.getString("data", ""), android.util.Base64.DEFAULT);
            java.nio.FloatBuffer fb = java.nio.ByteBuffer.wrap(b).order(java.nio.ByteOrder.LITTLE_ENDIAN).asFloatBuffer();
            final float[] pk = new float[fb.remaining()];
            fb.get(pk);
            final float rate = call.getDouble("rate", 500.0).floatValue();
            getActivity().runOnUiThread(() -> { if (timeline != null) timeline.setPeaks(pk, rate); call.resolve(); });
        } catch (Exception e) { call.reject(String.valueOf(e)); }
    }
    @PluginMethod
    public void timelineThumb(PluginCall call) {
        try {
            byte[] b = android.util.Base64.decode(call.getString("png", ""), android.util.Base64.DEFAULT);
            final android.graphics.Bitmap bm = android.graphics.BitmapFactory.decodeByteArray(b, 0, b.length);
            final String key = call.getString("key", "");
            getActivity().runOnUiThread(() -> { if (timeline != null && bm != null) timeline.thumb(key, bm); call.resolve(); });
        } catch (Exception e) { call.reject(String.valueOf(e)); }
    }
    @PluginMethod
    public void timelineClose(PluginCall call) {
        getActivity().runOnUiThread(() -> {
            if (timeline != null) { timeline.follow(null); if (timeline.getParent() instanceof ViewGroup) ((ViewGroup) timeline.getParent()).removeView(timeline); timeline = null; }
            call.resolve();
        });
    }
}
