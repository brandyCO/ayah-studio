package com.brandyco.ayahstudio;

import android.content.Context;
import android.content.SharedPreferences;
import androidx.annotation.NonNull;
import androidx.work.BackoffPolicy;
import androidx.work.Constraints;
import androidx.work.ExistingWorkPolicy;
import androidx.work.NetworkType;
import androidx.work.OneTimeWorkRequest;
import androidx.work.WorkManager;
import androidx.work.Worker;
import androidx.work.WorkerParameters;
import com.getcapacitor.JSArray;
import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;
import java.io.File;
import java.io.FileOutputStream;
import java.io.InputStream;
import java.net.HttpURLConnection;
import java.net.URL;
import java.util.concurrent.TimeUnit;
import org.json.JSONArray;
import org.json.JSONObject;

/**
 * Favourite reciters' downloads that carry on with the app left or closed (owner 2026-12-06, "same for audio"). The page
 * hands over files (url → path under the app's files folder, src/data/reciterDownload.ts); a WorkManager job downloads
 * them in order, resuming a cut file with a Range request, on Wi-Fi (or any connection once the user allowed mobile data).
 * The page sees what is done by the files themselves (Capacitor Filesystem, Directory.Data).
 */
@CapacitorPlugin(name = "BgDownload")
public class BgDownloadPlugin extends Plugin {
    static final String PREFS = "bgdl", WORK = "bg-downloads";

    @PluginMethod public void add(PluginCall call) {
        Context c = getContext();
        SharedPreferences sp = c.getSharedPreferences(PREFS, Context.MODE_PRIVATE);
        try {
            JSONArray q = new JSONArray(sp.getString("q", "[]"));
            JSONArray items = call.getArray("items", new JSArray());
            java.util.HashSet<String> have = new java.util.HashSet<>();
            for (int i = 0; i < q.length(); i++) have.add(q.getJSONObject(i).optString("path"));
            for (int i = 0; i < items.length(); i++) {
                JSONObject o = items.getJSONObject(i);
                if (!have.contains(o.optString("path"))) { q.put(new JSONObject().put("url", o.optString("url")).put("path", o.optString("path"))); have.add(o.optString("path")); }
            }
            sp.edit().putString("q", q.toString()).putBoolean("any", call.getBoolean("anyNet", false)).apply();
            schedule(c, true);
            call.resolve();
        } catch (Exception e) { call.reject(String.valueOf(e)); }
    }

    /** Files under `prefix` are no longer wanted (a favourite taken off). */
    @PluginMethod public void cancel(PluginCall call) {
        String prefix = call.getString("prefix", "\u0000");
        SharedPreferences sp = getContext().getSharedPreferences(PREFS, Context.MODE_PRIVATE);
        try {
            JSONArray q = new JSONArray(sp.getString("q", "[]")), out = new JSONArray();
            for (int i = 0; i < q.length(); i++) if (!q.getJSONObject(i).optString("path").startsWith(prefix)) out.put(q.get(i));
            sp.edit().putString("q", out.toString()).apply();
        } catch (Exception ignored) { }
        call.resolve();
    }

    /** How many files still wait. */
    @PluginMethod public void left(PluginCall call) {
        JSObject r = new JSObject();
        try { r.put("n", new JSONArray(getContext().getSharedPreferences(PREFS, Context.MODE_PRIVATE).getString("q", "[]")).length()); } catch (Exception e) { r.put("n", 0); }
        call.resolve(r);
    }

    static void schedule(Context c, boolean replace) {
        try {
            boolean any = c.getSharedPreferences(PREFS, Context.MODE_PRIVATE).getBoolean("any", false);
            Constraints k = new Constraints.Builder().setRequiredNetworkType(any ? NetworkType.CONNECTED : NetworkType.UNMETERED).build();
            OneTimeWorkRequest r = new OneTimeWorkRequest.Builder(Job.class).setConstraints(k)
                .setBackoffCriteria(BackoffPolicy.LINEAR, 30, TimeUnit.SECONDS).build();
            WorkManager.getInstance(c).enqueueUniqueWork(WORK, replace ? ExistingWorkPolicy.REPLACE : ExistingWorkPolicy.KEEP, r);
        } catch (Throwable ignored) { /* the page downloads while open */ }
    }

    public static class Job extends Worker {
        public Job(@NonNull Context c, @NonNull WorkerParameters p) { super(c, p); }

        @NonNull @Override public Result doWork() {
            Context c = getApplicationContext();
            SharedPreferences sp = c.getSharedPreferences(PREFS, Context.MODE_PRIVATE);
            long until = System.currentTimeMillis() + 9 * 60_000L;
            int failed = 0;
            while (!isStopped()) {
                JSONObject next;
                try {
                    JSONArray q = new JSONArray(sp.getString("q", "[]"));
                    if (q.length() <= failed) return q.length() == 0 ? Result.success() : Result.retry();
                    next = q.getJSONObject(failed);
                } catch (Exception e) { return Result.success(); }
                if (System.currentTimeMillis() > until) return Result.retry(); // ten minutes a run: on in the next
                String path = next.optString("path");
                File to = new File(c.getFilesDir(), path);
                int got = to.exists() ? 1 : fetch(next.optString("url"), to);
                if (got == 0) { failed++; if (failed > 5) return Result.retry(); continue; }
                drop(sp, path); // done, or never to be kept (another reciter's file)
            }
            return Result.retry();
        }

        private static synchronized void drop(SharedPreferences sp, String path) {
            try {
                JSONArray q = new JSONArray(sp.getString("q", "[]")), out = new JSONArray();
                for (int i = 0; i < q.length(); i++) if (!q.getJSONObject(i).optString("path").equals(path)) out.put(q.get(i));
                sp.edit().putString("q", out.toString()).commit();
            } catch (Exception ignored) { }
        }

        /** 1 kept, -1 not to be kept (a redirect to another folder), 0 failed (tried again). */
        private int fetch(String url, File to) {
            File part = new File(to.getPath() + ".part");
            File dir = to.getParentFile();
            if (dir != null && !dir.exists()) dir.mkdirs();
            HttpURLConnection con = null;
            try {
                long have = part.exists() ? part.length() : 0;
                con = (HttpURLConnection) new URL(url).openConnection();
                con.setConnectTimeout(15000); con.setReadTimeout(30000);
                if (have > 0) con.setRequestProperty("Range", "bytes=" + have + "-");
                int code = con.getResponseCode();
                // mp3quran sends a surah a reciter lacks from another reciter's folder: never kept.
                String fin = con.getURL().toString();
                if (!url.contains("archive.org/") && !fin.substring(0, fin.lastIndexOf('/')).equals(url.substring(0, url.lastIndexOf('/')))) { part.delete(); return -1; }
                if (code == 416) { if (part.renameTo(to)) return 1; part.delete(); return 0; }
                boolean append = code == 206 && have > 0;
                if (code != 200 && code != 206) return 0;
                try (InputStream in = con.getInputStream(); FileOutputStream out = new FileOutputStream(part, append)) {
                    byte[] b = new byte[32768]; int n;
                    while ((n = in.read(b)) > 0) { if (isStopped()) return 0; out.write(b, 0, n); }
                }
                if (part.length() < 1000) { part.delete(); return 0; }
                return part.renameTo(to) ? 1 : 0;
            } catch (Exception e) {
                return 0;
            } finally { if (con != null) con.disconnect(); }
        }
    }
}
