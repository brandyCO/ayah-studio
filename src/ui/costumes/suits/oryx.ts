// The Arabian oryx. White, long and upright, black where the animal is black: a mask, long gloves, long legs with white
// spats. Two horns as long as he is, and he is a gentleman about them. They come as a frieze of five cut-outs with one horn each,
// and close up into him. Then he shows how it is done: from the side the two are one. Turning back, their weight takes him
// along. Nobody saw anything.
import { Egg, Lathe, View, curve, fill, line, mass, oval, poly, rope, shift, soften, tube, type P2, type P3, type Tone } from '../../costume3d';
import { headShade } from '../common';
import { mat, place, type V3 } from '../../rig/skeleton';
import { HEAD, deepEgg, deepLathe, type Art, type Costume, type Kit, type Move, type Now, type Piece, type Pose } from '../kit/build';
import { add, flat, mix, mul, soft, turned, type Stance, type SuitPose } from '../kit/frame';
import { Hood, brush, hoodEye, hoof, legTube, lock, openTo, partly, pinch, watch, woolCuff, type EyeSpec } from '../kit/parts';

const CLAY = '#E0784A';
const WHITE: Tone = { c: '#FFF8EC', sh: '#A07F9C', op: 0.4, hi: '#FFFFFF' }, SNOW: Tone = { c: '#FFFDF6', sh: '#B08FA8', op: 0.42, hi: '#FFFFFF' };
const CRAVAT: Tone = { c: CLAY, sh: '#7A2440', op: 0.5, hi: '#F2A06A' }, COAL: Tone = { c: '#43293A', sh: '#170A18', op: 0.55, hi: '#6B4A5C' }, HORN: Tone = { c: '#4A2F3C', sh: '#1A0C1A', op: 0.55, hi: '#8A6670' }, INK = '#24111E', WARM: P3 = [0.82, 0.68, 0.72];

const TORSO = new Lathe([[48, 24, 22], [62, 35, 31, 0, 1], [82, 41, 38, 0, 5], [104, 40, 38, 0, 5], [124, 37, 36, 0, 2], [142, 38, 36], [156, 30, 28], [161, 0, 0]]);
const SHELL = new Lathe([[-112, 0, 0, 0, -4], [-108, 20, 22, 0, -4], [-98, 38, 40, 0, -4], [-80, 51, 53, 0, -4], [-50, 62, 63, 0, -3], [-14, 67, 66, 0, -1], [24, 66, 62, 0, 1], [48, 59, 54, 0, 4], [64, 50, 46, 0, 5], [71, 42, 38, 0, 4], [74, 24, 21, 0, 4]]);
const COAT = new Lathe([[104, 40.5, 38.5, 0, 4], [122, 44, 44, 0, 0], [142, 51, 54, 0, -6], [162, 57, 64, 0, -12], [182, 60, 71, 0, -17]]);
const SCARF = new Lathe([[60, 26, 24, 0, 4], [70, 41, 39, 0, 4], [80, 44, 42, 0, 5], [88, 41, 40, 0, 5], [91, 32, 30, 0, 5]]);
const TIE: P3[] = [[4, 84, 47], [6, 98, 52], [7, 114, 53], [6, 128, 50]];
const HOOD = new Hood({ shell: SHELL, tone: WHITE, open: [52, 51, 6], rim: [60, 58.5, 5], rimTone: SNOW, lining: '#3A1826', well: '#7A4A56', dusk: WARM, sh: [-22, -9] });
const SKULL = new Egg([0, -100, 12], [32, 29, 34]), MUZZLE = new Egg([0, -85, 58], [19.5, 20, 48], 25), NOSE = new Egg([0, -65, 100], [15, 12, 12.5], 24);
const EYE: EyeSpec = { at: [26, -100, 32], r: 14.5, dir: [0.8, 0.04, 0.6], w: 11.5, h: 12, iris: '#8A4A2A', ball: COAL, lid: '#5A3A4A', lit: '#7A5868', ink: INK, slant: -3 };

/** How he stands: straight as his horns, one hand at his collar, the other behind his back. */
const STANCE: Stance<SuitPose> = { deg: -38, pose: {
  still: true, xp: 'happy', post: { hip: 10, chest: -6, hips: -0.08, shoulders: 0.07 },
  arms: [{ s: [-35, 78, 0], e: [-82, 108, 4], h: [4, 98, 50] }, { s: [35, 78, 0], e: [70, 112, -22], h: [-8, 126, -58] }],
  legs: [[[-18, 142, 0], [-26, 168, 22], [-32, 197, 38]], [[18, 142, 0], [20, 170, 0], [19, 200, -8]]], feet: [{ yaw: 6 }, { yaw: 38 }],
  head: { x: 2, turn: 8, tilt: -4, gaze: [0.2, -0.1] },
} };
const TAIL: P3[] = [[0, 142, -34], [0, 132, -84], [0, 134, -134], [0, 158, -160], [0, 198, -170]];
/** A horn: from the skull up and a little back, straighter than any other animal's. */
const HORNS: [P3[], P3[]] = [-1, 1].map((d): P3[] => [[d * 12, -110, 2], [d * 15, -140, -6], [d * 19, -170, -16], [d * 23, -200, -28], [d * 26, -230, -42], [d * 28, -254, -58]]) as [P3[], P3[]];
const HORN_W = [10.6, 9.6, 8.2, 6.4, 4.2, 0.8];

/** Its picture: rings round the lower two thirds, each a little step in its outline, then smooth to the point. */
function hornArt(v: View, pts: P3[]): string {
  const P = soften(pts.map((p) => v.at(p)), 16), m = P.length - 1, W = P.map((_, i) => { const t = (i / m) * (HORN_W.length - 1), j = Math.min(HORN_W.length - 2, Math.floor(t)); return HORN_W[j] + (HORN_W[j + 1] - HORN_W[j]) * (t - j); });
  const rings: string[] = [], bumps: string[] = [];
  for (let i = 9, n = 0; i < m * 0.68; i += 4.6 - n * 0.02, n++) {
    const j = Math.round(i), [x, y] = P[j], [a, b] = P[j + 1], l = Math.hypot(a - x, b - y) || 1, tx = (a - x) / l, ty = (b - y) / l, w = W[j] * 1.1, at = (q: number, s: number): P2 => [x + tx * s - ty * q, y + ty * s + tx * q];
    const arc = [-1, -0.6, 0, 0.6, 1].map((q) => at(q * w, -2.6 * (1 - q * q))); bumps.push(rope(soften(arc, 5), Array(21).fill(1.5))); rings.push(line(curve(arc.slice(0, 4)), '#9A7480', 1.5));
  }
  return mass([rope(P, W), ...bumps], HORN, { dx: -3.4, dy: -1.2, inner: rings.join('') });
}
const HEM = (th: number) => { const u = Math.min(1, Math.max(0, (118 - Math.abs(th)) / 92)); return 180 - 36 * u * u * (3 - 2 * u); };
/** The long white coat, cut away in front, the animal's dark flank line along its edge. */
function coatArt(v: View): { out: string; line: string } {
  const a = -v.deg, T = Array.from({ length: 73 }, (_, i) => a - 90 + i * 2.5), wrap = (t: number) => ((((t + 180) % 360) + 360) % 360) - 180, low = T.map((t): P2 => [t, HEM(wrap(t))]);
  const D = COAT.patch([...T.map((t): P2 => [t, 106]).reverse(), ...low], v), band = COAT.patch([...low.map(([t, y]): P2 => [t, y - 10]).reverse(), ...low.map(([t, y]): P2 => [t, y + 2])], v);
  // (its inside, seen where the front is cut shorter than the back)
  const B = T.map((t) => t + 180), inn = COAT.patch([...B.map((t): P2 => [t, 120]).reverse(), ...B.map((t): P2 => [t, HEM(wrap(t))])], new View(v.deg + 180, v.post));
  const flip = (d: string) => d;
  return { out: mass([D], { ...WHITE, hi: undefined }, { dx: -16, dy: -7, over: fill(band, COAL.c), dusk: WARM }), line: flip(inn) };
}

// ---------- his scene
/** As he stands. */
const RESTING = { a0: 132.8, u0: 46.7, b0: 341, f0: 32.1, a1: 29.9, u1: 57.9, b1: 154.9, f1: 32.7 };
const FRONT = (): Pose => ({ hy: 0, twist: 0, one: 0, hr: 0 });
const O = 2.95, LOOP = 7.6, V = 350, STEP = 0.36, ROW = 100;
/** When things happen: he stops; the others close up on him from both sides, clap, clap; he is himself; then the show. */
const T = { stop: 1.6, fold: [1.84, 2], self: 2.04, glance: O + 0.9, show: O + 1.35, one: O + 1.95, wink: O + 2.75, back: O + 3.2, drag: O + 3.36, over: O + 3.86, again: O + 4.24, stamp: O + 4.6, freeze: O + 4.72, up: O + 5.05, hush: O + 5.62, tug: O + 6.3 };
/** From the side, one horn before the other. */
const SIDE: Pose = { hy: -40, twist: -15, one: 1, hp: 4, hr: 2, bend: -2 };
const beats: Move[] = [
  { at: 0.001, in: 0.001, to: { ...SIDE, tall: 1.03, ears: 0.6 } },
  // (they squeeze him as they arrive, and out he pops)
  { at: T.stop - 0.03, in: 0.12, feel: 'pop', to: { press: 0.05, bend: 2, hp: -2 } }, { at: T.stop + 0.14, in: 0.14, to: { press: 0.02, bend: 0 } },
  { at: T.self - 0.02, in: 0.09, to: { press: 0.12, hh: 5, s0: 5, s1: 5 } },
  { at: T.self + 0.07, in: 0.12, feel: 'pop', to: { ...FRONT(), press: -0.07, hh: -6, hp: 11, s0: -5, s1: -4, tall: 1.06, up: 7, ears: 1, bend: -5, a1: 14, b1: 62, f1: 40, heel0: 14, heel1: 14 } },
  { at: T.self + 0.3, in: 0.1, feel: 'soft', to: { up: 0, press: 0.09, hh: 3, hp: -3, tall: 1, heel0: 0, heel1: 0, s0: 2, s1: 2, bend: 1 } }, { at: T.self + 0.44, in: 0.2, feel: 'pop', to: 'rest' },
  // (he has something to show)
  { at: T.glance, in: 0.2, feel: 'pop', to: { hy: 11, hr: 4, hp: -3, twist: 4, bend: 3, px: 2 } },
  { at: T.show, in: 0.12, to: { hy: 14, hp: -6, bend: 6, press: 0.04, a1: 36, s1: 4 } }, { at: T.show + 0.14, in: 0.2, feel: 'pop', lag: { b1: 0.04, w1: 0.09 }, to: { hy: 6, hp: 3, hr: -3, bend: -3, press: 0, a1: 8, b1: -34, f1: 40, u1: 50, w1: 14, s1: -3, px: -2, ears: 0.6 } },
  // (the side: chin up, very still; the horns close like a pair of scissors)
  { at: T.one - 0.1, in: 0.1, to: { hy: 12, bend: 3, hp: -4, twist: 6 } }, { at: T.one, in: 0.17, feel: 'pop', lag: { one: 0.05, b1: 0.06, w1: 0.1 }, to: { ...SIDE, hy: -12, twist: -10, hp: 7, hr: 5, bend: -5, tall: 1.05, a1: -8, b1: -74, f1: 42, w1: 26, px: 1, s1: -7, heel0: 0, ears: 0 } },
  { at: T.wink - 0.3, in: 0.5, feel: 'drift', to: { hp: 6, hr: 3, w1: 12 } },
  // (and back, with a swing; the horns come after him, and they are long)
  { at: T.back - 0.02, in: 0.14, to: { hy: -30, twist: -18, bend: 2, press: 0.07, hp: 0, a1: 4, b1: -40, tall: 1, s1: 0 } },
  { at: T.back + 0.12, in: 0.14, feel: 'pop', to: { ...FRONT(), hy: 14, twist: 16, bend: -3, press: -0.03, hr: 6, hp: 4, sway: 1, a1: -14, b1: -30, w1: 0 } },
  { at: T.drag, in: 0.24, feel: 'soft', to: { px: 25, roll: 15, bend: 9, bend2: 5, hr: 15, hy: 10, x0: 2, y0: -36, heel0: 26, a0: 205, u0: 50, b0: 214, f0: 42, w0: -8, a1: 26, b1: 8, f1: 42, w1: 12, sway: 1.5, py: 1, press: 0 } },
  { at: T.over, in: 0.24, feel: 'soft', to: { px: 9, roll: -9, bend: -7, bend2: -6, hr: -14, hy: -4, x0: -16, y0: -34, heel0: 20, a0: 158, b0: 148, a1: -30, b1: -46, sway: -1.4 } },
  { at: T.again, in: 0.2, feel: 'soft', to: { px: 21, roll: 8, bend: 6, hr: 9, hy: 4, x0: -6, y0: -40, heel0: 10, a0: 196, b0: 208, a1: 8, b1: -8, sway: 0.9 } },
  // (enough: the foot comes down, and everything on him that is long goes on without him)
  { at: T.stamp - 0.06, in: 0.1, feel: 'soft', to: { x0: -8, y0: 0, heel0: 0, px: -3, roll: 0, bend: 3, bend2: 0, hr: 0, hy: 0, press: 0.13, sway: 0, a0: 172, b0: 158, a1: 12, b1: 22, hp: -5, hh: 4, s0: 3, s1: 3 } },
  { at: T.freeze, in: 0.14, feel: 'pop', to: { press: -0.02, py: -1, bend: 0, hp: 0, hh: -2, s0: -4, s1: -4, a0: 176, b0: 172, a1: 6, b1: 10, w0: 0, w1: 0, tall: 1.03, ears: 1 } }, { at: T.up, in: 0.16, to: { hp: 7, hr: -2 } },
  // (nobody saw anything)
  { at: T.hush, in: 0.2, feel: 'pop', lag: { b0: 0.02, b1: 0.05, hy: 0.12 }, to: { hp: 0, hh: 0, s0: 0, s1: 0, py: 0, px: 0, x0: 0, a0: RESTING.a0, u0: RESTING.u0, b0: RESTING.b0, f0: RESTING.f0, a1: RESTING.a1, u1: RESTING.u1, b1: RESTING.b1, f1: RESTING.f1, tall: 1, press: 0, ears: 0, hy: 9, hr: 3 } },
  { at: T.tug, in: 0.12, feel: 'pop', to: { b0: RESTING.b0 + 13, a0: RESTING.a0 - 5, hp: 6, hy: 2, s0: -3, tall: 1.03, tug: 1 } }, { at: T.tug + 0.2, in: 0.12, feel: 'pop', to: { b0: RESTING.b0 - 3, a0: RESTING.a0 + 2, s0: 1, tug: 0 } }, { at: T.tug + 0.36, in: 0.12, feel: 'pop', to: { b0: RESTING.b0 + 11, a0: RESTING.a0 - 4, tug: 1, s0: -2 } },
  { at: T.tug + 0.62, in: 0.3, to: 'rest' },
];
/** The horns' own bones: as they stand, and `one` before the other (seen from where the head is turned to, and how far it nods). */
function horns(q: Now) {
  const { C, P, F } = q, H = P.head, one = C.one, deg = ((F.stance.deg + C.hy) * Math.PI) / 180, X = (p: P3) => p[0] * Math.cos(deg) + p[2] * Math.sin(deg), L = HORNS.map((p) => ({ x: X(p[0]), a: Math.atan2(X(p[5]) - X(p[0]), p[0][1] - p[5][1]) })), mx = (L[0].x + L[1].x) / 2, ma = (L[0].a + L[1].a) / 2;
  ([0, 1] as const).forEach((i) => { const k = `root${i}`, at = place(H, F.rests.head, F.own[k].at); P[k] = mat(mul(H, turned((((ma - L[i].a) * 180) / Math.PI + (i ? -1 : 1) * 0.25 * (7 - C.hp)) * one)), add(at, [(mx - L[i].x) * one, 0, 0])); });
}
/** (and the far one swings as the near one does, link by link, or their tips would part.) */
function close(q: Now) {
  if (q.C.one < 0.99) return;
  const [a, b] = [q.K.horn0, q.K.horn1], [m0, m1] = [q.P.root0, q.P.root1], o = [b.m[0][9], b.m[0][10], b.m[0][11]];
  b.m.forEach((m, j) => {
    const n = a.m[j], d = [0, 1, 2].map((r) => b.s.pts[j + 1][r] - b.s.pts[j][r]);
    // (its own root's turn, times how far the near one's link is from the near one's root)
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) { let s = 0; for (let k = 0; k < 3; k++) for (let l = 0; l < 3; l++) s += m1[r * 3 + k] * m0[l * 3 + k] * n[l * 3 + c]; m[r * 3 + c] = s; }
    m.set(o, 9); for (let r = 0; r < 3; r++) o[r] += m[r * 3] * d[0] + m[r * 3 + 1] * d[1] + m[r * 3 + 2] * d[2];
  });
}

export const oryx: Costume = {
  id: 'oryx', who: { body: 0, skin: 3, hair: 1, head: 0, beard: 1 }, stance: STANCE, heads: [-36, 0], swaps: [-20], flat: ['#43293A', '#E0784A', '#E0784A', '#FFF8EC', '#FFF8EC'],
  chains(F) {
    const B = (...p: P3[]) => F.body(...p).map(flat), H = (...p: P3[]) => F.inHead(...p).map(flat);
    return {
      tail: { on: 'pelvis', s: { pts: B(...TAIL), firm: [22, 12], keep: 0.5, most: 0.5 } },
      coat: { on: 'pelvis', s: { pts: B([0, 112, 0], [0, 144, 0], [0, 178, -10]), firm: [22, 14], keep: 0.45, most: 0.35, turn: 0.35 } },
      tie: { on: 'chest', s: { pts: B(...TIE), firm: [30, 14], keep: 0.35, most: 0.7 } },
      horn0: { on: 'root0', s: { pts: H(...HORNS[0]), firm: [90, 70], keep: 0.45, most: 0.075 } }, horn1: { on: 'root1', s: { pts: H(...HORNS[1]), firm: [90, 70], keep: 0.45, most: 0.075 } },
    };
  },
  own: (F) => { const [e0, e1, r0, r1] = F.inHead([-34, -98, -2], [34, -98, -2], HORNS[0][0], HORNS[1][0]).map(flat); return { root0: { on: 'head', at: r0 as V3 }, root1: { on: 'head', at: r1 as V3 }, ear0: { on: 'head', at: e0 as V3 }, ear1: { on: 'head', at: e1 as V3 } }; },
  body(f, F, k) {
    const v = F.view, L = legTube([22, 21, 17, 14, 13]), legs = F.pose.legs, near = F.near, far = F.far, torso = TORSO.outline(v, undefined, 134), hips = TORSO.outline(v, 122), H = [hoof(k, 0, COAL, '#6B4A5C', { long: 1.3, split: INK }), hoof(k, 1, COAL, '#6B4A5C', { long: 1.3, split: INK })], C = coatArt(v);
    const leg = (i: 0 | 1): Piece[] => [k.foot(i, H[i].foot), { name: `leg${i}`, svg: mass([tube(L.pts(legs[i]), L.w, v, 9)], COAL, { dx: -5, dy: -4, cast: [pinch(v, legs[i], 4)] }), deep: deepEgg([i ? 20 : -20, 168, 6], [24, 60, 30], v), on: (p) => F.leg(i, p[0], p[1]), cell: 7 }, { name: `spat${i}`, svg: mass([H[i].sock], SNOW, { dx: -5, dy: -3 }) + [172, 180, 188].map((y) => fill(poly(oval(...H[i].at(i ? 62 : 8, y), 1.9, 1.9, 20)), COAL.c)).join(''), on: `cuff${i}`, cell: 12 }];
    const hang = partly(k, 'coat', F.robe(0.6), 116, 176), W3: [number, number, number] = [16.5, 14, 11.5], cuff = (i: 0 | 1) => woolCuff(k, i, SNOW, { c: 16, open: openTo(k, i), long: 12, down: 4, tip: 6 });
    const arm = (i: 0 | 1): Piece[] => [k.arm(i, W3, WHITE), k.arm(i, W3, COAL, { name: `glove${i}`, from: 1.2 }), cuff(i), ...k.hand(i, { k: 0.88 })], up = (y: number) => F.trunk(y);
    const scarf = SCARF.outline(v), tie = lock(v, TIE, 11);
    return [
      ...k.floor(), { name: 'tail', svg: mass([tube(TAIL.slice(0, 4), [7.6, 7, 6.2, 5], v)], WHITE, { dx: -3, dy: -2 }) + mass([brush(v, TAIL.slice(2), 14)], COAL, { dx: -4, dy: -3 }), on: (p) => F.onChain('tail', p), cell: 7 },
      { name: 'lining', svg: C.line ? mass([C.line], { c: CLAY, sh: '#7A2440', op: 0.5 }, { dx: -6, dy: 10 }) : undefined, on: hang, cell: 8, when: { by: 'flat', is: 0 } },
      ...arm(near),
      { name: 'hips', svg: mass([hips], { ...COAL, hi: undefined }, { dx: -13, dy: -6 }), deep: deepLathe(TORSO, v), on: (p) => up(p[1]), cell: 8 }, ...leg(far), ...leg(near),
      { name: 'body', svg: mass([torso], WHITE, { dx: -13, dy: -6, cast: [headShade(f, v, F.pose, 3, 12)] }), deep: deepLathe(TORSO, v), on: (p) => up(p[1]), morph: [k.breath()], cell: 7 },
      { name: 'coat', svg: C.out, deep: deepLathe(COAT, v), on: hang, cell: 7 },
      { name: 'scarf', svg: mass([scarf], CRAVAT, { dx: -9, dy: -4, cast: [headShade(f, v, F.pose, 3, 4)] }), deep: deepLathe(SCARF, v), on: (p) => up(p[1]), cell: 9 }, k.hang('tie', mass([tie], CRAVAT, { dx: -4, dy: -3 }), { cell: 8 }),
      HEAD, ...arm(far),
    ];
  },
  head(f, v, k, s) {
    const at = v.at.bind(v), z = (p: P3) => v.z(p), face = [SKULL, MUZZLE].map((e) => e.outline(v)), nose = NOSE.outline(v);
    const horn = (i: 0 | 1): Art => k.hang(`horn${i}`, hornArt(v, HORNS[i]), { cell: 8, box: [-140, -275, 280, 190], deep: (_, y) => { const [a, b] = [z(HORNS[i][0]), z(HORNS[i][5])]; return mix(a, b, Math.min(1, Math.max(0, (HORNS[i][0][1] - y) / 144))); } });
    const ear = (i: number): Art => { const d = i ? 1 : -1, P: P3[] = [[d * 30, -98, 0], [d * 44, -108, 0], [d * 58, -115, -2], [d * 70, -117, -6]], q = lock(v, P, 11), inn = lock(v, P.map(([x, y, w]): P3 => [x + d, y + 2.4, w + 6]), 6.2); return { name: `ear${i}`, svg: mass([q], WHITE, { dx: -3, dy: -3, inner: fill(inn, CLAY) }), on: `ear${i}`, deep: () => z([d * 46, 0, 0]), cell: 9 }; };
    // (the mask: a spade between the horns, a long patch down the nose, and a band from each horn through the eye and down beside his own face to the jaw)
    const spade = fill(SKULL.decal([0, -0.62, 0.78], soften([[0, -22], [-9, -12], [-12, 0], [0, 17], [12, 0], [9, -12], [0, -22]], 7), v), COAL.c), patch = fill(MUZZLE.decal([0, -0.96, 0.28], soften([[0, -25], [-7, -20], [-10, -4], [-13, 14], [0, 19], [13, 14], [10, -4], [7, -20], [0, -25]], 7), v), COAL.c);
    const band = [-1, 1].map((d) => fill(SKULL.decal([d * 0.72, -0.12, 0.66], soften([[-9, -30], [-13, -10], [-14, 12], [-9, 34], [12, 36], [15, 12], [12, -10], [2, -30], [-9, -30]].map(([x, y]): P2 => [d * x, y]), 6), v), COAL.c)).join('');
    const side = (y: number, x: number) => (Math.asin(Math.max(-1, Math.min(1, x / SHELL.at(y).a))) * 180) / Math.PI, IN: P2[] = [[-84, 24], [-62, 29], [-42, 37], [-14, 50], [8, 52], [30, 45], [46, 33], [58, 17]], OUT: P2[] = [[54, 27], [42, 47], [22, 62], [2, 66.5], [-20, 65], [-42, 58], [-62, 50], [-84, 44]];
    const cheek = [-1, 1].map((d) => SHELL.patch(soften([...IN, ...OUT, IN[0]].map(([y, x]): P2 => [d * side(y, x), y]), 6), v));
    const nostril = fill(NOSE.decal([-0.62, -0.1, 0.76], oval(0, 0, 3.4, 4.6, 24, -24), v), '#0F060E') + fill(NOSE.decal([0.62, -0.1, 0.76], oval(0, 0, 3.4, 4.6, 24, 24), v), '#0F060E');
    const [well, own, hood] = HOOD.pieces(f, v, { cast: [shift(face[1], 2, 10), shift(nose, 2, 12)], rimCast: [shift(nose, 2, 11), shift(face[1], 2, 9)] }), order = z([-10, 0, 0]) > z([10, 0, 0]) ? [1, 0] as const : [0, 1] as const;
    return [
      horn(order[0]), horn(order[1]), ear(order[0]), well, own, hood, { name: 'cheeks', svg: mass(cheek, COAL, { dx: -4, dy: -3, cut: HOOD.hole(v) }), deep: HOOD.deep(v), on: 'head', cell: 9 }, ear(order[1]),
      { name: 'crown', svg: mass([face[0]], WHITE, { dx: -7, dy: -6, over: band + spade, dusk: [0.6, 0.55, 0.65] }), deep: deepEgg([0, -100, 12], [32, 29, 34], v), on: 'head', cell: 9 }, ...hoodEye(EYE, order[0], v, k, s),
      { name: 'muzzle', svg: mass([face[1]], WHITE, { dx: -6, dy: -7, over: patch, dusk: [0.6, 0.55, 0.65] }), deep: deepEgg([0, -85, 58], [20, 21, 48], v), on: 'head', cell: 9 }, ...hoodEye(EYE, order[1], v, k, s),
      { name: 'nose', svg: mass([nose], COAL, { dx: -4, dy: -5 }) + nostril, deep: deepEgg([0, -65, 100], [15, 13, 13], v), on: 'head', cell: 9 },
    ];
  },
  play: {
    open: O, loop: LOOP, base: { lid: 0.2, one: 0, sway: 0, ears: 0, tug: 0 }, beats, lag: { one: 0.02, sway: 0.05, ears: 0.06, tug: 0 }, breaths: 3,
    faces: {
      calm: { xp: 'think', gaze: [0.35, -0.25], act: { mouth: 'smile' } }, there: { xp: 'happy', gaze: [0.3, 0] }, hint: { xp: 'happy', gaze: [0.55, 0.1], act: { mouth: 'part' } }, side: { xp: 'think', gaze: [-0.6, -0.2], act: { mouth: 'flat', lids: { l: [0.3, 0.3], r: [0.3, 0.3] } } }, us: { xp: 'happy', gaze: [0.95, 0], act: { mouth: 'part' } },
      wink: { xp: 'happy', gaze: [0.95, 0], act: { mouth: 'cheer', lids: { l: [0, 0], r: [0.72, 0.72], arch: 0.5, shut: true } } }, whoa: { xp: 'wow', gaze: [0.7, -0.7], act: { mouth: 'gasp' } }, help: { xp: 'wow', gaze: [-0.6, 0.5], act: { mouth: 'worry' } }, bite: { xp: 'happy', gaze: [0, 0], act: { mouth: 'grit', lids: { l: [0.86, 0.86], r: [0.86, 0.86], arch: -0.3, shut: true } } },
      still: { xp: 'wow', gaze: [0.3, 0.1], act: { mouth: 'flat' } }, look: { xp: 'wow', gaze: [0.1, -0.98], act: { mouth: 'oh' } }, caught: { xp: 'think', gaze: [0.95, 0.05], act: { mouth: 'side' } }, ahem: { xp: 'happy', gaze: [0, 0], act: { mouth: 'smile', lids: { l: [0.62, 0.62], r: [0.62, 0.62], arch: -0.32, shut: true } } },
    },
    mood: [[0, 'calm'], [T.self + 0.06, 'there'], [O - 0.23, 'there/half'], [O - 0.18, 'calm'], [T.glance + 0.03, 'there'], [T.show + 0.12, 'hint'], [T.one, 'hint/half'], [T.one + 0.09, 'side'], [T.wink - 0.34, 'us'], [T.wink, 'wink'], [T.wink + 0.3, 'us'], [T.back - 0.03, 'there/half'], [T.back + 0.05, 'there'], [T.drag + 0.04, 'whoa'], [T.over + 0.04, 'help'], [T.again + 0.04, 'whoa'], [T.stamp - 0.03, 'bite'], [T.freeze + 0.08, 'still'], [T.up + 0.03, 'look'], [T.hush - 0.05, 'still'], [T.hush + 0.1, 'caught'], [T.tug - 0.04, 'caught/half'], [T.tug, 'ahem'], [T.tug + 0.74, 'calm/half'], [T.tug + 0.79, 'calm']],
    hands: [[[0, 'fist'], [T.drag, 'open'], [T.hush + 0.08, 'fist']], [[0, 'fist'], [T.show + 0.1, 'flat'], [T.drag, 'open'], [T.hush + 0.1, 'fist']]],
    play({ t, C }) {
      // ---- they come in step, their feet staying where they are put
      if (t < T.stop + 0.2) {
        C.go = V * Math.max(0, T.stop - t); const on = 1 - soft((t - T.stop + 0.06) / 0.2), S = V * STEP * 0.56;
        for (const i of [0, 1] as const) { const u = (((t - T.stop) / STEP + (i ? 0.62 : 0.12)) % 1 + 1) % 1, w = (u - 0.56) / 0.44, x = u < 0.56 ? S * (u / 0.56 - 0.5) : S * (0.5 - soft(w)), lift = u < 0.56 ? 0 : Math.sin(Math.PI * w); C[`x${i}`] += on * (x + (i ? -15 : 17)); C[`y${i}`] -= on * 30 * lift; C[`heel${i}`] += on * (u < 0.4 ? 0 : u < 0.56 ? ((u - 0.4) / 0.16) * 24 : 24 * (1 - w) + 10 * lift); }
        const a = ((t - T.stop) / STEP) * 4 * Math.PI; C.py += on * 3.4 * Math.cos(a + 0.6); C.hp += on * 3 * Math.sin(a); C.roll += on * 2.4 * Math.cos(a / 2); C.a0 += on * 7 * Math.sin(a / 2); C.s1 += on * 3 * Math.cos(a / 2);
      }
      T.fold.forEach((h, i) => { const u = t - h; if (u > 0 && u < 0.4) C.press -= (0.05 + 0.05 * i) * Math.exp(-u * 12) * Math.sin(Math.min(1, u / 0.05) * Math.PI / 2); });
    },
    will(q) {
      const { t, C, K, now, beats } = q, w = (n: number, i: number) => 0.07 * Math.sin(((t - O) / LOOP) * 2 * Math.PI * n - i * 0.7), shake = t > T.stamp + 0.03 && t < T.freeze + 0.95 ? Math.exp(-(t - T.stamp) * 3.6) * Math.sin((t - T.stamp) * 44) : 0, pop = t > T.self && t < T.self + 0.8 ? Math.exp(-(t - T.self) * 5) * Math.sin((t - T.self) * 40) : 0;
      horns(q);
      for (const i of [0, 1] as const) for (let j = 1; j < 6; j++) K[`horn${i}`].bend[j] = [shake * 0.06 * (i ? 1 : -1) * (j > 1 ? 1 : 0.4) + pop * 0.05 * (i ? 1 : -1) + C.sway * 0.022, 0];
      for (let i = 1; i < 5; i++) K.tail.bend[i] = [w(4, i) * 1.4 + 0.16 * C.sway + Math.abs(shake) * 0.3 + 0.1 * Math.max(0, beats(O + 0.5, 1, 0.5)), 0];
      K.tie.bend[1] = [0.45 * C.tug, 0]; K.tie.bend[2] = [0.3 * C.tug, 0];
      const f = Math.max(0, beats(O + 0.25, 0.5, 0.26)) + Math.max(0, beats(T.tug + 0.9, 0.5, 0.26)), E = (i: 0 | 1, deg: number) => { const H = q.P.head, k = `ear${i}`; q.P[k] = mat(mul(H, turned(deg)), place(H, q.F.rests.head, q.F.own[k].at)); };
      E(0, C.ears * 16 + 14 * f + shake * 9); E(1, C.ears * -16 + shake * 9); void now;
    },
    own(q) {
      close(q);
      const { t, p } = q;
      // (two before him and two behind: the outer ones into the inner ones, all of them into him)
      const near = (h: number) => { const u = Math.min(1, Math.max(0, 1 - (h - t) / 0.15)); return u * u; }, left = 2 - near(T.fold[0]) - near(T.fold[1]);
      for (let i = 0; i < 4; i++) p[`echo${i + 1}`] = t < T.fold[1] ? ((i % 2 ? 1 : -1) * ROW * Math.min(1 + (i >> 1), left)) / 10 : 0;
      // (their one colour runs off him from the tips of the horns down)
      const run = (t - T.self - 0.1) / 0.34; p.flat = t < T.self + 0.44 ? 1 : 0; p.dye = run <= 0 ? -99 : mix(-28, 23, run * run * (3 - 2 * run));
      watch(q, [[0, 1], [T.self + 0.1, 2], [O - 0.18, 1], [T.show, 2], [T.one, 0], [T.wink - 0.34, 3], [T.drag, 2], [T.over, 0], [T.freeze, 2], [T.hush, 3], [T.tug, 1]], [O - 0.23, T.one + 0.05, T.stamp, T.hush - 0.05, T.tug + 0.05]);
    },
  },
  film: { bg: 'D3DE86', at: [0, -14], high: 580 },
};
