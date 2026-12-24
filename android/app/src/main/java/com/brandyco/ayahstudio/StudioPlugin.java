package com.brandyco.ayahstudio;

import android.os.Build;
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
}
