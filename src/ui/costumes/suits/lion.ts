// The lion. A mane three times as wide as his face, under it a very small boy. He comes as a bud: a round ball of fur asleep
// on two paws, until his own tail taps on it; then it grows up and opens, lock after lock, like a flower. He is brave, and
// his roar is a squeak. The lion on his head, woken by it, does the real one.
import { Egg, Lathe, curve, fill, inside, leaf, line, mass, oval, poly, rope, shift, soften, tube, type P2, type P3, type Tone } from '../../costume3d';
import { headShade } from '../common';
import type { V3 } from '../../rig/skeleton';
import type { Weights } from '../../rig/mesh';
import { mat, place } from '../../rig/skeleton';
import { HANDS, type Shape } from '../kit/hand';
import { HEAD, deepEgg, deepLathe, type Art, type Costume, type Kit, type Move, type Now, type Piece, type Pose } from '../kit/build';
import { D as RAD, add, flat, grown, mix, mul, soft, turned, type Frame, type Stance, type SuitPose } from '../kit/frame';
import { Hood, brush, hoodEye, legTube, lock, openTo, padFoot, partly, pinch, watch, woolCuff, type EyeSpec } from '../kit/parts';

const GOLD: Tone = { c: '#F6B54B', sh: '#A8431C', op: 0.42, hi: '#FFD98A' }, CREAM: Tone = { c: '#FFEBC8', sh: '#C97F55', op: 0.4, hi: '#FFF9EA' }, NOSE: Tone = { c: '#7C2A3A', sh: '#33101F', op: 0.5, hi: '#B0505C' };
const DARK: Tone = { c: '#8E2C2A', sh: '#3A0E22', op: 0.46, hi: '#B9493A' }, RUST: Tone = { c: '#D2552A', sh: '#6E1A26', op: 0.42, hi: '#F07F46' }, FLAME: Tone = { c: '#F58A33', sh: '#A8321F', op: 0.42, hi: '#FFB767' }, INK = '#33121C', WARM: P3 = [0.85, 0.69, 0.6];

const TORSO = new Lathe([[50, 22, 20], [64, 33, 30, 0, 1], [86, 40, 38, 0, 3], [112, 46, 45, 0, 5], [136, 47, 46, 0, 4], [152, 38, 37, 0, 2], [161, 20, 19], [164, 0, 0]]);
const SHELL = new Lathe([[-114, 0, 0, 0, -6], [-111, 22, 24, 0, -6], [-103, 41, 43, 0, -5], [-88, 55, 56, 0, -4], [-60, 65, 64, 0, -2], [-20, 69, 68, 0, 0], [20, 68, 65, 0, 1], [48, 60, 55, 0, 4], [64, 51, 46, 0, 5], [71, 42, 38, 0, 4], [74, 24, 21, 0, 4]]);
const HOOD = new Hood({ shell: SHELL, tone: GOLD, open: [51, 46, 12], rim: [59, 54, 12], rimTone: CREAM, lining: '#4A1420', well: '#8E3A2A', dusk: WARM, sh: [-20, -9] });
const EYE: EyeSpec = { at: [-29, -79, 47], r: 16.5, dir: [-0.24, 0.05, 0.96], w: 12, h: 13, iris: '#8A4A16', ball: GOLD, lid: '#E9A03A', lit: '#FFCB73', ink: INK, slant: 4, on: 'crown' };

/** A little boy's claws: the fingers spread, short because they point at you. */
const CLAW: Shape = { ...HANDS.open, F: [[9, 19, 0.4, 6.3], [-0.6, 22, 0.1, 6.6], [-9.8, 19.5, -0.22, 6.3], [-16.8, 14, -0.52, 5.5]], curl: 0.28, bend: 0.55, thin: 0.35, thumb: [[-11, 5], [-7, 15], [-2, 23], [6, 28]] };
const STANCE: Stance<SuitPose> = { deg: 14, kid: true, pose: {
  still: true, xp: 'happy', post: { hip: 5, chest: -4, hips: -0.1, shoulders: 0.1 },
  arms: [{ s: [-42, 85, 0], e: [-98, 100, 14], h: [-128, 36, 44], hand: 'rest' }, { s: [42, 85, 0], e: [98, 108, 12], h: [130, 50, 44], hand: 'rest' }],
  legs: [[[-19, 142, 0], [-28, 168, 12], [-31, 199, 4]], [[19, 142, 0], [30, 167, 12], [36, 199, 2]]], feet: [{ yaw: 20 }, { yaw: 26 }],
  head: { turn: -6, tilt: -5, gaze: [0, 0] },
} };
const TAIL: P3[] = [[4, 136, -34], [48, 150, -44], [98, 150, -48], [144, 134, -48], [176, 104, -46], [186, 66, -44], [204, 34, -42]];

/** When what happens. */
const O = 3.1, LOOP = 8, W = { left: 0.62, tall: 0.96, tok: 1.08, tok2: 1.24, up: 1.38, knock: 1.92, knock2: 2.1, bloom: 2.24, raa: 2.62, in1: O + 0.7, peep: O + 1.32, oh: O + 1.86, ask: O + 2.66, tap: O + 3.0, tap2: O + 3.2, wake: O + 3.4, in2: O + 3.74, roar: O + 4.12, done: O + 5.2, joy: O + 6.05, rest: O + 7.3 };

// ---------- the mane
/** One lock: which ring it is in, which way it points (degrees, clockwise from the right), where it grows from on the hood's edge, how long and how wide it is. */
interface Lock { id: string; ring: number; deg: number; out: number; len: number; w: number }
const RINGS = [{ n: 14, to: 152, w: 28, z: -26, tone: DARK }, { n: 12, to: 126, w: 26, z: -14, tone: RUST }, { n: 10, to: 105, w: 25, z: -4, tone: FLAME }];
const MID: P3 = [0, -18, 0], way = (deg: number): P2 => [Math.cos(deg * RAD), Math.sin(deg * RAD)], any = (i: number) => { const q = Math.sin(i * 127.1) * 43758.5; return q - Math.floor(q); };
/** How far out the hood's edge is that way, and the ring: a little more above, less below, where the boy is. */
const edge = (deg: number) => { const [c, s] = way(deg); return 1 / Math.hypot(c / 66, s / (s < 0 ? 94 : 88)); }, reach = (deg: number) => { const s = Math.sin(deg * RAD); return s > 0 ? 1 - 0.2 * s ** 1.4 : 1 + 0.1 * -s; };
const LOCKS: Lock[] = RINGS.flatMap(({ n, to, w }, ring) => Array.from({ length: n }, (_, i): Lock => { const deg = -90 + (360 * (i + (ring === 1 ? 0.5 : 0))) / n + 4 * (any(i + ring * 31) - 0.5), out = edge(deg) * 0.9; return { id: `m${ring}x${i}`, ring, deg, out, len: Math.max(24, to * reach(deg) * (0.96 + 0.09 * any(i * 3 + ring * 7)) - out), w: w * (0.95 + 0.1 * any(i * 5 + ring)) }; }));
/** The tail as a stem: which way each of its links lies (degrees, clockwise from the right), from when, in how long. */
const STEM: [number, number, number[]][] = [
  [-1, 0.01, [-90, -90, -90, -90, -90, -90]], [0.3, 0.2, [-94, -98, -92, -70, -28, 4]], [W.left, 0.16, [-86, -82, -88, -112, -154, -184]], [W.tall, 0.1, [-88, -86, -88, -92, -96, -92]], [W.tok - 0.08, 0.08, [-100, -128, -168, -204, -238, -262]], [W.tok + 0.03, 0.06, [-96, -118, -152, -184, -214, -236]], [W.tok2 - 0.06, 0.06, [-100, -128, -168, -204, -238, -262]],
  [W.up + 0.02, 0.16, [10, -30, -70, -80, -60, -40]], [W.knock - 0.16, 0.1, [4, -36, -66, -84, -50, 0]], [W.knock - 0.05, 0.06, [6, -40, -84, -112, -140, -160]], [W.knock + 0.03, 0.06, [4, -36, -70, -92, -90, -80]], [W.knock2 - 0.05, 0.06, [6, -40, -84, -112, -140, -160]], [W.knock2 + 0.04, 0.1, [6, -30, -60, -76, -60, -30]],
];
/** Where a lock grows from, in the picture. */
const root = (F: Frame, { deg, out }: Lock): V3 => { const [m] = F.inHead(MID), [c, s] = way(deg); return [m[0] + c * out, m[1] + s * out, 0]; };
/** Its picture: fat, with one soft point that falls to its own side. */
function lockArt(F: Frame, q: Lock, over: boolean): string {
  const o = root(F, q), [c, s] = way(q.deg), fall = Math.tanh(c * 2.4), at = (x: number, y: number): P2 => [o[0] + c * x - s * y, o[1] + s * x + c * y], L = q.len, P = soften([at(-20, 0), at(0, -L * 0.03 * fall), at(L * 0.4, -L * 0.05 * fall), at(L * 0.74, L * 0.03 * fall), at(L, L * 0.2 * fall)], Math.max(3, Math.round(L / 8))), m = P.length - 1, [M] = F.inHead(MID);
  const D = rope(P, P.map((_, i) => { const u = i / m; return Math.max(0.6, q.w * (u < 0.4 ? 0.86 + 0.14 * Math.sin((u / 0.4) * Math.PI / 2) : Math.max(0, 1 - ((u - 0.4) / 0.6) ** 2.1) ** 0.72)); })), next = RINGS[q.ring + 1];
  // (a smaller point at its lower side: hair, not a petal)
  const f = fall < 0 ? -1 : 1, G = soften([at(L * 0.2, q.w * 0.3 * f), at(L * 0.5, q.w * 0.52 * f), at(L * 0.76, q.w * 0.86 * f), at(L * 0.86, q.w * 1.12 * f)], 8), g = G.length - 1, E = rope(G, G.map((_, i) => Math.max(0.5, q.w * 0.5 * Math.max(0, 1 - (i / g) ** 2) ** 0.75)));
  // (folded over the bud its light still comes from the same side)
  if (over) { const d = -10 * (c + s) / 1; return mass([D, E], RINGS[q.ring].tone, { dx: -5 - d * c, dy: -5 - d * s }); }
  const under = poly(Array.from({ length: 72 }, (_, i): P2 => { const a = i * 5, r = next ? next.to * reach(a) * 0.93 : edge(a) + 5, [x, y] = way(a); return [M[0] + x * r + 5, M[1] + y * r + 7]; }));
  return mass([D, E], RINGS[q.ring].tone, { dx: -5, dy: -5, cast: [under] });
}
/** How a place of its picture goes: with its root, or later, with its tip. */
const alongLock = (F: Frame, q: Lock) => { const o = root(F, q), [c, s] = way(q.deg); return (p: V3): Weights => { const u = soft((((p[0] - o[0]) * c + (p[1] - o[1]) * s) / q.len - 0.12) / 0.62); return [[q.id, 1 - u], [`${q.id}t`, u]]; }; };
/** A picture drawn out or folded over along one way (`k` 1: as it is, 0: seen from its end, -1: folded over), then turned. */
const folded = (deg: number, k: number, wide: number, roll: number) => { const [c, s] = way(deg), a = k - 1, b = wide - 1; return mul(turned(roll), [1 + a * c * c + b * s * s, (a - b) * c * s, 0, (a - b) * c * s, 1 + a * s * s + b * c * c, 0, 0, 0, 1]); };

// ---------- the scene
const CROUCH: Pose = { py: 26, tall: 0.86, press: 0.03, hh: 13, hp: -4, roll: 0, bend: 0 };
const beats: Move[] = [
  // ---- a golden stem with a russet bud: it is only his tail (it grows by `press`, in `play`)
  { at: 0.001, in: 0.01, feel: 'soft', to: { py: 62, life: 0, lid: 1, hidden: 1, ears: -1, a0: 118, u0: 18, b0: 70, f0: 14, a1: 62, u1: 18, b1: 110, f1: 14 } },
  { at: W.up, in: 0.02, feel: 'snap', to: { ...CROUCH, hidden: 0 } },
  { at: W.knock - 0.02, in: 0.07, feel: 'snap', to: { roll: -5, hr: -5, px: -3 } }, { at: W.knock + 0.07, in: 0.1, feel: 'soft', to: { roll: 0, hr: 0, px: 0 } },
  { at: W.knock2 - 0.02, in: 0.07, feel: 'snap', to: { roll: -7, hr: -6, px: -4 } }, { at: W.knock2 + 0.07, in: 0.12, feel: 'soft', to: { roll: 0, hr: 0, px: 0, py: 30, tall: 0.82, press: 0.05 } },
  { at: W.bloom - 0.02, in: 0.02, feel: 'soft', to: { a0: 165, u0: 24, b0: 262, f0: 20, a1: 12, u1: 24, b1: 284, f1: 20 } },
  { at: W.bloom + 0.08, in: 0.3, feel: 'pop', to: { py: -8, tall: 1.1, press: -0.04, hh: -5, hp: 9, bend: -3, bend2: -3, hr: 0, up: 0, s0: -4, s1: -4, ears: 1 } },
  { at: W.raa, in: 0.14, feel: 'pop', to: { py: 6, tall: 0.96, press: 0.02, hh: 3, hp: -4, bend: 3, bend2: 3, a0: 172, u0: 41, b0: 266, f0: 53, a1: 6, u1: 53, b1: 280, f1: 40, w0: 0, w1: 0, lid: 0.55, ears: 0 } },
  { at: O - 0.26, in: 0.26, feel: 'soft', to: 'rest' },
  // ---- he fills himself with air, up on his toes
  { at: W.in1, in: 0.36, feel: 'soft', to: { px: -6, py: -7, roll: -8, bend: -5, bend2: -6, tall: 1.09, press: -0.02, heel0: 16, heel1: 16, hr: -6, hp: 9, hh: -5, s0: -7, s1: -7, a0: 190, b0: 258, a1: -6, b1: 286, pull: 0.42, tail: -1, puff: 1 }, lag: { a0: 0.05, a1: 0.05, b0: 0.09, b1: 0.09, pull: 0.06 } },
  // ---- peep
  { at: W.peep, in: 0.08, feel: 'snap', to: { px: 9, py: 5, roll: 8, bend: 7, bend2: 5, tall: 0.98, press: 0.01, heel0: 0, heel1: 0, hr: 7, hp: -3, hh: 1, s0: 0, s1: 0, a0: 152, b0: 226, a1: 28, b1: 326, pull: -0.08, tail: 1.2, puff: 0 } },
  // ---- was that all?
  { at: W.oh, in: 0.3, feel: 'soft', to: { px: -1, py: 11, roll: -2, bend: 5, bend2: 7, tall: 0.93, press: 0.02, hr: 4, hh: 5, hp: -8, s0: -7, s1: -7, a0: 142, u0: 43, b0: 353, f0: 36, w0: -4, a1: 38, u1: 43, b1: 187, f1: 36, w1: 4, pull: 0, sag: 1, ears: -0.7, tail: -0.6 }, lag: { sag: 0.06, a0: 0.04, a1: 0.07 } },
  // ---- hey, you up there
  { at: W.ask, in: 0.26, feel: 'soft', to: { px: -3, py: 3, roll: -4, bend: -2, bend2: -2, tall: 1, press: 0, hr: -7, hp: 7, hh: 0, s0: -2, s1: -8, a1: -28, u1: 50, b1: 246, f1: 48, w1: 0, a0: 128, u0: 42, b0: 318, f0: 46, w0: 0, sag: 0.5, ears: -0.2, tail: 0 }, lag: { a1: 0.05, b1: 0.1 } },
  { at: W.wake, in: 0.1, feel: 'snap', to: { crown: 5, lid: 0, ears: 1, brow: -1, sag: 0.1 } },
  { at: W.wake + 0.06, in: 0.18, feel: 'soft', to: { a1: 6, u1: 50, b1: 292, a0: 158, u0: 41, b0: 268, f0: 50, hr: -2, hp: 3, py: 5, hh: 3 } },
  { at: W.in2, in: 0.3, feel: 'soft', to: { crown: -13, pull: 0.72, ears: 0.4, brow: 0.4, lid: 0.3, sag: 0, px: -2, py: 11, tall: 0.94, press: 0.02, hh: 8, hp: 4, s0: -7, s1: -7, a0: 168, b0: 246, a1: 8, b1: 312 }, lag: { pull: 0.04 } },
  // ---- the real one
  { at: W.roar, in: 0.09, feel: 'snap', to: { crown: 21, jaw: 1, blast: 1, pull: -0.2, brow: 1, lid: 0.42, ears: -1, px: -9, py: 9, roll: -9, bend: -5, bend2: -2, tall: 0.96, hr: -3, hh: 5, hp: 0, s0: -5, s1: -5, a0: 192, u0: 48, b0: 208, f0: 54, a1: -14, u1: 50, b1: 336, f1: 44, tail: 1.6, heel1: -12 } },
  { at: W.done, in: 0.3, feel: 'pop', to: { crown: -5, jaw: 0, blast: 0, pull: 0, brow: 0, lid: 0.3, ears: 0, px: 0, py: 1, roll: 0, bend: 1, bend2: 2, tall: 1.02, press: 0, hr: 3, hh: 0, s0: 3, s1: 3, a0: 158, u0: 44, b0: 134, f0: 44, w0: 0, a1: 22, u1: 44, b1: 404, f1: 44, w1: 0, sag: 0.75, tail: 0, heel1: 0 }, lag: { sag: 0.05, b0: 0.08, b1: 0.1 } },
  { at: W.done + 0.45, in: 0.3, feel: 'soft', to: { lid: 0.55, crown: 0 } },
  // ---- did you hear me?
  { at: W.joy - 0.14, in: 0.14, feel: 'soft', to: { py: 12, tall: 0.93, press: 0.04, hh: 5, bend: 4, bend2: 4, a0: 150, b0: 214, a1: 28, b1: 330, sag: 0.4 } },
  { at: W.joy, in: 0.15, feel: 'pop', to: { py: -5, tall: 1.07, press: -0.02, hh: -3, hp: 6, hr: -4, roll: -4, bend: -3, bend2: -4, s0: -9, s1: -9, a0: 206, u0: 46, b0: 244, f0: 48, a1: -26, u1: 46, b1: 297, f1: 48, sag: 0, ears: 0.6, tail: 1 } },
  { at: W.rest, in: 0.3, feel: 'pop', to: 'rest' },
];

/** Where the mane still is while the head has gone on. */
const LAG = new WeakMap<object, { now: number; r: number[][] }>();
/** A bone turned in the picture about its own joint. */
const turn = (q: Now, k: string, on: string, deg: number) => { const H = q.P[on]; q.P[k] = mat(mul(H, turned(deg)), place(H, q.F.rests[on], q.F.own[k].at)); };

export const lion: Costume = {
  id: 'lion', who: { body: 2, skin: 2, hair: 1, head: 4, headC: 2, beard: 0 }, stance: STANCE, heads: [0], swaps: [],
  chains(F) {
    const B = (...p: P3[]) => F.body(...p).map(flat), H = (...p: P3[]) => F.inHead(...p).map(flat);
    return { tail: { on: 'pelvis', s: { pts: B(...TAIL), firm: [26, 14], keep: 0.55, most: 0.5 } }, fore: { on: 'crown', s: { pts: H([0, -116, 6], [2, -112, 34], [4, -98, 52]), firm: [30, 18], keep: 0.4, most: 0.4 } } };
  },
  own(F) {
    const h = (p: P3) => flat(F.inHead(p)[0]), a = (on: string, at: V3) => ({ on, at });
    return {
      crown: a('head', h([0, -44, 0])), jaw: a('head', h([0, 58, 20])), ear0: a('crown', h([-46, -92, -4])), ear1: a('crown', h([46, -92, -4])), brow0: a('crown', h([-27, -98, 48])), brow1: a('crown', h([27, -98, 48])),
      ...Object.fromEntries(LOCKS.flatMap((q) => { const o = root(F, q), [c, s] = way(q.deg), k = q.len * 0.42; return [[q.id, a('head', o)], [`${q.id}t`, a('head', [o[0] + c * k, o[1] + s * k, 0])]]; })),
    };
  },
  body(f, F, k) {
    const v = F.view, L = legTube([25, 24, 20, 17, 16]), legs = F.pose.legs, near = F.near, far = F.far, W3: [number, number, number] = [18, 15.5, 13];
    const leg = (i: 0 | 1): Piece[] => [k.foot(i, padFoot(k, i, GOLD, '#FFEBC8', { toes: [[-12.5, 10.5], [0, 11.5], [12.5, 10.5]] })), { name: `leg${i}`, svg: mass([tube(L.pts(legs[i]), L.w, v, 9)], GOLD, { dx: -5, dy: -4, cast: [pinch(v, legs[i], 4)], dusk: WARM }), deep: deepEgg([i ? 20 : -20, 168, 6], [24, 60, 30], v), on: (p) => F.leg(i, p[0], p[1]), cell: 7 }];
    const belly = TORSO.patch(Array.from({ length: 60 }, (_, i): P2 => { const u = (i / 60) * 2 * Math.PI; return [Math.sin(u) * 40, 116 - Math.cos(u) * 39]; }), v), cuff = (i: 0 | 1) => woolCuff(k, i, CREAM, { c: 17, open: openTo(k, i), long: 12, down: 4, tip: 7 });
    const mane = (ring: number, front: boolean): Art[] => LOCKS.filter((q) => q.ring === ring).map((q) => ({ name: `${q.id}${front ? 'f' : ''}`, svg: lockArt(F, q, front), on: alongLock(F, q), cell: 19, placed: true, when: { by: `o${q.id}`, is: front ? 0 : 1 } })), on = (q: Piece[]): Piece[] => q.map((x) => (typeof x === 'string' || x.when ? x : { ...x, when: { by: 'there', is: 1 } } as Piece));
    const T = TAIL, tip: P3[] = [[T[5][0] - 4, T[5][1] + 12, T[5][2]], [T[5][0] + 2, T[5][1] - 4, T[5][2]], [T[6][0] - 4, T[6][1], T[6][2]], [T[6][0] + 16, T[6][1] - 24, T[6][2]]];
    return [
      ...k.floor({ rx: 92 }), k.hang('tail', mass([tube(TAIL, [8, 7.6, 7.2, 7, 6.6, 6.2, 5.6], v, 10)], GOLD, { dx: -3, dy: -3 }) + mass([brush(v, tip, 21)], DARK, { dx: -5, dy: -4 }), { cell: 6 }),
      ...on([...leg(far), ...leg(near)]),
      ...on([{ name: 'body', svg: mass([TORSO.outline(v)], GOLD, { dx: -11, dy: -6, over: fill(belly, CREAM.c), cast: [headShade(f, v, F.pose, 3, 16)], dusk: WARM }), deep: deepLathe(TORSO, v), on: (p) => F.trunk(p[1]), morph: [k.breath(0.04)], cell: 7 }]),
      ...mane(0, false), ...mane(1, false), ...([0, 1] as const).map((i) => k.arm(i, W3, GOLD, { when: { by: 'arms', is: 1 } })), ...mane(2, false), HEAD, ...mane(2, true), ...mane(1, true), ...mane(0, true),
      ...([0, 1] as const).flatMap((i): Piece[] => [k.arm(i, W3, GOLD, { name: `over${i}`, from: 1.05, when: { by: 'arms', is: 1 } }), ...k.hand(i, { k: 0.95, shapes: { claw: CLAW } }).map((x) => ({ ...x, when: { ...x.when!, and: { by: 'arms', is: 1 } } })), { ...(cuff(i) as Art), when: { by: 'arms', is: 1 } }]),
    ];
  },
  head(f, v, k, s) {
    const at = v.at.bind(v), z = (p: P3) => v.z(p), up = (p: V3): Weights => { const a = soft((-12 - p[1]) / 22); return [['head', 1 - a], ['crown', a]]; };
    const pads = [-1, 1].map((d) => new Egg([d * 15.5, -46, 63], [19, 14.5, 17], 0, d * 14).outline(v)), nose = new Egg([0, -61, 74], [14, 9.5, 9], 14), bridge = new Egg([0, -78, 50], [19, 27, 24], 24), J = new Egg([0, 68, 38], [25, 13, 17], -10);
    const ear = (i: number): Art => { const d = i ? 1 : -1, e = new Egg([d * 47, -103, -4], [19.5, 19.5, 9], 0, d * 16), n = new Egg([d * 46, -101, 4], [11.5, 12, 5], 0, d * 16); return { name: `ear${i}`, svg: mass([e.outline(v)], GOLD, { dx: -4, dy: -4, inner: fill(n.outline(v), '#C65A3A') }), on: `ear${i}`, deep: () => z([d * 47, 0, -4]), cell: 12 }; };
    const brow = (i: number): Art => { const d = i ? 1 : -1; return { name: `brow${i}`, svg: mass([lock(v, [[d * 9, -93, 58], [d * 20, -101, 54], [d * 33, -103, 46], [d * 45, -97, 34]], 6.6)], RUST, { dx: -2, dy: -2 }), on: `brow${i}`, deep: () => z([d * 28, 0, 52]), cell: 12 }; };
    const fang = (d: number) => { const [x, y] = at([d * 19, -35, 66]); return mass([curve([[x - 5, y - 3], [x + 5, y - 3], [x + 1.6, y + 8], [x, y + 11], [x - 1.6, y + 8]], true)], { c: '#FFFDF4', sh: '#C9A58F', op: 0.5 }, { dx: -2, dy: 0 }); };
    const dots = [-1, 1].flatMap((d) => [[13, -47], [21, -44], [18, -51]].map(([x, y]) => fill(poly(oval(...(at([d * x, y, 78]) as P2), 1.7, 1.7, 14)), '#C98A5A'))).join(''), split = line(curve([at([0, -54, 82]), at([0, -47, 81]), at([0, -42, 79])]), INK, 2.6);
    const [well, face, hood] = HOOD.pieces(f, v, { cast: [shift(pads.join(''), 3, 9), shift(bridge.outline(v), 5, 4)], rimCast: [shift(pads.join(''), 3, 10)] });
    const eyes = [0, 1].flatMap((i) => hoodEye(EYE, i as 0 | 1, v, k, s));
    const tuft = [[[-3, -116, 2], [-10, -116, 28], [-13, -103, 46], [-10, -92, 56]], [[3, -116, 2], [12, -117, 26], [15, -106, 42], [18, -97, 50]], [[0, -118, 2], [2, -120, 28], [2, -105, 50], [5, -86, 60]]] as P3[][];
    return ([
      { ...(well as Art), svg: HOOD.well(v) + fill(shift(HOOD.roll(v), 0, -20), '#8E3A2A'), on: up }, face, { ...(hood as Art), on: up }, ear(0), ear(1),
      { name: 'bridge', svg: mass([bridge.outline(v)], { ...GOLD, c: '#FFC766' }, { dx: -4, dy: -5 }), deep: deepEgg([0, -78, 50], [19, 27, 24], v), on: 'crown', cell: 9 }, ...eyes,
      { name: 'fangs', svg: fang(-1) + fang(1), deep: () => z([0, -35, 66]), on: 'crown', cell: 14 },
      { name: 'pads', svg: mass(pads, CREAM, { dx: -4, dy: -4 }) + dots + split + mass([nose.outline(v)], NOSE, { dx: -3, dy: -3 }), deep: deepEgg([0, -50, 62], [36, 22, 22], v), on: 'crown', cell: 9 },
      brow(0), brow(1), k.hang('fore', mass(tuft.map((p, i) => lock(v, p, i === 2 ? 10 : 8.5)), RUST, { dx: -3, dy: -3 }), { deep: () => z([0, 0, 44]) }),
      { name: 'jaw', svg: mass([lock(v, [[-7, 72, 46], [-9, 84, 48], [-4, 96, 50]], 8), lock(v, [[6, 73, 46], [9, 86, 48], [12, 98, 50]], 8.6)], RUST, { dx: -3, dy: -3, cast: [shift(J.outline(v), 1, 5)] }) + mass([J.outline(v)], CREAM, { dx: -4, dy: -5 }), deep: deepEgg([0, 68, 38], [25, 20, 17], v), on: 'jaw', cell: 9 },
    ] as Piece[]).map((x) => (typeof x === 'string' || x.when ? x : { ...x, when: { by: 'there', is: 1 } } as Piece));
  },
  play: {
    open: O, loop: LOOP, base: { crown: 0, ears: 0, brow: 0, lid: 0.55, jaw: 0, pull: 0, blast: 0, sag: 0, tail: 0, hidden: 0 }, beats, lag: { crown: 0.02, ears: 0.04, tail: 0.05 }, breaths: 3, pins: [undefined, undefined],
    faces: {
      asleep: { xp: 'happy', gaze: [0, 0], act: { mouth: 'smile', lids: { l: [0.85, 0.85], r: [0.85, 0.85], arch: 0.9, shut: true } } }, brave: { xp: 'happy', gaze: [0, 0], act: { mouth: 'grit', lids: { l: [0.1, 0.03], r: [0.1, 0.03] } } },
      fill: { xp: 'think', gaze: [0, -0.5], act: { mouth: 'blow', lids: { l: [0.22, 0.12], r: [0.22, 0.12] } } }, peep: { xp: 'excited', gaze: [0, 0], act: { mouth: 'oh', lids: { l: [0.7, 0.7], r: [0.7, 0.7], arch: -0.4, shut: true } } }, was: { xp: 'wow', gaze: [0, 0], act: { mouth: 'oh' } },
      left: { xp: 'happy', gaze: [-0.95, 0.12], act: { mouth: 'worry' } }, right: { xp: 'happy', gaze: [0.95, 0.12], act: { mouth: 'worry' } }, up: { xp: 'happy', gaze: [0.25, -0.98], act: { mouth: 'side' } }, hope: { xp: 'wow', gaze: [0.1, -0.98], act: { mouth: 'part' } }, oh: { xp: 'wow', gaze: [0, -0.98], act: { mouth: 'worry' } },
      blown: { xp: 'excited', gaze: [0, 0], act: { mouth: 'grit', lids: { l: [0.7, 0.66], r: [0.7, 0.66], arch: -0.45, shut: true } } }, stun: { xp: 'wow', gaze: [0, 0], act: { mouth: 'flat' } }, laugh: { xp: 'excited', gaze: [0, 0], act: { mouth: 'cheer', lids: { l: [0.85, 0.85], r: [0.85, 0.85], arch: 1, shut: true } } }, glee: { xp: 'excited', gaze: [0.1, -0.7], act: { mouth: 'cheer' } },
    },
    mood: [[0, 'asleep'], [W.raa - 0.06, 'brave/shut'], [W.raa, 'brave'], [W.in1 + 0.08, 'fill'], [W.peep - 0.02, 'peep'], [W.peep + 0.34, 'was'], [W.oh + 0.06, 'left/shut'], [W.oh + 0.12, 'left'], [W.oh + 0.46, 'right/shut'], [W.oh + 0.52, 'right'], [W.ask, 'up/shut'], [W.ask + 0.06, 'up'], [W.wake + 0.1, 'hope'], [W.in2 + 0.1, 'oh'], [W.roar, 'blown'], [W.done + 0.05, 'stun'], [W.done + 0.36, 'stun/shut'], [W.done + 0.42, 'stun'], [W.done + 0.54, 'stun/shut'], [W.done + 0.6, 'stun'], [W.joy - 0.08, 'glee'], [W.joy + 0.2, 'laugh'], [W.rest - 0.12, 'brave/shut'], [W.rest - 0.04, 'brave']],
    hands: [[[0, 'claw'], [W.oh + 0.04, 'loose'], [W.roar - 0.02, 'open'], [W.done + 0.06, 'loose'], [W.joy - 0.1, 'fist'], [W.rest, 'claw']], [[0, 'claw'], [W.oh + 0.04, 'loose'], [W.ask + 0.02, 'fist'], [W.wake + 0.08, 'loose'], [W.roar - 0.02, 'open'], [W.done + 0.06, 'loose'], [W.joy - 0.1, 'fist'], [W.rest, 'claw']]],
    play({ t, C, beats }) {
      // ---- the stem grows out of the floor, the bud springs out of it
      const jump = (at: number, k: number, d: number, f: number) => (t < at ? 0 : k * Math.exp(-d * (t - at)) * Math.cos(f * (t - at)));
      if (t < W.up) C.press = Math.min(0.985, 1 - soft(t / 0.2) + jump(0.2, -0.2, 9, 20) + 0.8 * soft((t - W.up + 0.07) / 0.07)); else if (t < W.bloom) C.press += jump(W.up, 0.7, 13, 21);
      // ---- full to the brim; a shiver after the peep; two knocks; his own head shaken by the roar; two hops
      const full = soft((t - W.in1 - 0.3) / 0.1) * (t < W.peep ? 1 : 0), thr = Math.sin(((t * 2 * Math.PI) / LOOP) * 128); C.px += full * thr * 0.8; C.hr += full * thr * 0.7; C.s0 += full * thr; C.s1 -= full * thr;
      const q = beats(W.peep + 0.1, 3, 0.11); C.hh += q * 1.5; C.b0 += q * 7; C.b1 -= q * 7;
      const f = beats(W.oh + 0.36, 3, 0.2); C.w0 += f * 14; C.w1 += f * 14; C.a0 += f * 2; C.a1 += f * 2;
      for (const at of [W.tap, W.tap2]) { const u = (t - at + 0.09) / 0.2; if (u > 0 && u < 1) { const k = u < 0.45 ? Math.sin((u / 0.45) * Math.PI * 0.5) : Math.cos(((u - 0.45) / 0.55) * Math.PI * 0.5) * (u < 0.62 ? -0.5 : 0); C.b1 += 20 * k; C.a1 += 7 * k; C.crown -= u > 0.45 ? 3 * Math.sin(((u - 0.45) / 0.55) * Math.PI) : 0; } }
      const r = C.blast, s = (k: number, h = 0) => Math.sin(((t * 2 * Math.PI) / LOOP) * k + h); C.px += r * s(112) * 1.8; C.roll += r * s(88, 1) * 1.4; C.hr += r * s(112, 2) * 2; C.hh += r * s(96, 1) * 1.6; C.b0 += r * s(80) * 7; C.b1 += r * s(80, 2) * 7; C.a0 += r * s(80, 1) * 3; C.a1 += r * s(80, 3) * 3; C.wide += r * (0.35 + 0.25 * s(104)); C.go -= 14 * (soft((t - W.roar) / 0.9) - soft((t - W.done - 0.1) / 0.5)) * (t > O ? 1 : 0);
      for (const at of [W.joy + 0.02, W.joy + 0.42]) { const u = (t - at) / 0.34; if (u > 0 && u < 1) { C.up += 19 * 4 * u * (1 - u); C.heel0 += 22 * Math.sin(u * Math.PI); C.heel1 += 22 * Math.sin(u * Math.PI); } } const land = beats(W.joy + 0.36, 0.5, 0.16) + beats(W.joy + 0.76, 0.5, 0.18); C.py += land * 9; C.press += land * 0.05; C.b0 += land * 14; C.b1 -= land * 14;
    },
    will(q) {
      const { t, P, F, C, K, now } = q, R = F.rests, H = P.head, tail = F.chains.tail.s.pts, last: [number, number, number[]] = [W.bloom + 0.1, 0.3, []], go = (n: number, h = 0) => Math.sin(((t * 2 * Math.PI) / LOOP) * n + h);
      for (let i = 1; i < tail.length; i++) { const r = Math.atan2(tail[i][1] - tail[i - 1][1], tail[i][0] - tail[i - 1][0]) / RAD, to = t < O ? [...STEM, last].reduce((a, [at, inn, L]) => a + ((L[i - 1] ?? r) - a) * soft((t - at - i * 0.012) / inn), r) : r; K.tail.bend[i] = [(to - r) * RAD + (t > O ? 1 : 0) * (-C.tail * 0.1 * i + 0.1 * go(5, -i * 0.7) * (i / 3) + C.blast * 0.25 * go(90, -i)), 0]; }
      // ---- the lion on his head: its brow and nose go back and up when it roars, its jaw drops
      P.crown = mat(mul(H, turned(0, 0, C.crown)), add(place(H, R.head, R.crown), [0, -0.55 * Math.max(0, C.crown), 0])); P.jaw = mat(mul(H, turned(0, 0, -C.jaw * 14)), place(H, R.head, add(R.jaw, [0, C.jaw * 9, 0])));
      const tw = Math.max(0, q.beats(O + 0.25, 1.5, 0.14)) + Math.max(0, q.beats(W.done + 0.9, 1.5, 0.14));
      ([0, 1] as const).forEach((i) => { const d = i ? 1 : -1; turn(q, `ear${i}`, 'crown', d * (C.ears < 0 ? -C.ears * 34 : -C.ears * 10) + (i ? 0 : -tw * 16)); const b = add(R[`brow${i}`], [0, C.brow * 6, 0]); P[`brow${i}`] = mat(mul(P.crown, turned(-d * C.brow * 13)), place(P.crown, R.crown, b)); });
      for (let i = 1; i < 3; i++) K.fore.bend[i] = [C.blast * 0.2 * go(100, -i), C.blast * 0.25];
      // ---- the mane: each ring hangs on behind the head on a spring of its own, the longest last
      const at = [H[9], H[10], Math.atan2(H[3], H[0]) / RAD], m = LAG.get(K) ?? { now, r: RINGS.map(() => [...at, 0, 0, 0]) }, dt = now - m.now; if (dt < 0 || dt > 0.2) m.r = RINGS.map(() => [...at, 0, 0, 0]);
      else for (let n = Math.ceil(dt * 240), h = dt / (n || 1); n > 0; n--) m.r.forEach((r, j) => { const w = 15 + j * 4; for (let k = 0; k < 3; k++) { r[k + 3] += ((at[k] - r[k]) * w * w - r[k + 3] * w * 0.72) * h; r[k] += r[k + 3] * h; } }); m.now = now; LAG.set(K, m);
      const back = m.r.map((r) => [0, 1, 2].map((k) => { const top = [20, 20, 15][k]; return top * Math.tanh((r[k] - at[k]) / top); }));
      for (const l of LOCKS) {
        const o = R[l.id], j = l.ring, c = way(l.deg)[0], side = Math.tanh(c * 3), from = W.bloom + j * 0.1 + ((((l.deg + 90) % 360) + 360) % 360) / 1800, open = (x: number) => { const u = (t - x) / 0.3; return u <= 0 ? -1 : u < 1 ? Math.cos(Math.PI * (1 - soft(u))) : 1 + 0.22 * Math.exp(-(t - x - 0.3) * 8) * Math.sin((t - x - 0.3) * 19); };
        let a = t < O ? open(from) : 1, b = t < O ? open(from + 0.06) : 1; const pull = Math.cos(C.pull * (1.45 + 0.1 * j)), wave = C.blast * 0.17, snore = 0.022 * go(3, -j * 0.8);
        if (a > 0.9) { a = a * pull + snore + wave * (0.75 + 0.8 * go(56, j * 1.3)) - (C.pull < 0 ? C.pull * 0.8 : 0); b = b * Math.cos(C.pull * (1.6 + 0.1 * j)) + snore * 1.4 + wave * (1 + 1.1 * go(56, j * 1.3 - 1.2)) - (C.pull < 0 ? C.pull : 0); }
        const [x, y, r] = back[j], sway = 1.3 * go(3, l.deg * 0.02 - j) + C.blast * 4 * go(72, l.deg * 1.7), g = at[2] + C.sag * side * 17 + sway + r * 0.35, h = g + C.sag * side * 21 + sway + r * 0.9, wide = 1 + 0.12 * Math.sqrt(Math.max(0, 1 - Math.min(1, a * a))), T = place(P[l.id] = mat(folded(l.deg, a, wide, g), place(H, R.head, [o[0], o[1], 0])), o, R[`${l.id}t`]);
        P[`${l.id}t`] = mat(folded(l.deg, b, wide, h), add(T, [x * 0.8, y * 0.8, 0])); q.p[`o${l.id}`] = C.hidden > 0.5 ? 2 : a * 0.42 + b * 0.58 < 0 ? 0 : 1;
      }
    },
    own(q) { const { p, t, C } = q; p.there = C.hidden > 0.5 ? 0 : 1; p.arms = t > W.raa ? 1 : 0; if (!p.arms) p.hand0 = p.hand1 = -1; if (!p.there) p.head = p.mood = -1; watch(q, [[0, 1], [W.wake, 2], [W.done, 1]], [W.wake + 0.16, W.done + 0.25], C.lid); },
  },
  film: { bg: 'A6DDB0', at: [-12, -4], high: 556 },
};
