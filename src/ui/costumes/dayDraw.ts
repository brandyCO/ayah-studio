// Our own drawing of the everyday moments' SVG pictures on a canvas, for the phone file (daySuit.ts): no DOM and no browser SVG
// renderer, so the whole file is made in a worker and the page does no work for it (a browser draws an SVG picture only on the page).
// Taken from the path people's drawing (folkDraw.ts) and grown to all the moments' pictures use: groups with transforms, paths,
// rectangles, circles, ellipses, lines; fills and strokes (colours and gradients), opacity, clip paths and masks. A mask of plain
// white shapes is a clip (the ink finish's masks all are); a white mask with soft edges cuts by its alpha; any other by its luminance.

type M = [number, number, number, number, number, number];
type Ctx = OffscreenCanvasRenderingContext2D | CanvasRenderingContext2D;
interface N { t: string; a: Record<string, string>; k: N[]; up: N | null; p?: Path2D | null; b?: [number, number, number, number] | null; w?: 0 | 1 | 2 }
interface Doc { root: N; ids: Map<string, N> }

// ---------- reading the SVG text (elements with quoted attributes, no text, no comments)
function read(src: string): Doc {
  const ids = new Map<string, N>(), root: N = { t: '#', a: {}, k: [], up: null };
  let cur = root, m: RegExpExecArray | null, x: RegExpExecArray | null;
  const tag = /<(\/?)([a-zA-Z][\w-]*)((?:\s+[\w:-]+="[^"]*")*)\s*(\/?)>/g, att = /([\w:-]+)="([^"]*)"/g;
  while ((m = tag.exec(src))) {
    if (m[1]) { cur = cur.up ?? root; continue; }
    const a: Record<string, string> = {};
    att.lastIndex = 0;
    while ((x = att.exec(m[3]))) a[x[1]] = x[2];
    const n: N = { t: m[2], a, k: [], up: cur };
    cur.k.push(n);
    if (a.id) ids.set(a.id, n);
    if (!m[4]) cur = n;
  }
  return { root, ids };
}

// ---------- 2D matrices [a b c d e f], as canvas setTransform takes them
const mul = (p: M, q: M): M => [p[0] * q[0] + p[2] * q[1], p[1] * q[0] + p[3] * q[1], p[0] * q[2] + p[2] * q[3], p[1] * q[2] + p[3] * q[3],
  p[0] * q[4] + p[2] * q[5] + p[4], p[1] * q[4] + p[3] * q[5] + p[5]];
const NUM = /-?(?:\d+\.?\d*|\.\d+)(?:e[-+]?\d+)?/gi;
const nums = (s: string) => (s.match(NUM) ?? []).map(Number);
function tf(s: string): M {
  let m: M = [1, 0, 0, 1, 0, 0], x: RegExpExecArray | null;
  const re = /(matrix|translate|scale|rotate|skewX|skewY)\s*\(([^)]*)\)/g;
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
const mt = (n: N, m: M) => (n.a.transform ? mul(m, tf(n.a.transform)) : m);

// ---------- shapes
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
/** A shape's outline in its own units (made once per shape and kept with the drawing, which is often drawn more than once). */
function outline(n: N): Path2D | null {
  if (n.p !== undefined) return n.p;
  const a = n.a;
  let p: Path2D | null = new Path2D();
  if (n.t === 'path') p = a.d ? new Path2D(a.d) : null;
  else if (n.t === 'rect') {
    const x = n0(a.x), y = n0(a.y), w = n0(a.width), h = n0(a.height);
    let rx = a.rx !== undefined ? n0(a.rx) : n0(a.ry), ry = a.ry !== undefined ? n0(a.ry) : rx;
    rx = Math.min(Math.max(rx, 0), w / 2); ry = Math.min(Math.max(ry, 0), h / 2);
    if (w <= 0 || h <= 0) p = null;
    else if (!rx || !ry) p.rect(x, y, w, h);
    else {
      const H = Math.PI / 2;
      p.moveTo(x + rx, y); p.lineTo(x + w - rx, y); p.ellipse(x + w - rx, y + ry, rx, ry, 0, -H, 0);
      p.lineTo(x + w, y + h - ry); p.ellipse(x + w - rx, y + h - ry, rx, ry, 0, 0, H);
      p.lineTo(x + rx, y + h); p.ellipse(x + rx, y + h - ry, rx, ry, 0, H, 2 * H);
      p.lineTo(x, y + ry); p.ellipse(x + rx, y + ry, rx, ry, 0, 2 * H, 3 * H); p.closePath();
    }
  } else if (n.t === 'circle') { const r = n0(a.r); if (r <= 0) p = null; else { p.arc(n0(a.cx), n0(a.cy), r, 0, 2 * Math.PI); p.closePath(); } }
  else if (n.t === 'ellipse') { const rx = n0(a.rx), ry = n0(a.ry); if (rx <= 0 || ry <= 0) p = null; else { p.ellipse(n0(a.cx), n0(a.cy), rx, ry, 0, 0, 2 * Math.PI); p.closePath(); } }
  else if (n.t === 'line') { p.moveTo(n0(a.x1), n0(a.y1)); p.lineTo(n0(a.x2), n0(a.y2)); }
  else {
    const v = nums(a.points ?? '');
    if (v.length < 4) p = null;
    else { p.moveTo(v[0], v[1]); for (let i = 2; i + 1 < v.length; i += 2) p.lineTo(v[i], v[i + 1]); if (n.t === 'polygon') p.closePath(); }
  }
  return (n.p = p);
}
/** A shape's box in its own units, for a gradient spread over it (objectBoundingBox): a path's from its points and handles. */
function box(n: N): [number, number, number, number] | null {
  if (n.b !== undefined) return n.b;
  const a = n.a;
  if (n.t === 'rect') return (n.b = [n0(a.x), n0(a.y), n0(a.width), n0(a.height)]);
  if (n.t === 'circle') { const r = n0(a.r); return (n.b = [n0(a.cx) - r, n0(a.cy) - r, 2 * r, 2 * r]); }
  if (n.t === 'ellipse') { const rx = n0(a.rx), ry = n0(a.ry); return (n.b = [n0(a.cx) - rx, n0(a.cy) - ry, 2 * rx, 2 * ry]); }
  const v: number[] = [];
  if (n.t === 'path') {
    // (absolute and relative commands followed point by point; an arc counts its end and its radii round both ends)
    let x = 0, y = 0, sx = 0, sy = 0;
    for (const c of (a.d ?? '').match(/[a-zA-Z][^a-zA-Z]*/g) ?? []) {
      const k = c[0], up = k.toUpperCase(), rel = k !== up, q = nums(c.slice(1));
      if (up === 'Z') { x = sx; y = sy; continue; }
      const step = { M: 2, L: 2, T: 2, H: 1, V: 1, C: 6, S: 4, Q: 4, A: 7 }[up] ?? 2;
      for (let i = 0; i + step <= q.length; i += step) {
        const ox = rel ? x : 0, oy = rel ? y : 0;
        if (up === 'H') x = ox + q[i];
        else if (up === 'V') y = oy + q[i];
        else if (up === 'A') { const r = Math.max(q[i], q[i + 1]); v.push(x - r, y - r, x + r, y + r); x = ox + q[i + 5]; y = oy + q[i + 6]; v.push(x - r, y - r, x + r, y + r); }
        else { for (let j = 0; j < step - 2; j += 2) v.push(ox + q[i + j], oy + q[i + j + 1]); x = ox + q[i + step - 2]; y = oy + q[i + step - 1]; }
        v.push(x, y);
        if (up === 'M' && i === 0) { sx = x; sy = y; }
      }
    }
  } else v.push(...nums(a.points ?? `${a.x1} ${a.y1} ${a.x2} ${a.y2}`));
  if (v.length < 2) return (n.b = null);
  let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
  for (let i = 0; i + 1 < v.length; i += 2) { x0 = Math.min(x0, v[i]); x1 = Math.max(x1, v[i]); y0 = Math.min(y0, v[i + 1]); y1 = Math.max(y1, v[i + 1]); }
  return (n.b = [x0, y0, x1 - x0, y1 - y0]);
}
const ref = (u: string | undefined, ids: Map<string, N>) => { const m = u && /url\(\s*#([^)\s]+)\s*\)/.exec(u); return m ? ids.get(m[1]) : undefined; };
const pc = (v: string | undefined, d: number) => (v === undefined ? d : v.endsWith('%') ? parseFloat(v) / 100 : parseFloat(v));
/** A fill or stroke: a colour, or a gradient (in the shape's units, or spread over its box). */
function style(c: Ctx, v: string, n: N, ids: Map<string, N>): string | CanvasGradient | null {
  const g = v.startsWith('url') ? ref(v, ids) : undefined;
  if (!g) return v.startsWith('url') ? null : v;
  let G: CanvasGradient;
  const a = g.a, user = a.gradientUnits === 'userSpaceOnUse';
  const b = user ? null : box(n);
  if (!user && (!b || !b[2] || !b[3])) return null;
  const X = (u: number) => (b ? b[0] + u * b[2] : u), Y = (u: number) => (b ? b[1] + u * b[3] : u);
  if (g.t === 'radialGradient') {
    const cx = pc(a.cx, 0.5), cy = pc(a.cy, 0.5), r = pc(a.r, 0.5), fx = pc(a.fx, cx), fy = pc(a.fy, cy);
    // (spread over a box that is not square, the circle is an oval: drawn as a circle in the box's own units)
    if (b && b[2] !== b[3]) { G = c.createRadialGradient(fx, fy, 0, cx, cy, r); (G as CanvasGradient & { box?: number[] }).box = b; }
    else G = c.createRadialGradient(X(fx), Y(fy), 0, X(cx), Y(cy), b ? r * b[2] : r);
  } else G = c.createLinearGradient(X(pc(a.x1, 0)), Y(pc(a.y1, 0)), X(pc(a.x2, 1)), Y(pc(a.y2, 0)));
  for (const s of g.k) {
    if (s.t !== 'stop') continue;
    const o = Math.max(0, Math.min(1, pc(s.a.offset, 0))), op = s.a['stop-opacity'] !== undefined ? +s.a['stop-opacity'] : 1;
    G.addColorStop(o, op < 1 ? rgba(s.a['stop-color'] ?? '#000', op) : s.a['stop-color'] ?? '#000');
  }
  return G;
}
function rgba(c: string, o: number) {
  let h = c.trim().toLowerCase();
  if (h === 'white') h = '#fff'; else if (h === 'black') h = '#000';
  if (/^#[0-9a-f]{3}$/.test(h)) h = '#' + [...h.slice(1)].map((q) => q + q).join('');
  if (!/^#[0-9a-f]{6}$/.test(h)) return c;
  return `rgba(${parseInt(h.slice(1, 3), 16)},${parseInt(h.slice(3, 5), 16)},${parseInt(h.slice(5, 7), 16)},${o})`;
}
function fillWith(c: Ctx, p: Path2D, m: M, st: string | CanvasGradient, rule: CanvasFillRule, stroke: boolean) {
  const b = (st as CanvasGradient & { box?: number[] }).box;
  if (b) { c.save(); c.setTransform(...mul(m, [b[2], 0, 0, b[3], b[0], b[1]])); }
  if (b) {
    // (an oval gradient: the shape drawn in the box's units, so the gradient's circle is stretched to the box)
    const q = new Path2D(); q.addPath(p, new DOMMatrix([1 / b[2], 0, 0, 1 / b[3], -b[0] / b[2], -b[1] / b[3]]));
    if (stroke) c.stroke(q); else c.fill(q, rule);
    c.restore();
    return;
  }
  if (stroke) c.stroke(p); else c.fill(p, rule);
}
function paint(c: Ctx, n: N, m: M, s: St, alpha: number, ids: Map<string, N>) {
  const p = outline(n);
  if (!p) return;
  c.setTransform(...m);
  if (s.fill !== 'none' && n.t !== 'line') {
    const f = style(c, s.fill, n, ids);
    if (f) { c.globalAlpha = alpha * s.fo; c.fillStyle = f; fillWith(c, p, m, f, s.fr, false); }
  }
  if (s.stroke !== 'none' && s.sw > 0) {
    const f = style(c, s.stroke, n, ids);
    if (f) {
      c.globalAlpha = alpha * s.so; c.strokeStyle = f; c.lineWidth = s.sw; c.lineCap = s.lc; c.lineJoin = s.lj; c.miterLimit = s.ml;
      c.setLineDash(s.da); fillWith(c, p, m, f, s.fr, true);
    }
  }
  c.globalAlpha = 1;
}

// ---------- groups, clips and masks
interface Pass { ids: Map<string, N>; w: number; h: number; spare: Ctx[] }
/** A clear canvas the size of the picture, for a group drawn apart (given back when used). */
function layer(P: Pass): Ctx {
  const c = P.spare.pop();
  if (c) { c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, P.w, P.h); return c; }
  return (typeof OffscreenCanvas !== 'undefined' ? new OffscreenCanvas(P.w, P.h) : Object.assign(document.createElement('canvas'), { width: P.w, height: P.h }))
    .getContext('2d', { willReadFrequently: true }) as Ctx;
}
/** One outline of all a clip path's (or plain white mask's) shapes, in user space `m`, or null if it cannot be one. */
function clipOf(kids: N[], m: M, base: M): { p: Path2D; rule: CanvasFillRule } | null {
  const all = new Path2D();
  let rule: CanvasFillRule | '' = '', n = 0;
  const walk = (ks: N[], mm: M): boolean => {
    for (const k of ks) {
      const km = mt(k, mm);
      if (k.t === 'g') { if (!walk(k.k, km)) return false; continue; }
      if (!SHAPE.has(k.t)) continue;
      const p = outline(k);
      if (!p) continue;
      // canvas joins the shapes into one path, where two overlapping shapes turning opposite ways cancel out; SVG takes their union
      if (++n > 1) return false;
      const r = ((k.a['clip-rule'] ?? k.a['fill-rule']) as CanvasFillRule) ?? 'nonzero';
      if (rule && r !== rule) return false;
      rule = r;
      const inv = invert(base), q = mul(inv, km);
      all.addPath(p, new DOMMatrix(q));
    }
    return true;
  };
  if (!walk(kids, m)) return null;
  return { p: all, rule: rule || 'nonzero' };
}
function invert(m: M): M {
  const d = m[0] * m[3] - m[1] * m[2];
  return [m[3] / d, -m[1] / d, -m[2] / d, m[0] / d, (m[2] * m[5] - m[3] * m[4]) / d, (m[1] * m[4] - m[0] * m[5]) / d];
}
const WHITE = new Set(['#fff', '#ffffff', 'white']);
/** How a mask cuts: 2 = plain white shapes (a clip), 1 = white with soft edges or see-through (its alpha), 0 = by luminance. */
function maskKind(mask: N, ids: Map<string, N>): 0 | 1 | 2 {
  if (mask.w !== undefined) return mask.w;
  let kind: 0 | 1 | 2 = 2;
  const walk = (ks: N[], s: St, op: number) => {
    for (const k of ks) {
      const ss = inherit(s, k.a), o = op * (k.a.opacity ? +k.a.opacity : 1);
      if (k.t === 'g') { walk(k.k, ss, o); continue; }
      if (!SHAPE.has(k.t)) continue;
      const paints = [ss.fill !== 'none' ? ss.fill : '', ss.stroke !== 'none' && ss.sw > 0 ? ss.stroke : ''].filter(Boolean);
      for (const v of paints) {
        const g = v.startsWith('url') ? ref(v, ids) : undefined;
        if (g) { kind = Math.min(kind, g.k.every((st) => st.t !== 'stop' || WHITE.has((st.a['stop-color'] ?? '').toLowerCase())) ? 1 : 0) as 0 | 1 | 2; }
        else if (!WHITE.has(v.toLowerCase())) kind = 0;
      }
      if (ss.stroke !== 'none' && ss.sw > 0) kind = Math.min(kind, 1) as 0 | 1 | 2;
      if (o < 1 || ss.fo < 1 || k.a['clip-path'] || k.a.mask) kind = Math.min(kind, 1) as 0 | 1 | 2;
    }
  };
  walk(mask.k, ST0, 1);
  return (mask.w = kind);
}
/** Draws a clip path's or mask's shapes on `c`, each with its own transform, in user space `m`. */
function shapes(c: Ctx, kids: N[], m: M, s: St, P: Pass) {
  for (const k of kids) {
    const mm = mt(k, m);
    if (k.t === 'g') { shapes(c, k.k, mm, inherit(s, k.a), P); continue; }
    if (SHAPE.has(k.t)) paint(c, k, mm, inherit(s, k.a), k.a.opacity ? +k.a.opacity : 1, P.ids);
  }
}
function luminance(m: Ctx, w: number, h: number) {
  const d = m.getImageData(0, 0, w, h), px = d.data;
  for (let i = 0; i < px.length; i += 4) {
    px[i + 3] = Math.round((0.2125 * px[i] + 0.7154 * px[i + 1] + 0.0721 * px[i + 2]) * (px[i + 3] / 255));
    px[i] = px[i + 1] = px[i + 2] = 0;
  }
  m.putImageData(d, 0, 0);
}
function draw(c: Ctx, n: N, m: M, s: St, P: Pass) {
  if (n.t === 'clipPath' || n.t === 'mask' || n.t === 'defs' || n.t.endsWith('Gradient') || n.t === 'stop' || n.a.display === 'none') return;
  const mm = mt(n, m), ss = inherit(s, n.a), op = n.a.opacity ? +n.a.opacity : 1, leaf = SHAPE.has(n.t);
  const clip = ref(n.a['clip-path'], P.ids), mask = ref(n.a.mask, P.ids);
  const cp = clip ? clipOf(clip.k, mm, mm) : null, mk = mask ? maskKind(mask, P.ids) : 2;
  const mp = mask && mk === 2 ? clipOf(mask.k, mm, mm) : null;
  const both = leaf && ss.fill !== 'none' && ss.stroke !== 'none';
  const lay = (!!mask && !mp) || (!!clip && !cp) || (op < 1 && (!leaf || both));
  const t = lay ? layer(P) : c;
  t.save();
  for (const q of [cp, mp]) if (q) { t.setTransform(...mm); t.clip(q.p, q.rule); }
  if (leaf) paint(t, n, mm, ss, lay ? 1 : op, P.ids);
  else for (const k of n.k) draw(t, k, mm, ss, P);
  t.restore();
  if (!lay) return;
  const cut = (k: Ctx) => { t.save(); t.setTransform(1, 0, 0, 1, 0, 0); t.globalCompositeOperation = 'destination-in'; t.drawImage(k.canvas, 0, 0); t.restore(); P.spare.push(k); };
  if (clip && !cp) { const k = layer(P); k.save(); k.setTransform(...mm); for (const q of clip.k) if (SHAPE.has(q.t)) { const p = outline(q); if (p) { k.setTransform(...mt(q, mm)); k.fill(p, (q.a['clip-rule'] as CanvasFillRule) ?? 'nonzero'); } } k.restore(); cut(k); }
  if (mask && !mp) { const k = layer(P); for (const q of mask.k) draw(k, q, mm, ST0, P); if (!mk) luminance(k, P.w, P.h); cut(k); }
  c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.globalAlpha = op; c.drawImage(t.canvas, 0, 0); c.restore();
  P.spare.push(t);
}

// ---------- where a drawing can put ink, worked out from its numbers (no drawing): a shape's points and handles, its stroke round them,
// cut by its clip or mask; never smaller than what is drawn, a little larger where a curve stays inside its handles
type B = [number, number, number, number];
const join = (p: B | null, q: B | null): B | null => (!p ? q : !q ? p : [Math.min(p[0], q[0]), Math.min(p[1], q[1]), Math.max(p[2], q[2]), Math.max(p[3], q[3])]);
const meet = (p: B | null, q: B | null): B | null => {
  if (!p || !q) return null;
  const r: B = [Math.max(p[0], q[0]), Math.max(p[1], q[1]), Math.min(p[2], q[2]), Math.min(p[3], q[3])];
  return r[0] < r[2] && r[1] < r[3] ? r : null;
};
function shapeExtent(n: N, m: M, s: St | null): B | null {
  const b = box(n);
  if (!b) return null;
  // (with no paint given (a clip's shape) only its fill counts)
  const fill = !s || (s.fill !== 'none' && n.t !== 'line' && s.fo > 0), line = !!s && s.stroke !== 'none' && s.sw > 0 && s.so > 0;
  if (!fill && !line) return null;
  const k = Math.max(Math.hypot(m[0], m[1]), Math.hypot(m[2], m[3]));
  const out = (line ? (s!.sw / 2) * k * Math.max(s!.lj === 'miter' ? s!.ml : 1, s!.lc === 'square' ? Math.SQRT2 : 1) : 0) + 1;
  let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
  for (const [u, v] of [[b[0], b[1]], [b[0] + b[2], b[1]], [b[0], b[1] + b[3]], [b[0] + b[2], b[1] + b[3]]]) {
    const x = m[0] * u + m[2] * v + m[4], y = m[1] * u + m[3] * v + m[5];
    x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y);
  }
  return [x0 - out, y0 - out, x1 + out, y1 + out];
}
function extentOf(n: N, m: M, s: St, ids: Map<string, N>): B | null {
  if (n.t === 'clipPath' || n.t === 'mask' || n.t === 'defs' || n.t.endsWith('Gradient') || n.t === 'stop' || n.a.display === 'none') return null;
  if (n.a.opacity !== undefined && +n.a.opacity <= 0) return null;
  const mm = mt(n, m), ss = inherit(s, n.a);
  let e: B | null = null;
  if (SHAPE.has(n.t)) e = shapeExtent(n, mm, ss);
  else for (const k of n.k) e = join(e, extentOf(k, mm, ss, ids));
  const clip = ref(n.a['clip-path'], ids), mask = ref(n.a.mask, ids);
  if (e && clip) {
    let c: B | null = null;
    const walk = (ks: N[], q: M) => { for (const k of ks) { const km = mt(k, q); if (k.t === 'g') walk(k.k, km); else if (SHAPE.has(k.t)) c = join(c, shapeExtent(k, km, null)); } };
    walk(clip.k, mm); e = meet(e, c);
  }
  if (e && mask) { let c: B | null = null; for (const k of mask.k) c = join(c, extentOf(k, mm, ST0, ids)); e = meet(e, c); }
  return e;
}
/** Where `d` can put ink with units placed by `m`, in pixels: [left, top, right, bottom], or null if nowhere. */
export const extent = (d: Drawing, m: M): B | null => extentOf(d.doc.root, m, ST0, d.doc.ids);

/** A drawing read once and drawn as often as asked. */
export interface Drawing { doc: Doc; spare: Ctx[]; w: number; h: number }
export const drawing = (svg: string): Drawing => ({ doc: read(svg), spare: [], w: 0, h: 0 });
/** Draws `d` on `c` (`w` by `h` pixels, cleared first) with units placed by `m`. */
export function drawOn(c: Ctx, d: Drawing, m: M, w: number, h: number) {
  if (d.w !== w || d.h !== h) { d.spare = []; d.w = w; d.h = h; }
  c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, w, h);
  draw(c, d.doc.root, m, ST0, { ids: d.doc.ids, w, h, spare: d.spare });
  c.setTransform(1, 0, 0, 1, 0, 0);
}
