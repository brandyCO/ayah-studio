// The Cat (rare), worn by a woman. One clear shape: slim and S-curved, hips to one side, shoulders to the other, two upright
// pointed ears and a long tail that answers the curve with its own S and a curl at the tip. Ginger tabby with cream, dark
// ginger stripes (the tabby M on the brow), one accent: a plum collar with a small gold bell. Its feeling: sly. Its joke: a
// great stretch, a wiggle... then she plays it cool. It arrives: falls from above, turns in the air, lands on her feet.
import { Egg, Lathe, View, fill, inside, leaf, mass, oval, poly, rope, shift, soften, tube, type P2, type P3, type Tone } from '../../costume3d';
import { headShade } from '../common';
import { deepEgg, deepLathe, type Costume, type Kit, type Move, type Piece, type Pose } from '../kit/build';
import { flat, type Stance, type SuitPose } from '../kit/frame';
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
  arms: [{ s: [-30, 76, 0], e: [-82, 108, 10], h: [-118, 122, 20] }, { s: [30, 74, 0], e: [50, 108, 30], h: [26, 96, 58] }],
  legs: [[[-18, 138, 6], [-18, 168, 12], [-20, 199, 18]], [[18, 138, 6], [18, 168, 12], [20, 199, 18]]], feet: [{ yaw: 6 }, { yaw: -6 }],
  head: { x: 0, turn: 22, tilt: -6, gaze: [0.1, 0.05] },
} };
// The little table beside her and the cup on it (its own bone, so the cup can go over the edge).
const TABLE: P3 = [-150, 140, 30], CUP: P3 = [-138, 120, 34];
/** A paw: a soft round mitten in cream with three toe lines, along the wrist's way. */
function paw(w: [number, number], wr: number, g: number): { back: string; front: string } {
  const c = Math.cos(wr), s = Math.sin(wr), at = (u: number, v: number): P2 => [w[0] + (c * u - s * v) * g, w[1] + (s * u + c * v) * g];
  const O = oval(0, 0, 17, 14, 28).map(([u, v]) => at(u + 12, v));
  const toes = [-6, 0, 6].map((v) => `<path d="M${at(22, v).join(',')} L${at(28, v * 1.1).join(',')}" stroke="#D38C58" stroke-width="${(1.8 * g).toFixed(2)}" stroke-linecap="round" stroke-opacity=".7"/>`).join('');
  return { back: '', front: mass([poly(soften(O, 4))], CREAM, { dx: -3, dy: -4, inner: toes }) };
}

const OPEN = 2.4, LOOP = 7.6;
const beats: Move[] = [];

export const cat: Costume = {
  id: 'cat', who: { body: 1, skin: 1, hair: 5, eyes: 2 }, stance: STANCE, heads: [0], swaps: [],
  film: { bg: 'B0A2E8', at: [-40, -20], high: 500 },
  own: (F) => { const c = F.view.at(CUP); return { cup: { on: 'world', at: [c[0], c[1], 0] } }; },
  chains(F) {
    const B = (...p: P3[]) => F.body(...p);
    return { tail: { on: 'pelvis', s: { pts: B(...TAIL).map(flat), firm: [22, 13], keep: 0.6, most: 0.32 } } };
  },
  body(f, F, k) {
    const v = F.view, legs = F.pose.legs, L = legTube([20, 19, 16, 14, 13]), D = legs.map((q) => tube(L.pts(q), L.w, v, 9)), torso = TORSO.outline(v), collarD = COLLAR.outline(v);
    const TP = TAIL.map((p) => v.at(p));
    const bib = mass([TORSO.patch(soften([[-20, 60], [-30, 84], [-40, 112], [-44, 142], [-38, 170], [-20, 186], [0, 190], [20, 186], [38, 170], [44, 142], [40, 112], [30, 84], [20, 60]], 9), v)], CREAM, { dx: -8, dy: -7, hi: 0 });
    const stripes = [-1, 1].flatMap((d) => [[92, 1], [124, 1.15], [158, 1.2]].map(([y, q]) => fill(TORSO.patch(soften([[d * 80, y - 12 * q], [d * 62, y - 9 * q], [d * 50, y - 2 * q], [d * 44, y + 3 * q], [d * 58, y + 2 * q], [d * 80, y + 8 * q]], 5), v), STRIPE, ' fill-opacity=".62"'))).join('');
    const tx = v.at(TABLE), hw = 34 * Math.abs(v.c) + 14, legT = [-1, 1].flatMap((dx) => [-1, 1].map((dz) => v.at([TABLE[0] + dx * 22, 170, TABLE[2] + dz * 16])));
    const legsT = legT.map(([x]) => fill(poly([[x - 3, tx[1]], [x + 3, tx[1]], [x + 3, 199], [x - 3, 199]]), '#7A4A2E')).join('');
    const table = legsT + mass([poly(soften(oval(tx[0], tx[1], hw, 9, 28), 3)), poly([[tx[0] - hw, tx[1]], [tx[0] + hw, tx[1]], [tx[0] + hw, tx[1] + 6], [tx[0] - hw, tx[1] + 6]])], { c: '#A86A3E', sh: '#5C3218', op: 0.4, hi: '#D69A62' }, { dx: -3, dy: -3 });
    const cp = v.at(CUP), cup = mass([poly(soften([[cp[0] - 9, cp[1] - 11], [cp[0] + 9, cp[1] - 11], [cp[0] + 7, cp[1] + 9], [cp[0] - 7, cp[1] + 9]], 3))], { c: '#5FB3A8', sh: '#2A6A62', op: 0.4, hi: '#A8E2D8' }, { dx: -2, dy: -2, inner: fill(poly(oval(cp[0], cp[1] - 11, 9, 2.6, 16)), '#3E2418') }) + `<path d="M${cp[0] + 8},${cp[1] - 6} q8,1 6,8 q-2,4 -7,3" fill="none" stroke="#2A6A62" stroke-width="2.6"/>`;
    const far = F.far, near = F.near, trunkDeep = deepLathe(TORSO, v), nearLeg = deepEgg([18, 160, 4], [26, 60, 24], v), wraps = [0, 1].map((i) => ankleWool(k, i as 0 | 1, CREAM, { w: 15, points: 7 })), foot = (i: 0 | 1) => k.foot(i, padFoot(k, i, CREAM, '#F3C9B0', { long: 1.5 })), wrap = (i: 0 | 1) => ({ name: `wrap${i}`, svg: wraps[i].svg, on: `cuff${i}`, cell: 40 });
    const bell = new Egg([0, 70, 34], [7, 7, 6]), bellSvg = mass([bell.outline(v)], GOLD, { dx: -2, dy: -2, inner: fill(poly(oval(v.x(bell.o), 72, 3, 1.2, 10)), '#7A5010') });
    return [
      ...k.floor({ rx: 70 }),
      { name: 'table', svg: table, on: 'world', cell: 12 }, { name: 'cup', svg: cup, on: 'cup', placed: true, cell: 16, box: [cp[0] - 30, cp[1] - 30, 60, 60] as [number, number, number, number] },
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
    const front: [number, Piece[]][] = [[z([-24, 0, 56]), catEye(0, v, k, s)], [z([24, 0, 56]), catEye(1, v, k, s)], [z([0, 0, 70]) + 40, [{ name: 'muzzle', svg: M.svg, deep: deepEgg([0, -60, 66], [22, 12, 14], v), on: 'head', cell: 10 }]]];
    return [...behind.map(earP), well, face, hood, ...[0, 1].filter((i) => !behind.includes(i)).map(earP), ...front.sort((a, b) => a[0] - b[0]).flatMap((q) => q[1])];
  },
  play: {
    open: OPEN, loop: LOOP, base: { lid: 0 }, beats,
    faces: { sweet: { xp: 'happy', gaze: [0.1, 0.05], act: { mouth: 'smile' } } },
    mood: [[0, 'sweet']],
    hands: [[[0, 'fist']], [[0, 'fist']]],
    will({ t, K }) { for (let i = 1; i < 7; i++) K.tail.bend[i] = [0.05 * Math.sin(t * 2.2 - i * 0.7), 0]; },
    own(q) { watch(q, [[0, 2]], [1.4, 4]); },
  },
};
export type { Pose };
