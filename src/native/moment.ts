// Native reward moments (owner 2026-12-02, "all moments and animations should be native as well"): a moment is played
// by the phone (MomentView.java / MomentPlugin.swift), full screen over the page, under the native stage (so the user's
// character and the sparks, drawn there, stand in front of it). The page only describes the moment once:
//  - pictures, drawn here once (the art's SVG, text laid out by the page's own CSS in every language and direction);
//  - layers (a picture, a solid colour or a counted number) placed in CSS pixels of the screen, each with a pivot and
//    an optional parent;
//  - cues: timed moves (keyframes on x, y, rotation, scale x/y, opacity, a number's value), events back to the page,
//    vibrations, timers that start other cues, taps turned on and off;
//  - tap regions: each tap plays the next cue of its list there, on the phone, at once.
// While it plays the page does nothing but answer events (a sound, the character's feelings, sparks), so the main
// thread is free and the moment keeps 60 frames a second on any phone. The page builds moves with the same helpers as
// its web moments (juice.ts drop, squash, popIn, spring…): `rec()` hands them a stand-in element that records the
// keyframes instead of animating, so the native moment moves exactly like the web one.
// Without the plugin (the web, a build before it) the web moment plays as before. In the dev server and the benches a
// stand-in (`__moment`, momentSim.ts) plays the same scene on a canvas, so a moment can be checked in Chromium.
import { registerPlugin, type PluginListenerHandle } from '@capacitor/core';
import { hasPlugin } from '../native';
import { feature } from '../features';

export interface MomentPlugin {
  /** A picture (PNG as base64), kept by id until `forget`. */
  img(o: { i: number; d: string }): Promise<void>;
  /** Plays a scene (JSON of `SceneData`) full screen; its `start` cue begins at once. */
  play(o: { id: number; scene: string }): Promise<void>;
  /** Starts a cue of the playing scene. */
  cue(o: { id: number; n: string; def?: string }): Promise<void>;
  /** Fades the scene out over `ms`, then it is gone (event `gone`). */
  end(o: { id: number; ms: number }): Promise<void>;
  /** Forgets pictures. */
  forget(o: { ids: number[] }): Promise<void>;
  /** The native frames since the last call (the smoothness meter). */
  stat(): Promise<{ frames: number; slow: number; worst: number; ms: number }>;
  /** Touches anywhere in the app (the phone's screens too): ms since the last, how many in the last 30 s, ms since the
   *  app started (src/quiet.ts whenStill). */
  still(): Promise<{ ms: number; n: number; up: number }>;
  addListener(e: 'ev', f: (e: MomentEvent) => void): Promise<PluginListenerHandle>;
}
/** An event from a playing scene: a cue's named beat, a tap (its region's event, the tap count, where, CSS px). */
export interface MomentEvent { id: number; n: string; c?: number; x?: number; y?: number }

const Moment = registerPlugin<MomentPlugin>('Moment');
export const momentPlugin = Moment;

type Sim = { call(k: string, o: unknown): Promise<unknown>; on(f: (e: MomentEvent) => void): void };
const sim = () => (globalThis as { __moment?: Sim }).__moment;

/** Whether moments are played by the phone here. */
export function momentsNative(): boolean {
  if (sim()) return true;
  return feature('nativeAnim') && hasPlugin('Moment');
}

function call<K extends Exclude<keyof MomentPlugin, 'addListener'>>(k: K, o: Parameters<MomentPlugin[K]>[0]): Promise<unknown> {
  const s = sim();
  if (s) return s.call(k, o);
  return (Moment[k] as (x: unknown) => Promise<unknown>)(o);
}

const handlers = new Map<number, (e: MomentEvent) => void>();
let listening = false;
function listen() {
  if (listening) return;
  listening = true;
  const f = (e: MomentEvent) => handlers.get(e.id)?.(e);
  const s = sim();
  if (s) s.on(f); else void Moment.addListener('ev', f).catch(() => {});
}

// ---------- pictures: drawn once on the page, kept on the phone by key (the chest art of a tier is drawn once per size)
let nextImg = 1;
const pics = new Map<string, Promise<{ i: number; w: number; h: number } | null>>();

/** A picture handed to the phone once per key; `make` returns a canvas (any size). */
export function pic(key: string, make: () => Promise<HTMLCanvasElement | null> | HTMLCanvasElement | null): Promise<{ i: number; w: number; h: number } | null> {
  let p = pics.get(key);
  if (!p) {
    p = (async () => {
      const c = await make();
      if (!c || !c.width || !c.height) return null;
      const d = await pngOf(c);
      const i = nextImg++;
      await call('img', { i, d });
      keyOf.set(i, key);
      return { i, w: c.width, h: c.height };
    })().catch(() => null);
    pics.set(key, p);
    p.then((r) => { if (!r) pics.delete(key); }, () => pics.delete(key));
  }
  return p;
}
/** A picture whose id is known at once, so a scene can start before its pictures are drawn: `make` runs in turn, in
 *  the order asked (what a moment needs first is asked first), one at a time, and the phone draws a layer only once
 *  its picture is there. The same key gives the same id (kept for the next moment). A key ending in '!' is used once. */
export function want(key: string, make: () => Promise<HTMLCanvasElement | null> | HTMLCanvasElement | null,
  o: { pri?: number; after?: Promise<unknown> } = {}): number {
  const k = wanted.get(key);
  if (k) return k;
  const i = nextImg++;
  if (!key.endsWith('!')) { wanted.set(key, i); keyOf.set(i, key); }
  const job = async () => {
    try {
      const c = await make();
      if (!c || !c.width || !c.height) throw new Error('empty');
      const d = await pngOf(c);
      await call('img', { i, d });
      have.add(i);
    } catch { wanted.delete(key); have.add(i); }
    for (const w of waiters.splice(0)) w();
  };
  const add = () => { queue.push({ pri: o.pri ?? 0, job }); pump(); };
  if (o.after) void o.after.then(add, add); else add();
  return i;
}
const wanted = new Map<string, number>();
/** The key each kept picture was made for, so a forgotten one is made again the next time it is asked for. */
const keyOf = new Map<number, string>();
/** Pictures a playing scene owns (counted per scene), never dropped while one still shows them. */
const inUse = new Map<number, number>();
const queue: { pri: number; job: () => Promise<void> }[] = [];
let running = 0;
// The kit's pictures drawn ahead (screens/base.ts pumpDraws) wait while a moment's own are being made: right after a start
// a rank reveal showed only its rays for 15 s at 6x behind ~24 s of badges drawn ahead (QA run 473, 2026-12-25).
(globalThis as { __momentBusy?: () => boolean }).__momentBusy = () => running > 0 || queue.length > 0;
/** Up to three pictures at once (drawing on the page, encoding in the worker and handing over overlap); the most
 *  needed first (`pri`: what shows the moment a scene starts before what shows after a tap), else in the order asked. */
function pump() {
  while (running < 3 && queue.length) {
    running++;
    let b = 0;
    for (let q = 1; q < queue.length; q++) if (queue[q].pri > queue[b].pri) b = q;
    void queue.splice(b, 1)[0].job().finally(() => {
      running--;
      if (!running && !queue.length) (globalThis as { __picsAt?: number }).__picsAt = performance.now();
      // A breath between pictures: the page's answers to the playing moment (sounds, sparks) go first.
      setTimeout(pump, 0);
    });
  }
}
/** Resolves once every picture asked so far is with the phone. */
export function pictures(): Promise<void> {
  const ids = [...wanted.values()];
  return ready(ids, 30000);
}

const have = new Set<number>();
const waiters: (() => void)[] = [];
/** Resolves once these pictures are with the phone (or failed), or after `ms`. */
export function ready(ids: number[], ms: number): Promise<void> {
  return new Promise((r) => {
    const t = setTimeout(r, ms);
    const check = () => {
      if (ids.every((i) => !i || have.has(i))) { clearTimeout(t); r(); return; }
      waiters.push(check);
    };
    check();
  });
}

/** Pictures used once (text in this language): forgotten when the scene ends. The page forgets them too: it used to
 *  keep handing out their ids, so the next moment asking for the same picture (the "Tap the chest" line, the Light
 *  card, Continue…) got one the phone no longer had and showed nothing there (Marwan 2026-12-07: a second chest in a
 *  session, the rival's, opened on an empty screen with only the character). A picture another playing scene still
 *  shows is kept until it ends. */
export function forget(ids: number[]) {
  const drop = ids.filter((i) => i && !inUse.get(i));
  for (const i of drop) {
    const k = keyOf.get(i);
    if (k !== undefined) {
      if (wanted.get(k) === i) wanted.delete(k);
      void pics.get(k)?.then((r) => { if (r?.i === i) pics.delete(k); });
      keyOf.delete(i);
    }
    have.delete(i);
  }
  if (drop.length) void call('forget', { ids: drop }).catch(() => {});
}
const hold = (ids: number[], d: number) => { for (const i of ids) { const n = (inUse.get(i) ?? 0) + d; if (n > 0) inUse.set(i, n); else inUse.delete(i); } };

// PNG encoding off the page's thread (a worker with an OffscreenCanvas): on a slow phone encoding was most of the cost
// of a moment's pictures. Without OffscreenCanvas the page encodes.
let enc: Worker | null | undefined;
let encN = 0;
const encWait = new Map<number, (d: string | null) => void>();
function encoder(): Worker | null {
  if (enc !== undefined) return enc;
  enc = null;
  try {
    if (typeof OffscreenCanvas === 'function' && typeof createImageBitmap === 'function') {
      const src = `onmessage = async (e) => { const { n, bm } = e.data; try { const c = new OffscreenCanvas(bm.width, bm.height);
        c.getContext('2d').drawImage(bm, 0, 0); bm.close(); const b = await c.convertToBlob({ type: 'image/png' });
        const u = new FileReaderSync().readAsDataURL(b); postMessage({ n, d: u.slice(u.indexOf(',') + 1) }); } catch { postMessage({ n, d: null }); } };`;
      enc = new Worker(URL.createObjectURL(new Blob([src], { type: 'text/javascript' })));
      enc.onmessage = (e: MessageEvent<{ n: number; d: string | null }>) => { encWait.get(e.data.n)?.(e.data.d); encWait.delete(e.data.n); };
    }
  } catch { enc = null; }
  return enc;
}
async function pngOf(c: HTMLCanvasElement): Promise<string> {
  const w = encoder();
  if (w) {
    try {
      const bm = await createImageBitmap(c);
      const n = ++encN;
      const d = await new Promise<string | null>((r) => { encWait.set(n, r); w.postMessage({ n, bm }, [bm]); });
      if (d) return d;
    } catch { /* encoded here instead */ }
  }
  return pngHere(c);
}
function pngHere(c: HTMLCanvasElement): Promise<string> {
  return new Promise((ok, no) => c.toBlob((b) => {
    if (!b) { no(new Error('no picture')); return; }
    const r = new FileReader();
    r.onload = () => { const u = String(r.result); ok(u.slice(u.indexOf(',') + 1)); };
    r.onerror = () => no(r.error);
    r.readAsDataURL(b);
  }, 'image/png'));
}

/** An SVG drawn at w × h CSS px (× scale): the art's own pictures, never redrawn by CSS. */
export async function svgCanvas(svg: string, w: number, h: number, scale: number): Promise<HTMLCanvasElement> {
  const W = Math.max(1, Math.round(w * scale)), H = Math.max(1, Math.round(h * scale));
  const src = svg.replace(/<svg\b([^>]*)>/, (m, a: string) => {
    let at = a.replace(/\s(width|height)="[^"]*"/g, '');
    if (!/xmlns=/.test(at)) at += ' xmlns="http://www.w3.org/2000/svg"';
    return `<svg${at} width="${W}" height="${H}" preserveAspectRatio="none">`;
  });
  const im = new Image();
  im.src = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(src)}`;
  await im.decode();
  const c = document.createElement('canvas');
  c.width = W; c.height = H;
  c.getContext('2d')!.drawImage(im, 0, 0, W, H);
  return c;
}
/** A canvas w × h CSS px (× scale) drawn by `f` in CSS px. */
export function drawCanvas(w: number, h: number, scale: number, f: (g: CanvasRenderingContext2D) => void): HTMLCanvasElement {
  const c = document.createElement('canvas');
  c.width = Math.max(1, Math.round(w * scale)); c.height = Math.max(1, Math.round(h * scale));
  const g = c.getContext('2d')!;
  g.scale(c.width / w, c.height / h);
  f(g);
  return c;
}

// ---------- the scene
/** A layer: 0 a picture, 1 a solid colour (`c`, #aarrggbb), 2 a number drawn from a strip of glyphs (picture `i`:
 *  '0'…'9' then '+' side by side, each `gw` CSS px wide, as tall as the layer; `al` 0 start, 1 centre, 2 end; `pre` 1 shows a '+', which advances by `pw` CSS px when given, its own width as in text). Light drawn by the
 *  phone itself (no picture to make or hand over, sharp at any size): 3 a radial gradient filling the box (centre
 *  `cx, cy` and radii `rx, ry` as fractions of the box: an ellipse; `st` stops [offset, #aarrggbb]), 4 a linear one
 *  (`an` its CSS angle in degrees, 0 upwards, 90 to the right, over the CSS gradient line; `st`), 5 rays from the
 *  box's centre (a wedge `wd` degrees wide every `sp` degrees, the first centred on 12 o'clock, in colour `c`, faded
 *  by `st` [offset, #aarrggbb] whose alpha only counts, over a radius of half the box's diagonal).
 *  Box `x, y, w, h` in CSS px of its parent (the screen for none), pivot `ox, oy` as fractions of the box, `op` its
 *  opacity at rest. */
export interface NLayer {
  k: 0 | 1 | 2 | 3 | 4 | 5; i?: number; c?: string; gw?: number; pw?: number; al?: number; pre?: number; v?: number;
  st?: [number, string][]; cx?: number; cy?: number; rx?: number; ry?: number; an?: number; sp?: number; wd?: number;
  x: number; y: number; w: number; h: number; ox: number; oy: number; p: number; op: number;
  /** Masked: kept only where an earlier picture layer `mk` is (drawn at that layer's own place). */
  mk?: number;
}
/** A property's keyframes: p 0 x, 1 y (CSS px), 2 rotation (deg), 3 scale x, 4 scale y, 5 opacity, 6 a number's value;
 *  t offsets 0…1, v values, e each segment's easing (cubic bezier) or null for linear; c0 / c1: the first / last value is
 *  wherever the layer is when the move starts. */
export interface NTrack { p: number; t: number[]; v: number[]; e: (number[] | null)[]; c0?: 1; c1?: 1 }
/** A move on a layer: d ms, dl ms delay, it iterations (0 for ever), ae the easing over each iteration, fb shows its
 *  first frame during the delay. A move stops the earlier moves on its layer that touch the same properties; a move
 *  that ends keeps its last values. */
export interface NAnim { l: number; d: number; dl: number; it: number; ae: number[] | null; fb?: 1; tr: NTrack[] }
/** A cue: moves, events [ms, name], vibrations [ms, pattern], cues started later [ms, cue, jitter ms, group], taps
 *  turned on / off [ms, region, 0|1]; `cx` stops the waiting timers of these groups, `fin` first ends every move that
 *  has an end (skips to it). */
export interface NCue { n: string; a: NAnim[]; ev: [number, string][]; hp: [number, number[]][]; go: [number, string, number, string][]; rg: [number, number, 0 | 1][]; cx: string[]; fin?: 1 }
/** A tap region (CSS px of the screen, null for anywhere): each tap plays the next cue of `seq` (the last again with
 *  `rep`) and sends `ev` with the tap count. The topmost region turned on that holds the tap takes it. */
export interface NRegion { r: number[] | null; on: 0 | 1; seq: string[]; ev: string; rep?: 1 }
export interface SceneData { w: number; h: number; layers: NLayer[]; cues: NCue[]; regions: NRegion[]; start: string; back: string }

const EASE: Record<string, number[] | null> = {
  linear: null, ease: [0.25, 0.1, 0.25, 1], 'ease-in': [0.42, 0, 1, 1], 'ease-out': [0, 0, 0.58, 1], 'ease-in-out': [0.42, 0, 0.58, 1],
};
export function easeOf(e?: string | null): number[] | null {
  if (!e) return null;
  if (e in EASE) return EASE[e];
  const m = /cubic-bezier\(([^)]+)\)/.exec(e);
  const v = m?.[1].split(',').map(Number);
  return v && v.length === 4 && v.every((x) => isFinite(x)) ? v : null;
}

/** x, y, rotation, scale x, scale y of a CSS transform (translate → rotate → scale, the only order our moves use). */
type Pose = [number, number, number, number, number];
const num = (s: string, size: number) => {
  const v = parseFloat(s);
  if (!isFinite(v)) return 0;
  if (s.endsWith('%')) return (v / 100) * size;
  if (s.endsWith('turn')) return v * 360;
  if (s.endsWith('rad')) return (v * 180) / Math.PI;
  return v;
};
function parseTransform(s: string, w: number, h: number): Pose {
  const o: Pose = [0, 0, 0, 1, 1];
  if (!s || s === 'none') return o;
  const re = /(\w+)\(([^)]*)\)/g;
  let m: RegExpExecArray | null;
  while ((m = re.exec(s))) {
    const a = m[2].split(/[\s,]+/).filter(Boolean);
    switch (m[1]) {
      case 'translate': o[0] += num(a[0] ?? '0', w); o[1] += num(a[1] ?? '0', h); break;
      case 'translateX': o[0] += num(a[0], w); break;
      case 'translateY': o[1] += num(a[0], h); break;
      case 'rotate': o[2] += num(a[0], 0); break;
      case 'scale': o[3] *= parseFloat(a[0]); o[4] *= parseFloat(a[1] ?? a[0]); break;
      case 'scaleX': o[3] *= parseFloat(a[0]); break;
      case 'scaleY': o[4] *= parseFloat(a[0]); break;
      default: break;
    }
  }
  return o;
}

type KF = Keyframe & { translate?: string; rotate?: string; scale?: string };
/** WAAPI keyframes → tracks, for a layer of w × h CSS px. Offsets left out are spread evenly, as the browser does. */
export function tracksOf(kfs: KF[], w: number, h: number): NTrack[] {
  const n = kfs.length;
  const off = kfs.map((k) => (typeof k.offset === 'number' ? k.offset : null));
  if (off[0] === null) off[0] = n > 1 ? 0 : 1;
  if (off[n - 1] === null) off[n - 1] = 1;
  for (let i = 1; i < n - 1; i++) if (off[i] === null) {
    let j = i; while (off[j] === null) j++;
    const a = off[i - 1]!, b = off[j]!;
    for (let k = i; k < j; k++) off[k] = a + ((b - a) * (k - i + 1)) / (j - i + 1);
  }
  const vals: (number | undefined)[][] = kfs.map(() => new Array(7).fill(undefined));
  kfs.forEach((k, i) => {
    const v = vals[i];
    if (k.transform !== undefined) { const p = parseTransform(String(k.transform), w, h); for (let j = 0; j < 5; j++) v[j] = p[j]; }
    if (k.translate !== undefined) { const a = String(k.translate).split(/\s+/); v[0] = num(a[0] ?? '0', w); v[1] = num(a[1] ?? '0', h); }
    if (k.rotate !== undefined) v[2] = num(String(k.rotate), 0);
    if (k.scale !== undefined) { const a = String(k.scale).split(/\s+/).map(Number); v[3] = a[0]; v[4] = a[1] ?? a[0]; }
    if (k.opacity !== undefined) v[5] = Number(k.opacity);
  });
  const out: NTrack[] = [];
  for (let p = 0; p < 6; p++) {
    const idx = vals.map((v, i) => (v[p] !== undefined ? i : -1)).filter((i) => i >= 0);
    if (!idx.length) continue;
    const tr: NTrack = { p, t: idx.map((i) => off[i]!), v: idx.map((i) => vals[i][p]!), e: idx.map((i) => easeOf(kfs[i].easing as string)) };
    if (tr.t[0] > 0) tr.c0 = 1;
    if (tr.t[tr.t.length - 1] < 1) tr.c1 = 1;
    out.push(tr);
  }
  return out;
}

/** A stand-in element handed to the motion helpers (juice.ts): what they would animate is recorded on the cue being
 *  built, at the time the builder is at. */
export interface Rec { readonly layer: number; animate(k: Keyframe[] | PropertyIndexedKeyframes | null, o?: number | KeyframeAnimationOptions): Animation }

const FAKE = { finished: Promise.resolve(), cancel() {}, finish() {}, play() {}, pause() {}, addEventListener() {}, effect: null } as unknown as Animation;

export class Scene {
  readonly data: SceneData;
  /** Pictures only this scene uses (forgotten when it ends). */
  readonly own: number[] = [];
  private cur: NCue | null = null;
  private t = 0;
  /** The screen it was made for: a moment never starts over another one (see `play`). */
  readonly route = location.hash;
  constructor(w: number, h: number) { this.data = { w, h, layers: [], cues: [], regions: [], start: 'in', back: '' }; }

  layer(o: Partial<NLayer> & { x: number; y: number; w: number; h: number }): number {
    this.data.layers.push({ k: 0, ox: 0.5, oy: 0.5, p: -1, op: 1, ...o });
    return this.data.layers.length - 1;
  }
  box(l: number) { return this.data.layers[l]; }
  /** A tap region; returns its index. */
  region(r: number[] | null, seq: string[], ev: string, on = true, rep = false): number {
    this.data.regions.push({ r, on: on ? 1 : 0, seq, ev, ...(rep ? { rep: 1 as const } : {}) });
    return this.data.regions.length - 1;
  }
  /** Builds a cue: `f` runs with the clock at 0; `at()` moves it. */
  cue(n: string, f: (c: this) => void, o: { cancel?: string[]; fin?: boolean } = {}): this {
    const c: NCue = { n, a: [], ev: [], hp: [], go: [], rg: [], cx: o.cancel ?? [], ...(o.fin ? { fin: 1 as const } : {}) };
    const old = this.data.cues.findIndex((x) => x.n === n);
    if (old >= 0) this.data.cues[old] = c; else this.data.cues.push(c);
    const was = this.cur, wt = this.t;
    this.cur = c; this.t = 0;
    try { f(this); } finally { this.cur = was; this.t = wt; }
    return this;
  }
  /** The cue named `n` as built (to send one built after the scene began, `Played.cue(n, scene.cueData(n))`). */
  cueData(n: string): NCue | undefined { return this.data.cues.find((x) => x.n === n); }
  /** Runs `f` with the cue's clock at `ms` (moves recorded inside start then). */
  at(ms: number, f: () => void) { const was = this.t; this.t = was + ms; try { f(); } finally { this.t = was; } }
  ev(ms: number, n: string) { this.cur!.ev.push([this.t + ms, n]); }
  hap(ms: number, p: number[]) { this.cur!.hp.push([this.t + ms, p]); }
  go(ms: number, cue: string, jitter = 0, group = '') { this.cur!.go.push([this.t + ms, cue, jitter, group]); }
  tap(ms: number, region: number, on: boolean) { this.cur!.rg.push([this.t + ms, region, on ? 1 : 0]); }
  /** A move on layer `l` from WAAPI keyframes. */
  anim(l: number, kfs: KF[], o: { d: number; dl?: number; it?: number; easing?: string; fill?: string }) {
    const L = this.data.layers[l];
    const tr = tracksOf(kfs, L.w, L.h);
    if (!tr.length) return;
    const a: NAnim = { l, d: Math.max(1, Math.round(o.d)), dl: Math.round(this.t + (o.dl ?? 0)), it: o.it ?? 1, ae: easeOf(o.easing), tr };
    if (o.fill === 'both' || o.fill === 'backwards') a.fb = 1;
    this.cur!.a.push(a);
  }
  /** A number counted from `from` to `to` over `ms` (eased out). */
  count(l: number, from: number, to: number, ms: number, dl = 0) {
    this.cur!.a.push({ l, d: ms, dl: Math.round(this.t + dl), it: 1, ae: [0.22, 0.61, 0.36, 1], fb: 1, tr: [{ p: 6, t: [0, 1], v: [from, to], e: [null, null] }] });
  }
  /** Sets values at once (a move of 1 ms). */
  set(l: number, v: { x?: number; y?: number; r?: number; sx?: number; sy?: number; op?: number }, dl = 0) {
    const tr: NTrack[] = [];
    const add = (p: number, x?: number) => { if (x !== undefined) tr.push({ p, t: [0, 1], v: [x, x], e: [null, null] }); };
    add(0, v.x); add(1, v.y); add(2, v.r); add(3, v.sx); add(4, v.sy); add(5, v.op);
    if (tr.length) this.cur!.a.push({ l, d: 1, dl: Math.round(this.t + dl), it: 1, ae: null, tr });
  }
  /** The stand-in element for layer `l` (juice.ts helpers record onto the cue being built). */
  rec(l: number): Rec & Element {
    const self = this;
    const r = {
      layer: l,
      animate(k: Keyframe[] | PropertyIndexedKeyframes | null, o?: number | KeyframeAnimationOptions) {
        const kfs = (Array.isArray(k) ? k : []) as KF[];
        const opt = typeof o === 'number' ? { duration: o } : (o ?? {});
        const it = opt.iterations === Infinity ? 0 : Math.max(1, Math.round(opt.iterations ?? 1));
        self.anim(l, kfs, { d: Number(opt.duration) || 1, dl: opt.delay ?? 0, it, easing: opt.easing, fill: opt.fill });
        return FAKE;
      },
    };
    return r as unknown as Rec & Element;
  }
}

export interface Played {
  /** Starts a cue now; `def` sends a cue built after the scene began (one that needs what is known only then, such as
   *  where a card sits once the page behind is laid out), replacing any cue of that name. */
  cue(n: string, def?: NCue): void;
  /** Fades out and resolves once gone. */
  end(ms?: number): Promise<void>;
}

let nextScene = 1;
/** Scenes on screen now. */
let playing = 0;
let lastBigGone = -Infinity;
/** The next scene goes on the same moment (the next card won): it is not a second moment back to back. */
export function chained() { chainNext = true; }
let chainNext = false;
export const momentsPlaying = () => playing;
/** Plays a scene; `on` gets its events. Resolves once the phone has it (rejects when it cannot: play the web one). */
export async function play(s: Scene, on: (e: MomentEvent) => void): Promise<Played> {
  // Left the screen while its pictures were being made (a tab switch, back): it is not played over the new screen.
  // Every scene's caller treats a refused play as nothing shown and puts its characters and sparks away.
  if (location.hash !== s.route) { forget(s.own); throw new Error('moment: screen left'); }
  listen();
  const id = nextScene++;
  let gone!: () => void;
  const isGone = new Promise<void>((r) => { gone = r; });
  handlers.set(id, (e) => {
    if (e.n === 'gone') { handlers.delete(id); hold(s.own, -1); forget(s.own); gone(); return; }
    on(e);
  });
  hold(s.own, 1);
  void call('stat', undefined as never).catch(() => {}); // the meter starts again with this moment
  void isGone.then(judge);
  try { await call('play', { id, scene: JSON.stringify(s.data) }); } catch (e) { handlers.delete(id); hold(s.own, -1); forget(s.own); throw e; }
  // While it plays, the screens' own characters (on the Stage, above every screen) step off (base.ts `kit-moment`):
  // one stood at the bottom of the chest moment, the Goals screen's, under the moment's own (Marwan 2026-12-05).
  playing++; window.dispatchEvent(new CustomEvent('kit-moment', { detail: playing }));
  // Never two full-screen moments back to back (owner 2026-12-22): a moment the user closes (one with a tap region)
  // that starts within 1.2 s of the last one closing is reported (the QA rig reads it in the phone's log).
  const big = s.data.regions.length > 0;
  const chain = chainNext; chainNext = false;
  if (big && !chain && performance.now() - lastBigGone < 1200) console.warn(`[moment] back to back: ${Math.round(performance.now() - lastBigGone)} ms after the last (${s.route})`);
  void isGone.then(() => { playing = Math.max(0, playing - 1); if (big) lastBigGone = performance.now(); window.dispatchEvent(new CustomEvent('kit-moment', { detail: playing })); });
  let ended = false;
  return {
    cue(n, def) { if (!ended) void call('cue', { id, n, ...(def ? { def: JSON.stringify(def) } : {}) }).catch(() => {}); },
    end(ms = 260) {
      if (!ended) {
        ended = true;
        void call('end', { id, ms }).catch(() => gone());
        // Never wait for ever on a phone that did not answer.
        setTimeout(gone, ms + 1500);
      }
      return isGone;
    },
  };
}

/** After each moment, the phone's own frames: where a quarter or more came late (over 20 ms apart, so a dropped frame
 *  at 60 Hz, two at 120 Hz), this phone's moments play light from the next one on (fewer sparks, still characters;
 *  `momentLight`, the same switch the web moments' long-task watch sets). Kept in the smoothness meter too. */
function judge() {
  void (call('stat', undefined as never) as Promise<{ frames: number; slow: number; worst: number; ms: number }>).then((st) => {
    if (!st || st.frames < 45) return;
    void import('../fps').then((m) => m.fpsAdd('Native · moment', st)).catch(() => {});
    if (st.slow / st.frames >= 0.25) try { localStorage.setItem('momentLight', '1'); } catch { /* storage blocked */ }
  }).catch(() => {});
}

/** A CSS colour as #aarrggbb (a solid layer's colour). */
export function argb(c: string, a = 1): string {
  const m = alpha(c, 1).match(/[\d.]+/g)?.map(Number) ?? [0, 0, 0];
  const h = (n: number) => Math.round(Math.max(0, Math.min(255, n))).toString(16).padStart(2, '0');
  return `#${h(a * 255)}${h(m[0])}${h(m[1])}${h(m[2])}`;
}
/** #rrggbb / rgb() / hsl() with an alpha, as a canvas colour. */
export function alpha(c: string, a: number): string {
  const g = document.createElement('canvas').getContext('2d')!;
  g.fillStyle = '#000'; g.fillStyle = c;
  const v = String(g.fillStyle);
  if (v.startsWith('#')) {
    const r = parseInt(v.slice(1, 3), 16), gg = parseInt(v.slice(3, 5), 16), b = parseInt(v.slice(5, 7), 16);
    return `rgba(${r},${gg},${b},${a})`;
  }
  if (!v.startsWith('rgb')) {
    // color(srgb …), oklab(…) and other forms: the colour as painted.
    g.canvas.width = g.canvas.height = 1;
    g.fillStyle = v; g.fillRect(0, 0, 1, 1);
    const d = g.getImageData(0, 0, 1, 1).data;
    return `rgba(${d[0]},${d[1]},${d[2]},${a})`;
  }
  const m = v.match(/[\d.]+/g)?.map(Number) ?? [0, 0, 0];
  return `rgba(${m[0]},${m[1]},${m[2]},${a})`;
}
