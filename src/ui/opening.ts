// The opening. Every opening drawn by the web page (a light sweep, then "the character arrives" with ~70 and later
// 8 moving layers) lagged on the owner's phone (2026-11-14): while the app starts, the WebView's GPU is busy drawing
// the first page, so even compositor-only animations stutter. So the app now opens with Android's own splash: the
// launcher icon (the user's character in the ayah marker) on the splash colour, kept on screen until the first page
// is drawn underneath, then leaving with a native animation (the icon swells and fades, the splash fades;
// AppActivity.java). On the web the browser shows the page at once: nothing to play.
import { Capacitor, registerPlugin } from '@capacitor/core';

const Launch = registerPlugin<{ ready(): Promise<{ startMs?: number } | void> }>('Launch');
const wait = (ms: number) => new Promise<void>((r) => setTimeout(r, ms));
const frames = () => new Promise<void>((r) => requestAnimationFrame(() => requestAnimationFrame(() => r())));

/** Tells the app the first screen is up (at most 3.5 s after start), so the native splash leaves. Resolves once
 *  the opening has left the screen, so main.ts can hold the start-up extras until then. */
let goneR: () => void = () => {};
/** Resolves once the launch's own character has left the screen (at once on the web), so a screen's character never
 *  stands beside it (the first screen: Marwan 2026-12-05, "two characters"). */
export const openingGone: Promise<void> = new Promise((r) => { goneR = r; });
export function playOpening(firstScreen: Promise<unknown> = Promise.resolve()): Promise<void> {
  if (!Capacitor.isNativePlatform()) { goneR(); return Promise.resolve(); }
  const p = Promise.race([firstScreen.catch(() => {}), wait(3500)])
    .then(frames)
    // The app answers once its opening has left the screen (AppActivity / AyahBridgeViewController), so the start-up
    // work main.ts holds until then never competes with the character playing (owner 2026-11-30: "laggy opening");
    // never more than 6 s.
    .then(() => Promise.race([Launch.ready().then((r) => {
      // The phone's own start-to-first-screen time (an app from before it says nothing): kept and held to its budget.
      const ms = Number(r && r.startMs);
      if (ms > 0) void import('../speedBudget').then((m) => { m.perfRecord('Start → first screen (phone)', ms); m.perfBudget('start', 'first screen', ms); });
    }).catch(() => {}), wait(6000)]))
    .then(() => wait(60))
    .then(() => {
      // The phone draws the tab bar (src/native/shellBar.ts) once the first screen is up.
      const bar = () => void import('../native/shellBar').then((m) => m.startShellBar()).catch(() => {});
      if ('requestIdleCallback' in window) requestIdleCallback(bar, { timeout: 2000 }); else setTimeout(bar, 500);
      // The next start plays the opening live with this user's character (src/native/openingPack.ts), once the app
      // has settled.
      setTimeout(() => {
        const go = () => void import('../native/openingPack').then((m) => m.saveOpening()).catch(() => {});
        if ('requestIdleCallback' in window) requestIdleCallback(go, { timeout: 8000 }); else go();
      }, 12000);
    });
  void p.then(goneR, goneR);
  return p;
}
