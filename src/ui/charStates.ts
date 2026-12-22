// One set of character states for every place a character acts (fix plan item 33, Marwan 22 Dec "all items"):
// Duolingo plays each character from one state machine (Rive), so a character in a lesson, on the path and in a moment
// moves with the same timing, faces and rules. These are ours: idle, talk, tap, think, right, wrong, wave, fly-in,
// cheer and big. Each state has a priority and a length: while one plays, a lower one is dropped (a pick never cuts a
// cheer short) and an equal or higher one takes over; the latest dropped right / wrong / wave waits and plays once the
// state ends, so a quick answer still gets its reaction. Right answers grow with the run (a happy hop, a cheer with star
// eyes at 3 and every 5 after, a happy face in between); a wrong answer is always calm and kind (rule 7: never sad, never a shake), the
// second in a row softer still. During a recitation only nods. Works with any Actor (the Stage's on the phone, the page's
// on the web); the personality's own version of happy comes from the actor itself (rig.ts `acted`).
import type { Actor } from './actor';
import type { Xp } from './figure';

export type CharState = 'idle' | 'talk' | 'tap' | 'think' | 'right' | 'wrong' | 'wave' | 'flyin' | 'cheer' | 'big';

export interface StateOpts {
  /** right answers in a row, counting this one (else the actor's own count) */
  streak?: number;
  /** cheer / wave length in ms (a long moment holds its cheer) */
  ms?: number;
  /** talk: the side the words are on (−1 left, 1 right) */
  side?: number;
  /** fly-in: how far it comes from (CSS px, sign = side), after how long, over how long */
  dx?: number; delay?: number; inMs?: number;
  /** a big cheer (star eyes) */
  star?: boolean;
  /** tap: how big the hop (0–1) */
  k?: number;
}

interface Spec { pri: number; len(o: StateOpts, run: Run): number; play(a: Actor, o: StateOpts, run: Run): void }
interface Run { cur: CharState; curBig?: boolean; until: number; rights: number; wrongs: number; queued?: [CharState, StateOpts]; timer: number }

const PRI: Record<CharState, number> = { idle: 0, talk: 1, tap: 1, think: 1, right: 2, wrong: 2, wave: 2, flyin: 3, cheer: 3, big: 4 };
/** Kept for later when dropped (the rest are moments that only make sense right away). */
const KEEP = new Set<CharState>(['right', 'wrong', 'wave']);
/** A feeling's face, held a little past its move. */
const face = (a: Actor, xp: Xp | null, ms: number) => a.face(xp, ms);
/** The run's milestones, the same as the lesson's "N in a row" (lessonKinds.ts `inRow`): 3, then every 5. */
const milestone = (n: number) => n === 3 || (n >= 5 && n % 5 === 0);
const showOf = (a: Actor) => (a as Actor & { show?: (dx?: number, delay?: number, ms?: number) => void }).show;

const SPECS: Record<CharState, Spec> = {
  idle: { pri: 0, len: () => 0, play: (a) => face(a, null, 0) },
  // the words arrive: it turns towards them and nods as they land (no talking mouth: owner 2026-11-30)
  talk: { pri: 1, len: () => 900, play: (a, o) => { if (o.side) a.lean(o.side > 0 ? 1 : -1); window.setTimeout(() => a.nod(), o.side ? 420 : 0); } },
  // a choice picked (a chest tapped, a prize landing): a hop, nothing more; dropped while a cheer plays
  tap: { pri: 1, len: (o) => 420 + 160 * (o.k ?? 0.28), play: (a, o) => a.hop(o.k ?? 0.28) },
  think: { pri: 1, len: () => 1400, play: (a) => a.think() },
  right: {
    pri: 2,
    len: (o, r) => (milestone(r.rights) ? 2000 : 1100),
    play: (a, o, r) => {
      if (milestone(r.rights)) { a.cheer(1600); face(a, 'star', 1900); }
      else { a.happy(); if (r.rights >= 3) face(a, 'happy', 1400); }
    },
  },
  wrong: {
    pri: 2,
    len: () => 1300,
    // calm, open hand; a second miss in a row gets the kind face instead of moving again
    play: (a, o, r) => { if (r.wrongs >= 2) face(a, 'kind', 1600); else { a.encourage(); face(a, 'calm', 1400); } },
  },
  wave: { pri: 2, len: (o) => o.ms ?? 1600, play: (a, o) => { a.wave(o.ms ?? 1600); face(a, 'happy', (o.ms ?? 1600) + 200); } },
  flyin: {
    pri: 3,
    len: (o) => (o.delay ?? 0) + (o.inMs ?? 420) + 480,
    play: (a, o) => {
      const show = showOf(a), at = (o.delay ?? 0) + (o.inMs ?? 420);
      if (show) show.call(a, o.dx ?? 56, o.delay ?? 0, o.inMs ?? 420);
      window.setTimeout(() => { a.hop(0.35); face(a, 'happy', 1200); }, at);
    },
  },
  cheer: { pri: 3, len: (o) => o.ms ?? 1900, play: (a, o) => { a.cheer(o.ms ?? 1900); face(a, o.star ? 'star' : 'happy', (o.ms ?? 1900) + 200); } },
  // a rare prize: hands up beside the face, then the cheer
  big: {
    pri: 4,
    len: (o) => 1450 + (o.ms ?? 2400),
    play: (a, o) => { a.surprised(); window.setTimeout(() => { a.cheer(o.ms ?? 2400); face(a, 'star', (o.ms ?? 2400) + 200); }, 1450); },
  },
};

const runs = new WeakMap<Actor, Run>();
const runOf = (a: Actor): Run => {
  let r = runs.get(a);
  if (!r) runs.set(a, (r = { cur: 'idle', until: 0, rights: 0, wrongs: 0, timer: 0 }));
  return r;
};
const reciting = () => document.documentElement.classList.contains('reciting');

/** Puts `a` in state `s` (see the top of this file). Returns whether it plays now. */
export function charState(a: Actor | null | undefined, s: CharState, o: StateOpts = {}): boolean {
  if (!a) return false;
  const r = runOf(a), now = performance.now();
  // the run counts every answer, played or not
  if (s === 'right') { r.rights = o.streak ?? r.rights + 1; r.wrongs = 0; }
  else if (s === 'wrong') { r.wrongs++; r.rights = 0; }
  if (reciting() && s !== 'idle') { if (s !== 'tap') a.nod(); return false; }
  if (s === 'idle') { window.clearTimeout(r.timer); r.queued = undefined; r.cur = 'idle'; r.until = 0; SPECS.idle.play(a, o, r); return true; }
  const busy = now < r.until;
  if (busy && priOf(s, r) < priOf(r.cur, r, true)) {
    if (KEEP.has(s)) { r.queued = [s, { ...o, streak: s === 'right' ? r.rights : o.streak }]; arm(a, r); }
    return false;
  }
  play(a, r, s, o, now);
  return true;
}

/** A right answer that reaches a milestone cheers, so it counts as a cheer (the next quick answer never cuts it). */
function priOf(s: CharState, r: Run, playing = false): number {
  return s === 'right' && (playing ? r.curBig : milestone(r.rights)) ? PRI.cheer : PRI[s];
}

function play(a: Actor, r: Run, s: CharState, o: StateOpts, now: number) {
  const spec = SPECS[s];
  r.curBig = s === 'right' && milestone(r.rights);
  r.cur = s;
  r.until = now + spec.len(o, r);
  r.queued = undefined;
  window.clearTimeout(r.timer);
  spec.play(a, o, r);
}

/** Plays the kept state once the current one is over. */
function arm(a: Actor, r: Run) {
  window.clearTimeout(r.timer);
  r.timer = window.setTimeout(() => {
    const q = r.queued;
    if (!q) return;
    if (a.el && !a.el.isConnected && !(a as { native?: boolean }).native) return;
    play(a, r, q[0], q[1], performance.now());
  }, Math.max(0, r.until - performance.now()) + 60);
}

/** The moves these states will play, got ready ahead while nothing else happens (a Stage actor decodes its numbers and
 *  faces then; elsewhere nothing). */
export function prepareStates(a: Actor | null | undefined, states: CharState[]) {
  if (!a || !(a as { native?: boolean }).native) return;
  const g = new Set<string>();
  for (const s of states) {
    if (s === 'right') g.add('happy'); else if (s === 'wrong') g.add('encourage'); else if (s === 'think') g.add('think');
    else if (s === 'wave') g.add('wave'); else if (s === 'cheer') g.add('cheer'); else if (s === 'big') { g.add('surprised'); g.add('cheer'); }
  }
  if (g.size) a.el.dispatchEvent(new CustomEvent('stage-warm', { detail: [...g] }));
}

/** Starts a new run of answers (a new lesson): the next right answer counts from one. */
export function newRun(a: Actor | null | undefined) { if (a) { const r = runOf(a); r.rights = 0; r.wrongs = 0; } }
