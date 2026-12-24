// The Hedgehog (rare), worn by an older man with a grey beard. One clear shape in plain black: a pear (narrow shoulders, a
// wide low seat) in a halo of real spikes, from the crown of the hood down his back to the hips; a pointed snout over the face.
// Chestnut spines with cream tips, a cream front, one accent: a red apple stuck on his back spines.
// Its feeling: warm, clumsy, a little grumpy. Its joke: the apple is stuck where he can never reach it; he tries anyway.
// It arrives: rolled up in a ball of spines, it rolls in, rocks, and unrolls into him.
import { Egg, Lathe, View, fill, mass, oval, poly, shift, soften, tube, type P2, type P3, type Tone } from '../../costume3d';
import { headShade } from '../common';
import { deepEgg, deepLathe, type Costume, type Move, type Pose } from '../kit/build';
import { grown, soft, turned, type Frame, type Stance, type SuitPose } from '../kit/frame';
import { mat, type V3 } from '../../rig/skeleton';
import { Hood, ankleWool, fur, hoodEye, legTube, openTo, padFoot, pinch, watch, woolCuff, type EyeSpec } from '../kit/parts';

const FUR: Tone = { c: '#E8C08E', sh: '#8A5228', op: 0.4, hi: '#F8DDB6' }, CREAM: Tone = { c: '#FBEBCC', sh: '#C49260', op: 0.3, hi: '#FFF7E6' };
const SPINE: Tone = { c: '#7A4428', sh: '#3A1D0E', op: 0.5, hi: '#9A5E38' }, APPLE: Tone = { c: '#E2433A', sh: '#7E1515', op: 0.45, hi: '#FF8C72' };
const SCARF: Tone = { c: '#4FA24A', sh: '#1F5A26', op: 0.42, hi: '#8BD47A' }, LIMB: Tone = { c: '#A8693F', sh: '#4E2611', op: 0.42, hi: '#CF8F5E' }, LEAFT: Tone = { c: '#63B04A', sh: '#2A5E22', op: 0.4, hi: '#9AD87A' }, INK = '#24130A', TIP = '#F3D9AE', DARKS = '#5E3219', WARM: P3 = [0.86, 0.78, 0.7];

/** A pear: narrow at the shoulders, wide and low in the seat. */
const TORSO = new Lathe([[50, 24, 23], [62, 32, 30, 0, 0], [84, 41, 38, 0, 1], [106, 52, 48, 0, 3], [128, 62, 57, 0, 4], [148, 64, 58, 0, 3], [162, 50, 45, 0, 1], [172, 0, 0]]);
/** The hedgehog's head: round, a little long at the back, a soft brow. */
const SKULL = new Lathe([[-96, 0, 0, 0, -8], [-90, 42, 44, 0, -8], [-74, 68, 70, 0, -8], [-48, 80, 82, 0, -7], [-14, 82, 84, 0, -5], [18, 77, 77, 0, -2], [42, 66, 63, 0, 1], [58, 52, 48, 0, 3], [66, 36, 32, 0, 3]]);
const COLLAR = new Lathe([[50, 34, 32, 0, 3], [58, 43, 41, 0, 3], [70, 46, 44, 0, 2], [84, 42, 41, 0, 2]]);
const HOOD = new Hood({ shell: SKULL, tone: FUR, open: [53, 51, 9], rim: [62, 60, 4], rimTone: { ...CREAM, c: '#F6DDB4' }, lining: '#4A2914', well: '#B5804F', dusk: WARM });
/** Small, round, kind black eyes, low on the hood beside the snout. */
const EYE: EyeSpec = { at: [40, -66, 58], r: 15, dir: [0.5, 0.05, 0.86], w: 11, h: 12, iris: '#1A0F08', ball: { ...FUR, sh: '#A56A3C' }, lid: '#B98656', lit: '#D9A777', ink: INK, open: { glow: '#6E4A30', pupil: '#0C0704' }, pupil: [0.4, 0.46] };

// ---------- spines: a back of spikes standing off him, drawn round an egg; each spike a long thin point pointing out from the
// egg's centre, swept back and up, laid in rows so the outline is a halo of real points.
const BACK = new Egg([0, 96, -34], [70, 92, 58]);
const CROWN = new Egg([0, -58, -26], [74, 62, 74]);
/** One spike: from its foot on the egg out to its tip, two sides, the tip pale. */
function spike(e: Egg, d: P3, len: number, w: number, v: View, sweep: P3): [number, string] {
  const foot = e.pt(d, 0.92), tipDir = d.map((x, i) => x / (Math.hypot(...d) || 1) + sweep[i]) as P3, n = Math.hypot(...tipDir) || 1;
  const tip: P3 = [foot[0] + (tipDir[0] / n) * len, foot[1] + (tipDir[1] / n) * len, foot[2] + (tipDir[2] / n) * len];
  const [fx, fy] = v.at(foot), [tx, ty] = v.at(tip), dx = tx - fx, dy = ty - fy, l = Math.hypot(dx, dy) || 1, px = (-dy / l) * w, py = (dx / l) * w;
  const lit = (dx * -0.6 + dy * -0.8) < 0 ? 1 : -1, bend = (px > 0 ? 1 : -1) * 1.1, P = (u: number, s: number): P2 => [fx + dx * u + px * (s + bend * u * u), fy + dy * u + py * (s + bend * u * u)];
  const light = poly([P(0, lit), P(0.45, lit * 0.8), P(1, 0), P(0, 0)]), dark = poly([P(0, -lit), P(0.45, -lit * 0.8), P(1, 0), P(0, 0)]);
  const tipD = poly([P(0.76, 0.26), P(1, 0), P(0.76, -0.26), P(0.73, 0)]);
  return [v.z(foot) + v.z(tip) * 0.2, fill(poly([P(0, 1.08), P(0.45, 0.86), P(1.02, 0), P(0.45, -0.86), P(0, -1.08)]), DARKS) + fill(light, SPINE.hi!) + fill(dark, SPINE.c) + fill(tipD, TIP)];
}
/** A coat of spikes on an egg: rows from `lat0` to `lat1` (-1 top .. 1 bottom), only the back half (z behind `cut`). */
function coat(e: Egg, v: View, rows: number, lat0: number, lat1: number, len: number, w: number, sweep: P3, back = 0.1): string {
  const S: [number, string][] = [];
  for (let r = 0; r < rows; r++) {
    const lat = lat0 + ((lat1 - lat0) * r) / Math.max(1, rows - 1), c = Math.sqrt(Math.max(0.02, 1 - lat * lat)), m = Math.round(6 + 8 * c);
    for (let i = 0; i < m; i++) {
      const t = ((i + (r % 2) * 0.5) / m) * Math.PI * 2, d: P3 = [c * Math.sin(t), lat, c * Math.cos(t)];
      if (d[2] > back) continue;
      const k = 0.92 + 0.08 * Math.sin(i * 7.3 + r * 3.1);
      S.push(spike(e, d, len * k, w, v, sweep));
    }
  }
  return S.sort((a, b) => a[0] - b[0]).map((q) => q[1]).join('');
}
function spinesArt(v: View): string {
  return mass([BACK.outline(v)], SPINE, { dx: -10, dy: -8 }) + coat(BACK, v, 4, -0.98, 0.7, 66, 14, [0, -0.3, -0.55]);
}
// ---------- the ball he arrives in: the same spines all round a sphere, his tucked face a cream patch with a nose and a
// shut eye at the front. Drawn round the floor point under him (bone `ball`), turned about its own centre.
const BALL = new Egg([0, 0, 0], [84, 84, 84]), BR = 112;
const spot = (F: Frame) => { const a = F.ankle; return [(a[0][0] + a[1][0]) / 2, F.ground] as P2; };
function ballArt(F: Frame): string {
  const v = F.view, [cx, gy] = spot(F), [ox, oy] = v.at(BALL.o), body = mass([BALL.outline(v, 4)], SPINE, { dx: -16, dy: -14 });
  const tuck = poly(oval(-30, 24, 30, 24, 18, 10)), nose = poly(oval(-54, 32, 8, 7, 12)), shut = 'M-30,14 Q-22,21 -14,14';
  const face = mass([tuck], CREAM, { dx: -5, dy: -5 }) + fill(nose, '#2A1810') + fill(poly(oval(-56, 29, 2.4, 1.8, 8)), '#FFFFFF', ' fill-opacity=".7"') + `<path d="${shut}" fill="none" stroke="${INK}" stroke-width="3.2" stroke-linecap="round"/>`;
  return `<g transform="translate(${(cx - ox).toFixed(1)},${(gy - oy).toFixed(1)})">${body}${coat(BALL, v, 7, -0.96, 0.96, 46, 13, [0, 0, 0], 2)}<g transform="translate(${ox.toFixed(1)},${oy.toFixed(1)})">${face}</g></g>`;
}
function crownArt(v: View): string {
  return mass([CROWN.outline(v, -6)], SPINE, { dx: -8, dy: -6 }) + coat(CROWN, v, 4, -0.72, 0.9, 60, 14, [0, -0.3, -0.6], 0.4);
}
// ---------- the apple, stuck on the spines high on his back, a spike through it, a leaf
const APPLE_AT: P3 = [22, 50, -118];
const appleAt = (F: Frame): V3 => { const [x, y] = F.view.at(APPLE_AT); return [x, y, 0]; };
function appleArt(v: View): string {
  const [x, y] = v.at(APPLE_AT), r = 21, body = poly(soften([[x - r, y - 2], [x - r * 0.8, y - r * 0.8], [x - 4, y - r * 0.9], [x, y - r * 0.72], [x + 4, y - r * 0.9], [x + r * 0.8, y - r * 0.8], [x + r, y - 2], [x + r * 0.7, y + r * 0.82], [x, y + r * 0.95], [x - r * 0.7, y + r * 0.82]], 6));
  const shine = poly(oval(x - 8, y - 8, 5, 7, 12, -25)), stem = poly([[x - 1.5, y - r * 0.74], [x + 2, y - r * 1.25], [x + 4.5, y - r * 1.2], [x + 1.5, y - r * 0.7]]);
  const leafD = poly(soften([[x + 3, y - r * 1.12], [x + 14, y - r * 1.5], [x + 26, y - r * 1.35], [x + 14, y - r * 1.05]], 5));
  const poke = poly([[x - 5, y + 4], [x - 26, y + 14], [x - 7, y + 10]]);
  return mass([body], APPLE, { dx: -6, dy: -5, inner: fill(shine, '#FFD2C2', ' fill-opacity=".8"') }) + fill(stem, '#5A3A1C') + mass([leafD], LEAFT, { dx: -3, dy: -3 }) + fill(poke, DARKS) + fill(shift(poke, -1, -1.4), SPINE.c);
}

/** Grumpy but kind: weight on one hip, the near hand on that hip; the far arm thrown up over his shoulder, reaching back for
 *  the apple, his fingertips a hand short of it. Head turned a little towards it, eyes sideways. */
const STANCE: Stance<SuitPose> = { deg: -40, pose: {
  still: true, xp: 'aside', post: { hip: 4, chest: 8, hips: 0.06, shoulders: 0.02 },
  arms: [{ s: [-36, 76, 0], e: [-64, 108, 30], h: [-24, 102, 70] }, { s: [34, 72, 0], e: [60, 106, 24], h: [18, 104, 70] }],
  legs: [[[-30, 154, 2], [-34, 178, 8], [-34, 199, 2]], [[30, 154, 0], [38, 178, 8], [40, 199, -4]]], feet: [{ yaw: 8 }, { yaw: 24 }],
  head: { x: 0, turn: 30, tilt: -4, gaze: [1, -0.05] },
} };

// ---------- the scene (the still first)
// Opening: a ball of spines rolls in from the left, bumping over the ground, slows, rocks back, forth, back... stops. A pause.
// Pop: he unrolls straight up out of it, arms out, and the ball's spines are on his back. A shake from head to seat, hand on
// the hip, and the apple is there. Then: he spots the apple again, reaches over his shoulder, on tiptoe, strains, trembles...
// gives up and sinks; shakes his whole coat to drop it, the apple stays; a long kind sigh, a little smile, hand back to the hip.
// His rhythm: slow and heavy, long holds, one quick shake. Older than the turtle, warmer than the elephant.
const OPEN = 3.1, LOOP = 9.4, T = { spot: OPEN + 0.5, try1: OPEN + 0.9, try2: OPEN + 2.3, spin: OPEN + 3.7, dizzy: OPEN + 4.6, sink: OPEN + 5.1, shake: OPEN + 5.6, catch: OPEN + 6.0, joy: OPEN + 6.5, back: OPEN + 7.9, home: OPEN + 8.5 };
const R0 = { a0: 144.98, b0: 323.9, a1: 85.56, b1: 183.57 };
/** Curled up small under the ball. */
const CURL: Pose = { up: -120, py: 70, press: 0.08, tall: 0.9, hp: -24, hh: 14, a0: 215, b0: 300, a1: -35, b1: 240, lid: 0.9 };
const roll = (x: number) => -(x / BR) * (180 / Math.PI);
const shake = (at: number, n: number, k: number, d = 0.065): Move[] => Array.from({ length: n + 1 }, (_, i) => ({ at: at + i * d, in: i === n ? 0.12 : d, feel: i === n ? 'pop' : 'snap', to: i === n ? { hr: 0, hy: 0, twist: 0 } : { hr: (i % 2 ? -1 : 1) * k, hy: (i % 2 ? -1 : 1) * k * 1.2, twist: (i % 2 ? -1 : 1) * k * 0.6 } }) as Move);
const beats: Move[] = [
  // (rolling in, under the ball; the figure is curled under the floor)
  { at: -0.05, in: 0.01, feel: 'snap', to: { ...CURL, blf: 1, blb: 0, skf: 1, skl: 1, bls: 1, blx: -520, bly: BR, blr: roll(-520), apk: 0, spn: -1 } },
  { at: 0, in: 1.1, feel: 'soft', to: { blx: 20, blr: roll(20) } },
  { at: 0.3, in: 0.12, feel: 'snap', to: { bly: BR + 12 } }, { at: 0.42, in: 0.14, feel: 'pop', to: { bly: BR } },
  { at: 0.72, in: 0.1, feel: 'snap', to: { bly: BR + 6 } }, { at: 0.82, in: 0.12, feel: 'pop', to: { bly: BR } },
  { at: 1.1, in: 0.26, feel: 'soft', to: { blx: -10, blr: roll(-10) } }, { at: 1.36, in: 0.24, feel: 'soft', to: { blx: 6, blr: roll(6) } }, { at: 1.6, in: 0.22, feel: 'soft', to: { blx: 0, blr: roll(0) } },
  // (a held stop, a squash, then the pop)
  { at: 1.95, in: 0.12, feel: 'snap', to: { bls: 1.06, bly: BR - 8 } },
  { at: 2.07, in: 0.14, feel: 'pop', to: { up: 0, py: -16, press: -0.05, tall: 1.06, hp: 10, hh: -4, a0: 210, b0: 250, a1: -40, b1: 290, heel0: 18, heel1: 18, lid: 0 }, lag: { hp: 0.03, a0: 0.05, a1: 0.05 } },
  { at: 2.07, in: 0.005, feel: 'snap', to: { blf: 0, blb: 1, skf: 0 } }, { at: 2.07, in: 0.16, feel: 'snap', to: { bls: 0.6, blx: 70, bly: 430, blr: 140 } },
  { at: 2.23, in: 0.14, feel: 'snap', to: { bls: 0.42, blx: 40, bly: 175, blr: 200 } },
  { at: 2.38, in: 0.005, feel: 'snap', to: { blb: 0 } }, { at: 2.2, in: 0.005, feel: 'snap', to: { skl: 0 } },
  { at: 2.36, in: 0.1, feel: 'snap', to: { py: 8, press: 0.08, tall: 0.98, heel0: 0, heel1: 0 } },
  ...shake(2.5, 3, 8),
  { at: 2.6, in: 0.45, feel: 'soft', to: 'rest', lag: { a0: 0.04, a1: 0.08, hp: 0.06 } },
  // (try 1: over the shoulder, up on his toes)
  { at: T.spot, in: 0.14, feel: 'snap', to: { hp: -8, hy: 8 } },
  { at: T.try1, in: 0.22, feel: 'pop', to: { a1: -48, b1: 350, a0: 200, b0: 240, py: -18, tall: 1.07, heel0: 34, heel1: 34, hr: 12, hy: 28, hp: -10, bend2: -6 }, lag: { a1: 0.04, a0: 0.08 } },
  { at: T.try1 + 0.5, in: 0.25, feel: 'soft', to: { a1: -54, b1: 356, py: -22, heel0: 40, heel1: 40 } },
  { at: T.try1 + 1.0, in: 0.16, feel: 'snap', to: { ...R0, py: 10, tall: 0.97, heel0: 0, heel1: 0, hr: 0, hy: 10, hp: 6, press: 0.07, bend2: 0 } },
  // (try 2: round the waist from below, twisted)
  { at: T.try2, in: 0.24, feel: 'pop', to: { a1: 50, b1: 320, a0: 150, b0: 200, twist: 28, bend: 14, py: 14, press: 0.06, hy: 34, hr: -6, hp: 4 }, lag: { a1: 0.03, twist: 0.04 } },
  { at: T.try2 + 0.45, in: 0.2, feel: 'snap', to: { a1: 44, b1: 314, twist: 34, bend: 18 } }, { at: T.try2 + 0.7, in: 0.2, feel: 'snap', to: { a1: 54, b1: 326, twist: 26 } },
  { at: T.try2 + 1.05, in: 0.2, feel: 'snap', to: { ...R0, twist: 0, bend: 0, py: 0, press: 0.03, hy: 10, hr: 0 } },
  // (try 3: round after it like a dog after its tail)
  { at: T.spin - 0.12, in: 0.12, feel: 'snap', to: { py: 10, press: 0.08 } },
  { at: T.spin, in: 0.005, feel: 'snap', to: { spn: 0 } }, { at: T.spin, in: 0.78, feel: 'soft', to: { spn: 23.99 } },
  { at: T.spin, in: 0.1, feel: 'pop', to: { py: -4, press: -0.02 } },
  { at: T.dizzy - 0.12, in: 0.005, feel: 'snap', to: { spn: -1 } },
  { at: T.dizzy - 0.12, in: 0.1, feel: 'pop', to: { py: 6, press: 0.05 } },
  { at: T.dizzy, in: 0.18, feel: 'soft', to: { hr: 9, roll: 3 } }, { at: T.dizzy + 0.18, in: 0.18, feel: 'soft', to: { hr: -8, roll: -3 } }, { at: T.dizzy + 0.36, in: 0.2, feel: 'soft', to: { hr: 0, roll: 0 } },
  // (gives up: sinks, shrugs, shakes himself)
  { at: T.sink, in: 0.3, feel: 'soft', to: { py: 18, press: 0.11, tall: 0.94, hp: 10, hy: 0, s0: -6, s1: -6, a0: 205, b0: 205, a1: 70, b1: 190 } },
  { at: T.sink + 0.32, in: 0.12, feel: 'snap', to: { s0: 10, s1: 10, hp: 2 } }, { at: T.sink + 0.44, in: 0.14, feel: 'pop', to: { s0: 0, s1: 0 } },
  ...shake(T.shake, 4, 9, 0.06),
  // (the apple hops off; his near hand happens to be there)
  { at: T.shake + 0.2, in: 0.005, feel: 'snap', to: { apk: 0.001 } }, { at: T.shake + 0.2, in: 0.4, feel: 'soft', to: { apk: 1 } },
  { at: T.shake + 0.3, in: 0.2, feel: 'pop', to: { a0: 150, b0: 336, py: 6, press: 0.05, tall: 0.98 } },
  { at: T.catch, in: 0.08, feel: 'snap', to: { a0: 154, b0: 340, py: 10 } }, { at: T.catch + 0.08, in: 0.14, feel: 'pop', to: { a0: 148, b0: 334, py: 6 } },
  { at: T.catch + 0.1, in: 0.16, feel: 'snap', to: { hp: 14, hy: -14, hr: 4 } },
  { at: T.joy, in: 0.2, feel: 'pop', to: { py: -14, tall: 1.05, press: -0.03, a0: 146, b0: 330, a1: -30, b1: 300, hp: 6, hy: -6, heel0: 14, heel1: 14 }, lag: { a1: 0.05 } },
  { at: T.joy + 0.24, in: 0.16, feel: 'pop', to: { py: 2, tall: 1, press: 0.02, heel0: 0, heel1: 0 } },
  // (and it pops back onto his spines; he looks after it)
  { at: T.back, in: 0.5, feel: 'soft', to: { apk: 0 } }, { at: T.back, in: 0.18, feel: 'snap', to: { a0: 160, b0: 250, hy: 24, hp: -6 } },
  { at: T.home, in: 0.5, feel: 'soft', to: 'rest', lag: { a0: 0.05, a1: 0.1 } },
];

export const hedgehog: Costume = {
  id: 'hedgehog', who: { body: 0, skin: 2, hair: 1, hairC: 6, beard: 3, age: 1, brows: 2 }, stance: STANCE, heads: [0], swaps: [],
  film: { bg: 'B5DDD0', at: [0, 30], high: 480 },
  spin: { n: 12, face: 'chase', hands: ['flat', 'flat'], pose: { head: { x: 0, turn: 30, tilt: -4, gaze: [0.99, -0.05] } } },
  own: (F) => { const [cx, gy] = spot(F); return { apl: { on: 'world', at: appleAt(F) }, ball: { on: 'world', at: [cx, gy, 0] }, bsh: { on: 'world', at: [cx, gy, 0] }, low: { on: 'world', at: [cx, gy, 0] } }; },
  body(f, F, k) {
    const v = F.view, legs = F.pose.legs, L = legTube([25, 24.5, 22, 20, 19]), D = legs.map((q) => tube(L.pts(q), L.w, v, 9)), torso = TORSO.outline(v), collarD = COLLAR.outline(v, undefined, fur(10, 86, 7, v.deg, 10, 2));
    const bib = mass([TORSO.patch(soften([[-30, 66], [-36, 92], [-46, 120], [-48, 146], [-30, 162], [0, 166], [30, 162], [48, 146], [46, 120], [36, 92], [30, 66]], 7), v)], CREAM, { dx: -8, dy: -7, hi: 0 });
    const far = F.far, near = F.near, trunkDeep = deepLathe(TORSO, v), nearLeg = deepEgg([24, 170, 4], [30, 40, 26], v), wraps = [0, 1].map((i) => ankleWool(k, i as 0 | 1, CREAM, { w: 24, points: 6 }));
    const foot = (i: 0 | 1) => k.foot(i, padFoot(k, i, SPINE, '#E9C79A', { toes: [[-12, 10], [0, 11], [12, 10]], long: 0.9, cast: [shift(wraps[i].D, 2, 4)] })), wrap = (i: 0 | 1) => ({ name: `wrap${i}`, svg: wraps[i].svg, on: `cuff${i}`, cell: 40 });
    const [cx, gy] = spot(F), ball = ballArt(F), bbox: [number, number, number, number] = [cx - 150, gy - 150, 300, 300];
    const cuff = (i: 0 | 1) => woolCuff(k, i, CREAM, { c: 16, open: openTo(k, i), points: 5, down: 10 });
    const home = F.pose.head?.gaze?.[0] !== 0.99;
    return [
      ...k.floor({ rx: 96 }),
      ...(home ? [{ name: 'ballBack', svg: ball, on: 'ball', placed: true, cell: 14, fade: 'blb', box: bbox }] : []),
      { name: 'spines', svg: spinesArt(v), deep: deepEgg(BACK.o, BACK.r, v), on: (p) => F.trunk(Math.min(160, Math.max(56, p[1]))), cell: 8, box: [-240, -60, 480, 320], fade: 'sp' },
      { name: 'apple', svg: appleArt(v), on: 'apl', placed: true, cell: 10, fade: 'apb' },
      ...k.hand(1), k.arm(1, [17, 14.5, 13], LIMB), cuff(1),
      { name: 'legFar', svg: mass([D[far]], LIMB, { dx: -10, dy: -6, cast: [shift(torso, 3, 9), pinch(v, legs[far])] }), on: (p) => F.leg(far, p[0], p[1]), cell: 7 }, foot(far), wrap(far),
      { name: 'legNear', svg: mass([D[near]], LIMB, { dx: -10, dy: -6, cast: [shift(torso, 3, 9), pinch(v, legs[near])] }), deep: nearLeg, on: (p) => F.leg(near, p[0], p[1]), cell: 7 },
      { name: 'body', svg: mass([torso], FUR, { dx: -99, dy: 0, cast: [shift(collarD, 3, 8)], inner: v.z([0, 0, 100]) - v.z([0, 0, 0]) > -20 ? bib : '', dusk: WARM }), deep: trunkDeep, on: (p) => F.trunk(Math.min(160, p[1])), morph: [k.breath()], cell: 6.5 }, foot(near), wrap(near),
      { name: 'collar', svg: mass([collarD], SCARF, { dx: -99, dy: 0, lit: [shift(COLLAR.outline(v), -22, 6)], cast: [headShade(f, v, F.pose, 4, 13)] }), deep: deepLathe(COLLAR, v), on: 'chest', cell: 10 },
      'head',
      ...k.hand(0), k.arm(0, [17, 14.5, 13], LIMB), cuff(0),
      ...(home ? [{ name: 'appleFront', svg: appleArt(v), on: 'apl', placed: true, cell: 10, fade: 'apf' }] : []),
      ...(home ? [{ name: 'skirt', svg: fill(`M${cx - 300},${gy - 420}H${cx + 300}V${gy + 300}H${cx - 300}Z`, '#B5DDD0'), on: 'low', placed: true, cell: 60, fade: 'skf', box: [cx - 302, gy - 422, 604, 724] as [number, number, number, number] }] : []),
      ...(home ? [{ name: 'skirtLow', svg: fill(`M${cx - 300},${gy + 1}H${cx + 300}V${gy + 300}H${cx - 300}Z`, '#B5DDD0'), on: 'low', placed: true, cell: 60, fade: 'skl', box: [cx - 302, gy - 2, 604, 304] as [number, number, number, number] }] : []),
      ...(home ? [{ name: 'ballShadow', svg: fill(poly(oval(cx, gy + 2, 92, 13, 24)), '#9DAF8E', ' fill-opacity=".55"'), on: 'bsh', placed: true, cell: 20, fade: 'skf', box: [cx - 100, gy - 14, 200, 30] as [number, number, number, number] }] : []),
      ...(home ? [{ name: 'ball', svg: ball, on: 'ball', placed: true, cell: 14, fade: 'blf', box: bbox }] : []),
    ];
  },
  head(f, v, k, s) {
    const z = (p: P3) => v.z(p), cone: P3[] = [[0, -60, 60], [0, -66, 82], [0, -78, 98], [0, -92, 106]], nose = new Egg([0, -97, 108], [10.5, 9.5, 9]);
    const ears = [-1, 1].map((d) => { const e = new Egg([d * 54, -84, -6], [11, 11, 6], 0, d * 30); return [z(e.o), mass([e.outline(v)], FUR, { dx: -3, dy: -3, inner: fill(new Egg([e.o[0], e.o[1] + 1, e.o[2] + 3], [6.5, 6.5, 3], 0, d * 30).outline(v), '#E9A98A') })] as [number, string]; });
    const crown = { name: 'crown', on: 'head', svg: crownArt(v), deep: deepEgg(CROWN.o, CROWN.r, v), cell: 8, box: [-240, -260, 480, 300] as [number, number, number, number], fade: 'sp' };
    const [well, face, hood] = HOOD.pieces(f, v, {});
    const coneD = tube(cone, [26, 21, 15, 10], v, 14), snoutP = { name: 'snout', on: 'head', svg: mass([coneD], { ...CREAM, sh: '#B07A48', op: 0.4 }, { dx: -7, dy: -6 }) + mass([nose.outline(v)], { c: '#2A1810', sh: '#000000', op: 0.4, hi: '#6A4A3A' }, { dx: -2, dy: -2, inner: fill(poly(oval(v.at(nose.o)[0] - 2.5, v.at(nose.o)[1] - 2.5, 2.2, 1.6, 10)), '#FFFFFF', ' fill-opacity=".7"') }), deep: deepEgg([0, -78, 92], [24, 30, 30], v), cell: 8 };
    const earsP = { name: 'ears', on: 'head', svg: ears.sort((a, b) => a[0] - b[0]).map((q) => q[1]).join(''), cell: 10 };
    const eyes: [number, ReturnType<typeof hoodEye>][] = [[z([-40, 0, 58]), hoodEye(EYE, 0, v, k, s)], [z([40, 0, 58]), hoodEye(EYE, 1, v, k, s)]];
    // (turned away, in the tail chase: the back of the hood under its spikes, no face, the snout behind)
    if (z([0, 0, 100]) - z([0, 0, 0]) < -20) return [snoutP, hood, earsP, crown];
    return [crown, well, face, hood, earsP, ...eyes.sort((a, b) => a[0] - b[0]).flatMap((q) => q[1]), snoutP];
  },
  play: {
    open: OPEN, loop: LOOP, base: { lid: 0.15, blf: 0, blb: 0, skf: 0, bls: 0.5, blx: 52, bly: 205, blr: 0, apk: 0, spn: -1, skl: 0 }, beats,
    faces: {
      grump: { xp: 'calm', gaze: [1, 0.15], act: { mouth: 'flat' } },
      shut: { xp: 'calm', gaze: [0, 0.4], act: { mouth: 'flat', lids: { l: [1, 1], r: [1, 1] } } },
      pop: { xp: 'excited', gaze: [-0.2, -0.4], act: { mouth: 'cheer' } },
      dizzy: { xp: 'wow', gaze: [-0.6, 0.2], act: { mouth: 'part' } },
      spot: { xp: 'wow', gaze: [1, -0.3], act: { mouth: 'oh' } },
      chase: { xp: 'excited', gaze: [1, -0.2], act: { mouth: 'oh' } },
      surprise: { xp: 'wow', gaze: [-0.4, 0.9], act: { mouth: 'oh' } },
      joy: { xp: 'excited', gaze: [-0.3, 0.5], act: { mouth: 'cheer' } },
      puzzled: { xp: 'wow', gaze: [1, -0.5], act: { mouth: 'part' } },
      strain: { xp: 'wow', gaze: [1, -0.7], act: { mouth: 'flat' } },
      sink: { xp: 'calm', gaze: [0.3, 0.6], act: { mouth: 'flat' } },
      shake: { xp: 'set', gaze: [0, 0], act: { mouth: 'flat', lids: { l: [1, 1], r: [1, 1] } } },
      sigh: { xp: 'happy', gaze: [0.6, -0.2], act: { mouth: 'smile' } },
    },
    mood: [[0, 'shut'], [2.07, 'pop'], [2.45, 'dizzy'], [2.75, 'grump'], [T.spot, 'spot'], [T.try1 + 0.1, 'strain'], [T.try1 + 1.0, 'sink'], [T.try2, 'strain'], [T.try2 + 1.05, 'sink'], [T.spin - 0.1, 'chase'], [T.dizzy - 0.1, 'dizzy'], [T.sink, 'sink'], [T.shake, 'dizzy'], [T.catch + 0.1, 'surprise'], [T.joy, 'joy'], [T.back, 'puzzled'], [T.home + 0.4, 'grump']],
    hands: [[[0, 'half'], [2.07, 'open'], [2.6, 'flat'], [T.try1, 'open'], [T.try1 + 1.0, 'flat'], [T.try2, 'open'], [T.try2 + 1.05, 'flat'], [T.shake + 0.3, 'open'], [T.home, 'flat']],
      [[0, 'half'], [2.07, 'open'], [2.6, 'flat'], [T.try1, 'open'], [T.try1 + 1.0, 'flat'], [T.try2, 'open'], [T.try2 + 1.05, 'flat'], [T.joy, 'open'], [T.home, 'flat']]],
    own(q) {
      const { P, F, C, t } = q, [cx, gy] = spot(F), tremble = (t > T.try1 + 0.3 && t < T.try1 + 1.0) || (t > T.try2 + 0.3 && t < T.try2 + 1.0) ? Math.sin(t * 64) * 1.4 : 0;
      P.ball = mat(grown(turned(C.blr), C.bls, C.bls), [cx + C.blx, gy - C.bly, 0] as V3);
      P.low = mat(grown(turned(0), 1, 1), [cx, gy, 0] as V3);
      const sq = 1 + (BR - C.bly) / 200; P.bsh = mat(grown(turned(0), C.bls * sq, C.bls), [cx + C.blx, gy, 0] as V3);
      q.p.blf = C.blf > 0.5 ? 1 : 0; q.p.blb = C.blb > 0.5 ? 1 : 0; q.p.sp = C.blf > 0.5 ? 0 : 1; q.p.apb = q.p.sp && C.apk <= 0.5 ? 1 : 0; q.p.apf = q.p.sp && C.apk > 0.5 ? 1 : 0; q.p.skf = C.skf > 0.5 ? 1 : 0; q.p.skl = C.skl > 0.5 ? 1 : 0;
      q.p.spin = C.spn >= 0 ? Math.floor(C.spn) % 12 : -1;
      if (tremble) C.hr = (C.hr ?? 0) + tremble;
      // the apple: carried by the chest, or hopping along an arc into his near hand (apk 0..1)
      const M = P.chest, r = F.rests.chest, a = appleAt(F), on: V3 = [M[0] * (a[0] - r[0]) + M[1] * (a[1] - r[1]) + M[2] * (a[2] - r[2]) + M[9], M[3] * (a[0] - r[0]) + M[4] * (a[1] - r[1]) + M[5] * (a[2] - r[2]) + M[10], 0];
      const H = P.hand0, k = Math.max(0, Math.min(1, C.apk)), e = k * k * (3 - 2 * k), to: V3 = [H[9] + 4, H[10] - 20, 0];
      const at: V3 = [on[0] + (to[0] - on[0]) * e, on[1] + (to[1] - on[1]) * e - 150 * Math.sin(Math.PI * e), 0];
      P.apl = mat(grown(turned(k > 0 && k < 1 ? 540 * e : 0), 1, 1), at);
      watch(q, [[0, 3], [T.spot, 1], [T.sink, 2], [T.catch, 2], [T.back, 1], [T.home, 3]], [2.9, T.try2 - 0.2, T.joy + 0.6, T.home + 0.6]);
    },
  },
};
export type { Pose };
