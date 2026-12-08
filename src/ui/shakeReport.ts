// Shake to report a problem (Marwan 2026-12-08: "automate reporting and fixing bugs coming from users anytime"). In the
// Android app a firm shake takes a picture of the screen as it is (native screens included, ShakePlugin.java) and opens
// Send feedback on "Something's wrong" with that picture attached; the app's last messages go with it (src/logRing.ts).
// Everything lands in Sentry, where the daily triage reads it. On by default; Settings → App → Shake to report.
import { Capacitor, registerPlugin, type PluginListenerHandle } from '@capacitor/core';

type ShakeP = {
  watch(o: { on: boolean }): Promise<void>;
  snap(): Promise<{ b64: string; w: number; h: number }>;
  addListener(e: 'shake', f: () => void): Promise<PluginListenerHandle>;
};
const KEY = 'shakeReport';
let P: ShakeP | null = null;
let busy = false;

export const shakeAvailable = () => Capacitor.isNativePlatform() && Capacitor.isPluginAvailable('Shake');
export function shakeOn(): boolean { try { return localStorage.getItem(KEY) !== 'off'; } catch { return true; } }
export function setShakeOn(on: boolean) {
  try { localStorage.setItem(KEY, on ? 'on' : 'off'); } catch { /* storage blocked */ }
  void P?.watch({ on }).catch(() => {});
}

/** Opens the report with a picture of the screen as it is now (when the phone can take one). */
export async function reportWithShot() {
  if (busy || document.querySelector('dialog[open].fb-sheet')) return;
  busy = true;
  try {
    let shot: import('./feedback').Shot | null = null, w = 0, h = 0;
    const r = await P?.snap().catch(() => null);
    const fb = await import('./feedback');
    if (r?.b64) { shot = { data: fb.fromB64(r.b64), type: 'image/jpeg', name: 'screenshot.jpg' }; w = r.w; h = r.h; }
    fb.openFeedback(location.hash, { kind: 'problem', shot, shotW: w, shotH: h });
  } finally { setTimeout(() => { busy = false; }, 1500); }
}

export function initShake() {
  if (!shakeAvailable() || P) return;
  P = registerPlugin<ShakeP>('Shake');
  void P.addListener('shake', () => {
    // Not in the Kids space (a child shaking the phone).
    if (location.hash.startsWith('#/kids')) return;
    void reportWithShot();
  });
  void P.watch({ on: shakeOn() }).catch(() => {});
}
