// The Kurdish man, round two: the host. Two great bells of trouser, a sash wound round and round him, a turban as broad as his
// shoulders, and a brass tray of tea held up on his fingertips.
// Its shape in plain black: a disc in the air with two glasses on it, an arm thrown out to you, two bells below.
// His feeling: whoever comes in is the guest he has been waiting for. The joke: he will do anything for you with that tray
// up there, and not a drop is spilled.
import { Egg, Lathe, View, curve, fill, inside, leaf, line, mass, oval, poly, shift, soften, type P2, type P3, type Tone } from '../../costume3d';
import { headShade, type Fig } from '../common';
import { HEAD, deepEgg, deepLathe, type Art, type Costume, type Kit, type Move, type Now, type Piece, type Pose } from '../kit/build';
import { Frame, flat, grown, mix, soft, turned, type Stance, type SuitPose } from '../kit/frame';
import { HANDS, handArt, type Shape } from '../kit/hand';
import { bareDeep, bareFace, clothCuff, footAt, n2 as n } from '../kit/parts';
import { cuffLine, elbowFolds, inkArm, lit, turned as round } from '../kit/stuff';
import { mat, place, type V3 } from '../../rig/skeleton';
import { reach } from '../kit/real';
import { onFloor, step } from '../kit/steps';

import { BLUE, CHEST, CREAM, END as LOOSE, FELT, KNOT, RED, RIBBON, RLONG, RN, SASH, SHAPES, SKIN, carrying, jacket, looseEnd, sash, sashEnd, shoe, sparrow, sugarArt, teaArt, trayArt, trousers, vest, wound } from './kurdish2';

const STANCE: Stance<SuitPose> = { deg: 24, pose: {
  still: true, xp: 'happy', post: { hip: -15, chest: 9, hips: 0.14, shoulders: -0.2 },
  arms: [{ s: [-48, 80, 0], e: [-114, 68, 4], h: [-131, -12, 4] }, { s: [48, 86, 0], e: [98, 112, 10], h: [143, 90, 40] }],
  legs: [[[-24, 138, 2], [-34, 168, 8], [-34, 199, 4]], [[24, 138, 0], [48, 166, 10], [66, 199, 12]]], feet: [{ yaw: -8 }, { yaw: 34 }],
  head: { turn: -6, tilt: 8, y: -1, gaze: [0.35, 0.1] },
} };
const HOLD: V3 = [-131, -3, 30], SLOT = [-29, 27], CUP = -4, BIRD: V3 = [HOLD[0] - 46, HOLD[1] - 7, 30], at2 = (q: V3, x: number, y: number): V3 => [q[0] + x, q[1] + y, q[2]];

/** Its moments; the opening's come before `O`. */
const O = 3.05, LOOP = 12.4, SPIN = 8, T = { in: 0.32, stop: 1.4, hail: 1.76, look: 2.02, drop: 2.34, cup0: 2.47, cup1: 2.58, bird: O + 0.45, land: O + 1.02, see: O + 1.44, left: O + 2.24, hop: O + 2.42, right: O + 3.14, again: O + 3.94, off: O + 4.28, catch: O + 5.12, phew: O + 6.3, peck: O + 6.5, met: O + 7.1, laugh: O + 8.4, go: O + 9.4, toss: O + 10.54, back: O + 11.12, home: O + 11.34 };
/** The scarf's loose end hangs from beside his ear, so it is seen from both sides (as in the first drawing from where he stands). */
const END = LOOSE.map(([x, y, z]): P3 => [x + z * Math.tan((STANCE.deg * Math.PI) / 180), y, 0]);
/** (it comes from well inside the winding, so that no turn or swing shows where it begins) */
const ROOT: P3 = [END[0][0] - 27, END[0][1] - 17, 0];
const FRAME = new Frame(STANCE, [0], []), BODY0: Pose = { px: 0, py: 0, roll: 0, bend: 0, bend2: 0, tall: 1, press: 0, twist: 0, hr: 0, hy: 0, hp: 0, hx: 0, hh: 0, s0: 0, s1: 0 };
/** All of him in one pose: the trunk, the hand under the tray, the other. */
const pose = (body: Pose, h0: [number, number, number?], h1: [number, number, number?]): Pose => reach(FRAME, { ...BODY0, ...body } as Record<string, number>, [{ at: [h0[0], h0[1]], z: h0[2] ?? 14 }, { at: [h1[0], h1[1]], z: h1[2] ?? 14 }]);
/** At ease (his arms are the stance's): all of him over one leg, the other out on its heel. */
const HOST: Pose = { px: -12, py: -16, tall: 1.08, roll: -10, bend: -5, bend2: -3, hr: 10, hp: 4, x0: -4, x1: 14, heel1: -26 };
const beats: Move[] = [
  // (the opening: he stops in a long slide; down, and up on his toes, there he is; and there comes the tray)
  { at: 1.3, in: 0.06, feel: 'soft', to: { ...pose({ px: -24, py: 22, tall: 0.95, press: 0.04, roll: -20, bend: -8, bend2: -3, hr: 6, hp: 2, hh: 3 }, [-132, 10], [132, 30]), x0: -34, x1: 40, heel1: -22, puff: 0.6 } },
  { at: T.hail - 0.22, in: 0.18, feel: 'soft', to: { ...pose({ px: 0, py: 40, tall: 0.84, press: 0.08, roll: 2, bend: 6, bend2: 5, hr: -2, hp: -8, hh: 9 }, [-110, 96], [112, 96]), x0: -14, x1: 10, heel1: 0 } },
  { at: T.hail, in: 0.2, feel: 'pop', to: { ...pose({ px: 0, py: -38, tall: 1.18, press: -0.04, roll: 2, bend: -5, bend2: -5, hr: 3, hp: 14, hh: -6 }, [-128, -32], [128, -28]), x0: 4, x1: -14, heel0: 46, heel1: 46, puff: 0.9 } },
  { at: T.look, in: 0.18, feel: 'soft', to: { ...pose({ px: -22, py: -6, tall: 1.06, roll: -14, bend: -7, bend2: -4, hy: -30, hr: -2, hp: 15 }, [-122, -22], [128, 56]), x0: -12, heel0: 0, x1: 24, heel1: 24, puff: 0.2 } },
  { at: T.drop, in: 0.09, feel: 'snap', to: { ...pose({ px: -20, py: 34, tall: 0.86, press: 0.08, roll: -12, bend: 3, bend2: 2, hy: -26, hr: -2, hp: 2, hh: 9 }, [-124, 40], [130, 62]), x0: -22, x1: 26, heel1: -12, tt: -8, dip: 5 }, lag: { hp: 0.04, hh: 0.04, a1: 0.04, b1: 0.06 } },
  { at: T.cup0, in: 0.1, feel: 'pop', to: { tt: 6, dip: 3, py: 38 } }, { at: T.cup1, in: 0.1, feel: 'pop', to: { tt: -3, dip: 5, py: 36 } }, { at: T.cup1 + 0.12, in: 0.26, feel: 'pop', to: 'rest', lag: { a1: 0.04, b1: 0.08 } },
  // ---- he is waiting for somebody: his foot cannot keep still
  ...[0.12, 0.42].flatMap((d): Move[] => [{ at: O + d, in: 0.1, feel: 'soft', to: { heel1: -2 } }, { at: O + d + 0.12, in: 0.12, feel: 'pop', to: { heel1: -26 } }]),
  // ---- a guest: it sits down on the edge. He is still smiling at the door
  { at: T.land, in: 0.14, feel: 'pop', to: { ...pose({ px: -17, py: -9, tall: 1.04, roll: -14, bend: -4, bend2: -3, hr: 13, hp: 3 }, [-120, 6], [146, 88, 30]), tt: -11, dip: 4 } }, { at: T.land + 0.12, in: 0.5, feel: 'soft', to: { sl: -13, tt: -15 } },
  { at: T.see, in: 0.16, feel: 'snap', to: { ...pose({ px: 10, py: -30, tall: 1.16, press: -0.03, roll: 8, bend: -4, bend2: -3, hy: -34, hr: -14, hp: 8, hh: -5, s1: -6 }, [-134, 34], [126, 34, 10]), x0: 8, heel0: 40, x1: -8, heel1: 34 }, lag: { a1: 0.03, b1: 0.05 } },
  // ---- the tray goes first, his arm with it; then he runs under it, too far; and the same way back, too far
  { at: T.left - 0.24, in: 0.2, feel: 'soft', to: { ...pose({ px: 12, py: -24, tall: 1.14, press: -0.02, roll: 5, bend: -7, bend2: -5, hy: -34, hr: -14, hp: 6, hh: -4 }, [-156, 36], [122, 22, 10]), tt: -25, sl: -17, dip: 5 } }, ...step(0, T.left, -62, { in: 0.24, lift: 26 }),
  { at: T.left, in: 0.24, feel: 'pop', to: { ...pose({ px: -40, py: 22, tall: 0.95, press: 0.02, roll: -22, bend: -8, bend2: 2, hy: -28, hr: 12, hp: 8 }, [-120, -6], [156, 84, 10]), x1: 44, heel1: -20 }, lag: { hr: 0.05, hp: 0.05, a1: 0.05, b1: 0.09 } }, { at: T.left + 0.1, in: 0.2, feel: 'pop', to: { tt: 17, dip: 0 } }, { at: T.left + 0.2, in: 0.36, feel: 'soft', to: { sl: 14 } },
  { at: T.right - 0.24, in: 0.2, feel: 'soft', to: { ...pose({ px: -42, py: 14, tall: 1, roll: -17, bend: -2, bend2: 6, hy: -20, hr: 3, hp: 14 }, [-126, -30], [136, 60, 10]), tt: 27, sl: 17 } },
  ...step(1, T.right - 0.1, 24, { in: 0.2, lift: 12 }), { at: T.right, in: 0.26, feel: 'pop', to: { ...pose({ px: 50, py: -14, tall: 1.08, roll: 21, bend: 6, bend2: 2, hy: -30, hr: -12, hp: 10 }, [-152, 12], [136, 72, 10]) }, lag: { hr: 0.05, a1: 0.05, b1: 0.09 } }, { at: T.right + 0.06, in: 0.28, feel: 'pop', to: { x0: -70, y0: -76, heel0: -14 } },
  { at: T.right + 0.12, in: 0.2, feel: 'pop', to: { tt: -19 } }, { at: T.right + 0.22, in: 0.36, feel: 'soft', to: { sl: -15 } },
  // ---- one last heave: that was one too many
  { at: T.again, in: 0.16, feel: 'soft', to: { ...pose({ px: 0, py: 40, tall: 0.84, press: 0.08, roll: 0, bend: 6, bend2: 5, hy: -22, hr: 0, hp: -2, hh: 9 }, [-118, 78], [118, 92]), x0: -18, y0: 0, heel0: 0, x1: 12 } },
  { at: T.again + 0.16, in: 0.14, feel: 'pop', to: { ...pose({ px: -4, py: -40, tall: 1.2, press: -0.05, roll: -6, bend: -6, bend2: -5, hy: -14, hr: -6, hp: 15, hh: -6 }, [-106, -34], [126, 58]), x0: 4, x1: -16, heel0: 48, heel1: 48, tt: 24, sl: 17 } },
  // ---- after it: his head first, then the feet, then the hand, low
  { at: T.off + 0.06, in: 0.26, feel: 'soft', to: { hy: 26, hr: 10 } }, ...step(1, T.off + 0.2, 64, { in: 0.36, lift: 34 }),
  { at: T.off + 0.2, in: 0.36, feel: 'soft', to: { ...pose({ px: 30, py: -12, tall: 1.08, roll: 16, bend: 2, bend2: 0, hy: 26, hr: 4, hp: 14 }, [-122, -40], [104, 84]), x0: -30, heel0: 50, tt: 4, sl: 9 } },
  { at: T.catch - 0.2, in: 0.15, feel: 'snap', to: { ...pose({ px: 46, py: 32, tall: 0.93, press: 0.06, roll: 24, bend: 10, bend2: 4, hy: 26, hr: 2, hp: -7, hh: 7 }, [-126, -36], [156, 22, 24]), x0: -66, heel0: 44, x1: 72, tt: 9 }, lag: { a0: 0.03, b0: 0.05, tt: 0.05 } }, { at: T.catch - 0.06, in: 0.34, feel: 'soft', to: { sl: 54 } },
  { at: T.catch + 0.02, in: 0.26, feel: 'pop', to: { py: 20, tall: 0.97, press: 0.03, hp: -4, hh: 3, tt: 0 } },
  // (it is safe. And the other one? Only his head turns)
  { at: T.catch + 0.46, in: 0.24, feel: 'soft', to: { hy: -14, hr: -7, hp: 9 } },
  // ---- all the air goes out of him
  ...step(0, T.phew - 0.06, -8, { in: 0.3, lift: 14 }), ...step(1, T.phew + 0.18, 4, { in: 0.28, lift: 14 }), { at: T.phew, in: 0.36, feel: 'soft', to: { ...pose({ px: 2, py: -8, tall: 1.05, roll: 4, bend: 6, bend2: 9, hy: 4, hr: 9, hp: -9, hh: 10, s0: 8, s1: 8 }, [-114, 60], [120, 88, 20]), tt: 0, dip: 3 } },
  // ---- and who is that?
  { at: T.hop, in: 0.26, feel: 'soft', to: { bx: -30 } },
  { at: T.peck, in: 0.12, feel: 'soft', to: { bhd: 62, bd: 16 } }, { at: T.peck + 0.3, in: 0.12, feel: 'pop', to: { bhd: -6, bd: 0 } }, { at: T.met - 0.2, in: 0.26, feel: 'soft', to: { bx: 22 } }, { at: T.met - 0.24, in: 0.16, feel: 'soft', to: { tt: -9 } }, { at: T.met - 0.2, in: 0.34, feel: 'soft', to: { sl: 0 } }, { at: T.met + 0.02, in: 0.3, feel: 'soft', to: { tt: 0 } },
  { at: T.met - 0.14, in: 0.3, feel: 'soft', to: { ...pose({ px: -22, py: -8, tall: 1.06, roll: -15, bend: -4, bend2: -2, hy: -40, hr: -2, hp: 0, hx: -4 }, [-82, 56], [122, 76, 20]), x0: -14, heel0: 0 } }, { at: T.met - 0.06, in: 0.34, feel: 'soft', to: { x1: 46, y1: -54, heel1: 40 } },
  // (nearer, till they touch; it does not mind)
  { at: T.met + 0.4, in: 0.4, feel: 'drift', to: { hr: -10, hx: -13, hy: -56 } }, { at: T.met + 0.62, in: 0.14, feel: 'soft', to: { bhd: -16 } },
  // ---- so the guest was you
  { at: T.laugh, in: 0.17, feel: 'soft', to: { ...pose({ px: -4, py: 32, tall: 0.88, press: 0.05, roll: -3, bend: 8, bend2: 7, hy: -12, hr: 2, hp: -8, hh: 7 }, [-120, 62], [122, 72, 20]), x0: -16, x1: 12, y1: 0, heel1: 0 } },
  { at: T.laugh + 0.18, in: 0.24, feel: 'pop', to: { ...pose({ px: 36, py: -16, tall: 1.1, press: -0.01, roll: 14, bend: 4, bend2: 4, hy: -10, hr: 8, hp: 13, hh: -3 }, [-134, 24], [126, 48, 20]), x0: -46, y0: -62, heel0: -24, x1: 6 } }, { at: T.laugh + 0.3, in: 0.12, feel: 'pop', to: { bhd: 0 } }, { at: T.laugh + 0.02, in: 0.22, feel: 'soft', to: { bx: -30 } },
  // ---- it is off with its sugar, over his head: he ducks, and up after it
  { at: T.go - 0.12, in: 0.1, feel: 'soft', to: { bhd: 14, bd: 12 } }, { at: T.go, in: 0.1, feel: 'pop', to: { bhd: -10, bd: -24, dip: -7, tt: 9 } }, { at: T.go + 0.12, in: 0.24, feel: 'pop', to: { dip: 0, tt: 0 } },
  { at: T.go - 0.04, in: 0.17, feel: 'soft', to: { ...pose({ px: -2, py: 38, tall: 0.84, press: 0.07, roll: -4, bend: 5, bend2: 4, hy: -24, hr: -2, hp: 10, hh: 10 }, [-122, 56], [122, 74, 20]), x0: -20, y0: 0, heel0: 0, x1: 14 } },
  { at: T.go + 0.26, in: 0.3, feel: 'pop', to: { ...pose({ px: 24, py: -22, tall: 1.14, press: -0.02, roll: 12, bend: -3, bend2: -3, hy: 30, hr: 9, hp: 14, hh: -4 }, [-124, 46], [130, 34, 16]), x0: -38, heel0: 52, x1: 10 } },
  // ---- and yours: up it goes, on purpose this time
  { at: T.toss - 0.24, in: 0.2, feel: 'soft', to: { ...pose({ px: 18, py: 34, tall: 0.86, press: 0.07, roll: 12, bend: 7, bend2: 5, hy: 16, hr: 4, hp: -4, hh: 7 }, [-120, 32], [124, 96, 20]), x0: -16, heel0: 0 } },
  { at: T.toss, in: 0.14, feel: 'pop', to: { ...pose({ px: 2, py: -40, tall: 1.2, press: -0.05, roll: 0, bend: -6, bend2: -5, hy: 6, hr: -2, hp: 16, hh: -6 }, [-124, 26], [112, -30, 16]), x0: 0, x1: -10, heel0: 48, heel1: 48 } },
  ...step(0, T.toss + 0.22, -34, { in: 0.26, lift: 20 }), { at: T.toss + 0.22, in: 0.28, feel: 'soft', to: { ...pose({ px: -26, py: -8, tall: 1.06, roll: -14, bend: -6, bend2: -4, hy: -28, hr: -4, hp: 14 }, [-126, -6], [132, 44, 16]), x1: 28, heel1: 20 } },
  { at: T.back, in: 0.09, feel: 'snap', to: { ...pose({ px: -24, py: 38, tall: 0.84, press: 0.08, roll: -11, bend: 4, bend2: 3, hy: -26, hr: -3, hp: 2, hh: 9 }, [-126, 42], [134, 58]), x1: 34, heel1: -14, dip: 6, tt: 6 }, lag: { hp: 0.04, hh: 0.04, a1: 0.04, b1: 0.06 } },
  ...step(0, T.home + 0.04, -4, { in: 0.24, lift: 13 }), { at: T.home, in: 0.3, feel: 'pop', to: 'rest', lag: { a1: 0.05, b1: 0.09, hy: 0.02, x0: -0.1, y0: -0.1, heel0: -0.1 } },
];
const run = (t: number) => { const u = Math.max(0, Math.min(1, (t - T.in) / (T.stop + 0.2 - T.in))); return -350 * (1 - u) ** 2.1; };
/** The ribbon in the air: he winds himself into it on his way, then its end comes round after him. */
function ribbon(t: number, from: V3): V3[] {
  const u = soft((t - 1.02) / 0.44), all = t < T.in ? Math.max(4, RLONG * soft(t / T.in)) : Math.max(4, (from[0] < -40 ? 300 - from[0] : 340) * (1 - u) ** 1.5), out: V3[] = [], m = 60, S: V3[] = [[from[0], from[1], 0]];
  for (let i = 1; i <= m; i++) { const s = (all * i) / m, a = -4.3 * soft(u * 1.7 - s / 420) + 0.16 * Math.sin(s * 0.021 - t * 17) * Math.min(1, s / 120) * (0.4 + 2.4 * u), q = S[i - 1]; S.push([q[0] + (all / m) * Math.cos(a), q[1] + (all / m) * Math.sin(a) * (1 - 0.3 * u), 0]); }
  for (let j = 0; j < RN; j++) { const s = Math.max(0, all - RLONG * (1 - j / (RN - 1))), x = (s / all) * m, i = Math.min(m - 1, Math.floor(x)), k = x - i; out.push([mix(S[i][0], S[i + 1][0], k), mix(S[i][1], S[i + 1][1], k), 0]); }
  return out;
}
/** Where the tips of hand `i` are, as drawn. */
const tips = (F: Frame, i: 0 | 1): V3 => { const [, e, w] = F.arms[i], a = Math.atan2(w[1] - e[1], w[0] - e[0]); return [w[0] + 60 * Math.cos(a), w[1] + 60 * Math.sin(a), 30]; };

/** The tray on his fingers, what stands on it, what flies off it, and who comes to it. */
/** Where the glass comes down, and his fingertips just in time. */
const MEET: V3 = [274, 162, 0];
/** Two wisps of steam that keep apart. */
const wisps = () => { const c = (P: P2[], w: number) => fill(leaf(soften(P, 9), w, true), '#FFFFFF', ' fill-opacity=".85"'); return c([[-3, 0], [-9, -9], [-2, -19], [-8, -30], [-3, -40]], 4.4) + c([[8, -4], [3.5, -12], [9.5, -20], [6, -28]], 3); };
/** What the air does to each glass's steam, and a shove to its tea: carried from one step to the next. */
const AIR = [0, 1].map(() => ({ t: 0, x: 0, vx: 0, steam: 0, slop: 0, dv: 0 }));
function stir(i: number, t: number, x: number, a: number) {
  const s = AIR[i], d = t - s.t, h = d > 0 && d < 0.1 ? d : 1 / 60, vx = d > 0 && d < 0.1 ? Math.max(-900, Math.min(900, (x - s.x) / h)) : 0, push = (vx - s.vx) / h, W = 14;
  s.steam += (Math.max(-26, Math.min(26, -vx * 0.075)) - s.steam) * Math.min(1, h / 0.13);
  s.dv += (-W * W * (s.slop - Math.max(-0.5, Math.min(0.5, -push * 0.00012))) - 2 * 0.11 * W * s.dv) * h; s.slop = Math.max(-0.55, Math.min(0.55, s.slop + s.dv * h));
  s.t = t; s.x = x; s.vx = vx;
  // (tea lies level however its glass is held)
  return { steam: s.steam, slop: Math.max(-0.5, Math.min(0.5, s.slop - Math.tan((Math.max(-32, Math.min(32, a)) * Math.PI) / 180))) };
}
/** How big the sparrow is beside its drawing. */
const BIG = 1.4;
function serve({ t, C, p, P, F, beats: go }: Now) {
  const R = F.rests, up01 = (a: number, b: number) => Math.min(1, Math.max(0, (t - a) / (b - a))), T0 = place(P.hand0, R.hand0, tips(F, 0)), fallen = (at: number) => { const d = Math.max(0, at - t); return -1500 * d - 900 * d * d; };
  const pos: V3 = [T0[0], T0[1] + C.dip + fallen(T.drop), 0], M = turned(C.tt), on = (x: number, y: number): V3 => { const a = (C.tt * Math.PI) / 180; return [pos[0] + x * Math.cos(a) - y * Math.sin(a), pos[1] + x * Math.sin(a) + y * Math.cos(a), 0]; };
  P.tray = mat(M, pos); p.tr = t > T.drop - 0.26 ? 1 : 0;
  // ---- the glasses
  const palm = place(P.hand1, R.hand1, tips(F, 1)), away = ((w: number) => w * (1.5 - 0.5 * w))(up01(T.off, T.catch)), home = up01(T.toss + 0.06, T.back), held = t >= T.catch && t < T.toss + 0.06;
  [0, 1].forEach((i) => {
    const x = Math.max(-42, Math.min(42, SLOT[i] + C.sl)), late = fallen(i ? T.cup1 : T.cup0) - fallen(T.drop), hop = -Math.abs(go(i ? T.cup1 : T.cup0, 0.5, 0.2)) * 5 - (i ? 0 : Math.max(0, go(T.go, 0.5, 0.32)) * 17), rock = C.sl * 0.55 + go(i ? T.cup1 : T.cup0, 1.5, 0.16) * 5 + go(T.land + 0.02, 2, 0.16) * 4 + go(T.catch, 3, 0.15) * (i ? 5 : 8) + go(T.back + 0.02, 2, 0.16) * 5;
    let q = on(x, CUP + hop), a = C.tt + rock; q = [q[0], q[1] + Math.min(0, late), 0];
    if (i && ((away > 0 && away < 1) || held || (home > 0 && home < 1))) {
      const u = held ? 1 : away > 0 && away < 1 ? away : 1 - home, h = held ? 0 : away > 0 && away < 1 ? 235 : 128, z = away > 0 && away < 1 ? MEET : palm; q = [mix(q[0], z[0], u), mix(q[1], z[1] + CUP, u) - h * 4 * u * (1 - u) * (1 - 0.3 * u), 0]; a = held ? go(T.catch, 3, 0.15) * 4 : (away > 0 && away < 1 ? 1 : -1) * 34 * Math.sin(Math.PI * 2 * Math.min(1, u * 1.02)) + (1 - u) * a;
    }
    P[`tea${i}`] = mat(turned(a), q); const st = t < T.cup1 + 0.1 ? up01(T.cup1, T.cup1 + 0.3) : 1 - Math.max(0, go(i ? T.off - 0.1 : T.see, 0.5, i ? 0.9 : 2.4)) * 0.8 - (i ? Math.max(0, go(T.toss, 0.5, 0.8)) : 0), lean = Math.sin(((t - O) / LOOP) * 2 * Math.PI * 5 + i * 2) * 6, k = (a * Math.PI) / 180;
    P[`steam${i}`] = mat(grown(turned(lean - a * 0.5), 1, 1 + 0.08 * Math.sin(((t - O) / LOOP) * 2 * Math.PI * 7 + i)), [q[0] + 46 * Math.sin(k), q[1] - 46 * Math.cos(k), 0]); p[`steam${i}`] = Math.max(0, Math.min(1, st)); const air = stir(i, t, q[0], a); p[`wind${i}`] = air.steam; p[`slop${i}`] = air.slop;
  });
  // ---- the sparrow
  const come = up01(T.bird, T.land), gone = up01(T.go, T.go + 0.85), hopU = up01(T.hop, T.hop + 0.26), leap = Math.max(hopU < 1 ? hopU : 0, up01(T.met - 0.2, T.met + 0.06) % 1, up01(T.laugh + 0.02, T.laugh + 0.24) % 1), seat = on(C.bx, 6 - 18 * Math.sin(Math.PI * leap)); let q: V3 = seat, a = C.tt * 0.45 + C.bd, fly = 0;
  if (come < 1) { const u = 1 - (1 - come) ** 1.5; q = [mix(-330, seat[0], u), mix(-210, seat[1], u) + 34 * Math.sin(Math.PI * u) * (1 - u) - 14 * Math.sin(Math.PI * u) * u, 0]; a = mix(16, -26, soft((come - 0.5) / 0.4)) * (come < 0.92 ? 1 : (1 - come) / 0.08); fly = 1; }
  if (gone > 0) { q = [seat[0] + 480 * gone ** 1.7, seat[1] - 220 * gone ** 0.72, 0]; a = mix(-30, 4, gone); fly = 1; }
  const seen = come > 0 && gone < 1, flap = Math.sin(t * 2 * Math.PI * 9), nod = (come < 1 || gone > 0 ? 0 : go(T.land + 0.16, 2, 0.17) * 9), sq = go(T.land, 0.5, 0.18) * 0.14;
  P.bird = mat(grown(turned(a), BIG * (1 + Math.max(0, sq)), BIG * (1 - Math.max(0, sq))), q); const b = (k: string, d: number, sx = 1, sy = 1) => { P[k] = mat(grown(turned(a + d), sx * BIG, sy * BIG), place(P.bird, R.bird, R[k])); };
  b('bhead', C.bhd + nod - C.tt * 0.4); b('btail', -Math.max(0, go(T.land, 2, 0.16)) * 16 + (fly ? 8 : 0) - go(T.met + 0.1, 2, 0.12) * 14); b('bnear', flap * 46 + 6); b('bfar', flap * 40 + 14);
  p.fly = seen ? fly : -1; p.brd = seen ? 1 : 0; p.lump = seen && t > T.peck + 0.14 ? 1 : 0; const wink = [T.land + 0.34, T.left + 0.1, T.right + 0.5, T.catch + 0.86, T.peck - 0.2, T.met + 0.3].some((x) => t > x && t < x + 0.08); p.bface = !seen ? -1 : wink || (t > T.laugh + 0.3 && t < T.go - 0.1) ? 1 : t > T.met + 0.06 && t < T.laugh + 0.3 ? 2 : 0;
}

export const kurdish3: Costume = {
  id: 'kurdish3', who: { body: 0, skin: 2, hair: 1, beard: 1 }, stance: STANCE, heads: [-42, 0], swaps: [-19],
  chains(F) {
    const q = SASH.pt(KNOT, 124, 3), hang = (dx: number, len: number, lean: number): V3[] => { const [[x, y]] = F.body(q); return [0, 0.25, 0.5, 0.75, 1].map((t) => [x + dx + lean * t * t, y + 4 + len * t, 0]); };
    return {
      end: { on: 'head', s: { pts: F.inHead(...END), firm: [17, 8.5], keep: 0.34, most: 0.34, weight: 260, broad: true } },
      endA: { on: 'waist', s: { pts: hang(8, 42, 14), firm: [17, 9], keep: 0.32, most: 0.5, weight: 400, broad: true } }, endB: { on: 'waist', s: { pts: hang(-3, 54, 2), firm: [15.5, 8], keep: 0.32, most: 0.5, weight: 400, broad: true } },
      bags: { on: 'pelvis', swing: 'bags', s: { pts: F.body([0, 132, 30], [0, 172, 30]).map(flat), firm: [16, 16], keep: 0.24, most: 0.5, weight: 200 } },
    };
  },
  own: () => ({ tray: { on: 'world', at: HOLD }, tea0: { on: 'world', at: at2(HOLD, SLOT[0], CUP) }, tea1: { on: 'world', at: at2(HOLD, SLOT[1], CUP) }, steam0: { on: 'world', at: at2(HOLD, SLOT[0], CUP - 44) }, steam1: { on: 'world', at: at2(HOLD, SLOT[1], CUP - 44) }, bird: { on: 'world', at: BIRD }, btail: { on: 'world', at: at2(BIRD, -8, -11) }, bhead: { on: 'world', at: at2(BIRD, 3, -22) }, bnear: { on: 'world', at: at2(BIRD, 2, -18) }, bfar: { on: 'world', at: at2(BIRD, 4, -19) } }),
  body(f, F, k) {
    const v = F.view, t = trousers(k), [[kx, ky]] = F.body(SASH.pt(KNOT, 123, 3)), kf = SASH.face(KNOT, 123, v), knot = poly(oval(kx, ky, 14 * (0.5 + 0.5 * kf), 12, 40)), dS = deepLathe(SASH, v), W: [number, number, number] = [23, 20.5, 18];
    const bend = (i: 0 | 1): 1 | -1 => { const [a, e, w] = F.arms[i]; return (e[0] - a[0]) * (w[1] - e[1]) - (e[1] - a[1]) * (w[0] - e[0]) > 0 ? 1 : -1; }, sleeve = (i: 0 | 1, from?: number): Piece[] => [...inkArm(k, i, W, BLUE, { from, name: `ink${i}${from ? 'f' : ''}` }), k.arm(i, W, BLUE, { band: [2.6, 13], from, name: `arm${i}${from ? 'f' : ''}` })], end = (i: 0 | 1): Piece[] => [elbowFolds(k, i, 20, BLUE.ink!, bend(i)), ...cuffLine(k, i, 18, BLUE), clothCuff(k, i, { tone: CREAM, trim: RED.c, w: [16, 20], long: 13, band: { tone: RED, w: 19.4, long: 8 } })];
    const big = (svg: string) => `<g transform="scale(1.18)">${svg}</g>`, put = (svg: string, x = 0, y = 0) => `<g transform="translate(${HOLD[0] + x} ${HOLD[1] + y})">${svg}</g>`, thing = (name: string, on: string, svg: string, x = 0, y = 0): Art => ({ name, svg: put(svg, x, y), on, cell: 40, placed: true });
    const B = (name: string, on: string, svg: string, by?: string, is = 1): Art => ({ name, svg: `<g transform="translate(${BIRD[0]} ${BIRD[1]})">${svg}</g>`, on, cell: 40, placed: true, ...(by ? { when: { by, is } } : {}) });
    const bird: Art[] = [B('bfar', 'bfar', sparrow.open(true), 'fly'), B('btail', 'btail', sparrow.tail(), 'brd'), B('bbody', 'bird', sparrow.body(), 'brd'), B('blump', 'bhead', sparrow.lump(), 'lump'), B('bbeak', 'bhead', sparrow.beak(), 'brd'), ...[0, 1, 2].map((m) => B(`bhead${m}`, 'bhead', sparrow.head(m), 'bface', m)), B('bwing', 'bird', sparrow.wing(), 'fly', 0), B('bnear', 'bnear', sparrow.open(), 'fly')];
    return [
      ...k.floor({ rx: 104 }), k.ribbon('ribbon', RIBBON, { long: RLONG, wide: 40, n: RN, cols: 88, when: { by: 'loose', is: 1 }, always: true }),
      ...k.hand(1, { side: 1, shapes: SHAPES, art: (q, w, wr, side) => carrying(q, w, wr, side, 1.04 * k.F.k) }), ...sleeve(1), ...end(1),
      shoe(k, t.far), t.leg(t.far), t.cuff(t.far), shoe(k, t.near), t.leg(t.near), t.cuff(t.near),
      ...k.hand(0, { side: -1, shapes: SHAPES, art: (q, w, wr, side) => carrying(q, w, wr, side, 1.04 * k.F.k) }), ...sleeve(0), ...end(0),
      { name: 'jacket', svg: jacket(k, f), on: (p) => F.trunk(p[1]), deep: deepLathe(CHEST, v), morph: [k.breath()], cell: 8 },
      k.onArm(0, fill(leaf(soften([[15, -26], [20, -4], [18, 26]], 8), 6, true), BLUE.sh, ' fill-opacity=".55"'), [6, -26, 22, 52], { name: 'cast0' }), { name: 'vest', svg: vest(k, f), on: (p) => F.trunk(p[1]), deep: deepLathe(FELT, v), morph: [k.breath()], cell: 8 },
      { name: 'sash', svg: sash(k), on: (p) => F.trunk(p[1]), deep: dS, morph: [k.breath(0.02)], cell: 9 },
      ...(k.still ? [] : [k.hang('endA', sashEnd([[kx + 8, ky + 4], [kx + 22, ky + 46]], [6, 14])), k.hang('endB', sashEnd([[kx - 3, ky + 4], [kx - 1, ky + 58]], [6, 14.6]))]),
      { name: 'knot', svg: kf > 0 ? mass([knot], RED, { dx: -5, dy: -5, cast: [poly(oval(kx + 4, ky + 1, 2.6, 8.4, 20, 24))], marks: line(poly(soften([[kx - 6, ky - 9], [kx + 1, ky - 1], [kx - 1, ky + 9]], 6), false), RED.ink!, 1.6) }) : undefined, on: (p) => F.trunk(p[1]), deep: dS, cell: 20 },
      HEAD,
      ...(k.still ? [] : [
        { ...thing('tray', 'tray', trayArt()), when: { by: 'tr', is: 1 } },
        ...[0, 1].flatMap((i): Art[] => [{ ...thing(`tea${i}`, `tea${i}`, big(teaArt()), SLOT[i], CUP), cell: 4, morph: [{ by: `slop${i}`, d: (_, x, y) => { const h = HOLD[1] + CUP - y, u = x - HOLD[0] - SLOT[i]; return [0, u * soft((12.5 - Math.abs(u)) / 3) * soft((40 - h) / 4) * soft((h - 16) / 16), 0]; } }] }, { ...thing(`steam${i}`, `steam${i}`, wisps(), SLOT[i], CUP - 46), fade: `steam${i}`, cell: 5, morph: [{ by: `wind${i}`, d: (_, _x, y) => { const h = Math.max(0, HOLD[1] + CUP - 46 - y) / 40; return [h ** 1.5, 0.22 * h * h, 0]; } }] }]),
        ...bird, { ...thing('sugar', 'tray', sugarArt(), 7, 3), when: { by: 'tr', is: 1 } },
      ]),
    ];
  },
  head(f, v, k) {
    const q = wound(v), shade = `<g opacity=".3" transform="translate(3 9)">${q.edge}</g>`, P = [ROOT, ...END].map((p) => v.at(p));
    return [
      ...(k.still ? [] : [k.hang('end', looseEnd(P, [13, 21]), { cell: 6 })]),
      { name: 'face', svg: (s) => bareFace(f, v, s, shade), deep: bareDeep(v), on: 'head', cell: 9 },
      { name: 'turban', svg: q.back, deep: deepEgg([0, -60, -2], [68, 52, 65], v), on: 'head', cell: 12 },
    ];
  },
  spin: { n: SPIN, face: 'joy', hands: ['open', 'open'], pose: { arms: [{ s: [-42, 84, 0], e: [-92, 66, 6], h: [-138, 32, 8] }, { s: [42, 84, 0], e: [92, 66, 6], h: [138, 32, 8] }], legs: [[[-20, 138, 0], [-28, 168, 8], [-30, 199, 8]], [[20, 138, 0], [28, 168, 6], [28, 199, -2]]] } },
  play: {
    open: O, loop: LOOP, base: { ...HOST, puff: 0, tt: 0, dip: 0, sl: 0, bx: -45, bhd: 0, bd: 0 }, beats, lag: { tt: 0, dip: 0, sl: 0, bx: 0, bhd: 0, bd: 0, puff: 0.03 }, breaths: 4,
    faces: {
      warm: { xp: 'excited', gaze: [0.3, 0.05], act: { mouth: 'cheer' } }, joy: { xp: 'excited', gaze: [0.05, -0.2], act: { mouth: 'cheer' } }, up: { xp: 'excited', gaze: [-0.5, -0.9], act: { mouth: 'part' } }, laugh: { xp: 'excited', act: { mouth: 'cheer', lids: { l: [0.7, 0.7], r: [0.7, 0.7], arch: -0.35, shut: true } } },
      what: { xp: 'wow', gaze: [-0.8, -0.3], act: { mouth: 'part' } }, oh: { xp: 'wow', gaze: [-0.85, -0.25], act: { mouth: 'oh' } }, grit: { xp: 'wow', gaze: [-0.85, -0.3], act: { mouth: 'grit' } }, fly: { xp: 'wow', gaze: [0.2, -1], act: { mouth: 'oh' } }, got: { xp: 'wow', gaze: [0.8, 0.1], act: { mouth: 'grit' } },
      phew: { xp: 'happy', gaze: [0.1, 0.4], act: { mouth: 'blow', lids: { l: [0.7, 0.7], r: [0.7, 0.7], arch: 0.2, shut: true } } }, out: { xp: 'happy', gaze: [0.2, -0.3], act: { mouth: 'blow' } }, and: { xp: 'wow', gaze: [-1, -0.9], act: { mouth: 'grit' } }, near: { xp: 'happy', gaze: [-1, 0.5], act: { mouth: 'flat' } }, you: { xp: 'happy', gaze: [-0.9, -0.1], act: { mouth: 'flat' } }, fond: { xp: 'happy', gaze: [-0.8, -0.1], act: { mouth: 'part' } }, after: { xp: 'excited', gaze: [0.3, -0.9], act: { mouth: 'part' } },
    },
    mood: [[0, 'joy'], [T.hail - 0.2, 'up'], [T.hail, 'joy'], [T.look, 'up'], [T.drop, 'grit'], [T.cup1 + 0.14, 'warm/half'], [T.cup1 + 0.18, 'warm'], [O, 'warm'], [O + 0.3, 'warm/half'], [O + 0.33, 'warm/shut'], [O + 0.39, 'warm/half'], [O + 0.42, 'warm'], [T.see - 0.05, 'warm/half'], [T.see, 'what'], [T.see + 0.14, 'oh'], [T.left - 0.02, 'grit'], [T.right - 0.2, 'oh'], [T.right + 0.2, 'grit'], [T.again, 'grit'], [T.off, 'fly'], [T.catch - 0.02, 'got'], [T.catch + 0.42, 'got/half'], [T.catch + 0.48, 'and'], [T.phew - 0.06, 'got/half'], [T.phew, 'phew'], [T.phew + 0.2, 'out/half'], [T.phew + 0.25, 'out'], [T.met - 0.16, 'you/half'], [T.met - 0.1, 'you'], [T.met + 0.44, 'you/shut'], [T.met + 0.51, 'near'], [T.met + 0.92, 'near/shut'], [T.met + 0.99, 'near'], [T.laugh, 'fond'], [T.laugh + 0.2, 'laugh'], [T.go - 0.1, 'fond'], [T.go + 0.06, 'after'], [T.toss + 0.2, 'up'], [T.back, 'grit'], [T.home, 'laugh'], [T.home + 0.42, 'warm/half'], [T.home + 0.46, 'warm']],
    hands: [[[0, 'open'], [T.hail - 0.18, 'fist'], [T.hail, 'open'], [T.look, 'tray']], [[0, 'open'], [T.hail - 0.18, 'fist'], [T.hail, 'open'], [T.cup1 + 0.1, 'flat'], [T.see, 'open'], [T.off + 0.2, 'tray'], [T.toss + 0.12, 'open'], [T.home + 0.06, 'flat']]],
    play({ t, C, beats: go }) {
      C.go = run(t); if (t < T.stop) C.up += 5 + 4 * Math.sin(t * 24);
      const shake = go(T.laugh + 0.44, 2.5, 0.17); C.hh += shake * 2; C.py += shake * 1.6; C.s0 += shake * 2; C.s1 += shake * 2; C.dip += shake * 1.5; C.tt += Math.sin(((t - O) / LOOP) * 2 * Math.PI * 6) * 0.7;
    },
    // (its end falls outside his ear, not behind it, when his head goes over)
    will({ C, K }) { const e = K.end.bend, o = Math.max(0, C.hr + C.roll) / 24 + Math.max(0, -C.hy - 14) / 60; for (let i = 1; i < 5; i++) e[i] = [-o * 0.16, 0]; },
    own(q) {
      const { t, C, p, L, K, F } = q; if (t < 1.47) { K.endA.reset(); K.endB.reset(); }
      onFloor(q, 'endA', 1, 7); onFloor(q, 'endB', 1, 7);
      p.puff = C.puff; p.loose = t < 1.46 ? 1 : 0; const u = (t - T.in) / (T.stop - T.in); p.spin = u >= 0 && u < 1 ? Math.floor((1 - (1 - u) ** 1.5) * SPIN * 3) % SPIN : -1;
      L.ribbon = ribbon(Math.min(t, 1.46), [F.waist[0] + C.go, F.waist[1] - 3 - C.up, 0]); serve(q);
    },
  },
  film: { bg: 'FFDC7A', at: [-12, 3], high: 690 },
};
