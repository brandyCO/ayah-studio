/**
 * The store's rating card after a good moment (design guidelines 2026-12-22): a unit finished or a lesson with no
 * mistake. Rarely: from the 4th day the app was used and the 5th lesson on, never twice within 120 days, at most three
 * times in all, never in the same moment as the reminders ask (that one goes first), and only once nothing moves and
 * nothing is open. Google Play and the App Store decide themselves whether the card shows (their own quotas) and never
 * say whether the person rated, so nothing here asks again because of that.
 */
import { registerPlugin } from '@capacitor/core';
import { hasPlugin } from '../native';
import { daysOpened } from '../data/reveal';
import { allDays } from '../data/journey';

const Review = registerPlugin<{ ask(): Promise<{ shown?: boolean }> }>('Review');
const KEY = 'reviewAsked';
const GAP = 120 * 86_400_000, MAX = 3, FROM_DAY = 4, FROM_LESSONS = 5;

const asked = (): number[] => { try { const v = JSON.parse(localStorage.getItem(KEY) ?? '[]'); return Array.isArray(v) ? v.filter((x) => typeof x === 'number') : []; } catch { return []; } };
const lessons = () => Object.values(allDays()).reduce((n, r) => n + (r.ls ?? 0), 0);
let waiting = false;

/** Whether a good moment now may bring the rating card (all the rules above but the quiet wait). */
export function reviewDue(now = Date.now()): boolean {
  if (!hasPlugin('Review')) return false;
  try { if (localStorage.getItem('nudgeAsked') !== 'true') return false; } catch { return false; }
  const a = asked();
  if (a.length >= MAX || (a.length && now - Math.max(...a) < GAP)) return false;
  return daysOpened() >= FROM_DAY && lessons() >= FROM_LESSONS;
}

/** After a good moment: once the screen is still, the store's card (marked asked before it is called, so a crash or a
 *  closed app never brings it twice). */
export function afterGreatMoment() {
  if (waiting || !reviewDue()) return;
  waiting = true;
  void import('../quiet').then((q) => q.whenStill(2200, 90_000)).then((ok) => {
    waiting = false;
    if (!ok || !reviewDue()) return;
    try { localStorage.setItem(KEY, JSON.stringify([...asked(), Date.now()])); } catch { /* private */ }
    void Review.ask().catch(() => {});
  }).catch(() => { waiting = false; });
}
