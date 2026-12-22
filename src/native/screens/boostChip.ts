// Boost hours on the paths (2026-12-22, "Lessons: why they repeat, and the fix plan", item 31): while XP counts double
// (60 minutes after Fajr and after Maghrib, by the user's own prayer times; src/data/prayerClock.ts) a small glowing
// "2× XP · Fajr · 38 min" chip sits over the path's Continue; nothing outside a boost. `again` is called when it ends.
import { row, type N } from '../nativeUi';
import { tx } from './base';
import { boostAt } from '../../data/prayerClock';
import { t, timeLeft } from '../../i18n';
import '../../i18n/late';

let endT = 0;
export function boostChip(again: () => void, now = Date.now()): N | null {
  clearTimeout(endT);
  const b = boostAt(now);
  if (!b) return null;
  endT = window.setTimeout(again, Math.min(2 ** 31 - 1, b.end - now + 1000));
  const left = timeLeft(Math.max(60_000, b.end - now)).replace(/ /g, '\u00a0');
  return row({ jc: 'c', k: 'boost' }, row({ fit: true, p: [4, 12, 4, 12], r: 99, anim: 'pulse', sh: [3, 10, '#66ffb347'], g: { a: 90, s: [[0, '#ffffd36b'], [1, '#ffffb347']] } },
    tx(t('boost.on', { prayer: t(b.kind === 'fajr' ? 'pr.fajr' : 'pr.maghrib'), left }), 13, '#ff2b1a00', { wt: 900 })));
}
/** Stops the end timer (the path left the screen). */
export const boostChipGone = () => clearTimeout(endT);
