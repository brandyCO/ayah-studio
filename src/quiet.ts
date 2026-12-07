// Quiet moments (Marwan 2026-11-24, Tecno: "fighting for the phone"): background work that holds the main thread
// (building screens ahead, a sync round's merging, a Ranks refresh) waits while a sheet, a moment or the onboarding
// is on screen, and for 1.5 s after a touch, so pop-ins, closes, swipes and taps keep the phone to themselves.
let lastInput = 0;
const taps: number[] = []; // the last few touches (whenStill: someone reading steadily)
if (typeof window !== 'undefined') {
  // 'scroll' too: a fling keeps the page moving after the finger lifts, and a screen built then would stall it.
  for (const ev of ['pointerdown', 'keydown', 'wheel', 'touchmove', 'scroll'] as const) {
    addEventListener(ev, () => { lastInput = performance.now(); }, { capture: true, passive: true });
  }
  addEventListener('pointerdown', () => { taps.push(performance.now()); if (taps.length > 6) taps.shift(); }, { capture: true, passive: true });
}
/** True while something is animating in front of the person or they touched the screen in the last 1.5 s. */
export const busyNow = () => performance.now() - lastInput < 1500 || !!document.querySelector('dialog[open], .cel, .ul, .rw');

/** Runs `fn` after `ms` at the next idle, quiet moment; `maxWait` (ms) runs it anyway after that long. */
export function whenQuiet(fn: () => void, ms = 0, maxWait = Infinity) {
  const start = performance.now();
  const tryIt = () => (busyNow() && performance.now() - start < maxWait ? setTimeout(tryIt, 1500) : fn());
  setTimeout(() => ('requestIdleCallback' in window ? requestIdleCallback(tryIt, { timeout: 4000 }) : tryIt()), ms);
}

// Reward moments (a chest opening, a streak, a level up, a gift…; juice.ts `holdPage()`): for those few seconds the
// phone is the moment's alone, so background downloads that pass files through the app's native bridge (the mushaf's
// page fonts, translations, hadith lists) wait, and go on once it has faded out. Onboarding and the guide are not
// moments: downloads run on behind them (Marwan 2026-12-02: they buy the time to download).
let moments = 0;
let waiters: (() => void)[] = [];
/** juice.ts: a moment started (`true`) or ended. */
export function holdMoment(on: boolean) {
  moments = Math.max(0, moments + (on ? 1 : -1));
  if (!moments && waiters.length) setTimeout(() => { if (moments) return; const w = waiters; waiters = []; w.forEach((f) => f()); }, 500);
}
/** Resolves at once, or once the reward moment on screen has ended (at most `maxWait` ms later). */
export function afterMoment(maxWait = 20000): Promise<void> {
  if (!moments) return Promise.resolve();
  return new Promise((r) => { waiters.push(r); setTimeout(r, maxWait); });
}

// Moments nobody asked for (a friend streak's power-up, the comeback welcome, the dawn, the week's gift calendar; QA
// gate 2026-12-07: a power-up burst over the reader while the person was turning pages): they wait until the person has
// left the screen alone for a few seconds and nothing is open, never landing on a tap, a swipe or a fling.
const OPEN = 'dialog[open], .cel, .ul, .rw, .gd, .fd-moment';
/** Resolves true once there was no touch for `still` ms and nothing is open, false if that never came within `maxWait`
 *  ms or the app went to the background (the moment is offered again on the next return). */
export function whenStill(still = 3500, maxWait = 180_000): Promise<boolean> {
  const start = performance.now();
  return new Promise((r) => {
    const tick = () => {
      if (document.hidden) { r(false); return; }
      const now = performance.now(), quiet = now - lastInput;
      // Someone reading steadily (3 touches in the last 30 s) or an app just opened gets a longer pause first: taps a
      // few seconds apart are still one person busy with the page (QA gate 2026-12-07: taps 3.2-3.8 s apart).
      const busy = taps.filter((t) => now - t < 30_000).length >= 3 || now < 60_000;
      const need = busy ? Math.max(still, 9000) : still;
      if (quiet >= need && !document.querySelector(OPEN)) { r(true); return; }
      if (now - start > maxWait) { r(false); return; }
      setTimeout(tick, Math.max(400, need - quiet));
    };
    tick();
  });
}
