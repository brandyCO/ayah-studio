// The Hedgehog (rare), worn by an older man with a grey beard. One clear shape in plain black: a pear (narrow shoulders, a
// wide low seat) in a halo of real spikes, from the crown of the hood down his back to the hips; a pointed snout over the face.
// Chestnut spines with cream tips, a cream front, one accent: a red apple stuck on his back spines.
// Its feeling: warm, clumsy, a little grumpy. Its joke: the apple is stuck where he can never reach it; he tries anyway.
// It arrives: rolled up in a ball of spines, it rolls in, rocks, and unrolls into him.
import { Egg, Lathe, View, fill, mass, oval, poly, shift, soften, tube, type P2, type P3, type Tone } from '../../costume3d';
import { headShade } from '../common';
import { deepEgg, deepLathe, type Costume, type Move, type Pose } from '../kit/build';
import { soft, type Frame, type Stance, type SuitPose } from '../kit/frame';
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
function crownArt(v: View): string {
  return mass([CROWN.outline(v, -6)], SPINE, { dx: -8, dy: -6 }) + coat(CROWN, v, 4, -0.72, 0.9, 60, 14, [0, -0.3, -0.6], 0.4);
}
// ---------- the apple, stuck on the spines high on his back, a spike through it, a leaf
const APPLE_AT: P3 = [34, 72, -118];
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
  still: true, xp: 'aside', post: { hip: 8, chest: -6, hips: 0.1, shoulders: -0.04 },
  arms: [{ s: [-36, 76, 0], e: [-90, 96, 8], h: [-52, 120, 32], ang: 3.0 }, { s: [34, 72, 0], e: [62, 34, -26], h: [40, 16, -70] }],
  legs: [[[-30, 154, 2], [-34, 178, 8], [-34, 199, 2]], [[30, 154, 0], [38, 178, 8], [40, 199, -4]]], feet: [{ yaw: 8 }, { yaw: 24 }],
  head: { x: 0, turn: 18, tilt: -8, gaze: [1, 0.15] },
} };

// ---------- the scene (the still first)
const OPEN = 2.9, LOOP = 6.6;
const beats: Move[] = [];

export const hedgehog: Costume = {
  id: 'hedgehog', who: { body: 0, skin: 2, hair: 1, hairC: 6, beard: 3, age: 1, brows: 2 }, stance: STANCE, heads: [0], swaps: [],
  film: { bg: 'E4EDD2', at: [0, 30], high: 480 },
  body(f, F, k) {
    const v = F.view, legs = F.pose.legs, L = legTube([25, 24.5, 22, 20, 19]), D = legs.map((q) => tube(L.pts(q), L.w, v, 9)), torso = TORSO.outline(v), collarD = COLLAR.outline(v, undefined, fur(10, 86, 7, v.deg, 10, 2));
    const bib = mass([TORSO.patch(soften([[-30, 66], [-36, 92], [-46, 120], [-48, 146], [-30, 162], [0, 166], [30, 162], [48, 146], [46, 120], [36, 92], [30, 66]], 7), v)], CREAM, { dx: -8, dy: -7, hi: 0 });
    const far = F.far, near = F.near, trunkDeep = deepLathe(TORSO, v), nearLeg = deepEgg([24, 170, 4], [30, 40, 26], v), wraps = [0, 1].map((i) => ankleWool(k, i as 0 | 1, CREAM, { w: 24, points: 6 }));
    const foot = (i: 0 | 1) => k.foot(i, padFoot(k, i, SPINE, '#E9C79A', { toes: [[-12, 10], [0, 11], [12, 10]], long: 0.9, cast: [shift(wraps[i].D, 2, 4)] })), wrap = (i: 0 | 1) => ({ name: `wrap${i}`, svg: wraps[i].svg, on: `cuff${i}`, cell: 40 });
    const cuff = (i: 0 | 1) => woolCuff(k, i, CREAM, { c: 16, open: openTo(k, i), points: 5, down: 10 });
    return [
      ...k.floor({ rx: 96 }),
      { name: 'spines', svg: spinesArt(v), deep: deepEgg(BACK.o, BACK.r, v), on: (p) => F.trunk(Math.min(160, Math.max(56, p[1]))), cell: 8, box: [-240, -60, 480, 320] },
      { name: 'apple', svg: appleArt(v), on: 'chest', cell: 10 },
      ...k.hand(1), k.arm(1, [17, 14.5, 13], LIMB), cuff(1),
      { name: 'legFar', svg: mass([D[far]], LIMB, { dx: -10, dy: -6, cast: [shift(torso, 3, 9), pinch(v, legs[far])] }), on: (p) => F.leg(far, p[0], p[1]), cell: 7 }, foot(far), wrap(far),
      { name: 'legNear', svg: mass([D[near]], LIMB, { dx: -10, dy: -6, cast: [shift(torso, 3, 9), pinch(v, legs[near])] }), deep: nearLeg, on: (p) => F.leg(near, p[0], p[1]), cell: 7 },
      { name: 'body', svg: mass([torso], FUR, { dx: -99, dy: 0, cast: [shift(collarD, 3, 8)], inner: bib, dusk: WARM }), deep: trunkDeep, on: (p) => F.trunk(Math.min(160, p[1])), morph: [k.breath()], cell: 6.5 }, foot(near), wrap(near),
      { name: 'collar', svg: mass([collarD], SCARF, { dx: -99, dy: 0, lit: [shift(COLLAR.outline(v), -22, 6)], cast: [headShade(f, v, F.pose, 4, 13)] }), deep: deepLathe(COLLAR, v), on: 'chest', cell: 10 },
      'head',
      ...k.hand(0), k.arm(0, [17, 14.5, 13], LIMB), cuff(0),
    ];
  },
  head(f, v, k, s) {
    const z = (p: P3) => v.z(p), cone: P3[] = [[0, -60, 60], [0, -66, 82], [0, -78, 98], [0, -92, 106]], nose = new Egg([0, -97, 108], [10.5, 9.5, 9]);
    const ears = [-1, 1].map((d) => { const e = new Egg([d * 54, -84, -6], [11, 11, 6], 0, d * 30); return [z(e.o), mass([e.outline(v)], FUR, { dx: -3, dy: -3, inner: fill(new Egg([e.o[0], e.o[1] + 1, e.o[2] + 3], [6.5, 6.5, 3], 0, d * 30).outline(v), '#E9A98A') })] as [number, string]; });
    const crown = { name: 'crown', on: 'head', svg: crownArt(v), deep: deepEgg(CROWN.o, CROWN.r, v), cell: 8, box: [-240, -260, 480, 300] as [number, number, number, number] };
    const [well, face, hood] = HOOD.pieces(f, v, {});
    const coneD = tube(cone, [26, 21, 15, 10], v, 14), snoutP = { name: 'snout', on: 'head', svg: mass([coneD], { ...CREAM, sh: '#B07A48', op: 0.4 }, { dx: -7, dy: -6 }) + mass([nose.outline(v)], { c: '#2A1810', sh: '#000000', op: 0.4, hi: '#6A4A3A' }, { dx: -2, dy: -2, inner: fill(poly(oval(v.at(nose.o)[0] - 2.5, v.at(nose.o)[1] - 2.5, 2.2, 1.6, 10)), '#FFFFFF', ' fill-opacity=".7"') }), deep: deepEgg([0, -78, 92], [24, 30, 30], v), cell: 8 };
    const earsP = { name: 'ears', on: 'head', svg: ears.sort((a, b) => a[0] - b[0]).map((q) => q[1]).join(''), cell: 10 };
    const eyes: [number, ReturnType<typeof hoodEye>][] = [[z([-40, 0, 58]), hoodEye(EYE, 0, v, k, s)], [z([40, 0, 58]), hoodEye(EYE, 1, v, k, s)]];
    return [crown, well, face, hood, earsP, ...eyes.sort((a, b) => a[0] - b[0]).flatMap((q) => q[1]), snoutP];
  },
  play: {
    open: OPEN, loop: LOOP, base: { lid: 0.15 }, beats,
    faces: {
      grump: { xp: 'calm', gaze: [1, 0.15], act: { mouth: 'flat' } },
    },
    mood: [[0, 'grump']],
    hands: [[[0, 'hip']], [[0, 'open']]],
    own(q) { watch(q, [[0, 3]], [1.5, 4.2]); },
  },
};
export type { Pose };
