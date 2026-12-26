// Cloth with a will of its own weight, for what a chain (../../rig/chain.ts) is too simple for.
// `Drape`: a long loose piece, a sleeve down to the floor, a train, a scarf's end. It hangs from one place, lies down on the floor
// when there is more of it than room, swings late, turns over and shows its lining, can be held further along as well (a foot that
// stands on it, a shoulder it runs over) and is dead straight where it is pulled between two holds. It lives in depth (x, y down, z
// towards us), so on the floor it lies flat and curls towards us instead of piling up on one line.
// `Fall`: a wide skirt over two legs. It hangs from the hips and stays behind when they go; a knee that lifts takes the cloth up and
// out with it and it falls from there, so the legs are always covered.
// Both take one small step a call, from a costume's `own`.
import { mat, place, type Mat, type V3 } from '../../rig/skeleton';
import type { Weights } from '../../rig/mesh';
import type { P2 } from '../../costume3d';
import type { Now } from './build';
import { D, mix, soft, turned, type Frame } from './frame';

/** How much of the depth of the floor is seen: it is looked at from a little above. */
const FLOOR = 0.36, STEP = 1 / 120;
/** Three bones round a place, running over into each other like a spline: `b` counted along them (0..n), each `every` links on. */
const three = (name: string, b: number, n: number, every = 1): Weights => {
  const j = Math.round(b), d = b - j, W: Record<number, number> = {};
  for (const [i, w] of [[j - 1, (0.5 - d) ** 2 / 2], [j, 0.75 - d * d], [j + 1, (0.5 + d) ** 2 / 2]]) { const k = Math.max(0, Math.min(n, i)); W[k] = (W[k] ?? 0) + w; }
  return Object.entries(W).map(([i, w]) => [`${name}${+i * every}`, w]);
};
/** How far along the cloth (0 its root, 1 its end), and where that is held. */
export interface Hold { u: number; to: V3 }
export interface Cloth {
  /** Where its root is. */ root: V3; /** Further holds, in their order along it. */ holds?: Hold[]; /** The floor (y), where it is seen lying. */ floor: number; /** It lies down before it comes this far out (x), and curls back towards us. */ edge?: number;
  /** So much of it (0..1) is wound up already: only the rest hangs from the root. */ reel?: number;
  /** Where it should lie when nothing happens (`lying`), and how much it is drawn there (0..1): so a round ends as it began. */ lies?: V3[]; calm?: number;
  /** How heavy it is (1), and wind. */ heavy?: number; wind?: V3; /** Which way it lies down when it comes to the floor (-1 left, 1 right). */ way?: 1 | -1;
  /** How wide it is at each joint (1: as drawn); how far it is turned over there (degrees; 180: its lining to us). */ wide?: (i: number) => number; over?: (i: number) => number;
}
export class Drape {
  private p: V3[]; private q: V3[]; private last: number | null = null; private quick: number[]; private laid: V3[] | null = null;
  /** `n` links, `long` in all. Its picture lies straight along x from `at`; its lining's as well. `beat`: how fast it rolls over in the air (radians a second; whole turns in a round, or no two rounds are alike). `every`: only each so many of its links carries the picture (they divide `n`): half the numbers in its file. */
  constructor(readonly name: string, readonly n: number, readonly long: number, readonly at: P2, private readonly beat = 7, private readonly every = 1) { this.p = Array.from({ length: n + 1 }, (_, i) => [0, i * (long / n), 0]); this.q = this.p.map((a) => [...a]); this.quick = this.p.map(() => 0); }
  /** Its bones, for a costume's `own`: those of its right side, those of its lining. */
  bones(): Record<string, { on: string; at: V3 }> { return { ...Object.fromEntries(['', 'back'].flatMap((s) => this.p.flatMap((_, i) => (i % this.every ? [] : [[`${this.name}${s}.${i}`, { on: 'world', at: [this.at[0] + (i * this.long) / this.n, this.at[1], 0] as V3 }]])))), ...Object.fromEntries([0, 1, 2, 3].map((m) => [`${this.name}rim.${m}`, { on: 'world', at: [0, 0, 0] as V3 }])) }; }
  /** What a place of its picture holds to (`back`: of its lining's). */
  on = (back = false) => (p: V3): Weights => { const n = this.n / this.every; return three(`${this.name}${back ? 'back' : ''}.`, Math.max(0, Math.min(n, ((p[0] - this.at[0]) / this.long) * n)), n, this.every); };
  /** Where it is now (as seen), `u` along it. */
  seen(u: number): P2 { const b = Math.max(0, Math.min(this.n, u * this.n)), i = Math.min(this.n - 1, Math.floor(b)), t = b - i, [a, c] = [this.p[i], this.p[i + 1]]; return [mix(a[0], c[0], t), mix(a[1], c[1], t) + mix(a[2], c[2], t) * FLOOR]; }
  /** All of it put somewhere at once. */
  put(pts: V3[]) { this.p = pts.map((a) => [...a]); this.q = pts.map((a) => [...a]); }
  /** Thrown: every part of it gets this speed (units a second), its end the most. */
  throw(v: V3) { this.q = this.p.map((a, i) => a.map((x, m) => x - (v[m] * STEP * i) / this.n) as V3); }
  /** Laid along a way round somebody (z towards us, looked at from a little above): its right side where that is before them, its lining
   *  where it is behind them. `near`: how much nearer to it than a frame ago (1: it is there). `half`: half its width (0..1 along
   *  it), for the drawn line where it turns from one side to the other (`turns`). Let go of, it flies on from there. */
  round({ P, now }: Pick<Now, 'P' | 'now'>, way: V3[], wide: (i: number) => number = () => 1, near = 1, half?: (u: number) => number) {
    if (near < 1) { const from = this.laid ?? this.p.map((a): V3 => [a[0], a[1] + a[2] * (FLOOR - 0.2), a[2]]); way = way.map((q, i) => q.map((x, m) => mix(from[i][m], x, near)) as V3); } this.laid = way;
    const N = this.n, h = this.long / N, y = (q: V3) => q[1] + q[2] * 0.2, most = Math.max(60, ...way.map((q) => Math.abs(q[2])));
    const was = this.p; this.p = way.map((q) => [q[0], y(q), 0]); this.q = this.p.map((a, i) => a.map((x, m) => (x + was[i][m]) / 2) as V3); this.last = now; this.quick.fill(0);
    for (let i = 0; i <= N; i++) {
      const lo = Math.max(0, i - 1), hi = Math.min(N, i + 1), a = way[lo], b = way[hi], l = h * (hi - lo), z = way[i][2] / most;
      for (const [s, k] of [['', soft((z + 0.26) / 0.14)], ['back', soft((0.26 - z) / 0.14)]] as const) P[`${this.name}${s}.${i}`] = mat([(b[0] - a[0]) / l, 0, 0, (y(b) - y(a)) / l, wide(i) * k, 0, 0, 0, 1], [way[i][0], y(way[i]), 0]);
    }
    // ---- where it goes out of sight round its side: a line, as high as it is there
    let m = 0; const rim = (i: number, f: number, to: V3, x: number) => { P[`${this.name}rim.${m++}`] = mat([1, 0, 0, 0, half!(Math.min(0.94, (i + f) / N)) * mix(wide(i), wide(i + Math.sign(f)), Math.abs(f)), 0, 0, 0, 1], [x, y(way[i].map((v, q) => mix(v, to[q], Math.abs(f))) as V3), 0]); };
    for (let i = 1; half && i < N && m < 4; i++) {
      const [a, b, c] = [way[i - 1], way[i], way[i + 1]], d = b[0] - a[0], e = c[0] - b[0]; if (d * e >= 0) continue;
      const f = Math.max(-0.5, Math.min(0.5, (d + e) / (2 * (d - e)))); rim(i, f, f < 0 ? a : c, b[0] + (d * f) / 2);
    }
    for (; m < 4; m++) P[`${this.name}rim.${m}`] = mat([0, 0, 0, 0, 0, 0, 0, 0, 1], [0, 0, 0]);
  }
  /** Its share of a frame (1/60 s), then its bones in `P`. */
  step({ P, now }: Pick<Now, 'P' | 'now'>, c: Cloth) {
    const N = this.n, h = this.long / N, g = 2100 * (c.heavy ?? 1), from = Math.max(0, Math.min(N - 1, Math.round((c.reel ?? 0) * N))), H = [{ i: from, to: c.root }, ...(c.holds ?? []).map((o) => ({ i: Math.max(1, Math.min(N, Math.round(o.u * N))), to: o.to }))].filter((o, j) => !j || o.i > from), pin = new Map(H.map((o) => [o.i, o.to]));
    if ((this.last === null || now < this.last || now > this.last + 0.2) && c.lies) this.put(c.lies); this.last = now; this.laid = null;
    const hold = () => { for (let i = 0; i < from; i++) this.p[i] = [...c.root]; for (const o of H) this.p[o.i] = [...o.to]; };
    for (let s = 0; s < 2; s++) {
      for (let i = from; i <= N; i++) {
        const a = this.p[i], b = this.q[i], keep = a[1] >= c.floor - 0.6 ? 0.8 : 0.986, w = c.wind ?? [0, 0, 0];
        this.q[i] = [...a]; this.p[i] = [a[0] + (a[0] - b[0]) * keep + w[0] * STEP * STEP, a[1] + (a[1] - b[1]) * keep + (g + w[1]) * STEP * STEP, a[2] + (a[2] - b[2]) * keep + w[2] * STEP * STEP];
      }
      const p = this.p;
      if (c.lies && c.calm) for (let i = from + 1; i <= N; i++) for (let m = 0; m < 3; m++) { const d = (c.lies[i][m] - p[i][m]) * 0.09 * c.calm; p[i][m] += d; this.q[i][m] += d * 0.75; }
      const join = (i: number, j: number, l: number, least = false) => {
        const a = p[i], b = p[j], d: V3 = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], L = Math.hypot(...d) || 1e-3; if (least && L > l) return;
        const fa = pin.has(i) ? 0 : 1, fb = pin.has(j) ? 0 : 1; if (!fa && !fb) return; const k = ((L - l) / L / (fa + fb)) * (least ? 0.4 : 1); for (let m = 0; m < 3; m++) { a[m] += d[m] * k * fa; b[m] -= d[m] * k * fb; }
      };
      for (let r = 0; r < 14; r++) {
        hold(); for (let i = from; i < N; i++) join(i, i + 1, h);
        // (it does not fold sharper than thick cloth does)
        for (let i = from; i < N - 1; i++) join(i, i + 2, h * 1.86, true); for (let i = from; i < N - 3; i++) join(i, i + 4, h * 3, true);
        for (let i = from + 1; i <= N; i++) if (p[i][1] > c.floor) p[i][1] = c.floor;
      }
      // (what comes down on the floor goes out along it and towards us, not onto itself)
      const last = H[H.length - 1].i; if (c.way) for (let i = last + 1; i <= N; i++) { const lo = soft((p[i][1] - c.floor + 26) / 26) * (1 - (c.calm ?? 0)); p[i][0] += c.way * 0.16 * lo; p[i][2] += 0.05 * lo * (i / N); }
      if (c.edge !== undefined) for (let i = from + 1; i <= N; i++) { const d = Math.sign(c.edge), o = (p[i][0] - c.edge) * d; if (o > 0 && p[i][1] > c.floor - 50) { p[i][0] -= d * o * 0.3; if (p[i][1] > c.floor - 8) p[i][2] += 0.3; } }
      hold();
    }
    // ---- pulled between two holds: a straight line, a little longer than it was
    const line = this.p.map((a) => [...a] as V3), taut = line.map(() => 0);
    for (let j = 1; j < H.length; j++) {
      const [a, b] = [H[j - 1], H[j]], n = b.i - a.i, k = soft((Math.hypot(b.to[0] - a.to[0], b.to[1] - a.to[1], b.to[2] - a.to[2]) / (n * h) - 0.955) / 0.04); if (!k) continue;
      for (let i = a.i; i <= b.i; i++) { taut[i] = k; for (let m = 0; m < 3; m++) line[i][m] = mix(line[i][m], mix(a.to[m], b.to[m], (i - a.i) / n), k); if (k > 0.98 && i > a.i && i < b.i) this.p[i] = [...line[i]]; }
    }
    // ---- its bones: along the cloth, across it, as wide as it is seen (each a little like its neighbours: cloth has no corners)
    const A: [along: P2, across: P2][] = [], y = (q: V3) => q[1] + q[2] * FLOOR;
    for (let i = from; i <= N; i++) {
      const lo = Math.max(from, i - 1), hi = Math.min(N, i + 1), a = line[lo], b = line[hi], at = line[i], T: V3 = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], L = Math.hypot(...T) || 1, l = h * Math.max(1, hi - lo), u = T.map((x) => x / L) as V3, lies = soft((at[1] - c.floor + 13) / 12), sl = Math.hypot(u[0], u[1]) || 1, fl = Math.hypot(u[0], u[2]) || 1;
      const B: V3 = [mix(-u[1] / sl, -u[2] / fl, lies), mix(u[0] / sl, 0, lies), mix(0, u[0] / fl, lies)], k = (c.wide?.(i) ?? 1) / Math.sqrt(Math.max(1, L / l)); A.push([[T[0] / l, y(T) / l], [B[0] * k, y(B) * k]]);
    }
    for (let r = 0; r < 2; r++) { const C = A.map((x) => x[1]); A.forEach((x, m) => { const a = C[Math.max(0, m - 1)], b = C[Math.min(C.length - 1, m + 1)]; x[1] = [(a[0] + 2 * C[m][0] + b[0]) / 4, (a[1] + 2 * C[m][1] + b[1]) / 4]; }); }
    for (let i = 0; i <= N; i++) {
      const at = line[i], to: V3 = [at[0], y(at), 0];
      if (i < from) { for (const s of ['', 'back']) P[`${this.name}${s}.${i}`] = mat([0, 0, 0, 0, 0, 0, 0, 0, 1], to); continue; }
      const [T, B] = A[i - from], v = Math.hypot(at[0] - this.q[i][0], at[1] - this.q[i][1]) / STEP; this.quick[i] = mix(this.quick[i], Math.min(1, v / 620), 0.2);
      // (it turns as it flies; what is pulled does not)
      const w = Math.cos(((c.over?.(i) ?? 0) + 66 * this.quick[i] ** 1.5 * Math.sin(i * 0.4 - now * this.beat)) * (1 - taut[i]) * D);
      for (const [s, k] of [['', Math.max(0, w)], ['back', Math.max(0, -w)]] as const) P[`${this.name}${s}.${i}`] = mat([T[0], B[0] * k, 0, T[1], B[1] * k, 0, 0, 0, 1], to);
    }
  }
}
/** A smooth way through a few places, as many places as the cloth has, evenly along it: where it lies. */
export function lying(d: Drape, pts: V3[]): V3[] {
  const C: V3[] = [], at = (i: number) => pts[Math.max(0, Math.min(pts.length - 1, i))];
  for (let i = 0; i < pts.length - 1; i++) for (let m = 0; m < 24; m++) { const t = m / 24, [a, b, c, e] = [at(i - 1), at(i), at(i + 1), at(i + 2)]; C.push([0, 1, 2].map((k) => b[k] + (t * (c[k] - a[k] + t * (2 * a[k] - 5 * b[k] + 4 * c[k] - e[k] + t * (3 * b[k] - a[k] - 3 * c[k] + e[k])))) / 2) as V3); }
  C.push(at(pts.length - 1)); const out: V3[] = [[...C[0]]], h = d.long / d.n; let run = 0;
  for (let i = 1; i < C.length && out.length <= d.n; i++) { let a = C[i - 1], l = Math.hypot(C[i][0] - a[0], C[i][1] - a[1], C[i][2] - a[2]); const b = C[i]; while (run + l >= h && out.length <= d.n) { const k = (h - run) / l; a = [mix(a[0], b[0], k), mix(a[1], b[1], k), mix(a[2], b[2], k)]; out.push(a); l = Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]); run = 0; } run += l; }
  // (too short a way: it goes on straight)
  while (out.length <= d.n) { const a = out[out.length - 1], b = out[out.length - 2] ?? [a[0] - 1, a[1], a[2]], l = Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]) || 1; out.push([0, 1, 2].map((k) => a[k] + ((a[k] - b[k]) / l) * h) as V3); }
  return out;
}

/** A wide skirt: its belt on the hips, `across` + 1 lines of cloth down to its hem, each with a joint at the knees and one at the hem. */
export class Fall {
  private at: P2[] = []; private v: P2[] = []; private last = -1;
  /** As drawn, for a grown one (a child's is made smaller here): the belt's height; the middle, half width and height at the knees and at the hem. */
  constructor(readonly name: string, private F: Frame, private belt: number, private knee: [x: number, w: number, y: number], private hem: [x: number, w: number, y: number], readonly across = 6) {}
  private fit([x, y]: P2): V3 { const k = this.F.k; return [x * k, 52 + (y - 52) * k, 0]; }
  private rest(row: 0 | 1, j: number): V3 { const [x, w, y] = row ? this.hem : this.knee, f = (2 * j) / this.across - 1; return this.fit([x + w * f, y - (row ? 9 * f * f : 0)]); }
  bones(): Record<string, { on: string; at: V3 }> { return Object.fromEntries(([0, 1] as const).flatMap((r) => Array.from({ length: this.across + 1 }, (_, j) => [`${this.name}${r}.${j}`, { on: 'world', at: this.rest(r, j) }]))); }
  /** What a place of its picture holds to. */
  on = (p: V3): Weights => {
    const top = this.fit([0, this.belt])[1], low = this.fit([0, this.hem[2]])[1], u = Math.max(0, Math.min(1.1, (p[1] - top) / (low - top))), [kx, kw, ky] = this.knee, [hx, hw, hy] = this.hem, y = 52 + (p[1] - 52) / this.F.k, t = Math.max(-1, Math.min(1.1, (y - ky) / (hy - ky))), x = mix(kx, hx, Math.max(0, t)), w = t < 0 ? mix(kw, kw * 0.62, -t) : mix(kw, hw, t), b = Math.max(0, Math.min(this.across, ((p[0] / this.F.k - x) / w + 1) * 0.5 * this.across));
    const v = Math.min(1, u), a = (1 - v) ** 2, m = 2 * v * (1 - v), e = v * v; return [['pelvis', a], ...three(`${this.name}0.`, b, this.across).map(([q, s]): [string, number] => [q, s * m]), ...three(`${this.name}1.`, b, this.across).map(([q, s]): [string, number] => [q, s * e])];
  };
  /** It starts anew where she is now. */
  anew() { this.last = -1; }
  /** `wound`: how far it is wrapped round her legs (0..1); `air`: how far it stands out by itself; `swing`: how quick it answers. */
  step({ P, F, C, now }: Pick<Now, 'P' | 'F' | 'C' | 'now'>, o: { wound?: number; air?: number; floor?: number } = {}) {
    const n = this.across + 1, jump = this.last < 0 || now < this.last || now > this.last + 0.2, dt = Math.min(1 / 60, Math.max(0, now - this.last)); this.last = now;
    const hip: P2 = [P.pelvis[9] - F.pelvis[0], P.pelvis[10] - F.pelvis[1]], bone = (i: number, j: number): P2 => { const q = P[`leg${i}.${j}`], r = F.rests[`leg${i}.${j}`]; return [q[9] - r[0], q[10] - r[1]]; }, k = [0, 1].map((i) => bone(i, 3)), a = [0, 1].map((i) => bone(i, 6)), W = o.wound ?? 0, air = o.air ?? 0, floor = (o.floor ?? F.ground - 3);
    const spot = (r: 0 | 1, j: number): P2 => {
      const q = this.rest(r, j), f = (2 * j) / this.across - 1, [x, y] = place(mat(turned(C.roll * (r ? 0.3 : 0.75)), [P.pelvis[9], P.pelvis[10], 0]), F.pelvis, q), right = mix((f + 1) / 2, soft(f * 0.72 + 0.5), 0.3), s = [1 - right, right];
      let dx = 0, dy = 0; [0, 1].forEach((i) => { const own = s[i], up = Math.min(0, k[i][1] - hip[1]), out = k[i][0] - hip[0], foot = a[i][0] - hip[0]; dx += own * (r ? 0.55 * out + 0.5 * foot : 0.85 * out); dy += own * own * up * (r ? 0.62 : 0.95) + own * (r ? 0.12 * Math.min(0, a[i][1] - hip[1]) : 0); });
      const cx = P.pelvis[9] + (this.knee[0] * F.k - F.pelvis[0]), X = x + dx + f * air * (r ? 26 : 9) * F.k; return [mix(X, cx + (X - cx) * (r ? 0.5 : 0.62), W), Math.min(floor - 7 * f * f, y + dy - air * (r ? 16 : 4) * F.k)];
    };
    for (const r of [0, 1] as const) for (let j = 0; j < n; j++) {
      const m = r * n + j, to = spot(r, j), w = r ? 15 : 24, z = r ? 0.42 : 0.6;
      if (jump || !this.at[m]) { this.at[m] = to; this.v[m] = [0, 0]; }
      else { const p = this.at[m], v = this.v[m]; for (let q = 0; q < 2; q++) { v[q] += ((to[q] - p[q]) * w * w - 2 * z * w * v[q]) * dt; p[q] += v[q] * dt; } if (p[1] > floor) { p[1] = floor; v[1] = Math.min(0, v[1]); } }
    }
    const lean = (r: 0 | 1, j: number) => { const A = this.at[j], B = this.at[n + j], a0 = this.rest(0, j), b0 = this.rest(1, j), d = Math.atan2(B[1] - A[1], B[0] - A[0]) - Math.atan2(b0[1] - a0[1], b0[0] - a0[0]); return (Math.atan2(Math.sin(d), Math.cos(d)) / D) * (r ? 0.6 : 0.4); };
    for (const r of [0, 1] as const) for (let j = 0; j < n; j++) { const [x, y] = this.at[r * n + j]; P[`${this.name}${r}.${j}`] = mat(turned(lean(r, j)), [x, y, 0]) as Mat; }
  }
}
