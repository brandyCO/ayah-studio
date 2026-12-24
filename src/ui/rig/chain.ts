// Whatever hangs from a bone and has no muscles of its own, or few: a tail, ears, a tuft, tassels, a hem. Each link wants to
// lie on the one before it as it was made, more softly towards the tip, so a movement runs down it and the tip settles last.
import { type Mat, type V3 } from './skeleton';

export interface ChainSpec {
  /** Its joints at rest (figure units), the first where it is fixed on its bone. */
  pts: V3[];
  /** How firmly the first and the last link hold their shape (per second), how much of a swing each keeps (0..1), its weight. */
  firm: [number, number]; keep?: number; weight?: number;
}
const D = 1 / 240;
export class Chain {
  p: V3[] = []; private v: V3[] = []; private seg: V3[]; private len: number[]; private past = -1;
  /** His own will: added turns of each link (radians round z then x), a flick of the tail or an ear's twitch. */
  bend: [number, number][] = [];
  constructor(public s: ChainSpec, public rest: V3) {
    this.seg = s.pts.map((q, i) => (i ? [q[0] - s.pts[i - 1][0], q[1] - s.pts[i - 1][1], q[2] - s.pts[i - 1][2]] : [0, 0, 0]) as V3);
    this.len = this.seg.map((q) => Math.hypot(...q));
  }
  /** Carry it on to time `t`, its bone moving from `a` to `b` on the way. The first call lays it at rest. */
  step(t: number, a: Mat, b: Mat) {
    if (this.past < 0 || t < this.past) { this.lay(b); this.past = t; return; }
    const n = Math.max(1, Math.round((t - this.past) / D)), h = (t - this.past) / n;
    for (let i = 1; i <= n; i++) this.sub(h, a, b, i / n);
    this.past = t;
  }
  private frame(a: Mat, b: Mat, k: number) { const m = new Float64Array(12); for (let i = 0; i < 12; i++) m[i] = a[i] + (b[i] - a[i]) * k; return m; }
  private root(m: Mat): V3 { const q = this.s.pts[0], d = [q[0] - this.rest[0], q[1] - this.rest[1], q[2] - this.rest[2]]; return [0, 1, 2].map((r) => m[9 + r] + m[r * 3] * d[0] + m[r * 3 + 1] * d[1] + m[r * 3 + 2] * d[2]) as V3; }
  private lay(m: Mat) {
    this.p = [this.root(m)]; this.v = [[0, 0, 0]];
    for (let i = 1; i < this.seg.length; i++) { const s = this.seg[i], o = this.p[i - 1]; this.p.push([0, 1, 2].map((r) => o[r] + m[r * 3] * s[0] + m[r * 3 + 1] * s[1] + m[r * 3 + 2] * s[2]) as V3); this.v.push([0, 0, 0]); }
  }
  private sub(h: number, a: Mat, b: Mat, k: number) {
    const m = this.frame(a, b, k), n = this.seg.length, keep = this.s.keep ?? 0.32, G = this.s.weight ?? 0;
    this.p[0] = this.root(m);
    // (R: the turn of the link before, from how it was made to how it lies now)
    let R = [m[0], m[1], m[2], m[3], m[4], m[5], m[6], m[7], m[8]];
    for (let i = 1; i < n; i++) {
      const s = this.seg[i], w = this.bend[i], o = this.p[i - 1], L = this.len[i];
      let q: V3 = [s[0], s[1], s[2]];
      if (w) { const [c, d] = [Math.cos(w[0]), Math.sin(w[0])]; q = [q[0] * c - q[1] * d, q[0] * d + q[1] * c, q[2]]; const [e, f] = [Math.cos(w[1]), Math.sin(w[1])]; q = [q[0], q[1] * e - q[2] * f, q[1] * f + q[2] * e]; }
      const want = [0, 1, 2].map((r) => o[r] + R[r * 3] * q[0] + R[r * 3 + 1] * q[1] + R[r * 3 + 2] * q[2]) as V3;
      const u = n > 2 ? (i - 1) / (n - 2) : 0, f = this.s.firm[0] + (this.s.firm[1] - this.s.firm[0]) * u, v = this.v[i], p = this.p[i];
      for (let r = 0; r < 3; r++) { v[r] += (f * f * (want[r] - p[r]) - 2 * keep * f * v[r] + (r === 1 ? G : 0)) * h; p[r] += v[r] * h; }
      // its length never changes
      const d = [p[0] - o[0], p[1] - o[1], p[2] - o[2]], l = Math.hypot(d[0], d[1], d[2]) || 1;
      for (let r = 0; r < 3; r++) { const g = o[r] + (d[r] / l) * L; v[r] += (g - p[r]) / h * 0.5; p[r] = g; }
      R = turnTo(R, q, [d[0] / l, d[1] / l, d[2] / l]);
    }
  }
}
/** `R` turned on by the shortest way so that it takes `q` to the direction `d`. */
function turnTo(R: number[], q: V3, d: V3): number[] {
  const a = [0, 1, 2].map((r) => R[r * 3] * q[0] + R[r * 3 + 1] * q[1] + R[r * 3 + 2] * q[2]), l = Math.hypot(a[0], a[1], a[2]) || 1, x = a[0] / l, y = a[1] / l, z = a[2] / l;
  const cx = y * d[2] - z * d[1], cy = z * d[0] - x * d[2], cz = x * d[1] - y * d[0], c = x * d[0] + y * d[1] + z * d[2], k = 1 / Math.max(1e-6, 1 + c);
  const T = [c + k * cx * cx, k * cx * cy - cz, k * cx * cz + cy, k * cx * cy + cz, c + k * cy * cy, k * cy * cz - cx, k * cx * cz - cy, k * cy * cz + cx, c + k * cz * cz], o = new Array<number>(9);
  for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) o[i * 3 + j] = T[i * 3] * R[j] + T[i * 3 + 1] * R[3 + j] + T[i * 3 + 2] * R[6 + j];
  return o;
}
