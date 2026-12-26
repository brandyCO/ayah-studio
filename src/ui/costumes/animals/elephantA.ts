// DESIGN STUDY A, "the great ears" (still 2, beside elephant.ts): the ears ARE a heavy shawl: from the crown they fold over his
// shoulders and hang to an uneven hem below the hips, a saffron lining only where it turns, a woven border. Deep warm taupe.
// Temperament: a warm uncle who holds one side open to welcome you in.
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
import { flat, grown, mul, soft, turned, type Frame, type Stance, type SuitPose } from '../kit/frame';
import { leads } from '../kit/mover';
import { mat, type V3 } from '../../rig/skeleton';
import { lit, turned as shadeOf } from '../kit/stuff';
import { Hood, ankleWool, clothCuff, fur, hoodEye, legTube, lock, openTo, padFoot, pinch, watch, woolCuff, type EyeSpec } from '../kit/parts';
import { COSTUME_KIT } from '../../figure';

const HIDE: Tone = { c: '#8796A6', sh: '#26304A', op: 0.5, hi: '#C4D0DC', back: '#6A7A8E', ink: '#1C2434' }, CAPE: Tone = { c: '#2D6378', sh: '#141E4A', op: 0.52, hi: '#5FA0B4', back: '#2E5A86', ink: '#0E1A36' }, PALE: Tone = { c: '#B7C3CF', sh: '#4A5870', op: 0.36, hi: '#DCE6EE' };
const ROSE: Tone = { c: '#E8A23A', sh: '#8A3A2A', op: 0.48, hi: '#FFD27A', back: '#C9703E', ink: '#5A2412' }, DEEP: Tone = { c: '#56647A', sh: '#1E2638', op: 0.45, hi: '#7C8CA2' };
const NAIL: Tone = { c: '#FFF3DE', sh: '#B79A7A', op: 0.4, hi: '#FFFFFF' }, INK = '#2A1E3A', WARM: P3 = [0.82, 0.76, 0.9];

const TORSO = new Lathe([[50, 30, 28], [62, 48, 45, 0, 0], [80, 64, 60, 0, 3], [102, 73, 70, 0, 8], [124, 76, 74, 0, 11], [144, 70, 66, 0, 7], [160, 52, 48, 0, 2], [170, 0, 0]]);
const SHELL = new Lathe([[-104, 0, 0, 0, -6], [-98, 40, 39, 0, -6], [-80, 68, 66, 0, -5], [-48, 82, 80, 0, -3], [-10, 85, 82, 0, -1], [24, 80, 74, 0, 2], [48, 68, 60, 0, 5], [64, 54, 47, 0, 5], [72, 38, 32, 0, 4]]);
const COLLAR = new Lathe([[52, 42, 40, 0, 3], [62, 54, 51, 0, 3], [76, 57, 54, 0, 2], [96, 52, 50, 0, 2]]);
const HOOD = new Hood({ shell: SHELL, tone: HIDE, open: [55, 51.5, 6], rim: [64, 60, 4], rimTone: { ...HIDE, c: '#7A8A9C', hi: '#AEBCCA' }, lining: '#1E2430', well: '#55627A', dusk: WARM });
const EYE: EyeSpec = { at: [38, -84, 54], r: 11, dir: [0.36, 0.1, 0.93], w: 8, h: 7, iris: '#2A1C14', ball: { ...HIDE, sh: '#4A5870' }, lid: '#55627A', lit: '#7A8A9C', ink: INK, slant: 2, pupil: [0.36, 0.42], open: { glow: '#7A5E96', pupil: '#160E22' } };

// ---------- the fan ears: a broad flat round on a plane behind the hood, its rose inside, a fold at the front edge
const EARC = (d: number): P3 => [d * 84, 22, -30];
const EARPTS = (d: number): P3[] => [[d * 62, -46, -12], [d * 90, -38, -20], [d * 118, -30, -26]];
function earArt(v: View, d: number): string {
  const c = EARC(d), e = new Egg(c, [50, 112, 8], 4 * d, d * 30, d * 4), inn = new Egg([c[0] + d * 42, c[1] + 14, c[2] + 5], [9, 86, 4], 4 * d, d * 30, d * 4);
  const faces = Math.cos(((v.deg + d * 26) * Math.PI) / 180) > -0.1, crease = lock(v, [[d * 70, -70, -10], [d * 78, -42, -8], [d * 74, -8, -10]], 4.5);
  return mass([e.outline(v)], HIDE, { dx: -7, dy: -6, inner: faces ? mass([inn.outline(v)], ROSE, { dx: -5, dy: -4, cast: [crease] }) : '' });
}
// ---------- the trunk: drawn straight (so it bends cleanly every way), its shape always given by the scene: each link is laid at a
// heading (screen degrees: 0 right, 90 down, 180 left, 270 up) taken from the poses below and mixed between them.
const ROOT: P3 = [0, -80, 62], TB = 225, TL = 29, TZ = 0;
const TRUNK: P3[] = Array.from({ length: 9 }, (_, i): P3 => [ROOT[0] + Math.cos(TB * Math.PI / 180) * TL * i, ROOT[1] + Math.sin(TB * Math.PI / 180) * TL * i, ROOT[2] + TZ * TL * i]);
/** Its shapes, as the heading of each of its 8 links from the brow out. At rest it is raised, a happy curl up and out to his right,
 *  clear of both eyes and ears; it reaches out level; curls round and down into his beard; rears straight up; trumpets out level. */
const SHAPE = {
  rest: [258, 262, 270, 284, 304, 332, 2, 34],
  reach: [205, 196, 189, 184, 181, 181, 184, 192],
  tick: [205, 170, 136, 106, 84, 58, 28, 2],
  rear: [272, 266, 256, 242, 226, 210, 196, 186],
  blow: [232, 216, 202, 192, 186, 182, 180, 180],
};
/** The trunk as it lies now (its own springs, in `will`), laid exactly in `own`: no physics, so it never twists or whips. */
const TS = { t: -1, h: [] as number[], v: [] as number[] };
/** Adjacent links never turn more than this on each other: it is always one round, thick curve. */
const TURN = 36;
const TW = [58, 42, 31, 24, 18.5, 15, 13, 11.5, 10.5];
function trunkArt(P: P2[]): string {
  const S = soften(P, 10), m = S.length - 1, ws = S.map((_, i) => { const t = (i / m) * (TW.length - 1), k = Math.floor(t), u = t - k; return TW[k] + (TW[Math.min(TW.length - 1, k + 1)] - TW[k]) * u; });
  // (rings across it: short strokes, closer towards the tip)
  let rings = '';
  for (let i = 14; i < m - 5; i += Math.max(5, Math.round(26 - i * 0.32))) { const a = S[i - 1], b = S[i + 1], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, nx = -(b[1] - a[1]) / l, ny = (b[0] - a[0]) / l, w = ws[i] * 0.8; rings += leaf([[S[i][0] - nx * w, S[i][1] - ny * w], [S[i][0] + nx * w * 0.1 + 1.2, S[i][1] + ny * w * 0.1 + 1.2], [S[i][0] + nx * w * 0.55, S[i][1] + ny * w * 0.55]], 2.4); }
  const e = S[m], a = S[m - 4], l = Math.hypot(e[0] - a[0], e[1] - a[1]) || 1, ux = (e[0] - a[0]) / l, uy = (e[1] - a[1]) / l, ang = Math.atan2(uy, ux);
  const tip = fill(poly(oval(e[0] - ux * 2.5, e[1] - uy * 2.5, ws[m] * 0.66, ws[m] * 0.42, 24, ang + Math.PI / 2)), '#3E2E26') + fill(poly(oval(e[0] - ux * 2.5, e[1] - uy * 2.5, ws[m] * 0.3, ws[m] * 0.2, 16, ang + Math.PI / 2)), '#1A110C');
  return mass([rope(S, ws)], HIDE, { dx: -6, dy: -6, cast: [rings], over: tip, dusk: WARM });
}
const tusk = (v: View, d: number) => mass([leaf(soften([v.at([d * 62, 30, 58]), v.at([d * 70, 46, 70]), v.at([d * 62, 60, 80])], 6), 9)], NAIL, { dx: -3, dy: -3 });
/** The brow: a soft dome of wrinkles above the eyes. */
// (the trunk grows out of the brow: the hood swells into its root, and the root's folds run out over the hood to both sides)
const brow = (v: View) => {
  const root = SHELL.patch(soften([[-44, -44], [-40, -62], [-26, -78], [0, -84], [26, -78], [40, -62], [44, -44], [22, -50], [0, -52], [-22, -50]] as P2[], 10), v);
  const fold = (d: number, y: number) => fill(leaf(soften([v.at(SHELL.pt(d * 8, y)), v.at(SHELL.pt(d * 26, y + 4)), v.at(SHELL.pt(d * 44, y + 14))], 6), 5), '#5E4C42', ' fill-opacity=".55"');
  return fill(shift(root, 3, 5), '#5E4C42', ' fill-opacity=".45"') + fill(root, HIDE.c) + fill(shift(root, -4, -5), HIDE.hi as string, ' fill-opacity=".35"') + fold(-1, -80) + fold(1, -80) + fold(-1, -66) + fold(1, -66) ;
};
/** Hide folds round the face: a heavy brow roll over it and a cheek roll that sags lower on his right, so the opening is no porthole. */
const cheek = (v: View) => {
  const roll = (pts: [number, number][], w: number) => { const S = soften(pts.map(([t, y]) => v.at(SHELL.pt(t, y))), 8); return fill(shift(leaf(S, w), 2, 4), '#5E4C42', ' fill-opacity=".5"') + fill(leaf(S, w), HIDE.c) + fill(shift(leaf(S, w * 0.45), -2, -2), HIDE.hi as string, ' fill-opacity=".4"'); };
  return roll([[-26, 54], [0, 60], [26, 54]], 12);
};

/** Where the trunk leaves the brow: the hood swells up into it with no seam, two creases running round the swell. */
/** The convex hull of some points, in order round it. */
const hull = (pts: P2[]): P2[] => { const c = pts.reduce((a, p) => [a[0] + p[0] / pts.length, a[1] + p[1] / pts.length], [0, 0]); return [...pts].sort((a, b) => Math.atan2(a[1] - c[1], a[0] - c[0]) - Math.atan2(b[1] - c[1], b[0] - c[0])); };
function rootArt(v: View, P: P2[]): string {
  // (the trunk and the brow are one drawing with one outline: the trunk's two sides flow out into the brow roll to left and
  // right, the roll's lower edge lies over the top of the opening; no line crosses the join, only two soft wrinkles)
  const S = soften(P, 10), wAt = (i: number) => { const f = i / 10, j = Math.min(TW.length - 2, Math.floor(f)); return TW[j] + (TW[j + 1] - TW[j]) * (f - j); };
  const edge = (i: number, d: number, k = 1): P2 => { const a = S[Math.max(0, i - 1)], b = S[i + 1], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, w = wAt(i) * k; return [S[i][0] - d * (b[1] - a[1]) / l * w, S[i][1] + d * (b[0] - a[0]) / l * w]; };
  const sh = (t: number, y: number) => v.at(SHELL.pt(t, y));
  const A = [edge(12, 1, 0.5), edge(5, 1, 0.85)], Z = [edge(12, -1, 0.5), edge(5, -1, 0.85)];
  const [L, R] = A[1][0] < Z[1][0] ? [A, Z] : [Z, A];
  const roll: P2[] = [sh(-54, -34), sh(-46, -50), sh(-26, -58), sh(0, -62), sh(26, -58), sh(46, -50), sh(54, -34)];
  const low: P2[] = [sh(52, -26), sh(28, -44), sh(0, -50), sh(-28, -44), sh(-52, -26)];
  const left = roll[0][0] < roll[6][0] ? roll : [...roll].reverse(), lowL = low[0][0] > low[4][0] ? low : [...low].reverse();
  const lowLR = [...lowL].reverse(), shape = poly(soften([...L, left[1], left[0], ...lowLR, left[6], left[5], ...[...R].reverse()], 10));
  const under = poly(soften([...lowL].reverse().map(([x, y]) => [x, y + 9] as P2).concat(lowL.map(([x, y]) => [x, y - 2] as P2)), 6));
  const wr = (i: number, k: number) => line(poly(soften([edge(i, 1, k), [S[i][0] + 1, S[i][1] + 4] as P2, edge(i, -1, k)], 8), false), '#5E4C42', 3, ' stroke-opacity=".4"');
  const side = (E: P2[], a: P2, b: P2) => line(poly(soften([...E, a, b], 8), false), '#4A3A36', 3.2, ' stroke-opacity=".7"');
  const lit = poly(soften([lowL[4], sh(-40, -54), sh(-14, -60), sh(-20, -54), sh(-44, -44)], 6));
  return fill(under, '#3E2E2A', ' fill-opacity=".35"') + fill(shape, HIDE.c) + fill(shift(shape, 4, 0), '#5E4C42', ' fill-opacity=".0"') + fill(lit, HIDE.hi as string, ' fill-opacity=".45"') + wr(7, 0.36) + wr(9, 0.34) + wr(11, 0.3) + side(L, left[1], left[0]) + side(R, left[5], left[6]);;
}

/** The shawl the ears become: round his shoulders, falling wide to below his hips. */
const SHAWL = new Lathe([[10, 0, 0, 0, -34], [24, 60, 40, 0, -36], [42, 100, 70, 0, -34], [70, 124, 92, 0, -30], [120, 136, 98, 0, -28], [160, 148, 104, 0, -24], [182, 152, 106, 0, -22], [190, 0, 0, 0, -22]]);
// (its far side ends a little higher, so its corner hides behind him instead of poking out by his hand)
const hem = (th: number) => 180 + 7 * Math.sin(th * 0.07) + 4 * Math.sin(th * 0.19 + 1) - Math.max(0, -th - 40) * 0.5;
function shawlArt(v: View): string {
  const out = SHAWL.outline(v, undefined, hem), fold = (th: number) => fill(SHAWL.patch(soften([[th - 3, 80], [th - 6, 96], [th + 2, 130], [th + 7, 172], [th - 1, 176], [th - 5, 132], [th - 12, 96]], 6), v), CAPE.sh, ' fill-opacity=".42"');
  const band = SHAWL.patch(Array.from({ length: 49 }, (_, i): P2 => [-90 + i * 5, hem(-90 + i * 5) - 16]).concat(Array.from({ length: 49 }, (_, i): P2 => [150 - i * 5, hem(150 - i * 5) - 1])), v);
  const zig = SHAWL.patch(Array.from({ length: 73 }, (_, i): P2 => [-180 + i * 5, hem(-180 + i * 5) - (i % 2 ? 9 : 15)]).concat(Array.from({ length: 73 }, (_, i): P2 => [180 - i * 5, hem(180 - i * 5) - 12])), v);
  return mass([out], CAPE, { ...lit(shadeOf(SHAWL, v, 0.34), 'cloth', CAPE), over: fill(band, '#EBD9B4'), dusk: WARM }); void zig;
}
/** His near ear, lifted open like a tent flap: hide outside (its thick rolled top edge), saffron inside, a woven teal border. */
const shiftPath = (d: string, x: number, y: number) => d.replace(/(-?[\d.]+),(-?[\d.]+)/g, (_, a, b) => `${+a + x},${+b + y}`);
/** A band along the outline points S, on the inside of the shape P, w wide in the middle and tapering to nothing at both ends. */
const bandPts = (S: P2[], P: P2[], w: number): P2[] => {
  const c = P.reduce((a, q) => [a[0] + q[0] / P.length, a[1] + q[1] / P.length], [0, 0]), n = S.length - 1;
  const inn = S.map((q, i): P2 => { const dx = c[0] - q[0], dy = c[1] - q[1], l = Math.hypot(dx, dy) || 1, k = w * Math.pow(Math.sin((Math.PI * i) / n), 0.5); return [q[0] + (dx / l) * k, q[1] + (dy / l) * k]; });
  return [...S, ...inn.reverse()];
};
const shiftPts = (S: P2[], x: number, y: number) => S.map((q): P2 => [q[0] + x, q[1] + y]);
const band = (S: P2[], P: P2[], w: number, c: string) => fill(poly(soften(bandPts(S, P, w), 4)), c);
const flapArt = (v: View, W: P3) => {
  // (from the side of his head at eye height up over his fist, out and down to below his hip; the fist holds its inner edge)
  // (narrow where it joins the head, wide and round at the top, its outer edge waving once, one soft lobe at the bottom; the
  // fist holds its front edge and the ear gathers into folds that fan out from the fist)
  const P = ([[40, -44, -4], [W[0] + 30, W[1] - 50, W[2]], [W[0] + 76, W[1] - 108, W[2] + 4], [W[0] + 150, W[1] - 126, W[2] + 6], [W[0] + 214, W[1] - 84, W[2] + 6], [334, 30, 30], [332, 92, 28], [318, 146, 24], [282, 198, 18], [226, 228, 12], [178, 214, 8], [W[0] + 40, W[1] + 70, W[2]], [W[0] + 10, W[1] + 16, W[2]], [52, 4, -4]] as P3[]).map((p) => v.at(p)), d = poly(soften(P, 14));
  const fist = v.at([W[0] + 8, W[1] + 10, W[2]] as P3), fan = (to: P3, w: number, bend: number) => { const t = v.at(to), m: P2 = [(fist[0] + t[0]) / 2 + bend, (fist[1] + t[1]) / 2 - bend * 0.4]; return leaf(soften([fist, m, t], 6), w); };
  const folds = [fan([300, 60, 28], 9, -6), fan([300, 140, 24], 11, 0), fan([236, 200, 12], 12, 6), fan([168, 200, 8], 8, 10)];
  const S = soften(P.slice(0, 6), 14);
  const SP = soften(P, 14), B = soften(SP.slice(Math.round((SP.length * 3.4) / P.length), Math.round((SP.length * 10.6) / P.length)), 6), border = 'M' + B.map((q) => q.join(',')).join('L');
  const outer = fill(poly(bandPts(shiftPts(S, 4, 14), P, 30)), ROSE.sh, ' fill-opacity=".3"') + line(border, '#1E4A5C', 16) + line(border, CAPE.c, 12) + `<path d="${border}" fill="none" stroke="#EBD9B4" stroke-width="4" stroke-dasharray="6 7" stroke-linecap="round"/>` + band(S, P, 38, HIDE.c) + band(S, P, 12, HIDE.hi!);
  const lobe = v.at([270, 190, 16] as P3), top = v.at([W[0] + 130, W[1] - 90, W[2] + 6] as P3), shade = fill(poly(oval(top[0], top[1], 150, 60, 28, 0.15)), '#A8641E', ' fill-opacity=".26"'), glow = [1, 0.8, 0.6, 0.4].map((k) => fill(poly(oval(lobe[0], lobe[1], 110 * k, 72 * k, 24, 0.4)), '#F6C46A', ' fill-opacity=".16"')).join('');
  return mass([d], ROSE, { dx: -6, dy: -4, cast: folds, over: shade + glow }) + outer;
};
/** The near ear spread wide open for the welcome, its own drawing: flat toward us like a sail, half again the ear at rest; the
 * rolled hide edge along the top rising above his head, the saffron inside, the woven teal border round the outer edge and the
 * soft lobe out to the side. His fist holds the top front corner (SAIL_GRIP). */
const SAIL_GRIP: P3 = [150, -212, 12];
const sailArt = (v: View, d = 1, z = 0.78) => { const o = v.at([40 * d, -40, 0]);
  return `<g transform="translate(${o[0] * (1 - z)} ${o[1] * (1 - z)}) scale(${z})">` + sailBody(v, d) + '</g>';
};
const sailBody = (v: View, sd = 1) => {
  const mm = (q: P3): P3 => [q[0] * sd, q[1], q[2]];
  const P = ([[40, -40, -4], [60, -120, 4], [100, -186, 10], [SAIL_GRIP[0], SAIL_GRIP[1], 12], [214, -226, 14], [300, -216, 16], [376, -164, 18], [416, -74, 18], [414, 28, 16], [404, 112, 14], [360, 188, 12], [276, 210, 10], [236, 164, 8], [196, 104, 6], [124, 62, 2], [72, 22, 0], [48, -10, -4]] as P3[]).map((q) => v.at(mm(q))), SP = soften(P, 22), d = poly(SP);
  const S = soften(P.slice(0, 8), 14), B = soften(SP.slice(Math.round((SP.length * 2.4) / P.length), Math.round((SP.length * 16.4) / P.length)), 6), border = 'M' + B.map((q) => q.join(',')).join('L');
  const fist = v.at(mm(sd > 0 ? [161, -45, 12] : [96, -90, 8])), fan = (to: P3, w: number, bend: number) => { const t = v.at(mm(to)), m: P2 = [(fist[0] + t[0]) / 2 + bend, (fist[1] + t[1]) / 2 - bend * 0.4]; return leaf(soften([fist, m, t], 6), w); };
  const folds = [fan([214, -222, 14], 8, 6), fan([330, -190, 16], 9, -6), fan([410, -40, 18], 10, -8), fan([370, 120, 14], 11, -2), fan([280, 196, 10], 10, 8)];
  const lobe = v.at(mm([320, 130, 14])), glow = [1, 0.75, 0.5].map((k) => fill(poly(oval(lobe[0], lobe[1], 120 * k, 80 * k, 24, 0.4)), '#F6C46A', ' fill-opacity=".18"')).join('');
  const outer = line(border, '#1E4A5C', 16) + line(border, CAPE.c, 12) + `<path d="${border}" fill="none" stroke="#EBD9B4" stroke-width="4" stroke-dasharray="6 7" stroke-linecap="round"/>` + band(S, P, 40, HIDE.c) + band(S, P, 12, HIDE.hi!);
  return mass([d], ROSE, { dx: -6, dy: -4, cast: folds, over: glow }) + outer;
};
/** Both great ears wrapped round him like a blanket (d = 1 the near one, crossing over the front; d = -1 the far one, under it):
 * grey hide outside, the saffron lining turned back along the crossing edge, the teal hem lying on the floor. Hinged at his
 * shoulder, so it can swing open on the bone. */
const BL_HINGE = (d: number): P3 => [d * 76, 70, 46];
const blanketArt = (v: View, d: number) => {
  const m = (q: P3): P3 => [q[0] * d, q[1], q[2] + (d > 0 ? 0 : -4)], at = (Q: P3[]) => Q.map((q) => v.at(m(q)));
  const path = (Q: P2[]) => 'M' + Q.map((q) => q.join(',')).join('L'), off = (Q: P2[], x: number, y: number): P2[] => Q.map((q) => [q[0] + x, q[1] + y]);
  // (round over the shoulder from his neck, bulging down his side, flaring onto the floor; the crossing edge runs from the
  //  neck down across his front, so it wraps him)
  const P = at([[2, 82, 62], [40, 70, 56], [84, 66, 48], [118, 84, 40], [134, 124, 34], [146, 170, 30], [164, 206, 24], [120, 216, 34], [60, 212, 46], [0, 216, 54], [-60, 210, 60], [-48, 170, 66], [-26, 124, 66]]);
  const SP = soften(P, 22), d0 = poly(SP);
  const lap = soften(at([[2, 82, 62], [-26, 124, 66], [-48, 170, 66], [-62, 212, 60]]), 10);
  const hemP = soften(at([[118, 86, 40], [134, 124, 34], [146, 170, 30], [164, 206, 24], [120, 217, 34], [60, 213, 46], [0, 217, 54], [-62, 211, 60]]), 14);
  const top = soften(at([[2, 82, 62], [40, 70, 56], [84, 66, 48], [118, 84, 40], [128, 104, 36]]), 10);
  const folds = ([[[86, 96, 46], [112, 160, 36], [126, 208, 30]], [[44, 96, 54], [54, 160, 50], [52, 208, 46]]] as P3[][]).map((F) => leaf(soften(at(F), 6), 8));
  return mass([d0], HIDE, { dx: -7, dy: -5, cast: folds, dusk: WARM })
    + line(path(hemP), '#1E4A5C', 16) + line(path(hemP), CAPE.c, 12) + `<path d="${path(hemP)}" fill="none" stroke="#EBD9B4" stroke-width="4" stroke-dasharray="6 7" stroke-linecap="round"/>`
    + ((W) => fill(W, ROSE.c) + line(W, HIDE.ink!, 2.5) + line(path(off(lap, -d * 5, 0)), ROSE.hi!, 4) + line(path(lap), HIDE.ink!, 2.5))(poly([...lap, ...lap.map((q, i): P2 => [q[0] - d * (8 + 30 * (i / (lap.length - 1)) ** 1.4), q[1]]).reverse()]))
    + line(path(top), HIDE.ink!, 16) + line(path(top), HIDE.c, 13) + line(path(off(top, 1, -3)), HIDE.hi!, 3);
};
/** His far ear hanging down his far side from his head to below his hip, folded over once at the top like a shawl. */
const farEarArt = (v: View) => {
  const P = ([[-40, -46, -30], [-100, -44, -34], [-150, 4, -34], [-170, 74, -32], [-162, 134, -30], [-132, 170, -28], [-84, 166, -26], [-50, 120, -22], [-34, 50, -22]] as P3[]).map((p) => v.at(p)), d = poly(soften(P, 12));
  const T = ([[-40, -46, -28], [-100, -44, -32], [-154, 20, -32], [-144, 50, -30], [-84, 42, -26], [-36, 30, -22]] as P3[]).map((p) => v.at(p)), top = poly(soften(T, 10));
  const B = soften(([[-140, 164, -28], [-84, 166, -26], [-50, 120, -22]] as P3[]).map((p) => v.at(p)), 10), border = 'M' + B.map((q) => q.join(',')).join('L');
  const over = mass([top], HIDE, { dx: -5, dy: -6, cast: [shift(top, 2, 9)] }); void border;
  return mass([d], HIDE, { ...lit(shadeOf(TORSO, v, 0.4), 'cloth', HIDE), dusk: WARM, over });
};
const TAIL: P3[] = [[0, 150, -56], [0, 164, -72], [0, 180, -78], [0, 194, -74]];
function tailArt(P: P2[]): string {
  const S = soften(P, 10), m = S.length - 1, e = S[m], tuft = [-1, 0, 1].map((k) => rope(soften([e, [e[0] + k * 4, e[1] + 9], [e[0] + k * 8, e[1] + 18]], 4), [4.5, 4, 3, 1.4])).join('');
  return mass([rope(S, S.map((_, i) => 5 - (i / m) * 1.6))], HIDE, { dx: -2, dy: -2 }) + mass([tuft], DEEP, { dx: -2, dy: -2 });
}
/** The floor puffs where a foot comes down. */
const puff = (F: Frame) => { const a = F.ankle; return [(a[0][0] + a[1][0]) / 2, F.ground] as P2; };
/** The trumpet's blast: puffs of air thrown out of the trunk's tip, each its own piece so they travel out one after another. */
const PUFFS: [number, number, number][] = [[66, 0, 58], [150, -58, 22], [140, 62, 18], [196, 8, 15]];
/** Drawn pointing right from a place inside the picture; the scene lays it at the tip, along the tip's heading. */
const PQ: P3 = [-130, 150, 0];
function puffArt(j: number): string {
  // (one big round white burst, and three small puffs flying off it)
  const [x, y, r] = PUFFS[j], c: P2 = [PQ[0] + x, PQ[1] + y];
  const lumps = j ? [[0, 0, 1], [-0.5, 0.3, 0.6], [0.4, -0.35, 0.55]] : [[0, 0, 1], [-0.55, -0.5, 0.55], [0.1, -0.72, 0.5], [0.66, -0.4, 0.52], [0.78, 0.25, 0.5], [0.35, 0.7, 0.52], [-0.35, 0.72, 0.5], [-0.75, 0.15, 0.5]];
  const blob = lumps.map(([u, w, k]) => poly(oval(c[0] + u * r, c[1] + w * r, r * k, r * k, 22)));
  return mass(blob, { c: '#FFFFFF', sh: '#A9A3BC', op: 0.5, hi: '#FFFFFF' }, { dx: -8, dy: -10 });
}
/** The hide: his great ear pulled down over him like a tent pitched on the floor; its rolled top edge sits just under his eyes and
 * its hem spreads on the floor (drawn in world units at his feet, H = the top edge's height above the floor). */
const TENT_H = 94;
const tentArt = (F: Frame) => {
  const [cx, gy] = puff(F), H = TENT_H, x0 = cx - 185, x1 = cx + 190;
  const top = Array.from({ length: 21 }, (_, i): P2 => { const u = i / 20, x = x0 + 40 + u * (x1 - x0 - 70); return [x, gy - H + 30 * (2 * u - 1) ** 4 - 18 * Math.sin(u * Math.PI)]; });
  const hem = Array.from({ length: 25 }, (_, i): P2 => { const u = i / 24, x = x1 + 30 - u * (x1 - x0 + 60); return [x, gy + 4 + 5 * Math.sin(u * Math.PI * 4) * u * (1 - u) * 4]; });
  const P = soften([...top, [x1 + 4, gy - H * 0.5], [x1 + 26, gy - 10], ...hem, [x0 - 26, gy - 10], [x0 + 4, gy - H * 0.5]], 14), d = poly(P);
  const roll = poly(soften([...top.map(([x, y], i): P2 => [x, y - 6 * Math.sin((Math.PI * i) / 20)]), ...top.slice().reverse().map(([x, y], i): P2 => [x, y + 3 + 11 * Math.sin((Math.PI * i) / 20)])], 6));
  const fold = (x: number, b: number) => leaf(soften([[x, gy - H + 30], [x + b, gy - H * 0.5], [x + b * 2.2, gy - 4]], 6), 9);
  const hemD = 'M' + hem.map((q) => q.join(',')).join('L');
  return mass([d], HIDE, { dx: -8, dy: -6, cast: [fold(cx - 70, -10), fold(cx + 10, 4), fold(cx + 100, 14)], dusk: WARM }) + fill(roll, HIDE.hi!) + line(roll, HIDE.ink!, 2) + line(hemD, '#1E4A5C', 14) + line(hemD, CAPE.c, 10) + `<path d="${hemD}" fill="none" stroke="#EBD9B4" stroke-width="3.5" stroke-dasharray="6 7" stroke-linecap="round"/>`;
};
const dust = (F: Frame) => { const [cx, gy] = puff(F); return [[-62, -6, 13], [-44, -14, 9], [-30, -4, 11], [30, -4, 11], [46, -13, 9], [64, -5, 13]].map(([x, y, r]) => fill(poly(oval(cx + x, gy + y, r, r * 0.7, 16)), '#E8E1F2', ' fill-opacity=".85"')).join(''); };


/** Content, the belly out, a hand resting on its side; the other hand up by his shoulder, open, half-warding the trunk off. */
const STANCE: Stance<SuitPose> = { deg: -36, pose: {
  still: true, xp: 'happy', post: { hip: -8, chest: -12, hips: -0.12, shoulders: 0.06 },
  arms: [{ s: [-52, 78, 0], e: [-82, 104, 4], h: [-62, 128, 34] }, { s: [52, 74, 0], e: [92, 48, 28], h: [112, 14, 44] }],
  legs: [[[-26, 152, 2], [-30, 176, 6], [-34, 199, 2]], [[30, 152, 0], [50, 176, 14], [60, 199, 6]]], feet: [{ yaw: -34, heel: 34 }, { yaw: 30 }],
  head: { x: 0, turn: 22, tilt: 4, gaze: [-0.5, 0.2] },
} };

// ---------- the scene
/** Where the cloak-ear is hinged on the head: it swings round this so the fist on its edge goes where his hand goes. */
const EAR_ROOT: P3 = [44, -36, -4], FL = { t: -9, th: 0, v: 0, s: 1 }, SG = { t: -9, x: 0, v: 0 }, BL = { t: -9, x: 0, v: 0 }, BZ = { at: -9, x: 0, y: 0 };
const OPEN = 2.9, LOOP = 12.1;
const T0 = { hide: OPEN + 0.35, peek: OPEN + 1.4, spot: OPEN + 2.25, open: OPEN + 3.0, hug: OPEN + 4.6, rear: OPEN + 6.7, blow: OPEN + 7.35, rock: OPEN + 8.2, settle: OPEN + 9.65, home: OPEN + 11.0 };
const T = { ...T0, creep: T0.peek, touch: T0.spot, hold: T0.hide, burst: T0.hug + 0.1, pat: T0.settle + 1.15 };
/** He pulls the ear round himself like a cloak and ducks into it: only his eyes over its edge. */
const HIDE_: Pose = { px: 8, py: 40, roll: 6, bend: 8, bend2: 6, tall: 0.86, press: 0.12, hy: -6, hr: 8, hp: -16, hh: 14, s0: -8, s1: -10, a0: 100, b0: 95, a1: 120, b1: 196, tk: 0, treach: 0, lid: 0.3, ears: -0.8, x1: 12 };
/** He leans out of it, up on one toe, the trunk feeling the air ahead. */
const PEEK: Pose = { px: -14, py: 14, roll: -6, bend: -5, bend2: -3, tall: 0.95, press: 0.02, hy: -10, hr: -12, hp: -2, hh: 2, a1: 48, b1: 256, treach: 0.6, y1: -18, heel1: 24, x1: 0 };
/** Someone's there: a hop on the spot, ears flung out. */
const SPOT: Pose = { px: -4, py: -12, roll: -2, bend: 2, bend2: 2, tall: 1.06, press: -0.04, hy: -4, hr: -4, hp: 6, hh: -6, ears: 0.9, y0: -28, y1: -28, heel0: 10, heel1: 10, a0: 100, b0: 95, a1: 30, b1: 262, treach: 0.2 };
/** Come in: a big step to them, the cloak thrown wide open over the space beside him, the trunk curling an invitation. */
const WIDE: Pose = { px: -10, py: -6, roll: -5, bend: -5, bend2: -6, tall: 1.1, press: -0.05, hy: -6, hr: -6, hp: 12, hh: -8, a0: 100, b0: 95, a1: -84, b1: 290, u1: 46, f1: 36, tcurl: 40, s1: -18, treach: 0.3, ears: 1, x0: -46, y0: 0, y1: 0, heel0: 0, heel1: 30 };
/** And wraps them in: back a step, the cloak swept closed round both, squeezed, laughing, the trunk round his face. */
const HUG: Pose = { u1: 28.458, f1: 21.6904, px: 10, py: 22, roll: 8, bend: 7, bend2: 6, tall: 0.93, press: 0.07, hy: 4, hr: 10, hp: -6, hh: 8, a0: 100, b0: 95, a1: 46, b1: 250, tk: 0.5, tcurl: 0, treach: 0, ears: -0.2, x0: 0, lid: 0.4 };
/** The trunk at his beard: he squeezes it all in, shoulders up, head down into them, both hands up. */
const HOLD: Pose = { px: -3, py: 6, roll: -3, bend: -4, bend2: -5, tall: 0.96, press: 0.03, hy: -4, hr: -6, hp: -6, hh: 6, s0: -6, s1: -6, a0: 150, b0: 286, a1: 52, b1: 266, tk: 1, lid: 0.55, ears: 0.2, cheek: 0.8 };
/** It bursts out: head back, belly forward, the hands flung wide. */
const BURST: Pose = { px: 6, py: -8, roll: 5, bend: 7, bend2: 9, tall: 1.03, press: -0.02, hy: 6, hr: 10, hp: 12, hh: -6, s0: -10, s1: -10, a0: 196, b0: 230, a1: 4, b1: 300, tk: 0, trear: 0.55, lid: 0.15, ears: 0.6, heel0: 20, cheek: 0 };
/** The trunk rears straight up and draws breath; he looks up at it, uneasy. */
const REAR: Pose = { px: 2, py: -4, roll: 1, bend: 2, bend2: 3, tall: 1.02, hy: 4, hr: 2, hp: 14, hh: -2, s0: -2, s1: -2, a0: 150, b0: 250, a1: 40, b1: 300, tk: 0, trear: 1, lid: 0, ears: 0.9 };
/** Blown back: rocked onto his heels, the barrel tipped back, toes up, arms windmilling forward. */
const BACK: Pose = { px: 22, py: -2, roll: 14, bend: 10, bend2: 10, twist: 6, tall: 1, hy: 8, hr: 14, hp: 10, hh: -4, s0: -6, s1: -6, a0: 210, b0: 200, a1: -14, b1: 320, heel0: -16, heel1: -12, tk: 0, trear: 0, tblow: 1, lid: 0.1, ears: -0.6 };
/** Rocked forward past the middle, on his toes, the arms back to catch it. */
const FORE: Pose = { px: -12, py: 4, roll: -8, bend: -8, bend2: -8, twist: -3, tall: 0.98, hy: -4, hr: -8, hp: -6, hh: 4, s0: 2, s1: 2, a0: 120, b0: 200, a1: 56, b1: 330, heel0: 24, heel1: 26, tblow: 0.25, ears: 0.5 };

const STEP = { a: 0.95, b: 1.5, c: 2.05, d: 2.4 };
const beats: Move[] = [
  // (the opening: he is out of the frame on the right; only the trunk comes in, straight out, sniffing)
  { at: -0.05, in: 0.01, feel: 'snap', to: { go: 520, treach: 0.85, hy: -16, hr: -4, ears: 0, a0: 14, b0: 20 } },
  { at: 0.15, in: 0.3, feel: 'pop', to: { treach: 1, hy: -20, px: -10 } },
  { at: 0.55, in: 0.14, feel: 'snap', to: { treach: 0.9, hy: -12, px: -4 } },
  // (three heavy steps in after it: each foot up, over, and down hard; the planted foot never slides)
  { at: STEP.a - 0.12, in: 0.3, feel: 'soft', to: { treach: 0 } },
  { at: STEP.a - 0.12, in: 0.12, feel: 'soft', to: { y0: -22, heel0: 18, press: -0.02 } },
  { at: STEP.a, in: 0.3, feel: 'soft', to: { go: 287, x1: 143, x0: -72, y0: 0, heel0: 0, roll: -4, px: 0, a0: 128.3705897218281, b0: 89.046160168148 } },
  { at: STEP.a + 0.3, in: 0.1, feel: 'snap', lag: { press: 0.06, ears: 0.03 }, to: { py: 9, press: 0.1, ears: 0.9 } },
  { at: STEP.b - 0.12, in: 0.12, feel: 'soft', to: { y1: -22, heel1: 18, py: 0, press: -0.03, ears: -0.3 } },
  { at: STEP.b, in: 0.3, feel: 'soft', to: { go: 143, x0: 72, x1: -72, y1: 0, heel1: 30, roll: 4 } },
  { at: STEP.b + 0.3, in: 0.1, feel: 'snap', lag: { press: 0.06, ears: 0.03 }, to: { py: 9, press: 0.1, ears: 0.9, hy: -4 } },
  { at: STEP.c - 0.12, in: 0.12, feel: 'soft', to: { y0: -22, heel0: 18, py: 0, press: -0.03, ears: -0.3 } },
  { at: STEP.c, in: 0.3, feel: 'soft', to: { go: 0, x1: 34, x0: 0, y0: -14, heel0: 26, roll: -3 } },
  { at: STEP.c + 0.3, in: 0.1, feel: 'snap', lag: { press: 0.06, ears: 0.03 }, to: { py: 9, press: 0.11, ears: 1, hy: 0 } },
  { at: STEP.d - 0.1, in: 0.1, feel: 'soft', to: { y1: -10 } },
  { at: STEP.d, in: 0.16, feel: 'soft', to: { x1: 0, y1: 0, roll: 0, py: 0, press: 0, ears: 0, treach: 0, hr: 0, hy: 0, px: 0 } },
  // (the round: he ducks into the cloak, peeks out, spots someone, throws it open for them, then hugs them in)
  { at: T.hide - 0.12, in: 0.12, feel: 'soft', to: { y1: -20, heel1: 16 } },
  { at: T.hide, in: 0.34, feel: 'soft', to: { ...HIDE_, y1: 0, heel1: 0, tnt: 1, tcurl: 200, ttip: -150, py: 24, hp: -8 }, lag: leads(0, 0.05, 0.1) },
  { at: T.peek - 0.12, in: 0.12, feel: 'soft', to: { y0: -20, heel0: 14 } },
  { at: T.peek, in: 0.3, feel: 'soft', to: { ...PEEK, tnt: 0, tcurl: 0, ttip: 0, y0: 0, heel0: 0 }, lag: leads(0, 0.06, 0.1) },
  { at: T.spot - 0.1, in: 0.1, feel: 'snap', to: { py: 22, press: 0.08, tall: 0.94 } },
  { at: T.spot, in: 0.16, feel: 'pop', to: { ...SPOT, y0: 0, y1: 0, heel0: 0, heel1: 0 }, lag: { ears: 0.05 } },
  { at: T.open - 0.2, in: 0.18, feel: 'soft', to: { y0: -24, heel0: 18, py: 26, press: 0.12, tall: 0.9 } },
  { at: T.open, in: 0.32, feel: 'pop', to: { ...WIDE, sf: 1 }, lag: leads(0, 0.04, 0.09) },
  { at: T.hug - 0.1, in: 0.1, feel: 'soft', to: { y0: -18, heel0: 14 } },
  { at: T.hug, in: 0.26, feel: 'pop', to: { ...HUG, sf: 0, bl: 1, a1: 10, b1: 210, lid: 0 }, lag: leads(0, 0.03, 0.08) },
  { at: T.rear - 0.12, in: 0.12, feel: 'soft', to: { y1: -22, heel1: 16 } },
  { at: T.rear, in: 0.3, feel: 'soft', to: { ...REAR, y1: 0, heel1: 0, bl: 1, a1: 10, b1: 210 }, lag: { trear: 0, tk: 0, hp: 0.06, a0: 0.08, a1: 0.08 } },
  { at: T.blow, in: 0.16, feel: 'snap', to: { ...BACK, y1: -18, heel1: 12, bl: 0, sf: 1 }, lag: { trear: 0, tblow: 0, ears: 0, px: 0.02, roll: 0.03, a0: 0.06, a1: 0.06, b0: 0.08, b1: 0.08 } },
  // (startled: up on his toes, eyes wide, trunk straight up, ears at their widest, held)
  { at: T.blow + 0.22, in: 0.2, feel: 'pop', to: { px: 4, py: -16, roll: 2, bend: -4, bend2: -6, twist: 0, tall: 1.1, press: -0.06, hy: 0, hr: 0, hp: 16, hh: -8, a1: -60, b1: 300, heel0: 22, heel1: 24, y0: 0, y1: 0, trear: 1, tblow: 0, ears: 1, sup: 1 } },
  // (then he sinks down slowly and looks round to see who did that: one way, then the other)
  { at: T.rock - 0.12, in: 0.12, feel: 'soft', to: { y0: -22, heel0: 16 } },
  { at: T.rock, in: 0.55, feel: 'soft', to: { ...FORE, px: -6, py: 10, roll: -3, bend: 2, bend2: 2, twist: 0, tall: 0.95, hy: -16, hr: -8, hp: 2, y0: 0, heel0: 0, y1: 0, heel1: 0, trear: 0, tblow: 0, sup: 0, ears: 0.3 } },
  { at: T.rock + 0.55, in: 0.12, feel: 'soft', to: { y1: -18, heel1: 14 } },
  { at: T.rock + 0.67, in: 0.4, feel: 'soft', to: { hy: 16, hr: 6, px: 6, roll: 3, y1: 0, heel1: 0 } },
  { at: T.rock + 1.2, in: 0.2, feel: 'soft', to: { sf: 0 } },
  { at: T.settle, in: 0.2, feel: 'pop', to: { px: 0, roll: 0, bend: -2, bend2: -2, twist: 0, heel0: 0, heel1: 30, press: 0.06, hy: 0, hr: -4, hp: -2, hh: 2, ears: 0.4, tblow: 0 } },
  { at: T.settle + 0.55, in: 0.3, feel: 'soft', to: { press: 0, ears: 0 } },
  // (the trunk pats his cheek, sorry; he grins)
  { at: T.pat, in: 0.3, feel: 'soft', to: { hr: 6, hy: -3, lid: 0.3, a1: -40, b1: 290 } },
  { at: T.home, in: 0.45, feel: 'soft', to: 'rest', lag: { tk: 0.06, ears: 0.1 } },
];

export const elephantA: Costume = {
  id: 'elephantA', who: { body: 0, skin: 2, hair: 1, beard: 1 }, stance: STANCE, heads: [0], swaps: [],
  film: { bg: 'F4E3BE', at: [0, -10], high: 720 },
  own: (F) => { const [cx, gy] = puff(F); return { dust: { on: 'world', at: [cx, gy, 0] }, tnt: { on: 'world', at: [cx, gy, 0] }, blast: { on: 'world', at: PQ }, flp: { on: 'head', at: EAR_ROOT }, sail: { on: 'head', at: EAR_ROOT }, sail0: { on: 'head', at: [-EAR_ROOT[0], EAR_ROOT[1], EAR_ROOT[2]] }, bl0: { on: 'chest', at: BL_HINGE(-1) }, bl1: { on: 'chest', at: BL_HINGE(1) } }; },
  chains(F) {
    const B = (...p: P3[]) => F.body(...p);
    return {
      tail: { on: 'pelvis', s: { pts: B(...TAIL).map(flat), firm: [24, 14], keep: 0.6, most: 0.32 } },
      ear0: { on: 'head', s: { pts: F.inHead(...EARPTS(-1)), firm: [36, 24], keep: 0.4, most: 0.35 } },
      ear1: { on: 'head', s: { pts: F.inHead(...EARPTS(1)), firm: [36, 24], keep: 0.4, most: 0.35 } },
      trunk: { on: 'head', s: { pts: F.inHead(...TRUNK), firm: [60, 40], keep: 1 } },
    };
  },
  body(f, F, k) {
    const v = F.view, legs = F.pose.legs, L = legTube([31, 30.5, 29, 28, 27.5]), D = legs.map((q) => tube(L.pts(q), L.w, v, 9)), torso = TORSO.outline(v), collarD = COLLAR.outline(v);
    const tail = tailArt(TAIL.map((p) => v.at(p)));
    const bib = mass([TORSO.patch(soften([[-44, 64], [-44, 86], [-58, 106], [-66, 128], [-58, 150], [-30, 163], [0, 167], [30, 163], [58, 150], [66, 128], [58, 106], [44, 86], [44, 64]], 7), v)], PALE, { dx: -8, dy: -7, hi: 0 });
    const folds = [96, 112].map((y) => fill(TORSO.patch(soften([[-34, y], [-10, y + 3], [14, y + 2], [30, y - 1], [12, y + 1], [-10, y + 0.5]], 6), v), PALE.sh, ' fill-opacity=".22"')).join('');
    const [h, kn, a] = legs[F.near].map((p) => v.at(p)), side = [54, 74, 96, 118, 134].map((y): P2 => [v.x(TORSO.pt(Math.round(-v.deg) + 30 + (y > 110 ? (y - 110) * 0.35 : 0), y)), y]), day = poly([...soften([...side, [h[0] + 18, h[1] + 8], [kn[0] + 14, kn[1] - 2], [(kn[0] + a[0]) / 2 + 12, (kn[1] + a[1]) / 2], [a[0] + 10, a[1] + 8]], 9), [-260, 240], [-260, 40]]);
    const far = F.far, near = F.near, trunkDeep = deepLathe(TORSO, v), nearLeg = deepEgg([28, 170, 4], [34, 40, 30], v), wraps = [0, 1].map((i) => ankleWool(k, i as 0 | 1, DEEP, { w: 31, points: 8, len: 1 }));
    const foot = (i: 0 | 1) => k.foot(i, padFoot(k, i, HIDE, '#D9CFEA', { toes: [[-15, 11], [0, 12], [15, 11]], long: 0.8, cast: [shift(wraps[i].D, 2, 4)] })), wrap = (i: 0 | 1) => ({ name: `wrap${i}`, svg: wraps[i].svg, on: `cuff${i}`, cell: 40 });
    const cuff = (i: 0 | 1) => clothCuff(k, i, { tone: ROSE, trim: '#C9703E', w: [16, 19.5], long: 14, back: 11 });
    const [skinC, skinS] = COSTUME_KIT.skin[f.skin] as unknown as [string, string], tone: Tone = { c: skinC, sh: skinS, op: 0.95, ink: '#6E3424', inkW: 1.6 };
    return [
      ...k.floor({ rx: 100 }),
      { name: 'dust', svg: dust(F), on: 'dust', placed: true, cell: 40 },
      { name: 'tail', svg: tail, on: (p) => F.onChain('tail', p), cell: 7 },
      // (his far arm stays inside the cloak all the time: only the near hand acts)
      ...PUFFS.map((_, j) => ({ name: `puff${j}`, svg: puffArt(j), on: 'blast', placed: true, cell: 40, fade: `puff${j}` })),
      { name: 'farEar', svg: farEarArt(v), on: 'chest', cell: 8, fade: 'flf' },
      { name: 'sail0', svg: sailArt(v, -1, 0.6), on: 'sail0', cell: 8, fade: 'sf' },
      { name: 'legFar', svg: mass([D[far]], HIDE, { dx: -10, dy: -6, cast: [shift(torso, 3, 9), pinch(v, legs[far])] }), on: (p) => F.leg(far, p[0], p[1]), cell: 7 }, foot(far), wrap(far),
      { name: 'body', svg: mass([torso, D[near]], HIDE, { ...lit(shadeOf(TORSO, v, 0.36), 'cloth', HIDE), cast: [shift(collarD, 3, 8), pinch(v, legs[near])], inner: bib + folds, dusk: WARM }), deep: (x, y) => trunkDeep(x, y) * (1 - soft((y - 150) / 22)) + nearLeg(x, y) * soft((y - 150) / 22), on: (p) => (p[1] < 150 ? F.trunk(p[1]) : F.leg(near, p[0], p[1])), morph: [k.breath()], cell: 6.5 }, foot(near), wrap(near),
      { name: 'collar', svg: mass([collarD], ROSE, { dx: -99, dy: 0, lit: [shift(COLLAR.outline(v), -24, 6)], cast: [headShade(f, v, F.pose, 4, 13)] }), deep: deepLathe(COLLAR, v), on: 'chest', cell: 10 },
      'head',
      { name: 'flap', svg: flapArt(v, ((w) => [w[0] - 6, w[1] - 46, w[2]] as P3)(F.wrist(1))), on: 'flp', cell: 8, fade: 'flf' },
      { name: 'sail', svg: sailArt(v), on: 'sail', cell: 8, fade: 'sf' },
      ...[...k.hand(1, { tone }), k.arm(1, [21, 18.5, 16.5], HIDE), cuff(1)].map((x) => (typeof x === 'string' ? x : { ...x, fade: 'arf' })),
      { name: 'blank0', svg: blanketArt(v, -1), on: 'bl0', cell: 8, fade: 'blf' },
      { name: 'blank1', svg: blanketArt(v, 1), on: 'bl1', cell: 8, fade: 'blf' },
      { name: 'tent', svg: tentArt(F), deep: () => 400, on: 'tnt', placed: true, cell: 30, fade: 'tnt' },
    ];
  },
  head(f, v, k, s) {
    const z = (p: P3) => v.z(p), P = TRUNK.map((p) => v.at(p)), trunk = trunkArt(P), earZ = (i: number) => z(EARC(i ? 1 : -1)), ear = (i: number) => k.hang(`ear${i}`, earArt(v, i ? 1 : -1), { deep: () => earZ(i) }), behind = [0, 1].filter((i) => earZ(i) < 0);
    const [well, face, hood] = HOOD.pieces(f, v, { on: brow(v) });
    const front: [number, ReturnType<typeof hoodEye>][] = [
            [z([0, 0, 100]) + 60, [k.hang('trunk', trunk, { deep: () => z([0, 0, 100]) + 60, cell: 6, box: [-320, -460, 420, 520] })]],
    ];
    void ear; void behind; void tusk;
    // (where the ears leave the head: two teal lobes behind the hood that run on into the cloak)
    const lobe = (d: number) => ({ name: `lobe${d > 0 ? 1 : 0}`, svg: ((E) => mass([E], HIDE, { dx: -6, dy: -5, inner: fill(new Egg([d * 100, -46, -14], [36, 62, 8], 4 * d, d * 18, 0).outline(v), ROSE.c, ' fill-opacity=".85"') }) + line(E, HIDE.ink!, 2))(new Egg([d * 96, -46, -16], [52, 84, 10], 4 * d, d * 18, 0).outline(v)), deep: () => -60, on: 'head', fade: 'lbf' } as never);
    return [lobe(-1), well, face, hood, ...front.sort((a, b) => a[0] - b[0]).flatMap((q) => q[1]), { name: 'folds', svg: rootArt(v, P), deep: () => z([0, 0, 100]) + 70, on: 'head', cell: 9 } as never];
  },
  play: {
    open: OPEN, loop: LOOP, base: { lid: 0.2, heel0: 26, y0: -14, heel1: 30, tcurl: 0, sf: 0, tnt: 0, ttip: 0, lbf: 1, bl: 0, sup: 0 }, beats, lag: { tail: 0.05, ears: 0.04 },
    faces: {
      come: { xp: 'think', gaze: [0.75, 0.35], act: { mouth: 'smile', brow: [[0, 0, 0.4], [8, -0.2, 0.6]] } },
      calm: { xp: 'happy', gaze: [-0.5, 0.2] }, shy: { xp: 'wow', gaze: [0.35, -0.15], act: { mouth: 'smile' } }, curious: { xp: 'think', gaze: [-1, -0.1] }, step: { xp: 'happy', gaze: [-0.6, 0] },
      uh: { xp: 'wow', gaze: [-0.7, 0.6], act: { mouth: 'oh' } },
      hold: { xp: 'happy', gaze: [-0.4, 0.5], act: { mouth: 'flat', lids: { l: [0.66, 0.7], r: [0.66, 0.7], arch: 0.8 } } },
      laugh: { xp: 'excited', gaze: [0, -0.6], act: { mouth: 'cheer', lids: { l: [1, 1], r: [1, 1], arch: 1, shut: true } } },
      uneasy: { xp: 'wow', gaze: [-0.3, -1], act: { mouth: 'worry', lids: { l: [0, 0.2], r: [0, 0.2] } } },
      blown: { xp: 'wow', gaze: [0, -0.9], act: { mouth: 'gasp' } }, look: { xp: 'wow', gaze: [-1, 0.1], act: { mouth: 'oh' } }, look2: { xp: 'think', gaze: [1, 0], act: { mouth: 'oh' } }, dizzy: { xp: 'happy', gaze: [0.2, -0.4], act: { mouth: 'oh' } },
      snug: { xp: 'happy', gaze: [0, 0], act: { mouth: 'smile', lids: { l: [1, 1], r: [1, 1], arch: 0.7, shut: true } } },
      grin: { xp: 'excited', gaze: [-0.6, -0.1], act: { mouth: 'smile' } }, part: { xp: 'excited', gaze: [-0.3, -0.2], act: { mouth: 'part' } },
    },
    // (the still: "come in": warm, one brow up, eyes to the space under the cloak)
    mood: [[0, 'curious'], [0.9, 'step'], [STEP.d, 'come'], [T.hide - 0.05, 'shy'], [T.peek, 'curious'], [T.spot - 0.05, 'uh'], [T.open, 'come'], [T.hug, 'laugh'], [T.hug + 0.5, 'snug'], [T.rear - 0.05, 'uneasy'], [T.blow, 'blown'], [T.rock, 'look'], [T.rock + 0.6, 'look2'], [T.settle + 0.1, 'grin'], [T.home, 'come']],
    // (the still: the far hand on his hip, the near one gripping the lifted edge; the film's own hands come back with the film)
    hands: [[[0, 'half'], [STEP.a + 0.2, 'hip'], [T.hide - 0.05, 'half'], [T.open, 'open'], [T.hug, 'half'], [T.home + 0.2, 'hip']], [[0, 'fist']]],
    play({ t, C, beats }) {
      // (while only the trunk looks in, his far hand stays down out of sight)
      if (t < 1.4) { const k = 1 - soft((t - 0.75) / 0.5); C.a0 += 70 * k; C.b0 += 50 * k; }
      // (he holds it in: little trembles growing; then the belly shakes with the laugh)
      const shiver = beats(T.hold + 0.3, 9, 0.07) * Math.min(1, Math.max(0, (C.tk - 0.5) * 2)), laugh = beats(T.burst + 0.2, 6, 0.12);
      { const w = soft((t - T.hug - 0.5) / 0.4) * (1 - soft((t - T.rear + 0.1) / 0.3)); C.roll += w * 4.5 * Math.sin((t - T.hug) * 3.4); C.hr += w * 5 * Math.sin((t - T.hug) * 3.4 - 0.5); C.px += w * 5 * Math.sin((t - T.hug) * 3.4); }
      C.py += shiver * 1.2 + laugh * 3; C.tk += beats(T.pat + 0.32, 3, 0.2) * 0.14; C.press += laugh * 0.02; C.s0 += shiver * 1.5; C.s1 += shiver * 1.5; C.hp += laugh * 2;
    },
    will({ t, C, K }) {
      // (the trunk: its shape mixed from the poses, a sniff, a tickle wiggle and a slow wave of its own at the tip, then every
      //  link's turn on the one before kept round)
      const sniff = t < 0.9 ? Math.sin(t * 22) * 5 : 0, tickle = Math.sin(t * 30) * 3.5 * Math.max(0, C.tk - 0.6) * 2.5, H = SHAPE.rest.slice();
      const by = (P: number[], w: number) => { if (w) for (let i = 0; i < 8; i++) H[i] += (P[i] - H[i]) * w; };
      by(SHAPE.reach, C.treach ?? 0); by(SHAPE.tick, C.tk ?? 0); by(SHAPE.rear, C.trear ?? 0); by(SHAPE.blow, C.tblow ?? 0);
      for (let i = 0; i < 8; i++) H[i] += ((sniff + tickle) * i) / 7 + 3 * Math.sin(t * 1.7 - i * 0.6) * (i / 7) + (C.tcurl ?? 0) * (i / 7) * (i / 7) + (C.ttip ?? 0) * Math.max(0, (i - 4) / 3);
      const tipFree = Math.abs(C.ttip ?? 0) / 3; for (let i = 1; i < 8; i++) { const lim = TURN + (i > 4 ? tipFree : 0); H[i] = H[i - 1] + Math.max(-lim, Math.min(lim, H[i] - H[i - 1])); }
      for (let i = 1; i < 9; i++) K.trunk.bend[i] = [((H[i - 1] - (i === 1 ? TB : H[i - 2])) * Math.PI) / 180, 0];
      for (let i = 1; i < 3; i++) { K.ear0.bend[i] = [C.ears * (i === 1 ? 0.5 : 0.25), 0]; K.ear1.bend[i] = [-C.ears * (i === 1 ? 0.5 : 0.25), 0]; }
      // (laid by its own springs, one per link, a little softer towards the tip: it leads with its root and the tip follows through)
      const dt = t - TS.t; TS.t = t;
      if (!(dt > 0 && dt < 0.1)) { TS.h = H.slice(); TS.v = H.map(() => 0); }
      else for (let i = 0; i < 8; i++) { const w = 30 - i * 2.2, n = Math.max(1, Math.ceil(dt / 0.004)), h = dt / n; for (let j = 0; j < n; j++) { TS.v[i] += (w * w * (H[i] - TS.h[i]) - 2 * 0.72 * w * TS.v[i]) * h; TS.h[i] += TS.v[i] * h; } }
      for (let i = 1; i < 8; i++) { const lim = TURN + 4 + (i > 4 ? Math.abs(C.ttip ?? 0) / 3 : 0); TS.h[i] = TS.h[i - 1] + Math.max(-lim, Math.min(lim, TS.h[i] - TS.h[i - 1])); }
    },
    own(q) {
      { // (the great ears open on a heavy spring: late, past and back; seen while open at all)
        const C = q.C as Record<string, number>, g0 = C.sf ?? 0, dt = q.now - SG.t;
        if (dt <= 0 || dt > 0.1) Object.assign(SG, { x: g0, v: 0 }); else for (let k = 0, n = Math.ceil(dt / 0.004); k < n; k++) { const h = dt / n; SG.v += (110 * (g0 - SG.x) - 10 * SG.v) * h; SG.x += SG.v * h; }
        SG.t = q.now; const g = SG.x, tn = C.tnt > 0.5;
        // (the blanket: both ears swing shut over his front from wide open, and burst open again on the sneeze)
        const b0 = C.bl ?? 0, bt = q.now - BL.t;
        if (bt <= 0 || bt > 0.1) Object.assign(BL, { x: b0, v: 0 }); else for (let k = 0, n = Math.ceil(bt / 0.004); k < n; k++) { const h = bt / n; BL.v += (130 * (b0 - BL.x) - 13 * BL.v) * h; BL.x += BL.v * h; }
        BL.t = q.now; const bl = BL.x, wrapped = bl > 0.52, on = g > 0.04 && bl < 0.85;
        q.p.blf = wrapped ? 1 : 0; q.p.arf = wrapped ? 0 : 1; q.p.sf = on ? 1 : 0; q.p.tnt = tn ? 1 : 0; q.p.flf = (on && g > 0.22) || tn || wrapped ? 0 : 1; q.p.lbf = on || wrapped ? 0 : 1;
        for (const [nm, d] of [['bl0', -1], ['bl1', 1]] as const) { const D = q.P[nm], u = Math.min(1.08, bl), r = (1 - u) * 18 * -d, sx = Math.max(0.12, 2 * u - 1) * (u < 0.5 ? -1 : 1) || 0.12; q.P[nm] = mat(mul(grown(turned(r), Math.max(0.06, 2 * u - 1), 1), D), [D[9], D[10], D[11]] as V3); void sx; }
        for (const [nm, d] of [['sail', 1], ['sail0', -1]] as const) { const D = q.P[nm], sc = d > 0 ? 0.9 + 0.1 * g : 0.62 + 0.38 * g, r = ((1 - Math.min(1.1, g)) * 34 - 26 * (C.sup ?? 0)) * d; let M = mat(mul(grown(turned(r), sc, sc), D), [D[9], D[10], D[11]] as V3);
          { const gy = puff(q.F)[1], low = M[10] + Math.abs(M[3]) * 330 + M[4] * 200, top = M[10]; if (low > gy - 4 && low > top + 1) { const k = Math.max(0.5, (gy - 4 - top) / (low - top)); M = mat(mul(grown(turned(0), 1, k), M), [M[9], M[10], M[11]] as V3); } }
          q.P[nm] = M; }
      }
      { // (the ear swings about its hinge, and stretches a little, so the fist on its edge is where his hand is)
        const D = q.P.flp, W = q.F.wrist(1), r0: P2 = [W[0] - EAR_ROOT[0], W[1] - EAR_ROOT[1]], a: P2 = [D[0] * r0[0] + D[1] * r0[1], D[3] * r0[0] + D[4] * r0[1]], H = q.P.hand1, b: P2 = [H[9] - D[9], H[10] - D[10]];
        const th0 = Math.max(-18, Math.min(16, ((((Math.atan2(b[1], b[0]) - Math.atan2(a[1], a[0])) * 180) / Math.PI + 540) % 360) - 180)), s0 = Math.max(0.62, Math.min(1.2, Math.hypot(b[0], b[1]) / (Math.hypot(a[0], a[1]) || 1)));
        // (the ear is heavy: it starts a little after the fist and settles last, with a small swing past)
        const dt = q.now - FL.t; if (dt <= 0 || dt > 0.1) Object.assign(FL, { th: th0, v: 0, s: s0 }); else for (let k = 0, n = Math.ceil(dt / 0.004); k < n; k++) { const h = dt / n; FL.v += (200 * (th0 - FL.th) - 16 * FL.v) * h; FL.th += FL.v * h; FL.s += (s0 - FL.s) * Math.min(1, h * 14); }
        FL.t = q.now; const th = FL.th, s = FL.s;
        q.P.flp = mat(mul(grown(turned(th), s, s), D), [D[9], D[10], D[11]] as V3);
        { const M = q.P.flp, gy = puff(q.F)[1], low = M[10] + M[3] * 220 + M[4] * 270, top = M[10]; if (low > gy - 6 && low > top + 1) { const k = Math.max(0.55, (gy - 6 - top) / (low - top)); q.P.flp = mat(mul(grown(turned(0), 1, k), M), [M[9], M[10], M[11]] as V3); } }
      }
      // (each heavy step puffs the floor once)
      const { now, P, F } = q, [cx, gy] = puff(F), lands = [STEP.a + 0.3, STEP.b + 0.3, STEP.c + 0.3], g = Math.max(...lands.map((l) => { const u = (now - l) / 0.4; return u > 0 && u < 1 ? u : -1; }));
      P.dust = mat(grown(turned(0), g > 0 ? 0.5 + g * 0.9 : 0.001, g > 0 ? (0.6 + g * 0.6) * (1 - g * g) + 0.001 : 0.001), [cx, gy, 0] as V3);
      { // (the trunk laid link by link in the head's plane at the headings of TS)
        const K = q.K.trunk as unknown as { p: V3[]; m: Float64Array[]; seg: V3[] }, Hm = P.head;
        for (let i = 1; i < 9 && TS.h.length; i++) {
          const w = ((TS.h[i - 1] - TB) * Math.PI) / 180, c = Math.cos(w), d = Math.sin(w), g = K.seg[i], l: V3 = [g[0] * c - g[1] * d, g[0] * d + g[1] * c, g[2]], o = K.p[i - 1], M = K.m[i - 1];
          K.p[i] = [0, 1, 2].map((r) => o[r] + Hm[r * 3] * l[0] + Hm[r * 3 + 1] * l[1] + Hm[r * 3 + 2] * l[2]) as V3;
          for (let r = 0; r < 3; r++) { M[r * 3] = Hm[r * 3] * c + Hm[r * 3 + 1] * d; M[r * 3 + 1] = Hm[r * 3 + 1] * c - Hm[r * 3] * d; M[r * 3 + 2] = Hm[r * 3 + 2]; }
          M[9] = o[0]; M[10] = o[1]; M[11] = o[2];
        }
      }
      { const T8 = q.K.trunk.p, a = T8[7], b = T8[8]; P.blast = mat(turned((Math.atan2(b[1] - a[1], b[0] - a[0]) * 180) / Math.PI), [b[0], b[1], 0] as V3); }
      // (the blast: each puff shows a moment after the one before, then thins away)
      for (let j = 0; j < 4; j++) { const u = (q.t - T.blow - 0.1 - (j ? 0.08 : 0)) / 0.9; q.p[`puff${j}`] = u > 0 && u < 1 ? Math.min(1, (1 - u) / 0.35) : 0; }
      { // (the burst leaves the tip where it was blown, then drifts off up to the left, spreading as it thins)
        const u = Math.max(0, Math.min(1, (q.t - T.blow - 0.1) / 0.9)), sc = 0.3 + 0.7 * (1 - (1 - u) ** 3);
        if (q.t < T.blow + 0.1 || BZ.at !== T.blow) Object.assign(BZ, { at: q.t >= T.blow + 0.1 ? T.blow : -9, x: P.blast[9] - 50, y: P.blast[10] + 40 });
        const e = 1 - (1 - u) ** 2; P.blast = mat(mul(grown(turned(0), sc, sc), turned(0)), [BZ.x - 120 * e, BZ.y - 50 * e, 0] as V3);
      }
      watch(q, [[0, 0], [0.9, 1], [STEP.d, 1], [T.creep, 2], [T.touch, 3], [T.burst, 1], [T.rear, 2], [T.settle, 1], [T.pat, 3], [T.home + 0.3, 1]], [1.2, T.creep - 0.1, T.settle + 0.3, T.home + 0.1]);
      void line;
    },
  },
};
export type { Pose };
