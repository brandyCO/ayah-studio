// The day's lessons ring (the Learn goal on Goals: lessons a day) for the course path's dock, from data: today's lessons
// (journey `ls`, course and Memorise lessons alike) against the goal; a tap sets the goal (1, 2, 3 a day or none).
import { colN, row, type N } from '../nativeUi';
import { nativeSheet } from '../kit';
import { Taps, alpha, img, svgArt, tx, type Look } from './base';
import { LESSON_GOALS, goals, setGoals } from '../../data/goals';
import { todayRec } from '../../data/journey';
import { lt } from '../../i18n/learn';
import { haptic } from '../../ui/dom';

const GOLD = '#ffffc800', GREEN = '#ff58cc02', WHITE = '#ffffffff';

export async function dayRing(tp: Taps, L: Look, repaint: () => void): Promise<N> {
  const target = goals().lessons, done = todayRec().ls ?? 0, met = target > 0 && done >= target;
  const f = target ? Math.min(1, done / target) : 0, C = 2 * Math.PI * 21;
  const col = met ? GOLD : GREEN;
  const ringK = await svgArt(`cday:${Math.round(f * 24)}:${col}:${L.dark ? 1 : 0}`,
    `<circle cx="24" cy="24" r="21" fill="none" stroke="${L.dark ? '#ffffff2e' : '#0000001f'}" stroke-width="5"${target ? '' : ' stroke-dasharray="4 5"'}/>`
    + (f > 0 ? `<circle cx="24" cy="24" r="21" fill="none" stroke="currentColor" stroke-width="5" stroke-linecap="round" stroke-dasharray="${C}" stroke-dashoffset="${C * (1 - f)}" transform="rotate(-90 24 24)"/>` : ''),
    52, 52, col, '0 0 48 48');
  const open = () => {
    haptic();
    nativeSheet((t2, L2, close) => {
      const cur = goals().lessons;
      return colN({ gap: 12 },
        tx(lt('learn.daySet'), 20, L2.text, { wt: 900 }),
        tx(lt('learn.daySetSub'), 14, L2.muted),
        row({ gap: 8 }, ...LESSON_GOALS.map((n) => row({ p: [9, 14, 9, 14], r: 99, fit: true, bg: n === cur ? L2.accent : L2.soft, bd: [1.5, n === cur ? L2.accent : L2.line],
          tap: t2.on(() => { setGoals({ ...goals(), lessons: n }); close(); repaint(); }), label: n ? lt('learn.dayN', { n }) : lt('learn.dayOff') },
        tx(n ? lt('learn.dayN', { n }) : lt('learn.dayOff'), 14, n === cur ? WHITE : L2.text, { wt: 800 })))));
    });
  };
  return colN({ w: 60, h: 60, r: 30, jc: 'c', al: 'c', bg: L.card, tap: tp.on(open), k: 'cday',
    label: target ? lt('learn.dayAria', { n: done, of: target }) : lt('learn.dayNoneAria', { n: done }) },
  colN({ abs: [4, 4, 4, 4] }, img(ringK, 52)),
  tx(met ? '✓' : target ? `${done}/${target}` : '+', met ? 22 : target ? 15 : 20, met ? GOLD : L.text, { wt: 900 }),
  met ? null : tx(lt(target ? 'learn.dayToday' : 'learn.dayGoal').toUpperCase(), 8, alpha(L.text, 0.72), { wt: 900 }));
}
