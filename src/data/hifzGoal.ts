// The hifz goal (owner request 2026-11-30): minutes a day and what to memorise (Juz 'Amma, a surah, a juz or the
// whole Quran; where the path starts and the lesson size live in learnPath.ts), and the honest date that follows.
// Synced with the other settings (src/cloud/kv.ts mirrors these keys).
const MIN = 'hifzMinutes', WHOLE = 'hifzWhole', ASKED = 'hifzGoalAsked';
export const HIFZ_MINUTES = [5, 10, 15, 20, 30, 45] as const;
const get = (k: string) => { try { return localStorage.getItem(k); } catch { return null; } };
const set = (k: string, v: string | null) => { try { if (v == null) localStorage.removeItem(k); else localStorage.setItem(k, v); } catch { /* full or private */ } };

/** Minutes a day, or 0 when never set. */
export function hifzMinutes(): number { const n = Number(get(MIN)); return HIFZ_MINUTES.includes(n as never) ? n : 0; }
export const hifzWhole = () => get(WHOLE) === '1';
export const hifzAsked = () => !!get(ASKED) || hifzMinutes() > 0;
export function markHifzAsked() { set(ASKED, '1'); }
export function setHifzGoal(minutes: number, whole: boolean) {
  set(MIN, String(minutes)); set(WHOLE, whole ? '1' : null); set(ASKED, '1');
  window.dispatchEvent(new Event('goals-changed'));
}
/** Lessons a day that fit the minutes (the Learn goal, 1–3). */
export const lessonsFor = (minutes: number) => (minutes <= 10 ? 1 : minutes <= 20 ? 2 : 3);
/** Minutes to learn one new ayah: short ayat in Juz 'Amma and Al-Fatiha, longer ones elsewhere (an honest average:
 *  listening, practice, exercises and the recitation aloud). */
export const minutesPerAyah = (s: number) => (s === 1 || s >= 78 ? 2 : s >= 50 ? 3 : 4.5);
/** Days to memorise what is left: ayat left per surah, at these minutes a day. */
export function daysLeft(left: { s: number; ayat: number }[], minutes: number): number {
  const total = left.reduce((t, x) => t + x.ayat * minutesPerAyah(x.s), 0);
  return Math.ceil(total / Math.max(1, minutes));
}
