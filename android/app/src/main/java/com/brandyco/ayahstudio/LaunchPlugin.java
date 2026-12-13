package com.brandyco.ayahstudio;

import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;

/** The web app says its first screen is drawn (src/ui/opening.ts): the native splash may leave (AppActivity); the
 *  answer comes once the opening has gone, which is when the app's start-up work may begin. */
@CapacitorPlugin(name = "Launch")
public class LaunchPlugin extends Plugin {
    private static boolean told;
    @PluginMethod
    public void ready(PluginCall call) {
        // How long this start took, from the phone starting the app's process to the first screen drawn (the speed
        // budget, perf.ts perfBudget('start')); only the first time in a process (a page rebuilt later is no start).
        long ms = android.os.SystemClock.uptimeMillis() - android.os.Process.getStartUptimeMillis();
        final com.getcapacitor.JSObject r = new com.getcapacitor.JSObject();
        if (!told) { told = true; r.put("startMs", ms); }
        AppActivity.firstScreen();
        // Answered once the opening has left the screen, so the start-up work after it never competes with it.
        AppActivity.onOpeningGone(() -> call.resolve(r));
    }
}
