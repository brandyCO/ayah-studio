package com.brandyco.ayahstudio;

import android.app.ApplicationExitInfo;
import java.io.ByteArrayOutputStream;
import java.io.InputStream;
import java.util.ArrayList;
import java.util.List;

/**
 * A native crash's tombstone (Android 12+: ApplicationExitInfo.getTraceInputStream() of a REASON_CRASH_NATIVE exit) made
 * readable for Sentry. The tombstone is protobuf (system/core/debuggerd/proto/tombstone.proto); this reads only what we
 * need, with no protobuf library: the signal, abort message, causes and the crashing thread's name and backtrace.
 * Sentry AYAH-STUDIO-N ("App closed: native crash", no stack) on the owner's Tecno and a OnePlus 8 Pro.
 */
final class Tombstone {
    private Tombstone() {}

    /** [one-line summary for grouping, readable text], or null when there is no tombstone. */
    static String[] read(ApplicationExitInfo e) {
        byte[] b;
        try (InputStream in = e.getTraceInputStream()) {
            // said, so a native crash without a stack tells why (AYAH-STUDIO-N on Android 16 came with none)
            if (in == null) return new String[] { "native crash", "tombstone: none kept by the system" };
            ByteArrayOutputStream o = new ByteArrayOutputStream();
            byte[] buf = new byte[16384];
            // threads (field 16) come before memory maps and logs: 3 MB holds them on every phone seen
            for (int k; o.size() < (3 << 20) && (k = in.read(buf)) > 0; ) o.write(buf, 0, k);
            b = o.toByteArray();
        } catch (Throwable t) {
            return new String[] { "native crash", "tombstone: not readable, " + t };
        }
        try {
            return parse(b);
        } catch (Throwable t) {
            return new String[] { "native crash (tombstone unreadable)", "tombstone: " + b.length + " bytes, " + t };
        }
    }

    private static final class R {
        final byte[] b; int p; final int end;
        R(byte[] b, int p, int end) { this.b = b; this.p = p; this.end = end; }
        boolean more() { return p < end; }
        long varint() { long v = 0; int s = 0; while (true) { int x = b[p++] & 0xff; v |= (long) (x & 0x7f) << s; if (x < 0x80) return v; s += 7; } }
        R sub() { int n = (int) varint(); R r = new R(b, p, p + n); p += n; return r; }
        String str() { int n = (int) varint(); String s = new String(b, p, Math.min(n, end - p), java.nio.charset.StandardCharsets.UTF_8); p += n; return s; }
        void skip(int wt) {
            switch (wt) {
                case 0: varint(); break;
                case 1: p += 8; break;
                case 2: { int n = (int) varint(); p += n; break; } // not "p += varint()": p would be read before varint moves it
                case 5: p += 4; break;
                default: throw new IllegalStateException("wire type " + wt);
            }
        }
    }

    private static String[] parse(byte[] b) {
        R r = new R(b, 0, b.length);
        long tid = -1;
        String abort = "", cmd = "", sig = "";
        List<String> causes = new ArrayList<>();
        List<R> threads = new ArrayList<>();
        while (r.more()) {
            long tag = r.varint(); int f = (int) (tag >>> 3), wt = (int) (tag & 7);
            if (f == 6 && wt == 0) tid = r.varint();
            else if (f == 9 && wt == 2) { String c = r.str(); if (cmd.isEmpty()) cmd = c; }
            else if (f == 10 && wt == 2) sig = signal(r.sub());
            else if (f == 14 && wt == 2) abort = r.str();
            else if (f == 15 && wt == 2) { R c = r.sub(); while (c.more()) { long t = c.varint(); if ((t >>> 3) == 1 && (t & 7) == 2) causes.add(c.str()); else c.skip((int) (t & 7)); } }
            else if (f == 16 && wt == 2) threads.add(r.sub());
            else if (f >= 17) break; // memory maps, logs, fds: not needed (and maybe cut off)
            else r.skip(wt);
        }
        StringBuilder out = new StringBuilder();
        if (!cmd.isEmpty()) out.append("process ").append(cmd).append('\n');
        if (!sig.isEmpty()) out.append(sig).append('\n');
        if (!abort.isEmpty()) out.append("abort: ").append(abort).append('\n');
        for (String c : causes) out.append("cause: ").append(c).append('\n');
        String top = "", name = "";
        for (R m : threads) {
            long key = -1; R th = null;
            while (m.more()) { long t = m.varint(); int f = (int) (t >>> 3), wt = (int) (t & 7); if (f == 1 && wt == 0) key = m.varint(); else if (f == 2 && wt == 2) th = m.sub(); else m.skip(wt); }
            if (th == null || (key != tid && tid != -1)) continue;
            StringBuilder frames = new StringBuilder();
            int n = 0;
            while (th.more()) {
                long t = th.varint(); int f = (int) (t >>> 3), wt = (int) (t & 7);
                if (f == 2 && wt == 2) name = th.str();
                else if (f == 4 && wt == 2) {
                    String fr = frame(th.sub(), n);
                    if (n < 32) frames.append(fr).append('\n');
                    if (top.isEmpty() || (top.startsWith("[") && n < 8)) top = topOf(fr);
                    n++;
                } else if (f == 7 && wt == 2) frames.append("note: ").append(th.str()).append('\n');
                else th.skip(wt);
            }
            out.append("thread ").append(name).append(" (").append(key).append(")\n").append(frames);
            break;
        }
        String summary = (sig.isEmpty() ? "native crash" : sig.replaceAll(" fault addr.*", "").replaceAll(" \\(\\d+\\)", ""))
            + (name.isEmpty() ? "" : " in " + name) + (top.isEmpty() ? "" : " at " + top);
        if (summary.length() > 200) summary = summary.substring(0, 200);
        String text = out.toString();
        if (text.length() > 8000) text = text.substring(0, 8000);
        return new String[] { summary, text };
    }

    private static String signal(R s) {
        long num = 0, code = 0, addr = 0; String name = "", codeName = ""; boolean hasAddr = false;
        while (s.more()) {
            long t = s.varint(); int f = (int) (t >>> 3), wt = (int) (t & 7);
            if (f == 1 && wt == 0) num = s.varint();
            else if (f == 2 && wt == 2) name = s.str();
            else if (f == 3 && wt == 0) code = s.varint();
            else if (f == 4 && wt == 2) codeName = s.str();
            else if (f == 8 && wt == 0) hasAddr = s.varint() != 0;
            else if (f == 9 && wt == 0) addr = s.varint();
            else s.skip(wt);
        }
        return name + " (" + num + ") " + codeName + " (" + code + ")" + (hasAddr ? " fault addr 0x" + Long.toHexString(addr) : "");
    }

    private static String frame(R f, int n) {
        long pc = 0, off = 0; String fn = "", file = "";
        while (f.more()) {
            long t = f.varint(); int k = (int) (t >>> 3), wt = (int) (t & 7);
            if (k == 1 && wt == 0) pc = f.varint();
            else if (k == 4 && wt == 2) fn = f.str();
            else if (k == 5 && wt == 0) off = f.varint();
            else if (k == 6 && wt == 2) file = f.str();
            else f.skip(wt);
        }
        return String.format("#%02d pc %08x %s%s", n, pc, file, fn.isEmpty() ? "" : " (" + fn + "+" + off + ")");
    }

    /** "libfoo.so (func)" of a frame line, for grouping the issue by where it crashed. */
    private static String topOf(String fr) {
        int i = fr.indexOf(' ', fr.indexOf("pc ") + 3);
        String s = i < 0 ? fr : fr.substring(i + 1);
        int slash = s.lastIndexOf('/', s.indexOf(' ') < 0 ? s.length() - 1 : s.indexOf(' '));
        s = slash >= 0 ? s.substring(slash + 1) : s;
        int plus = s.lastIndexOf('+');
        return plus > 0 ? s.substring(0, plus) + ")" : s;
    }
}
