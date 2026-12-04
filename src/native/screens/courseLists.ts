// A course's Topics (#/learn/c/C/topics) and a unit's Guidebook (#/learn/c/C/U/guide), laid out by the phone from the
// course's data (ui/courseModel.ts topicRows, ui/courseGuide.ts guideView), never from the page (docs/native.md).
import { colN, row, safe, txt, type N } from '../nativeUi';
import { cssBox, cssIcon, cssSize, cssText, cssVal } from '../tokens';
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
const SCR = (k: string) => [`screen learn lp cp ${k}`];
/** The web's sky behind these screens (.screen.lp). */
const sky = (L: Look): [number, string][] => cssBox('screen lp').g?.s ?? [[0, L.bg], [1, L.bg]];

/** The web's header (courseScreens.ts top(): .lp-top with a round back button and the .lp-title). */
async function bar(tp: Taps, L: Look, title: string, k: string): Promise<N> {
  const W = [...SCR(k), 'lp-top'], hb = cssBox('lp-top', SCR(k));
  const bB = cssBox('a:icon-btn back-btn', W), bZ = cssSize('a:icon-btn back-btn', W), bC = cssIcon([...W, 'a:icon-btn back-btn']);
  const tT = cssText('h1:lp-title', W);
  const backK = await svgArt(`back:${dir()}:${bC}`, dir() === 'rtl' ? '<path d="M9 5l7 7-7 7" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/>'
    : '<path d="M15 5l-7 7 7 7" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/>', 22, 22, bC || L.text);
  return row({ p: [safe().t + (hb.p?.[0] ?? 10), hb.p?.[1] ?? 16, hb.p?.[2] ?? 10, hb.p?.[3] ?? 16], gap: cssSize('lp-top', SCR(k)).gap || 8, al: 'c', g: hb.g, bg: hb.g ? undefined : alpha(L.bg, 0.92) },
    row({ w: bZ.w || 40, h: bZ.h || 40, r: (bZ.w || 40) / 2, jc: 'c', al: 'c', ...bB, p: undefined, tap: tp.on(() => { haptic(); location.hash = '#/learn'; }), label: '‹' }, img(backK, 22)),
    txt(title, { ...tT, c: tT.c ?? L.text, grow: 1 }));
}

/** Every unit of a course by level: an open one starts its next lesson, a locked one offers the short test that opens it. */
export function mountTopics(root: HTMLElement, c: CourseId): () => void {
  root.append(tabBar('learn'));
  let ask: { u: Parameters<typeof goLesson>[1] } | null = null;
  let q = '';
  const K = 'cp-topics-screen', B = [...SCR(K), 'main:cp-screen-body'], LST = [...B, 'cp-topic-list'];
  const scr = surface('course-topics', root, async (tp, L) => {
    const top = await bar(tp, L, ct('c.topics'), K);
    const got = await topicRows(c).catch(() => null);
    if (!got) return { top, body: colN({ p: [40, 24, 0, 24] }, tx(ct('c.offline'), 16, L.text, { ta: 'c' })), sky: sky(L), bg: L.bg };
    const sub = cssText('p:muted small', B), qB = cssBox('cp-topic-q', B), qT = cssText('cp-topic-q', B);
    const hT = cssText('h3:gb-h', LST), hZ = cssSize('h3:gb-h', LST);
    const kids: N[] = [txt(ct('c.topicsSub'), { ...sub, c: sub.c ?? L.muted }), row({ id: 'f:q', minH: 44, ...qB, p: [0, 0, 0, 0] })];
    const list: N[] = [];
    const v = q.trim().toLowerCase();
    let head: N | null = null;
    for (const r of got.rows) {
      if (r.head) head = colN({ p: [hZ.mt || 14, 0, parseFloat(cssVal('h3:gb-h', LST, 'margin-bottom')) || 6, 0] }, txt(r.head, { ...hT, c: hT.c ?? L.muted }));
      if (v && !r.title.toLowerCase().includes(v)) continue;
      if (head) { list.push(head); head = null; }
      const cls = `button:cp-topic${r.done > UNIT_ROUNDS ? ' done' : r.done ? ' on' : ''}${r.open ? '' : ' locked'}`;
      const tB = cssBox(cls, LST), tT = cssText(cls, LST), nT = cssText('span:cp-topic-n', [...LST, cls]);
      list.push(row({ gap: cssSize(cls, LST).gap || 10, al: 'c', k: r.u.id, ...tB,
        tap: tp.on(() => {
          haptic();
          if (r.open) goLesson(c, r.u, Math.min(r.done, UNIT_ROUNDS));
          else { ask = { u: r.u }; scr.paint(); }
        }), label: r.title },
      txt(r.title, { ...tT, c: tT.c ?? L.text, grow: 1 }),
      txt(r.mark, { ...nT, c: nT.c ?? L.muted })));
    }
    let dock: N | undefined;
    if (ask) {
      const a = ask;
      dock = colN({ p: [18, 16, 16 + safe().b, 16], gap: 12, bg: L.card, r: [24, 24, 0, 0], bd: [1.5, L.line] },
        tx(ct('c.jump'), 20, L.text, { wt: 900 }), tx(ct('c.unlockSub'), 15, L.muted, { lh: 21, wt: 400, f: 'ui' }),
        row({ bg: GREEN[0], edge: [4, GREEN[1]], r: 16, minH: 50, jc: 'c', tap: tp.on(() => { ask = null; goLesson(c, a.u, 'unlock'); }), label: ct('c.jumpGo') },
          tx(ct('c.jumpGo').toUpperCase(), 16, WHITE, { wt: 900, ls: 0.8 })),
        row({ bg: L.soft, edge: [4, L.line], bd: [2, L.line], r: 16, minH: 50, jc: 'c', tap: tp.on(() => { ask = null; scr.paint(); }), label: t('common.cancel') },
          tx(t('common.cancel').toUpperCase(), 16, L.text, { wt: 900, ls: 0.8 })));
    }
    const pd = cssBox('main:cp-screen-body', SCR(K)).p;
    return { top, body: colN({ p: [pd?.[0] ?? 0, 16 + (pd?.[1] ?? 0), 150, 16 + (pd?.[3] ?? 0)], gap: 6 }, ...kids, colN({ gap: cssSize('cp-topic-list', B).gap || 6 }, ...list)),
      dock, sky: sky(L), bg: L.bg,
      fields: [{ id: 'f:q', hint: '🔍', value: q, enter: 'search', z: qT.z, c: qT.c ?? L.text, hc: L.muted, rtl: dir() === 'rtl' }] } satisfies Built;
  }, ['journey-changed', 'sync-arrived', 'theme-changed'], (fid, value) => { if (fid === 'f:q' && value !== q) { q = value; scr.paint(); } });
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
    const top = await bar(tp, L, `${ct('c.guidebook')}${title ? ` · ${title}` : ''}`, 'cp-guide-screen');
    const toggle = (k: string) => { haptic(); if (open.has(k)) open.delete(k); else open.add(k); scr.paint(); };
    return { top, body: colN({ p: [4, 16, 150, 16], gap: 0 }, ...viewNodes(vs, tp, L, hadith, { open, toggle, guide: true })), sky: sky(L), bg: L.bg } satisfies Built;
  }, ['theme-changed']);
  return () => scr.gone();
}
