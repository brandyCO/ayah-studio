// When Devoted may be offered (owner rules 13 Dec 2026): only right after a good moment (a reward or celebration has just
// finished), at most once a day, never on the first days, never in a lesson, a recitation, the Kids space, the studio,
// the tasbih or adhkar, never after a sad moment (a flame that went out). Three "Not now" in a row → 14 days of rest.
// The Ramadan offer (a discounted year + a Ramadan outfit) is open from 15 Sha'ban to the end of Ramadan and is shown
// once a year, in place of the usual offer.
import { DEVOTED_SALE } from '../devotedSale';
import { dayKey } from './readLog';
import { hijriDate } from './hijri';
import { isDevoted } from './devoted';
import { kidsOn } from './kids';

const KEY = 'devotedOffer';
interface S { first: string; last: string; notNow: number; rest: string; ramadan: number }
function read(): S {
  let s: Partial<S> = {};
  try { s = JSON.parse(localStorage.getItem(KEY) ?? '{}') ?? {}; } catch { /* */ }
  return { first: s.first || dayKey(), last: s.last || '', notNow: s.notNow ?? 0, rest: s.rest || '', ramadan: s.ramadan ?? 0 };
}
const write = (s: S) => { try { localStorage.setItem(KEY, JSON.stringify(s)); } catch { /* */ } };
/** Called on every start, so the first day is known. */
export function noteFirstDay() { const s = read(); if (!localStorage.getItem(KEY)) write(s); }

const days = (a: string, b: string) => Math.round((Date.parse(b) - Date.parse(a)) / 86400_000);

/** The Ramadan window: 15 Sha'ban (8/15) to the last day of Ramadan, by the phone's Umm al-Qura calendar. Its year. */
export function ramadanWindow(now = new Date()): number | null {
  const h = hijriDate(now);
  if (!h) return null;
  return (h.month === 8 && h.day >= 15) || h.month === 9 ? h.year : null;
}

/** Places where no offer may ever show. */
const QUIET = /^#\/(learn\/|lesson|kids|reel|t\/|s\/|join|relight)/;
const quietNow = () => QUIET.test(location.hash) || document.body.classList.contains('guiding') || document.hidden
  || !!document.querySelector('dialog[open]') || document.documentElement.classList.contains('in-lesson');

export type OfferKind = 'usual' | 'ramadan';
/** Why the offer shows now: after any good moment, when the lanterns ran out, on a streak milestone, or the one win-back. */
export type OfferWhy = 'usual' | 'ramadan' | 'lamps' | 'streak' | 'winback';
/** The offer due after a good moment that just finished, or null. Nothing is recorded until it is shown. */
export function offerDue(now = new Date()): OfferKind | null {
  if (!DEVOTED_SALE || isDevoted() || kidsOn() || quietNow()) return null;
  const s = read(), today = dayKey(now);
  if (s.last === today) return null;                              // once a day
  if (days(s.first, today) < 2) return null;                      // never in the first days
  if (s.rest && today < s.rest) return null;                      // resting after three "Not now"
  const ry = ramadanWindow(now);
  if (ry && s.ramadan !== ry) return 'ramadan';
  return 'usual';
}
/** It was shown (counts for today; the Ramadan one for its year). */
export function offerShown(k: OfferKind) { const s = read(); s.last = dayKey(); if (k === 'ramadan') s.ramadan = ramadanWindow() ?? s.ramadan; write(s); }
// The win-back (Marwan 2026-12-14): once ever, a few days after the plans were closed without joining, a discounted
// first year, shown only when the store sells that offer (Play offer `winback` on the year plan; Apple
// `devoted.year.winback`). Never repeated, whatever the answer.
const WB = 'devotedWinback', WINBACK_DAYS = 3;
interface W { closed: string; shown: number }
function readW(): W { try { const w = JSON.parse(localStorage.getItem(WB) ?? '{}') ?? {}; return { closed: w.closed || '', shown: w.shown || 0 }; } catch { return { closed: '', shown: 0 }; } }
const writeW = (w: W) => { try { localStorage.setItem(WB, JSON.stringify(w)); } catch { /* */ } };
/** The plans were left without joining (the first time is the one that counts). */
export function noteClosedPlans() { if (isDevoted()) return; const w = readW(); if (!w.closed && !w.shown) writeW({ ...w, closed: dayKey() }); }
/** The win-back may show now (the usual rules in offerDue still apply). */
export function winbackDue(now = new Date()): boolean { const w = readW(); return !w.shown && !!w.closed && days(w.closed, dayKey(now)) >= WINBACK_DAYS; }
export function winbackShown() { writeW({ ...readW(), shown: Date.now() }); }

/** "Not now": the third in a row rests the offer for 14 days. */
export function offerDeclined() {
  const s = read();
  s.notNow++;
  if (s.notNow >= 3) { const d = new Date(); d.setDate(d.getDate() + 14); s.rest = dayKey(d); s.notNow = 0; }
  write(s);
}
/** Opened Devoted from an offer: the "Not now" run starts again. */
export function offerTaken() { const s = read(); s.notNow = 0; write(s); }
