// Quiet moments (Marwan 2026-11-24, Tecno: "fighting for the phone"): background work that holds the main thread
// (building screens ahead, a sync round's merging, a Ranks refresh) waits while a sheet, a moment or the onboarding
// is on screen, and for 1.5 s after a touch, so pop-ins, closes, swipes and taps keep the phone to themselves.
let lastInput = 0;
const taps: number[] = []; // the last few touches (whenStill: someone reading steadily)
let kitSheets = 0; // the phone's own sheets open (kit.ts `kit-sheets`)
if (typeof window !== 'undefined') {
  // 'scroll' too: a fling keeps the page moving after the finger lifts, and a screen built then would stall it.
  for (const ev of ['pointerdown', 'keydown', 'wheel', 'touchmove', 'scroll'] as const) {
    addEventListener(ev, () => { lastInput = performance.now(); }, { capture: true, passive: true });
  }
  addEventListener('pointerdown', () => { taps.push(performance.now()); if (taps.length > 6) taps.shift(); }, { capture: true, passive: true });
  // A new screen or tab and a phone sheet opening or closing (kit.ts) are the person busy too.
  addEventListener('hashchange', () => { lastInput = performance.now(); });
  addEventListener('kit-sheets', (e) => { kitSheets = (e as CustomEvent<number>).detail || 0; lastInput = performance.now(); });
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
/** A reward moment is on screen now. */
export const momentNow = () => moments > 0;
/** How many reward moments hold the page now (one holder can leave itself out). */
export const momentsHeld = () => moments;
/** One of the phone's own sheets is open (kit.ts `kit-sheets`). */
export const sheetNow = () => kitSheets > 0;
/** Resolves at once, or once the reward moment on screen has ended (at most `maxWait` ms later). */
export function afterMoment(maxWait = 20000): Promise<void> {
  if (!moments) return Promise.resolve();
  return new Promise((r) => { waiters.push(r); setTimeout(r, maxWait); });
}

// Moments nobody asked for (a friend streak's power-up, the comeback welcome, the dawn, the week's gift calendar; QA
// gate 2026-12-07: a power-up burst over the reader while the person was turning pages): they wait until the person has
// left the screen alone for a few seconds and nothing is open, never landing on a tap, a swipe or a fling.
const OPEN = 'dialog[open], .cel, .ul, .rw, .gd, .fd-moment';
let granted = -Infinity;
/** Resolves true once there was no touch for `still` ms and nothing is open, false if that never came within `maxWait`
 *  ms or the app went to the background (the moment is offered again on the next return). */
export function whenStill(still = 3500, maxWait = 180_000): Promise<boolean> {
  const start = performance.now();
  return new Promise((r) => {
    const tick = async () => {
      if (document.hidden) { r(false); return; }
      const now = performance.now();
      // Touches on the phone's own screens, tab bar, sheets and mushaf never reach the page: the phone counts them
      // (QA gate 2026-12-07: a friend streak came up on a tab tap, a league moment over a sheet opening).
      const nat = await phoneTouches();
      // One at a time: a moment let through counts as a touch for the others, so two waiting never open together
      // (QA gate 2026-12-07: the gift calendar and the Ramadan teaser stacked).
      const quiet = Math.min(now - lastInput, now - granted, nat ? nat.ms : Infinity);
      // Someone reading steadily (3 touches in the last 30 s) or an app just opened gets a longer pause first: taps a
      // few seconds apart are still one person busy with the page (QA gate 2026-12-07: taps 3.2-3.8 s apart).
      const busy = Math.max(taps.filter((t) => now - t < 30_000).length, nat?.n ?? 0) >= 3 || now < 60_000 || (nat?.up ?? 1e9) < 60_000;
      const need = busy ? Math.max(still, 9000) : still;
      if (quiet >= need && !kitSheets && !moments && !document.querySelector(OPEN)) { granted = performance.now(); r(true); return; }
      if (now - start > maxWait) { r(false); return; }
      setTimeout(() => void tick(), Math.max(400, need - quiet));
    };
    void tick();
  });
}
type Touches = { ms: number; n: number; up: number };
let phone: { still(): Promise<Touches> } | null | undefined;
/** The phone's last touch (ms ago), touches in the last 30 s and ms since the app started; null on the web. */
async function phoneTouches(): Promise<Touches | null> {
  if (phone === undefined) {
    const cap = (globalThis as { Capacitor?: { isNativePlatform?(): boolean; isPluginAvailable?(n: string): boolean } }).Capacitor;
    phone = cap?.isNativePlatform?.() && cap.isPluginAvailable?.('Moment') ? (await import('./native/moment')).momentPlugin : null;
  }
  if (!phone) return null;
  try { const t = await phone.still(); return t && t.ms >= 0 ? t : null; } catch { return null; }
}
