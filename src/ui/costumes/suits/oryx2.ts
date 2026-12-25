// The Arabian oryx, second look: a gentleman. A white tailcoat with long swallow tails turned back over their clay lining, dark
// slim legs in white spats, polished hooves, and on his head two horns as long as he is. The horns are heavy; he will never say so.
import { Egg, Lathe, View, curve, fill, inside, leaf, line, mass, oval, patched, poly, rope, shift, soften, tube, type P2, type P3, type Tone } from '../../costume3d';
import { GOLD as OLD_GOLD, headShade } from '../common';
import { mat, place, type Mat, type V3 } from '../../rig/skeleton';
import { HEAD, deepEgg, deepLathe, type Art, type Costume, type Kit, type Move, type Now, type Piece, type Pose } from '../kit/build';
import { D as RAD, add, flat, mix, mul, soft, turned as turn, type Stance, type SuitPose } from '../kit/frame';
import { Hood, brush, clothCuff, footAt, hoodEye, hoof, legTube, partly, watch, type EyeSpec } from '../kit/parts';
import { HANDS, type Shape } from '../kit/hand';
import { COSTUME_KIT } from '../../figure';
import { step } from '../kit/steps';
import { cuffLine, folds, inkArm, lit, stitches, turned } from '../kit/stuff';

const LINE = '#43203A';
const WHITE: Tone = { c: '#FFF7E9', sh: '#8E6E9E', op: 0.44, hi: '#FFFFFF', back: '#E6CFD8', ink: LINE }, SNOW: Tone = { ...WHITE, c: '#FFFCF4' };
/** The coat's cloth: one step deeper than the hood that lies on it. */
const WOOL: Tone = { ...WHITE, c: '#F2DFD6', sh: '#80608F', hi: '#FFF6EC' };
const CLAY: Tone = { c: '#E2703F', sh: '#6E1840', op: 0.52, hi: '#FFB083', back: '#C65A52', ink: '#4A1430' }, COAL: Tone = { c: '#4C2C44', sh: '#160A1C', op: 0.56, hi: '#8A6484', back: '#6E4A6C', ink: '#1C0C1E' };
const HORN: Tone = { c: '#5B3547', sh: '#1A0C1E', op: 0.58, hi: '#B58A8C', back: '#7E5668', ink: '#1C0C1E' }, HOOF: Tone = { c: '#3C2238', sh: '#120818', op: 0.6, hi: '#A084A0', back: '#64446A', ink: '#160A1A' }, GOLD: Tone = { ...OLD_GOLD, hi: '#FFE27A', sh: '#8A3A1E', op: 0.6, ink: '#5A2412' };
const INK = '#24111E', WARM: P3 = [0.72, 0.58, 0.72];

const TORSO = new Lathe([[48, 24, 22], [60, 33, 30, 0, 2], [80, 39, 38, 0, 6], [100, 37, 36, 0, 5], [118, 34, 33, 0, 2], [134, 35, 34], [148, 30, 28], [156, 22, 20], [160, 0, 0]]);
/** The coat: broad at the shoulders, close at the waist; under it the lathe its tails lie on, wide and far out behind. */
const COAT = new Lathe([[44, 27, 25], [52, 39, 33], [62, 47, 39, 0, 1], [78, 48.5, 44, 0, 4], [96, 43, 41, 0, 5], [112, 38.5, 37.5, 0, 2], [128, 46, 47, 0, -5], [150, 59, 66, 0, -20], [176, 70, 88, 0, -38], [208, 78, 106, 0, -56]]);
const SHELL = new Lathe([[-116, 0, 0, 0, -8], [-112, 18, 20, 0, -8], [-102, 36, 38, 0, -7], [-84, 50, 52, 0, -5], [-52, 62, 63, 0, -3], [-14, 67, 66, 0, -1], [24, 66, 62, 0, 1], [48, 59, 54, 0, 4], [64, 49, 45, 0, 5], [72, 38, 35, 0, 5], [76, 22, 19, 0, 5]]);
const HOOD = new Hood({ shell: SHELL, tone: WHITE, open: [53, 52, 5], rim: [59.5, 58.4, 4], rimTone: SNOW, lining: '#3A1826', well: '#7A4A56', dusk: WARM, sh: [-22, -9], deep: '#5A1E3A' });
/** Its head: long and slim, the nose straight, held high. */
const SKULL = new Egg([0, -112, 10], [30, 27, 31]), CHEEK = new Egg([0, -104, 26], [26, 24, 27], 20), NOSE = new Egg([0, -79, 111], [14.2, 12.4, 14.5], 22);
const BRIDGE = { pts: [[0, -112, 20], [0, -107, 43], [0, -98, 70], [0, -87, 95], [0, -80, 111]] as P3[], w: [26, 22.4, 17.4, 14.4, 13.2] };
/** A place on its long nose: how far along (0 the forehead, 1 the tip), how far round from the top. */
const onNose = (t: number, deg: number): P3 => { const m = BRIDGE.pts.length - 1, j = Math.min(m - 1, Math.floor(t * m)), u = t * m - j, a = BRIDGE.pts[j], b = BRIDGE.pts[j + 1], w = (BRIDGE.w[j] + (BRIDGE.w[j + 1] - BRIDGE.w[j]) * u) * 1.01, l = Math.hypot(b[1] - a[1], b[2] - a[2]), c = Math.cos(deg * RAD) * w, s = Math.sin(deg * RAD) * w; return [s, a[1] + (b[1] - a[1]) * u - ((b[2] - a[2]) / l) * c, a[2] + (b[2] - a[2]) * u + ((b[1] - a[1]) / l) * c]; };
const EYE: EyeSpec = { at: [23.5, -111, 27], r: 13.4, dir: [0.78, 0.04, 0.62], w: 11.4, h: 11.6, iris: '#B06428', ball: { ...COAL, ink: undefined, back: undefined }, lid: '#9A7690', lit: '#BD9BB0', ink: INK, slant: 0, on: 'crown' };

/** How he stands: his weight on the leg behind, the other out in front of him, his chest up; one hand at his lapel, the other on his hip, the coat pushed back. */
const STANCE: Stance<SuitPose> = { deg: -22, pose: {
  still: true, xp: 'happy', post: { hip: 13, chest: -11, hips: -0.14, shoulders: 0.15 },
  arms: [{ s: [-41, 76, 2], e: [-74, 111, 6], h: [-114, 92, 30] }, { s: [40, 77, 0], e: [97, 97, -18], h: [63, 126, -8], ang: 2.6, hand: 'hip' }],
  legs: [[[-15, 130, 0], [-29, 163, 20], [-46, 193, 40]], [[16, 130, 0], [18, 165, -5], [20, 200, -8]]], feet: [{ yaw: 10, heel: -16 }, { yaw: 34 }],
  head: { x: 2, turn: -10, tilt: 5, gaze: [0.2, -0.1] },
} };
const TAIL: P3[] = [[0, 138, -40], [18, 138, -84], [44, 142, -114], [68, 154, -132], [88, 174, -138], [106, 194, -128]];
/** A horn: up and a little back in one long bow. */
const HORNS: [P3[], P3[]] = [-1, 1].map((d): P3[] => [[d * 12, -120, 2], [d * 15, -146, -4], [d * 19, -174, -13], [d * 23, -202, -25], [d * 27, -230, -41], [d * 30, -254, -60]]) as [P3[], P3[]];
/** The hood's lower edge: one clean round. */
const LOCKS = 71;
const HORN_W = [12.4, 11.4, 9.8, 7.6, 4.8, 0.8];

/** Its picture: big rings round the lower two thirds, wider apart the higher up, then polished to the point. */
function hornArt(v: View, pts: P3[]): string {
  const P = soften(pts.map((p) => v.at(p)), 16), m = P.length - 1, W = P.map((_, i) => { const t = (i / m) * (HORN_W.length - 1), j = Math.min(HORN_W.length - 2, Math.floor(t)); return HORN_W[j] + (HORN_W[j + 1] - HORN_W[j]) * (t - j); });
  const bumps: string[] = [], under: string[] = [], gl: string[] = [];
  for (let i = 5, n = 0; i < m * 0.7; i += 6.6 + n * 0.5, n++) {
    const j = Math.round(i), [x, y] = P[j], [a, b] = P[j + 1], l = Math.hypot(a - x, b - y) || 1, tx = (a - x) / l, ty = (b - y) / l, w = W[j] * 1.06, at = (q: number, s: number): P2 => [x + tx * s - ty * q, y + ty * s + tx * q], arc = (s: number, q0 = -1, q1 = 1) => soften([0, 0.25, 0.5, 0.75, 1].map((u) => { const q = q0 + (q1 - q0) * u; return at(q * w, s - 3.4 * (1 - q * q)); }), 5);
    bumps.push(rope(arc(0), Array(21).fill(1.7))); under.push(line(poly(arc(-3.4), false), HORN.ink!, 1.5)); gl.push(line(poly(arc(0.8, -0.72, -0.2), false), '#F2CDBE', 1.9));
  }
  const far = soften(pts.map((p) => v.at(p)), 16).slice(Math.round(m * 0.74), Math.round(m * 0.93)).map(([x, y]): P2 => [x - 1.6, y]);
  return mass([rope(P, W), ...bumps], HORN, { dark: [rope(P.map(([x, y], i): P2 => [x + W[i] * 0.62, y + 1]), W.map((w) => w * 0.86))], hi: 2, marks: under.join('') + gl.join('') + fill(leaf(far, 3, true), '#FFE4D4', ' fill-opacity=".85"') });
}

/** How far round from the middle its front edges are at each height: the lapels closing on one button, then away to the hips. */
/** His hand on the turned-back edge of the coat: four fingers closed over it, each its own, the thumb along the cloth. */
const HOLD: Shape = { ...HANDS.fist, tilt: 0.1, F: [[10.6, 14.5, -0.05, 6.4], [1.6, 16.5, -0.02, 6.6], [-7.4, 15, 0, 6.3], [-15.2, 11.4, 0.04, 5.5]], from: 5, curl: 0.35, bend: 0.4, thin: 0.4, thumb: [[-10, 9], [-3, 20], [7, 25], [18, 22]], tw: [7.2, 6.2], over: true };
const V_NECK: P2[] = [[46, 30], [60, 26], [74, 20], [88, 11.5], [100, 4], [106, 0]];
/** The lower edge of the coat in front. */
const LOW = (th: number) => { const u = Math.min(1, Math.abs((((th + 540) % 360) - 180) / 40)); return 107 + 15 * u ** 1.2; };
/** A tail of the coat: down its front edge to the point, up along the slit behind. */
const EDGE: P2[] = [[20, 111], [27, 127], [36, 144], [47, 160], [59, 175], [73, 189], [89, 201], [104, 208]], SLIT: P2[] = [[126, 204], [142, 198], [163, 187], [170, 168], [175, 146], [178, 120]];
const TURNED: P2[] = [[29, 131], [48, 143], [67, 157], [84, 174], [96, 191], [104, 208]];

function coatArt(k: Kit, f: import('../common').Fig) {
  const v = k.F.view, B = turned(COAT, v, 0.34), pt = (d: number) => ([t, y]: P2) => v.at(COAT.pt(d * t, y, 1)), S = (P: P2[], n = 7) => soften(P, n), head = headShade(f, v, k.F.pose, 3, 13);
  const neck = COAT.patch([...S(V_NECK).map(([y, t]): P2 => [t, y]), ...S(V_NECK).map(([y, t]): P2 => [-t, y]).reverse()], v);
  const lapel = [-1, 1].map((d) => { const L = S([[30, 47], [26, 60], [20, 74], [11.5, 88], [2, 104]]), out = S([[2, 104], [22, 95], [40, 83]]), top: P2[] = [[41, 82], [56, 71], [44, 69]], up = S([[44, 69], [42, 58], [38, 47]]); return COAT.patch([...L, ...out, ...top, ...up].map(([t, y]): P2 => [d * t, y]), v); });
  // (the near tail lies on the lathe; of the far one its lining is seen, all of it behind his legs)
  const near = COAT.patch([...S(EDGE), ...S(SLIT)], v), back = COAT.patch([...S(EDGE.slice(1)), ...S(TURNED).reverse()], v), D = [...S(EDGE), ...S(SLIT)].map(pt(-1)), far = poly(D), wing = COAT.patch([...S(EDGE), ...S(SLIT)].map(([t, y]): P2 => [-t, y]), v), hem = COAT.patch([...S(EDGE.slice(1)), ...S(TURNED).reverse()].map(([t, y]): P2 => [-t, y]), v);
  const button = (t: number, y: number, r = 4.4) => { const [x, z] = v.at(COAT.pt(t, y, 1)), q = Math.max(0.4, COAT.face(t, y, v)); return mass([poly(oval(x, z, r * q, r, 26))], GOLD, { dx: -1.8, dy: -1.8 }); };
  const crease = COAT.fold([[86, 126], [100, 146], [116, 170]], v, 6);
  return {
    lining: mass([far], CLAY, { dx: -9, dy: -3, dark: [poly([[-60, 90], [70, 90], ...D.map(([x, y]): P2 => [x + 26, y - 24]).slice(0, 30)]) ], cast: [shift(near, -10, 2)], marks: folds([[pt(-1)([92, 150]), pt(-1)([106, 172]), pt(-1)([128, 194])]], CLAY.ink!, 2.4) }),
    wing: mass([wing], WOOL, { ...lit(B, 'cloth', WOOL), dark: [], cast: [], dusk: WARM }) + mass([hem], CLAY, { dx: -5, dy: -3 }),
    tail: mass([near], WOOL, { ...lit(B, 'cloth', WOOL), cast: [crease], dusk: WARM }) + mass([back], CLAY, { dx: -5, dy: -3, marks: stitches(COAT.line(S(TURNED).map(([t, y]): P2 => [t - 4, y + 1]), v), '#8E2F3C', 1.3) }) + button(93, 194, 3.8),
    body: mass([COAT.outline(v, 46, LOW)], WOOL, { ...lit(B, 'cloth', WOOL), cut: neck, cast: [head, curve([[-90, 40], [90, 40], [90, 96], [40, 104], [0, 106], [-40, 104], [-90, 96]], true)], dusk: WARM}) + lapel.map((d) => mass([d], SNOW, { ...lit(B, 'silk', SNOW, { k: 0.5 }), cast: [head] })).join('') + button(1, 106, 5.2),
  };
}

/** When things happen. Five flat cut-outs of him march in like a frieze; he stops, the others close up on him, clap, clap; out he comes. Then the show: from the side an oryx has one horn. A butterfly thinks so too and sits down on it. The oryx wants to see it, he wants to be looked at, and the horns are long, and heavy. */
/** The butterfly, drawn round its own middle: wings of two halves each, on bones of their own, so they can fold. */
const BLUE: Tone = { c: '#38A6F2', sh: '#173A9C', op: 0.4, hi: '#A9E4FF', ink: '#1C2358', inkW: 1.5 };
function butterfly(): Piece[] {
  const wing = (d: number) => { const Q = (P: P2[]) => P.map(([x, y]): P2 => [d * x, y]), up = curve(Q([[1, -1], [6, -15], [17, -22], [24, -18], [22, -7], [12, 1], [1, 2]]), true), low = curve(Q([[1, 1], [11, 1], [18, 6], [16, 15], [9, 17], [3, 10]]), true); return mass([low], BLUE, { dx: -2, dy: -2 }) + mass([up], BLUE, { dx: -2.4, dy: -2, inner: fill(poly(oval(d * 18.6, -14.6, 2.6, 3.2, 20, d * 24)), '#FFFFFF') + fill(poly(oval(d * 13.4, -5.6, 2, 2.3, 18)), '#FFFFFF', ' fill-opacity=".8"') }); };
  const body = line(poly(soften([[0, -9], [-3, -17], [-8, -21]], 6), false), BLUE.ink!, 1.5) + line(poly(soften([[0, -9], [3, -17], [8, -21]], 6), false), BLUE.ink!, 1.5) + fill(poly(oval(0, 1, 2.6, 11, 30)), BLUE.ink!) + fill(poly(oval(0, -9.4, 3.4, 3.4, 24)), BLUE.ink!);
  const when = { by: 'flat', is: 0 };
  return [{ name: 'wing0', svg: wing(-1), on: 'fly0', cell: 40, placed: true, when }, { name: 'wing1', svg: wing(1), on: 'fly1', cell: 40, placed: true, when }, { name: 'fly', svg: body, on: 'fly', cell: 40, placed: true, when }];
}

const O = 2.6, LOOP = 8.4, V = 350, STEP = 0.36, ROW = 100;
const T = { stop: 1.3, fold: [1.5, 1.64], self: 1.68, hint: O + 0.55, one: O + 1.3, sits: O + 1.86, wink: O + 1.94, sees: O + 2.2, back: O + 2.52, drag: O + 2.74, over: O + 3.2, again: O + 3.66, grab: O + 4.14, nose: O + 4.86, look: O + 4.92, let0: O + 5.36, let1: O + 5.82, off: O + 6.4, hush: O + 6.56, sweep: O + 7.2 };
/** Where the butterfly is, from when on, and how long it takes to get there: a place in the picture, the tip of his horns, the oryx's nose. */
const FLIGHT: [number, P2 | 'horn' | 'nose', number][] = [[0, [420, -330], 0.01], [T.one - 0.36, [140, -296], 0.62], [T.sits - 0.36, 'horn', 0.36], [T.back + 0.02, [150, -236], 0.24], [T.drag + 0.02, [214, -190], 0.3], [T.over - 0.2, [0, -300], 0.2], [T.over, [-212, -196], 0.26], [T.again - 0.22, [-20, -306], 0.22], [T.again, [226, -170], 0.26], [T.grab + 0.1, [150, -230], 0.4], [T.nose - 0.36, 'nose', 0.36], [T.off, [-190, -250], 0.36], [T.off + 0.36, [-440, -350], 0.6]];
const SITS: [number, number][] = [[T.sits, T.back + 0.02], [T.nose, T.off]];
/** How his arms are when he stands still. */
const RESTING = { a0: 110.2, u0: 48, b0: 209.5, f0: 46.8, a1: 16.8, u1: 69.3, b1: 157.6, f1: 11.3 };
/** From the side, one horn before the other. */
const SIDE: Pose = { hy: -40, twist: -15, one: 1, hp: 4, hr: 2, bend: -2 }, FRONT = (): Pose => ({ hy: 0, twist: 0, one: 0, hr: 0 });
/** The horns go first, his head after them, his back, his hips: they pull, he follows. */
const PULLED = { hr: 0.03, bend2: 0.05, bend: 0.07, roll: 0.08, px: 0.1, a0: 0.05, a1: 0.05, b0: 0.1, b1: 0.1 };
const beats: Move[] = [
  { at: 0.001, in: 0.001, to: { ...SIDE, tall: 1.03, ears: 0.6 } },
  // ---- they squeeze him as they arrive, and out he pops
  { at: T.stop - 0.03, in: 0.12, feel: 'pop', to: { press: 0.05, bend: 2, hp: -2 } }, { at: T.stop + 0.12, in: 0.12, to: { press: 0.02, bend: 0 } },
  { at: T.self - 0.02, in: 0.08, to: { press: 0.12, hh: 5, s0: 5, s1: 5 } },
  { at: T.self + 0.06, in: 0.12, feel: 'pop', to: { ...FRONT(), press: -0.07, hh: -6, hp: 11, s0: -5, s1: -4, tall: 1.07, up: 16, ears: 1, bend: -5, a0: 196, u0: 54, b0: 232, f0: 50, a1: -18, u1: 54, b1: -52, f1: 50, heel0: 10, heel1: 6, lid: 0, pin1: 0 } },
  { at: T.self + 0.3, in: 0.1, feel: 'soft', to: { up: 0, press: 0.09, hh: 3, hp: -3, tall: 0.97, py: 6, heel0: 0, heel1: 0, s0: 2, s1: 2, bend: 3 } }, { at: T.self + 0.46, in: 0.26, feel: 'pop', lag: { b0: 0.06, b1: 0.05 }, to: 'rest' },
  // ---- "watch": onto his front foot, close to us, one finger up; the oryx looks down at him
  { at: T.hint - 0.08, in: 0.12, feel: 'soft', to: { press: 0.04, py: 4, hp: -5, bend: 3 } },
  { at: T.hint + 0.08, in: 0.2, feel: 'pop', lag: { b1: 0.05, w1: 0.09, b0: 0.04 }, to: { px: -24, py: 4, roll: -7, bend: 6, bend2: 4, press: 0, hy: 14, hr: -7, hp: -3, twist: 8, x1: 4, y1: -6, heel1: 38, a0: 128, u0: 48, b0: 192, f0: 44, w0: 0, a1: 34, u1: 50, b1: 278, f1: 48, w1: 0, s1: -4, pin1: 0 } },
  { at: T.hint + 0.3, in: 0.2, feel: 'soft', to: { cn: -12, ct: -6, lid: 0.14 } }, { at: T.hint + 0.4, in: 0.1, feel: 'pop', to: { b1: 268, hp: 2 } },
  // ---- from the side: feet together, chin up, very still; the horns close like a pair of scissors, and the oryx knows it
  ...step(1, T.one - 0.06, -14, { in: 0.2, lift: 16 }), ...step(0, T.one + 0.06, 24, { in: 0.2, lift: 18 }), { at: T.one - 0.1, in: 0.1, to: { bend: 8, hp: -8, press: 0.04, cn: 0, ct: 0 } },
  { at: T.one, in: 0.17, feel: 'pop', lag: { one: 0.05, b1: 0.06, w1: 0.1 }, to: { ...SIDE, px: 4, py: -4, roll: 0, twist: -12, hp: 7, hr: 4, bend: -5, bend2: -3, press: -0.02, tall: 1.09, a0: 158, u0: 52, b0: 206, f0: 48, w0: -14, a1: RESTING.a1, u1: RESTING.u1, b1: RESTING.b1, f1: RESTING.f1, pin1: 1, s0: -3, s1: -5 } },
  { at: T.one + 0.16, in: 0.3, feel: 'soft', to: { ct: 10, lid: 1, ears: -0.5 } }, { at: T.wink - 0.1, in: 0.4, feel: 'drift', to: { hp: 9, b0: 211 } },
  // ---- something sat down on them. One eye opens, both ears go up: a butterfly!
  { at: T.sits, in: 0.1, feel: 'soft', to: { sway: -0.5 } }, { at: T.sits + 0.1, in: 0.2, feel: 'soft', to: { sway: 0 } }, { at: T.sees, in: 0.12, feel: 'pop', to: { lid: 0, ears: 1, ct: 17 } },
  // ---- the oryx turns round to it and takes him along; it flies up, the horns come after
  { at: T.back - 0.02, in: 0.14, feel: 'soft', to: { hy: -24, twist: -18, bend: 2, press: 0.06, hp: 0, py: 6, tall: 1, s0: 0, s1: 0, cn: 6, ct: 6 } },
  { at: T.back + 0.12, in: 0.14, feel: 'pop', to: { ...FRONT(), hy: 14, twist: 16, bend: -3, bend2: 0, press: -0.03, hr: 6, hp: 4, px: 8, py: 0, sway: 1.2, ct: 8, a0: 186, b0: 216, w0: 0, a1: -14, u1: 54, b1: -30, f1: 48, w1: 0, pin1: 0 } },
  // ---- over there! His head goes, his back goes, his hips go, and he has to run after them: to the right; to the left; and right again, almost over
  { at: T.drag - 0.08, in: 0.12, feel: 'soft', to: { sway: 2.4, ct: 15, cn: 8 } }, ...step(1, T.drag + 0.06, 32, { in: 0.22, lift: 20 }),
  { at: T.drag, in: 0.26, feel: 'soft', lag: PULLED, to: { px: 42, py: 7, roll: 16, bend: 9, bend2: 7, hr: 14, hy: 8, hp: 0, x0: 34, y0: -46, heel0: 12, a0: 196, u0: 54, b0: 224, f0: 50, w0: 0, a1: -4, u1: 54, b1: 28, f1: 48, tall: 1 } },
  { at: T.over - 0.1, in: 0.12, feel: 'soft', to: { sway: -2.6, ct: -15 } }, { at: T.over + 0.03, in: 0.18, feel: 'soft', to: { x0: -14, y0: 0, heel0: 16 } },
  { at: T.over, in: 0.24, feel: 'soft', lag: PULLED, to: { px: -46, py: 8, roll: -17, bend: -9, bend2: -8, hr: -15, hy: -6, x1: 6, y1: -44, heel1: 26, a0: 176, b0: 146, a1: -48, b1: -74 } },
  { at: T.again - 0.1, in: 0.12, feel: 'soft', to: { sway: 3, ct: 17, cn: 12 } }, { at: T.again + 0.02, in: 0.18, feel: 'soft', to: { x1: 34, y1: 0, heel1: 0 } },
  { at: T.again, in: 0.24, feel: 'soft', lag: PULLED, to: { px: 46, py: 3, roll: 21, bend: 10, bend2: 9, hr: 16, hy: 10, x0: 20, y0: -58, heel0: 4, a0: 226, u0: 54, b0: 250, a1: 14, b1: -22 } },
  // ---- enough! Both feet down wide, both hands on his head; everything on him that is long goes on without him
  ...step(1, T.grab - 0.08, 20, { in: 0.13, lift: 6 }), { at: T.grab - 0.04, in: 0.12, feel: 'soft', to: { x0: -14, y0: 0, heel0: 16 } },
  { at: T.grab, in: 0.12, feel: 'snap', to: { px: -4, py: 25, roll: -2, bend: 3, bend2: 0, tall: 0.9, press: 0.07, hr: 0, hy: 0, hp: -6, hh: 8, twist: 0, s0: -7, s1: -7, a0: 214, u0: 53, b0: 281, f0: 48, w0: 14, a1: -12, u1: 52, b1: -113, f1: 50, w1: 0, sway: 0, ct: 0, cn: -4, ears: -1, lid: 1 } },
  { at: T.grab + 0.2, in: 0.22, feel: 'soft', to: { press: 0.02, py: 21, hh: 5, tall: 0.92, hp: -3 } }, { at: T.grab + 0.42, in: 0.14, feel: 'soft', to: { lid: 0.1, ears: 0 } },
  // ---- and there it sits, on the oryx's own nose. Nobody breathes
  { at: T.nose, in: 0.1, feel: 'pop', to: { lid: 0, ears: 1, cn: -7 } }, { at: T.look + 0.04, in: 0.22, feel: 'soft', to: { hp: 8, hy: 5, py: 18, bend: -2 } },
  // ---- one hand off, slowly; the other; he comes up on his toes: stay
  { at: T.let0, in: 0.32, feel: 'soft', lag: { b0: 0.06, w0: 0.1 }, to: { a0: 168, u0: 54, b0: 214, f0: 48, px: 12, roll: 5, py: 10, tall: 0.98, hr: -6, hh: 0, s0: 0, bend2: 3 } },
  ...step(0, T.let1 - 0.04, 8, { in: 0.28, lift: 12 }), { at: T.let1, in: 0.32, feel: 'soft', lag: { b1: 0.06, w1: 0.1 }, to: { a0: 178, b0: 196, a1: 8, u1: 54, b1: -22, f1: 48, px: 0, roll: 0, py: -5, tall: 1.05, press: -0.02, hr: 0, hp: 5, hy: 0, s1: 0, bend: 0, bend2: 0, heel1: 18 } }, { at: T.let1 + 0.26, in: 0.2, feel: 'soft', to: { heel0: 34 } },
  // ---- off it goes; the oryx looks after it. He is down on his heels at once: nobody saw anything. A cough, a tug at the cravat
  { at: T.off + 0.06, in: 0.26, feel: 'soft', to: { cn: 13, ct: -9 } },
  { at: T.hush, in: 0.16, feel: 'pop', lag: { b0: 0.03, hy: 0.1 }, to: { a0: 160, u0: 46, b0: 322, f0: 44, a1: RESTING.a1, u1: RESTING.u1, b1: RESTING.b1, f1: RESTING.f1, pin1: 1, px: 14, py: 2, roll: 4, tall: 1, press: 0.02, x0: 0, heel0: 16, heel1: 0, hp: 4, hy: -4, hr: 4, bend: -3 } },
  { at: T.hush + 0.24, in: 0.1, feel: 'pop', to: { b0: 332, a0: 156, s0: -4, hp: 7, tall: 1.03, tug: 1 } }, { at: T.hush + 0.42, in: 0.12, feel: 'soft', to: { b0: 324, a0: 162, s0: 1, tug: 0, tall: 1, hp: 3 } }, { at: T.off + 0.7, in: 0.3, feel: 'soft', to: { ears: -0.9, cn: 3, lid: 0.45 } },
  // ---- and with a sweep of his arm he is where he began
  { at: T.sweep - 0.1, in: 0.12, feel: 'soft', to: { b0: 318, f0: 26, press: 0.04, py: 5, bend: 4, hy: 2 } }, ...step(1, T.sweep - 0.02, 0, { in: 0.2, lift: 9 }),
  { at: T.sweep + 0.04, in: 0.26, feel: 'pop', lag: { b0: 0.05, w0: 0.1, f0: 0.03, cn: 0.2, ct: 0.2, lid: 0.3, ears: 0.3 }, to: 'rest' },
];
/** The horns' own bones: on the oryx's head as they stand, and `one` before the other (seen from where the head is turned to, and how far it nods). */
function horns(q: Now) {
  const { C, P, F } = q, H = P.crown, one = C.one, deg = ((F.stance.deg + (F.pose.head?.turn ?? 0) + C.hy) * Math.PI) / 180, X = (p: P3) => p[0] * Math.cos(deg) + p[2] * Math.sin(deg), L = HORNS.map((p) => ({ x: X(p[0]), a: Math.atan2(X(p[5]) - X(p[0]), p[0][1] - p[5][1]) })), mx = (L[0].x + L[1].x) / 2, ma = (L[0].a + L[1].a) / 2;
  ([0, 1] as const).forEach((i) => { const k = `root${i}`, at = place(H, F.rests.crown, F.own[k].at); P[k] = mat(mul(H, turn((((ma - L[i].a) * 180) / Math.PI) * one + C.sway * 1.6)), add(at, [(mx - L[i].x) * one, 0, 0])); });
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

export const oryx2: Costume = {
  id: 'oryx2', who: { body: 0, skin: 3, hair: 1, head: 0, beard: 1 }, stance: STANCE, heads: [-34, 0], swaps: [-19], flat: ['#43293A', '#E0784A', '#E0784A', '#FFF8EC', '#FFF8EC'],
  chains(F) {
    const B = (...p: P3[]) => F.body(...p).map(flat), H = (...p: P3[]) => F.inHead(...p).map(flat);
    return {
      tail: { on: 'pelvis', s: { pts: B(...TAIL), firm: [22, 12], keep: 0.5, most: 0.5 } },
      flap0: { on: 'pelvis', s: { pts: B([-20, 118, -10], [-34, 150, -30], [-40, 178, -46], [-42, 206, -60]), firm: [22, 12], keep: 0.45, most: 0.4, turn: 0.35 } }, flap1: { on: 'pelvis', s: { pts: B([40, 118, -6], [50, 150, -22], [54, 178, -40], [52, 206, -58]), firm: [22, 12], keep: 0.45, most: 0.4, turn: 0.35 } },
      tie: { on: 'chest', s: { pts: B([3, 78, 50], [4, 92, 55], [4, 106, 54], [3, 118, 50]), firm: [30, 14], keep: 0.35, most: 0.7 } },
      horn0: { on: 'root0', s: { pts: H(...HORNS[0]), firm: [90, 70], keep: 0.45, most: 0.075 } }, horn1: { on: 'root1', s: { pts: H(...HORNS[1]), firm: [90, 70], keep: 0.45, most: 0.075 } },
    };
  },
  own: (F) => { const [e0, e1, r0, r1] = F.inHead([-28, -112, -2], [28, -112, -2], HORNS[0][0], HORNS[1][0]).map(flat); return { ...Object.fromEntries(['fly', 'fly0', 'fly1'].map((id) => [id, { on: 'world', at: [0, 0, 0] as V3 }])), crown: { on: 'head', at: flat(F.inHead([0, -98, -4])[0]) as V3 }, root0: { on: 'head', at: r0 as V3 }, root1: { on: 'head', at: r1 as V3 }, ear0: { on: 'head', at: e0 as V3 }, ear1: { on: 'head', at: e1 as V3 } }; },
  body(f, F, k) {
    const v = F.view, L = legTube([19, 17.6, 14.2, 11.8, 10.8]), legs = F.pose.legs, near = F.near, far = F.far, torso = TORSO.outline(v), C = coatArt(k, f), H = ([0, 1] as const).map((i) => hoof(k, i, HOOF, '#8A6A8C', { long: 1.3, split: '#120818', shine: true, round: true })), trunk = (p: V3) => F.trunk(p[1]), B = turned(TORSO, v, 0.36), head = headShade(f, v, F.pose, 3, 14);
    const leg = (i: 0 | 1): Piece[] => {
      const T = turned({ pts: L.pts(legs[i]), w: L.w }, v, i === far ? 0.5 : 0.34), [, kn, an] = legs[i].map((p) => v.at(p)), q = Math.sign(kn[0] - an[0] || 1), crease = folds([[[kn[0] - q * 14, kn[1] + 2], [kn[0] - q * 5, kn[1] + 4], [kn[0] + q * 5, kn[1]]], [[kn[0] - q * 13, kn[1] + 7], [kn[0] - q * 6, kn[1] + 10]]], COAL.ink!, 2.2);
      // (the spat: close round the ankle, a tongue over the hoof, three buttons down its outer side)
      const P = (deg: number, y: number, out = 1): P2 => { const p = H[i].at(deg - v.deg, y), c = H[i].at(-v.deg - 90, y), e = H[i].at(-v.deg + 90, y), m = (c[0] + e[0]) / 2; return [m + (p[0] - m) * out, p[1]]; }, yaw = (i ? 1 : -1) * F.pose.feet![i].yaw, toe = yaw + v.deg, hem = (d: number) => 196 + 9 * Math.exp(-(((d - toe) / 30) ** 2));
      const spat = poly([...soften([P(-90, 172, 0.98), P(-90, 184, 1.02), P(-90, hem(-90), 1.1)], 6), ...Array.from({ length: 41 }, (_, j) => P(-90 + j * 4.5, hem(-90 + j * 4.5), 1.1)), ...soften([P(90, hem(90), 1.1), P(90, 184, 1), P(90, 174, 0.93)], 6), ...Array.from({ length: 21 }, (_, j) => P(90 - j * 9, 172 + 2 * Math.sin((90 - j * 9) * RAD), 0.955 - 0.025 * Math.sin((90 - j * 9) * RAD)))]);
      const side = i ? 20 : 50, row = [178, 186, 194].map((y) => { const [x, z] = P(side, y, 1.04); return mass([poly(oval(x, z, 2, 2.2, 18))], GOLD, { dx: -0.8, dy: -0.8 }); }).join(''), slit = line(poly(soften([P(side - 15, 174), P(side - 14, 184, 1.03), P(side - 15, hem(side - 15), 1.08)], 6), false), LINE, 1.4);
      return [k.foot(i, H[i].foot), { name: `leg${i}`, svg: mass([tube(L.pts(legs[i]), L.w, v, 9)], COAL, { ...lit(T, 'cloth', COAL), cast: i === far ? [tube(L.pts(legs[near]).map(([x, y, z]): P3 => [x - 5, y - 3, z]), L.w, v, 9)] : [], marks: crease }), deep: deepEgg([i ? 20 : -20, 168, 6], [24, 60, 30], v), on: (p) => F.leg(i, p[0], p[1]), cell: 4.5 }, { name: `spat${i}`, svg: mass([spat], SNOW, { dx: -7, dy: -2, marks: slit }) + row, on: `cuff${i}`, cell: 12 }];
    };
    const [skinC, skinS] = COSTUME_KIT.skin[f.skin], tone: Tone = { c: skinC, sh: skinS, op: 0.95, ink: '#7E3A2C', inkW: 1.5 };
    const W3: [number, number, number] = [19.5, 16.6, 13.4], cuff = (i: 0 | 1, name?: string) => clothCuff(k, i, { tone: COAL, trim: CLAY.c, w: [15.8, 19], long: 16, back: 11, name });
    const sleeve = (i: 0 | 1, o: { name?: string; from?: number; when?: Art['when'] } = {}): Piece[] => [...inkArm(k, i, W3, WOOL, { ...o, name: `${o.name ?? 'arm'}ink${i}` }), k.arm(i, W3, WOOL, { ...o, band: [2.6, 12] }), ...cuffLine(k, i, 11, WOOL, { name: `${o.name ?? ''}end${i}`, when: o.when })];
    // (the cravat: a full knot under his chin, two falls under it, a gold pin)
    const c0 = v.at([3, 83, 51]), fold2 = (P: P3[], w: number, cast?: string[]) => { const S = soften(P.map((p) => v.at(p)), 9), m = S.length - 1; return mass([rope(S, S.map((_, i) => w * (0.5 + 0.5 * Math.min(1, (i / m) * 1.6)) * (i === m ? 0.72 : 1)))], CLAY, { dx: -4, dy: -3, cast, marks: folds([[S[2], S[Math.round(m * 0.45)], S[Math.round(m * 0.8)]]], CLAY.ink!, 2.2) }); };
    const knot = curve([[c0[0] - 17, c0[1] - 9], [c0[0] - 3, c0[1] - 12], [c0[0] + 17, c0[1] - 9], [c0[0] + 19, c0[1] + 3], [c0[0] + 6, c0[1] + 11], [c0[0] - 9, c0[1] + 10], [c0[0] - 19, c0[1] + 2]], true), pin = mass([poly(oval(c0[0] - 2, c0[1] + 1, 5, 5.6, 26))], GOLD, { dx: -1.8, dy: -1.8, inner: fill(poly(oval(c0[0] - 3.4, c0[1] - 1, 1.8, 1.4, 16)), '#FFF9DC') });
    const vest = [0, 1].map((j) => { const p = v.at(TORSO.pt(0, 96 + j * 12, 1)); return mass([poly(oval(p[0], p[1], 2.6, 2.8, 20))], GOLD, { dx: -1, dy: -1 }); }).join('');
    const brushed = TAIL.slice(3), tuft = ((P) => mass([brush(v, TAIL.slice(2), 15)], COAL, { dx: -5, dy: -3, marks: folds([[P[0], P[1], P[2]]], COAL.ink!, 2.2) }))(brushed.map((p) => v.at(p)));
    return [
      ...k.floor(), { name: 'tail', svg: mass([tube(TAIL.slice(0, 4), [8.4, 7.6, 6.8, 5.6], v)], WHITE, { dx: -3, dy: -2.4 }) + tuft, on: (p) => F.onChain('tail', p), cell: 7 },
      { name: 'lining', svg: C.lining, deep: deepLathe(COAT, v, 0.84), on: partly(k, 'flap0', trunk, 118, 168), cell: 7, when: { by: 'flat', is: 0 } },
      { name: 'hips', svg: mass([torso], COAL, { ...lit(B, 'cloth', COAL), cast: [head] }) + vest, deep: deepLathe(TORSO, v), on: trunk, morph: [k.breath()], cell: 7 },
      ...leg(far), ...leg(near),
      { name: 'flap', svg: C.tail, deep: deepLathe(COAT, v, 0.84), on: partly(k, 'flap1', trunk, 118, 168), cell: 7 },
      { name: 'coat', svg: C.body, deep: deepLathe(COAT, v, 0.84), on: trunk, morph: [k.breath()], cell: 7 },
      k.hang('tie', fold2([[5, 87, 50], [12, 98, 53], [15, 108, 51]], 8.4) + fold2([[0, 87, 52], [-3, 101, 56], [-3, 115, 54]], 10), { cell: 8 }), { name: 'knot', svg: mass([knot], CLAY, { dx: -6, dy: -4, cast: [head], marks: folds([[[c0[0] + 15, c0[1] - 6], [c0[0] + 7, c0[1] - 2], [c0[0] + 3, c0[1] + 1]], [[c0[0] - 16, c0[1] - 6], [c0[0] - 9, c0[1] - 3], [c0[0] - 6, c0[1]]]], CLAY.ink!, 2.4) }) + pin, on: trunk, cell: 12 },
      ...sleeve(far), ...sleeve(near), HEAD, ...k.hand(near, { k: 1, shapes: { hold: HOLD }, tone }), cuff(near), ...k.hand(far, { k: 0.96, tone }), cuff(far), ...butterfly(),
    ];
  },
  head(f, v, k, s) {
    const at = v.at.bind(v), z = (p: P3) => v.z(p), skull = [SKULL, CHEEK].map((e) => e.outline(v)), muz = tube(BRIDGE.pts, BRIDGE.w, v, 9), nose = NOSE.outline(v), order = z([-10, 0, 0]) > z([10, 0, 0]) ? [1, 0] as const : [0, 1] as const;
    const horn = (i: 0 | 1): Art => k.hang(`horn${i}`, hornArt(v, HORNS[i]), { cell: 8, box: [-140, -280, 280, 200], deep: (_, y) => { const [a, b] = [z(HORNS[i][0]), z(HORNS[i][5])]; return mix(a, b, Math.min(1, Math.max(0, (HORNS[i][0][1] - y) / 144))); } });
    // (long leaves, held out to the sides, dark at the tip)
    const ear = (i: number): Art => { const d = i ? 1 : -1, P = soften(([[d * 24, -110, 0], [d * 42, -120, 0], [d * 62, -124, -3], [d * 84, -120, -8]] as P3[]).map(at), 9), m = P.length - 1, W = P.map((_, j) => { const t = j / m; return Math.max(0.4, 13.4 * Math.sin(Math.min(1, 0.3 + t * 1.5) * Math.PI / 2) * (1 - t ** 2.4)); }), q = rope(P, W), inn = rope(P.map(([x, y]): P2 => [x, y + 2.6]).slice(3, m - 4), W.slice(3, m - 4).map((w) => w * 0.56)), tip = rope(P.slice(Math.round(m * 0.72)), W.slice(Math.round(m * 0.72)).map((w) => w * 1.2)); return { name: `ear${i}`, svg: mass([q], WHITE, { dx: -3, dy: -4, inner: fill(tip, COAL.c) + mass([inn], { ...CLAY, ink: undefined, back: undefined }, { dx: 2, dy: 4 }) }), on: `ear${i}`, deep: () => z([d * 46, 0, 0]), cell: 9 }; };
    // (its face: a shield between the horns, a saddle on the nose, a stripe from each horn through the eye down to the jaw)
    const mark = (P: P2[]) => fill(poly(soften([...P, ...P.slice(1, -1).reverse().map(([t, d]): P2 => [t, -d]), P[0]], 7).map(([t, d]) => at(onNose(Math.max(0, t), d)))), COAL.c), saddle = mark([[0.4, 0], [0.46, 26], [0.6, 48], [0.74, 58], [0.84, 40], [0.8, 0]]);
    const spade = fill(SKULL.decal([0, -0.5, 0.86], soften([[0, 23], [-7, 10], [-15, -6], [-17, -20], [-9, -30], [9, -30], [17, -20], [15, -6], [7, 10], [0, 23]], 7), v), COAL.c), band = [-1, 1].map((d) => fill(CHEEK.decal([d * 0.78, 0.1, 0.62], soften([[-7, -36], [-12, -16], [-11, 4], [-3, 24], [7, 34], [13, 18], [13, -6], [8, -26], [3, -36]].map(([x, y]): P2 => [d * x, y]), 6), v), COAL.c)).join('');
    const nostril = [-1, 1].map((d) => fill(NOSE.decal([d * 0.44, 0.24, 0.86], oval(0, 0, 2.3, 3.3, 24, d * 32), v), INK)).join(''), pad = fill(NOSE.decal([0, 0.3, 0.95], soften([[-12, -5], [-6, -9.5], [6, -9.5], [12, -5], [8, 3], [0, 9], [-8, 3], [-12, -5]], 7), v), COAL.c), lip = line(NOSE.line([0, 0.72, 0.69], soften([[-13, -3], [-7, 1], [0, -1], [7, 1], [13, -3]], 6), v), INK, 2);
    // (the stripe goes on down the hood on both sides of his own face, and ends in a point under his jaw)
    const about = (y: number, x: number) => (Math.asin(Math.max(-1, Math.min(1, x / SHELL.at(y).a))) * 180) / Math.PI, IN: P2[] = [[-108, 14], [-92, 30], [-72, 42], [-50, 47], [-26, 55.5], [4, 60], [30, 54], [46, 44]], OUT: P2[] = [[60, 30], [46, 50], [26, 63], [0, 66.6], [-26, 65.4], [-52, 60], [-74, 54], [-92, 45], [-108, 27]], cheek = [-1, 1].map((d) => SHELL.patch(soften([...IN, ...OUT, IN[0]].map(([y, x]): P2 => [d * about(y, x), y]), 6), v));
    const T = turned(SHELL, v, 0.36), M = turned(BRIDGE, v, 0.34), K = turned(CHEEK, v, 0.36), ruff = SHELL.outline(v, undefined, LOCKS), [well, own, hood] = HOOD.pieces(f, v, { outline: [ruff], cast: [shift(muz, 3, 13), shift(nose, 3, 15), shift(skull.join(''), 6, 9)], rimCast: [shift(nose, 3, 15), shift(muz, 3, 12)], paint: lit(T, 'coat', WHITE, { k: 0.6 }) });
    // (how far forward each place of its face is: along the nose as far as the nose is there, so that all of it turns as one)
    const N = Array.from({ length: 25 }, (_, j) => { const p = onNose(j / 24, 0), a = at(onNose(j / 24, 0)), b = at(onNose(j / 24, 180)); return { at: [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], z: z(p) }; }), egg = deepEgg([0, -108, 16], [30, 28, 36], v), face = (x: number, y: number) => { const m = N.reduce((q, n, j) => { const d = Math.hypot(x - n.at[0], y - n.at[1]); return d < q.d ? { d, j } : q; }, { d: 1e9, j: 0 }), u = Math.min(1, m.j / 8); return mix(egg(x, y), N[m.j].z, u); };
    const whole = mass([...skull, muz, nose], WHITE, { ...lit(M, 'coat', WHITE, { k: 0.5 }), dark: [M.dark, K.dark], over: band + spade + saddle + pad, dusk: [0.6, 0.55, 0.65] }) + nostril + lip, over = tube(BRIDGE.pts.slice(1).map(([x, y, q]): P3 => [x, y - 6, q]), BRIDGE.w.slice(1).map((w) => w * 0.8), v, 9);
    return [
      horn(order[0]), horn(order[1]), ear(order[0]), well, own, { ...(hood as Art), cell: 7.5 }, { name: 'cheeks', svg: mass(cheek, { ...COAL, ink: undefined }, { ...lit(T, 'coat', COAL, { k: 0.5 }), cut: HOOD.roll(v) }), deep: HOOD.deep(v), on: 'head', cell: 9 }, ear(order[1]),
      { name: 'crown', svg: whole, deep: face, on: 'crown', cell: 9 }, ...hoodEye(EYE, order[0], v, k, s),
      // (its nose once more, over the eye on the far side)
      { name: 'muzzle', svg: patched(over, whole), deep: face, on: 'crown', cell: 9 }, ...hoodEye(EYE, order[1], v, k, s),
    ];
  },
  play: {
    open: O, loop: LOOP, base: { lid: 0.28, py: -6, one: 0, sway: 0, ears: 0, tug: 0, cn: 0, ct: 0 }, beats, lag: { one: 0.02, sway: 0.03, ears: 0.06, tug: 0, cn: 0.03 }, breaths: 3,
    faces: {
      calm: { xp: 'happy', gaze: [0.45, -0.1], act: { mouth: 'smile' } }, march: { xp: 'think', gaze: [0.35, -0.25], act: { mouth: 'smile' } }, there: { xp: 'excited', gaze: [0.3, 0], act: { mouth: 'cheer' } }, hint: { xp: 'happy', gaze: [0.6, 0.1], act: { mouth: 'part' } },
      side: { xp: 'think', gaze: [-0.6, -0.2], act: { mouth: 'flat', lids: { l: [0.3, 0.3], r: [0.3, 0.3] } } }, us: { xp: 'happy', gaze: [0.95, 0], act: { mouth: 'part' } }, wink: { xp: 'happy', gaze: [0.95, 0], act: { mouth: 'cheer', lids: { l: [0, 0], r: [0.72, 0.72], arch: 0.5, shut: true } } },
      whoa: { xp: 'wow', gaze: [0.7, -0.8], act: { mouth: 'gasp' } }, help: { xp: 'wow', gaze: [-0.7, 0.5], act: { mouth: 'worry' } }, no: { xp: 'wow', gaze: [0.8, 0.3], act: { mouth: 'gasp' } }, bite: { xp: 'happy', gaze: [0, 0], act: { mouth: 'grit', lids: { l: [0.86, 0.86], r: [0.86, 0.86], arch: -0.3, shut: true } } },
      still: { xp: 'wow', gaze: [0.4, 0.1], act: { mouth: 'grit' } }, look: { xp: 'wow', gaze: [0.1, -0.98], act: { mouth: 'oh' } }, care: { xp: 'think', gaze: [0, -0.98], act: { mouth: 'pout' } }, caught: { xp: 'wow', gaze: [0.95, 0.05], act: { mouth: 'flat' } }, ahem: { xp: 'happy', gaze: [0, 0], act: { mouth: 'blow', lids: { l: [0.62, 0.62], r: [0.62, 0.62], arch: -0.32, shut: true } } },
      again: { xp: 'happy', gaze: [0.3, -0.98], act: { mouth: 'side' } },
    },
    mood: [[0, 'march'], [T.self + 0.05, 'there'], [O - 0.36, 'there/shut'], [O - 0.3, 'calm'], [T.hint, 'calm/shut'], [T.hint + 0.06, 'hint'], [T.one, 'hint/half'], [T.one + 0.08, 'side'], [T.wink - 0.22, 'us'], [T.wink, 'wink'], [T.wink + 0.28, 'us'], [T.back + 0.02, 'whoa'], [T.over + 0.05, 'help'], [T.again + 0.05, 'no'], [T.grab - 0.03, 'bite'], [T.grab + 0.54, 'still'], [T.look, 'still/shut'], [T.look + 0.05, 'look'], [T.let0 + 0.06, 'care'], [T.off + 0.02, 'care/shut'], [T.off + 0.08, 'caught'], [T.hush + 0.02, 'caught/half'], [T.hush + 0.07, 'ahem'], [T.sweep, 'ahem/half'], [T.sweep + 0.06, 'calm']],
    hands: [[[0, 'fist'], [T.self + 0.04, 'open'], [T.self + 0.5, 'flat'], [T.one, 'flat'], [T.back + 0.1, 'open'], [T.grab - 0.05, 'on'], [T.let0 + 0.06, 'open'], [T.hush, 'fist'], [T.sweep + 0.04, 'flat']], [[0, 'fist'], [T.self + 0.04, 'open'], [T.self + 0.48, 'hold'], [T.hint + 0.05, 'point'], [T.one - 0.02, 'hold'], [T.back + 0.08, 'open'], [T.grab - 0.05, 'on'], [T.let1 + 0.06, 'open'], [T.hush + 0.02, 'hold']]],
    play({ t, C }) {
      // ---- they come in step, their feet staying where they are put
      if (t < T.stop + 0.2) {
        C.go = V * Math.max(0, T.stop - t); const on = 1 - soft((t - T.stop + 0.06) / 0.2), S = V * STEP * 0.56;
        for (const i of [0, 1] as const) { const u = (((t - T.stop) / STEP + (i ? 0.62 : 0.12)) % 1 + 1) % 1, w = (u - 0.56) / 0.44, x = u < 0.56 ? S * (u / 0.56 - 0.5) : S * (0.5 - soft(w)), lift = u < 0.56 ? 0 : Math.sin(Math.PI * w); C[`x${i}`] += on * (x + (i ? -20 : 44)); C[`y${i}`] -= on * 30 * lift; C[`heel${i}`] += on * ((i ? 0 : 16) + (u < 0.4 ? 0 : u < 0.56 ? ((u - 0.4) / 0.16) * 24 : 24 * (1 - w) + 10 * lift)); }
        const a = ((t - T.stop) / STEP) * 4 * Math.PI; C.py += on * 3.4 * Math.cos(a + 0.6); C.hp += on * 3 * Math.sin(a); C.roll += on * 2.4 * Math.cos(a / 2); C.a0 += on * 7 * Math.sin(a / 2); C.s1 += on * 3 * Math.cos(a / 2);
      }
      T.fold.forEach((h, i) => { const u = t - h; if (u > 0 && u < 0.4) C.press -= (0.05 + 0.05 * i) * Math.exp(-u * 12) * Math.sin(Math.min(1, u / 0.05) * Math.PI / 2); });
      // ---- he holds on with all he has; then holds his breath
      const go = (n: number, h = 0) => Math.sin(((t * 2 * Math.PI) / LOOP) * n + h), held = soft((t - T.grab) / 0.06) * (1 - soft((t - T.grab - 0.1) / 0.6)); C.px += held * go(170) * 1.6; C.hr += held * go(170, 1) * 1.6; C.s0 += held * go(170, 2) * 1.4; C.s1 += held * go(170, 3) * 1.4;
      const care = soft((t - T.let0 - 0.1) / 0.2) * (1 - soft((t - T.off) / 0.1)); C.b0 += care * go(33) * 2.2; C.b1 += care * go(37, 1) * 2.2 * soft((t - T.let1) / 0.2); C.px += care * go(17) * 1.4;
    },
    will(q) {
      const { t, C, K, P, F, beats } = q, H = P.head, R = F.rests, w = (n: number, i: number) => 0.07 * Math.sin(((t - O) / LOOP) * 2 * Math.PI * n - i * 0.7), quiver = (at: number, k: number, d: number, f: number) => (t > at && t < at + 1.4 ? k * Math.exp(-(t - at) * d) * Math.sin((t - at) * f) : 0), shake = quiver(T.grab + 0.03, 1.2, 3.2, 46), pop = quiver(T.self, 1, 5, 40);
      // ---- the oryx: its head goes its own way on the hood, the horns and ears with it
      P.crown = mat(mul(H, turn(C.ct + shake * 2, 0, C.cn)), place(H, R.head, R.crown)); horns(q);
      for (const i of [0, 1] as const) for (let j = 1; j < 6; j++) K[`horn${i}`].bend[j] = [shake * 0.06 * (i ? 1 : -1) * (j > 1 ? 1 : 0.4) + pop * 0.05 * (i ? 1 : -1) + C.sway * 0.03, 0];
      for (let i = 1; i < 5; i++) K.tail.bend[i] = [w(4, i) * 1.4 + 0.1 * C.sway + Math.abs(shake) * 0.3 + 0.1 * Math.max(0, beats(O + 0.5, 1, 0.5)), 0];
      K.tie.bend[1] = [0.45 * C.tug, 0]; K.tie.bend[2] = [0.3 * C.tug, 0];
      const f = Math.max(0, beats(O + 0.2, 0.5, 0.26)) + Math.max(0, beats(T.hint + 0.34, 0.5, 0.26)), E = (i: 0 | 1, deg: number) => { const k = `ear${i}`; P[k] = mat(mul(P.crown, turn(deg)), place(P.crown, R.crown, F.own[k].at)); };
      E(0, C.ears * 16 + 14 * f + shake * 9); E(1, C.ears * -16 + shake * 9);
    },
    own(q) {
      close(q);
      const { t, p } = q;
      // (two before him and two behind: the outer ones into the inner ones, all of them into him)
      const near = (h: number) => { const u = Math.min(1, Math.max(0, 1 - (h - t) / 0.13)); return u * u; }, left = 2 - near(T.fold[0]) - near(T.fold[1]);
      for (let i = 0; i < 4; i++) p[`echo${i + 1}`] = t < T.fold[1] ? ((i % 2 ? 1 : -1) * ROW * Math.min(1 + (i >> 1), left)) / 10 : 0;
      // (their one colour runs off him from the tips of the horns down)
      const run = (t - T.self - 0.08) / 0.32; p.flat = t < T.self + 0.42 ? 1 : 0; p.dye = run <= 0 ? -99 : mix(-28, 23, run * run * (3 - 2 * run));
      watch(q, [[0, 1], [T.self + 0.1, 2], [O - 0.2, 1], [T.hint + 0.34, 0], [T.one, 1], [T.sees, 2], [T.drag - 0.1, 3], [T.over - 0.12, 0], [T.again - 0.12, 3], [T.grab + 0.3, 3], [T.nose - 0.2, 0], [T.sweep + 0.3, 1]], [O - 0.24, T.hint + 0.28, T.grab + 0.6, T.sweep + 0.2]);
      // ---- the butterfly: from place to place in arcs, down on a thing that moves, its wings beating in the air and slowly opening and closing where it sits
      const { P, K, F } = q, tip = K.horn1.m.length - 1, spots = { horn: place(K.horn1.m[tip] as unknown as Mat, K.horn1.s.pts[tip], K.horn1.s.pts[tip + 1]), nose: place(P.crown, F.rests.crown, F.inHead([0, -91, 113])[0]) }, spot = (w: P2 | 'horn' | 'nose'): V3 => (typeof w === 'string' ? add(spots[w], [0, -9, 0]) : [w[0], w[1], 0]);
      let at = spot(FLIGHT[0][1]), fly = at; for (const [from, to, d] of FLIGHT.slice(1)) { if (t < from) break; const u = soft((t - from) / d), g = spot(to); fly = [0, 1, 2].map((r) => at[r] + (g[r] - at[r]) * u) as V3; fly[1] -= 16 * Math.sin(Math.PI * u) * (typeof to === 'string' ? 1 : 0.4); at = g; if (u < 1) at = fly; }
      const sat = Math.max(0, ...SITS.map(([a, b]) => soft((t - a + 0.04) / 0.08) * (1 - soft((t - b) / 0.06)))), beat = Math.sin(t * 2 * Math.PI * 8.5), wide = mix(0.62 + 0.4 * beat, 0.55 + 0.42 * Math.sin(t * 2 * Math.PI * 1.1), sat), lean = 14 + (1 - sat) * 8 * Math.sin(t * 9), big = 1.12; fly = add(fly, [(1 - sat) * 7 * Math.sin(t * 7.3), (1 - sat) * (8 * Math.sin(t * 5.1) - 4 * beat), 0]);
      const R = turn(lean); P.fly = mat(mul(R, [big, 0, 0, 0, big, 0, 0, 0, 1]), fly); for (const [id, d] of [['fly0', 0.82], ['fly1', 1]] as const) P[id] = mat(mul(R, [Math.max(0.12, wide) * d * big, 0, 0, 0, big, 0, 0, 0, 1]), fly);
    },
  },
  film: { bg: 'D3DE86', at: [2, -40], high: 624 },
};

