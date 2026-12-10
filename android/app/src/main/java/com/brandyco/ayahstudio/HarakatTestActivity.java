package com.brandyco.ayahstudio;

import ai.onnxruntime.OnnxTensor;
import ai.onnxruntime.OrtEnvironment;
import ai.onnxruntime.OrtSession;
import android.Manifest;
import android.app.Activity;
import android.content.pm.PackageManager;
import android.graphics.Color;
import android.graphics.Typeface;
import android.graphics.drawable.GradientDrawable;
import android.media.AudioFormat;
import android.media.AudioRecord;
import android.media.MediaCodec;
import android.media.MediaExtractor;
import android.media.MediaFormat;
import android.media.MediaRecorder;
import android.os.Bundle;
import android.os.Handler;
import android.os.Looper;
import android.os.Process;
import android.os.SystemClock;
import android.text.InputType;
import android.text.SpannableStringBuilder;
import android.text.Spanned;
import android.text.style.ForegroundColorSpan;
import android.text.style.UnderlineSpan;
import android.util.Log;
import android.util.TypedValue;
import android.view.Gravity;
import android.view.View;
import android.view.ViewGroup;
import android.widget.Button;
import android.widget.EditText;
import android.widget.LinearLayout;
import android.widget.ProgressBar;
import android.widget.ScrollView;
import android.widget.TextView;
import java.io.BufferedReader;
import java.io.ByteArrayOutputStream;
import java.io.File;
import java.io.FileInputStream;
import java.io.FileOutputStream;
import java.io.InputStream;
import java.io.InputStreamReader;
import java.io.RandomAccessFile;
import java.net.HttpURLConnection;
import java.net.URL;
import java.nio.ByteBuffer;
import java.nio.ByteOrder;
import java.nio.FloatBuffer;
import java.nio.ShortBuffer;
import java.nio.charset.StandardCharsets;
import java.util.ArrayList;
import java.util.Collections;
import java.util.HashMap;
import java.util.List;
import java.util.Locale;
import java.util.Map;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;

/**
 * Test-only screen (Marwan's personal test APK, 10 Dec 2026): checks a recitation on the phone, with no server.
 * The full (fp32, unquantised) Quran model rabah2026/wav2vec2-large-xlsr-53-arabic-quran-v_final (Apache-2.0),
 * exported to ONNX, is downloaded once (~1.26 GB) and run with ONNX Runtime on the phone's processor. It writes
 * what it heard WITH harakat; each word is then compared with the ayah: green = right, orange = right letters
 * but wrong harakat (the wrong letter is underlined), red = wrong or missed word.
 * Opened from its own launcher icon "Harakat test"; nothing in the app itself changes.
 */
public class HarakatTestActivity extends Activity {
    static final String TAG = "HarakatTest";
    static final String BASE = "https://github.com/brandyCO/automater/releases/download/harakat-model-v1/";
    static final int SR = 16000, MAX_SEC = 30;
    // vocab.json of the model, by id (0-5 are pad, <s>, </s>, unk, word break, '-')
    static final String[] VOCAB = new String[56];
    static {
        String letters = "ءآأؤإئابةتثجحخدذرزسشصضطظعغـفقكلمنهوىيًٌٍَُِّْ";
        for (int i = 0; i < letters.length(); i++) VOCAB[6 + i] = String.valueOf(letters.charAt(i));
        VOCAB[51] = "ٱ"; VOCAB[52] = "ٰ"; VOCAB[53] = "ٓ"; VOCAB[54] = "ۥ"; VOCAB[55] = "ۦ";
        VOCAB[4] = " ";
    }
    static final int BG = 0xFF131F24, CARD = 0xFF202F36, EDGE = 0xFF37464F, TEXT = 0xFFF1F7FB, DIM = 0xFF8FA3AD;
    static final int GREEN = 0xFF58CC02, ORANGE = 0xFFFF9600, RED = 0xFFFF4B4B, BLUE = 0xFF1CB0F6;

    final Handler ui = new Handler(Looper.getMainLooper());
    final ExecutorService work = Executors.newSingleThreadExecutor(r -> {
        Thread t = new Thread(() -> { Process.setThreadPriority(Process.THREAD_PRIORITY_BACKGROUND); r.run(); }, "harakat");
        return t;
    });
    TextView status, ayahView, result, heardView;
    EditText surahIn, ayahIn;
    Button dlBtn, recBtn, sampleBtn;
    ProgressBar bar;
    Map<String, String> quran;
    OrtEnvironment env;
    OrtSession session;
    volatile boolean recording;
    volatile boolean busy;

    File modelFile() { return new File(getFilesDir(), "harakat/model.onnx"); }
    File textFile() { return new File(getFilesDir(), "harakat/quran_text.txt"); }

    @Override protected void onCreate(Bundle b) {
        super.onCreate(b);
        getWindow().setStatusBarColor(BG);
        getWindow().setNavigationBarColor(BG);
        ScrollView sv = new ScrollView(this);
        sv.setBackgroundColor(BG);
        sv.setFitsSystemWindows(true);
        LinearLayout col = new LinearLayout(this);
        col.setOrientation(LinearLayout.VERTICAL);
        int p = dp(18);
        col.setPadding(p, p, p, p);
        sv.addView(col);

        col.addView(text("Harakat test", 26, TEXT, true));
        col.addView(text("Test build for Marwan only. Recite an ayah: the phone itself listens (no internet after the "
            + "download, nothing leaves the phone) and shows which words and harakat were wrong.", 14, DIM, false));

        LinearLayout pick = row();
        pick.addView(text("Surah", 15, DIM, false));
        surahIn = num("1"); pick.addView(surahIn);
        pick.addView(text("Ayah", 15, DIM, false));
        ayahIn = num("2"); pick.addView(ayahIn);
        Button prev = button("‹", CARD), next = button("›", CARD);
        prev.setOnClickListener(v -> step(-1)); next.setOnClickListener(v -> step(1));
        pick.addView(prev); pick.addView(next);
        col.addView(pick);

        ayahView = text("", 26, TEXT, false);
        ayahView.setGravity(Gravity.CENTER);
        ayahView.setLineSpacing(dp(8), 1f);
        ayahView.setBackground(round(CARD, EDGE));
        ayahView.setPadding(p, p, p, p);
        col.addView(ayahView, lp(dp(12)));

        bar = new ProgressBar(this, null, android.R.attr.progressBarStyleHorizontal);
        bar.setMax(1000);
        bar.setVisibility(View.GONE);
        col.addView(bar, lp(dp(12)));
        status = text("", 14, DIM, false);
        col.addView(status, lp(dp(6)));

        dlBtn = button("Download the full model (1.26 GB, once)", BLUE);
        dlBtn.setOnClickListener(v -> download(null));
        col.addView(dlBtn, lp(dp(12)));
        recBtn = button("●  Recite", GREEN);
        recBtn.setOnClickListener(v -> toggleRecord());
        col.addView(recBtn, lp(dp(12)));
        sampleBtn = button("Try with Alafasy's recitation of this ayah", CARD);
        sampleBtn.setOnClickListener(v -> runSample());
        col.addView(sampleBtn, lp(dp(10)));

        result = text("", 26, TEXT, false);
        result.setGravity(Gravity.CENTER);
        result.setLineSpacing(dp(8), 1f);
        col.addView(result, lp(dp(18)));
        heardView = text("", 14, DIM, false);
        col.addView(heardView, lp(dp(8)));
        col.addView(text("Green = right.  Orange = right word, wrong harakat (wrong letter underlined).  "
            + "Red = wrong or missed word.  Where you stop (end of the ayah or a pause), the last haraka of that word is not judged (waqf).",
            12, DIM, false), lp(dp(16)));
        setContentView(sv);

        refreshButtons();
        if (textFile().exists()) loadText();
        String auto = getIntent().getStringExtra("auto");
        if (auto != null) { // emulator check: am start -n …/.HarakatTestActivity --es auto sample --es ref 1:2
            String ref = getIntent().getStringExtra("ref");
            if (ref != null && ref.contains(":")) { surahIn.setText(ref.split(":")[0]); ayahIn.setText(ref.split(":")[1]); }
            String url = getIntent().getStringExtra("base");
            if (modelFile().exists() && textFile().exists()) runSample(); else download(() -> runSample());
        }
    }

    // ---------- download ----------
    void download(Runnable then) {
        if (busy) return;
        busy = true; refreshButtons();
        bar.setVisibility(View.VISIBLE);
        String base = getIntent().getStringExtra("base") != null ? getIntent().getStringExtra("base") : BASE;
        work.execute(() -> {
            try {
                fetch(base + "quran_text.txt", textFile(), "Quran text");
                fetch(base + "model.onnx", modelFile(), "Model");
                ui.post(() -> { loadText(); say("Downloaded. Pick an ayah and tap Recite."); });
                if (then != null) ui.post(() -> { busy = false; then.run(); });
            } catch (Exception e) {
                Log.e(TAG, "download", e);
                ui.post(() -> say("Download stopped: " + e.getMessage() + ". Tap again to continue where it stopped."));
            } finally {
                ui.post(() -> { busy = false; bar.setVisibility(View.GONE); refreshButtons(); });
            }
        });
    }

    void fetch(String url, File dest, String what) throws Exception {
        if (dest.exists()) return;
        dest.getParentFile().mkdirs();
        File part = new File(dest.getPath() + ".part");
        long have = part.exists() ? part.length() : 0;
        HttpURLConnection c = (HttpURLConnection) new URL(url).openConnection();
        c.setInstanceFollowRedirects(true);
        c.setConnectTimeout(20000); c.setReadTimeout(60000);
        if (have > 0) c.setRequestProperty("Range", "bytes=" + have + "-");
        int code = c.getResponseCode();
        if (code == 416) { part.renameTo(dest); return; }
        if (code != 200 && code != 206) throw new Exception("HTTP " + code);
        if (code == 200) have = 0;
        long total = have + c.getContentLengthLong();
        try (InputStream in = c.getInputStream(); RandomAccessFile out = new RandomAccessFile(part, "rw")) {
            out.setLength(have); out.seek(have);
            byte[] buf = new byte[1 << 16];
            long done = have, lastUi = 0;
            int n;
            while ((n = in.read(buf)) > 0) {
                out.write(buf, 0, n); done += n;
                long now = SystemClock.uptimeMillis();
                if (now - lastUi > 250) {
                    lastUi = now;
                    final long d = done;
                    ui.post(() -> {
                        bar.setProgress((int) (1000 * d / Math.max(1, total)));
                        say(String.format(Locale.US, "Downloading %s: %d of %d MB", what, d >> 20, total >> 20));
                    });
                }
            }
        } finally { c.disconnect(); }
        if (!part.renameTo(dest)) throw new Exception("could not save");
    }

    void loadText() {
        quran = new HashMap<>();
        try (BufferedReader r = new BufferedReader(new InputStreamReader(new FileInputStream(textFile()), StandardCharsets.UTF_8))) {
            String l;
            while ((l = r.readLine()) != null) {
                String[] f = l.split("\\|", 3);
                if (f.length == 3) quran.put(f[0] + ":" + f[1], f[2].trim());
            }
        } catch (Exception e) { Log.e(TAG, "text", e); }
        showAyah();
    }

    // ---------- ayah choice ----------
    String key() { return surahIn.getText().toString().trim() + ":" + ayahIn.getText().toString().trim(); }

    void step(int d) {
        int s = parse(surahIn), a = parse(ayahIn) + d;
        if (quran != null && !quran.containsKey(s + ":" + a)) {
            if (d > 0) { s = Math.min(114, s + 1); a = 1; }
            else if (s > 1) { s--; a = 1; while (quran.containsKey(s + ":" + (a + 1))) a++; } else a = 1;
        }
        surahIn.setText(String.valueOf(s)); ayahIn.setText(String.valueOf(Math.max(1, a)));
        showAyah();
    }

    void showAyah() {
        result.setText(""); heardView.setText("");
        String t = quran == null ? null : quran.get(key());
        ayahView.setText(t != null ? t : (quran == null ? "The ayah text comes with the model download." : "No such ayah."));
    }

    // ---------- recording ----------
    void toggleRecord() {
        if (recording) { recording = false; return; }
        if (busy || !ready()) return;
        if (checkSelfPermission(Manifest.permission.RECORD_AUDIO) != PackageManager.PERMISSION_GRANTED) {
            requestPermissions(new String[]{Manifest.permission.RECORD_AUDIO}, 7);
            return;
        }
        String ref = quran.get(key());
        if (ref == null) { say("Pick an ayah first."); return; }
        recording = true; busy = true; refreshButtons();
        recBtn.setEnabled(true);
        recBtn.setText("■  Stop");
        result.setText(""); heardView.setText("");
        work.execute(() -> {
            int min = AudioRecord.getMinBufferSize(SR, AudioFormat.CHANNEL_IN_MONO, AudioFormat.ENCODING_PCM_16BIT);
            AudioRecord rec = new AudioRecord(MediaRecorder.AudioSource.VOICE_RECOGNITION, SR,
                AudioFormat.CHANNEL_IN_MONO, AudioFormat.ENCODING_PCM_16BIT, Math.max(min, SR));
            short[] all = new short[SR * MAX_SEC];
            int n = 0;
            short[] buf = new short[SR / 10];
            rec.startRecording();
            long lastUi = 0;
            while (recording && n < all.length) {
                int r = rec.read(buf, 0, Math.min(buf.length, all.length - n));
                if (r <= 0) break;
                System.arraycopy(buf, 0, all, n, r); n += r;
                long now = SystemClock.uptimeMillis();
                if (now - lastUi > 200) {
                    lastUi = now;
                    int peak = 0;
                    for (int i = 0; i < r; i++) peak = Math.max(peak, Math.abs(buf[i]));
                    final int secs = n / SR, lvl = Math.min(10, peak / 2500);
                    ui.post(() -> say("Listening… " + secs + " s  " + "▮▮▮▮▮▮▮▮▮▮".substring(0, lvl) + "  (tap Stop when you finish, " + MAX_SEC + " s max)"));
                }
            }
            rec.stop(); rec.release();
            recording = false;
            float[] w = new float[n];
            for (int i = 0; i < n; i++) w[i] = all[i] / 32768f;
            ui.post(() -> recBtn.setText("●  Recite"));
            check(w, ref);
        });
    }

    @Override public void onRequestPermissionsResult(int rc, String[] p, int[] g) {
        if (rc == 7 && g.length > 0 && g[0] == PackageManager.PERMISSION_GRANTED) toggleRecord();
        else say("The microphone is needed to hear your recitation.");
    }

    // ---------- reciter sample ----------
    void runSample() {
        if (busy || !ready()) return;
        String ref = quran.get(key());
        if (ref == null) { say("Pick an ayah first."); return; }
        busy = true; refreshButtons();
        result.setText(""); heardView.setText("");
        String[] k = key().split(":");
        String file = String.format(Locale.US, "%03d%03d.mp3", parse(k[0]), parse(k[1]));
        work.execute(() -> {
            try {
                post("Getting Alafasy's recitation…");
                File mp3 = new File(getCacheDir(), file);
                if (!mp3.exists()) fetch("https://everyayah.com/data/Alafasy_128kbps/" + file, mp3, "recitation");
                float[] w = decode(mp3.getPath());
                check(w, ref);
            } catch (Exception e) {
                Log.e(TAG, "sample", e);
                post("Could not get the recitation: " + e.getMessage());
                ui.post(() -> { busy = false; refreshButtons(); });
            }
        });
    }

    /** mp3 → mono 16 kHz floats. */
    static float[] decode(String path) throws Exception {
        MediaExtractor ex = new MediaExtractor();
        ex.setDataSource(path);
        MediaFormat f = ex.getTrackFormat(0);
        ex.selectTrack(0);
        int rate = f.getInteger(MediaFormat.KEY_SAMPLE_RATE), ch = f.getInteger(MediaFormat.KEY_CHANNEL_COUNT);
        MediaCodec dec = MediaCodec.createDecoderByType(f.getString(MediaFormat.KEY_MIME));
        dec.configure(f, null, null, 0);
        dec.start();
        ByteArrayOutputStream pcm = new ByteArrayOutputStream();
        MediaCodec.BufferInfo info = new MediaCodec.BufferInfo();
        boolean inDone = false, outDone = false;
        while (!outDone) {
            if (!inDone) {
                int i = dec.dequeueInputBuffer(10000);
                if (i >= 0) {
                    int sz = ex.readSampleData(dec.getInputBuffer(i), 0);
                    if (sz < 0) { dec.queueInputBuffer(i, 0, 0, 0, MediaCodec.BUFFER_FLAG_END_OF_STREAM); inDone = true; }
                    else { dec.queueInputBuffer(i, 0, sz, ex.getSampleTime(), 0); ex.advance(); }
                }
            }
            int o = dec.dequeueOutputBuffer(info, 10000);
            if (o >= 0) {
                ByteBuffer bb = dec.getOutputBuffer(o);
                byte[] chunk = new byte[info.size];
                bb.position(info.offset); bb.get(chunk);
                pcm.write(chunk, 0, chunk.length);
                dec.releaseOutputBuffer(o, false);
                if ((info.flags & MediaCodec.BUFFER_FLAG_END_OF_STREAM) != 0) outDone = true;
            } else if (o == MediaCodec.INFO_OUTPUT_FORMAT_CHANGED) {
                MediaFormat of = dec.getOutputFormat();
                rate = of.getInteger(MediaFormat.KEY_SAMPLE_RATE); ch = of.getInteger(MediaFormat.KEY_CHANNEL_COUNT);
            }
        }
        dec.stop(); dec.release(); ex.release();
        ShortBuffer sb = ByteBuffer.wrap(pcm.toByteArray()).order(ByteOrder.LITTLE_ENDIAN).asShortBuffer();
        int frames = sb.remaining() / ch;
        float[] mono = new float[frames];
        for (int i = 0; i < frames; i++) {
            float s = 0;
            for (int c = 0; c < ch; c++) s += sb.get(i * ch + c);
            mono[i] = s / ch / 32768f;
        }
        if (rate == SR) return mono;
        int n = (int) ((long) frames * SR / rate);
        float[] out = new float[n];
        double r = (double) rate / SR;
        for (int i = 0; i < n; i++) {
            double x = i * r; int a = (int) x; double t = x - a;
            out[i] = (float) (mono[Math.min(a, frames - 1)] * (1 - t) + mono[Math.min(a + 1, frames - 1)] * t);
        }
        return out;
    }

    // ---------- model ----------
    void check(float[] w, String ref) {
        try {
            if (w.length < SR / 2) { post("That was too short. Tap Recite and say the whole ayah."); return; }
            long t0 = SystemClock.uptimeMillis();
            if (session == null) {
                post("Loading the model (first time only)…");
                env = OrtEnvironment.getEnvironment();
                OrtSession.SessionOptions o = new OrtSession.SessionOptions();
                o.setIntraOpNumThreads(Math.max(1, Math.min(4, Runtime.getRuntime().availableProcessors() - 1)));
                o.setOptimizationLevel(OrtSession.SessionOptions.OptLevel.ALL_OPT);
                session = env.createSession(modelFile().getPath(), o);
            }
            long t1 = SystemClock.uptimeMillis();
            double mean = 0, var = 0;
            for (float v : w) mean += v;
            mean /= w.length;
            for (float v : w) var += (v - mean) * (v - mean);
            float sd = (float) Math.sqrt(var / w.length + 1e-7);
            float[] x = new float[w.length];
            for (int i = 0; i < w.length; i++) x[i] = (float) ((w[i] - mean) / sd);
            post(String.format(Locale.US, "Checking %.1f s of recitation…", w.length / (float) SR));
            String heard;
            java.util.Set<Integer> paused = new java.util.HashSet<>();
            try (OnnxTensor in = OnnxTensor.createTensor(env, FloatBuffer.wrap(x), new long[]{1, x.length});
                 OrtSession.Result r = session.run(Collections.singletonMap("input_values", in))) {
                float[][][] logits = (float[][][]) r.get(0).getValue();
                heard = ctc(logits[0], paused);
            }
            long t2 = SystemClock.uptimeMillis();
            float audio = w.length / (float) SR;
            String timing = String.format(Locale.US, "Model load %.1f s · %.1f s of audio checked in %.1f s (%.2fx real time)",
                (t1 - t0) / 1000f, audio, (t2 - t1) / 1000f, (t2 - t1) / 1000f / audio);
            Log.i(TAG, "heard=" + heard + " | " + timing);
            CharSequence shown = compare(ref, heard, paused);
            ui.post(() -> {
                result.setText(shown);
                heardView.setText("Heard: " + heard);
                say(timing);
            });
        } catch (Throwable e) {
            Log.e(TAG, "check", e);
            post("Check failed: " + e);
        } finally {
            ui.post(() -> { busy = false; refreshButtons(); });
        }
    }

    /** Greedy CTC. paused gets the index of each heard word followed by ≥ 0.35 s with no letter (the reciter
     *  stopped there: waqf, so the word's last haraka is not judged). One frame = 20 ms. */
    static String ctc(float[][] lg, java.util.Set<Integer> paused) {
        StringBuilder s = new StringBuilder();
        int prev = -1, lastLetter = -1, word = -1;
        boolean inWord = false;
        for (int t = 0; t < lg.length; t++) {
            float[] f = lg[t];
            int best = 0;
            for (int i = 1; i < f.length; i++) if (f[i] > f[best]) best = i;
            boolean letter = best > 5 && best < VOCAB.length && VOCAB[best] != null;
            if (letter) {
                if (!inWord) {
                    if (word >= 0 && lastLetter >= 0 && t - lastLetter >= 18) paused.add(word);
                    word++; inWord = true;
                    if (s.length() > 0) s.append(' ');
                }
                if (best != prev) s.append(VOCAB[best]);
                lastLetter = t;
            } else if (best == 4) inWord = false;
            prev = best;
        }
        if (word >= 0) paused.add(word); // the end of the recording
        return s.toString().trim();
    }

    // ---------- comparing ----------
    static boolean isMark(char c) { return (c >= 'ً' && c <= 'ْ') || c == 'ٰ' || c == 'ٓ' || c == 'ۥ' || c == 'ۦ'; }
    static String clean(String w) { return w.replace("ـ", ""); }
    static String skel(String w) {
        StringBuilder b = new StringBuilder();
        for (char c : clean(w).toCharArray()) {
            if (isMark(c)) continue;
            if (c == 'ٱ' || c == 'أ' || c == 'إ' || c == 'آ') c = 'ا';
            b.append(c);
        }
        return b.toString();
    }
    /** letter + its marks, per letter */
    static List<String> clusters(String w) {
        List<String> out = new ArrayList<>();
        for (char c : clean(w).toCharArray()) {
            if (isMark(c) && !out.isEmpty()) out.set(out.size() - 1, out.get(out.size() - 1) + c);
            else out.add(String.valueOf(c));
        }
        return out;
    }
    static String marks(String cl) {
        char[] m = cl.substring(1).toCharArray();
        java.util.Arrays.sort(m);
        return new String(m);
    }
    static double sim(String a, String b) {
        int[][] d = new int[a.length() + 1][b.length() + 1];
        for (int i = 0; i <= a.length(); i++) d[i][0] = i;
        for (int j = 0; j <= b.length(); j++) d[0][j] = j;
        for (int i = 1; i <= a.length(); i++) for (int j = 1; j <= b.length(); j++)
            d[i][j] = Math.min(Math.min(d[i - 1][j], d[i][j - 1]) + 1, d[i - 1][j - 1] + (a.charAt(i - 1) == b.charAt(j - 1) ? 0 : 1));
        return 1 - d[a.length()][b.length()] / (double) Math.max(1, Math.max(a.length(), b.length()));
    }

    static CharSequence compare(String ref, String heard, java.util.Set<Integer> paused) {
        String[] R = ref.trim().split("\\s+"), H = heard.isEmpty() ? new String[0] : heard.split("\\s+");
        int n = R.length, m = H.length;
        double[][] d = new double[n + 1][m + 1];
        for (int i = 0; i <= n; i++) d[i][0] = i;
        for (int j = 0; j <= m; j++) d[0][j] = j;
        for (int i = 1; i <= n; i++) for (int j = 1; j <= m; j++)
            d[i][j] = Math.min(Math.min(d[i - 1][j], d[i][j - 1]) + 1, d[i - 1][j - 1] + (1 - sim(skel(R[i - 1]), skel(H[j - 1]))) * 1.2);
        String[] pair = new String[n];
        int[] pairAt = new int[n];
        List<String> extra = new ArrayList<>();
        int i = n, j = m;
        while (i > 0 || j > 0) {
            if (i > 0 && j > 0 && d[i][j] == d[i - 1][j - 1] + (1 - sim(skel(R[i - 1]), skel(H[j - 1]))) * 1.2) { pair[i - 1] = H[j - 1]; pairAt[i - 1] = j - 1; i--; j--; }
            else if (i > 0 && d[i][j] == d[i - 1][j] + 1) i--;
            else { extra.add(0, H[j - 1]); j--; }
        }
        SpannableStringBuilder out = new SpannableStringBuilder();
        int right = 0, harakat = 0, wrong = 0;
        for (int k = 0; k < n; k++) {
            int start = out.length();
            String r = clean(R[k]), h = pair[k];
            out.append(r);
            int colour;
            if (h == null) { colour = RED; wrong++; }
            else if (!skel(r).equals(skel(h))) { colour = RED; wrong++; }
            else {
                List<String> rc = clusters(r), hc = clusters(h);
                boolean last = k == n - 1 || paused.contains(pairAt[k]), bad = false;
                int off = start;
                for (int q = 0; q < rc.size() && q < hc.size(); q++) {
                    boolean ok = (last && q == rc.size() - 1) || marks(rc.get(q)).equals(marks(hc.get(q)));
                    if (!ok) {
                        bad = true;
                        out.setSpan(new UnderlineSpan(), off, off + rc.get(q).length(), Spanned.SPAN_EXCLUSIVE_EXCLUSIVE);
                        out.setSpan(new ForegroundColorSpan(RED), off, off + rc.get(q).length(), Spanned.SPAN_EXCLUSIVE_EXCLUSIVE);
                    }
                    off += rc.get(q).length();
                }
                colour = bad ? ORANGE : GREEN;
                if (bad) harakat++; else right++;
            }
            out.setSpan(new ForegroundColorSpan(colour), start, out.length(), Spanned.SPAN_INCLUSIVE_EXCLUSIVE);
            if (colour != GREEN && h != null) {
                int s2 = out.length();
                out.append(" (").append(h).append(")");
                out.setSpan(new ForegroundColorSpan(DIM), s2, out.length(), Spanned.SPAN_EXCLUSIVE_EXCLUSIVE);
            }
            out.append(k < n - 1 ? "  " : "");
        }
        SpannableStringBuilder head = new SpannableStringBuilder();
        head.append(String.format(Locale.US, "%d right · %d harakat · %d wrong/missed%s\n", right, harakat, wrong,
            extra.isEmpty() ? "" : " · extra: " + String.join(" ", extra)));
        head.setSpan(new ForegroundColorSpan(DIM), 0, head.length(), Spanned.SPAN_EXCLUSIVE_EXCLUSIVE);
        head.setSpan(new android.text.style.RelativeSizeSpan(0.55f), 0, head.length(), Spanned.SPAN_EXCLUSIVE_EXCLUSIVE);
        Log.i(TAG, String.format(Locale.US, "result right=%d harakat=%d wrong=%d extra=%d", right, harakat, wrong, extra.size()));
        return head.append(out);
    }

    // ---------- small helpers ----------
    boolean ready() { return modelFile().exists() && textFile().exists() && quran != null; }
    void refreshButtons() {
        boolean r = ready();
        dlBtn.setVisibility(r ? View.GONE : View.VISIBLE);
        dlBtn.setEnabled(!busy);
        recBtn.setEnabled(r && (!busy || recording));
        sampleBtn.setEnabled(r && !busy);
        recBtn.setAlpha(recBtn.isEnabled() ? 1f : 0.45f);
        sampleBtn.setAlpha(sampleBtn.isEnabled() ? 1f : 0.45f);
        if (!r && !busy) say("First download the model (Wi-Fi recommended). After that it works offline.");
    }
    void say(String s) { status.setText(s); }
    void post(String s) { ui.post(() -> say(s)); }
    int dp(float v) { return (int) TypedValue.applyDimension(TypedValue.COMPLEX_UNIT_DIP, v, getResources().getDisplayMetrics()); }
    static int parse(EditText e) { return parse(e.getText().toString()); }
    static int parse(String s) { try { return Integer.parseInt(s.trim()); } catch (Exception e) { return 1; } }
    GradientDrawable round(int fill, int stroke) {
        GradientDrawable g = new GradientDrawable();
        g.setColor(fill); g.setCornerRadius(dp(16));
        if (stroke != 0) g.setStroke(dp(2), stroke);
        return g;
    }
    TextView text(String s, float sp, int colour, boolean bold) {
        TextView t = new TextView(this);
        t.setText(s); t.setTextSize(sp); t.setTextColor(colour);
        if (bold) t.setTypeface(Typeface.DEFAULT_BOLD);
        return t;
    }
    Button button(String s, int colour) {
        Button b = new Button(this);
        b.setText(s); b.setAllCaps(false); b.setTextColor(Color.WHITE); b.setTextSize(16);
        b.setTypeface(Typeface.DEFAULT_BOLD);
        b.setBackground(round(colour, colour == CARD ? EDGE : 0));
        b.setMinHeight(dp(52));
        b.setStateListAnimator(null);
        return b;
    }
    EditText num(String v) {
        EditText e = new EditText(this);
        e.setText(v); e.setInputType(InputType.TYPE_CLASS_NUMBER); e.setTextColor(TEXT); e.setTextSize(18);
        e.setGravity(Gravity.CENTER); e.setMinWidth(dp(56));
        e.setBackground(round(CARD, EDGE));
        e.setOnFocusChangeListener((x, has) -> { if (!has) showAyah(); });
        e.setOnEditorActionListener((x, a, ev) -> { showAyah(); return false; });
        LinearLayout.LayoutParams l = new LinearLayout.LayoutParams(ViewGroup.LayoutParams.WRAP_CONTENT, dp(48));
        l.setMargins(dp(8), 0, dp(12), 0);
        e.setLayoutParams(l);
        return e;
    }
    LinearLayout row() {
        LinearLayout r = new LinearLayout(this);
        r.setOrientation(LinearLayout.HORIZONTAL);
        r.setGravity(Gravity.CENTER_VERTICAL);
        r.setPadding(0, dp(16), 0, 0);
        return r;
    }
    LinearLayout.LayoutParams lp(int top) {
        LinearLayout.LayoutParams l = new LinearLayout.LayoutParams(ViewGroup.LayoutParams.MATCH_PARENT, ViewGroup.LayoutParams.WRAP_CONTENT);
        l.topMargin = top;
        return l;
    }

    @Override protected void onDestroy() {
        recording = false;
        work.shutdown();
        super.onDestroy();
    }
}
