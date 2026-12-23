package com.brandyco.ayahstudio;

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
}
