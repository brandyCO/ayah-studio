// The one skeleton of every character (owner 2026-12-24: "bones and real human motion makes it alive ... to the last tip of
// the tail"). Real people's recorded motion (scripts/mocap/to-bones.py) goes in as angles, comes out on our proportions:
// the weight starts in the hips over planted feet, the back counters, the head holds its look, the arms follow.
// Space: the figure's own units (figure.ts), x to his left, y down, z the way he faces, the soles at `ground`.
// Joints of a pair are named with r / l, the person's own right and left.

export type V3 = [number, number, number];
/** A bone's place: turned axes (rows m[0..8]) and where its joint is (m[9..11]). */
export type Mat = Float64Array;

/** A recording as scripts/mocap/to-bones.py writes it, `fps` a second. */
export interface Clip {
  fps: number; n: number; hip: number[][]; pelvis: number[][]; waist: number[][]; chest: number[][]; neck: number[][]; head: number[][];
  rSh: number[][]; lSh: number[][]; rUp: number[][]; lUp: number[][]; rFo: number[][]; lFo: number[][]; rHa: number[][]; lHa: number[][];
  rAn: number[][]; lAn: number[][]; rFt: number[][]; lFt: number[][];
}

/** Where a body's joints are when it stands straight (his left side; the right is its mirror), and its sizes. */
export interface Frame {
  ground: number; pelvis: V3; waist: V3; chest: V3; neck: V3; head: V3; hip: V3; knee: V3; ankle: V3; toe: number;
  shoulder: V3; upper: number; fore: number; hand: number;
  /** The trunk round the spine, for arms to stay out of: [y, half width, half depth] from top to bottom. */
  trunk: [number, number, number][];
}
/** How much of each recorded turn a character takes: our bodies are short and round, so small turns need more. */
export interface Gain { sway: number; pelvis: V3; back: number; head: number; shrug: number; lift: number; arms: number }
export const GAIN: Gain = { sway: 0.62, pelvis: [1.2, 1.1, 2.2], back: 1.25, head: 0.9, shrug: 1, lift: 1.25, arms: 8 };

export const JOINTS = ['pelvis', 'waist', 'chest', 'neck', 'head', 'rShoulder', 'rElbow', 'rWrist', 'lShoulder', 'lElbow', 'lWrist', 'rHip', 'rKnee', 'rAnkle', 'rToe', 'lHip', 'lKnee', 'lAnkle', 'lToe'] as const;
export type Joint = (typeof JOINTS)[number];
export type Pose = Record<Joint, Mat>;

// ---------- small maths
export const mat = (R: ArrayLike<number>, p: V3): Mat => Float64Array.from([R[0], R[1], R[2], R[3], R[4], R[5], R[6], R[7], R[8], p[0], p[1], p[2]]);
const I = [1, 0, 0, 0, 1, 0, 0, 0, 1];
const mul = (A: ArrayLike<number>, B: ArrayLike<number>) => { const o = new Array<number>(9); for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) o[i * 3 + j] = A[i * 3] * B[j] + A[i * 3 + 1] * B[3 + j] + A[i * 3 + 2] * B[6 + j]; return o; };
const tr = (A: ArrayLike<number>) => [A[0], A[3], A[6], A[1], A[4], A[7], A[2], A[5], A[8]];
const rot = (A: ArrayLike<number>, v: ArrayLike<number>): V3 => [A[0] * v[0] + A[1] * v[1] + A[2] * v[2], A[3] * v[0] + A[4] * v[1] + A[5] * v[2], A[6] * v[0] + A[7] * v[1] + A[8] * v[2]];
const add = (a: V3, b: V3, k = 1): V3 => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k];
const sub = (a: V3, b: V3): V3 => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const len = (a: V3) => Math.hypot(a[0], a[1], a[2]);
const unit = (a: V3): V3 => { const l = len(a) || 1; return [a[0] / l, a[1] / l, a[2] / l]; };
const dot = (a: V3, b: V3) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const cross = (a: V3, b: V3): V3 => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const mix = (a: number, b: number, t: number) => a + (b - a) * t;
const ease = (t: number) => { const u = Math.max(0, Math.min(1, t)); return u * u * (3 - 2 * u); };
/** A turn as its axis times its angle, and back. */
export function logR(R: ArrayLike<number>): V3 {
  const c = Math.max(-1, Math.min(1, (R[0] + R[4] + R[8] - 1) / 2)), a = Math.acos(c), k = a < 1e-6 ? 0.5 : a / (2 * Math.sin(a));
  return [(R[7] - R[5]) * k, (R[2] - R[6]) * k, (R[3] - R[1]) * k];
}
export function expR(v: ArrayLike<number>): number[] {
  const a = Math.hypot(v[0], v[1], v[2]);
  if (a < 1e-9) return [...I];
  const x = v[0] / a, y = v[1] / a, z = v[2] / a, c = Math.cos(a), s = Math.sin(a), t = 1 - c;
  return [t * x * x + c, t * x * y - s * z, t * x * z + s * y, t * x * y + s * z, t * y * y + c, t * y * z - s * x, t * x * z - s * y, t * y * z + s * x, t * z * z + c];
}
/** Axes whose y runs along `d` (a limb hangs down its y) with z kept as near to `f` as it can be. */
const along = (d: V3, f: V3): number[] => { const y = unit(d), x = unit(cross(y, f)), z = cross(x, y); return [x[0], y[0], z[0], x[1], y[1], z[1], x[2], y[2], z[2]]; };
/** The middle joint of a limb of two bones from `a` to `b`, bent towards `pole`. Near its full length it straightens softly
 *  (a knee that locks in one frame pops) and gives a little rather than letting go of its end. */
export function twoBone(a: V3, b: V3, l1: number, l2: number, pole: V3): V3 {
  const d = sub(b, a), l = Math.max(1e-6, len(d)), L = l1 + l2, s = L * 0.07, D = l < L - s ? l : L - s * Math.exp(-(l - (L - s)) / s), u = unit(d), q = Math.max(-1, Math.min(1, (l1 * l1 + D * D - l2 * l2) / (2 * l1 * D))), h = l1 * Math.sqrt(1 - q * q);
  const n = unit(add(pole, u, -dot(pole, u)));
  return add(add(a, u, (l1 * q * l) / D), n, h);
}

// ---------- a recording at a moment, in our axes (y down)
const FLIP = [1, -1, 1];
/** What a clip is measured against: how he stood on average (his facing, his stance), so it is our character's own stance
 *  that the motion moves. */
export interface Base { yaw: number; an: { r: V3; l: V3 }; half: number }
export function baseOf(c: Clip, from = 0, to = c.n / c.fps): Base {
  const a = Math.floor(from * c.fps), b = Math.min(c.n, Math.ceil(to * c.fps)), med = (q: number[][], j: number) => { const s = q.slice(a, b).map((x) => x[j]).sort((x, y) => x - y); return s[s.length >> 1]; };
  let sx = 0, cx = 0;
  for (let i = a; i < b; i++) { sx += c.pelvis[i][2]; cx += c.pelvis[i][8]; }
  const an = { r: [med(c.rAn, 0), med(c.rAn, 1), med(c.rAn, 2)] as V3, l: [med(c.lAn, 0), med(c.lAn, 1), med(c.lAn, 2)] as V3 };
  return { yaw: Math.atan2(sx, cx), an, half: Math.abs(an.l[0] - an.r[0]) / 2 };
}
type Side<T> = Record<'r' | 'l', T>;
export interface Arm { sh: V3; up: V3; fo: V3; ha: V3 }
/** One moment of a person: how far his hips are over one foot (-1 the right … 1 the left) and behind them, each part's turn,
 *  how far each foot is from where it stands, how straight each leg is (1 its whole length), his arms on his chest. */
export interface Shot { dx: number; dz: number; R: Record<'pelvis' | 'waist' | 'chest' | 'head', number[]>; an: Side<V3>; ft: Side<V3>; leg: Side<number>; arm: Side<Arm> }
export function shot(c: Clip, t: number, B: Base): Shot {
  const f = Math.max(0, Math.min(c.n - 1, t * c.fps)), i = Math.min(c.n - 2, Math.floor(f)), k = f - i, m = (a: number[][]) => a[i].map((x, j) => mix(x, a[i + 1][j], k));
  const turn = expR([0, -B.yaw, 0]), R = (a: number[][]) => m(a).map((x, j) => x * FLIP[(j / 3) | 0] * FLIP[j % 3]), v = (a: number[][]) => m(a).map((x, j) => x * FLIP[j]) as V3;
  const hip = v(c.hip), pel = R(c.pelvis), ch = R(c.chest), rest = shRest(c), side = <T>(g: (q: 'r' | 'l', s: number) => T): Side<T> => ({ r: g('r', -1), l: g('l', 1) });
  const on = (a: number[][]) => rot(tr(ch), v(a));
  return {
    dx: (hip[0] - (B.an.l[0] + B.an.r[0]) / 2) / B.half, dz: hip[2] - (B.an.l[2] + B.an.r[2]) / 2, R: { pelvis: mul(turn, pel), waist: mul(turn, R(c.waist)), chest: mul(turn, ch), head: mul(turn, R(c.head)) },
    an: side((q) => sub(v(c[`${q}An`]), [B.an[q][0], -B.an[q][1], B.an[q][2]])), ft: side((q) => unit(rot(turn, v(c[`${q}Ft`])))),
    leg: side((q, s) => Math.min(1, len(sub(add(hip, rot(pel, [s * 0.105, 0, 0])), v(c[`${q}An`]))))),
    arm: side((q) => ({ sh: sub(v(c[`${q}Sh`]), rest[q]), up: on(c[`${q}Up`]), fo: on(c[`${q}Fo`]), ha: on(c[`${q}Ha`]) })),
  };
}
const lerp = (a: V3, b: V3, k: number): V3 => [mix(a[0], b[0], k), mix(a[1], b[1], k), mix(a[2], b[2], k)];
const slerp = (A: number[], B: number[], k: number) => (k <= 0 ? A : k >= 1 ? B : mul(A, expR(logR(mul(tr(A), B)).map((x) => x * k))));
export const mixArm = (a: Arm, b: Arm, k: number): Arm => ({ sh: lerp(a.sh, b.sh, k), up: unit(lerp(a.up, b.up, k)), fo: unit(lerp(a.fo, b.fo, k)), ha: unit(lerp(a.ha, b.ha, k)) });
/** From one person's moment to another's: the whole of him, or his arms on their own. */
export function mixShot(a: Shot, b: Shot, k: number, arms: { r?: number; l?: number } = {}): Shot {
  const two = <T>(g: (q: 'r' | 'l') => T): Side<T> => ({ r: g('r'), l: g('l') }), R = {} as Shot['R'];
  for (const j of ['pelvis', 'waist', 'chest', 'head'] as const) R[j] = slerp(a.R[j], b.R[j], k);
  return { dx: mix(a.dx, b.dx, k), dz: mix(a.dz, b.dz, k), R, an: two((q) => lerp(a.an[q], b.an[q], k)), ft: two((q) => unit(lerp(a.ft[q], b.ft[q], k))), leg: two((q) => mix(a.leg[q], b.leg[q], k)), arm: two((q) => mixArm(a.arm[q], b.arm[q], arms[q] ?? k)) };
}

/** Our character at that moment. `aim`: where a hand is wanted (0..1 how much), its arm bent to reach it. */
export function solve(s: Shot, F: Frame, G: Gain = GAIN, aim: { r?: [V3, number]; l?: [V3, number] } = {}): Pose {
  const P = {} as Pose, U = F.ankle[1] - F.hip[1];
  // the trunk: each part's own turn on the one below, a little more of it than he gave
  const lp = logR(s.R.pelvis), Rp = expR([lp[0] * G.pelvis[1], lp[1] * G.pelvis[0], lp[2] * G.pelvis[2]]);
  const on = (a: number[], b: number[], g: number) => expR(logR(mul(tr(a), b)).map((x) => x * g)), Rw = mul(Rp, on(s.R.pelvis, s.R.waist, G.back)), Rc = mul(Rw, on(s.R.waist, s.R.chest, G.back));
  const lh = logR(s.R.head).map((x) => x * G.head), Rh = expR(lh), Rn = expR(logR(Rc).map((x, i) => (x + lh[i]) / 2));
  // the feet first: planted where he plants them, lifted a little higher
  const an = {} as Side<V3>;
  for (const q of ['r', 'l'] as const) an[q] = [(q === 'l' ? 1 : -1) * F.ankle[0] + s.an[q][0] * U * 1.6, F.ankle[1] + Math.min(0, s.an[q][1] + 0.006) * U * 2.2 * G.lift, F.ankle[2] + s.an[q][2] * U];
  // the hips over them: as far across as he goes, and just as bent in the knee he stands on
  const px = s.dx * F.ankle[0] * G.sway, pz = F.pelvis[2] + s.dz * U * 0.8, joint = (q: 'r' | 'l'): V3 => rot(Rp, [(q === 'l' ? 1 : -1) * F.hip[0], F.hip[1] - F.pelvis[1], F.hip[2] - F.pelvis[2]]);
  const reach = (q: 'r' | 'l') => { const L = U * s.leg[q], j = joint(q), gx = an[q][0] - (px + j[0]), gz = an[q][2] - (pz + j[2]); return an[q][1] - Math.sqrt(Math.max(1, L * L - gx * gx - gz * gz)) - j[1]; };
  const w = ease(0.5 + s.dx * 0.9 + (an.r[1] - an.l[1]) * -0.06), py = mix(reach('r'), reach('l'), w), pp: V3 = [px, py, pz];
  P.pelvis = mat(Rp, pp);
  const next = (R: number[], from: Mat, a: V3, b: V3) => mat(R, add([from[9], from[10], from[11]], rot(from, sub(b, a))));
  P.waist = next(Rw, P.pelvis, F.pelvis, F.waist); P.chest = next(Rc, P.waist, F.waist, F.chest); P.neck = next(Rn, P.chest, F.chest, F.neck); P.head = next(Rh, P.neck, F.neck, F.head);
  for (const q of ['r', 'l'] as const) {
    const m = q === 'l' ? 1 : -1, h = add(pp, joint(q)), f = s.ft[q], k = twoBone(h, an[q], F.knee[1] - F.hip[1], F.ankle[1] - F.knee[1], [f[0] * 0.6 + m * 0.25, 0, Math.max(0.3, f[2])]);
    P[`${q}Hip`] = mat(along(sub(k, h), f), h); P[`${q}Knee`] = mat(along(sub(an[q], k), f), k);
    // (the sole: flat unless he lifts its heel)
    const flat = unit([f[0], Math.max(0, f[1] - 0.12) * 1.4, f[2]]), Ra = along(cross(flat, unit(cross([0, 1, 0], flat))), flat);
    P[`${q}Ankle`] = mat(Ra, an[q]); P[`${q}Toe`] = mat(Ra, add(an[q], flat, F.toe));
    // the arm hangs from a shoulder that moves on the chest, and stays out of the body
    const A = s.arm[q], sh = add([P.chest[9], P.chest[10], P.chest[11]], rot(Rc, add(sub([m * F.shoulder[0], F.shoulder[1], F.shoulder[2]], F.chest), A.sh, 95 * G.shrug)));
    let e = keep(add(sh, rot(Rc, A.up), F.upper), P, F, G.arms, m); e = add(sh, unit(sub(e, sh)), F.upper);
    let wr = keep(add(e, rot(Rc, A.fo), F.fore), P, F, G.arms, m), ha = rot(Rc, A.ha); wr = add(e, unit(sub(wr, e)), F.fore);
    const to = aim[q];
    if (to && to[1] > 0) { const g = lerp(wr, to[0], to[1]), e2 = twoBone(sh, g, F.upper, F.fore, sub(e, lerp(sh, g, 0.5))), d = sub(g, e2); e = e2; wr = add(e2, unit(d), F.fore); ha = unit(lerp(ha, unit(d), to[1])); }
    P[`${q}Shoulder`] = mat(along(sub(e, sh), rot(Rc, [0, 0, 1])), sh); P[`${q}Elbow`] = mat(along(sub(wr, e), rot(Rc, [0, 0, 1])), e); P[`${q}Wrist`] = mat(along(ha, rot(Rc, [0, 0, 1])), wr);
  }
  return P;
}
const rests = new WeakMap<Clip, Side<V3>>();
/** Where his shoulders are on his chest most of the time. */
function shRest(c: Clip): Side<V3> {
  let o = rests.get(c);
  if (!o) { const md = (a: number[][]) => [0, 1, 2].map((j) => { const s = a.map((x) => x[j]).sort((x, y) => x - y); return s[s.length >> 1] * FLIP[j]; }) as V3; o = { r: md(c.rSh), l: md(c.lSh) }; rests.set(c, o); }
  return o;
}
/** The trunk's bones at a height of it (rest), one running into the next, so whatever is drawn on it bends as one piece:
 *  the place in the pose of (0, y, 0) and its axes. */
export function spine(P: Pose, F: Frame, y: number): Mat {
  const up = y < F.waist[1], a = up ? F.chest : F.waist, b = up ? F.waist : F.pelvis, A = up ? P.chest : P.waist, B = up ? P.waist : P.pelvis, u = ease((y - a[1]) / (b[1] - a[1])), m = new Float64Array(12), o: V3 = [0, y, 0], pa = place(A, a, o), pb = place(B, b, o);
  for (let j = 0; j < 9; j++) m[j] = A[j] + (B[j] - A[j]) * u;
  for (let j = 0; j < 3; j++) m[9 + j] = pa[j] + (pb[j] - pa[j]) * u;
  return m;
}
/** The trunk's half width and half depth at a height. */
export function girth(F: Frame, y: number): [number, number] {
  const T = F.trunk; let i = 1;
  while (i < T.length - 1 && T[i][0] < y) i++;
  const k = Math.max(0, Math.min(1, (y - T[i - 1][0]) / (T[i][0] - T[i - 1][0])));
  return [mix(T[i - 1][1], T[i][1], k), mix(T[i - 1][2], T[i][2], k)];
}
/** A point of an arm pushed out of the trunk, `r` clear of it, softly: it slides round him, never jumps. */
function keep(p: V3, P: Pose, F: Frame, r: number, m: number): V3 {
  let y = p[1] - P.chest[10] + F.chest[1], M = spine(P, F, y);
  for (let i = 0; i < 3; i++) { y += (p[1] - M[10]) * 0.8; M = spine(P, F, y); }
  const top = F.trunk[0][0], fade = ease((y - top + 8) / 20);
  if (fade <= 0) return p;
  const q = rot(tr(M), sub(p, [M[9], M[10], M[11]])), [a, b] = girth(F, y), x = q[0] / (a + r), z = q[2] / (b + r), d = Math.hypot(x, z), e = 0.12;
  if (d > 1 + e) return p;
  // (out through the side he holds it on, more to the front than the back)
  const want = d < 1 - e ? 1 : 1 + ((d - 1 + e) ** 2) / (4 * e), sx = m * Math.max(0.25, x * m), l = Math.hypot(sx, z), t = ease((d - 0.3) / 0.4), ux = mix(sx / l, x / (d || 1), t), uz = mix(z / l, z / (d || 1), t);
  const o: V3 = [mix(q[0], ux * want * (a + r), fade), q[1], mix(q[2], uz * want * (b + r), fade)];
  return add(rot(M, o), [M[9], M[10], M[11]]);
}
/** A place fixed to a bone (rest units) at this pose. */
export const place = (M: Mat, rest: V3, p: V3): V3 => add(rot(M, sub(p, rest)), [M[9], M[10], M[11]]);
export const at = (M: Mat): V3 => [M[9], M[10], M[11]];
