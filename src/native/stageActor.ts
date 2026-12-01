// The user's character drawn by Android (stage.ts): the same Actor as actor.ts, with every move played natively.
// The page keeps an empty place of the character's size (`.fg-ph`); Android draws the character over it, from parts
// drawn once by the picture worker (stageBuild.ts) and moved the way the live character's layers move (figure.css
// idle loops, actor.ts hop / nod / glance, rig.ts feelings: the same springs, the same jointed arms on the same clock).
// The feelings' numbers are worked out here, from rig.ts and figure.ts themselves, and handed over once, so the
// Android player never needs its own copy of them.
import { POSE_FACE, oneHand, parse, poseRig, napeOf, tf, type Fig, type PoseName, type RigArm, type Xp } from '../ui/figure';
import { acted, rigKit, type Gesture } from '../ui/rig';
import { myFigureCode, type Actor } from '../ui/actor';
import { persona, type Persona } from '../data/persona';
import { reduced } from '../ui/juice';
import { h } from '../ui/dom';
import { sparkle } from '../ui/actor';
import type { Pose } from '../ui/folkDraw';
import type { BuildReq, BuildRes, NPart, NPiece } from './stageBuild';
import { argb, call, dpr, rectOf, stageId } from './stage';
import './stage.css';

// ---------- the picture worker
let worker: Worker | null = null;
let nreq = 0;
const waiting = new Map<number, (r: BuildRes) => void>();
type Req = BuildReq extends infer R ? R extends unknown ? Omit<R, 'id'> : never : never;
function build(r: Req): Promise<BuildRes> {
  worker ??= new Worker(new URL('./stageBuild.ts', import.meta.url), { type: 'module' });
  worker.onmessage = (e: MessageEvent<BuildRes>) => { const f = waiting.get(e.data.id); waiting.delete(e.data.id); f?.(e.data); };
  const id = ++nreq;
  return new Promise((res) => { waiting.set(id, res); worker!.postMessage({ ...r, id }); });
}

// ---------- a feeling's script, as numbers (rig.ts poseRigOn / armPieces, written as data instead of HTML layers)
type Box = [number, number, number, number];
const FULL: Box = [0, 0, 200, 262];
const DEG = 180 / Math.PI;
/** One piece of a feeling's arms, as figure.css places it: an offset in its parent's frame (box units), a size, a
 *  turning point; turned (`r`), moved along x (`t`) and stretched along x (`s`) from rest to the pose on the arm's
 *  clock `c` (p the upper arm, f the forearm); `show` = [frame at 60 a second, 0 or 1] steps. */
export interface NNode {
  k: 'g' | 'r' | 'd' | 'i'; x: number; y: number; w?: number; h?: number; ox?: number; oy?: number; rot?: number;
  c?: 'p' | 'f'; r?: [number, number]; t?: [number, number]; s?: [number, number]; col?: string;
  img?: string; ix?: number; iy?: number; iw?: number; ih?: number;
  mask?: { img: string; ix: number; iy: number; iw: number; ih: number };
  show?: [number, number][]; kids?: NNode[]; tag?: 'hand' | 'fist';
}
/** A feeling as Android plays it. `F`: the body springs at 30 a second (squash, lift, head tilt, dip). */
export interface NGesture {
  ms: number; F: Record<'sq' | 'lift' | 'tilt' | 'dip', number[]>; face: string; faceMs: number; wave: boolean;
  rig: { one: boolean; behind: NNode[]; mid: NNode[]; over: NNode[]; p: number[]; f: number[] } | null;
}

const r3 = (v: number) => Math.round(v * 1000) / 1000;
/** The small drawings a feeling needs (a hand, a wrist, an arm at rest), keyed by their text, drawn once. */
class Pics {
  want = new Map<string, string>();
  key(svg: string): string {
    let k = 0;
    for (let i = 0; i < svg.length; i++) k = (k * 31 + svg.charCodeAt(i)) | 0;
    const key = `s${(k >>> 0).toString(36)}${svg.length.toString(36)}`;
    this.want.set(key, svg);
    return key;
  }
}

function armNodes(arm: RigArm, into: NNode, fr: Box, o: { fore?: boolean; shade?: boolean }, pics: Pics) {
  const { S, from: a, to: b } = arm;
  const shade = !!o.shade;
  const wd = shade ? arm.ws : arm.w, color = argb(shade ? arm.shade : arm.sleeve);
  const add = (p: NNode, n: NNode) => { (p.kids ??= []).push(n); return n; };
  const joint = (p: NNode) => add(p, { k: 'g', x: 0, y: 0, ox: S[0] - fr[0], oy: S[1] - fr[1] });
  const dot = (p: NNode, r: number, c: string, x = S[0], y = S[1]) => add(p, { k: 'd', x: x - r - fr[0], y: y - r - fr[1], w: 2 * r, h: 2 * r, col: c });
  const bar = (p: NNode, len: number, from = 0) => add(p, { k: 'r', x: S[0] + from - fr[0], y: S[1] - wd / 2 - fr[1], w: len, h: wd, ox: 0, oy: wd / 2, col: color });
  const U = joint(into);
  Object.assign(U, { c: 'p', r: [a.au * DEG, b.au * DEG] });
  if (!o.fore) {
    if (!shade) dot(into, wd / 2, color);
    const c = shade ? Math.min(0.45 * Math.min(a.lu, b.lu), 14 * arm.r / 25) : 0, L = Math.max(4, a.lu - c, b.lu - c);
    Object.assign(bar(U, L, c), { c: 'p', s: [(a.lu - c) / L, (b.lu - c) / L] });
  }
  const E1 = joint(U);
  Object.assign(E1, { c: 'p', t: [a.lu, b.lu], r: [-a.au * DEG, -b.au * DEG] });
  const E2 = joint(E1);
  Object.assign(E2, { c: 'f', r: [a.af * DEG, b.af * DEG] });
  if (!(shade && o.fore)) dot(E2, wd / 2, color);
  const Lf = Math.max(4, Math.abs(a.lf), Math.abs(b.lf));
  Object.assign(bar(E2, Lf), { c: 'f', s: [a.lf / Lf, b.lf / Lf] });
  const W = joint(E2);
  Object.assign(W, { c: 'f', t: [a.lf, b.lf] });
  if (shade) { dot(W, wd / 2, color); return; }
  const reach = 34 * arm.r / 25;
  dot(W, arm.r, argb(arm.skin), S[0] + reach, S[1]).tag = 'fist';
  if (arm.hand) {
    const hb = arm.hand.box, H = arm.hand.H;
    add(W, { k: 'i', tag: 'hand', img: pics.key(arm.hand.svg), x: S[0] + reach - (H[0] - hb[0]) - fr[0], y: S[1] - (H[1] - hb[1]) - fr[1],
      w: hb[2], h: hb[3], ox: H[0] - hb[0], oy: H[1] - hb[1], rot: -arm.hand.af * DEG, ix: hb[0], iy: hb[1] });
  }
  // The wrist (rig.ts draws it at -30…30 scaled to `sz`): the same drawing written in the box's own units.
  const R = 30, sz = 2 * R * arm.r / 25, k = sz / (2 * R);
  const inner = `<circle r="19" fill="${arm.sleeve}"/>`
    + (arm.cuff ? `<rect x="-13" y="-19" width="10" height="38" fill="${arm.cuff}"/>` : '')
    + (arm.watch ? '<g transform="translate(8 0)"><rect x="-6" y="-18" width="12" height="36" rx="6" fill="#2a2d38"/><circle r="8.5" fill="#E8B04A"/><circle r="6" fill="#FFF8E6"/></g>' : '');
  add(W, { k: 'i', img: pics.key(`<svg><g transform="translate(${S[0]} ${S[1]}) scale(${k})">${inner}</g></svg>`),
    x: S[0] - sz / 2 - fr[0], y: S[1] - sz / 2 - fr[1], w: sz, h: sz, ix: S[0] - sz / 2, iy: S[1] - sz / 2 });
}

/** The feeling `name` for this character, in the personality's energy (rig.ts `gesture()`, as numbers). */
function gestureOf(name: Gesture, fig: Fig, p: Persona, pics: Pics): NGesture | null {
  const { SCRIPTS, ENERGY, simulate, armPath, RET, AFPS } = rigKit;
  const s = SCRIPTS[name];
  const ms = s.dur * 1000;
  const F0 = simulate(s, ENERGY[p]);
  const F = { sq: F0.sq.map(r3), lift: F0.lift.map(r3), tilt: F0.tilt.map(r3), dip: F0.dip.map(r3) };
  const held = fig.hold > 0 && fig.hold !== 4;
  const one = held && oneHand(fig);
  const xp = s.pose ? POSE_FACE[s.pose] : 'happy';
  const g: NGesture = { ms, F, face: xp, faceMs: ms - (s.pose ? RET * 1000 : 300), wave: !!s.wave && !held, rig: null };
  if (!s.pose || (held && !one)) return g;
  const dur = s.dur, R = poseRig(fig, s.pose as PoseName, one), path = armPath(dur), n = path.length;
  const behind: NNode[] = [], mid: NNode[] = [], over: NNode[] = [];
  const still = (x: { svg: string; box: Box }): NNode => ({ k: 'i', img: pics.key(x.svg), x: x.box[0], y: x.box[1], w: x.box[2], h: x.box[3], ix: x.box[0], iy: x.box[1] });
  const nape = napeOf(fig);
  if (nape) behind.push(still(nape));
  R.still.forEach((x) => behind.push(still(x)));
  const at = (q: number) => { for (let i = 0; i < n; i++) if (path[i] >= q) return i; return n - 1; };
  const backAt = (q: number) => { const r0 = Math.round((dur - RET) * AFPS); for (let i = r0; i < n; i++) if (path[i] < q) return i; return n - 1; };
  const shadeBox = (into: NNode, mk: { mask: string; box: Box }) => {
    const b = mk.box;
    const svg = decodeURIComponent(mk.mask.replace(/^data:image\/svg\+xml,/, ''));
    const k: NNode = { k: 'g', x: b[0], y: b[1], w: b[2], h: b[3], mask: { img: pics.key(svg), ix: b[0], iy: b[1], iw: 0, ih: 0 } };
    (into.kids ??= []).push(k);
    return k;
  };
  for (const arm of R.arms) {
    const chains: NNode[] = [];
    const wrap = (): NNode => { const w: NNode = { k: 'g', x: 0, y: 0 }; chains.push(w); return w; };
    if (!arm.front) {
      const w = wrap();
      armNodes(arm, w, FULL, {}, pics);
      behind.push(w);
    } else {
      const on = at(0.02), off = backAt(0.02);
      const r = still(arm.rest);
      r.show = [[0, 1], [on, 0], [off, 1]];
      behind.push(r);
      const w = wrap();
      armNodes(arm, shadeBox(w, R.torso), R.torso.box, { shade: true }, pics);
      armNodes(arm, w, FULL, {}, pics);
      w.show = [[0, 0], [on, 1], [off, 0]];
      if (arm.cape && R.cape) {
        mid.push(w);
        const f = wrap();
        armNodes(arm, shadeBox(f, R.cape), R.cape.box, { fore: true, shade: true }, pics);
        armNodes(arm, f, FULL, { fore: true }, pics);
        f.show = [[0, 0], [on, 1], [off, 0]];
        over.push(f);
      } else over.push(w);
    }
    if (arm.hand) {
      const there = at(0.96), leave = Math.round((dur - RET) * AFPS);
      const walk = (x: NNode) => {
        if (x.tag === 'hand') x.show = [[0, 0], [there, 1], [leave, 0]];
        if (x.tag === 'fist') x.show = [[0, 1], [there, 0], [leave, 1]];
        x.kids?.forEach(walk);
      };
      chains.forEach(walk);
    }
  }
  g.rig = { one, behind, mid, over, p: path.map(r3), f: path.map((v) => r3(tf(v))) };
  return g;
}

/** Fills in where each picture of a feeling sits inside its piece, once the worker has drawn it. */
function placePics(nodes: NNode[], got: Map<string, NPart | null>) {
  const walk = (x: NNode) => {
    if (x.k === 'i' && x.img) {
      const p = got.get(x.img);
      if (p) Object.assign(x, { ix: p.x - (x.ix ?? 0), iy: p.y - (x.iy ?? 0), iw: p.w, ih: p.h }); else x.img = undefined;
    }
    if (x.mask) {
      const p = got.get(x.mask.img);
      if (p) x.mask = { img: x.mask.img, ix: p.x - x.mask.ix, iy: p.y - x.mask.iy, iw: p.w, ih: p.h }; else x.mask = undefined;
    }
    x.kids?.forEach(walk);
  };
  nodes.forEach(walk);
}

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
export interface StageActor extends Actor {
  /** Puts it on screen where its place is now: `dx` = how far the page is still to slide (CSS px), after `delay` ms over `ms`. */
  show(dx?: number, delay?: number, ms?: number): void;
  /** Its place moved (scrolled, resized). */
  follow(): void;
  /** Slides `dx` and fades out, then it is gone. */
  hide(dx?: number, ms?: number): void;
  readonly native: true;
}

/** The user's character drawn by Android, or null without a character code. `width`: how wide its place will be (CSS
 *  px), when known before it is in the page, so its pictures are drawn while the screen before it is still shown. */
export function stageActor(cls = '', code: string | null = myFigureCode(), width = 0): StageActor | null {
  const f = parse(code);
  if (!f || !code) return null;
  const id = stageId();
  const ph = h('span', { class: 'fg-ph' });
  const el = h('span', { class: `fg-actor fg-native ${cls}`, 'aria-hidden': 'true' }, ph);
  const kid = f.body === 2 || f.body === 3; // figure.ts BOY, GIRL
  const mine = code === myFigureCode();
  const who: Persona = mine ? persona() : 'calm';
  let px = 0, scope = '', shown = false, gone = false;
  /** Resolved once the place has a size, so every picture is drawn at the right pixel size. */
  let sized!: () => void;
  const hasSize = new Promise<void>((r) => { sized = r; });
  const want = (pose: Pose, face: string, which: string) => once(`${scope}|${pose}|${face}|${which}`, () =>
    build({ t: 'pieces', code, pose, face, want: which, px }).then((r) => {
      const list: { key: string; part: unknown }[] = [];
      for (const [w, v] of Object.entries(r.pieces ?? {}) as [string, NPiece][])
        list.push({ key: w === 'h' || w === 'e' || w === 'o' ? `${w}|${face}` : `${w}|${pose}`, part: v.p });
      send(scope, list);
    }));
  const faceReady = (xp: string) => want('', xp, 'heo');
  /** The pictures every screen needs first: at rest, the happy face, the wave. */
  const base = () => Promise.all([want('', '', 'bfheo'), faceReady('happy'), want('wave', '', 'bua')]);
  const pics = new Pics();
  const pic = (key: string, svg: string) => once(`${scope}|${key}`, () =>
    build({ t: 'svg', svg, px }).then((r) => { send(scope, [{ key, part: r.part ?? null }]); return r.part ?? null; }));
  const bareBody = (one: boolean) => once(`${scope}|B${one}`, () =>
    build({ t: 'bare', code, one, px }).then((r) => send(scope, [{ key: `B|${one ? 1 : 0}`, part: r.part ?? null }])));
  /** Gets a feeling ready (its numbers, its pictures, its face); true when it can play. */
  const ready = (g: Gesture): Promise<boolean> => hasSize.then(() => once(`${scope}|${who}|${g}`, async () => {
    const n = gestureOf(g, f, who, pics);
    if (!n) return false;
    const jobs: Promise<unknown>[] = [faceReady(n.face)];
    if (n.rig) {
      jobs.push(bareBody(n.rig.one));
      const got = new Map<string, NPart | null>();
      await Promise.all([...pics.want].map(([k, svg]) => pic(k, svg).then((v) => { got.set(k, v as NPart | null); })));
      placePics([...n.rig.behind, ...n.rig.mid, ...n.rig.over], got);
    }
    await Promise.all(jobs);
    call('gesture', { scope, key: `${who}|${g}`, g: n });
    return true;
  }).catch(() => false));
  /** Ready once its place has a size (the pictures are drawn at the phone's exact pixel size for it). */
  let started: Promise<unknown> | null = null;
  const start = () => {
    if (started) return started;
    const w = (el.isConnected && (ph.getBoundingClientRect().width || el.getBoundingClientRect().width)) || width;
    if (!w) return null;
    px = Math.round((w / 200) * dpr() * 100) / 100;
    scope = `${code}|${px}`;
    call('actor', { id, kid, scope });
    sized();
    started = base();
    return started;
  };
  // Built ahead (onboarding builds the next screen's character in a quiet moment): start once it is in the page.
  const until = () => { if (gone) return; if (!start()) requestAnimationFrame(until); };
  if (!width || !start()) requestAnimationFrame(until);

  let faceT = 0;
  const face = (xp: Xp | null, ms = 1600) => {
    if (gone) return;
    window.clearTimeout(faceT);
    if (!xp) { call('act', { id, a: 'face', key: '' }); return; }
    void hasSize.then(() => faceReady(xp)).then(() => call('act', { id, a: 'face', key: xp, ms }));
  };
  const play = (g: Gesture) => {
    if (reduced() || gone) return false;
    const name = mine ? acted(g, who) : g;
    void ready(name).then((ok) => { if (ok && !gone) call('act', { id, a: 'play', key: `${who}|${name}` }); });
    return true;
  };
  const hop = (k = 0.5) => { if (!reduced()) call('act', { id, a: 'hop', height: 10 + 22 * k, ms: 480 + 160 * k }); };
  const nod = (deg = 6) => { if (!reduced()) call('act', { id, a: 'nod', deg }); };
  const glance = (dir = Math.random() < 0.5 ? -1 : 1) => { if (!reduced()) call('act', { id, a: 'glance', dir, ms: 1300 }); };

  let follow = 0;
  const api: StageActor = {
    native: true,
    el,
    show(dx = 0, delay = 0, ms = 0) {
      if (gone) return;
      void start();
      const r = rectOf(ph);
      call('show', { id, rect: { ...r, x: r.x - dx }, dpr: dpr(), dx, delay, ms });
      shown = true;
      // Measured again once everything round it has settled (a dialog's own opening, the page's slide).
      window.clearTimeout(follow);
      follow = window.setTimeout(() => api.follow(), delay + ms + 80);
    },
    follow() { if (shown && !gone && el.isConnected) call('move', { id, rect: rectOf(ph), dpr: dpr() }); },
    hide(dx = 0, ms = 0) {
      if (gone) return;
      gone = true;
      window.clearTimeout(follow);
      call('hide', { id, dx, ms });
    },
    hop,
    cheer() { if (play('cheer')) sparkle(el, 10, 0.3); },
    wave() { play('wave'); },
    happy() { play('happy'); },
    encourage() { play('encourage'); },
    proud() { play('proud'); },
    think() { play('think'); },
    surprised() { play('surprised'); },
    salam() { play('salam'); },
    dua() { play('dua'); },
    grateful() { play('grateful'); },
    shy() { play('shy'); },
    determined() { play('determined'); },
    excited() { play('excited'); },
    relief() { play('relief'); },
    welcome() { play('welcome'); },
    listen() { play('listen'); },
    lean(dir) { face('wow', 900); glance(dir); },
    sink() { face('calm', 1800); nod(4); },
    nod: () => nod(),
    face,
    glance: (dir) => glance(dir),
    stretch() { play('sleepy'); },
  };
  /** Feelings this character will likely play, got ready while nothing else is happening. */
  api.el.addEventListener('stage-warm', ((e: CustomEvent<Gesture[]>) => { for (const g of e.detail) void ready(mine ? acted(g, who) : g); }) as EventListener);
  return api;
}

/** Gets these feelings of `a` ready ahead (their pictures and numbers), when it is a native actor. */
export function warmFeelings(a: Actor | null, gs: Gesture[]) {
  if (a && (a as StageActor).native) a.el.dispatchEvent(new CustomEvent('stage-warm', { detail: gs }));
}
