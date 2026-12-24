// A weekly goal met: "You're acing your weekly goal! Pick a new one" (Duolingo's weekly commitment, Marwan's screenshot 9,
// in our own words). Up to four bigger steps of that goal, each with what it asks a day; the pick starts next week, so this
// week's goal and its chest stay as they were. Shown once a week per goal, right after its chest opens.
import { colN, row, type N } from '../nativeUi';
import { nativeSheet, sheetsOpen } from '../kit';
import { bigBtn } from './dialogs';
import { alpha, drawnDone, img, mix, tx, type Look, type Taps } from './base';
import { GC, questIcon } from './questParts';
import { cheerArt } from './cheer';
import { t, type Key } from '../../i18n';
import '../../i18n/late';
import { haptic, toast } from '../../ui/dom';
import { goalText } from '../../ui/goalName';
import { goals, setNextWeek, weekClaimed, weekStepsUp, type GoalProgress, type WeekGoals } from '../../data/goals';

const SEEN = 'wkPickSeen';
const LABELS: Key[] = ['wkp.l1', 'wkp.l2', 'wkp.l3', 'wkp.l4'];
const seen = (): string[] => { try { return JSON.parse(localStorage.getItem(SEEN) ?? '[]'); } catch { return []; } };

/** What a weekly step asks a day, for the goals counted in pages or minutes. */
function perDay(kind: keyof WeekGoals, n: number): string {
  const d = Math.max(1, Math.ceil(n / 7));
  return kind === 'pages' ? t('wkp.dayP', { n: d }) : kind === 'listen' ? t('wkp.dayM', { n: d }) : '';
}

/** After a weekly goal's chest: offers a bigger goal for next week (once a week per goal, never over another sheet). */
export function maybeWeekPick(g: GoalProgress) {
  const kind = g.kind as keyof WeekGoals;
  if (!g.week || !weekClaimed(g.id) || !weekStepsUp(kind, g.target).length) return;
  const key = `${g.week}:${kind}`;
  if (seen().includes(key) || goals().next?.weekly[kind]) return;
  // the chest's moment and anything it asks afterwards (the reminders ask) go first
  setTimeout(() => {
    if (sheetsOpen || document.querySelector('dialog[open]')) return;
    try { localStorage.setItem(SEEN, JSON.stringify([...seen(), key].slice(-20))); } catch { /* ignore */ }
    void openWeekPick(kind, g.target);
  }, 700);
}

/** The picker itself: the user's character cheering, the goal met, its bigger steps, Make it my goal / Keep my goal. */
export async function openWeekPick(kind: keyof WeekGoals, cur: number) {
  const steps = weekStepsUp(kind, cur);
  if (!steps.length) return;
  // the character first, so the sheet never opens round an empty place (a phone drawing it for the first time)
  const art = await cheerArt(116, 144, undefined, true);
  if (art) await Promise.race([drawnDone(art), new Promise((r) => setTimeout(r, 700))]);
  let pick = steps[0];
  haptic(8);
  const gc = GC[kind] ?? '#fff59f00';
  const sh = nativeSheet(async (tp: Taps, L: Look, close) => {
    const opt = (n: number, i: number): N => {
      const on = n === pick, day = perDay(kind, n);
      return row({ k: `o${n}`, p: [14, 16, 14, 16], r: 16, gap: 10, al: 'c', bg: on ? alpha(gc, L.dark ? 0.16 : 0.1) : L.card, bd: [2, on ? gc : L.line],
        edge: [3, on ? mix('#ff000000', gc, 0.25) : L.line], tap: tp.on(() => { haptic(6); pick = n; void sh.update(); }), label: `${goalText(kind, n)} ${t(LABELS[i])}` },
      colN({ grow: 1, gap: 2 }, tx(goalText(kind, n), 16, on ? gc : L.text, { wt: 900 }), day ? tx(day, 13, L.muted, { wt: 600 }) : null),
      tx(t(LABELS[i]), 14, on ? gc : L.muted, { wt: 800 }));
    };
    return colN({ gap: 14, al: 'x' },
      // on a soft disc in the goal's colour: a white thobe on the white light-mode sheet would vanish
      row({ jc: 'c', p: [4, 0, 0, 0] }, colN({ w: 150, h: 150, r: 75, al: 'c', jc: 'c', bg: alpha(gc, L.dark ? 0.16 : 0.2) },
        art ? img(art, 116, 144, { anim: 'bob' }) : await questIcon(kind, gc, true))),
      colN({ gap: 6, al: 'c' },
        tx(t('wkp.title'), 22, L.text, { wt: 900, ta: 'c' }),
        tx(t('wkp.sub', { goal: goalText(kind, cur) }), 15, L.muted, { wt: 600, ta: 'c' })),
      colN({ gap: 10 }, ...steps.map(opt)),
      bigBtn(L, t('wkp.commit'), tp.on(() => {
        haptic(10);
        setNextWeek(kind, pick);
        close();
        toast(t('wkp.next', { goal: goalText(kind, pick) }));
      }), { bg: gc, c: '#ffffffff' }),
      row({ jc: 'c', p: [2, 0, 4, 0] }, row({ fit: true, p: [8, 16, 8, 16], tap: tp.on(() => { haptic(6); close(); }), label: t('wkp.keep') }, tx(t('wkp.keep'), 15, L.muted, { wt: 800 }))));
  });
}
