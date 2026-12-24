package com.brandyco.ayahstudio;

import android.app.Notification;
import android.app.NotificationChannel;
import android.app.NotificationManager;
import android.content.Context;
import android.content.SharedPreferences;
import android.os.Build;
import androidx.annotation.NonNull;
import androidx.work.Constraints;
import androidx.work.ExistingPeriodicWorkPolicy;
import androidx.work.NetworkType;
import androidx.work.PeriodicWorkRequest;
import androidx.work.WorkManager;
import androidx.work.Worker;
import androidx.work.WorkerParameters;
import com.getcapacitor.JSArray;
import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;
import java.io.ByteArrayOutputStream;
import java.io.InputStream;
import java.net.HttpURLConnection;
import java.net.URL;
import java.nio.charset.StandardCharsets;
import java.util.Calendar;
import java.util.LinkedHashSet;
import java.util.Set;
import java.util.concurrent.TimeUnit;
import org.json.JSONArray;
import org.json.JSONObject;

/**
 * Monaya Class with the app closed (docs/class.md, "Notices"). The app has no push yet, so the phone asks our server itself:
 * every two hours by day, with a connection, only for someone in a class who left the notices on (src/together/clsCheck.ts).
 * It sends a key that opens nothing else and hears only which kinds of news there are; the words are the app's own, handed
 * over by the page. One quiet notice of a kind until the app is opened. Best effort: many phones hold background work back.
 * Push, when the app has it, brings the same kinds: it calls {@link #tell} and this check goes.
 */
@CapacitorPlugin(name = "ClassCheck")
public class ClassCheckPlugin extends Plugin {
    static final String PREFS = "class_check", WORK = "class-check", CHANNEL = "class";
    private static final int STUDY = 3720, TEACH = 3721;
    /** The app asked by itself less than this long ago: nothing to ask again. */
    private static final long JUST = 45 * 60_000L;

    static SharedPreferences prefs(Context c) { return c.getSharedPreferences(PREFS, Context.MODE_PRIVATE); }

    /** The key this phone asks with, and whose it is ('' = none). */
    @PluginMethod public void get(PluginCall call) {
        SharedPreferences sp = prefs(getContext());
        call.resolve(new JSObject().put("key", sp.getString("key", "")).put("who", sp.getString("who", "")));
    }

    /** Notices on: the key, where to ask, the app's words and the hours to stay quiet. Called again when any of it changes. */
    @PluginMethod public void set(PluginCall call) {
        Context c = getContext();
        SharedPreferences sp = prefs(c);
        String key = call.getString("key", "");
        if (key == null || key.isEmpty()) { call.reject("no key"); return; }
        JSArray q = call.getArray("quiet", new JSArray());
        SharedPreferences.Editor e = sp.edit();
        if (!key.equals(sp.getString("key", ""))) e.putString("told", "").putLong("since", now(call));
        e.putString("key", key).putString("who", call.getString("who", "")).putString("url", call.getString("url", "")).putString("api", call.getString("api", ""))
            .putString("texts", String.valueOf(call.getObject("texts", new JSObject()))).putInt("qa", q.optInt(0, 22)).putInt("qb", q.optInt(1, 7)).apply();
        try {
            Constraints k = new Constraints.Builder().setRequiredNetworkType(NetworkType.CONNECTED).setRequiresBatteryNotLow(true).build();
            PeriodicWorkRequest r = new PeriodicWorkRequest.Builder(Check.class, 2, TimeUnit.HOURS).setInitialDelay(2, TimeUnit.HOURS).setConstraints(k).build();
            WorkManager.getInstance(c).enqueueUniquePeriodicWork(WORK, ExistingPeriodicWorkPolicy.KEEP, r);
        } catch (Throwable ignored) { /* refused: the app asks when it is opened */ }
        call.resolve();
    }

    /** The app itself just heard how the class stands (`now`: the server's clock): what came before is not news. */
    @PluginMethod public void seen(PluginCall call) {
        SharedPreferences sp = prefs(getContext());
        if (!sp.getString("key", "").isEmpty()) sp.edit().putLong("since", now(call)).putLong("open", System.currentTimeMillis()).putString("told", "").apply();
        clear(getContext());
        call.resolve();
    }

    /** Notices off, signed out, or in no class any more. */
    @PluginMethod public void off(PluginCall call) { forget(getContext()); clear(getContext()); call.resolve(); }

    private static long now(PluginCall call) { return call.getData().optLong("now", 0); }

    static void forget(Context c) {
        prefs(c).edit().clear().apply();
        try { WorkManager.getInstance(c).cancelUniqueWork(WORK); } catch (Throwable ignored) { }
    }

    private static NotificationManager notes(Context c) { return (NotificationManager) c.getSystemService(Context.NOTIFICATION_SERVICE); }
    private static void clear(Context c) { NotificationManager nm = notes(c); if (nm != null) { nm.cancel(STUDY); nm.cancel(TEACH); } }

    /** The kinds of news as notices, in the app's own words: one for a student, one for a teacher, each said once until the
     *  app is opened. Kinds: "portion", "answer" (a student), "rec" (a teacher). */
    static void tell(Context c, JSONArray kinds) {
        SharedPreferences sp = prefs(c);
        Set<String> told = new LinkedHashSet<>();
        for (String s : sp.getString("told", "").split(",")) if (!s.isEmpty()) told.add(s);
        boolean study = false, teach = false;
        for (int i = 0; i < kinds.length(); i++) {
            String k = kinds.optString(i);
            if (!told.add(k)) continue;
            if (k.equals("rec")) teach = true; else if (k.equals("portion") || k.equals("answer")) study = true;
        }
        if (!study && !teach) return;
        sp.edit().putString("told", String.join(",", told)).apply();
        if (study) note(c, sp, STUDY, told.contains("portion") && told.contains("answer") ? "both" : told.contains("answer") ? "answer" : "portion", "#/class/study");
        if (teach) note(c, sp, TEACH, "rec", "#/class");
    }

    private static void note(Context c, SharedPreferences sp, int id, String which, String hash) {
        NotificationManager nm = notes(c);
        if (nm == null) return;
        try {
            JSONObject texts = new JSONObject(sp.getString("texts", "{}"));
            JSONArray t = texts.optJSONArray(which);
            if (t == null) return;
            if (Build.VERSION.SDK_INT >= 26) nm.createNotificationChannel(new NotificationChannel(CHANNEL, texts.optString("channel", "Class"), NotificationManager.IMPORTANCE_DEFAULT));
            Notification.Builder b = Build.VERSION.SDK_INT >= 26 ? new Notification.Builder(c, CHANNEL) : new Notification.Builder(c);
            b.setSmallIcon(R.drawable.ic_stat_crescent).setContentTitle(t.optString(0)).setContentText(t.optString(1))
                .setStyle(new Notification.BigTextStyle().bigText(t.optString(1))).setAutoCancel(true).setContentIntent(Widgets.openApp(c, hash, id));
            nm.notify(id, b.build());
        } catch (Exception ignored) { /* not allowed (Android 13+): the app says so where notices are switched on */ }
    }

    static boolean quiet(int h, int a, int b) { return a != b && (a < b ? h >= a && h < b : h >= a || h < b); }

    public static class Check extends Worker {
        public Check(@NonNull Context c, @NonNull WorkerParameters p) { super(c, p); }

        @NonNull @Override public Result doWork() {
            Context c = getApplicationContext();
            SharedPreferences sp = prefs(c);
            String key = sp.getString("key", "");
            if (key.isEmpty()) { forget(c); return Result.success(); }
            long opened = sp.getLong("open", 0), ago = System.currentTimeMillis() - opened;
            NotificationManager nm = notes(c);
            if (quiet(Calendar.getInstance().get(Calendar.HOUR_OF_DAY), sp.getInt("qa", 22), sp.getInt("qb", 7)) || (ago >= 0 && ago < JUST) || nm == null || !nm.areNotificationsEnabled()) return Result.success();
            HttpURLConnection con = null;
            try {
                con = (HttpURLConnection) new URL(sp.getString("url", "")).openConnection();
                con.setConnectTimeout(15000); con.setReadTimeout(15000);
                con.setRequestMethod("POST"); con.setDoOutput(true);
                con.setRequestProperty("content-type", "application/json");
                con.setRequestProperty("apikey", sp.getString("api", ""));
                con.getOutputStream().write(new JSONObject().put("p_key", key).put("p_since", sp.getLong("since", 0)).toString().getBytes(StandardCharsets.UTF_8));
                if (con.getResponseCode() != 200) return Result.success(); // the next round asks again
                ByteArrayOutputStream out = new ByteArrayOutputStream();
                try (InputStream in = con.getInputStream()) { byte[] b = new byte[2048]; int n; while ((n = in.read(b)) > 0 && out.size() < 20000) out.write(b, 0, n); }
                String body = out.toString("UTF-8").trim();
                if (body.equals("null")) { forget(c); return Result.success(); } // the key is over: the app asks for another when it is opened in a class
                JSONObject r = new JSONObject(body);
                // Opened, switched off or another account meanwhile: this answer is for nobody.
                if (isStopped() || !key.equals(sp.getString("key", "")) || opened != sp.getLong("open", 0)) return Result.success();
                sp.edit().putLong("since", r.getLong("now")).apply();
                tell(c, r.getJSONArray("new"));
            } catch (Exception ignored) { /* no connection after all: the next round */
            } finally { if (con != null) con.disconnect(); }
            return Result.success();
        }
    }
}
