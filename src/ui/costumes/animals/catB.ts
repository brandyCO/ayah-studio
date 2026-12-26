// The Cat, round 2: "Don't move." A calico cat suit (white, with orange and black patches), worn by the same person as the
// first cat. Fierce outside, gentle inside: he sits up proud with his claws out... a tiny, dead-tired mouse drags a leaf
// over, climbs onto his big paw and falls asleep under it. He freezes. Everything itches. Then a second mouse comes, and a
// third: the last picture is a candelabra of sleeping mice (paw, shoulder, head) and him bolt upright, wide-eyed, tucking the
// leaf over the smallest one. The mouse always acts first. These are the design stills (poses 1, 3 and 5).
import { Egg, Lathe, View, fill, inside, mass, oval, poly, rope, shift, soften, tube, type P2, type P3, type Tone } from '../../costume3d';
import { headShade } from '../common';
import { deepEgg, deepLathe, type Costume, type Kit, type Move, type Piece, type Pose } from '../kit/build';
import { flat, type Stance, type SuitPose } from '../kit/frame';
import { Hood, hoodEye, legTube, padFoot, watch, woolCuff, openTo, type EyeSpec } from '../kit/parts';

const FUR: Tone = { c: '#FFF7EE', sh: '#B9A08E', op: 0.36, hi: '#FFFFFF' };
const ORANGE: Tone = { c: '#EE8A3C', sh: '#9C4416', op: 0.38, hi: '#FFBA78' }, BLACK: Tone = { c: '#3A2E2B', sh: '#120C0A', op: 0.5, hi: '#6E5C56' };
const PINK: Tone = { c: '#F6A9A0', sh: '#B4554C', op: 0.4, hi: '#FFCDC4' }, TEAL: Tone = { c: '#2F8F86', sh: '#11463F', op: 0.46, hi: '#6CC8BC' };
const GOLD: Tone = { c: '#F4C542', sh: '#9A6A12', op: 0.45, hi: '#FFF0A8' };
const MOUSE: Tone = { c: '#9C8572', sh: '#5A4636', op: 0.42, hi: '#C8B29E' }, LEAF: Tone = { c: '#7DB34E', sh: '#3E6B22', op: 0.42, hi: '#B6DD7E' };
const INK = '#2E1A12', WARM: P3 = [0.9, 0.78, 0.7];

const TORSO = new Lathe([[48, 24, 23], [62, 35, 33, 0, 0], [84, 47, 44, 0, 2], [108, 59, 56, 0, 5], [132, 69, 66, 0, 7], [156, 75, 71, 0, 7], [176, 72, 68, 0, 5], [190, 57, 53, 0, 3], [197, 0, 0]]);
const SHELL = new Lathe([[-96, 0, 0, 0, -4], [-90, 34, 33, 0, -4], [-74, 56, 55, 0, -3], [-48, 67, 66, 0, -2], [-14, 70, 68, 0, -1], [20, 67, 62, 0, 1], [44, 57, 51, 0, 3], [60, 45, 40, 0, 4], [66, 31, 27, 0, 4]]);
const COLLAR = new Lathe([[54, 31, 29, 0, 3], [60, 35, 33, 0, 3], [66, 34, 32, 0, 3]]);
const HOOD = new Hood({ shell: SHELL, tone: FUR, open: [52, 50, 6], rim: [60, 58, 4], rimTone: { ...FUR, c: '#FFFFFF' }, lining: '#5A3A30', well: '#E9D6C4', dusk: WARM });
// small, content, closed: a soft lid with a lash curve, set a little wider than the first cat's
const EYE: EyeSpec = { at: [26, -70, 56], r: 11, dir: [0.3, 0.02, 0.95], w: 10, h: 7, iris: '#4E9A3E', ball: { ...FUR, sh: '#C9B3A2' }, lid: '#F4E7DA', lit: '#FFF7EE', ink: INK, slant: 2 };

// ---------- the ears: one orange, one black, pink inside
const onEar = (d: number, u: number, w: number, out = 0): P3 => { const B: P3 = [d * 40, -84, -8], U: P3 = [d * 0.32, -0.95, -0.05], A: P3 = [0.95, d * 0.32, 0]; return [B[0] + A[0] * u + U[0] * w, B[1] + A[1] * u + U[1] * w, B[2] + A[2] * u + U[2] * w + out]; };
const EDGE: P2[] = [[-30, 0], [-26, 20], [-14, 44], [-3, 58], [2, 60], [10, 46], [22, 22], [28, 0], [0, -8]];
function ear(v: View, d: number): string {
  const ring = (k: number, dw: number, out: number) => poly(soften(EDGE.map(([u, w]): P2 => v.at(onEar(d, u * k, w * k + dw, out))), 4));
  return mass([ring(1, 0, 0)], d < 0 ? ORANGE : BLACK, { dx: -5, dy: -4, inner: mass([ring(0.6, 9, 2)], PINK, { dx: -3, dy: -3 }) });
}
/** The calico patches on the hood: orange over his right brow and ear, black over the left crown, white round the face. */
function marks(v: View): string {
  const p = (pts: P2[], t: Tone) => mass([SHELL.patch(soften(pts, 7), v)], t, { dx: -4, dy: -3, hi: 0 });
  return p([[-66, -40], [-58, -70], [-40, -88], [-14, -94], [-6, -80], [-22, -66], [-40, -58], [-52, -36]], ORANGE)
    + p([[18, -96], [40, -90], [60, -74], [68, -52], [54, -50], [38, -66], [22, -78]], BLACK)
    + p([[54, 4], [66, 10], [64, 30], [52, 36], [46, 20]], ORANGE);
}
/** Muzzle: two white whisker pads with dots, a small pink nose, grey whiskers. */
function muzzle(v: View) {
  const pads = [-1, 1].map((d) => new Egg([d * 11, -56, 64], [14, 10.5, 11])), nose = new Egg([0, -63, 74], [7.5, 5.4, 5]);
  const D = pads.map((p) => p.outline(v));
  const dots = [-1, 1].flatMap((d) => [[-4, -1], [2, -3], [3, 3]].map(([x, y]) => fill(poly(oval(v.x([d * 9 + d * x, 0, 70]), -58 + y, 1.3, 1.3, 8)), '#9C8572')));
  const whisk = v.c > -0.2 ? [-1, 1].flatMap((d) => [0, 5].map((y) => `<path d="M${v.x([d * 20, 0, 64]).toFixed(1)},${-54 + y} q${(d * 12).toFixed(1)},${1 + y * 0.4} ${(d * 24).toFixed(1)},${5 + y * 1.2}" fill="none" stroke="#8E7C70" stroke-width="1.6" stroke-linecap="round" stroke-opacity=".85"/>`)).join('') : '';
  return { D, svg: mass(D, { ...FUR, c: '#FFFFFF' }, { dx: -4, dy: -4, inner: dots.join('') }) + mass([nose.outline(v)], PINK, { dx: -2, dy: -2 }) + whisk };
}

// ---------- the tail: patched orange and black on white, down, out and curled up at the tip
const TAIL: P3[] = [[0, 172, -58], [36, 190, -66], [76, 195, -34], [88, 196, 8], [76, 196, 48], [44, 195, 74], [10, 193, 84], [-14, 180, 86], [-20, 162, 80]], TAIL_CUT = 3;
function tailArt(P: P2[], part: 'back' | 'front'): string {
  const S0 = soften(P, 24), n = S0.length - 1, cut = Math.round(n * (TAIL_CUT / (P.length - 1))), a0 = part === 'back' ? 0 : cut, a1 = part === 'back' ? cut + 2 : n;
  const S = S0.slice(a0, a1 + 1), W = S.map((_, i) => { const t = (a0 + i) / n; return Math.max(4, 11.5 * (1 - 0.15 * t) * (t > 0.9 ? 1 - (t - 0.9) * 4 : 1)); });
  const band = (t0: number, t1: number, c: string) => { const a = Math.max(0, Math.round(t0 * n) - a0), b = Math.min(S.length - 1, Math.round(t1 * n) - a0); return b - a < 2 ? '' : fill(rope(S.slice(a, b + 1), W.slice(a, b + 1)), c); };
  return mass([rope(S, W)], FUR, { dx: -5, dy: -4, inner: band(0.18, 0.42, ORANGE.c) + band(0.55, 0.72, BLACK.c) + band(0.86, 1, ORANGE.c) });
}

// ---------- the mice: round grey-brown, two round ears, a thin tail, a leaf for a blanket. Nothing else.
/** A mouse at (x, y), `s` its size, facing `d` (1 right); `sleep`: curled under its leaf, eyes shut; else trudging, dragging the leaf. */
function mouseArt(x: number, y: number, s: number, d: 1 | -1, sleep: boolean): string {
  const X = (u: number) => x + d * u * s, Y = (u: number) => y + u * s, O = (u: number, w: number, rx: number, ry: number) => poly(oval(X(u), Y(w), rx * s, ry * s, 24));
  const tail = `<path d="M${X(-11)},${Y(3)} C${X(-20)},${Y(6)} ${X(-24)},${Y(-4)} ${X(-17)},${Y(-8)}" fill="none" stroke="#C99A8C" stroke-width="${(1.7 * s).toFixed(2)}" stroke-linecap="round"/>`;
  const body = mass([O(0, 0, 12.5, sleep ? 8.5 : 9.5)], MOUSE, { dx: -2 * s, dy: -2 * s });
  const hx = sleep ? 10 : 12, hy = sleep ? 1 : -4;
  const head = mass([O(hx, hy, 7.5, 6.8)], MOUSE, { dx: -1.6 * s, dy: -1.6 * s });
  const earP = (u: number, w: number) => mass([O(u, w, 4.4, 4.4)], MOUSE, { dx: -1 * s, dy: -1 * s, inner: fill(O(u + 0.4, w + 0.4, 2.5, 2.5), PINK.c) });
  const eyeX = X(hx + 3.2), eyeY = Y(hy - 0.6);
  const eye = sleep
    ? `<path d="M${(eyeX - 2.2 * s).toFixed(1)},${eyeY.toFixed(1)} q${(2.2 * s).toFixed(1)},${(1.8 * s).toFixed(1)} ${(4.4 * s).toFixed(1)},0" fill="none" stroke="${INK}" stroke-width="${(1.1 * s).toFixed(2)}" stroke-linecap="round"/>`
    : `<path d="M${(eyeX - 2.2 * s).toFixed(1)},${(eyeY - 0.6 * s).toFixed(1)} h${(4.4 * s).toFixed(1)}" stroke="${INK}" stroke-width="${(1.1 * s).toFixed(2)}" stroke-linecap="round"/>` + fill(poly(oval(eyeX, eyeY + 0.7 * s, 1.3 * s, 1.1 * s, 12)), INK);
  const nose = fill(poly(oval(X(hx + 7.4), Y(hy + 0.8), 1.5 * s, 1.3 * s, 12)), PINK.sh);
  const leafPts: P2[] = sleep
    ? [[-15, 5], [-13, -4], [-6, -10], [3, -11.5], [8, -8], [7, -2], [2, 3], [-6, 6]]
    : [[-14, 6], [-26, 4], [-38, 7], [-46, 11], [-36, 13], [-24, 12]];
  const L = poly(soften(leafPts.map(([u, w]): P2 => [X(u), Y(w)]), 6));
  const vein = sleep
    ? `<path d="M${X(-13)},${Y(2)} Q${X(-4)},${Y(-6)} ${X(6)},${Y(-6)}" fill="none" stroke="${LEAF.sh}" stroke-width="${(0.9 * s).toFixed(2)}" stroke-opacity=".7"/>`
    : `<path d="M${X(-14)},${Y(7)} L${X(-44)},${Y(11)}" fill="none" stroke="${LEAF.sh}" stroke-width="${(0.9 * s).toFixed(2)}" stroke-opacity=".7"/>`;
  const leafSvg = mass([L], LEAF, { dx: -1.5 * s, dy: -1.5 * s, inner: vein });
  const stem = sleep ? '' : `<path d="M${X(-14)},${Y(6)} L${X(-6)},${Y(2)}" stroke="${LEAF.sh}" stroke-width="${(1.2 * s).toFixed(2)}" stroke-linecap="round"/>`;
  return sleep ? tail + body + earP(hx - 2, hy - 6) + head + earP(hx + 3, hy - 7) + leafSvg + eye + nose
    : leafSvg + stem + tail + body + earP(hx - 2, hy - 6) + head + earP(hx + 3, hy - 7) + eye + nose;
}

/** Sitting up proud: a round pear of fur, the near paw out to his side at hip height, the far one curled at his chest. */
const STANCE: Stance<SuitPose> = { deg: -8, pose: {
  still: true, xp: 'proud', post: { hip: 0, chest: 2 },
  arms: [{ s: [-30, 76, 0], e: [-70, 124, 14], h: [-112, 120, 22] }, { s: [30, 74, 0], e: [52, 110, 26], h: [40, 90, 54] }],
  legs: [[[-18, 138, 6], [-18, 168, 12], [-20, 199, 18]], [[18, 138, 6], [18, 168, 12], [20, 199, 18]]], feet: [{ yaw: 6 }, { yaw: -6 }],
  head: { x: 0, turn: 10, tilt: -6, gaze: [0.1, 0.05] },
} };
/** A paw: a soft round white mitten, three toe lines, pink pads underneath; claws when `claw` is out. */
function paw(w: [number, number], wr: number, g: number, claw: boolean): { back: string; front: string } {
  const c = Math.cos(wr), s = Math.sin(wr), at = (u: number, v: number): P2 => [w[0] + (c * u - s * v) * g, w[1] + (s * u + c * v) * g];
  const O = oval(0, 0, 17, 14, 28).map(([u, v]) => at(u + 12, v));
  const toes = [-6, 0, 6].map((v) => `<path d="M${at(22, v).join(',')} L${at(28, v * 1.1).join(',')}" stroke="#B9A08E" stroke-width="${(1.8 * g).toFixed(2)}" stroke-linecap="round" stroke-opacity=".8"/>`).join('');
  const claws = claw ? [-7, 0, 7].map((v) => { const a = at(28, v * 1.1), b = at(36, v * 1.2 + 2), e = at(29, v * 1.1 + 3); return fill(`M${a.join(',')}L${b.join(',')}L${e.join(',')}Z`, '#F3EBE3') + `<path d="M${a.join(',')}L${b.join(',')}" stroke="#8E7C70" stroke-width="${(0.9 * g).toFixed(2)}"/>`; }).join('') : '';
  return { back: '', front: claws + mass([poly(soften(O, 4))], FUR, { dx: -3, dy: -4, inner: toes }) };
}

// ---------- the stills: proud (with the first mouse climbing on), twisted (scratching his nose with his tail tip), candelabra
const LOOP = 3, S1 = 0.5, S3 = 1.5, S5 = 2.5;
const Z: Pose = { tall: 1, hp: 0, hy: 0, hr: 0, px: 0, roll: 0, bend: 0, twist: 0, tc: 0 };
const PROUD: Pose = { ...Z, tall: 1.06, hp: -10, hr: -4, hy: 8, px: 2, roll: 0 };
const PRETZEL: Pose = { ...Z, tall: 0.98, hp: 6, hr: 18, hy: 26, px: 10, roll: 14, bend: 6, twist: 18, tc: 1 };
const CANDLE: Pose = { ...Z, tall: 1.09, hp: -4, hr: 0, hy: 0, px: 0, roll: 0 };
const hold = (at: number, p: Pose): Move[] => [{ at: at - 0.3, in: 0.25, feel: 'soft', to: p }];
const beats: Move[] = [{ at: -0.05, in: 0.01, feel: 'snap', to: PROUD }, ...hold(S1, PROUD), ...hold(S3, PRETZEL), ...hold(S5, CANDLE), { at: LOOP - 0.15, in: 0.12, feel: 'soft', to: PROUD }];

export const catB: Costume = {
  id: 'catB', who: { body: 1, skin: 1, hair: 5, eyes: 1 }, stance: STANCE, heads: [0], swaps: [],
  film: { bg: 'B0A2E8', at: [-30, -10], high: 520 },
  chains(F) {
    const B = (...p: P3[]) => F.body(...p);
    return { tail: { on: 'pelvis', s: { pts: B(...TAIL).map(flat), firm: [22, 13], keep: 0.6, most: 0.5 } } };
  },
  body(f, F, k) {
    const v = F.view, legs = F.pose.legs, L = legTube([20, 19, 16, 14, 13]), D = legs.map((q) => tube(L.pts(q), L.w, v, 9)), torso = TORSO.outline(v), collarD = COLLAR.outline(v);
    const TP = TAIL.map((p) => v.at(p));
    const far = F.far, near = F.near, trunkDeep = deepLathe(TORSO, v), foot = (i: 0 | 1) => k.foot(i, padFoot(k, i, FUR, '#F3C9B0', { long: 1.5 }));
    const bell = new Egg([0, 70, 34], [7, 7, 6]), bellSvg = mass([bell.outline(v)], GOLD, { dx: -2, dy: -2, inner: fill(poly(oval(v.x(bell.o), 72, 3, 1.2, 10)), '#7A5010') });
    const patch = (pts: P2[], t: Tone) => mass([TORSO.patch(soften(pts, 8), v)], t, { dx: -6, dy: -4, hi: 0 });
    const coat = patch([[-80, 92], [-60, 84], [-44, 100], [-46, 130], [-62, 146], [-82, 140]], ORANGE) + patch([[44, 110], [64, 100], [82, 116], [80, 150], [60, 160], [46, 140]], BLACK)
      + patch([[-30, 168], [-10, 162], [6, 176], [-6, 192], [-28, 190]], ORANGE);
    // the mice: the first one on the paw (climbing in the first still, asleep after), then on the shoulder and between the ears
    const [, , w0] = F.arms[0], climb = mouseArt(w0[0] - 4 * F.k, w0[1] - 14 * F.k, 1.15 * F.k, 1, false), nap = mouseArt(w0[0] - 8 * F.k, w0[1] - 15 * F.k, 1.15 * F.k, -1, true);
    const pw = (name: string, svg: string, by: string): Piece => ({ name, svg, on: 'hand0', placed: true, cell: 20, fade: by } as Piece);
    const sh = F.arms[1][0], sMouse = mouseArt(sh[0] + 8 * F.k, sh[1] - 24 * F.k, 1.0 * F.k, -1, true);
    return [
      ...k.floor({ rx: 74 }),
      { name: 'tailBack', svg: tailArt(TP, 'back'), on: (p) => F.onChain('tail', p), cell: 7 },
      ...k.hand(1, { art: (_s, w, wr) => paw(w, wr, F.k, false) }), k.arm(1, [16, 14, 12.5], FUR), woolCuff(k, 1, FUR, { c: 15, open: openTo(k, 1), down: 10 }),
      { name: 'legFar', svg: mass([D[far]], FUR, { dx: -10, dy: -6 }), on: (p) => F.leg(far, p[0], p[1]), cell: 7 },
      { name: 'legNear', svg: mass([D[near]], FUR, { dx: -10, dy: -6 }), on: (p) => F.leg(near, p[0], p[1]), cell: 7 },
      { name: 'body', svg: mass([torso], FUR, { dx: -99, dy: 0, cast: [shift(collarD, 3, 8)], inner: coat, dusk: WARM }), deep: trunkDeep, on: (p) => F.trunk(Math.min(p[1], 150)), morph: [k.breath()], cell: 6.5 },
      foot(far), foot(near),
      { name: 'tailFront', svg: tailArt(TP, 'front'), on: (p) => F.onChain('tail', p), cell: 7 },
      { name: 'collar', svg: mass([collarD], TEAL, { dx: -99, dy: 0, cast: [headShade(f, v, F.pose, 4, 13)] }) + bellSvg, deep: deepLathe(COLLAR, v), on: 'chest', cell: 10 },
      'head',
      { name: 'mouseS', svg: sMouse, on: 'chest', placed: true, cell: 20, fade: 'm2' } as Piece,
      ...k.hand(0, { art: (_s, w, wr) => paw(w, wr, F.k, true) }), k.arm(0, [16, 14, 12.5], FUR), woolCuff(k, 0, FUR, { c: 15, open: openTo(k, 0), down: 10 }),
      pw('mouseC', climb, 'm0'), pw('mouseN', nap, 'm1'),
    ];
  },
  head(f, v, k, s) {
    const z = (p: P3) => v.z(p), M = muzzle(v), earZ = (i: number) => z([i ? 44 : -44, 0, -8]);
    const earP = (i: number) => ({ name: `ear${i}`, on: 'head', svg: ear(v, i ? 1 : -1), cell: 10, box: [-200, -220, 400, 260] as [number, number, number, number] }), behind = [0, 1].filter((i) => earZ(i) < -2);
    const [well, face, hood] = HOOD.pieces(f, v, { cast: M.D.map((d) => shift(d, 6, 8)), on: marks(v) });
    const top = v.at([0, -100, 10]), hMouse = mouseArt(top[0], top[1] - 2, 0.95, 1, true);
    const front: [number, Piece[]][] = [[z([-26, 0, 56]), hoodEye(EYE, 0, v, k, s)], [z([26, 0, 56]), hoodEye(EYE, 1, v, k, s)], [z([0, 0, 70]) + 40, [{ name: 'muzzle', svg: M.svg, deep: deepEgg([0, -60, 66], [22, 12, 14], v), on: 'head', cell: 10 }]]];
    return [...behind.map(earP), well, face, hood, ...[0, 1].filter((i) => !behind.includes(i)).map(earP), ...front.sort((a, b) => a[0] - b[0]).flatMap((q) => q[1]),
      { name: 'mouseH', svg: hMouse, on: 'head', cell: 20, fade: 'm3', box: [-200, -220, 400, 260] as [number, number, number, number] }];
  },
  play: {
    open: 0.01, loop: LOOP, base: { lid: 1, tc: 0 }, beats,
    faces: {
      fierce: { xp: 'proud', gaze: [0.2, 0.1], act: { mouth: 'flat' } },
      suffer: { xp: 'think', gaze: [-0.6, -0.4], act: { mouth: 'flat', lids: { l: [0.45, 0.45], r: [0.6, 0.6] } } },
      wide: { xp: 'wow', gaze: [-0.5, 0.2], act: { mouth: 'smile' } },
    } as unknown as NonNullable<Costume['play']>['faces'],
    mood: [[0, 'fierce'], [S3 - 0.3, 'suffer'], [S5 - 0.3, 'wide'], [LOOP - 0.15, 'fierce']],
    hands: [[[0, 'open']], [[0, 'fist']]],
    will({ t, C, K }) {
      for (let i = 1; i < 8; i++) K.tail.bend[i] = [(i > 3 ? C.tc * 0.45 : 0) + 0.04 * Math.sin(t * 2.2 - i * 0.7), 0];
    },
    own(q) {
      const { t, p } = q, at = (a: number, b: number) => (t >= a && t < b ? 1 : 0);
      p.m0 = at(0, S1 + 0.5); p.m1 = at(S1 + 0.5, LOOP - 0.15); p.m2 = at(S5 - 0.5, LOOP - 0.15); p.m3 = p.m2;
      watch(q, [[0, 2]], []);
    },
  },
};
