package com.brandyco.ayahstudio;

import android.content.Context;
import androidx.annotation.NonNull;
import androidx.work.Constraints;
import androidx.work.ExistingWorkPolicy;
import androidx.work.NetworkType;
import androidx.work.OneTimeWorkRequest;
import androidx.work.WorkManager;
import androidx.work.Worker;
import androidx.work.WorkerParameters;
import java.io.File;
import java.io.FileOutputStream;
import java.io.InputStream;
import java.net.HttpURLConnection;
import java.net.URL;

/**
 * The whole mushaf onto the phone with the app closed too (owner 2026-12-06). The lighter APK leaves out the page fonts
 * 4–604 (scripts/late-files.sh); the app downloads them while open (src/data/mushafDownload.ts). This worker carries on
 * when the app is left or closed, whenever there is a connection: each missing font goes to the same place the app keeps
 * it (files/late/fonts/qcf-v2/p{N}.woff2, src/data/lateFiles.ts), through a .part file. Ten minutes a run, then again.
 */
public class FontDownloadWorker extends Worker {
    private static final String[] HOSTS = { "https://ayah-studio-files.brandlift-888.workers.dev/", "https://ayah-studio.brandlift-888.workers.dev/" };

    public FontDownloadWorker(@NonNull Context c, @NonNull WorkerParameters p) { super(c, p); }

    /** Start (or keep) the download: from AppActivity when the app opens and when it is left. */
    static void start(Context c) {
        try {
            if (!lateBuild(c) || missing(c) < 0) return;
            Constraints k = new Constraints.Builder().setRequiredNetworkType(NetworkType.CONNECTED).build();
            OneTimeWorkRequest r = new OneTimeWorkRequest.Builder(FontDownloadWorker.class).setConstraints(k).build();
            WorkManager.getInstance(c).enqueueUniqueWork("mushaf-fonts", ExistingWorkPolicy.KEEP, r);
        } catch (Throwable ignored) { /* WorkManager missing or refused: the app downloads them while open */ }
    }

    /** Built without the page fonts (the lighter APK; the Play build has them in its asset pack). */
    private static boolean lateBuild(Context c) {
        try (InputStream in = c.getAssets().open("public/fonts/qcf-v2/p4.woff2")) { return false; } catch (Exception e) { return true; }
    }
    private static File dir(Context c) { return new File(c.getFilesDir(), "late/fonts/qcf-v2"); }
    /** The first page not on the phone, or -1 when all are. */
    private static int missing(Context c) {
        File d = dir(c);
        for (int p = 4; p <= 604; p++) if (!new File(d, "p" + p + ".woff2").exists()) return p;
        return -1;
    }

    @NonNull @Override public Result doWork() {
        Context c = getApplicationContext();
        File d = dir(c);
        if (!d.exists() && !d.mkdirs()) return Result.retry();
        long until = System.currentTimeMillis() + 9 * 60_000L;
        int failed = 0;
        for (int p = 4; p <= 604; p++) {
            if (isStopped()) return Result.retry();
            if (System.currentTimeMillis() > until) return Result.retry(); // a run is ten minutes at most: on in the next
            File f = new File(d, "p" + p + ".woff2");
            if (f.exists()) continue;
            if (!fetch(p, d, f)) { if (++failed > 8) return Result.retry(); }
        }
        return missing(c) < 0 ? Result.success() : Result.retry();
    }

    private boolean fetch(int p, File d, File to) {
        for (String h : HOSTS) {
            File part = new File(d, "p" + p + ".woff2.w.part");
            HttpURLConnection con = null;
            try {
                con = (HttpURLConnection) new URL(h + "fonts/qcf-v2/p" + p + ".woff2").openConnection();
                con.setConnectTimeout(15000); con.setReadTimeout(30000);
                if (con.getResponseCode() != 200) continue;
                try (InputStream in = con.getInputStream(); FileOutputStream out = new FileOutputStream(part)) {
                    byte[] b = new byte[16384]; int n;
                    while ((n = in.read(b)) > 0) { if (isStopped()) return false; out.write(b, 0, n); }
                }
                if (part.length() < 1000) { part.delete(); continue; }
                if (to.exists() || part.renameTo(to)) return true;
            } catch (Exception ignored) {
                part.delete();
            } finally { if (con != null) con.disconnect(); }
        }
        return false;
    }
}
