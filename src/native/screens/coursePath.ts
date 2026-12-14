// A course's path (#/learn when the course picked is not Memorise) and the course picker (#/learn/courses), laid out
// by the phone from the course's own data (ui/courseModel.ts), never from the page (docs/native.md). No web path is
// built under it. Taps call the same functions the web path calls (courseModel.ts goLesson / openPathChest).
import { playerRoom } from '../readerBars';
import '../../ui/learn.css';
import '../../ui/learnPath.css';
import '../../ui/course.css';
import { mainTopBar } from './mainTop';
import { colN, row, lay, canvasMeasure, safe, type N } from '../nativeUi';
import { Taps, alpha, drawn, drawnLater, holdLeave, iconArt, iconBtn, mix, surface, svgArt, tx, img, ui, type Built, type Look, lightStarK } from './base';
import { lessonFromPath } from '../courseUi';
import { DEFAULT, encode, figureSvg, parse } from '../../ui/figure';
import { whenQuiet } from '../../quiet';
import { unreadCount } from '../../data/notifs';
import { nt } from '../../i18n/notifs';
import { flame, flameTier } from '../../ui/flame';
import { COINS, ROUNDS, UNIT_ROUNDS, courseMap, currentCourse, isTopic, keepLevel, setCourse, topics, type CourseId, type CourseMap, type Unit } from '../../data/courses';
import { LAMPS, lamps } from '../../data/learnLamps';
import { stats, streak } from '../../data/journey';
import { wallet } from '../../data/garden';
import { ct } from '../../i18n/course';
import { dir, t } from '../../i18n';
import '../../i18n/late'; // the English strings outside the first page
import { CARET, NEXT, NEXT_RTL, TICK, hueOf, G, courseTip, downloadLevel, levelKept, tipNext, tipText, courseGroups, courseIcon, courseName, coursePractice, goLesson, openPathChest, placeAsk, levelAsk, pathModel, type Act, type Item, type Step } from '../../ui/courseModel';
import { reviewWaiting } from '../../data/courseModel';
import { chest } from '../../ui/chest';
import { lampInner } from './courseViews';
import { dayRing } from './dayRing';
import { lampArt } from '../../ui/learnLamps';
import { star } from '../../ui/lightChip';
import { cssBox, cssIcon, cssSize, cssText, cssVal } from '../tokens';
import { haptic, toast } from '../../ui/dom';
import { tabBar } from '../../ui/tabs';
import { livingEl } from '../../ui/livingPics';
import { livingMake, livingNow } from '../livingKit';
import { scenePictures } from '../../ui/surahTheme';
import { myFigureCode } from '../../ui/actor';
import { normalize } from '../../ui/figure';

export const SID = 'course-path';
const GREEN = ['#ff58cc02', '#ff58a700'], WHITE = '#ffffffff';
const STAR = G.star;
// Duolingo's look: one flat colour behind the path (course.css .screen.lp.cp), no sky, hills or bands
export const flat = (L: Look) => cssBox('screen learn lp cp').bg ?? L.bg;
const sky = (L: Look): [number, string][] => [[0, flat(L)], [1, flat(L)]];
/** The dock's place: above the tab bar, and above the player bar while a recitation plays here. */
const tabRoom = () => { const p = playerRoom(); return p ? 72 + safe().b + p : 64 + safe().b; };
const chunky = (label: string, tap: string | undefined, bg: string, edge: string, c = WHITE, o: Partial<N> = {}) =>
  row({ bg, edge: [4, edge], r: 16, minH: 50, jc: 'c', p: [12, 16, 12, 16], tap, label, ...o }, tx(label.toUpperCase(), 16, c, { wt: 900, ls: 0.8, ta: 'c' }));

/** The top bar every course screen shares, as the web's (.lp-top): the course and its picker, then `extra` (Topics,
 *  or the Memorise path's Choose), then the lamps and, once any was earned, the Light. Style from the web's CSS. */
/** The path's top bar as the web's `.lp-top`: the course chip, extra pills, then lamps, Light and (`tail`) the memorise
 *  path's inbox bell or a course's streak flame. */
export async function topRow(tp: Taps, L: Look, c: CourseId, extra: N[] = [], _tail: 'bell' | 'streak' = 'streak', hiPick = false): Promise<N> {
  void _tail; // Learn's bar is Duolingo's: the course flag, streak, Light, lanterns (Marwan 2026-12-07 11:01: too crowded; News and
  // the bell stay on Goals and Ranks, Topics moved into the course picker)
  const W = ['screen lp', 'lp-top'];
  const pb = cssBox('lp-pill', W), pt = cssText('lp-pill', W), ph = cssSize('lp-pill', W).minH;
  const hue = hueOf(c), dB = cssBox(`cp-chip-ic hue-${hue}`, [...W, 'lp-pill cp-chip']);
  const [icK, caretK] = await Promise.all([
    svgArt(`course:${c}:w`, courseIcon(c), 16, 16, WHITE),
    svgArt(`caret:${pt.c ?? L.text}`, CARET, 14, 14, alpha(pt.c ?? L.text, 0.55))]);
  // The course and Topics pickers lead the app's one top bar (mainTop.ts); the counters share the rest equally.
  const pill = (o: Partial<N>, ...k: (N | null)[]) => row({ gap: 6, minH: ph, al: 'c', fit: true, ...pb, edge: undefined, bd: [2, alpha(L.text, 0.12)], ...o }, ...k);
  void capW;
  const lead = [
    pill({ tap: tp.on(() => { haptic(); location.hash = '#/learn/courses'; }), label: ct('c.pick'), ...(hiPick ? { bd: [3, GOLD_HI] as [number, string] } : {}) },
      // Duolingo's flag: the course's icon alone (its name is on the unit card and in the picker)
      row({ w: 26, h: 26, r: 9, jc: 'c', al: 'c', bg: dB.bg, edge: dB.edge }, img(icK, 16)), img(caretK, 14)),
    ...extra.map((e) => pill({ tap: e.tap, label: e.label, ...(e.bd ? { bd: e.bd } : {}) }, ...(e.kids ?? [])))];
  return mainTopBar(tp, L, lead, { bg: flat(L), news: false, bell: false });
}
/** A width cap for a one-line label (CSS max-width): `w` only when the text would be wider. */
function capW(text: string, z: number, wt: number, max: number): Partial<N> {
  try {
    const cx = document.createElement('canvas').getContext('2d')!;
    cx.font = `${wt} ${z}px Nunito, sans-serif`;
    return cx.measureText(text).width > max ? { w: max } : {};
  } catch { return {}; }
}
/** A pill's content for `topRow`'s `extra`: an icon (the pill's icon colour) and a label. */
export async function topPill(tp: Taps, key: string, glyph: string, label: string, run: () => void, aria: string): Promise<N> {
  const W = ['screen lp', 'lp-top'], icC = cssIcon([...W, 'lp-pill']), pt = cssText('lp-pill', W);
  const k = await svgArt(`${key}:${icC}`, glyph, 18, 18, icC);
  return { t: 'b', d: 'r', al: 'c', tap: tp.on(() => { haptic(); run(); }), label: aria, kids: [img(k, 18), ...(label ? [tx(label, pt.z!, pt.c!, { wt: pt.wt })] : [])] } as N;
}

/** Mounts a course's path on the phone for the route's (empty) screen element. */
export function mount(root: HTMLElement): () => void {
  root.append(tabBar('learn')); // the app's frame (the phone draws its own bar from it)
  const c = currentCourse();
  let units: Extract<Item, { k: 'unit' }>[] = [], pinId: string | null = null, sy = 0, divs: [string, number][] = [];
  let map: CourseMap | null = null, failed = false, earlier = 2, ask: { sub: string; go: Act; title?: string; label?: string; alt?: { label: string; go: Act }; alt2?: { label: string; go: Act } } | null = null, first = true, warmed = false;
  const scr = surface(SID, root, async (tp, L) => {
    if (isTopic(c)) {
      const known = await topics().catch(() => null);
      if (known && !known.some((x) => x.id === c)) { setCourse('memorise'); location.hash = '#/learn'; }
    }
    if (!map && !failed) map = await courseMap(c).catch(() => { failed = true; return null; });
    const tip = courseTip();
    hi = { tip, unit: false, level: false };
    // Topics lives in the course picker now (one flag in the bar, like Duolingo's); its tip points at the flag
    const top = await topRow(tp, L, c, [], 'streak', tip === 'topics');
    if (!map) return { top, body: colN({ p: [60, 24, 0, 24] }, tx(ct('c.offline'), 16, L.text, { ta: 'c' })), sky: sky(L), bg: L.bg };
    const m = pathModel(c, map, earlier);
    // The step to do now's lesson made ready while the path rests (its unit, the speech check, its pictures), so a tap
    // opens it at once (QA run 150: the first card took > 3 s at 6x)
    if (!warmed && m.next?.act.t === 'go') {
      warmed = true;
      const u = m.next.act.u;
      whenQuiet(() => { void import('./courseLesson').then((L) => L.warmLesson(c as Exclude<CourseId, 'memorise'>, u)).catch(() => {}); }, 1200, 6000);
    }
    const act = (a: Act) => {
      if (a.t === 'locked') { haptic(); toast(ct('c.locked'), { action: { label: ct('c.topics'), on: () => { location.hash = `#/learn/c/${c}/topics`; } } }); return; }
      if (a.t === 'unlock') { haptic(); ask = { sub: ct('c.unlockSub'), go: { t: 'go', u: a.u, n: 'unlock' } }; scr.paint(); return; }
      if (a.t === 'legend') {
        haptic();
        ask = { sub: ct('c.legendSub', { n: 30 }), go: { t: 'go', u: a.u, n: 'legend' }, title: ct('c.legend'), label: ct('c.legendGo'), alt: { label: ct('c.again'), go: { t: 'go', u: a.u, n: UNIT_ROUNDS } } };
        scr.paint(); return;
      }
      // the path stays drawn until the lesson's first card is up, which rises over it (QA run 149: the coin's flight into
      // the header landed on a black loading page and stretched flat, so the lesson simply rises in)
      lessonFromPath(() => goLesson(c, a.u, a.n), holdLeave);
    };
    if (!ask && !tip) { const pa = placeAsk(c, map) ?? levelAsk(c, map); if (pa) ask = pa; }
    const kids: N[] = [];
    // which unit opens a locked level (its first lesson says Jump here) and which is first on screen, then every item
    // built at once (one after another, each waiting for its pictures, the path took seconds to open)
    let jumpLv: number | null = null, firstUnit = true;
    units = [];
    const plan: { it: Item; o: { first: boolean; jumpLv: number | null } }[] = [];
    for (const it of m.items) {
      if (it.k === 'level') { jumpLv = it.locked ? it.lv : null; continue; }
      plan.push({ it, o: { first: it.k === 'unit' && firstUnit, jumpLv: it.k === 'unit' ? jumpLv : null } });
      if (it.k === 'unit') { units.push(it); firstUnit = false; jumpLv = null; }
    }
    const jumpTo = (u: Unit) => { haptic(); ask = { sub: ct('c.jumpSub'), go: { t: 'go', u, n: 'here' } }; scr.paint(); };
    for (const k of await Promise.all(plan.map((x) => itemNode(x.it, tp, L, c, map!, act, () => { earlier += 6; scr.paint(); }, jumpTo, x.o)))) if (k) kids.push(k);
    // The unit card pinned under the top bar: the unit whose divider last passed under it as the path scrolls (Duolingo's).
    if (!units.some((u) => u.u.id === pinId)) {
      const lead = units.find((u) => u.steps.some((x) => x.k !== 'chest' && x.lead));
      pinId = (lead ?? units[0])?.u.id ?? null;
    }
    const pinIt = units.find((u) => u.u.id === pinId);
    const topAll = pinIt ? colN({}, top, await unitCard(pinIt, tp, c)) : top;
    const body = colN({ p: [6, 16, 160, 16], gap: cssSize('lp-list', LW).gap || 28 }, ...kids);
    divs = idsAt(body, 'div:');
    // The dock: a question (jump here / open early), or Continue to the step to do now.
    let dock: N | undefined;
    if (tip && !ask) {
      // First visit: the character explains each part once (courseModel.ts TIPS); the part spoken of is outlined.
      const own = (() => { try { return localStorage.getItem('rankFigure'); } catch { return null; } })();
      const fig = parse(own) ?? DEFAULT, code = parse(own) ? own! : encode(DEFAULT);
      const me = fig ? await drawn(`cp-tip:${code}`, () => {
        const d = document.createElement('div'); d.style.cssText = 'width:74px;height:86px';
        d.innerHTML = figureSvg(fig, { still: true });
        const g = d.firstElementChild as SVGElement | null; g?.setAttribute('width', '74'); g?.setAttribute('height', '86');
        return d;
      }, 74, 86) : '';
      dock = row({ p: [10, 16, 16, 16], gap: 10, al: 'e', k: `tip${tip}` },
        me ? colN({ w: 74, h: 86, anim: 'bob' }, img(me, 74, 86)) : null,
        colN({ grow: 1, bg: L.card, r: 18, bd: [2, L.line], edge: [4, L.line], p: [12, 14, 12, 14], gap: 10 },
          tx(tipText(tip), 15, L.text, { wt: 700, lh: 21, f: 'ui' }),
          chunky(ct('c.continue'), tp.on(() => { tipNext(tip); }), GREEN[0], GREEN[1], WHITE, { minH: 44 })));
    } else if (ask) {
      const q = ask;
      dock = colN({ p: [18, 16, 16, 16], gap: 12, bg: L.card, r: [24, 24, 0, 0], edge: [0, L.line], bd: [1.5, L.line] },
        tx(q.title ?? ct('c.jump'), 20, q.alt ? VIOLET[1] : L.text, { wt: 900 }), tx(q.sub, 15, L.muted, { lh: 21 }),
        chunky(q.label ?? ct('c.jumpGo'), tp.on(() => { ask = null; act(q.go); }), q.alt ? VIOLET[0] : GREEN[0], q.alt ? VIOLET[1] : GREEN[1]),
        q.alt ? chunky(q.alt.label, tp.on(() => { const g = q.alt!.go; ask = null; act(g); }), L.soft, L.line, L.text, { bd: [2, L.line] }) : null,
        q.alt2 ? chunky(q.alt2.label, tp.on(() => { const g = q.alt2!.go; ask = null; act(g); }), L.soft, L.line, L.text, { bd: [2, L.line] }) : null,
        chunky(t('common.cancel'), tp.on(() => { ask = null; scr.paint(); }), L.soft, L.line, L.text, { bd: [2, L.line] }));
    } else if (m.next || coursePractice(c, map)) {
      const n = m.next, D = [...LW, 'lp-dock'], pr = coursePractice(c, map);
      const cB = cssBox('button:lp-cont hue-green', D), cZ = cssSize('button:lp-cont hue-green', D);
      const bT = cssText('b:', [...D, 'button:lp-cont hue-green', 'lp-cont-t']), sT = cssText('span:', [...D, 'button:lp-cont hue-green', 'lp-cont-t']);
      // Continue to the step to do now, and Practice beside it (what slipped comes back; no lamps)
      const bK = pr ? await svgArt('lp-bolt', G.bolt, 24, 24, WHITE) : '';
      dock = row({ p: [10, 16, 16, 16], gap: 10, al: 'c' },
        await dayRing(tp, L, () => scr.paint()),
        n ? row({ grow: 1, ...cB, op: undefined, minH: cZ.minH || 58, gap: cZ.gap || 12, al: 'c', tap: tp.on(() => { haptic(); act(n.act); }), label: ct('c.continue') },
          colN({ grow: 1 }, tx(ct(n.act.t === 'go' ? 'c.startNext' : 'c.continue').toUpperCase(), bT.z!, WHITE, { wt: bT.wt, ls: bT.ls }), tx(n.what, sT.z!, alpha(WHITE, 0.92), { wt: sT.wt, ln: 1 })),
          img(await svgArt('star-w', STAR, 26, 26, WHITE), 26)) : colN({ grow: 1 }),
        pr ? colN({ w: 60, h: 60, r: 18, jc: 'c', al: 'c', gap: 1, bg: '#ffff9f1c', edge: [5, '#ffcc7a0a'], tap: tp.on(() => {
          haptic();
          const rv = reviewWaiting(c), timed = { label: ct('c.timed'), go: { t: 'go', u: pr.u, n: 'timed' } as Act }, mist = { label: ct('c.practiceMistakes'), go: { t: 'go', u: pr.u, n: 'practice' } as Act };
          ask = rv ? { title: ct('c.dr'), sub: ct('c.drSub', { n: rv }), go: { t: 'go', u: pr.u, n: 'review' }, label: ct('c.drGo'), alt: mist, alt2: timed }
            : { title: ct('c.practice'), sub: ct('c.practiceHub'), go: mist.go, label: mist.label, alt: timed };
          scr.paint(); }), label: ct('c.practice') },
          img(bK, 24), tx(ct('c.practice'), 10, WHITE, { wt: 900, ln: 1 }),
          reviewWaiting(c) ? colN({ w: 14, h: 14, r: 7, bg: '#ffff4b4b', abs: [-4, -4, null, null] }) : null) : null);
    }
    // The first show starts with the step to do now in the middle of the screen (laid out here, nothing read from the page).
    let at: number | undefined;
    if (first) {
      first = false;
      at = startAt(body, topAll);
      sy = at ?? 0;
      // The picker and Topics open at once (Marwan 2026-12-05, "as fast as Duolingo"): their code, list and icons
      // made ready while the path rests.
      whenQuiet(() => {
        void import('./courseLists').catch(() => {});
        void courseGroups().then((gs) => gs.flatMap((g) => g.rows).forEach((r) => void svgArt(`course:${r.id}:w`, r.icon, 26, 26, WHITE))).catch(() => {});
      }, 600);
    }
    return { top: topAll, body, dock, dockB: tabRoom(), sky: sky(L), bg: L.bg, at };
  }, ['journey-changed', 'sync-arrived', 'theme-changed', 'lamps-changed', 'garden-changed', 'my-look', 'bar-room', 'course-kept', 'course-tip']);
  // The pinned card follows the unit whose divider has reached the top of the path (its place in the body, from our
  // own layout, against the body's scroll); the unit before the first divider until then.
  const repin = () => {
    if (!units.length) return;
    let id = units[0].u.id;
    for (const [u, y] of divs) if (y - sy <= 12) id = u;
    if (id !== pinId) { pinId = id; haptic(4); scr.paint(); }
  };
  let off: { remove: () => void } | null = null, dead = false, soonT = 0;
  cpSoon = () => { if (!soonT && !dead) soonT = window.setTimeout(() => { soonT = 0; if (!dead) scr.paint(); }, 400); };
  void ui().addListener('scroll', (e) => { if (e.sid !== SID) return; sy = e.y; repin(); }).then((h) => { if (dead) h.remove(); else off = h; }).catch(() => {});
  return () => { dead = true; off?.remove(); scr.gone(); };
}

/** The places (CSS px from the body's top) of the boxes whose id starts with `pre`, in order, by our own layout. */
export function idsAt(body: N, pre: string): [string, number][] {
  try {
    const m = canvasMeasure(document.createElement('canvas').getContext('2d')!);
    const b = lay(body, innerWidth, m, dir() === 'rtl'), out: [string, number][] = [];
    const walk = (n: N, bx: { y: number; kids?: { y: number }[] }, oy: number) => {
      oy += bx.y;
      if (n.id?.startsWith(pre)) out.push([n.id.slice(pre.length), oy]);
      (n.kids ?? []).forEach((k, i) => k && bx.kids && walk(k, bx.kids[i] as never, oy));
    };
    walk(body, b, 0);
    return out.sort((a, b2) => a[1] - b2[1]);
  } catch { return []; }
}
/** Where to start scrolled: the step marked START in the middle of the screen. */
export function startAt(body: N, top: N): number | undefined {
  try {
    const cx = document.createElement('canvas').getContext('2d')!;
    const m = canvasMeasure(cx);
    const rtl = dir() === 'rtl';
    const b = lay(body, innerWidth, m, rtl), tb = lay(top, innerWidth, m, rtl);
    let y: number | null = null;
    const find = (n: N, bx: { y: number; kids?: { y: number }[] }, oy: number) => {
      oy += bx.y;
      if (n.id === 'start') { y = oy; return; }
      (n.kids ?? []).forEach((k, i) => bx.kids && find(k, bx.kids[i] as never, oy));
    };
    find(body, b, 0);
    return y == null ? undefined : Math.max(0, (y as number) - (innerHeight - tb.h) / 2 + 40);
  } catch { return undefined; }
}

const LW = ['screen learn lp cp'];
/** The path painted again once a living picture is made (set by mount, a few at a time). */
let cpSoon: () => void = () => {};
/** The first-visit tip shown now, and whether its part was outlined yet (the first unit card / level card only). */
let hi: { tip: string | null; unit: boolean; level: boolean } = { tip: null, unit: false, level: false };
const GOLD_HI = '#ffffc800';
const VIOLET: [string, string] = ['#ffce82ff', '#ffa568cc'];
const unitOf = (hue: string) => [...LW, 'lp-list', `lp-unit hue-${hue}`];

async function itemNode(it: Item, tp: Taps, L: Look, c: CourseId, map: CourseMap, act: (a: Act) => void, more: () => void, jump: (u: Unit) => void, o: { first: boolean; jumpLv: number | null }): Promise<N | null> {
  if (it.k === 'earlier') {
    const eB = cssBox('button:lp-earlier', [...LW, 'lp-list']), eT = cssText('button:lp-earlier', [...LW, 'lp-list']), eZ = cssSize('button:lp-earlier', [...LW, 'lp-list']);
    return row({ self: 'c', fit: true, minH: eZ.minH || 40, jc: 'c', al: 'c', ...eB, tap: tp.on(() => { haptic(); more(); }), label: '⌃' }, tx('⌃', eT.z!, eT.c!, { wt: eT.wt }));
  }
  // Duolingo opens straight on the path under the unit card: no level rows (their Jump here sits on the level's first
  // lesson, and a level's lessons download as they are reached). Marwan 2026-12-07.
  if (it.k === 'level') return null;
  const hue = it.k === 'gate' ? 'amber' : it.hue, U = unitOf(hue), S = [...U, 'lp-steps'];
  const steps: N[] = [];
  // Duolingo's path: the user's own character stands beside the step to do now; living pictures (nature and places,
  // never figures) fill the wide bays the path leaves, every other bay, clear of the current step.
  const mine = myFigureCode(), own = parse(mine), buddy = own && mine ? mine : encode(normalize(own ?? DEFAULT)); // the user's character (the default one until they make theirs)
  const curI = it.steps.findIndex((x) => x.k !== 'chest' && x.lead);
  const bays: number[] = [];
  for (let q = 1; q < it.steps.length; q++) if (Math.abs(it.steps[q].x) === 70 && it.steps[q].k !== 'chest' && !(curI >= 0 && Math.abs(q - curI) < 2)) bays.push(q);
  let seed = 0; for (const ch of it.k === 'unit' ? it.u.id : 'g') seed = (seed * 31 + ch.charCodeAt(0)) >>> 0;
  const picBays = bays;
  const pics = scenePictures((seed % 114) + 1, 2, picBays.length);
  const cw = innerWidth - 32, dw = Math.max(80, Math.min(116, 0.3 * cw)), reach = Math.min(0.25 * cw + 53, 200);
  // every step at once (each picture waits a frame or two to be drawn; one after another the path took seconds)
  steps.push(...await Promise.all(it.steps.map(async (st, i) => {
    // Duolingo's "Jump here?" on the first coin of every locked unit ahead: a test on it (and the units just before), passing opens everything up to it
    const locked = it.k === 'unit' && it.steps.every((x) => x.k === 'chest' || x.state === 'locked');
    const jumpHere = locked && i === 0 && st.k !== 'chest' && it.k === 'unit' ? () => jump(it.u) : undefined;
    let n = await stepNode(st, i, tp, L, act, S, i === curI ? buddy : '', jumpHere);
    const pb = picBays.indexOf(i);
    if (pb >= 0 && pics[pb]) {
      // living and in colour, like Duolingo's characters beside the path (Marwan 2026-12-07): the phone plays its loops
      // (livingKit.ts); its still, drawn in the background, until its parts are made
      const id = pics[pb], lk = livingNow(id, dw);
      if (!lk) livingMake(id, dw, () => cpSoon());
      const k = lk ? '' : await drawnLater(`cppic:${id}:true:${dw}`, () => { const e = livingEl(id); e.style.width = e.style.height = `${dw}px`; const b = document.createElement('span'); b.className = 'screen lp'; b.style.cssText = 'display:block;min-height:0;padding:0;background:none'; b.append(e); return b; }, dw, dw);
      const side = st.x > 0 ? -1 : 1;
      n = { ...n, kids: [colN({ abs: [33 - dw / 2, null, null, null], w: dw, h: dw, dx: side * reach, ...(lk ? { lv: lk.lv, lvi: lk.lvi } : {}) }, k ? img(k, dw) : null), ...(n.kids ?? [])] };
    }
    return n;
  })));
  const sB = cssBox('lp-steps', U);
  const stepsN = colN({ gap: cssSize('lp-steps', U).gap || 24, al: 'c', p: sB.p ?? [14, 0, 4, 0] }, ...steps);
  if (it.k === 'gate') return colN({ al: 'c', k: `gate${it.lv}` }, stepsN);
  const B = [...U, 'lp-banner cp-banner'], BT = [...B, 'lp-banner-t'];
  const bb = cssBox('lp-banner cp-banner', U), bz = cssSize('lp-banner cp-banner', U);
  const kT = cssText('lp-kicker', BT), hT = cssText('h2:', BT), sT = cssText('lp-banner-sub', BT), barB = cssBox('lp-banner-bar', BT);
  const gB = cssBox('button:cp-guide', B), gT = cssText('button:cp-guide', B);
  const bookK = await svgArt(`book:${gT.c}`, G.book, 18, 18, gT.c ?? WHITE);
  const hiU = hi.tip === 'unit' && !hi.unit; if (hiU) hi.unit = true;
  const banner = row({ ...bb, ...(hiU ? { bd: [3, GOLD_HI] } : {}), minH: bz.minH || 112, gap: bz.gap || 10, al: 'c', clip: true, k: `b${it.u.id}` },
    colN({ grow: 1, gap: 2 },
      tx(it.kicker, kT.z!, alpha(kT.c ?? WHITE, 0.88), { wt: kT.wt, ls: kT.ls }),
      tx(it.title, hT.z!, hT.c ?? WHITE, { wt: hT.wt, lh: hT.lh }),
      tx(it.sub, sT.z!, alpha(sT.c ?? WHITE, 0.92), { wt: sT.wt }),
      colN({ p: [6, 0, 0, 0] }, row({ h: 6, r: 3, bg: barB.bg, clip: true }, it.pct > 0 ? colN({ h: 6, r: 3, bg: WHITE, pw: Math.max(0.04, it.pct) }) : null))),
    colN({ al: 'c', gap: 2, fit: true, ...gB, tap: tp.on(() => { haptic(); location.hash = `#/learn/c/${c}/${it.u.id}/guide`; }), label: ct('c.guidebook') },
      img(bookK, 18), tx(ct('c.guidebook'), gT.z!, gT.c ?? WHITE, { wt: gT.wt })));
  void banner;
  // The unit card itself is pinned at the top (`unitCard`, Duolingo's); in the list a unit begins with a quiet divider.
  if (o.first) return colN({ k: `u${it.u.id}` }, stepsN);
  const line = () => colN({ grow: 1, h: 2, r: 1, bg: alpha(L.text, 0.12) });
  return colN({ gap: 6, k: `u${it.u.id}` },
    row({ id: `div:${it.u.id}`, gap: 12, al: 'c', p: [10, 8, 4, 8] }, line(), tx(it.title, 15, alpha(L.text, 0.55), { wt: 800, ta: 'c', ln: 1 }), line()),
    stepsN);
}

/** The unit card pinned under the top bar (Duolingo's): kicker, title, progress and the Guidebook, in the unit's colour. */
export async function unitCard(it: Extract<Item, { k: 'unit' }>, tp: Taps, c: CourseId): Promise<N> {
  const U = unitOf(it.hue), B = [...U, 'lp-banner cp-banner'], BT = [...B, 'lp-banner-t'];
  const bb = cssBox('lp-banner cp-banner', U);
  const kT = cssText('lp-kicker', BT), hT = cssText('h2:', BT), barB = cssBox('lp-banner-bar', BT);
  const gT = cssText('button:cp-guide', B);
  const bookK = await svgArt(`book2:${gT.c}`, G.book, 26, 26, gT.c ?? WHITE);
  return colN({ p: [0, 16, 8, 16] }, row({ ...bb, minH: 76, gap: 10, al: 'c', clip: true, k: 'pin', anim: 'pop' },
    colN({ grow: 1, gap: 3 },
      tx(it.kicker, kT.z!, alpha(kT.c ?? WHITE, 0.88), { wt: kT.wt, ls: kT.ls }),
      // two lines at a fixed height, so the card (and the path under it) never changes size between units
      colN({ h: 44, jc: 'c' }, tx(it.title, Math.min(hT.z ?? 20, 18), hT.c ?? WHITE, { wt: hT.wt, ln: 2, lh: 22 })),
      colN({ p: [4, 0, 0, 0] }, row({ h: 6, r: 3, bg: barB.bg, clip: true }, it.pct > 0 ? colN({ h: 6, r: 3, bg: WHITE, pw: Math.max(0.04, it.pct) }) : null))),
    // a chunky button in the unit's colour with a darker lip that sinks when pressed (Duolingo's guidebook)
    colN({ w: 54, h: 50, r: 14, jc: 'c', al: 'c', bg: bb.bg, bd: [2, bb.edge?.[1] ?? alpha(WHITE, 0.35)], edge: [4, bb.edge?.[1] ?? alpha(WHITE, 0.35)], tap: tp.on(() => { haptic(); location.hash = `#/learn/c/${c}/${it.u.id}/guide`; }), label: ct('c.guidebook') },
      img(bookK, 26))));
}

async function stepNode(s: Step, i: number, tp: Taps, L: Look, act: (a: Act) => void, S: string[], buddy = '', jumpHere?: () => void): Promise<N> {
  const lead = s.k !== 'chest' && s.lead;
  const stepC = `lp-step${lead ? ' is-current' : ''}`;
  let node: N;
  if (s.k === 'chest') {
    const cz = cssSize('chest', [...S, stepC, 'lp-chest']).w || 76;
    const key = await drawn(`cpchest:${s.state}:${cz}`, () => {
      const e = chest(10, s.state, '');
      e.style.width = e.style.height = `${cz}px`;
      if (s.state === 'locked') e.style.filter = 'grayscale(.85) opacity(.7)';
      return e;
    }, cz + 8, cz + 8);
    const ready = s.state === 'ready';
    node = colN({ al: 'c', anim: ready ? 'pulse' : undefined, tap: tp.on(() => {
      if (!ready) { if (s.state === 'locked') toast(ct('c.locked')); return; }
      haptic(); void openPathChest(currentCourse(), s.u, s.title, null);
    }), label: s.label }, img(key, cz + 8));
  } else {
    const cls = `lp-node ${s.state} new hue-theme${s.k === 'coin' ? '' : ' whole'}`, wrapC = [...S, `lp-step${s.state === 'done' ? ' walked' : ''}`, 'lp-nodewrap'];
    // Duolingo's lesson button: round, with a deep darker edge under it (Marwan 2026-12-07: the wide capsule looked awkward)
    const nb = cssBox(`button:${cls}`, wrapC), w = 68, h = 68;
    const ic = cssText(`button:${cls}`, wrapC).c ?? WHITE;
    const glyph = await svgArt(`g:${s.k}:${s.state}:${ic}`, s.glyph, 34, 34, ic);
    const coin = colN({ w, h, r: h / 2, bg: s.legend ? VIOLET[0] : nb.bg, edge: s.legend ? [8, VIOLET[1]] : nb.edge ? [8, nb.edge[1]] : undefined, jc: 'c', al: 'c', tap: tp.on(() => act(s.act)), label: s.label },
      img(glyph, 34));
    // The ring round the coin to do now fills a quarter a round (web .cp-ring: a track in the hue at 22 %, the rounds done).
    const ring = s.state === 'current' && s.k === 'coin';
    let ringN: N | null = null;
    if (ring) {
      const hc = cssBox('lp-ring hue-theme cp-ring', wrapC).bd?.[1] ?? nb.bg!;
      const q = Math.max(0, Math.min(ROUNDS, s.rounds)), rw = w + 22, rh = h + 27;
      const ringK = await svgArt(`cpring:${q}:${hc}:${rw}`, ringSvg(q / ROUNDS, rw, rh), rw, rh, nb.bg!, `0 0 ${rw} ${rh}`);
      ringN = colN({ abs: [-11, null, null, 15 - 11] }, img(ringK, rw, rh));
    }
    // a lesson played without a mistake: a small gold star on its coin
    const perfK = s.k === 'coin' && s.perfect ? await svgArt('cpperf', STAR, 20, 20, '#ffffc800') : '';
    node = colN({ w: w + 30, h: h + 8, al: 'c', jc: 's' }, ringN, colN({ abs: [0, null, null, 15] }, coin),
      perfK ? colN({ abs: [-2, null, null, 15 + w - 22], w: 28, h: 28, r: 14, bg: '#ffffffff', edge: [3, '#ffe6a800'], jc: 'c', al: 'c', label: ct('c.perfectStar') }, img(perfK, 20)) : null,
      // the user's character beside the step to do now, on the side away from the path's swing; the button stays centred under START
      buddy ? colN({ abs: [h + 8 - 74, null, null, s.x > 0 ? -64 : w + 38] }, tp.actor('buddy', buddy, 56, 74)) : null);
  }
  const capT = cssText('lp-cap', [...S, stepC]);
  const trail: N[] = []; // no dotted trail (Duolingo's)
  let start: N | null = null;
  if (lead || jumpHere) {
    const sB = cssBox('lp-start', [...S, stepC]), sT = cssText('lp-start', [...S, stepC]);
    const tipK = await svgArt(`start-tip:${sB.bd?.[1]}`, '<path d="M0 0h16L8 9z" fill="currentColor"/>', 16, 9, sB.bd?.[1] ?? L.line, '0 0 16 9');
    // the web's .lp-start sits 42 px above the coin (position: absolute), over the ring: a 36 px slot it overflows downward.
    // START opens the lesson like its coin (QA run 147: people tap the bubble, as on Duolingo).
    const startTap = jumpHere ? tp.on(() => { haptic(); jumpHere(); }) : s.k !== 'chest' ? tp.on(() => act(s.act)) : undefined;
    start = colN({ h: 42 - (cssSize('lp-step', S).gap || 6), al: 'c' }, colN({ al: 'c', fit: true, anim: 'bob', id: lead ? 'start' : undefined, tap: startTap, label: jumpHere ? ct('c.jump') : s.label },
      row({ ...sB, fit: true }, tx((lead ? ct('c.start') : ct('c.jump')).toUpperCase(), sT.z!, sT.c!, { wt: sT.wt, ls: sT.ls })), img(tipK, 16, 9)));
  }
  return colN({ al: 'c', gap: cssSize('lp-step', S).gap || 6, dx: s.x, k: `s${s.label}` },
    ...trail, start,
    node,
    s.k !== 'chest' && s.cap ? tx(s.cap, capT.z!, capT.c!, { wt: capT.wt, ta: 'c' }) : null);
}

/** A quarter-step ring round the current coin (the web's .cp-ring): a soft track and the rounds done, in the hue. */
function ringSvg(p: number, w: number, h: number): string {
  const sw = 6, rx = (w - sw) / 2, ry = (h - sw) / 2, cx = w / 2, cy = h / 2;
  const len = Math.PI * (3 * (rx + ry) - Math.sqrt((3 * rx + ry) * (rx + 3 * ry)));
  // drawn turned a quarter so the arc starts at the top, so its radii are swapped first
  return `<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" fill="none" stroke="currentColor" stroke-opacity=".22" stroke-width="${sw}"/>`
    + (p > 0 ? `<ellipse cx="${cx}" cy="${cy}" rx="${ry}" ry="${rx}" fill="none" stroke="currentColor" stroke-width="${sw}" stroke-dasharray="${len * p} ${len}" transform="rotate(-90 ${cx} ${cy})"/>` : '');
}

// ---------- the course picker (#/learn/courses) ----------

/** Mounts the course picker on the phone: every course, the one picked marked; a tap picks it and goes back to Learn. */
export function mountPicker(root: HTMLElement): () => void {
  root.append(tabBar('learn'));
  const scr = surface('course-pick', root, async (tp, L) => {
    const now = currentCourse();
    const groups = await courseGroups();
    const backK = await svgArt(`back:${dir()}`, dir() === 'rtl' ? '<path d="M9 5l7 7-7 7" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/>'
      : '<path d="M15 5l-7 7 7 7" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/>', 22, 22, L.text);
    const top = row({ p: [safe().t + 10, 12, 10, 12], gap: 8, bg: L.bg },
      row({ w: 40, h: 40, r: 20, jc: 'c', tap: tp.on(() => { haptic(); history.length > 1 ? history.back() : (location.hash = '#/learn'); }), label: '‹' }, img(backK, 22)),
      tx(ct('c.pick'), 22, L.text, { wt: 900, grow: 1 }));
    const kids: N[] = [];
    const gT = cssText('h3:gb-h', ['cp-list']);
    // Every course's icon drawn at once (one after another, the first open waited ~0.3 s for them)
    await Promise.all(groups.flatMap((g) => g.rows).map((r) => svgArt(`course:${r.id}:w`, r.icon, 26, 26, WHITE)));
    // The course's Topics first (Marwan 2026-12-07 11:01: one flag in Learn's bar, Topics folded into it)
    const cur = groups.flatMap((g) => g.rows).find((r) => r.id === now);
    if (cur && now !== 'memorise') {
      const rc = 'button:cp-course', P = ['cp-list'];
      const rB = cssBox(rc, P), rZ = cssSize(rc, P), iB = cssBox(`cp-ic hue-${cur.hue}`, [...P, rc]), iZ = cssSize(`cp-ic hue-${cur.hue}`, [...P, rc]);
      const nT = cssText('b:', [...P, rc, 'cp-t']), sT = cssText('small:', [...P, rc, 'cp-t']);
      const [lK, nK] = await Promise.all([svgArt('cp-topics:w', G.list, 26, 26, WHITE), svgArt(`cpm:false:${dir()}:${alpha(L.muted, 0.7)}`, dir() === 'rtl' ? NEXT_RTL : NEXT, 22, 22, alpha(L.muted, 0.7))]);
      kids.push(row({ gap: rZ.gap || 12, al: 'c', ...rB, k: 'topics', tap: tp.on(() => { haptic(); location.hash = `#/learn/c/${now}/topics`; }), label: ct('c.topics') },
        row({ w: iZ.w || 46, h: iZ.h || 46, jc: 'c', al: 'c', ...iB }, img(lK, 26)),
        colN({ grow: 1, gap: 2 }, tx(ct('c.topics'), nT.z!, nT.c ?? L.text, { wt: nT.wt }), tx(cur.name, sT.z!, sT.c ?? L.muted, { wt: sT.wt })),
        img(nK, 22)));
    }
    for (const g of groups) {
      if (g.title) kids.push(colN({ p: [8, 4, 0, 4] }, tx(g.title, gT.z!, gT.c ?? L.muted, { wt: gT.wt, ls: gT.ls })));
      for (const r of g.rows) {
        const on = r.id === now, rc = `button:cp-course${on ? ' on' : ''}`, P = ['cp-list'];
        const rB = cssBox(rc, P), rZ = cssSize(rc, P), iB = cssBox(`cp-ic hue-${r.hue}`, [...P, rc]), iZ = cssSize(`cp-ic hue-${r.hue}`, [...P, rc]);
        const nT = cssText('b:', [...P, rc, 'cp-t']), sT = cssText('small:', [...P, rc, 'cp-t']), dT = cssText('small:cp-done', [...P, rc, 'cp-t']);
        const icK = await svgArt(`course:${r.id}:w`, r.icon, 26, 26, WHITE);
        const mC = cssText(`cp-mark`, [...P, rc]).c ?? (on ? L.accent : alpha(L.muted, 0.7));
        const mK = await svgArt(`cpm:${on}:${dir()}:${mC}`, on ? TICK : dir() === 'rtl' ? NEXT_RTL : NEXT, 22, 22, mC);
        kids.push(row({ gap: rZ.gap || 12, al: 'c', ...rB, k: r.id,
          tap: tp.on(() => { haptic(); if (r.id !== now) setCourse(r.id); location.hash = '#/learn'; }), label: r.name },
        row({ w: iZ.w || 46, h: iZ.h || 46, jc: 'c', al: 'c', ...iB }, img(icK, 26)),
        colN({ grow: 1, gap: 2 }, tx(r.name, nT.z!, nT.c ?? L.text, { wt: nT.wt }), r.sub ? tx(r.sub, sT.z!, sT.c ?? L.muted, { wt: sT.wt }) : null, r.done ? tx(r.done, dT.z!, dT.c ?? L.accent, { wt: dT.wt }) : null),
        img(mK, 22)));
      }
    }
    return { top, body: colN({ p: [8, 16, 150, 16], gap: cssSize('cp-list').gap || 8 }, ...kids) } satisfies Built;
  }, ['journey-changed', 'sync-arrived', 'theme-changed']);
  return () => scr.gone();
}

/** A level's Download pill (the web's .cp-down): white icon + word on blue, "…" while it downloads, a green tick once kept. */
async function downPill(tp: Taps, c: CourseId, map: CourseMap, lv: number): Promise<N> {
  const P = [...LW, 'lp-list', 'cp-level'], st = levelKept(c, lv);
  const B = cssBox(`button:cp-down${st ? ` ${st}` : ''}`, P), T = cssText(`button:cp-down${st ? ` ${st}` : ''}`, P);
  const ink = T.c ?? WHITE;
  const ic = await svgArt(`cdl:${st ?? ''}:${ink}`, st === 'done' ? TICK : G.down, 18, 18, ink);
  return row({ fit: true, gap: 6, al: 'c', minH: 36, ...B, op: st === 'busy' ? 0.7 : undefined,
    tap: st ? undefined : tp.on(() => downloadLevel(c, map, lv)), label: st === 'done' ? ct('c.downloaded') : ct('c.download') },
    img(ic, 18), st === 'done' ? null : tx(st === 'busy' ? '…' : t('fav.download').toUpperCase(), T.z ?? 14, ink, { wt: 900, ls: 0.4 }));
}
