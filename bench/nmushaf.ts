// The native mushaf page turning played back in a browser, the way MushafView.java / MushafView (MushafPlugin.swift)
// play it: what the page hands the phone (src/native/mushafNative.ts, caught by `__mushaf`) is drawn on a canvas over
// the pages' window, and the finger is watched before the page sees it (window capture), claimed once a swipe is
// clearly sideways (the page then gets a pointercancel, as the phone sends it), followed, settled or sprung back, and
// the landing reported (`turn`). Same numbers as the phones: 10 CSS px to decide, 400 ms before a long press wins,
// 22 % of the width or a fling of 0.35 px/ms to turn, 140–300 ms to land, 220 ms to spring back.
//
// `__mushafPix(page)`: the page's paper + ink composited as the phone draws it at rest (for the pixel check).
// `__mushafLog`: every call and event. `__mushafFrames`: frame gaps while sheets moved.
import type { Arm } from '../src/native/mushafNative';

type J = Record<string, any>; // eslint-disable-line @typescript-eslint/no-explicit-any
interface Pic { bm: ImageBitmap; words: number[]; bas: number[]; w: number; h: number }
const log: unknown[] = [];
const frames: number[] = [];
Object.assign(globalThis, { __mushafLog: log, __mushafFrames: frames });

let arm: Arm | null = null;
let paper: { bm: ImageBitmap; m: number; w: number; h: number } | null = null;
let back = '#000';
let grain: { bm: ImageBitmap; sig: string } | null = null;
let grainSig = ''; // the tile held (or on its way) // light mode's paper grain: a tile repeated over each sheet
// The paper with the tile repeated over its sheet, made once per paper / tile, so a frame here draws one picture as
// before (the phone's GPU repeats the tile in the same pass).
let grainSheet: { c: OffscreenCanvas; of: unknown; by: unknown } | null = null;
function grained(): OffscreenCanvas {
  if (grainSheet && grainSheet.of === paper && grainSheet.by === grain) return grainSheet.c;
  const p = paper!, c = new OffscreenCanvas(p.bm.width, p.bm.height), x = c.getContext('2d')!, d = p.bm.width / (p.w + 2 * p.m), at = Math.round(p.m * d);
  x.drawImage(p.bm, 0, 0);
  const pat = x.createPattern(grain!.bm, 'repeat')!; pat.setTransform(new DOMMatrix([1, 0, 0, 1, at, at]));
  x.fillStyle = pat; x.fillRect(at, at, Math.round(p.w * d), Math.round(p.h * d));
  grainSheet = { c, of: paper, by: grain };
  return c;
}
const pics = new Map<number, Pic>();
let mode: 'idle' | 'watch' | 'drag' | 'settle' | 'hold' = 'idle';
let cur = 1, turn = 0, off = 0, holdAt = 0;
let anim: { from: number; to: number; t0: number; ms: number; target: number } | null = null;
let down: { x: number; y: number; t: number; id: number; own: boolean } | null = null;
let track = { x: 0, t: 0, vx: 0 };

const cv = document.createElement('canvas');
cv.style.cssText = 'position:fixed;pointer-events:none;z-index:2147483600;display:none';
cv.dataset.mushafMock = '';
document.body.append(cv);
const ctx = cv.getContext('2d')!;
const tmp = document.createElement('canvas');

const emit = (e: string, o: unknown) => { log.push(['event', e, o]); (globalThis as { __mushafOn?: Record<string, (x: unknown) => void> }).__mushafOn?.[e]?.(o); };
const css = (c: string) => { const a = parseInt(c.slice(1, 3), 16) / 255; return `rgba(${parseInt(c.slice(3, 5), 16)},${parseInt(c.slice(5, 7), 16)},${parseInt(c.slice(7, 9), 16)},${a})`; };
const bitmap = async (png: string) => createImageBitmap(await (await fetch(`data:image/png;base64,${png}`)).blob());
const valid = (p: number) => !!arm && p >= 1 && p <= arm.count;

// cubic-bezier(.22,.8,.24,1), as the page's own slide (mushaf.ts setStrip)
function bez(x1: number, y1: number, x2: number, y2: number) {
  const a = (t: number, p1: number, p2: number) => 3 * (1 - t) * (1 - t) * t * p1 + 3 * (1 - t) * t * t * p2 + t * t * t;
  return (x: number) => {
    let lo = 0, hi = 1;
    for (let i = 0; i < 22; i++) { const m = (lo + hi) / 2; if (a(m, x1, x2) < x) lo = m; else hi = m; }
    return a((lo + hi) / 2, y1, y2);
  };
}
const SLIDE = bez(0.22, 0.8, 0.24, 1);

(globalThis as { __mushaf?: (k: string, o: J) => unknown }).__mushaf = (k, o) => {
  log.push(['call', k, k === 'page' || k === 'paper' ? { ...o, png: o.png.length } : o]);
  if (k === 'arm') {
    arm = o as Arm;
    if (o.turn >= turn) {
      if (mode === 'hold' && o.page === cur && o.ready) hide();
      else if (mode === 'idle') cur = o.page;
    }
    for (const p of pics.keys()) if (!o.keep.includes(p) && Math.abs(p - cur) > 2) pics.delete(p);
    if (mode !== 'idle') kick(); else atRest();
  } else if (k === 'paper') {
    void bitmap(o.png).then((bm) => { paper = { bm, m: o.m, w: o.w, h: o.h }; back = o.back; atRest(); });
    if (o.grain) { grainSig = o.gsig; void bitmap(o.grain).then((bm) => { grain = { bm, sig: o.gsig }; atRest(); }); }
    else if (o.gsig === '') { grain = null; grainSig = ''; }
    // as the phone answers (MushafPlugin.paper): the tile is wanted and not held, so the page makes it and sends it
    return { need: !!o.gsig && o.gsig !== grainSig };
  } else if (k === 'page') {
    void bitmap(o.png).then((bm) => { pics.set(o.page, { bm, words: o.words, bas: o.bas, w: o.w, h: o.h }); if (mode !== 'idle') kick(); else atRest(); });
  } else if (k === 'off') { arm = null; hide(); pics.clear(); paper = null; grain = null; grainSig = ''; }
};

function show() {
  if (!arm) return;
  cv.style.display = 'block';
  // Whole device pixels, one canvas pixel per screen pixel (as the phone draws).
  const d = arm.dpr;
  cv.width = Math.round(arm.w * d); cv.height = Math.round(arm.h * d);
  cv.style.left = `${Math.round(arm.x * d) / d}px`; cv.style.top = `${Math.round(arm.y * d) / d}px`; cv.style.width = `${cv.width / d}px`; cv.style.height = `${cv.height / d}px`;
}
function hide() { mode = 'idle'; anim = null; off = 0; emit('moving', { on: false }); atRest(); }

// The reader at rest (step 3): the phone keeps drawing the page, with the page's own overlays (`holes`) left out.
const restOk = () => !!arm && arm.on && arm.rest && arm.ready && !!paper && pics.has(arm.page) && cur === arm.page && arm.turn >= turn;
function atRest() {
  if (mode !== 'idle' && mode !== 'watch') return;
  if (!restOk()) { cv.style.display = 'none'; return; }
  show();
  ctx.save();
  ctx.setTransform(arm!.dpr, 0, 0, arm!.dpr, 0, 0);
  ctx.beginPath(); ctx.rect(0, 0, arm!.w, arm!.h);
  const h = arm!.holes;
  for (let i = 0; i + 3 < h.length; i += 4) ctx.rect(h[i] - arm!.x, h[i + 1] - arm!.y, h[i + 2], h[i + 3]);
  ctx.clip('evenodd');
  draw();
  ctx.restore();
}
Object.assign(globalThis, { __mushafMockVis: (on: boolean) => { cv.style.visibility = on ? '' : 'hidden'; }, __mushafRest: () => cv.style.display === 'block' && (mode === 'idle' || mode === 'watch') });

let raf = 0, lastF = 0;
function kick() { raf ||= requestAnimationFrame(frame); }
function frame(now: number) {
  raf = 0;
  if (mode === 'idle' || !arm) return;
  if (lastF) frames.push(now - lastF);
  lastF = now;
  let more = mode === 'drag';
  if (anim) {
    const t = Math.min(1, (now - anim.t0) / anim.ms);
    off = anim.from + (anim.to - anim.from) * SLIDE(t);
    if (t >= 1) land(); else more = true;
  }
  if (mode === 'hold' && now - holdAt > 2500) { hide(); return; }
  draw();
  if (more || mode === 'hold') kick(); else lastF = 0;
}
function land() {
  if (!anim) return;
  const a = anim; anim = null;
  off = 0;
  if (a.target !== cur) { cur = a.target; mode = 'hold'; holdAt = performance.now(); }
  else hide();
}

/** The phone's frame: the gap colour, then each sheet that shows (paper, the page's marks, its ink). */
function draw() {
  if (!arm) return;
  const s = arm.dpr;
  ctx.setTransform(s, 0, 0, s, 0, 0);
  ctx.fillStyle = css(back);
  ctx.fillRect(0, 0, arm.w, arm.h);
  const W = arm.w + arm.gap;
  for (const q of [cur + 1, cur - 1, cur]) {
    if (!valid(q)) continue;
    const x = (cur - q) * W + off;
    if (x + arm.w + 24 <= 0 || x - 24 >= arm.w) continue;
    sheet(ctx, q, x, 0);
  }
}

function sheet(c: CanvasRenderingContext2D, q: number, x: number, y: number) {
  if (!arm) return;
  if (paper) c.drawImage(grain ? grained() : paper.bm, x - paper.m, y - paper.m, paper.w + 2 * paper.m, paper.h + 2 * paper.m);
  const p = pics.get(q);
  if (!p) {
    // A page whose picture is not here yet: the skeleton of 15 soft lines, as the page's own placeholder.
    c.fillStyle = css(arm.colors.skel);
    const lh = (arm.h - 36) / 15, hh = Math.max(10, (arm.h / 15) * 0.32);
    for (let i = 0; i < 15; i++) {
      const w = (arm.w - 44) * (i === 14 ? 0.58 : 1);
      c.beginPath(); c.roundRect(x + (arm.w - w) / 2, y + 18 + lh * (i + 0.5) - hh / 2, w, hh, hh / 2); c.fill();
    }
    return;
  }
  const pl = arm.play, sl = arm.sel, wd = p.words;
  if (sl) {
    c.fillStyle = css(arm.colors.sel);
    for (let i = 0; i < wd.length; i += 9) if (wd[i] === sl[0] && wd[i + 1] >= sl[1] && wd[i + 1] <= sl[2]) { c.beginPath(); c.roundRect(x + wd[i + 3] - 2, y + wd[i + 4] - 2, wd[i + 5] + 4, wd[i + 6] + 4, 6); c.fill(); }
  }
  let word: number[] | null = null;
  if (pl) {
    c.fillStyle = css(arm.colors.play);
    if (pl[1] === 0) { for (let i = 0; i < p.bas.length; i += 5) if (p.bas[i] === pl[0]) c.fillRect(x + p.bas[i + 1], y + p.bas[i + 2], p.bas[i + 3], p.bas[i + 4]); }
    else for (let i = 0; i < wd.length; i += 9) if (wd[i] === pl[0] && wd[i + 1] === pl[1]) {
      c.fillRect(x + wd[i + 3], y + wd[i + 4], wd[i + 5], wd[i + 6]);
      if (pl[2] && wd[i + 2] === pl[2]) word = [wd[i + 3], wd[i + 7], wd[i + 5], wd[i + 8]];
    }
  }
  if (!word) { c.drawImage(p.bm, x, y, p.w, p.h); return; }
  // The recited word in the accent colour: the ink without it, then its own ink tinted.
  c.save();
  c.beginPath(); c.rect(x - 1, y - 1, p.w + 2, p.h + 2); c.rect(x + word[0], y + word[1], word[2], word[3]); c.clip('evenodd');
  c.drawImage(p.bm, x, y, p.w, p.h);
  c.restore();
  const s = arm.dpr;
  tmp.width = Math.ceil(word[2] * s); tmp.height = Math.ceil(word[3] * s);
  const t = tmp.getContext('2d')!;
  t.globalCompositeOperation = 'copy';
  t.drawImage(p.bm, word[0] * s, word[1] * s, tmp.width, tmp.height, 0, 0, tmp.width, tmp.height);
  t.globalCompositeOperation = 'source-in';
  t.fillStyle = css(arm.colors.word); t.fillRect(0, 0, tmp.width, tmp.height);
  c.drawImage(tmp, x + word[0], y + word[1], tmp.width / s, tmp.height / s);
}

// ---------- the finger, before the page sees it
const TOL = 10, LONG = 400;
const inside = (x: number, y: number) => !!arm && x >= arm.x && x < arm.x + arm.w && y >= arm.y && y < arm.y + arm.h;
function cancelPage(e: PointerEvent) {
  const t = e.target as Element;
  t.dispatchEvent(new PointerEvent('pointercancel', { bubbles: true, pointerId: e.pointerId, isPrimary: true, clientX: e.clientX, clientY: e.clientY }));
}
addEventListener('pointerdown', (e) => {
  if (!e.isPrimary) { if (mode === 'watch') { mode = 'idle'; down = null; } return; }
  if ((mode === 'settle' || mode === 'hold') && arm) {
    // A swipe while a sheet still lands (or the page has not caught up): it lands at once and this finger is ours.
    if (anim) { off = anim.to; land(); if (mode === 'idle') emit('moving', { on: true }); }
    off = 0;
    mode = 'drag';
    show();
    down = { x: e.clientX, y: e.clientY, t: e.timeStamp, id: e.pointerId, own: true };
    track = { x: e.clientX, t: e.timeStamp, vx: 0 };
    e.stopImmediatePropagation(); e.preventDefault();
    kick();
    return;
  }
  if (!arm?.on || !inside(e.clientX, e.clientY) || !pics.has(cur)) { down = null; return; }
  down = { x: e.clientX, y: e.clientY, t: e.timeStamp, id: e.pointerId, own: false };
  track = { x: e.clientX, t: e.timeStamp, vx: 0 };
  mode = 'watch';
}, true);
addEventListener('pointermove', (e) => {
  if (!down || e.pointerId !== down.id) return;
  const dx = e.clientX - down.x, dy = e.clientY - down.y;
  if (mode === 'watch') {
    if (Math.hypot(dx, dy) < TOL) return;
    if (Math.abs(dx) > Math.abs(dy) && e.timeStamp - down.t < LONG && arm?.on) {
      mode = 'drag'; show(); emit('moving', { on: true });
      cancelPage(e);
    } else { mode = 'idle'; down = null; return; }
  }
  if (mode !== 'drag') return;
  e.stopImmediatePropagation(); e.preventDefault();
  const dt = e.timeStamp - track.t;
  if (dt > 0) track = { x: e.clientX, t: e.timeStamp, vx: 0.7 * ((e.clientX - track.x) / dt) + 0.3 * track.vx };
  off = valid(cur + (dx > 0 ? 1 : -1)) ? dx : dx * 0.25;
  kick();
}, true);
const up = (e: PointerEvent) => {
  if (!down || e.pointerId !== down.id) return;
  const d = down; down = null;
  if (mode === 'watch') { mode = 'idle'; return; }
  if (mode !== 'drag' || !arm) return;
  e.stopImmediatePropagation(); e.preventDefault();
  const dx = e.clientX - d.x, vx = e.timeStamp - track.t > 80 ? 0 : track.vx;
  const dir = dx > 0 ? 1 : -1, target = cur + dir, W = arm.w + arm.gap;
  const fling = Math.abs(vx) > 0.35 && Math.sign(vx) === dir;
  mode = 'settle';
  if (e.type !== 'pointercancel' && valid(target) && (Math.abs(dx) > W * 0.22 || fling)) {
    const rest = Math.max(0, W - Math.abs(dx)), sp = Math.abs(vx);
    const ms = Math.round(Math.min(300, Math.max(140, sp > 0.3 ? (rest / sp) * 1.6 : 160 + 140 * (rest / W))));
    anim = { from: off, to: dir * W, t0: performance.now(), ms: arm.reduce ? 1 : ms, target };
    emit('turn', { page: target, turn: ++turn });
  } else anim = { from: off, to: 0, t0: performance.now(), ms: arm.reduce ? 1 : 220, target: cur };
  kick();
};
addEventListener('pointerup', up, true);
addEventListener('pointercancel', (e) => { if (e.isTrusted) up(e); }, true);

/** The page as the phone draws it at rest: paper + marks + ink in the pages' window. */
(globalThis as J).__mushafPix = (q: number) => {
  if (!arm) return null;
  const c = document.createElement('canvas');
  c.width = Math.round(arm.w * arm.dpr); c.height = Math.round(arm.h * arm.dpr);
  const x = c.getContext('2d')!;
  x.setTransform(arm.dpr, 0, 0, arm.dpr, 0, 0);
  x.fillStyle = css(back); x.fillRect(0, 0, arm.w, arm.h);
  sheet(x, q, 0, 0);
  return c.toDataURL('image/png');
};
(globalThis as J).__mushafState = () => ({ mode, cur, turn, pics: [...pics.keys()], paper: !!paper, on: arm?.on, page: arm?.page, ready: arm?.ready });
