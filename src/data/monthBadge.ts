// Hijri month badges (2026-12-22, "Lessons: why they repeat, and the fix plan", item 26; Duolingo's monthly challenge):
// meet a number of goals in a Hijri month (20 to 50, more in the months that ask more: Rajab, Sha'ban, Ramadan,
// Dhu al-Hijjah) and that month's badge is won, with 100 Light. A goal counts when its chest is opened (daily goals,
// own goals and weekly goals; not the every-goal chests), on the day it was opened. Months by Umm al-Qura (hijri.ts).
// No month is celebrated beyond its own worship: no Hijri New Year or Mawlid theme (owner rule).
import { allDays, badgeClaimed } from './journey';
import { hijriDate } from './hijri';

/** Goals to meet in each month, Muharram … Dhu al-Hijjah. */
export const MONTH_GOALS = [30, 20, 20, 20, 20, 20, 30, 40, 50, 30, 30, 40];
export const MONTH_LIGHT = 100;
const GOAL_ID = /^(pages|memorise|reels|dhikr:.+|adhkar|adhkarM|duas|lessons|c:.+|w:[^:]+:(?!all$).+)$/;

export interface HMonth { year: number; month: number; id: string; feat: number; target: number; done: number; won: boolean; claimed: boolean }
export const monthId = (year: number, month: number) => `hm:${year}-${month}`;
const parse = (k: string) => { const [y, m, d] = k.split('-').map(Number); return new Date(y, m - 1, d); };

let memo: { sig: string; v: Map<string, number> } | null = null;
/** Goals met (chests opened) per Hijri month, `year-month` → count. */
function counts(): Map<string, number> {
  const days = allDays();
  const keys = Object.keys(days);
  const sig = `${keys.length}:${keys.reduce((a, k) => a + (days[k].cl?.length ?? 0), 0)}`;
  if (memo?.sig === sig) return memo.v;
  const v = new Map<string, number>();
  for (const k of keys) {
    const n = (days[k].cl ?? []).filter((id) => GOAL_ID.test(id)).length;
    if (!n) continue;
    const h = hijriDate(parse(k));
    if (h) v.set(`${h.year}-${h.month}`, (v.get(`${h.year}-${h.month}`) ?? 0) + n);
  }
  memo = { sig, v };
  return v;
}
function make(year: number, month: number): HMonth {
  const target = MONTH_GOALS[month - 1] ?? 30, done = counts().get(`${year}-${month}`) ?? 0, id = monthId(year, month);
  return { year, month, id, feat: year * 100 + month, target, done, won: done >= target, claimed: badgeClaimed(id) };
}
/** This Hijri month (null without the Umm al-Qura calendar). */
export function monthNow(now = new Date()): HMonth | null {
  const h = hijriDate(now);
  return h ? make(h.year, h.month) : null;
}
/** Whole days left in this Hijri month, today included. */
export function monthDaysLeft(now = new Date()): number {
  const h = hijriDate(now);
  if (!h) return 0;
  let n = 0;
  for (let d = new Date(now); n < 31; d = new Date(d.getFullYear(), d.getMonth(), d.getDate() + 1)) {
    const x = hijriDate(d);
    if (!x || x.month !== h.month) break;
    n++;
  }
  return n;
}
/** Months whose badge was won and is waiting to be opened (any month the phone still holds the days of). */
export function waitingMonths(): HMonth[] {
  const out: HMonth[] = [];
  for (const key of counts().keys()) {
    const [y, m] = key.split('-').map(Number);
    const x = make(y, m);
    if (x.won && !x.claimed) out.push(x);
  }
  return out.sort((a, b) => a.feat - b.feat);
}
/** Every month badge opened, newest first (kept with the claims, so it stays when old days are dropped). */
export function monthsWon(now = new Date()): HMonth[] {
  const h = hijriDate(now), out: HMonth[] = [];
  // from Muharram 1447 (the phone held no older days when the badges began, Rajab 1448)
  if (h) for (let y = h.year, m = h.month; y > 1447 || (y === 1447 && m >= 1); m = m > 1 ? m - 1 : 12, y = m === 12 ? y - 1 : y) {
    if (badgeClaimed(monthId(y, m))) out.push(make(y, m));
  }
  return out;
}
/** A day inside Hijri month `year-month` (for its name in the reader's language). */
function dayIn(year: number, month: number): Date {
  // 1 Muharram 1 AH ≈ 16 July 622 (Julian) = 19 July 622 proleptic Gregorian; a mean month is 29.5306 days
  const base = Date.UTC(622, 6, 19), days = ((year - 1) * 12 + (month - 1)) * 29.530589 + 14;
  const d = new Date(base + days * 86400_000);
  // step to the true month by the Umm al-Qura calendar (the estimate is a day or two off)
  for (let i = 0; i < 20; i++) {
    const h = hijriDate(d);
    if (!h) break;
    const diff = (year - h.year) * 12 + (month - h.month);
    if (!diff) break;
    d.setUTCDate(d.getUTCDate() + diff * 15);
  }
  return d;
}
const names = new Map<string, Intl.DateTimeFormat>();
/** The month's name in the reader's language ("Rajab", "رجب", "Recep"). */
export function monthName(year: number, month: number, loc?: string): string {
  const key = loc ?? '';
  let f = names.get(key);
  if (!f) { f = new Intl.DateTimeFormat(loc, { calendar: 'islamic-umalqura', month: 'long' }); names.set(key, f); }
  try {
    const s = f.format(dayIn(year, month));
    return s.charAt(0).toLocaleUpperCase(loc) + s.slice(1);
  } catch { return String(month); }
}
