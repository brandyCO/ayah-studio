// Shake to report a problem (Marwan 2026-12-08: "automate reporting and fixing bugs coming from users anytime", then
// "do it exceptionally"). A firm shake (ShakePlugin.java on Android: the phone pushed hard both ways, again and again,
// which walking, running or a bus never do; on the iPhone Apple's own shake gesture) takes a picture of the screen as it
// is, then asks "Something not right?" in a native sheet: Report a problem opens Send feedback on "Something's wrong"
// with that picture and the app's last messages (src/logRing.ts), Not now, or turn shaking off. Sending ends on a
// thank-you with the person's own character. Everything lands in Sentry, where the twice-daily triage reads it.
// Never while the tasbih counter, a reward moment, the onboarding or the Kids space is up. On by default; Settings.
import { Capacitor, registerPlugin, type PluginListenerHandle } from '@capacitor/core';
import { momentNow } from '../quiet';
import { fe } from '../i18n/front';

type ShakeP = {
  watch(o: { on: boolean }): Promise<void>;
  snap(): Promise<{ b64: string; w: number; h: number }>;
  addListener(e: 'shake', f: () => void): Promise<PluginListenerHandle>;
};
const KEY = 'shakeReport';
let P: ShakeP | null = null;
let busy = false, tasbih = false;

export const shakeAvailable = () => Capacitor.isNativePlatform() && Capacitor.isPluginAvailable('Shake');
export function shakeOn(): boolean { try { return localStorage.getItem(KEY) !== 'off'; } catch { return true; } }
export function setShakeOn(on: boolean) {
  try { localStorage.setItem(KEY, on ? 'on' : 'off'); } catch { /* storage blocked */ }
  void P?.watch({ on }).catch(() => {});
}

/** Times a shake is not meant as a report: counting tasbih with the phone in hand, a reward moment playing, the
 *  onboarding, a child in the Kids space, or a report already open. */
function notNow(): boolean {
  const h = location.hash;
  return busy || tasbih || momentNow() || h.startsWith('#/kids')
    || !!document.querySelector('dialog[open].fb-sheet, dialog.tasbih, dialog.ob, dialog.fs1');
}

/** Opens the report with a picture of the screen as it is now (when the phone can take one). */
export async function reportWithShot(ask = false) {
  if (notNow()) return;
  busy = true;
  try {
    // The picture first: the screen as it was when the phone was shaken, before any sheet covers it.
    const r = await P?.snap().catch(() => null);
    const fb = await import('./feedback');
    const shot: import('./feedback').Shot | null = r?.b64 ? { data: fb.fromB64(r.b64), type: 'image/jpeg', name: 'screenshot.jpg' } : null;
    const go = () => fb.openFeedback(location.hash, { kind: 'problem', shot, shotW: r?.w ?? 0, shotH: r?.h ?? 0 });
    const { kitOn } = await import('../native');
    if (ask && kitOn()) {
      const d = await import('../native/screens/dialogs');
      d.openShakeAskNative({ b64: r?.b64, w: r?.w ?? 0, h: r?.h ?? 0, go, off: () => {
        setShakeOn(false);
        void import('./dom').then((m) => m.toast(fe('fb.shakeOffDone')));
      } });
    } else go();
  } finally { setTimeout(() => { busy = false; }, 1500); }
}

export function initShake() {
  if (!shakeAvailable() || P) return;
  P = registerPlugin<ShakeP>('Shake');
  addEventListener('tasbih-opened', () => { tasbih = true; });
  addEventListener('tasbih-closed', () => { tasbih = false; });
  void P.addListener('shake', () => { void reportWithShot(true); });
  void P.watch({ on: shakeOn() }).catch(() => {});
}
