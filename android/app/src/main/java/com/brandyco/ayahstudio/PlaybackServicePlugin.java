package com.brandyco.ayahstudio;

import android.graphics.Bitmap;
import android.graphics.BitmapFactory;
import android.os.Build;
import android.util.Base64;
import android.webkit.WebView;
import androidx.core.content.ContextCompat;
import com.getcapacitor.JSArray;
import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;

/**
 * Shows / updates / ends PlaybackService for the Listen player (src/native.ts → listenGuard()). While
 * it runs the WebView's renderer stays important when the app is not visible, so Android keeps it.
 * Notification buttons come back to the page as "button" events.
 */
@CapacitorPlugin(name = "PlaybackService")
public class PlaybackServicePlugin extends Plugin {
    private boolean running = false;

    @PluginMethod
    public void show(PluginCall call) {
        PlaybackService.onButton = (b, ms) -> {
            JSObject o = new JSObject();
            o.put("b", b);
            if ("seek".equals(b)) o.put("ms", ms);
            notifyListeners("button", o);
        };
        PlaybackService.Card c = new PlaybackService.Card();
        PlaybackService.Card was = PlaybackService.card;
        try {
            JSArray a = call.getArray("labels");
            if (a != null && a.length() == 5) {
                c.labels = new String[5];
                for (int i = 0; i < 5; i++) c.labels[i] = a.getString(i);
            }
        } catch (Exception ignored) { /* default labels */ }
        c.title = call.getString("title", "");
        c.text = call.getString("text", "");
        c.album = call.getString("album", "");
        c.channel = call.getString("channel", "");
        c.playing = Boolean.TRUE.equals(call.getBoolean("playing", false));
        Integer pos = call.getInt("pos"), dur = call.getInt("dur");
        c.pos = pos == null ? -1 : pos;
        c.dur = dur == null ? -1 : dur;
        Double rate = call.getDouble("rate");
        c.rate = rate == null || rate <= 0 ? 1f : rate.floatValue();
        // The cover comes only when it changed (a PNG, base64): decoded here, off the main thread; else the last one.
        c.art = was.art;
        c.color = was.color;
        String col = call.getString("color");
        if (col != null && col.matches("#[0-9a-fA-F]{6}")) c.color = 0xFF000000 | Integer.parseInt(col.substring(1), 16);
        String art = call.getString("art");
        if (art != null && !art.isEmpty()) {
            try {
                byte[] bytes = Base64.decode(art, Base64.DEFAULT);
                BitmapFactory.Options o = new BitmapFactory.Options();
                o.inPreferredConfig = Bitmap.Config.RGB_565; // an opaque JPEG: half the memory
                Bitmap bm = BitmapFactory.decodeByteArray(bytes, 0, bytes.length, o);
                if (bm != null) c.art = PlaybackService.fit(bm);
            } catch (RuntimeException | OutOfMemoryError ignored) { /* keep the last cover (or the app's own) */ }
        }
        if (running) {
            // Already showing: update it in place (no new service start for every ayah).
            getActivity().runOnUiThread(() -> {
                PlaybackService.card = c;
                if (PlaybackService.update()) call.resolve();
                else start(call);
            });
            return;
        }
        PlaybackService.card = c;
        start(call);
    }

    private void start(PluginCall call) {
        PlaybackService.starting();
        try {
            ContextCompat.startForegroundService(getContext(), PlaybackService.intent(getContext(), PlaybackService.ACTION_SHOW));
        } catch (RuntimeException e) {
            // Android 12+ refuses to start a foreground service from the background; it starts on the next play.
            call.reject("not started", e);
            return;
        }
        if (!running) rendererImportant(true);
        running = true;
        call.resolve();
    }

    @PluginMethod
    public void hide(PluginCall call) {
        PlaybackService.onButton = null;
        // Not stopService(): a stop that overtakes the start makes Android close the app. The service ends itself.
        getActivity().runOnUiThread(() -> PlaybackService.end(getContext()));
        if (running) rendererImportant(false);
        running = false;
        call.resolve();
    }

    private void rendererImportant(boolean on) {
        if (Build.VERSION.SDK_INT < Build.VERSION_CODES.O) return;
        getActivity().runOnUiThread(() -> {
            WebView wv = getBridge().getWebView();
            if (wv == null) return;
            wv.setRendererPriorityPolicy(WebView.RENDERER_PRIORITY_IMPORTANT, !on);
        });
    }
}
