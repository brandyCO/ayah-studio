// Tasbih picture (owner request 2026-11-30): behind the tasbih counter, each count paints one soft brush
// stroke of a real nature photo over the counter's own background, growing calmly from the centre; the goal
// lays the last stroke and the untouched photo is complete. No motion on the photo, no flashes.
// One photo per dhikr per day, picked at random from a pool (public/backgrounds/tasbih/, Pexels, no people; the
// hadith card's photos are in it too, cropped full screen);
// the same photo and strokes come back when the counter reopens that day. Drawn only while a stroke moves.

import { tasbihPictureShown, tasbihShown } from '../data/devoted';

const PICS = ['10879199', '10880743', '11203200', '12249381', '13651742', '1366913', '14024555', '14055688',
  '14404263', '1526713', '1542493', '15740865', '1624889', '16252909', '16744874', '17598840', '18552412',
  '18569424', '2100387', '2260958', '2382803', '2449510', '25953503', '2605867', '2683365', '27774108', '28600482',
  '29042030', '29515499', '29515684', '29991372', '30352742', '30710177', '31473901', '31716802', '32063201',
  '32265509', '35483575', '4130414', '417074', '4345473', '4571252', '5490173', '5668108', '5828126', '6272212',
  '6877843', '733170', '7611347', '8333086', '8357639', '847402', '8531910', '89096', '8956014', '9340047',
  '9724071', '9744681'];
const KEY = 'tasbihPics';
const OFF = 'tasbihPicOff';
const MW = 270, MH = 480; // brush mask, in picture space (9:16)
const STROKE_MS = 550;
const FINAL_MS = 1100;
const MAX_STROKES = 400; // a bigger goal paints a stroke every few counts

export const picOn = () => { if (!tasbihPictureShown()) return false; try { return localStorage.getItem(OFF) !== '1'; } catch { return true; } };
export const setPicOn = (on: boolean) => { try { if (on) localStorage.removeItem(OFF); else localStorage.setItem(OFF, '1'); } catch { /* private mode */ } };

const today = () => { const d = new Date(); return `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`; };

/** Today's photo for this dhikr: kept for the day, else a random one not used lately. */
function pickFor(id: string): string {
  let s: { day?: string; map?: Record<string, string>; recent?: string[] } = {};
  try { s = JSON.parse(localStorage.getItem(KEY) || '{}'); } catch { /* fresh */ }
  if (s.day !== today()) s = { day: today(), map: {}, recent: s.recent ?? [] };
  const map = s.map ?? (s.map = {});
  if (map[id] && PICS.includes(map[id])) return map[id];
  const recent = s.recent ?? [];
  const pool = PICS.filter((p) => !recent.includes(p) && !Object.values(map).includes(p));
  const pic = (pool.length ? pool : PICS)[Math.floor(Math.random() * (pool.length || PICS.length))];
  map[id] = pic;
  s.recent = [pic, ...recent.filter((p) => p !== pic)].slice(0, 12);
  try { localStorage.setItem(KEY, JSON.stringify(s)); } catch { /* private mode */ }
  return pic;
}

function rng(seed: number) {
  return () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; };
}
const hash = (s: string) => { let x = 2166136261; for (const c of s) x = Math.imul(x ^ c.charCodeAt(0), 16777619); return x >>> 0; };

type Pt = [number, number, number]; // x, y (0–1 of the picture), radius (share of its width)

/** N−1 strokes that paint outward from the centre, each along the edge of what is already painted. */
function makeStrokes(n: number, seed: number): Pt[][] {
  const r = rng(seed), GW = 90, GH = 160;
  const cov = new Uint8Array(GW * GH), dc = new Float32Array(GW * GH);
  let mx = 0;
  for (let y = 0; y < GH; y++) for (let x = 0; x < GW; x++) { const d = Math.hypot(x - GW / 2, (y - GH * 0.45) * 0.62); dc[y * GW + x] = d; if (d > mx) mx = d; }
  for (let i = 0; i < dc.length; i++) dc[i] /= mx;
  const width = Math.sqrt((GW * GH) / n) * 1.05, len = width * 3, out: Pt[][] = [];
  // Cells nearest the centre first (a little jitter so the edge is not a perfect oval); each stroke starts at the
  // first one not painted yet. One sort instead of a scan of every cell per stroke (slow phones open at once).
  const packed = new Float64Array(dc.length); // key and cell in one number: a plain numeric sort, no comparator
  for (let i = 0; i < dc.length; i++) packed[i] = Math.floor((dc[i] + r() * 0.04) * 1048576) * 16384 + i;
  packed.sort();
  const order = new Uint32Array(dc.length);
  for (let i = 0; i < dc.length; i++) order[i] = packed[i] % 16384;
  let at = 0;
  for (let k = 0; k < n - 1; k++) {
    while (at < order.length && cov[order[at]]) at++;
    const cell = at < order.length ? order[at] : order[Math.floor(r() * order.length)];
    const bx = cell % GW, by = (cell / GW) | 0;
    let ang = Math.atan2(by - GH * 0.45, bx - GW / 2) + Math.PI / 2 + (r() - 0.5) * 0.6;
    const curv = ((r() - 0.5) * 2.4) / len;
    let x = bx - Math.cos(ang) * len * 0.3, y = by - Math.sin(ang) * len * 0.3;
    const pts: Pt[] = [];
    for (let i = 0; i < 24; i++) {
      const w = width * (0.75 + 0.35 * Math.sin((Math.PI * i) / 23)) * 0.5;
      pts.push([x / GW, y / GH, w / GW]);
      const R = w * 0.85;
      if (i % 2 === 0 || i === 23) // neighbouring dabs overlap: every other one marks the grid just as well
      for (let yy = Math.max(0, Math.floor(y - R)); yy <= Math.min(GH - 1, Math.ceil(y + R)); yy++)
        for (let xx = Math.max(0, Math.floor(x - R)); xx <= Math.min(GW - 1, Math.ceil(x + R)); xx++)
          if ((xx - x) * (xx - x) + (yy - y) * (yy - y) < R * R) cov[yy * GW + xx] = 1;
      ang += (curv * len) / 24; x += (Math.cos(ang) * len) / 24; y += (Math.sin(ang) * len) / 24;
    }
    out.push(pts);
  }
  return out;
}

const ease = (p: number) => (p < 0.5 ? 2 * p * p : 1 - (-2 * p + 2) ** 2 / 2);

export interface TasbihPicture {
  el: HTMLElement;
  /** The count changed (by a tap when `tap`, else a jump: open, undo, another dhikr). */
  set(dhikr: string, count: number, goal: number, tap: boolean): void;
  /** 0–1: how much of the picture shows (for the readability shade). */
  shown(): number;
  destroy(): void;
}

type Rgb = [number, number, number];
const rgbOf = (probe: HTMLElement, v: string): Rgb => {
  probe.style.color = `var(${v})`;
  const m = getComputedStyle(probe).color.match(/[\d.]+/g) || ['0', '0', '0'];
  return [Number(m[0]), Number(m[1]), Number(m[2])];
};
const css = (c: Rgb) => `rgb(${c.map((x) => Math.round(x)).join(',')})`;

/**
 * Light by design, so it stays smooth on the slowest phones: the photo is a plain <img> the compositor draws, and
 * over it lies a small cover (270×480, stretched like the photo) painted with the counter's own background. Each
 * stroke erases a few soft dabs from that small cover; nothing full-screen is redrawn while counting. The goal
 * fades the cover out (CSS opacity), leaving the untouched photo.
 */
export function tasbihPicture(onChange: (shown: number) => void): TasbihPicture {
  const el = document.createElement('div');
  el.className = 'tb-pic';
  el.setAttribute('aria-hidden', 'true');
  const img = document.createElement('img');
  img.alt = ''; img.decoding = 'async'; img.draggable = false;
  const cover = document.createElement('canvas');
  cover.width = MW; cover.height = MH;
  el.append(img, cover);
  const ctx = cover.getContext('2d')!;
  const brush = document.createElement('canvas'); brush.width = brush.height = 64;
  {
    const b = brush.getContext('2d')!, g = b.createRadialGradient(32, 32, 0, 32, 32, 32);
    g.addColorStop(0, '#fff'); g.addColorStop(0.3, '#fff'); g.addColorStop(0.75, 'rgba(255,255,255,.55)'); g.addColorStop(1, 'rgba(255,255,255,0)');
    b.fillStyle = g; b.fillRect(0, 0, 64, 64);
  }
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;

  let dhikr = '', pic = '', goal = 33, strokes: Pt[][] = [], laid = 0;
  let active: { pts: Pt[]; i: number; t0: number }[] = [];
  let done = false, raf = 0, dead = false;

  const strokesFor = (g: number) => Math.min(g, MAX_STROKES);
  const stepOf = (count: number) => Math.min(strokesFor(goal), Math.floor((Math.min(count, goal) * strokesFor(goal)) / goal));
  const stamp = (p: Pt) => { const r = p[2] * MW * 1.15; ctx.drawImage(brush, p[0] * MW - r, p[1] * MH - r, r * 2, r * 2); };

  /** The counter's background (.tasbih's radial gradient) drawn into the cover, as it lies on the screen. */
  const fill = () => {
    const w = el.clientWidth, h = el.clientHeight;
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.globalCompositeOperation = 'copy';
    if (!w || !h) { ctx.fillStyle = '#000'; ctx.fillRect(0, 0, MW, MH); }
    else {
      const probe = document.createElement('i'); el.append(probe);
      const bg = rgbOf(probe, '--bg'), ac = rgbOf(probe, '--accent'); probe.remove();
      const mid = bg.map((b, i) => ac[i] * 0.16 + b * 0.84) as Rgb;
      const s = Math.max(w / MW, h / MH), ox = (w - MW * s) / 2, oy = (h - MH * s) / 2;
      ctx.setTransform(1 / s, 0, 0, 1 / s, -ox / s, -oy / s); // screen px → cover px
      ctx.translate(w * 0.5, h * 0.65); ctx.scale(w * 1.2, h * 0.7);
      const g = ctx.createRadialGradient(0, 0, 0, 0, 0, 1);
      g.addColorStop(0, css(mid)); g.addColorStop(0.7, css(bg)); g.addColorStop(1, css(bg));
      ctx.fillStyle = g; ctx.fillRect(-4, -4, 8, 8);
      ctx.setTransform(1, 0, 0, 1, 0, 0);
    }
    ctx.globalCompositeOperation = 'destination-out';
  };
  const showCover = (on: boolean, fade: boolean) => {
    cover.style.transition = fade && !still ? `opacity ${FINAL_MS}ms cubic-bezier(.45,0,.55,1)` : 'none';
    cover.style.opacity = on ? '1' : '0';
  };
  const visible = () => { el.style.visibility = laid || active.length ? 'visible' : 'hidden'; };
  const shown = () => (done ? 1 : Math.min(1, laid / Math.max(1, strokesFor(goal))));
  const tick = (now: number) => {
    raf = 0;
    if (dead) return;
    let busy = false;
    for (const a of active) {
      const p = Math.min(1, (now - a.t0) / STROKE_MS), to = Math.ceil(ease(p) * a.pts.length);
      while (a.i < to) stamp(a.pts[a.i++]);
      if (p < 1) busy = true;
    }
    active = active.filter((a) => a.i < a.pts.length);
    if (busy) raf = requestAnimationFrame(tick);
  };
  const kick = () => { if (!raf && !dead) raf = requestAnimationFrame(tick); };

  /** Repaint the cover with strokes [0, k) at once (open, undo, another dhikr, a resize). */
  const repaint = (k: number) => {
    fill();
    const n = strokesFor(goal);
    for (let i = 0; i < Math.min(k, n - 1); i++) strokes[i].forEach(stamp);
    for (const a of active) for (let i = 0; i < a.i; i++) stamp(a.pts[i]);
  };
  const jumpTo = (k: number) => {
    active = [];
    if (raf) { cancelAnimationFrame(raf); raf = 0; }
    laid = k; done = k >= strokesFor(goal);
    repaint(k); showCover(!done, false); visible();
    onChange(shown());
  };

  let lastW = 0, lastH = 0;
  const ro = new ResizeObserver(() => {
    if (el.clientWidth === lastW && el.clientHeight === lastH) return;
    lastW = el.clientWidth; lastH = el.clientHeight;
    repaint(laid);
  });
  ro.observe(el);
  const themed = () => repaint(laid);
  addEventListener('theme-changed', themed);

  return {
    el,
    shown,
    set(id, count, g, tap) {
      const fresh = id !== dhikr || g !== goal;
      goal = Math.max(1, g);
      // Devoted paints the whole picture; the free tier sees its first strokes as a taste (owner 10 Dec 2026).
      const k = stepOf(tasbihShown(count, goal));
      if (fresh) {
        dhikr = id; pic = pickFor(id);
        strokes = makeStrokes(strokesFor(goal), hash(`${today()}|${id}|${pic}|${goal}`));
        const want = pic;
        img.classList.remove('in');
        img.onload = () => {
          if (pic !== want || dead) return;
          const show = () => { if (pic === want && !dead) img.classList.add('in'); };
          if (img.decode) img.decode().then(show, show); else show();
        };
        img.src = `backgrounds/tasbih/${pic}.webp`;
        jumpTo(k);
        return;
      }
      if (!tap || still || k < laid || k - laid > 2) { jumpTo(k); return; }
      const n = strokesFor(goal), now = performance.now();
      for (let i = laid; i < k; i++) {
        if (i < n - 1) active.push({ pts: strokes[i], i: 0, t0: now });
        else { done = true; showCover(false, true); }
      }
      laid = k;
      visible();
      onChange(shown());
      kick();
    },
    destroy() { dead = true; ro.disconnect(); removeEventListener('theme-changed', themed); if (raf) cancelAnimationFrame(raf); },
  };
}
