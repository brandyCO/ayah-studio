// The Elephant (rare), worn by a man with a beard. One clear shape in plain black: a great round barrel on short pillar legs,
// a round head with two broad fan ears, and the trunk curling out of it. Lilac grey, a paler belly, one accent: rose inside
// the ears and in the kerchief.
// Its feeling: ticklish. Its joke: the trunk is a third arm with a mind of its own. It creeps round and tickles his beard; he
// holds the laugh in; it bursts out of him; the trunk rears up and blows him back on his heels; the barrel rocks, he
// steadies, the trunk pats his cheek, curls home.
// It arrives: the trunk looks in first from the side, sniffs, then he follows it in, three heavy steps, the floor puffs.
import { Egg, Lathe, View, fill, leaf, line, mass, oval, poly, rope, shift, soften, tube, type P2, type P3, type Tone } from '../../costume3d';
import { headShade } from '../common';
import { deepEgg, deepLathe, type Art, type Costume, type Kit, type Move, type Piece, type Pose } from '../kit/build';
import { flat, grown, soft, turned, type Frame, type Stance, type SuitPose } from '../kit/frame';
import { leads } from '../kit/mover';
import { mat, type V3 } from '../../rig/skeleton';
import { Hood, ankleWool, fur, hoodEye, legTube, lock, openTo, padFoot, pinch, watch, woolCuff, type EyeSpec } from '../kit/parts';

const HIDE: Tone = { c: '#A99CC4', sh: '#4A3B78', op: 0.42, hi: '#CBC0E2' }, PALE: Tone = { c: '#DCD3EC', sh: '#6E5B9A', op: 0.36, hi: '#F4F0FB' };
const ROSE: Tone = { c: '#F2A3B4', sh: '#A44B6A', op: 0.4, hi: '#FFC9D4' }, DEEP: Tone = { c: '#8676AC', sh: '#35275E', op: 0.45, hi: '#A89AC9' };
const NAIL: Tone = { c: '#FFF3DE', sh: '#B79A7A', op: 0.4, hi: '#FFFFFF' }, INK = '#2A1E3A', WARM: P3 = [0.82, 0.76, 0.9];

const TORSO = new Lathe([[50, 30, 28], [62, 48, 45, 0, 0], [80, 64, 60, 0, 3], [102, 73, 70, 0, 8], [124, 76, 74, 0, 11], [144, 70, 66, 0, 7], [160, 52, 48, 0, 2], [170, 0, 0]]);
const SHELL = new Lathe([[-104, 0, 0, 0, -6], [-98, 40, 39, 0, -6], [-80, 68, 66, 0, -5], [-48, 82, 80, 0, -3], [-10, 85, 82, 0, -1], [24, 80, 74, 0, 2], [48, 68, 60, 0, 5], [64, 54, 47, 0, 5], [72, 38, 32, 0, 4]]);
const COLLAR = new Lathe([[52, 42, 40, 0, 3], [62, 54, 51, 0, 3], [76, 57, 54, 0, 2], [96, 52, 50, 0, 2]]);
const HOOD = new Hood({ shell: SHELL, tone: HIDE, open: [55, 51.5, 6], rim: [64, 60, 4], rimTone: { ...HIDE, c: '#BBAFD5', hi: '#DCD3EE' }, lining: '#3A2B55', well: '#8E80B4', dusk: WARM });
const EYE: EyeSpec = { at: [44, -80, 50], r: 19, dir: [0.36, 0.1, 0.93], w: 14, h: 15, iris: '#3C2A4C', ball: { ...HIDE, sh: '#9284B8' }, lid: '#9688BA', lit: '#B9ADD6', ink: INK, slant: 2, pupil: [0.36, 0.42], open: { glow: '#7A5E96', pupil: '#160E22' } };

// ---------- the fan ears: a broad flat round on a plane behind the hood, its rose inside, a fold at the front edge
const EARC = (d: number): P3 => [d * 92, -34, -22];
const EARPTS = (d: number): P3[] => [[d * 62, -46, -12], [d * 90, -38, -20], [d * 118, -30, -26]];
function earArt(v: View, d: number): string {
  const c = EARC(d), e = new Egg(c, [44, 58, 8], 4 * d, d * 26, d * -10), inn = new Egg([c[0] + d * 5, c[1] + 5, c[2] + 5], [30, 43, 4], 4 * d, d * 26, d * -10);
  const faces = Math.cos(((v.deg + d * 26) * Math.PI) / 180) > -0.1, crease = lock(v, [[d * 70, -70, -10], [d * 78, -42, -8], [d * 74, -8, -10]], 4.5);
  return mass([e.outline(v)], HIDE, { dx: -7, dy: -6, inner: faces ? mass([inn.outline(v)], ROSE, { dx: -5, dy: -4, cast: [crease] }) : '' });
}
// ---------- the trunk: out of the brow, over to his right and down the outside of the hood's rim, its tip curled up by his beard
const TRUNK: P3[] = [[0, -70, 66], [-22, -74, 84], [-48, -64, 90], [-74, -40, 84], [-88, -10, 78], [-88, 22, 76], [-84, 50, 80], [-92, 70, 86], [-108, 66, 92]];
/** Each link's heading at rest (unwrapped, so the curl at the tip turns the long way back): `aim` lays the trunk out straight
 *  towards an angle (screen degrees: 180 left, 270 up). */
const HEAD = (() => { let last = 0; return TRUNK.map((p, i) => { if (!i) return 0; const q = TRUNK[i - 1]; let h = Math.atan2(p[1] - q[1], p[0] - q[0]); if (i === 1 && h < 0) h += 2 * Math.PI; while (i > 1 && h - last > Math.PI) h -= 2 * Math.PI; while (i > 1 && last - h > Math.PI) h += 2 * Math.PI; last = h; return h; }); })();
const aim = (i: number, deg: number) => ((deg * Math.PI) / 180 - HEAD[i]) * (i > TRUNK.length - 3 ? 0.75 : 1);
const TW = [23, 21, 19, 17, 15, 13.5, 12, 11, 10.5];
function trunkArt(P: P2[]): string {
  const S = soften(P, 10), m = S.length - 1, ws = S.map((_, i) => { const t = (i / m) * (TW.length - 1), k = Math.floor(t), u = t - k; return TW[k] + (TW[Math.min(TW.length - 1, k + 1)] - TW[k]) * u; });
  // (rings across it: short strokes, closer towards the tip)
  let rings = '';
  for (let i = 8; i < m - 5; i += Math.max(4, Math.round(10 - i / 8))) { const a = S[i - 1], b = S[i + 1], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, nx = -(b[1] - a[1]) / l, ny = (b[0] - a[0]) / l, w = ws[i] * 0.8; rings += leaf([[S[i][0] - nx * w, S[i][1] - ny * w], [S[i][0] + nx * w * 0.1 + 1.2, S[i][1] + ny * w * 0.1 + 1.2], [S[i][0] + nx * w * 0.55, S[i][1] + ny * w * 0.55]], 2.4); }
  const e = S[m], a = S[m - 4], l = Math.hypot(e[0] - a[0], e[1] - a[1]) || 1, ux = (e[0] - a[0]) / l, uy = (e[1] - a[1]) / l, ang = Math.atan2(uy, ux);
  const tip = fill(poly(oval(e[0] - ux * 2.5, e[1] - uy * 2.5, ws[m] * 0.66, ws[m] * 0.42, 24, ang + Math.PI / 2)), '#4E3F72') + fill(poly(oval(e[0] - ux * 2.5, e[1] - uy * 2.5, ws[m] * 0.3, ws[m] * 0.2, 16, ang + Math.PI / 2)), '#2A1E3A');
  return mass([rope(S, ws)], HIDE, { dx: -6, dy: -6, cast: [rings], over: tip, dusk: WARM });
}
const tusk = (v: View, d: number) => mass([leaf(soften([v.at([d * 24, -54, 82]), v.at([d * 30, -40, 94]), v.at([d * 26, -30, 100])], 6), 8.5)], NAIL, { dx: -3, dy: -3 });
/** The brow: a soft dome of wrinkles above the eyes. */
const brow = (v: View) => fill(SHELL.patch(soften([[-34, -64], [-16, -74], [0, -76], [16, -74], [34, -64], [16, -68], [0, -70], [-16, -68]], 6), v), DEEP.c, ' fill-opacity=".4"');

const TAIL: P3[] = [[0, 150, -56], [0, 164, -72], [0, 180, -78], [0, 194, -74]];
function tailArt(P: P2[]): string {
  const S = soften(P, 10), m = S.length - 1, e = S[m], tuft = [-1, 0, 1].map((k) => rope(soften([e, [e[0] + k * 4, e[1] + 9], [e[0] + k * 8, e[1] + 18]], 4), [4.5, 4, 3, 1.4])).join('');
  return mass([rope(S, S.map((_, i) => 5 - (i / m) * 1.6))], HIDE, { dx: -2, dy: -2 }) + mass([tuft], DEEP, { dx: -2, dy: -2 });
}
/** The floor puffs where a foot comes down. */
const puff = (F: Frame) => { const a = F.ankle; return [(a[0][0] + a[1][0]) / 2, F.ground] as P2; };
const dust = (F: Frame) => { const [cx, gy] = puff(F); return [[-62, -6, 13], [-44, -14, 9], [-30, -4, 11], [30, -4, 11], [46, -13, 9], [64, -5, 13]].map(([x, y, r]) => fill(poly(oval(cx + x, gy + y, r, r * 0.7, 16)), '#E8E1F2', ' fill-opacity=".85"')).join(''); };

/** The kit's cuff ends short of where the hand comes out: slid down the forearm so the wrist sits inside it. */
const seat = (k: Kit, i: 0 | 1, p: Piece, by = 10): Piece => { const a = p as Art, [, e, w] = k.F.arms[i], l = Math.hypot(w[0] - e[0], w[1] - e[1]) || 1, d = by * k.F.k; return { ...a, svg: `<g transform="translate(${(((w[0] - e[0]) / l) * d).toFixed(2)} ${(((w[1] - e[1]) / l) * d).toFixed(2)})">${a.svg}</g>` }; };

/** Content, the belly out, a hand resting on its side; the other hand up by his shoulder, open, half-warding the trunk off. */
const STANCE: Stance<SuitPose> = { deg: -36, pose: {
  still: true, xp: 'happy', post: { hip: 6, chest: -8, hips: -0.08, shoulders: 0.06 },
  arms: [{ s: [-52, 78, 0], e: [-100, 108, 6], h: [-110, 60, 34] }, { s: [52, 74, 0], e: [100, 106, -8], h: [80, 128, 58] }],
  legs: [[[-26, 152, 2], [-32, 176, 8], [-34, 199, 2]], [[28, 152, 0], [38, 176, 10], [42, 199, -4]]], feet: [{ yaw: 10 }, { yaw: 22 }],
  head: { x: 0, turn: 10, tilt: 4, gaze: [-0.5, 0.2] },
} };

// ---------- the scene
const OPEN = 2.9, LOOP = 7.4;
const T = { creep: OPEN + 0.7, touch: OPEN + 1.25, hold: OPEN + 1.6, burst: OPEN + 2.5, rear: OPEN + 3.4, blow: OPEN + 3.85, rock: OPEN + 4.25, settle: OPEN + 4.85, pat: OPEN + 5.45, home: OPEN + 6.35 };
/** The trunk at his beard: he squeezes it all in, shoulders up, head down into them, both hands up. */
const HOLD: Pose = { px: -3, py: 6, roll: -3, bend: -4, bend2: -5, tall: 0.96, press: 0.03, hy: -4, hr: -6, hp: -6, hh: 6, s0: -6, s1: -6, a0: 150, b0: 286, a1: 52, b1: 266, tk: 1, tc: 0.1, lid: 0.55, ears: 0.2, cheek: 0.8 };
/** It bursts out: head back, belly forward, the hands flung wide. */
const BURST: Pose = { px: 6, py: -8, roll: 5, bend: 7, bend2: 9, tall: 1.03, press: -0.02, hy: 6, hr: 10, hp: 12, hh: -6, s0: -10, s1: -10, a0: 196, b0: 230, a1: 4, b1: 300, tk: 0, tc: 0, tr: 0.45, ta: 75, lid: 0.15, ears: 0.6, heel0: 20, cheek: 0 };
/** The trunk rears straight up and draws breath; he looks up at it, uneasy. */
const REAR: Pose = { px: 2, py: -4, roll: 1, bend: 2, bend2: 3, tall: 1.02, hy: 4, hr: 2, hp: 14, hh: -2, s0: -2, s1: -2, a0: 150, b0: 250, a1: 40, b1: 300, tk: 0, tc: 0, tr: 0.9, ta: 85, lid: 0, ears: 0.9 };
/** Blown back: rocked onto his heels, the barrel tipped back, toes up, arms windmilling forward. */
const BACK: Pose = { px: 22, py: -2, roll: 14, bend: 10, bend2: 10, twist: 6, tall: 1, hy: 8, hr: 14, hp: 10, hh: -4, s0: -6, s1: -6, a0: 210, b0: 200, a1: -14, b1: 320, heel0: -16, heel1: -12, tk: 0, tc: 0, tr: 1, ta: 20, lid: 0.1, ears: -0.6 };
/** Rocked forward past the middle, on his toes, the arms back to catch it. */
const FORE: Pose = { px: -12, py: 4, roll: -8, bend: -8, bend2: -8, twist: -3, tall: 0.98, hy: -4, hr: -8, hp: -6, hh: 4, s0: 2, s1: 2, a0: 120, b0: 200, a1: 56, b1: 330, heel0: 24, heel1: 26, tr: 0.3, ta: 40, ears: 0.5 };

const STEP = { a: 0.95, b: 1.5, c: 2.05, d: 2.45 };
const beats: Move[] = [
  // (the opening: he is out of the frame on the right; only the trunk comes in, straight out, sniffing)
  { at: -0.05, in: 0.01, feel: 'snap', to: { go: 470, tr: 0.8, tc: 0, hy: -16, hr: -4, ears: 0 } },
  { at: 0.15, in: 0.3, feel: 'pop', to: { tr: 1, hy: -20, px: -10 } },
  { at: 0.55, in: 0.14, feel: 'snap', to: { tr: 0.85, hy: -12, px: -4 } },
  // (three heavy steps in after it: each foot up, over, and down hard; the planted foot never slides)
  { at: STEP.a - 0.3, in: 0.3, feel: 'soft', to: { tr: 0, tc: 0.25 } },
  { at: STEP.a - 0.12, in: 0.12, feel: 'soft', to: { y0: -22, heel0: 18, press: -0.02 } },
  { at: STEP.a, in: 0.3, feel: 'soft', to: { go: 313, x1: 157, x0: -78, y0: 0, heel0: 0, roll: -4, px: 0 } },
  { at: STEP.a + 0.3, in: 0.1, feel: 'snap', to: { press: 0.07, ears: 0.7 } },
  { at: STEP.b - 0.12, in: 0.12, feel: 'soft', to: { y1: -22, heel1: 18, press: -0.02, ears: -0.2 } },
  { at: STEP.b, in: 0.3, feel: 'soft', to: { go: 157, x0: 78, x1: -78, y1: 0, heel1: 0, roll: 4 } },
  { at: STEP.b + 0.3, in: 0.1, feel: 'snap', to: { press: 0.07, ears: 0.7, hy: -4 } },
  { at: STEP.c - 0.12, in: 0.12, feel: 'soft', to: { y0: -22, heel0: 18, press: -0.02, ears: -0.2 } },
  { at: STEP.c, in: 0.3, feel: 'soft', to: { go: 0, x1: 78, x0: 0, y0: 0, heel0: 0, roll: -3 } },
  { at: STEP.c + 0.3, in: 0.1, feel: 'snap', to: { press: 0.08, ears: 0.8, hy: 0 } },
  { at: STEP.d, in: 0.22, feel: 'soft', to: { x1: 0, y1: 0, roll: 0, press: 0, ears: 0, tr: 0, tc: 0, hr: 0, hy: 0, px: 0 } },
  // (the round: the trunk creeps round to his beard)
  { at: T.creep, in: 0.45, feel: 'soft', to: { tk: 0.6, tc: 0.2, hy: 3, hp: 3 } },
  { at: T.touch, in: 0.16, feel: 'snap', to: { tk: 1, px: -2, hh: 2, s0: -3, s1: -3 } },
  { at: T.hold, in: 0.3, feel: 'soft', to: HOLD, lag: leads(0, 0.04, 0.08) },
  { at: T.burst, in: 0.22, feel: 'pop', to: BURST, lag: leads(0, 0.03, 0.06) },
  { at: T.rear, in: 0.3, feel: 'soft', to: REAR, lag: { tr: 0, ta: 0, tk: 0, hp: 0.06, a0: 0.08, a1: 0.08 } },
  { at: T.blow, in: 0.16, feel: 'snap', to: BACK, lag: { tr: 0, ta: 0, ears: 0, px: 0.02, roll: 0.03, a0: 0.06, a1: 0.06, b0: 0.08, b1: 0.08 } },
  { at: T.rock, in: 0.3, feel: 'soft', to: FORE },
  { at: T.rock + 0.32, in: 0.24, feel: 'soft', to: { px: 6, roll: 4, bend: 3, bend2: 3, heel0: -6, heel1: -4, hp: 4, a0: 170, b0: 230, a1: 20, b1: 300 } },
  { at: T.settle, in: 0.2, feel: 'pop', to: { px: 0, roll: 0, bend: -2, bend2: -2, twist: 0, heel0: 0, heel1: 0, press: 0.06, hy: 0, hr: -4, hp: -2, hh: 2, ears: 0.4, tr: 0, ta: 0, tc: 0.1 } },
  { at: T.settle + 0.22, in: 0.3, feel: 'soft', to: { press: 0, ears: 0 } },
  // (the trunk pats his cheek, sorry; he grins)
  { at: T.pat, in: 0.3, feel: 'soft', to: { tk: 0.85, tc: 0.1, hr: 6, hy: -3, lid: 0.3, a0: 160, b0: 260 } },
  { at: T.home, in: 0.45, feel: 'soft', to: 'rest', lag: { tk: 0.06, tc: 0.08, ears: 0.1 } },
];

export const elephant: Costume = {
  id: 'elephant', who: { body: 0, skin: 2, hair: 1, beard: 1 }, stance: STANCE, heads: [0], swaps: [],
  film: { bg: 'E6E1F2', at: [0, -60], high: 640 },
  own: (F) => { const [cx, gy] = puff(F); return { dust: { on: 'world', at: [cx, gy, 0] } }; },
  chains(F) {
    const B = (...p: P3[]) => F.body(...p);
    return {
      tail: { on: 'pelvis', s: { pts: B(...TAIL).map(flat), firm: [24, 14], keep: 0.6, most: 0.32 } },
      ear0: { on: 'head', s: { pts: F.inHead(...EARPTS(-1)), firm: [36, 24], keep: 0.4, most: 0.35 } },
      ear1: { on: 'head', s: { pts: F.inHead(...EARPTS(1)), firm: [36, 24], keep: 0.4, most: 0.35 } },
      trunk: { on: 'head', s: { pts: F.inHead(...TRUNK), firm: [80, 56], keep: 0.8, most: 1.4 } },
    };
  },
  body(f, F, k) {
    const v = F.view, legs = F.pose.legs, L = legTube([31, 30.5, 29, 28, 27.5]), D = legs.map((q) => tube(L.pts(q), L.w, v, 9)), torso = TORSO.outline(v), collarD = COLLAR.outline(v, undefined, fur(5, 84, 16, v.deg, 30, 5));
    const tail = tailArt(TAIL.map((p) => v.at(p)));
    const bib = mass([TORSO.patch(soften([[-44, 64], [-44, 86], [-58, 106], [-66, 128], [-58, 150], [-30, 163], [0, 167], [30, 163], [58, 150], [66, 128], [58, 106], [44, 86], [44, 64]], 7), v)], PALE, { dx: -8, dy: -7, hi: 0 });
    const folds = [96, 112].map((y) => fill(TORSO.patch(soften([[-34, y], [-10, y + 3], [14, y + 2], [30, y - 1], [12, y + 1], [-10, y + 0.5]], 6), v), PALE.sh, ' fill-opacity=".22"')).join('');
    const [h, kn, a] = legs[F.near].map((p) => v.at(p)), side = [54, 74, 96, 118, 134].map((y): P2 => [v.x(TORSO.pt(Math.round(-v.deg) + 30 + (y > 110 ? (y - 110) * 0.35 : 0), y)), y]), day = poly([...soften([...side, [h[0] + 18, h[1] + 8], [kn[0] + 14, kn[1] - 2], [(kn[0] + a[0]) / 2 + 12, (kn[1] + a[1]) / 2], [a[0] + 10, a[1] + 8]], 9), [-260, 240], [-260, 40]]);
    const far = F.far, near = F.near, trunkDeep = deepLathe(TORSO, v), nearLeg = deepEgg([28, 170, 4], [34, 40, 30], v), wraps = [0, 1].map((i) => ankleWool(k, i as 0 | 1, DEEP, { w: 31, points: 6, len: 3 }));
    const foot = (i: 0 | 1) => k.foot(i, padFoot(k, i, HIDE, '#D9CFEA', { toes: [[-15, 11], [0, 12], [15, 11]], long: 0.8, cast: [shift(wraps[i].D, 2, 4)] })), wrap = (i: 0 | 1) => ({ name: `wrap${i}`, svg: wraps[i].svg, on: `cuff${i}`, cell: 40 });
    const cuff = (i: 0 | 1) => seat(k, i, woolCuff(k, i, PALE, { c: 19, open: openTo(k, i), points: 4, tip: 4, long: 14 }));
    return [
      ...k.floor({ rx: 100 }),
      { name: 'dust', svg: dust(F), on: 'dust', placed: true, cell: 40 },
      { name: 'tail', svg: tail, on: (p) => F.onChain('tail', p), cell: 7 },
      ...k.hand(0), k.arm(0, [21, 18.5, 16.5], HIDE), cuff(0),
      { name: 'legFar', svg: mass([D[far]], HIDE, { dx: -10, dy: -6, cast: [shift(torso, 3, 9), pinch(v, legs[far])] }), on: (p) => F.leg(far, p[0], p[1]), cell: 7 }, foot(far), wrap(far),
      { name: 'body', svg: mass([torso, D[near]], HIDE, { dx: -99, dy: 0, lit: [day], cast: [shift(collarD, 3, 8), pinch(v, legs[near])], inner: bib + folds, dusk: WARM }), deep: (x, y) => trunkDeep(x, y) * (1 - soft((y - 150) / 22)) + nearLeg(x, y) * soft((y - 150) / 22), on: (p) => (p[1] < 150 ? F.trunk(p[1]) : F.leg(near, p[0], p[1])), morph: [k.breath()], cell: 6.5 }, foot(near), wrap(near),
      { name: 'collar', svg: mass([collarD], ROSE, { dx: -99, dy: 0, lit: [shift(COLLAR.outline(v), -24, 6)], cast: [headShade(f, v, F.pose, 4, 13)] }), deep: deepLathe(COLLAR, v), on: 'chest', cell: 10 },
      'head',
      ...k.hand(1), k.arm(1, [21, 18.5, 16.5], HIDE), cuff(1),
    ];
  },
  head(f, v, k, s) {
    const z = (p: P3) => v.z(p), P = TRUNK.map((p) => v.at(p)), trunk = trunkArt(P), earZ = (i: number) => z(EARC(i ? 1 : -1)), ear = (i: number) => k.hang(`ear${i}`, earArt(v, i ? 1 : -1), { deep: () => earZ(i) }), behind = [0, 1].filter((i) => earZ(i) < 0);
    const [well, face, hood] = HOOD.pieces(f, v, { cast: [shift(poly(P.slice(0, 4)), 8, 10)], rimCast: [shift(trunk ? poly(P.slice(2, 7)) : '', 6, 10)], on: brow(v) });
    const front: [number, ReturnType<typeof hoodEye>][] = [
      [z([-40, 0, 52]), hoodEye(EYE, 0, v, k, s)], [z([40, 0, 52]), hoodEye(EYE, 1, v, k, s)],
      [z([-24, 0, 90]) + 30, [{ name: 'tusk0', svg: tusk(v, -1), deep: () => z([-24, 0, 92]) + 30, on: 'head', cell: 40 }]], [z([24, 0, 90]) + 30, [{ name: 'tusk1', svg: tusk(v, 1), deep: () => z([24, 0, 92]) + 30, on: 'head', cell: 40 }]],
      [z([0, 0, 100]) + 60, [k.hang('trunk', trunk, { deep: () => z([0, 0, 100]) + 60, cell: 6 })]],
    ];
    return [...behind.map(ear), well, face, hood, ...[0, 1].filter((i) => !behind.includes(i)).map(ear), ...front.sort((a, b) => a[0] - b[0]).flatMap((q) => q[1])];
  },
  play: {
    open: OPEN, loop: LOOP, base: { lid: 0.2 }, beats, lag: { tail: 0.05, ears: 0.04 },
    faces: {
      calm: { xp: 'happy', gaze: [-0.5, 0.2] }, curious: { xp: 'think', gaze: [-1, -0.1] }, step: { xp: 'happy', gaze: [-0.6, 0] },
      uh: { xp: 'wow', gaze: [-0.7, 0.6], act: { mouth: 'oh' } },
      hold: { xp: 'happy', gaze: [-0.4, 0.5], act: { mouth: 'flat', lids: { l: [0.66, 0.7], r: [0.66, 0.7], arch: 0.8 } } },
      laugh: { xp: 'excited', gaze: [0, -0.6], act: { mouth: 'cheer', lids: { l: [1, 1], r: [1, 1], arch: 1, shut: true } } },
      uneasy: { xp: 'wow', gaze: [-0.3, -1], act: { mouth: 'worry', lids: { l: [0, 0.2], r: [0, 0.2] } } },
      blown: { xp: 'wow', gaze: [0, -0.4], act: { mouth: 'gasp' } }, dizzy: { xp: 'wow', gaze: [0.5, -0.5], act: { mouth: 'oh', lids: { l: [0.3, 0.5], r: [0.5, 0.3] } } },
      grin: { xp: 'happy', gaze: [-0.8, -0.1], act: { lids: { l: [0.3, 0.3], r: [0.3, 0.3], arch: 0.6 } } }, part: { xp: 'excited', gaze: [-0.3, -0.2], act: { mouth: 'part' } },
    },
    mood: [[0, 'calm'], [0.8, 'curious'], [STEP.a, 'step'], [STEP.d + 0.3, 'calm'], [T.creep + 0.1, 'calm/half'], [T.creep + 0.16, 'uh'], [T.touch + 0.06, 'part'], [T.touch + 0.1, 'hold'], [T.burst - 0.04, 'part'], [T.burst + 0.02, 'laugh'],
      [T.rear + 0.1, 'part'], [T.rear + 0.15, 'uneasy'], [T.blow + 0.02, 'blown'], [T.settle + 0.1, 'dizzy'], [T.pat + 0.15, 'part'], [T.pat + 0.2, 'grin'], [T.home + 0.35, 'calm']],
    hands: [[[0, 'open'], [T.touch, 'half'], [T.burst, 'open'], [T.rock, 'open'], [T.settle + 0.1, 'half'], [T.home + 0.2, 'open']],
      [[0, 'half'], [T.touch, 'half'], [T.burst, 'open'], [T.settle + 0.1, 'half']]],
    play({ t, C, beats }) {
      // (while only the trunk looks in, his far hand stays down out of sight)
      if (t < 1.4) { const k = 1 - soft((t - 0.75) / 0.5); C.a0 += 70 * k; C.b0 += 50 * k; }
      // (he holds it in: little trembles growing; then the belly shakes with the laugh)
      const shiver = beats(T.hold + 0.3, 9, 0.07) * Math.min(1, Math.max(0, (C.tk - 0.5) * 2)), laugh = beats(T.burst + 0.2, 6, 0.12);
      C.py += shiver * 1.2 + laugh * 3; C.tk += beats(T.pat + 0.32, 3, 0.2) * 0.14; C.press += laugh * 0.02; C.s0 += shiver * 1.5; C.s1 += shiver * 1.5; C.hp += laugh * 2;
    },
    will({ t, C, K }) {
      // (the trunk: tc curls it up (−) or in (+), tk brings its tip in to his beard, and it always has a slow wave of its own)
      const sniff = t < 0.9 ? Math.sin(t * 22) * 0.09 : 0, tickle = Math.sin(t * 40) * 0.12 * Math.max(0, C.tk - 0.6) * 2.5;
      for (let i = 1; i < 8; i++) { const r = i / 7; K.trunk.bend[i] = [(C.tr ?? 0) * aim(i, 180 + (C.ta ?? 0)) + C.tc * (0.16 - r * 0.04) + C.tk * (i < 3 ? 0 : ((i < 6 ? 98 : -16) * Math.PI / 180 - HEAD[i])) + (sniff + tickle) * r + 0.04 * Math.sin(t * 1.7 - i * 0.6), 0]; }
      for (let i = 1; i < 3; i++) { K.ear0.bend[i] = [C.ears * (i === 1 ? 0.5 : 0.25), 0]; K.ear1.bend[i] = [-C.ears * (i === 1 ? 0.5 : 0.25), 0]; }
      for (let i = 1; i < 3; i++) K.tail.bend[i] = [0.15 * Math.sin(t * 3 - i), 0];
    },
    own(q) {
      // (each heavy step puffs the floor once)
      const { now, P, F } = q, [cx, gy] = puff(F), lands = [STEP.a + 0.3, STEP.b + 0.3, STEP.c + 0.3], g = Math.max(...lands.map((l) => { const u = (now - l) / 0.4; return u > 0 && u < 1 ? u : -1; }));
      P.dust = mat(grown(turned(0), g > 0 ? 0.5 + g * 0.9 : 0.001, g > 0 ? (0.6 + g * 0.6) * (1 - g * g) + 0.001 : 0.001), [cx, gy, 0] as V3);
      watch(q, [[0, 0], [0.9, 1], [STEP.d, 1], [T.creep, 2], [T.touch, 3], [T.burst, 1], [T.rear, 2], [T.settle, 1], [T.pat, 3], [T.home + 0.3, 1]], [1.2, T.creep - 0.1, T.settle + 0.3, T.home + 0.1]);
      void line;
    },
  },
};
export type { Pose };
