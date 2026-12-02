package com.brandyco.ayahstudio;

import android.content.Context;
import android.util.Log;
import android.view.ViewGroup;
import android.view.animation.AnimationUtils;
import android.view.animation.OvershootInterpolator;
import android.widget.FrameLayout;
import android.widget.ImageView;

import org.json.JSONArray;
import org.json.JSONObject;

import java.io.File;
import java.nio.charset.StandardCharsets;
import java.util.HashMap;
import java.util.Iterator;
import java.util.Map;

/**
 * The live opening (owner 2026-12-02, "OKAY MAKE IT LIVE NATIVE"): the launch screen played by the native character
 * player (StageBendy) with the user's own character, instead of the pre-rendered opening.webp, whose frames had to be
 * decoded while the app started ("my opening is not smooth all the time"). The page hands over a pack once
 * (src/native/openingPack.ts: rig, pictures at the opening's size, the greeting as numbers, the wordmark), kept in
 * files/opening/pack.json; from the next start it is read and decoded off the main thread while the system splash
 * shows, then played here (bench/launch.ts's choreography): he pops up out of his place and settles, gives the salam,
 * looks up happy and holds, breathing and blinking, while "ayah studio" rises in under him, until the app is ready.
 */
final class StageOpening {
    static final int VERSION = 1;
    static final float GREET_AT = 0.24f;

    final Map<String, Object> lib = new HashMap<>();
    String scope, hold; StageBendy.Rig rig; float[] feel = {0.8f, 1.25f, 0.75f, 0.85f, 0.8f};
    float unit = 1; float[] vb = {-160, -64, 520, 435};
    StageBendy.Part word;

    private static File file(Context c) { return new File(new File(c.getFilesDir(), "opening"), "pack.json"); }

    /** Keeps the page's pack (a new file first, then swapped in: a start never reads half a pack). */
    static void save(Context c, String pack) throws Exception {
        JSONObject o = new JSONObject(pack);
        if (o.optInt("v") != VERSION) throw new IllegalArgumentException("version");
        File f = file(c), tmp = new File(f.getParentFile(), "pack.json.part");
        //noinspection ResultOfMethodCallIgnored
        f.getParentFile().mkdirs();
        try (java.io.FileOutputStream out = new java.io.FileOutputStream(tmp)) { out.write(pack.getBytes(StandardCharsets.UTF_8)); }
        if (!tmp.renameTo(f)) throw new java.io.IOException("rename");
    }

    /** The kept pack, decoded (call off the main thread), or null: nothing kept yet, another version, unreadable. */
    static StageOpening load(Context c) {
        File f = file(c);
        if (!f.isFile()) return null;
        try {
            byte[] b = new byte[(int) f.length()];
            try (java.io.FileInputStream in = new java.io.FileInputStream(f)) {
                int n = 0;
                while (n < b.length) { int r = in.read(b, n, b.length - n); if (r < 0) break; n += r; }
            }
            JSONObject o = new JSONObject(new String(b, StandardCharsets.UTF_8));
            if (o.optInt("v") != VERSION) return null;
            StageOpening p = new StageOpening();
            p.scope = o.optString("scope");
            p.hold = o.optString("hold", "none");
            p.unit = (float) o.optDouble("unit", 1);
            JSONArray vb = o.optJSONArray("vb");
            if (vb != null) for (int i = 0; i < 4; i++) p.vb[i] = (float) vb.optDouble(i, p.vb[i]);
            JSONArray fe = o.optJSONArray("feel");
            if (fe != null) for (int i = 0; i < 5 && i < fe.length(); i++) p.feel[i] = (float) fe.optDouble(i, p.feel[i]);
            JSONObject rig = o.optJSONObject("rig");
            if (rig == null) return null;
            p.rig = StageBendy.rig(rig);
            String pre = p.scope + "|";
            JSONArray parts = o.optJSONArray("parts");
            if (parts != null) for (int i = 0; i < parts.length(); i++) {
                JSONObject x = parts.optJSONObject(i);
                if (x == null) continue;
                String key = x.optString("key");
                p.lib.put(pre + key, StageBendy.read(key, x.optJSONObject("part")));
            }
            JSONObject tr = o.optJSONObject("tracks");
            if (tr != null) for (Iterator<String> it = tr.keys(); it.hasNext(); ) {
                String k = it.next();
                StageBendy.Track t = StageBendy.track(tr.getJSONObject(k));
                p.lib.put(pre + "t|" + k, t);
            }
            p.word = StageBendy.part(o.optJSONObject("word"));
            return p.lib.containsKey(pre + "b|") && p.lib.get(pre + "h|") != null ? p : null;
        } catch (Exception | OutOfMemoryError e) {
            Log.w("AyahOpening", "could not read the live opening", e);
            return null;
        }
    }

    /** Plays it on `layer` (the splash-coloured cover). The frame sits as opening.webp's did: centred, a little high.
     *  Drawn on a thread of its own (OpeningSurface); null when that could not start and it plays on the main thread. */
    OpeningSurface play(FrameLayout layer) {
        Context c = layer.getContext();
        android.util.DisplayMetrics m = c.getResources().getDisplayMetrics();
        float ratio = vb[3] / vb[2];
        float fw = Math.min(m.widthPixels * 0.94f, m.heightPixels * 0.66f / ratio), s = fw / vb[2];
        float left = (m.widthPixels - fw) / 2f, top = (m.heightPixels - vb[3] * s) / 2f - 0.05f * m.heightPixels;
        // Where figure unit (0, 0) is on screen.
        float ox = left - vb[0] * s, oy = top - vb[1] * s;
        try {
            StageView holder = new StageView(c);
            holder.lib.putAll(lib);
            OpeningSurface v = new OpeningSurface(c, this, holder, ox, oy, s);
            layer.addView(v, new FrameLayout.LayoutParams(ViewGroup.LayoutParams.MATCH_PARENT, ViewGroup.LayoutParams.MATCH_PARENT));
            return v;
        } catch (Exception | Error e) {
            Log.w("AyahOpening", "drawing thread", e);
        }
        playHere(layer, c, ox, oy, s);
        return null;
    }

    /** The same on the main thread (a phone where the surface could not start). */
    private void playHere(FrameLayout layer, Context c, float ox, float oy, float s) {
        StageView view = new StageView(c);
        view.lib.putAll(lib);
        layer.addView(view, new FrameLayout.LayoutParams(ViewGroup.LayoutParams.MATCH_PARENT, ViewGroup.LayoutParams.MATCH_PARENT));
        long now = AnimationUtils.currentAnimationTimeMillis();
        StageBendy f = new StageBendy(view, scope, rig, feel, false, hold, 0);
        f.show(ox, oy, 200 * s, 0, 0, 0, now);
        try { f.act("face", new JSONObject().put("key", "happy").put("ms", 1e9), now); } catch (Exception ignored) { }
        view.figures.put(1, f);

        // The pop: up out of his place with a little overshoot, from his feet.
        view.setPivotX(ox + 100 * s);
        view.setPivotY(oy + 250 * s);
        view.setScaleX(0.01f); view.setScaleY(0.01f);
        view.animate().scaleX(1).scaleY(1).setStartDelay(20).setDuration(240).setInterpolator(new OvershootInterpolator(1.3f)).start();
        view.kick();

        // The salam, then happy again with the hand still on the heart until the app is ready.
        view.postDelayed(() -> {
            long t = AnimationUtils.currentAnimationTimeMillis();
            try {
                f.act("play", new JSONObject().put("key", "greet"), t);
                f.act("face", new JSONObject().put("key", "happy").put("ms", 1e9), t);
            } catch (Exception ignored) { }
            view.kick();
        }, Math.round(GREET_AT * 1000));

        // "ayah studio" rises in under him.
        if (word != null && word.bm != null) {
            ImageView w = new ImageView(c);
            w.setImageBitmap(word.bm);
            w.setScaleType(ImageView.ScaleType.FIT_XY);
            int ww = Math.round(word.w * s), wh = Math.round(word.h * s);
            FrameLayout.LayoutParams lp = new FrameLayout.LayoutParams(ww, wh);
            lp.leftMargin = Math.round(ox + word.x * s);
            lp.topMargin = Math.round(oy + word.y * s);
            layer.addView(w, lp);
            w.setAlpha(0f);
            w.setTranslationY(10 * s);
            w.setScaleX(0.9f); w.setScaleY(0.9f);
            w.animate().alpha(1).translationY(0).scaleX(1).scaleY(1).setStartDelay(200).setDuration(280)
                .setInterpolator(new OvershootInterpolator(1.4f)).start();
        }
    }

    /** How long the opening plays before it may leave (the greeting played out). */
    long minMs() { return Math.round(GREET_AT * 1000) + 1150; }
}
