package com.brandyco.ayahstudio;

import android.appwidget.AppWidgetManager;
import android.appwidget.AppWidgetProvider;
import android.content.Context;
import android.graphics.Typeface;
import android.os.Bundle;
import android.text.SpannableString;
import android.text.style.StyleSpan;
import android.view.View;
import android.widget.RemoteViews;
import java.util.Calendar;
import org.json.JSONArray;
import org.json.JSONObject;
import android.app.AlarmManager;
import android.app.PendingIntent;
import android.content.Intent;
import android.graphics.Bitmap;
import android.graphics.BitmapFactory;
import android.graphics.Canvas;
import android.graphics.Paint;
import android.graphics.Rect;
import android.os.Build;
import java.io.File;

/**
 * Home-screen widget: the daily streak, like the Me tab's card. The flame and the days in a row on top,
 * then this week Monday → Sunday: a check in a gradient circle for each lit day, today dashed until it
 * is lit, missed days dim. All in the app's theme colours (WidgetArt). The days come from the app
 * (`streak.hist`: lit / frozen / revived per day), so a new day or week shows right before the app
 * opens again: lit yesterday → "Meet a goal today to keep it"; older → the flame is out. Tap → Me.
 * Since 2026-11-30 (owner: "exactly the same" card) it shows the Me tab's streak card as the app draws it
 * (src/ui/streakCard.ts): one picture per sky of today and tomorrow, changed at each sky change; this drawing is the
 * fallback until the app has made them. A widget cannot play a moving loop, so the card is still here.
 */
public class StreakWidget extends AppWidgetProvider {
    private static final int[] PIPS = { R.id.st_d1, R.id.st_d2, R.id.st_d3, R.id.st_d4, R.id.st_d5, R.id.st_d6, R.id.st_d7 };
    private static final int[] LETTERS = { R.id.st_l1, R.id.st_l2, R.id.st_l3, R.id.st_l4, R.id.st_l5, R.id.st_l6, R.id.st_l7 };

    @Override
    public void onUpdate(Context context, AppWidgetManager manager, int[] ids) {
        draw(context, manager, ids);
    }

    @Override
    public void onAppWidgetOptionsChanged(Context context, AppWidgetManager manager, int id, Bundle options) {
        draw(context, manager, new int[] { id });
    }

    // --- the Me tab's card as a picture (src/ui/streakCard.ts) ---

    /** Where the app's pictures are kept: files/streak/{day}-{sky}-{w}x{h}.webp. */
    static File dir(Context c) {
        return new File(c.getFilesDir(), "streak");
    }

    private static final String[] SKIES = { "wake", "fajr", "dhuhr", "asr", "maghrib", "isha", "sleep" };

    /** The sky of the moment from the times the app handed over (same rule as Me), or null without them. */
    static String skyNow(Context c, String today, long now) {
        try {
            JSONArray days = new JSONArray(WidgetStore.prefs(c).getString("streakSkies", "[]"));
            for (int d = 0; d < days.length(); d++) {
                JSONObject x = days.getJSONObject(d);
                if (!today.equals(x.optString("d"))) continue;
                JSONArray t = x.getJSONArray("t");
                for (int i = 0; i < 6; i++) if (now >= t.getLong(i) && now < t.getLong(i + 1)) return SKIES[i];
                return "sleep";
            }
        } catch (Exception ignored) {
        }
        return null;
    }

    /** The next sky change (or midnight) after now, to draw the widget again then. */
    static long nextChange(Context c, long now) {
        Calendar mid = Calendar.getInstance();
        mid.add(Calendar.DAY_OF_MONTH, 1);
        mid.set(Calendar.HOUR_OF_DAY, 0);
        mid.set(Calendar.MINUTE, 0);
        mid.set(Calendar.SECOND, 5);
        long next = mid.getTimeInMillis();
        try {
            JSONArray days = new JSONArray(WidgetStore.prefs(c).getString("streakSkies", "[]"));
            for (int d = 0; d < days.length(); d++) {
                JSONArray t = days.getJSONObject(d).getJSONArray("t");
                for (int i = 0; i < t.length(); i++) if (t.getLong(i) > now && t.getLong(i) < next) next = t.getLong(i);
            }
        } catch (Exception ignored) {
        }
        return next;
    }

    /** The picture for this sky and widget size: the exact size, else the one closest in shape. */
    static File cardFile(Context c, String today, String sky, int wdp, int hdp) {
        File exact = new File(dir(c), today + "-" + sky + "-" + wdp + "x" + hdp + ".webp");
        if (exact.isFile()) return exact;
        File[] all = dir(c).listFiles();
        if (all == null) return null;
        String pre = today + "-" + sky + "-";
        File best = null;
        double bestD = 1e9, want = (double) wdp / Math.max(1, hdp);
        for (File f : all) {
            String n = f.getName();
            if (!n.startsWith(pre) || !n.endsWith(".webp")) continue;
            try {
                String[] wh = n.substring(pre.length(), n.length() - 5).split("x");
                double d = Math.abs(Math.log(Double.parseDouble(wh[0]) / Double.parseDouble(wh[1]) / want));
                if (d < bestD) { bestD = d; best = f; }
            } catch (Exception ignored) {
            }
        }
        return best;
    }

    /** Decoded for the launcher: ≤ 400,000 pixels, 2 bytes a pixel (dithered, so the skies keep smooth). The whole
     *  update travels in one call of ~1 MB (WidgetArt.density()). */
    static Bitmap cardBitmap(File f) {
        try {
            Bitmap src = BitmapFactory.decodeFile(f.getPath());
            if (src == null) return null;
            double k = Math.min(1, Math.sqrt(400_000.0 / ((double) src.getWidth() * src.getHeight())));
            int w = Math.max(1, (int) Math.round(src.getWidth() * k)), h = Math.max(1, (int) Math.round(src.getHeight() * k));
            Bitmap out = Bitmap.createBitmap(w, h, Bitmap.Config.RGB_565);
            Canvas cv = new Canvas(out);
            Paint p = new Paint(Paint.FILTER_BITMAP_FLAG | Paint.DITHER_FLAG | Paint.ANTI_ALIAS_FLAG);
            cv.drawBitmap(src, null, new Rect(0, 0, w, h), p);
            src.recycle();
            return out;
        } catch (Throwable e) {
            return null;
        }
    }

    /** The widget's size in dp as the app lays the card out (portrait: min width × max height). */
    static int[] sizeDp(AppWidgetManager m, int id) {
        int w = 250, h = 170;
        try {
            Bundle o = m.getAppWidgetOptions(id);
            int ow = o.getInt(AppWidgetManager.OPTION_APPWIDGET_MIN_WIDTH, 0);
            int oh = o.getInt(AppWidgetManager.OPTION_APPWIDGET_MAX_HEIGHT, 0);
            if (ow > 40) w = ow;
            if (oh > 40) h = oh;
        } catch (Exception ignored) {
        }
        return new int[] { w, h };
    }

    /** Draw again at the next sky change (inexact: the launcher shows it within minutes). */
    private static void schedule(Context c, int[] ids, long at) {
        AlarmManager am = (AlarmManager) c.getSystemService(Context.ALARM_SERVICE);
        if (am == null) return;
        Intent i = new Intent(c, StreakWidget.class).setAction(AppWidgetManager.ACTION_APPWIDGET_UPDATE)
            .putExtra(AppWidgetManager.EXTRA_APPWIDGET_IDS, ids);
        PendingIntent pi = PendingIntent.getBroadcast(c, 7411, i, PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE);
        try {
            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.M) am.setAndAllowWhileIdle(AlarmManager.RTC, at + 2000, pi);
            else am.set(AlarmManager.RTC, at + 2000, pi);
        } catch (Exception ignored) {
        }
    }

    static void draw(Context c, AppWidgetManager m, int[] ids) {
        String today0 = WidgetStore.today();
        long now = System.currentTimeMillis();
        String sky = skyNow(c, today0, now);
        boolean any = false;
        java.util.ArrayList<Integer> rest = new java.util.ArrayList<>();
        for (int id : ids) {
            int[] sz = sizeDp(m, id);
            File f = sky == null ? null : cardFile(c, today0, sky, sz[0], sz[1]);
            Bitmap b = f == null ? null : cardBitmap(f);
            if (b == null) { rest.add(id); continue; }
            RemoteViews v = new RemoteViews(c.getPackageName(), R.layout.streak_card_widget);
            v.setImageViewBitmap(R.id.sc_pic, b);
            v.setOnClickPendingIntent(R.id.sc_root, Widgets.openApp(c, "#/me/streak", 7410));
            try {
                m.updateAppWidget(id, v);
                any = true;
            } catch (Exception e) {
                rest.add(id); // too big for this launcher: the drawn widget below
            }
        }
        if (any || sky != null) schedule(c, ids, nextChange(c, now));
        if (rest.isEmpty()) return;
        int[] left = new int[rest.size()];
        for (int i = 0; i < left.length; i++) left[i] = rest.get(i);
        drawPlain(c, m, left);
    }

    /** Without the app's pictures (before it has drawn them, or two days without opening it): the widget drawn here. */
    static void drawPlain(Context c, AppWidgetManager m, int[] ids) {
        JSONObject data = WidgetStore.data(c);
        JSONObject s = data.optJSONObject("streak");
        WidgetArt.Pal pal = WidgetArt.pal(data);
        String today = WidgetStore.today();
        int days = 0, best = 0;
        boolean lit = false;
        JSONObject hist = s == null ? null : s.optJSONObject("hist");
        if (s != null) {
            long gap = WidgetStore.daysBetween(s.optString("today"), today);
            days = s.optInt("days");
            best = s.optInt("best");
            if (gap == 0) {
                lit = s.optBoolean("lit");
            } else if (gap == 1 && s.optBoolean("lit")) {
                lit = false; // yesterday was lit; today not yet
            } else if (gap <= 2 && s.optBoolean("freeze")) {
                lit = false; // the week's freeze may still cover a day
            } else {
                days = 0;
            }
        }
        String status;
        if (days == 0 && !lit) status = WidgetStore.str(data, "start", "Meet a goal to light it");
        else if (lit) status = WidgetStore.str(data, "litToday", "Lit today");
        else status = WidgetStore.str(data, "openToday", "Meet a goal today to keep it");
        int tier = !lit && days == 0 ? 0 : days >= 30 ? 3 : days >= 7 ? 2 : 1;

        // This week, Saturday first (one week everywhere, Saturday → Friday like Ranks).
        Calendar cal = Calendar.getInstance();
        int back = cal.get(Calendar.DAY_OF_WEEK) % 7; // days since Saturday (Saturday = 7)
        cal.add(Calendar.DAY_OF_MONTH, -back);
        String[] states = new String[7];
        for (int i = 0; i < 7; i++) {
            String k = WidgetStore.dayKey(cal);
            String h = hist == null ? "" : hist.optString(k, "");
            int cmp = k.compareTo(today);
            if (!h.isEmpty()) states[i] = h;
            else if (cmp == 0) states[i] = lit ? "lit" : "today";
            else states[i] = cmp < 0 ? "missed" : "future";
            cal.add(Calendar.DAY_OF_MONTH, 1);
        }
        String[] letters = WidgetStore.str(data, "letters", "S|S|M|T|W|T|F").split("\\|");

        float d = WidgetArt.density(c);
        android.graphics.Bitmap flame = WidgetArt.flame(pal, tier, tier > 0 && !lit, Math.round(48 * d));
        java.util.HashMap<String, android.graphics.Bitmap> pips = new java.util.HashMap<>();
        for (int id : ids) {
            int[] sz = WidgetArt.size(c, m, id, 250, 120);
            RemoteViews v = new RemoteViews(c.getPackageName(), R.layout.streak_widget);
            v.setImageViewBitmap(R.id.st_bg, WidgetArt.background(c, pal, sz[0], sz[1]));
            v.setImageViewBitmap(R.id.st_flame, flame);
            v.setTextViewText(R.id.st_days, String.valueOf(days));
            v.setTextViewText(R.id.st_label, WidgetStore.plural(data, "dayStreak", days, "day streak"));
            v.setTextColor(R.id.st_label, pal.hi);
            v.setTextViewText(R.id.st_status, status);
            if (best > 0) {
                v.setViewVisibility(R.id.st_best, View.VISIBLE);
                v.setTextViewText(R.id.st_best, WidgetStore.str(data, "best", "Best {n}").replace("{n}", String.valueOf(Math.max(best, days))));
            } else v.setViewVisibility(R.id.st_best, View.GONE);
            for (int i = 0; i < 7; i++) {
                String st = states[i];
                android.graphics.Bitmap b = pips.get(st);
                if (b == null) {
                    b = WidgetArt.pip(c, pal, st, Math.round(26 * d));
                    pips.put(st, b);
                }
                v.setImageViewBitmap(PIPS[i], b);
                String l = i < letters.length ? letters[i] : "";
                boolean isToday = "today".equals(st) || (i == back);
                if (isToday) {
                    SpannableString sp = new SpannableString(l);
                    sp.setSpan(new StyleSpan(Typeface.BOLD), 0, l.length(), 0);
                    v.setTextViewText(LETTERS[i], sp);
                    v.setTextColor(LETTERS[i], pal.hi);
                } else {
                    v.setTextViewText(LETTERS[i], l);
                    v.setTextColor(LETTERS[i], "lit".equals(st) || "revived".equals(st) ? 0xD9FFFFFF : 0x80FFFFFF);
                }
            }
            v.setOnClickPendingIntent(R.id.st_root, Widgets.openApp(c, "#/me/streak", 7410));
            m.updateAppWidget(id, v);
        }
    }
}
