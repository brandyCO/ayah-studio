// (A copy of turnWarp.ts for dayFigure.ts, with one fix: a filled stroke no longer gets two stroke attributes, which a picture refuses.)
// A drawing turned round its own upright axis (owner 2026-12-22: a spin is "never a flat picture rotating like paper"):
// every shape of an SVG fragment is read, its outline followed point by point, and each point carried round a body of
// revolution whose radius at each height is the drawing's own (or another drawing's) width there. So a face slides
// round the head and its far eye narrows, a robe's buttons go round its side, two shoes line up in profile, and what
// turns away from the viewer folds onto the edge and is gone. Plain text in, plain text out (figure.ts calls it, and
// folkDraw.ts draws the result like any other part), no DOM.

// ---------- reading (the same subset figure.ts writes: elements with quoted attributes, no text)
interface N { t: string; a: Record<string, string>; k: N[]; raw?: string }
function read(src: string): N {
  const root: N = { t: '#', a: {}, k: [] }, stack: N[] = [root];
  const tag = /<(\/?)([a-zA-Z][\w-]*)((?:\s+[\w:-]+="[^"]*")*)\s*(\/?)>/g, att = /([\w:-]+)="([^"]*)"/g;
  let m: RegExpExecArray | null;
  while ((m = tag.exec(src))) {
    const cur = stack[stack.length - 1];
    if (m[1]) { if (stack.length > 1) stack.pop(); continue; }
    const a: Record<string, string> = {};
    let x: RegExpExecArray | null;
    att.lastIndex = 0;
    while ((x = att.exec(m[3]))) a[x[1]] = x[2];
    const n: N = { t: m[2], a, k: [] };
    cur.k.push(n);
    if (!m[4]) stack.push(n);
  }
  return root;
}

// ---------- matrices [a b c d e f]
type M = [number, number, number, number, number, number];
const mul = (p: M, q: M): M => [p[0] * q[0] + p[2] * q[1], p[1] * q[0] + p[3] * q[1], p[0] * q[2] + p[2] * q[3], p[1] * q[2] + p[3] * q[3],
  p[0] * q[4] + p[2] * q[5] + p[4], p[1] * q[4] + p[3] * q[5] + p[5]];
const nums = (s: string) => (s.match(/-?(?:\d+\.?\d*|\.\d+)(?:e[-+]?\d+)?/gi) ?? []).map(Number);
function tf(s: string | undefined): M {
  let m: M = [1, 0, 0, 1, 0, 0];
  if (!s) return m;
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

// ---------- outlines as dense polylines (in the fragment's own units, after its transforms)
type Sub = { p: number[]; closed: boolean };
let STEP = 1.1;
/** Sets how far apart the points of a turned outline lie (default 1.1 units) and returns the last setting: a still
 *  picture shown at list size is drawn with fewer points (each turned point is most of a turn's cost). */
export function warpStep(v: number): number { const o = STEP; STEP = v; return o; }

function pathSubs(d: string): Sub[] {
  const out: Sub[] = [];
  const tok = d.match(/[a-zA-Z]|-?(?:\d+\.?\d*|\.\d+)(?:e[-+]?\d+)?/gi) ?? [];
  let i = 0, cmd = '', x = 0, y = 0, sx = 0, sy = 0, cx = 0, cy = 0, qx = 0, qy = 0, cur: Sub | null = null, prev = '';
  const num = () => +tok[i++];
  const flag = () => {
    // arc flags may be written together ("011")
    const t = tok[i];
    if (t.length > 1 && /^[01]+$/.test(t)) { tok.splice(i, 1, ...t.split('')); }
    return +tok[i++];
  };
  const start = (nx: number, ny: number) => { cur = { p: [nx, ny], closed: false }; out.push(cur); x = sx = nx; y = sy = ny; };
  const line = (nx: number, ny: number) => {
    if (!cur) start(x, y);
    const n = Math.max(1, Math.ceil(Math.hypot(nx - x, ny - y) / STEP));
    for (let k = 1; k <= n; k++) cur!.p.push(x + ((nx - x) * k) / n, y + ((ny - y) * k) / n);
    x = nx; y = ny;
  };
  const cubic = (x1: number, y1: number, x2: number, y2: number, nx: number, ny: number) => {
    if (!cur) start(x, y);
    const L = Math.hypot(x1 - x, y1 - y) + Math.hypot(x2 - x1, y2 - y1) + Math.hypot(nx - x2, ny - y2);
    const n = Math.min(240, Math.max(2, Math.ceil(L / STEP)));
    for (let k = 1; k <= n; k++) {
      const t = k / n, u = 1 - t;
      cur!.p.push(u * u * u * x + 3 * u * u * t * x1 + 3 * u * t * t * x2 + t * t * t * nx, u * u * u * y + 3 * u * u * t * y1 + 3 * u * t * t * y2 + t * t * t * ny);
    }
    x = nx; y = ny;
  };
  const quad = (x1: number, y1: number, nx: number, ny: number) => cubic(x + (2 / 3) * (x1 - x), y + (2 / 3) * (y1 - y), nx + (2 / 3) * (x1 - nx), ny + (2 / 3) * (y1 - ny), nx, ny);
  const arc = (rx: number, ry: number, rot: number, large: number, sweep: number, nx: number, ny: number) => {
    if (!cur) start(x, y);
    rx = Math.abs(rx); ry = Math.abs(ry);
    if (!rx || !ry || (nx === x && ny === y)) { line(nx, ny); return; }
    const ph = (rot * Math.PI) / 180, cp = Math.cos(ph), sp = Math.sin(ph);
    const dx = (x - nx) / 2, dy = (y - ny) / 2, x1 = cp * dx + sp * dy, y1 = -sp * dx + cp * dy;
    let lam = (x1 * x1) / (rx * rx) + (y1 * y1) / (ry * ry);
    if (lam > 1) { lam = Math.sqrt(lam); rx *= lam; ry *= lam; }
    const num2 = rx * rx * ry * ry - rx * rx * y1 * y1 - ry * ry * x1 * x1, den = rx * rx * y1 * y1 + ry * ry * x1 * x1;
    let co = Math.sqrt(Math.max(0, num2 / den));
    if (large === sweep) co = -co;
    const cxp = (co * rx * y1) / ry, cyp = (-co * ry * x1) / rx;
    const ccx = cp * cxp - sp * cyp + (x + nx) / 2, ccy = sp * cxp + cp * cyp + (y + ny) / 2;
    const ang = (ux: number, uy: number, vx: number, vy: number) => Math.atan2(ux * vy - uy * vx, ux * vx + uy * vy);
    const t1 = ang(1, 0, (x1 - cxp) / rx, (y1 - cyp) / ry);
    let dt = ang((x1 - cxp) / rx, (y1 - cyp) / ry, (-x1 - cxp) / rx, (-y1 - cyp) / ry);
    if (!sweep && dt > 0) dt -= 2 * Math.PI; else if (sweep && dt < 0) dt += 2 * Math.PI;
    const n = Math.min(360, Math.max(2, Math.ceil((Math.abs(dt) * Math.max(rx, ry)) / STEP)));
    for (let k = 1; k <= n; k++) {
      const t = t1 + (dt * k) / n, ex = rx * Math.cos(t), ey = ry * Math.sin(t);
      cur!.p.push(ccx + cp * ex - sp * ey, ccy + sp * ex + cp * ey);
    }
    x = nx; y = ny;
  };
  while (i < tok.length) {
    if (/^[a-zA-Z]$/.test(tok[i])) cmd = tok[i++];
    else if (!cmd) { i++; continue; }
    const rel = cmd === cmd.toLowerCase() && cmd !== 'z' ? 1 : 0, C = cmd.toUpperCase();
    const ox = rel ? x : 0, oy = rel ? y : 0;
    switch (C) {
      case 'M': { const nx = num() + ox, ny = num() + oy; start(nx, ny); cmd = rel ? 'l' : 'L'; break; }
      case 'L': line(num() + ox, num() + oy); break;
      case 'H': line(num() + ox, y); break;
      case 'V': line(x, num() + oy); break;
      case 'C': { const a = num() + ox, b = num() + oy, c = num() + ox, d2 = num() + oy, e = num() + ox, f = num() + oy; cubic(a, b, c, d2, e, f); cx = c; cy = d2; break; }
      case 'S': { const rx = /[CS]/.test(prev) ? 2 * x - cx : x, ry = /[CS]/.test(prev) ? 2 * y - cy : y; const c = num() + ox, d2 = num() + oy, e = num() + ox, f = num() + oy; cubic(rx, ry, c, d2, e, f); cx = c; cy = d2; break; }
      case 'Q': { const a = num() + ox, b = num() + oy, e = num() + ox, f = num() + oy; quad(a, b, e, f); qx = a; qy = b; break; }
      case 'T': { const a = /[QT]/.test(prev) ? 2 * x - qx : x, b = /[QT]/.test(prev) ? 2 * y - qy : y; const e = num() + ox, f = num() + oy; quad(a, b, e, f); qx = a; qy = b; break; }
      case 'A': { const rx = num(), ry = num(), rot = num(), lg = flag(), sw = flag(), e = num() + ox, f = num() + oy; arc(rx, ry, rot, lg, sw, e, f); break; }
      case 'Z': if (cur) { line(sx, sy); (cur as Sub).closed = true; cur = null; } x = sx; y = sy; break;
      default: i++;
    }
    prev = C;
  }
  return out;
}
const f0 = (v: string | undefined) => (v ? parseFloat(v) || 0 : 0);
function shapeSubs(n: N): Sub[] {
  const a = n.a;
  if (n.t === 'path') return a.d ? pathSubs(a.d) : [];
  if (n.t === 'rect') {
    const x = f0(a.x), y = f0(a.y), w = f0(a.width), h = f0(a.height);
    if (w <= 0 || h <= 0) return [];
    let rx = a.rx !== undefined ? f0(a.rx) : f0(a.ry), ry = a.ry !== undefined ? f0(a.ry) : rx;
    rx = Math.min(Math.max(rx, 0), w / 2); ry = Math.min(Math.max(ry, 0), h / 2);
    if (!rx || !ry) return pathSubs(`M${x},${y}H${x + w}V${y + h}H${x}Z`);
    return pathSubs(`M${x + rx},${y}H${x + w - rx}A${rx},${ry} 0 0 1 ${x + w},${y + ry}V${y + h - ry}A${rx},${ry} 0 0 1 ${x + w - rx},${y + h}H${x + rx}A${rx},${ry} 0 0 1 ${x},${y + h - ry}V${y + ry}A${rx},${ry} 0 0 1 ${x + rx},${y}Z`);
  }
  if (n.t === 'circle' || n.t === 'ellipse') {
    const cx = f0(a.cx), cy = f0(a.cy), rx = n.t === 'circle' ? f0(a.r) : f0(a.rx), ry = n.t === 'circle' ? f0(a.r) : f0(a.ry);
    if (rx <= 0 || ry <= 0) return [];
    return pathSubs(`M${cx + rx},${cy}A${rx},${ry} 0 0 1 ${cx - rx},${cy}A${rx},${ry} 0 0 1 ${cx + rx},${cy}Z`);
  }
  if (n.t === 'line') return pathSubs(`M${f0(a.x1)},${f0(a.y1)}L${f0(a.x2)},${f0(a.y2)}`);
  if (n.t === 'polyline' || n.t === 'polygon') {
    const v = nums(a.points ?? '');
    if (v.length < 4) return [];
    let d = `M${v[0]},${v[1]}`;
    for (let k = 2; k + 1 < v.length; k += 2) d += `L${v[k]},${v[k + 1]}`;
    return pathSubs(n.t === 'polygon' ? d + 'Z' : d);
  }
  return [];
}
const SHAPES = new Set(['path', 'rect', 'circle', 'ellipse', 'line', 'polyline', 'polygon']);
const GEOM = new Set(['d', 'x', 'y', 'width', 'height', 'rx', 'ry', 'cx', 'cy', 'r', 'x1', 'y1', 'x2', 'y2', 'points', 'transform', 'class', 'style']);

/** Every shape of a fragment as polylines in its own units (its transforms applied). */
function walkSubs(n: N, m: M, out: number[][][]) {
  for (const k of n.k) {
    if (k.t === 'defs' || k.t === 'clipPath' || k.t === 'mask' || /Gradient$/.test(k.t)) continue;
    const mm = k.a.transform ? mul(m, tf(k.a.transform)) : m;
    if (SHAPES.has(k.t)) for (const s of shapeSubs(k)) {
      const p = s.p, q: number[][] = [];
      for (let j = 0; j < p.length; j += 2) q.push([mm[0] * p[j] + mm[2] * p[j + 1] + mm[4], mm[1] * p[j] + mm[3] * p[j + 1] + mm[5]]);
      out.push(q);
    } else walkSubs(k, mm, out);
  }
}
function walkPts(n: N, m: M, out: number[][]) {
  const subs: number[][][] = [];
  walkSubs(n, m, subs);
  for (const s of subs) for (const q of s) out.push(q);
}

/** A drawing's box [x0, y0, x1, y1] (its outlines' points, transforms applied). */
export function bounds(svg: string): [number, number, number, number] {
  const pts: number[][] = [];
  walkPts(read(svg), [1, 0, 0, 1, 0, 0], pts);
  let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
  for (const [x, y] of pts) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
  return isFinite(x0) ? [x0, y0, x1, y1] : [0, 0, 0, 0];
}

// ---------- the radius at each height
/** A drawing's half width at each height (its widest point either side of x = 0), every half unit: where each outline
 *  crosses that height, so a dome narrows to a point at its top (a turned dome's halves then meet in one top). */
const ROW = 0.5;
export class Profile {
  private y0 = 0; private r: number[] = [];
  constructor(svgs: string[]) {
    const subs: number[][][] = [];
    for (const s of svgs) if (s) walkSubs(read(s), [1, 0, 0, 1, 0, 0], subs);
    let lo = Infinity, hi = -Infinity;
    for (const sb of subs) for (const p of sb) { lo = Math.min(lo, p[1]); hi = Math.max(hi, p[1]); }
    if (!isFinite(lo)) { this.r = [1]; return; }
    this.y0 = lo;
    const n = Math.max(1, Math.ceil((hi - lo) / ROW) + 1), r = new Array<number>(n).fill(-1);
    for (const sb of subs) for (let i = 0; i < sb.length; i++) {
      const p = sb[i], q = sb[(i + 1) % sb.length];
      const j0 = Math.ceil((Math.min(p[1], q[1]) - lo) / ROW), j1 = Math.floor((Math.max(p[1], q[1]) - lo) / ROW);
      for (let j = j0; j <= j1; j++) {
        const y = lo + j * ROW, x = q[1] === p[1] ? Math.max(Math.abs(p[0]), Math.abs(q[0])) : Math.abs(p[0] + ((q[0] - p[0]) * (y - p[1])) / (q[1] - p[1]));
        if (j >= 0 && j < n) r[j] = Math.max(r[j], x);
      }
    }
    let last = -1;
    for (let j = 0; j < n; j++) if (r[j] >= 0) {
      if (last >= 0) for (let q = last + 1; q < j; q++) r[q] = r[last] + ((r[j] - r[last]) * (q - last)) / (j - last);
      else for (let q = 0; q < j; q++) r[q] = r[j];
      last = j;
    }
    for (let q = last + 1; q < n; q++) r[q] = r[Math.max(0, last)];
    this.r = r.map((v) => Math.max(0.5, v));
  }
  /** The heights it covers, top to bottom. */
  span(): [number, number] { return [this.y0, this.y0 + (this.r.length - 1) * ROW]; }
  at(y: number) {
    const f = (y - this.y0) / ROW, j = Math.floor(f), n = this.r.length;
    if (j < 0) return this.r[0];
    if (j >= n - 1) return this.r[n - 1];
    return this.r[j] + (this.r[j + 1] - this.r[j]) * (f - j);
  }
}

// ---------- writing it back turned
const r2 = (v: number) => Math.round(v * 100) / 100;
/** `svg` turned `psi` radians round x = 0 (positive: its front goes right), each point carried round the body `prof`
 *  describes (by default the drawing's own): at each height an ellipse as wide as the drawing there and `k` times as
 *  deep (1: round like a head; a robe is flatter). What turns past the edge lies on the edge. */
let tid = 0;
/** Each turned copy gets its own clip ids (the same drawing turned twice, front and back, must not share them). */
function ownIds(svg: string): string {
  const tag = `t${++tid}`;
  for (const m of svg.match(/\bid="[^"]+"/g) ?? []) {
    const id = m.slice(4, -1);
    svg = svg.split(`id="${id}"`).join(`id="${id}${tag}"`).split(`url(#${id})`).join(`url(#${id}${tag})`);
  }
  return svg;
}
/** `whole`: lines are drawn whole wherever they face the viewer at all (a held thing's stick or frame, which reaches its
 *  own outline), not thinned away towards the edge as a seam on the body is. */
export function turnSvg(svg: string, psi: number, prof?: Profile, kk: number | ((y: number) => number) = 1, fwd?: (y: number) => number, seam = 0.5, whole = false): string {
  if (!svg) return '';
  const root = read(ownIds(svg));
  const P = prof ?? new Profile([svg]);
  // ψ in (-π, π]. A point at angle t round its ellipse (x = r sin t, depth k r cos t) lands at r (sin t cos ψ + k cos t
  // sin ψ) and faces the viewer while |t + δ| ≤ π/2; t + δ runs one way only across a drawing, so what turns past the
  // edge piles up on that one edge (never jumping across to the other side).
  const ps = Math.atan2(Math.sin(psi), Math.cos(psi)), H = Math.PI / 2;
  // `kk`: the depth, or the depth at each height (a cape: a round hood over shoulders less deep than they are wide).
  const cp = Math.cos(ps), sp = Math.sin(ps), k0 = typeof kk === 'number' ? kk : 1;
  const at = (x: number, y: number): [number, number, boolean, number] => {
    const k = typeof kk === 'number' ? k0 : kk(y), dl = Math.atan2(sp, k * cp);
    const r = P.at(y), ax = Math.abs(x);
    // (past the outline: on its edge, just beyond; wound further round it would come into view again from behind, as a
    // stray sliver over the back half)
    const t0 = ax <= r ? Math.asin(x / r) : Math.sign(x) * (H + Math.min(0.02, (ax - r) / r)), a = t0 + dl;
    const t = Math.max(-H, Math.min(H, a)) - dl, vis = a >= -H && a <= H;
    // What lies past the edge sits a hair beyond it, and so does the drawing's own outline where it comes into view (a
    // front and a back meeting there overlap, so no seam shows between them).
    let X = r * (Math.sin(t) * cp + k * Math.cos(t) * sp) + (fwd ? fwd(y) * sp : 0);
    // (`seam` 0: a shape with nothing to meet, whose turned-away part should vanish into its outline, not stand a hair out)
    if (!vis) X += Math.sign(a) * seam;
    else if (ax >= r - 0.05) X += seam * Math.sign(t0) * Math.sign(Math.cos(t0) * cp - k * Math.sin(t0) * sp);
    return [X, y, vis, Math.cos(a)];
  };
  const attrs = (a: Record<string, string>, drop: Set<string>) => Object.entries(a).filter(([k]) => !drop.has(k)).map(([k, v]) => ` ${k}="${v}"`).join('');
  // `set`: a fill was given on the way down. A stroked line with no fill anywhere fills black in SVG, which a straight
  // line never shows (no area); carried round a curve it would grow a black sliver, so it stays a line.
  const emit = (n: N, m: M, sw: number | null, stroked: boolean, filled: boolean, set = false): string => {
    let s = '';
    for (const k of n.k) {
      const mm = k.a.transform ? mul(m, tf(k.a.transform)) : m;
      const own = k.a['stroke-width'] ? +k.a['stroke-width'] : null, w = own ?? sw;
      const st = k.a.stroke ? k.a.stroke !== 'none' : stroked, fs = set || !!k.a.fill;
      let fl = k.a.fill ? k.a.fill !== 'none' : filled;
      if (fl && st && !fs && SHAPES.has(k.t) && shapeSubs(k).every((sub) => !sub.closed)) fl = false;
      if (k.t === 'defs' || /Gradient$/.test(k.t)) { s += rawOf(k); continue; }
      if (SHAPES.has(k.t)) {
        let fill = '', line = '', seen = false;
        // A line is drawn only where it faces the viewer enough to read (edge-on it would trace the outline), and thins
        // away to nothing before it goes, point by point: one along the turn (a dress's middle seam, a vest's front
        // edge) faces the viewer equally all down its length and went out in a single step at the cut-off, and one
        // running from the front round to the side kept its full width where it was cut.
        const edge: [number, number, number][][] = [];
        let rp: [number, number, number][] = [];
        const flush = () => {
          if (rp.length > 1) {
            if (whole || rp.every((q) => q[2] >= 0.36)) line += rp.map((q, i) => `${i ? 'L' : 'M'}${q[0]},${q[1]}`).join('');
            else edge.push(rp);
          }
          rp = [];
        };
        for (const sub of shapeSubs(k)) {
          const p = sub.p;
          for (let j = 0; j < p.length; j += 2) {
            const x = mm[0] * p[j] + mm[2] * p[j + 1] + mm[4], y = mm[1] * p[j] + mm[3] * p[j + 1] + mm[5];
            const [xx, yy, vis, c] = at(x, y), X = r2(xx), Y = r2(yy);
            if (vis && c > 0.02) seen = true;
            fill += `${j ? 'L' : 'M'}${X},${Y}`;
            if (vis && (whole || c > 0.14)) rp.push([X, Y, c]); else flush();
          }
          if (sub.closed) fill += 'Z';
          flush();
        }
        if (!seen) continue; // turned right away from the viewer
        const sc = Math.sqrt(Math.abs(mm[0] * mm[3] - mm[1] * mm[2])), W = (w ?? 1) * sc;
        if (fl) s += `<path d="${fill}"${st ? attrs(k.a, GEOM_SW).replace(/ stroke="[^"]*"/, '') + ' stroke="none"' : attrs(k.a, GEOM_SW)}/>`;
        if (!st) continue;
        if (line) s += `<path d="${line}"${attrs(k.a, GEOM_SW_F)} fill="none" stroke-width="${r2(W)}"/>`;
        // (near the edge: pieces in sixths of the width, joined by round ends)
        const lv = (c: number) => Math.ceil(Math.min(1, (c - 0.14) / 0.22) * 6) / 6, rest = attrs(k.a, GEOM_SW_F_CAP);
        for (const r of edge) {
          for (let i = 0; i < r.length - 1;) {
            const q = lv(r[i][2]);
            let e = i + 1;
            while (e < r.length - 1 && lv(r[e][2]) === q) e++;
            if (W * q > 0.08) s += `<path d="${r.slice(i, e + 1).map((p, n) => `${n ? 'L' : 'M'}${p[0]},${p[1]}`).join('')}"${rest} fill="none" stroke-width="${r2(W * q)}" stroke-linecap="round"/>`;
            i = e;
          }
        }
        continue;
      }
      if (SHAPES.has(k.t) === false && (k.t === 'title' || k.t === 'desc')) continue;
      const inner = emit(k, mm, w, st, fl, fs);
      if (!inner && k.t !== 'clipPath') continue;
      s += `<${k.t}${attrs(k.a, DROP_G)}>${inner}</${k.t}>`;
    }
    return s;
  };
  return emit(root, [1, 0, 0, 1, 0, 0], null, false, true);
}
const GEOM_SW = new Set([...GEOM, 'stroke-width']);
const GEOM_SW_F = new Set([...GEOM, 'stroke-width', 'fill']);
const GEOM_SW_F_CAP = new Set([...GEOM_SW_F, 'stroke-linecap']);
const DROP_G = new Set(['transform', 'class', 'style']);
function rawOf(n: N): string {
  const a = Object.entries(n.a).map(([k, v]) => ` ${k}="${v}"`).join('');
  return n.k.length ? `<${n.t}${a}>${n.k.map(rawOf).join('')}</${n.t}>` : `<${n.t}${a}/>`;
}

/** The side turned away from the light, as a flat shade (the style's two tones, never a gradient): what of the shape
 *  `d` (in the drawing's own units, before turning) will face more than `90° − w` away from the viewer on the left
 *  once turned `psi` round `prof`, in `color`, clipped to the shape. Put in with the drawing it shades and turned with
 *  it, so the shade stays on the shadow side while the body turns under it: a button, a cheek or a trim slides into
 *  the shade as it goes round. `w` (radians) how far the shade reaches in from the edge; 0 none. */
export function shadeFor(d: string, psi: number, prof: Profile, color: string, w: number, k: number | ((y: number) => number) = 1, op = 1, curve = 0): string {
  if (w <= 0.01) return '';
  const H = Math.PI / 2, ps = Math.atan2(Math.sin(psi), Math.cos(psi));
  const [y0, y1] = prof.span(), mid = (y0 + y1) / 2, half = Math.max(1, (y1 - y0) / 2);
  // `curve`: a round thing's shadow is a crescent (its edge bows, narrower towards the top and the bottom), not a band.
  const wAt = (y: number) => w * Math.max(0, 1 - curve * ((y - mid) / half) ** 2);
  // a point at angle t faces the viewer from t + δ (turnSvg's δ, which the depth k bends, at each height when k does)
  const tsAt = (y: number) => -(H - wAt(y)) - Math.atan2(Math.sin(ps), (typeof k === 'number' ? k : k(y)) * Math.cos(ps));
  const probe = [y0, mid, y1].map(tsAt);
  if (Math.max(...probe) <= -H) return '';
  const id = `sh${++tid}`;
  const fo = op < 1 ? ` fill-opacity="${op}"` : '';
  if (Math.min(...probe) >= H) return `<path d="${d}" fill="${color}"${fo}/>`;
  const n = Math.max(2, Math.ceil((y1 - y0) / 3));
  let poly = `M-400,${r2(y0 - 2)}`;
  for (let i = 0; i <= n; i++) {
    const y = y0 - 2 + ((y1 - y0 + 4) * i) / n, yc = Math.max(y0, Math.min(y1, y));
    poly += `L${r2(prof.at(yc) * Math.sin(Math.max(-H, Math.min(H, tsAt(yc)))))},${r2(y)}`;
  }
  poly += `L-400,${r2(y1 + 2)}Z`;
  return `<clipPath id="${id}"><path d="${d}"/></clipPath><path d="${poly}" fill="${color}"${fo} clip-path="url(#${id})"/>`;
}

/** How a face's own parts go round (turnRigid's `parts`): `inset` how far out it rides (1: on the surface, the nose
 *  standing out of a profile), `min` how narrow it gets edge-on, `hide` the facing (cos) below which it is gone behind
 *  the nose and cheek (faded over the 0.1 above), `free`: may stand out of the outline (the nose); `out`: may stand
 *  out of it by up to that much side-on only (sin⁴ of the turn: a face in a hood, flush with it until well round). */
// `cut`: rides the surface and slides behind the face's edge, cut off by it as it goes (the far eye passing behind the
// cheek), never fading through: true = the head's own outline, a part name = that part's placed edge (a face opening).
// `with`: gone once that part has gone round out of sight (a pin beside the face).
/** How far out of the outline a part that stands proud has come at an angle: none while it is still on the front
 *  (to about 64°, held inside the silhouette like the far cheek), all of it side-on. */
const outAt = (a: number) => { const v = Math.max(0, Math.min(1, (Math.abs(Math.sin(a)) - 0.9) / 0.1)); return v * v * (3 - 2 * v); };
export interface PartRule { inset: number; min: number; hide: number; free?: boolean; out?: number; cut?: true | string; with?: string;
  /** Past the edge it goes on out beyond it (opaque; the caller's clip takes it), instead of waiting at the edge and fading. */
  past?: boolean | number;
  /** Cut by a part's edge: that much of the part's width in from it (inside a frame, at the frame's inner edge). */
  cutIn?: number;
  /** Cut by the head's own edge pushed that far out (a mouth in a beard: cut where the beard's front is, not the skin's). */
  edgeOut?: number;
  /** Cut down to less than this share of itself, it is gone (default 0.2): an eye's last part at the edge is the white
   *  of its corner, which read as a stray white tick on the cheek's edge, not as the far eye. */
  minShow?: number;
  /** Drawn off the middle (a mouth to one side), it slides that share of the way back to the middle while the head
   *  turns towards its side (all of it by 40°), and narrows with it: it never runs on into the face's edge. */
  centre?: number }

/** A face's features turned `psi` round the head `prof` (a sphere): each one (an eye with its lid and shine, the nose,
 *  the mouth, a cheek: shapes that touch make one) keeps its own drawing and slides round as a whole, narrowing gently
 *  as it nears the edge, so an eye in a three-quarter view is still an eye, not a sliver. Features near the middle ride
 *  the full radius (the nose stands out of a profile), those further out a little inside it; one turned past the edge
 *  by more than `margin` is gone. `apart`: every shape on its own (glasses: each lens follows its eye). `only`: draw
 *  just the shapes carrying that mark (the rest only move them: what lies over a face turns with the face). */
export function turnRigid(svg: string, psi: number, prof: Profile, o: { min?: number; margin?: number; inset?: number; apart?: boolean; only?: string; drop?: string; parts?: Record<string, PartRule>; fwd?: (y: number) => number; layer?: 'front' | 'back'; follow?: string } = {}): string {
  if (!svg) return '';
  const min = o.min ?? 0.42, margin = o.margin ?? 0.3, inset = o.inset ?? 0.82, H = Math.PI / 2;
  const ps = Math.atan2(Math.sin(psi), Math.cos(psi));
  type It = { s: string; b: number[] | null };
  const items: It[] = [];
  const mstr = (m: M) => `matrix(${m.map(r2).join(' ')})`;
  const collect = (n: N, m: M, wrap: string) => {
    for (const k of n.k) {
      if (k.t === 'defs' || /Gradient$/.test(k.t)) { items.push({ s: rawOf(k), b: null }); continue; }
      const mm = k.a.transform ? mul(m, tf(k.a.transform)) : m;
      if (k.t === 'g' && !k.a['clip-path'] && !k.a.mask && k.k.length > 1) {
        const at = Object.entries(k.a).filter(([a]) => a !== 'transform').map(([a, v]) => ` ${a}="${v}"`).join('');
        collect(k, mm, at ? wrap + `\u0000${at}` : wrap);
        continue;
      }
      const pts: number[][] = [];
      if (SHAPES.has(k.t)) for (const sub of shapeSubs(k)) for (let j = 0; j < sub.p.length; j += 2) pts.push([mm[0] * sub.p[j] + mm[2] * sub.p[j + 1] + mm[4], mm[1] * sub.p[j] + mm[3] * sub.p[j + 1] + mm[5]]);
      else walkPts(k, mm, pts);
      let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
      for (const q of pts) { x0 = Math.min(x0, q[0]); x1 = Math.max(x1, q[0]); y0 = Math.min(y0, q[1]); y1 = Math.max(y1, q[1]); }
      let body = `<g transform="${mstr(m)}">${rawOf(k)}</g>`;
      for (const w of wrap.split('\u0000').filter(Boolean).reverse()) body = `<g${w}>${body}</g>`;
      items.push({ s: body, b: pts.length ? [x0, y0, x1, y1] : null });
    }
  };
  collect(read(ownIds(svg)), [1, 0, 0, 1, 0, 0], '');
  // Shapes that touch move together; with `parts`, shapes marked data-p="…" move with their own part only (an eye and
  // its lid, never the nose that touches both eyes: the whole face then slid round as one squeezed piece, like paper).
  const up = items.map((_, i) => i);
  const find = (i: number): number => (up[i] === i ? i : (up[i] = find(up[i])));
  const partOf = items.map((it) => (o.parts ? /data-p="([^"]+)"/.exec(it.s)?.[1] ?? null : null));
  if (!o.apart) for (let i = 0; i < items.length; i++) for (let j = 0; j < i; j++) {
    if (partOf[i] || partOf[j]) { if (partOf[i] && partOf[i] === partOf[j]) up[find(i)] = find(j); continue; }
    const a = items[i].b, b = items[j].b;
    if (a && b && a[0] <= b[2] + 1 && b[0] <= a[2] + 1 && a[1] <= b[3] + 1 && b[1] <= a[3] + 1) up[find(i)] = find(j);
  }
  const ruleOf = new Map<number, PartRule>();
  items.forEach((_, i) => { const k = partOf[i]; const r = k && o.parts ? o.parts[k.replace(/\d+$/, '')] : undefined; if (r) ruleOf.set(find(i), r); });
  const box = new Map<number, number[]>();
  items.forEach((it, i) => {
    if (!it.b) return;
    const r = find(i), b = box.get(r);
    box.set(r, b ? [Math.min(b[0], it.b[0]), Math.min(b[1], it.b[1]), Math.max(b[2], it.b[2]), Math.max(b[3], it.b[3])] : [...it.b]);
  });
  const place = new Map<number, string | null>();
  const edge = new Map<string, number[]>();
  const nameOf = new Map<number, string>();
  items.forEach((_, i) => { if (partOf[i]) nameOf.set(find(i), partOf[i]!.replace(/\d+$/, '')); });
  const side = Math.sign(Math.sin(ps)) || 1;
  // `follow`: every other part rides along with that part's way on past the edge (a face's features with its opening).
  const past = new Map<string, number>();
  const along = (r: number) => (o.follow && nameOf.get(r) !== o.follow ? past.get(o.follow) ?? 0 : 0);
  // Parts that are cut by another part's edge are placed after it.
  const order = [...box.entries()].sort((p, q) => (ruleOf.get(p[0])?.cut ? 1 : 0) - (ruleOf.get(q[0])?.cut ? 1 : 0));
  for (const [r, b] of order) {
    const cx = (b[0] + b[2]) / 2, cy = (b[1] + b[3]) / 2, R = prof.at(cy);
    const rule = ruleOf.get(r);
    // (`centre`: where it rides round, not where it is drawn; the front view is unchanged)
    const cv = rule?.centre && cx * ps > 0 ? Math.min(1, Math.abs(ps) / 0.7) : 0, cw = 1 - (rule?.centre ?? 0) * cv * cv * (3 - 2 * cv);
    const cx1 = cx * cw, t = Math.asin(Math.max(-1, Math.min(1, cx1 / R))), a = t + ps;
    // `layer`: the face in two passes round the head. 'back' draws (before the head) only what has gone round past the
    // edge, where the head hides it but for what stands out of its outline (a nose's tip passing behind the cheek); 'front'
    // draws the rest, opaque to the last (no part fades to a see-through ghost).
    if (o.layer === 'back' && (rule?.cut || !rule)) { place.set(r, null); continue; }
    if (rule?.cut) {
      // On the surface: at the front exactly where it was drawn; turned, it reaches the edge and goes on past it, cut.
      const ea = edge.get(typeof rule.cut === 'string' ? rule.cut : '');
      // Inside a part that has gone round out of sight: gone with it.
      if ((typeof rule.cut === 'string' && !ea) || (rule.with && !edge.has(rule.with))) { place.set(r, null); continue; }
      const ein = ea ? 1.5 + (rule.cutIn ?? 0) * (ea[1] - ea[0]) : 0;
      const E = ea ? (side > 0 ? ea[1] - ein : ea[0] + ein) : side * (R + (rule.edgeOut ?? 0));
      const c = Math.cos(Math.max(-Math.PI, Math.min(Math.PI, a)));
      if (c < -0.6) { place.set(r, null); continue; }
      const sc = (rule.min + (1 - rule.min) * Math.max(0, c)) * (1 - 0.3 * (1 - cw)), hw = ((b[2] - b[0]) / 2) * sc;
      // Set into the face while it faces the viewer (a profile keeps its eye clear of the edge); from 50° on it moves
      // out onto the surface, reaches the edge and goes on past it.
      const Ri = R * rule.inset, ai = Math.max(-H, Math.min(H, Math.asin(Math.max(-1, Math.min(1, cx1 / Ri))) + ps));
      const v = Math.max(0, Math.min(1, (side * a - 0.87) / (H - 0.87))), u = v * v * (3 - 2 * v);
      const Xs = Math.abs(a) <= H ? R * Math.sin(a) : Math.sign(a) * (R + R * (Math.abs(a) - H));
      const X = Ri * Math.sin(ai) * (1 - u) + Xs * u + along(r);
      if (side * (X + (ea ? (o.fwd?.(cy) ?? 0) * Math.sin(ps) : 0) - side * hw) >= side * E) { place.set(r, null); continue; }
      const id = `cu${++tid}`, x0 = side > 0 ? E - 900 : E;
      const fw = (o.fwd?.(cy) ?? 0) * Math.sin(ps), Ec = E + (ea ? 0 : fw);
      // Its last part to go narrows into the edge as it goes (foreshortened round the curve), never a sliver left
      // standing at the edge: what still shows, under half of it, is pressed towards the edge in step.
      // (and once the head is turned away from the viewer, what is left at the cheek's edge is the side of a feature seen
      // from behind, an eye's white standing as a tick on the edge: it goes with the face, gone by 110°)
      const away = Math.max(0, Math.min(1, -Math.cos(ps) / 0.3));
      const show = Math.max(0, Math.min(1, (side * (Ec - (X + fw)) + hw) / (2 * hw))) * (1 - away);
      // (the last sliver, pressed into the edge, is gone: a hair-thin tooth or eye white left on a profile's edge reads as a
      // stray mark, not as the part)
      // It narrows faster than it is cut (what shows is show × q of it), so it is already a hair when it goes: no pop.
      const m0 = rule.minShow ?? 0.2;
      if (show < m0) { place.set(r, null); continue; }
      const q = show < m0 + 0.3 ? (0.4 + (0.6 * (show - m0)) / 0.3) ** 2 : 1;
      const squeeze = q < 1 ? `translate(${r2(Ec)} 0) scale(${r2(q * 1000) / 1000} 1) translate(${r2(-Ec)} 0) ` : '';
      place.set(r, `\u0001<clipPath id="${id}"><rect x="${r2(x0 + (ea ? 0 : fw))}" y="-900" width="900" height="1800"/></clipPath><g clip-path="url(#${id})">\u0002transform="${squeeze}translate(${r2(X + fw)} ${r2(cy)}) scale(${r2(sc * 1000) / 1000} 1) translate(${r2(-cx)} ${r2(-cy)})"`);
      continue;
    }
    if (rule) {
      // Round its own sphere (radius R·inset), so it stays exactly where it was drawn while the head faces the viewer.
      const Ri = R * rule.inset, aa = Math.asin(Math.max(-1, Math.min(1, cx1 / Ri))) + ps;
      const c = Math.cos(Math.max(-Math.PI, Math.min(Math.PI, aa)));
      if (o.layer && ((o.layer === 'back') !== (c < 0) || c < -0.97)) { place.set(r, null); continue; }
      if (o.layer === 'back') {
        // Round past the edge it goes on round its circle (back in from the outline), at its narrowest.
        const sc = rule.min, fw = (o.fwd?.(cy) ?? 0) * Math.sin(ps);
        place.set(r, `transform="translate(${r2(Ri * Math.sin(aa) + fw)} ${r2(cy)}) scale(${r2(sc * 1000) / 1000} 1) translate(${r2(-cx)} ${r2(-cy)})"`);
        continue;
      }
      if (!o.layer && c < rule.hide) { place.set(r, null); continue; }
      const ac = Math.max(-H, Math.min(H, aa)), sc = (rule.min + (1 - rule.min) * Math.max(0, c)) * (1 - 0.3 * (1 - cw));
      const hw = ((b[2] - b[0]) / 2) * sc, lim = rule.free ? Infinity : R * 0.97 - hw + (rule.out ?? 0) * outAt(ac);
      let X = Math.max(-Math.max(0, lim), Math.min(Math.max(0, lim), Ri * Math.sin(ac)));
      const on = rule.past && Math.abs(aa) > H ? Math.sign(aa) * R * (Math.abs(aa) - H) * (rule.past === true ? 3 : rule.past) : 0;
      X += on + along(r);
      const pn = nameOf.get(r);
      if (pn && on) past.set(pn, on);
      const op = o.layer || rule.past ? 1 : Math.min(1, (c - rule.hide) / 0.1);
      const nm = nameOf.get(r), fw = (o.fwd?.(cy) ?? 0) * Math.sin(ps);
      if (nm) edge.set(nm, [X + fw - hw, X + fw + hw]);
      place.set(r, `transform="translate(${r2(X + fw)} ${r2(cy)}) scale(${r2(sc * 1000) / 1000} 1) translate(${r2(-cx)} ${r2(-cy)})"${op < 1 ? ` opacity="${r2(op)}"` : ''}`);
      continue;
    }
    if (a > H + margin || a < -H - margin) { place.set(r, null); continue; }
    const ac = Math.max(-H, Math.min(H, a)), q = 1 - Math.abs(t) / H, sc = min + (1 - min) * Math.max(0, Math.cos(a));
    // Kept inside the outline (a small feature, the nose, may stand out of a profile a little).
    const hw = ((b[2] - b[0]) / 2) * sc, lim = hw < 9 ? R + hw * 0.3 : R * 0.97 - hw;
    let X = R * (inset + (1 - inset) * q * q) * Math.sin(ac);
    X = Math.max(-Math.max(0, lim), Math.min(Math.max(0, lim), X));
    // Fading out over its last turn before it goes (no pop in a slow turn).
    const op = Math.min(1, (H + margin - Math.abs(a)) / 0.22);
    place.set(r, `transform="translate(${r2(X)} ${r2(cy)}) scale(${r2(sc * 1000) / 1000} 1) translate(${r2(-cx)} ${r2(-cy)})"${op < 1 ? ` opacity="${r2(op)}"` : ''}`);
  }
  let out = '';
  items.forEach((it, i) => {
    if (!it.b) { out += it.s; return; }
    const t = place.get(find(i));
    // `drop`: placed (its edge can cut other parts) but drawn by another call.
    if (!t || (o.only && !it.s.includes(o.only)) || (o.drop && it.s.includes(o.drop))) return;
    if (t.startsWith('\u0001')) { const [pre, at] = t.slice(1).split('\u0002'); out += `${pre}<g ${at}>${it.s}</g></g>`; }
    else out += `<g ${t}>${it.s}</g>`;
  });
  return out;
}
