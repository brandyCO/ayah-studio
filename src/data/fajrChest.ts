// The Fajr chest (24 Dec, our take on Duolingo's Night Owl chest in Marwan's screenshots 17/19: "Your chest unlocks in
// 9 hours. Claim it before noon tomorrow!"). A lesson passed or the flame lit after Isha finds a chest that opens at the
// next Fajr and stays until Dhuhr, then it is gone. One a night. Its Light is fixed when it is found and always shown;
// it never asks for money and nothing is random after the fact. Synced (claimGoal keeps the Light once per account).
import { claimGoal, goalClaimed } from './journey';

export interface FajrChest {
  /** the evening it was found on (YYYY-MM-DD; after midnight it is still the evening before) */
  night: string;
  /** when it opens (the next Fajr) and until when it can be opened (that day's Dhuhr), ms */
  opens: number;
  until: number;
  light: number;
  /** the learner asked for a note at Fajr */
  remind?: boolean;
}

const KEY = 'fajrChest';
const pad = (n: number) => String(n).padStart(2, '0');
const dayKey = (d: Date) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
const at = (d: Date, h: number, m: number) => { const x = new Date(d); x.setHours(h, m, 0, 0); return x.getTime(); };
export const claimId = (c: FajrChest) => `fj:${c.night}`;

export function fajrChest(): FajrChest | null {
  try {
    const v = JSON.parse(localStorage.getItem(KEY) ?? 'null') as FajrChest | null;
    return v && typeof v.night === 'string' && typeof v.opens === 'number' && typeof v.until === 'number' ? v : null;
  } catch { return null; }
}
function save(c: FajrChest) { try { localStorage.setItem(KEY, JSON.stringify(c)); } catch { /* private */ } }

export type FajrState = 'locked' | 'ready' | 'gone' | 'opened';
export function fajrState(c = fajrChest(), now = Date.now()): FajrState | null {
  if (!c) return null;
  if (goalClaimed(claimId(c), new Date(c.opens))) return 'opened';
  return now < c.opens ? 'locked' : now <= c.until ? 'ready' : 'gone';
}

/** Is it night now (Isha → Fajr), and which evening is it? From the prayer times kept for the day, else 21:00 → 04:30. */
async function night(now: Date): Promise<{ night: string; opens: number; until: number } | null> {
  const { nightTimes } = await import('./nightCalm');
  const t = nightTimes(now), ms = now.getTime();
  const afterMidnight = ms < t.fajr;
  if (!afterMidnight && ms < t.isha) return null;
  const eve = new Date(now); if (afterMidnight) eve.setDate(eve.getDate() - 1);
  const morning = new Date(eve); morning.setDate(morning.getDate() + 1);
  let fajr = afterMidnight ? t.fajr : at(morning, 4, 30), dhuhr = at(morning, 12, 30);
  try {
    const { prayerDay } = await import('./prayer');
    const p = await prayerDay(morning);
    if (p) { fajr = p[0].getTime(); dhuhr = p[2].getTime(); }
  } catch { /* the fallback times */ }
  return { night: dayKey(eve), opens: fajr, until: dhuhr };
}

/** Called when a lesson is passed or the flame is lit. Returns the chest when this found a new one. */
export async function findFajrChest(now = new Date()): Promise<FajrChest | null> {
  const n = await night(now);
  if (!n) return null;
  const old = fajrChest();
  if (old?.night === n.night) return null;
  // One night in five holds more (seeded by the night, so every phone of the account agrees).
  let h = 0; for (const ch of n.night) h = (h * 31 + ch.charCodeAt(0)) >>> 0;
  const c: FajrChest = { ...n, light: h % 5 === 0 ? 50 : 30 };
  save(c);
  return c;
}

export function setFajrRemind(on: boolean) { const c = fajrChest(); if (c) save({ ...c, remind: on }); }

/** Opens it (once): its Light is added. */
export function openFajrChest(c = fajrChest(), now = Date.now()): number {
  if (!c || fajrState(c, now) !== 'ready') return 0;
  claimGoal(claimId(c), c.light, new Date(c.opens));
  return c.light;
}
