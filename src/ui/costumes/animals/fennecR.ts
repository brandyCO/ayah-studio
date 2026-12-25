// The Fennec, round 2 (worn by a boy). Warm sand and cream, one strong colour: a coral kerchief. Few large shapes; soft fur
// only in the ears and at the collar. Two ears far bigger than his head, broad at the root, pointed.
// Its joke: hide-and-seek, but the ears give him away. He hides behind a dune much too small for them.
import { Egg, Lathe, View, curve, fill, inside, leaf, line, mass, oval, poly, rope, shift, soften, type P2, type P3, type Tone } from '../../costume3d';
import { headShade } from '../common';
import { deepEgg, deepLathe, type Costume, type Art, type Kit, type Move, type Piece, type Pose } from '../kit/build';
import { Frame, flat, grown, soft, turned, type Stance, type SuitPose } from '../kit/frame';
import { mat, type V3 } from '../../rig/skeleton';
import { Hood, LOOKS, ankleWool, clothCuff, fur, hoodEye, legTube, lock, padFoot, pinch, watch, woolCuff, openTo, type EyeSpec } from '../kit/parts';
import { tube } from '../../costume3d';
import { reach } from '../kit/real';
import { inkArm } from '../kit/stuff';
import { COSTUME_KIT } from '../../figure';
import { fennec } from './fennec';

const FUR: Tone = { c: '#F4C982', sh: '#9C5450', op: 0.42, hi: '#FFEBC4', back: '#E0AE72', ink: '#5E3218', inkW: 1.6 }, CREAM: Tone = { c: '#FFF8EC', sh: '#C98A78', op: 0.34, hi: '#FFFFFF', back: '#F4E0C6', ink: '#6A3A22', inkW: 1.4 };
const PINK: Tone = { c: '#F6AE9C', sh: '#B4554C', op: 0.4, hi: '#FFC9B8' }, TEAL: Tone = { c: '#E0533A', sh: '#7C1E14', op: 0.48, hi: '#FF8A66', ink: '#5A140C', inkW: 1.6 };
const TIP = '#7A4426', INK = '#2C1913', WARM: P3 = [0.86, 0.7, 0.62];

const TORSO = new Lathe([[48, 22, 21], [62, 30, 28, 0, 0], [82, 33, 31, 0, 1], [104, 35, 34, 0, 3], [124, 37, 37, 0, 5], [142, 36, 34, 0, 3], [155, 26, 24, 0, 1], [161, 0, 0]]);
const SHELL = new Lathe([[-100, 0, 0, 0, -6], [-94, 34, 33, 0, -6], [-78, 57, 56, 0, -5], [-50, 69, 68, 0, -3], [-14, 72, 70, 0, -2], [22, 69, 63, 0, 1], [46, 58, 52, 0, 4], [62, 46, 41, 0, 4], [68, 32, 28, 0, 4]]);
const COLLAR = new Lathe([[52, 36, 34, 0, 3], [60, 45, 43, 0, 3], [70, 47, 45, 0, 2], [84, 43, 42, 0, 2]]);
const HOOD = new Hood({ shell: SHELL, tone: FUR, open: [54, 51, 6], rim: [63, 60, 4], rimTone: { ...FUR, c: '#FFE2B6', hi: '#FFF3DE' }, lining: '#5C2E1C', well: '#D49A5C', dusk: WARM });
const EYE: EyeSpec = { at: [29, -80, 42], r: 19, dir: [0.3, 0.02, 0.95], w: 15, h: 18, iris: '#4A2A1A', ball: { ...FUR, sh: '#E2AE6C' }, lid: '#DCA66A', lit: '#EBC48C', ink: INK, slant: 0.8, pupil: [0.3, 0.36] };

// ---------- the ears: great pointed leaves on planes leaning out from the top of the hood
const ES = 0.84, EU = (d: number): P3 => { const l = Math.hypot(ES, 1, 0.12); return [(d * ES) / l, -1 / l, -0.12 / l]; };
const EA = (d: number): P3 => { const l = Math.hypot(1, ES); return [1 / l, (d * ES) / l, 0]; };
const EB = (d: number): P3 => [d * 52, -80, -12];
const onEar = (d: number, u: number, w: number, out = 0): P3 => { const U = EU(d), A = EA(d), B = EB(d), cup = 9 * (1 - Math.min(1, (u / 40) ** 2)) * Math.min(1, w / 40); return [B[0] + A[0] * u + U[0] * w, B[1] + A[1] * u + U[1] * w, B[2] + A[2] * u + U[2] * w - cup + out]; };
const EK = 1.32, EW = 2.05, EAR = (d: number): P3[] => [-14, 26, 66, 106, 146, 186].map((w) => onEar(d, 0, w));
const EDGE: P2[] = [[-30, -22], [-35, 6], [-34, 34], [-28, 64], [-18, 94], [-8, 116], [-2, 127], [3, 128], [9, 117], [20, 90], [29, 58], [33, 26], [31, -2], [26, -22], [0, -30]].map(([u, w]) => [u * EW, w * EK] as P2);
function ear(v: View, d: number): string {
  const ring = (k: number, dw: number, out: number) => poly(soften(EDGE.map(([u, w]): P2 => v.at(onEar(d, u * k, w * k + dw, out))), 9));
  const fluff = [0, 1, 2].map((k) => lock(v, [onEar(d, (k - 1) * 20, 4, 7), onEar(d, (k - 1) * 26, 30 + k * 4, 7), onEar(d, (k - 1) * 16, 62 + k * 6, 7)], 15 - k * 1.2)).join('');
  const root = poly(soften([onEar(d, -40, -10, 3), onEar(d, -30, 30, 3), onEar(d, 0, 46, 3), onEar(d, 30, 30, 3), onEar(d, 40, -10, 3)].map((p) => v.at(p)), 8));
  const tip = poly(soften([onEar(d, -50, 100 * EK), onEar(d, 0, 92 * EK, 1), onEar(d, 50, 100 * EK), onEar(d, 0, 170 * EK)].map((p) => v.at(p)), 4));
  const seam = [-34, -18, 0, 18, 34].map((u, j) => lock(v, [onEar(d, u, 8 + (j % 2) * 4, 1), onEar(d, u * 1.08, -6, 1), onEar(d, u * 1.12, -20 - (j % 2) * 6, 1)], 6)).join('');
  return fill(seam, FUR.c) + mass([ring(1, 0, 0)], FUR, { dx: -6, dy: -5, inner: inside(ring(1, 0, 0), fill(tip, TIP)) + mass([ring(0.7, 8, 2)], PINK, { dx: -4, dy: -4, inner: fill(root, '#8E3E34', ' fill-opacity=".55"') + fill(fluff, CREAM.c) }) });
}
/** An ear given up: a short stand at its root, one soft crease, then all of it hanging down past the hood by her cheek, its
 *  dark tip lowest. Seen from its back (fur), the pink only at the crease. */
const FLOP = (d: number): P3[] => [[d * 30, -94, -12], [d * 42, -110, -14], [d * 62, -110, -12], [d * 90, -88, -6], [d * 108, -50, 0], [d * 112, -10, 4], [d * 108, 20, 6]];
const FW = [13, 12, 10.5, 19, 22, 19, 12, 1];
function flopArt(v: View, d: number): string {
  const S = soften(FLOP(d).map((p) => v.at(p)), 10), m = S.length - 1, W = S.map((_, i) => { const t = (i / m) * (FW.length - 1), k = Math.floor(t), u = t - k; return FW[k] + (FW[Math.min(FW.length - 1, k + 1)] - FW[k]) * u; }), k = Math.round(m * 0.74);
  return mass([rope(S, W)], { ...FUR, c: '#ECAA68' }, { dx: -6, dy: -5, inner: fill(rope(S.slice(k), W.slice(k)), TIP) });
}
/** The kit's cuff ends short of where the hand comes out: slid down the forearm by `by` so the wrist sits inside it. */
const seat = (k: Kit, i: 0 | 1, p: Piece, by = SEAT): Piece => { const a = p as Art; const [, e, w] = k.F.arms[i], l = Math.hypot(w[0] - e[0], w[1] - e[1]) || 1, d = by * k.F.k; return { ...a, svg: `<g transform="translate(${(((w[0] - e[0]) / l) * d).toFixed(2)} ${(((w[1] - e[1]) / l) * d).toFixed(2)})">${a.svg}</g>` }; };
const SEAT = 10;
/** The muzzle: out of the brow between the eyes, tapering to a black nose; its lower half cream. */
function muzzle(v: View) {
  const bridge = new Egg([0, -74, 56], [17, 13, 22], 14), mid = new Egg([0, -70, 72], [12, 10, 16], 10), tip = new Egg([0, -68, 84], [8, 7.4, 10], 8), nose = new Egg([0, -69, 93], [7.2, 6, 5], 6), chin = new Egg([0, -63, 74], [9, 6, 18], 6);
  const D = [bridge.outline(v), mid.outline(v), tip.outline(v)], mouth = v.c > -0.2 ? fill(leaf(soften([v.at([-6, -62, 84]), v.at([0, -61, 90]), v.at([6, -62, 84])], 7), 2.8, true), INK) : '';
  const svg = mass(D, FUR, { dx: -7, dy: -7, inner: fill(chin.outline(v), CREAM.c) + mouth, dusk: WARM }) + mass([nose.outline(v)], { c: '#2B1B17', sh: '#000000', op: 0.4, hi: '#6E4C42' }, { dx: -3, dy: -3 });
  return { D, svg };
}
/** A fox's eye: the kit's ball and lid, but its own drawing in it: a big dark iris with two lights, a dark liner round it and
 *  a flick at its outer corner. Wide and alert, never the camel's heavy lid. */
function foxEye(i: 0 | 1, v: View, k: Kit, s: number): Piece[] {
  const d = i ? 1 : -1, e = EYE, o: P3 = [d * Math.abs(e.at[0]), e.at[1], e.at[2]], ball = new Egg(o, [e.r, e.r, e.r]), dir: P3 = [d * e.dir[0], e.dir[1], e.dir[2]], D = ball.outline(v), u = e.r / 23;
  const fc = ball.face(dir, v), q = Math.max(0, fc), c = ball.pt(dir), x = v.x(c), y = c[1] + u, w = e.w * (0.35 + 0.65 * q), h = e.h, out = Math.sign(v.x([d, 0, 0]) || d);
  const eyeD = poly(soften([[x - w, y + 1], [x - w * 0.7, y - h * 0.86], [x + out * w * 0.1, y - h * 1.04], [x + w * 0.74, y - h * 0.8], [x + w, y + 0.5], [x + w * 0.66, y + h * 0.86], [x, y + h], [x - w * 0.66, y + h * 0.84]].map(([a, b]): P2 => [a, b]), 7));
  const liner = fill(leaf(soften([[x - out * w * 1.0, y + 2 * u], [x - out * w * 0.72, y - h * 0.9], [x + out * w * 0.15, y - h * 1.06], [x + out * w * 0.84, y - h * 0.74], [x + out * w * 1.1, y - h * 0.22]], 10), 5.4 * u * (0.55 + 0.45 * q), true), INK);
  // (the kit's lid is laid on 14 columns, so its top edge is a run of chords inside the ball's round: kept within the same chords, nothing peeps between them when it is half down)
  const ox = v.x(o), R = e.r - 0.4, cx = (j: number) => ox - R + (2 * R * j) / 13, cy = (j: number) => Math.sqrt(Math.max(0, R * R - (cx(j) - ox) ** 2)) - 0.35;
  const chord = poly([...Array.from({ length: 14 }, (_, j): P2 => [cx(j), o[1] - cy(j)]), ...Array.from({ length: 14 }, (_, j): P2 => [cx(13 - j), o[1] + cy(13 - j) + 3])]);
  const seen = (look: number) => {
    const ix = x + look * 5 * u * q, iy = y + 1.5 * u, iris = poly(oval(ix, iy, w * 0.78, h * 0.84, 40));
    return inside(D, inside(chord, fill(eyeD, '#FFF9EE') + inside(eyeD, fill(iris, '#3B2014') + fill(poly(oval(ix, iy + h * 0.32, w * 0.6, h * 0.36, 32)), '#7A4426') + fill(poly(oval(ix, iy, w * 0.42, h * 0.5, 32)), '#160A06')
      + fill(poly(oval(ix - w * 0.3, iy - h * 0.34, 4.6 * u * (0.5 + 0.5 * q), 5 * u, 24)), '#FFFFFF') + fill(poly(oval(ix + w * 0.32, iy + h * 0.3, 2 * u, 2.2 * u, 16)), '#FFFFFF', ' fill-opacity=".85"')) + liner));
  };
  return hoodEye(e, i, v, k, s).filter((p) => !(typeof p === 'object' && 'name' in p && p.name.startsWith('rim'))).map((p) => {
    if (typeof p !== 'object' || !('name' in p) || !p.name.startsWith('look')) return p; const j = +p.name.slice(-1); return { ...p, svg: seen(LOOKS[j]) } as Piece;
  });
}
/** The dark streak from each eye's inner corner down beside the muzzle. */
const streak = (v: View) => [-1, 1].map((d) => fill(SHELL.patch(soften([[d * 18, -70], [d * 16, -60], [d * 12, -50], [d * 15, -56], [d * 22, -66]], 6), v), TIP, ' fill-opacity=".5"')).join('');

const TAIL: P3[] = [[10, 140, -28], [30, 160, -60], [58, 158, -94], [84, 132, -116], [104, 94, -122], [112, 56, -110], [108, 24, -92]];
function tailArt(P: P2[]): string {
  const S = soften(P, 20), m = S.length - 1, W = S.map((_, i) => { const t = i / m; return Math.max(0.6, 14 + 36 * Math.sin(Math.PI * Math.min(1, t * 1.05)) ** 0.85 - 13 * t ** 2.2); }), k = Math.round(m * 0.72);
  const tufts = [0.36, 0.5, 0.63].map((f, j) => { const i = Math.round(m * f), a = S[Math.max(0, i - 1)], b = S[Math.min(m, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, n: P2 = [-(b[1] - a[1]) / l, (b[0] - a[0]) / l], o = W[i] * 0.86, c: P2 = [S[i][0] + n[0] * o, S[i][1] + n[1] * o]; const tg: P2 = [n[1], -n[0]]; return poly(soften([[c[0] - tg[0] * 12 - n[0] * 4, c[1] - tg[1] * 12 - n[1] * 4], [c[0] + n[0] * (24 + j * 3) + tg[0] * 20, c[1] + n[1] * (24 + j * 3) + tg[1] * 20], [c[0] + tg[0] * 8 - n[0] * 4, c[1] + tg[1] * 8 - n[1] * 4]], 4)); });
  return mass([rope(S, W), ...tufts], FUR, { dx: -7, dy: -5, inner: fill(rope(S.slice(k), W.slice(k)), TIP) + fill(leaf(soften(S.slice(3, k - 4).map(([x, y]): P2 => [x + 8, y + 6]), 7), 10), CREAM.c, ' fill-opacity=".9"') });
}

// ---------- the dune he hides behind: much too small. A soft windward slope up to a crest, a steep slip face in shade, three
// ripples. One drawing, laid in front of him while he hides and under his feet once he is on top.
const SAND: Tone = { c: '#EFAE74', sh: '#B05E2E', op: 0.46, hi: '#FFD6A8' };
const DX = 6, DH = 104;
function duneArt(F: Frame) {
  const gy = F.ground, P = (pts: P2[]) => poly(soften(pts.map(([x, y]): P2 => [DX + x, gy + y]), 12));
  const body = P([[-250, 2], [-180, -6], [-126, -34], [-88, -72], [-54, -96], [-14, -DH], [14, -DH - 4], [42, -DH], [76, -90], [108, -58], [142, -24], [186, -6], [246, 2], [246, 2], [-250, 2]]);
  // (the shade side: from the crest down in one soft curve to the foot, never a straight edge)
  const shade = P([[30, -DH + 2], [62, -96], [96, -66], [132, -30], [180, -6], [246, 2], [120, 2], [96, 1], [76, -24], [58, -58], [42, -86]]);
  const rip = [[-200, -4, -160, -14, -120, -10], [-150, -24, -116, -40, -84, -36], [-108, -50, -76, -70, -48, -66], [-70, -78, -44, -94, -18, -92], [-30, -96, -6, -104, 18, -102]]
    .map(([x0, y0, x1, y1, x2, y2]) => fill(leaf(soften([[DX + x0, gy + y0], [DX + x1, gy + y1], [DX + x2, gy + y2]], 8), 3, true), SAND.sh, ' fill-opacity=".32"')).join('');
  const ground = fill(poly([[DX - 700, gy + 1], [DX + 700, gy + 1], [DX + 700, gy + 220], [DX - 700, gy + 220]]), SAND.c);
  return ground + fill(body, SAND.c) + inside(body, fill(shade, SAND.sh, ' fill-opacity=".3"') + rip);
}
/** Four rounded fingertips on each side, hooked over the dune's crest (in front of it while he hides). */
function tipsArt(F: Frame, skin: Tone) {
  const gy = F.ground, side = (cx: number, cy: number, tilt: number) => [-1.5, -0.5, 0.5, 1.5].map((j) => { const x = cx + j * 8.4, y = cy + Math.abs(j) * 1.6 + j * tilt; return mass([poly(oval(x, y, 4.6, 6.2, 18))], skin, { dx: -1.5, dy: -1.5 }); }).join('');
  return side(DX - 64, gy - 93, 0.8) + side(DX + 70, gy - 99, -1.2);
}
const duneTop = (F: Frame): P2 => [DX + 14, F.ground - DH];

/** Up on her toes, leaning in, the near hand up open beside her (listening), the far one at her chest. */
const STANCE: Stance<SuitPose> = { deg: -30, kid: true, pose: {
  still: true, xp: 'wow', post: { hip: -8, chest: 8, hips: 0.1, shoulders: -0.1 },
  arms: [{ s: [-30, 80, 0], e: [-58, 112, 8], h: [-64, 64, 18] }, { s: [30, 76, 0], e: [78, 96, 4], h: [114, 56, 8] }],
  legs: [[[-17, 140, 2], [-22, 168, 14], [-22, 199, 2]], [[19, 140, 0], [32, 168, 16], [38, 199, -10]]], feet: [{ yaw: 8, heel: 24 }, { yaw: 30, heel: 30 }],
  head: { x: 2, turn: 4, tilt: -8, gaze: [-0.6, -0.4] },
} };


/** The coral kerchief: a big soft triangle tied under the fur collar, its point on his chest, a knot at the side. */
function kerchief(v: View) {
  const P = (pts: P2[], r = 7) => TORSO.patch(soften(pts, r), v);
  const D = P([[-84, 62], [-40, 72], [0, 76], [40, 72], [84, 62], [60, 88], [30, 114], [8, 136], [-8, 136], [-30, 114], [-60, 88]]);
  const knot = P([[-16, 72], [0, 68], [16, 72], [17, 88], [0, 93], [-17, 88]], 5);
  const endL = P([[-10, 84], [-40, 92], [-70, 104], [-66, 118], [-34, 108], [-6, 94]], 6), endR = P([[10, 84], [40, 94], [66, 112], [74, 98], [42, 86], [12, 80]], 6);
  return mass([D], TEAL, { dx: -5, dy: -5 }) + mass([endL, endR], TEAL, { dx: -4, dy: -4 }) + mass([knot], { ...TEAL, c: '#EE6A4C' }, { dx: -3, dy: -3 });
}
const fennecPlay = fennec.play;
const base: Costume = {
  id: 'fennec', who: { body: 3, skin: 2, hair: 5, eyes: 2 }, stance: STANCE, heads: [0], swaps: [],
  chains(F) {
    const B = (...p: P3[]) => F.body(...p);
    return {
      tail: { on: 'pelvis', s: { pts: B(...TAIL).map(flat), firm: [22, 13], keep: 0.6, most: 0.32 } },
      ear0: { on: 'head', s: { pts: F.inHead(...EAR(-1)), firm: [40, 26], keep: 0.42, most: 1.0 } },
      ear1: { on: 'head', s: { pts: F.inHead(...EAR(1)), firm: [40, 26], keep: 0.42, most: 1.0 } },
      flop0: { on: 'head', s: { pts: F.inHead(...FLOP(-1)), firm: [40, 26], keep: 0.58, most: 0.3 } },
      flop1: { on: 'head', s: { pts: F.inHead(...FLOP(1)), firm: [40, 26], keep: 0.58, most: 0.3 } },
    };
  },
  body(f, F, k) {
    const v = F.view, legs = F.pose.legs, L = legTube([27, 26, 22, 18, 16.5]), D = legs.map((q) => tube(L.pts(q), L.w, v, 9)), torso = TORSO.outline(v), collarD = COLLAR.outline(v, undefined, fur(3, 80, 28, v.deg, 40, 4));
    const [skinC, skinS] = COSTUME_KIT.skin[f.skin] as unknown as [string, string], skin: Tone = { c: skinC, sh: skinS, op: 0.95, ink: '#7E3A2C', inkW: 1.5 };
    const W3: [number, number, number] = [17.5, 15, 13], sleeve = (i: 0 | 1) => [...inkArm(k, i, W3, FUR), k.arm(i, W3, FUR, { band: [2.4, 12] })], cuff = (i: 0 | 1) => clothCuff(k, i, { tone: CREAM, trim: '#D9A878', w: [13, 15.6], long: 12, back: 10 });
    const tail = tailArt(TAIL.map((p) => v.at(p)));
    const bib = mass([TORSO.patch(soften([[-30, 56], [-27, 76], [-38, 96], [-48, 116], [-42, 136], [-20, 150], [0, 153], [20, 150], [42, 136], [48, 116], [38, 96], [27, 76], [30, 56]], 7), v)], CREAM, { dx: -8, dy: -7, hi: 0 });
    const [h, kn, a] = legs[F.near].map((p) => v.at(p)), side = [52, 72, 92, 112, 126].map((y): P2 => [v.x(TORSO.pt(Math.round(-v.deg) + 33 + (y > 100 ? (y - 100) * 0.35 : 0), y)), y]), day = poly([...soften([...side, [h[0] + 11, h[1] + 8], [kn[0] + 8, kn[1] - 2], [(kn[0] + a[0]) / 2 + 6, (kn[1] + a[1]) / 2], [a[0] + 4, a[1] + 8]], 9), [-260, 240], [-260, 40]]);
    const far = F.far, near = F.near, trunkDeep = deepLathe(TORSO, v), nearLeg = deepEgg([22, 160, 4], [30, 60, 28], v), wraps = [0, 1].map((i) => ankleWool(k, i as 0 | 1, CREAM, { w: 19, points: 7 })), foot = (i: 0 | 1) => k.foot(i, padFoot(k, i, FUR, '#F3C9B0', { long: 0.9, cast: [shift(wraps[i].D, 2, 4)] })), wrap = (i: 0 | 1) => ({ name: `wrap${i}`, svg: wraps[i].svg, on: `cuff${i}`, cell: 40 });
    return [
      ...k.floor(),
      { name: 'tail', svg: tail, on: (p) => F.onChain('tail', p), cell: 7 },
      ...k.hand(0, { k: 0.96, tone: skin }), ...sleeve(0), cuff(0),
      { name: 'legFar', svg: mass([D[far]], FUR, { dx: -10, dy: -6, cast: [shift(torso, 3, 9), pinch(v, legs[far])] }), on: (p) => F.leg(far, p[0], p[1]), cell: 7 }, foot(far),
      { name: 'body', svg: mass([torso, D[near]], FUR, { dx: -99, dy: 0, lit: [day], cast: [shift(collarD, 3, 8), pinch(v, legs[near])], inner: bib, dusk: WARM }), deep: (x, y) => trunkDeep(x, y) * (1 - soft((y - 134) / 26)) + nearLeg(x, y) * soft((y - 134) / 26), on: (p) => (p[1] < 134 ? F.trunk(p[1]) : F.leg(near, p[0], p[1])), morph: [k.breath()], cell: 6.5 }, foot(near),
      { name: 'collar', svg: mass([collarD], CREAM, { dx: -99, dy: 0, lit: [shift(COLLAR.outline(v), -22, 6)], cast: [headShade(f, v, F.pose, 4, 13)] }), deep: deepLathe(COLLAR, v), on: 'chest', cell: 10 },
      { name: 'kerchief', svg: kerchief(v), deep: () => 60, on: 'chest', cell: 8 },
      'head',
      ...k.hand(1, { k: 0.96, tone: skin }), ...sleeve(1), cuff(1),
    ];
  },
  head(f, v, k, s) {
    const z = (p: P3) => v.z(p), M = muzzle(v), earZ = (i: number) => z([i ? 50 : -50, 0, -14]), earP = (i: number) => [k.hang(`ear${i}`, ear(v, i ? 1 : -1), { deep: () => earZ(i), when: { by: `flop${i}`, is: 0 } }), k.hang(`flop${i}`, flopArt(v, i ? 1 : -1), { deep: () => earZ(i) + 30, when: { by: `flop${i}`, is: 1 } })], behind = [0, 1].filter((i) => earZ(i) < -2);
    const fringe = mass([lock(v, [[-2, -46, 52], [-16, -38, 56], [-30, -24, 54], [-38, -8, 48]], 12), lock(v, [[10, -46, 52], [2, -36, 57], [-4, -26, 57]], 8)], { c: '#4A2A1C', sh: '#1E0E08', op: 0.5, hi: '#7A4A32' }, { dx: -3, dy: -3 });
    void M; const mark = fill(SHELL.patch(soften([[-26, -92], [-14, -99], [0, -101], [14, -99], [26, -92], [18, -78], [8, -72], [0, -70], [-8, -72], [-18, -78]], 8), v), CREAM.c, ' fill-opacity=".92"');
    const [well, face, hood] = HOOD.pieces(f, v, { cast: [], rimCast: [], on: mark });
    const front: [number, ReturnType<typeof hoodEye>][] = [
    ];
    return [...behind.flatMap(earP), well, face, { name: 'fringe', svg: fringe, deep: () => z([0, 0, 60]), on: 'head', cell: 12 }, hood, ...[0, 1].filter((i) => !behind.includes(i)).flatMap(earP), ...front.sort((a, b) => a[0] - b[0]).flatMap((q) => q[1])];
  },
  play: fennecPlay,
};

const FRAME = new Frame(STANCE, [0], []);
const ZERO = { e0: 0, e1: 0, t0: 0, t1: 0, fb0: 0, fb1: 0, fl0: 0, fl1: 0, tail: 0.3, life: 0.4, roll: 0, bend: 0, bend2: 0, px: 0, py: 0, tall: 1, press: 0, hp: 0, hy: 0, pin0: 0, pin1: 0 };
/** Beat 1: hidden behind the dune, all but the eyes; his fingers over its crest, the ears standing far above it. */
const HIDE: Pose = reach(FRAME, { ...ZERO, roll: 4, bend: 20, bend2: 16, px: -2, py: 48, tall: 0.84, press: 0.1, hp: 4, x0: -22, x1: 22 }, [{ at: [-34, 116], z: 40, on: 'world' }, { at: [62, 112], z: 40, on: 'world' }]);
/** Beat 2: the ears turn toward a sound, one then the other, and pull his head up out of hiding; he looks up at them, neck long. */
const HEAR: Pose = reach(FRAME, { ...ZERO, roll: -6, bend: 6, bend2: 2, px: 6, py: 22, tall: 0.96, press: 0.02, hp: -22, hy: 10, x0: -22, x1: 22, heel0: 20, heel1: 20, e0: 0.7, e1: 0.7 }, [{ at: [-34, 118], z: 40, on: 'world' }, { at: [48, 126], z: 40, on: 'world' }]);
/** Beat 3: up on his toes behind the dune, pushing both ears down with his forearms from above, eyes squeezed shut. */
const PRESS: Pose = reach(FRAME, { ...ZERO, roll: 2, bend: 10, bend2: 8, px: -2, py: -6, tall: 1.04, press: 0.06, hp: 12, x0: -16, x1: 16, heel0: 56, heel1: 56, e0: -3.7, e1: 3.7, t0: 3.2, t1: -3.2 }, [{ at: [-110, -14], z: 70, on: 'head' }, { at: [114, -16], z: 70, on: 'head' }]);
/** Beat 4: the ears spring up so hard they lift him off his feet, arms flung down and out, mouth open. */
const LIFT: Pose = reach(FRAME, { ...ZERO, roll: -2, bend: -14, bend2: -16, px: 4, py: -160, tall: 1.12, press: -0.06, hp: -12, x0: -34, y0: -150, x1: 34, y1: -146, heel0: 60, heel1: 60, e0: 0, e1: 0 }, [{ at: [-150, -150], z: 20, on: 'world' }, { at: [90, -206], z: 20, on: 'world' }]);
/** Beat 5: landed on top of the dune, one foot on its crest, the other kicked up behind, arms wide, laughing. */
const HERE: Pose = reach(FRAME, { ...ZERO, roll: -10, bend: -12, bend2: -12, twist: 14, px: 26, py: -112, tall: 1.06, press: 0, hp: -10, x0: -60, y0: -140, x1: 22, y1: -100, heel0: 34, heel1: 0 }, [{ at: [-146, -36], z: 20, on: 'world' }, { at: [150, -54], z: 20, on: 'world' }]);

export const fennecR: Costume = {
  ...base, id: 'fennecR', who: { body: 2, skin: 2, hair: 1, eyes: 2 }, stance: STANCE,
  film: { bg: 'A9BFF2', at: [0, -96], high: 600 },
  own: () => ({ dune: { on: 'world', at: [0, 0, 0] } }),
  body(f, F, k) {
    const all = base.body(f, F, k) as Piece[], name = (p: Piece) => (typeof p === 'object' && 'name' in p ? p.name : String(p));
    const keep = all.filter((p) => !['burrow', 'lip', 'grains'].includes(name(p)));
    const rest = keep;
    const [skinC, skinS] = COSTUME_KIT.skin[f.skin] as unknown as [string, string], skin: Tone = { c: skinC, sh: skinS, op: 0.95, ink: '#7E3A2C', inkW: 1.5 };
    const art = duneArt(F), box: [number, number, number, number] = [DX - 704, F.ground - DH - 24, 1408, DH + 250];
    const dune = (n: string): Piece => ({ name: n, svg: art, on: 'dune', placed: true, plain: true, cell: 40, box, fade: n });
    const [cx, cy] = [DX + 18, F.ground - DH - 2], gy = F.ground;
    const hollow = fill(poly(oval(cx, cy + 3, 26, 5, 24)), SAND.sh, ' fill-opacity=".45"');
    const spray = [[-40, -14, 4.4], [-28, -30, 3.4], [-14, -40, 2.6], [36, -18, 4], [48, -34, 3], [58, -44, 2.2], [-50, -4, 3], [62, -6, 3.2]].map(([x, y, r]) => mass([poly(oval(cx + x, cy + y, r, r * 0.86, 12))], SAND, { dx: -1, dy: -1 })).join('');
    void gy;
    const hi = rest.indexOf('head' as Piece), arm = rest.slice(hi + 1), armB = arm.map((p) => ({ ...(p as Art), name: `${(p as Art).name}B`, fade: 'armB' }) as Piece), armA = arm.map((p) => ({ ...(p as Art), fade: 'armA' }) as Piece);
    rest.splice(hi, 1 + arm.length, ...armB, 'head' as Piece, ...armA);
    return [...rest.slice(0, 1), dune('duneB'), { name: 'hollow', svg: hollow, on: 'dune', placed: true, plain: true, cell: 20, fade: 'spray' }, ...rest.slice(1), dune('duneF'), { name: 'tips', svg: tipsArt(F, skin), on: 'dune', placed: true, plain: true, cell: 20, fade: 'tips' }, { name: 'spray', svg: spray, on: 'dune', placed: true, plain: true, cell: 20, fade: 'spray' }];
  },
  play: {
    ...fennec.play, open: 0, loop: 7, base: { lid: 0, ...ZERO },
    beats: [
      { at: 0.1, in: 0.4, feel: 'soft', to: HIDE },
      { at: 1.2, in: 0.3, feel: 'pop', to: HEAR },
      { at: 2.4, in: 0.25, feel: 'snap', to: PRESS },
      { at: 3.6, in: 0.2, feel: 'snap', to: LIFT },
      { at: 4.8, in: 0.3, feel: 'pop', to: HERE },
      { at: 6.2, in: 0.5, feel: 'soft', to: 'rest' },
    ],
    mood: [[0, 'peek'], [1.15, 'up'], [2.35, 'squeeze'], [3.55, 'shock'], [4.75, 'here']],
    faces: { ...fennecPlay.faces, peek: { xp: 'wow', gaze: [0.15, -0.05], act: { mouth: 'flat' } }, here: { xp: 'happy', gaze: [0.05, -0.05], act: { mouth: 'cheer' } },
      up: { xp: 'wow', gaze: [0.2, -0.95], act: { mouth: 'oh' } }, squeeze: { xp: 'wow', gaze: [0, 0], act: { mouth: 'flat', lids: { l: [1, 1], r: [1, 1] } } }, shock: { xp: 'wow', gaze: [0, -0.4], act: { mouth: 'oh' } } },
    hands: [[[0, 'half'], [3.5, 'open']], [[0, 'half'], [3.5, 'open']]],
    will({ t, C, K }) {
      // (each ear bends in one even curve from its root, which stays in the hood; a pressed ear's last links curl its tip back up)
      const n = 5;
      for (let i = 1; i <= n; i++) { const tip = i >= n - 1 ? 1 : 0; K.ear0.bend[i] = [C.e0 * i / n + tip * (C.t0 ?? 0) * (i - n + 2) * 0.5, 0]; K.ear1.bend[i] = [C.e1 * i / n + tip * (C.t1 ?? 0) * (i - n + 2) * 0.5, 0]; }
      for (let i = 1; i < 6; i++) K.tail.bend[i] = [C.tail * (0.06 + i * 0.04) + 0.05 * Math.sin(t * 2.4 - i * 0.6) * (0.4 + C.life), 0];
    },
    own(q) { const u = q.t % 7, top = u >= 4.75 && u < 6.4; q.p.duneF = top ? 0 : 1; q.p.duneB = top ? 1 : 0; q.p.tips = u < 2.3 ? 1 : 0; q.p.armA = u >= 2.3 && u < 3.65 ? 1 : 0; q.p.armB = 1 - q.p.armA; q.p.spray = (u >= 4.9 && u < 6.0) || (u >= 3.75 && u < 4.5) ? 1 : 0; q.p.flop0 = 0; q.p.flop1 = 0; q.P.dune = mat(turned(0), [0, 0, 0] as V3); watch(q, [[0, 3]], [0.8]); },
  },
};
