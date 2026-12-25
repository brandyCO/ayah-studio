// Whatever hangs from a bone and has no muscles of its own, or few: a tail, ears, a tuft, tassels, a hem. Each link wants to
// lie on the one before it as it was made, more softly towards the tip, so a movement runs down it and the tip settles last.
import { type Mat, type V3 } from './skeleton';

export interface ChainSpec {
  /** Its joints at rest (figure units), the first where it is fixed on its bone. */
  pts: V3[];
  /** How firmly the first and the last link hold their shape (per second); how soon each one's swing dies (1: at once. Each
   *  link swings on the one before, so a long chain needs 0.55 or more, or its tip goes wild); its weight. */
  firm: [number, number]; keep?: number; weight?: number;
  /** Roughly how far a link may swing from how it lies on the one before (radians): stiff wool never folds. */ most?: number;
  /** Cloth that hangs: it wants to fall as it was made whichever way its bone turns (a wide sleeve from a wrist, a veil). */ hangs?: boolean;
  /** How much its drawing turns with each link (1). A skirt is 0.2: its hem is carried to the side but stays level. */ turn?: number;
  /** Wide cloth drawn flat: it swings across the picture only, so it always shows its broad side (never edge-on, as a sliver),
   *  and no link turns past `most` from the one before, so its inner edge never runs into itself. */ broad?: boolean;
}
const D = 1 / 240;
export class Chain {
  p: V3[] = []; private v: V3[] = []; private seg: V3[]; private len: number[]; private past = -1;
  /** His own will: how far each link is turned from how it was made (radians round z then x; each its own, not added to the one before), a flick of the tail or an ear's twitch, a cloth folded right over. */
  bend: [number, number][] = [];
  /** Each link as a bone (turn, and the joint it starts from), for a drawing bound to it. */
  m: Mat[] = [];
  constructor(public s: ChainSpec, public rest: V3) {
    this.seg = s.pts.map((q, i) => (i ? [q[0] - s.pts[i - 1][0], q[1] - s.pts[i - 1][1], q[2] - s.pts[i - 1][2]] : [0, 0, 0]) as V3);
    this.len = this.seg.map((q) => Math.hypot(...q));
  }
  reset() { this.past = -1; }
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
    for (let i = 1; i < this.seg.length; i++) { const s = this.seg[i], o = this.p[i - 1]; this.p.push([0, 1, 2].map((r) => o[r] + m[r * 3] * s[0] + m[r * 3 + 1] * s[1] + m[r * 3 + 2] * s[2]) as V3); this.v.push([0, 0, 0]); this.m[i - 1] = Float64Array.from([m[0], m[1], m[2], m[3], m[4], m[5], m[6], m[7], m[8], o[0], o[1], o[2]]); }
  }
  private sub(h: number, a: Mat, b: Mat, k: number) {
    const m = this.frame(a, b, k), n = this.seg.length, keep = this.s.keep ?? 0.32, G = this.s.weight ?? 0, most = this.s.most ?? 1e3;
    this.p[0] = this.root(m);
    // (R: the turn of the link before, from how it was made to how it lies now)
    let R = this.s.hangs ? [1, 0, 0, 0, 1, 0, 0, 0, 1] : [m[0], m[1], m[2], m[3], m[4], m[5], m[6], m[7], m[8]];
    let flat = 0;
    for (let i = 1; i < n; i++) {
      const s = this.seg[i], w = this.bend[i], o = this.p[i - 1], L = this.len[i];
      let q: V3 = [s[0], s[1], s[2]];
      if (w) { const [c, d] = [Math.cos(w[0]), Math.sin(w[0])]; q = [q[0] * c - q[1] * d, q[0] * d + q[1] * c, q[2]]; const [e, f] = [Math.cos(w[1]), Math.sin(w[1])]; q = [q[0], q[1] * e - q[2] * f, q[1] * f + q[2] * e]; }
      const want = [0, 1, 2].map((r) => o[r] + R[r * 3] * q[0] + R[r * 3 + 1] * q[1] + R[r * 3 + 2] * q[2]) as V3;
      const u = n > 2 ? (i - 1) / (n - 2) : 0, v = this.v[i], p = this.p[i], off = Math.hypot(want[0] - p[0], want[1] - p[1], want[2] - p[2]) / L;
      // (it resists more the further it swings)
      const f = (this.s.firm[0] + (this.s.firm[1] - this.s.firm[0]) * u) * Math.min(3, Math.sqrt(1 + 3 * (off / most) ** 2));
      const old = [p[0], p[1], p[2]];
      for (let r = 0; r < 3; r++) { v[r] += (f * f * (want[r] - p[r]) - 2 * keep * f * v[r] + (r === 1 ? G : 0)) * h; p[r] += v[r] * h; }
      if (this.s.broad) {
        const by = Math.atan2(s[1], s[0]) + (i === 1 ? Math.atan2(m[3], m[0]) : flat), g = Math.atan2(p[1] - o[1], p[0] - o[0]) - by, turn = Math.max(-most, Math.min(most, g - 2 * Math.PI * Math.round(g / (2 * Math.PI)))), wide = Math.hypot(s[0], s[1]), c = Math.cos(by + turn), d = Math.sin(by + turn);
        p[0] = o[0] + c * wide; p[1] = o[1] + d * wide; p[2] = o[2] + s[2]; for (let r = 0; r < 3; r++) v[r] = (p[r] - old[r]) / h;
        flat = by + turn - Math.atan2(s[1], s[0]); const e = Math.cos(flat), f2 = Math.sin(flat); R = [e, -f2, 0, f2, e, 0, 0, 0, 1]; this.m[i - 1].set([...R, o[0], o[1], o[2]]);
        continue;
      }
      // its length never changes, and its speed is what it really moved
      const d = [p[0] - o[0], p[1] - o[1], p[2] - o[2]], l = Math.hypot(d[0], d[1], d[2]) || 1;
      for (let r = 0; r < 3; r++) { p[r] = o[r] + (d[r] / l) * L; v[r] = (p[r] - old[r]) / h; }
      R = turnTo(R, q, [d[0] / l, d[1] / l, d[2] / l]);
      const M = this.m[i - 1]; for (let r = 0; r < 9; r++) M[r] = R[r];
      if (w) { const c = Math.cos(w[0]), d = Math.sin(w[0]), e = Math.cos(w[1]), f = Math.sin(w[1]); for (let r = 0; r < 9; r += 3) { const x = R[r], y = R[r + 1] * e + R[r + 2] * f; M[r] = x * c + y * d; M[r + 1] = y * c - x * d; M[r + 2] = R[r + 2] * e - R[r + 1] * f; } } // (the drawing turns with its will)
      if (this.s.turn !== undefined) { const g = Math.atan2(M[3], M[0]) * this.s.turn, c = Math.cos(g), d = Math.sin(g); M.set([c, -d, 0, d, c, 0, 0, 0, 1]); }
      M[9] = o[0]; M[10] = o[1]; M[11] = o[2];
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
