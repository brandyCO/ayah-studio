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
const DOME = new Lathe([[-166, 0, 0, 0, -70], [-154, 76, 40, 0, -80], [-116, 136, 66, 0, -92], [-56, 170, 80, 0, -100], [14, 180, 84, 0, -102], [84, 168, 78, 0, -98], [144, 126, 60, 0, -88], [178, 60, 34, 0, -76], [188, 0, 0, 0, -70]]);
const LIP = new Lathe([[-176, 0, 0, 0, -66], [-164, 86, 42, 0, -76], [-124, 148, 68, 0, -88], [-60, 184, 82, 0, -96], [14, 194, 86, 0, -98], [88, 180, 80, 0, -94], [150, 136, 64, 0, -84], [186, 66, 38, 0, -72], [210, 0, 0, 0, -66]]);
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
function house(F: Frame) {
  const [cx, gy] = spot(F), P = (pts: [number, number][]) => soften(pts.map(([x, y]): P2 => [cx + x, gy + y]), 10);
  const dome = poly(P([[-R, -20], [-R * 0.97, -76], [-R * 0.84, -132], [-R * 0.56, -176], [-R * 0.1, -H], [R * 0.36, -186], [R * 0.72, -152], [R * 0.93, -98], [R, -22], [R * 0.7, -10], [0, -6], [-R * 0.7, -10]]));
  const rim = poly(P([[-R - 8, -14], [-R * 0.6, -30], [0, -34], [R * 0.6, -30], [R + 8, -16], [R + 4, 2], [R * 0.6, 8], [0, 10], [-R * 0.6, 8], [-R - 4, 2]]));
  const hex = (x: number, y: number, w: number, h: number) => poly(P([[x - w, y], [x - w * 0.55, y - h], [x + w * 0.55, y - h], [x + w, y], [x + w * 0.55, y + h], [x - w * 0.55, y + h]]));
  const plates = [[-6, -142, 42, 34], [-88, -112, 34, 32], [76, -116, 36, 32], [-118, -60, 22, 26], [-34, -72, 38, 30], [46, -72, 38, 30], [116, -62, 22, 26]].map(([x, y, w, h]) => { const d = hex(x, y, w, h); return fill(d, SCUTE, ' fill-opacity=".85"') + fill(shift(d, -3, -4), '#EE8E60', ' fill-opacity=".9"'); }).join('');
  const shell = mass([dome], SHELLT, { dx: -22, dy: -12, inner: plates }) + mass([rim], RIM, { dx: -6, dy: -6 });
  const cave = fill(dome, '#1E1410') + fill(rim, '#1E1410');
  const skirt = fill(`M${cx - 300},${gy + 1}H${cx + 300}V${gy + 300}H${cx - 300}Z`, BG);
  return { shell, cave, skirt, box: [cx - 302, gy - 2, 604, 304] as [number, number, number, number] };
}

/** Crouched low, knees out, shoulders up; both hands drawn together under his chin: shy. */
const STANCE: Stance<SuitPose> = { deg: -56, kid: false, pose: {
  still: true, xp: 'happy', post: { hip: -18, chest: 38, hips: 0.12, shoulders: -0.04 },
  arms: [{ s: [-30, 80, 0], e: [-94, 104, 0], h: [-38, 94, 40] }, { s: [30, 78, 0], e: [94, 102, 6], h: [38, 92, 42] }],
  legs: [[[-18, 140, 2], [-22, 170, -24], [-22, 199, -58]], [[20, 140, 0], [26, 162, 40], [26, 199, 62]]], feet: [{ yaw: 10, heel: 22 }, { yaw: 20, heel: 0 }],
  head: { x: 0, turn: 20, tilt: -4, gaze: [-0.7, -0.1] },
} };

// ---------- the scene
// Opening: the shell alone, a wobble, a little hop; two legs pop out under it and it stands up on them; two hands come out
// either side and wave about; last the head, up out of the top, blinking; the shell he came in shrinks onto his back.
// Then: shy, hand at his chin. Something startles him: in he goes, the shell round him, trembling. One eye comes up over
// the edge, looks left, right, at us... he is glad: out he pops, arms up, two quick little hops, shy again but smiling.
// His rhythm is the elephant's opposite: small and quick, tiny holds, never heavy.
const OPEN = 2.95, LOOP = 6.4, T = { look: OPEN + 0.9, boo: OPEN + 1.5, peek: OPEN + 2.5, left: OPEN + 2.95, right: OPEN + 3.3, us: OPEN + 3.65, out: OPEN + 4.05, hop: OPEN + 4.6, home: OPEN + 5.5 };
/** Pulled in: down into a ball under the house, head down, arms in tight. */
const IN: Pose = { py: 66, press: 0.06, tall: 0.92, hp: -22, hh: 12, hy: 0, a0: 96, b0: 300, a1: 74, b1: 244, lid: 0.3 };
/** Out with joy: up tall, both arms up. */
const GLAD: Pose = { py: -14, press: -0.04, tall: 1.05, hp: 12, hh: -6, hy: 4, hr: 4, a0: 205, b0: 250, a1: -25, b1: 290, heel0: 20, heel1: 20, lid: 0 };
const beats: Move[] = [
  // (the opening: under the floor, only the house above it)
  { at: -0.05, in: 0.01, feel: 'snap', to: { ...IN, up: -120, shf: 1, hbk: 0, skf: 1, shs: 1, shy: 0, shr: 0, shx: 0 } },
  { at: 0.3, in: 0.08, feel: 'snap', to: { shr: 5 } }, { at: 0.38, in: 0.1, feel: 'snap', to: { shr: -4 } }, { at: 0.48, in: 0.14, feel: 'pop', to: { shr: 0 } },
  { at: 0.66, in: 0.1, feel: 'snap', to: { shy: 5, shs: 1.07 } }, { at: 0.76, in: 0.12, feel: 'pop', to: { shy: 0, shs: 1 } },
  { at: 1.0, in: 0.16, feel: 'pop', to: { up: 0, py: 20, tall: 0.97, shy: 80, shs: 1.05, a0: 150, b0: 200, a1: 30, b1: 340 } },
  { at: 1.16, in: 0.12, feel: 'pop', to: { press: 0.1 } }, { at: 1.28, in: 0.14, feel: 'soft', to: { press: 0.06 } },
  { at: 1.45, in: 0.14, feel: 'pop', to: { a0: 160, b0: 150, a1: 20, b1: 390 } },
  { at: 1.6, in: 0.1, feel: 'snap', to: { b0: 120, b1: 420 } }, { at: 1.7, in: 0.1, feel: 'snap', to: { b0: 175, b1: 365 } },
  { at: 1.92, in: 0.18, feel: 'pop', to: { ...GLAD, up: 0, py: -6, tall: 1.03, a0: 150, b0: 250, a1: 30, b1: 290, skf: 0 }, lag: { hp: 0.04, a0: 0.06, a1: 0.06 } },
  { at: 1.88, in: 0.22, feel: 'snap', to: { shs: 0.7, shy: 250, shx: 20, shr: 200 } },
  { at: 2.12, in: 0.2, feel: 'snap', to: { shs: 0.7, shy: 118, shx: -30, shr: 450 } },
  { at: 2.27, in: 0.005, feel: 'snap', to: { hbk: 1 } }, { at: 2.335, in: 0.005, feel: 'snap', to: { shf: 0 } }, { at: 2.36, in: 0.01, feel: 'snap', to: { shr: 0 } }, { at: 2.32, in: 0.08, feel: 'snap', to: { press: 0.08, py: 8 } },
  { at: 2.45, in: 0.36, feel: 'soft', to: 'rest', lag: { a0: 0.04, a1: 0.08, hp: 0.06 } },
  // (the round)
  { at: T.look, in: 0.16, feel: 'soft', to: { hy: 10, hp: 4 } },
  { at: T.boo - 0.06, in: 0.01, feel: 'snap', to: { shs: 1.08, shy: 0, shx: 0, shr: 0, skf: 1 } },
  { at: T.boo, in: 0.005, feel: 'snap', to: { shf: 1, hbk: 0 } },
  { at: T.boo, in: 0.12, feel: 'snap', to: { ...IN, up: -35, shs: 1 }, lag: { py: 0.02, a0: 0.03, a1: 0.03 } },
  { at: T.boo + 0.12, in: 0.1, feel: 'snap', to: { shs: 0.96, press: 0.09 } }, { at: T.boo + 0.22, in: 0.16, feel: 'pop', to: { shs: 1, press: 0.06 } },
  { at: T.peek, in: 0.26, feel: 'soft', to: { up: -46, py: 60, press: 0.03, hp: 4, hr: 4, hy: -14, hh: 0, shl: 30 } },
    { at: T.left, in: 0.08, feel: 'snap', to: { hy: -10 } }, { at: T.right, in: 0.08, feel: 'snap', to: { hy: 8 } }, { at: T.us, in: 0.1, feel: 'snap', to: { hy: 0, hr: 6 } },
  { at: T.out, in: 0.16, feel: 'pop', to: { ...GLAD, up: 0, skf: 0, shl: 0 }, lag: { a0: 0.05, a1: 0.07 } },
  { at: T.out - 0.02, in: 0.2, feel: 'snap', to: { shs: 0.7, shy: 250, shx: 20, shr: 200 } },
  { at: T.out + 0.2, in: 0.18, feel: 'snap', to: { shs: 0.7, shy: 118, shx: -30, shr: 450 } }, { at: T.out + 0.32, in: 0.005, feel: 'snap', to: { hbk: 1 } }, { at: T.out + 0.385, in: 0.005, feel: 'snap', to: { shf: 0 } }, { at: T.out + 0.41, in: 0.01, feel: 'snap', to: { shr: 0 } },
  { at: T.hop, in: 0.1, feel: 'snap', to: { up: 0, press: 0.06 } }, { at: T.hop + 0.1, in: 0.12, feel: 'pop', to: { up: 26, press: -0.04 } }, { at: T.hop + 0.22, in: 0.1, feel: 'snap', to: { up: 0, press: 0.07 } },
  { at: T.hop + 0.32, in: 0.12, feel: 'pop', to: { up: 20, press: -0.03 } }, { at: T.hop + 0.44, in: 0.1, feel: 'snap', to: { up: 0, press: 0.05 } },
  { at: T.home, in: 0.42, feel: 'soft', to: 'rest', lag: { a0: 0.05, a1: 0.1 } },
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
    const shell = mass([LIP.outline(v)], RIM, { ...lit(shadeOf(LIP, v, 0.34), 'horn', RIM) }) + mass([DOME.outline(v)], SHELLT, { ...lit(shadeOf(DOME, v, 0.36), 'horn', SHELLT), over: scutes(v) });
    const strap = (d: number) => { const band = TORSO.patch(soften([[d * 22, 54], [d * 26, 80], [d * 30, 110], [d * 30, 138], [d * 44, 138], [d * 44, 110], [d * 40, 80], [d * 36, 54]] as P2[], 6), v), buckle = TORSO.patch([[d * 26, 102], [d * 48, 102], [d * 48, 114], [d * 26, 114]] as P2[], v), hole = TORSO.patch([[d * 31, 105], [d * 43, 105], [d * 43, 111], [d * 31, 111]] as P2[], v); return mass([band], STRAP, { dx: -4, dy: -3, over: fill(buckle, '#D9A441') + fill(hole, '#5A3A22') + line(buckle, '#6A4316', 2.4) }); };
    const Hs = house(F), far = F.far, near = F.near, trunkDeep = deepLathe(TORSO, v), nearLeg = deepEgg([22, 160, 4], [30, 60, 28], v), wraps = [0, 1].map((i) => ankleWool(k, i as 0 | 1, BELLY, { w: 21, points: 6 })), foot = (i: 0 | 1) => k.foot(i, padFoot(k, i, SEA, '#F3D7A0', { long: 0.95, cast: [shift(wraps[i].D, 2, 4)] })), wrap = (i: 0 | 1) => ({ name: `wrap${i}`, svg: wraps[i].svg, on: `cuff${i}`, cell: 40 });
    return [
      ...k.floor(),
      { name: 'cave', svg: Hs.cave, on: 'cov', placed: true, cell: 30, fade: 'shf' },
      { name: 'houseBack', svg: Hs.shell, on: 'cov', placed: true, cell: 30, fade: 'hbf' },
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
    ];
  },
  head(f, v, k, s) {
    const z = (p: P3) => v.z(p), nos = v.c > -0.1 ? [-1, 1].map((d) => fill(SKULL.patch(soften(oval(d * 9, -56, 2.6, 1.6, 8), 2), v), INK, ' fill-opacity=".7"')).join('') : '';
    void z; void nos; void spots; void hoodEye; void EYE; void k; void s;
    return HOOD.pieces(f, v, {});
  },
  play: {
    open: OPEN, loop: LOOP, base: { lid: 0.1, y1: -14, heel1: 24, hbk: 0, shf: 0, skf: 0, shs: 0.7, shy: 126, shx: 6, shr: 0, shl: 0 }, beats: [],
    faces: {
      hide: { xp: 'think', gaze: [0.3, 0.6], act: { mouth: 'flat', lids: { l: [0.7, 0.7], r: [0.7, 0.7] } } },
      blink: { xp: 'wow', gaze: [0.2, -0.3], act: { mouth: 'part', lids: { l: [0.1, 0], r: [0.1, 0] } } },
      shy: { xp: 'wow', gaze: [0.45, -0.6], act: { mouth: 'smile' } },
      look: { xp: 'wow', gaze: [-0.5, -0.3], act: { mouth: 'smile' } },
      boo: { xp: 'wow', gaze: [0, -0.4], act: { mouth: 'oh' } },
      peek: { xp: 'wow', gaze: [-1, -0.1], act: { mouth: 'flat' } }, peekR: { xp: 'wow', gaze: [1, -0.1], act: { mouth: 'flat' } },
      us: { xp: 'wow', gaze: [0.6, -0.2], act: { mouth: 'part' } }, glad: { xp: 'excited', gaze: [0.3, -0.5], act: { mouth: 'cheer' } },
      haul: { xp: 'think', gaze: [-0.8, -0.05], act: { mouth: 'grit' } },
    },
    mood: [[0, 'hide'], [1.9, 'blink'], [2.6, 'shy'], [T.look, 'look'], [T.boo - 0.03, 'boo'], [T.boo + 0.1, 'hide'], [T.peek + 0.1, 'peek'], [T.right, 'peekR'], [T.us, 'us'], [T.out, 'glad'], [T.home + 0.2, 'haul']],
    hands: [[[0, 'fist']], [[0, 'fist']]],
    own(q) {
      const { P, F, C, t } = q, [cx, gy] = spot(F), tremble = t > T.boo + 0.3 && t < T.peek ? Math.sin(t * 70) * 1.6 : 0;
      const L = (C.shl ?? 0) * Math.PI / 180, px = R * C.shs, lx = px - px * Math.cos(L), ly = -px * Math.sin(L);
      P.cov = mat(grown(turned(C.shr + tremble + (C.shl ?? 0)), C.shs, C.shs), [cx + C.shx + lx, gy - C.shy + ly, 0] as V3);
      P.low = mat(grown(turned(0), 1, 1), [cx, gy, 0] as V3);
      const on = C.shf > 0.5, back = (C.hbk ?? 0) > 0.5; q.p.shf = on && !back ? 1 : 0; q.p.hbf = on && back ? 1 : 0; q.p.bk = on ? 0 : 1; q.p.skf = Math.max(0, Math.min(1, C.skf));
      watch(q, [[0, 1], [2.4, 2], [T.look, 0], [T.boo, 1], [T.left, 0], [T.right, 3], [T.us, 2], [T.home, 2]], [2.05, T.look + 0.5, T.peek + 0.25, T.us + 0.2, T.home + 0.6]);
    },
  },
};
export type { Pose };
void poly;
