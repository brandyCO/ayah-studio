// A course lesson built by the phone (docs/native.md): the tree is made from the lesson's own state (ui/courseRun.ts
// LessonRun) and its cards' data views (courseCards.ts `V`), never from the page. No web lesson is built under it.
// Text goes over as it is: Quran and hadith text unchanged and never cut (no `ln`), the Quran in KFGQPC (`f: 'q'`).
// Rule 7: nothing on the Arabic shakes (a wrong pair only turns red).
import { FLAG } from '../../ui/courseModel';
import { LAMPS, REFILL_PRICE, lamps, refillLamps } from '../../data/learnLamps';
import { loadMeta } from '../../data/quran';
import { surahName } from '../../i18n';
import { ct } from '../../i18n/course';
import { lt } from '../../i18n/learn';
import { LessonRun, prepareLesson, stopLessonAudio, type Kind } from '../../ui/courseRun';
import type { Card, Opt } from '../../ui/courseCards';
import { dk, lampInner, noteLamps, viewNodes, watchBlowOut } from './courseViews';
import { toast } from '../../ui/dom';
import { earnTarget, untilNext } from '../../ui/learnLamps';
import { sfx } from '../../ui/sfx';
import { img, svgArt } from './base';
import {
  BLUE, BLUE_E, GREEN, GREEN_E, RED, RED_E, WHITE, Taps, alpha, arText, artN, btn, colN, gap, goneTree, mix, offBtn, row, safe, showTree,
  look, tx, type Look, type Tree, type N,
} from '../courseUi';

/** Mounts the lesson on the phone; returns its stop. */
export async function mountCourseLesson(c: Kind, unitId: string, which: string): Promise<() => void> {
  const me = {};
  const th = () => look();
  const hadith = !['understand', 'arabic'].includes(c);
  let run: LessonRun | null = null, stopped = false, empty = false, timer = 0, meta: Awaited<ReturnType<typeof loadMeta>> | null = null;
  const back = () => { location.hash = '#/learn'; };
  const paint = async (slide?: 1) => {
    if (stopped) return;
    const taps = new Taps();
    const t = th();
    const tree = empty ? emptyTree(taps, t, back) : !run ? loadingTree(t) : run.done ? null : await lessonTree(run, taps, t, hadith, meta);
    if (stopped) return;
    if (!tree) { goneTree(me); return; }
    noteLamps(await showTree(tree, taps, { slide, by: me }));
  };
  void paint();
  const prep = await prepareLesson(c, unitId, which);
  if (stopped) return () => {};
  if (prep === 'back') { back(); return () => {}; }
  if (prep === 'empty') { empty = true; void paint(); return () => { stopped = true; goneTree(me); }; }
  void loadMeta().then((m) => { meta = m; });
  let cheersSeen = 0;
  run = new LessonRun(prep, () => {
    if (run!.cheers !== cheersSeen) cheersSeen = run!.cheers;
    void paint(run!.fresh && run!.at > 0 ? 1 : undefined);
  });
  (globalThis as { __courseRun?: LessonRun }).__courseRun = run; // (benches read the state to pick answers)
  void paint();
  // While the lamps are out the countdown moves; a lamp coming back (or bought) shows "Go on".
  const onLamps = () => { if (run?.out) void paint(); };
  window.addEventListener('lamps-changed', onLamps);
  const stopBlow = watchBlowOut(() => lamps().n);
  timer = window.setInterval(() => { if (run?.out && !document.hidden) void paint(); }, 5000);
  return () => {
    stopped = true;
    clearInterval(timer);
    window.removeEventListener('lamps-changed', onLamps);
    stopBlow();
    stopLessonAudio();
    goneTree(me);
  };
}

// ---------- the tree ----------

function loadingTree(th: Look): Tree {
  return { body: colN({ p: [safe().t + 200, 16, 0, 16], al: 'c' }, tx('…', 28, th.muted)), bg: th.bg };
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
  const quit = () => { if (r.at === 0 || confirm(ct('c.quit'))) r.quit(); };
  const top = row({ p: [sf.t + 12, 16, 8, 16], gap: 12, bg: th.bg },
    row({ w: 32, h: 32, jc: 'c', tap: taps.on(quit), label: ct('c.quit') }, tx('✕', 22, th.muted)),
    row({ grow: 1, h: 16, r: 8, bg: alpha(th.text, 0.12), clip: true, al: 's' }, row({ h: 16, pw: r.progress, r: 8, g: { a: 180, s: [[0, '#ff7bdc5f'], [1, GREEN]] } })),
    !r.p.test && onK ? row({ gap: 3, fit: true }, ...Array.from({ length: LAMPS }, (_, i) => artN(i < n ? onK : offK, 18, 23, { id: `lamp${i}` }))) : null);
  // every lantern out: the screen dims a little until one is lit again (as the web's .lamp-out)
  if (r.out) { const dim = n > 0 ? th.bg : mix('#ff0c1018', th.bg, 0.16); return { top: { ...top, bg: dim }, body: lampsOutNode(r, taps, th, n > 0 ? bigOn : bigOff, meta), bg: dim }; }
  const card = r.card!;
  const kids: N[] = [];
  if (r.cheer && r.sheet?.ok) kids.push(row({ self: 'c', anim: 'pulse', fit: true, k: `combo${r.cheers}` }, tx(ct('c.combo', { n: r.cheer }), 28, '#ffff9600', { wt: 900 })));
  if (card.k === 'read') kids.push(...viewNodes(card.view, taps, th, hadith));
  else {
    kids.push(colN({ p: [6, 0, 0, 0] }, tx(card.prompt, 22, th.text, { wt: 900 })));
    if (card.k !== 'match' && card.body) kids.push(...viewNodes(card.body, taps, th, hadith));
    if (card.k === 'choice') kids.push(colN({ gap: 10 }, ...card.opts.map((o, k) => optNode(o, state(r, card, k), r.sheet ? undefined : taps.on(() => r.choose(k)), th, hadith))));
    else if (card.k === 'order') {
      const piece = (k: number) => pieceNode(card.pieces[k], card.ar, taps.on(() => r.tapPiece(k)), th, hadith);
      kids.push(row({ wrap: true, gap: 8, jc: 's', minH: 60, p: [8, 0, 8, 0], rtl: card.ar || undefined, k: 'line' }, ...r.chosen.map(piece)),
        colN({ h: 2, bg: alpha(th.text, 0.15) }),
        row({ wrap: true, gap: 8, jc: 'c', minH: 60, p: [8, 0, 8, 0], rtl: card.ar || undefined, k: 'bank' }, ...r.bank.filter((k) => !r.chosen.includes(k)).map(piece)));
    } else {
      const side = (s: 'l' | 'r') => colN({ grow: 1, gap: 10 }, ...(s === 'l' ? r.L : r.R).map((k) => {
        const o = card.pairs[k][s === 'l' ? 0 : 1];
        const st = r.matched.has(k) ? 'ok' : r.bad?.side === s && r.bad.k === k ? 'bad' : s === 'l' && r.left === k ? 'on' : '';
        return optNode(o, st, r.matched.has(k) || r.sheet ? undefined : taps.on(() => r.tapMatch(s, k)), th, hadith);
      }));
      kids.push(row({ gap: 10, al: 's' }, side('l'), side('r')));
    }
  }
  const body = colN({ p: [12, 16, 200 + sf.b, 16], gap: 14, k: `c${r.at}` }, ...kids);
  let dock: N;
  if (r.sheet) {
    const s = r.sheet, ink = s.ok ? GREEN_E : RED_E;
    const flagK = await svgArt(`flag:${ink}`, FLAG, 15, 15, ink);
    dock = colN({ p: [16, 16, 16 + sf.b, 16], gap: 10, bg: mix(s.ok ? GREEN : RED, th.bg, s.ok ? 0.18 : 0.15), k: s.ok ? 'good' : 'bad' },
      row({ gap: 8 }, { ...tx(s.title, 20, ink, { wt: 900 }), grow: 1 },
        row({ p: [6, 6, 6, 6], tap: taps.on(() => r.report()), fit: true, label: ct('c.report') }, row({ gap: 5, al: 'c', op: 0.8 }, img(flagK, 15), tx(ct('c.report'), 13, ink, { wt: 800 })))),
      s.answer ? (s.answer.ar ? arText(s.answer.label, !hadith, 22, th.text, { ta: 's', lh: 32 }) : tx(s.answer.label, 16, th.text)) : null,
      btn(ct('c.next'), taps.on(() => r.next()), s.ok ? GREEN : RED, s.ok ? GREEN_E : RED_E));
  } else {
    const b = card.k === 'read' ? btn(ct('c.continue'), taps.on(() => r.continueRead()), GREEN, GREEN_E)
      : card.k === 'match' ? null
      : r.canCheck ? btn(ct('c.check'), taps.on(() => r.check()), GREEN, GREEN_E) : offBtn(ct('c.check'), th);
    dock = colN({ p: [14, 16, 14 + sf.b, 16], bg: th.bg, k: 'foot' }, colN({ h: 2, bg: alpha(th.text, 0.08), abs: [0, 0, null, 0] }), b);
  }
  return { top, body, dock, bg: th.bg };
}

const state = (r: LessonRun, card: Extract<Card, { k: 'choice' }>, k: number) =>
  r.sheet ? (k === card.right ? 'ok' : k === r.pick ? 'bad' : '') : r.pick === k ? 'on' : '';

/** A choice / a match button in its state's colours (on blue, right green, wrong red). */
function optNode(o: Opt, st: string, tap: string | undefined, th: Look, hadith: boolean): N {
  const [line, fill, ink] = st === 'bad' ? [RED, mix(RED, th.card, 0.12), RED_E] : st === 'ok' ? [GREEN, mix(GREEN, th.card, 0.14), GREEN_E]
    : st === 'on' ? [BLUE, mix(BLUE, th.card, 0.12), BLUE_E] : [alpha(th.text, 0.15), th.card, th.text];
  return colN({ p: [14, 16, 14, 16], r: 16, bd: [2, line], edge: [2, line], bg: fill, minH: 52, jc: 'c', tap, label: o.label, k: `o${o.label}` },
    o.ar ? arText(o.label, !hadith, 22, ink, { lh: 32 }) : tx(o.label, 16, ink, { lh: 23, ta: 's' }));
}
function pieceNode(s: string, ar: boolean, tap: string, th: Look, hadith: boolean): N {
  return row({ p: [10, 14, 10, 14], r: 14, bd: [2, alpha(th.text, 0.15)], edge: [2, alpha(th.text, 0.15)], bg: th.card, fit: true, tap, label: s, k: `p${s}` },
    ar ? arText(s, !hadith, 22, th.text, { ta: 'c', lh: 32 }) : tx(s, 16, th.text));
}

/** The lamps are out: wait, earn one, or light all five for Light (the page's lampsOut, from data). */
function lampsOutNode(r: LessonRun, taps: Taps, th: Look, bigK: string, meta: Awaited<ReturnType<typeof loadMeta>> | null): N {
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
      if (!refillLamps()) { toast(lt('learn.lampsNoLight', { n: REFILL_PRICE })); return; }
      sfx.pop(4); toast(lt('learn.lampsRefilled')); r.resume();
    })),
    gap(4),
    ghost(lt('learn.backToPath'), taps.on(() => r.quit())));
}
