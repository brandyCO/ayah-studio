package com.brandyco.ayahstudio;

import android.view.animation.AnimationUtils;

/**
 * The clock the native stage (characters, sparks, flames) and the moments play on: the phone's frame time. The QA
 * recorder can hold it and move it on frame by frame (Stage.clock, debuggable builds only), so a moment and the
 * characters over it are recorded on a slow emulator exactly as a phone plays them live.
 */
final class StageClock {
    /** held by the recorder: every frame is drawn at {@link #t} until it is moved on */
    static volatile boolean held;
    /** the held time, ms on the stage's clock (AnimationUtils) */
    static volatile double t;
    /** the moments' clock less the stage's, when the hold began (they count from different starts) */
    static volatile double momentOff;

    private StageClock() {}

    /** the stage's time now, ms */
    static long ms() { return held ? (long) Math.floor(t) : AnimationUtils.currentAnimationTimeMillis(); }

    /** holds the clock at this moment */
    static void hold() {
        if (held) return;
        long now = AnimationUtils.currentAnimationTimeMillis();
        momentOff = MomentView.liveClock() - now;
        t = now;
        held = true;
    }
}
