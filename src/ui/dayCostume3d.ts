// Costumes drawn as turned solids (owner 2026-12-24: sale-quality costumes, "every angle including the back"). A costume
// is a handful of round bodies in space (a body of revolution with an oval section, an egg, a rope) with its patterns
// laid on their surface; a view turns them round the upright axis and writes flat SVG, one hard cel step, no outlines.
// So the front, the three-quarter, the side and the back are the same costume by construction, at any angle.
// Units are the figure's own u units (figure.ts): the head's centre at 0,0, y down, z towards the viewer at 0 degrees.

export type P2 = [number, number];
export type P3 = [number, number, number];
const RAD = Math.PI / 180;
const f1 = (v: number) => String(Math.round(v * 100) / 100);
let uid = 0;
export const nid = () => `c3${(++uid).toString(36)}`;

/** How a body stands: its hips moved to his left (units, the weight on that leg) and its chest over them, the hips' and
 *  the shoulders' own slant (how far each unit to his left goes down). All of it runs out at the soles. */
export interface Posture { hip?: number; chest?: number; hips?: number; shoulders?: number }
/** The viewer's side: `deg` as figureSvg's `turn` (0 the front, 90 facing the right edge, 180 the back). */
export class View {
  c: number; s: number;
  constructor(public deg: number, public post?: Posture) { this.c = Math.cos(deg * RAD); this.s = Math.sin(deg * RAD); }
  x(p: P3) { return p[0] * this.c + p[2] * this.s; }
  z(p: P3) { return -p[0] * this.s + p[2] * this.c; }
  /** Where a place on a standing body is seen (its posture with it). */
  at(p: P3): P2 {
    if (!this.post) return [this.x(p), p[1]];
    const [m, k] = this.stand(p[1]);
    return [this.x([p[0] + m, 0, p[2]]), p[1] + k * p[0]];
  }
  /** The body's own line at a height: how far it has moved to his left, and its slant. */
  stand(y: number): [number, number] {
    const q = this.post ?? {}, K: [number, number, number][] = [[78, q.chest ?? 0, q.shoulders ?? 0], [130, q.hip ?? 0, q.hips ?? 0], [206, 0, 0]];
    if (y <= K[0][0]) return [K[0][1], K[0][2]];
    for (let i = 1; i < 3; i++) if (y < K[i][0]) { const [a, b] = [K[i - 1], K[i]], t = (y - a[0]) / (b[0] - a[0]), u = t * t * (3 - 2 * t); return [a[1] + (b[1] - a[1]) * u, a[2] + (b[2] - a[2]) * u]; }
    return [0, 0];
  }
}

export const poly = (pts: P2[], close = true) => (pts.length ? `M${pts.map((p) => `${f1(p[0])},${f1(p[1])}`).join('L')}${close ? 'Z' : ''}` : '');
/** A closed or open soft curve through the points (Catmull-Rom as beziers). */
export function curve(pts: P2[], close = false, k = 1 / 6): string {
  const n = pts.length;
  if (n < 3) return poly(pts, close);
  const at = (i: number) => (close ? pts[(i + n) % n] : pts[Math.max(0, Math.min(n - 1, i))]);
  let d = `M${f1(pts[0][0])},${f1(pts[0][1])}`;
  for (let i = 0; i < (close ? n : n - 1); i++) {
    const a = at(i - 1), b = at(i), c = at(i + 1), e = at(i + 2);
    d += `C${f1(b[0] + (c[0] - a[0]) * k)},${f1(b[1] + (c[1] - a[1]) * k)} ${f1(c[0] - (e[0] - b[0]) * k)},${f1(c[1] - (e[1] - b[1]) * k)} ${f1(c[0])},${f1(c[1])}`;
  }
  return d + (close ? 'Z' : '');
}

/** The same points along a soft curve, close together. */
export function soften(pts: P2[], m = 7): P2[] {
  const n = pts.length, at = (i: number) => pts[Math.max(0, Math.min(n - 1, i))], out: P2[] = [];
  if (n < 3) { for (let j = 0; j <= m; j++) out.push([pts[0][0] + ((at(1)[0] - pts[0][0]) * j) / m, pts[0][1] + ((at(1)[1] - pts[0][1]) * j) / m]); return out; }
  for (let i = 0; i < n - 1; i++) for (let j = 0; j < m; j++) { const t = j / m, [a, b, c, d] = [at(i - 1), at(i), at(i + 1), at(i + 2)], q = (k: 0 | 1) => 0.5 * (2 * b[k] + (c[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * t * t + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * t * t * t); out.push([q(0), q(1)]); }
  return [...out, pts[n - 1]];
}
/** A stroke that runs out to a point: `w` wide at its root, or in its middle (`both`). */
export function leaf(pts: P2[], w: number, both = false): string {
  const n = pts.length, L: P2[] = [], R: P2[] = [];
  for (let i = 0; i < n; i++) {
    const a = pts[Math.max(0, i - 1)], b = pts[Math.min(n - 1, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, t = i / (n - 1), h = (w / 2) * (both ? Math.sin(Math.PI * t) ** 0.7 : Math.min(1, 0.55 + t * 3) * (1 - t) ** 0.75);
    L.push([pts[i][0] - ((b[1] - a[1]) / l) * h, pts[i][1] + ((b[0] - a[0]) / l) * h]); R.push([pts[i][0] + ((b[1] - a[1]) / l) * h, pts[i][1] - ((b[0] - a[0]) / l) * h]);
  }
  return poly([...L, ...R.reverse()]);
}

/** A body of revolution round an upright axis, its section an oval: keys [y, half width, half depth, axis x?, axis z?]
 *  from top to bottom. A half width of 0 at an end closes it as a round pole. */
export type Key = [y: number, a: number, b: number, x?: number, z?: number];
/** A line round a body, its height at each angle (degrees); `fine`: how many points its near half is drawn with. */
export interface Edge { (th: number): number; fine?: number }
interface Row { y: number; a: number; b: number; x: number; z: number }
export class Lathe {
  rows: Row[] = [];
  constructor(keys: Key[], seg = 9) {
    const K = keys.map((k) => [k[0], k[1], k[2], k[3] ?? 0, k[4] ?? 0]);
    const n = K.length, mir = (e: number[], q: number[]) => (e[1] === 0 ? [q[0], -q[1], -q[2], q[3], q[4]] : e.map((v, i) => 2 * v - q[i]));
    const at = (i: number) => (i < 0 ? mir(K[0], K[1]) : i >= n ? mir(K[n - 1], K[n - 2]) : K[i]);
    for (let i = 0; i < n - 1; i++) for (let j = 0; j < seg; j++) this.push(at(i - 1), at(i), at(i + 1), at(i + 2), j / seg);
    this.push(at(n - 3), at(n - 2), at(n - 1), at(n), 1);
  }
  private push(p: number[], q: number[], r: number[], s: number[], t: number) {
    const v = q.map((_, i) => 0.5 * (2 * q[i] + (r[i] - p[i]) * t + (2 * p[i] - 5 * q[i] + 4 * r[i] - s[i]) * t * t + (3 * q[i] - p[i] - 3 * r[i] + s[i]) * t * t * t));
    const last = this.rows[this.rows.length - 1];
    this.rows.push({ y: last ? Math.max(last.y, v[0]) : v[0], a: Math.max(0, v[1]), b: Math.max(0, v[2]), x: v[3], z: v[4] });
  }
  at(y: number): Row {
    const R = this.rows;
    if (y <= R[0].y) return { ...R[0], y };
    if (y >= R[R.length - 1].y) return { ...R[R.length - 1], y };
    let i = 1;
    while (R[i].y < y) i++;
    const p = R[i - 1], q = R[i], t = q.y > p.y ? (y - p.y) / (q.y - p.y) : 0, m = (u: number, v: number) => u + (v - u) * t;
    return { y, a: m(p.a, q.a), b: m(p.b, q.b), x: m(p.x, q.x), z: m(p.z, q.z) };
  }
  /** The angle round the body (radians) at which its right edge stands in this view; its left edge is half a turn back. */
  private edge(r: Row, v: View) { return Math.atan2(r.a * v.c, r.b * v.s); }
  private xy(th: number, r: Row, v: View): P2 { return v.at([r.x + r.a * Math.sin(th), r.y, r.z + r.b * Math.cos(th)]); }
  /** A point on the surface: `th` degrees round from the front (90 the body's left hand side, screen right), height y;
   *  `out` lifts it off the surface. */
  pt(th: number, y: number, out = 0): P3 {
    const r = this.at(y), t = th * RAD;
    return [r.x + (r.a + out) * Math.sin(t), y, r.z + (r.b + out) * Math.cos(t)];
  }
  /** How squarely a place on it faces the viewer: 1 straight on, 0 at the edge, below 0 turned away. */
  face(th: number, y: number, v: View) { const r = this.at(y); return Math.cos(th * RAD - (this.edge(r, v) - Math.PI / 2)); }
  /** Its outline between two heights, the lower and upper ends optionally following a line round it (y at an angle). */
  outline(v: View, top?: number | ((th: number) => number), bottom?: number | ((th: number) => number)): string {
    const R = this.rows, y0 = R[0].y, y1 = R[R.length - 1].y;
    const fn = (f: typeof top, d: number) => (typeof f === 'function' ? f : () => f ?? d), T = fn(top, y0), B = fn(bottom, y1);
    const side = (off: number) => {
      const ends = (f: (th: number) => number) => { let y = f(0); for (let k = 0; k < 4; k++) y = f((this.edge(this.at(y), v) + off) / RAD); return y; };
      const a = ends(T), b = ends(B), out: P2[] = [];
      for (const y of [a, ...R.map((r) => r.y).filter((y) => y > a && y < b), b]) { const r = this.at(y); out.push(this.xy(this.edge(r, v) + off, r, v)); }
      return out;
    };
    const rim = (f: (th: number) => number, dir: 1 | -1) => {
      const out: P2[] = [];
      // (an edge that ends in points asks for more of them: `fine`)
      const m = (f as Edge).fine ?? 48;
      for (let i = 1; i < m; i++) {
        const k = dir > 0 ? i / m : 1 - i / m;
        let y = f(0), th = 0;
        for (let q = 0; q < 4; q++) { th = this.edge(this.at(y), v) - Math.PI + Math.PI * k; y = f(th / RAD); }
        out.push(this.xy(th, this.at(y), v));
      }
      return out;
    };
    return poly([...side(-Math.PI), ...(bottom !== undefined || R[R.length - 1].a > 0 ? rim(B, 1) : []), ...side(0).reverse(), ...(top !== undefined || R[0].a > 0 ? rim(T, -1) : [])]);
  }
  /** Points along a line on the surface, each with whether it faces the viewer; what has turned away lies on the edge. */
  private trace(pts: P2[], v: View, close: boolean, step = 4): { p: P2; vis: boolean }[] {
    let mid = 0;
    for (const p of pts) mid += p[0];
    mid = (mid / pts.length) * RAD;
    const seen = this.edge(this.at(pts[0][1]), v) - Math.PI / 2, turn = Math.round((seen - mid) / (2 * Math.PI)) * 2 * Math.PI;
    const out: { p: P2; vis: boolean }[] = [], n = pts.length;
    for (let i = 0; i < (close ? n : n - 1); i++) {
      const a = pts[i], b = pts[(i + 1) % n], m = Math.max(1, Math.ceil(Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1])) / step));
      for (let j = 0; j < m + (!close && i === n - 2 ? 1 : 0); j++) {
        const t = j / m, y = a[1] + (b[1] - a[1]) * t, r = this.at(y), e = this.edge(r, v), th = (a[0] + (b[0] - a[0]) * t) * RAD + turn;
        const q = Math.max(e - Math.PI, Math.min(e, th));
        out.push({ p: this.xy(q, r, v), vis: q === th });
      }
    }
    return out;
  }
  /** A pattern's shape on the surface, [degrees round, height] points; '' once it has turned right away. */
  patch(pts: P2[], v: View): string {
    const t = this.trace(pts, v, true);
    return t.some((q) => q.vis) ? poly(t.map((q) => q.p)) : '';
  }
  /** A line on the surface, only where it faces the viewer. */
  line(pts: P2[], v: View): string {
    let d = '', run: P2[] = [];
    const flush = () => { if (run.length > 1) d += poly(run, false); run = []; };
    for (const q of this.trace(pts, v, false)) { if (q.vis) run.push(q.p); else flush(); }
    flush();
    return d;
  }
  /** A fold in the cloth: a soft line on the surface, thick at its root and running out to nothing (`both`: thin at each end). */
  fold(pts: P2[], v: View, w: number, both = false): string {
    let d = '', run: P2[] = [];
    const flush = () => { if (run.length > 2) d += leaf(run, w, both); run = []; };
    for (const q of this.trace(soften(pts), v, false)) { if (q.vis) run.push(q.p); else flush(); }
    flush();
    return d;
  }
  /** A line all the way round (its height at each angle), the half that faces the viewer. */
  ring(f: (th: number) => number, v: View): string {
    const out: P2[] = [];
    for (let i = 0; i <= 48; i++) {
      let y = f(0), th = 0;
      for (let q = 0; q < 4; q++) { th = this.edge(this.at(y), v) - Math.PI + (Math.PI * i) / 48; y = f(th / RAD); }
      out.push(this.xy(th, this.at(y), v));
    }
    return poly(out, false);
  }
  /** A small flat drawing laid on the surface round (th, y): its points in units across and down, foreshortened. */
  decal(th: number, y: number, pts: P2[], v: View): string {
    const r = this.at(y), t = th * RAD, per = Math.hypot(r.a * Math.cos(t), r.b * Math.sin(t)) || 1;
    return this.patch(pts.map((p) => [th + p[0] / per / RAD, y + p[1]]), v);
  }
}

/** An egg: radii [x, y, z] round a centre, first tipped (degrees: `pitch` its front down, `yaw` round, `roll`). */
export class Egg {
  private m: number[][];
  constructor(public o: P3, public r: P3, pitch = 0, yaw = 0, roll = 0) {
    const mk = (a: number, i: number, j: number) => { const M = [[1, 0, 0], [0, 1, 0], [0, 0, 1]], c = Math.cos(a * RAD), s = Math.sin(a * RAD); M[i][i] = c; M[j][j] = c; M[i][j] = -s; M[j][i] = s; return M; };
    const mul = (A: number[][], B: number[][]) => A.map((row) => B[0].map((_, j) => row.reduce((t, x, k) => t + x * B[k][j], 0)));
    this.m = mul(mk(yaw, 2, 0), mul(mk(-pitch, 1, 2), mk(roll, 0, 1)));
  }
  /** The point of its surface in a direction (its own axes, before tipping). */
  pt(d: P3, out = 1): P3 {
    const l = Math.hypot(...d) || 1, q = d.map((x, i) => (x / l) * this.r[i] * out);
    return this.m.map((row, i) => this.o[i] + row[0] * q[0] + row[1] * q[1] + row[2] * q[2]) as P3;
  }
  face(d: P3, v: View): number {
    const n = d.map((x, i) => x / this.r[i]), w = this.m.map((row) => row[0] * n[0] + row[1] * n[1] + row[2] * n[2]) as P3;
    return v.z(w) / (Math.hypot(...w) || 1);
  }
  outline(v: View, grow = 0): string {
    // the shadow of an egg is an ellipse: the upper corner of M diag(r^2) M^T in the view's axes
    const ax = [0, 1, 2].map((k) => { const p: P3 = [this.m[0][k], this.m[1][k], this.m[2][k]]; return [v.x(p) * (this.r[k] + grow), p[1] * (this.r[k] + grow)]; });
    const A = ax.reduce((t, p) => t + p[0] * p[0], 0), B = ax.reduce((t, p) => t + p[0] * p[1], 0), C = ax.reduce((t, p) => t + p[1] * p[1], 0);
    const [cx, cy] = v.at(this.o), sA = Math.sqrt(A), q = B / sA, w = Math.sqrt(Math.max(0, C - q * q)), pts: P2[] = [];
    for (let i = 0; i < 84; i++) { const t = (i / 84) * 2 * Math.PI; pts.push([cx + sA * Math.cos(t), cy + q * Math.cos(t) + w * Math.sin(t)]); }
    return poly(pts);
  }
  /** A stripe round its waist, `w` units broad (measured down its side), its near half: it narrows as it turns away, as a painted one does. */
  belt(lat: number, w: number, v: View, out = 1.004): string {
    const up: P2[] = [], low: P2[] = [], d = w / 2 / this.r[1]; let from = -1;
    const seen = (i: number, q: number) => { const c = Math.sqrt(1 - q * q), t = (i * Math.PI) / 90, p: P3 = [c * Math.sin(t), -q, c * Math.cos(t)]; return { f: this.face(p, v), at: v.at(this.pt(p, out)) }; };
    for (let i = 0; i < 180; i++) if (seen(i, lat).f < 0 && seen(i + 1, lat).f >= 0) { from = i + 1; break; }
    for (let i = from < 0 ? 0 : from; i < (from < 0 ? 0 : from) + 180; i++) { const m = seen(i, lat); if (m.f < 0) break; const k = Math.min(1, m.f * 5), a = Math.min(0.98, lat + d * k), b = Math.max(-0.98, lat - d * k); up.push(seen(i, a).at); low.push(seen(i, b).at); }
    return up.length > 2 ? poly([...up, ...low.reverse()]) : '';
  }
  /** A flat drawing on its surface: `dir` where, points across and down in units. */
  /** The side of a band round its waist that faces the viewer: a line at one latitude (-1..1 of its height). */
  ring(lat: number, v: View, out = 1.01): string {
    const c = Math.sqrt(1 - lat * lat);
    let run: P2[] = [], from = false;
    // (from where it is hidden to where it hides again; a ring seen whole closes on itself)
    for (let t = 0; t <= 720; t += 6) {
      const q: P3 = [c * Math.sin(t * RAD), -lat, c * Math.cos(t * RAD)], on = this.face(q, v) > 0.01;
      if (!on) { if (run.length > 2) return poly(run, false); run = []; from = true; } else if (from) { run.push(v.at(this.pt(q, out))); }
    }
    return run.length > 2 ? poly(run, false) : '';
  }
  decal(dir: P3, pts: P2[], v: View, min = 0.04): string {
    if (this.face(dir, v) < min) return '';
    return poly(pts.map((p) => this.on(dir, p, v)));
  }
  line(dir: P3, pts: P2[], v: View, min = 0.04): string {
    let d = '', run: P2[] = [];
    for (const p of pts) { const [e, w] = this.shift(dir, p); if (this.face(e, v) > min) run.push(v.at(w)); else { if (run.length > 1) d += poly(run, false); run = []; } }
    return d + (run.length > 1 ? poly(run, false) : '');
  }
  private shift(dir: P3, p: P2): [P3, P3] {
    const l = Math.hypot(...dir) || 1, n = dir.map((x) => x / l) as P3;
    let t1: P3 = [n[2], 0, -n[0]]; const L = Math.hypot(...t1) || 1; t1 = L < 1e-6 ? [1, 0, 0] : (t1.map((x) => x / L) as P3);
    const t2: P3 = [-(n[1] * t1[2] - n[2] * t1[1]), -(n[2] * t1[0] - n[0] * t1[2]), -(n[0] * t1[1] - n[1] * t1[0])];
    if (t2[1] < 0) { t2[0] = -t2[0]; t2[1] = -t2[1]; t2[2] = -t2[2]; }
    const k1 = Math.hypot(t1[0] * this.r[0], t1[1] * this.r[1], t1[2] * this.r[2]) || 1, k2 = Math.hypot(t2[0] * this.r[0], t2[1] * this.r[1], t2[2] * this.r[2]) || 1;
    const e = n.map((x, i) => x + (t1[i] * p[0]) / k1 + (t2[i] * p[1]) / k2) as P3;
    return [e, this.pt(e)];
  }
  private on(dir: P3, p: P2, v: View): P2 { return v.at(this.shift(dir, p)[1]); }
}

/** A rope or a limb through points in space, its half width at each (thickest-first or tapering). */
export function tube(pts: P3[], w: number[], v: View, n = 18): string {
  const P: P2[] = [], W: number[] = [], k = pts.length;
  const cr = (a: number, b: number, c: number, d: number, t: number) => 0.5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t * t * t);
  for (let i = 0; i < k - 1; i++) for (let j = 0; j < n + (i === k - 2 ? 1 : 0); j++) {
    const q = [i - 1, i, i + 1, i + 2].map((x) => Math.max(0, Math.min(k - 1, x))), t = j / n, h = [0, 1, 2].map((a) => cr(pts[q[0]][a], pts[q[1]][a], pts[q[2]][a], pts[q[3]][a], t)) as P3;
    P.push(v.at(h)); W.push(cr(w[q[0]], w[q[1]], w[q[2]], w[q[3]], t));
  }
  return rope(P, W);
}
/** A rope of changing width along flat points laid close together. `open`: its first end is left square (a sleeve set
 *  into an armhole), not rounded; `flat`: its last one too (a sleeve's mouth, drawn on its own). */
export function rope(P: P2[], W: number[], open = false, flat?: number): string {
  // (each step the hull of its two rounds, so the outline runs from one to the next without a corner; where it runs
  // towards the viewer the edges close up on a disc)
  // (rounded first: half a circle whose ends are a hair closer than its width would be drawn off its centre)
  const disc = (p: P2, w: number) => { const [x, y, r] = [p[0], p[1], w].map((q) => Math.round(q * 100) / 100); return `M${f1(x - r)},${f1(y)}A${f1(r)},${f1(r)} 0 1 0 ${f1(x + r)},${f1(y)}A${f1(r)},${f1(r)} 0 1 0 ${f1(x - r)},${f1(y)}Z`; };
  // (measured along the rope: folded back on itself in this view, its middle may lie over its end)
  const at: number[] = [0];
  for (let i = 1; i < P.length; i++) at.push(at[i - 1] + Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]));
  const free = (i: number) => (!open || at[i] > W[i]) && (flat === undefined || i <= flat || at[P.length - 1] - at[i] > W[i] * 0.98);
  // (a step between two rounds goes round both of them: drawn as a flat piece laid over two rounds, the flat ends of
  // pieces that lie nearly level show as hairlines across the rope)
  const round = (p: P2, w: number, x: number, y: number, to: P2) => { const r = f1(Math.max(0.05, w)); return `A${r},${r} 0 0 0 ${f1(p[0] + w * x)},${f1(p[1] + w * y)}A${r},${r} 0 0 0 ${f1(to[0])},${f1(to[1])}`; };
  let d = open ? '' : disc(P[0], W[0]);
  // (the square end's two sides, each one line: its own short steps would show as teeth)
  const L: P2[] = [], Q: P2[] = [];
  for (let i = 1; i < P.length; i++) {
    const a = P[i - 1], b = P[i], l = Math.hypot(b[0] - a[0], b[1] - a[1]), k = l > 0 ? (W[i - 1] - W[i]) / l : 2;
    if (Math.abs(k) < 1) {
      const t = Math.atan2(b[1] - a[1], b[0] - a[0]), q = Math.acos(k), on = (p: P2, r: number, s: number): P2 => [p[0] + r * Math.cos(t + s * q), p[1] + r * Math.sin(t + s * q)];
      if (free(i) && free(i - 1)) { const A = on(a, W[i - 1], 1), x = Math.cos(t), y = Math.sin(t); d += `${poly([A, on(b, W[i], 1)], false)}${round(b, W[i], x, y, on(b, W[i], -1))}L${poly([on(a, W[i - 1], -1)], false).slice(1)}${round(a, W[i - 1], -x, -y, A)}Z`; continue; }
      if (free(i) || i < P.length / 2) d += poly([on(a, W[i - 1], -1), on(a, W[i - 1], 1), on(b, W[i], 1), on(b, W[i], -1)]); else { L.push(on(a, W[i - 1], -1), on(b, W[i], -1)); Q.push(on(a, W[i - 1], 1), on(b, W[i], 1)); }
    }
    if (free(i)) d += disc(b, W[i]);
  }
  if (L.length) d += poly([...Q, ...L.reverse()]);
  return d;
}
/** A path moved by (x, y); the radii of its arcs stay. */
export const shift = (d: string | undefined, x: number, y: number) => (d ?? '').replace(/A[\d.]+,[\d.]+ \d+ \d \d |(-?[\d.]+),(-?[\d.]+)/g, (m, a, b) => (a === undefined ? m : `${f1(+a + x)},${f1(+b + y)}`));

// ---------- paint
export interface Tone { c: string; sh: string; op: number; /** Its lit edge, towards the light. */ hi?: string;
  /** A drawn line round it, and how broad (1.3); the light thrown back on the far border of its shade (kit/stuff.ts). */ ink?: string; inkW?: number; back?: string }
/** The same drawing in its own darker colours. */
const dusk = (svg: string, by: P3 = [0.87, 0.73, 0.83]) => svg.replace(/#([0-9A-Fa-f]{6})/g, (_, h) => `#${by.map((k, i) => Math.round(parseInt(h.slice(i * 2, i * 2 + 2), 16) * k).toString(16).padStart(2, '0')).join('')}`);
/** Several outlines as one: a mask, since Chromium joins the paths of a clip by geometry and now and then loses the part
 *  where two of them overlap (a buckle became a hole in its belt). One outline alone is a plain clip. */
const union = (id: string, S: string[]) => (S.length > 1 ? `<mask id="${id}" maskUnits="userSpaceOnUse" x="-260" y="-260" width="520" height="620">${S.map((d) => `<path d="${d}" fill="#fff"/>`).join('')}</mask>` : `<clipPath id="${id}">${S.map((d) => `<path d="${d}"/>`).join('')}</clipPath>`);
const held = (id: string, S: string[]) => `${S.length > 1 ? 'mask' : 'clip-path'}="url(#${id})"`;
/** `shapes` as one mass in a flat colour, what is worn on it (`inner`) inside its outline, and one hard shade on the side
 *  away from the light (top left) laid over both, so a pattern turns into the shade with the cloth under it. A piece has one shade
 *  only: what lies over it and darkens it (`cast`) is joined to its own dark side, never laid on it twice; `lit` keeps the
 *  dark side away where the piece runs on into another (a shoulder into its sleeve). `over`: a pattern whose own colours
 *  turn to their own darker ones in the shade, so gold and cream never go grey under it. */
export function mass(shapes: (string | undefined)[], t: Tone, o: { inner?: string; dx?: number; dy?: number; cut?: string; under?: string; over?: string; cast?: (string | undefined)[]; lit?: (string | undefined)[]; /** How `over`'s colours darken (red, green, blue). */ dusk?: P3; /** How broad its lit edge is (0: none). */ hi?: number;
  /** Where the light really ends on it, instead of its own outline moved aside: the outlines of all that is in the shade. */ dark?: (string | undefined)[]; /** Darkest of all, where the light never gets (under a chin, between two legs). */ deep?: (string | undefined)[];
  /** The brightest place: x, y, how far it reaches. */ glow?: [number, number, number]; /** What shines or stands up in the light; drawn over all: folds, hairs, seams. */ shine?: string; marks?: string } = {}): string {
  const S = shapes.filter((d): d is string => !!d), on = (L?: (string | undefined)[]) => (L ?? []).filter(Boolean) as string[];
  if (!S.length) return '';
  const a = nid(), b = nid(), P = (x: string) => S.map((d) => `<path d="${d}"${x}/>`).join(''), dx = o.dx ?? -5, dy = o.dy ?? -5, ALL = '<rect x="-260" y="-260" width="520" height="620"', MASK = 'maskUnits="userSpaceOnUse" x="-260" y="-260" width="520" height="620"', each = (L: string[], c: string) => L.map((d) => `<path d="${d}" fill="${c}"/>`).join('');
  const e = nid(), hw = t.hi ? o.hi ?? 2.6 : 0, edge = hw ? `<mask id="${e}" ${MASK}>${ALL} fill="#fff"/><g transform="translate(${f1(hw * 0.8)} ${f1(hw)})">${P(' fill="#000"')}</g>${ALL} fill="#000" mask="url(#${b})"/></mask>` : '';
  const gl = nid(), glow = o.glow && t.hi ? `<radialGradient id="${gl}" gradientUnits="userSpaceOnUse" cx="${f1(o.glow[0])}" cy="${f1(o.glow[1])}" r="${f1(o.glow[2])}"><stop offset="0" stop-color="${t.hi}" stop-opacity=".62"/><stop offset=".5" stop-color="${t.hi}" stop-opacity=".28"/><stop offset="1" stop-color="${t.hi}" stop-opacity="0"/></radialGradient>${ALL} fill="url(#${gl})"/>` : '';
  const c = nid(), back = t.back ? `<mask id="${c}" ${MASK}>${ALL} fill="#fff" mask="url(#${b})"/><g transform="translate(-3.4 -1.6)">${P(' fill="#000"')}</g></mask>` : '', l = nid(), shine = o.shine ? `<mask id="${l}" ${MASK}>${ALL} fill="#fff"/>${ALL} fill="#000" mask="url(#${b})"/></mask>` : '';
  let g = `${union(a, S)}${edge}<mask id="${b}" ${MASK}>${o.dark ? each(on(o.dark), '#fff') : `${ALL} fill="#fff"/><g transform="translate(${f1(dx)} ${f1(dy)})">${P(' fill="#000"')}</g>`}${each(on(o.lit), '#000')}${each(on(o.cast), '#fff')}</mask>${back}${shine}`
    + `<g ${held(a, S)}>${P(` fill="${t.c}"`)}${glow}${o.inner ?? ''}${hw ? `${ALL} fill="${t.hi}" mask="url(#${e})"/>` : ''}${o.shine ? `<g mask="url(#${l})">${o.shine}</g>` : ''}${o.under ?? ''}${ALL} fill="${t.sh}" fill-opacity="${t.op}" mask="url(#${b})"/>${o.over ? `${o.over}<g mask="url(#${b})">${dusk(o.over, o.dusk).replace(/id="(\w+)"/g, 'id="$1d"').replace(/url\(#(\w+)\)/g, 'url(#$1d)')}</g>` : ''}`
    + `${o.deep ? on(o.deep).map((d) => `<path d="${d}" fill="${t.sh}" fill-opacity="${t.op}"/>`).join('') : ''}${t.back ? `${ALL} fill="${t.back}" mask="url(#${c})"/>` : ''}${o.marks ?? ''}</g>`;
  if (t.ink) g = P(` fill="${t.ink}" stroke="${t.ink}" stroke-width="${f1((t.inkW ?? 1.3) * 2)}" stroke-linejoin="round"`) + g;
  // `cut`: a hole through it (a hood's opening).
  if (o.cut) { const c = nid(); g = `<clipPath id="${c}"><path clip-rule="evenodd" d="M-260,-260H260V360H-260Z${o.cut}"/></clipPath><g clip-path="url(#${c})">${g}</g>`; }
  return g;
}
export const fill = (d: string | undefined, c: string, x = '') => (d ? `<path d="${d}" fill="${c}"${x}/>` : '');
export const line = (d: string | undefined, c: string, w: number, x = '') => (d ? `<path d="${d}" fill="none" stroke="${c}" stroke-width="${f1(w)}" stroke-linecap="round" stroke-linejoin="round"${x}/>` : '');
export const inside = (d: string, svg: string) => { const a = nid(); return `<clipPath id="${a}"><path d="${d}"/></clipPath><g clip-path="url(#${a})">${svg}</g>`; };
/** The same with one soft edge round all of it together: what lies in it may be the same colours as what is under it, and no line shows. */
export const patched = (d: string, svg: string) => { const a = nid(); return `<mask id="${a}" maskUnits="userSpaceOnUse" x="-400" y="-400" width="800" height="800"><path d="${d}" fill="#fff"/></mask><g mask="url(#${a})">${svg}</g>`; };
/** `svg` held inside several outlines taken together. */
export const both = (ds: (string | undefined)[], svg: string) => { const a = nid(), S = ds.filter((d): d is string => !!d); return `${union(a, S)}<g ${held(a, S)}>${svg}</g>`; };
/** `svg` where the outline `d` does not cover it: it lies behind that. */
export const beside = (d: string, svg: string) => { if (!d || !svg) return svg; const a = nid(); return `<mask id="${a}" maskUnits="userSpaceOnUse" x="-260" y="-260" width="520" height="620"><rect x="-260" y="-260" width="520" height="620" fill="#fff"/><path d="${d}" fill="#000"/></mask><g mask="url(#${a})">${svg}</g>`; };
/** Things in depth order, the farthest first. */
export const stack = (list: [z: number, svg: string][]) => list.filter((q) => q[1]).sort((a, b) => a[0] - b[0]).map((q) => q[1]).join('');
/** Points of an oval (units), for a decal or a patch. */
export const oval = (x: number, y: number, rx: number, ry: number, n = 20, tilt = 0): P2[] => Array.from({ length: n }, (_, i) => {
  const t = (i / n) * 2 * Math.PI, a = rx * Math.cos(t), b = ry * Math.sin(t), c = Math.cos(tilt * RAD), s = Math.sin(tilt * RAD);
  return [x + a * c - b * s, y + a * s + b * c] as P2;
});
