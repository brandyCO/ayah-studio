// A course lesson built by the phone (docs/native.md): the tree is made from the lesson's own state (ui/courseRun.ts
// LessonRun) and its cards' data views (courseCards.ts `V`), never from the page. No web lesson is built under it.
// Text goes over as it is: Quran and hadith text unchanged and never cut (no `ln`), the Quran in KFGQPC (`f: 'q'`).
// Rule 7: nothing on the Arabic shakes (a wrong pair only turns red).
import { charState } from '../../ui/charStates';
import type { Actor } from '../../ui/actor';
import type { Gesture } from '../../ui/feelings';
import { feel } from '../../haptics';
import { FLAG } from '../../ui/courseModel';
import { LAMPS, REFILL_PRICE, lamps, refillLamps } from '../../data/learnLamps';
import { devotedArt, devotedPerkRow, type DevotedArt } from './devotedTag';
import { dvt } from '../../i18n/devoted';
import { loadMeta } from '../../data/quran';
import { dir, lang, surahName, t as tc } from '../../i18n';
import '../../i18n/late'; // the English strings outside the first page
import { ct } from '../../i18n/course';
import { lt } from '../../i18n/learn';
import { HARD_LIGHT, LessonRun, itemsOf, prepareLesson, stopLessonAudio, type Kind, type LessonEnd } from '../../ui/courseRun';
import { courseMap, type Unit } from '../../data/courses';
import { followSupported } from '../../ui/follow';
import { uiFont } from '../nativeUi';
import { cardKit, fold, pieceText, seeded, shuffle, type Card, type Opt } from '../../ui/courseCards';
import { CAST_FIG, castFor, type CastId } from '../../ui/courseCast';
import { WHY } from '../../ui/courseReport';
import { coachN, dk, lampInner, noteLamps, viewNodes, watchBlowOut } from './courseViews';
import { toast } from '../../ui/dom';
import { holdMoment, momentsHeld, sheetNow } from '../../quiet';
import { earnTarget, untilNext } from '../../ui/learnLamps';
import { sfx } from '../../ui/sfx';
import { drawn, img, svgArt, ui } from './base';
import { newPad, onTrace, traceGuide, tracePad, traceScore, type TraceGuide } from '../lessonParts';
import { DEFAULT, encode, figureArms, figureSvg, parse } from '../../ui/figure';
import { MOMENT_OPEN, MOMENT_VIEW, day7Ahead, momentWidth, readyMoment, warmDay7, warmMoment } from '../momentFiles';
import type { SuitShown } from '../suit';
import { sceneStill } from '../../ui/courseScenes';
import { livingMake, livingNow } from '../livingKit';
import { lessonStyles, openPageView, pageViewAvailable, type PageView } from '../mushafPageView';
import { argb } from '../mushafNative';
import { loadMushafPage } from '../../data/mushaf';
/** repaints the lesson once a scene's parts are on the phone */
let sceneSoon = () => {};
import {
  BLUE, BLUE_E, GREEN, GREEN_E, RED, RED_E, WHITE, Taps, alpha, arText, courseActor, hideCourseActors, artN, btn, colN, gap, goneTree, mix, offBtn, pathHold, row, safe, showTree,
  look, tx, type Look, type Tree, type N, SID,
} from '../courseUi';

/** Mounts the lesson on the phone; returns its stop. */
export async function mountCourseLesson(c: Kind, unitId: string, which: string): Promise<() => void> {
  const me = {};
  const th = () => look();
  const hadith = !['understand', 'arabic'].includes(c);
  let heroDone = false;
  // Opened from its path step: the path stays drawn until the first card is up (no loading page over it), at most 4.5 s;
  // its bars and characters go as the lesson starts to rise ('kit-lesson-show'), the path once it is up ('kit-lesson-up').
  let quiet = pathHold.on, told = !quiet, rising = !quiet;
  pathHold.on = false;
  const loadAt = quiet ? window.setTimeout(() => { quiet = false; void paint(); }, 4500) : 0;
  const tell = () => {
    clearTimeout(loadAt);
    if (!rising) { rising = true; dispatchEvent(new Event('kit-lesson-show')); }
    if (!told) { told = true; dispatchEvent(new Event('kit-lesson-up')); }
  };
  let run: LessonRun | null = null, stopped = false, empty = false, timer = 0, meta: Awaited<ReturnType<typeof loadMeta>> | null = null;
  endPrep = null; endSuit = null; endUse = undefined; endStarted = false; filmAt = null; clearInterval(endWatch); holdFilm(false);
  // Lesson done: the end screen stays until the reward moment is on the phone, then goes under it (QA run 154: it went
  // at once and left ~2 s of an empty dark screen at 6x while the moment's pictures were drawn). At most 3 s.
  let waiting = false;
  const leaveForMoment = () => {
    if (waiting) return;
    waiting = true;
    let left = false;
    const go = () => { if (left) return; left = true; removeEventListener('kit-moment', on); clearTimeout(cap); goneTree(me); };
    const on = (e: Event) => { if (((e as CustomEvent<number>).detail ?? 0) > 0) setTimeout(go, 400); };
    addEventListener('kit-moment', on);
    const cap = window.setTimeout(go, 3000);
  };
  const back = () => { location.hash = '#/learn'; };
  const paint = async (slide?: 1) => {
    if (stopped) return;
    if (quiet && !run && !empty) return;
    const taps = new Taps();
    const t = th();
    // Lesson complete's own film (../momentFiles): made ready unseen a third of the way in (a busy phone can take seconds),
    // so the end page never waits for it; decided once as the end page first shows (a film that came late stays away), gone with that page
    if (run && !run.end && !run.done && !endPrep && run.progress >= 0.35) {
      const w = momentWidth('complete4'), prep = endPrep = readyMoment('complete4', w, Math.round(w * MOMENT_VIEW.complete4[1] / MOMENT_VIEW.complete4[0]));
      void prep.then((f) => { if (endPrep === prep && endUse === undefined && !stopped) endSuit = f; else f?.hide(); });
      // the lesson that would light the 7th flame: Day 7's film made ready too, so it plays the moment the streak comes
      void import('../../data/journey').then(({ streak }) => { const s = streak(); if (!s.litToday && s.days === 6) day7Ahead(); }).catch(() => {});
    }
    if (run?.end && endUse === undefined) { endUse = run.end.pass && run.endPage === 0 ? endSuit : null; if (!endUse) endSuit?.hide(); else holdFilm(true); endSuit = null; }
    if (endUse && (!run?.end || run.done || run.endPage !== 0)) { endUse.hide(); endUse = null; clearInterval(endWatch); holdFilm(false); }
    const tree = empty ? emptyTree(taps, t, back) : !run ? loadingTree(t, taps, back) : run.done ? null : run.end ? await endTree(run, taps, t) : await lessonTree(run, taps, t, hadith, meta);
    if (stopped) return;
    if (!tree) { spotClose(); if (run?.done) leaveForMoment(); else goneTree(me); return; }
    // the lesson's last card (its full bar) flies into the XP tile once, as the reward screen is laid
    if (run?.end && run.endPage !== 1 && !heroDone) { heroDone = true; void ui().hero?.({ from: { sid: SID, id: 'lhead' }, to: { sid: SID, id: 'lreward' } }).catch(() => {}); }
    const laid = await showTree(tree, taps, { slide, by: me });
    noteLamps(laid);
    // the film where its box was laid, from its beginning once the page has risen
    const box = laid?.lsuit;
    if (endUse && box) {
      const r = { x: box[0], y: box[1], w: box[2], h: box[3] }, u = endUse;
      filmAt = r;
      if (!endStarted) {
        endStarted = true;
        // a reward moment (a friend's streak, paid by this lesson's XP) can come up over the end page: the stage sits above
        // moments, so the film waits for it to end and steps away while one covers the page
        // covered: looked at again every 300 ms (afterMoment would also wait for the film's own hold), at most 30 s
        const t0 = performance.now();
        const go = () => { if (endUse !== u || stopped) return; if (covered() && performance.now() - t0 < 30_000) { setTimeout(go, 300); return; } u.start(0, filmAt ?? r); watch(u); setTimeout(() => { if (endUse === u) holdFilm(false); }, MOMENT_OPEN.complete4 + 400); };
        setTimeout(go, 280);
      } else u.move(r);
    }
    // the characters act the answer (Marwan 22 Dec: alive, like Duolingo's): a bounce for a right one, a calm open hand
    // for a miss (never sad); the friend in a scenario answers too; a new card: the friend nods as it speaks
    if (laid && run && !run.end) {
      const rr = run, ok = !!rr.sheet?.ok;
      if (rr.sheet && feltAt !== rr.asked) { feltAt = rr.asked; setTimeout(() => { const a = courseActor('coach'), b = courseActor('cast'); if (ok) { charState(a as unknown as Actor, 'right', { streak: rr.combo }); b?.move(CAST_MOVE[rr.cast]?.[0] ?? 'happy'); } else { charState(a as unknown as Actor, 'wrong'); b?.move(CAST_MOVE[rr.cast]?.[1] ?? 'encourage'); } }, 80); }
      // a new card: the coach thinks before a question (the shared states: Plan going native's charStates.ts), the friend nods as it speaks
      else if (!rr.sheet && cardAt !== rr.at) { cardAt = rr.at; const q = rr.cards[rr.at]; if (q && q.k !== 'read') charState(courseActor('coach') as unknown as Actor, 'think'); setTimeout(() => courseActor('cast')?.nod(), 300); }
    }
    if (laid) void syncSpot(run, laid, () => void paint());
    // Rising now (courseUi.ts showTree: see-through first, then .26 s): the path's bars and characters go with the rise,
    // the path itself once it has risen.
    if (laid && !rising && !stopped) { rising = true; clearTimeout(loadAt); dispatchEvent(new Event('kit-lesson-show')); setTimeout(tell, 380); }
  };
  sceneSoon = () => void paint();
  void paint();
  cardKit.draw = true; // tracing on the kit's pad (lessonParts.ts)
  const prep = await prepareLesson(c, unitId, which);
  if (stopped) return () => {};
  if (prep === 'back') { tell(); back(); return () => {}; }
  if (prep === 'empty') { empty = true; void paint(); return () => { stopped = true; goneTree(me); }; }
  void loadMeta().then((m) => { meta = m; });
  let cheersSeen = 0, counting = false, filling = false;
  LessonRun.stepLines = true;
  LessonRun.playCheer = (n, relit) => { hideCourseActors(); return import('../moments/comboScene').then((m) => m.playCombo(n, relit)); };
  run = new LessonRun(prep, () => {
    if (run!.cheers !== cheersSeen) cheersSeen = run!.cheers;
    // Lesson complete: the tiles' numbers count up (a few repaints of the small end screen)
    if (run!.end && !counting) {
      counting = true; endF = 0;
      // the reward moment's pictures are made while this screen shows, so it starts at once after Continue
      const e = run!.end;
      void import('../../ui/celebrate').then((m) => m.warmCelebrate(e.flawless || e.legend ? 'star' : 'lantern', 5 + (e.bonus ?? 0))).catch(() => {});
      // the tiles drop in one by one, then their numbers count up with a light tick (Marwan 22 Dec: bouncy, like Duolingo)
      endAt = performance.now();
      const t0 = endAt + 620;
      let lastV = -1;
      const tick = () => {
        if (stopped || !run?.end) return;
        endF = Math.min(1, Math.max(0, (performance.now() - t0) / 700));
        const v = Math.round(10 * (1 - (1 - endF) ** 3));
        if (endF > 0 && v !== lastV) { lastV = v; feel('tick'); }
        void paint();
        if (endF < 1) setTimeout(tick, 70);
      };
      setTimeout(tick, 70);
    }
    // today's goal bars fill from where they stood (a few repaints)
    if (run!.end && run!.endPage === 2 && !filling) {
      filling = true; goalF = 0;
      const t0 = performance.now() + 300;
      const tick = () => { if (stopped || run?.endPage !== 2) return; goalF = Math.min(1, Math.max(0, (performance.now() - t0) / 700)); void paint(); if (goalF < 1) setTimeout(tick, 60); };
      setTimeout(tick, 300);
    }
    void paint(run!.fresh && run!.at > 0 ? 1 : undefined);
  });
  (globalThis as { __courseRun?: LessonRun }).__courseRun = run; // (benches read the state to pick answers)
  void paint();
  // the lesson's "spot it" pages: their fonts unpacked (fetched first where the phone has not got them) while it starts
  for (const p of new Set(prep.cards.flatMap((x) => (x.k === 'choice' && x.spot ? [x.spot.p] : [])))) if (spotOn(p)) void import('../qcfTtf').then((m) => m.ensurePageTtf(p)).catch(() => {});
  // the speaking card's microphone is drawn while the first cards show (drawing it on its card froze ~0.2 s at 12x CPU)
  if (prep.cards.some((x) => x.speak)) {
    const idle = (f: () => void) => ('requestIdleCallback' in window ? requestIdleCallback(f, { timeout: 3000 }) : setTimeout(f, 1500));
    for (const ink of [BLUE_E, '#ffffffff']) idle(() => void svgArt(`cl-mic:${ink}`, MIC, 30, 30, ink));
  }
  // While the lamps are out the countdown moves; a lamp coming back (or bought) shows "Go on".
  const onLamps = () => { if (run?.out) void paint(); };
  window.addEventListener('lamps-changed', onLamps);
  const stopBlow = watchBlowOut(() => lamps().n);
  timer = window.setInterval(() => { if (run?.out && !document.hidden) void paint(); }, 5000);
  return () => {
    stopped = true;
    tell();
    clearInterval(timer);
    window.removeEventListener('lamps-changed', onLamps);
    stopBlow();
    stopLessonAudio();
    spotClose();
    endUse?.hide(); endSuit?.hide(); endUse = endSuit = null; endPrep = null; clearInterval(endWatch); holdFilm(false);
    goneTree(me);
  };
}

/** The path's step to do now made ready while the path rests: its unit's items (kept in memory), the speech check (on a
 *  phone it asks each recogniser), the fonts and the pictures of a first card. */
export function warmLesson(c: Kind, u: Unit) {
  void followSupported().catch(() => {});
  void uiFont().catch(() => {});
  void courseMap(c).then((map) => itemsOf(c, map, u)).catch(() => {});
  void lampPics(); setTimeout(() => { void warmMoment('complete4'); warmDay7(); }, 2500); setTimeout(() => { { const w = innerHeight >= 760 ? 230 : 170; void endFig(true, undefined, w, Math.round(w * 190 / 170)).catch(() => {}); } void import('./rivalParts').then((m) => m.ptsK()).catch(() => {}); }, 1500); void coachArt(false);
}

// ---------- Lesson complete (Duolingo's end screen, the web's .cl-end) ----------

const GOLD = '#ffffc800', GOLD_E = '#ffff9600', VIOLET = '#ffce82ff', VIOLET_E = '#ffa568cc';
/** how far the end tiles have counted (0 … 1) */
let endF = 1;
let feltAt = -1, cardAt = -1;
const AR_LETTERS = 'ا ب ت ث ج ح خ د ذ ر ز س ش ص ض ط ظ ع غ ف ق ك ل م ن ه و ي ء'.split(' ');
/** Each lesson friend's own move for a right answer, and a gentle face for a miss (plan item 32: never sad, never a frown). */
const CAST_MOVE: Record<string, [Gesture, Gesture]> = {
  musaharati: ['clap', 'encourage'], noura: ['excited', 'shy'], huda: ['grateful', 'offer'],
  yusuf: ['pump', 'determined'], karim: ['thumb', 'chin'], layla: ['heart', 'think'],
};
let endAt = 0;
/** Lesson complete's film: its player made ready (`endPrep`, then `endSuit`), the one this end page plays (`endUse`: undefined
 *  until the end page decides, null for none) and whether it was started. One lesson screen at a time. */
let endPrep: Promise<SuitShown | null> | null = null, endSuit: SuitShown | null = null, endUse: SuitShown | null | undefined, endStarted = false;
let filmAt: { x: number; y: number; w: number; h: number } | null = null, endWatch = 0;
/** While its opening plays the film holds the page like a reward moment (../../quiet), so what waits for a still screen
 *  (the Fajr chest card found by a night lesson, QA run 504) comes after it, not over it. At most 12 s. */
let filmHeld = false, filmHoldT = 0;
function holdFilm(on: boolean) {
  if (on === filmHeld) return;
  filmHeld = on; holdMoment(on); clearTimeout(filmHoldT);
  if (on) filmHoldT = window.setTimeout(() => holdFilm(false), 12000);
}
/** Another reward moment covers the page (the film's own hold left out). */
// a moment the phone plays (../moment.ts `kit-moment`: how many play now) sits under the Stage, so the film steps off for it
let kitPlaying = 0;
addEventListener('kit-moment', (e) => { kitPlaying = (e as CustomEvent<number>).detail ?? 0; });
const momentOver = () => kitPlaying > 0 || momentsHeld() - (filmHeld ? 1 : 0) > 0 || !!(globalThis as { __momentBusy?: () => boolean }).__momentBusy?.();
/** The film starts only once nothing covers the page: no moment and none of the phone's sheets. */
const covered = () => momentOver() || sheetNow();
/** The playing film is drawn only while no moment covers the page (checked 4 times a second while its page lasts); under
 *  a sheet it stays, dimmed with the page. */
function watch(u: SuitShown) {
  clearInterval(endWatch);
  let hid = false;
  endWatch = window.setInterval(() => {
    if (endUse !== u) { clearInterval(endWatch); return; }
    const c = momentOver();
    if (c !== hid) { hid = c; u.see(!c); }
  }, 250);
}
/** how far today's goal bars have filled (0 … 1) */
let goalF = 1;
/** After the streak: today's goals fill from where they stood; a goal this lesson met offers its chest, or Later (Goals keeps it). */
function goalsTree(r: LessonRun, taps: Taps, th: Look): Tree {
  const e = r.end!, sf = safe(), ease = 1 - (1 - goalF) ** 3;
  const bar = (g: NonNullable<LessonEnd['goals']>[number]) => {
    const p = Math.min(1, (g.from + (g.done - g.from) * ease) / g.target);
    return colN({ pw: 1, gap: 8, r: 16, bg: th.card, bd: [2, g.moved ? GOLD : th.line], p: [12, 14, 12, 14], k: `g:${g.id}` },
      row({ gap: 10, jc: 'b' }, tx(g.label, 15, th.text, { wt: 800, grow: 1 }), tx(g.met && ease >= 1 ? '✓' : `${Math.min(g.done, g.target)}/${g.target}`, 15, g.met ? GREEN_E : th.muted, { wt: 900 })),
      row({ h: 14, r: 7, bg: th.line, clip: true }, row({ h: 14, r: 7, pw: Math.max(0.001, p), bg: g.met && ease >= 1 ? GREEN : GOLD })));
  };
  const body = colN({ p: [sf.t + 70, 20, 200 + sf.b, 20], gap: 14, al: 'c' },
    tx(ct('c.goalsToday'), 28, GOLD_E, { wt: 900, ta: 'c' }), ...(e.goals ?? []).map(bar));
  const dock = colN({ p: [14, 16, 14 + sf.b, 16], gap: 10, bg: th.bg, k: 'end' }, ...(e.chest
    ? [btn(ct('c.openChest'), taps.on(() => r.endGo(true)), GOLD, GOLD_E, '#ff6b4300'), btn(ct('c.chestLater'), taps.on(() => r.endGo(false)), th.card, th.line, th.text, { bd: [2, th.line] })]
    : [btn(ct('c.continue'), taps.on(() => r.endGo()), GREEN, GREEN_E)]));
  return { top: row({ h: 1 }), body, dock, bg: th.bg };
}
const counted = (v: string) => { const m = /^(\D*)(\d+)(.*)$/.exec(v); return m ? `${m[1]}${Math.round(Number(m[2]) * (1 - (1 - endF) ** 3))}${m[3]}` : v; };
/** The user's own character cheering, the title, then three tiles: XP (gold), time (blue), accuracy (green, gold when
 *  perfect), and a big Continue. The reward moment (Light) plays after it. */
/** The user's own character on Lesson complete, drawn while the lesson runs so the screen shows on the last tap. */
function endFig(pass: boolean, pose?: 'point', W = 170, H = 190): Promise<string> {
  const code = (() => { try { return localStorage.getItem('rankFigure'); } catch { return null; } })();
  const fig = parse(code);
  return fig ? drawn(`cl-end:${pass ? 1 : 0}:${pose ?? ''}${pose && dir() === 'rtl' ? 'L' : ''}:${W}:${code}`, () => {
    const d = document.createElement('div'); d.style.cssText = `width:${W}px;height:${H}px`;
    // "ahead" follows the reading direction: in a right-to-left language the character's right arm points left
    // (its own drawn arm and a face looking that way, not a mirrored picture, so a side detail stays on its side)
    d.innerHTML = pose && dir() === 'rtl' ? figureArms(fig, [{ x: -100, y: 70, hand: 'point' }, null], 'asideL').svg
      : figureSvg(fig, pose ? { still: true, pose } : { still: true, cheer: pass });
    const g = d.firstElementChild as SVGElement | null; g?.setAttribute('width', String(W)); g?.setAttribute('height', String(H));
    return d;
  }, W, H) : Promise.resolve('');
}
/** "You're acing this!" after a strong run (Duolingo's jump offer): the user's character, the offer, Take the test /
 *  Not right now. The test decides; nothing opens without it. */
async function jumpTree(r: LessonRun, taps: Taps, th: Look): Promise<Tree> {
  // its own pose (the coordinator 24 Dec): pointing ahead at the next level, not the end screen's arms up
  const e = r.end!, sf = safe(), JW = 220, JH = 246, me = await endFig(true, 'point', JW, JH);
  const lead = Math.max(sf.t + 60, Math.round((innerHeight - 200 - sf.b - (me ? JH : 0) - 190) / 2));
  const body = colN({ p: [lead, 24, 200 + sf.b, 24], gap: 16, al: 'c' },
    me ? artN(me, JW, JH, { anim: 'drop', k: 'jmMe' }) : null,
    tx(ct('c.acing'), 30, GOLD_E, { wt: 900, ta: 'c', anim: 'pop', k: 'jmT' }),
    tx(e.jump ?? '', 20, th.text, { wt: 900, ta: 'c' }),
    tx(ct('c.acingSub'), 16, th.muted, { wt: 700, ta: 'c', lh: 23 }));
  const dock = colN({ p: [14, 16, 14 + sf.b, 16], gap: 10, bg: th.bg, k: 'end' },
    btn(ct('c.jumpGo'), taps.on(() => r.endGo(true)), GREEN, GREEN_E),
    btn(ct('c.notRightNow'), taps.on(() => r.endGo(false)), th.card, th.line, th.text, { bd: [2, th.line] }));
  return { top: row({ h: 1 }), body, dock, bg: th.bg };
}
async function endTree(r: LessonRun, taps: Taps, th: Look): Promise<Tree> {
  if (r.endPage === 2) return goalsTree(r, taps, th);
  if (r.endPage === 3) return jumpTree(r, taps, th);
  const e = r.end!, sf = safe();
  // the character fills the screen's middle the way Duolingo's does (frame 6), smaller on short phones
  const W = innerHeight >= 760 ? 230 : 170, H = Math.round(W * 190 / 170);
  const me = await endFig(e.pass, undefined, W, H);
  const TW = Math.floor((Math.min(innerWidth, 640) - 40 - 20) / 3);
  // XP's own mark beside the number (Marwan 2026-12-07: no bare "+15").
  const xpK = await import('./rivalParts').then((m) => m.ptsK()).catch(() => '');
  const since = performance.now() - endAt;
  const tile = (head: string, value: string, c: string, e2: string, k: string, ic = '', n = 0) => since < 140 + n * 160 ? colN({ w: TW, h: 98, op: 0, k: `${k}w` }) : colN({ w: TW, r: 16, bg: c, edge: [4, e2], p: [2, 2, 2, 2], gap: 0, anim: 'drop', k },
    colN({ p: [6, 4, 6, 4] }, tx(head.toUpperCase(), 13, WHITE, { wt: 900, ta: 'c', ls: 0.6 })),
    colN({ bg: th.card, r: 14, minH: 56, jc: 'c', al: 'c', p: [10, 4, 10, 4] },
      row({ gap: 4, al: 'c', fit: true }, ic ? img(ic, 20, 20) : null, tx(counted(value), 20, c === GOLD ? GOLD_E : c, { wt: 900, ta: 'c' }))));
  const acc = e.flawless ? ct('c.perfect') : `${e.acc}%`;
  // Duolingo's three tiles (Marwan 24 Dec, frame 6): Total XP gold, accuracy green with its praise word as the head, time
  // blue; each with its mark beside the number. The time is never praised for speed (nothing timed on sacred text).
  const accHead = e.flawless ? ct('c.perfect').replace(/[!！]$/, '') : e.acc >= 90 ? ct('c.tAmazing') : e.acc >= 75 ? ct('c.tGreat') : e.acc >= 60 ? ct('c.tGood') : ct('c.accuracy');
  const [accK, timeK] = await Promise.all([
    svgArt('end-target', '<circle cx="12" cy="12" r="9" fill="none" stroke="currentColor" stroke-width="2.6"/><circle cx="12" cy="12" r="4.6" fill="none" stroke="currentColor" stroke-width="2.6"/><circle cx="12" cy="12" r="1.6" fill="currentColor"/>', 20, 20, e.flawless ? GOLD_E : GREEN_E),
    svgArt('end-clock', '<circle cx="12" cy="12" r="9" fill="none" stroke="currentColor" stroke-width="2.6"/><path d="M12 7v5.4l3.4 2" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/>', 20, 20, BLUE)]);
  // Duolingo's balance (frame 6): the block sits in the middle of the screen, the tiles low and near Continue, not
  // crowded at the top over an empty half (the extras below add their own height, so it moves up for them)
  // "Up next" earns the space the empty half used to be (the coordinator 24 Dec): the lesson the path opens next
  const upNext = e.pass && e.next && !e.review?.length ? e.next : '';
  const extra = (upNext ? 96 : 0) + (e.boost ? 40 : 0) + (e.light ? 34 : 0) + (e.bonus ? 50 : 0) + (e.combo ? 50 : 0) + (e.best?.length ?? 0) * 40 + (e.review?.length ? 60 + e.review.length * 70 : 0);
  // Lesson complete's own film in place of the still character (paint() starts it in this box): as wide as the page, as
  // tall as its frame allows without pushing the tiles under Continue, never shorter than the character it replaces
  const BW = momentWidth('complete4');
  const boxH = endUse ? Math.max(H, Math.min(Math.round(BW * MOMENT_VIEW.complete4[1] / MOMENT_VIEW.complete4[0]), innerHeight - (160 + sf.b) - (sf.t + 60) - 230 - extra - 18)) : 0;
  const lead = Math.max(sf.t + 60, Math.round((innerHeight - 160 - sf.b - (endUse ? boxH : me ? H : 0) - 230 - extra) / 2));
  const body = colN({ p: [lead, 20, 160 + sf.b, 20], gap: 18, al: 'c' },
    endUse ? colN({ w: BW, h: boxH, id: 'lsuit', k: 'lsuit' }) : me ? artN(me, W, H, { anim: 'drop', k: 'meIn' }) : null,
    tx(e.title, 30, !e.pass ? RED_E : e.legend ? VIOLET_E : GOLD_E, { wt: 900, ta: 'c' }),
    tx(e.sub, 16, th.muted, { ta: 'c', wt: 700 }),
    row({ gap: 10, pw: 1, al: 's', p: [8, 0, 0, 0] },
      { ...tile(ct('c.tTotal'), String(e.xp), GOLD, GOLD_E, 'xp', xpK), id: 'lreward' }, tile(accHead, e.flawless ? '100%' : acc, e.flawless ? GOLD : GREEN, e.flawless ? GOLD_E : GREEN_E, 'ac', accK, 1), tile(ct('c.tTime'), e.time, BLUE, BLUE_E, 'tm', timeK, 2)),
    e.boost ? row({ self: 'c', r: 12, bg: alpha(GOLD_E, 0.16), p: [6, 14, 6, 14], anim: 'pop', fit: true, k: 'boost' }, tx(`2× ${e.boost}`, 14, GOLD_E, { wt: 900, ta: 'c' })) : null,
    e.light ? tx(ct('c.lightWon', { n: e.light }), 17, GOLD_E, { wt: 900, ta: 'c', anim: 'pop', k: 'light' }) : null,
    e.bonus ? row({ self: 'c', r: 14, bg: GOLD, edge: [4, GOLD_E], p: [8, 16, 8, 16], anim: 'pop', fit: true, k: 'bonus' }, tx(ct('c.perfectBonus', { n: e.bonus }), 15, '#ff6b4300', { wt: 900, ta: 'c' })) : null,
    e.combo ? row({ self: 'c', r: 14, bg: alpha(AMBER, 0.18), p: [8, 16, 8, 16], anim: 'pop', fit: true, k: 'combo' }, tx(ct('c.comboBonus', { n: e.combo.n, x: e.combo.xp }), 15, AMBER_E, { wt: 900, ta: 'c' })) : null,
    ...(e.best ?? []).map((b, k) => row({ self: 'c', r: 12, bg: alpha(VIOLET_E, 0.14), p: [6, 14, 6, 14], anim: 'pop', fit: true, k: `best${k}` }, tx(`★ ${b}`, 14, VIOLET_E, { wt: 900, ta: 'c' }))),
    upNext ? colN({ w: Math.min(innerWidth, 640) - 40, gap: 4, r: 16, bd: [2, th.line], bg: th.card, p: [12, 16, 12, 16], anim: 'pop', k: 'upnext' },
      tx(ct('c.upNext').toUpperCase(), 13, BLUE_E, { wt: 900, ls: 0.6 }), tx(upNext, 16, th.text, { wt: 800 })) : null,
    // the lines missed in this lesson, once more (each with its voice where it has one)
    e.review?.length ? colN({ pw: 1, gap: 8, k: 'review' }, ...viewNodes([{ t: 'kicker', s: ct('c.toReview') }, ...e.review.map((l) => ({ t: 'box' as const, cls: 'cc-echo', kids: [{ t: 'ar' as const, s: l.s, size: 'mid' as const }, ...(l.play ? [{ t: 'play' as const, play: l.play }] : [])] }))], taps, th, true, { at: 'rv' })) : null);
  // what goes with it (Try it today, the league) on a screen of its own: an end screen never scrolls
  const page2 = colN({ p: [sf.t + 80, 20, 160 + sf.b, 20], gap: 18, al: 'c' },
    // Take it home: the character holds today's card; "I'll try" sets this evening's reminder of it
    (e.quest || e.league) && me ? artN(me, W, H, { anim: 'bob', k: 'me2' }) : null,
    e.quest ? colN({ pw: 1, gap: 10, r: 16, bd: [2, th.line], bg: th.card, p: [12, 14, 14, 14], k: 'quest' }, tx(ct('c.quest').toUpperCase(), 13, BLUE_E, { wt: 900 }), tx(e.quest, 15, th.text),
      r.tried ? row({ self: 'c', fit: true, p: [8, 14, 8, 14], r: 12, bg: alpha(GREEN, 0.16), k: 'tried', anim: 'pop' }, tx(`✓ ${ct('c.tryOk')}`, 15, GREEN_E, { wt: 900 }))
        : { ...btn(ct('c.tryIt'), taps.on(() => r.tryIt()), BLUE, BLUE_E), k: 'try' }) : null,
    e.league || e.wquest ? colN({ pw: 1, gap: 8, r: 16, bd: [2, th.line], bg: th.card, p: [12, 14, 12, 14], k: 'league' },
      e.league ? tx(e.league, 15, VIOLET_E, { wt: 800 }) : null,
      // the rows around you (gate run 310: the line alone made an empty page)
      ...(e.league && e.near ? e.near.map((x) => row({ gap: 10, al: 'c', p: [8, 10, 8, 10], r: 12, bg: x.me ? alpha(VIOLET_E, 0.14) : undefined, anim: x.me ? 'pop' : undefined, k: `lg${x.n}${x.me ? 'm' : ''}` },
        tx(`#${x.n}`, 15, x.me ? VIOLET_E : th.muted, { wt: 900 }), tx(x.name, 15, th.text, { wt: x.me ? 900 : 700, grow: 1 }), tx(`${x.score} ${ct('c.xp')}`, 14, th.muted, { wt: 800 }))) : []),
      e.wquest ? colN({ gap: 6 }, tx(`${ct('c.weekQuest')} · ${e.wquest.done}/${e.wquest.target}`, 14, th.muted, { wt: 800 }),
        row({ h: 10, r: 5, bg: th.line }, row({ h: 10, r: 5, pw: e.wquest.done / e.wquest.target, bg: GOLD }))) : null) : null);
  const dock = colN({ p: [14, 16, 14 + sf.b, 16], bg: th.bg, k: 'end' }, btn(ct('c.continue'), taps.on(() => r.endGo()), GREEN, GREEN_E));
  // its own (empty) top: without one the phone keeps the last card's header (QA run 154: "What comes next?" stayed)
  return { top: row({ h: 1 }), body: r.endPage === 1 ? page2 : body, dock, bg: th.bg };
}

// ---------- the tree ----------

function loadingTree(th: Look, taps: Taps, quit: () => void): Tree {
  // Still on its way after the path's wait: the lesson's own header (✕ and an empty bar), never a bare page (QA run 150)
  return { top: row({ id: 'lhead', p: [safe().t + 12, 16, 8, 16], gap: 12 },
    row({ w: 32, h: 32, jc: 'c', tap: taps.on(quit), label: ct('c.quit') }, tx('✕', 22, th.muted)),
    row({ grow: 1, h: 16, r: 8, bg: alpha(th.text, 0.12) }),
    row({ w: 32, h: 32 })),
  body: colN({ p: [safe().t + 160, 16, 0, 16], al: 'c' }, row({ fit: true, anim: 'pulse', k: 'wait' }, tx('• • •', 22, th.muted, { wt: 900 }))), bg: th.bg };
}
function emptyTree(taps: Taps, th: Look, back: () => void): Tree {
  return { body: colN({ p: [safe().t + 160, 24, 40, 24], gap: 20, al: 'x' }, tx(ct('c.offline'), 17, th.text, { ta: 'c' }), btn(ct('c.continue'), taps.on(back), GREEN, GREEN_E)), bg: th.bg };
}

/** The lamps as art: lit and cold, small (the top bar) and big (the resting panel). */
const lampPics = () => Promise.all([svgArt('lantern-on', lampInner(true), 18, 23, '#ff000000', '0 0 24 30'), svgArt(`lantern-off:${dk()}`, lampInner(false), 18, 23, '#ff000000', '0 0 24 30'),
  svgArt('lantern-on', lampInner(true), 56, 70, '#ff000000', '0 0 24 30'), svgArt(`lantern-off:${dk()}`, lampInner(false), 56, 70, '#ff000000', '0 0 24 30')]);

async function lessonTree(r: LessonRun, taps: Taps, th: Look, hadith: boolean, meta: Awaited<ReturnType<typeof loadMeta>> | null): Promise<Tree> {
  const sf = safe();
  const [onK, offK, bigOn, bigOff] = await lampPics();
  const n = lamps().n;
  const bar = row({ id: 'lhead', p: [sf.t + 12, 16, 8, 16], gap: 12 },
    row({ w: 32, h: 32, jc: 'c', tap: taps.on(() => r.askQuit()), label: ct('c.quit') }, tx('✕', 22, th.muted)),
    // 3 right in a row: the bar turns gold and glows; a cheered combo makes it pulse
    row({ grow: 1, h: 16, r: 8, bg: alpha(th.text, 0.12), clip: true, al: 's', sh: r.blaze ? [0, 22, '#ffffb300'] : r.hot ? [0, 14, '#aaffb300'] : undefined, anim: r.hot && r.cheer && r.sheet?.ok ? 'pulse' : undefined, k: r.hot && r.cheer && r.sheet?.ok ? `bar${r.cheers}` : 'bar' },
      row({ h: 16, pw: r.progress, r: 8, g: { a: 180, s: r.hot ? [[0, '#ffffd84d'], [1, GOLD_E]] : [[0, '#ff7bdc5f'], [1, GREEN]] } })),
    r.timed ? row({ k: 'clock', p: [4, 10, 4, 10], r: 12, bg: r.secs <= 10 ? alpha('#ffff4b4b', 0.16) : alpha(BLUE, 0.14), label: ct('c.timeLeft', { n: r.secs }) }, tx(`⏱ 0:${String(r.secs).padStart(2, '0')}`, 15, r.secs <= 10 ? '#ffff4b4b' : BLUE_E, { wt: 900 })) : null,
    !r.lampless && onK ? row({ gap: 3, fit: true }, ...Array.from({ length: LAMPS }, (_, i) => artN(i < n ? onK : offK, 18, 23, { id: `lamp${i}` }))) : null,
    row({ w: 32, h: 32, jc: 'c', tap: taps.on(() => r.openOpts()), label: ct('c.settings') }, tx('⋯', 24, th.muted, { wt: 900 })));
  // the bar, and on a question the character with it, stay put while the card scrolls (Duolingo's)
  const card0 = r.out ? null : r.card;
  // Marwan 22 Dec: the characters are big and alive (the Stage's, as on Goals and the path): ~30 % of the width, on a soft
  // shadow, blinking at rest and acting each answer (courseUi.ts placeActors)
  const coach = whoN(taps, 'coach', myCode(), true);
  const head: N[] = [];
  if (card0 && card0.k !== 'read') {
    if (card0.hard) head.push(row({ fit: true, self: 's', r: 99, bg: '#ffce82ff', p: [4, 10, 4, 10], k: 'hard' }, tx(`${ct('c.hard')} · +${HARD_LIGHT} ✦`, 13, '#ffffffff', { wt: 900 })));
    head.push(colN({ p: [2, 0, 0, 0] }, coachN(card0.prompt, coach, th, 19)));
  }
  // three small dots per key line (hear, build, recall: the Prophet's ﷺ three times); a line just kept pulses gold
  const dots = r.dots.length ? row({ id: 'ldots', p: [0, 64, 6, 64], gap: 14, jc: 'c', label: ct('c.mlineKept') },
    ...r.dots.map((d) => row({ gap: 4, fit: true, k: d.ln === r.keptLn ? `dk${r.kept}` : `d${d.ln}`, anim: d.ln === r.keptLn && d.n >= 3 ? 'pulse' : undefined },
      ...[0, 1, 2].map((j) => row({ w: 8, h: 8, r: 4, bg: j < d.n ? GOLD_E : alpha(th.text, 0.16) }))))) : null;
  const top = colN({ bg: th.bg }, bar, dots, head.length ? colN({ p: [0, 16, 8, 16], gap: 10 }, ...head) : null);
  // every lantern out: the screen dims a little until one is lit again (as the web's .lamp-out)
  if (r.out) { const dim = n > 0 ? th.bg : mix('#ff0c1018', th.bg, 0.16); return { top: { ...top, bg: dim }, body: lampsOutNode(r, taps, th, n > 0 ? bigOn : bigOff, meta, await devotedArt()), bg: dim }; }
  const card = r.card!;
  const kids: N[] = [];
  let fields: Tree['fields'], fid = '';
  let answer: N | null = null;
  const wordO = { word: (k: string, w: string) => r.tapWord(k, w), tip: r.tip, open: r.open, toggle: (k: string) => r.toggle(k), count: { k: r.count, tap: () => r.countTap() } };
  const cast = (card.k === 'read' ? card.view : 'body' in card ? card.body ?? [] : []).some((v) => v.t === 'cast') || r.sheet?.say ? whoN(taps, 'cast', encode(CAST_FIG[r.cast])) : undefined;
  // a hadith's opening / ending scene (ui/courseScenes.ts): the phone plays its parts (native/livingKit.ts); the still
  // first frame shows until they are made
  // the next scenes are made ahead (the opening follows the intro card; the ending follows the last card), so a
  // scene's card never opens on an empty frame
  { const sw = Math.min(340, innerWidth - 40), soon = [...r.cards.slice(r.at + 1, r.at + 3), ...(r.at >= r.cards.length - 2 && r.p.endScene ? [r.p.endScene] : [])];
    for (const c of soon) { const v = sceneOfCard(c); if (v && !livingNow(v.id, sw)) livingMake(v.id, sw, () => {});
      // the next cards' pictures are taken ahead (two at a time in the background), so a picture card opens with all four
      if (c.k === 'choice') for (const o of c.opts) if (o.pic) void picArt(o.pic);
      // the next "spot it" card's page font is unpacked ahead (its page opens with the card)
      if (c.k === 'choice' && c.spot && spotOn(c.spot.p)) void import('../qcfTtf').then((m) => m.ensurePageTtf(c.spot!.p)).catch(() => {}); } }
  const sceneV = sceneOfCard(card);
  let sceneN: N | undefined;
  if (sceneV) {
    const w = Math.min(340, innerWidth - 40), lk = livingNow(sceneV.id, w);
    if (!lk) livingMake(sceneV.id, w, () => sceneSoon());
    const still = lk ? '' : await drawn(`cl-scene3:${sceneV.id}:${w}`, () => { const b = document.createElement('span'); b.style.cssText = `display:block;width:${w}px;height:${w}px`; b.innerHTML = sceneStill(sceneV.id, 7000); const g = b.firstElementChild as SVGElement | null; g?.setAttribute('width', String(w)); g?.setAttribute('height', String(w)); return b; }, w, w);
    sceneN = colN({ self: 'c', w, h: w, r: 22, clip: true, k: `scene:${sceneV.id}`, ...(lk ? { lv: lk.lv, lvi: lk.lvi } : {}) }, still ? img(still, w, w) : null);
  }
  if (card.k === 'read') {
    kids.push(...viewNodes(card.view, taps, th, hadith, { coach, cast, scene: () => sceneN!, ...wordO, shown: r.stepChat() ? r.shown : undefined }));
    if (card.speak) kids.push(await speakNode(r, card.speak, !!card.speakQ, taps, th));
  } else {
    if (card.k === 'choice' && card.chatOut) {
      // Chat it out as a messenger (Marwan 22 Dec, the green chat he approved): the friend's texts, a reply chip sends
      // yours, the friend answers, the hadith arrives as the good reply with its source; the newest message is last
      const co = card.chatOut, said = r.sheet && r.pick >= 0 ? card.opts[r.pick]?.label : null;
      const WA = '#ff1f8b4c', WA_B = dk() ? '#ff1f5f3f' : '#ffd9fdd3';
      const msgs: [0 | 1, string][] = said ? [[0, co.open[co.open.length - 1]], [1, said], ...(co.re[r.pick] ?? []).filter((t) => t !== '…').map((t) => [0, t] as [0, string])] : co.open.map((t) => [0, t] as [0, string]);
      const bub = ([w, t]: [0 | 1, string], k: number) => {
        const me = w === 1, end = co.ar ? !me : me;
        return row({ jc: end ? 'e' : 's', p: end ? [0, 0, 0, 56] : [0, 56, 0, 0], k: `m${k}${said ? 'a' : 'b'}`, anim: said && k >= 1 ? 'up' : k > 0 ? 'up' : undefined },
          colN({ p: [9, 13, 9, 13], r: [18, 18, end ? 4 : 18, end ? 18 : 4], fit: true, bg: me ? WA_B : th.card, bd: [1.5, me ? alpha(WA, 0.35) : th.line] },
            co.ar ? arText(t, false, 20, th.text, { lh: 36 }) : tx(t, 16, th.text, { lh: 22 })));
      };
      const quote = said && 'body' in card ? (card.body ?? []).find((v) => v.t === 'box') : undefined;
      kids.push(colN({ gap: 8, k: 'msgr' },
        row({ gap: 10, al: 'c', p: [0, 0, 6, 0] }, row({ w: 38, h: 38, r: 19, bg: WA, jc: 'c', al: 'c' }, tx((co.who.trim()[0] ?? '?').toUpperCase(), 18, WHITE, { wt: 900, ta: 'c' })),
          colN({ grow: 1 }, tx(co.who, 16, th.text, { wt: 900 }), tx(ct('c.chatOutQ'), 12, th.muted, { wt: 700 }))),
        colN({ h: 1.5, bg: th.line }),
        ...msgs.map(bub),
        quote ? colN({ k: 'mq', anim: 'up', p: [4, 0, 0, 0] }, ...viewNodes([quote], taps, th, true, {})) : null));
      // reply chips: one tap sends it (no CHECK)
      if (!r.sheet) answer = colN({ gap: 8, k: 'ans' }, ...card.opts.map((o, k) => row({ jc: co.ar ? 's' : 'e', k: `rc${k}` },
        colN({ p: [11, 16, 11, 16], r: 22, fit: true, bg: alpha(WA, 0.12), bd: [2, alpha(WA, 0.55)], edge: [3, alpha(WA, 0.35)], tap: taps.on(() => { r.choose(k); r.check(); }), label: o.label, hx: true },
          co.ar ? arText(o.label, false, 19, th.text, { lh: 32 }) : tx(o.label, 15, th.text, { wt: 700, lh: 21 })))));
    } else {
    const onPage = card.k === 'choice' && !!card.spot && spotOn(card.spot.p);
    const bodyV = onPage && card.k === 'choice' ? card.spot!.alt : 'body' in card ? card.body : undefined;
    if (bodyV) kids.push(...viewNodes(bodyV, taps, th, hadith, { cast, ...wordO, scene: () => sceneN ?? colN({ h: 1 }) }));
    // Marwan 2026-12-07: the text asked about and the answers each keep their own part of the screen. The answers sit
    // fixed above CHECK; only the text above them scrolls, so nothing pushes anything off screen.
    if (onPage) {
      // Spot it (Al-Fatiha pilot): the real Madinah page, drawn by the phone over this box (syncSpot below); tap the word
      answer = colN({ id: 'clSpot', h: spotH(), r: 14, bg: '#fffbf6ea', k: `sp${r.at}` });
    } else if (card.k === 'choice' && card.opts.some((o) => o.pic)) {
      // Choose the picture: a 2 × 2 grid of pictures, each with its words under it (Duolingo's)
      const pics = await Promise.all(card.opts.map((o) => o.pic ? picArt(o.pic) : Promise.resolve('')));
      const cell = (k: number) => picOpt(card.opts[k], pics[k], state(r, card, k), r.sheet ? undefined : taps.on(() => r.choose(k)), th, hadith, r.asked);
      const rows: N[] = [];
      for (let k = 0; k < card.opts.length; k += 2) rows.push(row({ gap: 10, al: 's' }, cell(k), k + 1 < card.opts.length ? cell(k + 1) : colN({ grow: 1 })));
      answer = colN({ gap: 10, k: 'ans' }, ...rows);
    } else if (card.k === 'choice' && card.page) {
      // page map (spec 19): the page's 15 rows as a slim page of tappable rows (header / basmala labelled)
      const pg = card.page, PAPER = '#fffbf6ea';
      answer = row({ jc: 'c', k: 'ans' }, colN({ w: 300, gap: 3, p: [8, 10, 8, 10], r: 14, bg: PAPER, k: `pg${pg.p}` }, ...card.opts.map((o, k) => {
        const st = state(r, card, k), on = st === 'on', ok = st === 'ok', bad = st === 'bad';
        const bg = ok ? mix(GREEN, PAPER, 0.3) : bad ? mix(RED, PAPER, 0.25) : on ? mix(BLUE, PAPER, 0.25) : pg.rows[k] === 't' ? '#ffefe6d2' : '#ffe8d9a8';
        return row({ h: 19, r: 6, p: [0, 10, 0, 10], al: 'c', bg, bd: [1.5, ok ? GREEN : bad ? RED : on ? BLUE : '#33000000'], tap: r.sheet ? undefined : taps.on(() => r.choose(k)), label: o.label, anim: ok ? 'pop' : bad ? 'shake' : undefined, k: `pr${k}` },
          tx(o.label, 11, pg.rows[k] === 't' ? alpha(th.text, 0.5) : th.text, { wt: 800 }));
      })));
    } else if (card.k === 'choice' && card.fmt === 'tot') {
      // this or that: the two teachings side by side, tall (course.css .cl-opts.pair)
      answer = row({ gap: 10, al: 's', k: 'ans' }, ...card.opts.map((o, k) => colN({ grow: 1, minH: 150 }, optNode(o, state(r, card, k), r.sheet ? undefined : taps.on(() => r.choose(k)), th, hadith, r.asked))));
    } else if (card.k === 'choice' && !(card.chatOut && r.sheet)) answer = (colN({ gap: 10, k: 'ans' }, ...card.opts.map((o, k) => optNode(o, state(r, card, k), r.sheet ? undefined : taps.on(() => r.choose(k)), th, hadith, r.asked))));
    else if (card.k === 'type' && card.ar) {
      // type what you hear in Arabic (plan item 19): an Arabic letter pad of its own, so no Arabic keyboard is needed on
      // the phone: the word's letters and four others, shuffled, plus ⌫; judged on the letters (typedOk folds the marks)
      const want = [...new Set([...fold(card.answers[0], true)])];
      const rnd = seeded(r.at * 7919 + want.length);
      const more = shuffle(AR_LETTERS.filter((l) => !want.includes(l)), rnd).slice(0, 4);
      const keys = shuffle([...want, ...more], rnd);
      const key = (l: string) => row({ w: 52, h: 56, r: 14, jc: 'c', al: 'c', bg: th.card, bd: [2, alpha(th.text, 0.15)], edge: [3, alpha(th.text, 0.15)], tap: r.sheet ? undefined : taps.on(() => { feel('tick'); r.padText(r.typed + l); }), label: l, k: `kp${l}` },
        arText(l, false, 24, th.text, { ta: 'c', lh: 44 }));
      answer = colN({ k: 'ans', gap: 12 },
        row({ minH: 64, r: 16, bd: [2, alpha(th.text, 0.15)], bg: th.card, p: [8, 14, 8, 14], al: 'c', jc: 'c', rtl: true, k: 'typed' },
          r.typed ? arText(r.typed, false, 28, th.text, { ta: 'c', lh: 52 }) : tx(ct('c.typeAr'), 16, th.muted)),
        row({ wrap: true, gap: 8, jc: 'c', rtl: true, k: 'pad' }, ...keys.map(key),
          row({ w: 64, h: 56, r: 14, jc: 'c', al: 'c', bg: th.card, bd: [2, alpha(th.text, 0.15)], edge: [3, alpha(th.text, 0.15)], tap: r.sheet || !r.typed ? undefined : taps.on(() => { feel('tick'); r.padText([...r.typed].slice(0, -1).join('')); }), label: ct('c.erase'), k: 'kpdel' }, tx('⌫', 22, th.muted))));
    }
    else if (card.k === 'type') {
      // a real text field (the phone's own keyboard; Arabic when the answer is Arabic) over this box
      fid = `ft${r.at}`;
      fields = [{ id: fid, pad: 14, ...(r.typed ? {} : { value: '' }), hint: ct(card.ar ? 'c.typeAr' : 'c.typeHere'), enter: 'done', focus: !r.sheet, z: card.ar ? 22 : 17, c: th.text, hc: th.muted, rtl: card.ar || undefined }];
      taps.field = (_f, v, submit) => { r.typeText(v); if (submit && r.canCheck && !r.sheet) r.check(); };
      answer = colN({ k: 'ans' }, row({ id: fid, minH: 64, r: 16, bd: [2, alpha(th.text, 0.15)], bg: th.card }));
    }
    else if (card.k === 'trace') {
      // trace the letter on the kit's pad: the phone draws the ink, each stroke comes back to be measured
      const S = Math.min(300, innerWidth - 64);
      if (pad?.n !== r.traceN) {
        pad?.stop();
        const g = await traceGuide(card.letter, S);
        const p: Pad = { n: r.traceN, id: newPad(), g, strokes: [], stop: () => {} };
        p.stop = onTrace(p.id, (pts) => { if (pad !== p) return; p.strokes.push(pts); r.setTrace(traceScore(p.g, p.strokes).ok ? 1 : 0); });
        pad = p;
      }
      const p = pad;
      const clear = () => { p.stop(); p.id = newPad(); p.strokes = []; p.stop = onTrace(p.id, (pts) => { if (pad !== p) return; p.strokes.push(pts); r.setTrace(traceScore(p.g, p.strokes).ok ? 1 : 0); }); r.setTrace(-1); r.redraw(); };
      answer = colN({ k: 'ans', al: 'c', gap: 10 }, row({ k: p.id, self: 'c' }, tracePad(p.id, p.g, th)),
        r.sheet ? null : row({ self: 'c', p: [6, 14, 6, 14], tap: taps.on(clear), label: ct('c.traceClear') }, tx(ct('c.traceClear'), 15, BLUE, { wt: 800 })));
    }
    else if (card.k === 'order') {
      const piece = (k: number) => pieceNode(pieceText(card, k), card.ar, taps.on(() => r.tapPiece(k)), th, hadith);
      const rtl = card.ar || card.dir === 'rtl' || undefined;
      answer = colN({ k: 'ans' }, row({ wrap: true, gap: 8, jc: 's', minH: 60, p: [8, 0, 8, 0], rtl, k: 'line' }, ...r.chosen.map(piece)),
        colN({ h: 2, bg: alpha(th.text, 0.15) }),
        row({ wrap: true, gap: 8, jc: 'c', minH: 60, p: [8, 0, 8, 0], rtl, k: 'bank' }, ...r.bank.filter((k) => !r.chosen.includes(k)).map(piece)));
    } else if (card.k === 'sort') {
      // this or that, swiped: the lesson on top drops in (its own key), two big side buttons send it; a run pill pops
      const n = card.items.length, done = r.sortAt >= n, rtl = document.documentElement.dir === 'rtl', f = r.sortFly;
      const top = done ? colN({ minH: 120 }) : colN({ k: `st${r.sortAt}`, anim: 'drop', p: [18, 18, 18, 18], r: 20, bg: th.card, bd: [2, alpha(th.text, 0.15)], edge: [4, alpha(th.text, 0.15)], minH: 120, gap: 8, jc: 'c' },
        tx(ct('c.sortOf', { n: r.sortAt + 1, m: n }), 13, th.muted, { wt: 800 }), tx(card.items[r.sortAt].s, 18, th.text, { wt: 700, lh: 26 }));
      const last = f ? row({ k: `sf${f.k}`, anim: f.ok ? 'pop' : 'shake', self: f.mine !== rtl ? 'e' : 's', p: [4, 12, 4, 12], r: 12, bg: alpha(f.ok ? GREEN : RED, 0.16) },
        tx(`${f.ok ? '✓' : '✕'} ${(f.mine ? card.sides?.[0] : card.sides?.[1]) ?? ct(f.mine ? 'c.sortMine' : 'c.sortNot')}`, 14, f.ok ? GREEN_E : RED_E, { wt: 900 })) : null;
      const runPill = r.sortRun >= 2 ? row({ k: `sr${r.sortRun}`, anim: 'pop', self: 'c', p: [4, 12, 4, 12], r: 14, bg: alpha(GOLD, 0.2) }, tx(`🔥 ${ct('c.sortRun', { n: r.sortRun })}`, 14, GOLD_E, { wt: 900 })) : null;
      const side = (mine: boolean) => { const label = mine ? (card.sides?.[0] ?? ct('c.sortMine')) : (card.sides?.[1] ?? ct('c.sortNot'));
        return colN({ grow: 1 }, done || r.sheet ? offBtn(label, th) : btn(label, taps.on(() => r.sortPick(mine)), mine ? BLUE : th.card, mine ? BLUE_E : alpha(th.text, 0.18), mine ? WHITE : th.text, { hx: true })); };
      answer = colN({ k: 'ans', gap: 12 }, last, top, runPill, row({ gap: 10, al: 's' }, side(false), side(true)));
    } else if (card.k === 'match') {
      const side = (s: 'l' | 'r') => colN({ grow: 1, gap: 10 }, ...(s === 'l' ? r.L : r.R).map((k) => {
        const o = card.pairs[k][s === 'l' ? 0 : 1];
        const st = r.matched.has(k) ? 'ok' : r.bad?.side === s && r.bad.k === k ? 'bad' : s === 'l' && r.secs === k ? 'on' : '';
        const n = optNode(o, st, r.matched.has(k) || r.sheet ? undefined : taps.on(() => r.tapMatch(s, k)), th, hadith, r.asked);
        return s === 'r' && r.secs !== null ? { ...n, hx: true } : n; // its own feel (right / wrong)
      }));
      kids.push(row({ gap: 10, al: 's' }, side('l'), side('r')));
    }
    }
  }
  const split = !!answer && kids.length > 0;
  if (answer && !split) { kids.push(answer); answer = null; }
  const body = colN({ p: [12, 16, (split ? 24 : 200) + sf.b, 16], gap: 14, k: `c${r.at}` }, ...kids);
  const ansArea = answer ? colN({ p: [12, 16, 76, 16], bg: th.bg, k: 'ansA' }, // 76: room the green / red sheet rises into, so the picked answer stays in sight (QA run 89)
    colN({ h: 2, bg: alpha(th.text, 0.08), abs: [0, 0, null, 0] }),
    // long answers scroll inside their own part (at most ~42 % of the screen), never pushing the text or CHECK away
    colN({ vs: Math.round(innerHeight * 0.42), id: `ans:${r.at}` }, answer)) : null;
  let dock: N;
  if (r.setting) {
    // the lesson's ⋯ settings
    const o = r.opts;
    const sw = (label: string, on: boolean, f: () => void, k: string) => row({ k, gap: 12, al: 'c', minH: 48, tap: taps.on(f), label },
      tx(label, 16, th.text, { wt: 700, grow: 1 }),
      row({ w: 46, h: 28, r: 14, bg: on ? GREEN : alpha(th.text, 0.18), al: 'c', jc: on ? 'e' : 's', p: [0, 3, 0, 3] }, row({ w: 22, h: 22, r: 11, bg: WHITE })));
    const sz = o.size ?? 0;
    dock = colN({ p: [20, 16, 16 + sf.b, 16], gap: 6, bg: th.card, r: [24, 24, 0, 0], bd: [1.5, th.line], k: 'opts' },
      tx(ct('c.settings'), 20, th.text, { wt: 900 }),
      sw(ct('c.slow'), !!o.slow, () => r.setOpt({ slow: !o.slow }), 'slow'),
      sw(ct('c.autoVoice'), !o.noAuto, () => r.setOpt({ noAuto: !o.noAuto }), 'av'),
      sw(ct('c.translit'), !!o.translit, () => r.setOpt({ translit: !o.translit }), 'tl'),
      r.p.method && lang() !== 'ar' ? sw(ct('c.mwholeAr'), !!o.whole, () => r.setOpt({ whole: !o.whole }), 'whole') : null,
      sw(ct('c.easy'), !!o.easy, () => r.setOpt({ easy: !o.easy }), 'easy'),
      sw(ct('c.kids'), !!o.kids, () => r.setOpt({ kids: !o.kids }), 'kids'),
      row({ gap: 12, al: 'c', minH: 52 }, tx(ct('c.arSize'), 16, th.text, { wt: 700, grow: 1 }),
        ...[0, 1, 2].map((k) => row({ k: `sz${k}`, w: 42, h: 42, r: 12, jc: 'c', al: 'c', bd: [2, k === sz ? BLUE : th.line], bg: k === sz ? alpha(BLUE, 0.15) : th.card, tap: taps.on(() => r.setOpt({ size: k as 0 | 1 | 2 })), label: `${ct('c.arSize')} ${k + 1}` },
          arText('ع', false, [16, 20, 24][k], k === sz ? BLUE_E : th.text, { lh: 30 })))),
      row({ k: 'gb', jc: 'c', minH: 48, r: 14, bd: [2, th.line], tap: taps.on(() => r.guide()), label: ct('c.guidebook') }, tx(ct('c.guidebook').toUpperCase(), 15, BLUE_E, { wt: 900 })),
      row({ k: 'quiet', jc: 'c', minH: 48, r: 14, bd: [2, th.line], tap: taps.on(() => r.quiet()), label: ct('c.quiet') }, tx(ct('c.quiet').toUpperCase(), 15, BLUE_E, { wt: 900 })),
      tx(ct('c.quietSub'), 13, th.muted, { ta: 'c' }),
      btn(ct('c.close'), taps.on(() => r.openOpts()), GREEN, GREEN_E));
    return { top, body: colN({ p: [12, 16, 200 + sf.b, 16], gap: 14, op: 0.35, k: `c${r.at}` }, ...kids, answer), dock, bg: th.bg };
  }
  if (r.asking) {
    // Wait, don't go! (Duolingo's quit sheet)
    const sad = await coachArt(false); // over the dock: a still picture (the Stage stands under kit sheets)
    dock = colN({ p: [22, 16, 16 + sf.b, 16], gap: 12, bg: th.card, r: [24, 24, 0, 0], bd: [1.5, th.line], k: 'wait' },
      coachN(ct('c.waitTitle'), sad, th),
      tx(ct('c.waitSub'), 15, th.muted, { ta: 'c', wt: 700, lh: 22 }),
      btn(ct('c.keepGoing'), taps.on(() => r.stay()), GREEN, GREEN_E),
      row({ jc: 'c', p: [10, 0, 6, 0], tap: taps.on(() => r.quit()), label: ct('c.endLesson') }, tx(ct('c.endLesson').toUpperCase(), 15, RED_E, { wt: 900, ls: 0.6 })));
    return { top, body: colN({ p: [12, 16, 200 + sf.b, 16], gap: 14, op: 0.35, k: `c${r.at}` }, ...kids, answer), dock, bg: th.bg };
  }
  if (r.reporting) {
    // Report a problem with this card (Duolingo's flag sheet): tick one or more, Send.
    const picked = r.reporting;
    const tick = (on: boolean) => row({ w: 26, h: 26, r: 8, bd: [2, on ? BLUE : alpha(th.text, 0.3)], bg: on ? BLUE : undefined, jc: 'c', al: 'c' }, on ? tx('✓', 16, WHITE, { wt: 900, ta: 'c' }) : null);
    dock = colN({ p: [20, 16, 16 + sf.b, 16], gap: 4, bg: th.card, r: [24, 24, 0, 0], bd: [1.5, th.line], k: 'report' },
      tx(ct('c.rTitle'), 20, th.text, { wt: 900 }),
      ...WHY.map(([id, key]) => row({ k: `r${id}`, gap: 12, al: 'c', minH: 48, tap: taps.on(() => r.reportPick(id)), label: ct(key) }, tick(picked.has(id)), tx(ct(key), 16, th.text, { wt: 700, grow: 1 }))),
      colN({ h: 8 }),
      picked.size ? btn(ct('c.rSend'), taps.on(() => r.reportSend()), BLUE, BLUE_E) : offBtn(ct('c.rSend'), th),
      row({ jc: 'c', p: [10, 0, 4, 0], tap: taps.on(() => r.reportClose()), label: ct('c.close') }, tx(ct('c.close').toUpperCase(), 15, th.muted, { wt: 900, ls: 0.6 })));
    return { top, body: colN({ p: [12, 16, 200 + sf.b, 16], gap: 14, op: 0.35, k: `c${r.at}` }, ...kids, answer), dock, bg: th.bg };
  }
  const foot = (extra: Partial<N> = {}) => {
    const b = card.k === 'read' ? (card.count && r.count < card.count ? offBtn(ct('c.continue'), th) : btn(ct('c.continue'), taps.on(() => r.continueRead()), GREEN, GREEN_E))
      : card.k === 'match' || card.k === 'sort' || (card.k === 'choice' && card.chatOut && !r.sheet) ? null
      : r.sheet ? btn(ct('c.check'), undefined, GREEN, GREEN_E) // pressed: stays green while the sheet rises over it
      // Check pops once as it lights up (a new node under its own key), Duolingo's "ready" bounce
      : r.canCheck ? { ...btn(ct('c.check'), taps.on(() => r.check()), GREEN, GREEN_E), hx: true, k: `chk-on${r.at}`, anim: 'pop' as const } : { ...offBtn(ct('c.check'), th), k: `chk-off${r.at}` };
    const cant = card.k === 'read' && card.speak && !r.speech?.done ? btn(ct('c.speakCant'), taps.on(() => r.noSpeak()), th.card, alpha(th.text, 0.15), th.text, { bd: [2, alpha(th.text, 0.15)] }) : null;
    // a long read card scrolls under Continue through a soft fade (gate run 264: "Why this surah is special")
    const fade = card.k === 'read' ? colN({ h: 32, abs: [-32, 0, null, 0], g: { a: 180, s: [[0, alpha(th.bg, 0)], [1, th.bg]] } }) : null;
    return colN({ p: [14, 16, 14 + sf.b, 16], gap: 10, bg: th.bg, k: 'foot', ...extra }, fade, colN({ h: 2, bg: alpha(th.text, 0.08), abs: [0, 0, null, 0] }), b, cant);
  };
  if (r.sheet) {
    const s = r.sheet, ink = s.ok ? GREEN_E : s.calm ? AMBER_E : RED_E, tone = s.ok ? GREEN : s.calm ? AMBER : RED;
    const flagK = await svgArt(`flag:${ink}`, FLAG, 15, 15, ink);
    dock = colN({ id: 'clSheet', p: [16, 16, 16 + sf.b, 16], gap: 10, bg: mix(tone, th.bg, s.ok ? 0.18 : 0.15), anim: 'up', k: `${s.ok ? 'good' : 'bad'}${r.asked}` },
      row({ gap: 12, al: 'c' }, row({ w: 40, h: 40, r: 20, bg: s.now ? GOLD : WHITE, jc: 'c', al: 'c', anim: s.now ? 'star' : 'pop', k: `mk${r.asked}` }, tx(s.now ? '★' : s.ok ? '✓' : s.calm ? '↻' : '✕', 24, s.now ? WHITE : tone, { wt: 900, ta: 'c' })),
        { ...tx(s.title, s.soft ? 16 : 24, ink, { wt: s.soft ? 700 : 900, anim: 'pop', k: `tt${r.asked}` }), grow: 1 },
        row({ p: [6, 6, 6, 6], tap: taps.on(() => r.reportOpen()), fit: true, label: ct('c.report') }, row({ gap: 5, al: 'c', op: 0.8, fit: true }, img(flagK, 15), tx(ct('c.report'), 13, ink, { wt: 800 })))),
      // what is said under the title scrolls inside a column at most ~38 % of the screen, so a long hadith never pushes
      // the title off the top (gate run 264: Myth or fact on Al-Fatiha)
      colN({ vs: Math.round(innerHeight * 0.38), id: `sh:${r.asked}`, gap: 10 },
      // a Keep card missed: what was given and the hadith's words, each differing word marked (amber / green, never red)
      ...(s.diff ? ([[ct('c.diffMine'), s.diff.mine, AMBER_E], [ct('c.diffRight'), s.diff.right, GREEN_E]] as const).map(([lab, ws, col], j) => colN({ gap: 4, k: `df${j}${r.asked}` },
        tx(lab, 13, alpha(th.text, 0.6), { wt: 800 }),
        row({ wrap: true, gap: 6, rtl: s.diff!.ar, al: 'c' }, ...ws.map(([w, odd], n) => row({ p: [2, 6, 2, 6], r: 8, bg: odd ? alpha(col, 0.22) : undefined, fit: true, k: `dw${j}:${n}` },
          s.diff!.ar ? arText(w, false, 19, odd ? col : th.text, { lh: 36 }) : tx(w, 16, odd ? col : th.text, { wt: odd ? 900 : 600 })))))) : []),
      s.answer && !s.cite && !s.diff ? (s.answer.ar ? arText(s.answer.label, !hadith, 19, th.text, { ta: 's', lh: 40 }) : tx(s.answer.label, 16, th.text)) : null,
      s.why ? row({ gap: 8, al: 's' }, tx(ct('c.why'), 14, ink, { wt: 900 }), tx(s.why, 14, th.text, { grow: 1 })) : null,
      s.cite ? colN({ p: [12, 14, 12, 14], gap: 6, r: 16, bg: th.card, bd: [2, s.cite.myth ? AMBER_E : GREEN], anim: 'up', k: `cite${r.asked}` },
        row({ p: [4, 12, 4, 12], r: 10, bg: s.cite.myth ? AMBER_E : GREEN, fit: true, anim: 'star', k: `stamp${r.asked}` }, tx((s.cite.stamp ?? ct(s.cite.myth ? 'c.myth' : 'c.fact')).toUpperCase(), 14, WHITE, { wt: 900 })),
        tx(s.cite.say ?? ct('c.mythSays'), 13, alpha(th.text, 0.6), { wt: 800 }),
        s.cite.ar ? arText(`«${s.cite.q}»`, false, 19, th.text, { ta: 's', lh: 38 }) : tx(`“${s.cite.q}”`, 16, th.text, { wt: 700 }),
        tx(ct('c.source', { s: s.cite.src }), 12, alpha(th.text, 0.6))) : null,
      ...(s.say ? viewNodes([{ t: 'cast', id: s.say.id, name: s.say.who, s: s.say.s }], taps, th, hadith, { cast }) : [])),
      btn(ct('c.next'), taps.on(() => r.next()), tone, ink));
    // Duolingo: the feedback slides up OVER the bottom; the answers keep their place (the CHECK row stays under it, so the bottom is never empty while it rises)
    // (a myth's answer card with its hadith is taller than the answers' place: it takes the bottom itself, never cut)
    if (ansArea && !s.cite) dock = colN({ k: 'split' }, ansArea, colN({ bg: th.bg }, foot()), { ...dock, abs: [null, 0, 0, 0] });
  } else {
    dock = foot();
    if (ansArea) dock = colN({ k: 'split' }, ansArea, dock);
  }
  void fid;
  return { top, body, dock, bg: th.bg, fields };
}

const MIC = '<rect x="8.5" y="2.5" width="7" height="12" rx="3.5" fill="currentColor"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3.5" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/>';
/** Speaking: the words light green as the phone hears them; the microphone fills blue while listening. */
async function speakNode(r: LessonRun, say: string, quran: boolean, taps: Taps, th: Look): Promise<N> {
  const sp = r.speech, col = sp?.done ? GREEN : sp?.on ? BLUE : alpha(BLUE, 0.14), ink = sp?.done || sp?.on ? '#ffffffff' : BLUE_E;
  const mic = await svgArt(`cl-mic:${ink}`, MIC, 30, 30, ink);
  const z = 30;
  return colN({ gap: 14, al: 'c', p: [18, 0, 0, 0], k: 'speak' },
    row({ wrap: true, rtl: true, jc: 'c', gap: 9 }, ...say.split(' ').map((w, k) => arText(w, quran, z, sp?.said.has(k) ? GREEN_E : th.text, { lh: Math.round(z * 1.9) }))),
    colN({ al: 'c', gap: 8, tap: taps.on(() => void r.speakToggle()), label: ct('c.speakTap') },
      row({ w: 66, h: 66, r: 33, bg: col, edge: [4, sp?.done ? GREEN_E : alpha(BLUE, 0.3)], jc: 'c', al: 'c', anim: sp?.on ? 'pulse' : undefined }, img(mic, 30, 30)),
      tx(sp?.done ? ct('c.speakDone') : sp?.on ? ct('c.speakListening') : ct('c.speakTap'), 15, sp?.done ? GREEN_E : BLUE_E, { wt: 800, ta: 'c' })),
    sp?.fail ? tx(sp.fail, 14, RED_E, { wt: 700, ta: 'c' }) : null);
}
/** The user's character code (the default one when none is made yet). */
function myCode(): string {
  try { const c = localStorage.getItem('rankFigure'); if (parse(c)) return c!; } catch { /* storage blocked */ }
  return encode(DEFAULT);
}
/** A living character beside a bubble: ~30 % of the screen's width, standing on a soft pill of shadow. */
function whoN(taps: Taps, id: string, code: string, fixed = false): N {
  const w = Math.round(Math.min(innerWidth, 640) * 0.3), h = Math.round(w * 1.13);
  return colN({ al: 'c', fit: true, k: `who-${id}` },
    taps.actor(id, code, w, h, {}, fixed),
    row({ w: Math.round(w * 0.62), h: 10, r: 5, bg: '#26000000', p: [0, 0, 0, 0] }));
}
/** The user's character for the speech bubble (still; arms up after a right answer). */
function coachArt(cheer: boolean): Promise<string> {
  let code: string | null = null;
  try { code = localStorage.getItem('rankFigure'); } catch { /* ignore */ }
  const fig = parse(code) ?? DEFAULT;
  return drawn(`cl-coach:${cheer ? 1 : 0}:${code ?? 'd'}`, () => {
    const d = document.createElement('div'); d.style.cssText = 'width:64px;height:72px';
    d.innerHTML = figureSvg(fig, { still: true, cheer });
    const g = d.firstElementChild as SVGElement | null; g?.setAttribute('width', '64'); g?.setAttribute('height', '72');
    return d;
  }, 64, 72);
}

const state = (r: LessonRun, card: Extract<Card, { k: 'choice' }>, k: number) =>
  r.sheet ? (card.reflect ? (k === r.pick ? 'on' : '') : k === (card.use !== undefined ? r.pick : card.right) || (r.sheet.ok && k === r.pick) ? 'ok' : k === r.pick ? (card.calm ? 'calm' : 'bad') : '') : r.pick === k ? 'on' : '';
/** a miss on the Quran's words (lesson sheets): amber, never red */
const AMBER = '#fff5a524', AMBER_E = '#ffc77c00';

/** A choice / a match button in its state's colours (on blue, right green, wrong red). */
function optNode(o: Opt, st: string, tap: string | undefined, th: Look, hadith: boolean, n = 0): N {
  const [line, fill, ink] = st === 'bad' ? [RED, mix(RED, th.card, 0.12), RED_E] : st === 'calm' ? [AMBER, mix(AMBER, th.card, 0.12), AMBER_E] : st === 'ok' ? [GREEN, mix(GREEN, th.card, 0.14), GREEN_E]
    : st === 'on' ? [BLUE, mix(BLUE, th.card, 0.12), BLUE_E] : [alpha(th.text, 0.15), th.card, th.text];
  return colN({ p: o.ar ? [10, 16, 10, 16] : [14, 16, 14, 16], r: 16, bd: [2, line], edge: [2, line], bg: fill, minH: 52, jc: 'c', al: 'c', tap, label: o.label, ...(st === 'ok' ? { anim: 'pop' as const, k: `ok${n}:${o.label}` } : st === 'bad' && !o.ar ? { anim: 'shake' as const, k: `bad${n}:${o.label}` } : { k: `o${o.label}` }) },
    o.ar ? arText(o.label, !hadith, 19, ink, { lh: 40 }) : tx(o.label, 16, ink, { lh: 23, ta: 'c' }));
}
/** A choice's picture, drawn once as art (its SVG as it is). */
interface Pad { n: number; id: string; g: TraceGuide; strokes: number[][]; stop: () => void }
let pad: Pad | null = null;

function picArt(svg: string): Promise<string> {
  let h = 0; for (let i = 0; i < svg.length; i++) h = (h * 31 + svg.charCodeAt(i)) | 0;
  return drawn(`cl-pic:${h}`, () => {
    const d = document.createElement('div'); d.style.cssText = 'width:132px;height:132px';
    d.innerHTML = svg;
    const g = d.firstElementChild as SVGElement | null; g?.setAttribute('width', '132'); g?.setAttribute('height', '132');
    return d;
  }, 132, 132);
}
/** A picture choice: the picture over its words, in the state's colours (as optNode). */
function picOpt(o: Opt, art: string, st: string, tap: string | undefined, th: Look, hadith: boolean, n = 0): N {
  const [line, fill, ink] = st === 'bad' ? [RED, mix(RED, th.card, 0.12), RED_E] : st === 'calm' ? [AMBER, mix(AMBER, th.card, 0.12), AMBER_E] : st === 'ok' ? [GREEN, mix(GREEN, th.card, 0.14), GREEN_E]
    : st === 'on' ? [BLUE, mix(BLUE, th.card, 0.12), BLUE_E] : [alpha(th.text, 0.15), th.card, th.text];
  return colN({ grow: 1, p: [10, 8, 10, 8], r: 16, bd: [2, line], edge: [2, line], bg: fill, al: 'c', gap: 6, tap, label: o.label, ...(st === 'ok' ? { anim: 'pop' as const, k: `ok${n}:${o.label}` } : { k: `o${o.label}` }) },
    art ? artN(art, 132, 132) : null,
    o.pic ? null : o.ar ? arText(o.label, !hadith, 17, ink, { lh: 34 }) : tx(o.label, 15, ink, { lh: 21, ta: 'c', wt: 800 }));
}
function pieceNode(s: string, ar: boolean, tap: string, th: Look, hadith: boolean): N {
  return row({ p: [10, 14, 10, 14], r: 14, bd: [2, alpha(th.text, 0.15)], edge: [2, alpha(th.text, 0.15)], bg: th.card, fit: true, tap, label: s, k: `p${s}` },
    ar ? arText(s, !hadith, 19, th.text, { ta: 'c', lh: 40 }) : tx(s, 16, th.text));
}

/** The lamps are out: wait, earn one, or light all five for Light (the page's lampsOut, from data). */
function lampsOutNode(r: LessonRun, taps: Taps, th: Look, bigK: string, meta: Awaited<ReturnType<typeof loadMeta>> | null, dvA: DevotedArt | null = null): N {
  const { n } = lamps();
  const s = earnTarget();
  const ghost = (label: string, tap: string) => btn(label, tap, th.card, th.line, th.text, { bd: [2, th.line] });
  return colN({ p: [24, 16, 160 + safe().b, 16], gap: 14, al: 'x' },
    bigK ? colN({ al: 'c' }, artN(bigK, 56, 70)) : null,
    tx(lt('learn.lampsOutTitle'), 22, th.text, { wt: 900, ta: 'c' }),
    tx(lt('learn.lampsOutSub'), 14, th.muted, { ta: 'c' }),
    n > 0 ? btn(lt('learn.lampsGo'), taps.on(() => r.resume()), GREEN, GREEN_E) : null,
    tx(n >= LAMPS ? lt('learn.lampsFull') : lt('learn.lampsNext', { t: untilNext() }), 15, th.text, { ta: 'c', wt: 800 }),
    s && meta ? ghost(lt('learn.lampsEarn', { name: surahName(meta[s - 1]) }), taps.on(() => { location.hash = `#/learn/${s}/review`; })) : null,
    ghost(lt('learn.lampsEarnPages'), taps.on(() => { location.hash = '#/learn/pages'; })),
    n >= LAMPS ? null : ghost(lt('learn.lampsRefill', { n: REFILL_PRICE }), taps.on(() => {
      if (!refillLamps()) { toast(lt('learn.lampsNoLight', { n: REFILL_PRICE }), { action: { label: ct('c.shop'), on: () => { void import('../../ui/shop').then((m) => m.openShop()); } } }); return; }
      sfx.pop(4); toast(lt('learn.lampsRefilled')); r.resume();
    })),
    dvA ? devotedPerkRow(dvA, (f) => taps.on(f), dvt('dv.pLamps'), dvt('dv.pLampsSub'), { card: th.card, text: th.text, muted: th.muted }) : null,
    gap(4),
    ghost(lt('learn.backToPath'), taps.on(() => r.quit())));
}

// ---------- Spot it on the real page (Marwan 15 Dec: "finish what's missing")
// The phone's own page view (../mushafPageView.ts, the one Learn's hifz lessons use) lies over the answers' box: the page
// as the reader draws it, scrolled to the asked ayah, everything outside the ayat asked about dimmed. A tap on one of
// their words picks it; after CHECK the right word turns green, a wrong pick calm amber (never red on the Quran's words).
// No page view (web, an older app, a page font not on the phone in time): the words as choices, as before.
const spotBroken = new Set<number>();
const spotOn = (p: number) => !spotBroken.has(p) && pageViewAvailable();
const spotH = () => Math.round(Math.min(innerHeight * 0.4, 380));
const SPOT_STYLES = {
  // (a ring is a filled box under the word's box: kept see-through so the word shows)
  'spot-ok': { bg: argb('#2e9e4f', 0.14), ring: argb('#2e9e4f', 0.38), ink: argb('#23803e') },
  'spot-calm': { bg: argb('#e08a00', 0.14), ring: argb('#e08a00', 0.38), ink: argb('#b36f00') },
};
interface SpotPage { keys: string[]; lineOf: Map<string, number> }
async function spotPage(p: number): Promise<SpotPage> {
  const { page, segStart } = await loadMushafPage(p);
  const keys: string[] = [], lineOf = new Map<string, number>();
  page.lines.forEach((ln, i) => {
    if (ln[0] === 'h' || ln[0] === 'b') return;
    for (const seg of ln as [number, number, string][]) {
      const st = segStart.get(seg) ?? 1, n = seg[2].split(' ').filter(Boolean).length;
      for (let k = 0; k < n; k++) { const key = `${seg[0]}:${seg[1]}:${st + k}`; keys.push(key); lineOf.set(key, i); }
    }
  });
  return { keys, lineOf };
}
let sp: { at: number; card: Card; v: PageView | null; pageH: number; page: SpotPage | null } | null = null, spGen = 0;
function spotClose() { spGen++; const o = sp; sp = null; if (o?.v) void o.v.close().catch(() => {}); }
function spotStates(card: Card, r: LessonRun, pg: SpotPage): Record<string, string> {
  if (card.k !== 'choice' || !card.spot) return {};
  const st: Record<string, string> = {}, mine = new Set(card.spot.keys);
  for (const k of pg.keys) if (!mine.has(k)) st[k] = 'dim';
  const picked = r.pick >= 0 ? card.spot.keys[r.pick] : undefined;
  if (r.sheet) {
    st[card.spot.keys[card.right]] = 'spot-ok';
    if (picked && r.pick !== card.right) st[picked] = 'spot-calm';
  } else if (picked) st[picked] = 'lit';
  return st;
}
async function syncSpot(r: LessonRun | null, laid: Record<string, [number, number, number, number]>, repaint: () => void) {
  const card = r && !r.end && !r.done ? r.card : null;
  const box = laid.clSpot;
  if (!r || !card || card.k !== 'choice' || !card.spot || !box || r.setting || r.asking || r.reporting || r.out) { if (sp) spotClose(); return; }
  const [x, y, w, h0] = box, sh = laid.clSheet;
  const rect = { x, y, w, h: Math.max(60, sh ? Math.min(h0, sh[1] - y) : h0) };
  if (sp && sp.at === r.at && sp.card === card) {
    if (sp.v && sp.page) { await sp.v.move({ ...rect, pageH: sp.pageH }).catch(() => {}); await sp.v.words(spotStates(card, r, sp.page), true).catch(() => {}); }
    return;
  }
  spotClose();
  const g = spGen, me = { at: r.at, card, v: null as PageView | null, pageH: 0, page: null as SpotPage | null };
  sp = me;
  const spot = card.spot;
  let op: Promise<PageView> | null = null;
  try {
    const pg = await spotPage(spot.p);
    const line = pg.lineOf.get(spot.keys[card.right]) ?? 7;
    const pageH = Math.round(Math.max(rect.h, rect.w * 1.62));
    const scroll = Math.round(Math.max(0, Math.min(pageH - rect.h, pageH * (line + 0.5) / 15 - rect.h / 2)));
    // a page font the phone has not got yet is fetched; past 6 s the words as choices instead
    op = openPageView({ pages: [spot.p], ...rect, pageH, scroll, styles: { ...lessonStyles(), ...SPOT_STYLES } });
    const v = await Promise.race([
      op,
      new Promise<never>((_, no) => setTimeout(() => no(new Error('slow page font')), 6000)),
    ]);
    if (g !== spGen) { void v.close().catch(() => {}); return; }
    me.v = v; me.pageH = pageH; me.page = pg;
    (globalThis as { __spotPv?: string }).__spotPv = `page ${spot.p}`; // (the QA gate reads which way it showed)
    v.onTap((e) => { const k = e.key ? spot.keys.indexOf(e.key) : -1; if (k >= 0 && !r.sheet && r.card === card) r.choose(k); });
    v.onFail(() => { spotBroken.add(spot.p); if (sp === me) spotClose(); repaint(); });
    await v.words(spotStates(card, r, pg), true).catch(() => {});
  } catch (e) {
    console.warn('spot page', e);
    void op?.then((v) => v.close()).catch(() => {});
    (globalThis as { __spotPv?: string }).__spotPv = `words ${spot.p}: ${String(e)}`;
    if (g === spGen) { spotBroken.add(spot.p); sp = null; repaint(); }
  }
}

/** A card's living picture: a read card's scene, or His picture over a question (methodCards picCard). */
function sceneOfCard(c: Card): { id: string } | undefined {
  const vs = c.k === 'read' ? c.view : 'body' in c ? c.body ?? [] : [];
  return vs.find((x) => x.t === 'scene') as { id: string } | undefined;
}
