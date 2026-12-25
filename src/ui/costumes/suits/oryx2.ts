// The Arabian oryx, second look: a gentleman. A white tailcoat with long swallow tails turned back over their clay lining, dark
// slim legs in white spats, polished hooves, and on his head two horns as long as he is. The horns are heavy; he will never say so.
import { Egg, Lathe, View, curve, fill, inside, leaf, line, mass, oval, patched, poly, rope, shift, soften, tube, type P2, type P3, type Tone } from '../../costume3d';
import { GOLD as OLD_GOLD, headShade } from '../common';
import { mat, place, type V3 } from '../../rig/skeleton';
import { HEAD, deepEgg, deepLathe, type Art, type Costume, type Kit, type Move, type Piece } from '../kit/build';
import { D as RAD, flat, mix, mul, soft, turned as turn, type Stance, type SuitPose } from '../kit/frame';
import { Hood, brush, clothCuff, footAt, hoodEye, hoof, legTube, partly, watch, type EyeSpec } from '../kit/parts';
import { cuffLine, folds, inkArm, lit, stitches, turned } from '../kit/stuff';

const LINE = '#43203A';
const WHITE: Tone = { c: '#FFF7E9', sh: '#8E6E9E', op: 0.44, hi: '#FFFFFF', back: '#E6CFD8', ink: LINE }, SNOW: Tone = { ...WHITE, c: '#FFFCF4' };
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
const EYE: EyeSpec = { at: [23.5, -111, 27], r: 13.4, dir: [0.78, 0.04, 0.62], w: 11.4, h: 11.6, iris: '#B06428', ball: { ...COAL, ink: undefined, back: undefined }, lid: '#5C3A54', lit: '#7C5674', ink: INK, slant: 0 };

/** How he stands: his weight on the leg behind, the other out in front of him, his chest up; one hand at his lapel, the other on his hip, the coat pushed back. */
const STANCE: Stance<SuitPose> = { deg: -22, pose: {
  still: true, xp: 'happy', post: { hip: 13, chest: -11, hips: -0.14, shoulders: 0.15 },
  arms: [{ s: [-41, 76, 2], e: [-74, 111, 6], h: [-114, 92, 30] }, { s: [40, 77, 0], e: [97, 97, -18], h: [66, 121, -10], ang: 2.6, hand: 'hip' }],
  legs: [[[-15, 130, 0], [-29, 163, 20], [-46, 193, 40]], [[16, 130, 0], [18, 165, -5], [20, 200, -8]]], feet: [{ yaw: 10, heel: -16 }, { yaw: 34 }],
  head: { x: 2, turn: -10, tilt: 5, gaze: [0.2, -0.1] },
} };
const TAIL: P3[] = [[0, 138, -40], [18, 138, -84], [44, 142, -114], [68, 154, -132], [88, 174, -138], [106, 194, -128]];
/** A horn: up and a little back in one long bow. */
const HORNS: [P3[], P3[]] = [-1, 1].map((d): P3[] => [[d * 12, -120, 2], [d * 15, -146, -4], [d * 19, -174, -13], [d * 23, -202, -25], [d * 27, -230, -41], [d * 30, -254, -60]]) as [P3[], P3[]];
/** The hood's lower edge: broad soft waves, the way short fur parts. */
const LOCKS = (deg: number) => Object.assign((th: number) => 70 + 3.4 * Math.cos(Math.sin(((th + deg) * Math.PI) / 180) * 8.5 + 0.7), { fine: 240 });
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
    wing: mass([wing], WHITE, { ...lit(B, 'cloth', WHITE), dark: [], cast: [], dusk: WARM }) + mass([hem], CLAY, { dx: -5, dy: -3 }),
    tail: mass([near], WHITE, { ...lit(B, 'cloth', WHITE), cast: [crease], dusk: WARM }) + mass([back], CLAY, { dx: -5, dy: -3, marks: stitches(COAT.line(S(TURNED).map(([t, y]): P2 => [t - 4, y + 1]), v), '#8E2F3C', 1.3) }) + button(93, 194, 3.8),
    body: mass([COAT.outline(v, 46, LOW)], WHITE, { ...lit(B, 'cloth', WHITE), cut: neck, cast: [head, curve([[-90, 40], [90, 40], [90, 96], [40, 104], [0, 106], [-40, 104], [-90, 96]], true)], dusk: WARM}) + lapel.map((d) => mass([d], SNOW, { ...lit(B, 'silk', SNOW, { k: 0.5 }), cast: [head] })).join('') + button(1, 106, 5.2),
  };
}

const O = 0.2, LOOP = 6;
const beats: Move[] = [];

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
  own: (F) => { const [e0, e1, r0, r1] = F.inHead([-28, -112, -2], [28, -112, -2], HORNS[0][0], HORNS[1][0]).map(flat); return { root0: { on: 'head', at: r0 as V3 }, root1: { on: 'head', at: r1 as V3 }, ear0: { on: 'head', at: e0 as V3 }, ear1: { on: 'head', at: e1 as V3 } }; },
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
    const W3: [number, number, number] = [19.5, 16.6, 13.4], cuff = (i: 0 | 1, name?: string) => clothCuff(k, i, { tone: COAL, trim: CLAY.c, w: [15.8, 19], long: 17, back: 7, name });
    const sleeve = (i: 0 | 1, o: { name?: string; from?: number; when?: Art['when'] } = {}): Piece[] => [...inkArm(k, i, W3, WHITE, { ...o, name: `${o.name ?? 'arm'}ink${i}` }), k.arm(i, W3, WHITE, { ...o, band: [2.6, 12] }), ...cuffLine(k, i, 11, WHITE, { name: `${o.name ?? ''}end${i}`, when: o.when })];
    // (the cravat: a full knot under his chin, two falls under it, a gold pin)
    const c0 = v.at([3, 83, 51]), fold2 = (P: P3[], w: number, cast?: string[]) => { const S = soften(P.map((p) => v.at(p)), 9), m = S.length - 1; return mass([rope(S, S.map((_, i) => w * (0.5 + 0.5 * Math.min(1, (i / m) * 1.6)) * (i === m ? 0.72 : 1)))], CLAY, { dx: -4, dy: -3, cast, marks: folds([[S[2], S[Math.round(m * 0.45)], S[Math.round(m * 0.8)]]], CLAY.ink!, 2.2) }); };
    const knot = curve([[c0[0] - 17, c0[1] - 9], [c0[0] - 3, c0[1] - 12], [c0[0] + 17, c0[1] - 9], [c0[0] + 19, c0[1] + 3], [c0[0] + 6, c0[1] + 11], [c0[0] - 9, c0[1] + 10], [c0[0] - 19, c0[1] + 2]], true), pin = mass([poly(oval(c0[0] - 2, c0[1] + 1, 5, 5.6, 26))], GOLD, { dx: -1.8, dy: -1.8, inner: fill(poly(oval(c0[0] - 3.4, c0[1] - 1, 1.8, 1.4, 16)), '#FFF9DC') });
    const vest = [0, 1].map((j) => { const p = v.at(TORSO.pt(0, 96 + j * 12, 1)); return mass([poly(oval(p[0], p[1], 2.6, 2.8, 20))], GOLD, { dx: -1, dy: -1 }); }).join('');
    const brushed = TAIL.slice(3), tuft = ((P) => mass([brush(v, TAIL.slice(2), 15)], COAL, { dx: -5, dy: -3, marks: folds([[P[0], P[1], P[2]]], COAL.ink!, 2.2) }))(brushed.map((p) => v.at(p)));
    return [
      ...k.floor(), { name: 'tail', svg: mass([tube(TAIL.slice(0, 4), [8.4, 7.6, 6.8, 5.6], v)], WHITE, { dx: -3, dy: -2.4 }) + tuft, on: (p) => F.onChain('tail', p), cell: 7 },
      { name: 'lining', svg: C.lining, on: partly(k, 'flap0', trunk, 118, 168), cell: 7, when: { by: 'flat', is: 0 } },
      { name: 'wing', svg: C.wing, deep: deepLathe(COAT, v), on: partly(k, 'flap0', trunk, 118, 168), cell: 7, when: { by: 'flat', is: 0 } },
      { name: 'hips', svg: mass([torso], COAL, { ...lit(B, 'cloth', COAL), cast: [head] }) + vest, deep: deepLathe(TORSO, v), on: trunk, morph: [k.breath()], cell: 7 },
      ...leg(far), ...leg(near),
      { name: 'flap', svg: C.tail, deep: deepLathe(COAT, v), on: partly(k, 'flap1', trunk, 118, 168), cell: 7 },
      { name: 'coat', svg: C.body, deep: deepLathe(COAT, v), on: trunk, morph: [k.breath()], cell: 7 },
      k.hang('tie', fold2([[5, 87, 50], [12, 98, 53], [15, 108, 51]], 8.4) + fold2([[0, 87, 52], [-3, 101, 56], [-3, 115, 54]], 10), { cell: 8 }), { name: 'knot', svg: mass([knot], CLAY, { dx: -6, dy: -4, cast: [head], marks: folds([[[c0[0] + 15, c0[1] - 6], [c0[0] + 7, c0[1] - 2], [c0[0] + 3, c0[1] + 1]], [[c0[0] - 16, c0[1] - 6], [c0[0] - 9, c0[1] - 3], [c0[0] - 6, c0[1]]]], CLAY.ink!, 2.4) }) + pin, on: trunk, cell: 12 },
      ...sleeve(far), ...sleeve(near), HEAD, ...k.hand(near, { k: 0.94 }), cuff(near), ...k.hand(far, { k: 0.94 }), cuff(far),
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
    const T = turned(SHELL, v, 0.36), M = turned(BRIDGE, v, 0.34), K = turned(CHEEK, v, 0.36), ruff = SHELL.outline(v, undefined, LOCKS(v.deg)), [well, own, hood] = HOOD.pieces(f, v, { outline: [ruff], cast: [shift(muz, 3, 13), shift(nose, 3, 15), shift(skull.join(''), 6, 9)], rimCast: [shift(nose, 3, 15), shift(muz, 3, 12)], paint: lit(T, 'coat', WHITE, { k: 0.6 }) });
    const whole = mass([...skull, muz, nose], WHITE, { ...lit(M, 'coat', WHITE, { k: 0.5 }), dark: [M.dark, K.dark], over: band + spade + saddle + pad, dusk: [0.6, 0.55, 0.65] }) + nostril + lip, over = tube(BRIDGE.pts.slice(1).map(([x, y, q]): P3 => [x, y - 6, q]), BRIDGE.w.slice(1).map((w) => w * 0.8), v, 9);
    return [
      horn(order[0]), horn(order[1]), ear(order[0]), well, own, hood, { name: 'cheeks', svg: mass(cheek, { ...COAL, ink: undefined }, { ...lit(T, 'coat', COAL, { k: 0.5 }), cut: HOOD.roll(v) }), deep: HOOD.deep(v), on: 'head', cell: 9 }, ear(order[1]),
      { name: 'crown', svg: whole, deep: deepEgg([0, -108, 16], [30, 28, 36], v), on: 'head', cell: 9 }, ...hoodEye(EYE, order[0], v, k, s),
      // (its nose once more, over the eye on the far side)
      { name: 'muzzle', svg: patched(over, whole) , deep: deepEgg([0, -88, 66], [17, 18, 48], v), on: 'head', cell: 9 }, ...hoodEye(EYE, order[1], v, k, s),
    ];
  },
  play: {
    open: O, loop: LOOP, base: { lid: 0.28, py: -6 }, beats, breaths: 2,
    faces: { calm: { xp: 'happy', gaze: [0.45, -0.1], act: { mouth: 'smile' } } }, mood: [[0, 'calm']], hands: [[[0, 'flat']], [[0, 'hip']]],
    play() { },
    own(q) { q.p.flat = 0; q.p.dye = 99; watch(q, [[0, 1]], [3]); },
  },
  film: { bg: 'D3DE86', at: [0, -14], high: 580 },
};

