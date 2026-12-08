// Haptics (owner rule 2026-12-08): only the phone's own system haptics, so the phone's touch-vibration setting,
// silent and battery-saver modes decide, as they do for its keyboard. Android: View.performHapticFeedback with the
// standard constants (HapticPlugin.java, Haptics.java); iPhone: UIFeedbackGenerator (HapticPlugin.swift). Never a raw
// buzz: navigator.vibrate is replaced here, so the calls already in the app (moments, chests, tasbih, the studio's
// snaps) become short, light system feels; on the web it does nothing. Never two on one beat (70 ms apart, here and
// on the phone). Me → ⚙ → App → Vibration turns all of them off, the kit's tap ticks too.
import { Capacitor, registerPlugin } from '@capacitor/core';

/** tick: a selection or a snap · tap: a light tap · confirm / reject: a right / wrong answer · thud: a landing · press: a long press */
export type Feel = 'tick' | 'tap' | 'confirm' | 'reject' | 'thud' | 'press';

const Haptic = registerPlugin<{ feel(o: { k: Feel }): Promise<void>; set(o: { on: boolean }): Promise<void> }>('Haptic');
const KEY = 'haptics';
let can = false, last = 0;

export const hapticsOn = (): boolean => { try { return localStorage.getItem(KEY) !== 'off'; } catch { return true; } };
export function setHapticsOn(on: boolean) {
  try { localStorage.setItem(KEY, on ? 'on' : 'off'); } catch { /* storage blocked */ }
  if (can) void Haptic.set({ on }).catch(() => {});
}

/** One system feel (nothing on the web, with the switch off, or within 70 ms of the last one). */
export function feel(k: Feel) {
  if (!can || !hapticsOn()) return;
  const now = performance.now();
  if (now - last < 70) return;
  last = now;
  void Haptic.feel({ k }).catch(() => {});
}

/** A vibrate() pattern as feels: each buzz one feel (≤ 10 ms a tick, ≤ 24 a tap, longer a thud), its pauses kept. */
function pattern(p: VibratePattern): boolean {
  const parts = typeof p === 'number' ? [p] : Array.from(p);
  let at = 0;
  parts.forEach((ms, i) => {
    if (i % 2 === 0 && ms > 0) {
      const k: Feel = ms <= 10 ? 'tick' : ms <= 24 ? 'tap' : 'thud';
      if (at === 0) feel(k); else window.setTimeout(() => feel(k), at);
    }
    at += Math.max(0, ms);
  });
  return true;
}

/** At start: vibrate() becomes system feels (on the web: nothing), and the phone learns the switch. */
export function installHaptics() {
  can = Capacitor.isNativePlatform() && Capacitor.isPluginAvailable('Haptic');
  try { Object.defineProperty(navigator, 'vibrate', { value: pattern, configurable: true, writable: true }); } catch { /* read-only: left as it is */ }
  if (can) void Haptic.set({ on: hapticsOn() }).catch(() => {});
}
