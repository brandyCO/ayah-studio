// The user's character drawn natively (stage.ts): the same Actor as actor.ts, the same bendy character (bendy.ts), on
// the phone's own processor and graphics chip. The page keeps an empty place of the character's size (`.fg-ph`); the
// phone draws the character over it, from parts drawn once by the picture worker (stageBuild.ts), and moves it with
// its own copy of the bendy springs (StageBendy.java / StageBendy.swift). What each move asks of the body is worked out
// here by bendyStage.ts itself and handed over once as numbers, so the phone never needs its own copy of the gestures.
import { bendyData, isMyCode, parse, type Xp } from '../ui/figure';
import { ENERGY, SIGNATURE, acted } from '../ui/rig';
import { SCRIPTS, type Gesture } from '../ui/feelings';
import { BendyStage, FEELS, type BendyInfo, type Cmd } from '../ui/bendyStage';
import { MOVE_MS } from '../ui/stageMoves';
import { TURN_N, turnIndex, type Want } from '../ui/bendy';
import { myFigureCode, sparkle, type Actor } from '../ui/actor';
import { keepHabit, persona, personaOf, restFace, type Persona } from '../data/persona';
import { reduced } from '../ui/juice';
import { h } from '../ui/dom';
import type { Pose } from '../ui/folkDraw';
import type { BuildReq, BuildRes, NPiece } from './stageBuild';
import { argb, call, dpr, rectOf, stageId, type Rect } from './stage';
import './stage.css';

// ---------- the pictures: drawn on the page (workers that draw crashed the WebView renderer on Android and are not
// trusted on WebKit: canWorker() in stageHost.ts), a part at a time
let worker: Worker | null = null;
let nreq = 0;
const waiting = new Map<number, (r: BuildRes) => void>();
type Req = Omit<BuildReq, 'id'>;
// Android too since 2026-12-02: canvases drawn in a worker made the WebView's renderer crash on the owner's phone at
// sign-in (the bendy player moved to the page for the same reason, stageHost.ts). `localStorage.stageWorker = on` tries it.
const inWorker = () => {
  try { if (localStorage.getItem('stageWorker') === 'on') return typeof Worker !== 'undefined'; } catch { /* */ }
  return false;
};
function build(r: Req): Promise<BuildRes> {
  const id = ++nreq;
  if (!inWorker()) return import('./stageBuild').then((m) => m.run({ ...r, id }));
  worker ??= new Worker(new URL('./stageBuild.ts', import.meta.url), { type: 'module' });
  worker.onmessage = (e: MessageEvent<BuildRes>) => { const f = waiting.get(e.data.id); waiting.delete(e.data.id); f?.(e.data); };
  return new Promise((res) => { waiting.set(id, res); worker!.postMessage({ ...r, id }); });
}

// ---------- a move, as numbers: bendyStage.ts's own `want()` sampled 60 times a second (the same gestures, feelings and
// poses as the page's bendy character), handed over once. Android runs the springs and draws (StageBendy.java).
/** Fields of one frame: the body's targets, the hands, the drawn pose's hands and elbows, the hands' shapes, the face,
 *  where the pupils look, then the whole character's move (tx, ty, rot, yaw, sc: bendy.ts Want). A missing hand or elbow
 *  is NUL. Then (since the living moments, 2026-12-22) how far up or down the pupils look and the hem's flare. A track
 *  of 28 or 33 fields (an opening kept on the phone from an older version) still plays: the phones read each track's
 *  own stride. */
export const TRACK_F = 35;
export const NUL = 9999;
export const SHAPES = ['fist', 'open', 'cup', 'point', 'thumb', 'raise', 'palm', 'wave'];
export interface NTrack { n: number; faces: string[]; data: number[] }
const r3 = (v: number) => Math.round(v * 1000) / 1000;
type Sampler = { cur: { d: number } | null; t: number; want(now: number): Want; play(c: Cmd, now: number): void };
export function trackOf(info: BendyInfo, bold: boolean, feel: Persona, c: Cmd): NTrack {
  const fake = { getContext: () => null, width: 1, height: 1 } as unknown as OffscreenCanvas;
  const s = new BendyStage(fake, 1, '', info, bold, FEELS[feel], ENERGY[feel], [0, 0, 1, 1], () => undefined, () => {}, 0) as unknown as Sampler;
  s.play(c, 0);
  const d = s.cur?.d ?? 1, n = Math.max(1, Math.ceil(d * 60) - 1);
  const faces = [''], data: number[] = [];
  const two = (a: (number[] | null)[] | null | undefined, i: number) => { const v = a?.[i]; return v ? [r3(v[0]), r3(v[1])] : [NUL, NUL]; };
  for (let i = 0; i < n; i++) {
    const t = i / 60;
    s.t = t;
    const w = s.want(t * 1000);
    let fi = faces.indexOf(w.face || '');
    if (fi < 0) { fi = faces.length; faces.push(w.face); }
    const sh = (j: number) => { const v = w.shape?.[j]; return v ? SHAPES.indexOf(v) : -1; };
    // (the pupils in half-unit steps: the phone keeps a picture of the eyes for each place they look)
    const q2 = (x: number) => Math.round(x * 2) / 2;
    const look = w.look ? [q2(w.look[0]), q2(w.look[1])] : [c.g === 'glance' && t > 0.15 * d && t < 0.7 * d ? 4 * (c.dir ?? 1) : 0, 0];
    data.push(r3(w.lift), r3(w.sq), r3(w.bulge), r3(w.bend), r3(w.hip), r3(w.tilt), r3(w.dip), r3(w.snap), r3(w.arm), r3(w.wob),
      ...two(w.hands, 0), ...two(w.hands, 1), w.open[0] ? 1 : 0, w.open[1] ? 1 : 0,
      ...two(w.at, 0), ...two(w.at, 1), ...two(w.el, 0), ...two(w.el, 1), sh(0), sh(1), fi, r3(look[0]),
      r3(w.tx), r3(w.ty), r3(w.rot), r3(w.yaw), r3(w.sc), r3(look[1]), r3(w.flare));
  }
  return { n, faces, data };
}

/** The version of a big move played last on this phone (-1: none yet). */
function lastVersion(g: string) { try { const v = Number(localStorage.getItem(`moveV:${g}`)); return Number.isFinite(v) && localStorage.getItem(`moveV:${g}`) !== null ? v : -1; } catch { return -1; } }
function keptVersion(g: string, v: number) { try { localStorage.setItem(`moveV:${g}`, String(v)); } catch { /* */ } }

// ---------- what Android already has: pictures and feelings are kept per character and pixel size (`scope`), so the
// next screen's character (onboarding builds a new one for each screen) reuses them without drawing them again.
const done = new Map<string, Promise<unknown>>();
function once<T>(key: string, f: () => Promise<T>): Promise<T> {
  let p = done.get(key) as Promise<T> | undefined;
  if (!p) { p = f(); done.set(key, p); p.catch(() => done.delete(key)); }
  return p;
}
function send(scope: string, list: { key: string; part: unknown }[]) { if (list.length) call('parts', { scope, list }); }

// ---------- the actor
/** The Actor of actor.ts, drawn natively, with its place on the page to follow. */
/** Inside the flame (the power-up): `m` the gradient map as a 4×5 colour matrix (as Android's ColorMatrix, offsets
 *  0–255), blended by `k` over `ms`; `front` a PNG (base64) of the flame's base laid over the feet at `fx, fy, fw, fh`
 *  (box units: the figure is 200 wide), shown at opacity `fop` over `fms`. */
export interface FireLook { m?: number[]; k?: number; ms?: number; front?: string; fx?: number; fy?: number; fw?: number; fh?: number; fop?: number; fms?: number }
export interface StageActor extends Actor {
  /** Lights it from inside a flame (the power-up). */
  fire(o: FireLook): void;
  /** Puts it on screen where its place is now: `dx` = how far the page is still to slide (CSS px), after `delay` ms over `ms`. */
  show(dx?: number, delay?: number, ms?: number, pop?: boolean): void;
  /** Its place moved (scrolled, resized). */
  follow(): void;
  /** Slides `dx` and fades out, then it is gone. */
  hide(dx?: number, ms?: number): void;
  /** Where it may draw from now on (its scrolling box, above the tab bar), null for anywhere. */
  clip(r: Rect | null): void;
  /** Placed in the page's own coordinates from now on (`doc`): the phone moves it with the page's scroll itself, frame
   *  for frame, and `view` (window coordinates) is the part of the window it may draw in; its clip is then in page
   *  coordinates too. Off: window coordinates, as before. */
  pin(doc: boolean, view?: Rect | null): void;
  /** Drawn or not, kept either way (stageAuto.ts). */
  see(on: boolean): void;
  /** Stands at a place the phone gave (a native screen's slot, CSS px of its scrolling body; `doc`: moved with that
   *  scroll), not where its element is. Shown there at once, moved there after. */
  /** Stands at `r` (CSS px of the page, scroll included); `win`: of the window, whatever scrolls under it (a moment's
   *  character: the page's scroll is not the kit screen's, Marwan 2026-12-08). */
  /** `pop`: shown at full strength at once (it arrives from off screen). */
  place(r: Rect, ms?: number, win?: boolean, pop?: boolean): void;
  /** A big whole-body move (stageMoves.ts): leaps up from `rise` box units below its place, turns round in the air,
   *  lands and cheers (10: higher, a tucked somersault, a turn on the way down). Resolved once it starts playing. */
  leap(n: 5 | 10, rise?: number): Promise<void>;
  /** Gets a leap ready ahead (its numbers and its turned pictures), so it starts the moment it is asked for. */
  warmLeap(n: 5 | 10, rise?: number): Promise<void>;
  /** A big whole-body move by name (stageMoves.ts MOVES: 'leap5', 'leap10', 'power'), `k` its own setting; resolves
   *  once it is playing. */
  move(g: string, k?: number): Promise<void>;
  /** Gets a move ready ahead (its numbers and pictures). */
  warmMove(g: string, k?: number): Promise<void>;
  /** Resolved once its first pictures are with the phone. */
  readonly ready: Promise<void>;
  readonly native: true;
}

const BOLD = /\b(cel-actor|sf-actor|rkm-actor|rkm-duo-a|hv-actor|ul-actor)\b/;

/** The user's character drawn natively, or null without a character code. `width`: how wide its place will be (CSS
 *  px), when known before it is in the page, so its pictures are drawn while the screen before it is still shown. */
export function stageActor(cls = '', code: string | null = myFigureCode(), width = 0): StageActor | null {
  const f = parse(code);
  if (!f || !code) return null;
  const id = stageId();
  const ph = h('span', { class: 'fg-ph' });
  const el = h('span', { class: `fg-actor fg-native ${cls}`, 'aria-hidden': 'true' }, ph);
  // Yours in any pose, holding anything (the path's day look, the room's seat): its personality is yours too.
  const mine = isMyCode(code);
  const who: Persona = mine ? persona() : personaOf(code);
  // At rest the user's own character wears its personality's face (the rest pieces are drawn with it).
  const rest = mine ? restFace() : '';
  const bold = BOLD.test(cls);
  const info = bendyData(f) as BendyInfo;
  const R = info.rig;
  let px = 0, scope = '', shown = false, gone = false;
  /** Resolved once the place has a size, so every picture is drawn at the right pixel size. */
  let sized!: () => void;
  const hasSize = new Promise<void>((r) => { sized = r; });
  const want = (pose: Pose, face: string, which: string) => once(`${scope}|${rest}|${pose}|${face}|${which}`, () =>
    build({ t: 'pieces', code, pose, face: face || rest, want: which, px }).then((r) => {
      const list: { key: string; part: unknown }[] = [];
      for (const [w, v] of Object.entries(r.pieces ?? {}) as [string, NPiece][])
        list.push({ key: w === 'h' || w === 'e' || w === 'o' ? `${w}|${face}` : `${w}|${pose}`, part: v.p });
      send(scope, list);
    }));
  const faceReady = (xp: string) => (xp ? want('', xp, 'heo') : Promise.resolve());
  /** The pictures a turn needs (a spin): the body without the arms that act and the head with this face, at turn `i` of
   *  TURN_N (keys `b|pose|y{i}`, `h|face|y{i}`). */
  const turnPose: Pose = info.hold === 'two' ? '' : info.hold === 'one' ? 'one' : 'wave';
  // The turned pictures are only seen on the move (a spin passes each angle in a frame or two), so they are drawn a
  // little softer: a fifth fewer pixels each way, a third less memory for the 30 of them.
  const tpx = () => Math.round(px * 80) / 100;
  const turnReady = (i: number, face: string) => Promise.all([
    once(`${scope}|${turnPose}|y${i}`, () => build({ t: 'pieces', code, pose: turnPose, face: '', want: 'b', px: tpx(), turn: (i * 360) / TURN_N })
      .then((r) => send(scope, [{ key: `b|${turnPose}|y${i}`, part: r.pieces?.b?.p ?? null }]))),
    once(`${scope}|${rest}|${face}|y${i}`, () => build({ t: 'pieces', code, pose: '', face: face || rest, want: 'h', px: tpx(), turn: (i * 360) / TURN_N })
      .then((r) => send(scope, [{ key: `h|${face}|y${i}`, part: r.pieces?.h?.p ?? null }]))),
  ]);
  /** The body the arms act on (a move waits for it). */
  const arms = () => (info.hold === 'two' ? Promise.resolve() : want(info.hold === 'one' ? 'one' : 'wave', '', 'b'));
  /** The pictures every screen needs: the rest pieces first and alone, since the phone draws nothing without them (6x
   *  CPU, built together with the rest they landed last, ~9 s after the actor was made), then the body the arms act on
   *  and the faces most moments wear. */
  const base = () => {
    const rest = want('', '', 'bfheo');
    return { rest, all: rest.then(() => Promise.all([arms(), ...(bold ? ['happy', 'laugh', 'wow'] : ['happy']).map(faceReady)])) };
  };
  /** A big move as it will play: its version (never the one played last time, so it never feels canned) chosen once
   *  and kept until it plays (warmMove readies the same one), and the personality's own pose it ends with. */
  const versions = new Map<string, number>();
  const bigMove = (g: string, k: number): Cmd => {
    let v = versions.get(g);
    if (v === undefined) { const last = lastVersion(g); v = (last + 1 + Math.floor(Math.random() * 2)) % 3; versions.set(g, v); }
    return { e: ENERGY[who], g, ms: MOVE_MS[g], k, v, p: SCRIPTS[SIGNATURE[who]]?.pose ?? '' };
  };
  /** Gets a move ready (its numbers, its faces); true when it can play. */
  const ready = (c: Cmd): Promise<string | null> => hasSize.then(() => {
    const key = `${who}|${bold ? 1 : 0}|${JSON.stringify(c)}`;
    return once(`${scope}|${key}`, async () => {
      const t = trackOf(info, bold, who, c);
      // The turned pictures the move shows (each angle with the face it wears there).
      const turns = new Map<string, [number, string]>();
      for (let i = 0; i < t.n; i++) {
        const y = turnIndex(t.data[i * TRACK_F + 31]), fc = t.faces[t.data[i * TRACK_F + 26]] ?? '';
        if (y) turns.set(`${y}|${fc}`, [y, fc]);
      }
      await Promise.all([arms(), ...t.faces.map(faceReady), ...[...turns.values()].map(([y, fc]) => turnReady(y, fc))]);
      call('track', { scope, key, n: t.n, faces: t.faces, data: t.data });
      return key;
    });
  }).catch(() => null);
  /** Ready once its place has a size (the pictures are drawn at the phone's exact pixel size for it). */
  let started: Promise<unknown> | null = null;
  let isReady!: () => void;
  const shownReady = new Promise<void>((r) => { isReady = r; });
  const start = () => {
    if (started) return started;
    const w = fixed?.w || (el.isConnected && (ph.getBoundingClientRect().width || el.getBoundingClientRect().width)) || width;
    if (!w) return null;
    px = Math.round((w / 200) * dpr() * 100) / 100;
    scope = `${code}|${px}`;
    const F = FEELS[who];
    call('actor', {
      id, scope, bold, hold: info.hold, phase: Math.random() * 20, feel: [F.k, F.damp, F.bend, F.arms, F.head],
      rig: {
        kid: R.kid, sh: R.sh, rest: R.rest, len: R.len, w: R.w, ws: R.ws, r: R.r, face: R.face, cape: !!R.cape,
        sleeve: argb(R.sleeve), shade: argb(R.shade), skin: argb(R.skin), skinD: argb(R.skinD ?? 'rgba(0,0,0,.18)'),
      },
    });
    sized();
    const b = base();
    started = b.all;
    // Shown once the rest pieces are with the phone, a moment more for it to decode them.
    b.rest.then(() => setTimeout(isReady, 120), () => {});
    return started;
  };
  // Built ahead (onboarding builds the next screen's character in a quiet moment): start once it is in the page.
  // Looked for each frame at first, then a few times a second (a screen built ahead may stay unseen a long while).
  let tries = 0, placedOnce = false;
  let fixed: Rect | null = null;
  const until = () => {
    if (gone) return;
    if (el.isConnected) placedOnce = true; else if (placedOnce) return;
    if (!start()) { if (++tries < 60) requestAnimationFrame(until); else setTimeout(until, 250); }
  };
  if (!width || !start()) requestAnimationFrame(until);

  const face = (xp: Xp | null, ms = 1600) => {
    if (gone) return;
    if (!xp) { call('act', { id, a: 'face', key: '' }); return; }
    void hasSize.then(() => faceReady(xp)).then(() => call('act', { id, a: 'face', key: xp, ms }));
  };
  let lastAct = 0;
  const cmd = (c: Cmd) => {
    if (reduced() || gone) return;
    lastAct = performance.now();
    void ready({ e: ENERGY[who], ...c }).then((key) => { if (key && !gone) call('act', { id, a: 'play', key }); });
  };
  // The personality kept: now and then your character does its own move again (not in the builder, a big moment, a
  // recitation, or right after something else it did).
  let stopHabit = () => {};
  const habit = () => {
    stopHabit();
    if (!mine || bold || cls.includes('fb-')) return;
    stopHabit = keepHabit(() => cmd({ g: SIGNATURE[who] }),
      () => shown && performance.now() - lastAct > 5000 && !document.documentElement.classList.contains('reciting'),
      () => !gone && (!!fixed || el.isConnected || !placedOnce));
  };
  const feel = (g: Gesture) => cmd({ g: mine ? acted(g, who) : g });

  let follow = 0;
  let clipNow: Rect | undefined, docNow = false, viewNow: Rect | undefined;
  const at = () => { if (fixed) return { ...fixed }; const r = rectOf(ph); if (docNow) { r.x += scrollX; r.y += scrollY; } return r; };
  const api: StageActor = {
    native: true,
    ready: shownReady,
    el,
    clip(r) { clipNow = r ?? undefined; },
    pin(doc, view) { docNow = doc; viewNow = view ?? undefined; },
    see(on) { if (!gone) call('see', { id, on }); },
    fire(o) { if (!gone) void hasSize.then(() => { if (!gone) call('act', { id, a: 'fire', ...o }); }); },
    show(dx = 0, delay = 0, ms = 0, pop = false) {
      if (gone) return;
      void start();
      const r = at();
      call('show', { id, rect: { ...r, x: r.x - dx }, dpr: dpr(), dx, delay, ms, clip: clipNow, doc: docNow, vclip: viewNow, pop });
      shown = true;
      habit();
      // A personality just picked in the builder: the first of your characters shown after it plays that
      // personality's own move once, so the choice is seen to stick (Marwan 2026-12-05, "it doesn't stay").
      if (mine) { let p: string | null = null; try { p = sessionStorage.getItem('personaShow'); } catch { /* ignore */ }
        if (p && !cls.includes('fb-')) { try { sessionStorage.removeItem('personaShow'); } catch { /* ignore */ } window.setTimeout(() => { if (!gone) cmd({ g: SIGNATURE[who] }); }, delay + ms + 700); } }
      // Measured again once everything round it has settled (a dialog's own opening, the page's slide).
      window.clearTimeout(follow);
      follow = window.setTimeout(() => api.follow(), delay + ms + 80);
    },
    place(r, ms = 0, win = false, pop = false) {
      fixed = { ...r }; docNow = !win;
      if (shown) call('move', { id, rect: at(), dpr: dpr(), doc: docNow, ms, vclip: viewNow }); else api.show(0, 0, 0, pop);
    },
    follow() { if (fixed) { if (shown && !gone) call('move', { id, rect: at(), dpr: dpr(), doc: docNow, vclip: viewNow }); return; } if (shown && !gone && el.isConnected) call('move', { id, rect: at(), dpr: dpr(), clip: clipNow, doc: docNow, vclip: viewNow }); },
    hide(dx = 0, ms = 0) {
      if (gone) return;
      gone = true;
      stopHabit();
      window.clearTimeout(follow);
      call('hide', { id, dx, ms });
    },
    leap(n, rise = 0) { return api.move(n === 10 ? 'leap10' : 'leap5', rise); },
    warmLeap(n, rise = 0) { return api.warmMove(n === 10 ? 'leap10' : 'leap5', rise); },
    move(g, k = 0) {
      if (gone || reduced() || !MOVE_MS[g]) return Promise.resolve();
      lastAct = performance.now();
      const c = bigMove(g, k);
      versions.delete(g); keptVersion(g, c.v ?? 0);
      return ready(c).then((key) => { if (key && !gone) call('act', { id, a: 'play', key }); });
    },
    warmMove(g, k = 0) {
      if (!MOVE_MS[g]) return Promise.resolve();
      return ready(bigMove(g, k)).then(() => {});
    },
    hop(k = 0.5) { cmd(bold && k >= 0.8 ? { g: 'boldhop', ms: 1250 } : { g: 'hop', k: bold ? Math.min(1, k * 1.25) : k, ms: 480 + 160 * k }); },
    // a long cheer (the power-up holds one for its whole moment) keeps its length; a plain one plays its script's own
    cheer(ms?: number) { cmd(bold ? { g: 'boldcheer', ms: Math.max(1600, ms ?? 1900) } : ms && ms > 2500 ? { g: 'boldcheer', ms } : { g: 'cheer' }); sparkle(el, 10, 0.3); },
    wave(ms = 2200) { cmd({ g: 'wave', ms }); },
    happy: () => feel('happy'),
    encourage: () => feel('encourage'),
    proud: () => feel('proud'),
    think: () => feel('think'),
    surprised: () => feel('surprised'),
    salam: () => feel('salam'),
    dua: () => feel('dua'),
    grateful: () => feel('grateful'),
    shy: () => feel('shy'),
    determined: () => feel('determined'),
    excited: () => feel('excited'),
    relief: () => feel('relief'),
    welcome: () => feel('welcome'),
    listen: () => cmd({ g: 'listen' }),
    lean: (dir) => cmd({ g: 'lean', dir, ms: 700 }),
    sink: () => cmd({ g: 'sink', ms: 1600 }),
    nod: () => cmd({ g: 'nod', ms: 560 }),
    glance: (dir = Math.random() < 0.5 ? -1 : 1) => cmd({ g: 'glance', dir, ms: 1300 }),
    face,
    stretch: () => feel('sleepy'),
  };
  /** Moves this character will likely play, got ready while nothing else is happening. */
  api.el.addEventListener('stage-warm', ((e: CustomEvent<Gesture[]>) => {
    for (const g of e.detail) {
      if (g === 'wave') void ready({ e: ENERGY[who], g: 'wave', ms: 2200 });
      else if (g === 'cheer') void ready({ e: ENERGY[who], ...(bold ? { g: 'boldcheer', ms: 1900 } : { g: 'cheer' }) });
      else void ready({ e: ENERGY[who], g: mine ? acted(g, who) : g });
    }
  }) as EventListener);
  return api;
}

/** Gets these feelings of `a` ready ahead (their numbers and faces), when it is a native actor. */
export function warmFeelings(a: Actor | null, gs: Gesture[]) {
  if (a && (a as StageActor).native) a.el.dispatchEvent(new CustomEvent('stage-warm', { detail: gs }));
}

// ---------- the opening (owner 2026-12-02, "OKAY MAKE IT LIVE NATIVE"): what the phone needs to play the launch screen
// itself the next time the app starts, before the page exists: the character's rig, its pictures at the opening's
// size and the greeting as numbers. Saved by openingPack.ts; played by StageOpening.java / the iPhone's opening.
export interface OpeningActor {
  scope: string; hold: string; feel: number[]; rig: Record<string, unknown>;
  parts: { key: string; part: unknown }[]; tracks: Record<string, NTrack>;
}
export async function openingActor(code: string, px: number, who: Persona, gestures: Cmd[]): Promise<OpeningActor | null> {
  const f = parse(code);
  if (!f) return null;
  const info = bendyData(f) as BendyInfo;
  const R = info.rig, F = FEELS[who];
  const parts: { key: string; part: unknown }[] = [];
  const got = new Set<string>();
  const want = async (pose: Pose, face: string, which: string) => {
    const tag = `${pose}|${face}|${which}`;
    if (got.has(tag)) return;
    got.add(tag);
    const r = await build({ t: 'pieces', code, pose, face, want: which, px });
    for (const [w, v] of Object.entries(r.pieces ?? {}) as [string, NPiece][])
      parts.push({ key: w === 'h' || w === 'e' || w === 'o' ? `${w}|${face}` : `${w}|${pose}`, part: v.p });
  };
  await want('', '', 'bfheo');
  if (info.hold !== 'two') await want(info.hold === 'one' ? 'one' : 'wave', '', 'b');
  const tracks: Record<string, NTrack> = {};
  const faces = new Set(['happy']);
  for (const c of gestures) {
    const t = trackOf(info, false, who, { e: ENERGY[who], ...c });
    tracks[c.g] = t;
    for (const x of t.faces) if (x) faces.add(x);
  }
  for (const x of faces) await want('', x, 'heo');
  return {
    scope: `${code}|${px}`, hold: info.hold, feel: [F.k, F.damp, F.bend, F.arms, F.head], parts, tracks,
    rig: {
      kid: R.kid, sh: R.sh, rest: R.rest, len: R.len, w: R.w, ws: R.ws, r: R.r, face: R.face, cape: !!R.cape,
      sleeve: argb(R.sleeve), shade: argb(R.shade), skin: argb(R.skin), skinD: argb(R.skinD ?? 'rgba(0,0,0,.18)'),
    },
  };
}
