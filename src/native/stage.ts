// The native stage (owner 2026-12-01: "can't we make the animations and characters native?"; 2026-12-02: the iPhone too,
// "so it can be drawn on home processor"): a see-through view over the page (StageView.java / StageView.swift) that
// draws the characters and the streak flame itself, on the phone's own processor and graphics chip, where the page has
// left an empty place for them. Taps go through it to the page. The page keeps every word, button and language; only
// the moving pictures are drawn natively. Off in Device check (to compare); on the web the page draws them as before.
import { registerPlugin, type PluginListenerHandle } from '@capacitor/core';
import { hasPlugin } from '../native';
import { feature } from '../features';

/** A place on the page, in CSS pixels from the top left of the page's window. */
export interface Rect { x: number; y: number; w: number; h: number }

export interface StagePlugin {
  /** Forgets everything on the stage (a new page: what the last one asked for is gone). */
  clear(o: Record<string, never>): Promise<void>;
  /** A character: its rig (bendy.ts BendyRig, colours as #aarrggbb), how it moves (FEELS: k, damp, bend, arms, head),
   *  what it holds; its parts arrive later (`parts`), it shows once placed (`show`). */
  actor(o: { id: number; scope: string; bold: boolean; hold: string; phase: number; feel: number[]; rig: Record<string, unknown> }): Promise<void>;
  /** Pictures for every character of one look and size (`scope`), by key (PNG as base64; plain parts, eyes, the
   *  waving arm, a feeling's small drawings). */
  parts(o: { scope: string; list: { key: string; part: unknown }[] }): Promise<void>;
  /** A move as numbers (stageActor.ts `trackOf`: 60 frames a second, TRACK_F fields each), kept by key for that scope. */
  track(o: { scope: string; key: string; n: number; faces: string[]; data: number[] }): Promise<void>;
  /** Puts the character in its place and fades it in, sliding `dx` CSS pixels to it after `delay` ms over `ms`. */
  show(o: { id: number; rect: Rect; dpr: number; dx: number; delay: number; ms: number; clip?: Rect; doc?: boolean; vclip?: Rect }): Promise<void>;
  /** Its place moved; `clip`: where it may draw (its scrolling box, above the bars), none for anywhere. */
  move(o: { id: number; rect: Rect; dpr: number; clip?: Rect; doc?: boolean; vclip?: Rect; /** glide there over ms */ ms?: number }): Promise<void>;
  /** Drawn or not, kept either way (stageAuto.ts: while its page scrolls, under a sheet, off screen). */
  see(o: { id: number; on: boolean }): Promise<void>;
  /** Slides `dx` and fades out over `ms`, then forgets the character. */
  hide(o: { id: number; dx: number; ms: number }): Promise<void>;
  /** A move: play (key: a track), face (key, ms), stop. */
  act(o: { id: number; a: string; [k: string]: unknown }): Promise<void>;
  /** The streak moment's flame (streakMoment.ts): its place, colours and whether it has a face. */
  flame(o: { id: number; rect: Rect; dpr: number; look: Record<string, string>; grey: string; greyIn: string; face: boolean }): Promise<void>;
  /** Moves the flame's clock to `t` ms (a tap skips to the end). */
  flameAt(o: { id: number; t: number }): Promise<void>;
  /** Fades the flame out over `ms` and forgets it. */
  flameOff(o: { id: number; ms: number }): Promise<void>;
  /** The reward moments' particles over this box (sparks.ts), colours as #aarrggbb. */
  sparks(o: { id: number; rect: Rect; dpr: number; lite: boolean; colors: string[] }): Promise<void>;
  /** A burst (x, y in CSS px inside the box), motes on / off, or off (fading over `ms`). */
  sparksDo(o: { id: number; a: 'burst' | 'motes' | 'off'; x?: number; y?: number; n?: number; power?: number; on?: boolean; ms?: number }): Promise<void>;
  /** The claimed Light flying into the counter (celebrate.ts flyLight), CSS pixels of the page, colours #aarrggbb. */
  fly(o: { x0: number; y0: number; x1: number; y1: number; n: number; dpr: number; core: string; mid: string; edge: string }): Promise<void>;
  /** The native tab bar (shellBar.ts): the bar without its buttons (`bg`, w × h CSS px) and its buttons all off / all
   *  on (`off`, `on`: w × (h + top), the bar starting `top` below their top), PNG base64; each button's place from the
   *  bar's top left (`y` above it by `top`), cut out of them. Replaces what was there. */
  bar(o: { bg: string; off: string; on: string; top: number; w: number; h: number; y: number; dpr: number; rtl: boolean; reduce: boolean; items: { x: number; y: number; w: number; h: number; hy: number; label: string }[] }): Promise<void>;
  /** Which button is on, whether the bar is put away (it slides), whether the new one hops. */
  barState(o: { active: number; hidden: boolean; hop: boolean }): Promise<void>;
  /** The page's own bar shows again (something over it, another screen): the phone's goes. */
  barOff(o: Record<string, never>): Promise<void>;
  /** Whether the bar really draws (Android; QA run 140), and what lies over its band. */
  barCheck(o: Record<string, never>): Promise<{ attached: boolean; made: boolean; vis?: number; z?: number; alpha?: number; drawn?: boolean; away?: boolean; w?: number; h?: number;
    /** the band's top and height (px of the page's view), how far slid away as last drawn, draws so far and ms since the
     *  last, its pictures ("bg WxH ink | off n/5 | on n/5 of 5"), the button a touch at each button's middle reaches */
    top?: number; bh?: number; slide?: number; draws?: number; drawAgo?: number; pics?: string; hits?: string; over: string[] }>;
  addListener(e: 'barTap', f: (e: { i: number }) => void): Promise<PluginListenerHandle>;
  /** Keeps the live opening's pack (openingPack.ts). */
  saveOpening(o: { pack: string }): Promise<void>;
  /** The Learn path's people played by the phone (remoteFolk.ts, StageRemote): a person, its pictures and frames, where
   *  it may draw (CSS px of the viewport) and its place in the page (CSS px, scroll included). */
  remote(o: { id: number; w: number; h: number }): Promise<void>;
  remoteDrop(o: { id: number }): Promise<void>;
  remoteImg(o: { i: number; d: string }): Promise<void>;
  remoteFrames(o: { id: number; t0: number; dt: number; from?: boolean; still?: boolean; pnow: number; data: string }): Promise<void>;
  remoteBand(o: { top: number; bottom: number; dpr: number }): Promise<void>;
  remotePlace(o: { id: number; on: boolean; x?: number; y?: number; w?: number; h?: number }): Promise<void>;
  /** A living picture (livingNative.ts, StageLiving): its parts as JSON (`{parts: [{i, b, o, op, p, rd, a}]}`). */
  remoteLiving(o: { id: number; data: string }): Promise<void>;
  /** A costume played from its film (StageSuit.java, src/native/suit.ts): `src` its folder under the app's own files or a
   *  full path on the phone, `paper` its colour behind it, `t0` where in its film it starts. */
  suit(o: { id: number; src: string; rect: Rect; dpr: number; paper?: boolean; t0?: number; still?: boolean; doc?: boolean; clip?: Rect; on?: boolean }): Promise<{ ms: number; parts: number; points: number; seconds: number; opening: number; kb: number; mb: number }>;
  suitMove(o: { id: number; rect?: Rect; dpr: number; on?: boolean; still?: boolean; t0?: number }): Promise<void>;
  suitHide(o: { id: number }): Promise<void>;
  /** Its own work per frame since the last ask: frames drawn, average and slowest ms. */
  suitStat(o: { id: number }): Promise<{ frames?: number; avg?: number; worst?: number }>;
  /** The native frames since the last call (the smoothness meter). */
  stat(): Promise<{ frames: number; slow: number; worst: number; ms: number }>;
}

export const Stage = registerPlugin<StagePlugin>('Stage');

let ok: boolean | null = null;
/** Whether moments and characters are drawn natively here: the Android app with the Stage plugin, a phone that can
 *  draw the pictures in a worker, and not turned off in Device check. */
export function stageOn(): boolean {
  if (!feature('nativeAnim')) return false;
  if (ok === null) {
    ok = hasPlugin('Stage') && typeof OffscreenCanvas !== 'undefined' && 'convertToBlob' in OffscreenCanvas.prototype;
    // The dev server with a stand-in stage (bench/nstage.ts, scripts that set `__stage`): as if on the phone.
    if (import.meta.env.DEV && (globalThis as { __stage?: unknown }).__stage) ok = true;
    // A page rebuilt in place (AppActivity after the renderer died) starts with an empty stage.
    if (ok) call('clear', {});
  }
  return ok;
}

let ids = 0;
export const stageId = () => ++ids;

/** A call to the stage that never throws (the page goes on whatever Android says). */
export function call<K extends keyof StagePlugin>(k: K, o: Parameters<StagePlugin[K]>[0]) {
  const mock = (globalThis as { __stage?: (k: string, o: unknown) => void }).__stage; // bench/stage.html
  if (mock) { mock(k, o); return; }
  try { void (Stage[k] as (x: unknown) => Promise<unknown>)(o).catch(() => {}); } catch { /* no plugin */ }
}

/** A call whose answer matters (it rejects when the phone could not do it); the bench's stand-in answers at once. */
export function ask<K extends keyof StagePlugin>(k: K, o: Parameters<StagePlugin[K]>[0]): Promise<unknown> {
  const mock = (globalThis as { __stage?: (k: string, o: unknown) => void }).__stage;
  if (mock) { mock(k, o); return Promise.resolve(); }
  return (Stage[k] as (x: unknown) => Promise<unknown>)(o);
}
/** An event from the phone (the bench's stand-in keeps the handler in `__stageOn`). */
export function listen(e: 'barTap', f: (e: { i: number }) => void) {
  const g = globalThis as { __stage?: unknown; __stageOn?: Record<string, (e: unknown) => void> };
  if (g.__stage) { (g.__stageOn ??= {})[e] = f as (e: unknown) => void; return; }
  void Stage.addListener(e, f).catch(() => {});
}

/** Where an element is on the page, in CSS pixels. */
export function rectOf(el: Element): Rect {
  const r = el.getBoundingClientRect();
  return { x: r.left, y: r.top, w: r.width, h: r.height };
}
export const dpr = () => window.devicePixelRatio || 1;

/** A colour as #rrggbb or #aarrggbb (Android's own form), whatever CSS form figure.ts used. */
let colorCtx: OffscreenCanvasRenderingContext2D | null = null;
export function argb(c: string): string {
  colorCtx ??= new OffscreenCanvas(1, 1).getContext('2d', { willReadFrequently: true }) as OffscreenCanvasRenderingContext2D;
  colorCtx.fillStyle = '#000'; colorCtx.fillStyle = c;
  const v = String(colorCtx.fillStyle);
  if (v.startsWith('#')) return v;
  let m = v.match(/[\d.]+/g)?.map(Number) ?? [0, 0, 0, 1];
  if (!v.startsWith('rgb')) { // color(srgb 0-1 …), oklab(…) (color-mix on web views ≥ 111): as the canvas paints it
    colorCtx.clearRect(0, 0, 1, 1); colorCtx.fillRect(0, 0, 1, 1);
    const d = colorCtx.getImageData(0, 0, 1, 1).data;
    m = [d[0], d[1], d[2], d[3] / 255];
  }
  const hx = (n: number) => Math.round(n).toString(16).padStart(2, '0');
  return `#${hx((m[3] ?? 1) * 255)}${hx(m[0])}${hx(m[1])}${hx(m[2])}`;
}

