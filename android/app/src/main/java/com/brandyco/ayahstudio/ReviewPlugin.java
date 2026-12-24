package com.brandyco.ayahstudio;

import android.content.Intent;
import android.net.Uri;
import android.os.Build;
import android.provider.Settings;

import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;
import com.google.android.play.core.review.ReviewInfo;
import com.google.android.play.core.review.ReviewManager;
import com.google.android.play.core.review.ReviewManagerFactory;

/** Google Play's in-app review card (src/ui/review.ts decides when: after a good moment, rarely). Play itself decides
 *  whether the card shows (its own quota), and the result never says whether the person rated, so `shown` only means
 *  the flow ran to its end. */
@CapacitorPlugin(name = "Review")
public class ReviewPlugin extends Plugin {
    @PluginMethod
    public void ask(PluginCall call) {
        if (getActivity() == null) { call.reject("no activity"); return; }
        final ReviewManager rm = ReviewManagerFactory.create(getContext());
        rm.requestReviewFlow().addOnCompleteListener(req -> {
            if (!req.isSuccessful()) { call.reject("no review flow"); return; }
            ReviewInfo info = req.getResult();
            getActivity().runOnUiThread(() -> rm.launchReviewFlow(getActivity(), info).addOnCompleteListener(done -> {
                JSObject r = new JSObject();
                r.put("shown", true);
                call.resolve(r);
            }));
        });
    }

    /** The app's own notification settings (src/ui/nudges.ts): where reminders are turned back on once the phone
     *  stops showing its permission prompt (refused twice on Android 13+). Older phones open the app's details page. */
    @PluginMethod
    public void notifSettings(PluginCall call) {
        try {
            Intent i;
            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
                i = new Intent(Settings.ACTION_APP_NOTIFICATION_SETTINGS);
                i.putExtra(Settings.EXTRA_APP_PACKAGE, getContext().getPackageName());
            } else {
                i = new Intent(Settings.ACTION_APPLICATION_DETAILS_SETTINGS, Uri.fromParts("package", getContext().getPackageName(), null));
            }
            i.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
            getContext().startActivity(i);
            call.resolve();
        } catch (Exception e) {
            call.reject("no settings", e);
        }
    }
}
