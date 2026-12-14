// Devoted at start (loaded a few seconds after the first screen, main.ts): what the account has, the month's free
// freezes, the trial reminder, and the offer after a good moment (a reward moment that just finished).
import { reportToFamily, watchPurchases } from '../cloud/billing';
import { devoted } from './devoted';
import { pagesHeld } from './pageMemory';
import { streak } from './journey';
import { dayKey } from './readLog';
import { grantDevotedFreezes } from './shop';
import { noteFirstDay } from './offers';
import { kitOn } from '../native';
import { isFireDay } from './fireDays';

export function initDevoted() {
  noteFirstDay();
  const changed = () => {
    grantDevotedFreezes();
    void import('../native/screens/devoted').then((m) => m.scheduleTrialReminder());
  };
  window.addEventListener('devoted-changed', changed);
  // The family hifz board: once a day, what this member shares (memorised pages, streak days), nothing more.
  const report = () => {
    if (devoted().plan !== 'family' || localStorage.getItem('familyReported') === dayKey()) return;
    void reportToFamily(pagesHeld().length, streak().days).then(() => localStorage.setItem('familyReported', dayKey())).catch(() => { /* next time */ });
  };
  window.addEventListener('devoted-changed', report);
  setTimeout(report, 8000);
  grantDevotedFreezes();
  watchPurchases();
  if (!kitOn()) return; // the offer is a kit sheet: the phone apps only
  let t = 0;
  window.addEventListener('kit-moment', (e) => {
    clearTimeout(t);
    if ((e as CustomEvent<number>).detail !== 0) return;
    // A moment has just finished: a short breath, then the offer if one is due (data/offers.ts decides). On a streak
    // milestone (a fire day from the first week on) it speaks of keeping the streak safe.
    const n = streak().days, why = n >= 7 && isFireDay(n) && streak().litToday ? 'streak' : 'usual';
    t = window.setTimeout(() => void import('../native/screens/devoted').then((m) => m.offerAfterMoment(why)), 1200);
  });
  // The lanterns ran out in a lesson: once the learner is back on the path (never inside the lesson), the offer of
  // lanterns that never run out, with the free week ready.
  window.addEventListener('hashchange', () => {
    if (location.hash !== '#/learn') return;
    clearTimeout(t);
    t = window.setTimeout(() => void import('./learnLamps').then(({ lamps }) => {
      if (location.hash === '#/learn' && lamps().n === 0) void import('../native/screens/devoted').then((m) => m.offerAfterMoment('lamps'));
    }), 1200);
  });
}
