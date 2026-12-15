// The Learn path's people played by the phone (going native, phase 2; owner 2026-12-02: "everything else transition
// it"). The page's own player (folkPlay.ts) still decides every move, but draws each person into a recorder (rec.ts) a
// couple of seconds ahead; the frames go to the phone (StageRemote), which paints them on its own clock, easing between
// them, at the person's place in the page: it reads the page's scroll itself every frame, so the people move with the
// path exactly, a fling included, and a busy page never makes them stutter.
//
// The phone's layer lies over everything, so the page tells it where it may draw: between the path's top bar and its
// Continue button (the tab bar is the phone's own and lies above it). Whenever something else covers a person (a
// sheet, a dialog, a toast), the phone leaves them and the page shows that moment's frame on its own canvas instead.
import { call, dpr, stageOn } from './stage';
import { replay } from './replay';
import { inWorker, onRemote } from '../ui/stageHost';
import type { Img, Out } from '../ui/folkPlay';

interface Reg {
  cv: HTMLCanvasElement | HTMLElement; w: number; h: number; shown: boolean; phone: boolean; got: { t0: number; dt: number; f: Float32Array }[]; sent: string;
  /** A living picture (livingNative.ts): told when the phone takes it over or gives it back. */
  living?: (phone: boolean) => void;
}
const regs = new Map<number, Reg>();
const imgs = new Map<number, CanvasImageSource>();
let chain: Promise<unknown> = Promise.resolve();
let tick = 0, hooked = false, band = '';

/** Whether the path's people are played by the phone here (the native stage, the page's own player). */
export const remoteFolkOk = () => stageOn() && !inWorker;

/** A person (player id) the phone will play, drawn on a `w` × `h` canvas; `cv` is their place on the page. */
export function addRemote(id: number, cv: HTMLCanvasElement, w: number, h: number) {
  hook();
  cv.width = w; cv.height = h;
  regs.set(id, { cv, w, h, shown: false, phone: false, got: [], sent: '' });
  send(() => call('remote', { id, w, h }));
}
export function dropRemote(id: number) {
  if (!regs.delete(id)) return;
  send(() => call('remoteDrop', { id }));
}
/** A living picture (livingNative.ts) the phone plays at `el`'s place; `turn` hears who shows it. */
export function addLiving(id: number, el: HTMLElement, turn: (phone: boolean) => void) {
  hook();
  regs.set(id, { cv: el, w: 200, h: 200, shown: false, phone: false, got: [], sent: '', living: turn });
}
/** Whether a living picture is on screen and alive. */
export function livingShown(id: number, on: boolean) {
  const r = regs.get(id);
  if (!r || r.shown === on) return;
  r.shown = on;
  look();
  if (!tick && regs.size) tick = window.setInterval(look, 1000);
}
/** Which people are on screen and not in skipped content (pathFolk.ts `say`). */
export function remoteShown(ids: Set<number>) {
  for (const [id, r] of regs) if (!r.living) r.shown = ids.has(id);
  look();
  if (!tick && regs.size) tick = window.setInterval(look, 1000);
}

function hook() {
  if (hooked) return;
  hooked = true;
  onRemote(out);
  addEventListener('resize', look);
  // A sheet or dialog opening, a toast: looked at again at once.
  const mo = new MutationObserver(() => look());
  mo.observe(document.documentElement, { subtree: true, attributes: true, attributeFilter: ['open'] });
  mo.observe(document.body, { childList: true });
  // The page above them changed size (a unit laid out for the first time as it comes near, the path built further):
  // their places in the page moved, so the phone is told before the next frame (Marwan 2026-12-02: pictures and
  // people jumped while scrolling, held at their old places for up to a second).
  new ResizeObserver(() => { if (regs.size) look(); }).observe(document.body);
  // And a few times a second while the page scrolls (a change of size the observer does not see: one unit growing
  // while another shrinks).
  let soon = 0;
  addEventListener('scroll', () => { if (!soon && regs.size) soon = window.setTimeout(() => { soon = 0; look(); }, 150); }, { passive: true });
}

/** Whether `hit` (what lies at a person's place) is a layer over them: a dialog, or anything fixed or sticky between
 *  it and what holds them. Their neighbours on the path (a step, the user's own character) are not. */
function covers(hit: Element, cv: Element): boolean {
  for (let e: Element | null = hit; e && !e.contains(cv); e = e.parentElement) {
    if (e.tagName === 'DIALOG') return true;
    const p = getComputedStyle(e).position;
    if (p === 'fixed' || p === 'sticky') return true;
  }
  return false;
}

/** Messages keep their order (a picture is always on the phone before the frames that use it). */
function send(f: () => unknown) { chain = chain.then(f).catch(() => {}); }

function out(o: Out) {
  if (o.t === 'img') {
    imgs.set(o.i, o.img as CanvasImageSource);
    send(async () => call('remoteImg', { i: o.i, d: await png(o.img) }));
  } else if (o.t === 'rec') {
    const r = regs.get(o.id);
    if (!r) return;
    // Kept here too (the last few seconds), for the page to show when the phone cannot.
    if (o.from) r.got = r.got.filter((g) => g.t0 < o.t0);
    o.frames.forEach((f, j) => r.got.push({ t0: o.t0 + j * o.dt, dt: o.dt, f: f.ops }));
    const now = performance.now();
    while (r.got.length > 2 && r.got[1].t0 < now - 500) r.got.shift();
    if (!r.phone && r.shown) paint(r, now);
    const data = b64(new Blob([encode(o.frames) as BlobPart]));
    send(async () => { const d = await data; call('remoteFrames', { id: o.id, t0: o.t0, dt: o.dt, from: o.from, still: o.still, pnow: performance.now(), data: d }); });
  }
}

/** A picture as PNG base64, drawn off the page's thread where the browser can. */
async function png(img: Img): Promise<string> {
  const c = new OffscreenCanvas(img.width, img.height);
  c.getContext('2d')!.drawImage(img as CanvasImageSource, 0, 0);
  return b64(await c.convertToBlob({ type: 'image/png' }));
}
/** Base64 by the browser's own reader (not a string built up here, which was the page's biggest cost in this file). */
function b64(b: Blob): Promise<string> {
  return new Promise((ok) => {
    const r = new FileReader();
    r.onload = () => { const u = String(r.result); ok(u.slice(u.indexOf(',') + 1)); };
    r.onerror = () => ok('');
    r.readAsDataURL(b);
  });
}

/** Frames as one run of little-endian floats: per frame its length, its kind (rec.ts `sig`, 24 bits) and 0 + the whole
 *  list, or 1 + the changes from the frame before (index, value) when it is the same kind and that is shorter. */
let buf = new Float32Array(4096);
function encode(frames: { ops: Float32Array; sig: number }[]): Float32Array {
  let n0 = 0;
  const need = (k: number) => { if (n0 + k > buf.length) { const b = new Float32Array(Math.max(buf.length * 2, n0 + k)); b.set(buf.subarray(0, n0)); buf = b; } };
  const out = { push(...v: number[]) { need(v.length); for (const x of v) buf[n0++] = x; } };
  let prev: { ops: Float32Array; sig: number } | null = null;
  for (const f of frames) {
    const n = f.ops.length, sig = f.sig & 0xffffff;
    out.push(n, sig);
    if (prev && (prev.sig & 0xffffff) === sig && prev.ops.length === n) {
      // The changes, written after a place kept for their count; given up for the whole list when no shorter.
      need(2 + 2 * n);
      const at = n0 + 1;
      let m = 0, k = at + 1;
      for (let i = 0; i < n && m * 2 < n; i++) if (f.ops[i] !== prev.ops[i]) { buf[k++] = i; buf[k++] = f.ops[i]; m++; }
      if (m * 2 < n) { buf[n0] = 1; buf[at] = m; n0 = k; prev = f; continue; }
    }
    out.push(0);
    need(n); buf.set(f.ops, n0); n0 += n;
    prev = f;
  }
  return buf.slice(0, n0);
}

/** The frame kept for `now` on the page's canvas (or nothing). */
function paint(r: Reg, now: number) {
  if (!(r.cv instanceof HTMLCanvasElement)) return;
  const g = r.cv.getContext('2d');
  if (!g) return;
  g.setTransform(1, 0, 0, 1, 0, 0);
  g.clearRect(0, 0, r.w, r.h);
  let f: Float32Array | null = null;
  for (const x of r.got) { if (x.t0 <= now || !f) f = x.f; else break; }
  if (f) replay(g, f, imgs);
}

/** Where the phone may draw on this screen: under the path's top bar, above its Continue button and the tab bar. */
function bandNow(): [number, number] {
  let top = 0, bot = innerHeight;
  const t = document.querySelector('.lp-top')?.getBoundingClientRect();
  if (t && t.height) top = Math.max(0, t.bottom);
  for (const s of ['.lp-dock', 'nav.tabbar']) {
    for (const el of document.querySelectorAll(s)) {
      const r = el.getBoundingClientRect();
      if (r.height && r.top > innerHeight / 2 && !el.closest('.screen-kept, .screen-warm')) bot = Math.min(bot, r.top);
    }
  }
  return [top, bot];
}

/** Each person on screen: their place on the page (CSS px from the page's top left, scroll included), and whether
 *  anything lies over them (the page shows them then). The phone is told only what changed. */
function look() {
  if (!regs.size) { clearInterval(tick); tick = 0; return; }
  if (document.hidden) return; // the app in the background: nothing to place (AYAH-STUDIO-1T); looked at again on return
  const [top, bot] = bandNow();
  const b = `${Math.round(top)},${Math.round(bot)}`;
  if (b !== band) { band = b; call('remoteBand', { top, bottom: bot, dpr: dpr() }); }
  const now = performance.now();
  for (const [id, r] of regs) {
    if (!r.cv.isConnected) { dropRemote(id); continue; }
    let phone = r.shown;
    let k = 'off';
    if (phone) {
      const q = r.cv.getBoundingClientRect();
      // What lies over the person, looked for inside the band (above or below it the phone cuts them anyway).
      const cy = Math.min(bot - 2, Math.max(top + 2, q.top + q.height * 0.6)), cx = q.left + q.width / 2;
      if (q.bottom > top && q.top < bot) {
        const at = document.elementFromPoint(cx, cy);
        if (at && at !== r.cv && !r.cv.parentElement?.contains(at) && !at.contains(r.cv) && covers(at, r.cv)) phone = false;
      }
      k = `${phone ? 1 : 0}|${Math.round((q.left + scrollX) * 4)}|${Math.round((q.top + scrollY) * 4)}|${Math.round(q.width * 4)}`;
      if (k !== r.sent) {
        r.sent = k;
        call('remotePlace', { id, on: phone, x: q.left + scrollX, y: q.top + scrollY, w: q.width, h: q.height });
      }
    } else if (r.sent !== k) { r.sent = k; call('remotePlace', { id, on: false }); }
    if (phone !== r.phone) {
      r.phone = phone;
      if (r.living) r.living(phone);
      else if (phone) { const g = (r.cv as HTMLCanvasElement).getContext('2d'); g?.clearRect(0, 0, r.w, r.h); } else if (r.shown) paint(r, now);
    }
  }
}
