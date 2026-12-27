package com.brandyco.ayahstudio;

import android.graphics.Bitmap;
import android.graphics.BitmapFactory;
import android.graphics.Canvas;
import android.graphics.ImageDecoder;
import android.graphics.Paint;
import android.graphics.PorterDuff;
import android.graphics.PorterDuffColorFilter;
import android.os.Build;
import java.nio.ByteBuffer;

/**
 * Draws a costume (Suit) on a canvas: the costume thread's painter (Automater rigtest SuitPainter.java), with each picture
 * decoded at the size it is shown at (`px` pixels a unit of the figure), never larger than it was made: a costume shown
 * small takes a fraction of the memory, and a picture drawn near its own size looks smoother than a big one squeezed by the
 * graphics chip. Where a mesh's points go does not depend on its picture's size. Make it off the main thread.
 */
final class SuitPainter {
    final Suit suit; private final Bitmap[] pics; private final Bitmap[] shades; private final float[] want; private final boolean chip; private boolean opened;
    private final Paint plain = new Paint(Paint.FILTER_BITMAP_FLAG | Paint.ANTI_ALIAS_FLAG); private final Paint[] tints; private final Paint rimPaint;

    /** `chip`: pictures kept by the graphics chip (drawn on the screen); without it plain ones (drawn into a picture file). */
    SuitPainter(Suit s, float px, boolean chip) {
        suit = s; this.chip = chip; pics = new Bitmap[s.picAt.length]; shades = new Bitmap[s.parts.length]; want = new float[pics.length]; tints = new Paint[s.flat == null ? 0 : s.flat.length];
        // (each picture as wide as the widest part showing it is seen, a little more for the stretch of a moving sleeve)
        for (Suit.Part p : s.parts) { float w = p.bw * px * 1.15f; want[p.pic] = Math.max(want[p.pic], w); if (p.other >= 0) want[p.other] = Math.max(want[p.other], w); }
        rimPaint = new Paint(plain); rimPaint.setColorFilter(new PorterDuffColorFilter(s.rimColour, PorterDuff.Mode.SRC_IN));
        for (int i = 0; i < tints.length; i++) { tints[i] = new Paint(plain); tints[i].setColorFilter(new PorterDuffColorFilter(s.flat[i], PorterDuff.Mode.SRC_IN)); }
        // Every picture read now, a few at once (each its own WebP, decoded and handed to the graphics chip on its own): a
        // moment's player with 121 pictures took 15-23 s to load one by one on the test emulator (QA run 504, 2026-12-26).
        boolean[] asked = new boolean[pics.length];
        java.util.ArrayList<java.util.concurrent.Callable<Void>> jobs = new java.util.ArrayList<>();
        for (int i = 0; i < s.parts.length; i++) {
            Suit.Part p = s.parts[i]; final int k = i;
            if (p.shade != null) jobs.add(() -> { shades[k] = tinted(p); return null; });
            else if (!asked[p.pic]) { asked[p.pic] = true; final int q = p.pic; jobs.add(() -> { pics[q] = read(q, chip); return null; }); }
            if (p.other >= 0 && !asked[p.other]) { asked[p.other] = true; final int q = p.other; jobs.add(() -> { pics[q] = read(q, chip); return null; }); }
        }
        try {
            for (java.util.concurrent.Future<Void> f : READ.invokeAll(jobs)) f.get();
        } catch (InterruptedException e) {
            Thread.currentThread().interrupt(); recycle(); throw new IllegalStateException("costume pictures not read", e);
        } catch (java.util.concurrent.ExecutionException e) {
            recycle(); throw new IllegalStateException("costume pictures not read: " + e.getCause(), e.getCause());
        }
    }
    /** Up to three pictures read at once, never on the screen's thread or the one drawing it. */
    private static final java.util.concurrent.ExecutorService READ = java.util.concurrent.Executors.newFixedThreadPool(
        Math.max(1, Math.min(3, Runtime.getRuntime().availableProcessors() - 1)),
        r -> { Thread t = new Thread(r, "suit-read"); t.setDaemon(true); return t; });
    /** What is seen in the opening only (him turning: a third of a costume's memory) is given back once that is over. Read again
     *  (in draw, one by one) only if the opening plays again: StageSuit never goes back to it (a held still is after the opening
     *  and plays on from there); a new showing of the costume is a new painter. */
    void opened(boolean over) {
        if (over == opened) return; opened = over; if (!over) return;
        boolean[] still = new boolean[pics.length]; for (Suit.Part p : suit.parts) if (!p.once) { still[p.pic] = true; if (p.other >= 0) still[p.other] = true; }
        java.util.ArrayList<Bitmap> gone = new java.util.ArrayList<>();
        for (int i = 0; i < pics.length; i++) if (!still[i] && pics[i] != null) { gone.add(pics[i]); pics[i] = null; }
        // Given back on another thread a moment later: recycling a dozen pictures held by the graphics chip on the drawing
        // thread cost one frame 25-60 ms on Android 13 (emulator), and the frame being drawn may still hold them.
        if (!gone.isEmpty()) FREE.execute(() -> { try { Thread.sleep(400); } catch (InterruptedException e) { /* give back now */ } for (Bitmap b : gone) b.recycle(); });
    }
    private static final java.util.concurrent.ExecutorService FREE = java.util.concurrent.Executors.newSingleThreadExecutor(r -> { Thread t = new Thread(r, "suit-free"); t.setDaemon(true); t.setPriority(Thread.MIN_PRIORITY); return t; });
    long memory() { long n = 0; for (Bitmap[] L : new Bitmap[][] { pics, shades }) for (Bitmap b : L) if (b != null) n += (long) b.getWidth() * b.getHeight() * 4; return n; }
    long pixels() { return memory() / 4; }
    /** What memory() comes to once the opening is over, without giving anything back (a check). */
    long memoryAfterOpening() {
        boolean[] keep = new boolean[pics.length]; for (Suit.Part p : suit.parts) if (!p.once) { keep[p.pic] = true; if (p.other >= 0) keep[p.other] = true; }
        long n = 0; for (int i = 0; i < pics.length; i++) if (keep[i] && pics[i] != null) n += (long) pics[i].getWidth() * pics[i].getHeight() * 4;
        for (Bitmap b : shades) if (b != null) n += (long) b.getWidth() * b.getHeight() * 4; return n;
    }
    void recycle() { for (Bitmap[] L : new Bitmap[][] { pics, shades }) for (int i = 0; i < L.length; i++) if (L[i] != null) { L[i].recycle(); L[i] = null; } }

    /** The canvas's origin is the figure's, one unit of it one of the canvas's. After `suit.to(t)`. */
    void draw(Canvas g) {
        Suit s = suit;
        if (s.flat == null) { float y = s.cut(); all(g, null, y); return; }
        for (int i = tints.length - 1; i > 0; i--) { float dx = s.echo(i); if (dx != 0) { g.save(); g.translate(dx, 0); all(g, tints[i], Float.NaN); g.restore(); } }
        if (!s.isFlat()) { all(g, null, Float.NaN); return; }
        float y = s.dye(); if (Float.isNaN(y)) { all(g, tints[0], Float.NaN); return; }
        g.save(); g.clipRect(-9999, -9999, 9999, y); all(g, null, Float.NaN); g.restore(); g.save(); g.clipRect(-9999, y, 9999, 9999); all(g, tints[0], Float.NaN); g.restore();
    }
    private void all(Canvas g, Paint tint, float cut) {
        Suit s = suit; boolean clipped = false; float rim = tint == null ? s.rim() : 0;
        for (int i = 0; i < s.parts.length; i++) {
            Suit.Part p = s.parts[i]; if (!s.shows(p)) continue; boolean clip = !p.plain && !Float.isNaN(cut);
            if (clip != clipped) { if (clip) { g.save(); g.clipRect(-9999, -9999, 9999, cut); } else g.restore(); clipped = clip; }
            if (p.rim && rim > 0.003f) { rims(g, i, rim); rim = 0; }
            Paint q = p.plain || tint == null ? plain : tint; float a = s.solid(p);
            // A part fading in or out: its alpha goes into the points' colours. Android 10+ (the graphics chip's drawing) leaves a
            // paint's alpha out of drawBitmapMesh, so dust and drops that should fade were drawn solid on Android 13.
            g.drawBitmapMesh(p.shade != null ? shades[i] : pic(p.pic), p.cols, p.rows, p.xy, 0, a < 1 ? faded(p.tone, p.points, a) : p.tone, 0, q);
            if (p.other >= 0 && p.both) g.drawBitmapMesh(pic(p.other), p.cols, p.rows, p.xy, 0, a < 1 ? faded(p.tone2, p.points, a) : p.tone2, 0, q);
        }
        if (clipped) g.restore();
    }
    /** The rim light (Suit.rim): the shown `rim` parts from `from` on drawn again, solid in its colour, moved by each step. */
    private void rims(Canvas g, int from, float r) {
        Suit s = suit; float[] st = s.rimSteps;
        for (int k = 0; k + 2 < st.length; k += 3) {
            g.save(); g.translate(st[k], st[k + 1]);
            for (int i = from; i < s.parts.length; i++) {
                Suit.Part p = s.parts[i]; if (!p.rim || !s.shows(p)) continue; float a = st[k + 2] * r * s.solid(p); if (a <= 0.003f) continue;
                g.drawBitmapMesh(p.shade != null ? shades[i] : pic(p.pic), p.cols, p.rows, p.xy, 0, faded(p.tone, p.points, a), 0, rimPaint);
                if (p.other >= 0 && p.both) g.drawBitmapMesh(pic(p.other), p.cols, p.rows, p.xy, 0, faded(p.tone2, p.points, a), 0, rimPaint);
            }
            g.restore();
        }
    }
    private int[] fade = new int[0];
    /** `tone` (white with an alpha a point, or none = solid white) with every alpha times `a`. The drawing copies it at once. */
    private int[] faded(int[] tone, int n, float a) {
        if (fade.length < n) fade = new int[n]; int A = Math.max(0, Math.min(255, (int) (a * 255 + 0.5f)));
        for (int k = 0; k < n; k++) { int t = tone == null ? 0xFFFFFFFF : tone[k]; fade[k] = ((t >>> 24) * A + 127) / 255 << 24 | (t & 0xFFFFFF); }
        return fade;
    }
    private Bitmap pic(int i) { Bitmap b = pics[i]; if (b == null) b = pics[i] = read(i, chip); return b; }

    /** Picture `i` at the size it is seen at (`want[i]` pixels wide), never larger than it was made. */
    private Bitmap read(int i, boolean onChip) {
        Suit s = suit; int at = s.picAt[i], len = s.picLong[i]; float w = Math.max(8, want[i]);
        if (Build.VERSION.SDK_INT >= 28) {
            try {
                Bitmap b = ImageDecoder.decodeBitmap(ImageDecoder.createSource(ByteBuffer.wrap(s.file, at, len).slice()), (d, info, src) -> {
                    int W = info.getSize().getWidth(), H = info.getSize().getHeight(); float k = Math.min(1, w / W);
                    if (k < 1) d.setTargetSize(Math.max(1, Math.round(W * k)), Math.max(1, Math.round(H * k)));
                    d.setAllocator(onChip ? ImageDecoder.ALLOCATOR_HARDWARE : ImageDecoder.ALLOCATOR_SOFTWARE);
                });
                b.prepareToDraw(); return b;
            } catch (java.io.IOException e) { /* below, the older way */ }
        }
        BitmapFactory.Options o = new BitmapFactory.Options(); o.inScaled = false; o.inJustDecodeBounds = true; BitmapFactory.decodeByteArray(s.file, at, len, o);
        int W = o.outWidth, H = o.outHeight, n = 1; while (W / (n * 2) >= w) n *= 2;
        o.inJustDecodeBounds = false; o.inSampleSize = n; Bitmap b = BitmapFactory.decodeByteArray(s.file, at, len, o);
        if (b.getWidth() > w * 1.05f) { Bitmap c = Bitmap.createScaledBitmap(b, Math.round(w), Math.max(1, Math.round(b.getHeight() * w / b.getWidth())), true); if (c != b) b.recycle(); b = c; }
        if (onChip && Build.VERSION.SDK_INT >= 26) { Bitmap c = b.copy(Bitmap.Config.HARDWARE, false); if (c != null) { b.recycle(); b = c; } }
        b.prepareToDraw(); return b;
    }
    /** A shadow a sleeve throws: its picture in the shade's colour. */
    private Bitmap tinted(Suit.Part p) {
        Bitmap b = read(p.pic, false), o = Bitmap.createBitmap(b.getWidth(), b.getHeight(), Bitmap.Config.ARGB_8888); Paint q = new Paint(); q.setColorFilter(new PorterDuffColorFilter(p.tint, PorterDuff.Mode.SRC_IN)); new Canvas(o).drawBitmap(b, 0, 0, q); b.recycle();
        if (chip && Build.VERSION.SDK_INT >= 26) { Bitmap c = o.copy(Bitmap.Config.HARDWARE, false); if (c != null) { o.recycle(); o = c; } }
        o.prepareToDraw(); return o;
    }
}
