// The Arabian horse. Its arched neck stands over her, small fine head on top, mane and tail like water. She comes in at a
// gallop, slides, rears up. She has the finest mane in the world and throws it back to show it: over the top it goes, and
// down on her own face. She blows at it, twice.
import { Egg, Lathe, View, curve, fill, inside, leaf, line, mass, oval, poly, rope, shift, soften, tube, type P2, type P3, type Tone } from '../../costume3d';
import { GOLD as OLD_GOLD, headShade } from '../common';
import type { V3 } from '../../rig/skeleton';
import type { Weights } from '../../rig/mesh';
import { expR, mat, place } from '../../rig/skeleton';
import { HEAD, deepEgg, deepLathe, type Art, type Costume, type Kit, type Move, type Now, type Piece, type Pose } from '../kit/build';
import { D as RAD, add, flat, mul, soft, type Frame, type Stance, type SuitPose } from '../kit/frame';
import { Hood, brush, footAt, hoodEye, legTube, lock, n2, openTo, partly, pinch, watch, woolCuff, type EyeSpec } from '../kit/parts';

const COAT: Tone = { c: '#B4502F', sh: '#5A1426', op: 0.42, hi: '#D8744A' }, DEEP: Tone = { c: '#7D2F2C', sh: '#33101F', op: 0.5, hi: '#A04A3E' }, MANE: Tone = { c: '#FFEAC4', sh: '#C77F55', op: 0.42, hi: '#FFF9EA' };
const TURQ: Tone = { c: '#18B4AC', sh: '#0A4168', op: 0.46, hi: '#63D8C6' }, HOOF: Tone = { c: '#4C2B3A', sh: '#1B0C1E', op: 0.55, hi: '#7A4A58' }, GOLD: Tone = { ...OLD_GOLD, hi: '#FFD766' }, WARM: P3 = [0.85, 0.69, 0.6], MILK = '#FFF6E2', INK = '#2C1119';

const TORSO = new Lathe([[48, 24, 22], [62, 34, 31, 0, 1], [82, 39, 37, 0, 3], [104, 37, 36, 0, 3], [124, 39, 38], [142, 40, 38], [156, 30, 28], [161, 0, 0]]);
const SHELL = new Lathe([[-100, 20, 24, 0, -22], [-92, 34, 39, 0, -21], [-78, 47, 51, 0, -17], [-56, 60, 61, 0, -11], [-22, 70, 70, 0, -4], [22, 70, 65, 0, 1], [48, 61, 55, 0, 4], [64, 51, 46, 0, 5], [71, 42, 38, 0, 4], [74, 24, 21, 0, 4]]);
const SKIRT = new Lathe([[110, 39, 38, 0, 1], [118, 43, 42], [136, 51, 51], [150, 57, 57], [160, 60, 60]]);
const HOOD = new Hood({ shell: SHELL, tone: COAT, open: [53, 51, 6], rim: [62, 59.5, 4], rimTone: TURQ, lining: '#3E1020', well: '#8E3A2A', dusk: WARM, sh: [22, -9] });
const NECK: P3[] = [[0, -58, -26], [0, -88, -43], [0, -117, -45], [0, -141, -25]];
/** Its head: made at a small size, worn at this one. */
const Q = 1.32, G = ([x, y, z]: P3): P3 => [x * Q, -141 + (y + 128) * Q, -4 + (z + 4) * Q], egg = (o: P3, w: P3, pitch = 0) => new Egg(G(o), w.map((q) => q * Q) as P3, pitch);
const SKULL = egg([0, -133, 8], [23, 23, 27]), JOWL = egg([0, -121, 14], [20, 25, 23]), BRIDGE = egg([0, -118, 48], [13.5, 13, 37], 29), NOSE = egg([0, -98, 80], [15, 13.5, 18], 26);
const EYE: EyeSpec = { at: G([19.5, -134, 24]), r: 16, dir: [0.86, 0.03, 0.51], w: 12.5, h: 13.5, iris: '#6B3320', ball: COAT, lid: '#C9663F', lit: '#D8744A', ink: INK, open: { glow: '#B5673A', pupil: '#240D12' }, on: 'crown' };

/** How she stands: chest out, one hoof on its tip, one hand like a hoof held up. */
const STANCE: Stance<SuitPose> = { deg: 46, pose: {
  still: true, xp: 'happy', post: { hip: 13, chest: -8, hips: -0.1, shoulders: 0.08 },
  arms: [{ s: [-33, 78, 0], e: [-42, 104, 48], h: [-9, 69, 84] }, { s: [33, 77, 2], e: [54, 100, 42], h: [52, 45, 78] }],
  legs: [[[-19, 142, 0], [-25, 170, 8], [-26, 199, -8]], [[19, 142, 0], [22, 160, 38], [24, 188, 34]]], feet: [{ yaw: 22 }, { yaw: 6, heel: 38 }],
  head: { x: 1, turn: -12, tilt: -7, gaze: [0.2, -0.2] },
} };
const TAIL: P3[] = [[0, 126, -34], [0, 104, -58], [0, 92, -88], [0, 102, -119], [0, 130, -138], [0, 164, -140], [0, 194, -126]];
/** The great mane at her side, in four locks of their own length, the hindmost first: where each hangs, how wide it is, how
 *  long after the first one it moves, how far it fans out from it when it is thrown. */
const LOCKS: { at: P3[]; w: number; late: number; fan: number }[] = [
  { at: [[-34, -108, -46], [-60, -84, -50], [-84, -42, -56], [-95, 4, -66], [-95, 44, -76], [-86, 78, -82], [-74, 104, -78]], w: 17, late: 0.1, fan: 17 },
  { at: [[-40, -92, -42], [-60, -66, -42], [-77, -28, -46], [-84, 14, -54], [-84, 56, -58], [-80, 96, -54], [-72, 132, -40]], w: 16, late: 0.055, fan: 7 },
  { at: [[-26, -118, -44], [-46, -96, -40], [-65, -56, -38], [-72, -10, -44], [-71, 34, -46], [-69, 70, -40], [-63, 102, -28]], w: 19, late: 0, fan: 0 },
  { at: [[-20, -128, -40], [-38, -108, -32], [-55, -74, -28], [-61, -34, -30], [-60, 2, -32], [-57, 32, -28], [-50, 58, -18]], w: 13, late: 0.03, fan: -9 },
], LOCK = LOCKS[2].at;

/** A long lock: it leaves the mane thin, fills, ends in a point. */
const strand = (v: View, pts: P3[], w: number) => { const P = soften(pts.map((p) => v.at(p)), 20), m = P.length - 1; return rope(P, P.map((_, i) => { const t = i / m; return Math.max(0.3, w * Math.sin(Math.min(1, 0.06 + t * 2.5) * Math.PI / 2) ** 0.9 * (1 - t ** 2.8)); })); };

/** Where her fingers take hold of it. */
const GRAB: V3 = [...new View(STANCE.deg + STANCE.pose.head!.turn!).at(LOCK[4]), 0];

/** The smallest shape round some places. */
function hull(P: P2[]): P2[] { const S = [...P].sort((a, b) => a[0] - b[0] || a[1] - b[1]), half = (Q: P2[]) => { const h: P2[] = []; for (const p of Q) { while (h.length > 1 && (h[h.length - 1][0] - h[h.length - 2][0]) * (p[1] - h[h.length - 2][1]) - (h[h.length - 1][1] - h[h.length - 2][1]) * (p[0] - h[h.length - 2][0]) <= 0) h.pop(); h.push(p); } h.pop(); return h; }; return [...half(S), ...half(S.reverse())]; }
/** A hoof: a little cone, wider where it stands, cut straight; the white stocking over it. */
function hoof(k: Kit, i: 0 | 1): { foot: string; sock: string; D: string } {
  const v = k.F.view, a = k.F.pose.legs[i][2], q = k.F.pose.feet![i], P = footAt(a, (i ? 1 : -1) * q.yaw, k.F.stance.ball ?? 17, q.heel), ring = (y: number, r: number, z: number, f = 1.12) => Array.from({ length: 40 }, (_, j) => { const t = (j / 40) * 2 * Math.PI; return v.at(P(Math.cos(t) * r, y, z + Math.sin(t) * r * f)); });
  const low = ring(214, 21, 6), up = ring(191, 14.5, 0), D = poly(hull([...low, ...up])), sock = poly(hull([...ring(166, 13.5, -4, 1), ...ring(186, 15, -1), ...ring(194, 19.5, 1, 1.05)])), pale = poly(hull([...low, ...ring(210.5, 20.6, 6)]));
  return { D, foot: mass([D], HOOF, { dx: 7, dy: -4, inner: fill(pale, '#80525C'), cast: [shift(sock, -2, 4)] }), sock };
}
const tasselOn = (x: number, y: number, w: number, t: Tone, l = 17) => mass([curve([[x - w * 0.5, y - 2], [x + w * 0.5, y - 2], [x + w, y + l * 0.5], [x + w * 1.05, y + l], [x, y + l + 2], [x - w * 1.05, y + l], [x - w, y + l * 0.5]], true)], t, { dx: 2.4, dy: -1 }) + mass([poly(oval(x, y, w * 0.92, w * 0.8, 24))], GOLD, { dx: 1.6, dy: -1.6 });
/** The saddle cloth she wears as a skirt: one broad pattern, a cream hem with a gold line, tassels. */
function saddleCloth(v: View): { cloth: string; tassels: string } {
  const D = SKIRT.outline(v), at = -v.deg, big = [at + 8, at + 78, at - 62].map((t) => { const s = (r: number) => SKIRT.patch(Array.from({ length: 112 }, (_, i): P2 => { const u = (i / 112) * 2 * Math.PI, q = r * (1 + 0.17 * Math.cos(8 * u)); return [t + Math.sin(u) * q * 1.12, 133 - Math.cos(u) * q]; }), v); return fill(s(13), MILK) + fill(s(7.6), '#E0573F') + fill(s(3), GOLD.c); }).join('');
  const band = SKIRT.patch([...Array.from({ length: 61 }, (_, i): P2 => [at - 90 + i * 3, 151]), ...Array.from({ length: 61 }, (_, i): P2 => [at + 90 - i * 3, 161])], v);
  let tassels = ''; for (let t = at - 80; t <= at + 81; t += 20) { const p = SKIRT.pt(t, 159, 1), f = SKIRT.face(t, 156, v); if (f > 0.1) tassels += tasselOn(v.x(p), v.at(p)[1], 5.4 * Math.min(1, 0.5 + f), COAT); }
  return { cloth: mass([D], TURQ, { dx: 15, dy: -8, over: big + fill(band, MANE.c) + line(SKIRT.ring(() => 151, v), GOLD.c, 5), dusk: WARM }), tassels };
}
const TAILS = (v: View) => { const E = (x: number, y: number, z: number): P3 => [x, y, z]; return mass([brush(v, TAIL, 19), brush(v, [TAIL[0], TAIL[1], E(0, 84, -84), E(0, 84, -124), E(0, 104, -156), E(0, 136, -168)], 13), brush(v, [TAIL[0], TAIL[1], E(0, 104, -84), E(0, 122, -104), E(0, 154, -112), E(0, 184, -100)], 12)], MANE, { dx: 7, dy: -5, cast: [shift(brush(v, [TAIL[0], TAIL[1], E(0, 104, -84), E(0, 122, -104), E(0, 154, -112), E(0, 184, -100)], 11), 5, 5)] }) + mass([tube(TAIL.slice(0, 2), [9, 10], v)], COAT, { dx: 3, dy: -3 }); };
const CREST: P3[][] = [[[0, -163, -24], [0, -182, -57], [0, -172, -96], [0, -141, -120], [0, -106, -120]], [[0, -126, -58], [0, -133, -101], [0, -105, -136], [0, -63, -146], [0, -24, -134]], [[0, -78, -66], [0, -68, -108], [0, -30, -138], [0, 14, -140], [0, 50, -122]]];

// ---------- the scene
const O = 2.62, LOOP = 7.3, W = { stop: 0.84, coil: 1.4, rear: 1.56, down: 2.02, home: 2.2, paw: O + 0.5, dip: O + 1.2, toss: O + 1.5, land: O + 1.94, sag: O + 2.62, in1: O + 3.0, puff1: O + 3.26, in2: O + 3.86, puff2: O + 4.22, plop: O + 4.84, hand: O + 5.12, part: O + 5.32, flick: O + 5.96, rest: O + 6.32 };
const REAR: Pose = { px: -14, py: -15, roll: -21, bend: -7, bend2: -6, twist: 0, tall: 1.07, press: -0.02, hr: -4, hp: 9, hh: -3, x1: 40, y1: -52, heel1: 30, heel0: 0, pin0: 0, a0: 22, u0: 50, b0: 308, f0: 44, w0: 74, a1: -22, u1: 44, b1: 284, f1: 40, w1: 84, s0: -7, s1: -7, crown: -16, ears: 1, tail: 1 };
const TOSS: Pose = { px: -9, py: -9, roll: -9, bend: -8, bend2: -8, twist: -4, tall: 1.06, press: -0.02, hr: -15, hy: 6, hp: 12, hx: -4, hh: -4, s0: -8, s1: -7, a0: 152, u0: 52, b0: 212, f0: 46, w0: -16, a1: 12, u1: 48, b1: 326, f1: 46, w1: -22, x1: 0, y1: 0, heel1: 0, heel0: 0, crown: -14, ears: 0.6, tail: 1, lid: 0.9, life: 0.2 };
const beats: Move[] = [
  // ---- in at a gallop (the bounds are in `play`)
  { at: 0.001, in: 0.01, feel: 'soft', to: { py: 2, roll: 10, bend: 3, bend2: 2, hr: 2, hp: 5, pin0: 0, a0: 58, u0: 46, b0: 358, f0: 42, w0: 46, a1: 38, u1: 40, b1: 336, f1: 40, w1: 52, life: 0, tail: 1.2, wind: 1, crown: 4, ears: -0.7 } },
  { at: W.stop, in: 0.12, feel: 'pop', to: { py: 17, px: -14, roll: -17, bend: -4, bend2: 2, hr: 10, hp: -5, x1: 30, heel1: -14, x0: 8, tall: 0.96, press: 0.02, a0: 14, b0: 334, w0: 24, a1: 4, b1: 330, w1: 24, crown: -12, wind: 0 }, lag: { crown: 0.05, hr: 0.03 } },
  { at: W.stop + 0.42, in: 0.14, feel: 'pop', to: { px: 5, roll: 9, bend: 5, bend2: 4, hr: 6, crown: 12, x1: 12, heel1: 0, x0: 0, a0: 44, b0: 316, w0: 60, a1: 22, b1: 300, w1: 70, tail: 0.4 } },
  { at: W.coil, in: 0.15, feel: 'soft', to: { px: -3, py: 21, roll: 3, bend: 7, tall: 0.94, press: 0.05, hh: 5, hp: -8, crown: 10, x1: 0, a0: 122, u0: 48, b0: 334, f0: 42, w0: 84, a1: 58, u1: 50, b1: 316, f1: 36, w1: 84, ears: 0, tail: -0.3 } },
  { at: W.rear, in: 0.17, feel: 'pop', to: REAR, lag: { crown: 0.04, tail: 0.05 } },
  { at: W.down, in: 0.12, feel: 'snap', to: { px: 4, py: 13, roll: 6, bend: 4, bend2: 4, tall: 0.95, press: 0.05, hr: 4, hp: -6, hh: 5, x1: -2, y1: 0, heel1: 0, a0: 56, u0: 40, b0: 330, f0: 54, w0: 96, a1: 40, b1: 330, w1: 96, s0: 0, s1: 0, crown: 12, ears: 0, tail: 0 } },
  { at: W.home, in: 0.26, feel: 'pop', to: 'rest', lag: { b0: 0.04, b1: 0.05, w0: 0.08, w1: 0.09, crown: 0.05 } },
  // ---- a scrape of the hoof, a breath, and
  { at: W.paw - 0.12, in: 0.2, feel: 'soft', to: { px: -5, roll: -2, bend: 3, hr: 5, hp: -3, crown: 6, ears: 0.8 } },
  { at: W.dip, in: 0.26, feel: 'soft', to: { px: 9, py: 13, roll: 9, bend: 10, bend2: 8, tall: 0.95, press: 0.03, hr: 13, hp: -10, hx: 4, hh: 8, crown: 16, a0: 60, u0: 40, b0: 338, f0: 50, w0: 98, a1: 40, b1: 318, w1: 98, lid: 0.5, ears: -0.3, tail: -0.5, heel1: 0 } },
  { at: W.toss, in: 0.19, feel: 'pop', to: TOSS, lag: { crown: 0.05, a1: 0.05, b1: 0.09 } },
  { at: W.land, in: 0.06, feel: 'snap', to: { hh: 3, py: -4, crown: -4, lid: 0.1, ears: 1 } },
  { at: W.land + 0.09, in: 0.16, feel: 'soft', to: { hh: -1, py: -7, crown: -8 } },
  // ---- oh
  { at: W.sag, in: 0.34, feel: 'soft', to: { px: 2, py: 7, roll: 4, bend: 4, bend2: 6, tall: 0.96, press: 0.01, hr: 2, hy: 0, hp: -4, hx: 0, hh: 9, s0: 6, s1: 6, a0: 48, u0: 42, b0: 312, f0: 52, w0: 112, a1: 40, u1: 46, b1: 312, f1: 38, w1: 108, crown: 20, ears: -0.8, lid: 0.25, tail: -0.5, life: 0.5 }, lag: { crown: -0.08, a1: 0.08, b1: 0.12, s0: 0.04, s1: 0.04 } },
  { at: W.in1, in: 0.22, feel: 'soft', to: { tall: 1.01, hh: 3, hp: 1, s0: 1, s1: 1, py: 3 } },
  { at: W.puff1, in: 0.09, feel: 'pop', to: { hp: 5, hh: 5, hx: 3, tall: 0.97, crown: 14, faceY: -1 } },
  { at: W.in2, in: 0.3, feel: 'soft', to: { px: -6, roll: -4, bend: -4, bend2: -4, tall: 1.06, hh: -3, hp: 6, hx: -3, s0: -6, s1: -6, py: -4, a0: 58, b0: 296, w0: 96, a1: 44, b1: 318, w1: 92, crown: 8, ears: 0.2, faceY: 0 } },
  { at: W.puff2, in: 0.11, feel: 'pop', to: { px: 9, roll: 7, bend: 8, bend2: 7, tall: 0.95, hh: 3, hp: 7, hx: 6, s0: 2, s1: 2, py: 8, a0: 46, b0: 316, w0: 84, a1: 34, b1: 320, w1: 84, crown: 2, ears: 1, tail: 0.6 } },
  { at: W.puff2 + 0.24, in: 0.2, feel: 'soft', to: { px: 3, roll: 1, bend: 1, bend2: 1, tall: 1, hp: 9, hh: 0, hx: 2, py: 2 } },
  { at: W.plop, in: 0.09, feel: 'snap', to: { hh: 7, hp: -4, py: 8, tall: 0.96, crown: 18, ears: -0.9, lid: 0.55, tail: -0.4 } },
  { at: W.plop + 0.1, in: 0.15, feel: 'soft', to: { pin0: 0, a0: 172, u0: 48, b0: 312, f0: 44, w0: 0 } },
  { at: W.hand, in: 0.24, feel: 'soft', to: { pin0: 1, py: 4, tall: 0.98, hr: 4, hh: 4 } },
  { at: W.part, in: 0.24, feel: 'soft', to: { a0: 190, u0: 54, b0: 250, f0: 40, hy: -17, hr: 9, hp: 0, hh: 1, roll: 2, crown: 6, ears: 0.3, lid: 0, s0: -5, a1: 34, b1: 308, w1: 100, py: 3 } },
  { at: W.flick - 0.12, in: 0.12, feel: 'soft', to: { py: 7, hr: 11, roll: 5 } },
  { at: W.flick, in: 0.17, feel: 'pop', to: { py: -5, hr: -8, hy: 0, hp: 6, roll: -6, bend: -4, tall: 1.04, crown: -10, ears: 0.8, a1: 32, b1: 318 } },
  { at: W.flick + 0.03, in: 0.07, feel: 'soft', to: { pin0: 0, a0: 198, b0: 226, w0: -10 } },
  { at: W.flick + 0.17, in: 0.15, feel: 'soft', to: { a0: 178, b0: 262, w0: 20 } },
  { at: W.rest, in: 0.32, feel: 'pop', to: 'rest', lag: { pin0: 0, crown: 0.06 } },
];

/** Which way each link of the great lock lies (degrees, clockwise from the right), one way after the other: from when, in how long. */
const OVER: [number, number, number[]][] = [
  [W.dip, 0.3, [120, 84, 74, 66, 60, 56]], [W.toss, 0.2, [214, 216, 206, 190, 172, 160]], [W.toss + 0.14, 0.17, [300, 296, 288, 280, 270, 262]], [W.toss + 0.25, 0.17, [366, 378, 384, 380, 372, 366]], [W.land - 0.06, 0.14, [370, 396, 440, 456, 452, 440]],
  [W.puff1, 0.12, [368, 390, 424, 416, 392, 364]], [W.puff1 + 0.17, 0.2, [370, 396, 440, 456, 452, 440]], [W.puff2, 0.13, [364, 366, 350, 322, 300, 286]], [W.puff2 + 0.2, 0.24, [366, 362, 340, 318, 312, 318]], [W.plop - 0.17, 0.2, [372, 398, 442, 457, 453, 442]],
  [W.part, 0.24, [420, 452, 466, 464, 456, 446]], [W.flick - 0.08, 0.2, [490, 506, 502, 492, 480, 470]],
];
const seen = (v: V3) => (Math.atan2(v[1], v[0]) / RAD + 360) % 360;
/** The great lock's links at a moment. */
function lies(t: number, rest: number[]): number[] {
  const last: [number, number, number[]] = [W.flick + 0.17, 0.3, rest.map((r) => r + 360)];
  return rest.map((r, i) => [...OVER, last].reduce((a, [at, inn, to]) => { const u = soft((t - at - i * 0.018) / inn); return a + (to[i] - a) * u; }, r));
}
/** A bone turned in the picture about its own joint. */
const turn = (q: Now, k: string, on: string, deg: number) => { const H = q.P[on]; q.P[k] = mat(mul(H, expR([0, 0, deg * RAD])), place(H, q.F.rests[on], q.F.own[k].at)); };

export const horse: Costume = {
  id: 'horse', who: { body: 1, skin: 2, hair: 0, head: 4, headC: 2, beard: 0 }, stance: STANCE, heads: [-24, 0], swaps: [-11],
  chains(F) {
    const B = (...p: P3[]) => F.body(...p).map(flat), H = (...p: P3[]) => F.inHead(...p).map(flat);
    return {
      tail: { on: 'pelvis', s: { pts: B(...TAIL), firm: [24, 13], keep: 0.55, most: 0.5 } },
      skirt: { on: 'pelvis', s: { pts: B([0, 114, 0], [0, 138, 0], [0, 162, 0]), firm: [22, 15], keep: 0.4, most: 0.3, turn: 0.35 } },
      crest0: { on: 'crown', s: { pts: H(...CREST[0]), firm: [30, 16], keep: 0.5, most: 0.4 } }, crest1: { on: 'nape', s: { pts: H(...CREST[1]), firm: [28, 15], keep: 0.5, most: 0.4 } }, crest2: { on: 'head', s: { pts: H(...CREST[2]), firm: [28, 15], keep: 0.5, most: 0.4 } },
      fore: { on: 'crown', s: { pts: H(...([[0, -158, 8], [-6, -160, 26], [-12, -146, 44], [-13, -124, 54]] as P3[]).map(G)), firm: [34, 20], keep: 0.4, most: 0.3 } },
      ...Object.fromEntries(LOCKS.map(({ at }, i) => [`lock${i}`, { on: 'head', s: { pts: H(...at), firm: [60, 40], keep: 0.72, most: 0.42, hangs: true } }])),
    };
  },
  own: (F) => { const [nape, crown, e0, e1, grab] = F.inHead([0, -82, -38], [0, -134, -30], G([-12, -150, 0]), G([12, -150, 0]), LOCK[4]).map(flat); return { nape: { on: 'head', at: nape }, crown: { on: 'nape', at: crown }, ear0: { on: 'crown', at: e0 }, ear1: { on: 'crown', at: e1 }, grab: { on: 'lock2.3', at: grab }, dust0: { on: 'world', at: [F.ankle[1][0] - 6, F.ground - 4, 0] }, dust1: { on: 'world', at: [F.ankle[0][0] - 6, F.ground - 4, 0] } }; },
  body(f, F, k) {
    const v = F.view, L = legTube([24, 22.5, 17.5, 14, 12.8]), legs = F.pose.legs, S = saddleCloth(v), torso = TORSO.outline(v), H = [hoof(k, 0), hoof(k, 1)], near = F.near, far = F.far;
    const leg = (i: 0 | 1): Piece[] => [k.foot(i, H[i].foot), { name: `leg${i}`, svg: mass([tube(L.pts(legs[i]), L.w, v, 9)], COAT, { dx: 7, dy: -4, cast: [pinch(v, legs[i], 5)], dusk: WARM }), deep: deepEgg([i ? 20 : -20, 168, 6], [24, 60, 30], v), on: (p) => F.leg(i, p[0], p[1]), cell: 7 }, { name: `sock${i}`, svg: mass([H[i].sock], MANE, { dx: 5, dy: -3 }), on: `cuff${i}`, cell: 12 }];
    const free = F.robe(0.5), skirt = partly(k, 'skirt', free, 116, 170);
    const collar = (th: number) => 92 + 9 * Math.max(0, Math.cos((th * Math.PI) / 180)) ** 2, row = (q: number) => Array.from({ length: 41 }, (_, i): P2 => { const t = -v.deg - 90 + i * 4.5; return [t, collar(t) + q]; }), belt = TORSO.patch([...row(-6), ...row(6).reverse()], v);
    let drops = ''; for (const t of []) { const y = collar(t) + 6, p = TORSO.pt(t, y, 1), c = TORSO.face(t, y, v); if (c > 0.14) drops += tasselOn(v.x(p), v.at(p)[1], 4.4 * Math.min(1, 0.5 + c), MANE, 12); }
    const m = v.at(TORSO.pt(0, 101, 1)), fm = Math.max(0.5, TORSO.face(0, 101, v)), medal = mass([poly(oval(m[0], m[1], 10.5 * fm, 11, 40))], GOLD, { dx: 3, dy: -3 }) + fill(poly(oval(m[0], m[1], 5.2 * fm, 5.6, 30)), '#E0573F');
    const W3: [number, number, number] = [16.5, 13.5, 11], cuff = (i: 0 | 1) => woolCuff(k, i, MANE, { c: 16, open: openTo(k, i), long: 13, down: 4, tip: 7 }), arm = (i: 0 | 1): Piece[] => [...k.hand(i, { k: 0.86 }), cuff(i), k.arm(i, W3, COAT)];
    const cloud = (n: string, flip: number) => ({ name: n, svg: ((x, y) => mass([poly(oval(x, y - 9, 17, 14, 30)), poly(oval(x - 17 * flip, y - 5, 12, 9, 30)), poly(oval(x + 16 * flip, y - 4, 10, 8, 30))], { c: '#FFF3DC', sh: '#C99A6B', op: 0.3 }, { dx: 5, dy: -5 }))(F.rests[n][0], F.rests[n][1]), on: n, cell: 60, placed: true, fade: `f${n}` } as Art);
    return [
      cloud('dust1', 1), ...k.floor(), { name: 'tail', svg: TAILS(v), on: (p) => F.onChain('tail', p), cell: 7 },
      ...arm(far), ...leg(far), ...leg(near),
      { name: 'body', svg: mass([torso], COAT, { dx: 12, dy: -5, over: fill(belt, TURQ.c) + line(TORSO.ring((t) => collar(t) - 6, v), GOLD.c, 2.6) + line(TORSO.ring((t) => collar(t) + 6, v), GOLD.c, 2.6), cast: [headShade(f, v, F.pose, 3, 10)], dusk: WARM }) + drops + medal, deep: deepLathe(TORSO, v), on: (p) => F.trunk(p[1]), morph: [k.breath()], cell: 7 },
      { name: 'skirt', svg: S.cloth, deep: deepLathe(SKIRT, v), on: skirt, cell: 7 }, { name: 'tassels', svg: S.tassels, deep: deepLathe(SKIRT, v), on: skirt, cell: 6 },
      k.arm(near, W3, COAT), HEAD, ...LOCKS.map(({ at, w }, i): Art => { const P = soften(at.map((p) => F.home.at(p)), 12), m = P.length - 1, mid = P.slice(Math.round(m * 0.14), Math.round(m * 0.9)).map(([x, y]): P2 => [x + w * 0.1, y]); return { name: `lock${i}`, svg: mass([strand(F.home, at, w)], MANE, { dx: 5, dy: -3, over: fill(leaf(mid, w * 0.3, true), MANE.sh, ' fill-opacity=".34"') }), on: (p) => F.onChain(`lock${i}`, p), cell: 6, placed: true }; }),
      ...k.hand(near, { k: 0.86 }), cuff(near), k.arm(near, W3, COAT, { name: 'over0', from: 0.95, when: { by: 'high', is: 0 } }), k.arm(near, W3, COAT, { name: 'over1', from: 0.12, when: { by: 'high', is: 1 } }), cloud('dust0', -1),
    ];
  },
  head(f, v, k, s) {
    const at = v.at.bind(v), z = (p: P3) => v.z(p), up: (p: V3) => Weights = (p) => { const a = soft((-72 - p[1]) / 32), b = soft((-114 - p[1]) / 26); return [['head', 1 - a], ['nape', a * (1 - b)], ['crown', a * b]]; };
    const neck = tube(NECK, [46, 33, 26, 24], v), skull = [SKULL, JOWL, BRIDGE].map((e) => e.outline(v)), nose = NOSE.outline(v), W = Math.sign(v.s) || 1;
    const crest = (i: number): Piece => { const C = CREST[i], up1 = C.map(([x, y, q], j): P3 => [x, y - 12 + j * 1.5, q - 5 - j * 3]); return k.hang(`crest${i}`, mass([brush(v, C, 24), brush(v, up1.slice(0, 4), 13)], MANE, { dx: 6, dy: -4, cast: [i < 2 ? '' : ''] }), { cell: 7, deep: () => -20 }); };
    const ear = (i: number): Art => { const d = i ? 1 : -1, P: P3[] = ([[d * 12, -146, -2], [d * 16, -162, -2], [d * 16, -176, 2], [d * 10, -187, 6]] as P3[]).map(G), q = lock(v, P, 11.5), inn = lock(v, P.map(([x, y, w]): P3 => [x + 1, y + 3, w + 8]), 6.4); return { name: `ear${i}`, svg: mass([q], COAT, { dx: 3, dy: -3, inner: fill(inn, '#E79A7C') }), on: `ear${i}`, deep: () => z([d * 14, 0, 2]), cell: 9 }; };
    // (a white blaze from its forehead down to the nose; the halter: thin, with gold rings)
    const blaze = fill(leaf(soften([[0, -150, 34], [0, -140, 40], [0, -128, 54], [0, -114, 70]].map((p) => at(G(p as P3))), 8), 12, true), MILK), strap = (a: P3[], w: number) => line(curve(a.map((p) => at(G(p)))), TURQ.c, w * 1.2), side = W > 0 ? -1 : 1;
    const halter = strap([[side * 15.5, -106, 58], [side * 14, -118, 62], [0, -125, 62], [-side * 13, -119, 62]], 5.4) + strap([[side * 15.5, -106, 58], [side * 21, -114, 34], [side * 24, -132, 8], [side * 22, -150, -2]], 5) + strap([[side * 23, -138, 14], [side * 17, -151, 30], [0, -156, 34], [-side * 16, -151, 28]], 5), ring = at(G([side * 16, -106, 57]));
    const nostril = fill(NOSE.decal([side * 0.62, -0.26, 0.76], oval(0, 0, 4.4, 5.8, 26, 24), v), INK), lip = [[side * 10, -90.5, 85], [side * 6, -88.5, 92], [-side * 3, -88, 95]].map((p) => at(G(p as P3))), smile = line(curve(lip), INK, 2.6);
    const [well, face, hood] = HOOD.pieces(f, v, { outline: [SHELL.outline(v), neck], cast: [shift(nose, -5, 12), shift(skull.join(''), -5, 10)], rimCast: [shift(nose, -4, 12)] });
    const eyes = [0, 1].flatMap((i) => hoodEye(EYE, i as 0 | 1, v, k, s)), order = z([-10, 0, 0]) > z([10, 0, 0]) ? [1, 0] : [0, 1];
    return [
      crest(2), crest(1), crest(0), { ...(ear(order[0])) }, well, face, { ...(hood as Art), on: up }, ear(order[1]),
      { name: 'crown', svg: mass(skull, COAT, { dx: 7, dy: -7, over: blaze + halter, dusk: WARM }) + mass([poly(oval(ring[0], ring[1], 6.4, 6.4, 26))], GOLD, { dx: 2, dy: -2 }), deep: deepEgg([0, -128, 28], [32, 44, 60], v), on: 'crown', cell: 9 },
      { name: 'nose', svg: mass([nose], DEEP, { dx: 5, dy: -5 }) + nostril + smile, deep: deepEgg([0, -92, 104], [20, 20, 24], v), on: 'crown', cell: 9 },
      ...eyes, k.hang('fore', mass([lock(v, ([[0, -160, 2], [-5, -163, 24], [-11, -149, 43], [-13, -123, 54]] as P3[]).map(G), 14), lock(v, ([[0, -160, 2], [6, -162, 24], [3, -149, 42], [-3, -132, 52]] as P3[]).map(G), 10)], MANE, { dx: 4, dy: -4 }), { deep: () => z([-6, 0, 40]) }),
    ];
  },
  play: {
    open: O, loop: LOOP, base: { w0: 100, w1: 92, crown: 0, ears: 0, tail: 0, wind: 0, lid: 0 }, beats, lag: { crown: 0.05, ears: 0.02, tail: 0.05 }, breaths: 3,
    pins: [{ on: 'grab', at: GRAB, grip: 14, flip: true }, undefined],
    faces: {
      proud: { xp: 'happy', gaze: [0.15, -0.3], act: { mouth: 'smile' } }, whoop: { xp: 'excited', gaze: [0.5, -0.5] }, whoa: { xp: 'wow', gaze: [0.6, 0.2], act: { mouth: 'gasp' } }, sly: { xp: 'happy', gaze: [-0.7, 0], act: { mouth: 'smile', lids: { l: [0.18, 0.12], r: [0.18, 0.12] } } },
      bliss: { xp: 'happy', gaze: [0, 0], act: { mouth: 'smile', lids: { l: [0.85, 0.85], r: [0.85, 0.85], arch: 0.9, shut: true } } }, flat: { xp: 'think', gaze: [0, 0], act: { mouth: 'flat', lids: { l: [0.24, 0.4], r: [0.24, 0.4], arch: 0.05 } } }, blow: { xp: 'think', gaze: [0, -0.9], act: { mouth: 'blow' } }, hope: { xp: 'wow', gaze: [0.1, -0.95], act: { mouth: 'part' } },
      peek: { xp: 'happy', gaze: [-0.35, 0.05], act: { mouth: 'smile' } }, laugh: { xp: 'excited', gaze: [0, 0], act: { mouth: 'cheer', lids: { l: [0.85, 0.85], r: [0.85, 0.85], arch: 1, shut: true } } },
    },
    mood: [[0, 'whoop'], [W.stop + 0.03, 'whoa'], [W.coil + 0.05, 'sly'], [W.rear, 'whoop'], [W.home + 0.06, 'proud'], [W.paw + 0.05, 'sly'], [W.dip + 0.14, 'sly/half'], [W.toss + 0.02, 'bliss'], [W.land + 0.36, 'bliss/half'], [W.land + 0.4, 'flat'], [W.puff1 - 0.03, 'blow'], [W.puff1 + 0.3, 'flat'], [W.puff2 - 0.03, 'blow'], [W.puff2 + 0.22, 'hope'], [W.plop + 0.02, 'flat'], [W.part, 'flat/half'], [W.part + 0.08, 'peek'], [W.flick + 0.02, 'laugh'], [W.rest + 0.2, 'proud/half'], [W.rest + 0.25, 'proud']],
    hands: [[[0, 'loose'], [W.stop, 'open'], [W.coil, 'loose'], [W.toss + 0.02, 'open'], [W.land + 0.4, 'loose'], [W.hand - 0.02, 'half'], [W.part - 0.04, 'pinch'], [W.flick + 0.12, 'open'], [W.rest + 0.1, 'loose']], [[0, 'loose'], [W.stop, 'open'], [W.coil, 'loose'], [W.toss + 0.02, 'open'], [W.sag + 0.08, 'loose']]],
    play({ t, C, beats }) {
      // ---- three bounds, one hoof leading, then a slide to a stop
      const each = W.stop / 3, u = t / each, v0 = 430;
      if (t < W.stop) {
        C.go = -98 - v0 * (W.stop - t); const q = u % 1, a = u * 2 * Math.PI, fly = Math.max(0, 4 * (q / 0.66) * (1 - q / 0.66)) * (q < 0.66 ? 1 : 0); C.up += 27 * fly; C.py += 7 * Math.sin((q < 0.66 ? 0 : (q - 0.66) / 0.34) * Math.PI); C.roll += 6 * Math.cos(a); C.crown += 9 * Math.cos(a - 0.9);
        C.x1 = 34 * Math.cos(a - 0.5); C.y1 = -16 * Math.max(0, Math.sin(a + 0.6)); C.heel1 = 24 * Math.max(0, -Math.cos(a - 0.5)); C.x0 = 32 * Math.cos(a - 1.7) - 8; C.y0 = -18 * Math.max(0, Math.sin(a - 0.6)); C.heel0 = 34 * Math.max(0, -Math.cos(a - 1.7));
        C.a1 += 16 * Math.cos(a - 0.4); C.b1 += 26 * Math.cos(a - 1.1); C.a0 += 16 * Math.cos(a - 1.4); C.b0 += 26 * Math.cos(a - 2.1);
      } else if (t < W.stop + 0.456) C.go = -98 * (1 - (t - W.stop) / 0.456) ** 2;
      // ---- up on one leg, the other three hooves in the air
      const p = beats(W.rear + 0.14, 2, 0.17); C.b1 += p * 20; C.a1 += p * 8; C.y1 += p * 7; const p1 = beats(W.rear + 0.2, 2, 0.17); C.b0 += p1 * 20; C.a0 += p1 * 8;
      for (const a of [W.paw, W.paw + 0.32]) { const q = (t - a) / 0.32; if (q > 0 && q < 1) { C.x1 += q < 0.4 ? 12 * soft(q / 0.4) : 12 - 26 * soft((q - 0.4) / 0.42) + 14 * soft((q - 0.84) / 0.16); C.y1 -= q < 0.4 ? 9 * Math.sin((q / 0.4) * Math.PI) : 0; C.crown += 4 * Math.sin(q * Math.PI); } }
      const j = beats(W.flick + 0.2, 2, 0.17); C.hh += j * 1.6; C.s0 += j * 1.5; C.s1 += j * 1.5;
    },
    will(q) {
      const { t, C, K, F, now, beats } = q, w = C.wind, wave = (n: number, i: number) => 0.09 * Math.sin((t / LOOP) * 2 * Math.PI * n - i * 0.7);
      turn(q, 'nape', 'head', C.crown * 0.4); turn(q, 'crown', 'nape', C.crown * 0.7);
      const tw = Math.max(0, beats(O + 0.2, 0.5, 0.26)) + Math.max(0, beats(W.sag + 0.5, 0.5, 0.24)); turn(q, 'ear0', 'crown', C.ears * 13 - tw * 16); turn(q, 'ear1', 'crown', C.ears * 13);
      for (let i = 1; i < 7; i++) K.tail.bend[i] = [(C.tail * 0.13 + w * 0.16) * (i > 1 ? 1 : 0.6) + wave(3, i) + w * 0.2 * Math.sin(now * 21 - i), 0];
      for (const n of [0, 1, 2]) for (let i = 1; i < 5; i++) K[`crest${n}`].bend[i] = [w * (0.35 + i * 0.13) + wave(3, i + n) * 0.8 + w * 0.22 * Math.sin(now * 23 - i - n * 1.6), 0];
      LOCKS.forEach(({ late, fan }, n) => {
        const P = F.chains[`lock${n}`].s.pts, rest = P.slice(1).map((p, i) => seen([p[0] - P[i][0], p[1] - P[i][1], 0])), L = lies(t - late, rest), over = soft((t - W.toss - 0.1) / 0.3) * (1 - soft((t - W.flick) / 0.3));
        rest.forEach((r, i) => { K[`lock${n}`].bend[i + 1] = [(L[i] - r - over * fan * Math.min(1, i / 2)) * RAD + w * (0.55 + i * 0.1 + n * 0.05 + 0.2 * Math.sin(now * 22 - i - n)) + wave(3, i + n * 0.8) * 0.8, 0]; });
      });
    },
    own(q) {
      const { t, p, P, F } = q;
      // (dust: from the slide, from the stamp, from each scrape)
      const puffs: [string, number, number, number][] = [['dust0', W.stop + 0.05, -60, 1.5], ['dust0', W.down + 0.1, 0, 1], ['dust0', W.paw + 0.2, -8, 0.7], ['dust0', W.paw + 0.52, -8, 0.7], ['dust1', W.stop + 0.2, -46, 1.4], ['dust1', W.down + 0.12, 10, 0.8]];
      p.fdust0 = p.fdust1 = 0;
      // (with her elbow up, the whole arm lies over the hood, not just its end)
      p.high = t > W.hand + 0.06 && t < W.flick + 0.34 ? 1 : 0;
      for (const [k, at, x, size] of puffs) { const u = (t - at) / 0.42; if (u <= 0 || u >= 1) continue; const g = size * (0.45 + 0.75 * (1 - (1 - u) ** 2)), o = add(F.rests[k], [x - 16 * u, -9 * u * size, 0]); P[k] = mat([g, 0, 0, 0, g, 0, 0, 0, 1], o); p[`f${k}`] = 0.95 * (1 - u) ** 1.2; }
      watch(q, [[0, 2], [W.home + 0.1, 1], [W.paw, 2], [W.land, 1], [W.sag, 2], [W.part, 1]], [O + 0.3, W.sag + 0.02, W.part - 0.05, W.rest + 0.1]);
    },
  },
  film: { bg: 'DCC6F2', at: [0, -10], high: 560 },
};
