package com.brandyco.ayahstudio;

import android.content.Context;
import android.graphics.Bitmap;
import android.graphics.Canvas;
import android.graphics.Paint;
import android.graphics.Path;
import android.graphics.RectF;
import android.graphics.Typeface;
import android.view.Choreographer;
import android.view.View;

import org.json.JSONArray;
import org.json.JSONObject;

import java.util.HashMap;
import java.util.Map;

/**
 * The Studio's timeline drawn by the phone (spine.ts drawTracks / drawOverlay, line for line, in CSS px times the
 * screen's density): the ruler, the scene blocks with their thumbnails and transition marks, the recitation's blocks
 * with the waveform and word marks, the extra lanes, the selection's grips, keyframes and the fixed playhead. The page
 * keeps every gesture (its own canvas under this view takes the touches, which fall through) and sends the tracks when
 * they change and the view (left, px a second, scroll) while it is panned; while the preview plays, the view follows
 * the phone's own clock (StudioPreview), so playing never waits on the page.
 */
public class StudioTimeline extends View implements Choreographer.FrameCallback {
  static final float PAD = 16, RULER = 24, SCENES = 52, AUDIO = 52, GAP = 8, LANE = 30, HANDLE = 20;
  static final float Y_SC = RULER + 4, Y_AU = Y_SC + SCENES + GAP, TRACKS = Y_AU + AUDIO;

  private final float k;
  private final Paint p = new Paint(Paint.ANTI_ALIAS_FLAG);
  private final RectF r = new RectF();
  private final Path path = new Path();
  private JSONObject spec;
  private float[] peaks = new float[0];
  private float[][] levels = new float[0][];
  private float peakRate = 500;
  private final Map<String, Bitmap> thumbs = new HashMap<>();
  private float left, pps = 60, vy;
  private StudioPreview clock; // while it plays, the view follows its time
  private boolean ticking;

  public StudioTimeline(Context c) {
    super(c);
    k = c.getResources().getDisplayMetrics().density;
    setClickable(false);
    setFocusable(false);
  }

  float lay(float s) { return PAD + (s - left) * pps; }
  float T(float x) { return left + (x - PAD) / pps; }

  public void setSpec(JSONObject s) { spec = s; invalidate(); }
  public void setView(float l, float pp, float v) { left = l; pps = pp; vy = v; invalidate(); }
  public void thumb(String key, Bitmap b) { thumbs.put(key, b); invalidate(); }
  public void follow(StudioPreview pv) {
    clock = pv;
    if (pv != null && !ticking) { ticking = true; Choreographer.getInstance().postFrameCallback(this); }
  }

  /** The waveform: a peak a 2 ms, plus the max-pyramid that makes zoomed-out reads cheap. */
  public void setPeaks(float[] pk, float rate) {
    peaks = pk; peakRate = rate;
    java.util.ArrayList<float[]> lv = new java.util.ArrayList<>();
    lv.add(pk);
    for (float[] l = pk; l.length > 1; ) {
      float[] up = new float[(l.length + 1) / 2];
      for (int i = 0; i < up.length; i++) up[i] = Math.max(l[2 * i], 2 * i + 1 < l.length ? l[2 * i + 1] : 0);
      lv.add(up); l = up;
    }
    levels = lv.toArray(new float[0][]);
    invalidate();
  }
  float peakMax(int k0, int k1) {
    if (peaks.length == 0) return 0;
    k0 = Math.max(0, k0); k1 = Math.min(k1, peaks.length);
    float v = 0; int lv = 0;
    while (k0 < k1) {
      while (lv + 1 < levels.length && k0 % (1 << (lv + 1)) == 0 && k0 + (1 << (lv + 1)) <= k1) lv++;
      while (lv > 0 && (k0 % (1 << lv) != 0 || k0 + (1 << lv) > k1)) lv--;
      float x = levels[lv][k0 >> lv];
      if (x > v) v = x;
      k0 += 1 << lv;
    }
    return v;
  }

  @Override public void doFrame(long ns) {
    if (clock == null || !isAttachedToWindow()) { ticking = false; return; }
    if (clock.isPlaying()) {
      float w = getWidth() / k;
      left = clock.now() - (w / 2 - PAD) / pps;
      invalidate();
    }
    Choreographer.getInstance().postFrameCallback(this);
  }

  private void round(Canvas c, float x, float y, float w, float h, float rad) {
    w = Math.max(0, w);
    float rr = Math.min(rad, w / 2);
    r.set(x, y, x + w, y + h);
    path.reset();
    path.addRoundRect(r, rr, rr, Path.Direction.CW);
  }
  private void fillRound(Canvas c, float x, float y, float w, float h, float rad, int col) {
    round(c, x, y, w, h, rad); p.setStyle(Paint.Style.FILL); p.setColor(col); c.drawPath(path, p);
  }
  private void handles(Canvas c, float x0, float x1, float y, float h, boolean start, boolean end) {
    round(c, x0, y - 1, x1 - x0, h + 2, 4);
    p.setStyle(Paint.Style.STROKE); p.setStrokeWidth(2); p.setColor(0xffffffff); c.drawPath(path, p);
    p.setStyle(Paint.Style.FILL);
    for (int i = 0; i < 2; i++) {
      if (i == 0 ? !start : !end) continue;
      float x = i == 0 ? x0 : x1 - HANDLE;
      fillRound(c, x, y - 1, HANDLE, h + 2, 4, 0xffffffff);
      p.setColor(0xff222222);
      c.drawRect(x + HANDLE / 2 - 3, y + h / 2 - 9, x + HANDLE / 2 - 1, y + h / 2 + 9, p);
      c.drawRect(x + HANDLE / 2 + 1, y + h / 2 - 9, x + HANDLE / 2 + 3, y + h / 2 + 9, p);
    }
  }
  private void label(Canvas c, String s, float x, float y, float size, boolean bold, int col, Paint.Align al) {
    p.setStyle(Paint.Style.FILL); p.setColor(col); p.setTextSize(size); p.setTextAlign(al);
    p.setTypeface(bold ? Typeface.create(Typeface.DEFAULT, 600, false) : Typeface.DEFAULT);
    Paint.FontMetrics m = p.getFontMetrics();
    c.drawText(s, x, y - (m.ascent + m.descent) / 2, p);
  }
  private static String mmss(double s) { return String.format(java.util.Locale.ROOT, "%02d:%02d", (int) (s / 60), (int) (s % 60)); }

  @Override protected void onDraw(Canvas c) {
    JSONObject s = spec;
    if (s == null) return;
    c.save();
    c.scale(k, k);
    float w = getWidth() / k, height = getHeight() / k;
    float D = (float) s.optDouble("dur", 0);
    JSONObject sel = s.optJSONObject("sel");
    String sk = sel == null ? "" : sel.optString("k");
    int si = sel == null ? -1 : sel.optInt("i", -1);

    // Ruler: "00:00" labels with dots between.
    float[] steps = { 0.1f, 0.2f, 0.5f, 1, 2, 5, 10, 30 };
    float every = 30;
    for (float e : steps) if (e * pps >= 60) { every = e; break; }
    float dot = every / (pps * every >= 100 ? 4 : 2);
    double s0 = Math.max(0, Math.floor(T(0) / dot) * dot), s1 = Math.min(D + every, T(w));
    for (double t = s0; t <= s1 + 1e-9; t += dot) {
      float x = lay((float) t);
      double rr = Math.round(t / dot) * dot;
      if (Math.abs(rr / every - Math.round(rr / every)) < 1e-6) {
        String lb = every >= 1 ? mmss(rr) : mmss(rr) + "." + (Math.round((rr % 1) * 10) % 10);
        label(c, lb, x, RULER / 2, 10, false, 0xff8b929b, rr == 0 ? Paint.Align.LEFT : Paint.Align.CENTER);
      } else { p.setColor(0xff8b929b); c.drawRect(x - 1, RULER / 2 - 1, x + 1, RULER / 2 + 1, p); }
    }

    // Tracks under the ruler scroll up by vy.
    c.save();
    c.clipRect(0, RULER, w, height);
    c.translate(0, -vy);
    JSONArray sc = s.optJSONArray("scenes");
    int ns = sc == null ? 0 : sc.length();
    for (int i = 0; i < ns; i++) {
      JSONObject o = sc.optJSONObject(i);
      float x0 = lay((float) o.optDouble("a")) + 1 + (float) o.optDouble("dx", 0) * pps, x1 = lay((float) o.optDouble("b")) - 1 + (float) o.optDouble("dx", 0) * pps;
      if (x1 < 0 || x0 > w) continue;
      c.save();
      round(c, x0, Y_SC, x1 - x0, SCENES, 4);
      c.clipPath(path);
      p.setStyle(Paint.Style.FILL);
      p.setColor((int) Long.parseLong(o.optString("c", "ff222222"), 16));
      if (o.has("dx")) p.setAlpha(217);
      c.drawRect(x0, Y_SC, x1, Y_SC + SCENES, p);
      Bitmap b = thumbs.get(o.optString("th", ""));
      if (b != null) {
        float tw = SCENES * b.getWidth() / (float) b.getHeight();
        for (float x = x0; x < x1; x += tw) if (x + tw > 0 && x < w) { r.set(x, Y_SC, x + tw, Y_SC + SCENES); c.drawBitmap(b, null, r, p); }
      }
      p.setAlpha(255);
      c.restore();
      // the scene's length (more decimals as you zoom in)
      if (s.optBoolean("lens", true)) {
        float len = (float) (o.optDouble("b") - o.optDouble("a"));
        String lb = String.format(java.util.Locale.ROOT, "%." + (s.optBoolean("edge") || pps >= 400 ? 3 : pps >= 60 ? 2 : 1) + "fs", len);
        p.setTextSize(10); p.setTypeface(Typeface.create(Typeface.DEFAULT, 600, false));
        float lw = p.measureText(lb) + 8, lx = Math.max(x0, 0) + 4 + ("scene".equals(sk) && si == i ? HANDLE : 0);
        if (lx + lw <= x1) { fillRound(c, lx, Y_SC + 4, lw, 15, 3, 0x80000000); label(c, lb, lx + 4, Y_SC + 12, 10, true, 0xffffffff, Paint.Align.LEFT); }
      }
    }
    JSONArray marks = s.optJSONArray("marks");
    for (int i = 0; marks != null && i < marks.length(); i++) {
      float x = lay((float) marks.optDouble(i)), y = Y_SC + SCENES / 2;
      if (x < -10 || x > w + 10) continue;
      fillRound(c, x - 9, y - 9, 18, 18, 4, 0xffffffff);
      p.setColor(0xff222222);
      path.reset();
      path.moveTo(x - 5, y - 4); path.lineTo(x, y); path.lineTo(x - 5, y + 4); path.close();
      path.moveTo(x + 5, y - 4); path.lineTo(x, y); path.lineTo(x + 5, y + 4); path.close();
      c.drawPath(path, p);
    }
    if ("scene".equals(sk) && si >= 0 && si < ns && !s.optBoolean("moving")) {
      JSONObject o = sc.optJSONObject(si);
      handles(c, lay((float) o.optDouble("a")) + 1, lay((float) o.optDouble("b")) - 1, Y_SC, SCENES, si > 0, true);
    }
    float ax = lay(D) + 8;
    if (ax < w) {
      fillRound(c, ax, Y_SC + (SCENES - 34) / 2, 34, 34, 6, 0xffffffff);
      p.setColor(0xff111111);
      c.drawRect(ax + 10, Y_SC + SCENES / 2 - 1, ax + 24, Y_SC + SCENES / 2 + 1, p);
      c.drawRect(ax + 16, Y_SC + SCENES / 2 - 7, ax + 18, Y_SC + SCENES / 2 + 7, p);
    }

    // Recitation: a block per ayah with its waveform, word marks and label.
    JSONArray au = s.optJSONArray("audio");
    for (int i = 0; au != null && i < au.length(); i++) {
      JSONObject o = au.optJSONObject(i);
      float a0 = (float) o.optDouble("a"), a1 = (float) o.optDouble("b"), off = (float) o.optDouble("off", 0);
      float x0 = lay(a0) + 1, x1 = lay(a1) - 1;
      if (x1 < 0 || x0 > w || x1 <= x0) continue;
      c.save();
      fillRound(c, x0, Y_AU, x1 - x0, AUDIO, 4, 0xff1d4a40);
      c.clipPath(path);
      if (peaks.length > 0) {
        p.setColor(0xff62d2b6);
        float mid = Y_AU + AUDIO / 2 + 6;
        for (float x = Math.max(0, (float) Math.floor(x0)); x < Math.min(w, x1); x += 2) {
          int q0 = (int) Math.floor((T(x) - off) * peakRate), q1 = Math.max(q0 + 1, (int) Math.floor((T(x + 2) - off) * peakRate));
          float hh = Math.max(1, peakMax(q0, q1) * (AUDIO - 18));
          c.drawRect(x, mid - hh / 2, x + 1.5f, mid + hh / 2, p);
        }
      }
      JSONArray words = o.optJSONArray("w");
      if (words != null) {
        p.setColor(0x52ffffff);
        float last = -1e9f;
        for (int j = 0; j < words.length(); j++) {
          float wx = lay((float) words.optDouble(j) + off);
          if (wx - last < 5 || wx < x0 || wx > x1) continue;
          c.drawRect(wx - 0.5f, Y_AU + AUDIO - 9, wx + 0.5f, Y_AU + AUDIO - 3, p);
          last = wx;
        }
      }
      JSONArray ws = o.optJSONArray("ws");
      if (ws != null) {
        p.setColor(0xe6ffd66e);
        for (int j = 0; j < ws.length(); j++) { float x = lay((float) ws.optDouble(j) + off); c.drawRect(x - 0.5f, Y_AU + 16, x + 0.5f, Y_AU + AUDIO - 2, p); }
      }
      c.restore();
      boolean chosen = "audio".equals(sk) && si == i;
      if (chosen) handles(c, x0, x1, Y_AU, AUDIO, true, true);
      float lx = Math.max(x0, 0) + 5 + (chosen ? HANDLE : 0);
      if (lx + 24 <= x1) {
        p.setTextSize(10); p.setTypeface(Typeface.create(Typeface.DEFAULT, 600, false)); p.setTextAlign(Paint.Align.LEFT); p.setColor(0xffffffff);
        c.drawText(o.optString("l"), lx, Y_AU + 4 - p.getFontMetrics().ascent, p);
      }
    }

    // Extra lanes: text track, overlays, effects.
    JSONArray lanes = s.optJSONArray("lanes");
    for (int li = 0; lanes != null && li < lanes.length(); li++) {
      JSONArray items = lanes.optJSONArray(li);
      float y = TRACKS + GAP + li * (LANE + GAP);
      for (int j = 0; items != null && j < items.length(); j++) {
        JSONObject it = items.optJSONObject(j);
        float x0 = lay((float) it.optDouble("a")) + 1, x1 = lay((float) it.optDouble("b")) - 1;
        if (x1 < 0 || x0 > w || x1 <= x0) continue;
        c.save();
        fillRound(c, x0, y, x1 - x0, LANE, 4, (int) Long.parseLong(it.optString("c", "ff3b3f45"), 16));
        c.clipPath(path);
        float lx = x0 + 6;
        Bitmap b = thumbs.get(it.optString("th", ""));
        if (b != null) { float tw = LANE * b.getWidth() / (float) b.getHeight(); r.set(x0, y, x0 + tw, y + LANE); c.drawBitmap(b, null, r, p); lx = x0 + tw + 5; }
        boolean chosen = it.optBoolean("sel"), ro = it.optBoolean("ro");
        if (chosen && !ro) lx += HANDLE - 4;
        label(c, it.optString("l"), Math.max(lx, Math.min(lx + 2, 4)), y + LANE / 2, 11, true, 0xffffffff, Paint.Align.LEFT);
        c.restore();
        if (chosen) {
          if (ro) { round(c, x0, y - 1, x1 - x0, LANE + 2, 4); p.setStyle(Paint.Style.STROKE); p.setStrokeWidth(2); p.setColor(0xffffffff); c.drawPath(path, p); p.setStyle(Paint.Style.FILL); }
          else handles(c, x0, x1, y, LANE, true, true);
        }
      }
    }
    // A drag's readout (the page says what and where).
    JSONObject rd = s.optJSONObject("ro");
    if (rd != null) {
      if (rd.has("line")) { float x = lay((float) rd.optDouble("line")); p.setColor(0xffffffff); c.drawRect(x - 1, Y_SC - 2, x + 1, TRACKS + 2, p); }
      String msg = rd.optString("text");
      p.setTextSize(11); p.setTypeface(Typeface.create(Typeface.DEFAULT, 600, false));
      float mw = p.measureText(msg) + 12, mx = Math.min(Math.max(4, lay((float) rd.optDouble("x")) - mw / 2), w - mw - 4), my = (float) rd.optDouble("y");
      fillRound(c, mx, my, mw, 20, 4, 0xbf000000);
      label(c, msg, mx + 6, my + 10, 11, true, 0xffffffff, Paint.Align.LEFT);
    }
    c.restore();

    // Keyframes: gold diamonds under the ruler.
    JSONArray keys = s.optJSONArray("keys");
    for (int i = 0; keys != null && i < keys.length(); i++) {
      float x = lay((float) keys.optDouble(i));
      if (x < -6 || x > w + 6) continue;
      p.setColor(0xfff2c46b);
      path.reset(); path.moveTo(x, RULER - 6); path.lineTo(x + 5, RULER - 1); path.lineTo(x, RULER + 4); path.lineTo(x - 5, RULER - 1); path.close();
      c.drawPath(path, p);
    }
    // The zoom buttons (− +) in the ruler band, as the page's .spine-zoom (the page's own stay under, for the taps).
    JSONObject zm = s.optJSONObject("zoom");
    if (zm != null) {
      int card = (int) Long.parseLong(zm.optString("bg", "ff1b1f24"), 16), line = (int) Long.parseLong(zm.optString("bd", "ff2c3138"), 16), tx = (int) Long.parseLong(zm.optString("c", "ffffffff"), 16);
      float x1 = w - 6, x0 = x1 - 30 - 4 - 30 - 6;
      p.setStyle(Paint.Style.FILL); p.setColor(0xff121519); c.drawRect(x0, 1, x1, 23, p);
      for (int i = 0; i < 2; i++) {
        float bx = x0 + 6 + i * 34;
        fillRound(c, bx, 1, 30, 22, 4, card);
        round(c, bx + 0.5f, 1.5f, 29, 21, 4); p.setStyle(Paint.Style.STROKE); p.setStrokeWidth(1); p.setColor(line); c.drawPath(path, p); p.setStyle(Paint.Style.FILL);
        label(c, i == 0 ? "\u2212" : "+", bx + 15, 12, (float) zm.optDouble("z", 15), false, tx, Paint.Align.CENTER);
      }
    }
    // Playhead: fixed in the middle.
    float px = Math.round(w / 2), content = (float) s.optDouble("content", height);
    p.setColor(0xffffffff);
    c.drawRect(px - 1, 2, px + 1, Math.min(height, content - vy) - 2, p);
    c.drawCircle(px, 4, 4, p);
    c.restore();
  }
}
