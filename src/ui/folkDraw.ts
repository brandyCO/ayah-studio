// Our own character player, the drawing side (owner 2026-12-01: "why can't we have our own player"). A character is
// cut into its parts — body, head, eyes (whites, pupils, lids), what is held in front of the head, the waving arm — and
// each part is drawn once from its vector shapes at the screen's exact pixel size. The drawing is our own: figure.ts
// writes the character's SVG as text, and this file reads that text and draws its shapes on a canvas (paths, rectangles,
// circles, lines; fills, strokes, opacity, clip paths and masks: all the drawing uses). No DOM and no browser SVG
// renderer, so it runs in a worker (folkBuild.ts) and the page does no work for it. The player (folkPlay.ts) moves the parts.
import { figureSvg, parse, rides, type PoseName, type Xp } from './figure';
import { VB, type ArmPart, type EyesPart, type Img, type Part, type Piece, type RideItem, type RideKit } from './folkPlay';

// ---------- reading the SVG text figure.ts writes (elements with quoted attributes, no text, no comments)
interface N { t: string; a: Record<string, string>; k: N[]; up: N | null; c: string[] }
interface Doc { root: N; ids: Map<string, N> }
// read() in steps for the page-only fallback: stops every 150 tags so a slow phone keeps its frames
function read(src: string): Doc { const g = reading(src); let r = g.next(); while (!r.done) r = g.next(); return r.value; }
function* reading(src: string): Generator<void, Doc, void> {
  const ids = new Map<string, N>();
  const root: N = { t: '#', a: {}, k: [], up: null, c: [] };
  let cur = root;
  const tag = /<(\/?)([a-zA-Z][\w-]*)((?:\s+[\w:-]+="[^"]*")*)\s*(\/?)>/g, att = /([\w:-]+)="([^"]*)"/g;
  let m: RegExpExecArray | null, step = 0;
  while ((m = tag.exec(src))) {
    if (m[1]) { cur = cur.up ?? root; continue; }
    const a: Record<string, string> = {};
    let x: RegExpExecArray | null;
    att.lastIndex = 0;
    while ((x = att.exec(m[3]))) a[x[1]] = x[2];
    const n: N = { t: m[2], a, k: [], up: cur, c: a.class ? a.class.split(/\s+/) : [] };
    cur.k.push(n);
    if (a.id) ids.set(a.id, n);
    if (!m[4]) cur = n;
    if (++step % 150 === 0) yield;
  }
  return { root, ids };
}
const has = (n: N, c: string) => n.c.includes(c);
function all(n: N, ok: (n: N) => boolean, out: N[] = []): N[] { for (const k of n.k) { if (ok(k)) out.push(k); all(k, ok, out); } return out; }
const first = (n: N, ok: (n: N) => boolean) => all(n, ok)[0] as N | undefined;
function cut(n: N) { const p = n.up; if (!p) return () => {}; const i = p.k.indexOf(n); p.k.splice(i, 1); return () => p.k.splice(i, 0, n); }

// ---------- 2D matrices [a b c d e f], as canvas setTransform takes them
type M = [number, number, number, number, number, number];
const mul = (p: M, q: M): M => [p[0] * q[0] + p[2] * q[1], p[1] * q[0] + p[3] * q[1], p[0] * q[2] + p[2] * q[3], p[1] * q[2] + p[3] * q[3],
  p[0] * q[4] + p[2] * q[5] + p[4], p[1] * q[4] + p[3] * q[5] + p[5]];
const nums = (s: string) => (s.match(/-?(?:\d+\.?\d*|\.\d+)(?:e[-+]?\d+)?/gi) ?? []).map(Number);
function tf(s: string): M {
  let m: M = [1, 0, 0, 1, 0, 0];
  const re = /(matrix|translate|scale|rotate|skewX|skewY)\s*\(([^)]*)\)/g;
  let x: RegExpExecArray | null;
  while ((x = re.exec(s))) {
    const v = nums(x[2]);
    let q: M;
    if (x[1] === 'matrix') q = v.slice(0, 6) as M;
    else if (x[1] === 'translate') q = [1, 0, 0, 1, v[0], v[1] ?? 0];
    else if (x[1] === 'scale') q = [v[0], 0, 0, v[1] ?? v[0], 0, 0];
    else if (x[1] === 'rotate') {
      const r = (v[0] * Math.PI) / 180, cs = Math.cos(r), sn = Math.sin(r);
      q = [cs, sn, -sn, cs, 0, 0];
      if (v.length > 2) q = mul(mul([1, 0, 0, 1, v[1], v[2]], q), [1, 0, 0, 1, -v[1], -v[2]]);
    } else if (x[1] === 'skewX') q = [1, 0, Math.tan((v[0] * Math.PI) / 180), 1, 0, 0];
    else q = [1, Math.tan((v[0] * Math.PI) / 180), 0, 1, 0, 0];
    m = mul(m, q);
  }
  return m;
}

// ---------- drawing
type Ctx = OffscreenCanvasRenderingContext2D | CanvasRenderingContext2D;
type Cv = OffscreenCanvas | HTMLCanvasElement;
const canvas = (w: number, h: number): Cv => {
  if (typeof OffscreenCanvas !== 'undefined') return new OffscreenCanvas(w, h);
  const c = document.createElement('canvas'); c.width = w; c.height = h; return c;
};
const ctx2d = (c: Cv, read = false) => c.getContext('2d', read ? { willReadFrequently: true } : undefined) as Ctx;
/** The painting properties a shape inherits from its groups. */
interface St { fill: string; fo: number; fr: CanvasFillRule; stroke: string; sw: number; lc: CanvasLineCap; lj: CanvasLineJoin; da: number[]; so: number; ml: number }
const ST0: St = { fill: '#000', fo: 1, fr: 'nonzero', stroke: 'none', sw: 1, lc: 'butt', lj: 'miter', da: [], so: 1, ml: 4 };
function inherit(s: St, a: Record<string, string>): St {
  if (!(a.fill || a.stroke || a['stroke-width'] || a['fill-opacity'] || a['fill-rule'] || a['stroke-linecap'] || a['stroke-linejoin']
    || a['stroke-dasharray'] || a['stroke-opacity'] || a['stroke-miterlimit'])) return s;
  return {
    fill: a.fill ?? s.fill, fo: a['fill-opacity'] ? +a['fill-opacity'] : s.fo, fr: (a['fill-rule'] as CanvasFillRule) ?? s.fr,
    stroke: a.stroke ?? s.stroke, sw: a['stroke-width'] ? +a['stroke-width'] : s.sw,
    lc: (a['stroke-linecap'] as CanvasLineCap) ?? s.lc, lj: (a['stroke-linejoin'] as CanvasLineJoin) ?? s.lj,
    da: a['stroke-dasharray'] ? (a['stroke-dasharray'] === 'none' ? [] : nums(a['stroke-dasharray'])) : s.da,
    so: a['stroke-opacity'] ? +a['stroke-opacity'] : s.so, ml: a['stroke-miterlimit'] ? +a['stroke-miterlimit'] : s.ml,
  };
}
const SHAPE = new Set(['path', 'rect', 'circle', 'ellipse', 'line', 'polyline', 'polygon']);
const n0 = (v: string | undefined) => (v ? parseFloat(v) || 0 : 0);
/** A shape's outline in its own units. */
function outline(n: N): Path2D | null {
  const a = n.a;
  if (n.t === 'path') return a.d ? new Path2D(a.d) : null;
  const p = new Path2D();
  if (n.t === 'rect') {
    const x = n0(a.x), y = n0(a.y), w = n0(a.width), h = n0(a.height);
    if (w <= 0 || h <= 0) return null;
    let rx = a.rx !== undefined ? n0(a.rx) : n0(a.ry), ry = a.ry !== undefined ? n0(a.ry) : rx;
    rx = Math.min(Math.max(rx, 0), w / 2); ry = Math.min(Math.max(ry, 0), h / 2);
    if (!rx || !ry) { p.rect(x, y, w, h); return p; }
    const H = Math.PI / 2;
    p.moveTo(x + rx, y); p.lineTo(x + w - rx, y); p.ellipse(x + w - rx, y + ry, rx, ry, 0, -H, 0);
    p.lineTo(x + w, y + h - ry); p.ellipse(x + w - rx, y + h - ry, rx, ry, 0, 0, H);
    p.lineTo(x + rx, y + h); p.ellipse(x + rx, y + h - ry, rx, ry, 0, H, 2 * H);
    p.lineTo(x, y + ry); p.ellipse(x + rx, y + ry, rx, ry, 0, 2 * H, 3 * H); p.closePath();
  } else if (n.t === 'circle') { const r = n0(a.r); if (r <= 0) return null; p.arc(n0(a.cx), n0(a.cy), r, 0, 2 * Math.PI); p.closePath(); }
  else if (n.t === 'ellipse') { const rx = n0(a.rx), ry = n0(a.ry); if (rx <= 0 || ry <= 0) return null; p.ellipse(n0(a.cx), n0(a.cy), rx, ry, 0, 0, 2 * Math.PI); p.closePath(); }
  else if (n.t === 'line') { p.moveTo(n0(a.x1), n0(a.y1)); p.lineTo(n0(a.x2), n0(a.y2)); }
  else {
    const v = nums(a.points ?? '');
    if (v.length < 4) return null;
    p.moveTo(v[0], v[1]);
    for (let i = 2; i + 1 < v.length; i += 2) p.lineTo(v[i], v[i + 1]);
    if (n.t === 'polygon') p.closePath();
  }
  return p;
}
const WHITE = /^(#fff|#ffffff|white)$/i, BLACK = /^(#000|#000000|black)$/i;
/** A box in pixels: x0, y0, x1, y1. */
type Box = [number, number, number, number];
/** The points and control points of a path's outline (a curve never leaves them), in its own units; an arc counted
 *  generously round its ends. */
function pathPts(d: string, add: (x: number, y: number) => void) {
  let i = 0, x = 0, y = 0, sx = 0, sy = 0, cmd = '';
  const sp = () => { while (i < d.length && /[\s,]/.test(d[i])) i++; };
  const num = () => { sp(); const m = /^[-+]?(?:\d+\.?\d*|\.\d+)(?:[eE][-+]?\d+)?/.exec(d.slice(i, i + 40)); if (!m) return NaN; i += m[0].length; return +m[0]; };
  const flag = () => { sp(); const c = d[i++]; return c === '1' ? 1 : 0; };
  while (i < d.length) {
    sp(); if (i >= d.length) break;
    if (/[a-zA-Z]/.test(d[i])) cmd = d[i++];
    const rel = cmd === cmd.toLowerCase(), C = cmd.toUpperCase();
    const ox = rel ? x : 0, oy = rel ? y : 0;
    if (C === 'Z') { x = sx; y = sy; continue; }
    const at = i;
    if (C === 'M' || C === 'L' || C === 'T') { const a = num(), b = num(); if (isNaN(b)) break; x = ox + a; y = oy + b; add(x, y); if (C === 'M') { sx = x; sy = y; cmd = rel ? 'l' : 'L'; } }
    else if (C === 'H') { const a = num(); if (isNaN(a)) break; x = ox + a; add(x, y); }
    else if (C === 'V') { const a = num(); if (isNaN(a)) break; y = oy + a; add(x, y); }
    else if (C === 'C' || C === 'S' || C === 'Q') {
      const k = C === 'C' ? 3 : 2; let a = 0, b = 0;
      for (let j = 0; j < k; j++) { a = num(); b = num(); if (isNaN(b)) return; add(ox + a, oy + b); }
      x = ox + a; y = oy + b;
    } else if (C === 'A') {
      const rx = Math.abs(num()), ry = Math.abs(num()); num(); flag(); flag(); const a = num(), b = num();
      if (isNaN(b)) break;
      const nx = ox + a, ny = oy + b, r = Math.max(rx, ry, Math.hypot(nx - x, ny - y) / 2) * 2;
      add(x - r, y - r); add(x + r, y + r); add(nx - r, ny - r); add(nx + r, ny + r); x = nx; y = ny;
    } else break;
    if (i === at) break;
  }
}
/** Where a shape can paint, in its own units (stroke and anti-aliasing left to the caller). */
function reach(n: N): Box | null {
  const a = n.a, b: Box = [Infinity, Infinity, -Infinity, -Infinity];
  const add = (x: number, y: number) => { if (x < b[0]) b[0] = x; if (y < b[1]) b[1] = y; if (x > b[2]) b[2] = x; if (y > b[3]) b[3] = y; };
  if (n.t === 'path') { if (a.d) pathPts(a.d, add); }
  else if (n.t === 'rect') { const x = n0(a.x), y = n0(a.y); add(x, y); add(x + n0(a.width), y + n0(a.height)); }
  else if (n.t === 'circle') { const r = n0(a.r); add(n0(a.cx) - r, n0(a.cy) - r); add(n0(a.cx) + r, n0(a.cy) + r); }
  else if (n.t === 'ellipse') { add(n0(a.cx) - n0(a.rx), n0(a.cy) - n0(a.ry)); add(n0(a.cx) + n0(a.rx), n0(a.cy) + n0(a.ry)); }
  else if (n.t === 'line') { add(n0(a.x1), n0(a.y1)); add(n0(a.x2), n0(a.y2)); }
  else { const v = nums(a.points ?? ''); for (let i = 0; i + 1 < v.length; i += 2) add(v[i], v[i + 1]); }
  return b[0] <= b[2] ? b : null;
}
/** Adds to `b` where the shapes of a clip path or mask can paint, in pixels (`white`: only a plain mask's white shapes,
 *  as its black ones only take away). False when a shape's reach is not known (then the whole picture is used). */
function boxOf(kids: N[], m: M, s: St, b: Box, white: boolean, fill: boolean): boolean {
  for (const k of kids) {
    const mm = k.a.transform ? mul(m, tf(k.a.transform)) : m, ss = inherit(s, k.a);
    if (k.t === 'g') { if (!boxOf(k.k, mm, ss, b, white, fill)) return false; continue; }
    if (!SHAPE.has(k.t)) continue;
    if (white && BLACK.test(ss.fill)) continue;
    const r = reach(k);
    if (!r) continue;
    const sc = Math.hypot(mm[0], mm[1]) + Math.hypot(mm[2], mm[3]);
    const g = fill || ss.stroke === 'none' ? 0 : (ss.sw * Math.max(ss.ml, 1) * sc) / 2;
    for (const [x, y] of [[r[0], r[1]], [r[2], r[1]], [r[0], r[3]], [r[2], r[3]]]) {
      const X = mm[0] * x + mm[2] * y + mm[4], Y = mm[1] * x + mm[3] * y + mm[5];
      if (!isFinite(X) || !isFinite(Y)) return false;
      b[0] = Math.min(b[0], X - g); b[1] = Math.min(b[1], Y - g); b[2] = Math.max(b[2], X + g); b[3] = Math.max(b[3], Y + g);
    }
  }
  return true;
}
const shift = (m: M, o: Box): M => (o[0] || o[1] ? [m[0], m[1], m[2], m[3], m[4] - o[0], m[5] - o[1]] : m);
const ref = (u: string | undefined, ids: Map<string, N>) => { const m = u && /url\(\s*#([^)\s]+)\s*\)/.exec(u); return m ? ids.get(m[1]) : undefined; };
/** What one drawing pass draws: only `keep` (and what lies under it), through `on` (their groups); `free` = leave out the
 *  clip paths of the groups round them (the pupils, drawn whole and clipped by the player where they look). */
interface Pass { ids: Map<string, N>; w: number; h: number; keep: Set<N>; on: Set<N>; free: boolean; seen?: (n: N, m: M) => void }
// Every canvas of a pass is drawn in memory (willReadFrequently), as the picture it ends on is read back: a layer on the
// GPU had to be read back each time it went onto the picture, which on a phone's WebView (and far more on an emulator's)
// stalled the page (charrec run 4: 0.3-0.7 s of getImageData / drawImage a moment).
/** Takes a picture's alpha down to the luminance of a mask drawn in `mk` (white keeps, black takes away). */
function luminance(m: Ctx, w: number, h: number) { for (const _ of lumBands(m, w, h)); }
// in bands of ~40,000 pixels, a step each (the whole mask at once was ~110 ms on a 12x slower phone)
function* lumBands(m: Ctx, w: number, h: number) {
  const rows = Math.max(1, Math.floor(40000 / Math.max(1, w)));
  for (let y = 0; y < h; y += rows) {
    const bh = Math.min(rows, h - y), d = m.getImageData(0, y, w, bh), px = d.data;
    for (let i = 0; i < px.length; i += 4) {
      px[i + 3] = Math.round((0.2125 * px[i] + 0.7154 * px[i + 1] + 0.0721 * px[i + 2]) * (px[i + 3] / 255));
      px[i] = px[i + 1] = px[i + 2] = 0;
    }
    m.putImageData(d, 0, y);
    if (y + bh < h) yield;
  }
}
/** A mask made only of opaque white and black fills (the arms raised from behind the body: white keeps, black hides). */
function plainMask(kids: N[], s: St): boolean {
  for (const k of kids) {
    if (k.a.opacity && +k.a.opacity !== 1) return false;
    const ss = inherit(s, k.a);
    if (k.t === 'g') { if (!plainMask(k.k, ss)) return false; continue; }
    if (!SHAPE.has(k.t)) continue;
    if (k.t === 'line' || ss.stroke !== 'none' || ss.fo !== 1 || !(WHITE.test(ss.fill) || BLACK.test(ss.fill))) return false;
  }
  return true;
}
/** Such a mask drawn straight into alpha, white painted on and black cut out: the same as its luminance (also on the
 *  anti-aliased edges) without reading the pixels back. */
function maskShapes(c: Ctx, kids: N[], m: M, s: St) {
  for (const k of kids) {
    const mm = k.a.transform ? mul(m, tf(k.a.transform)) : m, ss = inherit(s, k.a);
    if (k.t === 'g') { maskShapes(c, k.k, mm, ss); continue; }
    if (!SHAPE.has(k.t)) continue;
    const p = outline(k);
    if (!p) continue;
    c.setTransform(...mm);
    c.globalCompositeOperation = BLACK.test(ss.fill) ? 'destination-out' : 'source-over';
    c.fillStyle = '#fff'; c.fill(p, ss.fr);
  }
  c.globalCompositeOperation = 'source-over';
}
function paint(c: Ctx, n: N, m: M, s: St, alpha: number) {
  const p = outline(n);
  if (!p) return;
  c.setTransform(...m);
  if (s.fill !== 'none' && n.t !== 'line') {
    c.globalAlpha = alpha * s.fo; c.fillStyle = s.fill; c.fill(p, s.fr);
  }
  if (s.stroke !== 'none' && s.sw > 0) {
    c.globalAlpha = alpha * s.so; c.strokeStyle = s.stroke; c.lineWidth = s.sw; c.lineCap = s.lc; c.lineJoin = s.lj; c.miterLimit = s.ml;
    c.setLineDash(s.da); c.stroke(p);
  }
  c.globalAlpha = 1;
}
/** Fills the shapes of a clip path or mask (each with its own transform) on `c`, in the user space `m`. */
function shapes(c: Ctx, kids: N[], m: M, s: St, P: Pass, fillOnly: boolean) {
  for (const k of kids) {
    const mm = k.a.transform ? mul(m, tf(k.a.transform)) : m;
    if (k.t === 'g') { shapes(c, k.k, mm, inherit(s, k.a), P, fillOnly); continue; }
    if (!SHAPE.has(k.t)) continue;
    const ss = inherit(s, k.a);
    if (fillOnly) { const p = outline(k); if (p) { c.setTransform(...mm); c.fillStyle = '#000'; c.fill(p, (k.a['clip-rule'] as CanvasFillRule) ?? 'nonzero'); } }
    else paint(c, k, mm, ss, k.a.opacity ? +k.a.opacity : 1);
  }
}
function draw(c: Ctx, n: N, m: M, s: St, P: Pass, kept: boolean) { for (const _ of steps(c, n, m, s, P, kept)); }
/** draw(), one shape at a time: it pauses after each shape and each layer step, its layers kept until it goes on, so a
 *  picture can be painted over several frames (the page's fallback where canvases in workers are not trusted). `m` is
 *  always the full picture's matrix; `o` = where the canvas drawn on lies in the picture, `cb` = the part of it the clips
 *  round this shape leave (a layer covers only the box its shapes, clip and mask can reach inside `cb`: whole-picture
 *  layers were ~90 % of the time, copied back and forth). */
function* steps(c: Ctx, n: N, m: M, s: St, P: Pass, kept: boolean, o: Box = [0, 0, P.w, P.h], cb: Box = o): Generator<void, void, void> {
  if (n.t === 'clipPath' || n.t === 'mask' || n.t === 'defs' || n.a.display === 'none') return;
  if (!kept) { if (P.keep.has(n)) kept = true; else if (!P.on.has(n)) return; }
  const mm = n.a.transform ? mul(m, tf(n.a.transform)) : m;
  P.seen?.(n, mm);
  const ss = inherit(s, n.a), op = n.a.opacity ? +n.a.opacity : 1;
  const leaf = SHAPE.has(n.t);
  const clip = kept || !P.free ? ref(n.a['clip-path'], P.ids) : undefined;
  const mask = ref(n.a.mask, P.ids);
  const both = leaf && ss.fill !== 'none' && ss.stroke !== 'none';
  const lay = !!mask || (!!clip && clip.k.length !== 1) || (op < 1 && (!leaf || both));
  // The layer's box: what the group's own shapes can reach, cut down to its clip and its mask's white (each only when known).
  let L = o;
  const b: Box = [cb[0], cb[1], cb[2], cb[3]];
  const within = (kids: N[], s0: St, white: boolean, fill: boolean) => {
    const k: Box = [Infinity, Infinity, -Infinity, -Infinity];
    if (!boxOf(kids, mm, s0, k, white, fill)) return;
    b[0] = Math.max(b[0], Math.floor(k[0]) - 2); b[1] = Math.max(b[1], Math.floor(k[1]) - 2);
    b[2] = Math.min(b[2], Math.ceil(k[2]) + 2); b[3] = Math.min(b[3], Math.ceil(k[3]) + 2);
  };
  if (clip) within(clip.k, ST0, false, true);
  if (lay) {
    within(leaf ? [{ ...n, a: { ...n.a, transform: '' } }] : n.k, ss, false, false);
    if (mask) within(mask.k, ST0, plainMask(mask.k, ST0), false);
    L = b[2] > b[0] && b[3] > b[1] ? b : [o[0], o[1], o[0] + 1, o[1] + 1];
  }
  const inner: Box = lay ? L : b[2] > b[0] && b[3] > b[1] ? b : [cb[0], cb[1], cb[0], cb[1]];
  const w = L[2] - L[0], h = L[3] - L[1];
  const t = lay ? ctx2d(canvas(w, h), true) : c;
  if (lay) yield;
  t.save();
  if (clip && clip.k.length === 1) {
    const k = clip.k[0], km = k.a.transform ? mul(mm, tf(k.a.transform)) : mm, p = SHAPE.has(k.t) ? outline(k) : null;
    if (p) { t.setTransform(...shift(km, L)); t.clip(p, (k.a['clip-rule'] as CanvasFillRule) ?? 'nonzero'); }
  }
  if (leaf) { if (kept) { paint(t, n, shift(mm, L), ss, lay ? 1 : op); yield; } }
  else for (const k of n.k) yield* steps(t, k, mm, ss, P, kept, L, inner);
  t.restore();
  if (!lay) return;
  // A clip of several shapes, a mask: cut the layer down to them; then the layer goes on with its opacity.
  // in bands of rows (clipped, so destination-in leaves the rest alone), a step each
  const rows = Math.max(1, Math.floor(60000 / Math.max(1, w)));
  function* cut(k: Ctx) {
    for (let y = 0; y < h; y += rows) {
      t.save(); t.setTransform(1, 0, 0, 1, 0, 0); t.beginPath(); t.rect(0, y, w, rows); t.clip();
      t.globalCompositeOperation = 'destination-in'; t.drawImage(k.canvas, 0, 0); t.restore();
      if (y + rows < h) yield;
    }
  }
  if (clip && clip.k.length !== 1) { const k = ctx2d(canvas(w, h), true); shapes(k, clip.k, shift(mm, L), ST0, P, true); yield; yield* cut(k); yield; }
  if (mask) {
    const k = ctx2d(canvas(w, h), true);
    if (plainMask(mask.k, ST0)) maskShapes(k, mask.k, shift(mm, L), ST0);
    else { shapes(k, mask.k, shift(mm, L), ST0, P, false); yield; yield* lumBands(k, w, h); }
    yield;
    yield* cut(k);
    yield;
  }
  c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.globalAlpha = op; c.drawImage(t.canvas, L[0] - o[0], L[1] - o[1]); c.restore();
  yield;
}

/** The box of a picture's pixels that show (x1 < 0: none): rows from the top and the bottom, then only the columns
 *  outside the box found so far (most of a figure's pixels are never looked at one by one). */
function covers(c: Ctx, w: number, h: number): [number, number, number, number] {
  const d = c.getImageData(0, 0, w, h).data, a = new Uint32Array(d.buffer, d.byteOffset, w * h);
  const lit = (y: number) => { for (let i = y * w, e = i + w; i < e; i++) if (a[i]) return true; return false; };
  let y0 = 0;
  while (y0 < h && !lit(y0)) y0++;
  if (y0 === h) return [0, 0, -1, -1];
  let y1 = h - 1;
  while (y1 > y0 && !lit(y1)) y1--;
  let x0 = w, x1 = -1;
  for (let y = y0; y <= y1; y++) {
    const r = y * w;
    for (let x = 0; x < x0; x++) if (a[r + x]) { x0 = x; break; }
    for (let x = w - 1; x > x1; x--) if (a[r + x]) { x1 = x; break; }
  }
  return [x0, y0, x1, y1];
}
/** Draws `keep` of the drawing on the player's pixel grid (1 unit = `px` pixels) and keeps what it covers, as a picture
 *  placed in the drawing's units. */
async function shot(d: Doc, keep: N[], px: number, o: { free?: boolean; seen?: (n: N, m: M) => void } = {}): Promise<Part | null> {
  if (!keep.length) return null;
  const w = Math.round(VB.w * px), h = Math.round(VB.h * px);
  const on = new Set<N>();
  for (const k of keep) for (let u = k.up; u; u = u.up) on.add(u);
  const P: Pass = { ids: d.ids, w, h, keep: new Set(keep), on, free: !!o.free, seen: o.seen };
  const cv = canvas(w, h), c = ctx2d(cv, true);
  draw(c, d.root, [px, 0, 0, px, -VB.x * px, -VB.y * px], ST0, P, false);
  // What it covers.
  const [x0, y0, x1, y1] = covers(c, w, h);
  if (x1 < 0) return null;
  const bw = x1 - x0 + 1, bh = y1 - y0 + 1;
  let bm: Img;
  if (typeof createImageBitmap !== 'undefined') bm = await createImageBitmap(cv, x0, y0, bw, bh);
  else { const k = canvas(bw, bh); ctx2d(k).drawImage(cv, x0, y0, bw, bh, 0, 0, bw, bh); bm = k; }
  return { bm, x: VB.x + x0 / px, y: VB.y + y0 / px, w: bw / px, h: bh / px };
}
const union = (p: Part, q?: Part | null): [number, number, number, number] => {
  if (!q) return [p.x, p.y, p.w, p.h];
  const x = Math.min(p.x, q.x), y = Math.min(p.y, q.y);
  return [x, y, Math.max(p.x + p.w, q.x + q.w) - x, Math.max(p.y + p.h, q.y + q.h) - y];
};

/** A pose of the player's: a feeling's, the wave (`wave`), the rest with what is held cut out to swing it (`swing`), or
 *  both arms raised in a cheer over what stands in front (`up`: a rahl stays on the floor). */
export type Pose = '' | 'wave' | 'swing' | 'up' | 'one' | PoseName;
/** A rider comes out of its saddle onto the box it was drawn in (its pieces move as anyone's; the player puts them back
 *  in the saddle), so the mount, the near side and the reins are only drawn by the ride kit (`r`). */
function unride(d: Doc) {
  const r = first(d.root, (n) => has(n, 'fg-rider'));
  if (!r || !r.up) return;
  const inner = r.k.find((n) => n.a['clip-path']) ?? r, p = r.up;
  p.k.splice(p.k.indexOf(r), 1, ...inner.k);
  for (const k of inner.k) k.up = p;
}
/** A ridden mount cut as the live one is (animalActor.ts `animalLayer()`): the parts the gait moves (legs, head, tail,
 *  wings, a camel's tassels), each about its point, and the runs of everything else between them, in drawing order. */
async function rideKit(d: Doc, px: number): Promise<RideKit | null> {
  const m = first(d.root, (n) => has(n, 'fg-mount')), r = first(d.root, (n) => has(n, 'fg-rider')), fr = first(d.root, (n) => has(n, 'fg-rf'));
  if (!m || !r) return null;
  const [tx, sx, s] = (m.a['data-t'] ?? '100 1 1').split(' ').map(Number);
  const at = (ax: number, ay: number): [number, number] => [tx + sx * ax, 249 + s * ay];
  const KS = ['an-t', 'an-g', 'an-h', 'an-w', 'an-q'];
  const isPart = (n: N) => KS.some((c) => has(n, c));
  const under = (n: N): boolean => n.k.some((k) => isPart(k) || under(k));
  type It = { part: N } | { run: N[] } | { sh: N };
  const its: It[] = [];
  const walk = (n: N) => {
    for (const c of n.k) {
      if (['defs', 'clipPath', 'mask', 'linearGradient', 'radialGradient'].includes(c.t)) continue;
      if (has(c, 'an-sh')) { its.push({ sh: c }); continue; }
      if (isPart(c)) { its.push({ part: c }); continue; }
      if (under(c)) { walk(c); continue; }
      const last = its[its.length - 1];
      if (last && 'run' in last) last.run.push(c); else its.push({ run: [c] });
    }
  };
  walk(m);
  const items: RideItem[] = [];
  let sh: Part | null = null, leg = 0;
  for (const it of its) {
    if ('sh' in it) { sh = await shot(d, [it.sh], px); continue; }
    if ('run' in it) { items.push({ k: 'run', p: await shot(d, it.run, px) }); continue; }
    const p = it.part, k = KS.find((c) => has(p, c))!.slice(3) as RideItem['k'];
    const [ox, oy] = (p.a['data-o'] ?? '0 0').split(' ').map(Number);
    items.push({ k, p: await shot(d, [p], px), o: at(ox, oy), ...(k === 'g' ? { leg: leg++ } : {}) });
  }
  const rn = fr && first(fr, (n) => has(n, 'fg-rn'));
  const reins = rn ? await shot(d, [rn], px) : null;
  let front: Part | null = null;
  if (fr) { const back = rn ? cut(rn) : () => {}; front = await shot(d, [fr], px); back(); }
  const kind = m.a['data-k'] ?? 'horse', camel = kind === 'camel';
  const [rx, ry, R, ay] = (r.a['data-r'] ?? '0 0 1 212').split(' ').map(Number);
  const hd = items.find((i) => i.k === 'h');
  return { kind, items, sh, front, reins, at: [rx, ry, R, ay], body: at(0, camel ? -206 : -170), head: hd?.o ?? at(0, -200), rear: at(-66, 0), dust: [at(-66, 0), at(74, 0)] };
}
/** The pieces of one character in one pose and face, `px` pixels per unit (`want`: b body, f held in front, u raised arm, o over the eyes,
 *  a waving forearm, h head, e eyes, m what is held (to swing it), r a ridden mount). */
export async function pieces(code: string, pose: Pose, face: Xp | null, want: string, px: number, turn = 0): Promise<Record<string, Piece>> {
  const f = parse(code);
  if (!f) return {};
  const out: Record<string, Piece> = {};
  const ride = rides(f);
  // Turned round (`turn` degrees, a spin): the body without the arms that act (as the pose's body) and the head whole,
  // its face drawn on it and slid round (figure.ts headTurn); the eyes go with it. A rider never turns.
  if (turn % 360) {
    if (ride) return out;
    if (want.includes('b')) {
      const d = read(figureSvg(f, { still: true, turn }));
      const off = pose === 'wave' ? ['fg-tarm'] : pose === 'one' ? ['fg-tarm0'] : [];
      for (const n of all(d.root, (n) => off.some((c) => has(n, c)))) cut(n);
      const bob = first(d.root, (n) => has(n, 'fg-bob'));
      out.b = { k: 'b', p: await shot(d, bob ? bob.k.filter((n) => !['fg-head', 'fg-fore', 'fg-up', 'fg-wv'].some((c) => has(n, c))) : [], px) };
    }
    if (want.includes('h')) {
      const d = read(figureSvg(f, { still: true, turn, ...(face ? { xp: face } : {}) }));
      const head = first(d.root, (n) => has(n, 'fg-head'));
      const p = head ? await shot(d, [head], px) : null;
      if (p) out.h = { k: 'h', p };
    }
    return out;
  }
  const svg = (o: Parameters<typeof figureSvg>[1]) => figureSvg(f, ride ? { ...o, ride: true } : o);
  if (want.includes('r')) out.r = { k: 'r', p: ride ? await rideKit(read(svg({ still: true })), px) : null };
  // Body and what is held over the head: the pose's. A waving body has its resting arms (and what they hold) taken
  // off, the raised arm on a part of its own and the forearm that waves on another.
  if (/[bfuam]/.test(want)) {
    const act = pose === 'wave' || pose === 'up';
    const d = read(act ? svg({ actor: true }) : svg({ still: true, ...(pose && pose !== 'swing' && pose !== 'one' ? { pose } : {}) }));
    if (ride) unride(d);
    if (pose === 'wave') for (const n of all(d.root, (n) => has(n, 'fg-arms') || has(n, 'fg-up'))) cut(n);
    // Held in the right hand (the bendy player): the free left arm taken off, the right one keeps the item.
    if (pose === 'one') for (const n of all(d.root, (n) => has(n, 'fg-ab'))) cut(n);
    if (pose === 'up') {
      // Both arms up; what stands in front (a rahl, a book) stays where it was.
      for (const n of all(d.root, (n) => has(n, 'fg-wv'))) cut(n);
      const holds = (n: N): boolean => has(n, 'fg-item') || n.k.some(holds);
      const strip = (n: N) => { for (const k of [...n.k]) if (!has(k, 'fg-item')) { if (holds(k)) strip(k); else cut(k); } };
      for (const n of all(d.root, (n) => has(n, 'fg-arms'))) strip(n);
    }
    // What is held, alone, about its grip (`data-o`, the item's units): the player swings it.
    const item = pose === 'swing' ? first(d.root, (n) => has(n, 'fg-item')) : undefined;
    if (want.includes('m')) {
      let o: [number, number] = [100, 200];
      const [gx, gy] = (item?.a['data-o'] ?? '0 0').split(' ').map(Number);
      const p = item ? await shot(d, [item], px, { seen: (n, m) => { if (n === item) o = [VB.x + (m[0] * gx + m[2] * gy + m[4]) / px, VB.y + (m[1] * gx + m[3] * gy + m[5]) / px]; } }) : null;
      out.m = { k: 'm', p: p ? { ...p, o } : null };
    }
    if (item) cut(item);
    const bob = first(d.root, (n) => has(n, 'fg-bob'));
    if (want.includes('b')) {
      const body = bob ? bob.k.filter((n) => !['fg-head', 'fg-fore', 'fg-up', 'fg-wv'].some((c) => has(n, c))) : [];
      out.b = { k: 'b', p: await shot(d, body, px) };
    }
    if (want.includes('f')) out.f = { k: 'f', p: await shot(d, all(d.root, (n) => has(n, 'fg-fore')), px) };
    const wv = first(d.root, (n) => has(n, 'fg-wv')), arm = wv && first(wv, (n) => has(n, 'fg-wave-arm'));
    if (want.includes('a')) {
      let a: ArmPart | null = null;
      const p = arm ? await shot(d, [arm], px) : null;
      if (arm && p) {
        const m = /transform-origin:\s*([-\d.]+)px\s+([-\d.]+)px/.exec(arm.a.style ?? '');
        a = { ...p, o: m ? [+m[1], +m[2]] : [p.x, p.y + p.h] };
      }
      out.a = { k: 'a', p: a };
    }
    if (want.includes('u')) {
      if (arm) cut(arm);
      const up = pose === 'up' ? first(d.root, (n) => has(n, 'fg-up')) : wv;
      out.u = { k: 'u', p: up ? await shot(d, [up], px) : null };
    }
  }
  // The head without its eyes, and the eyes cut into whites, pupils and lids.
  if (/[he]/.test(want)) {
    const d = read(figureSvg(f, { still: true, ...(face ? { xp: face } : {}) }));
    const head = first(d.root, (n) => has(n, 'fg-head'));
    const eyes = head && first(head, (n) => has(n, 'fg-eyes'));
    // What the face draws after its eyes (nose, mouth, brows, glasses…), when asked for on its own (`o`): it lies over
    // the eyes' lids (a happy face's raised cheeks), so the native stage draws it after them.
    const over: N[] = [];
    if (eyes && head && want.includes('o')) for (let n: N = eyes; n !== head && n.up; n = n.up) over.push(...n.up.k.slice(n.up.k.indexOf(n) + 1));
    if (head && want.includes('h')) {
      const backs = [eyes, ...over].filter((n): n is N => !!n).map(cut);
      const p = await shot(d, [head], px);
      backs.reverse().forEach((b) => b());
      if (p) out.h = { k: 'h', p };
    }
    if (over.length) out.o = { k: 'o', p: await shot(d, over, px) };
    if (eyes && want.includes('e')) {
      const shut = has(eyes, 'shut');
      const whites = eyes.k.filter((n) => n.t === 'rect'), lids = eyes.k.filter((n) => n.t === 'path');
      const pus = all(eyes, (n) => has(n, 'fg-pu'));
      let e: EyesPart;
      if (shut || !whites.length || !pus.length) {
        const whole = await shot(d, [eyes], px);
        e = { whole: whole ?? undefined, blink: !shut, c: whole ? [whole.x + whole.w / 2, whole.y + whole.h / 2] : [100, 100], s: [1, 1] };
      } else {
        let s: [number, number] = [1, 1];
        const white = await shot(d, whites, px);
        // The pupils without the clip that holds them inside the whites (the player clips them where they look).
        const pupil = await shot(d, pus, px, { free: true, seen: (n, m) => { if (has(n, 'fg-pu')) s = [Math.hypot(m[0], m[1]) / px, Math.hypot(m[2], m[3]) / px]; } });
        const lid = await shot(d, lids, px);
        const b = white ? union(white, lid) : [100, 100, 0, 0];
        e = { white: white ?? undefined, pupil: pupil ?? undefined, lid: lid ?? undefined, blink: true, c: [b[0] + b[2] / 2, b[1] + b[3] / 2], s };
      }
      out.e = { k: 'e', p: e };
    }
  }
  return out;
}

/** The bitmaps in a set of pieces (to transfer them to the player's worker). */
export function bitmaps(ps: Record<string, Piece>): Transferable[] {
  const out: Transferable[] = [];
  const add = (p?: Part | null) => { if (p && typeof ImageBitmap !== 'undefined' && p.bm instanceof ImageBitmap) out.push(p.bm); };
  for (const x of Object.values(ps)) {
    if (x.k === 'e') { add(x.p.whole); add(x.p.white); add(x.p.pupil); add(x.p.lid); }
    else if (x.k === 'r') { if (x.p) { x.p.items.forEach((i) => add(i.p)); add(x.p.sh); add(x.p.front); add(x.p.reins); } }
    else add(x.p);
  }
  return out;
}

/** The reader and the drawing step, for the native player's picture worker (src/native/stageBuild.ts), which cuts a
 *  character in a few more ways (a body with its arms taken off for a feeling) and draws the feelings' arm pieces. */
/** Paints `keep` of the drawing straight into `c` on the same grid as `shot` (1 unit = `px` pixels, VB's corner at 0, 0),
 *  one shape per step of the returned generator: call next() until the frame's time is used, go on next frame. */
function paintInto(c: Ctx, d: Doc, keep: N[], px: number): Generator<void, void, void> {
  const on = new Set<N>();
  for (const k of keep) for (let u = k.up; u; u = u.up) on.add(u);
  const P: Pass = { ids: d.ids, w: c.canvas.width, h: c.canvas.height, keep: new Set(keep), on, free: false };
  return steps(c, d.root, [px, 0, 0, px, -VB.x * px, -VB.y * px], ST0, P, false);
}
export const folkKit = { read, reading, shot, paint: paintInto, all, first, has, cut };
