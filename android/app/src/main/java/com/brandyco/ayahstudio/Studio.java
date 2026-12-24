package com.brandyco.ayahstudio;

import android.content.Context;
import android.graphics.Color;
import android.graphics.Paint;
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
            case "round": f = asset("studio-fonts/Nunito-latin.ttf"); break;
            case "elegant": f = asset("studio-fonts/CormorantGaramond.ttf"); break;
            case "sans": f = Typeface.DEFAULT; break;
            case "ui": f = Typeface.create(Typeface.DEFAULT, 500, false); break;
            default: f = Typeface.SERIF; break;
        }
        if (f == null) f = Typeface.DEFAULT;
        faces.put(which, f);
        return f;
    }
    private static Typeface asset(String path) {
        try { return Typeface.createFromAsset(app.getAssets(), path); } catch (Exception e) { return null; }
    }

    static Paint fontPaint(String which, float px) {
        Paint p = new Paint(Paint.ANTI_ALIAS_FLAG | Paint.SUBPIXEL_TEXT_FLAG);
        p.setTypeface(face(which));
        p.setTextSize(px);
        return p;
    }
    static Paint uiPaint(float px, boolean medium) {
        Paint p = new Paint(Paint.ANTI_ALIAS_FLAG | Paint.SUBPIXEL_TEXT_FLAG);
        p.setTypeface(face(medium ? "ui" : "sans"));
        p.setTextSize(px);
        return p;
    }

    /** The baseline for text centred on y (canvas textBaseline 'middle'). */
    static float middle(Paint p, float y) {
        Paint.FontMetrics m = p.getFontMetrics();
        return y - (m.ascent + m.descent) / 2;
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
