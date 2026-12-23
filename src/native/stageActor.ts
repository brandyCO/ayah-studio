// The user's character drawn natively (stage.ts): the same Actor as actor.ts, the same bendy character (bendy.ts), on
// the phone's own processor and graphics chip. The page keeps an empty place of the character's size (`.fg-ph`); the
// phone draws the character over it, from parts drawn once by the picture worker (stageBuild.ts), and moves it with
// its own copy of the bendy springs (StageBendy.java / StageBendy.swift). What each move asks of the body is worked out
// here by bendyStage.ts itself and handed over once as numbers, so the phone never needs its own copy of the gestures.
import { bendyData, isMyCode, parse, type Xp } from '../ui/figure';
import { ENERGY, SIGNATURE, acted } from '../ui/rig';
import { SCRIPTS, type Gesture } from '../ui/feelings';
import { BendyStage, FEELS, type BendyInfo, type Cmd } from '../ui/bendyStage';
import { MOVE_MS, MOVE_VERSIONS } from '../ui/stageMoves';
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
 *  is NUL. Then (since the living moments, 2026-12-22) how far up or down the pupils look and the hem's flare, and
 *  (2026-12-23) each hand's depth (Want hz, arm lengths) and whether it goes over the head onto the face (Want front,
 *  1 or 0). A track of 28, 33 or 35 fields (an opening kept on the phone from an older version) still plays: the phones
 *  read each track's own stride. */
export const TRACK_F = 39;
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
      r3(w.tx), r3(w.ty), r3(w.rot), r3(w.yaw), r3(w.sc), r3(look[1]), r3(w.flare),
      r3(w.hz?.[0] ?? 0), r3(w.hz?.[1] ?? 0), w.front?.[0] ? 1 : 0, w.front?.[1] ? 1 : 0);
  }
  return { n, faces, data };
}

/** The version of a big move played last on this phone (-1: none yet). */
function lastVersion(g: string) { try { const v = Number(localStorage.getItem(`moveV:${g}`)); return Number.isFinite(v) && localStorage.getItem(`moveV:${g}`) !== null ? v : -1; } catch { return -1; } }
function keptVersion(g: string, v: number) { try { localStorage.setItem(`moveV:${g}`, String(v)); } catch { /* */ } }
/** Which of `n` versions plays next under `key`: not the one played last. Up to 3 the next ones in turn; past that (a
 *  library of moves, each two ways round: the first half one way, the second the other) any other move, either way. */
export function pickVersion(key: string, n: number): number {
  const last = lastVersion(key);
  if (n <= 3) return (last + 1 + Math.floor(Math.random() * (n - 1))) % n;
  const half = n / 2, prev = last < 0 ? -1 : last % half;
  let m = Math.floor(Math.random() * (half - (prev < 0 ? 0 : 1)));
  if (prev >= 0 && m >= prev) m++;
  return m + (Math.random() < 0.5 ? 0 : half);
}
/** Notes the version that played under `key`. */
export const keepVersion = keptVersion;

// ---------- what Android already has: pictures and feelings are kept per character and pixel size (`scope`), so the
// next screen's character (onboarding builds a new one for each screen) reuses them without drawing them again.
const done = new Map<string, Promise<unknown>>();
/** Each big move's turns, by its scope and key, for a warmed move asked to play while its turns are still drawing. */
const moveTurns = new Map<string, [number, string][]>();
function once<T>(key: string, f: () => Promise<T>): Promise<T> {
  let p = done.get(key) as Promise<T> | undefined;
  if (!p) { p = f(); done.set(key, p); p.catch(() => done.delete(key)); }
  return p;
}
function send(scope: string, list: { key: string; part: unknown }[]) { if (list.length) call('parts', { scope, list }); }

// ---------- a spin's turned pictures: drawn one at a time, each in its own task (one is 150–400 ms of drawing at 6×
// CPU, and the 32 a spin needs, drawn together, froze the page for 1–8 s: emulator run 2, 2026-12-22), at a size
// rounded to a quarter pixel so the same pictures serve any place of about that size, and kept on the device for this
// app build (Cache Storage), so a spin is drawn once and not at every launch.
const KEPT = `stage-turns-${String(__BUILD__)}`;
let keptP: Promise<Cache | null> | null = null;
function kept(): Promise<Cache | null> {
  if (keptP) return keptP;
  try {
    if (import.meta.env.DEV || typeof caches === 'undefined') return (keptP = Promise.resolve(null));
    keptP = caches.keys().then(async (ks) => {
      await Promise.all(ks.filter((k) => k.startsWith('stage-turns-') && k !== KEPT).map((k) => caches.delete(k)));
      return caches.open(KEPT);
    }).catch(() => null);
  } catch { keptP = Promise.resolve(null); }
  return keptP;
}
// Pictures a moment about to play waits for go first, each in the next task; pictures drawn ahead (warmTurns) only in
// quiet moments (no touch for 1.5 s, nothing animating in front of the person), so drawing them never gets in a tap's way.
const turnJobs: (() => Promise<void>)[] = [], laterJobs: (() => Promise<void>)[] = [];
let turning = false, quietFor: (() => Promise<void>) | null = null;
function nextTurn() {
  if (turning) return;
  const now = turnJobs.shift();
  if (now) {
    // (a picture waiting for a quiet moment goes back in line behind it)
    if (quietFor) { laterJobs.unshift(quietFor); quietFor = null; }
    turning = true;
    setTimeout(() => { void now().finally(() => { turning = false; nextTurn(); }); }, 0);
    return;
  }
  if (quietFor || !laterJobs.length) return;
  const job = laterJobs.shift()!;
  quietFor = job;
  void import('../quiet').then(({ whenQuiet }) => whenQuiet(() => {
    if (quietFor !== job) return;
    quietFor = null; turning = true;
    void job().finally(() => { turning = false; nextTurn(); });
  }, 0, 20_000));
}
/** The size (pixels per box unit) a turned picture is drawn at for a character drawn at `px`: a fifth smaller each way
 *  (seen only on the move, a frame or two each), on a quarter-pixel grid. */
/** How long a move asked to play waits for its turned pictures before it plays facing the front (ms). */
const TURN_WAIT = 600;
export const turnPx = (px: number) => Math.max(0.5, Math.round(px * 0.8 * 4) / 4);
/** Pictures being drawn or waiting, by their keep address: asked twice, drawn once; asked for now while waiting to be
 *  drawn ahead, moved to the front. */
const turnWait = new Map<string, { p: Promise<BuildRes>; job: (() => Promise<void>) | null; later: boolean }>();
function buildTurn(r: Req, later = false): Promise<BuildRes> {
  const url = `https://stage.turns/${[r.code, r.pose || '-', r.face || '-', r.want, r.px, r.turn ?? 0].map((x) => encodeURIComponent(String(x))).join('/')}`;
  const w = turnWait.get(url);
  if (w) { if (!later) promoteTurn(r); return w.p; }
  const e = { p: null as unknown as Promise<BuildRes>, job: null as (() => Promise<void>) | null, later };
  const p = kept().then(async (c) => {
    const hit = c ? await c.match(url).then((x) => (x ? x.json() as Promise<BuildRes> : undefined)).catch(() => undefined) : undefined;
    if (hit?.pieces) return hit;
    return new Promise<BuildRes>((res, rej) => {
      const job = () => build(r).then((b) => {
        res(b);
        if (c && b.pieces && !b.err) void c.put(url, new Response(JSON.stringify(b), { headers: { 'content-type': 'application/json' } })).catch(() => {});
      }, rej);
      e.job = job;
      (e.later ? laterJobs : turnJobs).push(job);
      nextTurn();
    });
  }).finally(() => turnWait.delete(url));
  e.p = p;
  turnWait.set(url, e);
  return p;
}
/** A picture still waiting to be drawn ahead, needed now (a moment is about to play): moved to the front. Starts nothing. */
function promoteTurn(r: Req) {
  const url = `https://stage.turns/${[r.code, r.pose || '-', r.face || '-', r.want, r.px, r.turn ?? 0].map((x) => encodeURIComponent(String(x))).join('/')}`;
  const w = turnWait.get(url);
  if (!w || !w.later) return;
  w.later = false;
  const i = w.job ? laterJobs.indexOf(w.job) : -1;
  if (i >= 0) { laterJobs.splice(i, 1); turnJobs.push(w.job!); nextTurn(); }
}
/** The turns a move shows: each angle (turnIndex, 0 = facing you, not needed) with the face it wears there. */
function turnsOf(t: NTrack): [number, string][] {
  const turns = new Map<string, [number, string]>();
  for (let i = 0; i < t.n; i++) {
    const y = turnIndex(t.data[i * TRACK_F + 31]), fc = t.faces[t.data[i * TRACK_F + 26]] ?? '';
    if (y) turns.set(`${y}|${fc}`, [y, fc]);
  }
  return [...turns.values()];
}
const turnPoseOf = (info: BendyInfo): Pose => (info.hold === 'two' ? '' : info.hold === 'one' ? 'one' : 'wave');
const turnReq = (code: string, pose: Pose, face: string, want: 'b' | 'h', px: number, i: number): Req =>
  ({ t: 'pieces', code, pose, face, want, px, turn: (i * 360) / TURN_N });

/** Draws a big move's turned pictures ahead, into the device's keep only (nothing is sent to the phone, no character is
 *  made), for the user's own character in a place `width` CSS px wide: the fire day's spin, prepared in quiet moments
 *  the day before it plays (the first spin after an app update would otherwise wait for them). */
export function warmTurns(g: string, k: number, width: number, cls = ''): Promise<void> {
  const code = myFigureCode(), f = parse(code);
  if (!f || !code || !MOVE_MS[g] || reduced()) return Promise.resolve();
  const info = bendyData(f) as BendyInfo, who: Persona = persona(), rest = restFace(), bold = BOLD.test(cls);
  const px = turnPx(Math.round((width / 200) * dpr() * 100) / 100), pose = turnPoseOf(info);
  // Every version's turns (which one plays is chosen when it plays), the moves worked out one per task.
  const gap = () => new Promise<void>((r) => setTimeout(r, 0));
  return (async () => {
    const bodies = new Set<number>(), heads = new Set<string>();
    for (let v = 0; v < (MOVE_VERSIONS[g] ?? 3); v++) {
      await gap();
      const t = trackOf(info, bold, who, { e: ENERGY[who], g, ms: MOVE_MS[g], k, v, p: SCRIPTS[SIGNATURE[who]]?.pose ?? '' });
      for (const [i, face] of turnsOf(t)) { bodies.add(i); heads.add(`${i}|${face || rest}`); }
    }
    await Promise.all([
      ...[...bodies].map((i) => buildTurn(turnReq(code, pose, '', 'b', px, i), true)),
      ...[...heads].map((x) => { const [i, face] = x.split('|'); return buildTurn(turnReq(code, '', face, 'h', px, Number(i)), true); }),
    ]);
  })().catch(() => {});
}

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
  leap(n: 5 | 10, rise?: number, apex?: number): Promise<void>;
  /** Gets a leap ready ahead (its numbers and its turned pictures), so it starts the moment it is asked for. */
  warmLeap(n: 5 | 10, rise?: number, apex?: number, now?: boolean): Promise<void>;
  /** A big whole-body move by name (stageMoves.ts MOVES: 'leap5', 'leap10', 'power'), `k` its own setting; resolves
   *  once it is playing; `a` how high it rises (box units), when the screen limits it. */
  move(g: string, k?: number, a?: number, v?: number): Promise<void>;
  /** Gets a move ready ahead (its numbers and pictures). */
  warmMove(g: string, k?: number, a?: number, now?: boolean, v?: number): Promise<void>;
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
  const turnPose = turnPoseOf(info);
  // The turned pictures are only seen on the move (a spin passes each angle in a frame or two), so they are drawn a
  // little softer (turnPx: a fifth fewer pixels each way, a third less memory for the 30 of them), one at a time and
  // kept on the device (buildTurn).
  // (`later`: got ready ahead, drawn only in quiet moments; asked again for a moment about to play, moved to the front)
  const turnPart = (memo: string, key: string, r: Req, later: boolean) => {
    if (!later) promoteTurn(r);
    return once(memo, () => buildTurn(r, later).then((b) => send(scope, [{ key, part: b.pieces?.[r.want as 'b' | 'h']?.p ?? null }])));
  };
  const turnReady = (i: number, face: string, later = false) => Promise.all([
    turnPart(`${scope}|${turnPose}|y${i}`, `b|${turnPose}|y${i}`, turnReq(code, turnPose, '', 'b', turnPx(px), i), later),
    turnPart(`${scope}|${rest}|${face}|y${i}`, `h|${face}|y${i}`, turnReq(code, '', face || rest, 'h', turnPx(px), i), later),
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
  const bigMove = (g: string, k: number, a?: number, force?: number): Cmd => {
    let v = force ?? versions.get(g);
    if (v === undefined) { v = pickVersion(g, MOVE_VERSIONS[g] ?? 3); versions.set(g, v); }
    return { e: ENERGY[who], g, ms: MOVE_MS[g], k, v, p: SCRIPTS[SIGNATURE[who]]?.pose ?? '', ...(a ? { a: Math.round(a) } : {}) };
  };
  /** Gets a move ready (its numbers, its faces); true when it can play. A move asked to play now waits at most
   *  TURN_WAIT for its turned pictures: still drawing (a slow phone that had no quiet moment to draw them ahead), it
   *  plays the same leap facing the front (the yaw left out, every other number the same) and the spin is kept for the
   *  next time, instead of a moment that starts seconds late. */
  const bases = new Map<string, Promise<NTrack>>();
  const nowKeys = new Map<string, Promise<string | null>>();
  const ready = (c: Cmd, later = false): Promise<string | null> => hasSize.then(() => {
    const key = `${who}|${bold ? 1 : 0}|${JSON.stringify(c)}`, memo = `${scope}|${key}`;
    // (got ready ahead and still drawing its turns in quiet moments: they jump the line now that it is to play)
    if (!later) for (const [y, fc] of moveTurns.get(memo) ?? []) void turnReady(y, fc);
    const full = once(memo, async () => {
      const t = trackOf(info, bold, who, c), turns = turnsOf(t);
      moveTurns.set(memo, turns);
      // The turned pictures the move shows (each angle with the face it wears there), after what every frame needs.
      const own = Promise.all([arms(), ...t.faces.map(faceReady)]);
      bases.set(memo, own.then(() => t));
      await own;
      await Promise.all(turns.map(([y, fc]) => turnReady(y, fc, later)));
      call('track', { scope, key, n: t.n, faces: t.faces, data: t.data });
      return key;
    });
    // (the move's numbers are made as soon as it is first asked for: a move with no turn has nothing to wait for)
    if (later || !moveTurns.get(memo)?.length) return full;
    let p = nowKeys.get(memo);
    if (!p) {
      p = Promise.race([full, new Promise<null>((r) => setTimeout(() => r(null), TURN_WAIT))]).then(async (k) => {
        if (k) return k;
        const t = await bases.get(memo);
        if (!t) return full;
        const data = t.data.slice(), F = Math.round(data.length / t.n) || TRACK_F;
        for (let i = 0; i < t.n; i++) data[i * F + 31] = 0;
        call('track', { scope, key: `${key}|front`, n: t.n, faces: t.faces, data });
        return `${key}|front`;
      });
      nowKeys.set(memo, p);
      // (once the spin is drawn, the next time it is asked for plays it)
      void full.then(() => { if (nowKeys.get(memo) === p) nowKeys.delete(memo); }, () => {});
    }
    return p;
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
        sleeve: argb(R.sleeve), shade: argb(R.shade), skin: argb(R.skin), skinD: argb(R.skinD ?? 'rgba(0,0,0,.18)'), cel: R.cel ? argb(R.cel) : null,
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
    leap(n, rise = 0, apex) { return api.move(n === 10 ? 'leap10' : 'leap5', rise, apex); },
    warmLeap(n, rise = 0, apex, now = false) { return api.warmMove(n === 10 ? 'leap10' : 'leap5', rise, apex, now); },
    move(g, k = 0, a, v) {
      if (gone || reduced() || !MOVE_MS[g]) return Promise.resolve();
      lastAct = performance.now();
      const c = bigMove(g, k, a, v);
      versions.delete(g); keptVersion(g, c.v ?? 0);
      return ready(c).then((key) => { if (key && !gone) call('act', { id, a: 'play', key }); });
    },
    warmMove(g, k = 0, a, now = false, v) {
      if (!MOVE_MS[g]) return Promise.resolve();
      return ready(bigMove(g, k, a, v), !now).then(() => {});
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
      sleeve: argb(R.sleeve), shade: argb(R.shade), skin: argb(R.skin), skinD: argb(R.skinD ?? 'rgba(0,0,0,.18)'), cel: R.cel ? argb(R.cel) : null,
    },
  };
}
