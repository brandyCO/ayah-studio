package com.brandyco.ayahstudio;

import android.graphics.Bitmap;
import android.graphics.BlurMaskFilter;
import android.graphics.Canvas;
import android.graphics.LinearGradient;
import android.graphics.Paint;
import android.graphics.Path;
import android.graphics.PorterDuff;
import android.graphics.PorterDuffColorFilter;
import android.graphics.RectF;
import android.graphics.Shader;
import android.os.SystemClock;
import android.util.LruCache;
import android.view.MotionEvent;

import java.util.ArrayList;
import java.util.HashMap;
import java.util.HashSet;
import java.util.List;
import java.util.Map;
import java.util.Set;

/**
 * Recite mode on the reader (owner 2026-12-14, spec "Monaya Recite mode"; src/ui/recite.ts sends the state). One
 * surface, no screen swap: while the app listens a violet → gold strip breathes at the bottom; once the voice has found
 * its place the page's words fly out of their lines (350 ms, ease-out) into large rows of three or four, right to left,
 * the row being read about 40 % down the screen. A soft lens glides from word to word (~150 ms), said words turn blue,
 * words with a mistake red with a small pulsing dot (shown only once their ayah has ended: the recitation is never
 * stopped), the row being read and the next one carry tajweed colours (gold: ghunnah / ikhfa', green: madd; never red),
 * rows above drift up and fade, rows below wait faded. "Hide the text" (hifz) keeps every word not yet said blurred.
 * Back to the page, the words fly home and the page keeps the said / mistake colours. Reduced motion: no flight (a
 * fade), the lens jumps.
 *
 * The words are the page's own: each word's glyphs drawn large in the page's font when the phone laid the page out
 * (MushafPage, crisp at any size), else the word's piece of the page's picture, scaled. The Quran text is only drawn.
 * Every touch inside the area is this mode's (a tap: `reciteTap`); outside it (the Recite bar, the card) the kit's.
 * Two fingers size the rows (owner 2026-12-17: "zoom in and out … not only automatic"): while they move the rows are
 * only scaled round them; when they lift the rows are laid out once at the new size (kept for the next recitation).
 */
final class MushafRecite {
    private final MushafView v;
    MushafRecite(MushafView v) { this.v = v; }

    // —— from the page (MushafPlugin.recite)
    boolean on, big, hide, listen;
    float ax, ay, aw, ah, glowY; // the area (view px); the glow's line
    int from = 1, to = 1, lens;
    Set<Integer> said = new HashSet<>(), bad = new HashSet<>(), dots = new HashSet<>(), gold = new HashSet<>(), green = new HashSet<>();
    int cInk = 0xff1a1a1a, cSaid = 0xff3b82f6, cBad = 0xffff4b4b, cGold = 0xffe0a800, cGreen = 0xff4caf2a, cLens = 0x229a6bff,
        cGlowA = 0xff5b3fbf, cGlowB = 0xff9a6bff, cGlowC = 0xffffc800;
    /** The paper behind the rows, sent with every look (0 = the reader's own): after Settings → Appearance in place the
     *  reader's colours came a few looks late, so the first rows of a light recitation sat on the dark paper (QA run 271). */
    int cBack = 0;
    /** Tajweed slips (17 Dec, Marwan: the wrong LETTER itself in orange): key → its letter's band in the word, as
     *  shares of the word's width from the right (Arabic runs right to left). Drawn over the word's own drawing, cached
     *  mask or picture, clipped to that band: nothing else is redrawn. */
    final Map<Integer, float[]> orange = new HashMap<>();
    int cOrange = 0xffff9f43;

    // —— the words in rows
    private static final class RW {
        int key, page, row; float sx, sy, sw, sh; // its place on its page (CSS px inside the page: x, line top, w, line height)
        float tx, tw; // its place in its row (view px from the area's left)
        MushafPage.Word w; MushafPage.Face face; float f; // the page's layout when the phone laid it out
    }
    private final List<RW> words = new ArrayList<>();
    /** A new surah's header between the rows (owner 22 Dec: the surah name was missing): the page's own frame, name and
     *  Bismillah, traced once at their size here (origin: the header's top centre) and only moved when drawn. */
    private static final class Head { int row; float top, h; Path frame, inner, outline, ink; int cLine, cOut, cFill, cInk; float lw, rr; RectF box = new RectF(), boxIn = new RectF(), boxOut = new RectF(); }
    private final List<Head> heads = new ArrayList<>();
    private final Map<Integer, Integer> byKey = new HashMap<>();
    private final List<Float> rowTop = new ArrayList<>(); // content px (0 = the area's top)
    private float K = 2.4f, rowH, step, madeK, autoK = 2.4f, kMin = 1.3f, kMax = 3.2f, uf = -1; // uf: the reader's own size (× the size that fits)
    private String built = "";
    private int zoomPage; // the page the words fly from / home to

    // —— motion
    private float zt; private long zT0; private float zFrom, zTo; private boolean zRun;
    private float scroll, scrollTo; private boolean scrollSet;
    private final RectF lr = new RectF(), lt = new RectF(); private boolean lensSet;
    private final RectF plr = new RectF(), plt = new RectF(); private boolean pLensSet; private int pLensPage; // the lens on the page
    private long lastT, t0 = SystemClock.uptimeMillis();
    private static final StageEase OUT = new StageEase(0.22f, 0.8f, 0.24f, 1f);

    // —— drawing
    private final Paint fill = new Paint(Paint.ANTI_ALIAS_FLAG), mask = new Paint(Paint.FILTER_BITMAP_FLAG), region = new Paint(Paint.FILTER_BITMAP_FLAG);
    private final RectF r = new RectF();
    private final android.graphics.Rect src = new android.graphics.Rect();
    /** Each word's glyphs at row size as an alpha mask (tinted when drawn); blurred ones for hidden words (key * 2 + 1). */
    private final LruCache<Integer, Bitmap> masks = new LruCache<Integer, Bitmap>(24 * 1024 * 1024) {
        @Override protected int sizeOf(Integer k, Bitmap b) { return b.getByteCount(); }
        @Override protected void entryRemoved(boolean ev, Integer k, Bitmap o, Bitmap n) { if (o != n && o != null) o.recycle(); }
    };
    private final Map<Integer, float[]> maskBox = new HashMap<>(); // pad left / top in mask px, the scale it was made at
    private final Map<Integer, PorterDuffColorFilter> tints = new HashMap<>();

    void off() {
        on = false; big = false; zt = 0; zRun = false; lensSet = false; scrollSet = false; pLensSet = false;
        words.clear(); byKey.clear(); rowTop.clear(); heads.clear(); built = "";
        masks.evictAll(); maskBox.clear();
    }

    /** A new state from the page. */
    void set(boolean wasBig) {
        if (big != wasBig) {
            zFrom = zt; zTo = big ? 1 : 0; zT0 = SystemClock.uptimeMillis(); zRun = true;
            zoomPage = v.reciteCur(); // out of the page being read, or home to it
        }
        glowShader = null; // its colours may have changed
        rebuild();
        v.postInvalidateOnAnimation();
    }

    // ---------- rows

    /** The words of pages from..to (those whose pictures are here) in rows; again when a page's picture arrives. */
    void rebuild() {
        StringBuilder sig = new StringBuilder().append(from).append('|').append(to).append('|').append(aw).append('|').append(v.dpr).append('|').append(zoom());
        for (int p = from; p <= to; p++) { MushafView.Pic pic = v.pics.get(p); sig.append(pic == null ? "-" : pic.sig + (pic.L != null ? "L" : "")).append(','); }
        if (sig.toString().equals(built)) return;
        built = sig.toString();
        cutPage = -1; // the words' boxes are made again from the new layout
        words.clear(); byKey.clear(); rowTop.clear(); heads.clear();
        MushafView.Pic first = v.pics.get(from);
        if (first == null || first.words.length < 9 || aw <= 0) return;
        float dpr = v.dpr, sumW = 0, lineH = 0, maxW = 1; int n = 0;
        for (int i = 0; i + 8 < first.words.length; i += 9) { sumW += first.words[i + 5]; lineH = Math.max(lineH, first.words[i + 8]); maxW = Math.max(maxW, first.words[i + 5]); n++; }
        float avgW = sumW / Math.max(1, n), gapCss = 0.3f * lineH * 0.55f;
        float avail = aw / dpr - 2 * 22;
        autoK = Math.max(1.6f, Math.min(3.2f, avail / (3.5f * avgW + 2.5f * gapCss)));
        // the reader's own size, between a small row and the widest word filling one
        kMin = Math.min(autoK, 1.3f); kMax = Math.max(autoK, Math.min(5.5f, avail / maxW));
        K = Math.max(kMin, Math.min(kMax, autoK * zoom()));
        if (K != madeK) { masks.evictAll(); maskBox.clear(); madeK = K; }
        rowH = lineH * K * dpr; step = rowH * 0.86f;
        float M = 22 * dpr, gap = gapCss * K * dpr, right = aw - M;
        float top = 0.06f * ah; int row = 0, rowStart = 0, lastS = -1;
        float x = right;
        rowTop.add(top);
        for (int p = from; p <= to; p++) {
            MushafView.Pic pic = v.pics.get(p);
            if (pic == null) break; // the rows end where a page is not here yet
            float[] wd = pic.words;
            for (int i = 0; i + 8 < wd.length; i += 9) {
                RW w = new RW();
                int s = (int) wd[i], a = (int) wd[i + 1], q = (int) wd[i + 2];
                w.key = s * 1_000_000 + a * 1000 + q; w.page = p;
                w.sx = wd[i + 3]; w.sy = wd[i + 7]; w.sw = wd[i + 5]; w.sh = wd[i + 8];
                if (pic.L != null && i / 9 < pic.L.words.size()) { w.w = pic.L.words.get(i / 9); w.face = pic.face; w.f = pic.L.f; }
                w.tw = w.sw * K * dpr;
                boolean newSurah = lastS >= 0 && s != lastS;
                Head head = s != lastS && a == 1 && q == 1 ? head(pic, s, aw - 2 * M) : null;
                if (words.size() > rowStart && (x - w.tw < M || newSurah)) {
                    centre(rowStart, words.size(), x + gap, M);
                    row++; rowStart = words.size(); x = right;
                    top += step + (newSurah && head == null ? step * 0.5f : 0);
                    rowTop.add(top);
                }
                if (head != null) { // the header takes the place of the row, which moves down under it
                    head.row = row; head.top = top + (words.isEmpty() ? 0 : step * 0.35f);
                    top = head.top + head.h + step * 0.3f;
                    rowTop.set(row, top);
                    heads.add(head);
                }
                lastS = s;
                w.row = row; w.tx = x - w.tw; x -= w.tw + gap;
                byKey.put(w.key, words.size());
                words.add(w);
            }
        }
        if (words.size() > rowStart) centre(rowStart, words.size(), x + gap, M);
    }
    /** The header of surah `s` from its page's layout (frame + name, and its Bismillah when the page has one), scaled to
     *  fit `width`; null when the page was not laid out by the phone (its picture came from the page). */
    private Head head(MushafView.Pic pic, int s, float width) {
        if (pic.L == null || pic.ink == null) return null;
        MushafPage.Frame fr = null; MushafPage.Bas bs = null;
        for (MushafPage.Frame f : pic.L.frames) if (f.s == s) { fr = f; break; }
        for (MushafPage.Bas b : pic.L.bas) if (b.s == s) { bs = b; break; }
        if (fr == null) return null;
        float d = v.dpr, k = Math.min(1.5f * d, width / Math.max(1, fr.w)); // CSS px → view px
        Head h = new Head();
        float fw = fr.w * k, fh = fr.h * k, e = 3 * d;
        h.lw = d; h.rr = fr.r * k;
        h.box.set(-fw / 2, 0, fw / 2, fh);
        h.boxOut.set(-fw / 2 - e, -e, fw / 2 + e, fh + e);
        h.boxIn.set(-fw / 2 + 0.75f * d, 0.75f * d, fw / 2 - 0.75f * d, fh - 0.75f * d);
        h.cLine = pic.ink.frameLine; h.cOut = pic.ink.frameOutline; h.cFill = pic.ink.frameFill; h.cInk = pic.ink.ink;
        h.ink = new Path();
        Path one = new Path();
        MushafPage.Shape nm = MushafPage.name(v.getContext(), s);
        if (nm != null) {
            float nk = fr.namePx / nm.upm * k;
            MushafPage.trace(one, nm.d, -nm.adv * nk / 2, (fr.nameBase - fr.y) * k, nk, -nk);
            h.ink.addPath(one);
        }
        h.h = fh;
        if (bs != null) {
            try {
                MushafPage.Shape b = MushafPage.basmala(v.getContext());
                float bw = bs.w * k, bh = bs.h * k, top = fh + Math.max(6 * d, (bs.y - fr.y - fr.h) * k);
                MushafPage.trace(one, b.d, -bw / 2, top, bw / b.w, bh / b.h);
                h.ink.addPath(one);
                h.h = top + bh;
            } catch (Exception ignored) { /* the name alone */ }
        }
        return h;
    }
    private void drawHead(Canvas c, Head h, float x, float y, float a) {
        c.save(); c.translate(x, y);
        Paint.Style was = fill.getStyle();
        fill.setStyle(Paint.Style.STROKE); fill.setStrokeWidth(h.lw);
        fill.setColor(h.cOut); fill.setAlpha(Math.round(Color.a(h.cOut) * a));
        float re = Math.min(h.rr + 3 * v.dpr, h.boxOut.height() / 2);
        c.drawRoundRect(h.boxOut, re, re, fill);
        fill.setStyle(Paint.Style.FILL);
        fill.setColor(h.cFill); fill.setAlpha(Math.round(Color.a(h.cFill) * a));
        c.drawRoundRect(h.box, h.rr, h.rr, fill);
        fill.setStyle(Paint.Style.STROKE); fill.setStrokeWidth(1.5f * h.lw);
        fill.setColor(h.cLine); fill.setAlpha(Math.round(Color.a(h.cLine) * a));
        c.drawRoundRect(h.boxIn, h.rr, h.rr, fill);
        fill.setStyle(Paint.Style.FILL);
        fill.setColor(h.cInk); fill.setAlpha(Math.round(Color.a(h.cInk) * a));
        c.drawPath(h.ink, fill);
        fill.setStyle(was);
        c.restore();
    }

    /** A row's words moved to the middle (they were set from the right edge). */
    private void centre(int a, int b, float left, float M) {
        float shift = (left - M) / 2;
        for (int k = a; k < b; k++) words.get(k).tx -= shift;
    }

    // ---------- touches

    private int pointer = -1, pointer2 = -1; private float dx0, dy0; private long dT;
    private boolean pinching, pinched; private float span0, pfx, pfy, pg = 1; // pg: the rows' scale while two fingers move
    int peek(MotionEvent e, float x, float y) {
        int act = e.getActionMasked();
        boolean in = x >= ax && x < ax + aw && y >= ay && y < ay + ah;
        if (act == MotionEvent.ACTION_DOWN) {
            if (!in) { pointer = -1; return MushafView.PASS; }
            pointer = e.getPointerId(0); dx0 = x; dy0 = y; dT = e.getEventTime();
            pinching = pinched = false; pg = 1;
            return MushafView.TAKE;
        }
        if (pointer < 0) return MushafView.PASS;
        float ox = x - e.getX(0), oy = y - e.getY(0); // window px → this view's (x, y are the first pointer's)
        if (act == MotionEvent.ACTION_POINTER_DOWN) {
            int i1 = e.findPointerIndex(pointer), i2 = e.getActionIndex();
            if (!pinching && zt > 0.5f && !words.isEmpty() && i1 >= 0 && i2 != i1) {
                pointer2 = e.getPointerId(i2);
                float x1 = e.getX(i1) + ox, y1 = e.getY(i1) + oy, x2 = e.getX(i2) + ox, y2 = e.getY(i2) + oy;
                span0 = Math.max(1, (float) Math.hypot(x2 - x1, y2 - y1));
                pfx = (x1 + x2) / 2; pfy = (y1 + y2) / 2; pg = 1;
                pinching = pinched = true;
            }
            return MushafView.TAKE;
        }
        if (act == MotionEvent.ACTION_MOVE) {
            int i1 = pinching ? e.findPointerIndex(pointer) : -1, i2 = pinching ? e.findPointerIndex(pointer2) : -1;
            if (i1 >= 0 && i2 >= 0) {
                float g = (float) Math.hypot(e.getX(i2) - e.getX(i1), e.getY(i2) - e.getY(i1)) / span0, lo = kMin / K, hi = kMax / K;
                pg = g < lo ? lo * (float) Math.pow(g / lo, 0.3) : g > hi ? hi * (float) Math.pow(g / hi, 0.3) : g; // gives way past the limits
                v.postInvalidateOnAnimation();
            }
            return MushafView.TAKE;
        }
        if (act == MotionEvent.ACTION_POINTER_UP) {
            int id = e.getPointerId(e.getActionIndex());
            if (pinching && (id == pointer || id == pointer2)) { sized(); if (id == pointer) pointer = pointer2; pointer2 = -1; }
            return MushafView.TAKE;
        }
        if (act == MotionEvent.ACTION_UP) {
            if (pinching) sized();
            pointer = -1;
            if (!pinched && Math.hypot(x - dx0, y - dy0) < 12 * v.dpr && e.getEventTime() - dT < 500 && v.out != null) v.out.reciteTap(hit(x, y));
            return MushafView.TAKE;
        }
        if (act == MotionEvent.ACTION_CANCEL) { if (pinching) sized(); pointer = -1; }
        return MushafView.TAKE;
    }

    private float zoom() {
        if (uf < 0) { try { uf = v.getContext().getSharedPreferences("mushaf", 0).getFloat("reciteZoom", 1f); } catch (Throwable e) { uf = 1; } }
        return uf;
    }
    /** The fingers lifted: the rows laid out once at the new size, kept for the next recitation. */
    private void sized() {
        pinching = false;
        float k = Math.max(kMin, Math.min(kMax, K * pg));
        pg = 1;
        if (Math.abs(k - K) > 0.01f) {
            uf = k / autoK;
            try { v.getContext().getSharedPreferences("mushaf", 0).edit().putFloat("reciteZoom", uf).apply(); } catch (Throwable ignored) { /* this visit only */ }
            rebuild();
            scrollSet = false; lensSet = false; // the row being read straight back at its place
        }
        v.postInvalidateOnAnimation();
    }
    /** The word under a finger (0: none). */
    private int hit(float x, float y) {
        if (zt < 0.5f) {
            MushafView.Pic p = v.pics.get(v.reciteCur());
            if (p == null) return 0;
            float d = v.dpr, px = (x - v.vx) / d, py = (y - v.vy) / d;
            for (int i = 0; i + 8 < p.words.length; i += 9)
                if (px >= p.words[i + 3] && px < p.words[i + 3] + p.words[i + 5] && py >= p.words[i + 7] && py < p.words[i + 7] + p.words[i + 8])
                    return (int) p.words[i] * 1_000_000 + (int) p.words[i + 1] * 1000 + (int) p.words[i + 2];
            return 0;
        }
        for (RW w : words) {
            float l = ax + w.tx, t = rowY(w.row);
            if (x >= l && x < l + w.tw && y >= t && y < t + rowH) return w.key;
        }
        return 0;
    }

    // ---------- drawing

    private float rowY(int row) { return ay + (row < rowTop.size() ? rowTop.get(row) : 0) - scroll; }

    /** One frame; true while something still moves. */
    boolean draw(Canvas c) {
        long now = SystemClock.uptimeMillis();
        float dt = lastT == 0 ? 16 : Math.min(64, now - lastT); lastT = now;
        boolean more = listen || !dots.isEmpty();
        if (built.isEmpty() || words.isEmpty()) rebuild();
        // the zoom
        if (zRun) {
            float p = v.reduce ? 1 : Math.min(1, (now - zT0) / 350f);
            zt = zFrom + (zTo - zFrom) * OUT.at(p);
            if (p >= 1) zRun = false; else more = true;
        }
        // where the lens is, and the rows under it
        int li = lens != 0 && byKey.containsKey(lens) ? byKey.get(lens) : -1;
        int lensRow = li >= 0 ? words.get(li).row : 0;
        float target = (lensRow < rowTop.size() ? rowTop.get(lensRow) : 0) + rowH / 2 - 0.4f * ah;
        target = Math.max(target, 0);
        if (!scrollSet || v.reduce || zt < 0.05f) { scroll = target; scrollSet = true; }
        else if (Math.abs(target - scroll) > 0.5f) { scroll += (target - scroll) * (1 - (float) Math.exp(-dt / 90f)); more = true; }
        else scroll = target;
        if (li >= 0) {
            RW w = words.get(li);
            float pad = 6 * v.dpr, t = rowY(w.row);
            lt.set(ax + w.tx - pad, t + rowH * 0.08f, ax + w.tx + w.tw + pad, t + rowH * 0.92f);
            if (!lensSet || v.reduce) { lr.set(lt); lensSet = true; }
            else {
                float k = 1 - (float) Math.exp(-dt / 50f);
                lr.left += (lt.left - lr.left) * k; lr.right += (lt.right - lr.right) * k; lr.top += (lt.top - lr.top) * k; lr.bottom += (lt.bottom - lr.bottom) * k;
                if (Math.abs(lt.left - lr.left) + Math.abs(lt.top - lr.top) > 0.5f) more = true; else lr.set(lt);
            }
        }

        c.save();
        c.clipRect(v.vx, v.vy, v.vx + v.vw, v.vy + v.vh);
        c.drawColor(cBack != 0 ? cBack : v.cBack);
        // the page: whole at rest; while switching, its words fly out of it (drawn only once, by the loop below) and the
        // paper with the rest of its ink (frames, Bismillah) fades as the rows' own come in (owner 22 Dec: "two layers")
        int zp = zt > 0 ? zoomPage : v.reciteCur();
        boolean moving = (big || zRun) && zt > 0.01f;
        if (!moving && !(big && !zRun)) {
            v.sheetAlpha(c, zp, 255);
            if (zt < 0.02f) { pageHide(c, zp); pageColours(c, zp); if (pageLens(c, zp, dt)) more = true; }
        } else if (moving && zt < 0.999f) {
            int fa = Math.round((1 - zt) * 255);
            v.sheetAlpha(c, zp, fa, fa, cutOf(zp));
        }
        boolean pz = pinching && pg != 1;
        if (zt > 0.01f) {
            if (pz) { c.save(); c.scale(pg, pg, pfx, pfy); } // only scaled while the fingers move: laid out again when they lift
            // the lens
            if (li >= 0) {
                float rr = Math.min(lr.height() / 2, 22 * v.dpr);
                fill.setColor(cLens); fill.setAlpha(Math.round(Color.a(cLens) * zt * 0.6f));
                r.set(lr.left - 6 * v.dpr, lr.top - 6 * v.dpr, lr.right + 6 * v.dpr, lr.bottom + 6 * v.dpr);
                c.drawRoundRect(r, rr + 6 * v.dpr, rr + 6 * v.dpr, fill);
                fill.setColor(cLens); fill.setAlpha(Math.round(Color.a(cLens) * zt));
                c.drawRoundRect(lr, rr, rr, fill);
            }
            long budget = SystemClock.uptimeMillis() + 4; // masks made this frame (nearest the lens first)
            int lo = Math.max(0, lensRow - (pz ? 10 : 4)), hi = lensRow + (pz ? 14 : 6);
            for (Head h : heads) {
                if (h.row < lo || h.row > hi + 1) continue;
                float hy = ay + h.top - scroll;
                if (!pz && (hy + h.h < v.vy || hy > v.vy + v.vh)) continue;
                int d = h.row - lensRow;
                float rowA = d <= 0 ? (d >= -1 ? 0.75f : d == -2 ? 0.45f : 0.25f) : (d == 1 ? 0.75f : d == 2 ? 0.5f : 0.3f);
                drawHead(c, h, ax + aw / 2, hy, rowA * zt);
            }
            for (RW w : words) {
                boolean flying = zt < 0.999f && w.page == zp;
                if (!flying && (w.row < lo || w.row > hi)) continue;
                float ty = rowY(w.row);
                if (!flying && !pz && (ty + rowH < v.vy || ty > v.vy + v.vh)) continue;
                int d = w.row - lensRow;
                float rowA = d == 0 ? 1 : d < 0 ? (d == -1 ? 0.55f : d == -2 ? 0.35f : 0.2f) : (d == 1 ? 0.75f : d == 2 ? 0.5f : 0.3f);
                float a = flying ? 1 + (rowA - 1) * zt : rowA * zt; // the page's ink at the start, its row's at the end
                // from the word's place on the page to its place in the row
                float l1 = ax + w.tx, t1 = ty, w1 = w.tw, h1 = rowH;
                float l, t, ww, hh;
                if (flying) {
                    float l0 = v.vx + w.sx * v.dpr, t0p = v.vy + w.sy * v.dpr, w0 = w.sw * v.dpr, h0 = w.sh * v.dpr;
                    l = l0 + (l1 - l0) * zt; t = t0p + (t1 - t0p) * zt; ww = w0 + (w1 - w0) * zt; hh = h0 + (h1 - h0) * zt;
                } else { l = l1; t = t1; ww = w1; hh = h1; }
                int col = colourOf(w, d);
                boolean hidden = hide && !said.contains(w.key) && !bad.contains(w.key) && !ayahMark(w);
                if (flying && hidden) a *= zt; // covered on the page, shown faintly in the rows
                drawWord(c, w, col, a, hidden, l, t, ww, hh, SystemClock.uptimeMillis() < budget);
                float[] ob = hidden ? null : orange.get(w.key);
                if (ob != null) { c.save(); c.clipRect(l + ww * (1 - ob[1]), t, l + ww * (1 - ob[0]), t + hh); drawWord(c, w, cOrange, a, false, l, t, ww, hh, false); c.restore(); }
                if (dots.contains(w.key) && !flying) dot(c, l + ww / 2, t + hh * 0.1f, a, now);
            }
            if (pz) c.restore();
            if (zt < 1 || unmade) more = true;
            unmade = false;
        }
        c.restore();
        glow(c, now);
        return more || zRun || glowA > 0.01f;
    }

    /** The boxes of a page's words that fly (view px), made once per page and window. */
    private Path cut; private int cutPage = -1; private float cutKey;
    private Path cutOf(int page) {
        float key = v.vx * 31 + v.vy * 17 + v.dpr + words.size();
        if (cut != null && cutPage == page && cutKey == key) return cut;
        if (cut == null) cut = new Path(); else cut.reset();
        for (RW w : words) if (w.page == page) cut.addRect(v.vx + w.sx * v.dpr, v.vy + w.sy * v.dpr, v.vx + (w.sx + w.sw) * v.dpr, v.vy + (w.sy + w.sh) * v.dpr, Path.Direction.CW);
        cutPage = page; cutKey = key;
        return cut;
    }

    private boolean ayahMark(RW w) { return w.w != null ? w.w.text.length() > 0 && isMarkGlyph(w) : false; }
    // The ayah-end markers are their own glyph "words": the last position of an ayah. They take the colour of the ayah
    // around them (said once its last word is) and are never hidden.
    private boolean isMarkGlyph(RW w) {
        Integer k = byKey.get(w.key + 1);
        return k == null || words.get(k).key / 1000 != w.key / 1000;
    }

    /** said blue, mistake red, then (row being read and the next) the tajweed colour, else the ink. */
    private int colourOf(RW w, int d) {
        if (bad.contains(w.key)) return cBad;
        if (said.contains(w.key)) return cSaid;
        if (d >= 0 && d <= 1) { if (gold.contains(w.key)) return cGold; if (green.contains(w.key)) return cGreen; }
        return cInk;
    }

    private boolean unmade; // a word still waits for its mask: another frame
    private void drawWord(Canvas c, RW w, int col, float a, boolean hidden, float l, float t, float ww, float hh, boolean make) {
        int mk = w.key * 2 + (hidden ? 1 : 0);
        Bitmap m = masks.get(mk);
        if (m == null && w.w != null && make) m = makeMask(w, hidden, mk);
        if (m == null && w.w != null && !make) unmade = true; // over this frame's budget: made in the next
        if (m != null && !m.isRecycled()) {
            float[] box = maskBox.get(mk);
            float s = ww / w.tw; // the mask was made at row size
            r.set(l - box[0] * s, t - box[1] * s, l - box[0] * s + m.getWidth() * s, t - box[1] * s + m.getHeight() * s);
            mask.setColorFilter(null); mask.setColor(col); mask.setAlpha(Math.round(Color.a(col) * a * (hidden ? 0.55f : 1)));
            c.drawBitmap(m, null, r, mask);
            return;
        }
        // the word's piece of its page's picture
        MushafView.Pic p = v.pics.get(w.page);
        if (p == null || p.bm == null || p.bm.isRecycled()) return;
        if (hidden) { // a soft bar in its place (a picture cannot be blurred cheaply here)
            fill.setColor(cInk); fill.setAlpha(Math.round(26 * a));
            r.set(l + ww * 0.1f, t + hh * 0.35f, l + ww * 0.9f, t + hh * 0.65f);
            c.drawRoundRect(r, hh * 0.15f, hh * 0.15f, fill);
            return;
        }
        float sc = p.bm.getWidth() / Math.max(1f, p.w);
        src.set(Math.round(w.sx * sc), Math.round(w.sy * sc), Math.round((w.sx + w.sw) * sc), Math.round((w.sy + w.sh) * sc));
        r.set(l, t, l + ww, t + hh);
        region.setColorFilter(col == cInk ? null : tint(col));
        region.setAlpha(Math.round(255 * a));
        c.drawBitmap(p.bm, src, r, region);
    }

    private PorterDuffColorFilter tint(int col) {
        PorterDuffColorFilter f = tints.get(col);
        if (f == null) { f = new PorterDuffColorFilter(col | 0xff000000, PorterDuff.Mode.SRC_IN); tints.put(col, f); }
        return f;
    }

    /** The word's glyphs in the page's font at row size, as an alpha mask cut to its ink. */
    private Bitmap makeMask(RW w, boolean blur, int mk) {
        try {
            float dpr = v.dpr, px = w.f * K * dpr, padX = w.tw * 0.25f + (blur ? px * 0.3f : 0);
            int bw = Math.max(1, Math.round(w.tw + 2 * padX)), bh = Math.max(1, Math.round(rowH + (blur ? px * 0.6f : 0)));
            float padY = (bh - rowH) / 2;
            Bitmap b = Bitmap.createBitmap(bw, bh, Bitmap.Config.ALPHA_8);
            Canvas cv = new Canvas(b);
            Paint pt = MushafPage.wordPaint(w.face, px);
            if (blur) pt.setMaskFilter(new BlurMaskFilter(px * 0.16f, BlurMaskFilter.Blur.NORMAL));
            cv.drawText(w.w.text, padX, padY + (w.w.base - w.w.lineTop) * K * dpr, pt);
            // cut to the ink (a row's line box is mostly air)
            int top = 0, bot = bh - 1;
            java.nio.ByteBuffer buf = java.nio.ByteBuffer.allocate(b.getByteCount());
            b.copyPixelsToBuffer(buf);
            byte[] all = buf.array();
            int stride = all.length / bh;
            outer: for (; top < bh; top++) { for (int x = 0; x < bw; x++) if (all[top * stride + x] != 0) break outer; }
            outer2: for (; bot > top; bot--) { for (int x = 0; x < bw; x++) if (all[bot * stride + x] != 0) break outer2; }
            if (top >= bh) { b.recycle(); return null; }
            Bitmap cut = top > 0 || bot < bh - 1 ? Bitmap.createBitmap(b, 0, top, bw, bot - top + 1) : b;
            if (cut != b) b.recycle();
            maskBox.put(mk, new float[] { padX, padY - top });
            masks.put(mk, cut);
            return cut;
        } catch (Throwable e) { return null; }
    }

    /** Back on the page: said words blue, mistakes red, on the page itself. */
    private void pageColours(Canvas c, int page) {
        MushafView.Pic p = v.pics.get(page);
        if (p == null || p.bm == null || p.bm.isRecycled() || (said.isEmpty() && bad.isEmpty() && orange.isEmpty())) return;
        float sc = p.bm.getWidth() / Math.max(1f, p.w), d = v.dpr;
        float[] wd = p.words;
        for (int i = 0; i + 8 < wd.length; i += 9) {
            int key = (int) wd[i] * 1_000_000 + (int) wd[i + 1] * 1000 + (int) wd[i + 2];
            int col = bad.contains(key) ? cBad : said.contains(key) ? cSaid : 0;
            float[] ob = orange.get(key);
            if (col == 0 && ob == null) continue;
            src.set(Math.round(wd[i + 3] * sc), Math.round(wd[i + 7] * sc), Math.round((wd[i + 3] + wd[i + 5]) * sc), Math.round((wd[i + 7] + wd[i + 8]) * sc));
            r.set(v.vx + wd[i + 3] * d, v.vy + wd[i + 7] * d, v.vx + (wd[i + 3] + wd[i + 5]) * d, v.vy + (wd[i + 7] + wd[i + 8]) * d);
            if (col != 0) { region.setColorFilter(tint(col)); region.setAlpha(255); c.drawBitmap(p.bm, src, r, region); }
            if (ob != null) { // the slipped letter alone, in orange
                float ww = r.width();
                c.save(); c.clipRect(r.left + ww * (1 - ob[1]), r.top, r.left + ww * (1 - ob[0]), r.bottom);
                region.setColorFilter(tint(cOrange)); region.setAlpha(255); c.drawBitmap(p.bm, src, r, region); c.restore();
            }
            if (dots.contains(key)) dot(c, (r.left + r.right) / 2, r.top + r.height() * 0.12f, 1, SystemClock.uptimeMillis());
        }
    }

    /** Hide the text on the page: each word not said yet is covered by the paper, a faint line keeps its place; the ayah
     *  numbers stay (a word whose next word on the page, or the next page's first, is in another ayah). */
    private void pageHide(Canvas c, int page) {
        if (!hide) return;
        MushafView.Pic p = v.pics.get(page);
        if (p == null) return;
        float[] wd = p.words, nx = null;
        MushafView.Pic np = v.pics.get(page + 1);
        if (np != null && np.words.length >= 9) nx = np.words;
        float d = v.dpr;
        int paper = cBack != 0 ? cBack : v.cBack;
        for (int i = 0; i + 8 < wd.length; i += 9) {
            int key = (int) wd[i] * 1_000_000 + (int) wd[i + 1] * 1000 + (int) wd[i + 2];
            if (said.contains(key) || bad.contains(key)) continue;
            boolean mark;
            if (i + 17 < wd.length) mark = wd[i + 9] != wd[i] || wd[i + 10] != wd[i + 1];
            else if (nx != null) mark = nx[0] != wd[i] || nx[1] != wd[i + 1];
            else continue; // the page's last word with the next page not here: left as it is
            if (mark) continue;
            r.set(v.vx + wd[i + 3] * d - d, v.vy + wd[i + 4] * d - d, v.vx + (wd[i + 3] + wd[i + 5]) * d + d, v.vy + (wd[i + 4] + wd[i + 6]) * d + d);
            fill.setColor(paper); fill.setAlpha(255);
            c.drawRect(r, fill);
            float lh = 2 * d, ly = v.vy + (wd[i + 7] + wd[i + 8] * 0.72f) * d, inset = r.width() * 0.12f;
            fill.setColor(cInk); fill.setAlpha(28);
            r.set(r.left + inset, ly - lh / 2, r.right - inset, ly + lh / 2);
            c.drawRoundRect(r, lh / 2, lh / 2, fill);
        }
    }

    /** The lens on the page: a soft light round the word being recited, gliding to the next. True while it moves. */
    private boolean pageLens(Canvas c, int page, float dt) {
        MushafView.Pic p = v.pics.get(page);
        if (lens == 0 || p == null) return false;
        float[] wd = p.words; int at = -1;
        for (int i = 0; i + 8 < wd.length; i += 9) if ((int) wd[i] * 1_000_000 + (int) wd[i + 1] * 1000 + (int) wd[i + 2] == lens) { at = i; break; }
        if (at < 0) return false;
        float d = v.dpr, pad = 4 * d;
        plt.set(v.vx + wd[at + 3] * d - pad, v.vy + wd[at + 7] * d + wd[at + 8] * d * 0.06f, v.vx + (wd[at + 3] + wd[at + 5]) * d + pad, v.vy + (wd[at + 7] + wd[at + 8] * 0.94f) * d);
        boolean moving = false;
        if (!pLensSet || v.reduce || pLensPage != page) { plr.set(plt); pLensSet = true; pLensPage = page; }
        else {
            float k = 1 - (float) Math.exp(-dt / 50f);
            plr.left += (plt.left - plr.left) * k; plr.right += (plt.right - plr.right) * k; plr.top += (plt.top - plr.top) * k; plr.bottom += (plt.bottom - plr.bottom) * k;
            if (Math.abs(plt.left - plr.left) + Math.abs(plt.top - plr.top) + Math.abs(plt.right - plr.right) > 0.5f) moving = true; else plr.set(plt);
        }
        float rr = Math.min(plr.height() / 2, 14 * d);
        fill.setColor(cLens); fill.setAlpha(Color.a(cLens));
        c.drawRoundRect(plr, rr, rr, fill);
        return moving;
    }

    /** A small red dot over a word with a mistake, pulsing. */
    private void dot(Canvas c, float x, float y, float a, long now) {
        float ph = ((now - t0) % 1200) / 1200f, s = 1 + 0.25f * (float) Math.sin(ph * Math.PI * 2);
        fill.setColor(cBad);
        fill.setAlpha(Math.round(70 * a * (1 - ph)));
        c.drawCircle(x, y, 4 * v.dpr * (1 + ph * 1.4f), fill);
        fill.setAlpha(Math.round(255 * a));
        c.drawCircle(x, y, 3.5f * v.dpr * s, fill);
    }

    private float glowA; private LinearGradient glowShader; private float glowW;
    /** The listening strip: violet → gold, breathing (~2 s), opacity only; it fades when the app stops listening. */
    private void glow(Canvas c, long now) {
        float want = listen ? 1 : 0;
        glowA += (want - glowA) * 0.18f;
        if (Math.abs(want - glowA) < 0.01f) glowA = want;
        if (glowA <= 0.01f || glowY <= 0) return;
        float d = v.dpr, l = ax + 24 * d, rr = ax + aw - 24 * d, h = 6 * d, y = glowY - 14 * d;
        if (glowShader == null || glowW != rr - l) {
            glowW = rr - l;
            glowShader = new LinearGradient(l, 0, rr, 0, new int[] { cGlowA, cGlowB, cGlowC, cGlowB, cGlowA }, null, Shader.TileMode.CLAMP);
        }
        float br = 0.55f + 0.45f * (0.5f - 0.5f * (float) Math.cos(((now - t0) % 2000) / 2000f * Math.PI * 2));
        fill.setShader(glowShader);
        for (int i = 3; i >= 0; i--) { // a soft light round the line, then the line
            float e = i * 4 * d;
            fill.setAlpha(Math.round(255 * glowA * br * (i == 0 ? 1 : 0.12f)));
            r.set(l - e, y - e, rr + e, y + h + e);
            c.drawRoundRect(r, h / 2 + e, h / 2 + e, fill);
        }
        fill.setShader(null);
    }

    /** Colour channels (android.graphics.Color without its boxing). */
    private static final class Color { static int a(int c) { return c >>> 24; } }
}
