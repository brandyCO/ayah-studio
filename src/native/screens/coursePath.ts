// A course's path (#/learn when the course picked is not Memorise) and the course picker (#/learn/courses), laid out
// by the phone from the course's own data (ui/courseModel.ts), never from the page (docs/native.md). No web path is
// built under it. Taps call the same functions the web path calls (courseModel.ts goLesson / openPathChest).
import { playerRoom } from '../readerBars';
import '../../ui/learn.css';
import '../../ui/learnPath.css';
import '../../ui/course.css';
import { mainTopBar } from './mainTop';
import { colN, row, lay, canvasMeasure, safe, textScale, type N } from '../nativeUi';
import { MOCK, Taps, alpha, drawn, drawnLater, holdLeave, iconArt, iconBtn, mix, surface, svgArt, tx, img, ui, type Built, type Look, lightStarK } from './base';
import { lessonFromPath } from '../courseUi';
import { DEFAULT, encode, figureSvg, parse } from '../../ui/figure';
import { afterMoment, whenQuiet } from '../../quiet';
import { unreadCount } from '../../data/notifs';
import { nt } from '../../i18n/notifs';
import { flame, flameTier } from '../../ui/flame';
import { COINS, ROUNDS, UNIT_ROUNDS, roundsDone, courseMap, currentCourse, isTopic, keepLevel, setCourse, topics, type CourseId, type CourseMap, type Unit } from '../../data/courses';
import { LAMPS, lamps } from '../../data/learnLamps';
import { claimGoal, goalClaimed, stats, streak } from '../../data/journey';
import { dayKey } from '../../data/readLog';
import { wallet } from '../../data/garden';
import { ct } from '../../i18n/course';
import { dir, intlLoc, lang, t } from '../../i18n';
import { methodCoins } from '../../data/hadithMethod';
import '../../i18n/late'; // the English strings outside the first page
import { CARET, NEXT, NEXT_RTL, SWAY_MAX, TICK, hueOf, G, courseTip, downloadLevel, levelKept, tipNext, tipText, courseGroups, courseIcon, courseName, coursePractice, goLesson, openPathChest, placeAsk, levelAsk, pathModel, takeDueChests, type Act, type ChestStep, type Item, type PathModel, type Step } from '../../ui/courseModel';
import { reviewWaiting, softReview } from '../../data/courseModel';
import { chest, chestTier } from '../../ui/chest';
import { lampInner } from './courseViews';
import { dayRing } from './dayRing';
import { boostChip, boostChipGone } from './boostChip';
import { lampArt } from '../../ui/learnLamps';
import { star } from '../../ui/lightChip';
import { cssBox, cssIcon, cssSize, cssText, cssVal } from '../tokens';
import { haptic, toast } from '../../ui/dom';
import { tabBar } from '../../ui/tabs';
import { LIVING, livingEl } from '../../ui/livingPics';
import { livingMake, livingNow } from '../livingKit';
import { motifEl, scenePictures } from '../../ui/surahTheme';
import { myFigureCode } from '../../ui/actor';
import { normalize } from '../../ui/figure';
import { dpr } from '../stage';
import { BUD_H, BUD_W, CHEST_H, COIN_GOLD, CY, LOCK, NODE_H, NODE_W, STEP_GAP, TICK_GOLD, burstN, coinFace, buddyAt, buddyStars, chestBox, ringN, type Coin } from '../pathCoin';
import { closeCoinTip, coinTip } from '../coinTip';
import { account } from '../../cloud/auth';
import type { CourseFriend } from '../../together/ranks';
import { charState } from '../../ui/charStates';

export const SID = 'course-path';
const GREEN = ['#ff58cc02', '#ff58a700'], WHITE = '#ffffffff';
const STAR = G.star;
/** The stars under the character: lit gold, else Duolingo's night grey (a soft grey by day). */
export const STAR_ON = '#ffffc800';
export const starOff = (L: Look) => (L.dark ? '#ff37464f' : '#ffd5dadd');
/** A picture beside a step not reached yet: Duolingo's grey silhouette (one flat grey, the shapes inside only just showing),
 *  in the locked coins' greys, by the app's own theme (the CSS rule followed the phone's). */
export function silhouette(e: HTMLElement, dark: boolean): void {
  e.classList.add('grey');
  e.style.filter = dark ? 'grayscale(1) contrast(.28) brightness(.62)' : 'grayscale(1) contrast(.2) brightness(1.55)';
}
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
/** The size (before the phone's text scale) at which a one-line heading fits `max`: a big text size never wraps it. */
function fitZ(text: string, z: number, wt: number, max: number, ls = 0): number {
  try {
    const cx = document.createElement('canvas').getContext('2d')!, ts = textScale();
    for (let s = z; s > 12; s--) {
      cx.font = `${wt} ${s * ts}px Nunito, sans-serif`;
      if (cx.measureText(text).width + text.length * ls * ts <= max) return s;
    }
    return 12;
  } catch { return z; }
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
  const home = homeArrow(SID, () => scr);
  // the pinned card changing to the next unit while scrolling (Marwan 22 Dec, "smoothly changing colours and titles"): the
  // card it was stays under the new one for the change, then goes (`pinPrev`); `pinDir` 1 = down the path, -1 = back up
  let pinPrev: string | null = null, pinDir = 1, pinKey = 0, pinT = 0;
  // The live moment after a lesson (path idea 8): a step passed since the path was last seen, the pictures it reached,
  // played once; the user's character waves at today's step each time the path opens.
  let live: Live | null = null, waveDue = true;
  // Path chests the lesson made ready: opened here once its reward flow is over (courseModel.ts pathReturn), after the
  // live moment, one after another; a chest left behind (the learner went on) stays on the path to tap.
  let chests: ChestStep[] = [], chestsBusy = false, laid: Record<string, [number, number, number, number]> | null = null;
  // Friends on the path (path idea 9): who reached which unit, asked once each time the path opens; this player's own
  // place sent when it moves.
  let friends: CourseFriend[] = [], friendsDue = true, placeSent = -1;
  let map: CourseMap | null = null, failed = false, earlier = 2, ask: { sub: string; go: Act; title?: string; label?: string; alt?: { label: string; go: Act }; alt2?: { label: string; go: Act } } | null = null, first = true, warmed = false, asksDone = false;
  const scr = surface(SID, root, async (tp, L) => {
    if (isTopic(c)) {
      const known = await topics().catch(() => null);
      if (known && !known.some((x) => x.id === c)) { setCourse('memorise'); location.hash = '#/learn'; }
    }
    if (!map && !failed) map = await courseMap(c).catch(() => { failed = true; return null; }); await (await import('../../ui/courseRun')).unitTitlesReady;
    const tip = courseTip();
    hi = { tip, unit: false, level: false };
    // Topics lives in the course picker now (one flag in the bar, like Duolingo's); its tip points at the flag
    const top = await topRow(tp, L, c, [], 'streak', tip === 'topics');
    if (!map) return { top, body: colN({ p: [36, 0, 0, 0] }, await (await import('./emptyNote')).emptyNote(tp, L, { k: 'cp-off', line: ct('c.offline'), icon: 'book' })), sky: sky(L), bg: L.bg };
    const m = pathModel(c, map, earlier);
    if (/^#\/learn\/?$/.test(location.hash)) {
      const f = seenDiff(c, m); if (f) live = f;
      if (!document.hidden) chests.push(...takeDueChests(c, m).filter((x) => !chests.some((y) => y.u.id === x.u.id)));
      const at = m.items.find((x) => x.k === 'unit' && x.steps.some((y) => y.k !== 'chest' && y.lead));
      if (at?.k === 'unit' && at.flat !== placeSent && account()) { placeSent = at.flat; const fl = at.flat; whenQuiet(() => { void import('../../together/ranks').then((r) => r.sendCoursePlace(c, fl)).catch(() => {}); }, 1500, 8000); }
      if (friendsDue) { friendsDue = false; loadFriends(); }
    }
    const side = sideChest(c, m), power = powerChest(c, m, side);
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
    // today's lesson while a review is softly due: the review is offered first (as Continue did before the screens upgrade)
    const start = (s: Step, a: Act) => {
      const pr = coursePractice(c, map!);
      if (s.k !== 'chest' && s.lead && pr && a.t === 'go' && softReview(c)) { ask = { title: ct('c.mreviewGo'), sub: ct('c.mreviewSoft'), go: { t: 'go', u: pr.u, n: 'review' }, label: ct('c.mreviewGo'), alt: { label: ct('c.mreviewOn'), go: a } }; scr.paint(); return; }
      act(a);
    };
    // Duolingo's popover (coinTip.ts): a tap on a coin opens its card under it; a coin whose place is not known yet, a
    // unit's unlock test and Legendary open as before
    const tipAt = (id: string, s: Step, ti: TipInfo) => {
      if (s.k === 'chest') return;
      // a question in the dock (new to this course, jump here…) gives way: tapping a coin is the answer (rig run 356: the
      // popover opened over it)
      if (ask) { ask = null; asksDone = true; scr.paint(); }
      const r = laid?.[id], a = s.act;
      if (!r || a.t === 'unlock' || a.t === 'legend') { act(a); return; }
      haptic();
      const locked = a.t === 'locked', done = s.state === 'done';
      void coinTip({ at: [r[0], r[1] - sy, r[2], r[3]], L, title: ti.title, sub: locked ? ct('c.locked') : ti.sub, face: ti.face, lip: ti.lip, locked,
        go: locked ? undefined : { label: done ? ct('c.practice') : ct('c.start'), c: ti.face, xp: done ? undefined : 15, run: () => start(s, a) },
        alt: locked ? { label: ct('c.topics'), run: () => { location.hash = `#/learn/c/${c}/topics`; } } : undefined });
    };
    // the course's own questions, one a visit: once one is answered or put away, the next waits for the next visit
    if (!ask && !tip && !asksDone) { const pa = placeAsk(c, map) ?? levelAsk(c, map); if (pa) ask = pa; }
    const kids: N[] = [];
    // which unit opens a locked level (its first lesson says Jump here) and which is first on screen, then every item
    // built at once (one after another, each waiting for its pictures, the path took seconds to open)
    let jumpLv: number | null = null, firstUnit = true;
    units = [];
    const plan: { it: Item; o: { first: boolean; jumpLv: number | null; live: Live | null; side: Side | null; power: Power | null; friends: CourseFriend[] } }[] = [];
    for (const it of m.items) {
      if (it.k === 'level') { jumpLv = it.locked ? it.lv : null; continue; }
      plan.push({ it, o: { first: it.k === 'unit' && firstUnit, jumpLv: it.k === 'unit' ? jumpLv : null, live, side, power, friends: it.k === 'unit' ? friends.filter((f) => f.u === it.flat) : [] } });
      if (it.k === 'unit') { units.push(it); firstUnit = false; jumpLv = null; }
    }
    const jumpTo = (u: Unit) => { haptic(); ask = { sub: ct('c.jumpSub'), go: { t: 'go', u, n: 'here' } }; scr.paint(); };
    for (const k of await Promise.all(plan.map((x) => itemNode(x.it, tp, L, c, map!, act, () => { earlier += 6; scr.paint(); }, jumpTo, { ...x.o, tip: tipAt })))) if (k) kids.push(k);
    // The unit card pinned under the top bar: the unit whose divider last passed under it as the path scrolls (Duolingo's).
    if (!units.some((u) => u.u.id === pinId)) {
      const lead = units.find((u) => u.steps.some((x) => x.k !== 'chest' && x.lead));
      pinId = (lead ?? units[0])?.u.id ?? null;
    }
    const topAll = await pinTop(tp, L, top);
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
        chunky(t('common.cancel'), tp.on(() => { ask = null; asksDone = true; scr.paint(); }), L.soft, L.line, L.text, { bd: [2, L.line] }));
    } else if (m.next || coursePractice(c, map)) {
      // No Continue bar (Duolingo's path: today's coin, its START and its popover start the lesson; screens upgrade
      // 2026-12-24). Today's ring and Practice float at the side, within the thumb's reach, clear of the coins.
      const pr = coursePractice(c, map);
      const bK = pr ? await svgArt('lp-bolt', G.bolt, 24, 24, WHITE) : '';
      dock = row({ p: [10, 16, 16, 16], jc: 'e' }, colN({ w: 60, gap: 10, al: 'c' },
        colN({ r: 30, edge: [4, L.line], bd: [2, L.line], bg: L.card }, await dayRing(tp, L, () => scr.paint())),
        pr ? colN({ w: 60, h: 60, r: 18, jc: 'c', al: 'c', gap: 1, bg: '#ffff9f1c', edge: [5, '#ffcc7a0a'], tap: tp.on(() => {
          haptic();
          const rv = reviewWaiting(c), timed = timedOk(c) ? { label: ct('c.timed'), go: { t: 'go', u: pr.u, n: 'timed' } as Act } : undefined, mist = { label: ct('c.practiceMistakes'), go: { t: 'go', u: pr.u, n: 'practice' } as Act };
          ask = rv ? { title: ct('c.dr'), sub: ct('c.drSub', { n: rv }), go: { t: 'go', u: pr.u, n: 'review' }, label: ct('c.drGo'), alt: mist, alt2: timed }
            : { title: ct('c.practice'), sub: ct('c.practiceHub'), go: mist.go, label: mist.label, alt: timed };
          scr.paint(); }), label: ct('c.practice') },
          img(bK, 24), tx(ct('c.practice'), 10, WHITE, { wt: 900, ln: 1 }),
          reviewWaiting(c) ? colN({ w: 14, h: 14, r: 7, bg: '#ffff4b4b', abs: [-4, -4, null, null] }) : null) : null));
    }
    // Boost hours: a glowing 2× chip over today's ring while XP counts double.
    const boost = !tip && !ask && dock ? boostChip(() => scr.paint()) : null;
    if (boost) dock = colN({ gap: 2 }, boost, dock);
    // Back to my place: the arrow over the dock once the step to do now is scrolled out of sight (only with the plain dock).
    const leadHue = units.find((u) => u.steps.some((x) => x.k !== 'chest' && x.lead))?.hue ?? units[0]?.hue;
    dock = await home.dock(tp, L, startAt(body, topAll), dock, !tip && !ask, leadHue ? unitInk(leadHue) : null);
    // The first show starts with the step to do now in the middle of the screen (laid out here, nothing read from the page).
    let at: number | undefined;
    if (first) {
      first = false;
      // after a lesson the path opens on the coin just played: the live moment glides on from there to today's step
      at = startAt(body, topAll, live && !live.played && live.fromId && !matchMedia('(prefers-reduced-motion: reduce)').matches ? live.fromId : 'start');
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
  /** The top bar with the unit card pinned under it (the card it was under the new one while they change). */
  // the bar itself as the last full build made it (its buttons are that build's): only the card changes while scrolling
  let barN: N | null = null;
  async function pinTop(tp: Taps, L: Look, top?: N): Promise<N> {
    if (top) barN = top; else top = barN ?? await topRow(tp, L, c, [], 'streak', courseTip() === 'topics');
    const pinIt = units.find((u) => u.u.id === pinId), prevIt = pinPrev && pinPrev !== pinId ? units.find((u) => u.u.id === pinPrev) : undefined;
    const fsOf = (u: Extract<Item, { k: 'unit' }>) => friends.filter((f) => f.u === u.flat);
    const drop = !!live && live.done && pinDir > 0 && live.opened.has(`${pinId}:*`) && Date.now() % 1e8 - live.at < 6000;
    return pinIt ? colN({}, top, await unitCard(pinIt, tp, c, fsOf(pinIt), prevIt ? { from: prevIt, fromFs: fsOf(prevIt), dir: pinDir, key: pinKey, drop } : undefined)) : top;
  }
  // The pinned card follows the unit whose divider has reached the top of the path (its place in the body, from our
  // own layout, against the body's scroll); the unit before the first divider until then.
  const repin = () => {
    if (!units.length) return;
    let id = units[0].u.id;
    for (const [u, y] of divs) if (y - sy <= 12) id = u;
    if (id === pinId) return;
    // the new unit's colour comes in over the old card's (.3 s), the old title leaves as the new one rises in (.25 s),
    // with a light tick; scrolling back up plays it the other way
    const oi = units.findIndex((u) => u.u.id === pinId), ni = units.findIndex((u) => u.u.id === id);
    pinPrev = oi >= 0 ? pinId : null; pinDir = ni >= oi ? 1 : -1; pinKey = (pinKey + 1) % 1e6; pinId = id;
    // only the top is built and sent: the path below stays as the phone has it
    haptic(4); scr.paintTop(pinTop);
    window.clearTimeout(pinT);
    const k = pinKey;
    pinT = window.setTimeout(() => { if (!dead && pinKey === k && pinPrev) { pinPrev = null; scr.paintTop(pinTop); } }, 460);
  };
  let off: { remove: () => void } | null = null, dead = false, soonT = 0;
  cpSoon = () => { if (!soonT && !dead) soonT = window.setTimeout(() => { soonT = 0; if (!dead) scr.paint(); }, 400); };
  void ui().addListener('scroll', (e) => { if (e.sid !== SID) return; sy = e.y; repin(); home.scrolled(sy); }).then((h) => { if (dead) h.remove(); else off = h; }).catch(() => {});
  root.addEventListener('screen-shown', () => { waveDue = true; friendsDue = true; });
  // the reward flow ended with the path already on screen: built again, so its chests are taken and opened
  const onDue = (e: Event) => { if ((e as CustomEvent).detail === c && !dead && !document.hidden && /^#\/learn\/?$/.test(location.hash)) scr.paint(); };
  addEventListener('course-chests-due', onDue);
  const openDue = (ms: number) => {
    if (!chests.length || chestsBusy) return;
    const list = chests;
    chests = []; chestsBusy = true;
    setTimeout(() => void (async () => {
      for (const s of list) {
        if (dead || document.hidden || !/^#\/learn\/?$/.test(location.hash)) break;
        await afterMoment();
        haptic();
        // the moment starts from the chest on the path when it is on screen (laid rects are the body's, not scrolled)
        const r = laid?.[`chest-${s.u.id}`], top = laid?.__top ? laid.__top[1] + laid.__top[3] : 0;
        const at = r && r[1] - sy > top && r[1] - sy + r[3] < innerHeight - 120
          ? { getBoundingClientRect: () => new DOMRect(r[0], r[1] - sy, r[2], r[3]) } as unknown as HTMLElement : null;
        await openPathChest(c, s.u, s.title, at).catch(() => {});
      }
      chestsBusy = false;
      if (!dead) scr.paint();
    })(), ms);
  };
  function loadFriends() {
    const bench = MOCK() ? (globalThis as { __cpFriends?: CourseFriend[] }).__cpFriends : undefined;
    if (bench) { friends = bench; return; }
    if (!account()) { friends = []; return; }
    void import('../../together/ranks').then(async (r) => {
      const kept = r.peekKept<CourseFriend[]>(`cf:${c}`);
      if (kept && !friends.length) { friends = kept; scr.paint(); }
      const v = await r.courseFriends(c, true).catch(() => null);
      if (v && JSON.stringify(v) !== JSON.stringify(friends)) { friends = v; if (!dead) scr.paint(); }
    }).catch(() => {});
  }
  scr.onLaid((l) => {
    if (dead || document.hidden || !/^#\/learn\/?$/.test(location.hash)) return;
    laid = l;
    const lv = live, me = () => scr.actor('buddy');
    if (lv && !lv.played) {
      lv.played = true; waveDue = false;
      if (matchMedia('(prefers-reduced-motion: reduce)').matches) { openDue(400); return; }
      // the moment itself plays on the phone's clock (stepNode's Fx); here only what the page does at its beats: a tap
      // as the coin turns gold, the character's cheer as today's step catches the light, then any chest the lesson left
      if (lv.done) setTimeout(() => { if (!dead) haptic(); }, 760);
      const t1 = lv.t1 || 0.9;
      // the path glides (0.4 s, decelerating) so today's step sits in the middle while the trail lights up to it
      const to = lv.todayId ? l[lv.todayId] : undefined, topH = l.__top?.[3] ?? 0;
      if (to && lv.t1) {
        // a unit just opened: its divider glides up under the pinned card, which changes to it (Duolingo's new unit)
        const dv = lv.newU ? divs.find(([u]) => u === lv.newU)?.[1] : undefined;
        const want = dv != null ? Math.max(0, Math.round(dv - 4)) : Math.max(0, Math.round(to[1] + to[3] / 2 - topH - 0.45 * (innerHeight - topH - 160)));
        if (Math.abs(want - sy) > 24) setTimeout(() => { if (!dead) void ui().move({ sid: SID, sy: want, ms: 400 }).catch(() => {}); }, 950);
      }
      if (lv.t1) setTimeout(() => { if (!dead) haptic(); }, t1 * 1000);
      if (lv.hop) {
        // once it has caught the light (0.3 s), the character hops from the coin just passed on to it
        setTimeout(() => {
          if (dead) return;
          lv.hopped = true;
          if (scr.moveActor('buddy', 'buddy-to', 340)) charState(me(), 'tap', { k: 0.7 });
          setTimeout(() => { if (!dead) scr.paint(); }, 420);
        }, (t1 + 0.3) * 1000);
      } else setTimeout(() => { if (!dead) charState(me(), 'cheer', { ms: 1400 }); }, t1 * 1000);
      // then its Start popover opens (Duolingo's), unless a chest the lesson left opens first
      const after = (t1 + (lv.hop ? 0.8 : 0.7)) * 1000;
      if (chests.length) openDue(after);
      else if (lv.t1) setTimeout(() => { if (!dead && tipToday && /^#\/learn\/?$/.test(location.hash)) tipToday(); }, after);
      return;
    }
    if (waveDue) { waveDue = false; setTimeout(() => { if (!dead) charState(me(), 'wave', { ms: 1600 }); }, 500); }
    openDue(600);
  });
  return () => { dead = true; void closeCoinTip(true); off?.remove(); removeEventListener('course-chests-due', onDue); boostChipGone(); scr.gone(); };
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
export function startAt(body: N, top: N, id = 'start'): number | undefined {
  try {
    const cx = document.createElement('canvas').getContext('2d')!;
    const m = canvasMeasure(cx);
    const rtl = dir() === 'rtl';
    const b = lay(body, innerWidth, m, rtl), tb = lay(top, innerWidth, m, rtl);
    let y: number | null = null;
    const find = (n: N, bx: { y: number; kids?: { y: number }[] }, oy: number) => {
      oy += bx.y;
      if (n.id === id) { y = oy; return; }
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
/** The pinned unit card's height (Duolingo's one-line banner). */
const CARD_H = 68;
const VIOLET: [string, string] = ['#ffce82ff', '#ffa568cc'];
const unitOf = (hue: string) => [...LW, 'lp-list', `lp-unit hue-${hue}`];
/** A unit's coin face (its step to do now), read from the same CSS the coins use. */
export const unitInk = (hue: string) => cssBox(`button:lp-node current new hue-${hue}`, [...unitOf(hue), 'lp-steps', 'lp-step', 'lp-nodewrap']).bg ?? null;
const HOME_UP = 'M12 19V6M6 11.5 12 5.5l6 6', HOME_DOWN = 'M12 5v13M6 12.5l6 6 6-6';
/** Duolingo's arrow back to the step to do now (24 Dec; a rounded square like the Practice button): it sits over the dock once that step is scrolled more than
 *  0.6 of a screen away, points up or down to it, and a tap glides the path back. Only with the plain dock (no tip or
 *  question). Scrolling repaints the dock alone, and only when the arrow comes, goes or turns. */
export function homeArrow(sid: string, scr: () => { paintDock(make: (tp: Taps, L: Look) => Promise<N>): void }) {
  let at: number | undefined, base: N | null = null, ink: string | null = null, dir: 0 | 1 | -1 = 0, sy = 0;
  const way = (): 0 | 1 | -1 => at == null || !base || Math.abs(sy - at) < innerHeight * 0.6 ? 0 : sy > at ? 1 : -1;
  const go = () => { if (at == null) return; haptic(4); void ui().move({ sid, sy: at, ms: 420 }).catch(() => {}); };
  const node = async (tp: Taps, L: Look, dock: N, d: 1 | -1): Promise<N> => {
    const c = ink ?? L.muted, k = await svgArt(`cp-home:${d}:${c}`, `<path d="${d > 0 ? HOME_UP : HOME_DOWN}" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>`, 24, 24, c);
    return colN({ k: 'home-dock' }, row({ p: [0, 16, 0, 16], jc: 'e', k: `home${d}` }, colN({ w: 60, al: 'c' },
      colN({ w: 52, h: 52, r: 16, jc: 'c', al: 'c', bg: L.card, bd: [2, L.line], edge: [4, L.line], anim: 'pop', tap: tp.on(go), label: ct('c.backHere') }, img(k, 24)))), dock);
  };
  return {
    /** In a full build: the scroll that centres the step to do now, the dock made, whether it is the plain one, the unit's
     *  colour for the arrow. Returns the dock to show. */
    dock: async (tp: Taps, L: Look, step: number | undefined, dock: N | undefined, plain: boolean, colour: string | null) => {
      at = step; base = plain ? dock ?? null : null; ink = colour; dir = way();
      return base && dir ? node(tp, L, base, dir) : dock;
    },
    scrolled: (y: number) => {
      sy = y;
      const d = way(), b = base;
      if (d === dir || !b) return;
      dir = d;
      scr().paintDock((tp, L) => (d ? node(tp, L, b, d) : Promise.resolve(b)));
    },
  };
}

async function itemNode(it: Item, tp: Taps, L: Look, c: CourseId, map: CourseMap, act: (a: Act) => void, more: () => void, jump: (u: Unit) => void, o: { first: boolean; jumpLv: number | null; live?: Live | null; side?: Side | null; power?: Power | null; friends?: CourseFriend[]; tip?: (id: string, s: Step, ti: TipInfo) => void }): Promise<N | null> {
  if (it.k === 'earlier') {
    const eB = cssBox('button:lp-earlier', [...LW, 'lp-list']), eT = cssText('button:lp-earlier', [...LW, 'lp-list']), eZ = cssSize('button:lp-earlier', [...LW, 'lp-list']);
    return row({ self: 'c', fit: true, minH: eZ.minH || 40, jc: 'c', al: 'c', ...eB, tap: tp.on(() => { haptic(); more(); }), label: t('search.more') }, tx('⌃', eT.z!, eT.c!, { wt: eT.wt }));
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
  // The live moment (path idea 8, Duolingo's), all on the phone's clock from the path's first picture: the coin just played
  // fills its ring and bursts into gold (0.75 s), the gold trail lights up dot by dot on to today's step, which springs out
  // of its grey padlock into its colour with START dropping in (`lv.t1`), where the user's character cheers.
  const lv = o.live && !matchMedia('(prefers-reduced-motion: reduce)').matches ? o.live : null;
  const ciOf = (i: number) => it.steps.slice(0, i).filter((x) => x.k !== 'chest').length;
  const fi = lv && it.k === 'unit' && lv.u === it.u.id ? it.steps.findIndex((x, i) => x.k !== 'chest' && ciOf(i) === lv.coin) : -1;
  const fDone = fi >= 0 && it.steps[fi].state === 'done';
  if (lv && fDone) lv.done = true;
  const uid0 = it.k === 'unit' ? it.u.id : `g${it.lv}`;
  if (lv && fDone) lv.fromId = `cn:${uid0}:${fi}`;
  let t1 = 0;
  if (lv && fDone && curI > fi) {
    // the path glides to today's step (0.95 s, 0.4 s): it catches the light once there
    t1 = 1.4;
  } else if (lv && it.k === 'unit' && lv.done && curI >= 0 && lv.opened.has(`${it.u.id}:*`)) t1 = 1.85; // today's step opened a new unit: its wash first (1.2-1.8 s)
  else if (lv && it.k === 'gate' && lv.done && curI >= 0 && lv.opened.has(`g${it.lv}:*`)) t1 = 1.5; // the level's last unit passed: its Checkpoint opens
  if (lv && t1) { lv.t1 = t1; lv.todayId = `cn:${uid0}:${curI}`; if (lv.fromId && lv.fromId !== lv.todayId) lv.hop = true; }
  // the user's character waits on the coin just passed and hops on to today's once it has caught the light
  const hopping = !!lv && lv.done && !lv.hopped;
  const buddyI = hopping && fDone && fi !== curI ? fi : hopping && lv!.fromId && lv!.fromId !== `cn:${uid0}:${curI}` ? -1 : curI;
  const bays = baysOf(it.steps), sideAt = o.side && it.k === 'unit' && o.side.u === it.u.id ? o.side.q : -1;
  const powerAt = o.power && it.k === 'unit' && o.power.u === it.u.id ? o.power.q : -1;
  let seed = 0; for (const ch of it.k === 'unit' ? it.u.id : 'g') seed = (seed * 31 + ch.charCodeAt(0)) >>> 0;
  const picBays = bays;
  const pics = scenePictures((seed % 114) + 1, 2, picBays.length);
  const cw = innerWidth - 32, dw = Math.max(80, Math.min(116, 0.3 * cw)), reach = Math.min(0.25 * cw + 53, 200);
  // every step at once (each picture waits a frame or two to be drawn; one after another the path took seconds)
  steps.push(...await Promise.all(it.steps.map(async (st, i) => {
    // Duolingo's "Jump here?" on the first coin of every locked unit ahead: a test on it (and the units just before), passing opens everything up to it
    const locked = it.k === 'unit' && it.steps.every((x) => x.k === 'chest' || x.state === 'locked');
    const jumpHere = locked && i === 0 && st.k !== 'chest' && it.k === 'unit' ? () => jump(it.u) : undefined;
    const ci = ciOf(i);
    const fx: Fx | null = !lv ? null : i === fi ? { k: fDone ? 'gold' : 'grow', at: lv.at, from: lv.from }
      : st.k !== 'chest' && st.lead && t1 ? { k: 'unlock', at: lv.at, t1 } : null;
    const uid = it.k === 'unit' ? it.u.id : `g${it.lv}`;
    const tt = st.k === 'coin' && it.k === 'unit' ? { title: it.title, sub: ct('c.lesson', { a: ci + 1, b: it.steps.filter((y) => y.k === 'coin').length || COINS }) } : { title: st.k !== 'chest' ? st.cap ?? st.label : '', sub: it.k === 'unit' ? it.title : '' };
    let n = await stepNode(st, i, tp, L, act, S, i === buddyI ? buddy : '', jumpHere, hue,
      { fx, buddyTo: i === curI && buddyI !== curI, legend: it.k === 'unit' && it.legend, id: `cn:${uid}:${i}`, tt, tip: o.tip, stars: i === curI && it.k === 'unit' ? Math.floor(it.pct * 3 + 1e-6) : undefined });
    const pb = picBays.indexOf(i);
    if (i === powerAt && it.k === 'unit') {
      // the power chest (doc item 23): bigger, a few steps ahead, there for 2 days
      n = { ...n, kids: [await powerNode(st, o.power!, c, it.title, (st.x > 0 ? -1 : 1) * reach, tp), ...(n.kids ?? [])] };
    } else if (i === sideAt && it.k === 'unit') {
      // today's hidden chest, in a bay beside the path (one thing a bay): found by scrolling, opened once its step is reached
      n = { ...n, kids: [await sideNode(st, o.side!, c, it.title, (st.x > 0 ? -1 : 1) * reach, tp), ...(n.kids ?? [])] };
    } else if (pb >= 0 && pics[pb]) {
      // living and in colour, like Duolingo's characters beside the path (Marwan 2026-12-07): the phone plays its loops
      // (livingKit.ts); its still, drawn in the background, until its parts are made
      // Peek ahead: a picture beside a step not reached yet is its first frame in grey, still; it comes alive when reached.
      const id = pics[pb], open = st.state !== 'locked', lk = open ? livingNow(id, dw) : null;
      const reached = open && !!lv && it.k === 'unit' && (lv.opened.has(`${it.u.id}:${ci}`) || lv.opened.has(`${it.u.id}:*`));
      if (open && !lk) livingMake(id, dw, () => cpSoon());
      const k = lk ? '' : await drawnLater(`cppic:${id}:${open}:${dw}:${L.dark ? 'd' : 'l'}`, () => { const e = livingEl(id); e.style.width = e.style.height = `${dw}px`; if (!open) silhouette(e, L.dark); const b = document.createElement('span'); b.className = 'screen lp'; b.style.cssText = 'display:block;min-height:0;padding:0;background:none'; b.append(e); return b; }, dw, dw);
      const side = st.x > 0 ? -1 : 1;
      n = { ...n, kids: [colN({ abs: [CY - dw / 2, null, null, null], w: dw, h: dw, dx: side * reach, ...(lk ? { lv: lk.lv, lvi: lk.lvi } : {}), ...(reached ? { anim: 'pop' as const, k: `pic${lv!.at}:${id}:${lk ? 'l' : 's'}` } : {}) }, k ? img(k, dw) : null), ...(n.kids ?? [])] };
    }
    return n;
  })));
  const sB = cssBox('lp-steps', U);
  // a step every 82 dp (Duolingo's; pathCoin.ts PITCH)
  const stepsN = colN({ gap: STEP_GAP, al: 'c', p: sB.p ?? [14, 0, 4, 0] }, ...steps);
  if (it.k === 'gate') {
    // the section card (Duolingo's): the level's name over a bar of its units passed, which fills as each is passed
    const BT = [...U, 'lp-banner cp-banner', 'lp-banner-t'], sb = cssBox('lp-banner cp-banner', U);
    const kT = cssText('lp-kicker', BT), hT = cssText('h2:', BT), barB = cssBox('lp-banner-bar', BT);
    const share = it.of ? it.got / it.of : 0;
    const card = row({ ...sb, minH: 64, gap: 12, al: 'c', clip: true },
      colN({ grow: 1, gap: 3 },
        tx(ct('c.checkpoint'), kT.z!, alpha(kT.c ?? WHITE, 0.88), { wt: kT.wt, ls: kT.ls }),
        tx(it.name, Math.min(hT.z ?? 20, 18), hT.c ?? WHITE, { wt: hT.wt, ln: 2, lh: 22 }),
        colN({ p: [4, 0, 0, 0] }, row({ h: 8, r: 4, bg: barB.bg, clip: true },
          share > 0 ? colN({ h: 8, r: 4, bg: WHITE, pw: Math.max(0.04, share), anim: 'fill', k: `sec${it.lv}:${it.got}` }) : null))),
      tx(`${it.got} / ${it.of}`, kT.z! + 2, hT.c ?? WHITE, { wt: hT.wt }));
    return colN({ gap: 4, k: `gate${it.lv}` }, colN({ p: [14, 16, 0, 16] }, card), stepsN);
  }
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
  // a unit the lesson just opened (its unit before passed): a wash of its colour runs down from its divider over its steps
  // (0.6 s), then fades as its first step catches the light (Duolingo's new unit)
  const washed = !!lv && lv.done && curI >= 0 && lv.opened.has(`${it.u.id}:*`);
  if (washed) lv!.newU = it.u.id;
  const wC = cssBox(`button:lp-node current new hue-${hue}`, [...S, 'lp-step', 'lp-nodewrap']).bg ?? GREEN[0];
  return colN({ gap: 6, k: `u${it.u.id}` },
    await landmark(it, o.live ?? null, L.dark),
    colN({ gap: 6 },
      washed ? colN({ abs: [0, -6, 0, -6], r: 28, bg: alpha(wC, L.dark ? 0.3 : 0.22), anim: 'wash', k: `uw${lv!.at}:${it.u.id}`, ad: 1.2 }) : null,
      row({ id: `div:${it.u.id}`, gap: 10, al: 'c', p: [10, 8, 4, 8] }, line(), await unitMarks(it, tp, L, act, 15), line()),
      await facesN(o.friends, L.muted).then((f) => (f ? row({ jc: 'c' }, f) : null)),
      stepsN));
}

/** The unit card pinned under the top bar (Duolingo's): kicker, title, progress and the Guidebook, in the unit's colour. */
/** The pinned card changing from the unit before (`from`): `dir` 1 going down the path, -1 back up; `key` names this change. */
export interface PinSwap { from: Extract<Item, { k: 'unit' }>; fromFs: CourseFriend[]; dir: number; key: number; /** a unit just opened: its card slides down into place */ drop?: boolean }
/** The unit card pinned under the top bar (Duolingo's): kicker, title, progress and the Guidebook, in the unit's colour.
 *  Changing units (`swap`), the old card stays under the new one, whose colour comes in over it (.3 s, the Guidebook and
 *  the bar with it) while the old words leave upward and the new ones rise in (.25 s; the other way scrolling back up);
 *  the bar grows or shrinks from the old share to the new. Reduce Motion: the colour cross-fade only. */
export async function unitCard(it: Extract<Item, { k: 'unit' }>, tp: Taps, c: CourseId, fs: CourseFriend[] = [], swap?: PinSwap): Promise<N> {
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches, way = (swap?.dir ?? 1) > 0 ? 'up' : 'dn';
  const cur = await cardRow(it, tp, c, fs, swap ? { role: 'new', way, key: swap.key, calm, drop: swap.drop } : undefined);
  if (!swap) return colN({ p: [0, 16, 8, 16] }, cur);
  const old = await cardRow(swap.from, tp, c, swap.fromFs, { role: 'old', way, key: swap.key, calm });
  return colN({ p: [0, 16, 8, 16] }, colN({ abs: [0, 16, null, 16] }, old), cur);
}
type CardRole = { role: 'new' | 'old'; way: 'up' | 'dn'; key: number; calm: boolean; drop?: boolean };
async function cardRow(it: Extract<Item, { k: 'unit' }>, tp: Taps, c: CourseId, fs: CourseFriend[], sw?: CardRole): Promise<N> {
  const U = unitOf(it.hue), B = [...U, 'lp-banner cp-banner'], BT = [...B, 'lp-banner-t'];
  const bb = cssBox('lp-banner cp-banner', U);
  const kT = cssText('lp-kicker', BT), hT = cssText('h2:', BT);
  const gT = cssText('button:cp-guide', B);
  const bookK = await svgArt(`book2:${gT.c}`, G.book, 26, 26, gT.c ?? WHITE);
  const [motK, crownK] = await Promise.all([motifArt(it.u.id), it.mastered ? svgArt('cpcrown:w', G.crown, 16, 16, '#ffffe27a') : Promise.resolve('')]);
  const old = sw?.role === 'old';
  // the words: the old ones leave, the new ones come in (each once, by the change's key)
  const words = !sw || sw.calm || sw.drop ? {} : { anim: `${sw.way}_${old ? 'out' : 'in'}` as N['anim'], k: `pw${old ? 'o' : 'i'}${sw.key}` };
  // the new card's colour over the old one; on a first show it pops in as before
  const card = old ? {} : sw ? { anim: sw.drop && !sw.calm ? 'slide' as const : 'fade' as const, k: `pf${sw.key}` } : { anim: 'pop' as const, k: 'pin' };
  // One line at 68 dp (Duolingo's, screens upgrade 2026-12-24): the kicker in small capitals over the title, then a
  // divider and the Guidebook's book. The unit's own colour and motif (faint, behind its words); a gold frame once played
  // Legendary, a crown once mastered. The title takes one line, smaller if it must, two only past 14 dp (never cut).
  const BOOK = 64, tw = innerWidth - 32 - BOOK - 2 - 16 - 12 - (it.legend ? 6 : 0);
  const tz = fitZ(it.title, 18, hT.wt ?? 900, tw), two = tz < 14;
  const line = bb.edge?.[1] ?? alpha('#ff000000', 0.2);
  return row({ ...bb, ...(it.legend ? { bd: [3, GOLD_HI] as [number, string] } : {}), p: [0, 0, 0, 0], minH: CARD_H, gap: 0, al: 'c', clip: true, ...card },
    colN({ abs: [-14, BOOK + 30, null, null], w: 96, h: 88, op: 0.16 }, img(motK, 96, 88)),
    colN({ grow: 1, gap: 2, jc: 'c', p: [8, 12, 8, 16], ...words },
      row({ gap: 6, al: 'c' }, crownK ? img(crownK, 16) : null, tx(it.kicker.toUpperCase(), Math.min(kT.z ?? 12, 13), alpha(kT.c ?? WHITE, 0.88), { wt: kT.wt, ls: kT.ls, ln: 1 }), await facesN(fs, WHITE, 20)),
      tx(it.title, two ? 14 : tz, hT.c ?? WHITE, { wt: hT.wt, ln: two ? 2 : 1, lh: two ? 17 : Math.round(tz * 1.2) })),
    // the divider, then the Guidebook: the whole end of the card is its button; the card leaving has no button of its own
    // (only the one on top is tapped or read out)
    colN({ w: 2, h: CARD_H - 20, r: 1, bg: line }),
    colN({ w: BOOK, h: CARD_H, jc: 'c', al: 'c', ...(old ? {} : { tap: tp.on(() => { haptic(); location.hash = `#/learn/c/${c}/${it.u.id}/guide`; }), label: ct('c.guidebook') }) },
      img(bookK, 26)));
}

/** What a coin's popover says (coinTip.ts) and the unit's colours it is drawn in. */
type TipInfo = { title: string; sub: string; face: string; lip: string };
/** A step's part in the live moment: `gold` the coin just played (passed: its ring fills, it turns gold), `grow` the same
 *  coin still going (its ring fills a little more), `unlock` today's step catching the light at `t1` s. */
/** Today's coin's Start popover (set as its node is built), opened by the live moment once the character has hopped on. */
let tipToday: (() => void) | null = null;
type Fx = { k: 'gold' | 'grow'; at: number; from: number } | { k: 'unlock'; at: number; t1: number };
interface StepX { /** the character's place beside this step, empty: it hops here during the live moment */ buddyTo?: boolean; /** today's step: the unit's thirds done, lit under the character */ stars?: number; /** the unit was played Legendary: its passed coins gold (Duolingo's, the only gold on the path) */ legend?: boolean; fx?: Fx | null; id?: string; tt?: { title: string; sub: string }; tip?: (id: string, s: Step, ti: TipInfo) => void }

async function stepNode(s: Step, i: number, tp: Taps, L: Look, act: (a: Act) => void, S: string[], buddy = '', jumpHere?: () => void, hue = 'green', x: StepX = {}): Promise<N> {
  void i;
  const lead = s.k !== 'chest' && s.lead;
  const stepC = `lp-step${lead ? ' is-current' : ''}`;
  let node: N;
  let tap: string | undefined;
  if (s.k === 'chest') {
    // about a coin's size (Duolingo's; pathCoin.ts chestBox), its foot level with the coins' lips
    const { B, top } = chestBox(chestTier(10));
    const key = await drawn(`cpchest:${s.state}:${B}`, () => {
      const e = chest(10, s.state, '');
      e.style.width = e.style.height = `${B}px`;
      if (s.state === 'locked') e.style.filter = 'grayscale(.85) opacity(.7)';
      return e;
    }, B, B);
    const ready = s.state === 'ready';
    // a ready chest wobbles now and then (Duolingo's), still otherwise; the step's own box takes the tap
    node = colN({ w: NODE_W, h: CHEST_H, id: ready ? `chest-${s.u.id}` : undefined, tap: tp.on(() => {
      if (!ready) { if (s.state === 'locked') toast(ct('c.locked')); return; }
      haptic(); void openPathChest(currentCourse(), s.u, s.title, null);
    }), label: s.label }, colN({ abs: [top, null, null, (NODE_W - B) / 2], w: B, h: B, anim: ready ? 'wiggle' : undefined }, img(key, B)));
  } else {
    const wrapC = [...S, `lp-step${s.state === 'done' ? ' walked' : ''}`, 'lp-nodewrap'];
    // the unit's own colours (its coin to do now), whatever this coin's state: its card, its unlock
    const curC = `button:lp-node current new hue-${hue}`, lkC = `button:lp-node locked new hue-${hue}`;
    const cur = cssBox(curC, wrapC), lk = cssBox(lkC, wrapC), lkIc = cssText(lkC, wrapC).c ?? '#ffafafaf';
    const face = cur.bg ?? GREEN[0], lip = cur.edge?.[1] ?? GREEN[1], id = x.id;
    tap = tp.on(() => (x.tip && id && x.tt ? x.tip(id, s, { ...x.tt, face, lip }) : act(s.act)));
    if (x.fx?.k === 'unlock' && x.tip && id && x.tt) { const f = x.tip, tt = x.tt; tipToday = () => f(id, s, { ...tt, face, lip }); }
    const label = s.label;
    // Duolingo's coins (pathCoin.ts): the unit's colour with a white mark to do now and a white tick once passed, so the
    // path keeps the unit card's colour (Marwan 2026-12-22); gold only once the unit is played Legendary; grey with a padlock
    // while locked; Legendary its crown coin in a gold frame
    const gold = !!x.legend;
    const look = (st: Step['state']): Coin => s.legend ? { face: VIOLET[0], lip: VIOLET[1], bd: [4, GOLD_HI], glyph: s.glyph, ic: WHITE, gk: `${s.k}:legend` }
      : st === 'done' ? (gold ? { face: COIN_GOLD[0], lip: COIN_GOLD[1], glyph: s.k === 'coin' ? G.check : s.glyph, ic: TICK_GOLD, gk: `${s.k}:gold` }
        : { face, lip, glyph: s.k === 'coin' ? G.check : s.glyph, ic: WHITE, gk: `${s.k}:done` })
      : st === 'locked' ? { face: lk.bg ?? '#ffe5e5e5', lip: lk.edge?.[1] ?? '#ffb7b7b7', glyph: s.k === 'coin' ? LOCK : s.glyph, ic: lkIc, gk: `${s.k}:locked`, flat: true }
      : { face, lip, glyph: s.k === 'coin' ? G.star : s.glyph, ic: WHITE, gk: `${s.k}:on` };
    // The ring round the coin to do now fills a quarter a round: Duolingo's grey track and gold arc.
    const ring = s.state === 'current' && s.k === 'coin', share = Math.max(0, Math.min(ROUNDS, s.rounds)) / ROUNDS;
    const fx = x.fx, k0 = `cf${fx?.at ?? ''}:${id ?? s.label}`;
    const whole = (o: Partial<N>, ...kids: (N | null)[]) => colN({ abs: [0, null, null, 0], w: NODE_W, h: NODE_H, ...o }, ...kids);
    let parts: (N | null)[];
    if (fx?.k === 'gold') {
      // the coin just passed: its ring fills to the full, then its star turns to a tick (a ring of its colour springing out
      // under it as the ring leaves)
      parts = [
        whole({ anim: 'out', k: `${k0}:o`, ad: 0.72 }, s.k === 'coin' ? ringN(1, L.dark, { from: fx.from, k: `${k0}:r`, ad: 0.05, arc: face }) : null, await coinFace(look('current'))),
        burstN(k0, 0.74, gold ? COIN_GOLD[0] : face),
        whole({ anim: 'in', k: `${k0}:g`, ad: 0.72 }, await coinFace({ ...look('done'), tap, label, id }))];
    } else if (fx?.k === 'unlock') {
      // today's step catches the light: out of its grey padlock, springing into its colour
      parts = [
        whole({ anim: 'out', k: `${k0}:o`, ad: fx.t1 }, await coinFace(look('locked'))),
        whole({ anim: 'in', k: `${k0}:i`, ad: fx.t1 }, ring ? ringN(share, L.dark, { arc: face }) : null, await coinFace({ ...look(s.state), tap, label, id }))];
    } else {
      parts = [ring ? ringN(share, L.dark, fx?.k === 'grow' ? { from: fx.from, k: `${k0}:r`, ad: 0.15, arc: face } : { arc: face }) : null, await coinFace({ ...look(s.state), tap, label, id })];
    }
    // a lesson played without a mistake: a small gold star on its coin
    const perfK = s.k === 'coin' && s.perfect ? await svgArt('cpperf', STAR, 20, 20, '#ffffc800') : '';
    const starK = x.stars != null ? await Promise.all([svgArt('cpstar-on', STAR, 15, 15, STAR_ON), svgArt(`cpstar-off:${L.dark ? 'd' : 'l'}`, STAR, 15, 15, starOff(L))]) : null;
    node = colN({ w: NODE_W, h: NODE_H, al: 'c', jc: 's' },
      ...parts,
      perfK ? colN({ abs: [0, null, null, NODE_W - 30], w: 28, h: 28, r: 14, bg: '#ffffffff', edge: [3, '#ffe6a800'], jc: 'c', al: 'c', label: ct('c.perfectStar') }, img(perfK, 20)) : null,
      // the user's character beside the step to do now, on the side away from the path's swing, standing about as tall as
      // Duolingo's (~110 dp), feet level with the coin's lip; the button stays centred under START
      ...(buddy ? buddyAt(tp.actor('buddy', buddy, BUD_W, BUD_H), s.x, L.dark ? alpha(WHITE, 0.08) : mix(face, WHITE, 0.32), L.dark ? undefined : mix(face, WHITE, 0.18)) : []),
      x.buddyTo ? colN({ abs: [NODE_H - BUD_H, null, null, s.x > 0 ? -BUD_W - 8 : NODE_W + 8], w: BUD_W, h: BUD_H, id: 'buddy-to' }) : null,
      ...(starK ? buddyStars(s.x, x.stars!, starK[0], starK[1]) : []));
  }
  const capT = cssText('lp-cap', [...S, stepC]);
  let start: N | null = null;
  if (lead || jumpHere) {
    const sB = cssBox('lp-start', [...S, stepC]), sT = cssText('lp-start', [...S, stepC]);
    const tipK = await svgArt(`start-tip:${sB.bd?.[1]}`, '<path d="M0 0h16L8 9z" fill="currentColor"/>', 16, 9, sB.bd?.[1] ?? L.line, '0 0 16 9');
    // the web's .lp-start sits 42 px above the coin (position: absolute), over the ring: a 36 px slot it overflows downward.
    // START opens the lesson like its coin (QA run 147: people tap the bubble, as on Duolingo).
    const startTap = jumpHere ? tp.on(() => { haptic(); jumpHere(); }) : tap;
    const un = x.fx?.k === 'unlock' ? { anim: 'in' as const, k: `cs${x.fx.at}`, ad: x.fx.t1 + 0.14 } : {};
    start = colN({ h: 42 - (cssSize('lp-step', S).gap || 6) + (s.k === 'coin' && s.state === 'current' ? 14 : 0), al: 'c', ...un }, colN({ al: 'c', fit: true, anim: 'bob', id: lead ? 'start' : undefined, tap: startTap, label: jumpHere ? ct('c.jump') : s.label },
      row({ ...sB, fit: true, gap: 8, al: 'c' }, tx((lead ? ct('c.start') : ct('c.jump')).toUpperCase(), sT.z!, hueC(hue, L), { wt: sT.wt, ls: sT.ls }), ...(lead ? await streakBits(sT.z!) : [])), img(tipK, 16, 9)));
  }
  return colN({ al: 'c', gap: cssSize('lp-step', S).gap || 6, dx: s.x, k: `s${s.label}` },
    start,
    node,
    s.k !== 'chest' && s.cap ? tx(s.cap, capT.z!, capT.c!, { wt: capT.wt, ta: 'c' }) : null);
}

/** Friends who reached this unit (path idea 9): up to three discs (their avatar or their character's head), then +n. */
async function facesN(fs: CourseFriend[] | undefined, c: string, z = 26): Promise<N | null> {
  if (!fs?.length) return null;
  const { avK } = await import('./rivalParts');
  const show = fs.slice(0, 3), ks = await Promise.all(show.map((f) => avK(f, z)));
  return row({ gap: 2, al: 'c', fit: true, label: show.map((f) => f.name ?? '').filter(Boolean).join(', ') },
    ...ks.map((k) => img(k, z)), fs.length > 3 ? tx(`+${fs.length - 3}`, 12, c, { wt: 900 }) : null);
}
/** Things only (never people, never sky or landscape) for a landmark whose unit names none of its own. */
const LANDMARKS = ['lantern', 'lamp', 'ornament', 'arch', 'dome'];
/** A landmark every third unit (path idea 4): a larger living picture between two units, of a thing the unit's own
 *  hadiths name (course data `sc`) or a neutral piece; grey and still until its unit is reached (peek ahead), then alive,
 *  popping in the moment it opens. */
async function landmark(it: Extract<Item, { k: 'unit' }>, lv: Live | null, dark: boolean): Promise<N | null> {
  if (it.flat === 0 || it.flat % 3 !== 0) return null;
  const id = it.scene && LIVING[it.scene] ? it.scene : LANDMARKS[Math.floor(it.flat / 3) % LANDMARKS.length];
  const first = it.steps.find((x) => x.k !== 'chest'), open = !!first && first.state !== 'locked';
  const z = Math.round(Math.max(120, Math.min(170, 0.42 * (innerWidth - 32))));
  const lk = open ? livingNow(id, z) : null;
  if (open && !lk) livingMake(id, z, () => cpSoon());
  const k = lk ? '' : await drawnLater(`cplm:${id}:${open}:${z}:${dark ? 'd' : 'l'}`, () => { const e = livingEl(id); e.style.width = e.style.height = `${z}px`; if (!open) silhouette(e, dark); const b = document.createElement('span'); b.className = 'screen lp'; b.style.cssText = 'display:block;min-height:0;padding:0;background:none'; b.append(e); return b; }, z, z);
  const reached = open && !!lv && lv.opened.has(`${it.u.id}:*`);
  return row({ jc: 'c', p: [8, 0, 0, 0] }, colN({ w: z, h: z, ...(lk ? { lv: lk.lv, lvi: lk.lvi } : {}), ...(reached ? { anim: 'pop' as const, k: `lm${lv!.at}:${id}:${lk ? 'l' : 's'}` } : {}) }, k ? img(k, z) : null));
}
/** The wide bays the path leaves beside a step (every fourth step swings out to ±68 px), clear of today's step. */
function baysOf(steps: Step[], near = true): number[] {
  const curI = steps.findIndex((x) => x.k !== 'chest' && x.lead), out: number[] = [];
  for (let q = 1; q < steps.length; q++) if (Math.abs(steps[q].x) === SWAY_MAX && steps[q].k !== 'chest' && !(near && curI >= 0 && Math.abs(q - curI) < 2)) out.push(q);
  return out;
}
/** Today's hidden chest on the path (path idea 5): one a day per course, in a bay near where the learner stands, kept in
 *  its place all day (`cpSide`); 10 Light, now and then 30 in a bigger chest. Claimed once (`cpx:{course}:{day}`). */
type Side = { u: string; q: number; light: number; key: string };
function sideChest(c: CourseId, m: PathModel): Side | null {
  const key = `cpx:${c}:${dayKey()}`;
  let h = 0; for (const ch of key) h = (h * 31 + ch.charCodeAt(0)) >>> 0;
  const light = h % 7 === 3 ? 30 : 10;
  const all: { u: string; q: number; g: number }[] = [], loose: { u: string; q: number }[] = [];
  let g = 0, lead = -1;
  for (const it of m.items) {
    if (it.k !== 'unit' && it.k !== 'gate') continue;
    it.steps.forEach((s, i) => { if (s.k !== 'chest' && s.lead) lead = g + i; });
    if (it.k === 'unit') {
      for (const q of baysOf(it.steps)) all.push({ u: it.u.id, q, g: g + q });
      for (const q of baysOf(it.steps, false)) loose.push({ u: it.u.id, q });
    }
    g += it.steps.length;
  }
  let kept: { d: string; u: string; q: number } | null = null;
  try { kept = JSON.parse(localStorage.getItem('cpSide') ?? 'null'); } catch { kept = null; }
  if (kept && kept.d === key && loose.some((x) => x.u === kept!.u && x.q === kept!.q)) return { u: kept.u, q: kept.q, light, key };
  if (goalClaimed(key)) return null; // found and opened today, its unit no longer shown
  const near = all.filter((x) => lead < 0 || Math.abs(x.g - lead) <= 9);
  if (!near.length) return null;
  const p = near[h % near.length];
  try { localStorage.setItem('cpSide', JSON.stringify({ d: key, u: p.u, q: p.q })); } catch { /* full */ }
  return { u: p.u, q: p.q, light, key };
}
let sideOpening = false;
/** The hidden chest in its bay: shut and grey until its step is reached, then bobbing to be opened, open once claimed. */
async function sideNode(st: Step, sd: Side, c: CourseId, title: string, dx: number, tp: Taps): Promise<N> {
  const cs = goalClaimed(sd.key) ? 'open' : st.state === 'locked' ? 'locked' : 'ready', { B: S2, top } = chestBox(chestTier(sd.light));
  const k = await drawn(`cpside:${sd.light}:${cs}:${S2}`, () => {
    const e = chest(sd.light, cs, '');
    e.style.width = e.style.height = `${S2}px`;
    if (cs === 'locked') e.style.filter = 'grayscale(.85) opacity(.7)';
    return e;
  }, S2, S2);
  return colN({ abs: [top, null, null, null], w: S2, h: S2, dx, anim: cs === 'ready' ? 'bob' : undefined, label: t('chest.open', { n: sd.light }),
    tap: cs === 'open' ? undefined : tp.on(() => {
      if (cs === 'locked') { haptic(); toast(ct('c.locked')); return; }
      if (sideOpening || goalClaimed(sd.key)) return;
      sideOpening = true; haptic();
      void import('../../data/goalActions').then((m) => m.openChest(sd.key, sd.light, { kicker: courseName(c), title, sub: '' }))
        .finally(() => { sideOpening = false; });
    }) }, img(k, S2));
}
/** The power chest (doc item 23, Duolingo's): once a week per course, in a bay 3 to 12 steps ahead of today's step, there for
 *  48 hours; 50 Light (and its tier ladder) and a streak freeze when fewer than the most are kept. Kept per course in
 *  `cpPower` ({u, q, made, until, key}); claimed once (`cpp:{course}:{day made}`). */
type Power = Side & { until: number };
const POWER_LIGHT = 50, POWER_MS = 48 * 3600e3, POWER_EVERY = 7 * 86400e3;
function powerChest(c: CourseId, m: PathModel, side: Side | null): Power | null {
  let all: Record<string, { u: string; q: number; made: number; until: number; key: string }> = {};
  try { all = JSON.parse(localStorage.getItem('cpPower') ?? '{}') ?? {}; } catch { all = {}; }
  const now = Date.now(), k = all[c];
  const ahead: { u: string; q: number; g: number }[] = [], shown = new Set<string>();
  let g = 0, lead = -1;
  for (const it of m.items) {
    if (it.k !== 'unit' && it.k !== 'gate') continue;
    it.steps.forEach((x, i) => { if (x.k !== 'chest' && x.lead) lead = g + i; });
    if (it.k === 'unit') for (const q of baysOf(it.steps, false)) { ahead.push({ u: it.u.id, q, g: g + q }); shown.add(`${it.u.id}:${q}`); }
    g += it.steps.length;
  }
  if (k && k.until > now) return goalClaimed(k.key) || !shown.has(`${k.u}:${k.q}`) ? null : { u: k.u, q: k.q, light: POWER_LIGHT, key: k.key, until: k.until };
  if ((k && now - k.made < POWER_EVERY) || lead < 0) return null;
  const p = ahead.find((x) => x.g >= lead + 3 && x.g <= lead + 12 && !(side && side.u === x.u && side.q === x.q));
  if (!p) return null;
  const rec = { u: p.u, q: p.q, made: now, until: now + POWER_MS, key: `cpp:${c}:${dayKey()}` };
  try { localStorage.setItem('cpPower', JSON.stringify({ ...all, [c]: rec })); } catch { return null; }
  return { u: rec.u, q: rec.q, light: POWER_LIGHT, key: rec.key, until: rec.until };
}
/** How long the power chest stays, in the phone's own words ("in 2 days", "in 5 hours"). */
function powerLeft(until: number): string {
  const ms = Math.max(0, until - Date.now()), f = new Intl.RelativeTimeFormat(intlLoc(lang()), { numeric: 'auto', style: 'short' });
  return ms >= 86400e3 ? f.format(Math.round(ms / 86400e3), 'day') : ms >= 3600e3 ? f.format(Math.round(ms / 3600e3), 'hour') : f.format(Math.max(1, Math.round(ms / 60e3)), 'minute');
}
let powerOpening = false;
async function powerNode(st: Step, pw: Power, c: CourseId, title: string, dx: number, tp: Taps): Promise<N> {
  const cs = st.state === 'locked' ? 'locked' : 'ready', cz = 84, S2 = cz + 10;
  const k = await drawn(`cppower:${cs}:${cz}`, () => {
    const e = chest(pw.light, cs, '');
    e.style.width = e.style.height = `${cz}px`;
    if (cs === 'locked') e.style.filter = 'grayscale(.6) opacity(.8)';
    return e;
  }, S2, S2);
  return colN({ abs: [CY - S2 / 2, null, null, null], w: S2, h: S2 + 22, dx, al: 'c', label: t('chest.open', { n: pw.light }),
    tap: tp.on(() => {
      if (cs === 'locked') { haptic(); toast(ct('c.locked')); return; }
      if (powerOpening || goalClaimed(pw.key)) return;
      powerOpening = true; haptic();
      void import('../../data/goalActions').then((m) => m.openChest(pw.key, pw.light, { kicker: courseName(c), title, sub: '' }, undefined, null, `pw:${pw.key}`))
        .finally(() => { powerOpening = false; });
    }) },
  colN({ w: S2, h: S2, anim: cs === 'ready' ? 'wiggle' : 'bob', k: `pw:${cs}` }, img(k, S2)),
  row({ p: [2, 8, 2, 8], r: 10, bg: '#ff8e5cf6', edge: [2, '#ff6a3fd0'], fit: true, al: 'c', gap: 4 },
    tx(powerLeft(pw.until), 11, '#ffffffff', { wt: 800 })));
}
/** What changed on the path since it was last seen (path idea 8): the unit and step just played (`coin`: COINS = its
 *  review), the steps reached since (`unit:step`, `unit:*` for a whole unit opened), when it was found. */
type Live = { u: string; coin: number; at: number; opened: Set<string>; played: boolean; /** the coin's share before */ from: number; /** it was passed */ done: boolean; /** when today's step catches the light (s) */ t1: number;
  /** the coin passed and today's coin (their ids), the character hopping from one to the other once */ fromId?: string; todayId?: string; hop?: boolean; hopped?: boolean; /** the unit it opened */ newU?: string };
/** The path as last seen (rounds per unit, units open), kept per course; the difference with now, or null (first look,
 *  nothing new). Only while the path itself is on screen, so a lesson's rounds count once the learner is back. */
function seenDiff(c: CourseId, m: PathModel): Live | null {
  const key = `cpSeen:${c}`;
  let old: { r: Record<string, number>; o: string[]; g?: number } | null = null;
  try { old = JSON.parse(localStorage.getItem(key) ?? 'null'); } catch { old = null; }
  const r: Record<string, number> = { ...(old?.r ?? {}) }, open = new Set(old?.o ?? []);
  const was = new Set(old?.o ?? []), opened = new Set<string>();
  let best: { u: string; coin: number; from: number } | null = null;
  for (const it of m.items) {
    if (it.k === 'gate' && old?.g) {
      // a Checkpoint the lesson opened (seen as locked before): it catches the light like a new unit's first step
      const id = `g${it.lv}`, isOpen = it.steps[0].state === 'current';
      if (isOpen && !was.has(id)) opened.add(`${id}:*`);
      if (isOpen) open.add(id);
      continue;
    }
    if (it.k !== 'unit') continue;
    const id = it.u.id, now = roundsDone(c, id), first = it.steps.find((x) => x.k !== 'chest');
    const isOpen = !!first && first.state !== 'locked';
    if (old && isOpen && !was.has(id)) opened.add(`${id}:*`);
    const p = old?.r[id];
    if (old && p != null && now > p) {
      // a method hadith's coins are its plan's lessons (data/hadithMethod.ts methodCoins), one lesson each
      const mc = methodCoins(c, id, lang() === 'ar');
      const starts = mc ? [...mc, UNIT_ROUNDS] : Array.from({ length: COINS + 1 }, (_, k) => k * ROUNDS);
      const ci = Math.max(0, starts.filter((x) => x <= p).length - 1);
      best = { u: id, coin: ci, from: mc ? 0 : (p % ROUNDS) / ROUNDS };
      for (let k = 1; k < starts.length; k++) if (starts[k] > p && starts[k] <= now) opened.add(`${id}:${k}`);
    }
    r[id] = now;
    if (isOpen) open.add(id);
  }
  try { localStorage.setItem(key, JSON.stringify({ r, o: [...open], g: 1 })); } catch { /* full: no moment */ }
  return best || opened.size ? { u: best?.u ?? '', coin: best?.coin ?? -1, from: best?.from ?? 0, done: false, t1: 0, at: Date.now() % 1e8, opened, played: false } : null;
}
/** The unit's colour (its current coin), for words drawn in it. */
const hueC = (hue: string, L: Look) => { const c = cssBox(`button:lp-node current hue-${hue}`, [...LW, 'lp-list', `lp-unit hue-${hue}`, 'lp-steps', 'lp-step', 'lp-nodewrap']).bg ?? L.accent; return L.dark ? mix(c, WHITE, 0.25) : c; };
/** The streak beside START (Duolingo's): today's flame and the days, dim until today's flame is lit. */
async function streakBits(z: number): Promise<N[]> {
  const st = streak();
  if (st.days <= 0) return [];
  const tier = flameTier(st.days, st.litToday);
  const k = await drawn(`cpfl:${tier}:${document.documentElement.dataset.theme ?? ''}`, () => flame(tier, 18, true), 18, 18);
  return [row({ gap: 3, al: 'c', fit: true, op: st.litToday ? 1 : 0.5 }, img(k, 18), tx(String(st.days), z, '#ffff9600', { wt: 900 }))];
}
/** The unit's marks round its name on its divider: a crown once its review is passed, a gold frame once played
 *  Legendary, and a soft "practice" mark while items of it are due back (fading). */
async function unitMarks(it: Extract<Item, { k: 'unit' }>, tp: Taps, L: Look, act: (a: Act) => void, z: number): Promise<N> {
  const crownK = it.mastered ? await svgArt('cpcrown', G.crown, 18, 18, '#ffffc800') : '';
  const leafK = it.lived ? await svgArt('cplived', G.leaf, 18, 18, '#ff58cc02') : '';
  const name = row({ gap: 6, al: 'c', fit: true, ...(it.legend ? { p: [4, 10, 4, 10], r: 12, bd: [2, GOLD_HI] as [number, string], bg: alpha(GOLD_HI, 0.12) } : {}) },
    crownK ? img(crownK, 18) : null, leafK ? row({ fit: true, label: ct('c.mlived') }, img(leafK, 18)) : null,
    tx(it.title, z, it.legend ? (L.dark ? GOLD_HI : '#ffb07800') : alpha(L.text, 0.68), { wt: 800, ta: 'c', ln: 1 }));
  if (!it.due) return name;
  const bolt = await svgArt(`cpdue:${hueC(it.hue, L)}`, G.bolt, 14, 14, hueC(it.hue, L));
  return colN({ al: 'c', gap: 6, fit: true }, name,
    row({ gap: 4, al: 'c', fit: true, p: [3, 10, 3, 10], r: 12, bg: alpha(hueC(it.hue, L), 0.12), anim: 'pulse', label: ct('c.practice'),
      tap: tp.on(() => { haptic(); act({ t: 'go', u: it.u, n: 'practice' }); }) },
    img(bolt, 14), tx(ct('c.practice'), 13, hueC(it.hue, L), { wt: 900 })));
}
/** A soft motif for a unit's card, chosen by the unit (geometric patterns and plain things, never figures). */
const MOTIFS = ['g0', 'g1', 'g2', 'g3', 'lantern', 'lamp', 'ornament', 'star', 'arch', 'dome', 'palm', 'flower'];
async function motifArt(id: string): Promise<string> {
  let h = 0; for (const ch of id) h = (h * 31 + ch.charCodeAt(0)) >>> 0;
  const m = MOTIFS[h % MOTIFS.length];
  return svgArt(`cpmotif:${m}`, motifEl(1, m).innerHTML, 104, 96, WHITE, '0 0 130 120');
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
      row({ w: 40, h: 40, r: 20, jc: 'c', tap: tp.on(() => { haptic(); history.length > 1 ? history.back() : (location.hash = '#/learn'); }), label: t('common.back') }, img(backK, 22)),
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
      const [lK, nK] = await Promise.all([svgArt('cp-topics:w', G.list, 26, 26, WHITE), svgArt(`cpm:false:${dir()}:${L.muted}`, dir() === 'rtl' ? NEXT_RTL : NEXT, 22, 22, L.muted)]);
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
        const mC = cssText(`cp-mark`, [...P, rc]).c ?? (on ? L.accent : L.muted);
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

/** Timed rounds are word games only (never a clock on the Quran or a hadith): the Arabic course. */
const timedOk = (c: string) => c === 'arabic';
