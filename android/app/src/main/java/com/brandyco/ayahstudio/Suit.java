package com.brandyco.ayahstudio;

import java.nio.ByteBuffer;
import java.nio.ByteOrder;
import java.nio.charset.StandardCharsets;
import java.util.Arrays;
import java.util.zip.DataFormatException;
import java.util.zip.Inflater;
import org.json.JSONArray;
import org.json.JSONException;
import org.json.JSONObject;

/**
 * A costume's file (ayah-studio's src/ui/rig/suit.ts, docs/costume-file.md) and where everything in it is at a moment: the
 * same sums as the web's player, line for line (mesh.ts, film.ts). No Android in here; SuitPainter draws it. `to` allocates nothing.
 * Copied unchanged from the costume thread's reader (Automater claude/project-thread-u2dha8, rigtest/src/app/rigtest/Suit.java),
 * which is checked point by point against the web; change it there first, then copy it here.
 */
final class Suit {
  static final class Morph { int by; float[] d; }
  /** One picture on its small grid. */
  static final class Part {
    String name; boolean skin, plain; /** Drawn again in the rim light's colour while it is up (head `rim`). */ boolean rim; /** Seen only in the opening. */ boolean once; int cols, rows, points, pic, other = -1, fade = -1; /** When it shows: from, to, from, to, in ticks. */ int[] on; Morph[] morph; float bx, by, bw, bh;
    /** Where its points are now, and how much of it (and of its other side) shows at each; `both`: its other side shows at all. */
    float[] xy; int[] tone, tone2; boolean both;
    float[] rest, share; int[] bone; int keysBy = -1; float[] keysAt; float[][] keysRest;
    int line; float[] at; float round; float[] shade, wide, band; int shadeOn = -1, tint;
  }
  final String id, paper; /** Its frame: left, top, width, height in the figure's units. */ final float[] view; final float open, loop, still; /** Colours of the whole figure in one flat colour, or none. */ final int[] flat;
  final Part[] parts; /** The pictures: where each WebP is in the file. */ final byte[] file; final int[] picAt, picLong;
  private final int moments, back, first, end, bones, params, channels; private final float fps; /** The tick of each moment, and the end. */ private final int[] tick; private int last; private final int[] lineAt, lineN; private final float[] film, now; private final float[][] jumps;
  private final int cut, flatOn, dye; private float tickNow; private final int[] echo;
  /** A light from behind (head `rim`, optional): the `rim` parts drawn again in `rimColour`, moved by each step [dx, dy] at an
   *  opacity of op × rim(), just before the first of them; `rimSteps` = dx, dy, op, dx, dy, op… */
  final int rimColour; final float[] rimSteps; private final int rimBy;
  private final float[] C = new float[256], D = new float[256], V = new float[7];

  Suit(byte[] file) throws JSONException {
    this.file = file; ByteBuffer b = ByteBuffer.wrap(file).order(ByteOrder.LITTLE_ENDIAN); if (b.getInt() != 0x54495553 || b.getInt() != 2) throw new IllegalArgumentException("not a costume this app can play");
    int packed = b.getInt(), whole = b.getInt(); picAt = new int[b.getInt()]; picLong = new int[picAt.length]; for (int i = 0; i < picAt.length; i++) picLong[i] = b.getInt();
    int w = b.position(); byte[] raw = new byte[whole]; Inflater z = new Inflater(); z.setInput(file, w, packed);
    try { int n = 0; while (n < whole) { int k = z.inflate(raw, n, whole - n); if (k == 0) throw new IllegalArgumentException("a costume cut short"); n += k; } } catch (DataFormatException e) { throw new IllegalArgumentException(e); } finally { z.end(); }
    w += packed; for (int i = 0; i < picAt.length; i++) { picAt[i] = w; w += picLong[i]; }
    int head = ByteBuffer.wrap(raw).order(ByteOrder.LITTLE_ENDIAN).getInt(); JSONObject o = new JSONObject(new String(raw, 4, head, StandardCharsets.UTF_8));
    int ns = o.getInt("shorts"), at = 4 + head; short[] S = new short[ns]; for (int i = 0; i < ns; i++) S[i] = (short) (raw[at + i] & 255 | raw[at + ns + i] << 8); int bytes = at + ns * 2;
    id = o.getString("id"); paper = o.getString("paper"); view = floats(o.getJSONArray("view")); open = (float) o.getDouble("open"); loop = (float) o.getDouble("loop"); still = (float) o.getDouble("still");
    JSONArray colours = o.optJSONArray("flat"); flat = colours == null ? null : new int[colours.length()]; if (flat != null) for (int i = 0; i < flat.length; i++) flat[i] = 0xFF000000 | Integer.parseInt(colours.getString(i).substring(1), 16);

    JSONObject f = o.getJSONObject("film"), J = f.getJSONObject("jumps"); JSONArray L = f.getJSONArray("lines"), P = f.getJSONArray("params"), A = f.getJSONArray("about"), F = f.getJSONArray("fine");
    JSONArray gaps = f.getJSONArray("gaps"); moments = gaps.length(); back = f.getInt("back"); tick = new int[moments + 1]; int one = 0; for (int i = 0; i < moments; i++) { if (tick[i] == back) one = i; tick[i + 1] = tick[i] + gaps.getInt(i); } first = one; end = tick[moments]; fps = (float) f.getDouble("fps"); bones = f.getInt("bones"); lineAt = new int[L.length()]; lineN = new int[L.length()];
    int c = bones * 8; for (int i = 0; i < L.length(); i++) { lineAt[i] = c; lineN[i] = L.getJSONArray(i).getInt(1); c += lineN[i] * 2; }
    params = c; channels = c + P.length(); film = new float[channels * moments]; int r = f.getInt("at");
    for (int j = 0; j < channels; j++) { int q = 0; float g = j >= params ? (float) F.getDouble(j - params) : j < bones * 8 && j % 4 != 3 ? (float) A.getJSONArray(j >> 3).getDouble(3) : 1 / 32f; for (int i = 0; i < moments; i++) { q += S[r++]; film[i * channels + j] = q * g; } }
    // (a bone's place is kept at the middle of what it carries)
    for (int j = 3; j < bones * 8; j += 4) { JSONArray m = A.getJSONArray(j >> 3); float x = (float) m.getDouble(0), y = (float) m.getDouble(1), v = (float) m.getDouble(2); for (int i = 0, k = j; i < moments; i++, k += channels) film[k] -= film[k - 3] * x + film[k - 2] * y + film[k - 1] * v; }
    // (the params that jump come after the channels)
    JSONArray names = J.names(); int nj = names == null ? 0 : names.length(); java.util.HashMap<String, Integer> param = new java.util.HashMap<>(); jumps = new float[nj][]; now = new float[channels + nj];
    for (int i = 0; i < P.length(); i++) param.put(P.getString(i), params + i); for (int i = 0; i < nj; i++) { param.put(names.getString(i), channels + i); jumps[i] = floats(J.getJSONArray(names.getString(i))); }
    cut = find(param, "cut"); flatOn = find(param, "flat"); dye = find(param, "dye"); echo = new int[flat == null ? 1 : flat.length]; for (int i = 1; i < echo.length; i++) echo[i] = find(param, "echo" + i);
    JSONObject R = o.optJSONObject("rim"); JSONArray RS = R == null ? null : R.getJSONArray("steps"); rimBy = R == null ? -1 : find(param, R.getString("by")); rimColour = R == null ? 0 : 0xFF000000 | Integer.parseInt(R.getString("colour"), 16);
    rimSteps = new float[RS == null ? 0 : RS.length() * 3]; for (int i = 0; i < rimSteps.length; i++) rimSteps[i] = (float) RS.getJSONArray(i / 3).getDouble(i % 3);

    JSONArray list = o.getJSONArray("parts"); parts = new Part[list.length()];
    for (int i = 0; i < parts.length; i++) {
      JSONObject q = list.getJSONObject(i); Part p = parts[i] = new Part(); float[] box = floats(q.getJSONArray("box"));
      p.name = q.getString("name"); p.skin = q.getString("kind").equals("skin"); p.cols = q.getInt("cols"); p.rows = q.getInt("rows"); p.points = (p.cols + 1) * (p.rows + 1); p.xy = new float[p.points * 2]; p.bx = box[0]; p.by = box[1]; p.bw = box[2]; p.bh = box[3];
      p.pic = q.getInt("pic"); p.other = q.optInt("other", -1); p.plain = q.optBoolean("plain"); p.rim = q.optBoolean("rim"); if (q.has("fade")) p.fade = param.get(q.getString("fade"));
      JSONArray on = q.getJSONArray("on"); p.on = new int[on.length()]; for (int k = 0; k < p.on.length; k++) p.on[k] = on.getInt(k); p.once = p.on.length == 0 || p.on[p.on.length - 1] <= back;
      JSONArray m = q.optJSONArray("morph"); p.morph = new Morph[m == null ? 0 : m.length()];
      for (int k = 0; k < p.morph.length; k++) { Morph e = p.morph[k] = new Morph(); e.by = param.get(m.getJSONObject(k).getString("by")); e.d = run(S, m.getJSONObject(k).getJSONObject("d")); }
      if (p.skin) {
        int h = bytes + q.getInt("hold"), n = p.points * 3; p.rest = run(S, q.getJSONObject("rest")); p.share = new float[n]; p.bone = new int[n]; for (int k = 0; k < n; k++) { p.bone[k] = (raw[h + k] & 255) * 8; p.share[k] = (raw[h + n + k] & 255) / 255f; }
        JSONObject y = q.optJSONObject("keys"); if (y != null) { p.keysBy = param.get(y.getString("by")); p.keysAt = floats(y.getJSONArray("at")); p.keysRest = new float[p.keysAt.length][]; for (int k = 0; k < p.keysAt.length; k++) p.keysRest[k] = run(S, y.getJSONArray("rest").getJSONObject(k)); }
      } else {
        for (int k = 0; k < L.length(); k++) if (L.getJSONArray(k).getString(0).equals(q.getString("line"))) p.line = k;
        p.at = floats(q.getJSONArray("at")); p.round = (float) q.getDouble("round"); if (p.other >= 0) p.tone2 = new int[p.points]; if (q.has("wide")) { p.wide = run(S, q.getJSONObject("wide")); p.band = floats(q.getJSONArray("band")); }
        JSONObject h = q.optJSONObject("shade");
        if (h != null) {
          float[] by = floats(h.getJSONArray("by")), x = floats(h.getJSONArray("x")), y = floats(h.getJSONArray("y")), u = floats(h.getJSONArray("u")), t = floats(h.getJSONArray("tint"));
          p.tone = new int[p.points]; p.shade = new float[] { by[0], by[1], (float) h.getDouble("op"), x[0], x[1], x[2], y[0], y[1], u[0], u[1] }; if (h.has("on")) p.shadeOn = param.get(h.getString("on")); p.tint = 0xFF000000 | (int) (t[0] * 255) << 16 | (int) (t[1] * 255) << 8 | (int) (t[2] * 255);
        }
      }
    }
  }

  /** The scene at `t` seconds: its opening once, then round and round. */
  void to(float t) {
    int c = channels, i = last; float q = t * fps, x = q < end ? Math.max(0, q) : back + (q - back) % (end - back); if (tick[i] > x) i = 0; while (i < moments - 1 && tick[i + 1] <= x) i++; last = i;
    // (a curve through four moments, so a fast swing keeps its round path; before the opening nothing moves, after the last moment comes the first of the round again)
    int z = i > 0 ? i - 1 : first > 0 ? 0 : moments - 1, y = after(i + 1), a = z * c, b = i * c, d = y * c, e = after(i + 2) * c; float[] v = film, N = now;
    float h = tick[i + 1] - tick[i], p0 = i > 0 || first == 0 ? tick[z + 1] - tick[z] : 0, n = tick[y + 1] - tick[y], u = (x - tick[i]) / h, u2 = u * u, u3 = u2 * u, f = (u3 - 2 * u2 + u) * h, g = (u3 - u2) * h;
    float A = p0 > 0 ? -f * h / (p0 * (p0 + h)) : 0, G = g * h / (n * (h + n)), B = 2 * u3 - 3 * u2 + 1 + f * ((p0 > 0 ? 1 / p0 : 0) - 1 / h) - g * n / (h * (h + n)), E = 1 - A - B - G;
    for (int j = 0; j < c; j++) N[j] = v[a + j] * A + v[b + j] * B + v[d + j] * E + v[e + j] * G;
    tickNow = x + 2e-3f; for (int j = 0; j < jumps.length; j++) { float[] k = jumps[j]; int w = 0; while (w + 2 < k.length && k[w + 2] <= tickNow) w += 2; N[c + j] = k[w + 1]; }
    for (Part p : parts) if (shows(p)) { if (p.skin) skin(p); else strip(p); }
  }
  private int after(int k) { return k < moments ? k : k - moments + first; }
  /** How solid a part is, 0 to 1. */
  /** How far the rim light is up now (0 = none). */
  float rim() { return rimBy < 0 ? 0 : Math.max(0, Math.min(1, now[rimBy])); }
  float solid(Part p) { return p.fade < 0 ? 1 : Math.max(0, Math.min(1, now[p.fade])); }
  boolean shows(Part p) { int[] L = p.on; int k = 0; while (k < L.length && L[k] <= tickNow) k++; return (k & 1) == 1; }
  /** Below this height only the plain parts show (a pot he stands in); NaN: nothing is hidden. */
  float cut() { return cut < 0 || now[cut] >= 40 ? Float.NaN : now[cut] * 10; }
  /** Whether he is in one colour now, down from which height (NaN: all of him), and how far beside him shadow `i` of him stands (0: none). */
  boolean isFlat() { return flat != null && flatOn >= 0 && now[flatOn] == 1; }
  float dye() { float y = (dye < 0 ? -99 : now[dye]) * 10; return y > -300 ? y : Float.NaN; }
  float echo(int i) { float dx = echo[i] < 0 ? 0 : now[echo[i]] * 10; return Math.abs(dx) > 0.5f ? dx : 0; }

  private void skin(Part p) {
    float[] T = now, R = p.rest, R2 = R, S = p.share, o = p.xy; int[] N = p.bone; float h = 0;
    if (p.keysBy >= 0) { float v = T[p.keysBy]; float[] A = p.keysAt; int i = 0; while (i < A.length - 2 && v > A[i + 1]) i++; h = Math.max(0, Math.min(1, (v - A[i]) / (A[i + 1] - A[i]))); R = p.keysRest[i]; R2 = p.keysRest[i + 1]; }
    for (int i = 0, w = 0; i < p.points; i++, w += 3) {
      float x = R[w], y = R[w + 1], z = R[w + 2], X = 0, Y = 0;
      if (h != 0) { x += (R2[w] - x) * h; y += (R2[w + 1] - y) * h; z += (R2[w + 2] - z) * h; }
      for (Morph m : p.morph) { float v = T[m.by]; if (v != 0) { x += m.d[w] * v; y += m.d[w + 1] * v; z += m.d[w + 2] * v; } }
      for (int k = w; k < w + 3; k++) { float s = S[k]; if (s == 0) break; int b = N[k]; X += s * (T[b] * x + T[b + 1] * y + T[b + 2] * z + T[b + 3]); Y += s * (T[b + 4] * x + T[b + 5] * y + T[b + 6] * z + T[b + 7]); }
      o[i * 2] = X; o[i * 2 + 1] = Y;
    }
  }
  private void strip(Part p) {
    int m = p.cols + 1, L = lineAt[p.line], n = lineN[p.line]; float du = p.bw / p.cols; float[] h = p.shade; p.both = false;
    for (int k = -1; k <= m; k++) along(L, n, p.at, p.bx + du * k, p.round, (k + 1) * 2);
    for (int k = 0; k < m; k++) { float x = C[k * 2 + 4] - C[k * 2], y = C[k * 2 + 5] - C[k * 2 + 1], l = (float) Math.sqrt(x * x + y * y); if (l == 0) l = 1; D[k * 2] = x / l; D[k * 2 + 1] = y / l; }
    for (int k = 0; k < m; k++) {
      float u = p.bx + du * k, x = C[k * 2 + 2], y = C[k * 2 + 3], tx = D[k * 2], ty = D[k * 2 + 1]; int a = Math.max(0, k - 1) * 2, b = Math.min(m - 1, k + 1) * 2;
      float rx = C[b + 2] - C[a + 2], ry = C[b + 3] - C[a + 3], run = (float) Math.sqrt(rx * rx + ry * ry), turn = D[a] * D[b + 1] - D[a + 1] * D[b], far = 1.35f * run / Math.max(1e-4f, Math.abs(turn)), flat = h == null ? 0 : h[2] * (p.shadeOn < 0 ? 1 : now[p.shadeOn]) * soft((run / (du * (b - a) / 2) - 0.3f) / 0.35f), lit = -ty * 0.6f + tx * 0.8f, dark = soft(0.5f - lit * (p.wide != null ? 12 : 1.5f)); int side = p.other < 0 ? 0 : tone(dark); if (side != 0) p.both = true;
      if (p.wide != null) {
        int c = Math.max(0, k - 7) * 2, d = Math.min(m - 1, k + 7) * 2; float H = p.wide[k], fold = D[c] * D[d + 1] - D[c + 1] * D[d], q = soft((Math.abs(lit) - 0.05f) / 0.4f), s = p.band[1] * q * (fold * lit > 0 ? 1 - 0.9f * soft(Math.abs(fold) / 0.9f) : 1), l = p.band[0] * q * (fold * lit < 0 ? 1 - soft(Math.abs(fold) / 0.5f) : 1), up = lit > 0 ? l : s, low = lit > 0 ? s : l;
        V[0] = -H - 6; V[1] = -H; V[2] = Math.min(0, up - H); V[3] = 0; V[4] = Math.max(0, H - low); V[5] = H; V[6] = H + 6;
      }
      for (int j = 0; j <= p.rows; j++) {
        int i = j * m + k; float w = p.wide != null ? V[j] : p.by + p.bh * j / p.rows, e = 0;
        for (Morph q : p.morph) { float v = now[q.by]; if (v != 0) { e += q.d[i * 2] * v; w += q.d[i * 2 + 1] * v; } }
        if (turn > 0 ? w > far : w < -far) w = turn > 0 ? far : -far;
        float X = x + tx * e - ty * w, Y = y + ty * e + tx * w; if (h != null) { X += h[0]; Y += h[1]; p.tone[i] = tone(flat * soft((X - h[3]) / h[5]) * soft((h[4] - X) / h[5]) * soft((h[6] - Y) / h[7]) * soft((h[8] - u) / h[9])); }
        p.xy[i * 2] = X; p.xy[i * 2 + 1] = Y; if (p.other >= 0) p.tone2[i] = side;
      }
    }
  }
  private void along(int L, int n, float[] at, float u, float r, int o) {
    float[] Q = now; int i = 0; while (i < n - 2 && u > at[i + 1]) i++; float k = (u - at[i]) / (at[i + 1] - at[i]); int a = L + i * 2, b = a + 2;
    if (r == 0) {
      float K = Math.max(0, Math.min(1, k)), X = k - K, K2 = K * K, K3 = K2 * K, h0 = 2 * K3 - 3 * K2 + 1, h1 = K3 - 2 * K2 + K, h2 = 3 * K2 - 2 * K3, h3 = K3 - K2;
      for (int j = 0; j < 2; j++) { float A = Q[a + j], B = Q[b + j], m1 = (B - (i > 0 ? Q[a - 2 + j] : 2 * A - B)) / 2, m2 = ((i < n - 2 ? Q[b + 2 + j] : 2 * B - A) - A) / 2; C[o + j] = h0 * A + h1 * m1 + h2 * B + h3 * m2 + X * (X < 0 ? m1 : m2); }
      return;
    }
    boolean next = k > 1 - r && i < n - 2, prev = k < r && i > 0;
    if (!next && !prev) { C[o] = Q[a] + (Q[b] - Q[a]) * k; C[o + 1] = Q[a + 1] + (Q[b + 1] - Q[a + 1]) * k; return; }
    int A = next ? a : a - 2, J = next ? b : a, B = next ? b + 2 : b; float t = next ? (k - 1 + r) / r / 2 : 0.5f + k / r / 2;
    for (int j = 0; j < 2; j++) { float x = Q[J + j] + (Q[A + j] - Q[J + j]) * r, y = Q[J + j] + (Q[B + j] - Q[J + j]) * r; C[o + j] = (1 - t) * (1 - t) * x + 2 * t * (1 - t) * Q[J + j] + t * t * y; }
  }
  private static float soft(float t) { float u = t < 0 ? 0 : t > 1 ? 1 : t; return u * u * (3 - 2 * u); }
  private static int tone(float a) { return (int) (a * 255 + 0.5f) << 24 | 0xFFFFFF; }
  private static int find(java.util.HashMap<String, Integer> all, String k) { Integer i = all.get(k); return i == null ? -1 : i; }
  /** Numbers kept as the change from the one `step` places before. */
  private static float[] run(short[] S, JSONObject r) throws JSONException { int at = r.getInt("at"), n = r.getInt("n"), step = r.getInt("step"); float q = (float) r.getDouble("q"); int[] k = new int[n]; float[] a = new float[n]; for (int i = 0; i < n; i++) { k[i] = S[at + i] + (i < step ? 0 : k[i - step]); a[i] = k[i] * q; } return a; }
  private static float[] floats(JSONArray a) throws JSONException { float[] o = new float[a.length()]; for (int i = 0; i < o.length; i++) o[i] = (float) a.getDouble(i); return o; }
}
