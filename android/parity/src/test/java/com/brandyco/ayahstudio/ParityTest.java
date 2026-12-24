package com.brandyco.ayahstudio;

import android.graphics.Bitmap;
import android.graphics.Canvas;
import android.graphics.HardwareRenderer;
import android.graphics.RenderNode;
import android.graphics.RecordingCanvas;
import android.media.Image;
import android.media.ImageReader;
import android.graphics.PixelFormat;
import java.nio.ByteBuffer;
import org.json.JSONObject;
import org.junit.Test;
import org.junit.runner.RunWith;
import org.robolectric.RobolectricTestRunner;
import org.robolectric.annotation.Config;
import org.robolectric.annotation.GraphicsMode;
import java.io.File;
import java.io.FileOutputStream;
import java.nio.file.Files;

@RunWith(RobolectricTestRunner.class)
@Config(sdk = 34)
@GraphicsMode(GraphicsMode.Mode.NATIVE)
public class ParityTest {
    @Test public void frames() throws Exception {
        File dir = new File(System.getProperty("studio.case"));
        JSONObject spec = new JSONObject(new String(Files.readAllBytes(new File(dir, "spec.json").toPath()), "UTF-8"));
        int ow = 720, oh = 1280;
        float k = ow / (float) spec.getDouble("W");
        StudioRender r = new StudioRender(spec, dir, k);
        for (String ts : System.getProperty("studio.times").split(",")) {
            float t = Float.parseFloat(ts);
            Bitmap b;
            if (Boolean.getBoolean("studio.hw")) {
                // As the export draws: a hardware canvas (RenderNode, RenderEffect) onto a surface.
                ImageReader ir = ImageReader.newInstance(ow, oh, PixelFormat.RGBA_8888, 1);
                RenderNode node = new RenderNode("frame");
                node.setPosition(0, 0, ow, oh);
                RecordingCanvas c = node.beginRecording();
                c.scale(k, k);
                r.prepare(t);
                r.frameStart();
                r.draw(c, t, k);
                node.endRecording();
                HardwareRenderer hr = new HardwareRenderer();
                hr.setSurface(ir.getSurface());
                hr.setContentRoot(node);
                hr.createRenderRequest().setWaitForPresent(true).syncAndDraw();
                Image im = ir.acquireNextImage();
                Image.Plane pl = im.getPlanes()[0];
                ByteBuffer buf = pl.getBuffer();
                int rs = pl.getRowStride(), ps = pl.getPixelStride();
                b = Bitmap.createBitmap(rs / ps, oh, Bitmap.Config.ARGB_8888);
                b.copyPixelsFromBuffer(buf);
                b = Bitmap.createBitmap(b, 0, 0, ow, oh);
                im.close(); hr.destroy(); ir.close();
            } else {
                b = Bitmap.createBitmap(ow, oh, Bitmap.Config.ARGB_8888);
                Canvas c = new Canvas(b);
                c.scale(k, k);
                r.prepare(t);
                r.frameStart();
                r.draw(c, t, k);
            }
            try (FileOutputStream o = new FileOutputStream(new File(dir, "nat_" + ts + ".png"))) { b.compress(Bitmap.CompressFormat.PNG, 100, o); }
        }
        r.release();
    }
}
