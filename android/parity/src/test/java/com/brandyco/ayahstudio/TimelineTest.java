package com.brandyco.ayahstudio;

import android.graphics.Bitmap;
import android.graphics.Canvas;
import org.json.JSONArray;
import org.json.JSONObject;
import org.junit.Test;
import org.junit.runner.RunWith;
import org.robolectric.RobolectricTestRunner;
import org.robolectric.RuntimeEnvironment;
import org.robolectric.annotation.Config;
import org.robolectric.annotation.GraphicsMode;
import java.io.File;
import java.io.FileOutputStream;
import java.nio.file.Files;

@RunWith(RobolectricTestRunner.class)
@Config(sdk = 34, qualifiers = "xhdpi")
@GraphicsMode(GraphicsMode.Mode.NATIVE)
public class TimelineTest {
    @Test public void timeline() throws Exception {
        File dir = new File(System.getProperty("studio.case"));
        JSONObject d = new JSONObject(new String(Files.readAllBytes(new File(dir, "dump.json").toPath()), "UTF-8"));
        StudioTimeline v = new StudioTimeline(RuntimeEnvironment.getApplication());
        int w = 780, h = 400;
        v.measure(android.view.View.MeasureSpec.makeMeasureSpec(w, android.view.View.MeasureSpec.EXACTLY), android.view.View.MeasureSpec.makeMeasureSpec(h, android.view.View.MeasureSpec.EXACTLY));
        v.layout(0, 0, w, h);
        byte[] raw = android.util.Base64.decode(d.getString("peaks"), android.util.Base64.DEFAULT);
        java.nio.FloatBuffer fb = java.nio.ByteBuffer.wrap(raw).order(java.nio.ByteOrder.LITTLE_ENDIAN).asFloatBuffer();
        float[] pk = new float[fb.remaining()]; fb.get(pk);
        v.setPeaks(pk, (float) d.getDouble("rate"));
        JSONArray vw = d.getJSONArray("view");
        v.setView((float) vw.getDouble(0), (float) vw.getDouble(1), (float) vw.getDouble(2));
        v.setSpec(d.getJSONObject("spec"));
        Bitmap b = Bitmap.createBitmap(w, h, Bitmap.Config.ARGB_8888);
        Canvas c = new Canvas(b);
        c.drawColor(0xff000000);
        v.draw(c);
        try (FileOutputStream o = new FileOutputStream(new File(dir, "native.png"))) { b.compress(Bitmap.CompressFormat.PNG, 100, o); }
    }
}
