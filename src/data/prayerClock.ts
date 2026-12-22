// Fajr and Maghrib on this phone's clock, and the boost hours built on them.
//
// Maghrib ends an Islamic day (Ranks, rankDay.ts); Fajr and Maghrib open the boost hours (owner 2026-12-22, item 31 of
// "Lessons: why they repeat, and the fix plan"): XP counts double for 60 minutes after Fajr and 60 minutes after
// Maghrib, by the user's own prayer times, so everyone gets the same two windows and leagues stay fair. A lesson started
// inside a window counts in full, so nobody rushes. No stacking: a day already doubled (Friday, an odd night of the
// last ten) gets nothing more; on an even night of the last ten (×1.5) a boost brings it to ×2. The server keeps the
// sums honest (rank_boost, supabase/migrations/20261222100000_league_goal_boost.sql).
//
// The times come from the prayer settings (Me → Prayer times), worked out a few days ahead and kept (localStorage
// `maghribAt`). Without a location: Fajr 05:00, Maghrib 18:00. This module hands boostAt / lessonBoost to the journey
// when it loads (setBoostClock), so the journey never imports it and it stays out of the first load.
import { dayKey } from './readLog';
import { hijriDate } from './hijri';
import { setBoostClock } from './journey';

const FALLBACK_FAJR = 5, FALLBACK_MAGHRIB = 18;
/** Minutes a boost lasts. */
export const BOOST_MIN = 60;
const BOOST_MS = BOOST_MIN * 60_000;
/** A lesson opened inside a window still counts when it ends within this long. */
const LESSON_MAX_MS = 90 * 60_000;

const parse = (k: string) => { const [y, m, d] = k.split('-').map(Number); return new Date(y, m - 1, d); };
const plus = (k: string, n: number) => { const d = parse(k); d.setDate(d.getDate() + n); return dayKey(d); };

type Times = { sig: string; at: Record<string, number>; fj?: Record<string, number> };
let times: Times | null = null;
const load = (): Times => {
  if (times) return times;
  try { times = JSON.parse(localStorage.getItem('maghribAt') ?? 'null') as Times | null; } catch { /* ignore */ }
  return (times ??= { sig: '', at: {} });
};
const save = () => { try { localStorage.setItem('maghribAt', JSON.stringify(times)); } catch { /* ignore */ } };
const at = (day: string, ms: number | undefined, h: number) => {
  if (ms) return new Date(ms);
  const d = parse(day);
  d.setHours(h, 0, 0, 0);
  return d;
};

/** Maghrib on a local day (from the prayer times worked out ahead, else 18:00). */
export const maghribOf = (day: string): Date => at(day, load().at[day], FALLBACK_MAGHRIB);
/** Fajr on a local day (else 05:00). */
export const fajrOf = (day: string): Date => at(day, load().fj?.[day], FALLBACK_FAJR);

/** Works out Fajr and Maghrib for the days around today from the prayer settings (kept until they change). */
export async function refreshMaghrib(now = new Date()) {
  try {
    const { prayerDay, prayerSettings } = await import('./prayer');
    const s = prayerSettings();
    const t = load();
    const sig = s.lat == null ? '' : `${s.lat},${s.lng},${s.method}`;
    if (t.sig !== sig) { t.sig = sig; t.at = {}; t.fj = {}; }
    if (!sig) { save(); return; }
    const fj = (t.fj ??= {});
    const today = dayKey(now);
    for (let i = -2; i <= 8; i++) {
      const k = plus(today, i);
      if (t.at[k] && fj[k]) continue;
      const p = await prayerDay(parse(k));
      if (p) { t.at[k] = p[4].getTime(); fj[k] = p[0].getTime(); }
    }
    for (const k of Object.keys(t.at)) if (k < plus(today, -4)) { delete t.at[k]; delete fj[k]; }
    save();
    window.dispatchEvent(new Event('boost-times'));
  } catch { /* the times stay as they were */ }
}

/** What Ranks already multiplies Islamic day `k` by (the server's rank_xp_mult): Friday ×2, the last ten nights ×1.5 / ×2. */
export function dayMult(k: string): number {
  const d = parse(k);
  if (d.getDay() === 5) return 2;
  const h = hijriDate(d);
  if (h?.month === 9 && h.day >= 21) return h.day % 2 ? 2 : 1.5;
  return 1;
}

export type BoostKind = 'fajr' | 'maghrib';
export interface Boost { kind: BoostKind; start: number; end: number; /** the Islamic day it counts for */ day: string }

/** The two windows that open on local day `k` (the Maghrib one belongs to the next Islamic day). */
function windows(k: string): Boost[] {
  const f = fajrOf(k).getTime(), m = maghribOf(k).getTime();
  return [
    { kind: 'fajr', start: f, end: f + BOOST_MS, day: k },
    { kind: 'maghrib', start: m, end: m + BOOST_MS, day: plus(k, 1) },
  ];
}
const counts = (b: Boost) => dayMult(b.day) < 2;

/** The boost on at time `t`, if any (a window on a day already doubled does not count). */
export function boostAt(t = Date.now()): Boost | null {
  const k = dayKey(new Date(t));
  for (const b of [...windows(plus(k, -1)), ...windows(k)]) if (t >= b.start && t < b.end) return counts(b) ? b : null;
  return null;
}

/** The next boost to start after `t`. */
export function nextBoost(t = Date.now()): Boost | null {
  const k = dayKey(new Date(t));
  for (let i = 0; i < 4; i++) for (const b of windows(plus(k, i))) if (b.start > t && counts(b)) return b;
  return null;
}

// --- lessons: one started inside a window counts in full ---
let lessonAt = 0;
/** A lesson screen opened (learnRoutes.ts). */
export function noteLessonStart(t = Date.now()) { lessonAt = t; }
/** The boost a lesson ending now earns: the one it was started in, else the one it ends in. `started` overrides the
 *  last lesson screen opened. Courses show it on Lesson complete ("×2 Fajr boost"). */
export function lessonBoost(started?: number, now = Date.now()): Boost | null {
  const s = started ?? lessonAt;
  const b = s && now - s < LESSON_MAX_MS ? boostAt(s) : null;
  return b ?? boostAt(now);
}

// The journey marks what was done inside a boost hour once this module has loaded (with Ranks, soon after start).
setBoostClock((now, lesson, started) => (lesson ? lessonBoost(started, now) : boostAt(now)));
