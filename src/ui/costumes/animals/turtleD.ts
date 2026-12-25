// DESIGN STUDY D, "the hiker" (round 2, beside turtle.ts): a normal standing body in a soft sand suit and a huge round shell on
// his back, taller and wider than he is, carried like a hiker's pack on two thick straps; he leans forward under it, gripping the
// straps. A small sand hood like a cap, no animal face. 48 px: a big circle with a small walker leaning out of it.
import { Lathe, View, fill, inside, line, mass, oval, poly, shift, soften, type P2, type P3, type Tone } from '../../costume3d';
import { headShade } from '../common';
import { deepEgg, deepLathe, type Costume, type Move, type Pose } from '../kit/build';
import { grown, soft, turned, type Frame, type Stance, type SuitPose } from '../kit/frame';
import { mat, type V3 } from '../../rig/skeleton';
import { lit, turned as shadeOf } from '../kit/stuff';
import { Hood, ankleWool, fur, hoodEye, legTube, padFoot, pinch, watch, woolCuff, openTo, type EyeSpec } from '../kit/parts';
import { tube } from '../../costume3d';

const SEA: Tone = { c: '#D9B062', sh: '#6A3C4E', op: 0.5, hi: '#F2D493', back: '#B98A6A', ink: '#4A2A30' }, BELLY: Tone = { c: '#F8D8B0', sh: '#B4746A', op: 0.4, hi: '#FFF0DC', back: '#E0B08C', ink: '#6A3C34' };
const SHELLT: Tone = { c: '#4A6FA5', sh: '#1E1F5C', op: 0.52, hi: '#9CC0EE', back: '#3E5E9A', ink: '#141A40' }, RIM: Tone = { c: '#F4E3B5', sh: '#A0705E', op: 0.46, hi: '#FFF8E2', back: '#D9B490', ink: '#6A4A36' };
const STRAP: Tone = { c: '#7A4A32', sh: '#2E1420', op: 0.55, hi: '#B07A56', back: '#8A5A4A', ink: '#2A1018' };
const SCUTE = '#34548A', SPOT = '#C99A50', INK = '#13312F', SEAWARM: P3 = [0.8, 0.86, 0.84];

const TORSO = new Lathe([[50, 22, 21], [64, 31, 29, 0, 0], [86, 35, 33, 0, 2], [108, 38, 37, 0, 5], [128, 40, 39, 0, 6], [146, 38, 35, 0, 3], [158, 27, 24, 0, 1], [164, 0, 0]]);
/** The shell: a low wide dome standing off his back, from the shoulders to below the hips. */
const DOME = new Lathe([[-166, 0, 0, 0, -70], [-154, 76, 40, 0, -80], [-116, 136, 66, 0, -92], [-56, 170, 80, 0, -100], [14, 180, 84, 0, -102], [84, 168, 78, 0, -98], [144, 126, 60, 0, -88], [172, 92, 48, 0, -80], [186, 48, 26, 0, -74], [190, 0, 0, 0, -70]]);
const LIP = new Lathe([[-176, 0, 0, 0, -66], [-164, 86, 42, 0, -76], [-124, 148, 68, 0, -88], [-60, 184, 82, 0, -96], [14, 194, 86, 0, -98], [88, 180, 80, 0, -94], [150, 136, 64, 0, -84], [184, 100, 52, 0, -76], [200, 58, 32, 0, -70], [206, 0, 0, 0, -66]]);
/** The turtle's head: rounder and wider than a hood, a soft brow over the opening. */
const SKULL = new Lathe([[-85.12, 0.0, 0.0, 0, -4], [-79.96, 35.3, 33.6, 0, -4], [-67.92, 55.4, 52.1, 0, -3], [-47.28, 66.4, 61.3, 0, -1], [-18.04, 68.0, 63.0, 0, 1], [9.48, 63.8, 58.0, 0, 3], [30.119999999999997, 54.6, 48.7, 0, 5], [43.88, 42.8, 37.8, 0, 5], [50.76, 30.2, 25.2, 0, 4]]);
const COLLAR = new Lathe([[50, 36, 34, 0, 3], [58, 45, 43, 0, 3], [68, 48, 46, 0, 2], [82, 44, 43, 0, 2]]);
const HOOD = new Hood({ shell: SKULL, tone: SEA, open: [52, 50, 8], rim: [58, 56, 3], rimTone: { ...SEA, c: '#E6C27A', hi: '#FFE7B0' }, lining: '#4A2A30', well: '#B98A5A', dusk: SEAWARM });
/** Turtle eyes: high on the head, round, a heavy shy lid. */
const EYE: EyeSpec = { at: [50, -56, 36], r: 15, dir: [0.7, 0.02, 0.72], w: 11, h: 12, iris: '#1D3B34', ball: { ...SEA, sh: '#1F8E86' }, lid: '#2A9C8F', lit: '#35B5A4', ink: INK, open: { glow: '#4F8F80', pupil: '#0B1514' }, pupil: [0.34, 0.4] };

/** Spots on the head and the plates of the shell, laid on their surfaces as (degrees round, height). */
const spots = (v: View) => {
  const plate = (d: number, y: number, w: number, h: number) => fill(SKULL.patch(soften([[d - w, y], [d - w * 0.55, y - h], [d + w * 0.55, y - h], [d + w, y], [d + w * 0.55, y + h], [d - w * 0.55, y + h]] as P2[], 3), v), SPOT, ' fill-opacity=".5"');
  return [plate(0, -78, 14, 9), plate(-30, -74, 12, 8), plate(30, -74, 12, 8), plate(-58, -66, 10, 8), plate(58, -66, 10, 8), plate(-90, -40, 9, 7), plate(90, -40, 9, 7), plate(-15, -96, 9, 6), plate(15, -96, 9, 6)].join('');
};
function scutes(v: View): string {
  const plate = (d: number, y: number, w: number, h: number) => DOME.patch(soften([[d - w, y], [d - w * 0.6, y - h], [d + w * 0.6, y - h], [d + w, y], [d + w * 0.6, y + h], [d - w * 0.6, y + h]] as P2[], 3), v);
  const P: string[] = [];
  // (one big plate in the middle of his back and a ring of six round it, each raised: a dark edge, its face, a light on its upper left)
  for (const [d, y, w, h] of [[56, 40, 30, 56], [44, -64, 26, 40], [52, 140, 26, 38], [10, -112, 34, 22], [-56, 40, 30, 56], [-44, -64, 26, 40], [-52, 140, 26, 38]] as const) P.push(plate(d, y, w, h));
  return P.map((p) => fill(shift(p, 3, 4), '#1E2E5E', ' fill-opacity=".55"') + fill(p, '#5A84C0') + fill(shift(p, -4, -6), '#9CC0EE', ' fill-opacity=".45"') + line(p, '#22386A', 4)).join('');
}

// ---------- the shell alone: the closed house he arrives in and pulls back into. Drawn round the spot between his feet, on a
// bone of its own that holds to the world; below the floor a strip of the paper hides him while he is still under the ground.
const BG = '#CFEDEA', R = 128, H = 196;
const spot = (F: Frame) => { const a = F.ankle; return [(a[0][0] + a[1][0]) / 2 + 6, F.ground] as P2; };
function house(F: Frame, shell: string, v: View) {
  const [cx, gy] = spot(F);
  // (him hidden inside: the rim's ring seen from in front, dark within, two eyes shining out of the dark)
  const mouth = LIP.outline(v), eye2 = (x0: number, y0: number) => [-1, 1].map((d) => eye(x0 + d * 26, y0 + 4)).join(''), eye = (x: number, y: number) => { return fill(poly(oval(x, y, 17, 21, 20, 0)), '#FFFFFF') + fill(poly(oval(x - 4, y + 2, 10, 13, 16, 0)), '#1B1410') + fill(poly(oval(x - 7, y - 4, 4, 4, 10, 0)), '#FFFFFF'); };
  // (the shell's open side turned to us: the ivory rim all round, the dark inside, his eyes in it)
  const pts = [-150, -60, 0, 60, 150].flatMap((y) => [-1, 1].map((d) => v.at(LIP.pt(d * 90, y)))), mx = pts.reduce((a, p) => a + p[0], 0) / pts.length, my = pts.reduce((a, p) => a + p[1], 0) / pts.length;
  const inner = (k: number, c2: string) => `<g transform="translate(${mx} ${my}) scale(${k}) translate(${-mx} ${-my})">${fill(mouth, c2)}</g>`;
  const dark = fill(shift(mouth, 6, 10), '#2A3A6A', ' fill-opacity=".35"') + fill(mouth, RIM.c) + inner(0.9, '#E2CC93') + inner(0.84, '#16121C') + eye2(mx, my);
  const skirt = fill(`M${cx - 300},${gy + 1}H${cx + 300}V${gy + 300}H${cx - 300}Z`, BG);
  return { shell, dark, skirt, box: [cx - 302, gy - 2, 604, 304] as [number, number, number, number] };
}

/** Crouched low, knees out, shoulders up; both hands drawn together under his chin: shy. */
const STANCE: Stance<SuitPose> = { deg: -56, kid: false, pose: {
  still: true, xp: 'happy', post: { hip: -20, chest: 44, hips: 0.12, shoulders: -0.04 },
  arms: [{ s: [-30, 80, 0], e: [-94, 104, 0], h: [-38, 94, 40] }, { s: [30, 78, 0], e: [94, 102, 6], h: [38, 92, 42] }],
  legs: [[[-18, 140, 2], [-22, 170, -24], [-22, 199, -58]], [[20, 140, 0], [26, 162, 40], [26, 199, 62]]], feet: [{ yaw: 10, heel: 22 }, { yaw: 20, heel: 0 }],
  head: { x: 0, turn: 20, tilt: -4, gaze: [-0.7, -0.1] },
} };

// ---------- the scene
// Opening: the shell slides in alone and stops with a rock; two feet come out under it and it rises on them; he stands up
// under it and his head pops out at the front. His story is effort: he trudges three heavy steps; the shell swings on late
// and nearly pulls him over backwards (toes up, arms windmilling); he catches himself with a stamp, phew; he plops down,
// and he is gone inside: only two eyes in the dark; then he peeks out and stands, proud, ready to go on.
const OPEN = 2.4, LOOP = 6.2, T = { step: OPEN + 0.35, swing: OPEN + 2.0, back: OPEN + 2.3, catch: OPEN + 2.75, phew: OPEN + 3.0, plop: OPEN + 3.75, eyes: OPEN + 3.95, peek: OPEN + 4.85, home: OPEN + 5.45 };
/** Pulled in, crouched low under the shell, head down. */
const IN: Pose = { py: 70, press: 0.06, tall: 0.9, hp: -20, hh: 10, a0: 96, b0: 300, a1: 74, b1: 244 };
/** Pulled over backwards by the shell: tipped back, toes up, arms windmilling forward. */
const BACK: Pose = { px: 22, py: -2, roll: 14, bend: 12, bend2: 12, tall: 1.02, hp: 12, hh: -6, heel0: -18, heel1: -14, y1: 0, a0: 210, b0: 200, a1: -14, b1: 320 };
/** Caught: thrown forward over the front foot. */
const FORE: Pose = { px: -14, py: 6, roll: -8, bend: -10, bend2: -8, tall: 0.97, hp: -8, hh: 4, press: 0.06 };
const beats: Move[] = [
  // (the opening: he is under the floor; the shell alone slides in on the floor from the right)
  { at: -0.05, in: 0.01, feel: 'snap', to: { ...IN, up: -230, shf: 1, bk: 0, skf: 1, dk: 0, shs: 1, shy: -14, shr: -5, shx: 250, y1: 0, heel1: 0 } },
  { at: 0.0, in: 0.6, feel: 'soft', to: { shx: -34, shr: -3 } },
  { at: 0.65, in: 0.1, feel: 'snap', to: { shr: 6 } }, { at: 0.75, in: 0.14, feel: 'pop', to: { shr: -2 } }, { at: 0.89, in: 0.16, feel: 'soft', to: { shr: 0 } },
  // (feet come out under it and it rises on them)
  { at: 1.05, in: 0.2, feel: 'pop', to: { up: 0, shy: 24 } },
  { at: 1.3, in: 0.08, feel: 'snap', to: { y0: -12 } }, { at: 1.38, in: 0.08, feel: 'snap', to: { y0: 0, y1: -12 } }, { at: 1.46, in: 0.08, feel: 'snap', to: { y1: 0 } },
  // (he stands up under it, the shell settles on his back and his head pops out)
  { at: 1.62, in: 0.16, feel: 'pop', to: { py: -10, tall: 1.04, hp: 10, hh: -4, press: -0.03, shy: 0, shx: 0, a0: 160, b0: 240, a1: 20, b1: 300 } },
  { at: 1.78, in: 0.005, feel: 'snap', to: { shf: 0, bk: 1, skf: 0 } },
  { at: 1.86, in: 0.14, feel: 'snap', to: { py: 6, press: 0.07, tall: 0.98 } },
  { at: 2.0, in: 0.36, feel: 'soft', to: 'rest', lag: { a0: 0.05, a1: 0.08, hp: 0.06 } },
  // (the round: three heavy steps, the body dropping onto each foot)
  { at: T.step, in: 0.2, feel: 'soft', to: { y1: 0, heel1: 0, y0: -26, heel0: 30, roll: 4, py: -4 } },
  { at: T.step + 0.22, in: 0.18, feel: 'snap', to: { y0: 0, heel0: 0, x0: -16, roll: -2, py: 10, press: 0.06 } },
  { at: T.step + 0.55, in: 0.2, feel: 'soft', to: { y1: -26, heel1: 30, roll: -4, py: -4, press: 0 } },
  { at: T.step + 0.77, in: 0.18, feel: 'snap', to: { y1: 0, heel1: 0, x1: -16, roll: 2, py: 10, press: 0.06 } },
  { at: T.step + 1.1, in: 0.2, feel: 'soft', to: { y0: -26, heel0: 30, x0: -16, roll: 4, py: -4, press: 0 } },
  { at: T.step + 1.32, in: 0.18, feel: 'snap', to: { y0: 0, heel0: 0, x0: -30, roll: -2, py: 10, press: 0.07 } },
  // (he stops; the shell swings on late and pulls him over backwards)
  { at: T.swing, in: 0.2, feel: 'soft', to: { px: -6, roll: -4, bend: -4, py: 4 } },
  { at: T.back, in: 0.34, feel: 'soft', to: { ...BACK, x0: -30, x1: -16 }, lag: { a0: 0.06, a1: 0.1, hp: 0.06 } },
  { at: T.back + 0.2, in: 0.12, feel: 'snap', to: { a0: 150, a1: 40 } }, { at: T.back + 0.32, in: 0.12, feel: 'snap', to: { a0: 220, a1: -24 } },
  // (catches himself: a stamp forward, then phew)
  { at: T.catch, in: 0.18, feel: 'snap', to: { ...FORE, heel0: 0, heel1: 0, y0: 0, x0: -40, x1: -10, a0: 120, b0: 260, a1: 60, b1: 300 } },
  { at: T.phew, in: 0.4, feel: 'soft', to: { px: 0, roll: 0, bend: 0, bend2: 0, py: 4, tall: 1, hp: 4, hh: 0, press: 0.02 } },
  // (plop: down he sits, and he is gone inside: two eyes in the dark)
  { at: T.plop, in: 0.2, feel: 'snap', to: { ...IN, hp: -30, x0: 6, x1: 6, shy: -46, shx: -66 } },
  { at: T.eyes, in: 0.005, feel: 'snap', to: { dk: 1, skf: 1 } },
  { at: T.eyes + 0.04, in: 0.1, feel: 'snap', to: { shs: 0.97 } }, { at: T.eyes + 0.14, in: 0.16, feel: 'pop', to: { shs: 1 } },
  { at: T.eyes + 0.5, in: 0.12, feel: 'snap', to: { shx: -3 } }, { at: T.eyes + 0.7, in: 0.12, feel: 'snap', to: { shx: 3 } }, { at: T.eyes + 0.86, in: 0.12, feel: 'soft', to: { shx: 0 } },
  // (peeks out, then stands up proud, ready to go on)
  { at: T.peek, in: 0.005, feel: 'snap', to: { dk: 0, skf: 0, shy: 0, shx: 0 } },
  { at: T.peek, in: 0.24, feel: 'pop', to: { py: 36, tall: 0.95, hp: 6, hh: 0, hy: -10 } },
  { at: T.peek + 0.3, in: 0.12, feel: 'snap', to: { hy: 8 } },
  { at: T.home, in: 0.45, feel: 'soft', to: 'rest', lag: { a0: 0.05, a1: 0.08, hp: 0.06 } },
];

export const turtleD: Costume = {
  id: 'turtleD', who: { body: 2, skin: 3, hair: 1, eyes: 2, brows: 3 }, stance: STANCE, heads: [0], swaps: [],
  film: { bg: 'CFEDEA', at: [70, 50], high: 560 },
  own: (F) => { const [cx, gy] = spot(F); return { cov: { on: 'world', at: [cx, gy, 0] }, low: { on: 'world', at: [cx, gy, 0] } }; },
  body(f, F, k) {
    const v = F.view, legs = F.pose.legs, L = legTube([24, 23, 19, 16, 15]), D = legs.map((q) => tube(L.pts(q), L.w, v, 9)), torso = TORSO.outline(v), collarD = COLLAR.outline(v, undefined, fur(3, 80, 24, v.deg, 40, 3));
    const plate = TORSO.patch(soften([[-26, 66], [-30, 90], [-34, 116], [-30, 140], [-16, 154], [0, 157], [16, 154], [30, 140], [34, 116], [30, 90], [26, 66]], 7), v);
    const seams = [96, 120, 142].map((y) => fill(TORSO.patch([[-36, y - 1.6], [36, y - 1.6], [36, y + 1.6], [-36, y + 1.6]], v), '#D6A85A', ' fill-opacity=".6"')).join('') + fill(TORSO.patch([[-1.4, 70], [1.4, 70], [1.4, 152], [-1.4, 152]], v), '#D6A85A', ' fill-opacity=".45"');
    const belly = mass([plate], BELLY, { dx: -8, dy: -7, hi: 0, inner: inside(plate, seams) });
    const shell = mass([LIP.outline(v)], RIM, { ...lit(shadeOf(LIP, v, 0.34), 'horn', RIM) }) + mass([DOME.outline(v)], SHELLT, { ...lit(shadeOf(DOME, v, 0.36), 'horn', SHELLT), shine: fill(poly(oval(v.at([-30, -60, -150])[0], v.at([-30, -60, -150])[1], 34, 52, 24, -0.5)), '#BFD8FF', ' fill-opacity=".35"'), over: scutes(v) });
    const strap = (d: number) => { const over = TORSO.patch(soften([[d * 22, 54], [d * 50, 50], [d * 86, 50], [d * 112, 56], [d * 110, 68], [d * 84, 62], [d * 50, 62], [d * 36, 60]] as P2[], 6), v), band = TORSO.patch(soften([[d * 22, 54], [d * 26, 80], [d * 30, 110], [d * 30, 138], [d * 44, 138], [d * 44, 110], [d * 40, 80], [d * 36, 54]] as P2[], 6), v), buckle = TORSO.patch([[d * 26, 102], [d * 48, 102], [d * 48, 114], [d * 26, 114]] as P2[], v), hole = TORSO.patch([[d * 31, 105], [d * 43, 105], [d * 43, 111], [d * 31, 111]] as P2[], v); return mass([over, band], STRAP, { dx: -4, dy: -3, over: fill(buckle, '#D9A441') + fill(hole, '#5A3A22') + line(buckle, '#6A4316', 2.4) }); };
    const Hs = house(F, shell, v), far = F.far, near = F.near, trunkDeep = deepLathe(TORSO, v), nearLeg = deepEgg([22, 160, 4], [30, 60, 28], v), wraps = [0, 1].map((i) => ankleWool(k, i as 0 | 1, BELLY, { w: 21, points: 6 })), foot = (i: 0 | 1) => k.foot(i, padFoot(k, i, SEA, '#F3D7A0', { long: 0.95, cast: [shift(wraps[i].D, 2, 4)] })), wrap = (i: 0 | 1) => ({ name: `wrap${i}`, svg: wraps[i].svg, on: `cuff${i}`, cell: 40 });
    return [
      ...k.floor(),
      { name: 'shell', svg: shell, deep: deepLathe(DOME, v), on: 'chest', cell: 8, fade: 'bk' },
      ...k.hand(0), k.arm(0, [16, 13.5, 12], SEA), woolCuff(k, 0, BELLY, { c: 16, open: openTo(k, 0), points: 5, down: 10 }),
      { name: 'legFar', svg: mass([D[far]], SEA, { dx: -10, dy: -6, cast: [shift(torso, 3, 9), pinch(v, legs[far])] }), on: (p) => F.leg(far, p[0], p[1]), cell: 7 }, foot(far), wrap(far),
      { name: 'body', svg: mass([torso, D[near]], SEA, { dx: -99, dy: 0, cast: [shift(collarD, 3, 8), pinch(v, legs[near])], dusk: SEAWARM }), deep: (x, y) => trunkDeep(x, y) * (1 - soft((y - 134) / 26)) + nearLeg(x, y) * soft((y - 134) / 26), on: (p) => (p[1] < 134 ? F.trunk(p[1]) : F.leg(near, p[0], p[1])), morph: [k.breath()], cell: 6.5 }, foot(near), wrap(near),
      { name: 'belly', svg: belly, deep: (x, y) => trunkDeep(x, y) + 2, on: (p) => F.trunk(p[1]), cell: 8 },
      { name: 'collar', svg: mass([collarD], RIM, { dx: -99, dy: 0, lit: [shift(COLLAR.outline(v), -22, 6)], cast: [headShade(f, v, F.pose, 4, 13)] }), deep: deepLathe(COLLAR, v), on: 'chest', cell: 10 },
      { name: 'straps', svg: strap(-1) + strap(1), deep: (x, y) => trunkDeep(x, y) + 4, on: (p) => F.trunk(p[1]), cell: 8 },
      'head',
      ...k.hand(1), k.arm(1, [16, 13.5, 12], SEA), woolCuff(k, 1, BELLY, { c: 16, open: openTo(k, 1), points: 5, down: 10 }),
      { name: 'skirt', svg: Hs.skirt, on: 'low', placed: true, cell: 60, fade: 'skf', box: Hs.box },
      { name: 'house', svg: Hs.shell, on: 'cov', placed: true, cell: 30, fade: 'shf' },
      { name: 'hideout', svg: Hs.dark, on: 'cov', placed: true, cell: 30, fade: 'dk' },
    ];
  },
  head(f, v, k, s) {
    const z = (p: P3) => v.z(p), nos = v.c > -0.1 ? [-1, 1].map((d) => fill(SKULL.patch(soften(oval(d * 9, -56, 2.6, 1.6, 8), 2), v), INK, ' fill-opacity=".7"')).join('') : '';
    void z; void nos; void spots; void hoodEye; void EYE; void k; void s;
    return HOOD.pieces(f, v, {});
  },
  play: {
    open: OPEN, loop: LOOP, base: { lid: 0.1, y1: -14, heel1: 24, shf: 0, skf: 0, dk: 0, shs: 1, shy: 0, shx: 0, shr: 0 }, beats,
    faces: {
      hide: { xp: 'think', gaze: [0, 0.6], act: { mouth: 'flat' } },
      pop: { xp: 'wow', gaze: [-0.4, -0.3], act: { mouth: 'part' } },
      haul: { xp: 'think', gaze: [-0.8, -0.05], act: { mouth: 'grit' } },
      whoa: { xp: 'wow', gaze: [0.2, -0.7], act: { mouth: 'oh' } },
      phew: { xp: 'happy', gaze: [-0.4, 0.2], act: { mouth: 'smile', low: [0.4, 0.4] } },
      peek: { xp: 'wow', gaze: [-0.9, -0.1], act: { mouth: 'flat' } }, peekR: { xp: 'wow', gaze: [0.9, -0.1], act: { mouth: 'flat' } },
      proud: { xp: 'think', gaze: [-0.8, -0.05], act: { mouth: 'smile' } },
    },
    mood: [[0, 'hide'], [1.66, 'pop'], [2.1, 'haul'], [T.back - 0.06, 'whoa'], [T.catch + 0.1, 'haul'], [T.phew + 0.1, 'phew'], [T.plop, 'hide'], [T.peek, 'peek'], [T.peek + 0.3, 'peekR'], [T.home + 0.1, 'haul']],
    hands: [[[0, 'fist']], [[0, 'fist']]],
    own(q) {
      const { P, F, C } = q, [cx, gy] = spot(F);
      P.cov = mat(grown(turned(C.shr), C.shs, C.shs), [cx + C.shx, gy - C.shy, 0] as V3);
      P.low = mat(grown(turned(0), 1, 1), [cx, gy, 0] as V3);
      // (binary swaps: the copy on the floor, the hideout, or the shell he wears; never two at once)
      const on = C.shf > 0.5, dk = C.dk > 0.5; q.p.shf = on ? 1 : 0; q.p.dk = dk && !on ? 1 : 0; q.p.bk = on || dk ? 0 : 1; q.p.skf = Math.max(0, Math.min(1, C.skf));
      watch(q, [[0, 1], [1.7, 0], [T.back, 3], [T.catch, 0], [T.peek, 2], [T.home, 0]], [2.2, T.step + 1.6, T.phew + 0.3, T.home + 0.6]);
    },
  },
};
export type { Pose };
void poly;
