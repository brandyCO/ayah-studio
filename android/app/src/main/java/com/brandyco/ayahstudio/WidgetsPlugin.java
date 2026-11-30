package com.brandyco.ayahstudio;

import android.appwidget.AppWidgetManager;
import android.content.ComponentName;
import android.os.Build;
import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;
import org.json.JSONObject;

/**
 * Bridge for the Me tab's widgets (src/ui/widgets.ts): stores the data the widgets show, redraws
 * them, keeps the lock-screen prayer line and its alarms up to date, and hands back the counts made
 * on the tasbih widget. Also the Widgets page (Me → Settings → Widgets): which widgets are on the home
 * screen, and "Add to home screen" (Android 8+ asks the launcher to place one in a single tap).
 */
@CapacitorPlugin(name = "Widgets")
public class WidgetsPlugin extends Plugin {

    @PluginMethod
    public void update(PluginCall call) {
        JSObject data = call.getData();
        WidgetStore.prefs(getContext()).edit().putString("data", data.toString()).apply();
        Widgets.refreshAll(getContext());
        call.resolve();
    }

    @PluginMethod
    public void takeTasbih(PluginCall call) {
        JSONObject counts = WidgetStore.takeCounts(getContext());
        JSObject r = new JSObject();
        try {
            r.put("counts", JSObject.fromJSONObject(counts));
        } catch (Exception e) {
            r.put("counts", new JSObject());
        }
        Widgets.refreshAll(getContext());
        call.resolve(r);
    }

    /** One picture of the streak card: { key: "2026-11-30-dhuhr-300x260", data: base64 WebP }. */
    @PluginMethod
    public void streakCard(PluginCall call) {
        String key = call.getString("key", "");
        String data = call.getString("data", "");
        if (!key.matches("[0-9]{4}-[0-9]{2}-[0-9]{2}-[a-z]+-[0-9]+x[0-9]+") || data.isEmpty()) {
            call.reject("bad card");
            return;
        }
        java.io.File dir = StreakWidget.dir(getContext());
        dir.mkdirs();
        java.io.File tmp = new java.io.File(dir, key + ".tmp");
        try (java.io.FileOutputStream out = new java.io.FileOutputStream(tmp)) {
            out.write(android.util.Base64.decode(data, android.util.Base64.DEFAULT));
        } catch (Exception e) {
            call.reject("write failed");
            return;
        }
        if (!tmp.renameTo(new java.io.File(dir, key + ".webp"))) tmp.delete();
        call.resolve();
    }

    /** The pictures are all there: { keep: [keys], skies: [{ d, t: [7 times] }] } — older pictures go, the widget redraws. */
    @PluginMethod
    public void streakCards(PluginCall call) {
        java.util.HashSet<String> keep = new java.util.HashSet<>();
        try {
            com.getcapacitor.JSArray k = call.getArray("keep");
            for (int i = 0; i < k.length(); i++) keep.add(k.getString(i) + ".webp");
        } catch (Exception ignored) {
        }
        java.io.File[] all = StreakWidget.dir(getContext()).listFiles();
        if (all != null) for (java.io.File f : all) if (!keep.contains(f.getName())) f.delete();
        com.getcapacitor.JSArray skies = call.getArray("skies");
        WidgetStore.prefs(getContext()).edit().putString("streakSkies", skies == null ? "[]" : skies.toString()).apply();
        AppWidgetManager m = AppWidgetManager.getInstance(getContext());
        int[] ids = m.getAppWidgetIds(new ComponentName(getContext(), StreakWidget.class));
        if (ids.length > 0) StreakWidget.draw(getContext(), m, ids);
        call.resolve();
    }

    private static Class<?> widget(String kind) {
        if ("streak".equals(kind)) return StreakWidget.class;
        if ("tasbih".equals(kind)) return TasbihWidget.class;
        if ("prayer".equals(kind)) return PrayerWidget.class;
        if ("daily".equals(kind)) return DailyAyahWidget.class;
        if ("mine".equals(kind)) return MyAyahWidget.class;
        if ("duas".equals(kind)) return DuaWidget.class;
        return null;
    }

    private boolean canPin() {
        return Build.VERSION.SDK_INT >= Build.VERSION_CODES.O
            && AppWidgetManager.getInstance(getContext()).isRequestPinAppWidgetSupported();
    }

    /** How many of each widget are on the home screen, and whether one can be added in a tap. */
    @PluginMethod
    public void status(PluginCall call) {
        AppWidgetManager m = AppWidgetManager.getInstance(getContext());
        JSObject on = new JSObject();
        for (String k : new String[] { "streak", "tasbih", "prayer", "daily", "mine", "duas" }) {
            on.put(k, m.getAppWidgetIds(new ComponentName(getContext(), widget(k))).length);
        }
        JSObject r = new JSObject();
        r.put("canPin", canPin());
        r.put("on", on);
        // The streak widgets' sizes in dp, for the card pictures (src/ui/streakCard.ts).
        org.json.JSONArray sizes = new org.json.JSONArray();
        for (int id : m.getAppWidgetIds(new ComponentName(getContext(), StreakWidget.class))) {
            int[] s = StreakWidget.sizeDp(m, id);
            sizes.put(new org.json.JSONArray().put(s[0]).put(s[1]));
        }
        r.put("streakSizes", sizes);
        java.io.File[] have = StreakWidget.dir(getContext()).listFiles();
        org.json.JSONArray keys = new org.json.JSONArray();
        if (have != null) for (java.io.File f : have) if (f.getName().endsWith(".webp")) keys.put(f.getName().replace(".webp", ""));
        r.put("streakCards", keys);
        call.resolve(r);
    }

    /** Asks the launcher to place a widget (it shows its own confirmation). ok = the request was made. */
    @PluginMethod
    public void pin(PluginCall call) {
        Class<?> w = widget(call.getString("kind"));
        JSObject r = new JSObject();
        if (w == null || !canPin()) {
            r.put("ok", false);
            call.resolve(r);
            return;
        }
        boolean ok = false;
        try {
            ok = AppWidgetManager.getInstance(getContext()).requestPinAppWidget(new ComponentName(getContext(), w), null, null);
        } catch (Exception e) {
            ok = false;
        }
        r.put("ok", ok);
        call.resolve(r);
    }
}
