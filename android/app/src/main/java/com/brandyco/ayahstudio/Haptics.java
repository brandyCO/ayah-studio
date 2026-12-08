package com.brandyco.ayahstudio;

import android.content.Context;
import android.media.AudioAttributes;
import android.os.Build;
import android.os.SystemClock;
import android.os.VibrationAttributes;
import android.os.VibrationEffect;
import android.os.Vibrator;
import android.provider.Settings;
import android.view.HapticFeedbackConstants;
import android.view.View;

/** The phone's own haptics only (owner rule 2026-12-08): View.performHapticFeedback with the standard constants, so the
 *  phone's touch-vibration setting, silent and battery-saver modes decide, as for its keyboard. Nothing when the in-app
 *  switch (Me → ⚙ → App → Vibration, src/haptics.ts) is off; never two within 70 ms. */
final class Haptics {
    private Haptics() { }
    static volatile boolean on = true;
    private static long last;

    static void load(Context c) { on = WidgetStore.prefs(c).getBoolean("haptics", true); }
    static void set(Context c, boolean v) { on = v; WidgetStore.prefs(c).edit().putBoolean("haptics", v).apply(); }

    /** tick: a selection or a snap · tap: a light tap · confirm / reject: an answer · thud: a landing · press: a long press */
    static int constant(String k) {
        switch (k == null ? "" : k) {
            case "tick": return HapticFeedbackConstants.CLOCK_TICK;
            case "confirm": return Build.VERSION.SDK_INT >= 30 ? HapticFeedbackConstants.CONFIRM : HapticFeedbackConstants.VIRTUAL_KEY;
            case "reject": return Build.VERSION.SDK_INT >= 30 ? HapticFeedbackConstants.REJECT : HapticFeedbackConstants.LONG_PRESS;
            case "thud": return HapticFeedbackConstants.CONTEXT_CLICK;
            case "press": return HapticFeedbackConstants.LONG_PRESS;
            default: return HapticFeedbackConstants.KEYBOARD_TAP;
        }
    }

    /** One feel on `v` (on the main thread). */
    static void feel(View v, String k) {
        if (!on || v == null) return;
        long now = SystemClock.uptimeMillis();
        if (now - last < 70) return;
        last = now;
        try { v.performHapticFeedback(constant(k)); } catch (Exception ignored) { }
    }

    /** A vibrate() pattern (buzz, pause, buzz…) as feels: ≤ 10 ms a tick, ≤ 24 a tap, longer a thud; pauses kept. */
    static void pattern(View v, long[] p) {
        if (v == null || p == null) return;
        long at = 0;
        for (int i = 0; i < p.length; i++) {
            if (i % 2 == 0 && p[i] > 0) {
                final String k = p[i] <= 10 ? "tick" : p[i] <= 24 ? "tap" : "thud";
                if (at == 0) v.post(() -> feel(v, k)); else v.postDelayed(() -> feel(v, k), at);
            }
            at += Math.max(0, p[i]);
        }
    }

    /** Where there is no view (a home-screen widget): the system's predefined tick or click, marked as touch feedback,
     *  and only when the phone's touch feedback is on. */
    static void widget(Context c, boolean strong) {
        try {
            if (!WidgetStore.prefs(c).getBoolean("haptics", true)) return;
            if (Settings.System.getInt(c.getContentResolver(), Settings.System.HAPTIC_FEEDBACK_ENABLED, 1) == 0) return;
            Vibrator vib = (Vibrator) c.getSystemService(Context.VIBRATOR_SERVICE);
            if (vib == null || !vib.hasVibrator()) return;
            if (Build.VERSION.SDK_INT >= 29) {
                VibrationEffect e = VibrationEffect.createPredefined(strong ? VibrationEffect.EFFECT_CLICK : VibrationEffect.EFFECT_TICK);
                if (Build.VERSION.SDK_INT >= 33) vib.vibrate(e, VibrationAttributes.createForUsage(VibrationAttributes.USAGE_TOUCH));
                else vib.vibrate(e, new AudioAttributes.Builder().setUsage(AudioAttributes.USAGE_ASSISTANCE_SONIFICATION).build());
            } else vib.vibrate(strong ? 20 : 8);
        } catch (Exception ignored) { }
    }
}
