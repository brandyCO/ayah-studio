// How long someone has been with the app (the room's year plaque, 2026-12-01: "items that grow with each year"): from
// the first day this account or phone knew, the earliest of the account's creation, the oldest day in the journey and
// the first day kept here before (localStorage `firstDay`, synced like every key, so pruned old days never shorten it).
import { account } from '../cloud/auth';
import { allDays } from './journey';

const DAY = 86400e3;
/** The first day as a time (ms), or null before anything was opened. */
export function firstDay(): number | null {
  const at: number[] = [];
  try { const v = Date.parse(localStorage.getItem('firstDay') ?? ''); if (v) at.push(v); } catch { /* storage blocked */ }
  const made = Date.parse(account()?.created ?? '');
  if (made) at.push(made);
  const days = Object.keys(allDays()).sort();
  if (days[0]) { const v = Date.parse(`${days[0]}T12:00:00`); if (v) at.push(v); }
  if (!at.length) return null;
  const first = Math.min(...at);
  try { const iso = new Date(first).toISOString().slice(0, 10); if (localStorage.getItem('firstDay') !== iso) localStorage.setItem('firstDay', iso); } catch { /* storage blocked */ }
  return first;
}
/** Whole years and the months since the last one (0–11). */
export function yearsWithApp(now = Date.now()): { years: number; months: number } {
  const f = firstDay();
  if (f === null) return { years: 0, months: 0 };
  const d = Math.max(0, (now - f) / DAY);
  return { years: Math.floor(d / 365.25), months: Math.floor((d % 365.25) / 30.44) };
}
