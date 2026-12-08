package com.brandyco.ayahstudio;

import android.view.View;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;

/** The page's feels (src/haptics.ts) as the phone's own system haptics (Haptics.java). */
@CapacitorPlugin(name = "Haptic")
public class HapticPlugin extends Plugin {
    @Override public void load() { Haptics.load(getContext()); }

    @PluginMethod
    public void feel(PluginCall call) {
        final String k = call.getString("k", "tap");
        getActivity().runOnUiThread(() -> {
            View v = getBridge() == null ? null : getBridge().getWebView();
            Haptics.feel(v != null ? v : getActivity().getWindow().getDecorView(), k);
        });
        call.resolve();
    }

    /** The in-app switch: the kit's tap ticks, the moments and the tasbih widget follow it too. */
    @PluginMethod
    public void set(PluginCall call) {
        Haptics.set(getContext(), call.getBoolean("on", true));
        call.resolve();
    }
}
