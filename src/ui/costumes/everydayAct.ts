// The everyday people acted on their bones: one mover for every moment. A moment is a scene of key poses (../rig/act.ts:
// strong poses, short changes, each part starting at its own time) plus what does not ease: a real flight under gravity
// for a jump, the faces, the hand shapes. The hips carry the back, the back the shoulders, the shoulders the arms; the
// skirt of the robe and the hijab's fall follow late on their own springs.
import { SWAP, HEM_AT, HEM_EDGE, onChain, tuftOf, type DayFace, type DayRig, type HandShape, type HandStep } from './everydayRig';
import { limb, mul, turned } from './dayKit/frame';
import { FLAME, GLASS_Y } from './lanternArt';
import { acted, since, type Beat, type Scene } from '../dayRig/act';
import { Chain } from '../dayRig/chain';
import { expR, mat, place, type Mat, type V3 } from '../dayRig/skeleton';
import type { Moved, Params, Pic } from '../dayRig/mesh';

const D = Math.PI / 180, soft = (t: number) => { const u = Math.max(0, Math.min(1, t)); return u * u * (3 - 2 * u); };
const ang = (a: V3, b: V3) => Math.atan2(b[1] - a[1], b[0] - a[0]) / D, long = (a: V3, b: V3) => Math.hypot(b[0] - a[0], b[1] - a[1]);
const up = (x: number, near: number) => x + 360 * Math.round((near - x) / 360);
const add = (a: V3, b: V3): V3 => [a[0] + b[0], a[1] + b[1], a[2] + b[2]], at2 = (a: V3, deg: number, l: number): V3 => [a[0] + Math.cos(deg * D) * l, a[1] + Math.sin(deg * D) * l, 0];
const flat = (p: V3): V3 => [p[0], p[1], 0];
const grown = (R: number[], w: number, h: number) => R.map((x, i) => x * (i % 3 === 1 ? h : w));

/** Everything a person moves, as it is seen. Angles in degrees, clockwise; places in units, right and down. Arms: `a` the
 *  upper arm's way, `b` the forearm's, `w` the hand's own turn; `s` the shoulder's lift. Feet: moved by `x`, `y`, the toes
 *  pointed down by `toe`. Head: roll, yaw, pitch, moved. */
export type Ch = 'px' | 'py' | 'roll' | 'bend' | 'bend2' | 'twist' | 'tall' | 'press' | 'hr' | 'hy' | 'hp' | 'hx' | 'hh' | 's0' | 's1' | 'a0' | 'b0' | 'w0' | 'a1' | 'b1' | 'w1'
  | 'u0' | 'f0' | 'u1' | 'f1' | 'x0' | 'y0' | 'toe0' | 'x1' | 'y1' | 'toe1' | 'life' | 'faceX' | 'faceY' | 'wide' | 'chin' | 'cheek' | 'brow'
  /** His kufi on its own bone over the head: tipped (degrees, about its rim's middle), moved along the head (units). */ | 'cap' | 'capX' | 'capY';
export type Pose = Partial<Record<Ch, number>>;
/** The face between two drawings (../kit/build.ts `acting`): the mouth widens, the jaw drops, the cheeks push up, the brows rise. */
export const FACE_CH = ['faceX', 'faceY', 'wide', 'chin', 'cheek', 'brow'] as const;
/** Where a flying body is at a time: moved (x, y) and turned (degrees) about its hips, and stretched along its way (press < 0). */
export interface Flight { x: number; y: number; spin: number; press: number; /** What it turns about: the hips (default) or the chest (a cartwheel, so the head stays near the middle). */ about?: 'chest' }

/** A moment: its length, its poses, and what changes at once. */
export interface Moment {
  len: number; beats: Beat<Ch>[]; lag?: Partial<Record<Ch, number>>; start?: Pose;
  faces: DayFace[]; mood: [number, number][];
  hands: [[number, HandShape][], [number, HandShape][]];
  /** The near arm laid over the head while raised (1), or only its forearm over the hijab, coming out from under it (2), or
   *  only its hand (3: the arm stays under the hijab, the hand tucked behind the other one). */ top?: [number, 0 | 1 | 2 | 3][];
  /** The far arm laid over the head and the hijab (hands at the face or the chin), or only its forearm (2), or only its hand (3). */ farTop?: [number, 0 | 1 | 2 | 3][];
  /** Standing on the floor (its shadow shows). */ ground?: [number, 0 | 1][];
  flight?: (t: number) => Flight;
  /** The wind on the cloth: how far it pushes the hem and the hijab sideways (picture units at k 1, + = right). */
  wind?: (t: number) => number;
  /** How far the hem trails a quick move (1 as it swings for a jump; a step under a long robe less: the cloth lies on the legs). */
  hem?: number;
  /** How much the robe below the knees hangs straight down from them instead of turning with the shins (0 turns with them;
   *  a stride under a long robe: the cloth falls over the front knee instead of stretching into a triangle). */
  drape?: number | ((t: number) => number);
  /** A warm light from behind at a time (0..1): his outline drawn again in gold just behind him, nudged towards each light, so a
   *  warm edge shows on the sides facing it; never a colour laid over him (a gold wash makes the face, beard and robe muddy).
   *  No extra buffer or blur: only his pieces drawn again, and only while it is above 0 (the few frames of a burst). */
  rim?: (t: number) => number;
  /** How firmly the hijab's fall keeps its shape on the body (1 as drawn; a slow weight shift with the feet: 2-3, so the cloth goes
   *  with her as one piece instead of swinging on its links like a pendulum). */
  firm?: number;
  /** Haptic ticks (seconds). */ ticks?: number[];
  /** Lanterns the moment brings: pieces of the rig on bones of their own, so a phone plays them as it plays the body. */
  lamps?: Lamp[];
}
/** A lantern of a moment. `size`: 1 is 80 units from ring to finial (times the person's own size); `front` 1: drawn in front of
 *  the person; `far`: small and behind, paler; `reach`: how far its light falls on the person (units). `at(t)`: where its ring
 *  is (picture units), its swing (degrees), its size as it comes (0..1), how bright it is (0..~1.6, also its light on the
 *  person: param `glow{i}`) and the flash of a touch (0..1). */
export interface Lamp { size: number; front: 0 | 1 | 2; far?: boolean; reach: number; /** The colour of its light on the person (0..1 each). */ tint?: [number, number, number]; /** The glow's radius against the default (1): smaller where a lantern sits near the side of its box, so its glow fades out inside it. */ glowR?: number; /** A lantern (default; `at` places its ring), the streak flame (`at` places its base), or what the wind carries by (`at` places its middle; no light): a leaf, a line of air; or a spark thrown off the flame (its middle; no light). */ kind?: 'lantern' | 'flame' | 'leaf' | 'wind' | 'spark' | 'outline' | 'pic'; /** A wind line that curls up at its head. */ curl?: boolean; /** A prop's drawing (`pic`) about its anchor, which `at` places. */ art?: () => Pic; at: (t: number) => { x: number; y: number; turn: number; grow: number; glow: number; flare: number; /** Squash and stretch on top of `grow` (a flame's flicker). */ sx?: number; sy?: number; /** Opacity of its pieces (param `fade{i}`). */ fade?: number };
  /** Carried in the hands: drawn from `at`'s place towards where the hands are (their wrists, weighted by `hands`, moved by
   *  `dx`, `dy` picture units), by `w` (0..1). The hands land where the body takes them, so what they carry goes with them. */
  hold?: (t: number) => { hands: [number, number]; dx: number; dy: number; w: number } }
/** Picture units a lantern unit (../lanternArt), before the person's own size (`R.k`). */
export const lampUnit = (l: Pick<Lamp, 'size'>) => 1.43 * l.size;

/** A person's bind pose as channels. */
export function restPose(R: DayRig): Record<Ch, number> {
  const [A0, A1] = R.rest.arms;
  // (the woman stands with her near hand a little out at her side, clear of her skirt, not lying in front of it)
  const n = R.near, out = R.rest.arms[n][0][0] > R.rest.pelvis[0] ? -1 : 1, away = R.who === 'woman' ? 20 : 0;
  const fix = (i: 0 | 1, v: number, d: number) => (i === n ? v + out * d : v);
  return {
    px: 0, py: 0, roll: 0, bend: 0, bend2: 0, twist: 0, tall: 1, press: 0, hr: 0, hy: 0, hp: 0, hx: 0, hh: 0, s0: 0, s1: 0,
    a0: fix(0, up(ang(A0[0], A0[1]), 90), away), b0: fix(0, up(ang(A0[1], A0[2]), 90), away * 1.6), w0: 0, a1: fix(1, up(ang(A1[0], A1[1]), 90), away), b1: fix(1, up(ang(A1[1], A1[2]), 90), away * 1.6), w1: 0,
    u0: 1, f0: 1, u1: 1, f1: 1, x0: 0, y0: 0, toe0: 0, x1: 0, y1: 0, toe1: 0, life: 1, faceX: 0, faceY: 0, wide: 0, chin: 0, cheek: 0, brow: 0, cap: 0, capX: 0, capY: 0,
  };
}

const STEPS = 3; // (in-between drawings of a hand, as the kit makes them)
/** What a moment needs drawn and when it shows: every face, with a half-shut drawing of each face that is left or arrived at
 *  with its eyes open (the change happens inside half a blink, as drawn by hand), and every hand drawing on the way from one
 *  shape to the next. */
export function planOf(m: Moment): { faces: DayFace[]; mood: [number, number][]; hands: [HandStep[], HandStep[]]; handAt: [number, number][][] } {
  const faces = [...m.faces], mood: [number, number][] = [], key = (q: DayFace) => JSON.stringify(q), find = (q: DayFace) => { const i = faces.findIndex((x) => key(x) === key(q)); return i < 0 ? faces.push(q) - 1 : i; };
  const OPEN = new Set(['happy', 'excited', 'wow', 'proud', 'calm', 'sad', 'think', 'worry', 'surprised']), half = (q: DayFace): DayFace => ({ ...q, act: { ...q.act, lids: { l: [0.72, 0.72], r: [0.72, 0.72], arch: -0.35, shut: true } } });
  // (only the eyes moving to look somewhere else on the same face is a glance, no blink: the pupils jump, as eyes do)
  const glance = (a: DayFace, c: DayFace) => a.xp === c.xp && a.head === c.head && a.lid === c.lid && a.smile === c.smile && !a.act && !c.act;
  m.mood.forEach(([t, j], i) => {
    const was = i ? m.faces[m.mood[i - 1][1]] : undefined, now = m.faces[j], blink = !!was && was.head === now.head && !glance(was, now) && !now.snap;
    if (blink && OPEN.has(was!.xp)) mood.push([t - 0.05, find(half(was!))]);
    mood.push([t, j]);
    if (blink && OPEN.has(now.xp)) mood.push([t, find(half(now))], [t + 0.04, j]);
  });
  // a head turned far enough round to show its second drawing needs each face drawn on that head too (the mover swaps to it)
  if (m.beats.some((q) => Math.abs((q.to as Partial<Record<Ch, number>>).hy ?? 0) >= SWAP - 2)) for (const q of m.faces) find({ ...q, head: q.head ? 0 : 1 });
  const hands: [HandStep[], HandStep[]] = [[], []], handAt: [number, number][][] = [[], []];
  for (const i of [0, 1] as const) {
    const T = m.hands[i], each = 0.1 / STEPS, L = hands[i], out = handAt[i];
    const id = (a: HandShape, b: HandShape, u: number) => { const [x, y, w] = u > 0.5 ? [b, a, 1 - u] : [a, b, u], j = L.findIndex((q) => q[0] === x && (w ? q[1] === y : !q[2]) && Math.abs(q[2] - w) < 1e-6); return j < 0 ? L.push([x, w ? y : x, w]) - 1 : j; };
    T.forEach(([t, sh], k) => { const from = k ? T[k - 1][1] : sh; if (from !== sh) for (let q = 1; q <= STEPS; q++) out.push([t + (q - 1) * each, id(from, sh, q / (STEPS + 1))]); out.push([from === sh ? t : t + STEPS * each, id(sh, sh, 0)]); });
  }
  return { faces, mood, hands, handAt };
}

/** The middle joint of a limb in the picture, on `side` (1 or -1); past its length it stretches. */
function joint(a: V3, b: V3, l1: number, l2: number, side: number): V3 {
  const x = b[0] - a[0], y = b[1] - a[1], d = Math.hypot(x, y) || 1e-6, k = Math.max(1, d / ((l1 + l2) * 0.995)), A = l1 * k, B = l2 * k, q = Math.max(-1, Math.min(1, (A * A + d * d - B * B) / (2 * A * d))), h = A * Math.sqrt(1 - q * q) * side;
  return [a[0] + (x / d) * A * q - (y / d) * h, a[1] + (y / d) * A * q + (x / d) * h, 0];
}
/** A spring that follows a point late (the skirt's hem): its offset from where it is pulled. */
class Lag { p: V3 = [0, 0, 0]; v: V3 = [0, 0, 0]; on = false; constructor(private w: number, private z: number, private most: number) {}
  step(to: V3, h: number): V3 {
    if (!this.on) { this.p = [...to]; this.v = [0, 0, 0]; this.on = true; }
    for (let r = 0; r < 2; r++) { this.v[r] += (this.w * this.w * (to[r] - this.p[r]) - 2 * this.z * this.w * this.v[r]) * h; this.p[r] += this.v[r] * h; }
    const dx = this.p[0] - to[0], dy = this.p[1] - to[1], l = Math.hypot(dx, dy), k = l > this.most ? this.most / l : 1;
    return [dx * k, dy * k, 0];
  }
}

export class DayMover {
  private base: Record<Ch, number>; private scene: Scene<Ch>; private ch: Record<string, Chain> = {}; private lags = [new Lag(13, 0.42, 26), new Lag(12, 0.45, 26)];
  private was: Record<string, Mat> | null = null; private leg: { l1: number; l2: number; side: number; fix: V3; th0: number }[]; private out: Mat[] = [];
  now = 0; moved!: Moved; plan: ReturnType<typeof planOf>; private blow = 0; private gust = 0; private hl = HEM_AT.map(() => 0);
  constructor(public R: DayRig, public m: Moment) {
    this.base = restPose(R); this.plan = planOf(m);
    const lag: Partial<Record<Ch, number>> = { bend: 0.02, bend2: 0.035, twist: 0.02, s0: 0.03, s1: 0.03, a0: 0.03, a1: 0.03, b0: 0.055, b1: 0.065, f0: 0.04, f1: 0.05, w0: 0.08, w1: 0.1, hr: 0.05, hp: 0.05, hy: 0.04, hx: 0.04, cap: 0.06, capX: 0.05, capY: 0.04, ...m.lag };
    this.scene = { loop: m.len + 4, base: { ...this.base, ...m.start }, beats: m.beats, lag };
    for (const k in R.chains) { const s = R.chains[k].s, fm = m.firm ?? 1; this.ch[k] = new Chain(fm === 1 ? s : { ...s, firm: [s.firm[0] * fm, s.firm[1] * fm], keep: Math.max(s.keep ?? 0.32, 0.7) }, R.rests[R.chains[k].on]); }
    // (the legs are drawn almost straight, where a knee would snap forward as soon as it bends: they are solved with bones a
    //  little longer, so the drawn leg rests at 92 % of its reach, and the knee keeps its drawn place by a fixed correction)
    const side = -(Math.sign(R.view.s) || 1);
    this.leg = [0, 1].map((i) => {
      const H = R.rest.hip[i], K = R.rest.knee[i], A = R.rest.ankle[i], d = long(H, A), a = long(H, K), c = long(K, A), g = d / (0.92 * (a + c)), l1 = a * g, l2 = c * g, k0 = joint(H, A, l1, l2, side);
      return { l1, l2, side, fix: [K[0] - k0[0], K[1] - k0[1], 0] as V3, th0: ang(H, k0) };
    });
  }
  /** The pose at `t`. `from`: where it starts acting when it starts again (it settles for 1.5 s before that), so the settling
   *  before the start can be done a little at a time: to(-1.5, 0), to(-1.25, 0)… then to(0) as one to(0) would. */
  to(t: number, from = t) {
    if (!this.was || t < this.now) { this.was = null; for (const k in this.ch) this.ch[k].reset(); this.lags.forEach((l) => (l.on = false)); this.blow = 0; this.gust = 0; this.hl = HEM_AT.map(() => 0); this.now = Math.min(from, 0) - 1.5; this.step(1 / 60); }
    while (this.now < t - 1e-6) this.step(Math.min(1 / 60, t - this.now));
    return this.moved;
  }
  private step(dt: number) {
    this.now += dt; const R = this.R, rest = R.rest, t = Math.max(0, this.now), C = acted(this.scene, Math.min(t, this.m.len + 3.9)), B = this.base;
    const br = 0.5 - 0.5 * Math.cos((this.now / 3.4) * 2 * Math.PI) * C.life;
    // ---- the hips over the feet, the back out of the hips
    const P: Record<string, Mat> = {}, pel: V3 = [rest.pelvis[0] + C.px, rest.pelvis[1] + C.py, 0], wide = 1 / Math.sqrt(C.tall);
    const next = (Rm: number[], from: Mat, a: V3, b: V3): Mat => mat(Rm, place(from, a, b));
    P.pelvis = mat(turned(C.roll, C.twist * 0.3), pel);
    P.waist = next(grown(turned(C.roll + C.bend, C.twist * 0.6), wide, C.tall), P.pelvis, rest.pelvis, rest.waist);
    const rollC = C.roll + C.bend + C.bend2; P.chest = next(grown(turned(rollC, C.twist), wide, C.tall * (1 + br * 0.006)), P.waist, rest.waist, rest.chest);
    // ---- the head: its own will, carried by the neck (its drawings go no further round than they can bend)
    const sg = Math.sign(R.dh), lo = Math.min(0, R.dh) - 14, hi = Math.max(0, R.dh) + 14, hy0 = C.hy, hy = hy0 > hi ? hi + 4 * Math.tanh((hy0 - hi) / 4) : hy0 < lo ? lo - 4 * Math.tanh((lo - hy0) / 4) : hy0;
    P.neck = next(turned((rollC + C.hr) / 2, C.twist * 0.5 + hy * 0.3), P.chest, rest.chest, rest.neck);
    const seatAt = place(P.neck, rest.neck, rest.seat);
    P.head = mat(turned(rest.tilt + C.hr + rollC * 0.25, hy, C.hp), add(seatAt, [C.hx, C.hh - br * 0.5, 0]));
    // (his kufi rides the head; tipped about its rim's middle and lifted along the head: knocked crooked, popped up)
    // (it keeps its one drawn shape: only the head's tilt in the picture, never its nod or turn in depth, which bent the rim and dome)
    // (a kufi is knocked off its seat and crooked; without one, the loose bit only turns about its root: it never leaves the head)
    // (its turn and sideways push are given for a figure facing right: mirrored for one facing left)
    const cp = R.rests.cap, kufi = R.f.head === 1 && R.f.body % 2 === 0, off = kufi ? 1 : 0, cf = (Math.sign(R.view.s) || 1) * (tuftOf(R.f) === 'cloth' ? 0.5 : 1);
    if (cp) P.cap = mat(turned(rest.tilt + C.hr + rollC * 0.25 + C.cap * cf), place(P.head, rest.head, [cp[0] + C.capX * off * cf, cp[1] - C.capY * off, 0]));
    // (the hijab's fall rides the chest: the head's drawing space, placed as it rests)
    P.hoodC = mat(mul(P.chest.subarray(0, 9), turned(rest.tilt)), seatAt);
    // ---- the legs: feet where they are put, knees by the leg's length
    for (const i of [0, 1] as const) {
      const an: V3 = add(rest.ankle[i], [C[`x${i}`], C[`y${i}`], 0]), hip = flat(place(P.pelvis, rest.pelvis, rest.hip[i])), L = this.leg[i], k1 = joint(hip, an, L.l1, L.l2, L.side), r = (ang(hip, k1) - L.th0) * D, k: V3 = [k1[0] + Math.cos(r) * L.fix[0] - Math.sin(r) * L.fix[1], k1[1] + Math.sin(r) * L.fix[0] + Math.cos(r) * L.fix[1], 0];
      P[`hip${i}`] = limb(rest.hip[i], rest.knee[i], hip, k); P[`knee${i}`] = limb(rest.knee[i], rest.ankle[i], k, an);
      // (the shoe turns about the ankle: toes down in the air)
      P[`foot${i}`] = mat(expR([0, 0, -Math.sign(R.view.s || 1) * C[`toe${i}`] * D]), an);
      P[`skirt${i}`] = P[`knee${i}`];
      P[`sole${i}`] = mat(grown(turned(0), 1 - 0.02 * Math.max(0, -C[`y${i}`]), 1), [R.rests[`sole${i}`][0] + C[`x${i}`], R.rests[`sole${i}`][1], 0]);
    }
    P.floor = mat(grown(turned(0), 1 + C.py * 0.004, 1), [rest.pelvis[0] + C.px * 0.5, rest.ground, 0]);
    // ---- the arms from shoulders that move with the chest, each part a little after the one before
    const lines: Record<string, V3[]> = {};
    for (const i of [0, 1] as const) {
      const A = rest.arms[i], S = add(flat(place(P.chest, rest.chest, A[0])), [0, C[`s${i}`] - br * 0.6, 0]), l1 = long(A[0], A[1]) * C[`u${i}`], l2 = long(A[1], A[2]) * C[`f${i}`];
      const e = at2(S, C[`a${i}`], l1), w = at2(e, C[`b${i}`], l2), fore = C[`b${i}`] - B[`b${i}`], hand = fore + C[`w${i}`];
      P[`fore${i}`] = mat(expR([0, 0, fore * D]), w); P[`hand${i}`] = mat(expR([0, 0, hand * D]), w); lines[`arm${i}`] = [S, e, w];
    }
    // ---- what hangs, in the body's own space: the skirt's hem late on its springs, the hijab's fall on its chain
    const h = dt, F = this.m.flight?.(t) ?? { x: 0, y: 0, spin: 0, press: 0 }, F2 = this.m.flight?.(t + 1 / 120), vy = this.m.flight && t > 0 ? ((F2!.y - F.y) * 120) : 0;
    // (the air: falling fast blows the hem up, rising drags it down a little)
    // (it follows late: the air takes a moment to fill the cloth, and to let it go)
    const target = Math.max(-11, Math.min(11, -vy * 0.01)) * R.k; this.blow += (target - this.blow) * (1 - Math.exp(-h / 0.07)); const blow = this.blow;
    // (the hijab's fall lifts the same way, its lower links most; the beard and the jaw a little)
    // (the wind: it takes the cloth a moment to fill and to fall back, and it flutters while it blows)
    const wx = (this.m.wind?.(t) ?? 0) * R.k; this.gust += (wx - this.gust) * (1 - Math.exp(-h / 0.06)); const gust = this.gust * (1 + 0.18 * Math.sin(2 * Math.PI * 9 * this.now));
    for (const k in this.ch) this.ch[k].bend = this.ch[k].s.pts.map((_, j) => { const u = j / (this.ch[k].s.pts.length - 1); return [(-gust / (8 * R.k)) * 0.3 * u, (-blow / (11 * R.k)) * 0.22 * u] as [number, number]; });
    for (const i of [0, 1] as const) { const K = P[`knee${i}`], tip: V3 = [K[9], K[10], K[11]], off = this.lags[i].step(tip, h), hm = this.m.hem ?? 1, o = Float64Array.from(P[`skirt${i}`]), dm = this.m.drape, dr = typeof dm === 'function' ? dm(t) : dm ?? 0;
      // (draped: hanging straight from the knee, and moved more by where both knees went than by its own, so the hem goes with
      // the body as one bell and the feet step out from under it)
      if (dr) { for (let j = 0; j < 9; j++) o[j] += ((j % 4 === 0 ? 1 : 0) - o[j]) * dr; const Q = P[`knee${1 - i}`], rk = R.rest.knee; o[9] += ((Q[9] - rk[1 - i][0]) - (K[9] - rk[i][0])) * 0.5 * 0.6 * dr; o[10] += ((Q[10] - rk[1 - i][1]) - (K[10] - rk[i][1])) * 0.5 * 0.6 * dr; }
      o[9] += off[0] * hm + gust * (i ? 0.85 : 1); o[10] += off[1] * hm + blow; P[`skirt${i}`] = o; }
    // (the sleeves fill with it too: the middle of each pushed along with it, flapping; their cuffs stay on the wrists)
    if (this.gust) for (const i of [0, 1] as const) { const L = lines[`arm${i}`], e = L[1], fl = 1 + 0.3 * Math.sin(2 * Math.PI * 13 * this.now + i * 1.7); L[1] = [e[0] + gust * 0.42 * fl, e[1] - Math.abs(gust) * 0.1, e[2]]; }
    const was = this.was ?? P, Kc = this.ch;
    for (const k in Kc) { const on = R.chains[k].on; Kc[k].step(this.now, was[on] ?? P[on], P[on]); Kc[k].m.forEach((q, j) => (P[`${k}.${j}`] = q)); }
    this.was = { ...P };
    // ---- flying: the whole body moved and turned about its hips, stretched along its way
    const piv = flat(P.pelvis.subarray(9, 12) as unknown as V3), cs = Math.cos(F.spin * D), sn = Math.sin(F.spin * D), Rz = [cs, -sn, 0, sn, cs, 0, 0, 0, 1];
    const flying = !!this.m.flight, pr = C.press + F.press, sq = 1 - pr, sw = 1 + pr * 0.6, o0 = flying ? piv[1] : rest.ground;
    const pv = F.about === 'chest' ? flat(P.chest.subarray(9, 12) as unknown as V3) : piv; // (turned about this; squashed about the hips)
    const place2 = (q: V3): V3 => { const x = (q[0] - pv[0]) * sw, y = (q[1] - o0) * sq + o0 - pv[1]; return [pv[0] + x * cs - y * sn + F.x, pv[1] + x * sn + y * cs + F.y, q[2]]; };
    // (the skull is solid: the head goes where the squashed neck takes it, turned with the body, never squashed or stretched)
    const ROT = (m: Mat, solid = false): Mat => { const o = new Float64Array(12), Sm = solid ? Array.from(m.subarray(0, 9)) : Array.from(m.subarray(0, 9), (x, j) => x * (j < 3 ? sw : j < 6 ? sq : 1)), Rm = mul(Rz, Sm); for (let j = 0; j < 9; j++) o[j] = Rm[j]; const q = place2([m[9], m[10], m[11]]); o[9] = q[0]; o[10] = q[1]; o[11] = q[2]; return o; };
    for (const key in P) if (key !== 'floor' && !key.startsWith('sole')) P[key] = ROT(P[key], key === 'head' || key === 'cap');
    for (const l in lines) lines[l] = lines[l].map(place2);
    // ---- her hem riding up over a forearm raised in front of the hijab (layer 2 for her): the hand comes out from under the hem
    //      and the cloth rests on the forearm, so the sleeve shows whole from the cuff back to the hem, with no cut in the cloth
    const mo = this.m, ons = ([0, 1] as const).map((i) => (i === R.near ? (mo.top ? since(mo.top, t) : 0) : mo.farTop ? since(mo.farTop, t) : 0));
    const hemAim = HEM_AT.map(() => 0), robed = R.f.body % 2 === 1 && !!P['cape.2'];
    if (robed && ons.includes(2)) {
      // (worked out in the cape's own frame: a point taken back to where it was made through the links it hangs on, as the
      //  hood's skin holds it, so a cape that swings, tilts or turns with the body is followed)
      // (the hem never rises past her lower ribs: the hijab always covers her chest; `edge` is where it hangs)
      const pts = R.chains.cape.s.pts, low = R.kid ? 124 : 143, edge = HEM_EDGE, rc = R.rests.chest[1], rib = rc + 0.35 * (R.rests.waist[1] - rc), most = edge - rib;
      const back = (q: V3): V3 => {
        let p: V3 = [0, low, 0];
        for (let it = 0; it < 3; it++) {
          let a = 0, b = 0, c = 0, d = 0, ex = 0, ey = 0;
          for (const [name, w] of it ? onChain(pts, 'cape', p) : [['cape.2', 1] as [string, number]]) { const M = P[name], r = R.rests[name]; a += w * M[0]; b += w * M[1]; c += w * M[3]; d += w * M[4]; ex += w * (M[9] - M[0] * r[0] - M[1] * r[1] - M[2] * r[2]); ey += w * (M[10] - M[3] * r[0] - M[4] * r[1] - M[5] * r[2]); }
          const det = a * d - b * c, dx = q[0] - ex, dy = q[1] - ey; p = [(d * dx - b * dy) / det, (-c * dx + a * dy) / det, 0];
        }
        return p;
      };
      // (the hem's line over one arm: just above the wrist (the cuff shows under it), sloping down along the forearm to the bend,
      //  level for a cuff's width past each end, then down to where it hangs in a soft curve: an arch over the arm)
      // (only the part of the forearm under the cloth counts: an arm past the side edge comes out from under that edge, and an
      //  elbow raised above where the hem can reach leaves the cloth hanging over the whole forearm, only the hand showing)
      const ARCH = 18, LEVEL = 8, OVER = 12, HW = 60;
      for (const i of [0, 1] as const) {
        if (ons[i] !== 2) continue;
        const [, e, w] = lines[`arm${i}`], E0 = back(e), W0 = back(w), dx = E0[0] - W0[0];
        const t0 = Math.abs(dx) < 1e-6 ? (Math.abs(W0[0]) <= HW ? 0 : 1) : Math.max(0, Math.min((HW - W0[0]) / dx, (-HW - W0[0]) / dx));
        const t1 = Math.abs(dx) < 1e-6 ? (Math.abs(W0[0]) <= HW ? 1 : 0) : Math.min(1, Math.max((HW - W0[0]) / dx, (-HW - W0[0]) / dx));
        if (t1 - t0 < 0.05) continue;
        const at3 = (u: number): V3 => [W0[0] + dx * u, W0[1] + (E0[1] - W0[1]) * u, 0], W = at3(t0), E = at3(t1);
        const yW = W[1] - (t0 === 0 ? OVER : 0), reach = (edge - Math.max(E[1], yW) - most - 4) / 12, k = Math.min(1, Math.max(0, 1 - reach));
        if (k <= 0) continue;
        const lo = Math.min(W[0], E[0]), hi = Math.max(W[0], E[0]);
        const line = (x: number) => (hi - lo < 1 ? Math.min(yW, E[1]) : yW + (E[1] - yW) * Math.min(1, Math.max(0, (x - W[0]) / (E[0] - W[0]))));
        HEM_AT.forEach((x, j) => {
          const d = x < lo - LEVEL ? lo - LEVEL - x : x > hi + LEVEL ? x - hi - LEVEL : 0, at = line(Math.min(hi, Math.max(lo, x)));
          const fall = d >= ARCH ? 0 : Math.cos((Math.PI / 2) * (d / ARCH)) ** 2;
          hemAim[j] = Math.max(hemAim[j], Math.min(most, Math.max(0, edge - at)) * fall * k);
        });
      }
    }
    // (cloth rises with the arm at once, so the hand never comes out of it, and settles back down more slowly)
    HEM_AT.forEach((_, j) => { const up = hemAim[j] > this.hl[j]; this.hl[j] += (hemAim[j] - this.hl[j]) * (1 - Math.exp(-h / (up ? 0.01 : 0.14))); });
    // ---- the lanterns: each on its bone (ring), its glow and its flash on bones at its glass; not carried by the body
    const lit: Params = {};
    this.m.lamps?.forEach((q, i) => {
      const a = { ...q.at(t) }, hd = q.hold?.(t);
      if (hd && hd.w > 0) { const s2 = hd.hands[0] + hd.hands[1] || 1, hx = (P.hand0[9] * hd.hands[0] + P.hand1[9] * hd.hands[1]) / s2 + hd.dx, hy2 = (P.hand0[10] * hd.hands[0] + P.hand1[10] * hd.hands[1]) / s2 + hd.dy; a.x += (hx - a.x) * hd.w; a.y += (hy2 - a.y) * hd.w; }
      const Rm = grown(turned(a.turn), a.grow * (a.sx ?? 1), a.grow * (a.sy ?? 1)), gy = (q.kind === 'flame' ? -FLAME.glass : GLASS_Y) * lampUnit(q) * R.k, glass: V3 = [a.x + Rm[1] * gy, a.y + Rm[4] * gy, 0];
      const h = Math.min(1.3, a.grow * (0.82 + 0.3 * Math.min(1.6, a.glow))), fl = Math.max(0.001, a.flare);
      P[`lamp${i}`] = mat(Rm, [a.x, a.y, 0]); P[`halo${i}`] = mat(grown(turned(0), h, h), glass); P[`bloom${i}`] = mat(grown(turned(0), fl, fl), glass);
      lit[`glow${i}`] = Math.max(0, a.glow); lit[`fade${i}`] = Math.min(1, Math.max(0, a.fade ?? 1));
    });
    // ---- the faces and the hands
    const head = hy * sg > SWAP ? 1 : 0, m = this.m;
    const fs = this.plan.faces; let mood = since(this.plan.mood, t); if (fs[mood]?.head !== head) { const alt = fs.findIndex((q, j) => q.head === head && q.xp === fs[mood].xp && j !== mood); mood = alt >= 0 ? alt : fs.findIndex((q) => q.head === head); }
    const top = m.top ? since(m.top, t) : 0, p: Params = { head, mood, ground: m.ground ? since(m.ground, t) : 1, ...(m.lamps ? { night: 1, ...lit } : {}) };
    for (const i of [0, 1] as const) {
      // (for her a forearm in front of the hijab stays under it, the hem lifted off it: only the hand comes over the cloth)
      const j = since(this.plan.handAt[i], t), on = i === R.near ? top : m.farTop ? since(m.farTop, t) : 0, hemmed = robed && on === 2;
      p[`hand${i}`] = j + (on ? 100 : 0); p[`top${i}`] = on === 1 ? 1 : 0; p[`out${i}`] = on === 2 && !hemmed ? 1 : 0; p[`mid${i}`] = hemmed && i !== R.near ? 1 : 0;
    }
    HEM_AT.forEach((_, j) => (p[`hem${j}`] = this.hl[j]));
    p.tuft = Math.abs(C.cap) > 6 ? 1 : 0; // (the loose bit shows once a moment has knocked it out)
    for (const c of FACE_CH) p[c] = C[c] + (c === 'chin' ? (blow / (11 * R.k)) * 0.25 : 0);
    const bones = R.bones.map((b, i) => { const src = P[b], o = (this.out[i] ??= new Float64Array(12)); if (src) o.set(src); else { o.set([1, 0, 0, 0, 1, 0, 0, 0, 1, ...R.rests[b]]); } return o; });
    this.moved = { bones, lines, p };
  }
}
void soft;
