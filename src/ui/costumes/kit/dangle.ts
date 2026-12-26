// Something that hangs from him and is moved by nothing but its weight: the ends of a rope, a tassel, a strap. A row of points on
// a string, pulled down, held to their distance, kept outside his thighs and what he wears, lying on the floor when he lies.
// It works in the picture's own space (what a Body3 has already placed), so it needs that body's step first.
import type { Now } from './build';
import { mat, type Mat, type V3 } from '../../rig/skeleton';
import { GROUND, TILT } from './body3';

/** He is about 230 units high: a metre is 130 of them. */
const G = 1275, STEP = 1 / 240;
const on = (M: Mat, v: V3): V3 => [M[0] * v[0] + M[1] * v[1] + M[2] * v[2] + M[9], M[3] * v[0] + M[4] * v[1] + M[5] * v[2] + M[10], M[6] * v[0] + M[7] * v[1] + M[8] * v[2] + M[11]];
const into = (M: Mat, v: V3): V3 => { const x = v[0] - M[9], y = v[1] - M[10], z = v[2] - M[11]; return [M[0] * x + M[3] * y + M[6] * z, M[1] * x + M[4] * y + M[7] * z, M[2] * x + M[5] * y + M[8] * z]; };

export interface Hangs {
  /** The bones it is drawn on, from its root to its end (`Dangle.own`), and how long each is. */ bones: string[]; long: number;
  /** Where it is tied: a bone and a place on it. */ from: string; at: V3; /** Half as thick as it is. */ r: number;
  /** What it cannot go into: a rod in a bone (from its joint down its own length), or a drum round a bone (half wide, half deep, from one height to another). */
  round: ({ bone: string; r: number; long: number } | { bone: string; wide: number; deep: number; y: [number, number] })[];
  /** How soon its swinging dies (seconds). */ calm?: number;
}
export class Dangle {
  private p: V3[] = []; private o: V3[] = []; private root: V3 = [0, 0, 0]; private last = -1;
  constructor(readonly h: Hangs) {}
  own = () => Object.fromEntries(this.h.bones.map((k) => [k, { on: 'world', at: [0, 0, 0] as V3 }]));
  step({ P, now }: Now) {
    const { h } = this, dt = this.last < 0 ? 0 : now - this.last, root = on(P[h.from], h.at), a = (TILT * Math.PI) / 180, down: V3 = [0, Math.cos(a), Math.sin(a)], calm = Math.exp(-STEP / (h.calm ?? 0.3));
    this.last = now;
    if (dt <= 0 || dt > 0.2) { this.p = h.bones.map((_, i) => [0, 1, 2].map((c) => root[c] + down[c] * h.long * (i + 1)) as V3); this.o = this.p.map((q) => [...q] as V3); this.root = root; }
    const n = dt <= 0 || dt > 0.2 ? 200 : Math.max(1, Math.round(dt / STEP)), was = this.root; // (at the beginning it has been hanging there for a while)
    for (let k = 1; k <= n; k++) {
      const R = root.map((x, c) => was[c] + (x - was[c]) * (k / n)) as V3;
      this.p.forEach((q, i) => { const o = this.o[i]; for (let c = 0; c < 3; c++) { const v = (q[c] - o[c]) * calm; o[c] = q[c]; q[c] += v + down[c] * G * STEP * STEP; } });
      for (let turn = 0; turn < 3; turn++) this.p.forEach((q, i) => {
        this.out(P, q); const up = i ? this.p[i - 1] : R, d = [q[0] - up[0], q[1] - up[1], q[2] - up[2]], l = Math.hypot(...d) || 1, x = (l - h.long) / l;
        for (let c = 0; c < 3; c++) { if (i) { q[c] -= d[c] * x * 0.5; up[c] += d[c] * x * 0.5; } else q[c] -= d[c] * x; }
      });
    }
    this.root = root;
    h.bones.forEach((k, i) => {
      const b = i ? this.p[i - 1] : root, e = this.p[i], l = Math.hypot(e[0] - b[0], e[1] - b[1], e[2] - b[2]) || 1, y = [0, 1, 2].map((c) => (e[c] - b[c]) / l) as V3, f = [-y[0] * y[2], -y[1] * y[2], 1 - y[2] * y[2]], m = Math.hypot(...f) || 1, z = f.map((q) => q / m) as V3; // (its drawn side always looks at us)
      P[k] = mat([y[1] * z[2] - y[2] * z[1], y[0], z[0], y[2] * z[0] - y[0] * z[2], y[1], z[1], y[0] * z[1] - y[1] * z[0], y[2], z[2]], b);
    });
  }
  /** A point pushed out of what it cannot go into. */
  private out(P: Record<string, Mat>, q: V3) {
    for (const s of this.h.round) {
      const v = into(P[s.bone], q); let w: V3 | null = null;
      if ('long' in s) { const y = Math.max(0, Math.min(s.long, v[1])), d = Math.hypot(v[0], v[1] - y, v[2]) || 1, R = s.r + this.h.r; if (d < R) w = [(v[0] * R) / d, y + ((v[1] - y) * R) / d, (v[2] * R) / d]; }
      else if (v[1] > s.y[0] && v[1] < s.y[1]) { const W = s.wide + this.h.r, Z = s.deep + this.h.r, d = Math.hypot(v[0] / W, v[2] / Z) || 1; if (d < 1) w = [v[0] / d, v[1], v[2] / d]; }
      if (w) { const u = on(P[s.bone], w); q[0] = u[0]; q[1] = u[1]; q[2] = u[2]; }
    }
    // (the floor leans towards us in the picture: how far a point lies below it is measured along its own upright)
    const a = (TILT * Math.PI) / 180, low = (q[1] - GROUND) * Math.cos(a) + q[2] * Math.sin(a) + this.h.r; if (low > 0) { q[1] -= low * Math.cos(a); q[2] -= low * Math.sin(a); }
  }
}
