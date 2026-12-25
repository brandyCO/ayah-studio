package com.brandyco.ayahstudio;

import android.content.Context;
import android.graphics.Color;
import android.graphics.Paint;
import android.graphics.RadialGradient;
import android.graphics.Shader;
import android.graphics.Typeface;
import java.util.HashMap;
import java.util.Map;

/** Shared bits of the phone's Studio engine (StudioRender, StudioText, StudioExport): colours, fonts, text metrics. */
final class Studio {
    private Studio() {}

    private static Context app;
    private static final Map<String, Typeface> faces = new HashMap<>();

    static void init(Context c) { app = c.getApplicationContext(); }

    /** The reel's fonts: the King Fahd Complex Quran font for the ayat (rule 5: drawn by the phone's text engine),
     *  Amiri Quran for the surah name, Nunito for the round translation font; the phone's serif / sans otherwise. */
    static Typeface face(String which) {
        Typeface f = faces.get(which);
        if (f != null) return f;
        switch (which) {
            case "ar": f = asset("studio-fonts/UthmanicHafs.ttf"); break;
            case "name": f = asset("studio-fonts/AmiriQuran.ttf"); break;
            case "round": f = asset("studio-fonts/Nunito-latin.ttf", "'wght' 400"); break; // variable font: its default is 200, the web draws 400
            case "elegant": f = asset("studio-fonts/CormorantGaramond.ttf"); break;
            case "sans": f = Typeface.DEFAULT; break;
            case "ui": f = Typeface.create(Typeface.DEFAULT, 500, false); break;
            default: f = Typeface.SERIF; break;
        }
        if (f == null) f = Typeface.DEFAULT;
        faces.put(which, f);
        return f;
    }
    private static Typeface asset(String path) { return asset(path, null); }
    private static Typeface asset(String path, String axes) {
        try {
            Typeface.Builder b = new Typeface.Builder(app.getAssets(), path);
            if (axes != null) b.setFontVariationSettings(axes);
            return b.build();
        } catch (Exception e) { return null; }
    }

    static Paint fontPaint(String which, float px) {
        Paint p = new Paint(Paint.ANTI_ALIAS_FLAG | Paint.SUBPIXEL_TEXT_FLAG | Paint.LINEAR_TEXT_FLAG);
        p.setHinting(Paint.HINTING_OFF); // widths as the web canvas lays them out (no hinted advances)
        p.setTypeface(face(which));
        p.setTextSize(px);
        return p;
    }
    static Paint uiPaint(float px, boolean medium) {
        Paint p = new Paint(Paint.ANTI_ALIAS_FLAG | Paint.SUBPIXEL_TEXT_FLAG | Paint.LINEAR_TEXT_FLAG);
        p.setHinting(Paint.HINTING_OFF); // widths as the web canvas lays them out (no hinted advances)
        p.setTypeface(face(medium ? "ui" : "sans"));
        p.setTextSize(px);
        return p;
    }

    /** A radial gradient whose colours mix as the web canvas mixes them: unpremultiplied (Skia mixes
     *  premultiplied, so white at 7 % → black at 25 % went darker on the phone). Where neighbouring stops
     *  differ in colour, extra stops are put in between with the web's mix; same-colour fades are unchanged. */
    static RadialGradient radial(float x, float y, float r, int[] cols, float[] pos) {
        java.util.ArrayList<Integer> oc = new java.util.ArrayList<>();
        java.util.ArrayList<Float> op = new java.util.ArrayList<>();
        for (int i = 0; i < cols.length; i++) {
            if (i > 0 && (cols[i] & 0xffffff) != (cols[i - 1] & 0xffffff)) {
                int a = cols[i - 1], b = cols[i];
                for (int j = 1; j < 12; j++) {
                    float f = j / 12f;
                    oc.add(Color.argb(Math.round(Color.alpha(a) + (Color.alpha(b) - Color.alpha(a)) * f), Math.round(Color.red(a) + (Color.red(b) - Color.red(a)) * f),
                        Math.round(Color.green(a) + (Color.green(b) - Color.green(a)) * f), Math.round(Color.blue(a) + (Color.blue(b) - Color.blue(a)) * f)));
                    op.add(pos[i - 1] + (pos[i] - pos[i - 1]) * f);
                }
            }
            oc.add(cols[i]); op.add(pos[i]);
        }
        int[] c = new int[oc.size()]; float[] q = new float[op.size()];
        for (int i = 0; i < c.length; i++) { c[i] = oc.get(i); q[i] = op.get(i); }
        return new RadialGradient(x, y, r, c, q, Shader.TileMode.CLAMP);
    }

    /** The baseline for text centred on y, as canvas textBaseline 'middle' in Chromium: half way between the
     *  em box's top and bottom, the font's ascent and descent scaled so together they make one em (Blink's
     *  normalized ascent / descent), not the raw metrics, which put tall Quran fonts lower than the web. */
    static float middle(Paint p, float y) {
        Paint.FontMetrics m = p.getFontMetrics();
        float a = -m.ascent, d = m.descent;
        if (a + d <= 0) return y;
        return y + p.getTextSize() * (a - d) / (2 * (a + d));
    }

    /** Canvas shadowBlur b (sigma = b / 2) as Android's shadow radius (sigma = 0.57735 r + 0.5). */
    static float shadowRadius(float blurPx) {
        return Math.max(0.01f, (blurPx / 2 - 0.5f) / 0.57735f);
    }

    /** #rrggbb, #rgb or rgba(r, g, b, a). */
    static int color(String s) {
        if (s == null) return Color.BLACK;
        s = s.trim();
        try {
            if (s.startsWith("rgb")) {
                String[] v = s.substring(s.indexOf('(') + 1, s.indexOf(')')).split(",");
                int a = v.length > 3 ? Math.round(Float.parseFloat(v[3].trim()) * 255) : 255;
                return Color.argb(a, Math.round(Float.parseFloat(v[0].trim())), Math.round(Float.parseFloat(v[1].trim())), Math.round(Float.parseFloat(v[2].trim())));
            }
            if (s.length() == 4 && s.charAt(0) == '#') s = "#" + s.charAt(1) + s.charAt(1) + s.charAt(2) + s.charAt(2) + s.charAt(3) + s.charAt(3);
            return Color.parseColor(s);
        } catch (Exception e) {
            return Color.BLACK;
        }
    }

    static double luminance(int c) {
        double r = lin(Color.red(c)), g = lin(Color.green(c)), b = lin(Color.blue(c));
        return 0.2126 * r + 0.7152 * g + 0.0722 * b;
    }
    private static double lin(int v) { double x = v / 255.0; return x <= 0.04045 ? x / 12.92 : Math.pow((x + 0.055) / 1.055, 2.4); }
}
