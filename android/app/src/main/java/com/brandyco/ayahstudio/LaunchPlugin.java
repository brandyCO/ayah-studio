package com.brandyco.ayahstudio;

import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;

/** The web app says its first screen is drawn (src/ui/opening.ts): the native splash may leave (AppActivity); the
 *  answer comes once the opening has gone, which is when the app's start-up work may begin. */
@CapacitorPlugin(name = "Launch")
public class LaunchPlugin extends Plugin {
    @PluginMethod
    public void ready(PluginCall call) {
        AppActivity.firstScreen();
        // Answered once the opening has left the screen, so the start-up work after it never competes with it.
        AppActivity.onOpeningGone(call::resolve);
    }
}
