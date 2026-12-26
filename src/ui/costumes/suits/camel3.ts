// The Camel (rare). One clear shape in plain black: the long drooping nose, the hump, the flung tail; everything else gives
// way to them. A great thick hood over a small body with a waist and knees; two groups of colour, light suit and dark wool,
// and one accent, the red harness with its gold.
// Its joke: he offers the leaves, hopeful; the camel on his head sniffs, says no, and takes him along with it; he sinks;
// it steals a look; he sees that, and offers them again.
// (Round 2 of camel.ts: the same camel and the same acting; a drawn line round every part, light that goes round it, hands
// with knuckles.) How he arrives: a woven saddlebag lands and stirs; two ears, then the camel's eyes look over its rim; the leaves come up
// beside it, it turns away; all of it ducks, and he bursts out while the bag falls open into the rug he lands on.
import { Egg, Lathe, View, curve, fill, inside, leaf, line, mass, oval, poly, rope, shift, soften, tube, type P2, type P3, type Tone } from '../../costume3d';
import { GOLD as OLD_GOLD, headShade } from '../common';
import { inkArm, lit, turned as round } from '../kit/stuff';
import { gripHand } from '../hands';
import { expR, mat, place, type V3 } from '../../rig/skeleton';
import type { Weights } from '../../rig/mesh';
import { HEAD, deepEgg, deepLathe, type Costume, type Move, type Now, type Piece, type Pose } from '../kit/build';
import { add, flat, grown, mix, mul, soft, turned, type Frame, type Stance, type SuitPose } from '../kit/frame';
import { leads } from '../kit/mover';
import { step } from '../kit/steps';
import { FLIP, FLOOR, X as BAG_X, bagPieces, knot, lip } from './camelBag';
import { Hood, ankleWool, brush, fur, hoodEye, legTube, lock, n2 as n, openTo, padFoot, partly, pinch, tasselArt, watch, woolCuff, type EyeSpec } from '../kit/parts';

const SAND: Tone = { c: '#F6BE6E', sh: '#A83A24', op: 0.42, hi: '#FFE0A6', back: '#E79A5C', ink: '#571C1C' }, CREAM: Tone = { c: '#FDE8C2', sh: '#BE5F48', op: 0.4, hi: '#FFFBEE', back: '#F0B78C', ink: '#6A2A24' };
const WOOL: Tone = { c: '#8F4727', sh: '#350D16', op: 0.55, hi: '#C97440', back: '#8A3A48', ink: '#2A0A10' }, HOOF: Tone = { c: '#6E3626', sh: '#250914', op: 0.55, hi: '#A8603A', back: '#7A3240', ink: '#22070E' };
const RED: Tone = { c: '#DB3345', sh: '#5E0838', op: 0.5, hi: '#FF7F74', back: '#A82A5A', ink: '#450626' }, WARM: P3 = [0.82, 0.62, 0.6], INK = '#2E1016', MILK = '#FFF3DC', GOLD: Tone = { ...OLD_GOLD, hi: '#FFE27A', ink: '#5A1E14' };
const SKIN: Tone = { c: '#F5B092', sh: '#B4566A', op: 0.55, hi: '#FFD9C2', back: '#EE9C8C', ink: '#6B2A2C' };

const TORSO = new Lathe([[48, 24, 23], [62, 34, 31, 0, 0], [82, 39, 36, 0, 1], [104, 41, 40, 0, 4], [124, 43, 43, 0, 6], [142, 42, 40, 0, 4], [155, 30, 28, 0, 1], [161, 0, 0]]);
const SHELL = new Lathe([[-105, 0, 0, 0, -8], [-99, 36, 35, 0, -8], [-80, 61, 61, 0, -7], [-50, 74, 75, 0, -5], [-12, 77, 76, 0, -3], [24, 74, 68, 0, 1], [48, 63, 56, 0, 5], [65, 52, 46, 0, 5], [71, 44, 39, 0, 4], [74, 24, 21, 0, 4]]);
const COLLAR = new Lathe([[52, 40, 38, 0, 3], [62, 51, 48, 0, 3], [76, 54, 51, 0, 2], [98, 50, 48, 0, 2]]);
const HUMP = new Egg([0, 66, -84], [46, 56, 50], -20);
/** Where the cloth over it ends (how low, an angle). */
const HEM = -0.42;
const HOOD = new Hood({ shell: SHELL, tone: SAND, open: [55, 51.5, 6], rim: [64, 60, 4], rimTone: { ...SAND, c: '#FFD596', hi: '#FFEBC4' }, lining: '#5A2420', well: '#DB9352', dusk: WARM });
const EYE: EyeSpec = { at: [53, -88, 22], r: 23, dir: [0.36, 0.12, 0.92], w: 17, h: 16.5, iris: '#7A4527', ball: SAND, lid: '#DDA25C', lit: '#F4C077', ink: INK };

/** How he stands: the belly out, the shoulders back, the chin up. He holds out the leaves; the camel looks the other way. */
const STANCE: Stance<SuitPose> = { deg: -54, pose: {
  still: true, xp: 'happy', post: { hip: -16, chest: 6, hips: 0.12, shoulders: -0.12 },
  arms: [{ s: [-34, 80, 0], e: [-80, 98, 28], h: [-117, 48, 63] }, { s: [34, 75, 0], e: [94, 90, -50], h: [49, 116, -36], ang: 3.05, hand: 'hip' }],
  legs: [[[-19, 140, 2], [-28, 167, 15], [-30, 199, 0]], [[21, 140, 0], [40, 167, 17], [48, 200, -14]]], feet: [{ yaw: 6 }, { yaw: 48 }],
  head: { x: 4, turn: 20, tilt: 8, gaze: [-0.4, -0.35] },
} };
const TAIL: P3[] = [[0, 138, -34], [0, 166, -66], [0, 180, -112], [0, 162, -148]], BRANCH = -74;
/** Where the branch is held, and which way the forearm goes there. */
const held = (F: Frame) => { const [, e, w] = F.arms[0], a = Math.atan2(w[1] - e[1], w[0] - e[0]); return { a, at: [w[0] + Math.cos(a) * 23, w[1] + Math.sin(a) * 23] as P2 }; };

function branchArt(at: P2, a: number): string {
  const G: Tone = { c: '#58C24A', sh: '#0F5A44', op: 0.6, hi: '#B4EE7A', ink: '#0E3A2C', inkW: 1.2 }, r = (a * Math.PI) / 180, T = (u: number, w: number): P2 => [at[0] + u * Math.cos(r) - w * Math.sin(r), at[1] + u * Math.sin(r) + w * Math.cos(r)], bend = (u: number) => -0.0028 * u * u;
  const lf = (u: number, q: number, L: number, w: number) => { const S = (x: number, y: number): P2 => { const c = Math.cos(q), n1 = Math.sin(q); return T(u + x * c - y * n1, bend(u) + x * n1 + y * c); }; return { d: curve([S(0, 0), S(L * 0.26, -w), S(L * 0.62, -w * 0.84), S(L, 0), S(L * 0.62, w * 0.84), S(L * 0.26, w), S(0, 0)]) + 'Z', dark: poly([S(0, 0), S(L, 0), S(L * 0.62, w * 1.3), S(L * 0.28, w * 1.5)]) }; };
  const P = Array.from({ length: 16 }, (_, i) => T(-27 + i * 6.2, bend(-27 + i * 6.2))), stem = mass([rope(P, P.map((_, i) => 3.2 - i * 0.12))], WOOL, { dx: -1.4, dy: 0, hi: 0 });
  return stem + [lf(30, 1.0, 25, 8.5), lf(32, -1.0, 25, 8.5), lf(47, 0.72, 25, 8.5), lf(49, -0.9, 25, 8.5), lf(62, -0.12, 29, 9.5)].map((q) => mass([q.d], G, { dx: 0, dy: 0, cast: [q.dark] })).join('');
}
function saddle(h: Egg, v: View): { hump: string; fringe: string; cloth: string } {
  const at = (th: number, lat: number): P3 => { const c = Math.cos(lat), t = (th * Math.PI) / 180; return [c * Math.sin(t), -Math.sin(lat), c * Math.cos(t)]; };
  const ring = (lat: number) => { let d = '', run: P2[] = []; for (let t = -180; t <= 180; t += 6) { const q = at(t, lat); if (h.face(q, v) > 0.02) run.push(v.at(h.pt(q, 1.025))); else { if (run.length > 1) d += curve(run); run = []; } } return d + (run.length > 1 ? curve(run) : ''); };
  const low = HEM, out = h.outline(v, 1.4);
  const near: P2[] = [];
  for (let t = -180; t < 180; t += 5) { const p = h.pt(at(t - v.deg, low), 1.02); if (v.z(p) - v.z(h.o) >= -1) near.push(v.at(p)); }
  // (only its near side: at the edge it turns back)
  const right = near.reduce((m, p, i) => (p[0] > near[m][0] ? i : m), 0), left = near.reduce((m, p, i) => (p[0] < near[m][0] ? i : m), 0);
  near.splice(right + 1); near.splice(0, left);
  if (near.length < 2) return { hump: '', fringe: '', cloth: '' };
  const cut = `M-260,-260H260V${n(near[near.length - 1][1])}L${near.slice().reverse().map((p) => `${n(p[0])},${n(p[1])}`).join('L')}L-260,${n(near[0][1])}Z`;
  let dia = '';
  for (let t = -180; t < 180; t += 30) { const pt = (dt: number, dl: number): P2 => v.at(h.pt(at(t + dt, 0.12 + dl), 1.025)); if (h.face(at(t, 0.12), v) > 0.06) dia += fill(`M${[pt(-10, 0), pt(0, -0.13), pt(10, 0), pt(0, 0.13)].map((p) => `${n(p[0])},${n(p[1])}`).join('L')}Z`, RED.c); }
  const woven = line(ring(0.12), MILK, 19) + dia + line(ring(-0.34), GOLD.c, 6);
  let tassels = '';
  for (let t = -165; t < 195; t += 30) {
    const q = at(t, low), fc = h.face(q, v); if (fc < 0.08) continue;
    const [x, y] = v.at(h.pt(q, 1.03)), w = 5.4 * Math.min(1, 0.5 + fc);
    tassels += mass([curve([[x - w * 0.5, y - 3], [x + w * 0.5, y - 3], [x + w, y + 9], [x + w * 1.05, y + 16], [x, y + 18], [x - w * 1.05, y + 16], [x - w, y + 9]], true)], GOLD, { dx: -2.4, dy: -1 });
  }
  // (under the cloth and in his shade, deeper than any of his own, and darkest where it goes in behind him: what is in front of it stands clear)
  const ball = mass([h.outline(v)], { ...SAND, c: '#D88B4E' }, { dx: -9, dy: -22, hi: 0 }), cloth = inside(cut, mass([out], RED, { dx: -14, dy: -8, over: woven, dusk: WARM, shine: fill(leaf(soften([v.at(h.pt(at(-v.deg - 52, 0.5), 1)), v.at(h.pt(at(-v.deg - 40, 0.86), 1)), v.at(h.pt(at(-v.deg - 10, 1.12), 1))], 8), 7, true), '#FFB39E', ' fill-opacity=".6"') })) + line(ring(low), RED.ink!, 2.4);
  return { hump: ball, fringe: tassels, cloth };
}
function noseband(e: Egg, v: View): string {
  const run: P2[] = [];
  for (let a = -110; a <= 110; a += 6) { const t = (a * Math.PI) / 180, q: P3 = [Math.sin(t), -Math.cos(t), 0.3]; if (e.face(q, v) > -0.25) { const p = e.pt(q, 1.03); run.push([v.x(p), p[1]]); } }
  return run.length > 2 ? line(curve(run), RED.c, 10) : '';
}
const earArt = (v: View, d: number) => { const m: P3 = [d * 70, -92, -26], e = new Egg(m, [24, 12.5, 9], 0, d * 20, d * -24), q = new Egg([m[0] + d * 2, m[1] + 1, -18], [15.5, 6.8, 5], 0, d * 20, d * -24); return mass([e.outline(v)], SAND, { dx: -5, dy: -4, inner: fill(q.outline(v), '#D9826E') }); };
/** The long nose: the bridge falls from between the eyes and ends in the two great lips. */
function muzzle(v: View) {
  const bridge = new Egg([0, -72, 56], [37, 22, 58], 15), lips = [-1, 1].map((d) => new Egg([d * 20, -51, 106], [30, 23.5, 34], 20, d * 9, d * 7)), lipD = lips.map((e) => e.outline(v));
  const nose = [-1, 1].map((d) => fill(lips[d < 0 ? 0 : 1].decal([d * 0.16, -0.8, 0.52], oval(0, 0, 8, 3.7, 40, -18).map(([a, b]) => [a * -d, b + a * a * 0.03] as P2), v), INK)).join('');
  const cl = [[-0.35, 0.72], [0.2, 0.84], [0.68, 0.62]].map(([y, z]) => { const p = lips[0].pt([0.7, y, z]); return [v.x([0, 0, p[2]]), p[1]] as P2; }), cleft = v.c > 0.2 ? fill(leaf(soften(cl.slice().reverse(), 8), 6), CREAM.sh, ' fill-opacity=".85"') : '';
  const dots = lips.map((e, i) => [[0.42, 0.24, 0.86], [0.58, 0.02, 0.8], [0.66, 0.36, 0.64]].map(([x, y, z]) => fill(e.decal([i ? x : -x, y, z], oval(0, 0, 1.7, 1.7, 14) as P2[], v), '#C98A5A')).join('')).join('');
  return { bridgeD: bridge.outline(v), lipD, bridge: mass([bridge.outline(v)], SAND, { dx: -9, dy: -9, over: noseband(bridge, v), dusk: WARM }), lips: mass(lipD, CREAM, { dx: -9, dy: -10, shine: lips.map((e, i) => fill(e.decal([i ? -0.5 : -0.62, -0.72, 0.36], oval(0, 0, 7, 3, 24, i ? 16 : -10) as P2[], v), '#FFFFFF', ' fill-opacity=".85"')).join('') }) + dots + nose + cleft };
}
/** What is drawn on a lock of wool: two hairs that run with it, one broad light on its upper side. */
function hair(q: P2[], w: number) {
  const P = soften(q, 9), m = P.length - 1, on = (a: number, b: number, k: number) => P.slice(Math.round(m * a), Math.round(m * b) + 1).map((p, i): P2 => { const j = Math.min(m - 1, Math.round(m * a) + i), [x0, y0] = P[Math.max(0, j - 1)], [x1, y1] = P[j + 1], l = Math.hypot(x1 - x0, y1 - y0) || 1, up = x1 - x0 < 0 ? -1 : 1; return [p[0] + ((y1 - y0) / l) * w * k * up, p[1] - ((x1 - x0) / l) * w * k * up]; });
  return { marks: fill(leaf(on(0.2, 0.86, 0.02), 2) + leaf(on(0.36, 0.78, -0.42), 1.7), WOOL.ink!, ' fill-opacity=".75"'), shine: fill(leaf(on(0.16, 0.62, 0.5), w * 0.3, true), '#E9A06A', ' fill-opacity=".85"') };
}
/** The wool of its head: a forelock thrown over the brow, two curls, the mane down the neck behind. */
function wool(v: View) {
  const LK = (w: number, ...q: P3[]) => ({ d: lock(v, q, w), ...hair(q.map((p) => v.at(p)), w) }), fore = LK(15, [10, -92, -2], [4, -105, 16], [-14, -105, 36], [-42, -90, 44]), curl = LK(17, [10, -94, -12], [16, -122, -16], [32, -138, -16], [56, -130, -12]), low = LK(14, [14, -94, -8], [32, -108, -8], [48, -110, -6], [64, -96, 0]);
  const one = (q: ReturnType<typeof LK>, cast: string[] = []) => mass([q.d], WOOL, { dx: -6, dy: -5, cast, marks: q.marks, shine: q.shine });
  return { fore: one(fore), tuft: one(curl, [shift(low.d, -2, -5)]) + one(low, [shift(fore.d, 4, 6)]),
    crest: mass([[-84, -58], [-52, -72], [-16, -76], [20, -68]].map(([y, z], i) => lock(v, [[0, y - 14, z + 10], [0, y, z - 6], [0, y + 18, z - 12], [0, y + 38, z - 22 + i * 3]], 18)), WOOL, { dx: -9, dy: -4 }) };
}
const tassel = (v: View, d: number) => { const th = d * 72.5, fc = SHELL.face(th, 8, v), p = SHELL.pt(th, 8, 3); return fc < 0.1 ? '' : tasselArt(v.x(p), p[1], 9 * Math.min(1, 0.5 + fc * 0.6), RED, GOLD); };

// ---------- the scene
/** Its moments. */
const O = 3.65, T = { land: 0.2, stir: 0.42, ears: 0.68, eyes: 0.98, twig: 1.26, away: 1.66, hope: 1.8, duck: 2.18, go: 2.38, out: 2.44, open: 2.46, top: 2.7, rug: 2.99, stand: 3.18, coil: O + 1.35, show: O + 1.66, sniff: O + 2.52, dip: O + 3.5, no: O + 3.62, catch: O + 4.02, sink: O + 4.42, sigh: O + 5.14, peek: O + 5.62, see: O + 6.26, again: O + 6.54 };
/** Down over his knees, the leaves pulled back to him, his eyes already on where they will go. */
const COIL: Pose = { px: 16, py: 33, roll: 11, bend: 8, bend2: 6, twist: 5, tall: 0.86, press: 0.03, hr: 5, hy: 5, hp: -5, hh: 3, s0: 3, s1: -2, a0: 132, u0: 50, b0: 216, f0: 48, w0: -6, a1: 14, u1: 56, b1: 52, f1: 44, w1: -14, pin1: 0, life: 0.2, ears: 0, lid: 0.62, tail: -0.6, brow: 0.3 };
/** All of him one long line up to its nose, on his toes, the other arm thrown back. */
const SHOW: Pose = { px: -30, py: -26, roll: -15, bend: -8, bend2: -7, twist: -7, tall: 1.13, press: -0.02, hr: -4, hy: -3, hp: 4, hx: 3, hh: -4, s0: -9, s1: -3, a0: 197, u0: 56, b0: 206, f0: 52, w0: 26, a1: 15, u1: 56, b1: 24, f1: 46, w1: -12, pin1: 0, heel1: 40, x1: 0, life: 0.12, ears: 0.34, lid: 0.18, tail: 2.6, brow: 0.8, cheek: 0.5, wide: 0.2 };
/** It bends to the leaves; he holds his breath. */
const SNIFF: Pose = { hy: -5, hp: -8, hr: -10, hx: -3, hh: 3, a0: 190, b0: 200, f0: 54, w0: 18, lid: 0.3, ears: 0.2, px: -24, py: -17, bend2: -4, brow: 1, wide: -0.3, cheek: 0, a1: 19, b1: 31 };
/** Its head goes the other way, nose high, and he goes with it: one foot off the floor, an arm in the air. */
const SNUB: Pose = { hy: 34, hp: 9, hr: 17, hx: 9, hh: -2, lid: 0.86, ears: -0.42, pout: 1, px: 26, py: -10, roll: 17, bend: 9, bend2: 7, twist: 12, tall: 1.07, press: 0, s0: -2, s1: -10, a0: 176, u0: 54, b0: 236, f0: 50, w0: 10, a1: 14, u1: 56, b1: -2, f1: 48, w1: -14, x0: -10, y0: -28, heel0: 20, heel1: 4, tail: -0.4, life: 0.1, brow: 1, wide: 0.2, cheek: 0 };
/** Caught: the foot is back, the weight comes the other way. */
const CATCH: Pose = { px: -22, py: 18, roll: -9, bend: -5, bend2: -3, twist: 2, tall: 0.98, press: 0.03, y0: 0, x0: -16, heel0: 0, heel1: 0, a1: 26, b1: -14, w1: 10, a0: 150, b0: 206, w0: 0, s1: -4, hr: 13, hh: 1, tail: 0.1 };
/** The body gives up; its nose stays high. */
const SINK: Pose = { px: 7, py: 12, roll: -11, bend: -12, bend2: -14, twist: 0, tall: 0.96, press: 0.01, hr: 10, hx: 2, hy: 30, hp: -2, hh: 11, s0: 5, s1: 5, a0: 134, u0: 46, b0: 176, f0: 44, w0: -88, a1: 22, u1: 64, b1: 66, f1: 30, w1: 26, life: 0.5, tail: -0.5, ears: -0.25, lid: 0.8, pout: 0.3, brow: 0, wide: 0 };
/** It steals a look at the leaves. */
const PEEK: Pose = { hy: 24, hp: -3, hr: 10, hx: 0, lid: 0.3, ears: 0.26, pout: 0 };

// ---- in the bag, and out of it (`up`: how far he is above the floor)
const HID: Pose = { up: -262, px: 10, hr: -4, hy: 6, life: 0, lid: 1, ears: 0.3, a0: 190, u0: 50, b0: 232, f0: 40, w0: -10, a1: 60, u1: 46, b1: -120, f1: 38, pin1: 0, tail: 0 };
/** Thrown up out of it, one long line from his toes to the leaves; then his arms open. */
const BURST: Pose = { px: -2, roll: -4, bend: -4, bend2: -5, tall: 1.07, press: -0.03, hr: -4, hy: 2, hp: 7, hh: -4, s0: -9, s1: -9, a0: 246, u0: 58, b0: 258, f0: 52, w0: -20, a1: -52, u1: 62, b1: -82, f1: 50, w1: -8, x0: -4, y0: -4, heel0: 34, x1: 0, y1: -14, heel1: 40, ears: -0.5, lid: 0, tail: 2.6, brow: 0.8, cheek: 0.4, wide: 0.3 };
const OPEN: Pose = { a0: 206, u0: 60, b0: 233, f0: 54, w0: -6, a1: -26, u1: 68, b1: -50, f1: 50, x0: -10, y0: -10, x1: 8, y1: -24 };
const FLOAT: Pose = { roll: 3, bend: 2, bend2: 3, tall: 1, press: 0, hp: -4, hr: 3, hh: 0, s0: -4, s1: -4, a0: 194, u0: 60, b0: 222, a1: -8, b1: -34, x0: -12, y0: -26, x1: 12, y1: -10, heel0: 14, heel1: 20, ears: 0.6, lid: 0.2, tail: 2.4 };
/** Down on the rug, all his weight; its lids drop. */
const LAND: Pose = { py: 25, px: 3, roll: 5, bend: 6, bend2: 4, tall: 0.95, press: 0.05, hr: 7, hy: 4, hp: -9, hh: 6, s0: 4, s1: 3, a0: 172, u0: 56, b0: 206, f0: 46, w0: -4, a1: 18, u1: 66, b1: -6, f1: 46, w1: -12, x0: -7, y0: 0, x1: 7, y1: 0, heel0: 0, heel1: 0, ears: -0.5, lid: 0.95, tail: -0.8, brow: 0, cheek: 0, wide: 0.2 };

const beats: Move[] = [
  { at: 0.001, in: 0.01, feel: 'soft', to: HID },
  { at: T.ears, in: 0.16, feel: 'pop', to: { up: -166, ears: 0.85 } },
  { at: T.eyes, in: 0.2, feel: 'pop', to: { up: -107, lid: 0.42, hr: -2, hp: 3, ears: 0 } },
  { at: T.twig, in: 0.2, feel: 'pop', to: { a0: 218, u0: 64, b0: 250, f0: 64, w0: -40, px: 11, hx: 2, hr: 2, lid: 0.3 }, lag: { hr: 0.08, lid: 0.14 } },
  { at: T.away, in: 0.2, feel: 'pop', to: { hy: 33, hp: 8, hr: 9, lid: 0.88, ears: -0.4, pout: 1, a0: 224, b0: 254 } },
  // (now he comes up himself: why does it not eat?)
  { at: T.hope, in: 0.2, feel: 'pop', to: { up: -66, hr: 6, a0: 212, b0: 246, u0: 54, f0: 48, w0: -36, px: 11 } },
  { at: T.duck, in: 0.14, feel: 'soft', to: { ...HID, hy: 4, hp: -6, pout: 0, a0: 238, b0: 258 } },
  { at: T.go, in: 0.08, feel: 'soft', to: { ...BURST, up: 0 } },
  { at: T.out, in: 0.16, feel: 'pop', to: OPEN },
  { at: T.top - 0.06, in: 0.3, feel: 'drift', to: FLOAT },
  { at: T.rug - 0.02, in: 0.1, feel: 'soft', to: LAND },
  { at: T.stand, in: 0.3, feel: 'pop', to: 'rest', lag: { lid: 0.1, ears: 0.08, pin1: 0.04 } },
  // (still hoping: he leans in with the leaves, up on one foot)
  ...step(1, O + 0.5, 12, { in: 0.22, lift: 12, strike: 5 }), { at: O + 0.48, in: 0.26, feel: 'pop', to: { px: 18, py: -16, roll: 12, bend: 6, bend2: 4, tall: 1.12, hr: 9, hy: 10, hp: -3, a0: 214, u0: 62, b0: 244, f0: 56, w0: -24, lid: 0.3, ears: 0.4, brow: 0.6, tail: 1.6 } },
  { at: T.coil, in: 0.26, feel: 'soft', to: COIL },
  // (he goes to it: a step, and all his weight over that foot)
  ...step(0, T.show - 0.05, -20, { in: 0.24, lift: 15, flat: 26 }), { at: T.show, in: 0.25, feel: 'pop', to: SHOW },
  // (its head goes round, away from the leaves; he follows it round with them, his chest turned after it)
  ...step(1, O + 2.08, -4, { in: 0.22, lift: 12, strike: 5 }), { at: O + 2.06, in: 0.26, feel: 'pop', lag: { hy: -0.06, hr: -0.05 }, to: { hy: 26, hp: 6, hr: 12, hx: 6, lid: 0.7, ears: -0.3, pout: 0.6, px: -8, py: -8, roll: 6, bend: 5, bend2: 6, twist: 16, tall: 1.07, a0: 176, u0: 60, b0: 196, f0: 54, w0: 10, a1: 40, b1: 70, w1: -20, heel0: 30, heel1: 0, brow: 0.9, wide: 0.1, cheek: 0.2, tail: 1.4 } },
  // (he wiggles them, and leans back to see if it works; it looks, after all)
  { at: T.sniff - 0.08, in: 0.12, feel: 'soft', to: { w0: 34, hy: 10, lid: 0.4, ears: 0.3, pout: 0 } }, { at: T.sniff + 0.06, in: 0.1, feel: 'soft', to: { w0: -18 } },
  { at: T.sniff + 0.18, in: 0.3, feel: 'soft', to: { ...SNIFF, px: 12, py: 6, roll: 10, bend: 8, bend2: 6, twist: -4, tall: 0.97, a0: 200, b0: 214, w0: 26, a1: 10, b1: 6, heel0: 0, brow: 0.6, cheek: 0.5, tail: -1.2 } }, { at: T.sniff + 0.42, in: 0.1, feel: 'soft', to: { w0: -6 } },
  { at: T.dip, in: 0.14, feel: 'soft', to: { hy: -8, hp: -14, hr: -16, hh: 6, lid: 0.55 } },
  { at: T.no, in: 0.2, feel: 'pop', to: SNUB, lag: leads(0, 0.06, 0.1) },
  { at: T.catch, in: 0.24, feel: 'pop', to: CATCH },
  ...step(1, T.sink + 0.04, 9, { in: 0.24, lift: 9, strike: 6 }), { at: T.sink, in: 0.42, feel: 'soft', to: SINK },
  // (a breath in, and all of it out: the shoulders go, the head goes with them)
  { at: T.sigh - 0.24, in: 0.2, feel: 'soft', to: { tall: 1, s0: 0, s1: 0, hh: 7, hp: 1, py: 2 } },
  { at: T.sigh, in: 0.34, feel: 'soft', to: { tall: 0.93, s0: 9, s1: 9, hh: 15, hp: -8, hr: 15, py: 7, faceY: 2, a0: 127, b0: 170, a1: 27, b1: 72 } },
  { at: T.peek, in: 0.2, feel: 'soft', to: PEEK },
  { at: T.see, in: 0.16, feel: 'soft', to: { py: 8, tall: 0.97, bend: -5, bend2: -6, hh: 6, hp: 3, hr: 5, faceY: 0, brow: 1, s0: 3, s1: 3, a0: 138, b0: 160, w0: -34, a1: 24, b1: 64 } },
  // (and while he waits: he smells the leaves himself, his weight over on the other foot, a look up at it)
  { at: O + 6.92, in: 0.24, feel: 'soft', to: { px: 9, py: 4, roll: 6, bend: 4, hy: -10, hp: -10, hr: 6, a0: 178, u0: 50, b0: 268, f0: 42, w0: -56, lid: 0.8, heel1: 26, brow: 0.2, cheek: 0.6 } },
  { at: O + 7.2, in: 0.14, feel: 'pop', to: { hy: 14, hp: 8, hr: -4, lid: 0.15, ears: 0.4, brow: 0.8 } },
  { at: O + 7.32, in: 0.26, feel: 'soft', to: 'rest' },
  ...step(0, T.again - 0.06, 0, { in: 0.22, lift: 14, strike: 6 }), ...step(1, T.again + 0.1, 0, { in: 0.2, lift: 9, strike: 4 }), { at: T.again, in: 0.27, feel: 'pop', to: 'rest', lag: { x0: -0.1, y0: -0.1, heel0: -0.1, x1: -0.1, y1: -0.1, heel1: -0.1, hy: 0.1, hp: 0.1, hr: 0.08, lid: 0.12, ears: 0.12, pin1: 0.05 } },
];

/** The bag's own life: how high it is, how it leans, how it is squashed, how far it has fallen open. */
function bagAt(t: number) {
  const after = (at: number, hz: number, die: number) => (t < at ? 0 : Math.exp(-(t - at) / die) * Math.cos((t - at) * hz * 2 * Math.PI)), span = (a: number, b: number) => (t < a || t > b ? 0 : Math.sin((Math.PI * (t - a)) / (b - a)));
  const drop = t < T.land ? 430 * (1 - (t / T.land) ** 1.7) : 0, stir = span(T.stir, T.stir + 0.3), u = t - T.open;
  const press = soft((t - T.duck - 0.02) / 0.16) * (t < T.go ? 1 : 0), burst = span(T.go - 0.001, T.go + 0.14);
  return {
    drop, lean: 5.5 * stir * Math.sin((t - T.stir) * 2 * Math.PI * 4) + 3 * after(T.ears, 4.5, 0.09) * (t > T.ears ? Math.min(1, (t - T.ears) * 30) : 0) + press * 1.6 * Math.sin(t * 2 * Math.PI * 13),
    tall: 1 + (t < T.land ? 0.1 : 0) - 0.2 * after(T.land, 4.2, 0.09) + 0.05 * after(T.eyes + 0.02, 5, 0.08) - 0.24 * press + 0.2 * burst,
    pushL: 0.8 * Math.max(0, Math.sin((t - T.stir) * 2 * Math.PI * 4)) * stir + 0.5 * span(T.twig - 0.06, T.twig + 0.16) + 0.5 * press, pushR: 0.8 * Math.max(0, -Math.sin((t - T.stir) * 2 * Math.PI * 4)) * stir + 0.45 * span(T.away - 0.04, T.away + 0.16) + 0.5 * press,
    // (it falls open like cloth: over the floor and back once)
    fall: u <= 0 ? 0 : Math.min(1.1, 1 - Math.exp(-u * 8.5) * (Math.cos(u * 11) + 0.5 * Math.sin(u * 11))),
  };
}
const LOOP = 7.6, mouth = (F: Frame): Record<string, V3> => { const [lip0, lip1, jaw] = F.inHead([-10, -62, 84], [10, -62, 84], [0, 52, 20]); return { lip0, lip1, jaw }; };
/** A part of the head moved on it: how far, how much round. */
const nudge = (q: Now, k: string, o: V3, r: number) => { const H = q.P.head; q.P[k] = mat(mul(H, expR([0, 0, r])), place(H, q.F.head, add(q.F.own[k].at, o))); };

export const camel2: Costume = {
  id: 'camel3', who: { body: 0, skin: 2, hair: 1, beard: 1 }, stance: STANCE, heads: [0, 32], swaps: [15],
  film: { bg: 'BFE3F2', at: [12, 30], high: 518 },
  chains(F) {
    const B = (...p: P3[]) => F.body(...p), across = (q: V3[]) => q.map(flat), { at: g } = held(F), r = (BRANCH * Math.PI) / 180, stem = (u: number): V3 => { const w = -0.0028 * u * u; return [g[0] + u * Math.cos(r) - w * Math.sin(r), g[1] + u * Math.sin(r) + w * Math.cos(r), 0]; };
    const ear = (d: number) => F.inHead([d * 46, -81, -24], [d * 58, -87, -25], [d * 74, -94, -26], [d * 94, -103, -28]), hung = (th: number) => F.inHead(...[8, 19, 31, 45].map((y) => { const p = SHELL.pt(th, 8, 3); return [p[0], y, p[2]] as P3; }));
    return {
      tail: { on: 'pelvis', s: { pts: across(B([0, 138, -34], [0, 155, -50], [0, 169, -72], [0, 178, -97], [0, 175, -124], [0, 163, -147], [0, 145, -158], [0, 124, -152])), firm: [26, 16], keep: 0.6, most: 0.3 } },
      hump: { on: 'chest', s: { pts: B([0, 112, -58], [0, 84, -78], [0, 52, -88], [0, 22, -92]), firm: [27, 16], keep: 0.26, most: 0.2 } },
      // (the tassels round its cloth swing as one: this is how far)
      fringe: { on: 'hump.1', swing: 'fringe', s: { pts: across(B([14, 88, -84], [14, 106, -84])), firm: [15, 15], keep: 0.2, most: 0.7, weight: 900 } },
      wool: { on: 'chest', s: { pts: B([0, 54, 0], [0, 78, 0], [0, 106, 0]), firm: [34, 21], keep: 0.34, most: 0.16 } },
      ear0: { on: 'head', s: { pts: ear(-1), firm: [36, 24], keep: 0.32, most: 0.35 } }, ear1: { on: 'head', s: { pts: ear(1), firm: [36, 24], keep: 0.32, most: 0.35 } },
      tuft: { on: 'head', s: { pts: F.inHead([10, -92, -12], [18, -110, -14], [33, -124, -14], [58, -124, -11]), firm: [36, 25], keep: 0.38, most: 0.18 } },
      fore: { on: 'head', s: { pts: F.inHead([10, -92, -2], [2, -103, 16], [-14, -104, 35], [-42, -90, 44]), firm: [34, 20], keep: 0.36, most: 0.22 } },
      tass0: { on: 'head', s: { pts: hung(-72.5), firm: [16, 34], keep: 0.36, most: 0.34, weight: 1500 } }, tass1: { on: 'head', s: { pts: hung(72.5), firm: [16, 34], keep: 0.36, most: 0.34, weight: 1500 } },
      ...Object.fromEntries(([0, 1] as const).map((i) => { const [x, y] = knot(i, 0); return [`rope${i}`, { on: `knot${i}`, s: { pts: [0, 12, 25, 38, 52].map((d): V3 => [x, y + d, 0]), firm: [30, 20] as [number, number], keep: 0.55, most: 0.5 } }]; })),
      branch: { on: 'hand0', s: { pts: [-22, 0, 20, 38, 56, 80].map(stem), firm: [64, 34], keep: 0.36, most: 0.2 } },
    };
  },
  /** (its two upper lips, its lower one; his bag and where its tassels are tied) */
  own: (F) => ({ ...Object.fromEntries(Object.entries(mouth(F)).map(([k, at]) => [k, { on: 'head', at }])), bag: { on: 'world', at: [BAG_X, FLOOR, 0] }, ...Object.fromEntries(([0, 1] as const).map((i) => [`knot${i}`, { on: 'world', at: [...knot(i, 0), 0] as V3 }])) }),
  body(f, F, k) {
    const v = F.view, legs = F.pose.legs, L = legTube(), D = legs.map((q) => tube(L.pts(q), L.w, v, 9)), torso = TORSO.outline(v), collarD = COLLAR.outline(v, undefined, fur(9, 80, 22, v.deg, 8, 7));
    // ---- the tail
    const E = TAIL[3], tp = (x: number, y: number, z: number): P3 => [E[0] + x, E[1] + y, E[2] + z];
    const tail = mass([tube(TAIL, [8.5, 6.6, 5.6, 5], v)], SAND, { dx: -3, dy: -2 }) + mass([brush(v, [tp(0, 9, 13), tp(0, 1, -3), tp(0, -16, -13), tp(0, -34, -10), tp(0, -53, 5)], 14), brush(v, [tp(0, 9, 13), tp(0, 1, -5), tp(0, -14, -21), tp(0, -31, -25)], 11), brush(v, [tp(0, 9, 13), tp(0, 1, 0), tp(0, -14, -4), tp(0, -34, 6)], 11)], WOOL, { dx: -6, dy: -3, ...hair([tp(0, 9, 13), tp(0, 1, -3), tp(0, -16, -13), tp(0, -34, -10), tp(0, -48, 2)].map((p) => v.at(p)), 13) });
    // ---- the hump and its saddle, and how low the cloth's hem is at a place across it: its tassels hang from there
    const S = saddle(HUMP, v), deepHump = deepEgg([0, 66, -84], [46, 56, 50], v), waist = (): Weights => [['waist', 0.5], ['chest', 0.5]], onHump = partly(k, 'hump', waist, 118, 58);
    const hems = Array.from({ length: 61 }, (_, i): P2 => { const t = ((i * 3 - 90 - v.deg) * Math.PI) / 180, p = v.at(HUMP.pt([Math.cos(HEM) * Math.sin(t), -Math.sin(HEM), Math.cos(HEM) * Math.cos(t)], 1.03)); return [p[0], p[1] - 3]; }), hem = (x: number) => hems.reduce((a, b) => (Math.abs(b[0] - x) < Math.abs(a[0] - x) ? b : a))[1];
    // ---- where the light ends on him: one line down his side, over the hip and down the near leg
    const [h, kn, a] = legs[F.near].map((p) => v.at(p)), side = [52, 72, 92, 112, 126].map((y): P2 => [v.x(TORSO.pt(Math.round(-v.deg) + 33 + (y > 100 ? (y - 100) * 0.35 : 0), y)), y]), day = poly([...soften([...side, [h[0] + 13, h[1] + 8], [kn[0] + 9, kn[1] - 2], [(kn[0] + a[0]) / 2 + 7, (kn[1] + a[1]) / 2], [a[0] + 5, a[1] + 8]], 9), [-260, 240], [-260, 40]]);
    const bib = mass([TORSO.patch(soften([[-34, 50], [-30, 74], [-46, 96], [-60, 118], [-52, 138], [-24, 152], [0, 155], [24, 152], [52, 138], [60, 118], [46, 96], [30, 74], [34, 50]], 7), v)], CREAM, { dx: -8, dy: -7, hi: 0 });
    // ---- the saddle's girth: from the medal on his chest round under his arm to the hump, its own thin shade under it
    const girth = (th: number) => 107 - 2.5 * (1 - Math.cos((th * Math.PI) / 180)), row = (q: number) => Array.from({ length: 41 }, (_, i): P2 => { const t = -v.deg - 90 + i * 4.5; return [t, girth(t) + q]; }), under = TORSO.patch([...row(4), ...row(9).reverse()], v);
    const bt = 24, bp = v.at(TORSO.pt(bt, girth(bt), 1)), fb = Math.max(0.45, TORSO.face(bt, girth(bt), v)), buckle = mass([poly(oval(bp[0], bp[1], 11.5 * fb, 12, 40))], GOLD, { dx: -3, dy: -3 }) + fill(poly(Array.from({ length: 16 }, (_, i): P2 => { const t = (i / 16) * 2 * Math.PI, q = i % 2 ? 4.6 : 7; return [bp[0] + q * fb * Math.sin(t), bp[1] - q * Math.cos(t)]; })), '#FFDE83');
    const far = F.far, near = F.near, trunkDeep = deepLathe(TORSO, v), nearLeg = deepEgg([24, 160, 4], [34, 60, 30], v), wraps = [0, 1].map((i) => ankleWool(k, i as 0 | 1, WOOL)), foot = (i: 0 | 1) => k.foot(i, padFoot(k, i, HOOF, '#E0A469', { cast: [shift(wraps[i].D, 2, 4)] })), wrap = (i: 0 | 1) => ({ name: `wrap${i}`, svg: wraps[i].svg, on: `cuff${i}`, cell: 40 });
    const { a: wr, at } = held(F), grip = gripHand(at, wr, (BRANCH * Math.PI) / 180, SKIN, 1.06);
    const BL = lit(round(TORSO, v, 0.34), 'coat', SAND, { k: 0.6 }), bag = bagPieces(RED.ink), W3: [number, number, number] = [17.5, 14, 12], sleeve = (i: 0 | 1): Piece[] => [...inkArm(k, i, W3, SAND), k.arm(i, W3, SAND, { band: [2.4, 12] })];
    return [
      bag.rug, bag.inside, ...k.floor(),
      { name: 'tail', svg: tail, on: (p) => { const q = F.onChain('tail', p), tip = q.filter(([b]) => +b.slice(5) > 4).reduce((s, [, w]) => s + w, 0); return tip ? [...q.filter(([b]) => +b.slice(5) < 5), ['tail.5', tip]] : q; }, cell: 7 },
      { name: 'hump', svg: S.hump, deep: deepHump, on: onHump }, { name: 'fringe', svg: S.fringe, deep: deepHump, on: (p) => onHump([p[0], Math.min(p[1], hem(p[0])), p[2]]), morph: [{ by: 'fringe', d: (_, x, y) => { const q = Math.max(0, y - hem(x)); return [-q * (0.75 + 0.25 * Math.sin(x * 0.21)), -q * 0.12, 0]; } }], cell: 5 }, { name: 'cloth', svg: S.cloth, deep: deepHump, on: onHump, cell: 9 },
      { name: 'palm', svg: grip.back, on: 'hand0', cell: 40, placed: true }, k.hang('branch', branchArt(at, BRANCH), { cell: 12, placed: true }), { name: 'grip', svg: grip.front, on: 'hand0', cell: 40, placed: true }, ...sleeve(0), woolCuff(k, 0, WOOL, { open: openTo(k, 0) }),
      { name: 'legFar', svg: mass([D[far]], SAND, { dx: -10, dy: -6, cast: [shift(torso, 3, 9), pinch(v, legs[far])] }), on: (p) => F.leg(far, p[0], p[1]), cell: 7 }, foot(far), wrap(far),
      { name: 'body', svg: mass([torso, D[near]], SAND, { dx: -99, dy: 0, lit: [day], cast: [shift(collarD, 3, 8), pinch(v, legs[near]), under], inner: bib, over: line(TORSO.ring(girth, v), RED.ink!, 13.2) + line(TORSO.ring(girth, v), RED.c, 10.6) + line(TORSO.ring((th) => girth(th) - 3.4, v), RED.hi!, 1.8), dusk: WARM, glow: BL.glow, shine: BL.shine }) + buckle, deep: (x, y) => mix(trunkDeep(x, y), nearLeg(x, y), soft((y - 134) / 26)), on: (p) => (p[1] < 134 ? F.trunk(p[1]) : F.leg(near, p[0], p[1])), morph: [k.breath()], cell: 6.5 }, foot(near), wrap(near),
      ...k.hand(1, { tone: SKIN }), ...sleeve(1), woolCuff(k, 1, WOOL, { open: openTo(k, 1) }),
      { name: 'collar', svg: mass([collarD], WOOL, { dx: -99, dy: 0, lit: [shift(COLLAR.outline(v), -24, 6)], cast: [headShade(f, v, F.pose, 4, 13)] }), deep: deepLathe(COLLAR, v), on: partly(k, 'wool', () => [['neck', 1]], 52, 86), cell: 10 },
      HEAD,
      bag.outside, ...([0, 1] as const).map((i) => { const [x, y] = knot(i, 0); return k.hang(`rope${i}`, tasselArt(x, y + 6, 10, RED, GOLD, 1.3), { placed: true, plain: true }); }),
    ];
  },
  head(f, v, k, s) {
    const M = muzzle(v), W = wool(v), z = (p: P3) => v.z(p), at = k.F.own, ear = (i: number) => k.hang(`ear${i}`, earArt(v, i ? 1 : -1), { deep: () => z([i ? 70 : -70, 0, -26]) }), behind = [0, 1].filter((i) => z([i ? 70 : -70, 0, -26]) < -6);
    const strap = [-1, 1].map((d) => mass([SHELL.patch([[d * 62, -58], [d * 71, -61], [d * 77, 8], [d * 68, 8]], v)], RED, { dx: -2.4, dy: 0 })).join(''), rings = [-1, 1].map((d) => { const p = SHELL.pt(d * 67, -58, 1.5), fc = SHELL.face(d * 67, -58, v); return fc < 0.12 ? '' : mass([poly(oval(v.x(p), p[1], 9.5 * Math.min(1, 0.35 + fc), 9.5, 36))], GOLD, { dx: -3, dy: -3 }); }).join('');
    const [well, face, hood] = HOOD.pieces(f, v, { cast: [shift(M.lipD.join(''), 9, 13), shift(M.bridgeD, 9, 11), ...(s ? [shift(M.bridgeD, 18, 16)] : [])], rimCast: M.lipD.map((d) => shift(d, 6, 13)), on: strap, paint: { ...lit(round(SHELL, v, 0.36), 'coat', SAND, { k: 0.45 }) }, rimPaint: { dx: -5, dy: -6 } }), jaw = new Egg([0, 60, 46], [49, 20, 42], 8);
    const lips = (p: V3): Weights => { const u = soft((p[0] - (at.lip0.at[0] + at.lip1.at[0]) / 2 + 9) / 18); return [['lip0', 1 - u], ['lip1', u]]; };
    const front: [number, ReturnType<typeof hoodEye>][] = [[z([0, 0, 0]), [k.hang('tuft', W.tuft, { deep: () => z([20, 0, -12]) })]], [z([-53, 0, 22]), hoodEye(EYE, 0, v, k, s)], [z([53, 0, 22]), hoodEye(EYE, 1, v, k, s)], [z([0, 0, 50]) + 40, [{ name: 'bridge', svg: M.bridge, deep: deepEgg([0, -72, 56], [37, 24, 56], v), on: 'head', cell: 11 }, { name: 'lips', svg: M.lips, deep: deepEgg([0, -51, 106], [48, 24, 34], v), on: lips, cell: 10 }]], [z([0, 0, 60]) + 42, [k.hang('fore', W.fore, { deep: () => z([-10, 0, 24]) })]]];
    return [
      { name: 'crest', svg: W.crest, deep: () => z([0, 0, -52]), on: (p) => { const u = soft((p[1] + 10) / 60) * 0.5; return [['head', 1 - u], ['neck', u]]; } }, ...behind.map(ear), well, face, hood, { name: 'rings', svg: rings, deep: HOOD.deep(v), on: 'head' }, ...[0, 1].filter((i) => !behind.includes(i)).map(ear),
      { name: 'jaw', svg: mass([jaw.outline(v)], CREAM, { dx: -9, dy: -8, cut: HOOD.roll(v) }), deep: deepEgg([0, 60, 46], [49, 22, 42], v), on: 'jaw', cell: 12 },
      ...[0, 1].map((i) => k.hang(`tass${i}`, tassel(v, i ? 1 : -1), { deep: () => z(SHELL.pt(i ? 72.5 : -72.5, 8, 3)) })), ...front.sort((a, b) => a[0] - b[0]).flatMap((q) => q[1]),
    ];
  },
  play: {
    open: O, loop: LOOP, base: { lid: 0.56 }, beats, lag: { tail: 0.05, ears: 0.03 }, smear: [{ at: T.no + 0.135, dx: -11 }],
    faces: {
      hope: { xp: 'happy', gaze: [-0.4, -0.35] }, plan: { xp: 'think', gaze: [-0.9, 0.35], act: { lids: { l: [0.26, 0.16], r: [0.26, 0.16] } } }, joy: { xp: 'excited', gaze: [-0.55, -0.55], act: { mouth: 'cheer' } }, held: { xp: 'think', gaze: [-0.55, -0.75], act: { lids: { l: [0, 0.36], r: [0, 0.36], arch: 0.1 } } },
      alarm: { xp: 'wow', gaze: [-0.75, -0.3], act: { mouth: 'gasp' } }, lost: { xp: 'wow', gaze: [-0.55, 0.7], act: { mouth: 'gasp', lids: { l: [0.02, 0.42], r: [0.02, 0.42], arch: 0.05 } } }, sad: { xp: 'think', gaze: [-0.5, 1], act: { mouth: 'worry', lids: { l: [0.6, 0.8], r: [0.6, 0.8], arch: -0.1, shut: true } } },
      ask: { xp: 'think', gaze: [0.1, -0.9], act: { mouth: 'worry', lids: { l: [0, 0.4], r: [0, 0.4], arch: 0.1 } } }, again: { xp: 'excited', gaze: [-0.2, -0.8] }, up: { xp: 'aside', gaze: [-0.4, -0.75], act: { lids: { l: [0, 0.3], r: [0, 0.3], arch: 0.1 } } },
      // (on the way from one to the next)
      part: { xp: 'excited', gaze: [-0.65, -0.3], act: { mouth: 'part' } }, oh: { xp: 'wow', gaze: [-0.65, -0.55], act: { mouth: 'oh' } }, down: { xp: 'wow', gaze: [-0.55, 0.9], act: { mouth: 'oh', lids: { l: [0.14, 0.5], r: [0.14, 0.5] } } }, opening: { xp: 'think', gaze: [0, -0.3], act: { mouth: 'worry', lids: { l: [0.32, 0.6], r: [0.32, 0.6] } } },
      hoping: { xp: 'excited', gaze: [-0.05, -0.85], act: { mouth: 'part', lids: { l: [0, 0.2], r: [0, 0.2] } } }, left: { xp: 'think', gaze: [-0.55, 1], act: { mouth: 'worry', lids: { l: [0.18, 0.54], r: [0.18, 0.54] } } }, lower: { xp: 'think', gaze: [-0.55, 1], act: { mouth: 'worry', lids: { l: [0.42, 0.68], r: [0.42, 0.68] } } },
    },
    mood: [[0, 'hope'], [T.hope - 0.1, 'ask'], [T.duck, 'joy'], [T.rug, 'oh'], [T.stand, 'part'], [T.stand + 0.06, 'hope'], [O + 0.7, 'hope/half'], [O + 0.735, 'hope/shut'], [O + 0.8, 'hope/half'], [O + 0.835, 'hope'], [T.coil - 0.05, 'hope/half'], [T.coil - 0.015, 'hope/shut'], [T.coil + 0.07, 'plan'], [T.show + 0.05, 'part'], [T.show + 0.1, 'joy'], [T.sniff + 0.02, 'part'], [T.sniff + 0.07, 'up'], [T.sniff + 0.34, 'held'], [T.no + 0.03, 'oh'], [T.no + 0.07, 'alarm'], [T.catch + 0.05, 'lost'], [T.sink + 0.05, 'down'], [T.sink + 0.1, 'left'], [T.sigh - 0.06, 'lower'], [T.sigh, 'sad'], [T.see - 0.09, 'lower'], [T.see - 0.05, 'opening'], [T.see, 'ask'], [T.see + 0.13, 'hoping'], [T.see + 0.18, 'again'], [T.again + 0.1, 'joy'], [T.again + 0.46, 'part'], [T.again + 0.52, 'hope']],
    hands: [undefined, [[0, 'loose'], [T.go, 'open'], [T.stand + 0.08, 'hip'], [T.coil + 0.03, 'loose'], [T.show + 0.03, 'open'], [T.sink + 0.1, 'loose'], [T.again + 0.13, 'hip']]],
    play({ t, C, beats }) {
      if (t > T.go && t < T.rug) C.up = t < T.top ? mix(38, -262, (1 - (t - T.go) / (T.top - T.go)) ** 2) : 38 * (1 - ((t - T.top) / (T.rug - T.top)) ** 2);
      const offer = Math.abs(beats(T.twig + 0.12, 2, 0.17)) * 13; C.b0 += offer; C.w0 += offer * 0.5;
      C.px += beats(T.show + 0.3, 8, 0.125) * 0.5; // (on his toes, held)
      const shake = beats(T.show + 0.27, 3, 0.2) * 9 + beats(T.again + 0.34, 2, 0.22) * 6, wave = beats(T.no + 0.2, 1.5, 0.26) * 24;
      C.a0 += shake * 0.12; C.b0 += shake * 0.4; C.w0 += shake * 0.6; C.a1 += wave * 0.6; C.b1 += wave; C.chin += Math.abs(shake) * 0.05;
    },
    will({ t, C, K, P, beats }) {
      if (t < O) {
        const b = bagAt(t), R = grown(turned(b.lean), 1 + (1 - b.tall) * 0.55, b.tall), at: V3 = [BAG_X, FLOOR - b.drop, 0]; P.bag = mat(R, at);
        for (const i of [0, 1] as const) { const [x, y] = knot(i, b.fall); P[`knot${i}`] = mat(turned(b.lean), place(P.bag, [BAG_X, FLOOR, 0], [x, y, 0])); }
      } else for (const i of [0, 1] as const) P[`knot${i}`] = mat(turned(0), [...knot(i, 1), 0]);
      for (const i of [0, 1] as const) { const q = t < O ? soft(bagAt(t).fall) : 1; for (let j = 1; j < 5; j++) K[`rope${i}`].bend[j] = [(i ? -1.5 : 1.5) * q, 0]; }
      const flick = (a: number) => Math.max(0, beats(a, 0.5, 0.26)) * 0.5;
      for (let i = 1; i < 8; i++) K.tail.bend[i] = [C.tail * (0.1 + i * 0.045) + 0.055 * Math.sin(((t - O) / LOOP) * 6 * Math.PI - i * 0.55) * (0.4 + C.life), 0];
      for (let i = 1; i < 4; i++) { K.ear1.bend[i] = [(-C.ears - flick(O + 0.42) + flick(T.ears + 0.16) - flick(T.peek + 0.34)) * (i === 1 ? 1 : 0.35), 0]; K.ear0.bend[i] = [(C.ears + flick(O + 0.6) - flick(T.ears + 0.06)) * (i === 1 ? 1 : 0.35), 0]; }
    },
    own(q) {
      // (its mouth: it chews, sniffs at the leaves, blows out its lips)
      const { t, C, P, p, F, beats } = q, b = bagAt(t), f = t < O ? b.fall : 1; Object.assign(p, { fall: f, sack: f < FLIP ? 1 : 0, well: 1 - soft(f / 0.22), rug: t > T.open ? 1 : 0, lift: t < T.rug ? 0 : 15 * Math.exp(-(t - T.rug) * 6.5) * Math.max(0, Math.sin((t - T.rug) * 2 * Math.PI * 2.7)), pushL: b.pushL, pushR: b.pushR, cut: f < FLIP ? (FLOOR - b.drop + (lip(f) - FLOOR) * (t < O ? b.tall : 1)) / 10 : t < T.top ? 22 : 90 });
      if (t < T.top) P.floor = mat(grown(turned(0), mix(1.5 * Math.max(0.3, 1 - b.drop / 500), 0.7, soft((f - 0.2) / 0.6)), 1), [BAG_X + (F.rests.floor[0] - (F.ankle[0][0] + F.ankle[1][0]) / 2) * 1.5, 216, 0]);
      const chew = (beats(O + 0.12, 2, 0.6) + beats(T.again + 0.62, 1, 0.58)) * 4.6, sniff = Math.max(0, beats(T.sniff + 0.3, 1, 0.24)) + Math.max(0, beats(T.sniff + 0.56, 1, 0.24)), puff = beats(T.no + 0.2, 4, 0.1) * 2.6, up = C.pout * 1.5 - sniff * 4.5, x = chew * 0.5 - sniff * 2;
      nudge(q, 'lip0', [x, up - chew * 0.5 - puff, sniff * 3], chew * 0.012); nudge(q, 'lip1', [x, up + chew * 0.5 + puff, sniff * 3], chew * 0.012); nudge(q, 'jaw', [-chew * 0.9, Math.abs(chew) * 0.5 + sniff * 1.5 + Math.abs(puff), 0], -chew * 0.01); p.faceY += sniff * 0.6;
      watch(q, [[0, 0], [T.eyes + 0.2, 3], [T.eyes + 0.32, 2], [T.twig + 0.12, 0], [T.away - 0.02, 3], [T.duck, 2], [T.stand, 3], [O, 3], [O + 0.95, 2], [O + 1.12, 3], [T.show + 0.16, 1], [T.show + 0.34, 0], [T.no, 3], [T.peek - 0.05, 1], [T.peek + 0.1, 0], [T.again + 0.06, 3]], [T.eyes + 0.26, O + 0.9, T.show + 0.14, T.peek - 0.06, T.again + 0.04]);
    },
  },
};
