// The Kurdish man, round two: the host. Two great bells of trouser, a sash wound round and round him, a turban as broad as his
// shoulders, and a brass tray of tea held up on his fingertips.
// Its shape in plain black: a disc in the air with two glasses on it, an arm thrown out to you, two bells below.
// His feeling: whoever comes in is the guest he has been waiting for. The joke: he will do anything for you with that tray
// up there, and not a drop is spilled.
import { Egg, Lathe, View, curve, fill, inside, leaf, line, mass, oval, poly, shift, soften, type P2, type P3, type Tone } from '../../costume3d';
import { headShade, type Fig } from '../common';
import { HEAD, deepEgg, deepLathe, type Art, type Costume, type Kit, type Move, type Now, type Piece, type Pose } from '../kit/build';
import { flat, grown, mix, soft, turned, type Frame, type Stance, type SuitPose } from '../kit/frame';
import { HANDS, handArt, type Shape } from '../kit/hand';
import { bareDeep, bareFace, clothCuff, footAt, n2 as n } from '../kit/parts';
import { cuffLine, elbowFolds, inkArm, lit, turned as round } from '../kit/stuff';
import { mat, place, type V3 } from '../../rig/skeleton';
import { step } from '../kit/steps';

export const BLUE: Tone = { c: '#2F6BD0', sh: '#150F55', op: 0.5, hi: '#86BBFA', back: '#5C66D2', ink: '#141243' }, RED: Tone = { c: '#E23C49', sh: '#520838', op: 0.5, hi: '#FF9384', back: '#C4447C', ink: '#470C28' }, GOLD: Tone = { c: '#FBB43E', sh: '#8A2A1C', op: 0.5, hi: '#FFE9A8', back: '#E88A4E', ink: '#4A1420', inkW: 1.1 };
export const CREAM: Tone = { c: '#FFF8EA', sh: '#8A62A8', op: 0.32, hi: '#FFFFFF', back: '#EFCBCB', ink: '#3E2A55' }, SKIN: Tone = { c: '#F5B092', sh: '#B4566A', op: 0.55, hi: '#FFD9C2', back: '#EE9C8C', ink: '#6B2A2C' }, SOLE: Tone = { c: '#B9742A', sh: '#4E1418', op: 0.5, ink: '#3E1420' };
const WOOLLY: Tone = { c: '#F7DCA8', sh: '#8A3F5E', op: 0.45, hi: '#FFF3D2', back: '#D49A5C', ink: '#43233F' };
const NAVY = '#232C63', PETAL = ['#FFD166', '#FFF6E4', '#59BFA0'];

const STANCE: Stance<SuitPose> = { deg: 24, pose: {
  still: true, xp: 'happy', post: { hip: -15, chest: 9, hips: 0.14, shoulders: -0.2 },
  arms: [{ s: [-48, 80, 0], e: [-116, 92, 4], h: [-148, 24, 4] }, { s: [48, 86, 0], e: [100, 108, 10], h: [150, 72, 40] }],
  legs: [[[-24, 138, 2], [-34, 168, 8], [-34, 199, 4]], [[24, 138, 0], [48, 166, 10], [66, 199, 12]]], feet: [{ yaw: -8 }, { yaw: 34 }],
  head: { turn: -6, tilt: 8, y: -1, gaze: [0.35, 0.1] },
} };

export const CHEST = new Lathe([[50, 31, 27], [60, 47, 39], [74, 58, 47], [92, 57, 46], [108, 51, 42], [124, 46, 39], [142, 46, 39]]);
/** The sash: three turns of cloth, each bulging over the next. */
export const SASH = new Lathe([[103, 47, 40], [107, 53, 45], [112, 55.5, 47], [116.4, 53.4, 45.2], [117.6, 53.8, 45.6], [122, 58, 49], [127, 57.4, 48.4], [129.4, 55.4, 46.8], [130.6, 55.8, 47.2], [135, 58, 49], [140, 55.6, 47], [145, 49, 41]]);
/** A trouser leg: gathered in at the waist and the ankle, a great bell between. */
const bell = (d: number, [X, Y, Z]: P3) => new Lathe(([[112, 8, 20, 24, 0], [122, 24, 37, 26.5, 0], [136, 40, 47, 29, 0], [152, 48, 52, 31, 0], [166, 50, 51, 32.5, 0], [174, 47, 46, 34, 1], [184, 37.5, 38, 35, 2], [190, 27.5, 29, 35, 2], [194, 21.5, 23, 35, 2]] as [number, number, number, number, number][])
  .map(([y, a, b, x, z]) => { const k = Math.min(1, Math.max(0, (y - 124) / 72)); return [y + Y * k, a, b, d * x + X * k, z + Z * k]; }));
export const FELT = new Lathe([[46, 32, 29], [58, 48, 41], [72, 61, 50], [92, 60.5, 49.5], [108, 54.5, 45.5], [126, 51, 43]]), KNOT = 50;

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
export function shoe(k: Kit, i: 0 | 1, stripe = RED.c): Piece {
  const H = k.F.pose; return k.foot(i, shoeArt(k.F.view, H.legs[i][2], (i ? 1 : -1) * (H.feet?.[i].yaw ?? 10), k.F.stance.ball ?? 17, stripe));
}
/** The same shoe on any ankle. `tip`: he stands on its toes. */
export function shoeArt(v: View, a: P3, yaw: number, ball = 17, stripe = RED.c, tip = false): string {
  const P = footAt([a[0], a[1], a[2]], yaw, ball);
  if (tip) {
    const up = new Egg(P(0, 186, 16), [18, 14, 31], 52, yaw), cap = new Egg(P(0, 203, 34), [18.5, 11, 17], 0, yaw), under = new Egg(P(0, 211.4, 35), [18.5, 4.6, 18], 0, yaw), laid = [0.72, 0.42, 0.12].map((z) => up.line([0, -0.62, z], [[-15, 5], [-7, 1.4], [0, 0], [7, 1.4], [15, 5]], v)).join('');
    return mass([under.outline(v)], SOLE, { dx: -4, dy: -1 }) + mass([up.outline(v), cap.outline(v)], CREAM, { ...lit(round(up, v, 0.36), 'knit', CREAM), over: line(laid, '#D9C3D8', 2) + fill(cap.belt(-0.5, 3.4, v), stripe) });
  }
  const e = new Egg(P(0, 203.6, 10), [21.5, 14, 33], -6, yaw), toe = new Egg(P(0, 199, 42), [12.5, 10.5, 13], -34, yaw), sole = new Egg(P(0, 212.2, 11), [22.6, 5, 35], 0, yaw);
  const knit = [0.8, 0.5, 0.2].map((z) => e.line([0, -0.62, z], [[-15, 5], [-7, 1.4], [0, 0], [7, 1.4], [15, 5]], v)).join('');
  return mass([sole.outline(v)], SOLE, { dx: -4, dy: -1 }) + mass([e.outline(v), toe.outline(v)], CREAM, { ...lit(round(e, v, 0.36), 'knit', CREAM), over: line(knit, '#D9C3D8', 2) + fill(e.belt(-0.62, 3.4, v), stripe) });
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
  const hole2 = ([0, 1] as const).map((i): P2[] => { const d = i ? 1 : -1, sz = k.F.pose.arms[i].s[2]; return soften(([[62, 50], [82, 57], [84, 64], [75, 84], [67, 106], [60, 126]] as P2[]).map(([x, y]) => v.at([d * x, y, sz])), 6); }), horn = hole2.map((q, i) => { const d = i ? 1 : -1, sz = k.F.pose.arms[i].s[2]; return poly([v.at([d * 28, 52, sz]), ...q, v.at([d * 28, 112, sz])]); });
  // (the border worked round each armhole: a red band, a dark line inside it, long stitches over the edge)
  const near = k.F.near, sg = Math.sign(hole2[near][3][0]), arm = hole2[near].slice(3), off = (a: number) => poly(arm.map(([x, y]): P2 => [x - sg * a, y]), false), sew = arm.filter((_, i) => i % 3 === 1).map(([x, y]) => `M${n(x)},${n(y)}h${n(-sg * 3.6)}`).join(''), armhole = line(off(4.6), RED.c, 6) + line(off(9.4), NAVY, 2.2) + line(sew, PETAL[0], 1.5);
  const edge = (d: 1 | -1, a: number) => FELT.line(open(d).map(([t, y]) => [t + a * d, y] as P2), v);
  const trim = ([1, -1] as const).map((d) => line(edge(d, 0), WOOLLY.ink!, 2.6) + line(edge(d, 7), RED.c, 6) + line(edge(d, 13), NAVY, 2.2)).join('');
  return inside(`M-400,-400H400V400H-400Z${hole}`, mass([body, ...horn], WOOLLY, { ...lit(round(FELT, v, 0.36), 'cloth', WOOLLY, { k: 0.7 }), cast: [head, shift(SASH.outline(v), 0, -5)], over: armhole }) + trim);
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
type Turn = [y: number, r: P3, pitch: number, roll: number];
const HIS: Record<'crown' | 'low' | 'one' | 'two' | 'top', Turn> = { crown: [-74, [53, 37, 52], -6, 0], low: [-42, [62, 17, 60], -9, 1], one: [-54, [68, 19.5, 65], -7, 13], two: [-60, [68.5, 19.5, 66], -5, -12], top: [-79, [59, 17, 57], -8, 7] };
/** `T`: how it is wound, from its crown down (a boy in his father's turban has his own); `big`: its checks and stripes with it. */
export function wound(v: View, T = HIS, big = 1): { back: string; edge: string } {
  const [crown, low, one, two, top] = (['crown', 'low', 'one', 'two', 'top'] as const).map((k) => { const [y, r, pitch, roll] = T[k]; return new Egg([0, y, -2], r, pitch, 0, roll); }), D = (e: Egg) => e.outline(v);
  const check = [0.42, 0.66, 0.86].map((lat, j) => Array.from({ length: 13 }, (_, i) => { const a = ((i + (j % 2) * 0.5) * 2 * Math.PI) / 13, c = Math.sqrt(1 - lat * lat), q = (7.4 - j * 0.8) * big; return fill(crown.decal([c * Math.sin(a), -lat, c * Math.cos(a)], [[0, -q], [q * 1.05, 0], [0, q], [-q * 1.05, 0]], v, 0.14), NAVY); }).join('')).join('');
  // (along each turn: a dark stripe, then a row of small diamonds)
  const row = (e: Egg, lat: number, m: number, q: number, from = 0) => Array.from({ length: m }, (_, i) => { const a = ((i + from) * 2 * Math.PI) / m, c = Math.sqrt(1 - lat * lat); return fill(e.decal([c * Math.sin(a), -lat, c * Math.cos(a)], [[0, -q], [q * 1.1, 0], [0, q], [-q * 1.1, 0]], v, 0.1), NAVY); }).join('');
  const band = (e: Egg) => fill(e.belt(0.42, 3.6 * big, v), NAVY) + row(e, -0.02, 18, 4.4 * big) + fill(e.belt(-0.44, 3.6 * big, v), NAVY);
  const pull = (e: Egg, at: number[], w = 4) => at.map((a) => { const P: P2[] = []; for (let i = 0; i <= 10; i++) { const t = ((a + i * 5) * Math.PI) / 180, la = -0.5 + 0.05 * i, c = Math.sqrt(1 - la * la), q: P3 = [c * Math.sin(t), -la, c * Math.cos(t)]; if (e.face(q, v) < 0.02) return ''; P.push(v.at(e.pt(q, 1))); } return leaf(P, w, true); });
  const roll = (e: Egg, over: string, cast: (string | undefined)[]) => mass([D(e)], CREAM, { ...lit(round(e, v, 0.4), 'cloth', CREAM), over, cast });
  const back = roll(crown, check, [shift(D(top), 0, -6)]) + roll(top, fill(top.belt(0.1, 4, v), NAVY), [shift(D(one), 0, -6), shift(D(two), 0, -6), ...pull(top, [-60, 30, 110])])
    + roll(low, fill(low.belt(-0.34, 3.4, v), NAVY) + fill(low.belt(0.05, 3.2, v), NAVY), [shift(D(one), 1, 5), shift(D(two), 1, 5), ...pull(low, [-60, 10, 80])]) + roll(one, band(one), [shift(D(two), 1, 5), ...pull(one, [-70, 30, 120])]) + roll(two, band(two), pull(two, [-64, 34, 128]));
  return { back, edge: [low, one, two].map((e) => fill(D(e), '#4A1626')).join('') };
}
/** Its loose end, hanging by his ear: where it runs, from under the lowest turn. */
export const END: P3[] = [[46, -46, 30], [58, -24, 36], [64, 0, 38], [64, 26, 38], [68, 52, 36], [76, 76, 32]];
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
/** A small dish of sugar, its lumps in a heap. */
export function sugarArt(): string {
  const lump = (x: number, y: number, a: number) => { const c = Math.cos(a) * 4.6, s = Math.sin(a) * 4.6, q = (u: number, w: number): P2 => [x + u * c - w * s, y + u * s + w * c]; return mass([poly([q(-1, -1), q(1, -1), q(1, 1), q(-1, 1)])], { ...CREAM, inkW: 1 }, { dx: -2, dy: -2, hi: 0 }); };
  return mass([poly(soften([[-12, -9], [-10, -3], [-5, 0], [5, 0], [10, -3], [12, -9]], 5))], { ...CREAM, inkW: 1.1 }, { dx: -3, dy: -2, over: line('M-13,-6.4H13', BLUE.c, 2) }) + lump(-6, -11, 0.3) + lump(5.6, -11, -0.35) + lump(-0.4, -14.6, 0.1) + line(poly(oval(0, -9, 12, 2.2, 32), false), CREAM.ink!, 1);
}

// ---------- the sparrow who has come for it: 0,0 where its feet stand, looking right
const BROWN: Tone = { c: '#955330', sh: '#4E1E32', op: 0.5, hi: '#E0A56C', back: '#8E4A4E', ink: '#38182A', inkW: 1.1 }, CAP: Tone = { ...BROWN, c: '#54221F', hi: '#8E4A38' }, BUFF: Tone = { c: '#FFF6E4', sh: '#9A5A6A', op: 0.42, hi: '#FFFFFF', back: '#E9B79A', ink: '#38182A', inkW: 1.1 };
export const sparrow = {
  body: () => { const D = curve([[-13, -17], [-4, -25], [8, -25], [14.5, -16], [12, -5.4], [2, -0.6], [-8.6, -3.6]], true); return line('M-1,-2v4M5,-2v4', BROWN.ink!, 3.4) + line('M-1,-2v3.6M5,-2v3.6', '#E98A5A', 1.6) + mass([D], BUFF, { dx: -3, dy: -4, over: fill(curve([[-16, -18], [-3, -27], [2, -20], [-2, -10], [-9, -4], [-17, -6]], true), BROWN.c) }); },
  tail: () => mass([poly(soften([[-7, -14], [-20, -20.6], [-32, -23], [-33, -17.4], [-21, -11.6], [-8, -6.6]], 6))], CAP, { dx: -2, dy: -2.6 }),
  /** Folded against its side. */
  wing: () => mass([curve([[5, -19], [-4, -20.6], [-14, -14.6], [-21, -8], [-9, -6.4], [2, -9.4]], true)], BROWN, { dx: -2, dy: -3.4, over: line('M-14,-13.6L-7,-8.6M-9,-17L-1,-10.4', BUFF.c, 1.8) }),
  /** Spread: four broad feathers. */
  open: (far = false) => { const T = far ? CAP : BROWN; return mass([poly([[4, -16], [0, -24], [-7, -36], [-13, -42], [-15.4, -38], [-20.4, -38.6], [-20.6, -33], [-25.4, -31.4], [-23.4, -26], [-26, -22], [-18, -17], [-8, -13]].flatMap((q, i, a) => soften([a[(i + a.length - 1) % a.length], q as P2, a[(i + 1) % a.length]] as P2[], 3).slice(2, 5)))], T, { dx: -2, dy: -4, over: line('M-3,-19L-16,-34M-6,-17L-21,-28', T.ink!, 1.1, ' stroke-opacity=".6"') }); },
  head: (mood: number) => {
    const H = oval(6, -30, 13, 12, 48), eye = mood === 1 ? line('M6.6,-29.4q3.4,-4 6.8,0', BROWN.ink!, 2) : fill(poly(oval(10, -30.6, mood === 2 ? 4.4 : 3.7, mood === 2 ? 4.8 : 4.1, 28)), '#23101E') + fill(poly(oval(8.6, -32.4, 1.5, 1.5, 14)), '#FFFFFF') + fill(poly(oval(11.4, -28.8, 0.8, 0.8, 10)), '#C98A6A');
    return mass([poly(H)], BUFF, { dx: -3, dy: -4, over: fill(curve([[-10, -26], [-7, -40], [5, -46], [19, -38], [17.4, -33.4], [8, -36.6], [0, -33], [-1.4, -24]], true), CAP.c) + fill(poly(oval(3.6, -24.6, 2.6, 2.2, 18)), CAP.c) + fill(poly(oval(12.6, -25.4, 2.8, 1.7, 18)), '#F59A86', ' fill-opacity=".8"') }) + eye;
  },
  beak: () => mass([poly(soften([[17.6, -32.4], [22.4, -30.6], [26.4, -27.8], [17.4, -26.6]], 4))], { c: '#F7A736', sh: '#8A2A1C', op: 0.5, ink: '#38182A', inkW: 1.1 }, { dx: -1.4, dy: -1.6, hi: 0 }),
  lump: () => mass([poly([[23.4, -31], [31, -29.6], [29.8, -22], [22.2, -23.4]])], { ...CREAM, inkW: 1 }, { dx: -2, dy: -2, hi: 0 }),
};
/** Steam: one soft curl and a small one after it. */
export const steamArt = () => { const c = (P: P2[], w: number) => fill(leaf(soften(P, 9), w, true), '#FFFFFF', ' fill-opacity=".85"'); return c([[-2, 0], [-7, -9], [1, -18], [-4, -30], [2, -38]], 4.4) + c([[6, -6], [9, -13], [4, -20], [7, -27]], 3); };
/** What carries a tray: the fingers up and spread, bent in under it, the thumb as high as they are; the tray's shadow on their tips. */
export const SHAPES: Record<string, Shape> = { tray: { ...HANDS.open, F: [[10, 19.5, 0.5, 6], [1, 22.5, 0.16, 6.2], [-8, 21.5, -0.16, 5.9], [-15, 17, -0.5, 5.2]], curl: 0.16, bend: 0.5, thumb: [[-11, 6], [-5, 18], [6, 25], [19, 28]], press: 0.02 } };
export const carrying = (s: Shape, w: P2, wr: number, side: 1 | -1, k: number) => { const h = handArt(s, w, wr, SKIN, side, k), on = s.press > 0 && s.press < 0.03 ? s.press / 0.02 : 0, at = (x: number): P2 => [h.at[0] + Math.cos(wr) * x * k, h.at[1] + Math.sin(wr) * x * k]; return { back: h.back, front: h.front + (on ? inside(h.d.join(''), fill(poly(oval(...at(26), 40, 12, 40, (wr * 180) / Math.PI + 90)), '#7E2C44', ` fill-opacity="${n(0.5 * on)}"`)) : '') }; };
const HOLD: V3 = [-131, -3, 30], SLOT = [-29, 27], CUP = -4, BIRD: V3 = [HOLD[0] - 46, HOLD[1] - 7, 30], at2 = (q: V3, x: number, y: number): V3 => [q[0] + x, q[1] + y, q[2]];

/** The sash before it is wound: a long red ribbon, gold along both edges, its fringe at the far end. */
export const RLONG = 660, RN = 23, RIBBON = ((): string => {
  const bar = (y: number, h: number, c: string) => `<rect x="-2" y="${y}" width="${RLONG - 4}" height="${h}" fill="${c}"/>`, bed = (x: number, c: string) => { const P = [0, 1, 2, 3, 4].map((i) => poly(oval(x + 5.4 * Math.cos(i * 1.2566), 5.4 * Math.sin(i * 1.2566), 4.5, 4.5, 20))).join(''); return line(P, RED.ink!, 1.8) + fill(P, c) + fill(poly(oval(x, 0, 3.2, 3.2, 16)), c === GOLD.c ? RED.c : GOLD.c); };
  return line([-12, -4, 4, 12].map((y) => `M${RLONG - 8},${y}h6`).join(''), GOLD.c, 4.6) + bar(-17, 34, RED.ink!) + bar(-15.6, 31.2, RED.c) + bar(-15.6, 5, RED.hi!) + bar(6, 9.6, '#9C1F48') + Array.from({ length: 10 }, (_, k) => bed(40 + k * 62, k % 2 ? PETAL[1] : GOLD.c)).join('') + bar(-13, 2.8, GOLD.c) + bar(10.4, 2.8, '#D08A3A');
})();

/** Its moments; the opening's come before `O`. */
const O = 3.05, LOOP = 10.8, SPIN = 8, T = { in: 0.32, stop: 1.4, hail: 1.76, look: 2.02, drop: 2.34, cup0: 2.47, cup1: 2.58, bird: O + 0.45, land: O + 1.02, see: O + 1.44, left: O + 2.14, hop: O + 2.32, right: O + 2.94, again: O + 3.68, off: O + 4.02, catch: O + 4.66, phew: O + 5.76, peck: O + 5.98, met: O + 6.56, laugh: O + 7.36, go: O + 8.36, toss: O + 9.14, back: O + 9.72, home: O + 9.92 };
const OPEN: Pose = { px: 2, py: -9, roll: 2, bend: -4, bend2: -4, tall: 1.06, press: -0.02, hr: 4, hp: 6, hh: -4, s0: -8, s1: -8, a0: 203, u0: 56, b0: 238, f0: 60, w0: 14, a1: -21, u1: 56, b1: 304, f1: 60, w1: -14, heel0: 22, heel1: 22, puff: 0.8 };
const beats: Move[] = [
  // (the opening: he stops in a slide, there he is; and there comes the tray)
  { at: 1.3, in: 0.06, feel: 'soft', to: { px: -14, py: 8, roll: -13, bend: -7, bend2: -4, tall: 0.97, press: 0.03, hr: -7, hy: 4, hp: -4, hh: 4, s0: -6, s1: -6, a0: 212, u0: 54, b0: 256, f0: 52, w0: 10, a1: -36, u1: 54, b1: 282, f1: 52, w1: -12, x0: -8, x1: 9, heel1: 0, puff: 0.5 } },
  { at: T.hail - 0.2, in: 0.17, feel: 'soft', to: { px: -4, py: 16, roll: -2, bend: 6, bend2: 5, tall: 0.93, press: 0.04, hr: -4, hp: -8, hh: 5, s0: 4, s1: 4, a0: 166, b0: 236, a1: 14, b1: 304, x0: 0, x1: 0 } },
  { at: T.hail, in: 0.22, feel: 'pop', to: OPEN },
  { at: T.look, in: 0.2, feel: 'soft', to: { px: -14, py: 2, roll: -6, bend: -5, bend2: -3, tall: 1.03, hy: -30, hp: 14, hr: -9, a0: 176, u0: 66, b0: 262, f0: 56, w0: 0, a1: 18, b1: 336, heel0: 0, heel1: 0, puff: 0.2 } },
  { at: T.drop, in: 0.1, feel: 'pop', to: { py: 17, tall: 0.92, press: 0.05, roll: -9, a0: 154, b0: 254, f0: 44, s0: 5, hp: 2, hh: 5, tt: -7, dip: 5 }, lag: { hp: 0.04, hh: 0.04 } },
  { at: T.cup0, in: 0.1, feel: 'pop', to: { tt: 6, dip: 3 } }, { at: T.cup1, in: 0.1, feel: 'pop', to: { tt: -3, dip: 5 } }, { at: T.cup1 + 0.12, in: 0.22, feel: 'pop', to: 'rest' },
  // ---- a guest: it sits down on the edge. He is still smiling at the door
  { at: T.land, in: 0.14, feel: 'pop', to: { tt: -11, dip: 4, a0: 158, b0: 240, s0: 3 } }, { at: T.land + 0.12, in: 0.5, feel: 'soft', to: { sl: -13, tt: -15 } },
  { at: T.see, in: 0.18, feel: 'pop', to: { hy: -32, hr: -9, hp: 3, hx: -3, roll: 2, px: 5, bend: -4, bend2: -3, py: -3, tall: 1.04, s0: -6, s1: -8, a1: 26, b1: 304, heel1: 0 } },
  // ---- he runs under it, too far; and back, too far
  ...step(0, T.left, -36, { in: 0.24, lift: 20 }), { at: T.left, in: 0.24, feel: 'pop', to: { px: -42, py: 1, roll: -13, bend: -3, bend2: 6, tall: 1.03, press: 0.01, hy: -26, hr: 5, hp: 6, a0: 178, u0: 62, b0: 254, f0: 54, s0: -4, a1: 4, b1: 318 } }, { at: T.left + 0.1, in: 0.26, feel: 'pop', to: { x1: 4, y1: -40, heel1: 18 } }, { at: T.left + 0.06, in: 0.2, feel: 'pop', to: { tt: 17, dip: 0 } }, { at: T.left + 0.14, in: 0.34, feel: 'soft', to: { sl: 14 } },
  { at: T.right - 0.14, in: 0.16, feel: 'soft', to: { x1: 26, y1: 0, heel1: 0, heel0: 34 } }, { at: T.right, in: 0.32, feel: 'pop', to: { px: 52, py: 0, roll: 15, bend: 3, bend2: -6, tall: 1.03, hy: -30, hr: -5, hp: 12, a0: 204, u0: 62, b0: 268, f0: 56, a1: 38, b1: 300 } }, { at: T.right + 0.08, in: 0.28, feel: 'pop', to: { x0: 4, y0: -38, heel0: 12 } }, { at: T.right + 0.08, in: 0.2, feel: 'pop', to: { tt: -19 } }, { at: T.right + 0.16, in: 0.34, feel: 'soft', to: { sl: -15 } },
  // ---- one last heave: that was one too many
  { at: T.again, in: 0.16, feel: 'soft', to: { px: 14, py: 20, x0: 2, y0: 0, roll: 4, bend: 10, bend2: 8, tall: 0.9, press: 0.05, hp: -4, hh: 6, a0: 160, b0: 246, s0: 4, heel0: 0 } }, { at: T.again + 0.16, in: 0.16, feel: 'pop', to: { px: -8, py: -10, roll: -9, bend: -7, bend2: -6, tall: 1.08, press: -0.02, hp: 14, hh: -4, hr: -6, a0: 190, u0: 66, b0: 258, f0: 58, s0: -9, heel0: 24, tt: 24, sl: 17 } },
  // ---- after it: his head first, then the feet, then the hand, low
  { at: T.off + 0.06, in: 0.34, feel: 'soft', to: { hy: 26, hp: 16, hr: 6 } }, ...step(1, T.off + 0.14, 34, { in: 0.34, lift: 20 }),
  { at: T.off + 0.16, in: 0.36, feel: 'soft', to: { px: 24, py: -2, roll: 8, bend: 2, bend2: 0, tall: 1.05, a1: 2, u1: 56, b1: 320, f1: 66, s1: -6, heel0: 34 } }, { at: T.off + 0.2, in: 0.3, feel: 'soft', to: { tt: 4, sl: 9 } },
  { at: T.catch - 0.02, in: 0.13, feel: 'pop', to: { px: 30, py: 26, roll: 14, bend: 9, bend2: 7, tall: 0.88, press: 0.06, hy: 24, hp: -9, hr: 10, hh: 7, a1: 46, u1: 54, b1: 304, f1: 58, s1: 5, a0: 212, u0: 62, b0: 262, f0: 56, s0: -8, tt: -5 }, lag: { a0: 0.03, b0: 0.05, tt: 0.05 } },
  { at: T.catch + 0.14, in: 0.3, feel: 'soft', to: { py: 14, tall: 0.95, hp: -5, b1: 300 } },
  // ---- all the air goes out of him
  ...step(1, T.phew, 8, { in: 0.28, lift: 12 }), ...step(0, T.phew + 0.16, 0, { in: 0.24, lift: 11 }), { at: T.phew, in: 0.34, feel: 'soft', to: { px: 6, py: 8, roll: 3, bend: 5, bend2: 6, tall: 0.97, press: 0, hy: 4, hp: -7, hr: 5, hh: 6, s0: 5, s1: 5, a0: 166, u0: 64, b0: 244, f0: 50, a1: 34, u1: 52, b1: 306, f1: 60, tt: 0, sl: 0, dip: 3 } },
  // ---- and who is that?
  { at: T.hop, in: 0.26, feel: 'soft', to: { bx: -30 } },
  { at: T.peck, in: 0.12, feel: 'soft', to: { bhd: 62, bd: 16 } }, { at: T.peck + 0.3, in: 0.12, feel: 'pop', to: { bhd: -6, bd: 0 } },
  { at: T.met - 0.14, in: 0.2, feel: 'pop', to: { hy: -30, hr: -10, hp: -3, hx: -4, hh: 0, px: -5, py: 2, roll: -4, bend: -2, bend2: 0, tall: 1.02, s0: -3, s1: -5, a0: 172, b0: 250, a1: 30, b1: 304 } }, { at: T.met + 0.08, in: 0.1, feel: 'snap', to: { bhd: -20 } },
  { at: T.met + 0.24, in: 0.24, feel: 'drift', to: { hr: -15 } },
  // ---- so the guest was you
  { at: T.laugh, in: 0.18, feel: 'soft', to: { py: 15, px: 2, roll: 5, bend: 9, bend2: 7, tall: 0.93, press: 0.03, hr: 3, hp: -10, hh: 6, s0: 3, s1: 3, a1: 38, b1: 312 } }, ...step(0, T.laugh + 0.16, -14, { in: 0.24, lift: 14 }),
  { at: T.laugh + 0.18, in: 0.24, feel: 'pop', to: { px: -17, py: -3, roll: -8, bend: -8, bend2: -6, tall: 1.06, press: 0, hy: -14, hr: -11, hp: 11, hh: -3, s0: -5, s1: -4, a0: 176, b0: 246, a1: 22, b1: 302, heel1: 16 } }, { at: T.laugh + 0.3, in: 0.12, feel: 'pop', to: { bhd: 0 } },
  // ---- it is off with its sugar, over his head
  { at: T.go - 0.12, in: 0.1, feel: 'soft', to: { bhd: 14, bd: 12 } }, { at: T.go, in: 0.1, feel: 'pop', to: { bhd: -10, bd: -24, dip: -7, tt: 9 } }, { at: T.go + 0.12, in: 0.24, feel: 'pop', to: { dip: 0, tt: 0 } },
  { at: T.go - 0.05, in: 0.22, feel: 'soft', to: { hy: -26, hp: 14, hr: -4, py: 4, px: -4, roll: -2, bend: 0, bend2: 0, tall: 1, heel1: 0, a1: 28, b1: 306 } }, { at: T.go + 0.24, in: 0.34, feel: 'soft', to: { hy: 24, hp: 16, hr: 8, px: 8, roll: 4 } },
  // ---- and yours: up it goes, on purpose this time
  { at: T.toss - 0.2, in: 0.17, feel: 'soft', to: { px: 12, py: 19, roll: 8, bend: 9, bend2: 6, tall: 0.9, press: 0.05, hy: 14, hp: -4, hr: 6, hh: 5, a1: 52, b1: 326, s1: 5 } },
  { at: T.toss, in: 0.15, feel: 'pop', to: { px: 0, py: -10, roll: -4, bend: -6, bend2: -5, tall: 1.09, press: -0.02, hy: 8, hp: 16, hr: -4, hh: -4, a1: -24, b1: 292, f1: 64, s1: -9, heel0: 22, heel1: 24 } },
  { at: T.toss + 0.2, in: 0.28, feel: 'soft', to: { hy: -28, hp: 13, hr: -9, px: -13, py: 0, roll: -7, tall: 1.03, a0: 172, u0: 66, b0: 258, f0: 54, a1: 2, b1: 316, heel0: 0, heel1: 8 } },
  { at: T.back, in: 0.1, feel: 'pop', to: { py: 15, tall: 0.93, press: 0.04, dip: 6, tt: 6, a0: 156, b0: 250, f0: 46, hp: 1, hh: 5, s0: 4 }, lag: { hp: 0.04, hh: 0.04 } },
  ...step(0, T.home - 0.04, 0, { in: 0.24, lift: 13 }), { at: T.home, in: 0.3, feel: 'pop', to: 'rest', lag: { a1: 0.05, b1: 0.09, hy: 0.02, x0: -0.1, y0: -0.1, heel0: -0.1 } },
];
const run = (t: number) => { const u = Math.max(0, Math.min(1, (t - T.in) / (T.stop + 0.2 - T.in))); return -350 * (1 - u) ** 2.1; };
/** The ribbon in the air: he winds himself into it on his way, then its end comes round after him. */
function ribbon(t: number, from: V3): V3[] {
  const u = soft((t - 1.02) / 0.44), all = t < T.in ? Math.max(4, RLONG * soft(t / T.in)) : Math.max(4, (from[0] < -40 ? 300 - from[0] : 340) * (1 - u) ** 1.5), out: V3[] = [], m = 60, S: V3[] = [[from[0], from[1], 0]];
  for (let i = 1; i <= m; i++) { const s = (all * i) / m, a = -4.3 * soft(u * 1.7 - s / 420) + 0.16 * Math.sin(s * 0.021 - t * 17) * Math.min(1, s / 120) * (0.4 + 2.4 * u), q = S[i - 1]; S.push([q[0] + (all / m) * Math.cos(a), q[1] + (all / m) * Math.sin(a) * (1 - 0.3 * u), 0]); }
  for (let j = 0; j < RN; j++) { const s = Math.max(0, all - RLONG * (1 - j / (RN - 1))), x = (s / all) * m, i = Math.min(m - 1, Math.floor(x)), k = x - i; out.push([mix(S[i][0], S[i + 1][0], k), mix(S[i][1], S[i + 1][1], k), 0]); }
  return out;
}
/** Where the tips of hand `i` are, as drawn. */
const tips = (F: Frame, i: 0 | 1): V3 => { const [, e, w] = F.arms[i], a = Math.atan2(w[1] - e[1], w[0] - e[0]); return [w[0] + 60 * Math.cos(a), w[1] + 60 * Math.sin(a), 30]; };

/** The tray on his fingers, what stands on it, what flies off it, and who comes to it. */
/** How big the sparrow is beside its drawing. */
const BIG = 1.4;
function serve({ t, C, p, P, F, beats: go }: Now) {
  const R = F.rests, up01 = (a: number, b: number) => Math.min(1, Math.max(0, (t - a) / (b - a))), T0 = place(P.hand0, R.hand0, tips(F, 0)), fallen = (at: number) => { const d = Math.max(0, at - t); return -1500 * d - 900 * d * d; };
  const pos: V3 = [T0[0], T0[1] + C.dip + fallen(T.drop), 0], M = turned(C.tt), on = (x: number, y: number): V3 => { const a = (C.tt * Math.PI) / 180; return [pos[0] + x * Math.cos(a) - y * Math.sin(a), pos[1] + x * Math.sin(a) + y * Math.cos(a), 0]; };
  P.tray = mat(M, pos); p.tr = t > T.drop - 0.26 ? 1 : 0;
  // ---- the glasses
  const palm = place(P.hand1, R.hand1, tips(F, 1)), away = up01(T.off, T.catch), home = up01(T.toss + 0.06, T.back), held = t >= T.catch && t < T.toss + 0.06;
  [0, 1].forEach((i) => {
    const x = Math.max(-42, Math.min(42, SLOT[i] + C.sl)), late = fallen(i ? T.cup1 : T.cup0) - fallen(T.drop), hop = -Math.abs(go(i ? T.cup1 : T.cup0, 0.5, 0.2)) * 5 - (i ? 0 : Math.max(0, go(T.go, 0.5, 0.32)) * 17), rock = C.sl * 0.55 + go(i ? T.cup1 : T.cup0, 1.5, 0.16) * 5 + go(T.land + 0.02, 2, 0.16) * 4 + go(T.catch, 3, 0.15) * (i ? 5 : 8) + go(T.back + 0.02, 2, 0.16) * 5;
    let q = on(x, CUP + hop), a = C.tt + rock; q = [q[0], q[1] + Math.min(0, late), 0];
    if (i && ((away > 0 && away < 1) || held || (home > 0 && home < 1))) {
      const u = held ? 1 : away > 0 && away < 1 ? away : 1 - home, h = held ? 0 : away > 0 && away < 1 ? 150 : 128, z = palm; q = [mix(q[0], z[0], u), mix(q[1], z[1] + CUP, u) - h * 4 * u * (1 - u) * (1 - 0.3 * u), 0]; a = held ? go(T.catch, 3, 0.15) * 6 : (away > 0 && away < 1 ? 1 : -1) * 34 * Math.sin(Math.PI * 2 * Math.min(1, u * 1.02)) + (1 - u) * a;
    }
    P[`tea${i}`] = mat(turned(a), q); const st = t < T.cup1 + 0.1 ? up01(T.cup1, T.cup1 + 0.3) : 1 - Math.max(0, go(i ? T.off - 0.1 : T.see, 0.5, i ? 0.9 : 2.4)) * 0.8 - (i ? Math.max(0, go(T.toss, 0.5, 0.8)) : 0), lean = Math.sin(((t - O) / LOOP) * 2 * Math.PI * 5 + i * 2) * 6, k = (a * Math.PI) / 180;
    P[`steam${i}`] = mat(grown(turned(lean - a * 0.5), 1, 1 + 0.08 * Math.sin(((t - O) / LOOP) * 2 * Math.PI * 7 + i)), [q[0] + 46 * Math.sin(k), q[1] - 46 * Math.cos(k), 0]); p[`steam${i}`] = Math.max(0, Math.min(1, st));
  });
  // ---- the sparrow
  const come = up01(T.bird, T.land), gone = up01(T.go, T.go + 0.85), hopU = up01(T.hop, T.hop + 0.26), seat = on(C.bx, 6 - 16 * Math.sin(Math.PI * hopU)); let q: V3 = seat, a = C.tt * 0.45 + C.bd, fly = hopU > 0 && hopU < 1 ? 1 : 0;
  if (come < 1) { const u = 1 - (1 - come) ** 1.5; q = [mix(-330, seat[0], u), mix(-210, seat[1], u) + 34 * Math.sin(Math.PI * u) * (1 - u) - 14 * Math.sin(Math.PI * u) * u, 0]; a = mix(16, -26, soft((come - 0.5) / 0.4)) * (come < 0.92 ? 1 : (1 - come) / 0.08); fly = 1; }
  if (gone > 0) { q = [seat[0] + 480 * gone ** 1.7, seat[1] - 220 * gone ** 0.72, 0]; a = mix(-30, 4, gone); fly = 1; }
  // (it keeps its seat with its wings whenever the tray goes over)
  if ([T.left + 0.04, T.right + 0.06, T.again + 0.16, T.catch].some((x) => t > x && t < x + 0.3)) fly = 1;
  const seen = come > 0 && gone < 1, flap = Math.sin(t * 2 * Math.PI * 9), nod = (come < 1 || gone > 0 ? 0 : go(T.land + 0.16, 2, 0.17) * 9), sq = go(T.land, 0.5, 0.18) * 0.14;
  P.bird = mat(grown(turned(a), BIG * (1 + Math.max(0, sq)), BIG * (1 - Math.max(0, sq))), q); const b = (k: string, d: number, sx = 1, sy = 1) => { P[k] = mat(grown(turned(a + d), sx * BIG, sy * BIG), place(P.bird, R.bird, R[k])); };
  b('bhead', C.bhd + nod); b('btail', -Math.max(0, go(T.land, 2, 0.16)) * 16 + (fly ? 8 : 0) - go(T.met + 0.1, 2, 0.12) * 14); b('bnear', flap * 46 + 6); b('bfar', flap * 40 + 14);
  p.fly = seen ? fly : -1; p.brd = seen ? 1 : 0; p.lump = seen && t > T.peck + 0.14 ? 1 : 0; const wink = [T.land + 0.34, T.peck - 0.2, T.met + 0.3].some((x) => t > x && t < x + 0.08); p.bface = !seen ? -1 : wink || (t > T.laugh + 0.3 && t < T.go - 0.1) ? 1 : t > T.met + 0.06 && t < T.laugh + 0.3 ? 2 : 0;
}

export const man2: Costume = {
  id: 'kurdish2', who: { body: 0, skin: 2, hair: 1, beard: 1 }, stance: STANCE, heads: [0], swaps: [],
  chains(F) {
    const q = SASH.pt(KNOT, 124, 3), hang = (dx: number, len: number, lean: number): V3[] => { const [[x, y]] = F.body(q); return [0, 0.25, 0.5, 0.75, 1].map((t) => [x + dx + lean * t * t, y + 4 + len * t, 0]); };
    return {
      end: { on: 'head', s: { pts: F.inHead(...END), firm: [34, 22], keep: 0.42, most: 0.62, weight: 320 } },
      endA: { on: 'waist', s: { pts: hang(8, 42, 14), firm: [24, 16], keep: 0.42, most: 0.5, weight: 400 } }, endB: { on: 'waist', s: { pts: hang(-3, 54, 2), firm: [20, 13], keep: 0.42, most: 0.5, weight: 400 } },
      bags: { on: 'pelvis', swing: 'bags', s: { pts: F.body([0, 132, 30], [0, 172, 30]).map(flat), firm: [16, 16], keep: 0.24, most: 0.5, weight: 200 } },
    };
  },
  own: () => ({ tray: { on: 'world', at: HOLD }, tea0: { on: 'world', at: at2(HOLD, SLOT[0], CUP) }, tea1: { on: 'world', at: at2(HOLD, SLOT[1], CUP) }, steam0: { on: 'world', at: at2(HOLD, SLOT[0], CUP - 44) }, steam1: { on: 'world', at: at2(HOLD, SLOT[1], CUP - 44) }, bird: { on: 'world', at: BIRD }, btail: { on: 'world', at: at2(BIRD, -8, -11) }, bhead: { on: 'world', at: at2(BIRD, 3, -22) }, bnear: { on: 'world', at: at2(BIRD, 2, -18) }, bfar: { on: 'world', at: at2(BIRD, 4, -19) } }),
  body(f, F, k) {
    const v = F.view, t = trousers(k), [[kx, ky]] = F.body(SASH.pt(KNOT, 123, 3)), kf = SASH.face(KNOT, 123, v), knot = poly(oval(kx, ky, 14 * (0.5 + 0.5 * kf), 12, 40)), dS = deepLathe(SASH, v), W: [number, number, number] = [23, 20.5, 18];
    const bend = (i: 0 | 1): 1 | -1 => { const [a, e, w] = F.arms[i]; return (e[0] - a[0]) * (w[1] - e[1]) - (e[1] - a[1]) * (w[0] - e[0]) > 0 ? 1 : -1; }, sleeve = (i: 0 | 1, from?: number): Piece[] => [...inkArm(k, i, W, BLUE, { from, name: `ink${i}${from ? 'f' : ''}` }), k.arm(i, W, BLUE, { band: [2.6, 13], from, name: `arm${i}${from ? 'f' : ''}` })], end = (i: 0 | 1): Piece[] => [elbowFolds(k, i, 20, BLUE.ink!, bend(i)), ...cuffLine(k, i, 18, BLUE), clothCuff(k, i, { tone: CREAM, trim: RED.c, w: [16, 20], long: 13, band: { tone: RED, w: 19.4, long: 8 } })];
    const big = (svg: string) => `<g transform="scale(1.18)">${svg}</g>`, put = (svg: string, x = 0, y = 0) => `<g transform="translate(${HOLD[0] + x} ${HOLD[1] + y})">${svg}</g>`, thing = (name: string, on: string, svg: string, x = 0, y = 0): Art => ({ name, svg: put(svg, x, y), on, cell: 40, placed: true });
    const B = (name: string, on: string, svg: string, by?: string, is = 1): Art => ({ name, svg: `<g transform="translate(${BIRD[0]} ${BIRD[1]})">${svg}</g>`, on, cell: 40, placed: true, ...(by ? { when: { by, is } } : {}) });
    const bird: Art[] = [B('bfar', 'bfar', sparrow.open(true), 'fly'), B('btail', 'btail', sparrow.tail(), 'brd'), B('bbody', 'bird', sparrow.body(), 'brd'), B('blump', 'bhead', sparrow.lump(), 'lump'), B('bbeak', 'bhead', sparrow.beak(), 'brd'), ...[0, 1, 2].map((m) => B(`bhead${m}`, 'bhead', sparrow.head(m), 'bface', m)), B('bwing', 'bird', sparrow.wing(), 'fly', 0), B('bnear', 'bnear', sparrow.open(), 'fly')];
    return [
      ...k.floor({ rx: 104 }), k.ribbon('ribbon', RIBBON, { long: RLONG, wide: 40, n: RN, cols: 88, when: { by: 'loose', is: 1 }, always: true }),
      ...k.hand(1, { side: 1, shapes: SHAPES, art: (q, w, wr, side) => carrying(q, w, wr, side, 1.04 * k.F.k) }), ...sleeve(1), ...end(1),
      shoe(k, t.far), t.leg(t.far), t.cuff(t.far), shoe(k, t.near), t.leg(t.near), t.cuff(t.near),
      ...k.hand(0, { side: -1, shapes: SHAPES, art: (q, w, wr, side) => carrying(q, w, wr, side, 1.04 * k.F.k) }), ...sleeve(0), ...end(0),
      { name: 'jacket', svg: jacket(k, f), on: (p) => F.trunk(p[1]), deep: deepLathe(CHEST, v), morph: [k.breath()], cell: 8 },
      k.onArm(0, fill(leaf(soften([[15, -26], [20, -4], [18, 26]], 8), 6, true), BLUE.sh, ' fill-opacity=".55"'), [6, -26, 22, 52], { name: 'cast0' }), { name: 'vest', svg: vest(k, f), on: (p) => F.trunk(p[1]), deep: deepLathe(FELT, v), morph: [k.breath()], cell: 8 },
      { name: 'sash', svg: sash(k), on: (p) => F.trunk(p[1]), deep: dS, morph: [k.breath(0.02)], cell: 9 },
      ...(k.still ? [] : [k.hang('endA', sashEnd([[kx + 8, ky + 4], [kx + 22, ky + 46]], [6, 14])), k.hang('endB', sashEnd([[kx - 3, ky + 4], [kx - 1, ky + 58]], [6, 14.6]))]),
      { name: 'knot', svg: kf > 0 ? mass([knot], RED, { dx: -5, dy: -5, cast: [poly(oval(kx + 4, ky + 1, 2.6, 8.4, 20, 24))], marks: line(poly(soften([[kx - 6, ky - 9], [kx + 1, ky - 1], [kx - 1, ky + 9]], 6), false), RED.ink!, 1.6) }) : undefined, on: (p) => F.trunk(p[1]), deep: dS, cell: 20 },
      HEAD,
      ...(k.still ? [] : [
        { ...thing('tray', 'tray', trayArt()), when: { by: 'tr', is: 1 } },
        ...[0, 1].flatMap((i): Art[] => [thing(`tea${i}`, `tea${i}`, big(teaArt()), SLOT[i], CUP), { ...thing(`steam${i}`, `steam${i}`, steamArt(), SLOT[i], CUP - 46), fade: `steam${i}` }]),
        ...bird, { ...thing('sugar', 'tray', sugarArt(), 7, 3), when: { by: 'tr', is: 1 } },
      ]),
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
  spin: { n: SPIN, face: 'joy', hands: ['open', 'open'], pose: { arms: [{ s: [-42, 84, 0], e: [-92, 66, 6], h: [-138, 32, 8] }, { s: [42, 84, 0], e: [92, 66, 6], h: [138, 32, 8] }], legs: [[[-20, 138, 0], [-28, 168, 8], [-30, 199, 8]], [[20, 138, 0], [28, 168, 6], [28, 199, -2]]] } },
  play: {
    open: O, loop: LOOP, base: { puff: 0, tt: 0, dip: 0, sl: 0, bx: -45, bhd: 0, bd: 0 }, beats, lag: { tt: 0, dip: 0, sl: 0, bx: 0, bhd: 0, bd: 0, puff: 0.03 }, breaths: 4,
    faces: {
      warm: { xp: 'excited', gaze: [0.3, 0.05], act: { mouth: 'cheer' } }, joy: { xp: 'excited', gaze: [0.05, -0.2], act: { mouth: 'cheer' } }, up: { xp: 'excited', gaze: [-0.5, -0.9], act: { mouth: 'part' } }, laugh: { xp: 'excited', act: { mouth: 'cheer', lids: { l: [0.7, 0.7], r: [0.7, 0.7], arch: -0.35, shut: true } } },
      what: { xp: 'wow', gaze: [-0.8, -0.3], act: { mouth: 'part' } }, oh: { xp: 'wow', gaze: [-0.85, -0.25], act: { mouth: 'oh' } }, grit: { xp: 'wow', gaze: [-0.85, -0.3], act: { mouth: 'grit' } }, fly: { xp: 'wow', gaze: [0.2, -1], act: { mouth: 'oh' } }, got: { xp: 'wow', gaze: [0.8, 0.1], act: { mouth: 'grit' } },
      phew: { xp: 'happy', gaze: [0.1, 0.4], act: { mouth: 'blow', lids: { l: [0.7, 0.7], r: [0.7, 0.7], arch: 0.2, shut: true } } }, you: { xp: 'happy', gaze: [-0.9, -0.1], act: { mouth: 'flat' } }, fond: { xp: 'happy', gaze: [-0.8, -0.1], act: { mouth: 'part' } }, after: { xp: 'excited', gaze: [0.3, -0.9], act: { mouth: 'part' } },
    },
    mood: [[0, 'joy'], [T.hail - 0.2, 'up'], [T.hail, 'joy'], [T.look, 'up'], [T.drop, 'grit'], [T.cup1 + 0.14, 'warm/half'], [T.cup1 + 0.18, 'warm'], [O, 'warm'], [O + 0.3, 'warm/half'], [O + 0.33, 'warm/shut'], [O + 0.39, 'warm/half'], [O + 0.42, 'warm'], [T.see - 0.05, 'warm/half'], [T.see, 'what'], [T.see + 0.14, 'oh'], [T.left + 0.06, 'grit'], [T.right + 0.1, 'oh'], [T.again, 'grit'], [T.off, 'fly'], [T.catch, 'got'], [T.phew - 0.06, 'got/half'], [T.phew, 'phew'], [T.met - 0.16, 'you/half'], [T.met - 0.1, 'you'], [T.met + 0.2, 'you/shut'], [T.met + 0.27, 'you'], [T.laugh, 'fond'], [T.laugh + 0.2, 'laugh'], [T.go - 0.1, 'fond'], [T.go + 0.06, 'after'], [T.toss + 0.2, 'up'], [T.back, 'grit'], [T.home, 'laugh'], [T.home + 0.42, 'warm/half'], [T.home + 0.46, 'warm']],
    hands: [[[0, 'open'], [T.hail - 0.18, 'fist'], [T.hail, 'open'], [T.look, 'tray']], [[0, 'open'], [T.hail - 0.18, 'fist'], [T.hail, 'open'], [T.cup1 + 0.1, 'flat'], [T.see, 'open'], [T.off + 0.2, 'tray'], [T.toss + 0.12, 'open'], [T.home + 0.06, 'flat']]],
    play({ t, C, beats: go }) {
      C.go = run(t); if (t < T.stop) C.up += 5 + 4 * Math.sin(t * 24);
      const shake = go(T.laugh + 0.44, 2.5, 0.17); C.hh += shake * 2; C.py += shake * 1.6; C.s0 += shake * 2; C.s1 += shake * 2; C.dip += shake * 1.5; const fear = go(T.catch + 0.16, 5, 0.09); C.px += fear * 1.1; C.b1 += fear * 1.4; C.tt += fear * 1.6 + Math.sin(((t - O) / LOOP) * 2 * Math.PI * 6) * 0.7;
    },
    // (its end falls outside his ear, not behind it, when his head goes over)
    will({ C, K }) { const e = K.end.bend, o = Math.max(0, C.hr + C.roll) / 24; for (let i = 1; i < 5; i++) e[i] = [-o * 0.16, 0]; },
    own(q) {
      const { t, C, p, L, K, F } = q; if (t < 1.47) { K.endA.reset(); K.endB.reset(); }
      p.puff = C.puff; p.loose = t < 1.46 ? 1 : 0; const u = (t - T.in) / (T.stop - T.in); p.spin = u >= 0 && u < 1 ? Math.floor((1 - (1 - u) ** 1.5) * SPIN * 3) % SPIN : -1;
      L.ribbon = ribbon(Math.min(t, 1.46), [F.waist[0] + C.go, F.waist[1] - 3 - C.up, 0]); serve(q);
    },
  },
  film: { bg: 'FFDC7A', at: [-2, 20], high: 536 },
};
