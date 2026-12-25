// The Date Palm (rare). Black outline: a tall fountain of five fat fronds on a slim trunk that flares at its root. Two groups
// of colour, green crown and amber bark, one accent: the dates hanging by his ear.
// He loves to be looked at; the palm on his head has a will of its own. Its joke: he shows off his crown, the fronds flop
// over his eyes; one puff does nothing, a great blast throws them up and knocks a date loose; he catches it, looks up at
// the palm (did you do that?), it answers with a proud shake; he tosses the date into his mouth.
// It arrives the way a palm does: a date stone in a heap of sand, the tips of the fronds break through, he shoots up and the
// crown bursts open.
import { Lathe, View, fill, leaf, mass, oval, poly, rope, shift, soften, tube, type P2, type P3, type Tone } from '../../costume3d';
import { headShade } from '../common';
import { mat, place, type V3 } from '../../rig/skeleton';
import { HANDS, type Shape } from '../kit/hand';
import { step, weight } from '../kit/steps';
import { HEAD, deepEgg, deepLathe, type Costume, type Move, type Now, type Pose } from '../kit/build';
import { mix, soft, type Frame, type Stance, type SuitPose } from '../kit/frame';
import { leads } from '../kit/mover';
import { Hood, ankleWool, fur, legTube, padFoot, pinch, woolCuff, openTo } from '../kit/parts';

const BARK: Tone = { c: '#7A4428', sh: '#3A1236', op: 0.5, hi: '#A06A44', ink: '#4A2014', inkW: 1.5, back: '#B07A5A' }, SCALE = '#B07A4C', FIBER: Tone = { c: '#7E4526', sh: '#2E120C', op: 0.5, hi: '#A8653A' }, ROOT: Tone = { c: '#6A3A22', sh: '#25100B', op: 0.5, hi: '#8C5634' };
const FROND: Tone = { c: '#56B043', sh: '#0B3A48', op: 0.55, hi: '#B4E36A', ink: '#1C6634', inkW: 1.2 }, UNDER: Tone = { c: '#2E8A45', sh: '#082E3A', op: 0.5, ink: '#14502E', inkW: 1.2 }, DATE: Tone = { c: '#C2521F', sh: '#5A1430', op: 0.5, hi: '#F08A45', ink: '#6E1E10', inkW: 1.2 }, RIB = '#C9EE86';
const SAND: Tone = { c: '#EBC47E', sh: '#9A5A26', op: 0.4, hi: '#FBE1AA' }, WARM: P3 = [0.82, 0.66, 0.6], PAPER = '#E8E2F4';

/** The trunk: one long stiff taper from the hood down to a root that flares over the hips. */
const TORSO = new Lathe([[48, 32, 30], [62, 33, 31, 0, 0], [82, 34, 32, 0, 1], [104, 36, 34, 0, 2], [124, 40, 37, 0, 3], [142, 47, 43, 0, 3], [155, 38, 34, 0, 1], [161, 0, 0]]);
/** The top of the trunk round his face: narrow under the crown, swelling just enough round the face, then running on down into the trunk. */
const SHELL = new Lathe([[-112, 0, 0, 0, -6], [-110, 34, 32, 0, -6], [-102, 52, 50, 0, -5], [-80, 59, 57, 0, -4], [-30, 62, 60, 0, -2], [20, 63, 59, 0, 1], [48, 60, 55, 0, 4], [66, 52, 47, 0, 4], [78, 42, 38, 0, 4], [84, 30, 27, 0, 4]]);
const COLLAR = new Lathe([[50, 36, 34, 0, 3], [60, 40, 38, 0, 3], [74, 38, 36, 0, 2], [88, 34, 32, 0, 2]]);
const CROWN = new Lathe([[-124, 0, 0, 0, -6], [-120, 14, 13, 0, -6], [-113, 24, 22, 0, -6], [-105, 28, 26, 0, -6], [-98, 28, 26, 0, -6]]);
const HOOD = new Hood({ shell: SHELL, tone: BARK, open: [54, 54, 6], rim: [61, 61, 4], rimTone: { c: '#9A5A30', sh: '#3A1236', op: 0.45, hi: '#C08050', ink: '#4A2014', inkW: 1.4 }, lining: '#4A2616', well: '#B9773F', dusk: WARM, sh: [-24, -10] });

/** How he stands: chin up, weight on one leg, a hand on the hip, the other turned up beside his crown: look at it. */
const STANCE: Stance<SuitPose> = { deg: -54, pose: {
  still: true, xp: 'kind', post: { hip: 8, chest: -26, hips: -0.1, shoulders: 0.16 },
  arms: [{ s: [-32, 80, 0], e: [-72, 110, 36], h: [-108, 100, 80], hand: 'palm' }, { s: [32, 75, 0], e: [88, 92, -46], h: [46, 116, -34], ang: 3.05, hand: 'hip' }],
  legs: [[[-18, 140, 2], [-34, 166, 18], [-44, 199, 8]], [[20, 140, 0], [30, 170, -4], [40, 196, -14]]], feet: [{ yaw: 10 }, { yaw: 30, heel: 0.8 }],
  head: { x: -6, turn: 14, tilt: 8, gaze: [0.35, 0.1] },
} };

/** The five fronds in the head's own space, root to tip: the two great arches, the two low ones, the tall one that bows forward over his brow. */
const FRONDS: { pts: P3[]; w: number }[] = [
  { pts: [[-10, -106, 6], [-58, -150, 16], [-118, -134, 22], [-150, -66, 26], [-150, 22, 28]], w: 40 },
  { pts: [[10, -106, 6], [70, -150, 12], [140, -130, 16], [178, -56, 20], [180, 30, 22]], w: 40 },
  { pts: [[0, -112, 18], [14, -194, 26], [70, -230, 38], [128, -204, 48], [150, -130, 56]], w: 48 },
  { pts: [[-4, -112, -20], [-6, -198, -26], [-50, -236, -30], [-104, -214, -26], [-128, -150, -20]], w: 36 },
  { pts: [[-8, -104, 22], [-30, -136, 40], [-74, -122, 52], [-96, -70, 58], [-92, -8, 60]], w: 34 },
];
/** Which fronds are behind (darker) and which one is the big front one. */
const BACK = [false, false, false, true, false];
const LOCK = 4;
/** The tall frond flopped: hanging from its root down over his face. */
const LOCK_DOWN: P3[] = [[0, -106, 30], [-10, -80, 74], [-14, -40, 86], [-6, 4, 84], [8, 52, 78]];
/** The box a frond's picture needs: its points and its width all round. */
const boxOf = (P: P2[], w: number): [number, number, number, number] => { const xs = P.map((p) => p[0]), ys = P.map((p) => p[1]), x0 = Math.min(...xs) - w * 1.8 - 10, y0 = Math.min(...ys) - w * 1.8 - 10; return [x0, y0, Math.max(...xs) + w * 1.8 + 10 - x0, Math.max(...ys) + w * 2.2 + 10 - y0]; };
/** A frond as seen: one strong blade along an amber rib, cut by a few deep notches into lobes that lean to the tip and
 *  hang under their weight; only the last stretch breaks into separate leaflets. The underside is in shade. */
function frondArt(P0: P2[], w: number, back = false): string {
  const P = soften(P0, 24), m = P.length - 1, at = (t: number) => Math.min(m, Math.max(0, t * m));
  const pt = (t: number): P2 => { const x = at(t), i = Math.min(m - 1, Math.floor(x)), f = x - i; return [P[i][0] + (P[i + 1][0] - P[i][0]) * f, P[i][1] + (P[i + 1][1] - P[i][1]) * f]; };
  const dir = (t: number): P2 => { const a = pt(Math.max(0, t - 0.03)), b = pt(Math.min(1, t + 0.03)), l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [(b[0] - a[0]) / l, (b[1] - a[1]) / l]; };
  /** A point off the rib at t: `out` across, `fw` along, hanging by `sag`. */
  const off = (t: number, sd: number, out: number, fw: number, sag: number): P2 => { const [x, y] = pt(t), [dx, dy] = dir(t); return [x - dy * sd * out + dx * fw, y + dx * sd * out + dy * fw + sag]; };
  const wide = (t: number) => w * (0.5 + 0.6 * Math.sin(Math.PI * Math.min(1, 0.12 + t * 1.1)) ** 0.7);
  const lobes = 7, end = 0.96, sides: P2[][] = [];
  for (const sd of [1, -1]) {
    const E: P2[] = [pt(0.02)];
    for (let k = 0; k < lobes; k++) {
      const a = 0.05 + ((end - 0.05) * k) / lobes, b = 0.05 + ((end - 0.05) * (k + 1)) / lobes, L = wide((a + b) / 2), h = L * 0.34;
      E.push(off(a, sd, L * 0.07, 0, 0), off(a + (b - a) * 0.45, sd, L * 0.56, L * 0.1, h * 0.3), off(b, sd, L * 1.16, L * 0.7, h * 1.3), off(b - (b - a) * 0.04, sd, L * 0.46, L * 0.18, h * 0.45), off(b - (b - a) * 0.06, sd, L * 0.07, 0, 0));
    }
    E.push(pt(end + 0.02));
    sides.push(soften(E, 3));
  }
  const blade = poly([...sides[0], ...sides[1].slice().reverse()]);
  const my = (E: P2[]) => E.reduce((a, p) => a + p[1], 0) / E.length, lowE = my(sides[0]) > my(sides[1]) ? sides[0] : sides[1], low = poly([...P.map((p) => p), ...lowE.slice().reverse()]);
  // (the tip: one last pointed leaflet on the rib)
  const tips = [leaf([pt(0.93), pt(0.97), pt(1)], 10, true)];
  const tone = back ? UNDER : FROND, rib = rope(P.slice(0, Math.round(m * 0.97)), P.slice(0, Math.round(m * 0.97)).map((_, i) => Math.max(1.2, 5 * (1 - i / m))));
  return mass([blade, ...tips], tone, { dx: 0, dy: 0, cast: [low] }) + fill(rib, back ? '#3F7D3C' : '#B9C860');
}
/** One date: a long glossy oval with its cap. */
function dateArt(x: number, y: number, a: number, k = 1): string {
  const e = poly(oval(x, y, 7.4 * k, 10.5 * k, 36, a)), g = poly(oval(x - 2.6 * k, y - 4 * k, 2 * k, 3.6 * k, 20, a - 10)), r = (a * Math.PI) / 180;
  return mass([e], DATE, { dx: -3 * k, dy: -3.4 * k }) + fill(g, '#FFD2A0', ' fill-opacity=".8"') + fill(poly(oval(x + Math.sin(r) * 9.6 * k, y - Math.cos(r) * 9.6 * k, 3.6 * k, 2.4 * k, 16, a)), '#E2B23E');
}
/** The bunch by his ear: an amber stalk, dates on short strands; `all`: with the lowest one still on it. */
const BUNCH: [number, number, number][] = [[-8, 26, 14], [12, 22, -16], [-11, 42, 8], [9, 40, -8], [-4, 34, 4], [5, 31, -4], [0, 54, 0]], BK = 1.3;
function bunchArt(at: P2, all: boolean): string {
  const K = (x: number) => x * BK, S: P2[] = soften([at, [at[0] + K(6), at[1] + K(14)], [at[0] + K(8), at[1] + K(30)], [at[0] + K(6), at[1] + K(46)]], 8), stalk = fill(rope(S, S.map((_, i) => 3.6 - i * 0.06)), '#E2A23A');
  return stalk + BUNCH.slice(0, all ? 7 : 6).map(([x, y, r]) => fill(rope([[at[0] + K(6), at[1] + K(y - 12)], [at[0] + K(x * 0.9), at[1] + K(y - 9)]], [1.4 * BK, 1.2 * BK]), '#E2A23A') + dateArt(at[0] + K(x), at[1] + K(y), r, BK)).join('');
}
/** A date palm's bark: the cut bases of old fronds, big shield-shaped boots in staggered rows like roof tiles, each lit on
 *  its rounded top and casting a deep crescent of shade on the row under it; dark fibre shows in the seams. */
function diamonds(L: Lathe, from: number, to: number, v: View, gap = 26, calm?: (t: number, y: number) => boolean): string {
  let s = '';
  const rows: number[] = []; for (let y = to; y >= from; y -= gap) rows.push(y);
  rows.forEach((y, r) => {
    for (let t = -180 + (r % 2) * 36; t < 180; t += 72) {
      if (L.face(t, y, v) < 0.02 || calm?.(t, y)) continue; const w = 38, h = gap * 0.95;
      const boot: P2[] = [[t - w, y - h * 0.55], [t - w * 0.7, y - h * 0.95], [t, y - h * 1.08], [t + w * 0.7, y - h * 0.95], [t + w, y - h * 0.55], [t + w * 0.82, y], [t + w * 0.4, y + h * 0.3], [t, y + h * 0.38], [t - w * 0.4, y + h * 0.3], [t - w * 0.82, y]];
      s += fill(L.patch(boot.map(([a, b]) => [a + 2, b + 7] as P2), v), '#3E180E', ' fill-opacity=".55"') + fill(L.patch(boot, v), SCALE) + fill(L.patch([[t - w * 0.62, y - h * 0.6], [t, y - h * 0.94], [t + w * 0.62, y - h * 0.6], [t + w * 0.3, y - h * 0.48], [t, y - h * 0.6], [t - w * 0.3, y - h * 0.48]], v), '#E2B98A', ' fill-opacity=".8"');
      s += fill(L.patch([[t - 2, y + h * 0.1], [t + 2, y + h * 0.1], [t + 1, y + h * 0.36], [t - 1, y + h * 0.36]], v), '#5C2C18', ' fill-opacity=".6"');
    }
  });
  return s;
}
/** The bark of his hood: the boots all the way up, the pruned stumps under the crown. */
function barkOf(v: View): string {
  return diamonds(SHELL, -90, 70, v, 46, (t, y) => Math.abs(((t + 540) % 360) - 180) > 110 && y > -78);
}
/** The heap of sand it grows out of, the date stone on top, the grains it throws, and the paper under the floor that hides him until he comes up. */
const GROUND = 216, HEAP: P3 = [8, GROUND + 4, 0], STONE: V3 = [8, GROUND - 40, 0];
function heapArt(): { heap: string; stone: string; grains: string; under: string } {
  const [x, y] = HEAP, top: P2[] = Array.from({ length: 41 }, (_, i) => { const t = i / 40, X = x - 112 + 224 * t; return [X, y - 44 * Math.sin(Math.PI * t) ** 0.8 * (1 - 0.08 * Math.sin(t * 19))]; }), heap = poly([...top, [x + 112, y + 6], [x - 112, y + 6]]);
  const lit = poly([...top.slice(4, 22).map(([a, b]): P2 => [a, b + 1]), ...top.slice(4, 22).reverse().map(([a, b]): P2 => [a + 6, b + 12])]);
  const grains = Array.from({ length: 14 }, (_, i) => { const a = Math.PI * (0.08 + (0.84 * i) / 13), r = 30 + (i % 3) * 8; return fill(poly(oval(x + Math.cos(a) * r * -1.4, y - 26 - Math.sin(a) * r * 0.5, 4.4 - (i % 3), 3.6 - (i % 3) * 0.6, 12)), i % 2 ? SAND.c : '#D9A85E'); }).join('');
  return { heap: mass([heap], SAND, { dx: 0, dy: 0, cast: [poly([...top.slice(22), [x + 112, y + 6], [x + 20, y + 6]])], over: fill(lit, SAND.hi!, ' fill-opacity=".7"') }), stone: mass([poly(oval(STONE[0], STONE[1], 9, 13, 36, 8))], { c: '#9A5A32', sh: '#43190E', op: 0.5, hi: '#C98A57' }, { dx: -3, dy: -3 }) + fill(leaf([[STONE[0] + 1, STONE[1] - 9], [STONE[0] + 2, STONE[1]], [STONE[0] + 1, STONE[1] + 9]], 1.6), '#43190E', ' fill-opacity=".6"'), grains, under: fill(`M-400,${GROUND + 3}H400V900H-400Z`, PAPER) };
}

// ---------- the scene
const OPEN = 2.3, LOOP = 9.4;
const T = { show: 0.56, flop: 1.48, blow1: 2.35, fall1: 2.73, inhale: 3.25, blast: 3.76, drop: 3.88, catch: 4.3, look: 4.82, up: 5.4, shake: 5.67, toss: 6.29, gulp: 6.9, chew: 7.08, back: 8.18 };
/** The opening's moments (seconds from the very start). */
const O = { wiggle: 0.35, spike: 0.75, burst: 1.12, land: 1.5, open: 1.62 };
const SHOW: Pose = { px: -8, py: -6, roll: -6, bend: -8, bend2: 0, tall: 1.03, hp: 6, hr: -4, s0: -6, a0: 198, b0: 226, w0: 14, heel1: 30, fan: 1, lid: 0 };
const FLOP: Pose = { px: 6, py: 9, roll: 5, bend: 13, bend2: 0, tall: 0.97, hp: -6, hr: 6, hh: 4, s0: 5, s1: 4, a0: 142, b0: 188, w0: -20, heel1: 12, fan: 0, droop: 1 };
const BLOW: Pose = { hp: 6, hh: 1, py: 6, bend: 6, bend2: 0 };
const INHALE: Pose = { px: -4, py: -5, roll: -3, bend: -11, bend2: 0, tall: 1.05, hp: 12, s0: -8, s1: -8, a0: 150, b0: 214 };
const BLAST: Pose = { pin1: 0, a1: -25, b1: -62, w1: 10, px: 8, py: 6, roll: 7, bend: -17, bend2: 0, tall: 0.97, hp: 18, hr: 4, s0: 2, s1: 2, a0: 168, b0: 236, droop: -0.4, heel1: 4 };
/** Down over the bent knee, the hand out flat under the falling date, eyes on it. */
const CATCH: Pose = { a1: 6, b1: -14, w1: 0, px: -6, py: 13, roll: -4, bend: 14, bend2: 0, tall: 0.96, press: 0.03, hp: -10, hy: -6, hr: -6, s0: 4, a0: 112, b0: 172, w0: -8, droop: 0, heel1: 14 };
const LOOK: Pose = { pin1: 1, a1: 17, b1: 150, w1: 0, px: -2, py: 4, roll: -2, bend: 4, bend2: 0, tall: 1, press: 0, hp: -6, hy: -10, hr: -4, a0: 126, b0: 196 };
/** He looks up at the palm: did you do that? */
const UP: Pose = { px: 4, py: 2, roll: 4, bend: -7, bend2: 0, hp: 16, hy: 6, hr: 8, a0: 128, b0: 200 };
/** Down a little to throw: the date goes up. */
const TOSS: Pose = { px: -4, py: 8, bend: 7, bend2: 0, press: 0.02, hp: 4, hy: 0, hr: -2, a0: 118, b0: 214, w0: 10 };
const GULP: Pose = { px: 2, py: -4, roll: 2, bend: -13, bend2: 0, tall: 1.03, press: 0, hp: 20, hy: 4, hr: 4, a0: 138, b0: 236, w0: 0 };
const BLISS: Pose = { pin1: 0, a1: 34, b1: 214, w1: -8, px: 4, py: 4, roll: 4, bend: 0, bend2: 0, tall: 0.99, hp: 2, hy: 2, hr: 6, s0: 3, s1: 3, a0: 148, b0: 206 };

/** A pose with his weight over one leg (kit/steps.ts weight()), on top of what it already does. */
const W = (P: Pose, on: 0 | 1, k: number): Pose => { const w = weight(on, k); return { ...P, ...Object.fromEntries(Object.entries(w).map(([key, x]) => [key, (P[key] ?? 0) + x])) }; };
const beats: Move[] = [
  // (the opening: under the sand; a wiggle, the frond tips break through, he shoots up, lands, the crown settles)
  { at: -0.05, in: 0.02, feel: 'soft', to: { up: -640, press: 0, fan: 0 } },
  { at: O.spike, in: 0.3, feel: 'soft', to: { up: -410 } },
  { at: O.burst, in: 0.3, feel: 'pop', to: { up: 26, tall: 1.08, py: -6 } },
  { at: O.land, in: 0.12, feel: 'soft', to: { up: 0, tall: 0.94, press: 0.04, py: 6 } },
  { at: O.open, in: 0.36, feel: 'pop', to: { tall: 1, press: 0, py: 0 } },
  // (the round)
  { at: OPEN + T.show, in: 0.28, feel: 'pop', to: W(SHOW, 0, 1.8) },
  { at: OPEN + T.flop, in: 0.26, feel: 'soft', to: W(FLOP, 1, 1.6), lag: leads(0.06, 0, 0.04) },
  { at: OPEN + T.blow1, in: 0.12, feel: 'soft', to: BLOW },
  { at: OPEN + T.fall1, in: 0.22, feel: 'soft', to: { hp: -6, hh: 4, py: 9, bend: 13, bend2: 0 } },
  { at: OPEN + T.inhale, in: 0.36, feel: 'soft', to: W(INHALE, 0, 1.4) },
  { at: OPEN + T.blast, in: 0.14, feel: 'snap', to: W(BLAST, 1, 2) },
  { at: OPEN + T.catch, in: 0.22, feel: 'pop', to: W(CATCH, 0, 2.2), lag: leads(0, 0.04, 0) },
  { at: OPEN + T.look, in: 0.3, feel: 'soft', to: W(LOOK, 1, 1.2) },
  { at: OPEN + T.up, in: 0.2, feel: 'pop', to: W(UP, 0, 1.8), lag: leads(0, 0.05, 0.08) },
  { at: OPEN + T.toss, in: 0.16, feel: 'soft', to: W(TOSS, 1, 1.6) },
  { at: OPEN + T.gulp, in: 0.14, feel: 'pop', to: GULP },
  { at: OPEN + T.chew, in: 0.4, feel: 'soft', to: W(BLISS, 1, 1.2) },
  { at: OPEN + T.back, in: 0.34, feel: 'pop', to: 'rest', lag: { hy: 0.06, hp: 0.06, hr: 0.05 } },
  // (his feet: a real step with most changes, so the weight goes somewhere; back in place at rest, the back foot lifted again)
  ...step(0, OPEN + T.show - 0.04, -20), ...step(1, OPEN + T.flop - 0.04, 14), ...step(0, OPEN + T.inhale, 0), ...step(1, OPEN + T.blast, 30, { in: 0.2 }),
  ...step(0, OPEN + T.catch - 0.06, -14, { in: 0.2 }), ...step(1, OPEN + T.look, 0), ...step(0, OPEN + T.up - 0.04, -22), ...step(1, OPEN + T.toss - 0.04, -4),
  ...step(0, OPEN + T.chew, 0), ...step(1, OPEN + T.back - 0.04, 0, { y: 24, flat: 44 }),
];

/** Where the date lies in his open hand, and where his mouth is, both as drawn. */
const inPalm = (F: Frame): V3 => { const [, e, w] = F.arms[0], a = Math.atan2(w[1] - e[1], w[0] - e[0]); return [w[0] + Math.cos(a) * 30 + Math.sin(a) * 6, w[1] + Math.sin(a) * 30 - Math.cos(a) * 6 - 10, 0]; };
const MOUTH: V3 = [-14, 44, 0];
/** Palm up, seen from its side, to offer: the four fingers together underneath, a little cupped, the thumb lying in front. */
const TRAY: Shape = { ...HANDS.flat, tilt: -0.25, F: [[4, 21, 0.02, 5.6], [0.5, 22.5, 0, 5.8], [-3, 21, -0.02, 5.6], [-6.5, 17, -0.04, 5]], curl: -0.12, bend: 0.3,
  thumb: [[-9, -2], [-2, -9], [7, -12], [15, -11]], tw: [7, 5.4], over: true };
const ID = [1, 0, 0, 0, 1, 0, 0, 0, 1], ease = (t: number) => soft(t);

export const palm2: Costume = {
  id: 'palm2', who: { body: 0, skin: 2, hair: 1, beard: 1 }, stance: STANCE, heads: [0, 32], swaps: [15], film: { bg: PAPER.slice(1), at: [6, -20], high: 620 },
  chains(F) {
    const fr = (q: P3[]) => ({ on: 'head', s: { pts: F.inHead(...q), firm: [30, 16] as [number, number], keep: 0.55, most: 0.9 } });
    return { ...Object.fromEntries(FRONDS.map((q, i) => [`frond${i}`, fr(q.pts)])), lockd: { on: 'head', s: { pts: F.inHead(...LOCK_DOWN), firm: [24, 14], keep: 0.5, most: 0.6, weight: 900 } } };
  },
  own: (F) => ({ date: { on: 'head', at: F.inHead([70 + 4 + BUNCH[6][0] * BK, -84 + BUNCH[6][1] * BK, 12])[0] }, stone: { on: 'world', at: STONE }, heap: { on: 'world', at: [HEAP[0], HEAP[1], 0] } }),
  body(f, F, k) {
    const v = F.view, legs = F.pose.legs, L = legTube([21, 20, 17, 14.5, 13.5]), D = legs.map((q) => tube(L.pts(q), L.w, v, 9)), torso = TORSO.outline(v), collarD = COLLAR.outline(v, undefined, fur(14, 80, 12, v.deg, 8, 5));
    // (the trunk: stacked rings, a woven sash of palm leaf at the waist)
    let bark = '';
    bark += diamonds(TORSO, 62, 150, v, 40);
    const sashY = (th: number) => 118 + 2 * (1 - Math.cos((th * Math.PI) / 180)), row = (q: number) => Array.from({ length: 41 }, (_, i): P2 => { const t = -v.deg - 90 + i * 4.5; return [t, sashY(t) + q]; });
    const under = TORSO.patch([...row(5), ...row(10).reverse()], v), sash = `<path d="${TORSO.ring(sashY, v)}" stroke="#E9C46A" stroke-width="10" fill="none"/><path d="${TORSO.ring((th) => sashY(th) - 1.5, v)}" stroke="#F7DE93" stroke-width="3" fill="none"/>`;
    const [h, kn, a] = legs[F.near].map((p) => v.at(p)), side = [52, 72, 92, 112, 126].map((y): P2 => [v.x(TORSO.pt(Math.round(-v.deg) + 33 + (y > 100 ? (y - 100) * 0.35 : 0), y)), y]), day = poly([...soften([...side, [h[0] + 12, h[1] + 8], [kn[0] + 8, kn[1] - 2], [(kn[0] + a[0]) / 2 + 6, (kn[1] + a[1]) / 2], [a[0] + 5, a[1] + 8]], 9), [-260, 240], [-260, 40]]);
    const far = F.far, near = F.near, trunkDeep = deepLathe(TORSO, v), nearLeg = deepEgg([22, 160, 4], [32, 60, 30], v), wraps = [0, 1].map((i) => ankleWool(k, i as 0 | 1, FIBER, { w: 21 })), foot = (i: 0 | 1) => k.foot(i, padFoot(k, i, ROOT, '#C98A57', { toes: [[0, 17]], cast: [shift(wraps[i].D, 2, 4)] })), wrap = (i: 0 | 1) => ({ name: `wrap${i}`, svg: wraps[i].svg, on: `cuff${i}`, cell: 40 });
    const H = heapArt();
    return [
      ...k.floor({ rx: 70 }),
      ...k.hand(0, { shapes: { tray: TRAY } }), k.arm(0, [16, 13, 11.5], BARK), woolCuff(k, 0, FROND, { open: openTo(k, 0), points: 4, tip: 11 }),
      // (the date he offers you, on his open palm)
      { name: 'offer', svg: (() => { const q = inPalm(F); return dateArt(q[0] - 2, q[1] + 1, -72, BK * 1.3); })(), on: 'hand0', cell: 40, when: { by: 'drop', is: 0 } },
      { name: 'legFar', svg: mass([D[far]], BARK, { dx: -10, dy: -6, cast: [shift(torso, 3, 9), pinch(v, legs[far])] }), on: (p) => F.leg(far, p[0], p[1]), cell: 7 }, foot(far), wrap(far),
      { name: 'body', svg: mass([torso, D[near]], BARK, { dx: -99, dy: 0, lit: [day], cast: [shift(collarD, 3, 8), pinch(v, legs[near]), under], over: bark + sash, dusk: WARM }), deep: (x, y) => mix(trunkDeep(x, y), nearLeg(x, y), soft((y - 134) / 26)), on: (p) => (p[1] < 134 ? F.trunk(p[1]) : F.leg(near, p[0], p[1])), morph: [k.breath()], cell: 6.5 }, foot(near), wrap(near),
      { name: 'collar', svg: mass([collarD], FIBER, { dx: -99, dy: 0, lit: [shift(COLLAR.outline(v), -24, 6)], cast: [headShade(f, v, F.pose, 4, 13)] }), deep: deepLathe(COLLAR, v), on: 'neck', cell: 10 },
      HEAD,
      ...k.hand(1), k.arm(1, [16, 13, 11.5], BARK), woolCuff(k, 1, FROND, { open: openTo(k, 1), points: 4, tip: 11 }),
      // (the date that falls: it goes where the scene puts it)
      { name: 'date', svg: dateArt(F.own.date.at[0], F.own.date.at[1], 0, BK), on: 'date', cell: 40, placed: true, when: { by: 'drop', is: 1 } },
      // (the opening's sand: the paper under the floor, the grains, the heap, the stone)
      { name: 'under', svg: H.under, box: [-400, GROUND + 3, 800, 700], on: 'world', cell: 200, placed: true, when: { by: 'born', is: 0 } },
      { name: 'grains', svg: H.grains, on: 'world', cell: 30, placed: true, when: { by: 'born', is: 0 }, morph: [{ by: 'spray', d: (p) => [(p[0] - HEAP[0]) * 1.8, -60 - Math.abs(p[0] - HEAP[0]) * 0.4, 0] }] },
      { name: 'heap', svg: H.heap, on: 'heap', cell: 20, placed: true, when: { by: 'born', is: 0 } },
      { name: 'stone', svg: H.stone, on: 'stone', cell: 40, placed: true, when: { by: 'born', is: 0 } },
    ];
  },
  head(f, v, k, s) {
    const z = (p: P3) => v.z(p), [well, face, hood] = HOOD.pieces(f, v, { on: barkOf(v) });
    const crown = mass([CROWN.outline(v, undefined, fur(10, -90, 16, v.deg, 4, 3))], FROND, { dx: -8, dy: -5 });
    const fr = FRONDS.map((q, i) => ({ i, z: z(q.pts[2]), art: k.hang(`frond${i}`, frondArt(q.pts.map((p) => v.at(p)), q.w, BACK[i]), { box: boxOf(q.pts.map((p) => v.at(p)), q.w), deep: () => z(q.pts[2]) + 30, cell: 9, ...(i === LOCK ? { when: { by: 'lockhead', is: s * 2 } } : {}) }) }));
    const hang = v.at([70, -84, 12]), at: P2 = [hang[0] + 4, hang[1]], bunch = (all: boolean) => ({ name: `bunch${all ? '' : 'less'}`, svg: bunchArt(at, all), on: 'head', deep: () => z([70, -84, 12]) + 40, cell: 40, when: { by: 'drophead', is: s * 2 + (all ? 0 : 1) } });
    const lockd = k.hang('lockd', frondArt(LOCK_DOWN.map((p) => v.at(p)), 34), { box: boxOf(LOCK_DOWN.map((p) => v.at(p)), 32), deep: () => 120, cell: 9, when: { by: 'lockhead', is: s * 2 + 1 } });
    return [...fr.filter((q) => q.z < -10).map((q) => q.art), well, face, hood, { name: 'crown', svg: crown, on: 'head', deep: () => z([0, -100, 0]), cell: 20 }, ...fr.filter((q) => q.z >= -10).sort((a, b) => a.z - b.z).map((q) => q.art), bunch(true), bunch(false), lockd];
  },
  play: {
    open: OPEN, loop: LOOP, base: { heel1: 44, y1: -24 }, beats, lag: { fan: 0.08, droop: 0.1 }, smear: [{ at: OPEN + T.blast + 0.05, dx: 8, k: 0.14 }],
    faces: {
      // (the opening: squeezed shut down there, then out, wide)
      shut: { xp: 'think', gaze: [0, 0.2], act: { mouth: 'grit', lids: { l: [0.7, 0.8], r: [0.7, 0.8], shut: true } } }, out: { xp: 'excited', gaze: [-0.2, -0.6], act: { mouth: 'cheer' } },
      grin: { xp: 'happy', gaze: [-0.3, -0.3] }, show: { xp: 'excited', gaze: [-0.1, -0.2], act: { mouth: 'smile', lids: { l: [0.1, 0.25], r: [0.1, 0.25] } } },
      flat: { xp: 'think', gaze: [0.1, -0.85], act: { mouth: 'flat', lids: { l: [0.46, 0.5], r: [0.46, 0.5] } } }, puff: { xp: 'think', gaze: [0.1, -0.9], act: { mouth: 'blow', lids: { l: [0.3, 0.42], r: [0.3, 0.42] } } },
      fed: { xp: 'think', gaze: [0.2, -0.8], act: { mouth: 'side', lids: { l: [0.55, 0.6], r: [0.55, 0.6] } } }, fill: { xp: 'think', gaze: [0, -0.9], act: { mouth: 'grit', lids: { l: [0.62, 0.7], r: [0.62, 0.7], shut: true } } },
      blast: { xp: 'think', gaze: [0, -0.9], act: { mouth: 'blow', lids: { l: [0.66, 0.74], r: [0.66, 0.74], shut: true } } },
      oh: { xp: 'wow', gaze: [-0.6, -0.9], act: { mouth: 'oh' } }, track: { xp: 'wow', gaze: [-0.7, 0.6], act: { mouth: 'gasp' } }, got: { xp: 'excited', gaze: [-0.8, 0.7], act: { mouth: 'cheer' } },
      ask: { xp: 'think', gaze: [0.2, -1], act: { mouth: 'side', lids: { l: [0.08, 0.44], r: [0.08, 0.44], arch: 0.1 } } }, sure: { xp: 'happy', gaze: [0.2, -1], act: { mouth: 'smile' } },
      aim: { xp: 'excited', gaze: [-0.3, -0.9], act: { mouth: 'gasp' } }, chew: { xp: 'happy', gaze: [0, 0], act: { mouth: 'flat', lids: { l: [0.7, 0.8], r: [0.7, 0.8], arch: -0.3, shut: true } } }, mmm: { xp: 'happy', gaze: [0, 0], act: { mouth: 'smile', lids: { l: [0.7, 0.8], r: [0.7, 0.8], arch: -0.3, shut: true } } },
      part: { xp: 'excited', gaze: [-0.3, -0.4], act: { mouth: 'part' } },
      host: { xp: 'think', gaze: [0.35, 0.1], act: { mouth: 'smile', low: [0.45, 0.45] } },
    },
    mood: [[0, 'shut'], [O.burst + 0.04, 'part'], [O.burst + 0.08, 'out'], [O.open + 0.5, 'part'], [O.open + 0.56, 'grin'],
      [OPEN + T.show, 'show'], [OPEN + T.flop + 0.12, 'flat'],
      [OPEN + T.blow1, 'puff'], [OPEN + T.fall1 + 0.08, 'fed'], [OPEN + T.inhale, 'fill'], [OPEN + T.blast, 'blast'], [OPEN + T.drop + 0.2, 'track'], [OPEN + T.catch + 0.1, 'got'],
      [OPEN + T.up, 'ask'], [OPEN + T.shake + 0.3, 'sure'], [OPEN + T.toss - 0.1, 'aim'], [OPEN + T.chew, 'chew'], [OPEN + T.chew + 0.6, 'mmm'],
      [OPEN + T.back + 0.12, 'host']],
    hands: [[[0, 'loose'], [O.burst, 'open'], [OPEN + T.show, 'open'], [OPEN + T.flop + 0.05, 'loose'], [OPEN + T.catch - 0.12, 'open'], [OPEN + T.toss + 0.2, 'open'], [OPEN + T.gulp + 0.1, 'loose'], [OPEN + T.back, 'tray']], [[0, 'hip'], [OPEN + T.blast - 0.04, 'open'], [OPEN + T.look + 0.1, 'hip'], [OPEN + T.chew, 'flat'], [OPEN + T.back, 'hip']]],
    will({ t, C, K }) {
      // (each frond bends down from its root when it wilts, up when it is fanned; )
      FRONDS.forEach((q, i) => {
        const P = q.pts, d = Math.sign(P[4][0] - P[0][0] || 1), c = K[`frond${i}`], share = [0, 0.34, 0.42, 0.5, 0.42];
        const th = Math.atan2(P[2][0] - P[0][0], -(P[2][1] - P[0][1])), sp = C.spike ?? 0;
        for (let j = 1; j < 5; j++) c.bend[j] = [(d * (C.droop ?? 0) * share[j] * (i === LOCK ? 1.4 : 1) - d * (C.fan ?? 0) * 0.16 * share[j]) + sp * (j === 1 ? -th * 0.9 : -d * 0.42) + 0.04 * Math.sin(((t - OPEN) / LOOP) * 6 * Math.PI + i + j * 0.6), 0];
      });
    },
    play({ C, beats }) { const pat = beats(OPEN + T.chew + 0.2, 3, 0.3); C.b1 += pat * 9; C.a1 += pat * 3; },
    own(q: Now) {
      const { t, p, P, F, C, K } = q, o = t - OPEN, born = t >= O.land + 0.3 ? 1 : 0;
      p.born = born; p.spray = t < O.burst ? 0 : Math.min(1.4, (t - O.burst) * 3.2);
      // (the heap shivers, then sinks away as he comes out; the stone rides up on the frond tips, then is thrown off)
      const shiver = t > O.wiggle && t < O.burst ? Math.sin((t - O.wiggle) * 46) * 0.04 * Math.min(1, (t - O.wiggle) * 4) : 0, sink = soft((t - O.burst) / 0.3);
      P.heap = mat([1 + shiver, 0, 0, 0, Math.max(0.02, 1 - shiver - sink), 0, 0, 0, 1], [HEAP[0], HEAP[1], 0]);
      const lift = t < O.spike ? 0 : t < O.burst ? soft((t - O.spike) / 0.35) * 26 : 0, fly = Math.max(0, t - O.burst);
      P.stone = mat(ID, [STONE[0] - fly * 640, STONE[1] - lift - fly * 760 + fly * fly * 700, 0]);
      p.lock = o > T.flop + 0.1 && o < T.blast + 0.04 ? 1 : 0; p.lockhead = p.head * 2 + p.lock;
      // (the forelock lifts on the puff and falls back)
      const puff = o > T.blow1 && o < T.fall1 + 0.2 ? Math.sin(Math.min(1, (o - T.blow1) / (T.fall1 + 0.2 - T.blow1)) * Math.PI) : 0;
      const push = o > T.fall1 + 0.16 && o < T.inhale ? Math.sin(Math.min(1, (o - T.fall1 - 0.16) / (T.inhale - T.fall1 - 0.16)) * Math.PI) : 0;
      for (let j = 1; j < 5; j++) K.lockd.bend[j] = [puff * [0, -0.5, -0.4, -0.3, -0.2][j] - push * [0, 0, 0.12, 0.3, 0.4][j], 0];
      // ---- the date: on the bunch; knocked loose, it falls into his hand, rides it, is tossed up and gone into his mouth
      const drop = o > T.drop && o < T.gulp + 0.02 ? 1 : 0; p.drop = drop; p.drophead = p.head * 2 + (o > T.drop && o < T.back + 0.3 ? 1 : 0);
      if (drop) {
        const top = place(P.head, F.rests.head, F.own.date.at), hand = place(P.hand0, F.rests.hand0, inPalm(F)), mouth = place(P.head, F.rests.head, MOUTH);
        let at: V3 = hand;
        const f1 = (o - T.drop) / (T.catch + 0.02 - T.drop), f2 = (o - (T.toss + 0.08)) / (T.gulp - T.toss - 0.08);
        if (f1 < 1) { const u = f1 * f1; at = [mix(top[0], hand[0], ease(f1)), mix(top[1], hand[1], u), 0]; }
        else if (f2 > 0) { const u = Math.min(1, f2); at = [mix(hand[0], mouth[0], u), mix(hand[1], mouth[1], u) - 4 * u * (1 - u) * 120, 0]; }
        P.date = mat(ID, at);
      }
      void C;
    },
  },
};
