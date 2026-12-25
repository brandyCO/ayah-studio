// The Oryx (rare), worn by a man with a beard. One clear shape: tall and upright, a straight white coat to the knee, and
// two long straight horns going up from the hood like a pair of spears: the tallest outline in the set. White with the
// black mask (a stripe down the brow, a stripe through each eye down the cheek), a chocolate band along each flank, dark
// legs, a black tail tuft. Its feeling: dignified. Its joke: seen from the side the two horns become one, and he winks.
// It arrives: it walks in side on, as if along a frieze, then turns to us.
import { Egg, Lathe, View, fill, leaf, mass, oval, poly, rope, shift, soften, tube, type P2, type P3, type Tone } from '../../costume3d';
import { headShade } from '../common';
import { deepLathe, type Costume, type Piece, type Pose } from '../kit/build';
import { flat, type Stance, type SuitPose } from '../kit/frame';
import { Hood, hoodEye, legTube, openTo, padFoot, pinch, woolCuff, type EyeSpec } from '../kit/parts';

const COAT: Tone = { c: '#F7F2E9', sh: '#9C8A74', op: 0.34, hi: '#FFFFFF' }, MASK: Tone = { c: '#2E2622', sh: '#0E0A08', op: 0.5, hi: '#5A4C44' };
const CHOC: Tone = { c: '#7A4E36', sh: '#3A2014', op: 0.44, hi: '#A8735A' }, LEG: Tone = { c: '#3C2F29', sh: '#150F0C', op: 0.46, hi: '#6A574C' };
const HORN = '#2B2320', RING = '#5E4E45', INK = '#1E1612', WARM: P3 = [0.92, 0.86, 0.74];

const TORSO = new Lathe([[50, 24, 22], [62, 38, 35, 0, 0], [84, 44, 41, 0, 2], [110, 45, 42, 0, 3], [136, 46, 43, 0, 3], [158, 49, 45, 0, 2], [170, 48, 44, 0, 1], [175, 0, 0]]);
const SHELL = new Lathe([[-98, 0, 0, 0, -4], [-92, 33, 32, 0, -4], [-76, 54, 53, 0, -3], [-50, 65, 64, 0, -2], [-14, 68, 66, 0, -1], [20, 65, 60, 0, 1], [44, 55, 49, 0, 3], [60, 43, 38, 0, 4], [66, 30, 26, 0, 4]]);
const COLLAR = new Lathe([[52, 30, 28, 0, 3], [58, 36, 34, 0, 3], [66, 37, 35, 0, 3]]);
const HOOD = new Hood({ shell: SHELL, tone: COAT, open: [52, 50, 6], rim: [60, 58, 4], rimTone: { ...COAT, c: '#EFE7DA' }, lining: '#4A3A30', well: '#C9B9A2', dusk: WARM });
const EYE: EyeSpec = { at: [30, -72, 58], r: 15, dir: [0.3, 0.04, 0.95], w: 12, h: 12, iris: '#3A2414', ball: { ...MASK }, lid: '#2E2622', lit: '#4A3E38', ink: INK, slant: 1, pupil: [0.36, 0.4], open: { glow: '#8A5A34', pupil: '#0C0806' } };

// ---------- the mask on the hood: a stripe down the brow, one through each eye down the cheek (angle round the hood, y)
function mask(v: View): string {
  const patch = (pts: P2[]) => fill(SHELL.patch(soften(pts, 8), v), MASK.c);
  const brow: P2[] = [[-9, -97], [9, -97], [8, -80], [5, -66], [0, -62], [-5, -66], [-8, -80]];
  const eye = (d: number): P2[] => [[d * 22, -90], [d * 34, -88], [d * 44, -78], [d * 48, -58], [d * 50, -36], [d * 44, -30], [d * 38, -44], [d * 28, -62], [d * 20, -78]];
  return patch(brow) + patch(eye(-1)) + patch(eye(1));
}
// ---------- the horns: long, straight, black, ringed at the base, out of the top of the hood, a little apart and back
const HORNPTS = (d: number): P3[] => { const a: P3 = [d * 16, -92, -14], b: P3 = [d * 40, -262, -64]; return [0, 0.25, 0.5, 0.75, 1].map((t): P3 => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t]); };
function horn(v: View, d: number): string {
  const S = soften(HORNPTS(d).map((p) => v.at(p)), 16), n = S.length - 1, W = S.map((_, i) => 8.5 * (1 - i / n) + 1.6);
  const rings = [0.06, 0.13, 0.2, 0.27, 0.34, 0.41].map((t) => { const i = Math.round(t * n), [x0, y0] = S[i], [x1, y1] = S[Math.min(n, i + 1)], dx = x1 - x0, dy = y1 - y0, L = Math.hypot(dx, dy) || 1, w = W[i] + 0.5;
    return `<path d="M${(x0 - (dy / L) * w).toFixed(1)},${(y0 + (dx / L) * w).toFixed(1)} L${(x0 + (dy / L) * w).toFixed(1)},${(y0 - (dx / L) * w).toFixed(1)}" stroke="${RING}" stroke-width="2.2" stroke-linecap="round"/>`; }).join('');
  return mass([rope(S, W)], { c: HORN, sh: '#000000', op: 0.4, hi: '#6A5A50' }, { dx: -3, dy: -2, inner: rings });
}
// ---------- the ears: small leaves pointing out to the side, white with a grey inside and a dark tip
const onEar = (d: number, u: number, w: number, out = 0): P3 => { const B: P3 = [d * 52, -62, -4], U: P3 = [d * 0.94, -0.3, -0.1], A: P3 = [0.3 * d, 0.95, 0]; return [B[0] + U[0] * w + A[0] * u * d, B[1] + U[1] * w + A[1] * u, B[2] + U[2] * w + out]; };
const EDGE: P2[] = [[-12, 0], [-13, 14], [-9, 30], [-3, 40], [2, 42], [8, 30], [11, 14], [10, 0]];
function ear(v: View, d: number): string {
  const ring = (k: number, dw: number, out: number) => poly(soften(EDGE.map(([u, w]): P2 => v.at(onEar(d, u * k, w * k + dw, out))), 4));
  return mass([ring(1, 0, 0)], COAT, { dx: -3, dy: -3, inner: fill(ring(0.6, 6, 2), '#C9B9A9') + fill(poly(soften(EDGE.slice(3, 6).map(([u, w]): P2 => v.at(onEar(d, u, w, 1))), 3)), MASK.c) });
}
// ---------- the tail: short, out from the back of the hips, a black tuft at the end
const TAIL: P3[] = [[0, 150, -44], [6, 164, -54], [10, 180, -58], [12, 194, -56]];
function tailArt(P: P2[]): string {
  const S = soften(P, 14), n = S.length - 1, W = S.map((_, i) => 5.5 - (i / n) * 1.5), cut = Math.round(n * 0.5);
  return mass([rope(S.slice(0, cut + 1), W.slice(0, cut + 1))], COAT, { dx: -2, dy: -2 }) + mass([rope(S.slice(cut), S.slice(cut).map((_, i, a) => 7 + 3 * Math.sin((i / (a.length - 1)) * Math.PI)))], MASK, { dx: -2, dy: -2 });
}

/** Upright and still: the near hand flat on his chest, the far arm down at his side, chin a little up; he looks at us. */
const STANCE: Stance<SuitPose> = { deg: -24, pose: {
  still: true, xp: 'happy', post: { hip: 0, chest: -4 },
  arms: [{ s: [-38, 76, 0], e: [-56, 116, 26], h: [-16, 100, 54] }, { s: [38, 74, 0], e: [50, 112, -10], h: [52, 146, -6] }],
  legs: [[[-17, 150, 2], [-18, 176, 4], [-19, 199, 2]], [[17, 150, 0], [19, 176, 2], [21, 199, 0]]], feet: [{ yaw: 6 }, { yaw: 14 }],
  head: { x: 0, turn: 16, tilt: -4, gaze: [0.05, 0] },
} };

export const oryx: Costume = {
  id: 'oryx', who: { body: 0, skin: 2, hair: 1, beard: 2 }, stance: STANCE, heads: [0], swaps: [],
  film: { bg: 'D3DE86', at: [0, -70], high: 660 },
  chains(F) {
    const B = (...p: P3[]) => F.body(...p);
    return { tail: { on: 'pelvis', s: { pts: B(...TAIL).map(flat), firm: [22, 13], keep: 0.6, most: 0.4 } } };
  },
  body(f, F, k) {
    const v = F.view, legs = F.pose.legs, L = legTube([17, 16, 14, 12.5, 12]), D = legs.map((q) => tube(L.pts(q), L.w, v, 9)), torso = TORSO.outline(v), collarD = COLLAR.outline(v);
    const far = F.far, near = F.near, trunkDeep = deepLathe(TORSO, v), foot = (i: 0 | 1) => k.foot(i, padFoot(k, i, LEG, '#5A483F', { long: 1 }));
    const flank = [-1, 1].map((d) => fill(TORSO.patch(soften([[d * 64, 84], [d * 78, 82], [d * 104, 116], [d * 116, 152], [d * 104, 156], [d * 86, 122]], 8), v), CHOC.c, ' fill-opacity=".9"')).join('');
    const hem = fill(TORSO.patch(soften([...[-180, -120, -60, 0, 60, 120, 180].map((a): P2 => [a, 160]), ...[180, 120, 60, 0, -60, -120, -180].map((a): P2 => [a, 175])], 3), v), CHOC.c, ' fill-opacity=".9"');
    const bib = mass([TORSO.patch(soften([[-18, 62], [-26, 90], [-30, 124], [-26, 150], [0, 156], [26, 150], [30, 124], [26, 90], [18, 62]], 9), v)], { ...COAT, op: 0.12 }, { dx: -8, dy: -7, hi: 0 });
    return [
      ...k.floor({ rx: 64 }),
      { name: 'tail', svg: tailArt(TAIL.map((p) => v.at(p))), on: (p) => F.onChain('tail', p), cell: 7 },
      ...k.hand(1), k.arm(1, [15, 13.5, 12], COAT), woolCuff(k, 1, MASK, { c: 13, open: openTo(k, 1), down: 10 }),
      { name: 'legFar', svg: mass([D[far]], LEG, { dx: -8, dy: -6, cast: [shift(torso, 3, 9), pinch(v, legs[far])] }), on: (p) => F.leg(far, p[0], p[1]), cell: 7 }, foot(far),
      { name: 'legNear', svg: mass([D[near]], LEG, { dx: -8, dy: -6, cast: [shift(torso, 3, 9)] }), on: (p) => F.leg(near, p[0], p[1]), cell: 7 }, foot(near),
      { name: 'body', svg: mass([torso], COAT, { dx: -99, dy: 0, cast: [shift(collarD, 3, 8)], inner: bib + flank + hem, dusk: WARM }), deep: trunkDeep, on: (p) => F.trunk(Math.min(p[1], 150)), morph: [k.breath()], cell: 6.5 },
      { name: 'collar', svg: mass([collarD], MASK, { dx: -99, dy: 0, cast: [headShade(f, v, F.pose, 4, 13)] }), deep: deepLathe(COLLAR, v), on: 'chest', cell: 10 },
      'head',
      ...k.hand(0), k.arm(0, [15, 13.5, 12], COAT), woolCuff(k, 0, MASK, { c: 13, open: openTo(k, 0), down: 10 }),
    ];
  },
  head(f, v, k, s) {
    const z = (p: P3) => v.z(p), BOX = [-240, -320, 480, 360] as [number, number, number, number];
    const hornP = (i: number) => ({ name: `horn${i}`, on: 'head', svg: horn(v, i ? 1 : -1), cell: 8, box: BOX });
    const earP = (i: number) => ({ name: `ear${i}`, on: 'head', svg: ear(v, i ? 1 : -1), cell: 10, box: BOX });
    const earZ = (i: number) => z([i ? 52 : -52, 0, -4]), behind = [0, 1].filter((i) => earZ(i) < 0);
    const nose = new Egg([0, -48, 66], [9, 6, 6]), noseSvg = mass([nose.outline(v)], MASK, { dx: -2, dy: -2 });
    const [well, face, hood] = HOOD.pieces(f, v, { on: mask(v) + noseSvg });
    const front: [number, Piece[]][] = [[z([-30, 0, 58]), hoodEye(EYE, 0, v, k, s) as Piece[]], [z([30, 0, 58]), hoodEye(EYE, 1, v, k, s) as Piece[]]];
    const horns = [0, 1].sort((a, b) => z(HORNPTS(a ? 1 : -1)[2]) - z(HORNPTS(b ? 1 : -1)[2])).map(hornP);
    return [...horns, ...behind.map(earP), well, face, hood, ...[0, 1].filter((i) => !behind.includes(i)).map(earP), ...front.sort((a, b) => a[0] - b[0]).flatMap((q) => q[1])];
  },
  play: {
    open: 0.2, loop: 2.2, base: {}, beats: [],
    faces: { calm: { xp: 'happy', gaze: [0.05, 0], act: { mouth: 'smile' } } },
    mood: [[0, 'calm']],
    hands: [[[0, 'open']], [[0, 'half']]],
  },
};
export type { Pose };
