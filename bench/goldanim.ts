// Gold 2 motion samples (scratch bench, not the app): the fanous costume's reveal, its own move and its joke, drawn from
// figure.ts on a clock the capture script sets: ?clip=reveal|catch|yawn, window.__at(seconds).
import { DEFAULT, figureSvg, normalize, setAnime, type Fig, type Xp } from '../src/ui/figure';
import * as F from '../src/ui/figure';

setAnime(true);
(F as any).setGold(true);
const q = new URLSearchParams(location.search);
const clip = q.get('clip') ?? 'catch';
const WHO: Partial<Fig>[] = [
  { body: 0, skin: 2, hair: 1, beard: 1, head: 1, headC: 0, outfit: 0, outC: 0, hold: 0 },
  { body: 1, skin: 1, head: 2, headC: 4, outfit: 3, outC: 5, hold: 0, beard: 0 },
  { body: 2, skin: 4, hair: 2, hairC: 0, head: 0, outfit: 2, outC: 7, hold: 0, beard: 0 },
  { body: 3, skin: 3, hair: 4, hairC: 1, head: 0, outfit: 3, outC: 8, hold: 0, beard: 0 },
];
const who = normalize({ ...DEFAULT, ...WHO[+(q.get('who') ?? 0)] } as Fig);
const $ = (id: string) => document.getElementById(id)!;
const PX = 1.2; // css px per viewBox unit (240 / 200)

// --- small motion helpers -------------------------------------------------------------------------------------------
const cl = (x: number, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const lin = (t: number, a: number, b: number) => cl((t - a) / (b - a));
const io = (p: number) => p < .5 ? 2 * p * p : 1 - (-2 * p + 2) ** 2 / 2;
const out = (p: number) => 1 - (1 - p) ** 3;
const inq = (p: number) => p * p;
/** a damped spring from 1 + a at t0, settling to 1 (squash recoveries) */
const spring = (t: number, t0: number, a: number, w = 26, d = 7) => t < t0 ? 0 : a * Math.exp(-d * (t - t0)) * Math.cos(w * (t - t0));
const star4 = (x: number, y: number, r: number) => `M${x},${y - r} Q${x + r * .22},${y - r * .22} ${x + r},${y} Q${x + r * .22},${y + r * .22} ${x},${y + r} Q${x - r * .22},${y + r * .22} ${x - r},${y} Q${x - r * .22},${y - r * .22} ${x},${y - r} Z`;

type St = { ty: number; sx: number; sy: number; dark: number; lit: number; eyes: number; blink: number; xp: Xp; k: number;
  pose?: string; free?: { x: number; y: number; k: number; rot: number }; held?: number; fx: string; cap: string; lab: number; glow: number };

// The head's transform (u units → viewBox), read once from a drawing.
let T = '', S = .74, TIP = { x: 100, y: 20 };
function measure() {
  (F as any).setSuit('fanous', 1);
  const svg = figureSvg(who, { still: true, plain: true });
  T = /class="fg-head"><g transform="([^"]+)"/.exec(svg)![1];
  const ns = 'http://www.w3.org/2000/svg', s = document.createElementNS(ns, 'svg'), g = document.createElementNS(ns, 'g');
  g.setAttribute('transform', T); s.appendChild(g); document.body.appendChild(s);
  const m = g.transform.baseVal.consolidate()!.matrix; s.remove();
  S = m.a; TIP = { x: m.e, y: m.f - 118 * m.d };
}
/** the flame alone, its base at viewBox (x, y) */
const flameAt = (x: number, y: number, k: number, xp: Xp | null, rot = 0) =>
  `<g transform="translate(${x} ${y}) rotate(${rot}) scale(${S})"><g transform="translate(0 118)">${(F as any).suitFlameSvg(xp, k)}</g></g>`;
/** a viewBox point of the character, carried by its jump and squash, in the world's viewBox units */
function world(st: St, x: number, y: number) {
  const ox = 100, oy = 262 * .94;
  return { x: ox + (x - ox) * st.sx, y: oy + (y - oy) * st.sy + st.ty / PX };
}
const sparks = (cx: number, cy: number, p: number, n = 8, d = 60, r = 7, c = '#FFF3B0') => p <= 0 || p >= 1 ? '' :
  Array.from({ length: n }, (_, i) => { const a = (i / n) * Math.PI * 2 + .3, dd = 20 + d * out(p); return `<path d="${star4(cx + Math.cos(a) * dd, cy + Math.sin(a) * dd, r * (1 - p * .8))}" fill="${c}" opacity="${(1 - p).toFixed(2)}"/>`; }).join('');
const ring = (cx: number, cy: number, p: number, r = 40) => p <= 0 || p >= 1 ? '' :
  `<circle cx="${cx}" cy="${cy}" r="${14 + r * out(p)}" fill="none" stroke="#FFE7A0" stroke-width="${(3.2 * (1 - p) + .4).toFixed(2)}" opacity="${(.9 * (1 - p)).toFixed(2)}"/>`;
const dust = (p: number) => p <= 0 || p >= 1 ? '' : [-1, 1].map((s) => [0, 1, 2].map((i) =>
  `<ellipse cx="${100 + s * (44 + 26 * out(p) + i * 12)}" cy="${250 - i * 3 - 6 * out(p)}" rx="${9 + 8 * out(p) - i * 2}" ry="${6 + 4 * out(p) - i}" fill="#5B6B78" opacity="${(.55 * (1 - p)).toFixed(2)}"/>`).join('')).join('');
const smoke = (x: number, y: number, p: number) => p <= 0 || p >= 1 ? '' :
  `<path d="M${x},${y - 30 * p} q-7,-8 0,-16 q7,-8 0,-16 q-6,-7 0,-13" fill="none" stroke="#B9B2D6" stroke-width="${(4 - 2 * p).toFixed(2)}" stroke-linecap="round" opacity="${(.85 * (1 - p)).toFixed(2)}"/>`;
const flick = (t: number) => 1 + .06 * Math.sin(t * 15) + .035 * Math.sin(t * 23.7);

// --- the three clips ------------------------------------------------------------------------------------------------
function reveal(t: number): St {
  const st: St = { ty: 0, sx: 1, sy: 1, dark: 1, lit: 0, eyes: 0, blink: 0, xp: 'calm', k: 0, fx: '', cap: 'The reveal', lab: 0, glow: 0 };
  if (t < .36) { const p = inq(lin(t, 0, .36)); st.ty = -620 * (1 - p); st.sy = 1.12; st.sx = .92; }
  else { const s = spring(t, .36, .22, 24, 6.5); st.sy = 1 - s; st.sx = 1 + s * .7; }
  st.fx += dust(lin(t, .36, .9));
  st.eyes = lin(t, .78, .9);
  const b = (t0: number) => t > t0 && t < t0 + .14 ? Math.sin(lin(t, t0, t0 + .14) * Math.PI) : 0;
  st.blink = Math.max(b(1.02), b(1.22));
  st.lit = io(lin(t, 1.42, 2.05));
  st.dark = 1;
  const ft = 2.05;
  if (t >= ft) { const p = lin(t, ft, ft + .12); st.k = t < ft + .12 ? 1.4 * out(p) : 1 + .4 * Math.exp(-6 * (t - ft - .12)) * Math.cos(18 * (t - ft - .12)); st.k *= flick(t); }
  st.fx += ring(TIP.x, TIP.y - 14, lin(t, ft, ft + .45), 46) + sparks(TIP.x, TIP.y - 14, lin(t, ft, ft + .6), 9, 64, 8);
  st.xp = t < ft ? 'calm' : t < ft + .45 ? 'wow' : 'happy';
  if (t > ft + .45) { const p = lin(t, ft + .45, ft + .95); st.ty = -22 * Math.sin(p * Math.PI) * (p < 1 ? 1 : 0); const s = spring(t, ft + .95, .1, 26, 9); if (t > ft + .95) { st.sy = 1 - s; st.sx = 1 + s * .7; } }
  if (t > ft + .42 && t < ft + 1.1) st.pose = 'cheer';
  st.glow = st.lit * .55 + (st.k > 0 ? .45 * Math.min(1, st.k) : 0);
  st.lab = lin(t, 2.75, 3.05);
  return st;
}
function catcher(t: number): St {
  const st: St = { ty: 0, sx: 1, sy: 1, dark: 0, lit: 1, eyes: 0, blink: 0, xp: 'happy', k: flick(t), fx: '', cap: 'Its own move: catch the flame', lab: 0, glow: 1 };
  const off = .62, top = 1.22, land = 1.52, back = 2.25, home = 2.6;
  // the flame stretches, squats and hops off the tip
  if (t > .38 && t < off) { const p = lin(t, .38, off); st.k = 1 + .3 * Math.sin(p * Math.PI) - .25 * lin(t, .52, off); }
  // the jump: crouch, launch (Duolingo rhythm: quick up, a short top while the arms work, quick down, a 2-frame squash)
  const crouch = lin(t, .82, .96), up = lin(t, .96, 1.14), down = lin(t, 1.32, land);
  if (t > .82 && t < .96) { st.sy = 1 - .14 * io(crouch); st.sx = 1 + .09 * io(crouch); }
  else if (t >= .96 && t < 1.14) { st.ty = -92 * out(up); st.sy = 1.12 - .12 * up; st.sx = .93 + .07 * up; }
  else if (t >= 1.14 && t < 1.32) st.ty = -92 - 6 * Math.sin(lin(t, 1.14, 1.32) * Math.PI);
  else if (t >= 1.32 && t < land) { st.ty = -92 * (1 - inq(down)); st.sy = 1 + .08 * down; st.sx = 1 - .05 * down; }
  else if (t >= land) { const s = spring(t, land, .17, 26, 7); st.sy = 1 - s; st.sx = 1 + s * .7; }
  if (t > .96 && t < back + .1) st.pose = 'dua';
  st.xp = t < off ? 'happy' : t < top ? 'wow' : t < back ? 'laugh' : t < home + .1 ? 'wow' : 'laugh';
  // the free flame: off the tip, up and over, into his hands at the top of the jump
  const hand = { x: 100, y: 158 };
  if (t >= off && t < top) {
    st.k = 0; const p = lin(t, off, top), a = TIP, h = world({ ...st, ty: -92, sx: 1, sy: 1 } as St, hand.x, hand.y);
    // out to his right and in from the side, so it never crosses his face
    const bz = (u: number, a0: number, a1: number, a2: number, a3: number) => (1 - u) ** 3 * a0 + 3 * (1 - u) ** 2 * u * a1 + 3 * (1 - u) * u * u * a2 + u ** 3 * a3;
    const u = io(p);
    st.free = { x: bz(u, a.x, a.x + 130, h.x + 110, h.x), y: bz(u, a.y, a.y - 70, h.y - 30, h.y), k: .9 + .2 * Math.sin(p * 9), rot: -22 * Math.sin(p * Math.PI * 2) };
    st.fx += smoke(TIP.x, TIP.y, lin(t, off, off + .6)) + sparks(TIP.x, TIP.y - 8, lin(t, off, off + .3), 6, 22, 5);
  }
  if (t >= top && t < back) { st.k = 0; st.held = 1.15 * flick(t) + .25 * Math.exp(-8 * (t - top)); }
  if (t >= top) { const w = world(st, hand.x, hand.y); st.fx += ring(w.x, w.y - 10, lin(t, top, top + .4), 34) + sparks(w.x, w.y - 10, lin(t, top, top + .5), 8, 40, 6); }
  // back home: a short hop from his hands onto the tip, a pop
  if (t >= back && t < home) {
    st.k = 0; const p = lin(t, back, home), h = world(st, hand.x, hand.y);
    st.free = { x: h.x + (TIP.x - h.x) * p, y: h.y + (TIP.y - h.y) * p - 46 * Math.sin(p * Math.PI), k: 1, rot: -14 * Math.sin(p * Math.PI) };
  }
  if (t >= home) { const s = t - home; st.k = (t < home + .1 ? 1.35 * out(lin(t, home, home + .1)) : 1 + .35 * Math.exp(-6 * (s - .1)) * Math.cos(18 * (s - .1))) * flick(t); }
  st.fx += ring(TIP.x, TIP.y - 14, lin(t, home, home + .4), 40) + sparks(TIP.x, TIP.y - 14, lin(t, home, home + .5), 9, 52, 7);
  st.lab = 0;
  return st;
}
function yawn(t: number): St {
  const st: St = { ty: 0, sx: 1, sy: 1, dark: 0, lit: 1, eyes: 0, blink: 0, xp: 'happy', k: flick(t), fx: '', cap: 'The joke: a yawn blows it out', lab: 0, glow: 1 };
  const ys = .35, out1 = 1.05, pop = 1.75;
  if (t >= ys && t < out1) { st.xp = 'yawn'; const p = lin(t, ys, out1); st.sy = 1 + .05 * Math.sin(p * Math.PI); st.sx = 1 - .02 * Math.sin(p * Math.PI); st.k = flick(t) * (1 - .35 * p); }
  if (t >= out1 - .12 && t < out1) st.k *= 1 - lin(t, out1 - .12, out1);
  if (t >= out1 && t < pop) {
    st.k = 0; st.fx += smoke(TIP.x, TIP.y, lin(t, out1, out1 + .8));
    st.dark = .62 * out(lin(t, out1, out1 + .2)); st.lit = 0; st.eyes = st.dark > .3 ? 1 : 0;
    st.xp = t < out1 + .25 ? 'calm' : 'wow';
    if (t > out1 + .25 && t < out1 + .4) { const p = lin(t, out1 + .25, out1 + .4); st.ty = -10 * Math.sin(p * Math.PI); }
  }
  if (t >= pop) {
    const s = t - pop; st.k = (s < .1 ? 1.45 * out(s / .1) : 1 + .4 * Math.exp(-6 * (s - .1)) * Math.cos(18 * (s - .1))) * flick(t);
    st.dark = .62 * (1 - lin(t, pop, pop + .12)); st.lit = 0; st.eyes = st.dark > .3 ? 1 : 0;
    st.xp = s < .3 ? 'wow' : 'laugh';
    const hp = lin(t, pop + .22, pop + .62); if (t > pop + .22 && t < pop + .62) st.ty = -26 * Math.sin(hp * Math.PI);
    if (t >= pop + .62) { const sp = spring(t, pop + .62, .12, 26, 8); st.sy = 1 - sp; st.sx = 1 + sp * .7; }
  }
  st.fx += ring(TIP.x, TIP.y - 14, lin(t, pop, pop + .4), 44) + sparks(TIP.x, TIP.y - 14, lin(t, pop, pop + .55), 9, 58, 8);
  st.glow = st.dark > 0 ? 1 - st.dark : 1;
  return st;
}

// --- drawing ----------------------------------------------------------------------------------------------------------
const cache = new Map<string, string>();
function charSvg(xp: Xp, k: number, pose?: string) {
  const kk = Math.round(k * 50) / 50, key = `${xp}|${kk}|${pose ?? ''}`;
  let s = cache.get(key);
  if (!s) { (F as any).setSuit('fanous', kk); s = figureSvg(who, { still: true, plain: true, xp, pose: pose as any }); cache.set(key, s); }
  return s;
}
function draw(st: St) {
  const svg = charSvg(st.xp, st.k, st.pose);
  const held = st.held ? flameAt(100, 158, st.held * 1.1, 'laugh') : '';
  const full = held ? svg.replace(/<\/svg>$/, `${held}</svg>`) : svg;
  const tf = `translate(0px, ${st.ty}px) scale(${st.sx}, ${st.sy})`;
  for (const id of ['lit', 'dk', 'eo']) ($(id) as HTMLElement).style.transform = tf;
  $('lit').innerHTML = full;
  const dk = $('dk') as HTMLElement;
  if (st.dark > 0 && st.lit < 1) { dk.innerHTML = full; dk.style.opacity = String(st.dark); dk.style.clipPath = `inset(0 0 ${(5 + st.lit * 92).toFixed(1)}% 0)`; dk.style.display = ''; } else dk.style.display = 'none';
  const eo = $('eo') as HTMLElement;
  if (st.eyes > 0 && st.dark > .3) { eo.innerHTML = svg; eo.style.opacity = String(st.eyes); const e = eo.querySelector('.fg-eyes') as SVGElement | null; if (e) e.style.transform = `scaleY(${1 - .92 * st.blink})`; eo.style.display = ''; } else eo.style.display = 'none';
  $('fl').innerHTML = `<svg viewBox="0 0 200 262">${st.free ? flameAt(st.free.x, st.free.y, st.free.k, 'wow', st.free.rot) : ''}</svg>`;
  const hh = cl(-st.ty / PX / 110), shadow = `<ellipse cx="100" cy="247.8" rx="${(56 * st.sx * (1 - .45 * hh)).toFixed(1)}" ry="${(5.2 * (1 - .3 * hh)).toFixed(1)}" fill="#0A1014" opacity="${(.42 * (1 - .55 * hh)).toFixed(2)}"/>`;
  $('gs').innerHTML = `<svg viewBox="0 0 200 262">${shadow}</svg>`;
  $('fx').innerHTML = `<svg viewBox="0 0 200 262">${st.fx}</svg>`;
  ($('glow') as HTMLElement).style.opacity = st.glow.toFixed(2);
  $('cap').textContent = st.cap;
  ($('lab') as HTMLElement).style.opacity = st.lab.toFixed(2);
}
measure();
const fn = clip === 'reveal' ? reveal : clip === 'yawn' ? yawn : catcher;
(window as any).__at = (t: number) => draw(fn(t));
(window as any).__len = clip === 'reveal' ? 3.6 : clip === 'yawn' ? 3.0 : 3.4;
draw(fn(0));
(window as any).__ready = true;
(window as any).__grid = () => { const l = document.querySelector('#lit svg')!; l.insertAdjacentHTML('beforeend', '<g stroke="#f0f" stroke-width=".4" fill="none">' + Array.from({ length: 27 }, (_, i) => `<path d="M0,${i * 10} H200"/>`).join('') + Array.from({ length: 21 }, (_, i) => `<path d="M${i * 10},0 V262"/>`).join('') + '</g>'); };
