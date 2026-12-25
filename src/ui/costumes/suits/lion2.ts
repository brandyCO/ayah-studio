// The lion. A mane three times as wide as his face, under it a very small boy. He comes as a bud: a round ball of fur asleep
// on two paws, until his own tail taps on it; then it grows up and opens, lock after lock, like a flower. He is brave, and
// his roar is a squeak. The lion on his head, woken by it, does the real one.
import { step } from '../kit/steps';
import { Egg, Lathe, type View, curve, fill, inside, leaf, line, mass, nid, oval, poly, rope, shift, soften, tube, type P2, type P3, type Tone } from '../../costume3d';
import { headShade } from '../common';
import type { V3 } from '../../rig/skeleton';
import type { Weights } from '../../rig/mesh';
import { mat, place } from '../../rig/skeleton';
import { HANDS, handArt, type HandName, type Shape } from '../kit/hand';
import { HEAD, deepEgg, deepLathe, type Art, type Costume, type Kit, type Move, type Now, type Piece, type Pose, type Track } from '../kit/build';
import { cuffLine, inkArm, lit, turned as round } from '../kit/stuff';
import { D as RAD, add, flat, folded, grown, mix, mul, soft, trailing, turned, type Frame, type Stance, type SuitPose } from '../kit/frame';
import { Hood, footAt, hoodEye, lock, openTo, watch, woolCuff, type EyeSpec } from '../kit/parts';

const GOLD: Tone = { c: '#FBB43E', sh: '#8A2A1C', op: 0.5, hi: '#FFE09A', back: '#E88A4E', ink: '#4A1420' }, CREAM: Tone = { c: '#FFEFD2', sh: '#B5605A', op: 0.42, hi: '#FFFDF6', back: '#F2C3A4', ink: '#5E2430' }, NOSE: Tone = { c: '#7A2036', sh: '#2A0A1E', op: 0.6, hi: '#D26A7E', back: '#9A4460', ink: '#2A0A1A' };
const DARK: Tone = { c: '#A03036', sh: '#3A0A2C', op: 0.55, hi: '#E2645A', back: '#8A3A62', ink: '#2E0A1E' }, RUST: Tone = { c: '#E2552B', sh: '#6A0F30', op: 0.52, hi: '#FF9A62', back: '#B8445A', ink: '#450E20' }, FLAME: Tone = { c: '#FF9A35', sh: '#A02A24', op: 0.5, hi: '#FFD083', back: '#E06A4A', ink: '#5C161E' }, INK = '#2E0E1A', WARM: P3 = [0.8, 0.6, 0.64];
const SKIN: Tone = { c: '#F5B092', sh: '#B4566A', op: 0.55, hi: '#FFD9C2', back: '#EE9C8C', ink: '#6B2A2C' };

const TORSO = new Lathe([[50, 22, 20], [64, 34, 31, 0, 1], [86, 43, 41, 0, 3], [112, 51, 50, 0, 6], [136, 53, 52, 0, 5], [153, 43, 42, 0, 2], [163, 23, 22], [167, 0, 0]]);
const SHELL = new Lathe([[-114, 0, 0, 0, -6], [-111, 22, 24, 0, -6], [-103, 41, 43, 0, -5], [-88, 55, 56, 0, -4], [-60, 65, 64, 0, -2], [-20, 69, 68, 0, 0], [20, 68, 65, 0, 1], [48, 60, 55, 0, 4], [64, 51, 46, 0, 5], [71, 42, 38, 0, 4], [74, 24, 21, 0, 4]]);
const HOOD = new Hood({ shell: SHELL, tone: GOLD, open: [51, 46, 12], rim: [59, 54, 12], rimTone: CREAM, lining: '#3A0C22', well: '#8E3A2A', deep: '#5A1230', dusk: WARM, sh: [-20, -9] });
const EYE: EyeSpec = { at: [-29, -79, 47], r: 18.5, dir: [-0.24, 0.05, 0.96], w: 14, h: 15.5, iris: '#8A4A16', ball: GOLD, lid: '#E9A03A', lit: '#FFCB73', ink: INK, slant: 4, on: 'crown' };

/** His hands are in the lion's own paws: four fat toes and a thumb, soft pads under them, claws that come out when they are spread. */
const PAWS: Record<string, Shape> = (() => {
  const palm: P2[] = [[-9, -17], [2, -20.5], [10, -12], [11.5, 0], [10, 11], [2, 19], [-10, 16.5]], F = (len: number, fan: number, w = 1): Shape['F'] => [[14.6, 11.5 * len, 0.36 * fan, 8.4 * w], [5, 14.5 * len, 0.12 * fan, 8.9 * w], [-5.4, 14 * len, -0.12 * fan, 8.8 * w], [-14.8, 10.5 * len, -0.36 * fan, 8.1 * w]];
  const paw: Shape = { ...HANDS.loose, out: [21, 9], F: F(1, 1), from: 5, curl: 0.9, bend: 0.2, thin: 0.2, palm, wrist: [13.4, 15, 0.35], thumb: [[-12, 9], [-7, 17], [-1, 22], [7, 22.5]], tw: [7.6, 7], web: 0, shade: [-2.4, -3.4] };
  return { claw: { ...paw, F: F(1.12, 1.5), curl: -0.1, thumb: [[-12, 9], [-9, 18], [-6, 25], [-1, 31]] }, open: { ...paw, F: F(1.16, 1.75), curl: -0.25, thumb: [[-12, 9], [-10, 18], [-8, 25], [-4, 32]] }, loose: paw, fist: { ...paw, out: [20, 7], F: F(0.62, 0.7), curl: 0.3, thumb: [[-10, 10], [0, 17], [9, 15], [16, 8]], over: true } };
})();
/** A paw: the kit's hand in the lion's gold, on it the pads (seen when it is held open towards us), the claws out of the toes' ends. */
function pawArt(S: Shape, w: P2, wr: number, side: 1 | -1, k: number): { back: string; front: string } {
  const h = handArt(S, w, wr, GOLD, side, k), a = wr - S.tilt * side, c = Math.cos(a), s = Math.sin(a), T = (x: number, y: number): P2 => [h.at[0] + (x * c + y * side * s) * k, h.at[1] + (x * s - y * side * c) * k];
  const wide = Math.max(0, Math.min(1, (0.75 - S.curl) / 0.7)) * (S.over ? 0 : 1), on = (i: number, u: number): P2 => { const [y, l, f] = S.F[i], b = f - S.curl * Math.max(0, u - S.bend); return [S.from + l * u * Math.cos(b), y + l * u * Math.sin(b)]; };
  const claws = S.F.map(([, , f, fw], i) => { const [x, y] = on(i, 1), b = f - S.curl * (1 - S.bend), at = (q: number, e: number) => T(x + q * Math.cos(b) - e * Math.sin(b), y + q * Math.sin(b) + e * Math.cos(b)), L = fw * 0.72 + 9 * wide; return curve([at(fw * 0.3, -3.6), at(fw * 0.8, -3.4), at(L, -0.6), at(L + 0.6, 0.9), at(fw * 0.8, 3.4), at(fw * 0.3, 3.6)], true); });
  if (wide < 0.3) return { back: h.back, front: h.front };
  const z = k * Math.min(1, wide * 1.2), pad = (x: number, y: number, rx: number, ry: number, rot: number) => { const [X, Y] = T(x, y); return poly(oval(X, Y, rx * z, ry * z, 28, a + (side < 0 ? rot : -rot))); }, toes = S.F.map(([, , f], i) => { const [x, y] = on(i, 0.86); return pad(x, y, 5.6, 4.7, f); });
  const mid = curve([T(5, 0), T(3, 8.5), T(-4, 11.5), T(-9, 7), T(-8.4, 0), T(-9, -7), T(-4, -11.5), T(3, -8.5)].map(([x, y]) => [x, y] as P2), true);
  return { back: h.back + mass(claws, CLAWS, { dx: -1.6, dy: -1.6 }), front: h.front + mass([mid, ...toes], PADS, { dx: -1.6, dy: -2 }) };
}
const CLAWS: Tone = { c: '#FFF7E6', sh: '#B5606A', op: 0.45, hi: '#FFFFFF', ink: '#4A1420', inkW: 1 }, PADS: Tone = { c: '#E8776A', sh: '#8E2348', op: 0.5, hi: '#FFB7A0', ink: '#7A2038', inkW: 0.8 };
const STANCE: Stance<SuitPose> = { deg: 16, kid: true, pose: {
  still: true, xp: 'happy', post: { hip: 6, chest: -5, hips: -0.1, shoulders: 0.14 },
  arms: [{ s: [-43, 86, 0], e: [-94, 122, 22], h: [-137, 122, 58], hand: 'rest' }, { s: [43, 84, 0], e: [101, 88, 14], h: [124, 14, 48], hand: 'rest' }],
  legs: [[[-20, 144, 0], [-50, 167, 16], [-44, 199, 6]], [[20, 144, 0], [52, 164, 14], [54, 199, -6]]], feet: [{ yaw: 24 }, { yaw: 44 }],
  head: { turn: -8, tilt: -6, gaze: [0, 0] },
} };
const TAIL: P3[] = [[4, 136, -34], [48, 150, -44], [98, 150, -48], [144, 134, -48], [176, 104, -46], [186, 66, -44], [204, 34, -42]];

/** When what happens. */
const O = 3.1, LOOP = 9.2, W = { left: 0.62, tall: 0.96, tok: 1.08, tok2: 1.24, up: 1.38, knock: 1.92, knock2: 2.1, bloom: 2.24, raa: 2.62, in1: O + 0.5, one: O + 0.98, yawn: O + 1.6, huh: O + 2.0, smack: O + 2.62, in2: O + 2.84, two: O + 3.28, bored: O + 3.56, more: O + 3.74, out: O + 4.32, wind: O + 4.98, big: O + 5.62, land: O + 6.12, calm: O + 6.24, peek: O + 7.62, rest: O + 8.36 };

// ---------- the mane
/** One lock: which ring it is in, which way it points (degrees, clockwise from the right), where it grows from on the hood's edge, how long and how wide it is. */
interface Lock { id: string; ring: number; deg: number; out: number; len: number; w: number }
const RINGS = [{ n: 11, to: 160, w: 35, z: -26, tone: DARK }, { n: 10, to: 132, w: 32, z: -14, tone: RUST }, { n: 9, to: 106, w: 28, z: -4, tone: FLAME }];
const MID: P3 = [0, -18, 0], way = (deg: number): P2 => [Math.cos(deg * RAD), Math.sin(deg * RAD)], any = (i: number) => { const q = Math.sin(i * 127.1) * 43758.5; return q - Math.floor(q); };
/** How far out the hood's edge is that way, and the ring: a little more above, less below, where the boy is. */
const edge = (deg: number) => { const [c, s] = way(deg); return 1 / Math.hypot(c / 66, s / (s < 0 ? 94 : 88)); }, reach = (deg: number) => { const s = Math.sin(deg * RAD); /* (the whole mane blows up and back, to the right) */ return (s > 0 ? 1 - 0.31 * s ** 1.6 : 1 + 0.1 * -s) * (1.02 + 0.17 * Math.cos((deg + 38) * RAD)); };
const LOCKS: Lock[] = RINGS.flatMap(({ n, to, w }, ring) => Array.from({ length: n }, (_, i): Lock => { const deg = -90 + (360 * (i + (ring === 1 ? 0.5 : 0))) / n + 4 * (any(i + ring * 31) - 0.5), out = edge(deg) * 0.9; return { id: `m${ring}x${i}`, ring, deg, out, len: Math.max(24, to * reach(deg) * (0.92 + 0.17 * any(i * 3 + ring * 7)) - out), w: w * (0.95 + 0.1 * any(i * 5 + ring)) }; }));
/** The tail as a stem: which way each of its links lies (degrees, clockwise from the right), from when, in how long. */
const STEM: [number, number, number[]][] = [
  [-1, 0.01, [-90, -90, -90, -90, -90, -90]], [0.3, 0.2, [-94, -98, -92, -70, -28, 4]], [W.left, 0.16, [-86, -82, -88, -112, -154, -184]], [W.tall, 0.1, [-88, -86, -88, -92, -96, -92]], [W.tok - 0.08, 0.08, [-100, -128, -168, -204, -238, -262]], [W.tok + 0.03, 0.06, [-96, -118, -152, -184, -214, -236]], [W.tok2 - 0.06, 0.06, [-100, -128, -168, -204, -238, -262]],
  [W.up + 0.02, 0.16, [10, -30, -70, -80, -60, -40]], [W.knock - 0.16, 0.1, [4, -36, -66, -84, -50, 0]], [W.knock - 0.05, 0.06, [6, -40, -84, -112, -140, -160]], [W.knock + 0.03, 0.06, [4, -36, -70, -92, -90, -80]], [W.knock2 - 0.05, 0.06, [6, -40, -84, -112, -140, -160]], [W.knock2 + 0.04, 0.1, [6, -30, -60, -76, -60, -30]],
];
/** Where a lock grows from, in the picture. */
const root = (F: Frame, { deg, out }: Lock): V3 => { const [m] = F.inHead(MID), [c, s] = way(deg); return [m[0] + c * out, m[1] + s * out, 0]; };
/** Its picture: a flame of hair. Full near its root, drawn out to a point that swings down on its own side, a smaller point under it; a light on its back, two hairs drawn into it. */
function lockArt(F: Frame, q: Lock, over: boolean): string {
  const o = root(F, q), [c, s] = way(q.deg), fall = Math.tanh(c * 2.4 + 0.45), at = (x: number, y: number): P2 => [o[0] + c * x - s * y, o[1] + s * x + c * y], L = q.len, [M] = F.inHead(MID), f = fall < 0 ? -1 : 1;
  const P = soften([at(-20, 0), at(0, -L * 0.05 * fall), at(L * 0.36, -L * 0.1 * fall), at(L * 0.7, L * 0.02 * fall), at(L * 1.02, L * 0.32 * fall)], Math.max(4, Math.round(L / 6))), m = P.length - 1, W = P.map((_, i) => { const u = i / m; return Math.max(0.5, q.w * (u < 0.42 ? 0.84 + 0.16 * Math.sin(((u / 0.42) * Math.PI) / 2) : Math.max(0, 1 - ((u - 0.42) / 0.58) ** 1.65) ** 0.95)); }), D = rope(P, W);
  const G = soften([at(L * 0.12, q.w * 0.3 * f), at(L * 0.42, q.w * 0.5 * f), at(L * 0.68, q.w * 0.86 * f), at(L * 0.82, q.w * 1.36 * f)], 10), g = G.length - 1, E = rope(G, G.map((_, i) => Math.max(0.5, q.w * 0.5 * Math.max(0, 1 - (i / g) ** 1.8) ** 0.85))), T = RINGS[q.ring].tone, next = RINGS[q.ring + 1];
  const along = (k: number, a: number, b: number, w: number) => leaf(P.slice(Math.round(m * a), Math.round(m * b) + 1).map((p, i, Q): P2 => { const [x0, y0] = Q[Math.max(0, i - 1)], [x1, y1] = Q[Math.min(Q.length - 1, i + 1)], l = Math.hypot(x1 - x0, y1 - y0) || 1, e = k * q.w * (1 - (i / (Q.length - 1)) * 0.75); return [p[0] - ((y1 - y0) / l) * e, p[1] + ((x1 - x0) / l) * e]; }), w, true);
  /** One strand: it runs with the lock from its root towards its points, in its own lane (as parts of the lock's half width), never down its middle like a leaf's vein. */
  const strand = (lane: number[], a: number, b: number, w: number) => { const Q = P.slice(Math.round(m * a), Math.round(m * b) + 1), n = Q.length - 1; return fill(leaf(Q.map((p, i): P2 => { const [x0, y0] = Q[Math.max(0, i - 1)], [x1, y1] = Q[Math.min(n, i + 1)], l = Math.hypot(x1 - x0, y1 - y0) || 1, t = (i / n) * 3, j = Math.min(2, Math.floor(t)), e = f * q.w * (lane[j] + (lane[j + 1] - lane[j]) * (t - j)); return [p[0] - ((y1 - y0) / l) * e, p[1] + ((x1 - x0) / l) * e]; }), w, true), T.ink!, ' fill-opacity=".7"'); };
  // (folded over the bud its light still comes from the same side)
  const up = (over ? -1 : 1) * (c * 0.7 + s * 0.7 > 0 ? 1 : 1), hair = strand([0.3, 0.42, 0.62, 0.8], 0.16, 0.7, 1.9) + strand([-0.3, -0.34, -0.3, -0.16], 0.1, 0.62, 1.6) + strand([-0.02, 0.02, 0.12, 0.2], 0.58, 0.95, 1.4), shine = fill(along(-0.55 * f * up, 0.42, 0.8, 3.4), T.hi!, ' fill-opacity=".85"');
  if (over) { const d = -10 * (c + s); return mass([D, E], T, { dx: -7 - d * c, dy: -7 - d * s, hi: 0, marks: hair }); }
  const under = poly(Array.from({ length: 72 }, (_, i): P2 => { const a = i * 5, r = next ? next.to * reach(a) * 0.95 : edge(a) + 7, [x, y] = way(a); return [M[0] + x * r + 6, M[1] + y * r + 9]; }));
  return mass([D, E], T, { dx: -8, dy: -9, hi: 2, cast: [under], marks: hair, shine });
}
/** How a place of its picture goes: with its root, or later, with its tip. */
const alongLock = (F: Frame, q: Lock) => { const o = root(F, q), [c, s] = way(q.deg); return (p: V3): Weights => { const u = soft((((p[0] - o[0]) * c + (p[1] - o[1]) * s) / q.len - 0.12) / 0.62); return [[q.id, 1 - u], [`${q.id}t`, u]]; }; };

// ---------- the scene
const CROUCH: Pose = { py: 22, tall: 0.86, press: 0.03, hh: 13, hp: -4, roll: 0, bend: 0 };
const beats: Move[] = [
  // ---- a golden stem with a russet bud: it is only his tail (it grows by `press`, in `play`)
  { at: 0.001, in: 0.01, feel: 'soft', to: { py: 62, life: 0, lid: 1, hidden: 1, ears: -1, a0: 118, u0: 18, b0: 70, f0: 14, a1: 62, u1: 18, b1: 110, f1: 14 } },
  { at: W.up, in: 0.02, feel: 'snap', to: { ...CROUCH, hidden: 0 } },
  { at: W.knock - 0.02, in: 0.07, feel: 'snap', to: { roll: -5, hr: -5, px: -3 } }, { at: W.knock + 0.07, in: 0.1, feel: 'soft', to: { roll: 0, hr: 0, px: 0 } },
  { at: W.knock2 - 0.02, in: 0.07, feel: 'snap', to: { roll: -7, hr: -6, px: -4 } }, { at: W.knock2 + 0.07, in: 0.12, feel: 'soft', to: { roll: 0, hr: 0, px: 0, py: 26, tall: 0.82, press: 0.05 } },
  { at: W.bloom - 0.02, in: 0.02, feel: 'soft', to: { a0: 165, u0: 24, b0: 262, f0: 20, a1: 12, u1: 24, b1: 284, f1: 20 } },
  { at: W.bloom + 0.08, in: 0.3, feel: 'pop', to: { py: -8, tall: 1.1, press: -0.04, hh: -5, hp: 9, bend: -3, bend2: -3, hr: 0, up: 0, s0: -4, s1: -4, ears: 1 } },
  { at: W.raa, in: 0.14, feel: 'pop', to: { py: 6, tall: 0.96, press: 0.02, hh: 3, hp: -4, bend: 3, bend2: 3, a0: 172, u0: 41, b0: 266, f0: 53, a1: 6, u1: 53, b1: 280, f1: 40, w0: 0, w1: 0, lid: 0.55, ears: 0 } },
  { at: O - 0.26, in: 0.26, feel: 'soft', to: 'rest' },
  // ---- he fills himself with air: back on his right leg, the other foot already up
  ...step(1, W.in1 + 0.04, -4, { in: 0.3, y: 15, flat: 30 }), { at: W.in1, in: 0.34, feel: 'soft', to: { px: -20, py: 1, roll: -13, bend: -5, bend2: -6, tall: 1.07, press: -0.02, hr: -5, hp: 9, hh: -5, s0: -7, s1: -7, a0: 188, u0: 46, b0: 262, f0: 50, a1: -8, u1: 46, b1: 280, f1: 50, pull: 0.34, tail: -1 }, lag: { a0: 0.05, a1: 0.05, b0: 0.09, b1: 0.09, pull: 0.06 } },
  // ---- one: a stamp, and all his claws
  { at: W.one - 0.03, in: 0.09, feel: 'soft', to: { x1: 14, y1: 0, heel1: 0 } }, { at: W.one, in: 0.11, feel: 'snap', to: { px: 18, py: 13, roll: 10, bend: 8, bend2: 6, tall: 0.93, press: 0.03, hr: 7, hp: -5, hh: 4, s0: -2, s1: -2, a0: 164, u0: 46, b0: 232, f0: 50, a1: 14, u1: 50, b1: 312, f1: 50, pull: -0.1, tail: 1.2 }, lag: { b0: 0.03, b1: 0.05, pull: 0.05 } },
  // ---- the lion yawns
  { at: W.yawn, in: 0.4, feel: 'soft', to: { lid: 1, jaw: 1, crown: 17, ears: -0.9, brow: -0.8 }, lag: { jaw: 0.08, crown: 0.05 } },
  { at: W.huh, in: 0.24, feel: 'soft', to: { px: 5, py: 4, roll: 3, bend: 1, bend2: 0, tall: 1.01, press: 0, hr: -7, hp: 9, hh: 0, s0: 0, s1: 0, a0: 142, u0: 44, b0: 190, f0: 42, w0: 14, a1: 34, u1: 44, b1: 352, f1: 42, w1: -14, pull: 0, tail: 0 }, lag: { a0: 0.05, a1: 0.08, b0: 0.08, b1: 0.12 } },
  { at: W.smack - 0.12, in: 0.2, feel: 'soft', to: { jaw: 0, crown: -2, ears: -0.2, brow: 0, lid: 0.86 } }, { at: W.smack + 0.1, in: 0.08, feel: 'soft', to: { jaw: 0.3 } }, { at: W.smack + 0.19, in: 0.09, feel: 'soft', to: { jaw: 0, crown: 0 } },
  // ---- harder: he winds himself up small
  ...step(0, W.in2 - 0.02, 14, { in: 0.2, lift: 15, strike: 4 }), { at: W.in2, in: 0.26, feel: 'soft', to: { px: 8, py: 19, roll: 5, bend: 9, bend2: 9, tall: 0.87, press: 0.05, hr: 6, hp: -9, hh: 8, s0: -5, s1: -5, a0: 134, u0: 44, b0: 326, f0: 26, w0: 0, a1: 46, u1: 44, b1: 214, f1: 26, w1: 0, pull: 0.42, tail: 0.4 } },
  // ---- two: both feet, everything he has
  ...step(0, W.two - 0.05, -20, { in: 0.16, lift: 20, strike: 8 }), ...step(1, W.two + 0.1, 18, { in: 0.16, lift: 18, strike: 8 }), { at: W.two, in: 0.13, feel: 'pop', to: { px: -15, py: 11, roll: -9, bend: -6, bend2: -5, tall: 1.02, press: 0, hr: -5, hp: 8, hh: -2, s0: -8, s1: -8, a0: 174, u0: 57, b0: 254, f0: 53, a1: -22, u1: 52, b1: 290, f1: 53, pull: -0.12, tail: 1.6 }, lag: { b0: 0.03, b1: 0.04, pull: 0.05 } },
  { at: W.bored, in: 0.3, feel: 'soft', to: { lid: 0.4, brow: -0.6, ears: 0 } },
  { at: W.more, in: 0.14, feel: 'pop', to: { px: 19, py: 14, roll: 11, bend: 7, bend2: 4, tall: 0.96, hr: 8, hp: -2, hh: 2, a0: 184, u0: 52, b0: 216, f0: 53, a1: -4, u1: 52, b1: 324, f1: 53, tail: 1 }, lag: { b0: 0.04, b1: 0.05 } },
  // ---- nothing left; the lion shuts its eyes
  ...step(0, W.out - 0.02, -5, { in: 0.24, lift: 13, strike: 4 }), { at: W.out, in: 0.3, feel: 'soft', to: { px: 3, py: 20, roll: 4, bend: 9, bend2: 11, tall: 0.88, press: 0.05, hr: 8, hp: -11, hh: 9, s0: 6, s1: 6, a0: 152, u0: 46, b0: 132, f0: 40, w0: 0, a1: 28, u1: 46, b1: 408, f1: 40, w1: 0, sag: 0.8, tail: -0.8, lid: 0.9, brow: 0, pull: 0 }, lag: { sag: 0.06, b0: 0.07, b1: 0.1, lid: 0.1 } },
  // ---- then it breathes in. All of the mane goes with it, and he is pulled up on his toes
  { at: W.wind, in: 0.5, feel: 'soft', to: { pull: 0.74, crown: 7, ears: 1, brow: 0.6, lid: 0.12, sag: 0, px: -10, py: -6, roll: -2, bend: -3, bend2: -4, tall: 1.1, press: -0.02, heel0: 26, heel1: 26, hr: -2, hp: 6, hh: -7, s0: -6, s1: -6, a0: 128, u0: 44, b0: 172, f0: 40, a1: 52, u1: 44, b1: 372, f1: 40, tail: 0 }, lag: { ears: 0.06, a0: 0.1, a1: 0.1 } },
  // ---- the one real roar: it throws him off the floor
  { at: W.big, in: 0.07, feel: 'snap', to: { crown: 25, jaw: 1.25, blast: 1, pull: -0.3, brow: 1, lid: 0.4, ears: -1, px: -11, py: 2, roll: -12, bend: -7, bend2: -4, tall: 1.06, hr: -4, hp: 3, hh: 2, s0: -10, s1: -10, a0: 170, u0: 55, b0: 212, f0: 55, a1: -18, u1: 53, b1: 332, f1: 55, tail: 2, x0: -16, x1: 20, heel0: 30, heel1: 30 } },
  // ---- he comes down holding on to it. Everything trembles but the lion
  { at: W.land - 0.02, in: 0.1, feel: 'snap', to: { heel0: 0, heel1: 0, jaw: 0, blast: 0 } }, { at: W.land, in: 0.12, feel: 'pop', to: { px: 10, py: 22, roll: 4, bend: 5, bend2: 7, tall: 0.85, press: 0.06, hr: 4, hp: -2, hh: 9, s0: -9, s1: -9, a0: 184, u0: 52, b0: 282, f0: 46, w0: 0, a1: -4, u1: 52, b1: 258, f1: 46, w1: 0, pull: 0.1, sag: 0.35, tail: 2.6 }, lag: { pull: 0.12, sag: 0.16 } },
  { at: W.calm, in: 0.26, feel: 'soft', to: { crown: 0, brow: 0.3, ears: 0.3, lid: 0.36 } }, { at: W.calm + 0.7, in: 0.4, feel: 'soft', to: { lid: 0.62, ears: 0, brow: 0, sag: 0.1, pull: 0 } },
  // ---- was that you?
  ...step(0, W.peek, -4, { in: 0.26, lift: 13, strike: 4 }), { at: W.peek - 0.04, in: 0.32, feel: 'soft', to: { px: -14, py: 8, roll: -5, bend: 0, bend2: -2, tall: 0.99, press: 0, hr: -9, hp: 10, hh: 0, s0: -3, s1: -3, a0: 158, u0: 48, b0: 262, f0: 44, a1: 22, u1: 48, b1: 278, f1: 44, tail: 0, sag: 0 }, lag: { a0: 0.06, a1: 0.12 } },
  ...step(1, W.rest - 0.02, 0, { in: 0.24, lift: 14, flat: 24 }), { at: W.rest - 0.02, in: 0.2, feel: 'soft', to: { x0: 0 } },
  { at: W.rest, in: 0.3, feel: 'pop', to: 'rest', near: true },
];

/** What his paws do; the second one a little later. */
const claws = (d: number): Track<HandName> => [[0, 'claw'], [W.huh + 0.06 + d, 'loose'], [W.in2, 'fist'], [W.two - 0.02, 'claw'], [W.out + 0.06, 'loose'], [W.big - 0.02, 'open'], [W.land, 'loose'], [W.rest, 'claw']];

/** The body and legs as one simple shape: how the light goes round them (one soft edge down his side, never a band across his hips). */
const LIGHT = new Lathe([[50, 22, 20], [64, 34, 31], [86, 43, 41], [112, 51, 50], [136, 58, 52], [170, 66, 54], [230, 70, 54]]);
/** A lion's foot: three fat toes, each with a claw, a round heel; his leg (`fur`, the same fur without its line) runs out into it. */
function pawFoot(k: Kit, i: 0 | 1, fur: string): string {
  const v = k.F.view, q = k.F.pose.feet![i], yaw = (i ? 1 : -1) * q.yaw, P = footAt(k.F.pose.legs[i][2], yaw, k.F.stance.ball ?? 17, q.heel);
  const egg = (x: number, y: number, z: number, r: P3, turn = 0) => ({ d: new Egg(P(x, y, z), r, 0, yaw + turn).outline(v), z: v.z(P(x, y, z)) }), heel = egg(0, 199, -7, [20, 15, 17]);
  // (a claw is always seen whole: its root at the toe's front, never thinner than a claw)
  const claw = (x: number, z: number, turn: number) => { const c = Math.cos(turn * RAD), s = Math.sin(turn * RAD), at = (e: number, y: number, f: number) => v.at(P(x + e * c + f * s, y, z - e * s + f * c)), [rx, ry] = at(0, 203.4, 15.5), [tx, ty] = at(0, 212.4, 22), w = Math.max(2.7, Math.abs(at(4, 204, 15)[0] - rx)); return curve([[rx - w, ry + 0.6], [rx, ry - 1.8], [rx + w, ry + 0.6], [(rx + tx) / 2 + w * 0.62, (ry + ty) / 2 + 1], [tx, ty], [(rx + tx) / 2 - w * 0.62, (ry + ty) / 2 + 1]], true); };
  const toes = ([[-16.5, 17, -14], [16.5, 17, 14], [0, 22, 0]] as const).map(([x, z, turn]) => ({ ...egg(x, 202, z, [12.8, 12, 17], turn), claw: claw(x, z, turn) })).sort((p, r) => p.z - r.z), [ax, ay] = v.at(P(0, 184, 1)), id = nid();
  return mass([heel.d], GOLD, { dx: -5, dy: -6, hi: 0 }) + toes.map((t, j) => mass([t.d], GOLD, { dx: -4, dy: -6, hi: 2.6, cast: toes.slice(j + 1).map((o) => shift(o.d, 5, 2)) }) + mass([t.claw], CLAWS, { dx: -1.4, dy: -1.6 })).join('')
    + `<radialGradient id="${id}g"><stop offset=".8" stop-color="#fff"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient><mask id="${id}"><ellipse cx="${ax}" cy="${ay}" rx="20" ry="13.5" fill="url(#${id}g)"/></mask><g mask="url(#${id})">${fur}</g>`;
}
/** The end of his tail: a flame like the locks of his mane. */
function tuftArt(v: View, tip: P3[]): string {
  const P = soften(tip.map((p) => v.at(p)), 12), n = P.length - 1, off = (k: number, a: number, b: number, w: number) => leaf(P.slice(Math.round(n * a), Math.round(n * b)).map((p, i, Q): P2 => { const [x0, y0] = Q[Math.max(0, i - 1)], [x1, y1] = Q[Math.min(Q.length - 1, i + 1)], l = Math.hypot(x1 - x0, y1 - y0) || 1; return [p[0] - ((y1 - y0) / l) * k, p[1] + ((x1 - x0) / l) * k]; }), w, true);
  return mass([rope(P, P.map((_, i) => { const t = i / n; return Math.max(0.15, 25 * (0.24 + 0.76 * Math.sin((Math.min(1, t * 2) * Math.PI) / 2) ** 1.4) * (1 - t ** 2.6)); }))], DARK, { dx: -7, dy: -6, marks: fill(off(-6, 0.04, 0.62, 1.6), DARK.ink!, ' fill-opacity=".7"') + fill(off(7, 0.1, 0.8, 1.7), DARK.ink!, ' fill-opacity=".7"'), shine: fill(off(-12, 0.3, 0.7, 3.2), DARK.hi!, ' fill-opacity=".85"') });
}
/** A bone turned in the picture about its own joint. */
const turn = (q: Now, k: string, on: string, deg: number) => { const H = q.P[on]; q.P[k] = mat(mul(H, turned(deg)), place(H, q.F.rests[on], q.F.own[k].at)); };

export const lion2: Costume = {
  id: 'lion2', who: { body: 2, skin: 2, hair: 1, head: 4, headC: 2, beard: 0 }, stance: STANCE, heads: [0], swaps: [],
  chains(F) {
    const B = (...p: P3[]) => F.body(...p).map(flat), H = (...p: P3[]) => F.inHead(...p).map(flat);
    return { tail: { on: 'pelvis', s: { pts: B(...TAIL), firm: [26, 14], keep: 0.55, most: 0.5 } }, fore: { on: 'crown', s: { pts: H([0, -116, 6], [2, -112, 34], [4, -98, 52]), firm: [64, 46], keep: 0.35, most: 0.16 } } };
  },
  own(F) {
    const h = (p: P3) => flat(F.inHead(p)[0]), a = (on: string, at: V3) => ({ on, at });
    return {
      crown: a('head', h([0, -44, 0])), jaw: a('head', h([0, 58, 20])), ear0: a('crown', h([-46, -92, -4])), ear1: a('crown', h([46, -92, -4])), brow0: a('crown', h([-27, -98, 48])), brow1: a('crown', h([27, -98, 48])),
      ...Object.fromEntries(LOCKS.flatMap((q) => { const o = root(F, q), [c, s] = way(q.deg), k = q.len * 0.42; return [[q.id, a('head', o)], [`${q.id}t`, a('head', [o[0] + c * k, o[1] + s * k, 0])]]; })),
    };
  },
  body(f, F, k) {
    const v = F.view, legs = F.pose.legs, near = F.near, far = F.far, W3: [number, number, number] = [22, 20.5, 19], TT = round(LIGHT, v, 0.34);
    const sleeve = (i: 0 | 1, o: { name?: string; from?: number; when?: Art['when'] } = {}): Piece[] => [...inkArm(k, i, W3, GOLD, { ...o, name: `${o.name ?? 'arm'}ink${i}` }), k.arm(i, W3, GOLD, { ...o, band: [2.8, 13] }), ...cuffLine(k, i, 15, GOLD, { name: `${o.name ?? ''}end${i}`, when: o.when })];
    // (his body parts into his two legs: one picture, one line round it; each leg runs thin into its foot, so no corner of it shows however low he goes, and holds to the same bones)
    const Y = (y: number) => 52 + (y - 52) * F.k, limb = (q: V3[], less = 0) => tube([[q[0][0] * 0.5, q[0][1] - 20, q[0][2]], [q[0][0] * 1.12, q[0][1] - 1, q[0][2] + 2], q[1], [q[2][0], q[2][1] - 17, q[2][2]], [q[2][0], q[2][1] + 1, q[2][2] + 3]], [15, 27, 26.5, 20.5, 10].map((w) => w - less), v, 14), shins = legs.map((q) => limb(q));
    // (short fat legs go like stockings: hung from his hips, held at the ankle, only pushed out by the knee; they stay round however low he goes)
    const into = (i: 0 | 1, p: V3, toes = false): Weights => { const u = toes ? soft((p[1] - Y(182)) / 14) : 0; return [...F.bag(i, 0.26, 6)(p).map(([b, w]): [string, number] => [b, w * (1 - u)]), ...(toes ? F.foot(i)(p) : []).map(([b, w]): [string, number] => [b, w * u])]; };
    const mid = (F.hip[0][0] + F.hip[1][0]) / 2, split = (p: V3): Weights => { const u = soft((p[0] - mid) / 16 + 0.5), hold = 0.1 + 0.9 * soft((Math.abs(p[0] - mid) - 4) / 26), g = hold + (1 - hold) * soft((p[1] - Y(160)) / 22), part = (q: Weights, k: number) => q.map(([n, w]): [string, number] => [n, w * k]); return [...part(F.trunk(p[1]), 1 - g), ...part(into(0, p), (1 - u) * g), ...part(into(1, p), u * g)]; };
    const foot = (i: 0 | 1): Art => ({ ...k.foot(i, pawFoot(k, i, hide(BARE, legs.map((q) => limb(q, 1.4))))), on: (p) => into(i, p, true) }), BARE: Tone = { ...GOLD, ink: undefined };
    const haunch = legs.map((q, i) => { const d = i ? 1 : -1, [x, y, z] = q[0]; return fill(leaf(soften([v.at([x - d * 7, y + 20, z + 25]), v.at([x + d * 3, y + 10, z + 28]), v.at([x + d * 14, y + 6, z + 26])], 8), 3, true), GOLD.ink!); }).join('');
    const hide = (tone: Tone, parts: string[]) => mass([TORSO.outline(v), new Egg([0, 151, 3], [30, 15, 22]).outline(v), ...parts], tone, { ...lit(TT, 'coat', GOLD, { k: 0.7 }), marks: tone.ink ? haunch : '', over: fill(belly, CREAM.c), cast: [headShade(f, v, F.pose, 2, 2)], dusk: WARM });
    const belly = TORSO.patch(Array.from({ length: 156 }, (_, i): P2 => { const u = (i / 156) * 2 * Math.PI; const e = 1 + 0.05 * Math.max(0, -Math.cos(u)) * (1 - Math.abs(Math.sin(u * 3.5))); return [Math.sin(u) * 41 * e, 116 - Math.cos(u) * 41 * e]; }), v), cuff = (i: 0 | 1) => woolCuff(k, i, CREAM, { c: 23, open: openTo(k, i), long: 14, down: 5, tip: 9 });
    const mane = (ring: number, front: boolean): Art[] => LOCKS.filter((q) => q.ring === ring).map((q) => ({ name: `${q.id}${front ? 'f' : ''}`, svg: lockArt(F, q, front), on: alongLock(F, q), cell: 19, placed: true, when: { by: `o${q.id}`, is: front ? 0 : 1 } })), on = (q: Piece[]): Piece[] => q.map((x) => (typeof x === 'string' || x.when ? x : { ...x, when: { by: 'there', is: 1 } } as Piece));
    const T = TAIL, tip: P3[] = [[T[5][0] - 7, T[5][1] + 19, T[5][2]], [T[5][0] + 2, T[5][1] - 4, T[5][2]], [T[6][0] - 4, T[6][1], T[6][2]], [T[6][0] + 16, T[6][1] - 24, T[6][2]]];
    return [
      ...k.floor({ rx: 92 }), k.hang('tail', mass([tube([...T.slice(0, 6), [187, 60, -44]], [9.6, 9, 8.4, 8, 7.6, 7.2, 6.6], v, 10)], GOLD, { dx: -3, dy: -4 }) + tuftArt(v, tip), { cell: 6, when: { by: 'stem', is: 1 } }),
      
      ...on([{ name: 'body', svg: hide(GOLD, shins), deep: deepLathe(TORSO, v), on: split, morph: [k.breath(0.04)], cell: 5 }, foot(far), foot(near)]),
      ...mane(0, false), ...mane(1, false), ...([0, 1] as const).flatMap((i) => sleeve(i, { when: { by: 'arms', is: 1 } })), ...mane(2, false), HEAD, ...mane(2, true), ...mane(1, true), ...mane(0, true),
      ...([0, 1] as const).flatMap((i): Piece[] => [...sleeve(i, { name: 'over', from: 1.05, when: { by: 'arms', is: 1 } }), ...k.hand(i, { shapes: PAWS, art: (s, w, wr, sd) => pawArt(s, w, wr, sd, 1.16 * F.k) }).map((x) => ({ ...x, when: { ...x.when!, and: { by: 'arms', is: 1 } } })), { ...(cuff(i) as Art), when: { by: 'arms', is: 1 } }]),
    ];
  },
  head(f, v, k, s) {
    const at = v.at.bind(v), z = (p: P3) => v.z(p), up = (p: V3): Weights => { const a = soft((-12 - p[1]) / 22); return [['head', 1 - a], ['crown', a]]; };
    const pads = [-1, 1].map((d) => new Egg([d * 16.5, -45, 64], [21.5, 16, 18.5], 0, d * 14).outline(v)), nose = new Egg([0, -62, 77], [17, 11.5, 10], 14), bridge = new Egg([0, -78, 50], [19, 27, 24], 24), J = new Egg([0, 68, 38], [25, 13, 17], -10);
    const ear = (i: number): Art => { const d = i ? 1 : -1, e = new Egg([d * 51, -105, -4], [23, 22.5, 11], 0, d * 16), n = new Egg([d * 50, -102, 5], [13.5, 14, 5], 0, d * 16); return { name: `ear${i}`, svg: mass([e.outline(v)], GOLD, { dx: -4, dy: -4, inner: fill(n.outline(v), '#C65A3A') + inside(n.outline(v), fill(shift(n.outline(v), 5, 9), '#E07A52') + [[-6, 9, 12], [0, 12, 15], [6, 9, 12]].map(([x, h, l]) => fill(leaf(soften([v.at([d * 50 + x, -84, 9]), v.at([d * 50 + x * 1.25, -84 - h, 10]), v.at([d * 50 + x * 1.7, -84 - l - 5, 9])], 6), 4.4, true), CREAM.c)).join('')) }), on: `ear${i}`, deep: () => z([d * 47, 0, -4]), cell: 12 }; };
    const brow = (i: number): Art => { const d = i ? 1 : -1; return { name: `brow${i}`, svg: mass([lock(v, [[d * 9, -93, 58], [d * 20, -101, 54], [d * 33, -103, 46], [d * 45, -97, 34]], 6.6)], RUST, { dx: -2, dy: -2 }), on: `brow${i}`, deep: () => z([d * 28, 0, 52]), cell: 12 }; };
    const fang = (d: number) => { const [x, y] = at([d * 19, -35, 66]); return mass([curve([[x - 7, y - 4], [x + 7, y - 4], [x + 2.4, y + 10], [x, y + 14], [x - 2.4, y + 10]], true)], CLAWS, { dx: -2, dy: 0 }); };
    const dots = [-1, 1].flatMap((d) => [[13, -47], [21, -44], [18, -51]].map(([x, y]) => fill(poly(oval(...(at([d * x, y, 78]) as P2), 1.7, 1.7, 14)), '#C98A5A'))).join(''), split = line(curve([at([0, -54, 82]), at([0, -47, 81]), at([0, -42, 79])]), INK, 2.6);
    const [well, face, hood] = HOOD.pieces(f, v, { cast: [shift(pads.join(''), 3, 10), shift(bridge.outline(v), 6, 4)], rimCast: [shift(pads.join(''), 3, 12)], paint: { ...lit(round(SHELL, v, 0.36), 'coat', GOLD, { k: 0.42 }) }, rimPaint: { dx: -5, dy: -6 } });
    const eyes = [0, 1].flatMap((i) => hoodEye(EYE, i as 0 | 1, v, k, s));
    const flame = (pts: P3[], w: number) => { const P = soften(pts.map(at), 10), n = P.length - 1; return { d: rope(P, P.map((_, i) => { const u = i / n; return Math.max(0.4, w * Math.min(1, (u / 0.34) ** 0.7) * Math.max(0, 1 - Math.max(0, (u - 0.4) / 0.6) ** 1.6)); })), hair: [[-0.34, 0.08, 0.62], [0.3, 0.16, 0.86]].map(([lane, a, b]) => leaf(P.slice(Math.round(n * a), Math.round(n * b)).map(([x, y]): P2 => [x + lane * w, y]), 1.4, true)).join('') }; };
    const tuft = [flame([[-2, -128, -6], [-14, -127, 18], [-24, -112, 40], [-25, -98, 52]], 11), flame([[2, -128, -6], [16, -128, 16], [28, -116, 36], [33, -101, 46]], 11.5), flame([[0, -134, -4], [3, -132, 26], [2, -112, 50], [8, -88, 61]], 13.5)];
    return ([
      { ...(well as Art), svg: HOOD.well(v) + fill(shift(HOOD.roll(v), 0, -20), '#8E3A2A'), on: up }, face, { ...(hood as Art), on: up }, ear(0), ear(1),
      { name: 'bridge', svg: mass([bridge.outline(v)], { ...GOLD, c: '#FFC766' }, { dx: -4, dy: -5 }), deep: deepEgg([0, -78, 50], [19, 27, 24], v), on: 'crown', cell: 9 }, ...eyes,
      { name: 'fangs', svg: fang(-1) + fang(1), deep: () => z([0, -35, 66]), on: 'crown', cell: 14 },
      { name: 'pads', svg: mass(pads, CREAM, { dx: -4, dy: -4 }) + dots + split + mass([nose.outline(v)], NOSE, { dx: -4, dy: -5, shine: fill(poly(oval(...(at([-5, -66, 86]) as P2), 5, 2.6, 20, -0.3)), '#FFD3D6', ' fill-opacity=".9"') }), deep: deepEgg([0, -50, 62], [36, 22, 22], v), on: 'crown', cell: 9 },
      brow(0), brow(1), k.hang('fore', tuft.map((q, i) => mass([q.d], RUST, { dx: -4, dy: -4, cast: tuft.slice(i + 1).map((o) => shift(o.d, 4, 3)), marks: fill(q.hair, RUST.ink!, ' fill-opacity=".7"') })).join(''), { deep: () => z([0, 0, 44]) }),
      { name: 'jaw', svg: mass([lock(v, [[-7, 72, 46], [-9, 84, 48], [-4, 96, 50]], 8), lock(v, [[6, 73, 46], [9, 86, 48], [12, 98, 50]], 8.6)], RUST, { dx: -3, dy: -3, cast: [shift(J.outline(v), 1, 5)] }) + mass([J.outline(v)], CREAM, { dx: -4, dy: -5 }), deep: deepEgg([0, 68, 38], [25, 20, 17], v), on: 'jaw', cell: 9 },
    ] as Piece[]).map((x) => (typeof x === 'string' || x.when ? x : { ...x, when: { by: 'there', is: 1 } } as Piece));
  },
  play: {
    open: O, loop: LOOP, base: { px: -7, py: 6, roll: -7, bend: 5, bend2: 4, hr: 5, heel1: 24, crown: 0, ears: 0, brow: 0, lid: 0.55, jaw: 0, pull: 0, blast: 0, sag: 0, tail: 0, hidden: 0 }, beats, lag: { crown: 0.02, ears: 0.04, tail: 0.05 }, breaths: 3, pins: [undefined, undefined],
    faces: {
      asleep: { xp: 'happy', gaze: [0, 0], act: { mouth: 'smile', lids: { l: [0.85, 0.85], r: [0.85, 0.85], arch: 0.9, shut: true } } }, brave: { xp: 'happy', gaze: [0, 0], act: { mouth: 'grit', lids: { l: [0.1, 0.03], r: [0.1, 0.03] } } },
      fill: { xp: 'think', gaze: [0, -0.5], act: { mouth: 'blow', lids: { l: [0.22, 0.12], r: [0.22, 0.12] } } }, one: { xp: 'excited', gaze: [0, 0], act: { mouth: 'cheer', lids: { l: [0.24, 0.06], r: [0.24, 0.06], arch: -0.1 } } },
      up: { xp: 'happy', gaze: [0.2, -0.98], act: { mouth: 'flat' } }, hold: { xp: 'happy', gaze: [0, 0], act: { mouth: 'grit', lids: { l: [0.7, 0.66], r: [0.7, 0.66], arch: -0.45, shut: true } } }, two: { xp: 'excited', gaze: [0, 0], act: { mouth: 'gasp', lids: { l: [0.34, 0.08], r: [0.34, 0.08], arch: -0.15 }, low: [0.25, 0.25] } },
      out: { xp: 'think', gaze: [0, 0.6], act: { mouth: 'part', lids: { l: [0.5, 0.42], r: [0.5, 0.42] } } }, what: { xp: 'wow', gaze: [-0.9, -0.1], act: { mouth: 'flat' } }, what2: { xp: 'wow', gaze: [0.9, -0.1], act: { mouth: 'worry' } }, oh: { xp: 'wow', gaze: [0, -0.98], act: { mouth: 'worry' } },
      fright: { xp: 'wow', gaze: [0, 0], act: { mouth: 'gasp' } }, shake: { xp: 'wow', gaze: [0, 0], act: { mouth: 'wobble' } }, you: { xp: 'happy', gaze: [0.2, -0.98], act: { mouth: 'worry' } }, ha: { xp: 'wow', gaze: [0.6, 0], act: { mouth: 'flat' } },
    },
    mood: [[0, 'asleep'], [W.raa - 0.06, 'brave/shut'], [W.raa, 'brave'], [W.in1 + 0.06, 'fill'], [W.one - 0.04, 'one'], [W.yawn + 0.3, 'one/shut'], [W.yawn + 0.36, 'up'], [W.huh + 0.4, 'up/shut'], [W.huh + 0.46, 'up'], [W.in2 - 0.02, 'hold'], [W.two - 0.03, 'two'], [W.out - 0.02, 'out/shut'], [W.out + 0.06, 'out'], [W.wind + 0.16, 'what'], [W.wind + 0.36, 'what2'], [W.wind + 0.52, 'oh'], [W.big, 'fright'], [W.land + 0.1, 'shake'], [W.land + 0.62, 'shake/shut'], [W.land + 0.68, 'shake'], [W.land + 0.8, 'shake/shut'], [W.land + 0.86, 'shake'], [W.peek, 'you/shut'], [W.peek + 0.06, 'you'], [W.peek + 0.5, 'ha/shut'], [W.peek + 0.56, 'ha'], [W.rest - 0.06, 'brave/shut'], [W.rest + 0.02, 'brave']],
    hands: [claws(0), claws(0.04)],
    play({ t, C, beats }) {
      // ---- the stem grows out of the floor, the bud springs out of it
      const jump = (at: number, k: number, d: number, f: number) => (t < at ? 0 : k * Math.exp(-d * (t - at)) * Math.cos(f * (t - at)));
      if (t < W.up) C.press = Math.min(0.985, 1 - soft((t + 0.02) / 0.2) + jump(0.2, -0.2, 9, 20) + 0.42 * soft((t - W.up + 0.09) / 0.09)); else if (t < W.bloom) C.press += t < W.up + 0.02 ? 0.42 : jump(W.up + 0.02, 0.7, 13, 21);
      const each = (k: number, h = 0) => Math.sin(((t * 2 * Math.PI) / LOOP) * k + h), over = (a: number, b: number, i = 0.08) => soft((t - a) / i) * (1 - soft((t - b) / i));
      // ---- full to the brim; every roar of his shakes him, not the mane; his shoulders pant; after the fright he trembles
      const full = over(W.in1 + 0.28, W.one - 0.05) + over(W.in2 + 0.16, W.two - 0.04); C.px += full * each(148) * 0.8; C.hr += full * each(148) * 0.7; C.s0 += full * each(148); C.s1 -= full * each(148);
      const cry = over(W.one, W.yawn + 0.16) * 0.7 + over(W.two, W.out - 0.06); C.hr += cry * each(129) * 1.1; C.b0 += cry * each(92) * 3; C.b1 += cry * each(92, 2) * 3; C.hh += cry * each(110) * 0.8;
      const pant = over(W.out + 0.1, W.wind + 0.05, 0.12); C.s0 -= pant * 4 * (1 + each(23)); C.s1 -= pant * 4 * (1 + each(23)); C.hh += pant * 1.6 * each(23, 0.6);
      const fear = over(W.land + 0.1, W.peek - 0.1, 0.14) * (1 - 0.6 * soft((t - W.land) / 1.3)); C.px += fear * each(166) * 1.5; C.hr += fear * each(166, 1) * 1.4; C.s0 += fear * each(166, 2) * 1.4; C.s1 += fear * each(166, 3) * 1.4; C.press += fear * each(83) * 0.006;
      { const u = (t - W.big - 0.02) / (W.land - W.big - 0.02); if (u > 0 && u < 1) C.up += 46 * 4 * u * (1 - u) * (1 + 0.25 * (0.5 - u)); } const land = beats(W.land + 0.02, 0.5, 0.2); C.press += land * 0.05; C.py += land * 5;
      const r = C.blast, s = (k: number, h = 0) => Math.sin(((t * 2 * Math.PI) / LOOP) * k + h); C.px += r * s(112) * 1.8; C.roll += r * s(88, 1) * 1.4; C.hr += r * s(112, 2) * 2; C.hh += r * s(96, 1) * 1.6; C.b0 += r * s(80) * 7; C.b1 += r * s(80, 2) * 7; C.a0 += r * s(80, 1) * 3; C.a1 += r * s(80, 3) * 3; C.wide += r * (0.35 + 0.25 * s(104)); C.go -= 14 * (soft((t - W.big) / 0.4) - soft((t - W.land - 0.05) / 0.4)) * (t > O ? 1 : 0);

    },
    will(q) {
      const { t, P, F, C, K, now } = q, R = F.rests, H = P.head, tail = F.chains.tail.s.pts, last: [number, number, number[]] = [W.bloom + 0.1, 0.3, []], go = (n: number, h = 0) => Math.sin(((t * 2 * Math.PI) / LOOP) * n + h);
      for (let i = 1; i < tail.length; i++) { const r = Math.atan2(tail[i][1] - tail[i - 1][1], tail[i][0] - tail[i - 1][0]) / RAD, to = t < O ? [...STEM, last].reduce((a, [at, inn, L]) => a + ((L[i - 1] ?? r) - a) * soft((t - at - i * 0.012) / inn), r) : r; K.tail.bend[i] = [(to - r) * RAD + (t > O ? 1 : 0) * (-C.tail * 0.1 * i + 0.1 * go(5, -i * 0.7) * (i / 3) + C.blast * 0.25 * go(90, -i)), 0]; }
      // ---- the lion on his head: its brow and nose go back and up when it roars, its jaw drops
      P.crown = mat(mul(H, turned(0, 0, C.crown)), add(place(H, R.head, R.crown), [0, -0.55 * Math.max(0, C.crown), 0])); P.jaw = mat(mul(H, turned(0, 0, -C.jaw * 14)), place(H, R.head, add(R.jaw, [0, C.jaw * 9, 0])));
      const tw = Math.max(0, q.beats(O + 0.25, 1.5, 0.14)) + Math.max(0, q.beats(W.smack + 0.3, 1.5, 0.14));
      ([0, 1] as const).forEach((i) => { const d = i ? 1 : -1; turn(q, `ear${i}`, 'crown', d * (C.ears < 0 ? -C.ears * 34 : -C.ears * 10) + (i ? 0 : -tw * 16)); const b = add(R[`brow${i}`], [0, C.brow * 6, 0]); P[`brow${i}`] = mat(mul(P.crown, turned(-d * C.brow * 13)), place(P.crown, R.crown, b)); });
      for (let i = 1; i < 3; i++) K.fore.bend[i] = [C.blast * 0.2 * go(100, -i), C.blast * 0.25];
      // ---- the mane: each ring hangs on behind the head on a spring of its own, the longest last
      const back = trailing(K, now, [H[9], H[10], Math.atan2(H[3], H[0]) / RAD], RINGS.map((_, j) => 15 + j * 4)), lean = Math.atan2(H[3], H[0]) / RAD;
      for (const l of LOCKS) {
        const o = R[l.id], j = l.ring, c = way(l.deg)[0], side = Math.tanh(c * 3), from = W.bloom + j * 0.085 + ((((l.deg + 90) % 360) + 360) % 360) / 4500, open = (x: number) => { const u = (t - x) / 0.3; return u <= 0 ? -1 : u < 1 ? Math.cos(Math.PI * (1 - soft(u))) : 1 + 0.22 * Math.exp(-(t - x - 0.3) * 8) * Math.sin((t - x - 0.3) * 19); };
        let a = t < O ? open(from) : 1, b = t < O ? open(from + 0.06) : 1; const pull = Math.cos(C.pull * (1.45 + 0.1 * j)), wave = C.blast * 0.17, snore = 0.022 * go(3, -j * 0.8);
        if (a > 0.9) { a = a * pull + snore + wave * (0.75 + 0.8 * go(56, j * 1.3)) - (C.pull < 0 ? C.pull * 0.8 : 0); b = b * Math.cos(C.pull * (1.6 + 0.1 * j)) + snore * 1.4 + wave * (1 + 1.1 * go(56, j * 1.3 - 1.2)) - (C.pull < 0 ? C.pull : 0); }
        // (never seen on its edge: past that it is already on its other side)
        const turnedOver = (x: number) => (x < 0 ? -1 : 1) * Math.max(0.36, Math.abs(x)); a = turnedOver(a); b = turnedOver(b);
        const [x, y, r] = back[j], sway = 1.3 * go(3, l.deg * 0.02 - j) + C.blast * 4 * go(72, l.deg * 1.7), g = lean + C.sag * side * 17 + sway + r * 0.35, h = g + C.sag * side * 21 + sway + r * 0.9, wide = 1 + 0.12 * Math.sqrt(Math.max(0, 1 - Math.min(1, a * a))), T = place(P[l.id] = mat(folded(l.deg, a, wide, g), place(H, R.head, [o[0], o[1], 0])), o, R[`${l.id}t`]);
        P[`${l.id}t`] = mat(folded(l.deg, b, wide, h), add(T, [x * 0.8, y * 0.8, 0])); q.p[`o${l.id}`] = C.hidden > 0.5 ? 2 : a * 0.42 + b * 0.58 < 0 ? 0 : 1;
      }
    },
    own(q) { const { p, t, C } = q; p.there = C.hidden > 0.5 ? 0 : 1; p.stem = C.press < 0.8 ? 1 : -1; p.arms = t > W.raa ? 1 : 0; if (!p.arms) p.hand0 = p.hand1 = -1; if (!p.there) p.head = p.mood = -1; watch(q, [[0, 1], [W.bored - 0.02, 2], [W.out, 1], [W.wind + 0.3, 2], [W.calm, 2], [W.calm + 1.1, 1]], [W.bored + 0.02, W.bored + 0.5, W.calm + 0.04, W.calm + 0.62], C.lid); },
  },
  film: { bg: 'A6DDB0', at: [4, -28], high: 640 },
};
