// A course's Topics (#/learn/c/C/topics) and a unit's Guidebook (#/learn/c/C/U/guide), laid out by the phone from the
// course's data (ui/courseModel.ts topicRows, ui/courseGuide.ts guideView), never from the page (docs/native.md).
import { colN, row, safe, type N } from '../nativeUi';
import { Taps, alpha, surface, svgArt, tx, img, type Built, type Look } from './base';
import { UNIT_ROUNDS, courseMap, isTopic, topics, type CourseId } from '../../data/courses';
import type { V } from '../../ui/courseCards';
import { ct } from '../../i18n/course';
import { dir, t } from '../../i18n';
import { goLesson, topicRows } from '../../ui/courseModel';
import { unitTitle } from '../../ui/courseRun';
import { guideView } from '../../ui/courseGuide';
import { haptic } from '../../ui/dom';
import { tabBar } from '../../ui/tabs';
import { viewNodes } from './courseViews';

const GREEN = ['#ff58cc02', '#ff58a700'], WHITE = '#ffffffff';

async function bar(tp: Taps, L: Look, title: string): Promise<N> {
  const backK = await svgArt(`back:${dir()}`, dir() === 'rtl' ? '<path d="M9 5l7 7-7 7" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/>'
    : '<path d="M15 5l-7 7 7 7" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/>', 22, 22, L.text);
  return row({ p: [safe().t + 10, 12, 10, 12], gap: 8, bg: L.bg, edge: [2, L.line] },
    row({ w: 40, h: 40, r: 20, jc: 'c', tap: tp.on(() => { haptic(); location.hash = '#/learn'; }), label: '‹' }, img(backK, 22)),
    tx(title, 19, L.text, { wt: 900, grow: 1 }));
}

/** Every unit of a course by level: an open one starts its next lesson, a locked one offers the short test that opens it. */
export function mountTopics(root: HTMLElement, c: CourseId): () => void {
  root.append(tabBar('learn'));
  let ask: { u: Parameters<typeof goLesson>[1] } | null = null;
  const scr = surface('course-topics', root, async (tp, L) => {
    const top = await bar(tp, L, ct('c.topics'));
    const got = await topicRows(c).catch(() => null);
    if (!got) return { top, body: colN({ p: [40, 24, 0, 24] }, tx(ct('c.offline'), 16, L.text, { ta: 'c' })) };
    const kids: N[] = [tx(ct('c.topicsSub'), 13, L.muted)];
    for (const r of got.rows) {
      if (r.head) kids.push(colN({ p: [12, 4, 2, 4] }, tx(r.head.toUpperCase(), 13, L.muted, { wt: 900, ls: 0.5 })));
      const done = r.mark === '✓';
      kids.push(row({ gap: 10, p: [14, 16, 14, 16], r: 16, k: r.u.id, op: r.open ? 1 : 0.65,
        bg: done ? alpha('#ffffc83d', L.dark ? 0.16 : 0.2) : L.card, bd: [2, done ? '#ffffc83d' : L.line], edge: [4, done ? '#ffd99a12' : L.line],
        tap: tp.on(() => {
          haptic();
          if (r.open) goLesson(c, r.u, Math.min(r.done, UNIT_ROUNDS));
          else { ask = { u: r.u }; scr.paint(); }
        }), label: r.title },
      tx(r.title, 15, L.text, { wt: 800, grow: 1, lh: 21 }),
      tx(r.mark, 14, done ? '#ffd99a12' : L.muted, { wt: 900 })));
    }
    let dock: N | undefined;
    if (ask) {
      const q = ask;
      dock = colN({ p: [18, 16, 16 + safe().b, 16], gap: 12, bg: L.card, r: [24, 24, 0, 0], bd: [1.5, L.line] },
        tx(ct('c.jump'), 20, L.text, { wt: 900 }), tx(ct('c.unlockSub'), 15, L.muted, { lh: 21 }),
        row({ bg: GREEN[0], edge: [4, GREEN[1]], r: 16, minH: 50, jc: 'c', tap: tp.on(() => { ask = null; goLesson(c, q.u, 'unlock'); }), label: ct('c.jumpGo') },
          tx(ct('c.jumpGo').toUpperCase(), 16, WHITE, { wt: 900, ls: 0.8 })),
        row({ bg: L.soft, edge: [4, L.line], bd: [2, L.line], r: 16, minH: 50, jc: 'c', tap: tp.on(() => { ask = null; scr.paint(); }), label: t('common.cancel') },
          tx(t('common.cancel').toUpperCase(), 16, L.text, { wt: 900, ls: 0.8 })));
    }
    return { top, body: colN({ p: [12, 16, 150, 16], gap: 10 }, ...kids), dock } satisfies Built;
  }, ['journey-changed', 'sync-arrived', 'theme-changed']);
  return () => scr.gone();
}

/** A unit's Guidebook: what the unit teaches, from sourced text only (courseGuide.ts). Each hadith folds open. */
export function mountGuide(root: HTMLElement, c: Exclude<CourseId, 'memorise'>, unit: string): () => void {
  root.append(tabBar('learn'));
  const open = new Set<string>();
  const hadith = isTopic(c);
  let made: Promise<{ title: string; vs: V[] }> | null = null;
  const load = async () => {
    if (isTopic(c)) await topics().catch(() => null);
    const map = await courseMap(c).catch(() => null);
    let i = 0, at: { u: NonNullable<typeof map>['levels'][number]['units'][number]; i: number } | null = null;
    for (const l of map?.levels ?? []) for (const u of l.units) { if (u.id === unit) at = { u, i }; i++; }
    return { title: at ? unitTitle(at.u, at.i) : '', vs: map && at ? await guideView(c, map, at.u) : [{ t: 'small', s: ct('c.offline') } as V] };
  };
  const scr = surface('course-guide', root, async (tp, L) => {
    const { title, vs } = await (made ??= load());
    const top = await bar(tp, L, `${ct('c.guidebook')}${title ? ` · ${title}` : ''}`);
    const toggle = (k: string) => { haptic(); if (open.has(k)) open.delete(k); else open.add(k); scr.paint(); };
    return { top, body: colN({ p: [14, 16, 150, 16], gap: 12 }, ...viewNodes(vs, tp, L, hadith, { open, toggle })) } satisfies Built;
  }, ['theme-changed']);
  return () => scr.gone();
}
