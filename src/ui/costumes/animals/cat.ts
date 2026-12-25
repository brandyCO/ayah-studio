// The Cat (rare), worn by a woman. One clear shape: slim and S-curved, hips to one side, shoulders to the other, two upright
// pointed ears and a long tail that answers the curve with its own S and a curl at the tip. Ginger tabby with cream, dark
// ginger stripes (the tabby M on the brow), one accent: a plum collar with a small gold bell. Its feeling: sly. Its joke: a
// great stretch, a wiggle... then she plays it cool. It arrives: falls from above, turns in the air, lands on her feet.
import { Egg, Lathe, View, fill, inside, leaf, mass, oval, poly, rope, shift, soften, tube, type P2, type P3, type Tone } from '../../costume3d';
import { headShade } from '../common';
import { deepEgg, deepLathe, type Costume, type Kit, type Move, type Piece, type Pose } from '../kit/build';
import { flat, grown, turned, type Stance, type SuitPose } from '../kit/frame';
import { mat, type V3 } from '../../rig/skeleton';
import { Hood, LOOKS, ankleWool, hoodEye, legTube, padFoot, pinch, watch, woolCuff, openTo, type EyeSpec } from '../kit/parts';

const FUR: Tone = { c: '#F2A04E', sh: '#A9481B', op: 0.38, hi: '#FFC889' }, CREAM: Tone = { c: '#FFF2DF', sh: '#D38C58', op: 0.34, hi: '#FFFFFF' };
const PINK: Tone = { c: '#F6A9A0', sh: '#B4554C', op: 0.4, hi: '#FFCDC4' }, PLUM: Tone = { c: '#7E3A78', sh: '#381436', op: 0.46, hi: '#B46AAE' };
const GOLD: Tone = { c: '#F4C542', sh: '#9A6A12', op: 0.45, hi: '#FFF0A8' };
const STRIPE = '#B8541F', INK = '#2E1A12', WARM: P3 = [0.9, 0.74, 0.62];

const TORSO = new Lathe([[48, 24, 23], [62, 35, 33, 0, 0], [84, 46, 43, 0, 2], [108, 57, 54, 0, 5], [132, 66, 63, 0, 7], [156, 71, 67, 0, 7], [176, 68, 64, 0, 5], [190, 54, 50, 0, 3], [197, 0, 0]]);
const SHELL = new Lathe([[-96, 0, 0, 0, -4], [-90, 34, 33, 0, -4], [-74, 56, 55, 0, -3], [-48, 67, 66, 0, -2], [-14, 70, 68, 0, -1], [20, 67, 62, 0, 1], [44, 57, 51, 0, 3], [60, 45, 40, 0, 4], [66, 31, 27, 0, 4]]);
const COLLAR = new Lathe([[54, 31, 29, 0, 3], [60, 35, 33, 0, 3], [66, 34, 32, 0, 3]]);
const HOOD = new Hood({ shell: SHELL, tone: FUR, open: [52, 50, 6], rim: [60, 58, 4], rimTone: { ...CREAM, c: '#FFE6C8' }, lining: '#5C281C', well: '#D98F52', dusk: WARM });
const EYE: EyeSpec = { at: [24, -70, 56], r: 15, dir: [0.26, 0.02, 0.96], w: 13, h: 10, iris: '#2E6B3A', ball: { ...FUR, sh: '#E08F45' }, lid: '#E58F44', lit: '#F2A04E', ink: INK, slant: 1, pupil: [0.3, 0.36] };

// ---------- the ears: upright triangles on planes leaning a little out from the top of the hood
const onEar = (d: number, u: number, w: number, out = 0): P3 => { const B: P3 = [d * 40, -84, -8], U: P3 = [d * 0.32, -0.95, -0.05], A: P3 = [0.95, d * 0.32, 0]; return [B[0] + A[0] * u + U[0] * w, B[1] + A[1] * u + U[1] * w, B[2] + A[2] * u + U[2] * w + out]; };
const EDGE: P2[] = [[-30, 0], [-26, 20], [-14, 44], [-3, 58], [2, 60], [10, 46], [22, 22], [28, 0], [0, -8]];
function ear(v: View, d: number): string {
  const ring = (k: number, dw: number, out: number) => poly(soften(EDGE.map(([u, w]): P2 => v.at(onEar(d, u * k, w * k + dw, out))), 4));
  const tuft = fill(leaf(soften([v.at(onEar(d, -4, 8, 4)), v.at(onEar(d, -2, 22, 4)), v.at(onEar(d, 2, 34, 4))], 6), 5, true), CREAM.c);
  return mass([ring(1, 0, 0)], FUR, { dx: -5, dy: -4, inner: mass([ring(0.62, 8, 2)], PINK, { dx: -3, dy: -3, inner: tuft }) });
}
/** The tabby marks on the hood: an M over the brow, two bars at each temple. */
function marks(v: View): string {
  const bar = (pts: P2[], w: number) => fill(SHELL.patch(soften(pts, 6), v), STRIPE, ' fill-opacity=".72"').replace('', '');
  const M: P2[][] = [[[-14, -84], [-10, -70], [-6, -76], [-8, -90]], [[14, -84], [10, -70], [6, -76], [8, -90]], [[-3, -92], [0, -76], [3, -92], [0, -98]]];
  const side = [-1, 1].flatMap((d) => [[[d * 44, -72], [d * 60, -58], [d * 56, -54], [d * 40, -66]], [[d * 54, -50], [d * 66, -36], [d * 62, -32], [d * 50, -44]]] as P2[][]);
  return [...M, ...side].map((p) => bar(p, 4)).join('');
}
/** Muzzle: two cream whisker pads with dots, a small pink nose above them; out of the brow at the hood's front. */
function muzzle(v: View) {
  const pads = [-1, 1].map((d) => new Egg([d * 11, -56, 64], [14, 10.5, 11])), nose = new Egg([0, -63, 74], [7.5, 5.4, 5]);
  const D = pads.map((p) => p.outline(v));
  const dots = [-1, 1].flatMap((d) => [[-4, -1], [2, -3], [3, 3]].map(([x, y]) => fill(poly(oval(v.x([d * 9 + d * x, 0, 70]), -58 + y, 1.3, 1.3, 8)), STRIPE)));
  const whisk = v.c > -0.2 ? [-1, 1].flatMap((d) => [0, 5].map((y) => `<path d="M${v.x([d * 20, 0, 64]).toFixed(1)},${-54 + y} q${(d * 12).toFixed(1)},${1 + y * 0.4} ${(d * 24).toFixed(1)},${5 + y * 1.2}" fill="none" stroke="#FFFFFF" stroke-width="1.6" stroke-linecap="round" stroke-opacity=".9"/>`)).join('') : '';
  const svg = mass(D, CREAM, { dx: -4, dy: -4, inner: dots.join('') }) + mass([nose.outline(v)], PINK, { dx: -2, dy: -2 }) + whisk;
  return { D, svg };
}
/** A cat's eye: almond, green, a tall slit pupil, a dark liner with a flick out. */
function catEye(i: 0 | 1, v: View, k: Kit, s: number): Piece[] {
  const d = i ? 1 : -1, e = EYE, o: P3 = [d * Math.abs(e.at[0]), e.at[1], e.at[2]], ball = new Egg(o, [e.r, e.r, e.r]), dir: P3 = [d * e.dir[0], e.dir[1], e.dir[2]], D = ball.outline(v), u = e.r / 23;
  const fc = ball.face(dir, v), q = Math.max(0, fc), c = ball.pt(dir), x = v.x(c), y = c[1] + u, w = e.w * (0.35 + 0.65 * q), h = e.h, out = Math.sign(v.x([d, 0, 0]) || d);
  const eyeD = poly(soften([[x - w, y + h * 0.2], [x - w * 0.6, y - h * 0.8], [x + out * w * 0.2, y - h], [x + w, y - h * 0.3], [x + w * 0.6, y + h * 0.7], [x, y + h * 0.9], [x - w * 0.6, y + h * 0.8]].map(([a, b]): P2 => [a, b]), 7));
  const liner = fill(leaf(soften([[x - out * w, y + h * 0.3], [x - out * w * 0.6, y - h * 0.86], [x + out * w * 0.2, y - h * 1.06], [x + out * w * 0.95, y - h * 0.4], [x + out * w * 1.35, y - h * 0.7]], 10), 4.6 * u * (0.55 + 0.45 * q), true), INK);
  const seen = (look: number) => {
    const ix = x + look * 4 * u * q, iy = y + 0.5 * u;
    return inside(D, fill(eyeD, '#FFFBEF') + inside(eyeD, fill(poly(oval(ix, iy, w * 0.76, h * 0.96, 40)), '#4E9A3E') + fill(poly(oval(ix, iy + h * 0.3, w * 0.6, h * 0.4, 32)), '#9ACB4A')
      + fill(poly(oval(ix, iy, w * 0.16, h * 0.82, 24)), '#0F0906') + fill(poly(oval(ix - w * 0.3, iy - h * 0.38, 3.6 * u, 3.8 * u, 16)), '#FFFFFF')) + liner);
  };
  return hoodEye(e, i, v, k, s).filter((p) => !(typeof p === 'object' && 'name' in p && p.name.startsWith('rim'))).map((p) => {
    if (typeof p !== 'object' || !('name' in p) || !p.name.startsWith('look')) return p; const j = +p.name.slice(-1); return { ...p, svg: seen(LOOKS[j]) } as Piece;
  });
}

// ---------- the tail: out from the back of the hips, down, then up in an S, its tip curling over; ringed in dark ginger
const TAIL: P3[] = [[0, 172, -58], [36, 190, -66], [76, 195, -34], [88, 196, 8], [76, 196, 48], [44, 195, 74], [10, 193, 84], [-14, 180, 86], [-20, 162, 80]], TAIL_CUT = 3;
function tailArt(P: P2[], part: 'back' | 'front'): string {
  const S0 = soften(P, 24), n = S0.length - 1, cut = Math.round(n * (TAIL_CUT / (P.length - 1))), a0 = part === 'back' ? 0 : cut, a1 = part === 'back' ? cut + 2 : n;
  const S = S0.slice(a0, a1 + 1), W = S.map((_, i) => { const t = (a0 + i) / n; return Math.max(4, 11 * (1 - 0.15 * t) * (t > 0.9 ? 1 - (t - 0.9) * 4 : 1)); });
  const rings = [0.3, 0.62, 0.9].map((t) => Math.round(t * n) - a0).filter((a) => a >= 0 && a < S.length - 2).map((a) => { const b = Math.min(S.length - 1, a + 3); return fill(rope(S.slice(a, b + 1), W.slice(a, b + 1)), STRIPE, ' fill-opacity=".8"'); }).join('');
  return mass([rope(S, W)], FUR, { dx: -5, dy: -4, inner: rings });
}

/** Sitting up like a cat: a round pear of fur down to the floor, two big paws in front, the tail curled round them. The near
 *  paw rests on the edge of a little table beside her, by a cup; the far one is tucked to her chest; she looks at us. */
const STANCE: Stance<SuitPose> = { deg: -30, pose: {
  still: true, xp: 'happy', post: { hip: 0, chest: 2 },
  arms: [{ s: [-30, 76, 0], e: [-62, 132, 18], h: [-98, 116, 26] }, { s: [30, 74, 0], e: [50, 108, 30], h: [26, 96, 58] }],
  legs: [[[-18, 138, 6], [-18, 168, 12], [-20, 199, 18]], [[18, 138, 6], [18, 168, 12], [20, 199, 18]]], feet: [{ yaw: 6 }, { yaw: -6 }],
  head: { x: 0, turn: 22, tilt: -6, gaze: [0.1, 0.05] },
} };
// The little table beside her and the cup on it (its own bone, so the cup can go over the edge).
const TABLE: P3 = [-152, 140, 30], CUP: P3 = [-118, 123, 34];
/** Where her mouth is (set when the costume is built; the licking paw goes there). */
let LIP: V3 = [0, 0, 0];
/** A paw: a soft round mitten in cream with three toe lines, along the wrist's way. */
function paw(w: [number, number], wr: number, g: number): { back: string; front: string } {
  const c = Math.cos(wr), s = Math.sin(wr), at = (u: number, v: number): P2 => [w[0] + (c * u - s * v) * g, w[1] + (s * u + c * v) * g];
  const O = oval(0, 0, 17, 14, 28).map(([u, v]) => at(u + 12, v));
  const toes = [-6, 0, 6].map((v) => `<path d="M${at(22, v).join(',')} L${at(28, v * 1.1).join(',')}" stroke="#D38C58" stroke-width="${(1.8 * g).toFixed(2)}" stroke-linecap="round" stroke-opacity=".7"/>`).join('');
  return { back: '', front: mass([poly(soften(O, 4))], CREAM, { dx: -3, dy: -4, inner: toes }) };
}

// The opening: she falls from above upside down, turns over in the air and lands sitting. Then the cup: a look at it, a tiny
// push and a look at us, again, then it tips on the edge and holds... falls. Nothing. She looks away and licks her paw. Her
// tail whips it back up onto the table.
const OPEN = 1.7, P1 = 2.5, P2_ = 4.0, P3_ = 5.5, FALL = 6.9, AWAY = 8.0, LICK = 8.5, BACK = 10.3, LOOP = 11.9, STEP = -28;
/** A push: she leans in low over the cup, head down, and slides it a third of the table along (her paw goes with it); then
 *  she snaps upright to look at us. */
const push = (at: number, n: number): Move[] => [
  { at: at - 0.35, in: 0.3, feel: 'soft', to: { px: -18 - 10 * n, roll: -24, bend: -14, hp: 22, hy: -12, hr: -8, pin0: 1, tl: 1 } },
  { at: at, in: 0.22, feel: 'soft', to: { cx: STEP * n, px: -26 - 10 * n, roll: -28 } },
  { at: at + 0.3, in: 0.12, feel: 'snap', to: { px: -4, roll: 3, bend: 0, hp: -6, hy: 14, hr: 4, tall: 1.04, tl: 0 } },
  { at: at + 0.42, in: 0.2, feel: 'pop', to: { roll: 0, hp: -3, tall: 1 } },
];
const flick = (at: number, k = 1): Move[] => [{ at, in: 0.12, feel: 'snap', to: { tk: k } }, { at: at + 0.14, in: 0.1, feel: 'snap', to: { tk: -0.5 * k } }, { at: at + 0.26, in: 0.3, feel: 'pop', to: { tk: 0 } }];
const beats: Move[] = [
  { at: -0.05, in: 0.01, feel: 'snap', to: { up: 640, roll: 175, a0: 200, b0: 230, a1: -20, b1: -40, tall: 1.06, cx: 0, cy: 0, cr: 0, tk: 0, tf: 0, pin0: 0 } },
  { at: 0, in: 0.8, feel: 'soft', to: { up: 20 } },
  { at: 0.22, in: 0.42, feel: 'soft', to: { roll: -6, a0: 150, b0: 170, a1: 40, b1: 20 } },
  { at: 0.8, in: 0.07, feel: 'snap', to: { up: 0, roll: 0, press: 0.14, tall: 0.88 } },
  { at: 0.88, in: 0.22, feel: 'pop', to: { press: -0.02, tall: 1.03 } },
  { at: 1.15, in: 0.45, feel: 'soft', to: 'rest' },
  ...flick(1.9),
  ...push(P1, 1), ...flick(3.25, 0.7), ...push(P2_, 2), ...flick(5.1),
  // the third push takes it over the edge: it tips and teeters, she freezes looking at us, eyes huge
  { at: P3_ - 0.35, in: 0.3, feel: 'soft', to: { px: -48, roll: -24, bend: -14, hp: 22, hy: -12, hr: -8, pin0: 1, tl: 1 } },
  { at: P3_, in: 0.22, feel: 'soft', to: { cx: STEP * 2.75, cr: -6, px: -54, roll: -28 } },
  { at: P3_ + 0.3, in: 0.12, feel: 'snap', to: { px: -4, roll: 3, bend: 0, hp: -8, hy: 16, hr: 3, tall: 1.06, pin0: 0, tl: 0 } },
  { at: P3_ + 0.42, in: 0.2, feel: 'pop', to: { roll: 0, tall: 1.03 } },
  ...[0, 1, 2, 3].map((i): Move => ({ at: P3_ + 0.35 + i * 0.22, in: 0.2, feel: 'soft', to: { cr: i % 2 ? -5 : -13 } })),
  { at: P3_ + 1.25, in: 0.2, feel: 'soft', to: { cr: -9 } },
  // it falls, lands on its corner, rolls over and lies on its side, rolling a little back under the table
  { at: FALL, in: 0.12, feel: 'snap', to: { cx: STEP * 2.75 - 14, cy: 18, cr: -26, tf: 1 } },
  { at: FALL + 0.12, in: 0.13, feel: 'snap', to: { cx: STEP * 2.75 - 22, cy: 62, cr: -40 } },
  { at: FALL + 0.25, in: 0.08, feel: 'snap', to: { cy: 54, cr: -34 } }, { at: FALL + 0.33, in: 0.12, feel: 'snap', to: { cy: 66, cr: -38 } },
  { at: FALL + 0.45, in: 1.2, feel: 'soft', to: { cx: 0, cy: 82, cr: -225 } },
  { at: FALL + 0.4, in: 0.3, feel: 'soft', to: { tall: 1, hp: -4 } },
  // nothing... then she slowly looks away and licks her paw
  { at: AWAY, in: 0.7, feel: 'soft', to: { hy: 22, hp: 2, hr: 4 } },
  { at: LICK, in: 0.45, feel: 'soft', to: { pin0: 1, a0: 170, b0: 290, tf: 0 } },
  ...[8.95, 9.3, 9.65].flatMap((t): Move[] => [{ at: t, in: 0.1, feel: 'snap', to: { hp: 9, tng: 1 } }, { at: t + 0.12, in: 0.18, feel: 'soft', to: { hp: 2, tng: 0 } }]),
  // she leans down, scoops the cup up with her paw and sets it back on the table, then sits up sweetly
  { at: BACK - 0.3, in: 0.3, feel: 'soft', to: { pin0: 0, a0: 129, b0: 198, hy: -12, hp: 14, hr: 0 } },
  { at: BACK, in: 0.4, feel: 'soft', to: { pin0: 1, px: -30, roll: -30, bend: -18, press: 0.06, hp: 24, tl: 1 } },
  { at: BACK + 0.45, in: 0.5, feel: 'soft', to: { cx: 0, cy: 0, cr: -180, px: -10, roll: -10, bend: -6, press: 0, hp: 8 } },
  { at: BACK + 0.95, in: 0.1, feel: 'snap', to: { cy: 3 } }, { at: BACK + 1.05, in: 0.12, feel: 'pop', to: { cy: 0 } },
  { at: BACK + 1.0, in: 0.01, feel: 'snap', to: { cr: 0 } }, { at: BACK + 1.1, in: 0.4, feel: 'soft', to: { pin0: 0, px: 0, roll: 0, bend: 0, hy: 0, hp: 0, tl: 0 } },
  ...flick(BACK + 1.3, 0.6),
  { at: LOOP - 0.4, in: 0.3, feel: 'soft', to: 'rest' },
];

export const cat: Costume = {
  id: 'cat', who: { body: 1, skin: 1, hair: 5, eyes: 1 }, stance: STANCE, heads: [0], swaps: [],
  film: { bg: 'B0A2E8', at: [-40, -20], high: 500 },
  own: (F) => { const c = F.view.at(CUP), h = F.rests.head; LIP = [h[0] - 30, h[1] + 4, 0]; return { cup: { on: 'world', at: [c[0], c[1], 0] } }; },
  chains(F) {
    const B = (...p: P3[]) => F.body(...p);
    return { tail: { on: 'pelvis', s: { pts: B(...TAIL).map(flat), firm: [22, 13], keep: 0.6, most: 0.5 } } };
  },
  body(f, F, k) {
    const v = F.view, legs = F.pose.legs, L = legTube([20, 19, 16, 14, 13]), D = legs.map((q) => tube(L.pts(q), L.w, v, 9)), torso = TORSO.outline(v), collarD = COLLAR.outline(v);
    const TP = TAIL.map((p) => v.at(p));
    const far = F.far, near = F.near, trunkDeep = deepLathe(TORSO, v), foot = (i: 0 | 1) => k.foot(i, padFoot(k, i, CREAM, '#F3C9B0', { long: 1.5 }));
    const bell = new Egg([0, 70, 34], [7, 7, 6]), bellSvg = mass([bell.outline(v)], GOLD, { dx: -2, dy: -2, inner: fill(poly(oval(v.x(bell.o), 72, 3, 1.2, 10)), '#7A5010') });
    const bib = mass([TORSO.patch(soften([[-20, 60], [-30, 84], [-40, 112], [-44, 142], [-38, 170], [-20, 186], [0, 190], [20, 186], [38, 170], [44, 142], [40, 112], [30, 84], [20, 60]], 9), v)], { ...CREAM, op: 0.14 }, { dx: -8, dy: -7, hi: 0 });
    const stripes = [-1, 1].flatMap((d) => [[92, 1], [124, 1.15], [158, 1.2]].map(([y, q]) => fill(TORSO.patch(soften([[d * 80, y - 12 * q], [d * 62, y - 9 * q], [d * 50, y - 2 * q], [d * 44, y + 3 * q], [d * 58, y + 2 * q], [d * 80, y + 8 * q]], 5), v), STRIPE, ' fill-opacity=".62"'))).join('');
    const tx = v.at(TABLE), hw = 34 * Math.abs(v.c) + 16, FL = 206, wood = { c: '#A86A3E', sh: '#5C3218', op: 0.4, hi: '#D69A62' };
    const tleg = (x: number) => poly([[x - 4, tx[1] + 4], [x + 4, tx[1] + 4], [x + 3, FL], [x - 3, FL]]);
    const table = fill(poly(oval(tx[0], FL + 1, hw + 8, 6, 24)), '#7A6CB8', ' fill-opacity=".55"') + mass([tleg(tx[0] - hw + 8), tleg(tx[0] + hw - 8)], wood, { dx: -2, dy: 0 })
      + mass([poly(soften([[tx[0] - hw, tx[1] - 3], [tx[0] + hw, tx[1] - 3], [tx[0] + hw, tx[1] + 5], [tx[0] - hw, tx[1] + 5]], 3))], wood, { dx: -3, dy: -3 });
    const cp = v.at(CUP), RED: Tone = { c: '#E8483C', sh: '#8E1E18', op: 0.4, hi: '#FF9A8A' };
    const cup = mass([poly(soften([[cp[0] - 15, cp[1] - 18], [cp[0] + 15, cp[1] - 18], [cp[0] + 12, cp[1] + 14], [cp[0] - 12, cp[1] + 14]], 4))], RED, { dx: -3, dy: -3, inner: fill(poly(oval(cp[0], cp[1] - 18, 15, 4, 20)), '#5A1410') + fill(poly(oval(cp[0] - 2, cp[1] - 2, 5, 5, 16)), '#FFFFFF', ' fill-opacity=".85"') })
      + `<path d="M${cp[0] + 13},${cp[1] - 10} q13,1 10,13 q-3,6 -11,5" fill="none" stroke="#8E1E18" stroke-width="4.5" stroke-linecap="round"/>`;
    return [
      ...k.floor({ rx: 70 }),
      { name: 'table', svg: table, on: 'world', cell: 12 }, { name: 'cup', svg: cup, on: 'cup', placed: true, cell: 16, box: [cp[0] - 44, cp[1] - 44, 88, 88] as [number, number, number, number] },
      { name: 'tailBack', svg: tailArt(TP, 'back'), on: (p) => F.onChain('tail', p), cell: 7 },
      ...k.hand(1, { art: (_s, w, wr) => paw(w, wr, F.k) }), k.arm(1, [16, 14, 12.5], FUR), woolCuff(k, 1, CREAM, { c: 15, open: openTo(k, 1), down: 10 }),
      { name: 'legFar', svg: mass([D[far]], FUR, { dx: -10, dy: -6 }), on: (p) => F.leg(far, p[0], p[1]), cell: 7 },
      { name: 'legNear', svg: mass([D[near]], FUR, { dx: -10, dy: -6 }), on: (p) => F.leg(near, p[0], p[1]), cell: 7 },
      { name: 'body', svg: mass([torso], FUR, { dx: -99, dy: 0, cast: [shift(collarD, 3, 8)], inner: bib + stripes, dusk: WARM }), deep: trunkDeep, on: (p) => F.trunk(Math.min(p[1], 150)), morph: [k.breath()], cell: 6.5 },
      foot(far), foot(near),
      { name: 'tailFront', svg: tailArt(TP, 'front'), on: (p) => F.onChain('tail', p), cell: 7 },
      { name: 'collar', svg: mass([collarD], PLUM, { dx: -99, dy: 0, cast: [headShade(f, v, F.pose, 4, 13)] }) + bellSvg, deep: deepLathe(COLLAR, v), on: 'chest', cell: 10 },
      'head',
      ...k.hand(0, { art: (_s, w, wr) => paw(w, wr, F.k) }), k.arm(0, [16, 14, 12.5], FUR), woolCuff(k, 0, CREAM, { c: 15, open: openTo(k, 0), down: 10 }),
    ];
  },
  head(f, v, k, s) {
    const z = (p: P3) => v.z(p), M = muzzle(v), earZ = (i: number) => z([i ? 44 : -44, 0, -8]);
    const earP = (i: number) => ({ name: `ear${i}`, on: 'head', svg: ear(v, i ? 1 : -1), cell: 10, box: [-200, -220, 400, 260] as [number, number, number, number] }), behind = [0, 1].filter((i) => earZ(i) < -2);
    const [well, face, hood] = HOOD.pieces(f, v, { cast: M.D.map((d) => shift(d, 6, 8)), on: marks(v) });
    const tongue = fill(poly(soften(oval(v.x([-4, -34, 62]), -24, 7, 5, 14), 2)), '#F07A86');
    const front: [number, Piece[]][] = [[999, [{ name: 'tongue', svg: tongue, on: 'head', cell: 20, fade: 'tngv' }]], [z([-24, 0, 56]), catEye(0, v, k, s)], [z([24, 0, 56]), catEye(1, v, k, s)], [z([0, 0, 70]) + 40, [{ name: 'muzzle', svg: M.svg, deep: deepEgg([0, -60, 66], [22, 12, 14], v), on: 'head', cell: 10 }]]];
    return [...behind.map(earP), well, face, hood, ...[0, 1].filter((i) => !behind.includes(i)).map(earP), ...front.sort((a, b) => a[0] - b[0]).flatMap((q) => q[1])];
  },
  play: {
    open: OPEN, loop: LOOP, base: { lid: 0, cx: 0, cy: 0, cr: 0, tk: 0, tf: 0, tng: 0, tl: 0 }, pins: (t: number) => [t > LICK - 0.2 && t < BACK - 0.1 ? { on: 'head', at: LIP, grip: 20 } : { on: 'cup', grip: 20 }, undefined], beats,
    faces: {
      sweet: { xp: 'happy', gaze: [0.1, 0.05], act: { mouth: 'smile' } },
      fall: { xp: 'wow', gaze: [0, 0.6], act: { mouth: 'oh' } },
      cup: { xp: 'happy', gaze: [-0.8, -0.5], act: { mouth: 'smile' } },
      us: { xp: 'happy', gaze: [0.05, 0.05], act: { mouth: 'flat' } },
      tip: { xp: 'wow', gaze: [0.05, 0.05], act: { mouth: 'flat' } },
      away: { xp: 'happy', gaze: [0.9, 0.3], act: { mouth: 'flat' } },
      lick: { xp: 'happy', gaze: [0.6, -0.4], act: { mouth: 'smile', lids: { l: [0.55, 0.55], r: [0.55, 0.55] } } },
    },
    mood: [[0, 'fall'], [0.9, 'sweet'], [1.8, 'cup'], [P1 + 0.3, 'us'], [P2_ - 0.4, 'cup'], [P2_ + 0.3, 'us'], [P3_ - 0.4, 'cup'], [P3_ + 0.3, 'tip'], [FALL + 0.4, 'us'], [AWAY, 'away'], [LICK + 0.4, 'lick'], [BACK - 0.3, 'cup'], [BACK + 1.15, 'sweet']],
    hands: [[[0, 'fist']], [[0, 'fist']]],
    will({ t, C, K }) {
      const live = 1 - C.tf, lean = C.tl * 0.8;
      for (let i = 1; i < 8; i++) K.tail.bend[i] = [(i > 4 ? lean : 0) + live * 0.05 * Math.sin(t * 2.2 - i * 0.7) + (i > 4 ? C.tk * 0.35 : 0), 0];
    },
    own(q) {
      const { P, F, C } = q, c = F.view.at(CUP);
      // (the cup's turn is applied twice down the line, so half of it is asked for)
      P.cup = mat(grown(turned(C.cr), 1, 1), [c[0] + C.cx, c[1] + C.cy, 0] as V3);
      q.p.tngv = C.tng > 0.5 ? 1 : 0;
      watch(q, [[0, 2]], [1.2, 3.0, 4.4, 6.6, 9.8]);
    },
  },
};
export type { Pose };
