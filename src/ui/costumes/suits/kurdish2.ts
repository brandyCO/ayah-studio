// The Kurdish man, round two: the host. Two great bells of trouser, a sash wound round and round him, a turban as broad as his
// shoulders, and a brass tray of tea held up on his fingertips.
// Its shape in plain black: a disc in the air with two glasses on it, an arm thrown out to you, two bells below.
// His feeling: whoever comes in is the guest he has been waiting for. The joke: he will do anything for you with that tray
// up there, and not a drop is spilled.
import { Egg, Lathe, View, fill, inside, leaf, line, mass, oval, poly, shift, soften, type P2, type P3, type Tone } from '../../costume3d';
import { headShade, type Fig } from '../common';
import { HEAD, deepEgg, deepLathe, type Art, type Costume, type Kit, type Move, type Piece, type Pose } from '../kit/build';
import { flat, mix, soft, turned, type Stance, type SuitPose } from '../kit/frame';
import { HANDS, type Shape } from '../kit/hand';
import { bareDeep, bareFace, clothCuff, footAt, n2 as n } from '../kit/parts';
import { cuffLine, elbowFolds, inkArm, lit, turned as round } from '../kit/stuff';
import type { V3 } from '../../rig/skeleton';
import { mat } from '../../rig/skeleton';

export const BLUE: Tone = { c: '#2F6BD0', sh: '#150F55', op: 0.5, hi: '#86BBFA', back: '#5C66D2', ink: '#141243' }, RED: Tone = { c: '#E23C49', sh: '#520838', op: 0.5, hi: '#FF9384', back: '#C4447C', ink: '#470C28' }, GOLD: Tone = { c: '#FBB43E', sh: '#8A2A1C', op: 0.5, hi: '#FFE9A8', back: '#E88A4E', ink: '#4A1420', inkW: 1.1 };
const CREAM: Tone = { c: '#FFF8EA', sh: '#8A62A8', op: 0.32, hi: '#FFFFFF', back: '#EFCBCB', ink: '#3E2A55' }, SKIN: Tone = { c: '#F5B092', sh: '#B4566A', op: 0.55, hi: '#FFD9C2', back: '#EE9C8C', ink: '#6B2A2C' }, SOLE: Tone = { c: '#B9742A', sh: '#4E1418', op: 0.5, ink: '#3E1420' };
const WOOLLY: Tone = { c: '#FFEBC4', sh: '#8A4A6E', op: 0.42, hi: '#FFFFFF', back: '#F0B9A4', ink: '#43233F' };
const NAVY = '#232C63', PETAL = ['#FFD166', '#FFF6E4', '#59BFA0'];

const STANCE: Stance<SuitPose> = { deg: 24, pose: {
  still: true, xp: 'happy', post: { hip: -15, chest: 9, hips: 0.14, shoulders: -0.2 },
  arms: [{ s: [-48, 80, 0], e: [-116, 92, 4], h: [-148, 24, 4] }, { s: [48, 86, 0], e: [100, 108, 10], h: [150, 72, 40] }],
  legs: [[[-24, 138, 2], [-34, 168, 8], [-34, 199, 4]], [[24, 138, 0], [48, 166, 10], [66, 199, 12]]], feet: [{ yaw: -8 }, { yaw: 34 }],
  head: { turn: -6, tilt: 8, y: -1, gaze: [0.35, 0.1] },
} };

const CHEST = new Lathe([[50, 31, 27], [60, 47, 39], [74, 58, 47], [92, 57, 46], [108, 51, 42], [124, 46, 39], [142, 46, 39]]);
/** The sash: three turns of cloth, each bulging over the next. */
const SASH = new Lathe([[103, 47, 40], [107, 53, 45], [112, 55.5, 47], [116.4, 53.4, 45.2], [117.6, 53.8, 45.6], [122, 58, 49], [127, 57.4, 48.4], [129.4, 55.4, 46.8], [130.6, 55.8, 47.2], [135, 58, 49], [140, 55.6, 47], [145, 49, 41]]);
/** A trouser leg: gathered in at the waist and the ankle, a great bell between. */
const bell = (d: number, [X, Y, Z]: P3) => new Lathe(([[112, 8, 20, 24, 0], [122, 24, 37, 26.5, 0], [136, 40, 47, 29, 0], [152, 48, 52, 31, 0], [166, 50, 51, 32.5, 0], [174, 47, 46, 34, 1], [184, 37.5, 38, 35, 2], [190, 27.5, 29, 35, 2], [194, 21.5, 23, 35, 2]] as [number, number, number, number, number][])
  .map(([y, a, b, x, z]) => { const k = Math.min(1, Math.max(0, (y - 124) / 72)); return [y + Y * k, a, b, d * x + X * k, z + Z * k]; }));
const FELT = new Lathe([[46, 32, 29], [58, 48, 41], [72, 61, 50], [92, 60.5, 49.5], [108, 54.5, 45.5], [126, 51, 43]]), KNOT = 50;

/** The stripes woven into his cloth: fine lines that run down it. */
const woven = (L: Lathe, v: View, at: number[], y0: number, y1: number, w = 1.5) => at.map((t) => line(L.line(Array.from({ length: 13 }, (_, i): P2 => [t, y0 + ((y1 - y0) * i) / 12]), v), '#1D3F9A', w, ' stroke-opacity=".5"')).join('');
export function trousers(k: Kit) {
  const v = k.F.view, H = k.F.pose, near = k.F.near, D = [0, 1].map((i) => { const a = H.legs[i][2], d = i ? 1 : -1; return bell(d, [a[0] - d * 35, a[1] - 199, a[2] - 2]); }), sash = SASH.outline(v);
  const band = [0, 1].map((i) => { const [X, Y, Z] = H.legs[i][2]; return new Lathe([[184 + Y - 199, 21, 23, X, Z], [186 + Y - 199, 24, 26, X, Z], [189 + Y - 199, 25.4, 27.4, X, Z], [193 + Y - 199, 25.4, 27.4, X, Z], [196 + Y - 199, 24, 26, X, Z], [198 + Y - 199, 21, 23, X, Z]]); });
  const leg = (i: 0 | 1): Piece => {
    const l = D[i], d = i ? 1 : -1, out = l.outline(v), crease: string[] = [], y0 = H.legs[i][2][1];
    // (gathers: long ones falling from the sash, short ones rising from the band)
    for (const [t, y1, b] of [[-100, 162, 8], [-62, 150, -9], [-18, 168, 8], [30, 152, -8], [74, 166, 9], [116, 154, 6]]) crease.push(l.fold([[t * d, 136], [(t + b * 0.5) * d, (136 + y1) / 2], [(t + b * 2) * d, y1]], v, 5));
    for (const [t, y, b] of [[-96, 170, -6], [-52, 178, 5], [-14, 166, -7], [28, 177, 6], [68, 168, -6], [108, 176, 5]]) crease.push(l.fold([[t * d, y0], [(t + b * 0.5) * d, (y0 + y) / 2], [(t + b * 2) * d, y]], v, 5));
    const side = d * 9;
    return { name: `leg${i}`, svg: mass([out], BLUE, { ...lit(round(l, v, 0.36), 'cloth', BLUE, { k: 0.8 }), under: woven(l, v, Array.from({ length: 13 }, (_, j) => (j * 27 - 170) * d), 124, 200), cast: [shift(sash, -5, 9), shift(sash, 5, 9), ...crease, ...(i === near ? [] : [shift(D[near].outline(v), 6, 4)])], marks: fill(crease.join(''), BLUE.ink!, ' fill-opacity=".55"') }), on: k.F.bag(i), deep: deepLathe(l, v), cell: 7,
      morph: [{ by: 'bags', d: (_, _x, y) => { const q = Math.sin(Math.PI * soft((y - 132) / 66)); return [q * 34, 0, 0]; } }, { by: 'puff', d: (_, x, y) => { const q = Math.sin(Math.PI * soft((y - 136) / 58)); return [(x - v.x([side * 3.6, 0, 4])) * 0.26 * q, -9 * q, 0]; } }] };
  };
  const cuff = (i: 0 | 1): Piece => { const b = band[i], Y = H.legs[i][2][1] - 199; return { name: `band${i}`, svg: mass([b.outline(v)], RED, { ...lit(round(b, v, 0.36), 'cloth', RED, { k: 0.7 }), over: line(b.ring(() => 191 + Y, v), GOLD.c, 2.6) }), on: `cuff${i}`, cell: 40 }; };
  return { leg, cuff, near, far: k.F.far };
}
/** White knitted shoes, a thick seam down the middle, turned up at the toe. */
export function shoe(k: Kit, i: 0 | 1): Piece {
  const v = k.F.view, H = k.F.pose, a = H.legs[i][2], yaw = (i ? 1 : -1) * (H.feet?.[i].yaw ?? 10), P = footAt([a[0], a[1], a[2]], yaw, k.F.stance.ball ?? 17), e = new Egg(P(0, 203.6, 10), [21.5, 14, 33], -6, yaw), toe = new Egg(P(0, 199, 42), [12.5, 10.5, 13], -34, yaw), sole = new Egg(P(0, 212.2, 11), [22.6, 5, 35], 0, yaw);
  const knit = [0.96, 0.62, 0.24].map((z) => e.line([0, -0.62, z], [[-14, 6], [-7, 1.6], [0, 0], [7, 1.6], [14, 6]], v)).join('');
  return k.foot(i, mass([sole.outline(v)], SOLE, { dx: -4, dy: -1 }) + mass([e.outline(v), toe.outline(v)], CREAM, { ...lit(round(e, v, 0.36), 'knit', CREAM), over: line(knit, RED.c, 3.2) + line(toe.ring(0.2, v), RED.c, 2.6) }));
}
/** The jacket, open to the sash over a cream shirt, a gold cord along its edge. */
export function jacket(k: Kit, f: Fig): string {
  const v = k.F.view, vee = soften([[-40, 46], [-38, 62], [-27, 88], [-10, 116]], 6), right = vee.map(([t, y]) => [-t, y] as P2), head = headShade(f, v, k.F.pose, 3, 12);
  const shirt = mass([CHEST.patch([...vee, ...right.slice().reverse()], v)], CREAM, { dx: -99, dy: 0, lit: [CHEST.patch([[-60, 40], [10, 40], [4, 130], [-60, 130]], v)], hi: 0, cast: [head, CHEST.fold([[-6, 78], [-9, 96], [-4, 114]], v, 4), CHEST.fold([[14, 84], [12, 100], [5, 114]], v, 3.4)], over: [84, 97, 109].map((y) => fill(CHEST.decal(0, y, oval(0, 0, 3.2, 3.2, 20), v), RED.c)).join('') });
  const trim = [vee, right].map((q, i) => { const at = CHEST.line(q.map(([t, y]) => [t + (i ? 4 : -4), y] as P2), v); return line(at, BLUE.ink!, 6.4) + line(at, GOLD.c, 4); }).join('');
  const col = [1, -1].map((s) => CHEST.patch(soften([[4 * s, 63], [15 * s, 83], [40 * s, 68], [46 * s, 50], [8 * s, 50]], 1), v)).map((q) => (q ? mass([q], CREAM, { dx: -2.5, dy: -3, hi: 2, cast: [headShade(f, v, k.F.pose, 2, 6)] }) : '')).join('');
  const pulls = [[[-54, 108], [-66, 99], [-82, 96]], [[-50, 96], [-62, 86], [-76, 82]], [[60, 110], [74, 100], [90, 97]]].map((q) => CHEST.fold(q as P2[], v, 4.6));
  return mass([new Lathe([[44, 28, 27], [64, 34, 32]]).outline(v)], CREAM, { dx: -4, dy: 0, hi: 0, cast: [head] })
    + mass([CHEST.outline(v, 52, 130)], BLUE, { ...lit(round(CHEST, v, 0.36), 'cloth', BLUE, { k: 0.8 }), under: woven(CHEST, v, [-158, -136, -114, -92, -70, 70, 92, 114, 136, 158], 56, 130), cast: [head, ...pulls], marks: fill(pulls.join(''), BLUE.ink!, ' fill-opacity=".5"') }) + trim + shirt + col;
}
/** The felt waistcoat over it: one thick pale shell, its shoulders standing out in blunt points and a worked border down the opening. */
export function vest(k: Kit, f: Fig): string {
  const v = k.F.view, head = headShade(f, v, k.F.pose, 3, 13), open = (d: 1 | -1) => soften([[26 * d, 46], [34 * d, 62], [37 * d, 84], [27 * d, 124]], 7), hole = FELT.patch([...open(-1), ...open(1).reverse()], v), body = FELT.outline(v, 52, 126);
  const horn = ([0, 1] as const).map((i) => { const d = i ? 1 : -1, [, , sz] = k.F.pose.arms[i].s, at = (x: number, y: number): P2 => v.at([d * x, y, sz]); return poly(soften([at(30, 54), at(54, 53), at(80, 57), at(83, 63), at(73, 82), at(65, 104), at(58, 124), at(30, 110)], 5)); });
  const edge = (d: 1 | -1, a: number) => FELT.line(open(d).map(([t, y]) => [t + a * d, y] as P2), v);
  const trim = ([1, -1] as const).map((d) => line(edge(d, 0), WOOLLY.ink!, 2.6) + line(edge(d, 7), RED.c, 6) + line(edge(d, 13), NAVY, 2.2)).join('');
  return inside(`M-400,-400H400V400H-400Z${hole}`, mass([body, ...horn], WOOLLY, { ...lit(round(FELT, v, 0.36), 'cloth', WOOLLY, { k: 0.7 }), cast: [head, shift(SASH.outline(v), 0, -5)] }) + trim);
}
/** A flower of the sash, its petals drawn round. */
function flower(v: View, t: number, y: number, r: number, c: string, eye: string, turn: number): string {
  if (SASH.face(t, y, v) < 0.2) return ''; const at = (a: number, q: number, rx: number, ry: number, tilt = 0) => SASH.decal(t, y, oval(q * Math.cos(a), q * Math.sin(a), rx, ry, 30, tilt), v), P = [0, 1, 2, 3, 4].map((i) => at((i / 5) * 2 * Math.PI - Math.PI / 2 + turn, r * 0.58, r * 0.46, r * 0.46)), lf = [0.55, 2.7].map((a) => at(a + turn, r * 1.2, r * 0.6, r * 0.3, ((a + turn) * 180) / Math.PI));
  return lf.map((d) => line(d, RED.ink!, 1.8) + fill(d, PETAL[2])).join('') + P.map((d) => line(d, RED.ink!, 2)).join('') + fill(P.join(''), c) + fill(at(0, 0, r * 0.32, r * 0.32), eye);
}
/** The sash wound round him, a line where each turn goes under the next, its flowers, a gold edge above and below. */
export function sash(k: Kit): string {
  const v = k.F.view, bow = (y: number, q: number, s = 0) => (th: number) => y + q * Math.cos(((th + v.deg) * Math.PI) / 180) + s * Math.sin(((th + v.deg) * Math.PI) / 180), wraps = [bow(116, 5.4, -3), bow(129, 5.6, 3)].map((f) => SASH.ring(f, v));
  const cr = [[-40, 109, 5], [44, 124, -6], [-62, 124, 5], [-4, 137, 5], [78, 136, -4], [28, 110, -4]].map(([t, y, a]) => SASH.fold([[t - 20, y - a * 0.5], [t, y], [t + 20, y + a * 0.5]], v, 3, true));
  let fl = ''; for (let i = 0; i < 7; i++) { const t = i * 51.4 - 58; if (Math.abs(((t - KNOT + 540) % 360) - 180) > 20) fl += flower(v, t, bow(123, 5.4)(t), 12.4, i % 2 ? PETAL[1] : PETAL[0], i % 2 ? GOLD.c : '#C2352F', i * 0.4); }
  return mass([SASH.outline(v, bow(104, 5), bow(143, 6))], RED, { ...lit(round(SASH, v, 0.36), 'cloth', RED, { k: 0.8 }), cast: [...cr], over: line(SASH.ring(bow(107, 5), v), GOLD.c, 2.8) + line(SASH.ring(bow(140.4, 6), v), GOLD.c, 2.8), marks: wraps.map((q) => line(q, RED.ink!, 1.8, ' stroke-opacity=".85"')).join('') + fl });
}
/** One of the sash's ends: broad, a gold stripe and a band, its fringe. */
export function sashEnd(P: P2[], w: [number, number]): string {
  const [a, b] = P, len = Math.hypot(b[0] - a[0], b[1] - a[1]), ux = (b[0] - a[0]) / len, uy = (b[1] - a[1]) / len, Q = (t: number, e: number): P2 => { const q = mix(w[0], w[1], t ** 0.7) * e; return [a[0] + ux * len * t - uy * q, a[1] + uy * len * t + ux * q]; }, side = (e: number) => Array.from({ length: 11 }, (_, i) => Q(i / 10, e)), across = (t: number) => `M${Q(t, -1.1).map(n).join(',')}L${Q(t, 1.1).map(n).join(',')}`;
  const tuft = [-0.8, -0.4, 0, 0.4, 0.8].map((e) => { const [x, y] = Q(0.98, e); return `M${n(x)},${n(y)}l${n(ux * 9 - uy * e * 2)},${n(uy * 9 + ux * e * 2)}`; }).join('');
  return line(tuft, GOLD.ink!, 6.4) + line(tuft, PETAL[0], 4) + mass([poly([...side(-1), ...side(1).reverse()])], RED, { dx: -5, dy: -1, cast: [leaf([Q(0.02, 0.1), Q(0.4, 0.2), Q(0.74, 0.24)], 3.4)], over: line(across(0.7), GOLD.c, 3) + line(across(0.86), GOLD.c, 5) });
}

/** The turban: a great checked cloth wound over a crown, each turn laid over the last. */
export function wound(v: View): { back: string; edge: string } {
  const E = (y: number, r: P3, pitch: number, roll: number, z = -2) => new Egg([0, y, z], r, pitch, 0, roll), crown = E(-74, [53, 37, 52], -6, 0), low = E(-42, [62, 17, 60], -9, 1), one = E(-54, [68, 19.5, 65], -7, 13), two = E(-60, [68.5, 19.5, 66], -5, -12), top = E(-79, [59, 17, 57], -8, 7), D = (e: Egg) => e.outline(v);
  const check = [0.42, 0.66, 0.86].map((lat, j) => Array.from({ length: 13 }, (_, i) => { const a = ((i + (j % 2) * 0.5) * 2 * Math.PI) / 13, c = Math.sqrt(1 - lat * lat), q = 7.4 - j * 0.8; return fill(crown.decal([c * Math.sin(a), -lat, c * Math.cos(a)], [[0, -q], [q * 1.05, 0], [0, q], [-q * 1.05, 0]], v, 0.14), NAVY); }).join('')).join('');
  // (along each turn: a dark stripe, then a row of small diamonds)
  const row = (e: Egg, lat: number, m: number, q: number, from = 0) => Array.from({ length: m }, (_, i) => { const a = ((i + from) * 2 * Math.PI) / m, c = Math.sqrt(1 - lat * lat); return fill(e.decal([c * Math.sin(a), -lat, c * Math.cos(a)], [[0, -q], [q * 1.1, 0], [0, q], [-q * 1.1, 0]], v, 0.1), NAVY); }).join('');
  const band = (e: Egg) => fill(e.belt(0.42, 3.6, v), NAVY) + row(e, -0.02, 18, 4.4) + fill(e.belt(-0.44, 3.6, v), NAVY);
  const pull = (e: Egg, at: number[], w = 4) => at.map((a) => { const P: P2[] = []; for (let i = 0; i <= 10; i++) { const t = ((a + i * 5) * Math.PI) / 180, la = -0.5 + 0.05 * i, c = Math.sqrt(1 - la * la), q: P3 = [c * Math.sin(t), -la, c * Math.cos(t)]; if (e.face(q, v) < 0.02) return ''; P.push(v.at(e.pt(q, 1))); } return leaf(P, w, true); });
  const roll = (e: Egg, over: string, cast: (string | undefined)[]) => mass([D(e)], CREAM, { ...lit(round(e, v, 0.4), 'cloth', CREAM), over, cast });
  const back = roll(crown, check, [shift(D(top), 0, -6)]) + roll(top, fill(top.belt(0.1, 4, v), NAVY), [shift(D(one), 0, -6), shift(D(two), 0, -6), ...pull(top, [-60, 30, 110])])
    + roll(low, fill(low.belt(0.05, 3.2, v), NAVY), [shift(D(one), 1, 5), shift(D(two), 1, 5), ...pull(low, [-60, 10, 80])]) + roll(one, band(one), [shift(D(two), 1, 5), ...pull(one, [-70, 30, 120])]) + roll(two, band(two), pull(two, [-64, 34, 128]));
  return { back, edge: [low, one, two].map((e) => fill(D(e), '#4A1626')).join('') };
}
/** Its loose end, hanging by his ear: where it runs, from under the lowest turn. */
const END: P3[] = [[46, -46, 30], [58, -24, 36], [64, 0, 38], [64, 26, 38], [68, 52, 36], [76, 76, 32]];
export function looseEnd(P: P2[], W: [number, number]): string {
  const S = soften(P, 5), m = S.length - 1, w = S.map((_, i) => mix(W[0], W[1], soft((i / m) * 1.3))), Q = (t: number, e: number): P2 => { const i = Math.min(m - 1, Math.floor(t * m)), k = t * m - i, a = S[i], b = S[i + 1], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, q = mix(w[i], w[i + 1], k) * e; return [mix(a[0], b[0], k) - ((b[1] - a[1]) / l) * q, mix(a[1], b[1], k) + ((b[0] - a[0]) / l) * q]; };
  const D = poly([...S.map((_, i) => Q(i / m, -1)), ...S.map((_, i) => Q(i / m, 1)).reverse()]), dia = (t: number, e: number, q: number) => { const [x, y] = Q(t, e); return `M${n(x)},${n(y - q)}L${n(x + q)},${n(y)}L${n(x)},${n(y + q)}L${n(x - q)},${n(y)}Z`; }, across = (t: number) => `M${Q(t, -1.1).map(n).join(',')}L${Q(t, 1.1).map(n).join(',')}`;
  const tuft = [-0.84, -0.5, -0.17, 0.17, 0.5, 0.84].map((e) => { const [x, y] = Q(0.985, e); return `M${n(x)},${n(y)}l${n(-e * 1.4)},10`; }).join(''), rows = [0.14, 0.32, 0.5, 0.68].flatMap((t, r) => (r % 2 ? [-0.6, 0, 0.6] : [-0.3, 0.3]).map((e) => dia(t, e, 4.8)));
  return line(tuft, NAVY, 4.6) + mass([D], CREAM, { dx: -6, dy: -1, cast: [leaf([Q(0.05, 0.3), Q(0.4, 0.45), Q(0.8, 0.4)], 3)], over: fill(rows.join(''), NAVY) + line(across(0.82), RED.c, 4.6) + line(across(0.93), NAVY, 2.6) });
}

// ---------- the tray, in its own space: 0,0 where his fingers hold it, y down
const TRAY = 52;
/** A brass tray with a raised rim, seen a little from above. */
export function trayArt(): string {
  const rim = oval(0, -6, TRAY, 13.5, 72), bed = oval(0, -5, TRAY - 6, 9.6, 72), low = poly([...oval(0, -4, TRAY - 5, 13, 72).filter(([, y]) => y > -4), [-TRAY + 5, -5]]);
  const beads = Array.from({ length: 22 }, (_, i) => { const a = (i / 22) * 2 * Math.PI; return [(TRAY - 3) * Math.cos(a), -6 + 11.6 * Math.sin(a)] as P2; });
  return mass([low], GOLD, { dx: 0, dy: -5 }) + mass([poly(rim)], GOLD, { dx: -6, dy: -1.6 }) + fill(poly(bed), '#D98A2B') + fill(poly(oval(-6, -3.6, TRAY - 14, 6.4, 60)), '#FFD679', ' fill-opacity=".75"') + line(poly(bed), GOLD.ink!, 1) + beads.map(([x, y]) => fill(poly(oval(x, y, 1.5, 1.2, 12)), '#8A2A1C')).join('');
}
/** A glass of tea, waisted like a tulip, on its saucer: 0,0 under the saucer. `full`: 0..1. */
export function teaArt(full = 0.8): string {
  const side = (s: number): P2[] => [[6.6, -4], [9.4, -9], [9.6, -14], [7, -21], [7.4, -27], [10.6, -35]].map(([x, y]) => [x * s, y]), R = soften(side(1), 6), L = soften(side(-1), 6), body = poly([...L.slice().reverse(), ...R]), y = mix(-6, -36, full), GLASS: Tone = { c: '#EAF6FF', sh: '#4B5FA8', op: 0.24, hi: '#FFFFFF', ink: '#46203A', inkW: 1.1 };
  const w = R.find((p) => p[1] <= y)?.[0] ?? 10, tea = inside(body, `<rect x="-14" y="${n(y)}" width="28" height="44" fill="#B8330F"/><rect x="-14" y="${n(y)}" width="11" height="44" fill="#EE7A1E" fill-opacity=".85"/>` + fill(poly(oval(0, y, w, 2.4, 28)), '#F29A3A'));
  return mass([poly(oval(0, -2.4, 17, 4.8, 48))], { ...CREAM, inkW: 1.1 }, { dx: -3, dy: -1.4, over: line(poly(oval(0, -2.6, 13.4, 3.4, 40)), RED.c, 1.8) }) + mass([body], GLASS, { dx: -3, dy: -1 }) + tea + line(poly(oval(0, -35, 10.4, 2.4, 32)), GOLD.c, 1.8) + fill(leaf([[-6.8, -31], [-4.4, -24], [-5.6, -13]], 2.6, true), '#FFFFFF', ' fill-opacity=".85"') + fill(poly(oval(5, -12, 1.4, 2.6, 16)), '#FFD9A0', ' fill-opacity=".8"');
}
/** Steam: one soft curl and a small one after it. */
const steamArt = () => { const c = (P: P2[], w: number) => fill(leaf(soften(P, 9), w, true), '#FFFFFF', ' fill-opacity=".85"'); return c([[-2, 0], [-7, -9], [1, -18], [-4, -30], [2, -38]], 4.4) + c([[6, -6], [9, -13], [4, -20], [7, -27]], 3); };
/** Fingertips under a tray: the fingers up and spread, the thumb wide. */
const SHAPES: Record<string, Shape> = { heart: { ...HANDS.hip, web: 0.5, thumb: [[-11, 5], [-3, 14], [5, 19.5], [13, 22]], tw: [6.8, 5.4], curl: 0.35, press: 0.9 }, tray: { ...HANDS.open, tilt: 0.28, curl: 0.3, bend: 0.5 } };
const HOLD: V3 = [-134, -9, 30];

const O = 0.4, LOOP = 4, beats: Move[] = [{ at: O + 1, in: 0.3, feel: 'soft', to: 'rest' }];
export const man2: Costume = {
  id: 'kurdish2', who: { body: 0, skin: 2, hair: 1, beard: 1 }, stance: STANCE, heads: [0], swaps: [],
  chains(F) {
    const q = SASH.pt(KNOT, 124, 3), hang = (dx: number, len: number, lean: number): V3[] => { const [[x, y]] = F.body(q); return [0, 0.25, 0.5, 0.75, 1].map((t) => [x + dx + lean * t * t, y + 4 + len * t, 0]); };
    return {
      end: { on: 'head', s: { pts: F.inHead(...END), firm: [26, 20], keep: 0.5, most: 1.2, weight: 320 } },
      endA: { on: 'waist', s: { pts: hang(8, 44, 14), firm: [17, 12], keep: 0.34, most: 0.7, weight: 500 } }, endB: { on: 'waist', s: { pts: hang(-3, 60, 2), firm: [14, 10], keep: 0.34, most: 0.7, weight: 500 } },
      bags: { on: 'pelvis', swing: 'bags', s: { pts: F.body([0, 132, 30], [0, 172, 30]).map(flat), firm: [16, 16], keep: 0.24, most: 0.5, weight: 200 } },
    };
  },
  own: () => ({ tray: { on: 'world', at: HOLD }, tea0: { on: 'world', at: HOLD }, tea1: { on: 'world', at: HOLD } }),
  body(f, F, k) {
    const v = F.view, t = trousers(k), [[kx, ky]] = F.body(SASH.pt(KNOT, 123, 3)), kf = SASH.face(KNOT, 123, v), knot = poly(oval(kx, ky, 14 * (0.5 + 0.5 * kf), 12, 40)), dS = deepLathe(SASH, v), W: [number, number, number] = [23, 20.5, 18];
    const bend = (i: 0 | 1): 1 | -1 => { const [a, e, w] = F.arms[i]; return (e[0] - a[0]) * (w[1] - e[1]) - (e[1] - a[1]) * (w[0] - e[0]) > 0 ? 1 : -1; }, sleeve = (i: 0 | 1, from?: number): Piece[] => [...inkArm(k, i, W, BLUE, { from, name: `ink${i}${from ? 'f' : ''}` }), k.arm(i, W, BLUE, { band: [2.6, 13], from, name: `arm${i}${from ? 'f' : ''}` })], end = (i: 0 | 1): Piece[] => [elbowFolds(k, i, 20, BLUE.ink!, bend(i)), ...cuffLine(k, i, 18, BLUE), clothCuff(k, i, { tone: CREAM, trim: RED.c, w: [16, 20], long: 13, band: { tone: RED, w: 19.4, long: 8 } })];
    const big = (svg: string) => `<g transform="scale(1.18)">${svg}</g>`, put = (svg: string, x = 0, y = 0) => `<g transform="translate(${HOLD[0] + x} ${HOLD[1] + y})">${svg}</g>`, thing = (name: string, on: string, svg: string, x = 0, y = 0): Art => ({ name, svg: put(svg, x, y), on, cell: 40, placed: true });
    return [
      ...k.floor({ rx: 104 }),
      ...k.hand(1, { side: 1, tone: SKIN, k: 1.04 }), ...sleeve(1), ...end(1),
      shoe(k, t.far), t.leg(t.far), t.cuff(t.far), shoe(k, t.near), t.leg(t.near), t.cuff(t.near),
      { name: 'jacket', svg: jacket(k, f), on: (p) => F.trunk(p[1]), deep: deepLathe(CHEST, v), morph: [k.breath()], cell: 8 },
      ...k.hand(0, { side: -1, tone: SKIN, k: 1.04, shapes: SHAPES }), ...sleeve(0), ...end(0),
      { name: 'vest', svg: vest(k, f), on: (p) => F.trunk(p[1]), deep: deepLathe(FELT, v), morph: [k.breath()], cell: 8 },
      { name: 'sash', svg: sash(k), on: (p) => F.trunk(p[1]), deep: dS, morph: [k.breath(0.02)], cell: 9 },
      ...(k.still ? [] : [k.hang('endA', sashEnd([[kx + 8, ky + 4], [kx + 22, ky + 48]], [6, 14])), k.hang('endB', sashEnd([[kx - 3, ky + 4], [kx - 1, ky + 64]], [6, 14.6]))]),
      { name: 'knot', svg: kf > 0 ? mass([knot], RED, { dx: -5, dy: -5, cast: [poly(oval(kx + 4, ky + 1, 2.6, 8.4, 20, 24))], marks: line(poly(soften([[kx - 6, ky - 9], [kx + 1, ky - 1], [kx - 1, ky + 9]], 6), false), RED.ink!, 1.6) }) : undefined, on: (p) => F.trunk(p[1]), deep: dS, cell: 20 },
      HEAD,
      thing('tray', 'tray', trayArt()), thing('tea0', 'tea0', big(teaArt()), -23, -5), thing('tea1', 'tea1', big(teaArt()), 21, -3), thing('steam0', 'tea0', steamArt(), -23, -52), thing('steam1', 'tea1', steamArt(), 21, -50),
    ];
  },
  head(f, v, k) {
    const q = wound(v), shade = `<g opacity=".3" transform="translate(3 9)">${q.edge}</g>`, P = END.map((p) => v.at(p));
    return [
      ...(k.still ? [] : [k.hang('end', looseEnd(P, [13, 21]), { cell: 6 })]),
      { name: 'face', svg: (s) => bareFace(f, v, s, shade), deep: bareDeep(v), on: 'head', cell: 9 },
      { name: 'turban', svg: q.back, deep: deepEgg([0, -60, -2], [68, 52, 65], v), on: 'head', cell: 12 },
    ];
  },
  play: {
    open: O, loop: LOOP, base: { puff: 0, heel1: -14 } as Pose, beats, breaths: 1,
    faces: { warm: { xp: 'excited', gaze: [0.3, 0.05], act: { mouth: 'cheer' } } }, mood: [[0, 'warm']], hands: [[[0, 'tray']], [[0, 'flat']]],
    own({ C, p, P }) { p.puff = C.puff; for (const b of ['tray', 'tea0', 'tea1']) P[b] = mat(turned(0), HOLD); },
  },
  film: { bg: 'FFDC7A', at: [6, 40], high: 480 },
};
