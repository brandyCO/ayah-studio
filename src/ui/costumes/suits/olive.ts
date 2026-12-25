// The olive tree. A very old man in a very old tree: two twisted trunks for legs, a hollow for his face, his white beard
// hanging out of it, and a crown of silver green that lies on his head like a hat. His feeling: nothing can hurry him.
// The joke: the wind takes his whole crown off, there is a stump with one small sprout under it; he holds up his stick, waits,
// and it comes down on the tip of it, spinning.
import { Egg, Lathe, View, curve, fill, leaf, line, mass, oval, poly, rope, shift, soften, tube, type P2, type P3, type Tone } from '../../costume3d';
import { headShade } from '../common';
import type { V3 } from '../../rig/skeleton';
import type { Weights } from '../../rig/mesh';
import { mat, place } from '../../rig/skeleton';
import { HEAD, SPIN, deepEgg, deepLathe, type Art, type Costume, type Kit, type Move, type Now, type Piece } from '../kit/build';
import { D as RAD, add, flat, grown, mix, soft, trailing, turned, type Frame, type Stance, type SuitPose } from '../kit/frame';
import { Hood, footAt, legTube, partly, woolCuff } from '../kit/parts';

const BARK: Tone = { c: '#A06B4C', sh: '#35103C', op: 0.46, hi: '#DDAA7C' }, RIM: Tone = { c: '#D3AB82', sh: '#5E2E40', op: 0.44, hi: '#F6DDB4' }, GRAIN = '#6E4038', CUT: Tone = { c: '#F2D3A0', sh: '#A8654E', op: 0.4, hi: '#FFEBC6' };
const LEAF: Tone = { c: '#86A576', sh: '#1F4C5C', op: 0.44, hi: '#C3D8A4' }, DEEP: Tone = { c: '#517C6C', sh: '#16354E', op: 0.46, hi: '#7DA58C' }, SILVER: Tone = { c: '#C3D8C2', sh: '#5D86A0', op: 0.44, hi: '#EEF6E6' }, SHADY = '#2C5258';
const OLIVE: Tone = { c: '#63307A', sh: '#27103F', op: 0.5, hi: '#A673BC' }, GREEN: Tone = { c: '#BCC84E', sh: '#5F7A2A', op: 0.46, hi: '#E9F09A' }, WHITE: Tone = { c: '#F7F4F2', sh: '#8078B8', op: 0.4, hi: '#FFFFFF' };

const TRUNK = new Lathe([[24, 50, 46], [56, 54, 49], [78, 52, 47, 0, 1], [102, 48, 44, 0, 2], [128, 52, 47, 0, 2], [148, 57, 51], [165, 50, 45], [175, 26, 24], [178, 0, 0]]);
const SHELL = new Lathe([[-93, 0, 0], [-92.6, 48, 48], [-86, 53, 53], [-62, 58, 58], [-20, 63, 62], [20, 63, 60], [48, 58, 53, 0, 3], [66, 49, 44, 0, 4], [73, 26, 22, 0, 4]]);
const HOOD = new Hood({ shell: SHELL, tone: BARK, open: [46, 51, 6], rim: [54, 59, 6], rimTone: RIM, lining: '#3A1A2C', well: '#6E3E3C', sh: [-18, -8] });

const STANCE: Stance<SuitPose> = { deg: 16, pose: {
  still: true, xp: 'happy', post: { hip: -9, chest: 9, hips: 0.12, shoulders: -0.12 },
  arms: [{ s: [-46, 86, 0], e: [-112, 97, -8], h: [-62, 119, 8], hand: 'hip' }, { s: [46, 88, 4], e: [90, 124, 8], h: [122, 92, 34], hand: 'rest' }],
  legs: [[[-22, 142, 0], [-33, 170, 5], [-30, 197, 2]], [[22, 142, 0], [27, 170, 14], [34, 197, 10]]], feet: [{ yaw: 26 }, { yaw: 18 }],
  head: { turn: -4, tilt: 5, gaze: [0, 0] },
} };

// ---------- the crown: bunches of leaves on a ring round a middle, so it can turn like a wheel
/** One bunch: how far round it is (degrees, 0 towards us), how far out, how high; how wide and high it is. */
interface Bunch { id: string; at: number; r: number; y: number; w: number; h: number }
const any = (i: number) => { const q = Math.sin(i * 91.7) * 43758.5; return q - Math.floor(q); };
const RING: Bunch[] = ([['b2', 150, 92, -32, 44, 30], ['b1', 72, 130, 4, 46, 30], ['b0', 290, 126, 12, 49, 31], ['b3', 358, 62, 8, 54, 29], ['u1', 74, 78, -62, 50, 35], ['u0', 284, 48, -84, 66, 45]] as const).map(([id, at, r, y, w, h]) => ({ id, at, r, y, w, h }));
const BUNCHES = RING;
/** Where the crown's middle is on his head, in the picture. */
const CROWN: P3 = [-6, -112, -4];
const home = (F: Frame): V3 => flat(F.inHead(CROWN)[0]);
/** A slim leaf, pointed at both ends, from its stalk on. */
const slim = (x: number, y: number, deg: number, l: number, w = 0.3, bend = 0.14) => { const at = (u: number, q: number): P2 => { const c = Math.cos(deg * RAD), s = Math.sin(deg * RAD); return [x + c * l * u - s * l * q, y + s * l * u + c * l * q]; }; return leaf(soften([at(0, 0), at(0.5, bend), at(1, 0)], 9), l * w, true); };
/** One soft bunch: a smooth green cushion, out from under it the slim leaves of its lower side, silver. */
function bunchArt([x, y]: V3, q: Pick<Bunch, 'id' | 'w' | 'h'>, t: Tone, light = false): string {
  const s = q.id.charCodeAt(1) + q.id.charCodeAt(0) * 3, on = (deg: number, k = 1): P2 => [x + q.w * k * Math.cos(deg * RAD), y + q.h * k * Math.sin(deg * RAD)], K = q.h / 32, fringe: string[] = [], green: string[] = [];
  // (sprigs all round it, the long ones out from under it: a leaf at the end, one to each side, the lower ones silver)
  for (const [at, deg, l] of [[176, 164, 33], [128, 124, 29], [78, 78, 25], [44, 44, 30], [2, 12, 32], [-34, -22, 22], [-146, -158, 22]]) { const [X, Y] = on(at + 8 * (any(at + s) - 0.5), 0.78), t = deg + 10 * (any(at * 3 + s) - 0.5), side = Math.cos(deg * RAD) < 0 ? 1 : -1; green.push(slim(X, Y, t, l * K, 0.32, 0.08 * side)); if (deg > -1) { green.push(slim(X, Y, t - 38 * side, l * K * 0.84, 0.34, -0.08 * side)); fringe.push(slim(X, Y, t + 34 * side, l * K * 0.94, 0.34, 0.1 * side)); } }
  const n = 7, dome = curve(Array.from({ length: n * 4 }, (_, i): P2 => { const d = (i / (n * 4)) * 360 + s * 13; return on(d, 0.93 + 0.055 * Math.cos((d - s * 13) * n * RAD)); }), true), silver = light ? { ...SILVER, c: '#C4D6CC' } : t === LEAF ? SILVER : { ...SILVER, c: '#8FB0A6', hi: '#B5CDC0' };
  const mark = (dx: number, dy: number, deg: number, l: number) => slim(x + q.w * dx, y + q.h * dy, deg, l * K, 0.34), marks = light ? '' : [mark(-0.6, -0.12, -58, 19), mark(-0.56, -0.12, -14, 20), mark(-0.06, -0.44, -46, 17), mark(-0.03, -0.42, -4, 19)].map((d) => fill(d, t.hi!)).join('');
  const fruits = light ? '' : fruit(x - q.w * 0.3, y + q.h * 1.02, OLIVE, 1.1) + (s % 3 ? fruit(x - q.w * 0.3 + 15, y + q.h * 1.12, s % 2 ? GREEN : OLIVE, 1) : '');
  return fruits + mass(fringe, silver, { dx: -3, dy: -2, cast: [shift(dome, 0, 5)] }) + mass([dome, ...green], t, { dx: -13, dy: -14, inner: marks });
}
/** One turn of the whirl: a band drawn out to both ends, its leaves all swept the same way. */
function whirlArt(w: number, h: number, t: Tone, seed: number): string {
  const top = (u: number): P2 => [w * (2 * u - 1), -h * 0.5 * Math.sin(Math.PI * u) ** 0.7 + h * 0.1], low = (u: number): P2 => [w * (2 * u - 1), h * 0.56 * Math.sin(Math.PI * u) ** 0.7 + h * 0.1], U = Array.from({ length: 25 }, (_, i) => i / 24), band = poly([...U.map(top), ...U.slice().reverse().map(low)]), n = Math.round(w / 11);
  const row = (edge: (u: number) => P2, sweep: number, from: number, l: number) => Array.from({ length: n }, (_, i) => { const u = (i + 0.5 + from + 0.3 * any(i + seed)) / (n + 1), [x, y] = edge(Math.min(0.97, u)); return slim(x - 8, y - Math.sign(sweep) * 5, sweep + 14 * (any(i * 3 + seed) - 0.5) + (u - 0.5) * -34 * Math.sign(sweep), l * (0.8 + 0.4 * any(i + seed * 5)), 0.32, 0.12 * Math.sign(sweep)); });
  const streak = [[-0.62, -0.02, 0.5], [-0.1, -0.16, 0.62], [0.3, 0.12, 0.44], [-0.36, 0.24, 0.4]].map(([x, y, l], i) => fill(leaf(soften([[w * x, h * y + 3], [w * (x + l * 0.5), h * y + 5], [w * (x + l), h * y]], 8), i % 2 ? 4 : 5.5, true), t.hi!)).join('');
  return mass(row(low, 30, 0.4, 32), t === LEAF ? SILVER : { ...SILVER, c: '#8FB0A6', hi: '#B5CDC0' }, { dx: -2, dy: -3 }) + mass([band, ...row(low, 24, 0, 30), ...row(top, -20, 0.2, 24), slim(w * 0.86, h * 0.06, -8, 40, 0.3), slim(-w * 0.86, h * 0.14, 172, 34, 0.3)], t, { dx: -10, dy: -12, inner: streak });
}
/** An olive on its stalk. */
const fruit = (x: number, y: number, t: Tone, k = 1) => line(`M${x},${y - 15 * k}L${x},${y - 6 * k}`, '#5E7A4E', 2.2) + mass([poly(oval(x, y, 7.4 * k, 9.4 * k, 40))], t, { dx: -3, dy: -3 }) + fill(poly(oval(x - 2.4 * k, y - 3.6 * k, 1.7 * k, 2.6 * k, 20)), '#fff', ' fill-opacity=".8"');
/** A twig hanging out of the crown: pairs of slim leaves down it, an olive or two. */
function twigArt(L: V3[], tone: Tone, seed: number): string {
  const P = soften(L.map((p): P2 => [p[0], p[1]]), 8), m = P.length - 1, at = (u: number) => { const i = Math.min(m - 1, Math.floor(u * m)); return { p: P[i], deg: Math.atan2(P[i + 1][1] - P[i][1], P[i + 1][0] - P[i][0]) / RAD }; }, under: string[] = [], over: string[] = [];
  [0.2, 0.44, 0.66, 0.86].forEach((u, i) => { const { p, deg } = at(u), l = 27 - i * 2.5; (i % 2 ? over : under).push(slim(p[0], p[1], deg - 46 + 8 * any(i + seed), l)); (i % 2 ? under : over).push(slim(p[0], p[1], deg + 46 - 8 * any(i + seed + 4), l)); });
  const e = at(0.99), f1 = at(0.34).p, f2 = at(0.62).p;
  return mass(under, tone === LEAF ? SILVER : { ...SILVER, c: '#9DB9B4' }, { dx: -2.4, dy: -3 }) + fill(rope(P, P.map((_, i) => 2.6 - (1.4 * i) / m)), '#6B5A50') + fruit(f1[0] + 6, f1[1] + 15, OLIVE) + (seed % 2 ? fruit(f2[0] - 7, f2[1] + 14, GREEN, 0.86) : '') + mass([...over, slim(e.p[0], e.p[1], e.deg, 25)], tone, { dx: -2.4, dy: -3 });
}
/** The twigs: which bunch each hangs from, which way. */
const TWIGS: [string, number][] = [['b1', 16], ['b0', -18]];

const twigFrom = (F: Frame, b: string): V3 => { const c = home(F), i = BUNCHES.findIndex((q) => q.id === b); return [c[0], c[1] + (i % 3) * 4, 0]; };
const twigLine = (o: V3, w: number): V3[] => [[o[0] + w, o[1] + 18, 0], [o[0] + w * 1.5, o[1] + 44, 0], [o[0] + w * 1.7, o[1] + 70, 0], [o[0] + w * 1.4, o[1] + 96, 0]];
// ---------- the trunk
/** The grain of the bark, running round and down. */
const grain = (L: Lathe, v: View, list: [th: number, y0: number, y1: number, w: number][], twist = 0.55) => list.map(([th, y0, y1, w]) => { const P: P2[] = []; for (let j = 0; j <= 14; j++) { const y = y0 + ((y1 - y0) * j) / 14, a = th + (y - y0) * twist; if (L.face(a, y, v) > 0.05) P.push(v.at(L.pt(a, y))); } return P.length > 3 ? fill(leaf(P, w, true), GRAIN) : ''; }).join('');
/** A knot in it. */
const knot = (L: Lathe, v: View, th: number, y: number, r: number) => { const at = (k: number) => poly(oval(0, 0, r * k, r * 1.35 * k, 40).map(([x, d]) => v.at(L.pt(th + (x / L.at(y + d).a) * 57.3, y + d)))); return fill(at(1), GRAIN) + fill(shift(at(0.62), 0.6, 0.8), '#6E4442'); };
/** A foot of roots: three toes along the floor, one behind. */
function rootFoot(k: Kit, i: 0 | 1): string {
  const v = k.F.view, H = k.F.pose, a = H.legs[i][2], q = H.feet![i], P = footAt(a, (i ? 1 : -1) * q.yaw, k.F.stance.ball ?? 17, q.heel), toe = (x: number, z: number, w: number) => tube([P(x * 0.2, 192, 0), P(x * 0.55, 200, z * 0.45), P(x * 0.9, 207, z * 0.8), P(x * 1.05, 209, z)], [16, w * 1.15, w * 0.92, w * 0.62], v, 8);
  const toes = [toe(-34, 20, 11), toe(30, 30, 11), toe(-3, 50, 12.5)], heel = toe(-12, -28, 9.5), M = new Egg(P(0, 198, 0), [19, 15, 18]).outline(v);
  return `<g>${mass([heel, M, toes[0], toes[1]], BARK, { dx: -5, dy: -4, cast: [shift(toes[2], 4, 3)] })}${mass([toes[2]], BARK, { dx: -4, dy: -4 })}</g>`;
}
/** The stick, from its knob down: in the picture as he holds it. */
const stickLine = (F: Frame): P2[] => { const [x, y] = grip(F); return [[x + 3, y - 62], [x + 6, y - 30], [x, y], [x + 4, y + 44], [x - 1, y + 84], [x + 2, F.ground - 2]]; };
function grip(F: Frame): V3 { const [, e, w] = F.arms[1], a = Math.atan2(w[1] - e[1], w[0] - e[0]); return [w[0] + Math.cos(a) * 31, w[1] + Math.sin(a) * 31, 0]; }

// ---------- the scene (seconds)
const O = 3.4, LOOP = 8, L = (x: number) => O + x;
const W = {
  // (the opening: a whirl of leaves blows in, rises off him, winds down into his crown; his stick follows)
  rise: 1.02, crown: 1.42, stick: 1.98, thump: 2.2, nose: 2.62, puff: 2.98,
  // (the round: wind, off it goes, he waits, it comes down on his stick, back on; an olive)
  wind: L(0.95), tug: L(1.6), off: L(1.95), look: L(2.05), sigh: L(2.75), hold: L(3.2), peek: L(3.85), land: L(4.6), see: L(4.78), back: L(5.6), on: L(5.92), plant: L(6.2), out: L(6.24), catch: L(6.62), close: L(7.05), rest: L(7.2),
};
/** The whirl: rows of leaves, the lowest first: how high (from the floor up), how wide. */
const ROWS = Array.from({ length: 8 }, (_, i) => ({ id: `w${i}`, y: 192 - i * 43, w: 84 + i * 11, h: 62 }));
/** Leaves on their own in the wind. */
const LOOSE = Array.from({ length: 12 }, (_, i) => `l${i}`);
const beats: Move[] = [
  // ---- the whirl: he stands in it, eyes shut, as if it had nothing to do with him
  { at: 0.001, in: 0.01, feel: 'soft', to: { life: 0, whirl: 1, a1: 24, u1: 50, b1: 450, f1: 32, w1: -8, pin1: 0 } },
  { at: W.rise - 0.02, in: 0.01, feel: 'soft', to: { whirl: 0 } },
  { at: W.crown - 0.04, in: 0.1, feel: 'snap', to: { py: 9, press: 0.05, hh: 7, tall: 0.95 } }, { at: W.crown + 0.08, in: 0.26, feel: 'pop', to: { py: 0, press: 0, hh: 0, tall: 1 } },
  // ---- his stick: a hand goes out for it, he does not look
  { at: W.stick - 0.22, in: 0.18, feel: 'soft', to: { a1: 24, u1: 56, b1: 322, f1: 52, w1: 0, s1: -3 } },
  { at: W.stick, in: 0.06, feel: 'snap', to: { a1: 34, b1: 330, s1: 3, roll: 1.5 } }, { at: W.stick + 0.06, in: 0.12, feel: 'soft', to: { a1: 18, b1: 312, s1: -5, roll: -1 } },
  { at: W.thump - 0.04, in: 0.07, feel: 'snap', to: { a1: 60.62, u1: 57.9, b1: 316.16, f1: 50.51, s1: 2, py: 4, press: 0.02, raise: 0, roll: 0 } }, { at: W.thump + 0.05, in: 0.2, feel: 'soft', to: { py: 0, press: 0, s1: 0 } },
  // ---- a last leaf, on his nose
  { at: W.nose, in: 0.08, feel: 'snap', to: { hp: -3, hh: 2 } }, { at: W.puff - 0.14, in: 0.12, feel: 'soft', to: { hp: 5, hh: -2 } }, { at: W.puff, in: 0.08, feel: 'snap', to: { hp: -5, hh: 3 } },
  { at: O - 0.3, in: 0.28, feel: 'soft', to: 'rest' },
  // ---- the wind: he leans into it, no more than he must
  { at: W.wind, in: 0.42, feel: 'soft', to: { gust: 1, px: -5, roll: -4, bend: -3, bend2: -2, hr: -4, hp: -2, brow: 0.3 } },
  // (a hand goes up, out past the side, and holds on to it; it pulls him on to his toes)
  { at: W.wind + 0.26, in: 0.2, feel: 'soft', to: { pin0: 0, a0: 178, u0: 56, b0: 545, f0: 46, s0: -3 }, lag: { b0: 0.02 } }, { at: W.wind + 0.43, in: 0.18, feel: 'soft', to: { a0: 226, u0: 60, b0: 632, f0: 58, s0: -10 }, lag: { b0: 0.03 } },
  { at: W.tug, in: 0.3, feel: 'soft', to: { gust: 1.6, tug: 1, tall: 1.11, hh: -7, py: -7, roll: 3, px: 3, hr: 3, hp: 7, a0: 238, u0: 74, b0: 626, f0: 74, s0: -17, s1: -5, heel0: 24, heel1: 24, bend: 2, bend2: 2 } },
  { at: W.off, in: 0.09, feel: 'snap', to: { tug: 0, tall: 0.93, py: 9, press: 0.03, hh: 6, hr: 3, hp: -4, roll: 2, px: 2, heel0: 0, heel1: 0, a0: 204, u0: 56, b0: 612, f0: 52, s0: -6, s1: 2, bend: -1, bend2: -1 } },
  { at: W.look, in: 0.24, feel: 'soft', to: { gust: 0.3, tall: 1.02, py: 1, press: 0, hh: -2, hr: 5, hp: 10, roll: 0, bend: -2, bend2: -3, px: 1, a0: 203, b0: 632, s0: -6, s1: 0, brow: 1 }, lag: { hp: 0.03, b0: 0.06 } },
  // ---- well. It always comes back
  { at: W.sigh, in: 0.42, feel: 'soft', to: { gust: 0, tall: 0.965, py: 6, hh: 4, hr: -3, hp: -4, bend: 2, bend2: 3, px: -1, a0: 170, u0: 60, b0: 530, f0: 40, s0: 3, s1: 5, brow: 0 }, lag: { hr: 0.08, hp: 0.05, b0: 0.05 } }, { at: W.sigh + 0.36, in: 0.22, feel: 'soft', to: { a0: 170.66, u0: 70.73, b0: 371.58, f0: 31.47, pin0: 1, s0: 5 } },
  { at: W.hold, in: 0.46, feel: 'soft', to: { raise: 1, tilt: 0, slide: 56, a1: -20, u1: 54, b1: 270, f1: 50, w1: 0, s1: -7, s0: 3, u0: 78, f0: 44, px: -9, roll: -4, tall: 1, py: 2, hr: -4, hp: 0, hh: 1, bend: -1, bend2: -1 }, lag: { a1: 0, b1: 0.07, tilt: 0.05 } },
  { at: W.peek, in: 0.12, feel: 'soft', to: { hr: 2, hp: 6 } }, { at: W.peek + 0.44, in: 0.2, feel: 'soft', to: { hr: -3, hp: 1 } },
  { at: W.land, in: 0.08, feel: 'snap', to: { a1: -4, b1: 284, tilt: 4, s1: 0, py: 9, px: -6, press: 0.03, roll: -1, hh: 4, tall: 0.96 } },
  { at: W.land + 0.08, in: 0.34, feel: 'pop', to: { a1: -22, b1: 268, tilt: -3, s1: -7, py: 1, press: 0, roll: -5, hh: 0, tall: 1.01 } },
  // (its weight makes him find his feet again: one, and the other)
  { at: W.land + 0.05, in: 0.09, feel: 'soft', to: { x1: 13, y1: -13, heel1: 10 } }, { at: W.land + 0.14, in: 0.07, feel: 'snap', to: { y1: 0, heel1: 0, px: -3 } },
  { at: W.land + 0.34, in: 0.09, feel: 'soft', to: { x0: 8, y0: -10, heel0: 8 } }, { at: W.land + 0.43, in: 0.07, feel: 'snap', to: { y0: 0, heel0: 0 } },
  { at: W.see, in: 0.22, feel: 'soft', to: { hr: 7, hp: 7, brow: 0.6 } },
  // ---- back on, over his head
  { at: W.back - 0.16, in: 0.15, feel: 'soft', to: { tilt: 9, a1: -4, b1: 286, py: 5, roll: 2, tall: 0.97 } },
  { at: W.back, in: 0.3, feel: 'soft', to: { tilt: -46, a1: -28, u1: 54, b1: 262, f1: 50, slide: 40, py: -2, roll: -3, tall: 1.03, hr: 0, hp: 4, s1: -10 } },
  { at: W.on, in: 0.07, feel: 'snap', to: { py: 13, press: 0.07, hh: 9, tall: 0.92, hp: -3, hr: 0, roll: 0, brow: 0 } },
  { at: W.on + 0.08, in: 0.3, feel: 'pop', to: { py: 0, press: 0, hh: 0, tall: 1, hp: 0, bend: 0, bend2: 0, px: 0 } },
  { at: W.on + 0.16, in: 0.1, feel: 'soft', to: { x1: 0, y1: -9 } }, { at: W.on + 0.26, in: 0.07, feel: 'snap', to: { y1: 0 } }, { at: W.plant + 0.1, in: 0.1, feel: 'soft', to: { x0: 0, y0: -8 } }, { at: W.plant + 0.2, in: 0.07, feel: 'snap', to: { y0: 0 } },
  { at: W.plant - 0.2, in: 0.22, feel: 'soft', to: { raise: 0, tilt: 0, slide: 0, a1: 60.62, u1: 57.9, b1: 316.16, f1: 50.51, s1: 0 } },
  // ---- an olive: his hand is there before it is
  { at: W.out, in: 0.24, feel: 'soft', to: { pin0: 0, a0: 158, u0: 50, b0: 532, f0: 40, w0: 0, s0: -2, roll: -1.5, hr: 3 }, lag: { b0: 0.03 } },
  { at: W.catch, in: 0.07, feel: 'snap', to: { a0: 150, b0: 524, s0: 3 } }, { at: W.catch + 0.07, in: 0.2, feel: 'soft', to: { a0: 160, b0: 536, s0: 0, hr: -5, hp: 5, hy: -12 } },
  { at: W.rest, in: 0.5, feel: 'soft', to: 'rest' },
];

export const olive: Costume = {
  id: 'olive', who: { body: 0, skin: 2, hair: 1, hairC: 6, beard: 3, age: 1, brows: 2 }, stance: STANCE, heads: [0], swaps: [],
  chains(F) { const H = (...p: P3[]) => F.inHead(...p).map(flat); return { beard: { on: 'head', s: { pts: H([0, 58, 52], [2, 88, 56], [4, 114, 54], [6, 138, 50]), firm: [26, 14], keep: 0.5, most: 0.5 } }, ...Object.fromEntries(TWIGS.map(([b, w], i) => { const o = F.rests[b] ?? twigFrom(F, b); return [`t${i}`, { on: b, s: { pts: twigLine(o, w), firm: [20, 11], keep: 0.5, most: 0.7 } }]; })), sprout: { on: 'head', s: { pts: H([4, -92, 0], [6, -106, 0], [10, -118, 0]), firm: [22, 12], keep: 0.45, most: 0.6 } } }; },
  own(F) { const c = home(F); return { crown: { on: 'head', at: c }, stick: { on: 'hand1', at: grip(F) }, olive: { on: 'world', at: [0, 0, 0] }, ...Object.fromEntries([...ROWS.map((q) => q.id), ...LOOSE].map((id) => [id, { on: 'world', at: [0, 0, 0] as V3 }])), ...Object.fromEntries(BUNCHES.flatMap((q, i) => [[q.id, { on: 'head', at: [c[0], c[1] + (i % 3) * 4, 0] as V3 }], [`x${q.id}`, { on: 'head', at: [c[0] + Math.sin(q.at * RAD) * q.r, c[1] + q.y + Math.cos(q.at * RAD) * q.r * 0.1, 0] as V3 }]])) }; },
  body(f, F, k) {
    const v = F.view, L = legTube([31, 28, 23, 21, 25]), legs = F.pose.legs, c = home(F), rest = (q: Bunch): V3 => F.rests[q.id];
    const leg = (i: 0 | 1): Piece[] => [k.foot(i, rootFoot(k, i)), ];
    // (the trunk parts into his two legs: one picture, one shade; each place goes with the leg on its side)
    const mid = (F.hip[0][0] + F.hip[1][0]) / 2 + 2, split = (p: V3): Weights => { const u = soft((p[0] - mid) / 16 + 0.5), one = F.leg(0, p[0], p[1]), two = F.leg(1, p[0], p[1]); return [...one.map(([b, w]): [string, number] => [b, w * (1 - u)]), ...two.map(([b, w]): [string, number] => [b, w * u])]; }, groove = (w: number, ...q: P3[]) => fill(leaf(soften(q.map((p) => v.at(p)), 8), w, true), GRAIN);
    const bunch = (q: Bunch, front: boolean): Art[] => { const o = { on: q.id, placed: true, cell: 26 }; return [{ name: `${q.id}${front ? 'f' : ''}`, svg: bunchArt(rest(q), q, front ? LEAF : DEEP), ...o, when: { by: `${front ? 'f' : 'g'}${q.id}`, is: 1 }, fade: front ? `l${q.id}` : undefined }, { name: `${q.id}s${front ? 'f' : ''}`, svg: bunchArt(rest(q), q, SILVER, true), fade: `s${q.id}`, ...o, when: { by: `c${q.id}`, is: front ? 1 : 0 } }]; }; // (from dark to light as it comes round)
    const twig = (i: number, front: boolean): Art => { const [b, w] = TWIGS[i], o = rest(BUNCHES.find((q) => q.id === b)!); return k.hang(`t${i}${front ? 'f' : ''}`, twigArt(twigLine(o, w), front ? LEAF : DEEP, i), { chain: `t${i}`, placed: true, cell: 12, when: { by: `c${b}`, is: front ? 1 : 0 } }); };
    // (each bunch has its own bough: from the wood at the middle out to it, bent up on its way)
    const bough = (q: Bunch): Art => { const a = q.at * RAD, X = Math.sin(a) * q.r, Y = q.y + Math.cos(a) * q.r * 0.1, P = soften([[c[0] + X * 0.12, c[1] + 26], [c[0] + X * 0.42, c[1] + 16 + Y * 0.2], [c[0] + X * 0.74, c[1] + 10 + Y * 0.62], [c[0] + X, c[1] + Y + 4]] as P2[], 9), u = (p: V3) => Math.min(1, Math.max(0, Math.hypot(p[0] - P[0][0], p[1] - P[0][1]) / Math.hypot(P[P.length - 1][0] - P[0][0], P[P.length - 1][1] - P[0][1]))); return { name: `bough${q.id}`, svg: mass([rope(P, P.map((_, i) => 12 - (7 * i) / (P.length - 1)))], BARK, { dx: -3, dy: -4 }), on: (p) => [['crown', 1 - u(p)], [`x${q.id}`, u(p)]], placed: true, cell: 9 }; };
    const S = stickLine(F), stick = rope(soften(S, 10), Array.from({ length: 51 }, (_, i) => 5.6 - (i / 50) * 1.6)), knob = poly(oval(S[0][0], S[0][1], 9.5, 8.5, 40)), W3: [number, number, number] = [23, 16.5, 14.5];
    const all = ([
      ...k.floor({ rx: 92 }), ...TWIGS.map((_, i) => twig(i, false)), ...BUNCHES.flatMap((q) => bunch(q, false)),
      ...leg(F.far), ...leg(F.near), k.arm(0, W3, BARK, { round: 0.75 }),
      { name: 'body', svg: mass([TRUNK.outline(v), ...legs.map((q) => tube(L.pts(q), L.w, v, 9)), new Egg([-42, 128, 14], [15, 18, 14]).outline(v), new Egg([50, 116, 6], [13, 15, 12]).outline(v)], BARK, { dx: -13, dy: -7, inner: groove(10, [-44, 62, 26], [-50, 96, 24], [-38, 134, 34], [-44, 168, 24], [-36, 196, 16]) + groove(9, [-18, 96, 46], [-24, 124, 44], [-14, 150, 40], [-20, 176, 28]) + groove(10, [22, 84, 44], [12, 112, 47], [26, 146, 42], [22, 172, 34], [34, 194, 24]) + groove(7, [44, 116, 26], [48, 146, 24], [42, 172, 24]) + knot(TRUNK, v, -4, 132, 8), cast: [headShade(f, v, F.pose, 3, 20)] }), deep: deepLathe(TRUNK, v), on: split, morph: [k.breath(0.03)], cell: 7 },
      ...k.hand(0), leafCuff(k, 0), k.arm(1, W3, BARK),
      HEAD,
      ...RING.map(bough),
      { name: 'core', svg: mass([poly(soften([[c[0] - 24, c[1] - 4], [c[0], c[1] - 10], [c[0] + 24, c[1] - 4], [c[0] + 34, c[1] + 10], [c[0] + 51, c[1] + 25], [c[0] + 42, c[1] + 33], [c[0], c[1] + 38], [c[0] - 42, c[1] + 33], [c[0] - 51, c[1] + 25], [c[0] - 34, c[1] + 10], [c[0] - 24, c[1] - 4]], 6))], BARK, { dx: -5, dy: -3 }) + fill(leaf(soften([[c[0] - 44, c[1] + 28], [c[0], c[1] + 33], [c[0] + 44, c[1] + 28]], 9), 5, true), CUT.c), on: 'crown', cell: 30, placed: true },
      ...TWIGS.map((_, i) => twig(i, true)),
      ...RING.filter((q) => q.id[0] === 'b').flatMap((q) => bunch(q, true)), ...RING.filter((q) => q.id[0] === 'u').flatMap((q) => bunch(q, true)),
      ...k.hand(1, { part: 'back' }), { name: 'stick', svg: mass([stick, knob], { ...BARK, c: '#CB9455', hi: '#F0C68A' }, { dx: -3, dy: -2 }) + mass([slim(S[1][0], S[1][1] - 8, -32, 27), slim(S[1][0], S[1][1] - 6, 18, 22)], LEAF, { dx: -2, dy: -3 }), on: 'stick', placed: true, cell: 30 }, ...k.hand(1, { part: 'front' }), leafCuff(k, 1),
      { name: 'olive', svg: mass([poly(oval(0, 0, 9, 11.5, 40))], OLIVE, { dx: -3, dy: -4 }) + fill(poly(oval(-3, -4.4, 2, 3, 20)), '#fff', ' fill-opacity=".8"'), on: 'olive', placed: true, cell: 20 },
    ] as Piece[]).map((x) => (x === HEAD || x === SPIN || x.when ? x : { ...x, when: { by: 'there', is: 1 } } as Piece));
    // (the whirl in front of all of it, its lowest row first; single leaves)
    return [...all, ...ROWS.map((q, i): Piece => ({ name: q.id, svg: whirlArt(q.w, q.h, i % 2 ? DEEP : LEAF, i), on: q.id, placed: true, cell: 30, when: { by: 'whirl', is: 1 } })), ...LOOSE.map((id, i): Piece => ({ name: id, svg: mass([slim(-15, 0, 0, 31, 0.38, i % 2 ? 0.16 : -0.16)], [LEAF, SILVER, DEEP][i % 3], { dx: -2, dy: -3 }), on: id, placed: true, cell: 16 }))];
  },
  head(f, v, k, s) {
    const cast = shift(poly(oval(...(v.at(CROWN) as P2), 92, 44, 60)), 4, 10), ringTop = v.at([0, -90, 0]), [well, face, hood] = HOOD.pieces(f, v, { cast: [cast], outline: [SHELL.outline(v), new Egg([58, -8, 4], [14, 17, 14]).outline(v), new Egg([-56, 44, 8], [13, 15, 14]).outline(v)], on: grain(SHELL, v, [[-84, -70, 62, 8], [80, -88, -10, 7], [84, 10, 70, 7], [-34, -92, -58, 6], [34, -92, -60, 6]], 0.2) });
    const top = (rx: number, ry: number) => poly(oval(ringTop[0], ringTop[1], rx, ry, 60));
    // (one white fall round his mouth, in with his own beard, then into three points)
    const at = v.at.bind(v), hair = (q: P3[]) => soften(q.map(at), 7), fall = poly([...hair([[-43, 14, 36], [-47, 40, 44], [-44, 68, 52], [-37, 92, 56], [-29, 116, 54]]), ...hair([[-24, 106, 57], [-17, 124, 58], [-6, 142, 56], [6, 154, 52]]), ...hair([[8, 138, 56], [14, 122, 58], [22, 128, 56], [30, 128, 52]]), ...hair([[34, 100, 56], [42, 74, 52], [45, 44, 44], [41, 18, 36], [35, 38, 48]]), ...hair([[25, 48, 55], [8, 53, 58], [-10, 52, 57], [-27, 45, 53], [-36, 30, 46]])]);
    const strands = [[[-26, 66, 57], [-24, 88, 59], [-14, 116, 58]], [[6, 70, 60], [8, 96, 61], [4, 128, 57]], [[28, 64, 56], [27, 88, 57], [22, 112, 57]]].map((q) => fill(leaf(hair(q as P3[]), 4.6, true), '#CFC8E4')).join('');
    return ([well, face, hood,
      { name: 'stump', svg: fill(top(50, 12), GRAIN) + mass([top(46, 10)], CUT, { dx: -4, dy: -2 }) + line(top(33, 7), '#CF9A6C', 2) + line(top(19, 4), '#CF9A6C', 2) + fill(top(6, 1.6), '#CF9A6C'), on: 'head', cell: 20 },
      k.hang('sprout', mass([rope(soften([v.at([4, -90, 0]), v.at([6, -106, 0]), v.at([10, -118, 0])], 7), Array(15).fill(2.4))], { ...LEAF, c: '#7E9E5C' }, { dx: -1, dy: -1 }) + mass([leaf(soften([[ringTop[0] + 9, -114], [ringTop[0] + 20, -128], [ringTop[0] + 34, -130]], 8), 11, true), leaf(soften([[ringTop[0] + 9, -114], [ringTop[0] - 1, -127], [ringTop[0] - 14, -128]], 8), 10, true)], LEAF, { dx: -3, dy: -3 }), { cell: 10 }),
      k.hang('beard', mass([fall], WHITE, { dx: -7, dy: -5, inner: strands }), { cell: 8, deep: () => 50, on: partly(k, 'beard', () => [['head', 1]], 40, 76) }),
    ] as Art[]).map((x) => (x.when ? x : { ...x, when: { by: 'there', is: 1 } }));
  },
  play: {
    open: O, loop: LOOP, base: { spin: 0, whirl: 0, gust: 0, tug: 0, raise: 0, tilt: 0, slide: 0 }, beats, breaths: 3,
    faces: {
      calm: { xp: 'happy', gaze: [0, 0], act: { mouth: 'smile', lids: { l: [0.2, 0.3], r: [0.2, 0.3], arch: 0.12 } } }, peace: { xp: 'happy', gaze: [0, 0], act: { mouth: 'smile', lids: { l: [0.85, 0.85], r: [0.85, 0.85], arch: -0.5, shut: true } } },
      cross: { xp: 'wow', gaze: [0, 0.6], act: { mouth: 'flat' } }, puff: { xp: 'happy', gaze: [0, -0.4], act: { mouth: 'blow', lids: { l: [0.24, 0.2], r: [0.24, 0.2] } } },
      wind: { xp: 'happy', gaze: [0.5, 0], act: { mouth: 'flat', lids: { l: [0.5, 0.56], r: [0.5, 0.56] } } }, hard: { xp: 'happy', gaze: [0, 0], act: { mouth: 'grit', lids: { l: [0.7, 0.7], r: [0.7, 0.7], arch: -0.4, shut: true } } },
      gone: { xp: 'wow', gaze: [0.1, -0.98], act: { mouth: 'oh' } }, well: { xp: 'happy', gaze: [0.1, -0.98], act: { mouth: 'side', lids: { l: [0.1, 0.16], r: [0.1, 0.16] } } }, sigh: { xp: 'happy', gaze: [0, 0], act: { mouth: 'part', lids: { l: [0.85, 0.85], r: [0.85, 0.85], arch: -0.5, shut: true } } },
      peep: { xp: 'happy', gaze: [0.5, -0.95], act: { mouth: 'side', lids: { l: [0.06, 0.1], r: [0.85, 0.85], arch: -0.4, shut: true } } }, there: { xp: 'happy', gaze: [0.8, -0.8], act: { mouth: 'cheer' } }, palm: { xp: 'happy', gaze: [-0.9, 0.75], act: { mouth: 'smile', lids: { l: [0.24, 0.34], r: [0.24, 0.34] } } },
    },
    mood: [[0, 'peace'], [W.nose + 0.06, 'cross'], [W.puff - 0.04, 'puff'], [W.puff + 0.16, 'calm/shut'], [W.puff + 0.22, 'calm'], [L(0.5), 'calm/shut'], [L(0.57), 'calm'], [W.wind + 0.12, 'wind'], [W.tug + 0.04, 'hard'], [W.off + 0.08, 'gone'], [W.look + 0.44, 'well/shut'], [W.look + 0.5, 'well'], [W.sigh + 0.06, 'sigh'], [W.sigh + 0.5, 'peace'], [W.peek, 'peep'], [W.peek + 0.44, 'peace'], [W.see, 'there/shut'], [W.see + 0.06, 'there'], [W.on - 0.04, 'hard'], [W.on + 0.16, 'peace'], [W.catch + 0.16, 'palm/shut'], [W.catch + 0.22, 'palm'], [W.close + 0.12, 'calm/shut'], [W.close + 0.18, 'calm']],
    hands: [[[0, 'hip'], [W.wind + 0.3, 'open'], [W.wind + 0.56, 'fist'], [W.off, 'open'], [W.sigh + 0.1, 'half'], [W.sigh + 0.5, 'hip'], [W.out + 0.04, 'open'], [W.catch - 0.02, 'half'], [W.close, 'fist'], [W.rest + 0.3, 'hip']], [[0, 'loose'], [W.stick - 0.2, 'open'], [W.stick - 0.02, 'fist']]],
    play({ t, C, beats }) {
      // ---- his fingers wait on the stick; the wind shakes him a little; the plate-spinner's hand under the turning crown
      const go = (n: number, h = 0) => Math.sin(((t - O) / LOOP) * 2 * Math.PI * n + h), g = Math.max(0, C.gust - 1) * (t > O ? 1 : 0); C.px += g * go(72) * 2.4; C.hr += g * go(88, 1) * 2; C.b0 += g * go(64) * 3;
      if (t > W.land && t < W.back) { const u = t - W.land, k = Math.exp(-1.6 * u); C.b1 += 7 * k * Math.sin(u * 11); C.a1 += 4 * k * Math.sin(u * 11 + 1); C.px += 3 * k * Math.sin(u * 11 + 2); }
      C.hh += beats(W.sigh + 0.1, 0.5, 0.5) * -2;
    },
    will(q) {
      const { t, P, F, C, K, now, p } = q, R = F.rests, go = (n: number, h = 0) => Math.sin(((t - O) / LOOP) * 2 * Math.PI * n + h), wind = C.gust * (t > O ? 1 : 0);
      // ---- the stick: its foot on the floor and through his hand, or free in it (`tilt`, held `slide` further down)
      const S = stickLine(F), G0 = R.stick, foot: V3 = [S[5][0], S[5][1], 0], g = place(P.hand1, R.hand1, G0), a0 = Math.atan2(G0[1] - foot[1], G0[0] - foot[0]), a1 = Math.atan2(g[1] - foot[1], g[0] - foot[0]), r = Math.min(1, Math.max(0, C.raise)), lies = (deg: number, at: V3, d: V3): V3 => { const c = Math.cos(deg * RAD), s = Math.sin(deg * RAD); return [at[0] + d[0] * c - d[1] * s, at[1] + d[0] * s + d[1] * c, 0]; };
      const pd = (a1 - a0) / RAD, plant = lies(pd, foot, [G0[0] - foot[0], G0[1] - foot[1], 0]), free = lies(C.tilt, flat(g), [0, -C.slide, 0]); let deg = mix(pd, C.tilt, r), at: V3 = [mix(plant[0], free[0], r), mix(plant[1], free[1], r), 0];
      if (t < W.thump) { const u = Math.max(0, W.stick - t), k = 1 - soft((t - W.thump + 0.12) / 0.12); deg = mix(deg, 6 + u * 40, k); const G: V3 = t < W.stick ? [172, 40, 0] : flat(g); at = [mix(at[0], G[0] + u * 60, k), mix(at[1], G[1] - u * 1700, k), 0]; }
      P.stick = mat(turned(deg), at); const tip = lies(deg, at, [S[0][0] - G0[0], S[0][1] - G0[1] - 6, 0]);
      // ---- the crown: on his head like a hat, up in the wind, on the tip of the stick, back
      const lean = Math.atan2(P.head[3], P.head[0]) / RAD, spot = home(F), hat = add(place(P.head, R.head, spot), [C.tug * 5, -C.tug * 15, 0]), on = (d: number): V3 => lies(d, tip, [0, -37, 0]);
      let where = hat, roll = lean + C.tug * 13 + wind * 2, spin = 0, size = 1;
      const wob = (u: number) => 13 * Math.exp(-1.5 * u) * Math.sin(u * 8.5), late = (u: number) => (u < 0 ? -360 + 936 * u : -360 * Math.exp(-2.6 * u));
      if (t < O) { const u = t - W.crown; spin = u < 0 ? -360 + 1300 * u : -360 * Math.exp(-3.5 * u); size = soft((t - W.rise - 0.24) / (W.crown - W.rise - 0.24)); where = add(hat, [0, 24 * (1 - soft((t - W.crown + 0.12) / 0.12)), 0]); roll += u > 0 ? 9 * Math.exp(-3.4 * u) * Math.sin(u * 13) : 0; }
      else if (t > W.off && t < W.land) { const u = t - W.off, v = W.land - t; if (u < 0.5) { where = add(hat, [130 * u * u + 40 * u, -760 * u - 1500 * u * u, 0]); roll += 90 * u; spin = -500 * u * u; } else { where = add(on(0), [34 * Math.sin(v * 5.2), -760 * v, 0]); roll = 12 * Math.sin(v * 5.2 + 0.5) * Math.min(1, v * 5); spin = late(-v); } }
      else if (t >= W.land && t < W.back) { const u = t - W.land; roll = deg * 0.4 + wob(u); where = on(roll); spin = late(u); }
      else if (t >= W.back) { const u = soft((t - W.back) / (W.on - W.back)), q0 = t - W.land, s = on(deg * 0.4 + wob(q0)); where = [mix(s[0], hat[0], u), mix(s[1], hat[1], u) - 46 * Math.sin(u * Math.PI), 0]; roll = mix(deg * 0.4 + wob(q0), lean, u) + (t > W.on ? 7 * Math.exp(-4 * (t - W.on)) * Math.sin((t - W.on) * 15) : 0); spin = late(q0) * (1 - soft((t - W.on) / 0.9)); }
      const own = (t > W.off && t < W.land) || t < W.crown, back = trailing(K, now, own ? [0, 0, 0] : [where[0] - spot[0], where[1] - spot[1], roll], [13, 16, 19, 15, 21, 24], [16, 18, 13]);
      crownAt(q, where, roll, spin, size, (b, i) => { const [x, y, d] = back[i], w = b.x / 130; return { x: x * 0.7, y: y * 0.8 - wind * 3 * Math.max(0, go(20, -w * 2)), d: d * 0.9 + 1.4 * go(3, i * 1.7) + wind * (4 + 5 * go(28, -w * 2.4)), silver: Math.min(1, Math.max(0, wind) * soft((t - W.wind - 0.16 - (w + 1) * 0.16) / 0.16)) * (0.62 + 0.38 * go(22, -w * 3)) }; });
      // ---- what hangs blows with it
      for (let i = 1; i < 4; i++) { const u = wind * (0.16 + 0.05 * i) + 0.02 * go(3, -i * 0.7); K.beard.bend[i] = [-(u + wind * 0.09 * go(26, -i * 0.9)), 0]; for (const c of ['t0', 't1']) K[c].bend[i] = [-(wind * (0.2 + 0.1 * go(24, -i)) + 0.05 * go(3, -i)), 0]; }
      for (let i = 1; i < 3; i++) K.sprout.bend[i] = [0.16 * go(8, -i) + (t > W.off ? 0.8 * Math.exp(-3 * (t - W.off)) * Math.sin((t - W.off) * 22 - i) : 0), 0];
      // ---- the olive drops out of the crown into his hand
      const palm = add(place(P.hand0, R.hand0, add(R.hand0, [28, 21, 0])), [0, -7, 0]), gone = t < W.catch - 0.42 || t > W.close + 0.06, v = Math.min(1, (t - W.catch + 0.42) / 0.42); P.olive = mat(grown(turned(v * 200 * (v < 1 ? 1 : 0)), gone ? 0.001 : 1, gone ? 0.001 : 1), v < 1 ? [palm[0] - 3, mix(-70, palm[1], v * v), 0] : flat(palm));
      // ---- the whirl: in from the side, its top behind; row after row it rises off him, from his feet up, into the crown
      const inn = (x: number) => { const u = Math.min(1, Math.max(0, x / 0.72)); return -470 * (1 - u) ** 2.4; }, head = add(spot, [0, 0, 0]);
      ROWS.forEach((w, i) => { const u = soft((t - W.rise - i * 0.028) / 0.3), a = t * 17 - i * 0.95, x = inn(t - i * 0.018) + Math.sin(a) * (13 + i * 1.6), k = (1 + 0.07 * Math.cos(a)) * mix(1, 0.5, u), seen = t < W.rise + 0.3 + i * 0.028; P[w.id] = mat(grown(turned(-9 + Math.cos(a) * 6), seen ? k : 0.001, seen ? mix(1, 0.6, u) : 0.001), [mix(x, head[0], u), mix(w.y, head[1], u ** 1.3), 0]); });
      LOOSE.forEach((id, i) => {
        const e = any(i + 3), f = any(i * 7 + 1), put = (x: number, y: number, d: number, k: number) => { P[id] = mat(grown(turned(d), Math.max(0.001, k), Math.max(0.001, k)), [x, y, 0]); };
        // (thrown from somewhere: out and up, then it flutters down and is gone)
        const thrown = (u: number, x: number, y: number, vx: number, vy: number, last: number) => put(x + vx * (1 - Math.exp(-2.6 * u)) + 10 * Math.sin(u * 7 + i), y + vy * (1 - Math.exp(-3.2 * u)) + 120 * u * u, u * (260 + 300 * e) * (i % 2 ? 1 : -1) + 80 * i, Math.min(1, u * 16) * (1 - soft((u - last + 0.25) / 0.25)));
        if (i === 0 && t > W.crown && t < O) { const n = place(P.head, R.head, F.inHead([4, 21, 68])[0]), u = (W.nose - t) / (W.nose - W.crown); if (t < W.nose) put(n[0] + Math.sin(u * 8.5) * 62 * Math.min(1, u * 2.4), n[1] - 250 * u, Math.cos(u * 8.5) * 34 * Math.min(1, u * 3) + 8, 1); else if (t < W.puff) put(n[0], n[1], 8 + 5 * Math.exp(-9 * (t - W.nose)) * Math.sin((t - W.nose) * 30), 1); else { const s = t - W.puff; put(n[0] + 420 * s, n[1] - 760 * s, 500 * s, 1 - soft((s - 0.3) / 0.1)); } return; }
        if (t < W.crown) { const h = (e + t * (0.9 + f * 0.5)) % 1, a = t * 15 + i * 2.1, z = Math.cos(a), y = 205 - h * 380, rad = 88 + h * 96, out = Math.max(0, t - W.rise) * 420; put(inn(t - 0.1 - h * 0.1) + Math.sin(a) * (rad + out), y - out * 0.5, a * 50 + 90, z > -0.25 ? 0.75 + 0.35 * z : 0.001); return; }
        const from: [number, V3, number][] = [[W.off, hat, 1], [W.land, on(0), 0.6], [W.on, hat, 0.7]], hit = from.find(([at]) => t >= at && t < at + 1);
        if (hit && i % 12 < 12 * hit[2]) thrown(t - hit[0], hit[1][0] + (e - 0.5) * 160, hit[1][1] + (f - 0.5) * 50, (e - 0.5) * 380, hit[0] === W.off ? -260 - 160 * f : -60 - 90 * f, 1); else if (t < W.crown + 0.8) thrown(t - W.crown, head[0] + (e - 0.5) * 170, head[1] + 20, (e - 0.5) * 360, -50 - 90 * f, 0.8); else put(0, 0, 0, 0);
      });
      void p;
    },
    own({ p, t, C }) { p.there = C.whirl > 0.5 ? 0 : 1; p.whirl = t < W.crown + 0.1 ? 1 : 0; if (!p.there) { p.head = p.mood = p.hand0 = p.hand1 = -1; for (const b of BUNCHES) p[`c${b.id}`] = p[`f${b.id}`] = p[`g${b.id}`] = -1; } },
  },
  film: { bg: 'D9D0FA', at: [21, -24], high: 604 },
};
/** Leaves round a wrist. */
const leafCuff = (k: Kit, i: 0 | 1): Piece => woolCuff(k, i, RIM, { c: 18, points: 1, tip: 0, long: i ? 19 : 9, down: 3 });
/** Lays every bunch on its ring round the crown's middle: `more` what each does of its own. */
function crownAt(q: Now, at: V3, roll: number, spin: number, size: number, more: (b: { x: number }, i: number) => { x: number; y: number; d: number; silver: number }) {
  const { P, p } = q, c = Math.cos(roll * RAD), s = Math.sin(roll * RAD), z0 = Math.max(0.001, size); P.crown = mat(grown(turned(roll), z0, z0), flat(at));
  BUNCHES.forEach((b, i) => {
    const a = (b.at + spin) * RAD, x = Math.sin(a) * b.r * z0, z = Math.cos(a) * b.r, m = more({ x }, i), y = (b.y + z * 0.1) * z0, k = (1 + z * 0.0011) * z0, X = at[0] + x * c - y * s + m.x, Y = at[1] + x * s + y * c + m.y;
    P[b.id] = mat(grown(turned(roll + m.d), k, k), [X, Y, 0]); P[`x${b.id}`] = mat(grown(turned(roll + m.d * 0.5), z0, z0), [X, Y, 0]); p[`c${b.id}`] = z >= -6 ? 1 : 0; p[`f${b.id}`] = z > -34 ? 1 : 0; p[`g${b.id}`] = z < 10 ? 1 : 0; p[`l${b.id}`] = soft((z + 34) / 42); p[`s${b.id}`] = m.silver;
  });
}
