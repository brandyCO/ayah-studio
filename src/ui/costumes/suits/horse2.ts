// The Arabian horse. Its arched neck stands over her, small fine head on top, mane and tail like water. She comes in at a
// gallop, slides, rears up. She has the finest mane in the world and throws it back to show it: over the top it goes, and
// down on her own face. She blows at it, twice.
import { Egg, Lathe, View, curve, fill, inside, leaf, line, mass, oval, poly, rope, shift, soften, tube, type P2, type P3, type Tone } from '../../costume3d';
import { GOLD as OLD_GOLD, headShade } from '../common';
import type { V3 } from '../../rig/skeleton';
import type { Weights } from '../../rig/mesh';
import { expR, mat, place } from '../../rig/skeleton';
import { step } from '../kit/steps';
import { HEAD, deepEgg, deepLathe, type Art, type Costume, type Kit, type Move, type Now, type Piece, type Pose } from '../kit/build';
import { D as RAD, add, flat, mul, soft, type Frame, type Stance, type SuitPose } from '../kit/frame';
import { Hood, hoof, hoodEye, legTube, lock, n2, openTo, partly, watch, woolCuff, type EyeSpec } from '../kit/parts';
import { cuffLine, elbowFolds, folds, hairs, inkArm, lit, stitches, strandArt, turned } from '../kit/stuff';

const COAT: Tone = { c: '#C4612F', sh: '#4B1440', op: 0.52, hi: '#F2A062', back: '#A8544A', ink: '#35102A' }, DEEP: Tone = { c: '#6B2A33', sh: '#22081F', op: 0.55, hi: '#A85A58', back: '#7E4152', ink: '#22081F' }, MANE: Tone = { c: '#FFE8BC', sh: '#A65C6E', op: 0.46, hi: '#FFFDF3', back: '#F0BE9C', ink: '#6B3038' };
const TURQ: Tone = { c: '#14B3AD', sh: '#152F78', op: 0.52, hi: '#7FEBD6', back: '#2E8FA8', ink: '#0D1F47' }, HOOF: Tone = { c: '#55304A', sh: '#170A22', op: 0.6, hi: '#B08AA6', back: '#6F4C78', ink: '#1A0A20' }, GOLD: Tone = { ...OLD_GOLD, hi: '#FFE27A', sh: '#8A3A1E', op: 0.6, ink: '#5A2412' }, WARM: P3 = [0.72, 0.56, 0.66], MILK = '#FFF6E2', INK = '#2C1119';
const SKIN: Tone = { c: '#F5B092', sh: '#B4566A', op: 0.55, hi: '#FFD9C2', back: '#EE9C8C', ink: '#6B2A2C' };

const TORSO = new Lathe([[48, 24, 22], [62, 33, 30, 0, 1], [82, 37, 34, 0, 3], [104, 37, 34, 0, 3], [120, 36, 34, 0, 1], [132, 32, 31], [141, 24, 24], [146, 0, 0]]);
const SHELL = new Lathe([[-88, 18, 21, 0, -24], [-84, 28, 32, 0, -23], [-74, 41, 45, 0, -19], [-54, 57, 58, 0, -12], [-22, 68, 68, 0, -4], [18, 67, 63, 0, 1], [42, 58, 53, 0, 4], [58, 47, 43, 0, 5], [66, 38, 35, 0, 4], [69, 22, 19, 0, 4]]);
const HOOD = new Hood({ shell: SHELL, tone: COAT, open: [55.5, 54, 5], rim: [63, 61, 3.5], rimTone: TURQ, lining: '#3E1020', well: '#8E3A2A', dusk: WARM, sh: [22, -9] });
const NECK: P3[] = [[0, -52, -22], [0, -80, -37], [0, -112, -42], [0, -141, -25]], NW = [47, 33, 23, 21];
/** Its head: made at a small size, worn at this one. */
const Q = 1.32, G = ([x, y, z]: P3): P3 => [x * Q, -141 + (y + 128) * Q, -4 + (z + 4) * Q], egg = (o: P3, w: P3, pitch = 0) => new Egg(G(o), w.map((q) => q * Q) as P3, pitch);
const SKULL = egg([0, -133, 8], [23, 23, 27]), JOWL = egg([0, -121, 14], [20, 25, 23]), BRIDGE = egg([0, -118, 48], [13.5, 13, 37], 29), NOSE = egg([0, -99, 77], [14.2, 12.6, 17], 30);
const EYE: EyeSpec = { at: G([14.2, -134, 24]), r: 13.4, dir: [0.7, 0.02, 0.72], w: 11.6, h: 13.2, iris: '#6B3320', ball: COAT, lid: '#C9663F', lit: '#D8744A', ink: INK, open: { glow: '#B5673A', pupil: '#240D12' }, on: 'crown' };

/** The saddle cloth of a horse on a feast day: from the belt to under her knees, all the way round, wide. */
const CLOTH = new Lathe([[84, 39.5, 37], [96, 43, 40.5], [114, 48.5, 45.5], [136, 57, 53], [158, 66.5, 61], [178, 76, 69]]), CORAL: Tone = { c: '#EE5A3E', sh: '#6B1040', op: 0.55, hi: '#FFA98A', back: '#C8525A', ink: '#4A0E2E' };
/** How she stands: chest out, one hoof on its tip, one hand like a hoof held up. */
const STANCE: Stance<SuitPose> = { deg: 40, pose: {
  still: true, xp: 'happy', post: { hip: 5, chest: -5, hips: -0.08, shoulders: 0.08 },
  arms: [{ s: [-33, 78, 0], e: [-86, 97, -16], h: [-84, 44, -46] }, { s: [33, 77, 2], e: [92, 90, 14], h: [47, 116, -6], ang: 3.05, hand: 'hip' }],
  legs: [[[-17, 133, 0], [-21, 165, 8], [-22, 199, -4]], [[17, 133, 0], [22, 162, 18], [23, 197, 10]]], feet: [{ yaw: 20 }, { yaw: 8 }],
  head: { x: 1, turn: -20, tilt: -7, gaze: [0.2, -0.2] },
} };
const TAIL: P3[] = [[0, 124, -28], [0, 112, -54], [0, 108, -84], [0, 120, -114], [0, 146, -130], [0, 176, -130], [0, 202, -116]];
/** The great mane at her side, in four locks of their own length, the hindmost first: where each hangs, how wide it is, how
 *  long after the first one it moves, how far it fans out from it when it is thrown. */
const LOCKS: { at: P3[]; w: number; late: number; fan: number }[] = [
  { at: [[-34, -108, -46], [-60, -84, -50], [-84, -42, -56], [-95, 4, -66], [-95, 44, -76], [-84, 68, -80], [-72, 86, -74]], w: 17, late: 0.1, fan: 17 },
  { at: [[-40, -92, -42], [-60, -66, -42], [-77, -28, -46], [-84, 14, -54], [-84, 56, -58], [-79, 84, -54], [-70, 108, -42]], w: 16, late: 0.055, fan: 7 },
  { at: [[-26, -118, -44], [-46, -96, -40], [-65, -56, -38], [-72, -10, -44], [-71, 34, -46], [-69, 70, -40], [-63, 102, -28]], w: 19, late: 0, fan: 0 },
  { at: [[-20, -128, -40], [-38, -108, -32], [-51, -74, -28], [-57, -34, -30], [-60, 2, -32], [-57, 32, -28], [-50, 58, -18]], w: 14.5, late: 0.03, fan: -9 },
  // (three that come forward from behind the ear and fall in front, over the edge of her hood: two thin, one full)
  { at: [[-24, -144, -32], [-34, -114, -12], [-39, -80, 10], [-38, -48, 26], [-33, -22, 34]], w: 6.5, late: 0.05, fan: -10 },
  { at: [[-22, -150, -30], [-30, -122, -6], [-33, -90, 20], [-30, -58, 42], [-22, -30, 56], [-10, -8, 62]], w: 11.5, late: 0.02, fan: -14 },
  { at: [[-20, -146, -24], [-27, -118, 2], [-28, -92, 26], [-22, -68, 42]], w: 5.5, late: 0.035, fan: -18 },
], LOCK = LOCKS[2].at;

/** A long lock: it leaves the mane thin, fills, ends in a point. */
const strand = (v: View, pts: P3[], w: number) => { const P = soften(pts.map((p) => v.at(p)), 20), m = P.length - 1; return rope(P, P.map((_, i) => { const t = i / m; return Math.max(0.3, w * Math.sin(Math.min(1, 0.06 + t * 2.5) * Math.PI / 2) ** 0.9 * (1 - t ** 2.8)); })); };

/** Where her fingers take hold of it. */
const GRAB: V3 = [...new View(STANCE.deg + STANCE.pose.head!.turn!).at(LOCK[4]), 0];

const tasselOn = (x: number, y: number, w: number, t: Tone, l = 17) => mass([curve([[x - w * 0.5, y - 2], [x + w * 0.5, y - 2], [x + w, y + l * 0.5], [x + w * 1.05, y + l], [x, y + l + 2], [x - w * 1.05, y + l], [x - w, y + l * 0.5]], true)], t, { dx: 2.4, dy: -1 }) + mass([poly(oval(x, y, w * 0.92, w * 0.8, 24))], GOLD, { dx: 1.6, dy: -1.6 });
/** One lock of the tail or the mane: thin where it grows, full, then to a point. */
const plume = (v: View, pts: P3[], w: number, lines = 2, cast?: string[]) => { const P = soften(pts.map((p) => v.at(p)), 16), m = P.length - 1; return strandArt(P, P.map((_, i) => { const t = i / m; return Math.max(0.3, w * (0.42 + 0.58 * Math.sin(Math.min(1, t * 2.3) * Math.PI / 2)) * (1 - t ** 2.6)); }), MANE, { lines, cast }); };
/** A short lock of the forelock: one shape, one shade, one line in it. */
const tuft = (v: View, pts: P3[], w: number) => { const P = soften(pts.map((p) => v.at(p)), 16), m = P.length - 1; return mass([rope(P, P.map((_, i) => { const t = i / m; return Math.max(0.3, w * (0.5 + 0.5 * Math.sin(Math.min(1, t * 2.2) * Math.PI / 2)) * (1 - t ** 2.4)); }))], MANE, { dx: -w * 0.42, dy: -w * 0.2, marks: fill(leaf(P.slice(Math.round(m * 0.38), Math.round(m * 0.8)), 1.9), MANE.ink!, ' fill-opacity=".7"') }); };
/** The feast cloth: calm teal, one wide coral border with pale diamonds between gold lines, its hem in soft waves. */
const HEM = (t: number) => 177 + 2.6 * Math.sin(t * 6 * RAD);
function cloth(f: import('../common').Fig, F: Frame): string {
  const v = F.view, at = -v.deg, T = turned(CLOTH, v, 0.3), row = (y: (t: number) => number) => Array.from({ length: 61 }, (_, i): P2 => [at - 90 + i * 3, y(at - 90 + i * 3)]), strip = (a: (t: number) => number, b: (t: number) => number) => CLOTH.patch([...row(a), ...row(b).reverse()], v), wave = (d: number) => (t: number) => HEM(t) - d;
  let gems = ''; for (let t = -180; t < 180; t += 24) gems += fill(CLOTH.patch(([[0, -7.6], [6.6, 0], [0, 7.6], [-6.6, 0]] as P2[]).map(([x, y]): P2 => [t + x, HEM(t + x) - 14.5 + y]), v), MILK) + fill(CLOTH.patch(([[0, -3], [2.7, 0], [0, 3], [-2.7, 0]] as P2[]).map(([x, y]): P2 => [t + x, HEM(t + x) - 14.5 + y]), v), TURQ.sh);
  const pleats = [[-58, 150], [-30, 122], [8, 136], [40, 118], [66, 146]].map(([t, y]) => CLOTH.fold([[at + t, 178], [at + t * 0.98, (178 + y) / 2], [at + t * 0.93, y]], v, 9));
  return mass([CLOTH.outline(v, 84, 170), strip(() => 160, HEM)], TURQ, { ...lit(T, 'cloth', TURQ), cast: [headShade(f, v, F.pose, 5, 13), ...pleats], dusk: WARM, over: fill(strip(wave(26), wave(3)), CORAL.c) + gems + line(poly(row(wave(26)).map(([t, y]) => v.at(CLOTH.pt(t, y, 1))), false), GOLD.c, 3.6) + line(poly(row(wave(3.4)).map(([t, y]) => v.at(CLOTH.pt(t, y, 1))), false), GOLD.c, 4) });
}
/** Its tassels. */
const fringe = (v: View) => { let out = ''; for (let t = -180; t < 180; t += 20) { const p = CLOTH.pt(t, HEM(t) + 1, 1), q = CLOTH.face(t, 176, v); if (q > 0.12) out += tasselOn(v.x(p), v.at(p)[1], 4.8 * Math.min(1, 0.5 + q), CORAL, 13); } return out; };
const TAILS = (v: View) => { const E = (y: number, z: number): P3 => [0, y, z]; return plume(v, [TAIL[0], TAIL[1], E(102, -82), E(104, -120), E(122, -150), E(152, -162)], 14, 2) + plume(v, [TAIL[0], TAIL[1], E(117, -80), E(134, -102), E(162, -112), E(194, -102)], 13, 2) + plume(v, TAIL, 19, 3); };
const CREST: P3[][] = [[[0, -163, -24], [0, -182, -57], [0, -172, -96], [0, -141, -120], [0, -106, -120]], [[0, -126, -58], [0, -133, -101], [0, -105, -136], [0, -63, -146], [0, -24, -134]], [[0, -78, -66], [0, -68, -108], [0, -30, -138], [0, 14, -140], [0, 50, -122]]];

// ---------- the scene
const O = 2.9, LOOP = 11, W = { stop: 0.72, coil: 1.27, rear: 1.43, down: 2.13, home: 2.33, step: O + 0.7, stroke: O + 1.3, dip: O + 2.1, toss: O + 2.38, land: O + 3.0, foot: O + 3.06, sag: O + 3.3, in1: O + 3.58, puff1: O + 3.76, in2: O + 4.46, puff2: O + 4.88, hope: O + 5.42, plop: O + 6, puff3: O + 6.46, hand: O + 6.98, part: O + 7.12, flick: O + 8.44, rest: O + 9.92 }, HOP = 0.32;
const REAR: Pose = { px: -22, py: -19, roll: -22, bend: -7, bend2: -6, twist: 0, tall: 1.08, press: -0.02, hr: -4, hp: 9, hh: -3, x1: 46, y1: -56, heel1: 26, x0: 0, heel0: 16, a0: 10, u0: 50, b0: 310, f0: 44, w0: 74, a1: -26, u1: 46, b1: -80, f1: 42, w1: 84, s0: -7, s1: -7, crown: -16, ears: 1, tail: 1 };
const TOSS: Pose = { px: 27, py: -17, roll: -15, bend: -12, bend2: -10, twist: -4, tall: 1.08, press: -0.02, hr: -17, hy: 6, hp: 12, hx: -4, hh: -5, s0: -8, s1: -7, a0: 166, u0: 54, b0: 214, f0: 48, w0: -16, a1: -18, u1: 50, b1: -46, f1: 48, w1: -22, x1: 24, y1: 0, heel1: 20, x0: -34, y0: -24, heel0: 40, crown: -16, ears: 0.6, tail: 1, lid: 0.9, life: 0.2 };
const beats: Move[] = [
  // ---- in at a gallop (the bounds are in `play`)
  { at: 0.001, in: 0.01, feel: 'soft', to: { pin1: 0, px: 0, py: 2, roll: 10, bend: 3, bend2: 2, hr: 2, hp: 5, y1: 0, heel1: 0, a0: 58, u0: 46, b0: 358, f0: 42, w0: 46, a1: 38, u1: 40, b1: -24, f1: 40, w1: 52, life: 0, tail: 1.2, wind: 1, crown: 4, ears: -0.7 } },
  { at: W.stop, in: 0.12, feel: 'pop', to: { py: 22, px: -22, roll: -19, bend: -4, bend2: 2, hr: 12, hp: -5, x1: 34, heel1: -14, x0: 10, tall: 0.95, press: 0.02, a0: 0, b0: 310, w0: 34, a1: -10, b1: -58, w1: 34, crown: -14, wind: 0 }, lag: { crown: 0.05, hr: 0.03 } },
  { at: W.stop + 0.4, in: 0.15, feel: 'pop', to: { px: 9, py: 3, roll: 9, bend: 5, bend2: 4, hr: 6, crown: 14, x1: 14, heel1: 0, a0: 48, b0: 316, w0: 60, a1: 22, b1: -60, w1: 70, tail: 0.4 } }, ...step(0, W.stop + 0.38, 0, { in: 0.2 }),
  { at: W.coil, in: 0.15, feel: 'soft', to: { px: -6, py: 27, roll: 5, bend: 9, tall: 0.92, press: 0.06, hh: 7, hp: -9, crown: 12, a0: 128, u0: 50, b0: 320, f0: 42, w0: 84, a1: 58, u1: 50, b1: -60, f1: 36, w1: 84, ears: 0, tail: -0.3 } },
  { at: W.rear, in: 0.18, feel: 'pop', to: REAR, lag: { crown: 0.04, tail: 0.05 } },
  { at: W.down, in: 0.12, feel: 'snap', to: { px: 12, py: 22, roll: 10, bend: 7, bend2: 5, tall: 0.93, press: 0.06, hr: 6, hp: -8, hh: 7, x1: 22, y1: 0, heel1: 0, heel0: 0, a0: 70, u0: 44, b0: 346, f0: 46, w0: 88, a1: 40, b1: -46, w1: 96, s0: 0, s1: 0, crown: 16, ears: 0, tail: 0 } },
  { at: W.home, in: 0.3, feel: 'pop', to: 'rest', lag: { b0: 0.04, b1: 0.05, w0: -0.04, w1: -0.04, crown: 0.05 } },
  // ---- the hoof comes down in front of her, she turns to her mane and strokes it from top to tip
  ...step(1, W.step, 26, { in: 0.3, lift: 34, heel: 20 }), { at: W.step, in: 0.28, feel: 'soft', to: { px: 9, py: 5, roll: 7, bend: -9, bend2: -7, hr: -9, hy: -17, hp: -3, hx: -5, a0: 196, u0: 54, b0: 283, f0: 50, w0: -8, crown: 4, ears: 0.6, tail: 0.4 }, lag: { a0: 0.05, b0: 0.08, crown: 0.06 } },
  { at: W.stroke, in: 0.36, feel: 'soft', to: { px: 3, py: 9, roll: 2, bend: -4, hr: -3, hp: -8, hh: 3, a0: 156, u0: 54, b0: 216, f0: 48, w0: -34, crown: 9 } },
  // ---- she gathers it, all of her low over the front hoof, and
  ...step(0, W.dip - 0.02, -20, { in: 0.24, lift: 14 }), { at: W.dip, in: 0.26, feel: 'soft', to: { px: 20, py: 29, roll: 18, bend: 14, bend2: 10, tall: 0.92, press: 0.05, hr: 15, hy: 0, hp: -12, hx: 6, hh: 9, crown: 20, a0: 150, u0: 50, b0: 258, f0: 44, w0: 0, pin1: 0, a1: 18, u1: 46, b1: -72, f1: 42, w1: 98, lid: 0.5, ears: -0.3, tail: -0.6 }, lag: { a0: 0.03, b0: 0.06, crown: 0.05 } },
  // ---- throws it: up on one hoof, the other leg flung out behind
  { at: W.toss, in: 0.2, feel: 'pop', to: TOSS, lag: { crown: 0.05, a1: 0.05, b1: 0.09, a0: 0.02, b0: 0.05 } },
  { at: W.land, in: 0.06, feel: 'snap', to: { hh: 4, py: -11, crown: -4, lid: 0.1, ears: 1 } },
  { at: W.land + 0.09, in: 0.16, feel: 'soft', to: { hh: -1, py: -14, crown: -8 } },
  // ---- oh. The leg comes down, then the arms, then all of her
  ...step(0, W.foot, -22, { in: 0.26, lift: 14, heel: 30 }), { at: W.foot, in: 0.26, feel: 'soft', to: { px: 10, py: 3, roll: -3, bend: -4, bend2: -3, tall: 1, heel1: 0, hr: -6, hp: 4 } },
  ...step(1, W.sag, 14, { in: 0.24, lift: 13 }), { at: W.sag, in: 0.24, feel: 'soft', to: { px: 6, py: 17, roll: 7, bend: 8, bend2: 8, twist: 0, tall: 0.93, press: 0.02, hr: 5, hy: 0, hp: -5, hx: 0, hh: 10, s0: 8, s1: 8, a0: 136, u0: 34, b0: 110, f0: 21, w0: -10, a1: 36, u1: 34, b1: 68, f1: 21, w1: 10, crown: 22, ears: -0.9, lid: 0.25, tail: -0.6, life: 0.5 }, lag: { crown: -0.08, a0: 0.04, b0: 0.1, a1: 0.08, b1: 0.14, s0: 0.04, s1: 0.04 } },
  { at: W.in1, in: 0.17, feel: 'soft', to: { tall: 1.02, hh: 3, hp: 1, s0: 1, s1: 1, py: 8 } },
  { at: W.puff1, in: 0.09, feel: 'pop', to: { hp: 5, hh: 6, hx: 3, tall: 0.97, crown: 14, faceY: -1 } },
  // ---- now a big one: a step back to fill up, a step into it
  ...step(1, W.in2, 2, { in: 0.28, lift: 15 }), { at: W.in2, in: 0.3, feel: 'soft', to: { px: -25, py: -5, roll: -11, bend: -8, bend2: -8, tall: 1.08, hh: -4, hp: 7, hx: -4, s0: -8, s1: -8, a0: 150, u0: 48, b0: 320, f0: 42, w0: 60, a1: 26, u1: 48, b1: -48, f1: 42, w1: 60, crown: 8, ears: 0.2, faceY: 0 } },
  ...step(1, W.puff2 - 0.05, 34, { in: 0.2, lift: 15 }), { at: W.puff2, in: 0.13, feel: 'pop', to: { px: 27, py: 15, roll: 14, bend: 12, bend2: 10, tall: 0.93, hh: 4, hp: 9, hx: 8, s0: 3, s1: 3, a0: 160, u0: 50, b0: 150, f0: 46, w0: 0, a1: 34, u1: 44, b1: 20, f1: 40, w1: 0, heel0: 26, crown: 2, ears: 1, tail: 0.8 } },
  ...step(1, W.hope, 18, { in: 0.22, lift: 13 }), { at: W.hope, in: 0.24, feel: 'soft', to: { px: 14, py: 3, roll: 0, bend: 0, bend2: -2, tall: 1.03, hp: 13, hh: -3, hx: 2, heel0: 0, a0: 138, u0: 46, b0: 206, f0: 44, w0: 20, a1: 36, u1: 48, b1: -18, f1: 44, w1: -20 } },
  // ---- down it comes again: this time she does not even move. One eye, one hand on her hip; a puff from the corner of her mouth
  ...step(0, W.plop + 0.03, -8, { in: 0.2, lift: 13 }), { at: W.plop, in: 0.09, feel: 'snap', to: { hh: 6, hp: -3, py: 9, tall: 0.97, a0: 126, u0: 32, b0: 98, f0: 20, w0: 0, a1: 20, u1: 54, b1: 146, f1: 50, w1: 0, pin1: 1, crown: 16, ears: -0.9, lid: 0.55, tail: -0.4 } },
  { at: W.plop + 0.1, in: 0.2, feel: 'pop', to: { hh: 0, py: 1, tall: 1.03, px: -10, roll: -6, bend: -4, bend2: -3, hr: 9, hx: -2, crown: 4 } }, { at: W.puff3, in: 0.08, feel: 'pop', to: { hp: 4, hr: 5, crown: 9 } }, { at: W.puff3 + 0.27, in: 0.2, feel: 'soft', to: { hp: -3, hr: 11, crown: 6, py: 4 } },
  // ---- one hand up, the hair drawn aside like a curtain, her weight over on the other hoof
  { at: W.hand - 0.14, in: 0.17, feel: 'soft', to: { pin0: 0, a0: 172, u0: 48, b0: 312, f0: 44, w0: 0 } },
  { at: W.hand + 0.02, in: 0.2, feel: 'soft', to: { pin0: 1, py: 6, tall: 0.98, hr: 4, hh: 4 } },
  ...step(1, W.part - 0.06, 30, { in: 0.24, lift: 14 }), { at: W.part, in: 0.26, feel: 'soft', to: { px: -13, py: 5, a0: 190, u0: 54, b0: 250, f0: 40, hy: -17, hr: 11, hp: 0, hh: 1, roll: -6, bend: 7, bend2: 5, crown: 6, ears: 0.4, lid: 0, s0: -5, s1: 2, a1: 20, u1: 54, b1: 146, f1: 50, w1: 0, pin1: 1 } },
  // ---- and back over she throws it, with a hop
  { at: W.flick - 0.15, in: 0.15, feel: 'soft', to: { px: -4, py: 24, hr: 13, roll: 7, bend: 9, tall: 0.93, press: 0.04, pin1: 0, a1: 4, u1: 46, b1: 24, f1: 28 } },
  { at: W.flick, in: 0.16, feel: 'pop', to: { px: 0, py: -8, hr: -9, hy: 0, hp: 8, roll: -8, bend: -8, bend2: -6, tall: 1.07, press: -0.02, crown: -12, ears: 0.9, x0: -12, x1: 20, heel0: 24, heel1: 30, a1: -30, u1: 52, b1: -76, f1: 48, w1: -10, tail: 1 } },
  { at: W.flick + 0.03, in: 0.07, feel: 'soft', to: { pin0: 0, a0: 198, b0: 226, w0: -10 } },
  { at: W.flick + HOP, in: 0.08, feel: 'snap', to: { py: 21, roll: 2, bend: 5, tall: 0.94, press: 0.05, heel0: 0, heel1: 0, hh: 6, crown: 10 } },
  { at: W.flick + HOP + 0.1, in: 0.24, feel: 'pop', to: { px: -8, py: 3, roll: -5, bend: -8, bend2: -9, tall: 1.02, press: 0, hr: -8, hp: 9, hh: 0, crown: -8, a0: 176, u0: 52, b0: 258, w0: 14, a1: 14, u1: 54, b1: 151, f1: 50, w1: 0, pin1: 1, tail: 0.4 }, lag: { a1: 0.03, b1: 0.05 } },
  ...step(0, W.rest - 0.1, 0, { in: 0.2, lift: 14 }), { at: W.rest, in: 0.34, feel: 'pop', to: 'rest', lag: { pin0: 0, crown: 0.06, x0: -0.1, y0: -0.1, heel0: -0.1 } },
];

/** Which way each link of the great lock lies (degrees, clockwise from the right), one way after the other: from when, in how long. */
const OVER: [number, number, number[] | null][] = [
  [W.rear, 0.2, [142, 138, 128, 124, 120, 116]], [W.down + 0.08, 0.3, null],
  [W.dip, 0.3, [120, 84, 74, 66, 60, 56]], [W.toss, 0.2, [214, 216, 206, 190, 172, 160]], [W.toss + 0.14, 0.17, [300, 296, 288, 280, 270, 262]], [W.toss + 0.25, 0.17, [366, 378, 384, 380, 372, 366]], [W.land - 0.06, 0.14, [370, 396, 440, 456, 452, 440]],
  [W.puff1, 0.12, [368, 390, 424, 416, 392, 364]], [W.puff1 + 0.17, 0.2, [370, 396, 440, 456, 452, 440]], [W.puff2, 0.13, [364, 366, 350, 322, 300, 286]], [W.puff2 + 0.2, 0.26, [366, 362, 340, 318, 312, 318]], [W.plop - 0.17, 0.2, [360, 382, 424, 450, 452, 442]], [W.puff3, 0.11, [360, 380, 404, 398, 368, 340]], [W.puff3 + 0.26, 0.22, [360, 382, 424, 450, 452, 442]],
  [W.part, 0.26, [470, 496, 496, 484, 468, 452]], [W.flick - 0.08, 0.2, [490, 506, 502, 492, 480, 470]],
];
const seen = (v: V3) => (Math.atan2(v[1], v[0]) / RAD + 360) % 360;
/** The great lock's links at a moment. */
function lies(t: number, rest: number[]): number[] {
  const last: (typeof OVER)[number] = [W.flick + 0.17, 0.3, rest.map((r) => r + 360)];
  return rest.map((r, i) => [...OVER, last].reduce((a, [at, inn, to]) => { const u = soft((t - at - i * 0.018) / inn); return a + ((to?.[i] ?? r) - a) * u; }, r));
}
/** A bone turned in the picture about its own joint. */
const turn = (q: Now, k: string, on: string, deg: number) => { const H = q.P[on]; q.P[k] = mat(mul(H, expR([0, 0, deg * RAD])), place(H, q.F.rests[on], q.F.own[k].at)); };

export const horse2: Costume = {
  id: 'horse2', who: { body: 1, skin: 2, hair: 0, head: 4, headC: 0, beard: 0 }, stance: STANCE, heads: [-24, 0], swaps: [-11],
  chains(F) {
    const B = (...p: P3[]) => F.body(...p).map(flat), H = (...p: P3[]) => F.inHead(...p).map(flat);
    return {
      cloth: { on: 'pelvis', s: { pts: B([0, 100, 0], [0, 126, 0], [0, 152, 0], [0, 186, 0]), firm: [17, 11], keep: 0.36, most: 0.34, hangs: true, turn: 0.2 } },
      tail: { on: 'pelvis', s: { pts: B(...TAIL), firm: [22, 12], keep: 0.5, most: 0.5 } },
      crest0: { on: 'crown', s: { pts: H(...CREST[0]), firm: [56, 42], keep: 0.8, most: 0.12 } }, crest1: { on: 'nape', s: { pts: H(...CREST[1]), firm: [42, 28], keep: 0.7, most: 0.2 } }, crest2: { on: 'head', s: { pts: H(...CREST[2]), firm: [42, 28], keep: 0.7, most: 0.2 } },
      ...Object.fromEntries(LOCKS.map(({ at }, i) => [`lock${i}`, { on: 'head', s: { pts: H(...at), firm: [52, 30], keep: 0.62, most: 0.42, hangs: true } }])),
    };
  },
  own: (F) => { const [nape, crown, fore, e0, e1, grab] = F.inHead([0, -82, -38], [0, -134, -30], G([-3, -163, -2]), G([-12, -150, 0]), G([12, -150, 0]), LOCK[4]).map(flat); return { nape: { on: 'head', at: nape }, crown: { on: 'nape', at: crown }, fore: { on: 'crown', at: fore }, ear0: { on: 'crown', at: e0 }, ear1: { on: 'crown', at: e1 }, grab: { on: 'lock2.3', at: grab }, dust0: { on: 'world', at: [F.ankle[1][0] - 6, F.ground - 4, 0] }, dust1: { on: 'world', at: [F.ankle[0][0] - 6, F.ground - 4, 0] } }; },
  body(f, F, k) {
    const v = F.view, L = legTube([20.5, 20, 17, 13.6, 12]), legs = F.pose.legs, torso = TORSO.outline(v), H = ([0, 1] as const).map((i) => hoof(k, i, HOOF, '#8A5F86', { size: 1.1, shine: true, round: true })), near = F.near, far = F.far;
    const leg = (i: 0 | 1): Piece[] => {
      const T = turned({ pts: L.pts(legs[i]), w: L.w }, v, i === far ? 0.62 : 0.34), [h, kn, an] = legs[i].map((p) => v.at(p)), q = Math.sign(kn[0] - an[0] || 1), crease = folds([[[kn[0] - q * 17, kn[1] + 3], [kn[0] - q * 7, kn[1] + 5], [kn[0] + q * 5, kn[1] + 1]], [[kn[0] - q * 16, kn[1] + 8], [kn[0] - q * 9, kn[1] + 12], [kn[0] - q * 1, kn[1] + 12]]], COAT.ink!, 2.3); void h;
      // (long pale hair falls from the ankle over the hoof)
      const A = (deg: number, y: number, out: number): P2 => { const p = H[i].at(deg - v.deg, y), c = H[i].at(-v.deg - 90, y), e = H[i].at(-v.deg + 90, y), m = (c[0] + e[0]) / 2; return [m + (p[0] - m) * out, p[1]]; };
      const tips: P2[] = [], long = [9, 15, 14, 8]; for (let j = 0; j <= 48; j++) { const u = (j / 48) * 4, n = Math.min(3, Math.floor(u)), t = u - n, up = t < 0.62 ? t / 0.62 : (1 - t) / 0.38; tips.push(A(Math.asin(-1 + j / 24) / RAD - (n ? 4 : 0) * up, 194 + long[n] * up ** 0.75, 1.13)); }
      const bell = poly([...soften([A(-90, 178, 0.96), A(-91, 185, 1), A(-92, 194, 1.13)], 6), ...tips, ...soften([A(92, 194, 1.13), A(91, 185, 1), A(90, 178, 0.96)], 6), ...Array.from({ length: 7 }, (_, j) => A(75 - j * 25, 178, 0.96))]);
      return [k.foot(i, H[i].foot), { name: `leg${i}`, svg: mass([tube(L.pts(legs[i]), L.w, v, 9)], COAT, { ...lit(T, 'coat', COAT, { k: 0.7, size: 0.8 }), cast: i === far ? [tube(L.pts(legs[near]).map(([x, y, z]): P3 => [x + 6, y - 3, z]), L.w, v, 9)] : [], dusk: WARM, marks: crease }), deep: deepEgg([i ? 20 : -20, 168, 6], [24, 60, 30], v), on: (p) => F.leg(i, p[0], p[1]), cell: 4.5 }, { name: `sock${i}`, svg: mass([bell], MANE, { dx: -8, dy: -2, marks: folds([[A(-40, 184, 1), A(-46, 192, 1.1), A(-50, 199, 1.13)], [A(8, 183, 1), A(4, 192, 1.1), A(-2, 200, 1.13)]], MANE.ink!, 2.2) }), on: `cuff${i}`, cell: 12 }];
    };
    const collar = (th: number) => 80 + 10 * Math.max(0, Math.cos((th * Math.PI) / 180)) ** 2, row = (q: number) => Array.from({ length: 41 }, (_, i): P2 => { const t = -v.deg - 90 + i * 4.5; return [t, collar(t) + q]; }), belt = TORSO.patch([...row(-7), ...row(7).reverse()], v);
    const m = v.at(TORSO.pt(0, 92, 1)), fm = Math.max(0.5, TORSO.face(0, 92, v)), D = (w: number, h: number) => poly(oval(m[0], m[1], w * fm, h, 40)), medal = mass([D(12.5, 13)], GOLD, { dx: 4, dy: -4, inner: fill(poly(oval(m[0] - 4 * fm, m[1] - 5, 4 * fm, 2.6, 24, -0.5)), '#FFF9DC') }) + mass([D(6, 6.4)], { c: '#E8553B', sh: '#6B1236', op: 0.55, hi: '#FFA184' }, { dx: 2, dy: -2 });
    const under = F.robe(0.66), fall = (p: V3): Weights => { const u = Math.max(0, Math.min(1, (p[1] - 86) / 72)); return [...F.trunk(88).map(([b, w]): [string, number] => [b, w * (1 - u)]), ...under(p).map(([b, w]): [string, number] => [b, w * u])]; }, hang = partly(k, 'cloth', fall, 88, 182), girth = mass([belt], GOLD, { dx: 6, dy: -3, over: stitches(TORSO.ring((t) => collar(t) - 4, v), GOLD.sh) + stitches(TORSO.ring((t) => collar(t) + 4, v), GOLD.sh) });
    const W3: [number, number, number] = [21, 19.5, 17], cuff = (i: 0 | 1) => woolCuff(k, i, MANE, { c: 21.5, open: openTo(k, i), long: 13, down: 5, tip: 9, points: 3 }), side = (i: 0 | 1): 1 | -1 => { const [a, e, w] = F.arms[i], x = (e[0] - a[0]) * (w[1] - e[1]) - (e[1] - a[1]) * (w[0] - e[0]); return x > 0 ? 1 : -1; };
    const sleeve = (i: 0 | 1, o: { name?: string; from?: number; when?: Art['when'] } = {}): Piece[] => [...inkArm(k, i, W3, COAT, { ...o, name: `${o.name ?? 'arm'}ink${i}` }), k.arm(i, W3, COAT, { ...o, band: [2.6, 13] }), ...(i === near && o.name !== 'over0' ? [elbowFolds(k, i, 19, COAT.ink!, side(i), { name: `${o.name ?? ''}fold${i}`, when: o.when })] : []), ...cuffLine(k, i, 12, COAT, { name: `${o.name ?? ''}end${i}`, when: o.when })], arm = (i: 0 | 1): Piece[] => [...k.hand(i, { k: 1.08, tone: SKIN }), cuff(i), ...sleeve(i)];
    const B = turned(TORSO, v, 0.36);
    const LK = ({ at, w }: (typeof LOCKS)[number], i: number): Art => { const P = soften(at.map((p) => F.home.at(p)), 20), m = P.length - 1; return { name: `lock${i}`, svg: strandArt(P, P.map((_, j) => { const t = j / m; return Math.max(0.3, w * Math.sin(Math.min(1, 0.06 + t * 2.5) * Math.PI / 2) ** 0.9 * (1 - t ** 2.8)); }), MANE, { lines: i > 2 ? 1 : 2 }), on: (p) => F.onChain(`lock${i}`, p), cell: 6, placed: true }; };
    const cloud = (n: string, flip: number) => ({ name: n, svg: ((x, y) => mass([poly(oval(x, y - 9, 17, 14, 30)), poly(oval(x - 17 * flip, y - 5, 12, 9, 30)), poly(oval(x + 16 * flip, y - 4, 10, 8, 30))], { c: '#FFF3DC', sh: '#C99A6B', op: 0.3 }, { dx: 5, dy: -5 }))(F.rests[n][0], F.rests[n][1]), on: n, cell: 60, placed: true, fade: `f${n}` } as Art);
    return [
      cloud('dust1', 1), ...k.floor(), { name: 'tail', svg: TAILS(v), on: (p) => F.onChain('tail', p), cell: 7 },
      ...arm(far), ...leg(far), ...leg(near),
      { name: 'body', svg: mass([torso], COAT, { ...lit(B, 'coat', COAT), cast: [headShade(f, v, F.pose, 5, 15)], dusk: WARM }), deep: deepLathe(TORSO, v), on: (p) => F.trunk(p[1]), morph: [k.breath()], cell: 7 },
      { name: 'cloth', svg: cloth(f, F), on: hang, deep: deepLathe(CLOTH, v), morph: [k.breath()], cell: 8 }, { name: 'fringe', svg: fringe(v), on: hang, deep: deepLathe(CLOTH, v), morph: [k.breath()], cell: 9 },
      { name: 'belt', svg: girth + medal, deep: deepLathe(TORSO, v), on: (p) => F.trunk(p[1]), morph: [k.breath()], cell: 7 },
      ...sleeve(near), HEAD, ...LOCKS.map(LK),
      ...k.hand(near, { k: 1.08, tone: SKIN }), cuff(near), ((l): Art => ({ ...l, name: 'comb', when: { by: 'comb', is: 1 } }))(LK(LOCKS[1], 1)), ...sleeve(near, { name: 'over0', from: 1.08, when: { by: 'high', is: 0 } }), ...sleeve(near, { name: 'over1', when: { by: 'high', is: 1 } }), cloud('dust0', -1),
    ];
  },
  head(f, v, k, s) {
    const at = v.at.bind(v), z = (p: P3) => v.z(p), up: (p: V3) => Weights = (p) => { const a = soft((-58 - p[1]) / 52), b = soft((-100 - p[1]) / 42); return [['head', 1 - a], ['nape', a * (1 - b)], ['crown', a * b]]; };
    const neck = tube(NECK, NW, v), skull = [SKULL, JOWL, BRIDGE].map((e) => e.outline(v)), nose = NOSE.outline(v), W = Math.sign(v.s) || 1;
    const BR = turned(BRIDGE, v, 0.32);
    const crest = (i: number): Piece => { const C = CREST[i].slice(0, Math.abs(v.s) > 0.3 ? 5 : 3), up1 = C.map(([x, y, q], j): P3 => [x, y - 12 + j * 1.5, q - 5 - j * 3]); return k.hang(`crest${i}`, plume(v, up1.slice(0, 4), 14, 1) + plume(v, C, 24, 3), { cell: 7, deep: () => -20 }); };
    const ear = (i: number): Art => { const d = i ? 1 : -1, P: P3[] = ([[d * 12, -146, -2], [d * 16, -162, -2], [d * 16, -176, 2], [d * 10, -187, 6]] as P3[]).map(G), q = lock(v, P, 11.5), inn = lock(v, P.map(([x, y, w]): P3 => [x + 1, y + 3, w + 8]), 6.4); return { name: `ear${i}`, svg: mass([q], COAT, { dx: 4, dy: -3, inner: fill(inn, '#F2B49B') + fill(shift(inn, 2.5, 2), '#B9506A', ' fill-opacity=".7"') }), on: `ear${i}`, deep: () => z([d * 14, 0, 2]), cell: 9 }; };
    // (a white blaze from its forehead down to the nose; the halter: thin, with gold rings)
    const blaze = fill(leaf(soften([[0, -150, 34], [0, -140, 42], [0, -126, 60], [0, -110, 78]].map((p) => at(G(p as P3))), 8), 11, true), MILK), strap = (a: P3[], w: number) => line(curve(a.map((p) => at(G(p)))), TURQ.c, w * 1.2), side = W > 0 ? -1 : 1;
    const halter = strap([[side * 15.5, -106, 58], [side * 14, -118, 62], [0, -125, 62], [-side * 13, -119, 62]], 5.4) + strap([[side * 15.5, -106, 58], [side * 21, -114, 34], [side * 24, -132, 8], [side * 22, -150, -2]], 5) + strap([[side * 23, -138, 14], [side * 17, -151, 30], [0, -156, 34], [-side * 16, -151, 28]], 5), ring = at(G([side * 16, -106, 57]));
    // (the end of its face: dark and velvety, the coat runs into it in a curve)
    const n0 = at(NOSE.pt([0, 0, 0.2])), dirN = (([a, b]: P2, [c, d]: P2) => Math.atan2(b - d, a - c))(at(G([0, -98, 80])), at(G([0, -126, 34]))), muzzle = inside(nose, fill(poly(oval(n0[0] + Math.cos(dirN) * 13, n0[1] + Math.sin(dirN) * 13, 25, 34, 40, dirN / RAD)), DEEP.c)), NZ = turned(NOSE, v, 0.3);
    const nostril = fill(NOSE.decal([side * 0.62, -0.2, 0.76], oval(0, 0, 3.6, 5.2, 26, 24), v), INK) + fill(NOSE.decal([-side * 0.55, -0.2, 0.8], oval(0, 0, 3.4, 5, 26, -24), v), INK), lip = [[side * 10, -90.5, 85], [side * 6, -88.5, 92], [-side * 3, -88, 95]].map((p) => at(G(p as P3))), smile = line(curve(lip), INK, 2.6);
    const T = turned(SHELL, v, 0.4, { from: -60 }), N = turned({ pts: NECK, w: NW }, v, 0.36), q0 = lit(T, 'coat', COAT, { k: 0.8 }), q1 = lit(N, 'coat', COAT);
    const [well, face, hood] = HOOD.pieces(f, v, { outline: [SHELL.outline(v), neck], cast: [shift(nose, -3, 14), shift(skull.join(''), -4, 13)], rimCast: [shift(nose, -3, 16)], paint: { ...q0, dark: [...q0.dark, ...q1.dark, poly([N.end[N.end.length - 14], N.end[N.end.length - 1], T.end[8], [T.end[8][0] + 70, T.end[8][1]], [T.end[8][0] + 70, N.end[N.end.length - 14][1]]])], shine: q1.shine } });
    // (how near each place of the neck is: from the hood's own roundness over into the neck's, or its edge goes in steps when it turns)
    const deep = (x: number, y: number) => { const i = Math.min(NECK.length - 2, Math.max(0, NECK.findIndex((p, j) => j > 0 && p[1] <= y) - 1)), t = Math.min(1, Math.max(0, (NECK[i][1] - y) / (NECK[i][1] - NECK[i + 1][1]))), o: P3 = [0, y, NECK[i][2] + (NECK[i + 1][2] - NECK[i][2]) * t], w = (NW[i] + (NW[i + 1] - NW[i]) * t) * 1.15, n = v.z(o) + w * Math.sqrt(Math.max(0.12, 1 - ((x - at(o)[0]) / w) ** 2)), m = soft((-44 - y) / 40); return m >= 1 ? n : HOOD.deep(v)(x, y) * (1 - m) + n * m; }, far3 = deepEgg([0, -118, 40], [32, 60, 80], v);
    const near = z([-10, 0, 0]) > z([10, 0, 0]) ? 0 : 1, bare = { ...COAT, ink: undefined, back: undefined }, past = (i: number) => i !== near && Math.abs(v.s) > 0.25, eyes = [0, 1].flatMap((i) => hoodEye({ ...EYE, ball: bare, ...(past(i) ? { at: G([9.6, -134, 25]), r: 12, w: 10, dir: [0.42, 0.02, 0.9], deep: far3 } : {}) }, i as 0 | 1, v, k, s).map((e): Piece => { const a = e as Art; return past(i) && typeof a.svg === 'string' ? { ...a, svg: inside(skull.join(''), a.svg) } : e; })), order = z([-10, 0, 0]) > z([10, 0, 0]) ? [1, 0] : [0, 1];
    return [
      // (from in front, her neck hides the two lower ones)
      ...(Math.abs(v.s) > 0.3 ? [crest(2), crest(1)] : []), crest(0), { ...(ear(order[0])) }, well, face, { ...(hood as Art), on: up, deep }, ear(order[1]),
      { name: 'crown', svg: mass([...skull, nose], COAT, { ...lit(BR, 'coat', COAT, { size: 0.8 }), dark: [BR.dark, turned(JOWL, v, 0.1, { spill: 0 }).dark, NZ.dark], shine: '', over: blaze + halter + muzzle, dusk: WARM }) + nostril + smile + mass([poly(oval(ring[0], ring[1], 6, 6, 26))], GOLD, { dx: 2, dy: -2 }), deep: far3, on: 'crown', cell: 9 },
      ...eyes, { name: 'fore', svg: tuft(v, ([[-1, -164, -6], [12, -160, 30], [9, -136, 52]] as P3[]).map(G), 11) + tuft(v, ([[-3, -165, -6], [-16, -160, 28], [-20, -128, 46]] as P3[]).map(G), 11) + tuft(v, ([[-2, -166, -6], [-4, -160, 38], [-7, -120, 58]] as P3[]).map(G), 14), deep: () => z([-6, 0, 40]), on: 'fore', cell: 12 },
    ];
  },
  play: {
    open: O, loop: LOOP, base: { w0: -14, w1: 0, px: -9, roll: -7, bend: 3, bend2: 2, x1: 22, y1: -4, heel1: 40, crown: 0, ears: 0, tail: 0, wind: 0, lid: 0 }, beats, lag: { crown: 0.05, ears: 0.02, tail: 0.05 }, breaths: 3,
    pins: [{ on: 'grab', at: GRAB, grip: 14, flip: true }, undefined],
    faces: {
      proud: { xp: 'happy', gaze: [0.15, -0.3], act: { mouth: 'smile' } }, whoop: { xp: 'excited', gaze: [0.5, -0.5] }, whoa: { xp: 'wow', gaze: [0.6, 0.2], act: { mouth: 'gasp' } }, sly: { xp: 'happy', gaze: [0.8, 0], act: { smooth: true, mouth: 'smile', lids: { l: [0.18, 0.12], r: [0.18, 0.12] } } },
      love: { xp: 'happy', gaze: [-0.9, 0.15], act: { smooth: true, mouth: 'smile', lids: { l: [0.1, 0.16], r: [0.1, 0.16], arch: 0.4 }, low: [0.3, 0.3] } }, dreamy: { xp: 'happy', gaze: [-0.6, 0.7], act: { smooth: true, mouth: 'smile', lids: { l: [0.3, 0.32], r: [0.3, 0.32], arch: 0.5 }, low: [0.2, 0.2] } },
      bliss: { xp: 'happy', gaze: [0, 0], act: { smooth: true, mouth: 'grin', lids: { l: [0.85, 0.85], r: [0.85, 0.85], arch: 0.9, shut: true } } }, flat: { xp: 'think', gaze: [0, 0], act: { smooth: true, mouth: 'flat', lids: { l: [0.24, 0.4], r: [0.24, 0.4], arch: 0.05 } } }, blow: { xp: 'think', gaze: [0, -0.9], act: { mouth: 'blow' } }, puff: { xp: 'think', gaze: [0.6, 0.3], act: { smooth: true, mouth: 'puff', lids: { l: [0.2, 0.46], r: [0.2, 0.46] } } },
      full: { xp: 'think', gaze: [0, 0], act: { smooth: true, mouth: 'pout', lids: { l: [0.8, 0.8], r: [0.8, 0.8], arch: 0.4, shut: true } } }, hope: { xp: 'wow', gaze: [0.1, -0.95], act: { mouth: 'part' } }, sulk: { xp: 'think', gaze: [0, 0.4], act: { smooth: true, mouth: 'pout', lids: { l: [0.2, 0.46], r: [0.2, 0.46] } } },
      peek: { xp: 'happy', gaze: [-0.35, 0.05], act: { mouth: 'smile' } }, laugh: { xp: 'excited', gaze: [0, 0], act: { smooth: true, mouth: 'cheer', lids: { l: [0.85, 0.85], r: [0.85, 0.85], arch: 1, shut: true } } },
    },
    mood: [[0, 'whoop'], [W.stop + 0.03, 'whoa'], [W.coil + 0.05, 'sly'], [W.rear, 'whoop'], [W.home + 0.06, 'proud'], [W.step + 0.04, 'love'], [W.stroke + 0.14, 'dreamy'], [W.dip + 0.02, 'sly'], [W.toss + 0.02, 'bliss'], [W.land + 0.4, 'bliss/half'], [W.land + 0.44, 'flat'], [W.puff1 - 0.03, 'blow'], [W.puff1 + 0.28, 'flat'], [W.in2 + 0.12, 'full'], [W.puff2 - 0.03, 'blow'], [W.puff2 + 0.24, 'hope'], [W.plop + 0.03, 'sulk'], [W.puff3 - 0.05, 'puff'], [W.puff3 + 0.27, 'sulk'], [W.part, 'sulk/half'], [W.part + 0.08, 'peek'], [W.flick - 0.1, 'sly'], [W.flick + 0.02, 'laugh'], [W.rest + 0.1, 'proud/half'], [W.rest + 0.15, 'proud']],
    hands: [[[0, 'fist'], [W.stop, 'open'], [W.coil, 'fist'], [W.home + 0.08, 'half'], [W.dip, 'fist'], [W.toss + 0.02, 'open'], [W.sag + 0.1, 'loose'], [W.in2 + 0.04, 'fist'], [W.puff2 + 0.24, 'half'], [W.plop + 0.04, 'loose'], [W.hand - 0.02, 'half'], [W.part - 0.04, 'pinch'], [W.flick + 0.12, 'open'], [W.rest + 0.1, 'half']], [[0, 'fist'], [W.stop, 'open'], [W.coil, 'fist'], [W.home + 0.1, 'hip'], [W.dip, 'fist'], [W.toss + 0.02, 'open'], [W.sag + 0.1, 'loose'], [W.in2 + 0.04, 'fist'], [W.puff2 + 0.24, 'half'], [W.plop + 0.04, 'hip'], [W.flick - 0.1, 'fist'], [W.flick + 0.04, 'open'], [W.flick + HOP + 0.16, 'hip']]],
    play({ t, C, beats }) {
      // ---- a leap in, her front hoof first, one more bound, then a slide to a stop
      const each = W.stop / 2, u = t / each, v0 = 352, leap = 1 - soft((t - 0.1) / 0.22);
      if (t < W.stop) {
        C.go = -98 - v0 * (W.stop - t); const q = u % 1, a = u * 2 * Math.PI, fly = Math.max(0, 4 * (q / 0.66) * (1 - q / 0.66)) * (q < 0.66 ? 1 : 0); C.up += (27 + 34 * leap) * fly + 26 * leap; C.py += 7 * Math.sin((q < 0.66 ? 0 : (q - 0.66) / 0.34) * Math.PI); C.roll += 6 * Math.cos(a); C.crown += 9 * Math.cos(a - 0.9);
        C.x1 = 34 * Math.cos(a - 0.5); C.y1 = -16 * Math.max(0, Math.sin(a + 0.6)); C.heel1 = 24 * Math.max(0, -Math.cos(a - 0.5)); C.x0 = 32 * Math.cos(a - 1.7) - 8; C.y0 = -18 * Math.max(0, Math.sin(a - 0.6)); C.heel0 = 34 * Math.max(0, -Math.cos(a - 1.7));
        C.a1 += 16 * Math.cos(a - 0.4); C.b1 += 26 * Math.cos(a - 1.1); C.a0 += 16 * Math.cos(a - 1.4); C.b0 += 26 * Math.cos(a - 2.1);
        for (const [k, to] of [['roll', -20], ['bend', -7], ['hr', 4], ['x1', 66], ['y1', -58], ['heel1', 26], ['x0', -34], ['y0', -10], ['heel0', 40], ['a0', 118], ['b0', 318], ['a1', 104], ['b1', -44]] as const) C[k] += (to - C[k]) * leap;
      } else if (t < W.stop + 0.456) C.go = -98 * (1 - (t - W.stop) / 0.456) ** 2;
      // ---- up on one leg, the other three hooves in the air
      const p = beats(W.rear + 0.1, 1, 0.2); C.b1 += p * 20; C.a1 += p * 8; C.y1 += p * 7; const p1 = beats(W.rear + 0.15, 1, 0.2); C.b0 += p1 * 20; C.a0 += p1 * 8;
      // ---- the hop, and laughing after it
      const h = (t - W.flick - 0.02) / (HOP - 0.02); if (h > 0 && h < 1) C.up += 26 * 4 * h * (1 - h);
      const j = beats(W.flick + HOP + 0.2, 3, 0.17); C.hh += j * 2; C.s0 += j * 2; C.s1 += j * 2; C.py += j * 2;
    },
    will(q) {
      const { t, C, K, F, now, beats } = q, w = C.wind, wave = (n: number, i: number) => 0.09 * Math.sin((t / LOOP) * 2 * Math.PI * n - i * 0.7);
      turn(q, 'nape', 'head', C.crown * 0.4); turn(q, 'crown', 'nape', C.crown * 0.7);
      const tw = Math.max(0, beats(O + 0.2, 0.5, 0.26)) + Math.max(0, beats(W.sag + 0.5, 0.5, 0.24)); turn(q, 'fore', 'crown', -0.5 * (C.crown + C.hr) + 1.5 * Math.sin((t / LOOP) * 6 * Math.PI) + w * 9); turn(q, 'ear0', 'crown', C.ears * 13 - tw * 16); turn(q, 'ear1', 'crown', C.ears * 13);
      for (let i = 1; i < 7; i++) K.tail.bend[i] = [(C.tail * 0.1 + w * 0.16) * (i > 1 ? 1 : 0.6) + wave(3, i) + w * 0.2 * Math.sin(now * 21 - i), 0];
      for (const n of [0, 1, 2]) for (let i = 1; i < 5; i++) K[`crest${n}`].bend[i] = [w * (0.35 + i * 0.13) + wave(3, i + n) * 0.8 + w * 0.22 * Math.sin(now * 23 - i - n * 1.6), 0];
      LOCKS.forEach(({ late, fan }, n) => {
        const P = F.chains[`lock${n}`].s.pts, rest = P.slice(1).map((p, i) => seen([p[0] - P[i][0], p[1] - P[i][1], 0])), L = lies(t - late, rest), over = soft((t - W.toss - 0.1) / 0.3) * (1 - soft((t - W.flick) / 0.3));
        rest.forEach((r, i) => { K[`lock${n}`].bend[i + 1] = [(L[i] - r - over * fan * Math.min(1, i / 2)) * RAD + w * (0.55 + i * 0.1 + n * 0.05 + 0.2 * Math.sin(now * 22 - i - n)) + wave(3, i + n * 0.8) * 0.8, 0]; });
      });
    },
    own(q) {
      const { t, p, P, F } = q;
      // (when she is low the hem meets the floor: the cloth is pushed up into folds, never through it)
      const links = q.K.cloth.m, low = Math.max(...[-66, 66].map((x) => place(links[2], F.rests['cloth.2'], F.body([x, 192, 0])[0])[1])) - F.ground + 3;
      if (low > 0) [0.25, 0.65, 1].forEach((k, i) => { links[i][10] -= low * k; });
      // (dust: from the slide, from the stamp, from each scrape)
      const puffs: [string, number, number, number][] = [['dust0', W.stop + 0.05, -60, 1.5], ['dust0', W.down + 0.1, 0, 1], ['dust0', W.puff2 + 0.12, 24, 0.7], ['dust0', W.flick + HOP + 0.02, 18, 0.9], ['dust1', W.stop + 0.2, -46, 1.4], ['dust1', W.down + 0.12, 10, 0.8], ['dust1', W.flick + HOP + 0.02, -18, 0.9]];
      p.fdust0 = p.fdust1 = 0;
      // (with her elbow up, the whole arm lies over the hood, not just its end)
      p.comb = (t > W.home + 0.2 && t < W.step - 0.24) || t > W.rest + 0.2 ? 1 : 0; p.high = t > W.hand + 0.06 && t < W.flick + 0.05 ? 1 : t > W.flick + 0.05 && t < W.flick + 0.26 ? 2 : 0;
      for (const [k, at, x, size] of puffs) { const u = (t - at) / 0.42; if (u <= 0 || u >= 1) continue; const g = size * (0.45 + 0.75 * (1 - (1 - u) ** 2)), o = add(F.rests[k], [x - 16 * u, -9 * u * size, 0]); P[k] = mat([g, 0, 0, 0, g, 0, 0, 0, 1], o); p[`f${k}`] = 0.95 * (1 - u) ** 1.2; }
      watch(q, [[0, 2], [W.home + 0.1, 1], [W.step + 0.1, 0], [W.dip, 2], [W.land, 1], [W.sag, 2], [W.part, 1]], [O + 0.3, W.stroke + 0.2, W.sag + 0.02, W.part - 0.05, W.rest + 0.1]);
    },
  },
  film: { bg: 'DCC6F2', at: [-14, -16], high: 610 },
};
