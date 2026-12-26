// Where a costume's joints are. A costume is drawn once, in its own stance; its bones live in that picture (x right, y down,
// z towards us), so a pose is made the way an animator draws one: as it is seen. Nothing here knows which costume it is:
// how it stands, how wide it is and how its head sits all come from its stance.
import { View, type P3 } from '../../costume3d';
import type { HeadPose, Limb, StandPose, Xp } from '../common';
import type { ChainSpec } from '../../rig/chain';
import { expR, mat, type Mat, type V3 } from '../../rig/skeleton';
import type { Weights } from '../../rig/mesh';

export interface SuitPose extends StandPose {
  xp?: Xp;
  /** His right arm, his left (on the screen: left, right). `h` is the hand, `Frame.reach` past the sleeve's end. */ arms: [Limb, Limb];
  /** Hip, knee and ankle of each leg, and each foot: how far its toes turn out, its heel's lift. */
  legs: [[P3, P3, P3], [P3, P3, P3]]; feet?: [{ yaw: number; heel?: number }, { yaw: number; heel?: number }]; head?: HeadPose;
}
/** The still a costume is made from: the way it is turned, how it stands. */
export interface Stance<P extends SuitPose = SuitPose> {
  deg: number; pose: P;
  /** The heights of the pelvis, the waist, the chest and the neck: a long body or a short one. */ spine?: [number, number, number, number];
  /** How far in front of the ankle a foot turns on its ball. */ ball?: number;
  /** A child: all below the neck this much smaller (common.ts, `bodyFit`); a number: this much of a grown one's size (0.9 a tall child, longer legs and arms to act with). */ kid?: boolean | number;
}
/** Something that hangs: the bone it hangs from, its joints as drawn (rig/chain.ts). `swing`: a param that is told how far its first link swings. */
export interface Hang { on: string; s: ChainSpec; swing?: string }

export const D = Math.PI / 180, soft = (t: number) => { const u = Math.max(0, Math.min(1, t)); return u * u * (3 - 2 * u); }, mix = (a: number, b: number, t: number) => a + (b - a) * t;
export const flat = (p: V3): V3 => [p[0], p[1], 0], add = (a: V3, b: V3): V3 => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
/** Of the way from a to b, as seen: its angle (degrees, clockwise from the right), its length. */
export const ang = (a: V3, b: V3) => Math.atan2(b[1] - a[1], b[0] - a[0]) / D, long = (a: V3, b: V3) => Math.hypot(b[0] - a[0], b[1] - a[1]);
/** The same angle, counted so that it lies near another. */
export const near = (x: number, to: number) => x + 360 * Math.round((to - x) / 360);

/** The bones every costume has. Its own and its hanging parts' links come after them. */
/** How many links a leg has from hip to ankle: enough that its knee is a round bend and not a fold. */
export const LINKS = 7;
export const BODY = ['pelvis', 'waist', 'chest', 'neck', 'head', 'hip0', 'knee0', 'foot0', 'hip1', 'knee1', 'foot1', 'fore0', 'hand0', 'fore1', 'hand1', 'floor', 'sole0', 'sole1', 'ball0', 'ball1', 'cuff0', 'cuff1', 'upper0', 'upper1', 'world', ...[0, 1].flatMap((i) => Array.from({ length: LINKS }, (_, j) => `leg${i}.${j}`))];

export class Frame {
  view: View; /** The head as it is turned in the stance. */ home: View; /** The head as drawn, from its first side to its last (`turns`: how much further to the right each is than the stance's own; the first may be to the left of it, below 0), and the turns at which one gives way to the next. */ heads: View[]; turns: number[]; swaps: number[];
  k: number; /** The floor. */ ground: number; pose: SuitPose;
  /** Each sleeve: shoulder, elbow, wrist. */ arms: V3[][]; hip: V3[]; knee: V3[]; ankle: V3[]; /** The ball of the foot, and which way it points. */ toe: V3[]; way: V3[];
  pelvis: V3; waist: V3; chest: V3; neck: V3; head: V3 = [0, 56, 0]; /** Where the head sits on the neck. */ seat: V3; tilt: number;
  /** Which leg and arm are nearer to us. */ near: 0 | 1; far: 0 | 1;
  chains: Record<string, Hang> = {}; /** Bones of its own: what each goes with. */ own: Record<string, { on: string; at: V3 }> = {};
  bones: string[] = [...BODY]; rests: Record<string, V3>;
  constructor(public stance: Stance, turns = [0, 32], swaps?: number[], public reach = 15) {
    const H = (this.pose = stance.pose), k = (this.k = typeof stance.kid === 'number' ? stance.kid : stance.kid ? 0.817 : 1), v = (this.view = new View(stance.deg, H.post)); this.ground = stance.kid === true ? 183 : k === 1 ? 216 : 49 + 164 * k;
    this.turns = turns; this.home = new View(stance.deg + (H.head?.turn ?? 0)); this.heads = turns.map((t) => new View(stance.deg + (H.head?.turn ?? 0) + t)); this.swaps = swaps ?? turns.slice(1).map((t, i) => (t + turns[i]) / 2);
    this.near = stance.deg < 0 ? 1 : 0; this.far = this.near ? 0 : 1;
    const s = (y: number) => flat(this.body([0, y, 0])[0]), leg = (i: number, j: number) => flat(this.body(H.legs[i][j])[0]), [p, w, c, n] = stance.spine ?? [146, 126, 100, 66], ball = stance.ball ?? 17, G = 214;
    this.pelvis = s(p); this.waist = s(w); this.chest = s(c); this.neck = s(n);
    this.seat = [(H.head?.x ?? 0) + v.stand(56)[0] * v.c * k, 56 + (H.head?.y ?? 0), 0]; this.tilt = H.head?.tilt ?? 0;
    this.hip = [leg(0, 0), leg(1, 0)]; this.knee = [leg(0, 1), leg(1, 1)]; this.ankle = [leg(0, 2), leg(1, 2)];
    this.arms = [0, 1].map((i) => this.body(H.arms[i].s, H.arms[i].e, this.wrist(i as 0 | 1)).map(flat));
    const yaw = [0, 1].map((i) => (i ? 1 : -1) * (H.feet?.[i].yaw ?? 10) * D);
    this.toe = yaw.map((y, i): V3 => { const a = H.legs[i][2]; return this.body([a[0] + Math.sin(y) * ball, G, a[2] + Math.cos(y) * ball])[0]; });
    this.way = yaw.map((y): V3 => { const q: P3 = [Math.sin(y), 0, Math.cos(y)]; return [v.x(q), 0, v.z(q)]; });
    const sole = (i: number): V3 => [this.ankle[i][0] + 2, this.ground - 1, 0], A = this.arms;
    this.rests = { pelvis: this.pelvis, waist: this.waist, chest: this.chest, neck: this.neck, head: this.head, hip0: this.hip[0], knee0: this.knee[0], foot0: this.toe[0], hip1: this.hip[1], knee1: this.knee[1], foot1: this.toe[1],
      fore0: A[0][2], hand0: A[0][2], fore1: A[1][2], hand1: A[1][2], floor: [this.pelvis[0], this.ground, 0], sole0: sole(0), sole1: sole(1), ball0: this.toe[0], ball1: this.toe[1], ...Object.fromEntries([0, 1].flatMap((i) => Array.from({ length: LINKS }, (_, j) => { const [x, y] = limbAt(this.hip[i], this.knee[i], this.ankle[i], j / (LINKS - 1)); return [`leg${i}.${j}`, [x, y, 0] as V3]; }))), cuff0: this.ankle[0], cuff1: this.ankle[1], upper0: A[0][0], upper1: A[1][0], world: [0, this.ground, 0] };
  }
  /** Where a sleeve ends. */
  wrist(i: 0 | 1): P3 { const { e, h } = this.pose.arms[i], q = 1 - this.reach / Math.hypot(h[0] - e[0], h[1] - e[1], h[2] - e[2]); return [0, 1, 2].map((j) => e[j] + (h[j] - e[j]) * q) as P3; }
  /** Places on the body as seen (a child's smaller), with their depth. */
  body(...q: P3[]): V3[] { const k = this.k; return q.map((p) => { const [x, y] = this.view.at(p); return [x * k, 52 + (y - 52) * k, this.view.z(p) * k]; }); }
  /** Places on the head, as it is turned in the stance. */
  inHead(...q: P3[]): V3[] { const v = this.home; return q.map((p) => { const [x, y] = v.at(p); return [x, y, v.z(p)]; }); }
  /** Which drawing of the head shows at a turn. */
  drawing(hy: number) { let i = 0; while (i < this.swaps.length && hy > this.swaps[i]) i++; return i; }
  hang(chains: Record<string, Hang>, own: Record<string, { on: string; at: V3 }>) {
    this.chains = chains; this.own = own;
    for (const k in own) { this.bones.push(k); this.rests[k] = own[k].at; }
    for (const k in chains) chains[k].s.pts.slice(0, -1).forEach((p, i) => { this.bones.push(`${k}.${i}`); this.rests[`${k}.${i}`] = p; });
    return this;
  }
  /** Where the bone a chain hangs from has its joint. */
  homeOf(k: string): V3 { return this.rests[this.chains[k].on]; }

  // ---------- what a place of a picture holds to
  /** The trunk: the hips into the waist into the chest. */
  trunk = (y0: number): Weights => { const y = this.k === 1 ? y0 : 52 + (y0 - 52) / this.k, dy = this.stance.spine ? (this.pelvis[1] - 146) : 0, c = 1 - soft((y - dy - 78) / 46), h = soft((y - dy - 112) / 38); return [['chest', c * (1 - h)], ['waist', (1 - c) * (1 - h)], ['pelvis', h]]; };
  /** A leg: out of the hips into the thigh, the shin. The near one shares the body's picture, so it is parted from it on its inner side. */
  leg = (i: number, x: number, y: number): Weights => {
    const h = this.hip[i], u = this.k, top = h[1] - 6 * u, side = i ? 1 : -1, edge = i === this.near ? soft(((x - h[0]) * side + 34 * u - Math.max(0, top + 18 * u - y) * 1.6) / (22 * u)) : 1, into = soft((y - top) / (26 * u)) * edge;
    return [...this.trunk(y).map(([b, w]): [string, number] => [b, w * (1 - into)]), ...this.onLeg(i, x, y).map(([b, w]): [string, number] => [b, w * into])];
  };
  /** A place on a leg, held by the links nearest to it: as thick as it was drawn however he bends, steps, kicks or leaps. */
  onLeg = (i: number, x: number, y: number): Weights => {
    const C = this.legs[i] ??= Array.from({ length: 49 }, (_, m) => limbAt(this.hip[i], this.knee[i], this.ankle[i], m / 48)); let m = 0, far = Infinity;
    C.forEach(([a, b], j) => { const q = Math.hypot(a - x, b - y); if (q < far) { far = q; m = j; } });
    const n = LINKS - 1, b = (m / 48) * n, j = Math.max(0, Math.min(n, Math.round(b))), d = b - j, W: Record<number, number> = {};
    for (const [q, w] of [[j - 1, (0.5 - d) ** 2 / 2], [j, 0.75 - d * d], [j + 1, (0.5 + d) ** 2 / 2]]) { const o = Math.max(0, Math.min(n, q)); W[o] = (W[o] ?? 0) + w; }
    return Object.entries(W).map(([q, w]) => [`leg${i}.${q}`, w]);
  };
  private legs: [number, number, number][][] = [];
  /** A wide trouser leg, a picture of its own: hung from the hips, gathered at the ankle, its middle going with the leg, the wider `push` (0..1) the more, so its cloth stays full however he bends. Short fat legs go the same way with little `push` (0.26). */
  bag = (i: number, push = 0.62, over = 12) => (p: V3): Weights => {
    const top = this.hip[i][1] - over * this.k, u = soft((p[1] - top) / (this.ankle[i][1] - top)), m = push * Math.sin(Math.PI * u), on = 1 - (1 - u) * (1 - m);
    return [...this.trunk(p[1]).map(([b, w]): [string, number] => [b, w * (1 - on)]), ...this.onLeg(i, p[0], p[1]).map(([b, w]): [string, number] => [b, w * on])];
  };
  /** A foot: its heel and its toes, parted at the ball. */
  foot = (i: number) => (p: V3): Weights => { const w = this.way[i], b = this.toe[i], k = soft(((p[0] - b[0]) * w[0] + (p[2] - b[2]) * w[2] + 7) / 13); return [[`foot${i}`, 1 - k], [`ball${i}`, k]]; };
  /** A long robe: the hips above, then whichever knee is nearer, softly from one into the other; `free` of it (0..1) hangs from the hips alone. */
  robe = (free = 0.35) => (p: V3): Weights => {
    const y0 = this.hip[0][1] - 8 * this.k, into = soft((p[1] - y0) / (34 * this.k)) * (1 - free), [a, b] = this.knee, u = soft(((p[0] - a[0]) / ((b[0] - a[0]) || 1)) * 0.8 + 0.1);
    return [...this.trunk(p[1]).map(([q, w]): [string, number] => [q, w * (1 - into)]), ['hip0', into * (1 - u)], ['hip1', into * u]];
  };
  /** Something hanging: the three links round a place, their shares running over into each other like a spline, so a bend stays one smooth line. */
  onChain = (k: string, p: V3): Weights => {
    const C = this.curve(k), n = this.chains[k].s.pts.length - 1; let best = 0, far = Infinity;
    for (let i = 0; i < C.length - 1; i++) { const [ax, ay, a] = C[i], [bx, by, b] = C[i + 1], dx = bx - ax, dy = by - ay, t = Math.max(0, Math.min(1, ((p[0] - ax) * dx + (p[1] - ay) * dy) / (dx * dx + dy * dy || 1))), q = Math.hypot(ax + dx * t - p[0], ay + dy * t - p[1]); if (q < far) { far = q; best = a + (b - a) * t; } }
    const j = Math.max(0, Math.min(n - 1, Math.floor(best))), d = best - 0.5 - j, W: Record<number, number> = {};
    for (const [i, w] of [[j - 1, (0.5 - d) ** 2 / 2], [j, 0.75 - d * d], [j + 1, (0.5 + d) ** 2 / 2]]) { const q = Math.max(0, Math.min(n - 1, i)); W[q] = (W[q] ?? 0) + w; }
    return Object.entries(W).sort((x, y) => y[1] - x[1]).map(([i, w]) => [`${k}.${i}`, w]);
  };
  private lines: Record<string, [number, number, number][]> = {};
  /** A chain's middle line as a smooth curve, and how far along its links each place on it is. */
  private curve(k: string) {
    if (this.lines[k]) return this.lines[k];
    const Q = this.chains[k].s.pts, n = Q.length - 1, C: [number, number, number][] = [], at = (i: number, j: 0 | 1) => (i < 0 ? 2 * Q[0][j] - Q[1][j] : i > n ? 2 * Q[n][j] - Q[n - 1][j] : Q[i][j]);
    for (let i = 0; i < n; i++) for (let m = 0; m < 24; m++) {
      const t = m / 24, c = (j: 0 | 1) => { const [p, q, r, s] = [at(i - 1, j), at(i, j), at(i + 1, j), at(i + 2, j)]; return q + (t * (r - p + t * (2 * p - 5 * q + 4 * r - s + t * (3 * q - p - 3 * r + s)))) / 2; };
      C.push([c(0), c(1), i + t]);
    }
    C.push([Q[n][0], Q[n][1], n]); return (this.lines[k] = C);
  }
}

// ---------- small maths of the picture's space
export const mul = (A: ArrayLike<number>, B: ArrayLike<number>) => { const o = new Array<number>(9); for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) o[i * 3 + j] = A[i * 3] * B[j] + A[i * 3 + 1] * B[3 + j] + A[i * 3 + 2] * B[6 + j]; return o; };
/** A turn as seen: `roll` clockwise in the picture, `yaw` to the right, `pitch` the front of it up (degrees). */
export function turned(roll: number, yaw = 0, pitch = 0): number[] {
  const y = yaw * D, p = pitch * D, r = roll * D, Y = [Math.cos(y), 0, Math.sin(y), 0, 1, 0, -Math.sin(y), 0, Math.cos(y)], Q = [1, 0, 0, 0, Math.cos(p), -Math.sin(p), 0, Math.sin(p), Math.cos(p)], R = [Math.cos(r), -Math.sin(r), 0, Math.sin(r), Math.cos(r), 0, 0, 0, 1];
  return mul(R, mul(Q, Y));
}
/** A turn that also makes its part wider and taller. */
export const grown = (R: number[], w: number, h: number) => R.map((x, i) => x * (i % 3 === 1 ? h : w));
/** A petal, a lock of hair, a flap seen as it folds over: drawn out or shut along its own way `deg` (`k` 1: as it is drawn, 0: seen
 *  from its end, -1: folded right over), a little wider in between (`wide`), then turned by `roll`. Two pictures of it take
 *  turns where `k` passes 0 and it has no length: one lying behind, one in front (see the lion's mane). */
export const folded = (deg: number, k: number, wide = 1, roll = 0) => { const c = Math.cos(deg * D), s = Math.sin(deg * D), a = k - 1, b = wide - 1; return mul(turned(roll), [1 + a * c * c + b * s * s, (a - b) * c * s, 0, (a - b) * c * s, 1 + a * s * s + b * c * c, 0, 0, 0, 1]); };
const RINGS = new WeakMap<object, { now: number; r: number[][] }>();
/** Rings of hair, petals or leaves that hang on behind what carries them, each on a spring of its own. `on`: where it is now
 *  (x, y, degrees); `stiff`: one a ring, about 15 (heavy) to 25 (light); `most`: the farthest each of the three may stay
 *  behind. Gives how far each ring is behind. `key`: an object of this costume's own (its chains). */
export function trailing(key: object, now: number, on: [number, number, number], stiff: number[], most: [number, number, number] = [20, 20, 15]): number[][] {
  const start = () => stiff.map(() => [...on, 0, 0, 0]), m = RINGS.get(key) ?? { now, r: start() }, dt = now - m.now;
  if (dt < 0 || dt > 0.2) m.r = start();
  else for (let n = Math.ceil(dt * 240), h = dt / (n || 1); n > 0; n--) m.r.forEach((r, j) => { for (let k = 0; k < 3; k++) { r[k + 3] += ((on[k] - r[k]) * stiff[j] ** 2 - r[k + 3] * stiff[j] * 0.72) * h; r[k] += r[k + 3] * h; } });
  m.now = now; RINGS.set(key, m);
  return m.r.map((r) => on.map((x, k) => most[k] * Math.tanh((r[k] - x) / most[k])));
}
/** A limb's bone: from the way it was drawn (a to b) to where it lies now, longer or shorter with it. */
export function limb(a: V3, b: V3, A: V3, B: V3): Mat {
  const r = Math.atan2(b[1] - a[1], b[0] - a[0]), q = Math.atan2(B[1] - A[1], B[0] - A[0]), k = Math.hypot(B[0] - A[0], B[1] - A[1]) / (Math.hypot(b[0] - a[0], b[1] - a[1]) || 1), c = Math.cos(r), s = Math.sin(r), e = Math.max(0.5, k) - 1;
  return mat(mul(expR([0, 0, q - r]), [1 + e * c * c, e * c * s, 0, e * c * s, 1 + e * s * s, 0, 0, 0, 1]), A);
}
/** A place on a leg, 0 the hip, 0.5 the knee, 1 the ankle, its knee rounded, and which way the leg runs there (radians). */
export function limbAt(h: V3, k: V3, a: V3, u: number, round = 0.62): [number, number, number] {
  const q = u * 2, p = (A: V3, B: V3, t: number): [number, number] => [A[0] + (B[0] - A[0]) * t, A[1] + (B[1] - A[1]) * t], c = q < 1 - round ? -1 : q > 1 + round ? 1 : 0, way = (A: [number, number] | V3, B: [number, number] | V3) => Math.atan2(B[1] - A[1], B[0] - A[0]);
  if (c) { const [x, y] = c < 0 ? p(h, k, q) : p(k, a, q - 1); return [x, y, c < 0 ? way(h, k) : way(k, a)]; }
  const t = (q - 1 + round) / round / 2, A = p(k, h, round), B = p(k, a, round), m = (i: 0 | 1) => (1 - t) ** 2 * A[i] + 2 * t * (1 - t) * k[i] + t * t * B[i], g = (i: 0 | 1) => (1 - t) * (k[i] - A[i]) + t * (B[i] - k[i]);
  return [m(0), m(1), Math.atan2(g(1), g(0))];
}
/** The middle joint of a limb in the picture, on the side it was drawn bent to (`side`: 1 or -1); past its length it stretches. */
export function joint(a: V3, b: V3, l1: number, l2: number, side: number): V3 {
  const x = b[0] - a[0], y = b[1] - a[1], d = Math.hypot(x, y) || 1e-6, k = Math.max(1, d / ((l1 + l2) * 0.995)), A = l1 * k, B = l2 * k, q = Math.max(-1, Math.min(1, (A * A + d * d - B * B) / (2 * A * d))), h = A * Math.sqrt(1 - q * q) * side;
  return [a[0] + (x / d) * A * q - (y / d) * h, a[1] + (y / d) * A * q + (x / d) * h, 0];
}
export const bentTo = (a: V3, m: V3, b: V3) => Math.sign((b[0] - a[0]) * (m[1] - a[1]) - (b[1] - a[1]) * (m[0] - a[0])) || 1;
export const at2 = (a: V3, deg: number, l: number): V3 => [a[0] + Math.cos(deg * D) * l, a[1] + Math.sin(deg * D) * l, 0];
