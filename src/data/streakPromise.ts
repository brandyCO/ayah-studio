// The 7-day promise (owner 2026-12-22, item 24: Duolingo's "Double or Nothing" made into a promise with nothing to lose,
// so it is never a bet): the user promises to keep the flame lit 7 days in a row; on the 7th a chest opens (50 Light),
// then the same promise goes on to 14 days (100) and 30 days (200), double each time. Nothing is staked: if the flame goes
// out the promise just ends and a new one can start at once. The days kept are the days of the streak's current run
// since the promise began (a freeze keeps the run, so it keeps the promise). Kept per account (synced like any key).
import { addDays, streak } from './journey';
import { dayKey } from './readLog';

export const PROMISE_GOALS = [7, 14, 30] as const;
export type PromiseGoal = typeof PROMISE_GOALS[number];
export const PROMISE_LIGHT: Record<PromiseGoal, number> = { 7: 50, 14: 100, 30: 200 };
const KEY = 'streakPromise';

interface Kept { start: string; goal: PromiseGoal; got: number[] }
export interface PromiseNow {
  /** none: never made or finished (offer one); on: running; ready: the goal is reached, its chest waits; ended: the flame went out */
  state: 'none' | 'on' | 'ready' | 'ended';
  goal: PromiseGoal; kept: number; start: string;
}

function read(): Kept | null {
  try {
    const j = JSON.parse(localStorage.getItem(KEY) ?? 'null') as Kept | null;
    if (j && typeof j.start === 'string' && (PROMISE_GOALS as readonly number[]).includes(j.goal)) return { ...j, got: Array.isArray(j.got) ? j.got : [] };
  } catch { /* private mode */ }
  return null;
}
const write = (k: Kept | null) => {
  try { if (k) localStorage.setItem(KEY, JSON.stringify(k)); else localStorage.removeItem(KEY); } catch { /* */ }
  window.dispatchEvent(new Event('promise-changed'));
};

/** The promise as it stands today. */
export function promiseNow(now = new Date()): PromiseNow {
  const p = read();
  if (!p) return { state: 'none', goal: 7, kept: 0, start: '' };
  const k = dayKey(now), s = streak(now);
  const end = s.litToday ? k : addDays(k, -1);
  const runStart = s.days > 0 ? addDays(end, -(s.days - 1)) : '';
  // The run that held the promise is gone: it started later than the day after the promise (the flame went out in
  // between), or nothing is lit and the day after the promise has passed. A promise made on a day left unlit starts
  // the next day.
  const broken = s.days > 0 ? runStart > addDays(p.start, 1) : p.start < addDays(k, -1);
  if (broken) return { state: 'ended', goal: p.goal, kept: 0, start: p.start };
  const from = runStart && runStart > p.start ? runStart : p.start;
  let kept = 0;
  if (s.days > 0 && end >= from) for (let d = from; d <= end && kept < 400; d = addDays(d, 1)) kept++;
  if (kept >= p.goal && !p.got.includes(p.goal)) return { state: 'ready', goal: p.goal, kept, start: p.start };
  if (p.got.includes(30)) return { state: 'none', goal: 7, kept, start: p.start };
  return { state: 'on', goal: p.goal, kept, start: p.start };
}

/** Makes the promise (again, after one ended or was kept to 30). */
export function makePromise(now = new Date()) { write({ start: dayKey(now), goal: 7, got: [] }); }

/** Opens the chest of the goal reached, then the promise goes on to the next (14, then 30). */
export async function openPromiseChest(title: string, sub: string, kicker: string, from?: Element | null) {
  const n = promiseNow();
  if (n.state !== 'ready') return;
  const id = `sp:${n.start}:${n.goal}`;
  const { openChest } = await import('./goalActions');
  const { goalClaimed } = await import('./journey');
  await openChest(id, PROMISE_LIGHT[n.goal], { title, sub, kicker }, undefined, from ?? null);
  if (!goalClaimed(id)) return;
  const p = read();
  if (!p) return;
  const next = PROMISE_GOALS[PROMISE_GOALS.indexOf(n.goal) + 1];
  write({ ...p, got: [...p.got, n.goal], goal: next ?? n.goal });
}
