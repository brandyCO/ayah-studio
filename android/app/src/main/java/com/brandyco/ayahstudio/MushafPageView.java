package com.brandyco.ayahstudio;

import android.content.Context;
import android.graphics.Canvas;
import android.graphics.Paint;
import android.graphics.Path;
import android.graphics.RectF;
import android.view.GestureDetector;
import android.view.MotionEvent;
import android.view.View;
import android.widget.OverScroller;

import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

/**
 * A native mushaf page view for Learn's lessons and page memory (src/native/mushafPageView.ts, whose drawView() is the
 * spec this follows): one or more pages laid out by MushafPage, stacked top to bottom in a rectangle over the web view
 * and scrolled here (a drag, a fling). Each word and line may carry a named state, drawn with the style the page sent
 * (a box, a ring, a colour, a bar, an underline, a fade); a word whose style's ink is clear is not inked. A tap reports
 * the word's key "s:a:p" (or none) with the page and line. All sizes in CSS px, drawn at the screen's density.
 */
public class MushafPageView extends View {
    static final class Style { Integer bg, ring, ink, bar, underColor; float alpha = 1, underW = 1.5f; String under; }
    static final class Pg { int page; MushafPage.Layout L; MushafPage.Face face; float top; Paint words; }
    interface Out { void tap(String key, int page, int line); void scrolled(float y); void failed(String why); }

    final String id;
    float dpr = 1, w, h, pageH;
    int cPaper, cInk, cFrameLine, cFrameOutline, cFrameFill;
    final Map<String, Style> styles = new HashMap<>();
    final Map<String, String> words = new HashMap<>(), lines = new HashMap<>();
    List<Pg> pages = new ArrayList<>();
    Out out;

    private float scroll; // CSS px
    private final OverScroller scroller;
    private final GestureDetector gestures;
    private final Paint fill = new Paint(Paint.ANTI_ALIAS_FLAG), stroke = new Paint(Paint.ANTI_ALIAS_FLAG);
    private final RectF r = new RectF();
    private final Path wave = new Path();
    private final MushafPage.Ink ink = new MushafPage.Ink();

    public MushafPageView(Context c, String id) {
        super(c);
        this.id = id;
        setImportantForAccessibility(IMPORTANT_FOR_ACCESSIBILITY_NO);
        scroller = new OverScroller(c);
        stroke.setStyle(Paint.Style.STROKE);
        gestures = new GestureDetector(c, new GestureDetector.SimpleOnGestureListener() {
            @Override public boolean onDown(MotionEvent e) { scroller.forceFinished(true); return true; }
            @Override public boolean onScroll(MotionEvent a, MotionEvent b, float dx, float dy) { scrollTo(scroll + dy / dpr, false); return true; }
            @Override public boolean onFling(MotionEvent a, MotionEvent b, float vx, float vy) {
                scroller.fling(0, Math.round(scroll * dpr), 0, Math.round(-vy), 0, 0, 0, Math.round(maxScroll() * dpr));
                postInvalidateOnAnimation();
                return true;
            }
            @Override public boolean onSingleTapUp(MotionEvent e) { tap(e.getX() / dpr, e.getY() / dpr + scroll); return true; }
        });
    }

    float height() { return pages.size() * pageH; }
    float scrollY() { return scroll; }
    private float maxScroll() { return Math.max(0, height() - h); }

    void scrollTo(float y, boolean report) {
        float v = Math.max(0, Math.min(maxScroll(), y));
        if (v == scroll) { invalidate(); return; }
        scroll = v;
        invalidate();
        if (report && out != null) out.scrolled(scroll);
    }

    void smoothTo(float y) {
        scroller.forceFinished(true);
        float v = Math.max(0, Math.min(maxScroll(), y));
        scroller.startScroll(0, Math.round(scroll * dpr), 0, Math.round((v - scroll) * dpr), 320);
        postInvalidateOnAnimation();
    }

    private void tap(float x, float y) {
        if (out == null) return;
        for (Pg pg : pages) {
            if (y < pg.top || y >= pg.top + pg.L.height) continue;
            float py = y - pg.top;
            int li = -1;
            for (int i = 0; i < pg.L.rows.size(); i++) { float t = pg.L.rows.get(i); if (py >= t && py < t + pg.L.rowH) { li = i; break; } }
            String key = null;
            if (li >= 0) for (MushafPage.Word wd : pg.L.words) if (wd.line == li && x >= wd.x - 2 && x <= wd.x + wd.w + 2) { key = wd.s + ":" + wd.a + ":" + wd.p; break; }
            out.tap(key, pg.page, li + 1);
            return;
        }
    }

    @Override public boolean onTouchEvent(MotionEvent e) {
        boolean used = gestures.onTouchEvent(e);
        int a = e.getActionMasked();
        if ((a == MotionEvent.ACTION_UP || a == MotionEvent.ACTION_CANCEL) && scroller.isFinished() && out != null) out.scrolled(scroll);
        if (a == MotionEvent.ACTION_DOWN && getParent() != null) getParent().requestDisallowInterceptTouchEvent(true);
        return used || true;
    }

    @Override public void computeScroll() {
        if (scroller.computeScrollOffset()) {
            scroll = Math.max(0, Math.min(maxScroll(), scroller.getCurrY() / dpr));
            postInvalidateOnAnimation();
            if (scroller.isFinished() && out != null) out.scrolled(scroll);
        }
    }

    // ---------- drawing (mushafPageView.ts drawView)

    @Override protected void onDraw(Canvas c) {
        try { frame(c); } catch (Throwable t) { setVisibility(INVISIBLE); if (out != null) out.failed(String.valueOf(t)); } // the page shows its own
    }

    private void frame(Canvas c) throws Exception {
        c.save();
        c.scale(dpr, dpr);
        c.translate(0, -scroll);
        ink.ink = cInk; ink.frameLine = cFrameLine; ink.frameOutline = cFrameOutline; ink.frameFill = cFrameFill;
        for (Pg pg : pages) {
            if (pg.top + pg.L.height < scroll || pg.top > scroll + h) continue;
            c.save();
            c.translate(0, pg.top);
            fill.setAlpha(255);
            fill.setColor(cPaper);
            c.drawRect(0, 0, w, pg.L.height, fill);
            // line states: the line's box (8 px corners, the page's inner width)
            for (int i = 0; i < pg.L.rows.size(); i++) {
                Style st = styles.get(lines.get(pg.page + ":" + (i + 1)));
                if (st == null) continue;
                float top = pg.L.rows.get(i), bx = 8, bw = w - 16, bh = pg.L.rowH;
                if (st.ring != null) {
                    fill.setColor(st.ring); r.set(bx - 2, top - 2, bx + bw + 2, top + bh + 2); c.drawRoundRect(r, 10, 10, fill);
                    fill.setColor(cPaper); r.set(bx, top, bx + bw, top + bh); c.drawRoundRect(r, 8, 8, fill);
                }
                if (st.bg != null) { fill.setColor(st.bg); r.set(bx, top, bx + bw, top + bh); c.drawRoundRect(r, 8, 8, fill); }
            }
            MushafPage.drawInk(getContext(), c, pg.L, pg.face, ink, dpr, false);
            if (pg.words == null) pg.words = MushafPage.wordPaint(pg.face, pg.L.f);
            for (MushafPage.Word wd : pg.L.words) word(c, pg, wd);
            c.restore();
        }
        c.restore();
    }

    private void word(Canvas c, Pg pg, MushafPage.Word wd) {
        Style st = styles.get(words.get(wd.s + ":" + wd.a + ":" + wd.p));
        Style ls = styles.get(lines.get(pg.page + ":" + (wd.line + 1)));
        float alpha = (st != null ? st.alpha : 1) * (ls != null ? ls.alpha : 1);
        boolean fade = alpha < 1;
        if (fade) c.saveLayerAlpha(wd.x - 4, wd.y - 4, wd.x + wd.w + 4, wd.y + wd.h + 14, Math.round(alpha * 255));
        if (st != null) {
            if (st.ring != null) { fill.setColor(st.ring); r.set(wd.x - 2, wd.y - 2, wd.x + wd.w + 2, wd.y + wd.h + 2); c.drawRoundRect(r, 6, 6, fill); }
            if (st.bg != null) { fill.setColor(st.bg); r.set(wd.x, wd.y, wd.x + wd.w, wd.y + wd.h); c.drawRoundRect(r, 4, 4, fill); }
            if (st.bar != null) {
                c.save();
                wave.reset(); r.set(wd.x, wd.y, wd.x + wd.w, wd.y + wd.h); wave.addRoundRect(r, 4, 4, Path.Direction.CW); c.clipPath(wave);
                fill.setColor(st.bar); c.drawRect(wd.x, wd.y + wd.h - 3, wd.x + wd.w, wd.y + wd.h, fill);
                c.restore();
            }
        }
        Integer inkC = st != null && st.ink != null ? st.ink : Integer.valueOf(cInk);
        if ((inkC >>> 24) != 0) {
            pg.words.setColor(inkC);
            c.drawText(wd.text, wd.x, MushafPage.snap(wd.base, dpr), pg.words);
        }
        if (st != null && st.under != null) {
            float y = wd.base + 0.1f * pg.L.f + 6, x0 = wd.x, x1 = wd.x + wd.w, t = st.underW;
            int col = st.underColor != null ? st.underColor : inkC;
            if ("wavy".equals(st.under)) {
                wave.reset(); wave.moveTo(x0, y);
                boolean up = true;
                for (float a = x0; a < x1; a += 3, up = !up) wave.quadTo(a + 1.5f, y + (up ? -3 : 3), Math.min(x1, a + 3), y);
                stroke.setColor(col); stroke.setStrokeWidth(t); c.drawPath(wave, stroke);
            } else {
                fill.setColor(col);
                for (float a = x0 + t / 2; a <= x1 - t / 2; a += 2 * t) c.drawCircle(a, y, t / 2, fill);
            }
        }
        if (fade) c.restore();
    }
}
