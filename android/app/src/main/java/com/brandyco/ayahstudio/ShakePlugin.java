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
 * app is on screen and the user has it switched on (`watch`), a firm shake sends `shake` to the page, which asks
 * "Report a problem?" and opens the report with a picture of the screen as it was (`snap`: the whole window, native screens included,
 * straight off the glass with PixelCopy, as JPEG ≤ 1600 px). The sensor is released whenever the app leaves the screen.
 */
@CapacitorPlugin(name = "Shake")
public class ShakePlugin extends Plugin implements SensorEventListener {
    // A real shake, never a walk, a run, a bus or tasbih in the hand (Marwan 2026-12-08: "do it exceptionally"):
    // the phone pushed hard BOTH ways along one of its own axes, again and again, quickly. Movement minus gravity
    // (linear acceleration) of at least PEAK m/s² in each direction: falling or the down half of a step can never go
    // past g (9.8) the other way, so walking, running, jumping and bumps never make the second half of a swing.
    // SWINGS reversals in a row, each within GAP ms of the last, all within SPAN ms, is a shake.
    private static final float PEAK = 15f;
    private static final int SWINGS = 5;
    private static final long GAP = 330, SPAN = 1500, REST = 4000, WAKE = 2500;
    private SensorManager sm;
    private boolean on = false, linear = false;
    private final float[] grav = new float[3];
    private boolean gravSet = false;
    private int axis = -1, sign = 0, swings = 0;
    private long first = 0, lastPeak = 0, quietUntil = 0;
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
        Sensor a = sm.getDefaultSensor(Sensor.TYPE_LINEAR_ACCELERATION);
        linear = a != null;
        if (a == null) a = sm.getDefaultSensor(Sensor.TYPE_ACCELEROMETER);
        gravSet = false; reset();
        // A shake taken out of a pocket or bag the moment the app comes up is not meant.
        quietUntil = System.currentTimeMillis() + WAKE;
        if (a != null) sm.registerListener(this, a, SensorManager.SENSOR_DELAY_GAME);
    }
    private void stop() { if (sm != null) sm.unregisterListener(this); reset(); }
    private void reset() { axis = -1; sign = 0; swings = 0; }

    @Override protected void handleOnResume() { super.handleOnResume(); listen(); }
    @Override protected void handleOnPause() { stop(); super.handleOnPause(); }
    @Override protected void handleOnDestroy() { stop(); super.handleOnDestroy(); }

    @Override public void onSensorChanged(SensorEvent e) {
        float[] v = new float[3];
        if (linear) { v[0] = e.values[0]; v[1] = e.values[1]; v[2] = e.values[2]; }
        else {
            // No linear sensor: take gravity out with a slow low-pass.
            for (int i = 0; i < 3; i++) {
                grav[i] = gravSet ? 0.85f * grav[i] + 0.15f * e.values[i] : e.values[i];
                v[i] = e.values[i] - grav[i];
            }
            if (!gravSet) { gravSet = true; return; }
        }
        long t = System.currentTimeMillis();
        if (t < quietUntil) { reset(); return; }
        if (swings > 0 && t - lastPeak > GAP) reset();
        int ax = 0;
        for (int i = 1; i < 3; i++) if (Math.abs(v[i]) > Math.abs(v[ax])) ax = i;
        float a = v[ax];
        if (Math.abs(a) < PEAK) return;
        int s = a > 0 ? 1 : -1;
        if (swings == 0 || ax != axis) { axis = ax; sign = s; swings = 1; first = t; lastPeak = t; return; }
        if (s == sign) { lastPeak = t; return; } // still the same push
        sign = s; swings++; lastPeak = t;
        if (t - first > SPAN) { swings = 1; first = t; return; }
        if (swings >= SWINGS) {
            reset(); quietUntil = t + REST;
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
