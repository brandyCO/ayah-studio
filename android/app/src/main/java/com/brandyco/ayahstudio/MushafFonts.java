package com.brandyco.ayahstudio;

import android.content.Context;
import android.graphics.Typeface;
import android.util.LruCache;

import java.io.File;
import java.io.FileOutputStream;
import java.io.RandomAccessFile;
import java.util.ArrayList;
import java.util.Arrays;
import java.util.List;

/**
 * The QCF V2 page fonts for the native mushaf reader, as TTF (src/native/qcfTtf.ts unpacks the woff2 already on the
 * phone; Android cannot read woff2). Kept in cacheDir/qcf-ttf/p{page}.ttf, the oldest let go beyond `keep` (the system
 * may also clear them: the page unpacks them again). Typefaces of the pages in use stay loaded (`TYPEFACES`).
 */
final class MushafFonts {
    private static final int TYPEFACES = 12;
    private static final LruCache<Integer, MushafPage.Face> faces = new LruCache<>(TYPEFACES);

    private MushafFonts() {}

    static File dir(Context c) {
        File d = new File(c.getCacheDir(), "qcf-ttf");
        if (!d.isDirectory()) //noinspection ResultOfMethodCallIgnored
            d.mkdirs();
        return d;
    }

    private static File file(Context c, int page) { return new File(dir(c), "p" + page + ".ttf"); }

    /** Keep a page's TTF (written whole to a .part file, then renamed: a cut write never leaves a broken font). */
    static synchronized void put(Context c, int page, byte[] ttf, int keep) throws Exception {
        if (page < 1 || page > 604 || ttf.length < 12) throw new IllegalArgumentException("page font " + page);
        File part = new File(dir(c), "p" + page + ".part");
        try (FileOutputStream o = new FileOutputStream(part)) { o.write(ttf); o.getFD().sync(); }
        File f = file(c, page);
        if (!part.renameTo(f)) throw new IllegalStateException("page font " + page + " not kept");
        faces.remove(page);
        trim(c, Math.max(4, keep));
    }

    private static void trim(Context c, int keep) {
        File[] all = dir(c).listFiles((d, n) -> n.endsWith(".ttf"));
        if (all == null || all.length <= keep) return;
        Arrays.sort(all, (a, b) -> Long.compare(a.lastModified(), b.lastModified()));
        for (int i = 0; i < all.length - keep; i++) {
            //noinspection ResultOfMethodCallIgnored
            all[i].delete();
            faces.remove(page(all[i].getName()));
        }
    }

    private static int page(String name) {
        try { return Integer.parseInt(name.substring(1, name.indexOf('.'))); } catch (Exception e) { return -1; }
    }

    /** The pages whose TTF is kept. */
    static synchronized List<Integer> pages(Context c) {
        List<Integer> out = new ArrayList<>();
        File[] all = dir(c).listFiles((d, n) -> n.endsWith(".ttf"));
        if (all != null) for (File f : all) { int p = page(f.getName()); if (p > 0) out.add(p); }
        return out;
    }

    /** A page's typeface, or null when its TTF is not kept (the reader asks the page for it). */
    static Typeface typeface(Context c, int page) {
        MushafPage.Face f = face(c, page);
        return f == null ? null : f.tf;
    }

    /** A page's typeface with its units per em and hhea ascent / descent (read from the file's tables), or null. */
    static MushafPage.Face face(Context c, int page) {
        MushafPage.Face t = faces.get(page);
        if (t != null) return t;
        File f = file(c, page);
        if (!f.isFile()) return null;
        //noinspection ResultOfMethodCallIgnored
        f.setLastModified(System.currentTimeMillis()); // read recently: kept longer
        try (RandomAccessFile in = new RandomAccessFile(f, "r")) {
            t = new MushafPage.Face();
            in.seek(4);
            int n = in.readUnsignedShort();
            long head = -1, hhea = -1;
            for (int i = 0; i < n; i++) {
                in.seek(12 + 16L * i);
                byte[] tag = new byte[4];
                in.readFully(tag);
                in.readInt(); // checksum
                long off = in.readInt() & 0xffffffffL;
                String s = new String(tag, java.nio.charset.StandardCharsets.US_ASCII);
                if (s.equals("head")) head = off;
                if (s.equals("hhea")) hhea = off;
            }
            if (head < 0 || hhea < 0) return null;
            in.seek(head + 18); t.upm = in.readUnsignedShort();
            in.seek(hhea + 4); t.asc = in.readShort(); t.desc = -in.readShort();
            t.tf = Typeface.createFromFile(f);
        } catch (Exception e) { return null; }
        faces.put(page, t);
        return t;
    }
}
