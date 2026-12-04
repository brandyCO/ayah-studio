// A course's path (#/learn when the course picked is not Memorise) and the course picker (#/learn/courses), laid out
// by the phone from the course's own data (ui/courseModel.ts), never from the page (docs/native.md). No web path is
// built under it. Taps call the same functions the web path calls (courseModel.ts goLesson / openPathChest).
import '../../ui/learn.css';
import '../../ui/learnPath.css';
import '../../ui/course.css';
import { colN, row, lay, canvasMeasure, safe, type N } from '../nativeUi';
import { Taps, alpha, drawn, mix, surface, svgArt, tx, img, type Built, type Look } from './base';
import { COINS, ROUNDS, courseMap, currentCourse, isTopic, keepLevel, setCourse, topics, type CourseId, type CourseMap } from '../../data/courses';
import { LAMPS, lamps } from '../../data/learnLamps';
import { streak } from '../../data/journey';
import { wallet } from '../../data/garden';
import { ct } from '../../i18n/course';
import { dir, t } from '../../i18n';
import { G, courseGroups, courseIcon, courseName, goLesson, openPathChest, pathModel, type Act, type Item, type Step } from '../../ui/courseModel';
import { chest } from '../../ui/chest';
import { lampInner } from './courseViews';
import { lampArt } from '../../ui/learnLamps';
import { star } from '../../ui/lightChip';
import { cssBox, cssIcon, cssSize, cssText } from '../tokens';
import { haptic, toast } from '../../ui/dom';
import { tabBar } from '../../ui/tabs';

export const SID = 'course-path';
const HUE: Record<string, [string, string]> = {
  green: ['#ff17a273', '#ff0e7d58'], teal: ['#ff12a594', '#ff0a7568'], violet: ['#ff7b5ce0', '#ff5a3fb4'],
  amber: ['#ffe8901a', '#ffb46a08'], blue: ['#ff2f9be8', '#ff1d76b8'], rose: ['#ffe0607e', '#ffb23e5a'],
};
const GOLD = ['#ffffc83d', '#ffd99a12'], GREEN = ['#ff58cc02', '#ff58a700'], WHITE = '#ffffffff';
const STAR = G.star;
const sky = (L: Look): [number, string][] => (L.dark
  ? [[0, '#ff14213a'], [0.25, '#ff18304a'], [0.7, '#ff12352c'], [1, '#ff0f2a23']]
  : [[0, '#fffff3dc'], [0.18, '#fffdf6e8'], [0.55, '#ffe9f6ee'], [1, '#ffdcefe3']]);
const lockedOf = (L: Look) => (L.dark ? ['#ff3a4843', '#ff222d29', '#ff8b9d96'] : ['#ffe4ebe7', '#ffc5d0ca', '#ff9aaaa2']);
const tabRoom = () => 64 + safe().b;
const chunky = (label: string, tap: string | undefined, bg: string, edge: string, c = WHITE, o: Partial<N> = {}) =>
  row({ bg, edge: [4, edge], r: 16, minH: 50, jc: 'c', p: [12, 16, 12, 16], tap, label, ...o }, tx(label.toUpperCase(), 16, c, { wt: 900, ls: 0.8, ta: 'c' }));

/** The top bar every course screen shares, as the web's (.lp-top): the course and its picker, then `extra` (Topics,
 *  or the Memorise path's Choose), then the lamps and, once any was earned, the Light. Style from the web's CSS. */
export async function topRow(tp: Taps, L: Look, c: CourseId, extra: N[] = []): Promise<N> {
  const W = ['screen lp', 'lp-top'];
  const bar = cssBox('lp-top', ['screen lp']), pb = cssBox('lp-pill', W), pt = cssText('lp-pill', W), ph = cssSize('lp-pill', W).minH;
  const icC = cssIcon([...W, 'lp-pill']);
  const lampB = cssBox('lp-pill lp-lamps', W), lampT = cssText(lamps().n ? 'lp-pill lp-lamps' : 'lp-pill lp-lamps none', W);
  const caret = cssText('cp-caret', [...W, 'lp-pill cp-chip']);
  const [icK, lampK] = await Promise.all([
    svgArt(`course:${c}:${icC}`, courseIcon(c), 20, 20, icC),
    drawn(`lamp-chip:${lamps().n > 0}`, () => { const e = lampArt(18); e.classList.add('lamp-art'); const b = document.createElement('span'); b.className = `screen lp lp-lamps${lamps().n ? '' : ' none'}`; b.style.display = 'contents'; b.append(e); return b; }, 16, 20)]);
  const pill = (o: Partial<N>, ...k: (N | null)[]) => row({ gap: 6, minH: ph, al: 'c', fit: true, ...pb, ...o }, ...k);
  const lt0 = wallet(), ltC = lt0 > 0 ? cssBox('lt-chip') : null, ltT = cssText('lt-chip');
  const starK = ltC ? await drawn('lt-star:17', () => { const e = star(); e.style.width = e.style.height = '17px'; return e; }, 17, 17) : '';
  return row({ p: [safe().t + (bar.p?.[0] ?? 10), bar.p?.[1] ?? 16, bar.p?.[2] ?? 10, bar.p?.[3] ?? 16], gap: cssSize('lp-top', ['screen lp']).gap || 8, al: 'c', g: bar.g, bg: bar.g ? undefined : alpha(L.bg, 0.92) },
    pill({ tap: tp.on(() => { haptic(); location.hash = '#/learn/courses'; }), label: ct('c.pick') },
      img(icK, 20), tx(courseName(c), pt.z!, pt.c ?? L.text, { wt: pt.wt, ln: 1 }), tx('▾', caret.z!, alpha(pt.c ?? L.text, 0.6))),
    ...extra.map((e) => pill({ tap: e.tap, label: e.label }, ...(e.kids ?? []))),
    row({ grow: 1 }),
    pill({ ...lampB, tap: tp.on(() => { haptic(); void import('../../ui/learnLamps').then((m) => m.lampSheet()); }), label: `${lamps().n}/${LAMPS}` },
      img(lampK, 16, 20), tx(`${lamps().n}/${LAMPS}`, lampT.z!, lampT.c ?? L.text, { wt: lampT.wt })),
    ltC ? row({ gap: 5, al: 'c', fit: true, ...ltC, tap: tp.on(() => void import('../../ui/shop').then((m) => m.openShop())), label: String(lt0) },
      img(starK, 17), tx(lt0.toLocaleString(), ltT.z!, ltT.c ?? L.text, { wt: ltT.wt })) : null);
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
  let map: CourseMap | null = null, failed = false, earlier = 2, ask: { sub: string; go: Act } | null = null, first = true;
  const scr = surface(SID, root, async (tp, L) => {
    if (isTopic(c)) {
      const known = await topics().catch(() => null);
      if (known && !known.some((x) => x.id === c)) { setCourse('memorise'); location.hash = '#/learn'; }
    }
    if (!map && !failed) map = await courseMap(c).catch(() => { failed = true; return null; });
    const top = await topRow(tp, L, c, isTopic(c) || c !== 'memorise' ? [await topPill(tp, 'list', G.list, '', () => { location.hash = `#/learn/c/${c}/topics`; }, ct('c.topics'))] : []);
    if (!map) return { top, body: colN({ p: [60, 24, 0, 24] }, tx(ct('c.offline'), 16, L.text, { ta: 'c' })), sky: sky(L), bg: L.bg };
    const m = pathModel(c, map, earlier);
    const act = (a: Act) => {
      if (a.t === 'locked') { haptic(); toast(ct('c.locked')); return; }
      if (a.t === 'unlock') { haptic(); ask = { sub: ct('c.unlockSub'), go: { t: 'go', u: a.u, n: 'unlock' } }; scr.paint(); return; }
      goLesson(c, a.u, a.n);
    };
    const kids: N[] = [];
    for (const it of m.items) kids.push(await itemNode(it, tp, L, c, map, act, () => { earlier += 6; scr.paint(); }, (lv) => {
      haptic(); ask = { sub: ct('c.jumpSub'), go: { t: 'go', u: map!.levels[lv].units[0], n: 'jump' } }; scr.paint();
    }));
    const body = colN({ p: [12, 16, 150, 16], gap: 18 }, ...kids);
    // The dock: a question (jump here / open early), or Continue to the step to do now.
    let dock: N | undefined;
    if (ask) {
      const q = ask;
      dock = colN({ p: [18, 16, 16, 16], gap: 12, bg: L.card, r: [24, 24, 0, 0], edge: [0, L.line], bd: [1.5, L.line] },
        tx(ct('c.jump'), 20, L.text, { wt: 900 }), tx(q.sub, 15, L.muted, { lh: 21 }),
        chunky(ct('c.jumpGo'), tp.on(() => { ask = null; act(q.go); }), GREEN[0], GREEN[1]),
        chunky(t('common.cancel'), tp.on(() => { ask = null; scr.paint(); }), L.soft, L.line, L.text, { bd: [2, L.line] }));
    } else if (m.next) {
      const n = m.next;
      dock = colN({ p: [10, 16, 12, 16] },
        row({ bg: GREEN[0], edge: [5, GREEN[1]], r: 18, p: [12, 18, 12, 18], gap: 10, tap: tp.on(() => act(n.act)), label: ct('c.continue') },
          colN({ grow: 1, gap: 1 }, tx(ct('c.continue').toUpperCase(), 17, WHITE, { wt: 900, ls: 0.8 }), tx(n.what, 13, alpha(WHITE, 0.9), { ln: 1 })),
          img(await svgArt('star-w', STAR, 26, 26, WHITE), 26)));
    }
    // The first show starts with the step to do now in the middle of the screen (laid out here, nothing read from the page).
    let at: number | undefined;
    if (first) {
      first = false;
      at = startAt(body, top);
    }
    return { top, body, dock, dockB: tabRoom(), sky: sky(L), bg: L.bg, at };
  }, ['journey-changed', 'sync-arrived', 'theme-changed', 'lamps-changed', 'garden-changed', 'my-look']);
  return () => scr.gone();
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

async function itemNode(it: Item, tp: Taps, L: Look, c: CourseId, map: CourseMap, act: (a: Act) => void, more: () => void, jump: (lv: number) => void): Promise<N> {
  if (it.k === 'earlier') return row({ self: 'c', w: 52, h: 40, r: 20, jc: 'c', bg: L.soft, bd: [1.5, L.line], tap: tp.on(() => { haptic(); more(); }), label: '⌃' }, tx('⌃', 20, L.muted));
  if (it.k === 'level') {
    return row({ gap: 8, p: [8, 4, 0, 4], k: `lv${it.lv}` },
      tx(it.title.toUpperCase(), 13, it.locked ? L.muted : L.text, { wt: 900, ls: 0.5, grow: 1 }),
      it.locked ? row({ p: [7, 14, 7, 14], r: 99, fit: true, bg: L.card, bd: [2, L.line], edge: [3, L.line], tap: tp.on(() => jump(it.lv)), label: ct('c.jump') },
        tx(ct('c.jump'), 13, L.accent, { wt: 900 })) : null,
      it.download ? row({ w: 36, h: 36, r: 18, jc: 'c', bg: L.card, bd: [2, L.line], tap: tp.on(() => void keepLevel(c, map, it.lv).then((n) => toast(n ? ct('c.downloaded') : ct('c.offline')))), label: ct('c.download') },
        img(await svgArt('down', G.down, 18, 18, L.text), 18)) : null);
  }
  const steps: N[] = [];
  const hue = HUE[it.k === 'gate' ? 'amber' : it.hue] ?? HUE.green;
  for (const s of it.steps) steps.push(await stepNode(s, tp, L, c, act, hue));
  if (it.k === 'gate') return colN({ al: 'c', gap: 0, k: `gate${it.lv}` }, ...steps);
  const [hc, he] = HUE[it.hue] ?? HUE.green;
  const bookK = await svgArt('book-w', G.book, 18, 18, WHITE);
  const banner = row({ bg: hc, edge: [5, he], r: 20, p: [14, 14, 14, 16], gap: 10, k: `b${it.u.id}` },
    colN({ grow: 1, gap: 3 },
      tx(it.kicker.toUpperCase(), 12, alpha(WHITE, 0.85), { wt: 900, ls: 0.5 }),
      tx(it.title, 19, WHITE, { wt: 900, lh: 24 }),
      tx(it.sub, 13, alpha(WHITE, 0.9)),
      row({ h: 6, r: 3, bg: alpha(WHITE, 0.3), clip: true, al: 's', p: [0, 0, 0, 0] }, it.pct > 0 ? colN({ h: 6, r: 3, bg: WHITE, pw: Math.max(0.04, it.pct) }) : null)),
    colN({ al: 'c', gap: 3, p: [8, 10, 8, 10], r: 14, bg: alpha(WHITE, 0.18), bd: [2, alpha(WHITE, 0.35)], fit: true,
      tap: tp.on(() => { haptic(); location.hash = `#/learn/c/${c}/${it.u.id}/guide`; }), label: ct('c.guidebook') },
    img(bookK, 18), tx(ct('c.guidebook'), 11, WHITE, { wt: 900 })));
  return colN({ gap: 14, k: `u${it.u.id}` }, banner, colN({ gap: 14, al: 'c', p: [4, 0, 8, 0] }, ...steps));
}

async function stepNode(s: Step, tp: Taps, L: Look, c: CourseId, act: (a: Act) => void, hue: [string, string]): Promise<N> {
  const [lk, le, lic] = lockedOf(L);
  if (s.k === 'chest') {
    const key = await drawn(`cpchest:${s.state}`, () => {
      const e = chest(10, s.state, '');
      e.style.width = e.style.height = '76px';
      if (s.state === 'locked') e.style.filter = 'grayscale(.85) opacity(.7)';
      return e;
    }, 84, 84);
    const ready = s.state === 'ready';
    return colN({ al: 'c', dx: s.x, k: `ch${s.u.id}`, anim: ready ? 'pulse' : undefined, tap: tp.on(() => {
      if (!ready) { if (s.state === 'locked') toast(ct('c.locked')); return; }
      haptic(); void openPathChest(c, s.u, s.title, null);
    }), label: s.label }, img(key, 84));
  }
  const big = s.k !== 'coin';
  const w = big ? 84 : 72, h = big ? 76 : 66;
  const [fill, edge, ic] = s.state === 'done' ? [GOLD[0], GOLD[1], WHITE] : s.state === 'current' ? [hue[0], hue[1], WHITE] : [lk, le, lic];
  const glyph = await svgArt(`g:${s.k}:${s.state}:${ic}`, s.glyph, 34, 34, ic);
  const coin = colN({ w, h, r: h / 2, bg: fill, edge: [7, edge], jc: 'c', al: 'c', tap: tp.on(() => act(s.act)), label: s.label },
    s.state === 'locked' ? null : colN({ abs: [5, null, null, w * 0.3], w: w * 0.4, h: 5, r: 3, bg: alpha(WHITE, 0.3) }),
    img(glyph, 34));
  // The ring fills a quarter a round (Duolingo's levels inside a node).
  let node: N = coin;
  if (s.state === 'current' && s.k === 'coin') {
    const q = Math.max(0, Math.min(ROUNDS, s.rounds));
    const ringK = await svgArt(`ring${q}`, ringSvg(q / ROUNDS), 100, 96, hue[0], '0 0 100 96');
    node = colN({ w: 100, h: 96, jc: 'c', al: 'c' }, colN({ abs: [0, 0, null, 0], h: 96 }, img(ringK, 100, 96)), coin);
  }
  const startK = s.lead ? await svgArt('start-tip', '<path d="M0 0h20L10 9z" fill="currentColor"/>', 20, 9, L.card, '0 0 20 9') : '';
  return colN({ al: 'c', gap: 4, dx: s.x, k: `s${s.label}`, id: s.lead ? 'start' : undefined },
    s.lead ? colN({ al: 'c', fit: true, anim: 'bob' },
      row({ p: [8, 14, 8, 14], r: 12, bg: L.card, bd: [2, L.line], fit: true }, tx(ct('c.start'), 15, hue[0], { wt: 900, ls: 0.6 })),
      img(startK, 20, 9)) : null,
    node,
    s.cap ? tx(s.cap, 13, s.state === 'locked' ? L.muted : L.text, { wt: 900, ta: 'c' }) : null);
}

/** A quarter-step ring round the current coin: a soft track and the rounds done in the course's green. */
function ringSvg(p: number): string {
  const r = 44, cx = 50, cy = 48, len = 2 * Math.PI * r;
  return `<circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="currentColor" stroke-opacity=".22" stroke-width="7"/>`
    + (p > 0 ? `<circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="currentColor" stroke-width="7" stroke-linecap="round" stroke-dasharray="${len * p} ${len}" transform="rotate(-90 ${cx} ${cy})"/>` : '');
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
    for (const g of groups) {
      if (g.title) kids.push(colN({ p: [8, 4, 0, 4] }, tx(g.title.toUpperCase(), 13, L.muted, { wt: 900, ls: 0.5 })));
      for (const r of g.rows) {
        const [hc] = HUE[r.hue] ?? HUE.green;
        const icK = await svgArt(`course:${r.id}:w`, r.icon, 26, 26, WHITE);
        const on = r.id === now;
        kids.push(row({ gap: 12, p: [12, 14, 12, 14], r: 18, bg: on ? mix(L.accent, L.card, 0.1) : L.card, bd: [2, on ? L.accent : L.line], edge: [4, on ? L.accent : L.line], k: r.id,
          tap: tp.on(() => { haptic(); if (r.id !== now) setCourse(r.id); location.hash = '#/learn'; }), label: r.name },
        row({ w: 48, h: 48, r: 14, jc: 'c', bg: hc }, img(icK, 26)),
        colN({ grow: 1, gap: 2 }, tx(r.name, 16, L.text, { wt: 900 }), r.sub ? tx(r.sub, 13, L.muted, { wt: 600 }) : null, r.done ? tx(r.done, 12, L.accent, { wt: 800 }) : null)));
      }
    }
    return { top, body: colN({ p: [8, 16, 150, 16], gap: 10 }, ...kids) } satisfies Built;
  }, ['journey-changed', 'sync-arrived', 'theme-changed']);
  return () => scr.gone();
}
