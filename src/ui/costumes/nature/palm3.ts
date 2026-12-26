// The Date Palm (rare). Black outline: a tall fountain of five fat fronds on a slim trunk that flares at its root. Two groups
// of colour, green crown and amber bark, one accent: the dates hanging by his ear.
// He loves to be looked at; the palm on his head has a will of its own. Its joke: he shows off his crown, the fronds flop
// over his eyes; one puff does nothing, a great blast throws them up and knocks a date loose; he catches it, looks up at
// the palm (did you do that?), it answers with a proud shake; he tosses the date into his mouth.
// It arrives the way a palm does: a date stone in a heap of sand, the tips of the fronds break through, he shoots up and the
// crown bursts open.
import { Lathe, View, fill, leaf, mass, oval, poly, rope, shift, soften, tube, type P2, type P3, type Tone } from '../../costume3d';
import { headShade } from '../common';
import { COSTUME_KIT } from '../../figure';
import { inkArm } from '../kit/stuff';
import { mat, place, type V3 } from '../../rig/skeleton';
import { HANDS, type Shape } from '../kit/hand';
import { step, weight } from '../kit/steps';
import { HEAD, acting, mouthAt, deepEgg, deepLathe, type Costume, type Move, type Now, type Pose } from '../kit/build';
import { reach } from '../kit/real';
import { Frame, mix, soft, type Stance, type SuitPose } from '../kit/frame';
import { leads, beatsOf } from '../kit/mover';
import { Hood, ankleWool, fur, legTube, padFoot, pinch, woolCuff, openTo } from '../kit/parts';

/** Loose date-gold trousers under the bark coat, so his legs read apart from the trunk. */
const SIRWAL: Tone = { c: '#E89B30', sh: '#8E3E16', op: 0.5, ink: '#6A2E0E', inkW: 1.4 };
/** The short sleeveless coat: the bark a step lighter than the hood. */
const COAT: Tone = { c: '#A66A3E', sh: '#4A1C30', op: 0.45, hi: '#C8935F', ink: '#5A2C16', inkW: 1.4, back: '#C08A62' };
const BARK: Tone = { c: '#7A4428', sh: '#3A1236', op: 0.5, hi: '#A06A44', ink: '#4A2014', inkW: 1.5, back: '#B07A5A' }, SCALE = '#B07A4C', FIBER: Tone = { c: '#7E4526', sh: '#2E120C', op: 0.5, hi: '#A8653A' }, ROOT: Tone = { c: '#6A3A22', sh: '#25100B', op: 0.5, hi: '#8C5634' };
const FROND: Tone = { c: '#56B043', sh: '#0B3A48', op: 0.55, hi: '#B4E36A', ink: '#1C6634', inkW: 1.2 }, UNDER: Tone = { c: '#2E8A45', sh: '#082E3A', op: 0.5, ink: '#14502E', inkW: 1.2 }, DATE: Tone = { c: '#C2521F', sh: '#5A1430', op: 0.5, hi: '#F08A45', ink: '#6E1E10', inkW: 1.2 }, RIB = '#C9EE86';
const SAND: Tone = { c: '#EBC47E', sh: '#9A5A26', op: 0.4, hi: '#FBE1AA' }, WARM: P3 = [0.82, 0.66, 0.6], PAPER = '#E8E2F4';

/** The trunk: one long stiff taper from the hood down to a root that flares over the hips. */
const TORSO = new Lathe([[48, 32, 30], [62, 33, 31, 0, 0], [82, 34, 32, 0, 1], [104, 36, 34, 0, 2], [124, 40, 37, 0, 3], [142, 47, 43, 0, 3], [155, 38, 34, 0, 1], [161, 0, 0]]);
/** The top of the trunk round his face: narrow under the crown, swelling just enough round the face, then running on down into the trunk. */
const SHELL = new Lathe([[-112, 0, 0, 0, -6], [-110, 34, 32, 0, -6], [-102, 52, 50, 0, -5], [-80, 68, 66, 0, -4], [-30, 78, 76, 0, -2], [20, 79, 75, 0, 1], [48, 70, 65, 0, 4], [66, 52, 47, 0, 4], [78, 42, 38, 0, 4], [84, 30, 27, 0, 4]]);
/** A calm hem of a few big round scales. */
const scales = (m: number, y: number, len: number, from = 0) => Object.assign((th: number) => { const q = ((((th + from) % 360) + 360) % 360) / 360 * m, t = q - Math.floor(q); return y + len * Math.sin(Math.PI * t) ** 0.5; }, { fine: 260 });
/** The tunic's skirt: the bark hangs straight over the seat to mid-thigh, its hem cut in leaf-base points. */
const TUNIC = new Lathe([[116, 40, 37, 0, 2], [128, 46, 42, 0, 3], [138, 49, 45, 0, 3], [146, 50, 46, 0, 3]]);
const COLLAR = new Lathe([[50, 36, 34, 0, 3], [60, 40, 38, 0, 3], [74, 38, 36, 0, 2], [88, 34, 32, 0, 2]]);
const CROWN = new Lathe([[-124, 0, 0, 0, -6], [-120, 14, 13, 0, -6], [-113, 24, 22, 0, -6], [-105, 28, 26, 0, -6], [-98, 28, 26, 0, -6]]);
const HOOD = new Hood({ shell: SHELL, tone: BARK, open: [70, 68, 6], rim: [77, 75, 4], rimTone: { c: '#9A5A30', sh: '#3A1236', op: 0.45, hi: '#C08050', ink: '#4A2014', inkW: 1.4 }, lining: '#A0643A', well: '#D9A066', dusk: WARM, sh: [-24, -10] });

/** How he stands: chin up, weight on one leg, a hand on the hip, the other turned up beside his crown: look at it. */
const STANCE: Stance<SuitPose> = { deg: -54, pose: {
  still: true, xp: 'kind', post: { hip: 8, chest: -26, hips: -0.1, shoulders: 0.16 },
  arms: [{ s: [-32, 80, 0], e: [-46, 116, -34], h: [-16, 134, -50], hand: 'palm' }, { s: [32, 75, 0], e: [80, 96, -40], h: [70, 106, -26], ang: 3.05, hand: 'hip' }],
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
const GROUND = 216, HEAP: P3 = [8, GROUND + 4, 0], STONE: V3 = [8, GROUND - 40, 0], SPROUT: V3 = [8, GROUND - 50, 0];
function heapArt(): { heap: string; stone: string; grains: string; under: string } {
  const [x, y] = HEAP, top: P2[] = Array.from({ length: 41 }, (_, i) => { const t = i / 40, X = x - 112 + 224 * t; return [X, y - 44 * Math.sin(Math.PI * t) ** 0.8 * (1 - 0.08 * Math.sin(t * 19))]; }), heap = poly([...top, [x + 112, y + 6], [x - 112, y + 6]]);
  const lit = poly([...top.slice(4, 22).map(([a, b]): P2 => [a, b + 1]), ...top.slice(4, 22).reverse().map(([a, b]): P2 => [a + 6, b + 12])]);
  const grains = Array.from({ length: 14 }, (_, i) => { const a = Math.PI * (0.08 + (0.84 * i) / 13), r = 30 + (i % 3) * 8; return fill(poly(oval(x + Math.cos(a) * r * -1.4, y - 26 - Math.sin(a) * r * 0.5, 4.4 - (i % 3), 3.6 - (i % 3) * 0.6, 12)), i % 2 ? SAND.c : '#D9A85E'); }).join('');
  return { heap: mass([heap], SAND, { dx: 0, dy: 0, cast: [poly([...top.slice(22), [x + 112, y + 6], [x + 20, y + 6]])], over: fill(lit, SAND.hi!, ' fill-opacity=".7"') }), stone: mass([poly(oval(STONE[0], STONE[1], 9, 13, 36, 8))], { c: '#9A5A32', sh: '#43190E', op: 0.5, hi: '#C98A57' }, { dx: -3, dy: -3 }) + fill(leaf([[STONE[0] + 1, STONE[1] - 9], [STONE[0] + 2, STONE[1]], [STONE[0] + 1, STONE[1] + 9]], 1.6), '#43190E', ' fill-opacity=".6"'), grains, under: fill(`M-400,${GROUND + 3}H400V900H-400Z`, PAPER) };
}

// ---------- the scene
const OPEN = 2.9, LOOP = 12.0;
/** The round, in clear beats (seconds from OPEN): he offers you a date, waits, you don't take it, he looks left and right,
 *  eats it himself, is caught with his cheeks full, gulps, and picks a new one from his bunch for you. */
const S = { stretch: 0.3, copy: 1.0, notice: 1.55, gale: 2.35, edge: 2.95, sway: 3.35, dip: 3.98, leap: 4.14, catch: 4.44, out: 5.15, lift: 6.2, duck: 6.8, push: 7.0, level: 7.55, neck: 7.95, necked: 9.05, laugh: 9.1, down: 10.9, hop: 10.6, land: 11.12, rest: 11.4 };
const CARRY = ((globalThis as { CAR?: number[] }).CAR ?? [100, 200, 10, 30]);
const feetless = (P: Pose): Pose => { const { x0, y0, heel0, x1, y1, heel1, ...q } = P; void x0; void y0; void heel0; void x1; void y1; void heel1; if (q.b0 === 64) q.b0 = 424; return q as Pose; };
const T = { offer: 0.3, wait: 1.05, droop: 1.85, left: 2.55, right: 3.3, eat: 4.05, chew: 4.3, caught: 5.15, gulp: 6.05, pluck: 6.7, offer2: 7.4, back: 8.5 };
/** The opening's moments (seconds from the very start): the stone shakes, cracks, a sprout peeks out and looks round,
 *  then he rises out of the sand, stretched, lands and settles. */
const O = { wiggle: 0.15, crack: 0.5, peek: 0.6, left: 0.95, right: 1.25, burst: 1.55, land: 2.25, open: 2.37 };
/** Here, for you: a step towards us, leaning in, the date held out on his open palm. */
const OFFER: Pose = { px: -10, py: 6, roll: -4, bend: 12, bend2: 0, tall: 0.98, hp: -8, hr: -6, hy: 0, s0: 2, a0: 104, b0: 164, w0: -6, droop: 0 };
/** Waiting: up on his toes, leaning further, his head tipped: go on. */
const WAIT: Pose = { px: -22, py: -10, roll: -9, bend: 24, bend2: 0, tall: 1.06, hp: 2, hr: -16, hy: 0, s0: -8, s1: -6, a0: 92, b0: 150, w0: -14, droop: -0.2, fan: 0.4 };
/** You did not take it: he sags, the hand sinks back, the crown wilts a little. */
const DROOP: Pose = { pin1: 0, a1: -18, b1: 300, w1: 20, px: 2, py: 14, roll: 4, bend: 20, bend2: 0, tall: 0.94, hp: -16, hr: 4, hy: 0, s0: 9, s1: 9, a0: 128, b0: 190, w0: 4, droop: 0.32 };
/** Is anyone looking? hunched, the date pulled to his chest, a look over one shoulder, then the other. */
const LEFT: Pose = { pin1: 0, a1: 30, b1: 206, w1: -8, px: -6, py: 11, roll: -6, bend: 22, bend2: 0, tall: 0.93, hp: -6, hr: -4, hy: -26, s0: 4, s1: 0, a0: 152, b0: 232, w0: 0, droop: 0.1 };
const RIGHT: Pose = { pin1: 0, a1: 30, b1: 206, w1: -8, px: 6, py: 11, roll: 5, bend: 22, bend2: 0, tall: 0.93, hp: -6, hr: 6, hy: 24, s0: 4, s1: 0, a0: 150, b0: 230, w0: 0, droop: 0.1 };
/** In it goes: head back, hand to his mouth. */
const EAT: Pose = { pin1: 0, a1: 36, b1: 214, w1: -8, px: 2, py: -4, roll: 2, bend: -12, bend2: 0, tall: 1.03, hp: 18, hr: 4, hy: 0, s0: -4, a0: 138, b0: 236, w0: 0, droop: -0.2 };
/** Mmm: eyes shut, swaying, a hand flat on his chest. */
const CHEW: Pose = { pin1: 0, a1: 30, b1: 206, w1: -8, px: 4, py: 4, roll: 4, bend: 0, bend2: 0, tall: 0.99, hp: 2, hr: 8, hy: 0, s0: 3, s1: 3, a0: 148, b0: 206, droop: 0 };
/** Caught: frozen stiff and tall, shoulders up, cheeks full, the free arm flung out. */
const CAUGHT: Pose = { pin1: 0, a1: -30, b1: 318, w1: 14, px: 6, py: -14, roll: 2, bend: -8, bend2: 0, tall: 1.1, hp: 8, hr: 0, hy: 0, s0: -14, s1: -14, a0: 168, b0: 208, w0: 0, droop: -0.8, fan: 1.6 };
/** Gulp, and a sheepish grin, head on one side, the hand back on his hip. */
const GULP: Pose = { pin1: 1, a1: 17, b1: 150, w1: 0, px: 2, py: 8, roll: 2, bend: 6, bend2: 0, tall: 0.97, hp: -10, hr: 12, hy: 0, s0: 9, s1: 9, fan: 0, a0: 140, b0: 214, droop: 0 };
/** He reaches up behind his ear and picks one from the bunch, his head leaning to the tug. */
const PLUCK: Pose = { px: -2, py: -4, roll: -3, bend: -6, bend2: 0, tall: 1.04, hp: 4, hr: 12, hy: 10, s0: -8, a0: 194, b0: 244, w0: 10, droop: 0 };
/** Here, a new one: a big step in, the other arm opening wide. */
const OFFER2: Pose = { pin1: 0, a1: -24, b1: 300, w1: 10, px: -14, py: 8, roll: -5, bend: 14, bend2: 0, tall: 0.98, hp: -6, hr: -8, hy: 0, s0: 0, s1: -4, a0: 100, b0: 160, w0: -8, droop: 0 };

/** A pose with his weight over one leg (kit/steps.ts weight()), on top of what it already does. */
const W = (P: Pose, on: 0 | 1, k: number): Pose => { const w = weight(on, k); return { ...P, ...Object.fromEntries(Object.entries(w).map(([key, x]) => [key, (P[key] ?? 0) + x])) }; };
/** The sapling story's held stills (beats 4 and 5), switched by globalThis.PAL; null = the film. */
const PAL = ((globalThis as { PAL?: number }).PAL ?? null) as 1 | 2 | 3 | 4 | 5 | null;
/** 4: a long lunge, the falling pot caught low in both hands just before the floor. */
const LUNGE: Pose = { px: -12, py: 14, roll: -20, bend: 28, bend2: 0, tall: 0.96, hp: 14, hr: -8, hy: 0, s0: 4, s1: 4, x0: -62, y0: 0, heel0: 0, x1: 54, y1: 0, heel1: 36, a0: 140, b0: 150, w0: -10, pin1: 0, a1: 150, b1: 196, w1: -6, droop: -0.3, fan: 0.8 };
/** 5: the pot on his crown, the near hand on his hip, the far hand up steadying the pot, one knee loose, hip out. */
const CROWNED: Pose = { px: -24, py: 0, roll: 22, bend: 14, bend2: 12, tall: 1.06, hp: 22, hr: -30, hy: 0, s0: -12, s1: 2, x0: -40, y0: 0, heel0: 0, x1: 4, y1: 0, heel1: 0, a0: 104, b0: 64, w0: 0, pin1: 0, a1: -22, b1: -94, w1: 0, droop: 0.1, fan: 0 };
/** 1: the big proud stretch, near arm straight up, up on his toes. */
const STRETCH: Pose = { px: 14, py: -12, roll: 0, bend: -2, bend2: 0, tall: 1.12, hp: 20, hr: 4, hy: 0, s0: 0, s1: 0, x0: -6, y0: 0, heel0: 0, x1: 8, y1: 0, heel1: 0, a0: 176, b0: 186, w0: 0, pin1: 0, a1: -34, b1: -70, w1: 0, droop: -0.2, fan: 0.6 };
/** 2: he notices it: the arm still up, hip out, looking down sideways at the little copy. */
const NOTICE: Pose = { px: 14, py: 2, roll: 8, bend: 8, bend2: 4, tall: 1.06, hp: -12, hr: -12, hy: 0, s0: -4, s1: -4, x0: -18, y0: 0, heel0: 0, x1: 12, y1: 0, heel1: 0, a0: 104, b0: 64, w0: 0, pin1: 0, a1: -34, b1: -76, w1: 0, droop: 0, fan: 0.2 };
/** 3: one sillier, prouder pose: a C-curve like a palm in the wind, arms swept over the crown, one foot kicked up. */
const GALE: Pose = { px: 14, py: -6, roll: 8, bend: 28, bend2: 22, tall: 1.08, hp: 18, hr: -30, hy: 0, s0: -12, s1: -6, x0: -10, y0: 0, heel0: 0, x1: 24, y1: -18, heel1: 36, a0: 104, b0: 64, w0: 0, pin1: 0, a1: -40, b1: -8, w1: 0, droop: 0.2, fan: 0.4 };
const RF = new Frame(STANCE, [-30, 0, 30], [-15, 15]), hw = (x: number, y: number, z = 10) => ({ at: [x, y] as [number, number], on: 'world' as const, z });
/** The three story poses as whole bodies, hands placed in the picture: stretch up tall leaning back; lean in to the copy, pointing;
 *  the gale, curved like a palm in the wind with both arms swept over to one side. */
/** (only the arm angles: reach()'s own arm lengths and shoulder shifts would stay on in the later poses, which don't set them) */
const angles = (P: Pose): Pose => Object.fromEntries(Object.entries(P).filter(([k]) => !/^[ouf][01]$/.test(k))) as Pose;
const CROWN_B = (({ a0, b0, s0, o0, u0, f0, w0 }) => ({ a0, b0, s0, o0, u0, f0, w0 }))(reach(RF, { px: -24, py: 0, roll: 22, bend: 14, bend2: 12, tall: 1.06, hp: 22, hr: -30, hy: 0, s0: -8, s1: 2 }, [hw(-150, 96), hw(70, -140, 24)])) as Pose;
const SWAY_B = reach(RF, { px: 62, py: 8, roll: -18, bend: 18, bend2: 6, tall: 0.98, hp: -4, hr: -18, hy: 0, s0: 2, s1: -4 }, [hw(-60, 130), hw(116, 150, 24)]);
const KNEEL_B = reach(RF, { px: 18, py: 56, roll: -6, bend: 22, bend2: 8, tall: 0.9, hp: -10, hr: 10, hy: 0, s0: 2, s1: 2 }, [hw(-80, 104), hw(-56, 126, 24)]);
const PUSH_B = (({ a1, b1, s1, o1, u1, f1, w1 }) => ({ a1, b1, s1, o1, u1, f1, w1 }))(reach(RF, { px: 0, py: 6, roll: 0, bend: 4, bend2: 0, tall: 1.02, hp: 8, hr: -2, hy: 0, s0: 0, s1: -6 }, [hw(-60, 120), hw(96, -40, 24)])) as Pose;
const PUSH_LOW = (({ a1, b1, s1, o1, u1, f1, w1 }) => ({ a1, b1, s1, o1, u1, f1, w1 }))(reach(RF, { px: 0, py: 6, roll: 0, bend: 4, bend2: 0, tall: 1.02, hp: 8, hr: -2, hy: 0, s0: 0, s1: -6 }, [hw(-60, 120), hw(92, 70, 24)])) as Pose;
const CARRY_B = (({ a1, b1, s1, o1, u1, f1, w1 }) => ({ a1, b1, s1, o1, u1, f1, w1 }))(reach(RF, { px: 0, py: 0, roll: 0, bend: 4, bend2: 0, tall: 1.02, hp: -6, hr: -4, hy: 0, s0: 0, s1: 0 }, [hw(-60, 120), hw(70, 96, 24)])) as Pose;
const HANG = reach(RF, {}, [hw(-40, 150), hw(46, 150, 24)]), lens = { o0: 0, o1: 0, u0: HANG.u0, f0: HANG.f0, u1: HANG.u1, f1: HANG.f1 } as Pose;
const STRETCH_B = reach(RF, { px: 6, py: -20, roll: 14, bend: -8, bend2: -4, tall: 1.16, hp: 16, hr: 12, hy: 0, s0: -10, s1: 6 }, [hw(-132, 26), hw(50, -150, 24)]);
const NOTICE_B = reach(RF, { px: 84, py: 12, roll: -16, bend: 20, bend2: 8, tall: 0.97, hp: -4, hr: -14, hy: 0, s0: 4, s1: -6 }, [hw(-24, 170), hw(170, 120, 24)]);
const GALE_B = reach(RF, { px: 10, py: -6, roll: 16, bend: 40, bend2: 30, tall: 1.06, hp: 14, hr: -28, hy: 0, s0: -12, s1: -10 }, [hw(-118, 70), hw(184, -70, 24)]);
const beatsTest: Move[] = PAL ? [{ at: -0.05, in: 0.02, feel: 'soft', to: { up: 0, press: 0, ...[STRETCH, NOTICE, GALE, LUNGE, CROWNED][PAL - 1] } }] : [];
const beatsFilm: Move[] = [
  // (the opening: under the sand; the stone shakes, cracks, a sprout looks round; he rises stretched, lands, the crown settles)
  { at: -0.05, in: 0.02, feel: 'soft', to: { up: -640, press: 0, fan: 0 } },
  { at: O.burst - 0.12, in: 0.12, feel: 'soft', to: { up: -560, tall: 0.92 } },
  { at: O.burst, in: 0.62, feel: 'soft', to: { up: 0, tall: 1.12, py: -4, fan: 1.3, droop: -0.7 } },
  { at: O.land, in: 0.1, feel: 'soft', to: { up: 0, tall: 0.93, press: 0.04, py: 7 } },
  { at: O.open, in: 0.4, feel: 'pop', to: { tall: 1, press: 0, py: 0, fan: 0, droop: 0 } },
  // (the sapling round: he stretches, it copies a beat late; he notices; one prouder pose, it copies onto the edge of its pot,
  //  sways twice and falls; he freezes, leaps and catches it; both breathe out; he lifts it level with his crown, it looks across,
  //  then cranes its neck up past him, trembling; he laughs; it hops back down to the floor)
  { at: OPEN + S.stretch, in: 0.36, feel: 'soft', to: { ...feetless(STRETCH), ...feetless(STRETCH_B), fan: 1.3, droop: -0.7 }, lag: leads(0.06, 0, 0.05) },
  { at: OPEN + S.notice, in: 0.24, feel: 'snap', to: { ...feetless(NOTICE), ...feetless(NOTICE_B) }, lag: leads(-0.05, 0.03, 0) },
  { at: OPEN + S.gale, in: 0.32, feel: 'pop', to: { ...feetless(GALE), ...feetless(GALE_B), droop: -0.5, fan: 1.1 }, lag: leads(0.05, 0, 0.06) },
  // (the gust passes: the crown springs back up, and he swings round to the little palm tottering at the edge, hands out)
  { at: OPEN + S.sway, in: 0.3, feel: 'soft', to: { ...feetless(SWAY_B), droop: 0.1, fan: 0.7 }, lag: leads(-0.06, 0, 0.05) },
  { at: OPEN + S.dip, in: 0.14, feel: 'soft', to: { ...lens, px: 14, py: 18, roll: 14, bend: 12, bend2: 4, tall: 0.92, hp: -8, hr: 6, a0: 104, b0: 424, a1: -60, b1: 320, droop: 0.3, fan: 0.4 } },
  { at: OPEN + S.leap, in: 0.13, feel: 'snap', to: { px: -30, py: -14, roll: -68, bend: 30, bend2: 14, tall: 1.1, hp: 12, hr: -10, a0: 150, b0: 518, a1: -230, b1: 120, droop: 0.15, fan: 0.35 } },
  { at: OPEN + S.catch - 0.06, in: 0.08, feel: 'snap', to: { ...feetless(LUNGE), a0: 122, b0: 492, a1: -232, b1: 172 }, lag: leads(-0.03, 0.03, 0) },
  { at: OPEN + S.catch + 0.02, in: 0.1, feel: 'soft', to: { droop: 0.4, fan: 0.45 } },
  { at: OPEN + S.catch + 0.13, in: 0.6, feel: 'soft', to: { droop: -0.1, fan: 0.6 } },
  // (the fright over, he pulls the little palm in and sinks onto one knee to hug it; it shivers the fright off against him)
  { at: OPEN + S.out, in: 0.45, feel: 'soft', to: { ...feetless(KNEEL_B), x0: -46, y0: 0, heel0: 0, x1: 16, y1: 0, heel1: 64, droop: 0.2, fan: 0.4 }, lag: leads(-0.06, 0, 0.06) },
  { at: OPEN + S.lift, in: 0.5, feel: 'soft', to: { px: 0, py: 0, roll: 0, bend: 4, bend2: 0, tall: 1.02, hp: -6, hr: -4, hy: 0, a0: 104, b0: 424, ...CARRY_B } },
  { at: OPEN + S.duck, in: 0.2, feel: 'soft', to: { py: 6, hp: 8, hr: -2 } },
  { at: OPEN + S.push - 0.02, in: 0.1, feel: 'soft', to: { ...PUSH_LOW } },
  { at: OPEN + S.push + 0.1, in: 0.16, feel: 'soft', to: { ...PUSH_B }, lag: leads(-0.06, 0, 0) },
  { at: OPEN + S.push + 0.28, in: 0.16, feel: 'snap', to: { ...feetless(CROWNED), a1: -60, b1: 340, hp: 4, ...CROWN_B } },
  { at: OPEN + S.level, in: 0.07, feel: 'soft', to: { py: 12, tall: 1.02 } },
  { at: OPEN + S.level + 0.08, in: 0.3, feel: 'soft', to: { py: 0, tall: 1.06 } },
  { at: OPEN + S.neck, in: 1, feel: 'soft', to: { hp: 22, py: -2 } },
  // (held up there, the weight rocks from foot to foot and the free hand keeps the balance, never a still body)
  { at: OPEN + S.neck + 0.55, in: 0.4, feel: 'soft', to: { roll: 12, px: -14, a0: (CROWN_B.a0 as number) + 24 } },
  { at: OPEN + S.laugh + 0.5, in: 0.4, feel: 'soft', to: { roll: 26, px: -26, a0: (CROWN_B.a0 as number) - 18 } },
  { at: OPEN + S.down, in: 0.5, feel: 'soft', to: 'rest', lag: { hy: 0.06, hp: 0.06, hr: 0.05 } },
  { at: OPEN + S.rest, in: 0.5, feel: 'soft', to: 'rest', lag: { hy: 0.06, hp: 0.06, hr: 0.05 } },
  // (his feet move with every beat, never in the same place twice)
  ...step(0, OPEN + S.stretch - 0.04, -6, { flat: 30 }), ...step(1, OPEN + S.stretch, 8, { flat: 30 }),
  ...step(0, OPEN + S.notice, -18), ...step(1, OPEN + S.notice + 0.04, 12),
  ...step(1, OPEN + S.gale - 0.02, 26, { y: 18, flat: 36 }), ...step(0, OPEN + S.gale, -12, { flat: 20 }),
  ...step(1, OPEN + S.dip, 30, { in: 0.14 }), ...step(0, OPEN + S.leap, -70, { in: 0.24, lift: 10 }), ...step(1, OPEN + S.leap + 0.02, 70, { in: 0.14, y: 34, flat: 40 }), ...step(1, OPEN + S.catch - 0.04, 54, { in: 0.08, flat: 36 }),
  ...step(1, OPEN + S.out, 40, { flat: 30 }),
  ...step(0, OPEN + S.lift, -24), ...step(1, OPEN + S.lift + 0.06, 18), ...step(1, OPEN + S.push + 0.14, 30, { in: 0.16 }), ...step(0, OPEN + S.push + 0.2, -16, { in: 0.18 }),
  ...step(0, OPEN + S.neck + 0.3, -30, { flat: 16 }),
  ...step(0, OPEN + S.down - 0.02, -34), ...step(1, OPEN + S.down, 14),
  ...step(0, OPEN + S.rest - 0.04, 0), ...step(1, OPEN + S.rest - 0.04, 0, { y: 24, flat: 44 }),
];
const beats = PAL ? beatsTest : beatsFilm;
/** The sprout: a short stem with two little fronds, as it first comes out of the stone. */
function sproutArt(): string {
  const [x, y] = SPROUT, k = 1.9, P = (a: number, b: number): P2 => [x + a * k, y + b * k], stem = rope([P(0, 4), P(-1, -8), P(1, -18)], [3.4 * k, 3 * k, 2.4 * k]);
  return fill(stem, '#4A9A3A') + mass([poly(oval(...P(-10, -26), 5.5 * k, 12 * k, 40, -62)), poly(oval(...P(12, -27), 5.5 * k, 12 * k, 40, 58))], FROND, { dx: -3, dy: -3 }) + fill(poly(oval(...P(-11, -28), 1.6 * k, 7 * k, 20, -62)), '#B4E36A', ' fill-opacity=".7"') + fill(poly(oval(...P(11, -29), 1.6 * k, 7 * k, 20, 58)), '#B4E36A', ' fill-opacity=".7"');
}


/** The sapling in its pot, a baby of his own crown (drawn round its own middle, pot bottom at y 22): a clay pot a little too big
 *  for it, a thick little stem bent like a neck, five plump rounded fronds in a lighter green. No face: its feeling is its posture.
 *  `startled`: stem pulled back stiff, fronds thrown up and apart. `proud`: chest out, the stem arched, fronds spread as wide as
 *  they go; with `nest` three of his own frond tips curl up in front of the pot's foot. */
const CLAY: Tone = { c: '#C8673A', sh: '#5A1E1A', op: 0.5, hi: '#E89062', ink: '#5E2414', inkW: 1.5 };
const BABY: Tone = { c: '#B4EC6A', sh: '#2E7A2A', op: 0.45, hi: '#EEFFC0', ink: '#2E7A34', inkW: 1.4 };
const LEAF: Tone = { c: '#B4EC6A', sh: '#2E7A2A', op: 0.45, ink: '#2E7A34', inkW: 1.4 };
type SapMode = 'startled' | 'proud' | 'calm' | 'copy';
const SAP_MODES: SapMode[] = ['calm', 'copy', 'startled', 'proud'];
function saplingArt(mode: SapMode, nest = false, part: 'all' | 'pot' | 'stem' | 'fronds' = 'all'): string {
  const pot = poly([[-24, -8], [24, -8], [18, 22], [-18, 22]]), rim = poly([[-28, -15], [28, -15], [27, -5], [-27, -5]]);
  const soil = poly(oval(0, -15, 25, 3.6, 30));
  const SET = {
    // (5: its stem cranes up long and thin like a neck, so its tip stands above his crown)
    proud: { stem: [[0, -12], [3, -38], [2, -62], [5, -86]] as P2[], top: [5, -87] as P2, w: [2.4, 2, 1.8, 1.7], fr: [[-166, 50], [-128, 48], [-92, 44], [-54, 48], [-14, 50]] as [number, number][], droop: 1 },
    startled: { stem: [[0, -12], [-2, -22], [-4, -30], [-3, -36]] as P2[], top: [-3, -37] as P2, w: [3.2, 2.8, 2.5, 2.4], fr: [[-176, 46], [-136, 48], [-92, 48], [-48, 48], [-6, 46]] as [number, number][], droop: 0.2 },
    calm: { stem: [[0, -12], [1, -22], [2, -30], [2, -36]] as P2[], top: [2, -37] as P2, w: [3.2, 2.8, 2.5, 2.4], fr: [[-174, 40], [-134, 40], [-92, 36], [-50, 40], [-8, 40]] as [number, number][], droop: 1.4 },
    copy: { stem: [[0, -12], [1, -26], [3, -40], [2, -52]] as P2[], top: [2, -53] as P2, w: [2.8, 2.4, 2.2, 2], fr: [[-172, 48], [-134, 50], [-92, 50], [-50, 50], [-10, 48]] as [number, number][], droop: 0 },
  } as const;
  const P = part === 'fronds' ? { ...SET[mode], top: [0, 0] as P2 } : SET[mode];
  const stem = rope(P.stem as P2[], [...P.w]);
  // (each frond: a curved midrib, 4-5 plump round leaflets on each side, like his own, only small and light)
  const fronds = P.fr.map(([deg, l]) => { const a = (deg * Math.PI) / 180, dx = Math.cos(a), dy = Math.sin(a), side = Math.abs(dx), droop = P.droop;
    const mid: P2 = [P.top[0] + dx * l * 0.5, P.top[1] + dy * l * 0.5 - 10 * side], tip: P2 = [P.top[0] + dx * l, P.top[1] + dy * l + (16 * side - 2) * droop];
    const Q = (u: number): P2 => { const v = 1 - u; return [v * v * P.top[0] + 2 * v * u * mid[0] + u * u * tip[0], v * v * P.top[1] + 2 * v * u * mid[1] + u * u * tip[1]]; };
    const D = (u: number): P2 => { const p0 = Q(Math.max(0, u - 0.02)), p1 = Q(Math.min(1, u + 0.02)), L = Math.hypot(p1[0] - p0[0], p1[1] - p0[1]) || 1; return [(p1[0] - p0[0]) / L, (p1[1] - p0[1]) / L]; };
    const lets: string[] = [];
    [0.34, 0.54, 0.72, 0.88].forEach((u, n) => { const [px, py] = Q(u), [tx, ty] = D(u), r = 8 - n * 1, deg2 = (Math.atan2(ty, tx) * 180) / Math.PI;
      for (const sd of [-1, 1]) { const ang = deg2 + sd * 64 + (sd > 0 ? 18 : 0) * droop; const ar = (ang * Math.PI) / 180; lets.push(poly(oval(px + Math.cos(ar) * r * 0.9, py + Math.sin(ar) * r * 1.05, r, r * 0.48, 22, ang))); } });
    lets.push(poly(oval(tip[0] + D(1)[0] * 4, tip[1] + D(1)[1] * 4, 6, 3.8, 18, (Math.atan2(D(1)[1], D(1)[0]) * 180) / Math.PI)));
    return { body: lets, rib: `<path d="M${P.top[0]} ${P.top[1]} Q${mid[0]} ${mid[1]} ${tip[0]} ${tip[1]}" stroke="${BABY.ink}" stroke-width="2.6" fill="none" stroke-linecap="round"/><path d="M${P.top[0]} ${P.top[1]} Q${mid[0]} ${mid[1]} ${tip[0]} ${tip[1]}" stroke="#D7F28A" stroke-width="1.3" fill="none" stroke-linecap="round"/>` }; });
  const potArt = mass([pot], CLAY, { dx: -5, dy: 0, lit: [poly([[-24, -8], [-8, -8], [-7, 22], [-18, 22]])] }) + mass([rim], CLAY, { dx: -3, dy: -2 }) + fill(soil, '#4A2A1A');
  const frondArt = [fronds[0], fronds[4], fronds[1], fronds[3], fronds[2]].map((f) => mass(f.body, LEAF, { dx: -3, dy: -4 }) + f.rib).join('');
  // (the film's parts: the stem drawn 40 long up from its foot at 0, stretched by its bone; the fronds round their root at 0)
  if (part === 'pot') return potArt;
  if (part === 'stem') return mass([rope([[0, 2], [1.4, -13], [-0.8, -27], [0.4, -41]], [3, 2.6, 2.3, 2.1])], { ...BABY, c: '#5FAE45' }, { dx: -2, dy: 0 });
  if (part === 'fronds') return frondArt;
  const nestArt = nest ? mass([[-20, 20, -140], [2, 23, -95], [22, 20, -40]].map(([x, y, d]) => poly(oval(x, y - 4, 11, 5.5, 24, d))), FROND, { dx: -3, dy: -3 }) : '';
  return mass([pot], CLAY, { dx: -5, dy: 0, lit: [poly([[-24, -8], [-8, -8], [-7, 22], [-18, 22]])] }) + mass([rim], CLAY, { dx: -3, dy: -2 }) + fill(soil, '#4A2A1A')
    + mass([stem], { ...BABY, c: '#5FAE45' }, { dx: -2, dy: 0 }) + [fronds[0], fronds[4], fronds[1], fronds[3], fronds[2]].map((f) => mass(f.body, LEAF, { dx: -3, dy: -4 }) + f.rib).join('') + nestArt;
}

/** Where the date lies in his open hand, and where his mouth is, both as drawn. */
const inPalm = (F: Frame, i = 0): V3 => { const [, e, w] = F.arms[i], a = Math.atan2(w[1] - e[1], w[0] - e[0]); return [w[0] + Math.cos(a) * 30 + Math.sin(a) * 6, w[1] + Math.sin(a) * 30 - Math.cos(a) * 6 - 10, 0]; };
const MOUTH: V3 = [-14, 44, 0];
/** Palm up, seen from its side, to offer: the four fingers together underneath, a little cupped, the thumb lying in front. */
const TRAY: Shape = { ...HANDS.flat, tilt: -0.25, F: [[4, 21, 0.02, 5.6], [0.5, 22.5, 0, 5.8], [-3, 21, -0.02, 5.6], [-6.5, 17, -0.04, 5]], curl: -0.12, bend: 0.3,
  thumb: [[-9, -2], [-2, -9], [7, -12], [15, -11]], tw: [7, 5.4], over: true };
const ID = [1, 0, 0, 0, 1, 0, 0, 0, 1];
/** Holding something round: thumb in front, the fingers behind it. */
const HOLD: Shape = { ...HANDS.fist, tilt: 0.1, F: [[10.6, 14.5, -0.05, 6.4], [1.6, 16.5, -0.02, 6.6], [-7.4, 15, 0, 6.3], [-15.2, 11.4, 0.04, 5.5]], from: 5, curl: 0.35, bend: 0.4, thin: 0.4, thumb: [[-10, 9], [-3, 20], [7, 25], [18, 22]], tw: [7.2, 6.2], over: true };

export const palm3: Costume = {
  id: 'palm3', who: { body: 0, skin: 2, hair: 1, beard: 1 }, stance: STANCE, heads: [0, 32], swaps: [15], film: { bg: PAPER.slice(1), at: [-40, -46], high: 660 },
  chains(F) {
    const fr = (q: P3[]) => ({ on: 'head', s: { pts: F.inHead(...q), firm: [36, 16] as [number, number], keep: 0.6, most: 0.15 } });
    return { ...Object.fromEntries(FRONDS.map((q, i) => [`frond${i}`, fr(q.pts)])) };
  },
  own: (F) => ({ date: { on: 'head', at: F.inHead([70 + 4 + BUNCH[6][0] * BK, -84 + BUNCH[6][1] * BK, 12])[0] }, stone: { on: 'world', at: STONE }, sprout: { on: 'world', at: SPROUT }, heap: { on: 'world', at: [HEAP[0], HEAP[1], 0] }, sap: { on: 'world', at: [0, 0, 0] }, sapS: { on: 'world', at: [0, 0, 0] }, sapF: { on: 'world', at: [0, 0, 0] } }),
  body(f, F, k) {
    const [skinC, skinS] = COSTUME_KIT.skin[f.skin], tone: Tone = { c: skinC, sh: skinS, op: 0.95, ink: '#7E3A2C', inkW: 1.5 };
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
      ...k.hand(0, { shapes: { tray: TRAY, hold: HOLD }, tone, part: 'back' }), ...inkArm(k, 0, [20, 17, 14.5], SIRWAL), k.arm(0, [20, 17, 14.5], SIRWAL), ({ ...(woolCuff(k, 0, FROND, { open: openTo(k, 0), points: 4, tip: 11 }) as object), when: { by: 'cuff0', is: 1 } }) as never,
      // (the date he offers you, on his open palm)
      { name: 'offer', svg: (() => { const q = inPalm(F); return dateArt(q[0] - 2, q[1] + 1, -72, BK * 1.3); })(), on: 'hand0', cell: 40, when: { by: 'drop', is: 0 } },
      { name: 'legFar', svg: mass([D[far]], SIRWAL, { dx: -10, dy: -6, cast: [shift(torso, 3, 9)] }), on: (p) => F.leg(far, p[0], p[1]), cell: 7 }, foot(far), wrap(far),
      { name: 'body', svg: mass([torso, D[near]], COAT, { dx: -99, dy: 0, lit: [day], cast: [shift(collarD, 3, 8), under], over: bark + sash, dusk: WARM }), deep: (x, y) => mix(trunkDeep(x, y), nearLeg(x, y), soft((y - 134) / 26)), on: (p) => (p[1] < 134 ? F.trunk(p[1]) : F.leg(near, p[0], p[1])), morph: [k.breath()], cell: 6.5 }, { name: 'legNear', svg: mass([D[near]], SIRWAL, { dx: -12, dy: -6, cast: [shift(torso, 3, 10)] }), deep: (x, y) => nearLeg(x, y) + 1, on: (p) => F.leg(near, p[0], p[1]), cell: 7 }, foot(near), wrap(near),
      { name: 'tunic', svg: (() => { const o = TUNIC.outline(v, undefined, scales(7, 146, 10, 10)); return mass([o], COAT, { dx: -99, dy: 0, lit: [shift(o, -26, 4)], over: diamonds(TUNIC, 126, 142, v, 32) + `<path d="${TORSO.ring(sashY, v)}" stroke="#E9C46A" stroke-width="10" fill="none"/><path d="${TORSO.ring((th) => sashY(th) - 1.5, v)}" stroke="#F7DE93" stroke-width="3" fill="none"/>`, dusk: WARM }); })(), deep: deepLathe(TUNIC, v), on: F.robe(0.5), cell: 8 },
      { name: 'collar', svg: mass([collarD], FIBER, { dx: -99, dy: 0, lit: [shift(COLLAR.outline(v), -24, 6)], cast: [headShade(f, v, F.pose, 4, 13)] }), deep: deepLathe(COLLAR, v), on: 'neck', cell: 10 },
      HEAD,
      ...k.hand(1, { shapes: { hold: HOLD, tray: TRAY }, tone, part: 'back' }), ...k.hand(0, { shapes: { hold: HOLD, tray: TRAY }, tone, part: 'front' }),
      ...(PAL ? (['startled', 'proud', 'calm', 'copy'] as const).map((m, n) => ({ name: `sapling-${m}`, svg: saplingArt(m, false), on: 'sap', cell: 20, placed: true, when: { by: 'sapOn', is: n + 1 } })) : [
        { name: 'sapPot', svg: saplingArt('calm', false, 'pot'), on: 'sap', cell: 20, placed: true },
        { name: 'sapStem', svg: saplingArt('calm', false, 'stem'), on: 'sapS', cell: 12, placed: true },
        ...SAP_MODES.map((m, n) => ({ name: `sapFr-${m}`, svg: saplingArt(m, false, 'fronds'), on: 'sapF', cell: 20, placed: true, when: { by: 'sfm', is: n } })),
      ]),
      ...k.hand(1, { shapes: { hold: HOLD, tray: TRAY }, tone, part: 'front' }), ...inkArm(k, 1, [20, 17, 14.5], SIRWAL), k.arm(1, [20, 17, 14.5], SIRWAL), woolCuff(k, 1, FROND, { open: openTo(k, 1), points: 4, tip: 11 }),
      // (the date that falls: it goes where the scene puts it)
      { name: 'date', svg: dateArt(F.own.date.at[0], F.own.date.at[1], 0, BK), on: 'date', cell: 40, placed: true, when: { by: 'drop', is: 1 } },
      // (the opening's sand: the paper under the floor, the grains, the heap, the stone)
      { name: 'under', svg: H.under, box: [-400, GROUND + 3, 720, 90], on: 'world', cols: 2, rows: 2, placed: true, when: { by: 'born', is: 0 } },
      { name: 'grains', svg: H.grains, on: 'world', cell: 30, placed: true, when: { by: 'born', is: 0 }, morph: [{ by: 'spray', d: (p) => [(p[0] - HEAP[0]) * 1.8, -60 - Math.abs(p[0] - HEAP[0]) * 0.4, 0] }] },
      { name: 'heap', svg: H.heap, on: 'heap', cell: 20, placed: true, when: { by: 'born', is: 0 } },
      { name: 'stone', svg: H.stone, on: 'stone', cell: 40, placed: true, when: { by: 'stn', is: 1 } },
      // (the crack in the stone, and the sprout that peeks out of it: two little fronds on a stem)
      { name: 'crack', svg: `<path d="M${STONE[0] - 3} ${STONE[1] - 12} L${STONE[0] + 2} ${STONE[1] - 5} L${STONE[0] - 3} ${STONE[1] + 1} L${STONE[0] + 3} ${STONE[1] + 8}" stroke="#3A160A" stroke-width="2.4" fill="none" stroke-linejoin="round"/>`, on: 'stone', cell: 40, placed: true, when: { by: 'crk', is: 1 } },
      { name: 'sprout', svg: sproutArt(), on: 'sprout', cell: 20, placed: true, when: { by: 'sp', is: 1 }, morph: [{ by: 'grow', d: (q) => [SPROUT[0] - q[0], SPROUT[1] - q[1], 0] }] },
    ];
  },
  head(f, v, k, s) {
    const ZC: [number, number] = [0, 70], ZK = 1.26, gz = (svg: string) => `<g transform="translate(${ZC[0] * (1 - ZK)} ${ZC[1] * (1 - ZK)}) scale(${ZK})">${svg}</g>`, back = (x: number, y: number): [number, number] => [ZC[0] + (x - ZC[0]) / ZK, ZC[1] + (y - ZC[1]) / ZK];
    const dz = (d: (x: number, y: number) => number) => (x: number, y: number) => { const [u, w] = back(x, y); return d(u, w) * ZK; };
    const act = acting(mouthAt(v.deg)).map((m) => ({ by: m.by, d: (p: V3, x: number, y: number): V3 => { const [u, w] = back(x, y), q = m.d(p, u, w); return [q[0] * ZK, q[1] * ZK, q[2] * ZK]; } }));
    // (his face drawn 1.16 times larger about the chin, so it reads at phone size)
    const big = (p: any): any => ({ ...p, svg: typeof p.svg === 'function' ? (q: never) => gz(p.svg(q)) : gz(p.svg), deep: dz(p.deep), ...(p.name === 'face' ? { morph: act } : {}) });
    const z = (p: P3) => v.z(p), [well0, face0, hood0] = HOOD.pieces(f, v, { on: barkOf(v) }), well = big(well0), face = big(face0), bow = (q: number[]): [number, number, number] => [-9 * Math.max(0, (-40 - q[1]) / 70) ** 2, 0, 0], hood = { ...(hood0 as object), morph: [{ by: 'lean', d: bow }] } as unknown as typeof hood0;
    const crown = mass([CROWN.outline(v, undefined, fur(10, -90, 16, v.deg, 4, 3))], FROND, { dx: -8, dy: -5 });
    const fr = FRONDS.map((q, i) => ({ i, z: z(q.pts[2]), art: k.hang(`frond${i}`, frondArt(q.pts.map((p) => v.at(p)), q.w, BACK[i]), { box: boxOf(q.pts.map((p) => v.at(p)), q.w), deep: () => z(q.pts[2]) + 30, cell: 9, ...(i === LOCK ? { when: { by: 'lockhead', is: s * 2 } } : {}) }) }));
    const hang = v.at([70, -84, 12]), at: P2 = [hang[0] + 4, hang[1]], bunch = (all: boolean) => ({ name: `bunch${all ? '' : 'less'}`, svg: bunchArt(at, all), on: 'head', deep: () => z([70, -84, 12]) + 40, cell: 40, when: { by: 'drophead', is: s * 2 + (all ? 0 : 1) } });
    return [...fr.filter((q) => q.z < -10).map((q) => q.art), well, face, hood, { name: 'crown', svg: crown, on: 'head', deep: () => z([0, -100, 0]), cell: 20, morph: [{ by: 'lean', d: bow }] }, ...fr.filter((q) => q.z >= -10).sort((a, b) => a.z - b.z).map((q) => q.art), bunch(true)];
  },
  play: {
    open: OPEN, loop: LOOP, base: { heel1: 44, y1: -24 }, beats, lag: { fan: 0.14, droop: 0.16 },
    faces: {
      // (the opening: squeezed shut down there, then out, wide)
      shut: { xp: 'think', gaze: [0, 0.2], act: { mouth: 'grit', lids: { l: [0.7, 0.8], r: [0.7, 0.8], shut: true } } }, out: { xp: 'excited', gaze: [-0.2, -0.6], act: { mouth: 'cheer' } },
      host: { xp: 'think', gaze: [0.35, 0.1], act: { mouth: 'smile', low: [0.45, 0.45] } },
      offer: { xp: 'think', gaze: [0.45, 0.1], act: { mouth: 'smile', low: [0.35, 0.35] } },
      hope: { xp: 'think', gaze: [0.5, 0], act: { mouth: 'side', lids: { l: [0, 0], r: [0, 0], arch: 0.4 } } },
      aww: { xp: 'think', gaze: [0.45, 0.25], act: { mouth: 'flat', lids: { l: [0.36, 0.42], r: [0.36, 0.42] } } },
      sneakL: { xp: 'think', gaze: [-0.95, 0.05], act: { mouth: 'side', lids: { l: [0.42, 0.5], r: [0.42, 0.5] } } },
      sneakR: { xp: 'think', gaze: [0.95, 0.05], act: { mouth: 'side', lids: { l: [0.42, 0.5], r: [0.42, 0.5] } } },
      aim: { xp: 'excited', gaze: [-0.3, -0.6], act: { mouth: 'gasp' } },
      chew: { xp: 'happy', gaze: [0, 0], act: { mouth: 'flat', low: [0.6, 0.6], lids: { l: [0.7, 0.8], r: [0.7, 0.8], arch: -0.3, shut: true } } },
      caught: { xp: 'wow', gaze: [0.5, 0], act: { mouth: 'oh' } },
      gulp: { xp: 'think', gaze: [0.4, 0.3], act: { mouth: 'flat', low: [0.3, 0.3], lids: { l: [0.2, 0.25], r: [0.2, 0.25] } } },
      sheep: { xp: 'think', gaze: [0.35, 0.25], act: { mouth: 'smile', low: [0.5, 0.5], lids: { l: [0.3, 0.36], r: [0.3, 0.36] } } },
      reach: { xp: 'think', gaze: [-0.4, -0.85], act: { mouth: 'side' } },
      grin: { xp: 'happy', gaze: [0.45, 0.05] },
      catch: { xp: 'wow', gaze: [-0.5, 0.7], act: { mouth: 'oh' } },
      proud: { xp: 'happy', gaze: [0.15, -0.95], act: { mouth: 'cheer' } },
      notice: { xp: 'wow', gaze: [-0.85, 0.6], act: { mouth: 'oh' } },
      fond: { xp: 'think', gaze: [-0.6, 0.45], act: { mouth: 'smile', low: [0.35, 0.35] } },
      track: { xp: 'wow', gaze: [0.2, -0.95], act: { mouth: 'oh' } },
      relief: { xp: 'peace', gaze: [-0.6, 0.45], act: { mouth: 'smile', lids: { l: [0.8, 0.85], r: [0.8, 0.85], arch: 1, shut: true } } },
      sigh: { xp: 'think', gaze: [-0.6, 0.45], act: { mouth: 'flat', lids: { l: [0.4, 0.45], r: [0.4, 0.45] } } },
      across: { xp: 'think', gaze: [0.6, -0.25], act: { mouth: 'smile', low: [0.3, 0.3] } },
      up: { xp: 'wow', gaze: [0.35, -0.95], act: { mouth: 'oh' } },
      laugh: { xp: 'happy', gaze: [0.2, -0.4], act: { mouth: 'cheer', lids: { l: [0.7, 0.8], r: [0.7, 0.8], arch: 1, shut: true } } },
    },
    mood: PAL ? [[0, ['proud', 'notice', 'proud', 'catch', 'proud'][PAL - 1]]] : [[0, 'shut'], [O.burst + 0.05, 'out'], [O.open + 0.3, 'host'],
      [OPEN + S.stretch - 0.1, 'proud'], [OPEN + S.notice - 0.04, 'notice'], [OPEN + S.gale, 'grin'], [OPEN + S.sway, 'catch'], [OPEN + S.catch + 0.3, 'relief'],
      [OPEN + S.out + 0.7, 'fond'], [OPEN + S.push - 0.05, 'track'], [OPEN + S.level + 0.1, 'across'], [OPEN + S.neck + 0.15, 'up'], [OPEN + S.laugh, 'laugh'], [OPEN + S.down, 'fond'], [OPEN + S.rest + 0.1, 'host']],
    hands: PAL ? ([[[[0, 'open']], [[0, 'open']]], [[[0, 'loose']], [[0, 'open']]], [[[0, 'hip']], [[0, 'open']]], [[[0, 'hold']], [[0, 'hold']]], [[[0, 'hip']], [[0, 'tray']]]][PAL - 1]) as never : [[[0, 'loose'], [O.burst, 'open'], [O.open + 0.1, 'loose'], [OPEN + S.stretch - 0.1, 'open'], [OPEN + S.notice, 'loose'], [OPEN + S.leap, 'hold'], [OPEN + S.lift, 'loose'], [OPEN + S.rest, 'loose']],
      [[0, 'hip'], [OPEN + S.stretch - 0.1, 'open'], [OPEN + S.leap, 'hold'], [OPEN + S.push, 'open'], [OPEN + S.push + 0.36, 'tray'], [OPEN + S.rest, 'hip']]],
    will({ t, C, K }) {
      // (each frond bends down from its root when it wilts, up when it is fanned; )
      FRONDS.forEach((q, i) => {
        const P = q.pts, d = Math.sign(P[4][0] - P[0][0] || 1), c = K[`frond${i}`], share = [0, 0.34, 0.42, 0.5, 0.42];
        const th = Math.atan2(P[2][0] - P[0][0], -(P[2][1] - P[0][1])), sp = C.spike ?? 0;
        for (let j = 1; j < 5; j++) c.bend[j] = [(d * (C.droop ?? 0) * share[j] - d * (C.fan ?? 0) * 0.16 * share[j]) + sp * (j === 1 ? -th * 0.9 : -d * 0.42) + 0.04 * Math.sin(((t - OPEN) / LOOP) * 6 * Math.PI + i + j * 0.6), 0];
        // (in the dive the whole crown streams back as one clean drawing, never whipping into thin points)
        const sw = Math.min(1, Math.max(0, (t - OPEN - S.leap + 0.04) / 0.06), Math.max(0, (OPEN + S.catch + 0.08 - t) / 0.12));
        if (sw > 0) for (let j = 1; j < 5; j++) c.bend[j] = [c.bend[j][0] * (1 - sw) - 0.5 * share[j] * sw, 0];
      });
    },
    play({ C, beats }) { const ch = beats(OPEN + S.laugh + 0.15, 2, 0.4); C.py += ch * 16; C.tall -= ch * 0.05; C.bend += ch * 8; C.hp += ch * 5; C.droop += ch * 0.4; },
    own(q: Now) {
      const { t, p, P, C } = q, o = t - OPEN, born = t >= O.land + 0.3 ? 1 : 0;
      p.sapOn = 0; p.cuff0 = 1;
      if (PAL) {
        const F = q.F, sc = PAL === 4 ? 1.6 : PAL === 5 ? 2 : 1.3;
        let at: number[], tilt: number;
        if (PAL === 4) {
          // (the far hand under its bottom, the near hand at its rim)
          tilt = -0.42; const b = [P.hand0[9], P.hand0[10]]; at = [b[0] + 8, b[1] - 22 * sc + 26, 0];
        } else if (PAL === 5) { tilt = 0.04; at = place(P.hand1, F.rests.hand1, inPalm(F, 1)); at = [at[0] - 12, at[1] - 22 * sc - 24, 0]; }
        else {
          // (on the floor in front of him; 2: up on the tip of its pot, 3: tipping over away from him)
          tilt = PAL === 1 ? 0 : PAL === 2 ? -0.16 : -0.62; const cx = -18, cy = 22, c = Math.cos(tilt), s2 = Math.sin(tilt), foot = [-140, GROUND];
          at = [foot[0] - (c * cx - s2 * cy) * sc, foot[1] - (s2 * cx + c * cy) * sc, 0];
        }
        P.sap = mat([Math.cos(tilt) * sc, -Math.sin(tilt) * sc, 0, Math.sin(tilt) * sc, Math.cos(tilt) * sc, 0, 0, 0, 1], at as V3); p.sapOn = PAL === 4 ? 1 : PAL === 5 ? 2 : PAL === 1 ? 3 : 4; if (PAL === 5 || PAL === 3 || PAL === 2) { p.hand0 = -1; p.cuff0 = 0; }
      }
      if (!PAL) {
        // (the sapling: where its pot is, how it tips, how long its stem is, which of its frond drawings shows, how it trembles)
        const F = q.F, sc = 1.6, O2 = o, ss = (a: number, b: number) => soft(Math.max(0, Math.min(1, (O2 - a) / (b - a))));
        const key = (K: [number, number][], ease = (u: number) => u * u * (3 - 2 * u)) => { if (O2 <= K[0][0]) return K[0][1]; for (let n = 1; n < K.length; n++) if (O2 < K[n][0]) { const u = (O2 - K[n - 1][0]) / (K[n][0] - K[n - 1][0]); return K[n - 1][1] + (K[n][1] - K[n - 1][1]) * ease(u); } return K[K.length - 1][1]; };
        const floor = (tl: number, sq = 1): [number[], number[]] => { const cx = tl < 0 ? -18 : 18, cy = 22, c = Math.cos(tl), s2 = Math.sin(tl), R = [c * sc / sq, -s2 * sc * sq, s2 * sc / sq, c * sc * sq];
          return [R, [-112 - (R[0] * cx + R[1] * cy) + cx * sc, GROUND - (R[2] * cx + R[3] * cy)]]; };
        const rot = (tl: number, k = sc): number[] => [Math.cos(tl) * k, -Math.sin(tl) * k, Math.sin(tl) * k, Math.cos(tl) * k];
        const hands = (): [number[], number[]] => { const b = [P.hand0[9], P.hand0[10]], r = rot(-0.86 + Math.sin(Math.max(0, O2 - S.catch) * 14) * 0.12 * Math.exp(-Math.max(0, O2 - S.catch) * 5)); return [r, [b[0] - 22, b[1] - 22 * sc + 30]]; };
        const tray = (): [number[], number[]] => { const h = place(P.hand1, F.rests.hand1, inPalm(F, 1)); return [rot(0.04), [h[0] - 12, h[1] - 22 * sc - 24 + beatsOf(O2, S.laugh + 0.35, 2, 0.4) * 9]]; };
        const chest = (): [number[], number[]] => { const h = [P.hand1[9], P.hand1[10]]; return [rot(-0.5 + (O2 > S.duck && O2 < S.push ? 0.16 * Math.sin((O2 - S.duck) * 32) : 0)), [h[0] + CARRY[2], h[1] - 22 * sc + CARRY[3] + (O2 > S.duck && O2 < S.push ? 6 * ss(S.duck, S.duck + 0.12) : 0)]]; };
        const blend = (A: [number[], number[]], B: [number[], number[]], u: number): [number[], number[]] => [A[0].map((x, n) => mix(x, B[0][n], u)), [mix(A[1][0], B[1][0], u), mix(A[1][1], B[1][1], u)]];
        const tilt = key([[S.edge, 0], [S.edge + 0.25, -0.24], [S.sway, -0.24], [S.sway + 0.2, 0.1], [S.sway + 0.45, -0.36], [S.sway + 0.65, -0.06], [S.dip, -0.2], [S.catch - 0.06, -1.05]]);
        let M: [number[], number[]];
        if (O2 < S.catch - 0.07 || O2 > S.land + 1) M = floor(tilt);
        else if (O2 < S.catch) M = blend(floor(tilt), hands(), ss(S.catch - 0.07, S.catch));
        else if (O2 < S.lift) M = hands();
        else if (O2 < S.push) { const u = ss(S.lift, S.lift + 0.5), B = blend(hands(), chest(), u); M = [B[0], [B[1][0], B[1][1] + 46 * Math.sin(Math.PI * u)]]; }
        else if (O2 < S.level) { const A = chest(), B = tray(), u = (O2 - S.push) / (S.level - S.push), e = u * u * (3 - 2 * u); const ex = ss(S.push, S.push + 0.3); M = [rot(mix(-0.5, 0.04, e)), [mix(A[1][0], B[1][0], ex) + 40 * Math.sin(Math.PI * Math.min(1, u * 1.4)), mix(A[1][1], B[1][1], ss(S.push + 0.12, S.level)) - 4 * 150 * ss(S.push + 0.12, S.level) * (1 - ss(S.push + 0.12, S.level))]]; }
        else if (O2 < S.hop) { const B = tray(), d = O2 - S.level; M = [B[0], [B[1][0], B[1][1] + 9 * Math.exp(-d * 7) * Math.cos(d * 14)]]; }
        else if (O2 < S.land) { const u = (O2 - S.hop) / (S.land - S.hop), A = tray(), B = floor(0); const ux = 1 - (1 - Math.min(1, u * 1.5)) ** 2; M = [A[0].map((x, n) => mix(x, B[0][n], u)), [mix(A[1][0], B[1][0], ux), mix(A[1][1], B[1][1], u * u) - Math.sin(Math.PI * Math.min(1, u * 1.2)) * 60]]; }
        else { const d = O2 - S.land; M = floor(0, 1 + 0.16 * Math.exp(-d * 9) * Math.cos(d * 22) * (d < 0.6 ? 1 : 0)); }
        const L = key([[S.copy, 24], [S.copy + 0.3, 42], [S.edge, 42], [S.edge + 0.25, 46], [S.catch, 46], [S.catch + 0.06, 30], [S.out, 30], [S.out + 0.6, 22], [S.duck, 22], [S.duck + 0.14, 13], [S.push, 13], [S.push + 0.1, 28], [S.level - 0.05, 24], [S.level + 0.06, 15], [S.level + 0.32, 22], [S.neck, 22], [S.necked, 94], [S.hop, 94], [S.hop + 0.3, 24]]);
        const shake = (O2 > S.edge && O2 < S.catch ? 0.05 : 0) + (O2 > S.out + 0.35 && O2 < S.out + 0.95 ? 0.07 * Math.sin(Math.PI * (O2 - S.out - 0.35) / 0.6) : 0) + (O2 > S.neck && O2 < S.necked + 0.5 ? 0.035 : 0);
        const shx = Math.sin(O2 * 38) * shake * 0.4 + (O2 > S.catch ? 0.45 * Math.exp(-(O2 - S.catch) * 6) * Math.sin((O2 - S.catch) * 18) : 0) + (O2 > S.level + 0.3 && O2 < S.neck + 0.3 ? 0.14 * ss(S.level + 0.3, S.level + 0.5) * (1 - ss(S.neck, S.neck + 0.3)) : 0);
        const fa = Math.sin(O2 * 38 + 1) * shake;
        const [Rm, at] = M, ap = (x: number, y: number): V3 => [Rm[0] * x + Rm[1] * y + at[0], Rm[2] * x + Rm[3] * y + at[1], 0], ky = L / 41;
        P.sap = mat([Rm[0], Rm[1], 0, Rm[2], Rm[3], 0, 0, 0, 1], [at[0], at[1], 0]);
        P.sapS = mat([Rm[0], Rm[0] * shx + Rm[1] * ky, 0, Rm[2], Rm[2] * shx + Rm[3] * ky, 0, 0, 0, 1], ap(0, -12));
        const cf = Math.cos(fa), sf = Math.sin(fa);
        P.sapF = mat([Rm[0] * cf + Rm[1] * sf, -Rm[0] * sf + Rm[1] * cf, 0, Rm[2] * cf + Rm[3] * sf, -Rm[2] * sf + Rm[3] * cf, 0, 0, 0, 1], ap(-41 * shx, -12 - 41 * ky));
        p.sfm = O2 < S.copy + 0.12 || O2 > S.hop + 0.25 ? 0 : O2 < S.catch ? 1 : O2 < S.out + 0.25 ? 2 : O2 < S.neck + 0.1 ? 0 : 3;
        // (his far arm behind his back while the near one carries: hand and cuff hidden)
        if (!(O2 > S.stretch - 0.06 && O2 < S.dip + 0.06) && !(O2 > S.push + 0.45 && O2 < S.down + 0.25) && !(O2 > S.leap + 0.12 && O2 < S.catch - 0.02)) { p.hand0 = -1; p.cuff0 = 0; }
      }
      p.born = PAL ? 1 : born; p.spray = t < O.burst ? 0 : Math.min(1.4, (t - O.burst) * 3.2);
      // (the heap shivers more and more until he comes out, then sinks away; the stone rocks, cracks, a sprout grows from it
      //  and looks left and right; the stone is thrown off as he rises)
      const shiver = t > O.wiggle && t < O.burst ? Math.sin((t - O.wiggle) * 40) * (t < O.peek ? 0.03 : 0.012) * Math.min(1, (t - O.wiggle) * 4) + (t > O.burst - 0.25 ? Math.sin(t * 70) * 0.05 * (t - O.burst + 0.25) * 4 : 0) : 0, sink = soft((t - O.burst) / 0.3);
      P.heap = mat([1 + shiver, 0, 0, 0, Math.max(0.02, 1 - shiver - sink), 0, 0, 0, 1], [HEAP[0], HEAP[1], 0]);
      const fly = Math.max(0, t - O.burst - 0.05), rock = t > O.wiggle && t < O.peek ? Math.sin((t - O.wiggle) * 32) * 0.16 * (t < O.crack ? 1 : 2.2) * Math.max(0, 1 - Math.max(0, t - O.crack) * 6) : 0;
      const sx = STONE[0] - fly * 520, sy = STONE[1] - fly * 700 + fly * fly * 900, spin = rock + fly * 9;
      P.stone = mat([Math.cos(spin), -Math.sin(spin), 0, Math.sin(spin), Math.cos(spin), 0, 0, 0, 1], [sx, sy, 0]);
      p.stn = !born && fly < 0.4 ? 1 : 0; p.crk = t >= O.crack && p.stn ? 1 : 0; p.sp = t >= O.peek && t < O.burst + 0.06 ? 1 : 0;
      p.grow = 1 - soft((t - O.peek) / 0.3);
      const look = t < O.left ? 0 : t < O.right ? -soft((t - O.left) / 0.16) : t < O.burst - 0.05 ? -1 + 2 * soft((t - O.right) / 0.16) : 1 - soft((t - O.burst + 0.05) / 0.1);
      const sa = look * 0.6 + Math.sin(t * 9) * 0.04 * p.sp, rise = t > O.burst - 0.1 ? soft((t - O.burst + 0.1) / 0.2) * 30 : 0;
      P.sprout = mat([Math.cos(sa), -Math.sin(sa), 0, Math.sin(sa), Math.cos(sa), 0, 0, 0, 1], [SPROUT[0], SPROUT[1] - rise, 0]);
      p.lockhead = p.head * 2; p.puffed = 0;
      // (the trunk of his hood bows with each lean)
      p.lean = Math.max(-1, Math.min(1, ((C.bend ?? 0) + (C.roll ?? 0)) / 22));
      // ---- the date: on his palm; to his mouth and gone; a new one from behind the bunch onto his palm again
      const fly0 = T.eat - 0.06, gone = T.eat + 0.1, back = T.pluck + 0.24;
      p.drop = o > fly0 && o < gone ? 1 : o >= gone && o < back ? 2 : 0; p.drophead = p.head * 2; p.drop = 2;
      if (p.drop === 1) {
        const hand = place(P.hand0, q.F.rests.hand0, inPalm(q.F)), mouth = place(P.head, q.F.rests.head, MOUTH), u = soft((o - fly0) / (gone - fly0));
        P.date = mat(ID, [mix(hand[0], mouth[0], u), mix(hand[1], mouth[1], u), 0]);
      }
    },
  },
};
