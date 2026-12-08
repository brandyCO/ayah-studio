package com.brandyco.ayahstudio;

import android.content.Context;
import android.graphics.Bitmap;
import android.graphics.Canvas;
import android.graphics.Rect;
import android.hardware.Sensor;
import android.hardware.SensorEvent;
import android.hardware.SensorEventListener;
import android.hardware.SensorManager;
import android.os.Build;
import android.os.Handler;
import android.os.Looper;
import android.util.Base64;
import android.view.PixelCopy;
import android.view.View;
import android.view.Window;
import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;
import java.io.ByteArrayOutputStream;

/**
 * Shake to report a problem (Marwan 2026-12-08: "automate reporting and fixing bugs coming from users"). While the
 * app is on screen and the user has it switched on (`watch`), a firm shake sends `shake` to the page, which opens the
 * Report a problem sheet with a picture of the screen as it was (`snap`: the whole window, native screens included,
 * straight off the glass with PixelCopy, as JPEG ≤ 1600 px). The sensor is released whenever the app leaves the screen.
 */
@CapacitorPlugin(name = "Shake")
public class ShakePlugin extends Plugin implements SensorEventListener {
    /** Acceleration beyond gravity (m/s²) that counts as a jolt; three jolts within SPAN ms are a shake. */
    private static final float JOLT = 13f;
    private static final long SPAN = 900, REST = 3000;
    private SensorManager sm;
    private boolean on = false;
    private final long[] jolts = new long[3];
    private int n = 0;
    private long last = 0, quietUntil = 0;
    private final Handler main = new Handler(Looper.getMainLooper());

    @Override public void load() { sm = (SensorManager) getContext().getSystemService(Context.SENSOR_SERVICE); }

    @PluginMethod
    public void watch(PluginCall call) {
        on = call.getBoolean("on", false);
        if (on) listen(); else stop();
        call.resolve();
    }

    private void listen() {
        if (sm == null || !on) return;
        Sensor a = sm.getDefaultSensor(Sensor.TYPE_ACCELEROMETER);
        if (a != null) sm.registerListener(this, a, SensorManager.SENSOR_DELAY_UI);
    }
    private void stop() { if (sm != null) sm.unregisterListener(this); n = 0; }

    @Override protected void handleOnResume() { super.handleOnResume(); listen(); }
    @Override protected void handleOnPause() { stop(); super.handleOnPause(); }
    @Override protected void handleOnDestroy() { stop(); super.handleOnDestroy(); }

    @Override public void onSensorChanged(SensorEvent e) {
        float x = e.values[0], y = e.values[1], z = e.values[2];
        float g = (float) Math.sqrt(x * x + y * y + z * z) - SensorManager.GRAVITY_EARTH;
        long t = System.currentTimeMillis();
        if (Math.abs(g) < JOLT || t - last < 120 || t < quietUntil) return;
        last = t;
        jolts[n % 3] = t; n++;
        if (n >= 3 && t - jolts[(n - 3) % 3] <= SPAN) {
            n = 0; quietUntil = t + REST;
            notifyListeners("shake", new JSObject());
        }
    }
    @Override public void onAccuracyChanged(Sensor s, int a) { }

    /** The screen as the user sees it, as base64 JPEG (`b64`, `w`, `h`). */
    @PluginMethod
    public void snap(PluginCall call) {
        getActivity().runOnUiThread(() -> {
            try {
                Window win = getActivity().getWindow();
                View root = win.getDecorView();
                int w = root.getWidth(), h = root.getHeight();
                if (w <= 0 || h <= 0) { call.reject("no window"); return; }
                Bitmap b = Bitmap.createBitmap(w, h, Bitmap.Config.ARGB_8888);
                if (Build.VERSION.SDK_INT >= 26) {
                    PixelCopy.request(win, new Rect(0, 0, w, h), b, (res) -> {
                        if (res == PixelCopy.SUCCESS) encode(call, b); else { b.recycle(); call.reject("copy " + res); }
                    }, main);
                } else {
                    root.draw(new Canvas(b));
                    encode(call, b);
                }
            } catch (Exception e) { call.reject(String.valueOf(e)); }
        });
    }

    private void encode(PluginCall call, Bitmap b) {
        new Thread(() -> {
            try {
                float k = Math.min(1f, 1600f / Math.max(b.getWidth(), b.getHeight()));
                Bitmap s = k < 1f ? Bitmap.createScaledBitmap(b, Math.round(b.getWidth() * k), Math.round(b.getHeight() * k), true) : b;
                ByteArrayOutputStream out = new ByteArrayOutputStream();
                s.compress(Bitmap.CompressFormat.JPEG, 80, out);
                JSObject r = new JSObject();
                r.put("b64", Base64.encodeToString(out.toByteArray(), Base64.NO_WRAP));
                r.put("w", s.getWidth()); r.put("h", s.getHeight());
                if (s != b) s.recycle();
                b.recycle();
                call.resolve(r);
            } catch (Exception e) { call.reject(String.valueOf(e)); }
        }).start();
    }
}
