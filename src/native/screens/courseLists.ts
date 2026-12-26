// A course's Topics (#/learn/c/C/topics) and a unit's Guidebook (#/learn/c/C/U/guide), laid out by the phone from the
// course's data (ui/courseModel.ts topicRows, ui/courseGuide.ts guideView), never from the page (docs/native.md).
import { colN, row, safe, txt, type N } from '../nativeUi';
import { cssBox, cssIcon, cssSize, cssText, cssVal } from '../tokens';
import { Taps, alpha, surface, svgArt, tx, img, type Built, type Look } from './base';
import { UNIT_ROUNDS, courseMap, isTopic, topics, type CourseId } from '../../data/courses';
import type { V } from '../../ui/courseCards';
import { ct } from '../../i18n/course';
import { dir, t } from '../../i18n';
import '../../i18n/late'; // the English strings outside the first page
import { HUES, goLesson, topicRows } from '../../ui/courseModel';
import { unitTitle } from '../../ui/courseRun';
import { guideView } from '../../ui/courseGuide';
import { haptic } from '../../ui/dom';
import { backTarget } from '../../backButton';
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
    row({ w: bZ.w || 40, h: bZ.h || 40, r: (bZ.w || 40) / 2, jc: 'c', al: 'c', ...bB, p: undefined, tap: tp.on(() => { haptic(); location.hash = backTarget() ?? '#/learn'; }), label: t('common.back') }, img(backK, 22)),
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
    if (!got) return { top, body: colN({ p: [24, 0, 0, 0] }, await (await import('./emptyNote')).emptyNote(tp, L, { k: 'cl-off', line: ct('c.offline'), icon: 'book' })), sky: sky(L), bg: L.bg };
    const sub = cssText('p:muted small', B), qB = cssBox('cp-topic-q', B), qT = cssText('cp-topic-q', B);
    const hT = cssText('h3:gb-h', LST), hZ = cssSize('h3:gb-h', LST);
    const kids: N[] = [txt(ct('c.topicsSub'), { ...sub, c: sub.c ?? L.muted }), row({ id: 'f:q', minH: 44, ...qB, p: [0, 0, 0, 0] })];
    // the Forty: its hadith card album (data/hadithCards.ts)
    if (c === 'arbain') { const { cardCount, TOTAL } = await import('../../data/hadithCards');
      kids.unshift(row({ p: [12, 14, 12, 14], r: 16, bg: L.card, bd: [2, L.line], edge: [4, L.line], al: 'c', gap: 10, tap: tp.on(() => { location.hash = '#/learn/cards'; }), label: ct('c.cards') },
        tx('🂠', 22, '#ffc98a4b', { wt: 900 }), tx(ct('c.cards'), 16, L.text, { wt: 900, grow: 1 }), tx(ct('c.cardsOf', { n: cardCount(), of: TOTAL }), 13, L.muted, { wt: 800 }))); }
    const list: N[] = [];
    const v = q.trim().toLowerCase();
    let head: N | null = null, n = 0;
    for (const r of got.rows) {
      const hue = `hue-${HUES[r.lv % HUES.length]}`;
      n++;
      if (r.head) {
        const hB = cssBox(`h3:cp-lv ${hue}`, LST), hT = cssText(`h3:cp-lv ${hue}`, LST);
        head = colN({ p: [hZ.mt || 16, 0, 4, 0] }, colN({ ...hB }, txt(r.head, { ...hT, c: hT.c ?? WHITE })));
      }
      if (v && !r.title.toLowerCase().includes(v)) continue;
      if (head) { list.push(head); head = null; }
      const cls = `button:cp-topic ${hue}${r.done > UNIT_ROUNDS ? ' done' : r.done ? ' on' : ''}${r.open ? '' : ' locked'}`;
      const tB = cssBox(cls, LST), tT = cssText(cls, LST), nT = cssText('span:cp-topic-n', [...LST, cls]), nB = cssBox('span:cp-topic-n', [...LST, cls]);
      const bB = cssBox('span:cp-topic-b', [...LST, cls]), bT = cssText('span:cp-topic-b', [...LST, cls]), bZ = cssSize('span:cp-topic-b', [...LST, cls]);
      list.push(row({ gap: cssSize(cls, LST).gap || 12, al: 'c', k: r.u.id, ...tB,
        tap: tp.on(() => {
          haptic();
          if (r.open) goLesson(c, r.u, Math.min(r.done, UNIT_ROUNDS));
          else { ask = { u: r.u }; scr.paint(); }
        }), label: r.title },
      row({ w: bZ.w || 40, h: bZ.h || 40, jc: 'c', al: 'c', ...bB, r: (bZ.w || 40) / 2 }, txt(r.done > UNIT_ROUNDS ? '✓' : String(n), { ...bT, c: bT.c ?? WHITE, ta: 'c' })),
      txt(r.title, { ...tT, c: tT.c ?? L.text, grow: 1 }),
      row({ fit: true, ...nB }, txt(r.mark, { ...nT, c: nT.c ?? L.muted }))));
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
    return { top, body: colN({ p: [pd?.[0] ?? 0, 16 + (pd?.[1] ?? 0), 150, 16 + (pd?.[3] ?? 0)], gap: 6 }, ...kids, colN({ gap: cssSize('cp-topic-list', B).gap || 10 }, ...list)),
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
  let made: Promise<{ title: string; kick: string; hue: string; vs: V[] }> | null = null;
  const load = async () => {
    if (isTopic(c)) await topics().catch(() => null);
    const map = await courseMap(c).catch(() => null); await (await import('../../ui/courseRun')).unitTitlesReady;
    let i = 0, at: { u: NonNullable<typeof map>['levels'][number]['units'][number]; i: number; lv: number } | null = null;
    (map?.levels ?? []).forEach((l, lv) => { for (const u of l.units) { if (u.id === unit) at = { u, i, lv }; i++; } });
    const a = at as { u: NonNullable<typeof map>['levels'][number]['units'][number]; i: number; lv: number } | null;
    return { title: a ? unitTitle(a.u, a.i) : '', kick: a ? `${ct('c.level', { n: a.lv + 1 })} · ${ct('c.unit', { n: a.i + 1 })}` : '', hue: a ? `hue-${HUES[a.i % HUES.length]}` : '',
      vs: map && a ? await guideView(c, map, a.u) : [{ t: 'small', s: ct('c.offline') } as V] };
  };
  const scr = surface('course-guide', root, async (tp, L) => {
    const { title, kick, hue, vs } = await (made ??= load());
    const top = await bar(tp, L, ct('c.guidebook'), 'cp-guide-screen');
    const toggle = (k: string) => { haptic(); if (open.has(k)) open.delete(k); else open.add(k); scr.paint(); };
    const G = [`screen learn lp cp cp-guide-screen ${hue}`, 'main:cp-screen-body'];
    const hB = cssBox('gb-hero', G), kT = cssText('span:gb-hero-k', [...G, 'gb-hero']), tT = cssText('h2:gb-hero-t', [...G, 'gb-hero']);
    const hero = title ? colN({ gap: 4, ...hB }, txt(kick.toUpperCase(), { ...kT, c: kT.c ?? WHITE }), txt(title, { ...tT, c: tT.c ?? WHITE })) : null;
    return { top, body: colN({ p: [4, 16, 150, 16], gap: 0 }, hero, ...viewNodes(vs, tp, L, hadith, { open, toggle, guide: hue || ' ' })), sky: sky(L), bg: L.bg } satisfies Built;
  }, ['theme-changed']);
  return () => scr.gone();
}
