// The Kashmiri pheran (outfit, man). One shape in plain black: a long straight bell of wool with two EMPTY sleeves hanging
// off it like a bell's clappers, a boat of a cap on top. His arms are inside, round the kangri (the little firepot every
// Kashmiri keeps under the pheran in winter), which is why the sleeves hang empty. Warm charcoal wool, gold tilla round the
// neck and down the slit, two big buta; the only other colour is the pink of his noon chai.
// It arrives the way a pheran falls: he floats down through the snow inside it, puffed out like a bell, and lands.
// Its joke: he shivers, teeth going; he remembers the kangri, it glows, he melts; then, slyly, a hand comes out of the wrong
// place, the neck, with a cup of pink tea; he blows on it, sips; a gust: the hand shoots back in and he is cold again.
import { Egg, Lathe, View, fill, inside, leaf, line, mass, oval, poly, shift, soften, type P2, type P3, type Tone } from '../../costume3d';
import { headShade } from '../common';
import { mat, type V3 } from '../../rig/skeleton';
import type { Weights } from '../../rig/mesh';
import { HEAD, deepEgg, deepLathe, type Costume, type Move, type Now, type Pose } from '../kit/build';
import { grown, mix, mul, soft, turned, type Frame, type Stance, type SuitPose } from '../kit/frame';
import { leads } from '../kit/mover';
import { bareDeep, bareFace } from '../kit/parts';

const WOOL: Tone = { c: '#842B42', sh: '#3A0A22', op: 0.52, hi: '#B04A60' }, TILLA: Tone = { c: '#F2B33D', sh: '#9A4A12', op: 0.42, hi: '#FFD978' };
const LINING = '#2A0A1C', SHIRT: Tone = { c: '#FBF3E6', sh: '#B88A8E', op: 0.34, hi: '#FFFFFF' }, LEATHER: Tone = { c: '#8A4A2B', sh: '#3A1414', op: 0.5, hi: '#A8603A' };
const KARAKUL: Tone = { c: '#8C8296', sh: '#2E2440', op: 0.5, hi: '#B3ACBD' }, CUP: Tone = { c: '#FFF8EE', sh: '#8E6A9E', op: 0.36 }, EMBER = '#FF8A3A', FLAME = '#FFD57A';
const n = (x: number) => Math.round(x * 100) / 100;

/** The pheran: straight and long from the shoulders, pushed out in front where his arms hold the kangri. */
const PHERAN = new Lathe(([[48, 25, 24], [58, 38, 34], [72, 49, 41], [88, 52, 43], [108, 54, 45], [124, 56, 48], [140, 58, 49], [160, 61, 49], [180, 67, 49], [192, 71, 50], [195.5, 67, 47]] as [number, number, number][])
  .map(([y, a, b]) => { const k = Math.exp(-(((y - 124) / 20) ** 2)); return [y, a + k * 4, b + k * 12, 0, k * 12] as [number, number, number, number, number]; }));
const HEM = 192, DEG = 24;
/** Where a sleeve hangs from: the shoulder seam, and how it falls (spread in degrees, its length). */
const SLEEVE = { at: 78, y: 82, spread: [17, 19], L: 102 };

/** How he stands: the weight on his left leg, the belly a little out round the kangri, the head down into the collar. */
const STANCE: Stance<SuitPose> = { deg: DEG, pose: {
  still: true, xp: 'happy', post: { hip: 8, chest: -6, hips: 0, shoulders: 0.05 },
  // (both arms are inside the pheran; only his left one ever comes out, through the neck, with the tea)
  arms: [{ s: [-30, 80, 0], e: [-26, 112, 18], h: [-4, 122, 40] }, { s: [7, 72, 40], e: [36, 100, 46], h: [60, 82, 50] }],
  legs: [[[-22, 140, 2], [-24, 168, 6], [-25, 200, 4]], [[22, 140, 0], [24, 168, 4], [26, 200, 2]]], feet: [{ yaw: 12 }, { yaw: 4 }],
  head: { turn: 14, tilt: 6, gaze: [0.4, 0.4] },
} };

/** A smooth band through points, `W` half wide at each, its first end round, its last cut square: one outline. */
function bandOf(P: P2[], W: number[]): string {
  const L: P2[] = [], R: P2[] = [], m = P.length - 1;
  for (let i = 0; i <= m; i++) { const a = P[Math.max(0, i - 1)], b = P[Math.min(m, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, nx = -(b[1] - a[1]) / l, ny = (b[0] - a[0]) / l; L.push([P[i][0] + nx * W[i], P[i][1] + ny * W[i]]); R.push([P[i][0] - nx * W[i], P[i][1] - ny * W[i]]); }
  const a = P[0], b = P[1], t = Math.atan2(b[1] - a[1], b[0] - a[0]), cap: P2[] = Array.from({ length: 13 }, (_, k) => { const q = t - Math.PI / 2 - (k / 12) * Math.PI; return [a[0] + Math.cos(q) * W[0], a[1] + Math.sin(q) * W[0]]; });
  return poly([...cap, ...L, ...R.reverse()]);
}
/** A sleeve as it hangs in the still: its middle line in space, and its picture (wool tube, the dark open mouth, the gold band round it). */
function sleeve(v: View, i: 0 | 1) {
  const d = i ? 1 : -1, sw = (SLEEVE.spread[i] * Math.PI) / 180, top = PHERAN.pt(SLEEVE.at * d, SLEEVE.y, -6), L = SLEEVE.L, Q: P3[] = [];
  for (let k = 0; k <= 12; k++) { const t = k / 12, a = sw * (0.35 + 0.65 * t); Q.push([top[0] + d * (Math.sin(a) * L * t + 3 * t - 4 * t * t * t), top[1] + Math.cos(a) * L * t - 2, top[2] * 0.6 + 4 + 14 * t * t * t]); }
  const P = soften(Q.map((p) => v.at(p)), 3), W = P.map((_, k) => { const t = k / (P.length - 1); return 18.5 - 5 * Math.sin(Math.PI * Math.min(1, t * 1.15)) + (9 * Math.max(0, t - 0.7)) / 0.3; });
  const end = P[P.length - 1], prev = P[P.length - 3], ang = Math.atan2(end[1] - prev[1], end[0] - prev[0]), ux = Math.cos(ang), uy = Math.sin(ang), wq = W[W.length - 1], T = (a: number, w: number): P2 => [end[0] + ux * a - uy * w, end[1] + uy * a + ux * w];
  const tube = bandOf(P, W), mouth = poly(oval(1, 0, wq * 0.45, wq * 0.74, 36).map(([x, y]) => T(x, y))), band = poly(oval(-3.5, 0, wq * 0.62 + 3.5, wq + 0.6, 44).map(([x, y]) => T(x, y)));
  return { Q, z: v.z(top), tube, band, mouth };
}
/** Cold: the near sleeve folds across his belly, the far one tucks in behind it: a tight bundle. */
const XB = [[0, 0.15, 1.05, 0.95], [0, 1.25, 0.7, 0.3]];
/** The buta: a big gold teardrop, its tip curling up and out, a wool heart in it. */
const drop = (s: number, r: number): P2[] => Array.from({ length: 45 }, (_, k) => { const a = (k / 44) * 2 * Math.PI, rr = r * (0.62 + 0.38 * Math.cos(a)); return [s * rr * Math.sin(a) * 0.95, -rr * Math.cos(a) * 1.15 + r * 0.4]; });
const SLIT: P2[] = soften([[-4.5, 56], [-4, 76], [-1.2, 100], [0, 104]], 6);

/** The karakul cap: a stiff boat of tight curls, longer front to back than across, its crown pinched along the middle. */
function karakul(v: View) {
  const C = new Lathe([[-92, 0, 0, 0, -3], [-90.5, 20, 25, 0, -3], [-86, 34, 42, 0, -3], [-78, 45, 54, 0, -3], [-66, 52, 61, 0, -3], [-52, 55.5, 64, 0, -3], [-40, 55.5, 64, 0, -3], [-34, 53.5, 62, 0, -3]]);
  const out = C.outline(v);
  // (curls: short dark turns, each open on its lit side, staggered row to row: astrakhan, not rings)
  let curls = '';
  for (const [y, m, r] of [[-80, 12, 5], [-69, 16, 5.4], [-57, 17, 5.4], [-45, 17, 5.2]] as [number, number, number][]) for (let k = 0; k < m; k++) {
    const t = (k + (y === -61 ? 0.5 : 0)) * (360 / m), fc = C.face(t, y, v); if (fc < 0.15) continue;
    curls += line(C.line(Array.from({ length: 8 }, (_, j) => { const a = (0.15 + j * 0.16) * Math.PI; return [t + r * 1.05 * Math.cos(a), y + r * 0.8 * Math.sin(a)] as P2; }), v), '#544A66', 2.9);
  }
  const crease = '';
  return { svg: mass([out], KARAKUL, { dx: -6, dy: -5, over: curls + crease }), out };
}
/** Snow over all the frame, twice its height so it can fall for ever: few big flakes in front, many small ones behind. */
function snow(front: boolean): string {
  let s = '', h = 7 + (front ? 3 : 0);
  const rnd = () => { h = (h * 16807) % 2147483647; return h / 2147483647; };
  const at: P2[] = [];
  for (let k = 0; k < (front ? 9 : 34); k++) {
    let x = -226 + rnd() * 484; if (front && Math.abs(x - 8) < 100) x = 8 + Math.sign(x - 8 || 1) * (100 + rnd() * 30); const y = -216 + rnd() * 480, r = front ? 4.6 + rnd() * 2.4 : 2 + rnd() * 2.2;
    if (at.some(([a, b]) => Math.hypot(a - x, b - y) < (front ? 60 : 26))) { k--; continue; } at.push([x, y]);
    for (const dy of [0, -480]) s += `<circle cx="${n(x)}" cy="${n(y + dy)}" r="${n(r)}" fill="#FFFFFF"${front ? '' : ' fill-opacity=".9"'}/>`;
  }
  return s;
}

// ---------- the scene
const OPEN = 2.3, LOOP = 8.4, O = OPEN;
/** Its moments (seconds of the scene). */
const T = { land: 1.72, cold: O + 0.05, idea: O + 1.55, lit: O + 2.05, melt: O + 2.35, sly: O + 3.75, out: O + 4.2, blow: O + 4.75, sip: O + 5.55, ahh: O + 6.05, gust: O + 6.95, back: O + 7.35 };
/** Cold: shoulders up to the ears, head down into the collar, the knees pressed together. */
const COLD: Pose = { up: 0, flare: -0.18, py: 11, tall: 0.92, press: 0.03, s0: -11, s1: -11, hh: 19, hp: -12, bend2: 7, hr: 4, hy: 0, x0: 5, x1: -5, cold: 1, glow: 0, warm: 0, out: 0, arm: 0, life: 0.4, wind: 0 };
/** Looking down into the pheran: remembers. */
const IDEA: Pose = { hp: -22, hy: -8, hh: 14, hr: -2, bend2: 9, cold: 0.75 };
/** Lit: up on his toes with the surprise of it. */
const LIT: Pose = { glow: 1, warm: 1, flare: 0.45, x0: -2, x1: 2, s0: -3, s1: -3, hh: -4, tall: 1.09, py: -4, press: -0.03, hp: 8, hy: 4, cold: 0, heel0: 16, heel1: 16, bend2: -6 };
/** Melted: everything lets go, sinks, the head on one side. */
const MELT: Pose = { flare: 0.4, x0: -5, x1: 5, tall: 1.03, press: 0.02, py: 4, s0: 8, s1: 8, hh: 2, hp: 16, hr: 14, hy: 6, heel0: 0, heel1: 0, bend: -4, bend2: -9, life: 1 };
/** Sly: the eyes and head go to the side. */
const SLY: Pose = { hy: 22, hr: 4, hp: 0, hh: 3, tall: 0.99, py: 4, s0: 2, s1: 1, bend2: -3, flare: 0.3 };
/** The hand is out with the cup, a little proud. */
const OUT: Pose = { out: 1, arm: 1, hy: 16, hr: -2, hp: 4, py: 2, tall: 1, s1: -2, bend2: -3 };
/** Blowing on it: the cup a little nearer, the head down to it. */
const BLOW: Pose = { fr: 1, ra: 6, rb: -55, hp: -6, hy: 22, hr: -6, hh: 4 };
/** The sip: the cup at his mouth, the head back. */
const SIP: Pose = { ct: 28, ra: -10, rb: -95, hp: 10, hy: 26, hr: -10, hh: -2, bend2: -5, tall: 1.02 };
/** Ahh: eyes shut, the cup back down. */
const AHH: Pose = { ct: 0, ra: 10, rb: -55, hp: -2, hy: 12, hr: 10, hh: 4, py: 5, tall: 0.97, s0: 4, s1: 3 };
/** The gust: thrown back from it, the arm gone. */
const GUST: Pose = { glow: 0, warm: 0, flare: 0, wind: 1, x0: 5, x1: -5, px: -14, roll: -11, bend: -4, bend2: -10, hy: -14, hr: -12, hp: 8, cold: 1, s0: -11, s1: -11, tall: 0.97, hh: 8 };

const beats: Move[] = [
  // ---- the opening: down through the snow inside the bell of it, slowly; it lands and lets out its air
  { at: 0, in: T.land, feel: 'drift', to: { up: 0 } },
  { at: 0.9, in: 0.9, feel: 'soft', to: { flare: 0.55 } },
  { at: T.land - 0.02, in: 0.16, feel: 'snap', to: { press: 0.09, py: 8 } },
  { at: T.land + 0.12, in: 0.3, feel: 'pop', to: { press: 0, py: 3, flare: 0 } },
  { at: T.land + 0.3, in: 0.28, feel: 'soft', to: { s0: -11, s1: -11, hh: 19, hp: -12, hr: 4, tall: 0.92, press: 0.03, py: 11, x0: 5, x1: -5, flare: -0.18, cold: 1, life: 0.4, bend2: 7 } },
  // ---- the round
  { at: T.idea, in: 0.3, feel: 'soft', to: IDEA },
  { at: T.lit, in: 0.2, feel: 'snap', to: LIT, lag: leads(0, 0.02, 0) },
  { at: T.melt, in: 0.45, feel: 'soft', to: MELT },
  { at: T.sly, in: 0.22, feel: 'soft', to: SLY, lag: leads(0, 0.08, 0) },
  { at: T.out, in: 0.16, feel: 'snap', to: OUT },
  { at: T.blow, in: 0.3, feel: 'soft', to: BLOW },
  { at: T.sip, in: 0.28, feel: 'soft', to: SIP, lag: leads(0.06, 0, 0) },
  { at: T.ahh, in: 0.36, feel: 'soft', to: AHH },
  { at: T.gust - 0.06, in: 0.15, feel: 'soft', to: { out: 0, arm: 0, ct: 0, ra: 0, rb: 0, fr: 0 } },
  { at: T.gust, in: 0.14, feel: 'snap', to: GUST },
  { at: T.back, in: 0.5, feel: 'soft', to: { ...COLD, px: 0, roll: 0, bend: 0, hy: 0, hr: 4, wind: 0 } },
];

/** Where the pheran's slit glows, the cap sits, the breath leaves the mouth, the cup's steam rises. */
const SPOTS = (F: Frame) => {
  const v = F.view, slit = PHERAN.pt(0, 80, 2), [, e, w] = F.arms[1], a = Math.atan2(w[1] - e[1], w[0] - e[0]), hand: V3 = [w[0] + Math.cos(a) * 22, w[1] + Math.sin(a) * 22, 0];
  return { slit: [v.at(slit)[0], v.at(slit)[1], v.z(slit)] as V3, cap: F.inHead([0, -40, 0])[0], mouth: F.inHead([12, 44, 46])[0], hand, cup: [hand[0] + 1, hand[1] - 19, 0] as V3, a };
};

export const kashmiri: Costume = {
  id: 'kashmiri', who: { body: 0, skin: 2, hair: 1, beard: 1 }, stance: STANCE, heads: [0, 32], swaps: [15],
  film: { bg: 'A3B8E0', at: [8, 64], high: 392 },
  chains(F) {
    return Object.fromEntries([0, 1].map((i) => { const S = sleeve(F.view, i as 0 | 1); return [`sl${i}`, { on: 'chest', s: { pts: F.body(...[0, 3, 6, 9, 12].map((k) => S.Q[k])), firm: [24, 15], keep: 0.62, most: 1.25 } }]; }));
  },
  own(F) {
    const S = SPOTS(F);
    return { glow: { on: 'chest', at: S.slit }, glowH: { on: 'head', at: S.mouth }, glowF: { on: 'floor', at: [4, 205, 0] }, cap: { on: 'head', at: S.cap }, puff: { on: 'head', at: S.mouth }, cupB: { on: 'hand1', at: S.cup }, steam: { on: 'hand1', at: S.cup }, snowB: { on: 'world', at: [0, 0, 0] }, snowF: { on: 'world', at: [0, 0, 0] } };
  },
  body(f, F, k) {
    const v = F.view, B = PHERAN, bow = (y: number, q: number) => (th: number) => y + q * Math.cos(((th + v.deg) * Math.PI) / 180), bodyD = B.outline(v, 48, HEM), shade = headShade(f, v, F.pose, 2, 10);
    const robe = F.robe(0.3), deepB = deepLathe(B, v), S = [sleeve(v, 0), sleeve(v, 1)], farI = S[0].z < S[1].z ? 0 : 1, nearI = 1 - farI;
    const sleeveArt = (i: number) => mass([S[i].tube], WOOL, { dx: -6, dy: -5, cast: [shade] }) + mass([S[i].band], TILLA, { dx: -2, dy: -2 }) + fill(S[i].mouth, LINING);
    // ---- the legs under the hem: loose white shalwar gathered at the ankle, soft pointed leather shoes
    const legs = F.pose.legs, shoe = (i: 0 | 1) => {
      const a = legs[i][2], yaw = ((i ? 1 : -1) * (F.pose.feet?.[i].yaw ?? 8) * Math.PI) / 180, c = Math.cos(yaw), q = Math.sin(yaw), Pp = (x: number, y: number, z: number): P3 => [a[0] + x * c + z * q, y, a[2] + 3 - x * q + z * c];
      const body = new Egg(Pp(0, 206.5, 10), [16, 9, 26], -3, (yaw * 180) / Math.PI), tip = new Egg(Pp(0, 205, 33), [7.5, 6, 11], -26, (yaw * 180) / Math.PI), sole = new Egg(Pp(0, 212.4, 10), [16.6, 3.4, 27], 0, (yaw * 180) / Math.PI);
      return mass([sole.outline(v)], { c: '#4A2016', sh: '#200808', op: 0.4 }) + mass([body.outline(v), tip.outline(v)], LEATHER, { dx: -3, dy: -3.4 });
    };
    const leg = (i: 0 | 1) => ({ name: `leg${i}`, svg: mass([poly(legOutline(v, legs[i]))], SHIRT, { dx: -6, dy: 0, cast: [shift(bodyD, 0, 7)] }), on: (p: V3) => F.leg(i, p[0], p[1]), cell: 8 });
    // ---- the pheran: wool, gold round the neck and down the slit, two big tilla flowers, a gold line at the hem
    const neckRing = (y: number): P2[] => Array.from({ length: 37 }, (_, q) => { const t = -180 + q * 10; return [t, y + 3 * Math.cos((t * Math.PI) / 180)]; });
    const band = B.patch([...neckRing(50), ...neckRing(59.5).reverse()], v), slitR = SLIT.map(([t, y]) => [-t, y] as P2).reverse(), slitD = B.patch([...SLIT, ...slitR], v);
    const edges = [-1, 1].map((q) => B.patch([...SLIT.map(([t, y]) => [t * -q, y] as P2), ...SLIT.map(([t, y]) => [(t - 6.5) * -q, y - 1.5] as P2).reverse()], v));
    const stitch = Array.from({ length: 24 }, (_, q) => fill(B.decal(-180 + q * 15 + 7, 55.2, oval(0, 0, 2.2, 2.2, 12), v), WOOL.c)).join('');
    const butaAt = (s: number) => { const th = s * 25, y = 84, tip = B.line(soften([[th + s * 2, y - 12], [th + s * 9, y - 19], [th + s * 16, y - 17], [th + s * 15, y - 11]], 6), v); return fill(B.decal(th, y, drop(s, 12.5), v), TILLA.c) + line(tip, TILLA.c, 4.4) + fill(B.decal(th, y + 1, drop(s, 5.5), v), WOOL.c) + fill(B.decal(th, y + 1.5, oval(0, 0, 2.4, 2.4, 14), v), TILLA.c); };
    const chain = [-1, 1].map((q) => Array.from({ length: 6 }, (_, j) => { const y = 112 + j * 13, th = q * 9; return fill(B.decal(th, y, drop(q, 5.2), v), TILLA.c) + fill(B.decal(th, y + 0.5, oval(0, 0, 1.6, 1.6, 10), v), WOOL.c); }).join('') + line(B.line(soften([[q * 4, 104], [q * 4.5, 140], [q * 5, 182]], 6), v), TILLA.c, 3)).join('');
    const round = fill(B.decal(14, 120, oval(0, 0, 24, 17, 30, -14), v), WOOL.hi!, ' fill-opacity=".5"'), under = [B.fold([[-14, 138], [6, 143], [30, 139]], v, 5, true), B.fold([[-6, 147], [12, 152], [32, 148]], v, 4, true)];
    const folds = [[-40, 150, 182, -6], [-12, 152, 186, 3], [22, 150, 184, 5], [50, 148, 182, 8], [130, 108, 150, -4], [-130, 108, 150, 4]].map(([t, y0, y1, b]) => B.fold([[t, y0], [t + b * 0.5, (y0 + y1) / 2], [t + b, y1]], v, 5.4));
    const castS = S.filter((_, i) => i === nearI).flatMap((s) => [shift(s.tube, 4, 5)]);
    const pheran = fill(slitD, LINING) + mass([bodyD], WOOL, { dx: -15, dy: -5, cast: [shade, ...castS, ...folds, ...under], over: mass([band, ...edges], TILLA, { dx: -2, dy: -2.4, over: stitch }) + butaAt(-1) + butaAt(1) + chain + line(B.ring(() => 187.5, v), TILLA.c, 5) });
    const neck = fill(new Lathe([[40, 20, 20], [62, 22, 21]]).outline(v), '#D97F5E');
    // ---- the kangri's light: in the slit (made big from nothing), on the hem in three steps, on the snow under him
    const sp0 = SPOTS(F), sl = sp0.slit, haze = (id: string, cx: number, cy: number, rx: number, ry: number, c: string, a: number) => `<radialGradient id="${id}"><stop offset="0" stop-color="${c}" stop-opacity="${a}"/><stop offset=".55" stop-color="${c}" stop-opacity="${n(a * 0.45)}"/><stop offset="1" stop-color="${c}" stop-opacity="0"/></radialGradient><ellipse cx="${n(cx)}" cy="${n(cy)}" rx="${rx}" ry="${ry}" fill="url(#${id})"/>`;
    const glow = haze('kgA', sl[0], sl[1] + 8, 46, 62, '#FF9A3C', 0.55) + haze('kgB', sl[0], sl[1], 16, 28, '#FFD27A', 0.8) + fill(slitD, EMBER) + fill(B.patch(soften([[-1.8, 60], [-1.6, 80], [0, 98], [1.6, 80], [1.8, 60]], 5), v), FLAME);
    const hemWarm = (k: number) => [[176, 0.1], [182, 0.16], [188, 0.22]].map(([y0, a]) => fill(B.patch([...Array.from({ length: 37 }, (_, q): P2 => [-180 + q * 10, y0]), ...Array.from({ length: 37 }, (_, q): P2 => [180 - q * 10, 194])], v), '#FF9B45', ` fill-opacity="${n(a * k)}"`)).join('');
    const floorWarm = haze('kgF', 4, 206, 92, 22, '#FFA14A', 0.6), chinWarm = haze('kgH', sp0.mouth[0] - 6, sp0.mouth[1] + 16, 52, 44, '#FFA64A', 0.5);
    // ---- the tea: a shirt sleeve out of the neck, the hand round a small cup, gold at the cuff
    const sp = SPOTS(F), r = sp.a, C = (x: number, y: number): P2 => [sp.cup[0] + x, sp.cup[1] + y];
    const cupD = poly(soften([C(-17, -15), C(-16, 4), C(-10, 16), C(10, 16), C(16, 4), C(17, -15)], 5)), rim = poly(oval(C(0, -15)[0], C(0, -15)[1], 17, 5, 24)), tea = poly(oval(C(0, -14.6)[0], C(0, -14.6)[1], 14.2, 3.6, 22));
    const cup = mass([cupD], CUP, { dx: -3, dy: -2, over: line(poly(soften([C(-16.4, -5), C(0, -3), C(16.4, -5)], 4), false), '#3D8DB5', 3) }) + fill(rim, '#F3E6D6') + fill(tea, '#E79AA6');
    const steam = [0, 1].map((q) => { const c = C(-5 + q * 10, -22), pts = soften([c, [c[0] + 4, c[1] - 9], [c[0] - 2, c[1] - 18], [c[0] + 5, c[1] - 27 - q * 4]], 6); return `<path d="${leaf(pts, 4.4 - q, true)}" fill="#FFFFFF" fill-opacity=".8"/>`; }).join('');
    const out = { by: 'out', is: 1 }, cuff = k.onArm(1, `<rect x="98" y="-15" width="10" height="30" rx="3" fill="${TILLA.c}"/><rect x="98" y="-15" width="10" height="8" fill="${TILLA.hi}"/>`, [96, -17, 14, 34], { name: 'cuff', when: out });
    void r;
    return [
      { name: 'snowB', svg: snow(false), on: 'snowB', cell: 60, box: [-240, -700, 500, 980] },
      ...k.floor({ rx: 78 }), { name: 'warmFloor', svg: floorWarm, on: 'glowF', cell: 40 },
      leg(farI ? 1 : 0), k.foot(farI ? 1 : 0, shoe(farI ? 1 : 0)), leg(farI ? 0 : 1), k.foot(farI ? 0 : 1, shoe(farI ? 0 : 1)),
      k.hang(`sl${farI}`, sleeveArt(farI), { cell: 6 }),
      { name: 'neck', svg: neck, on: 'neck', cell: 40 },
      { name: 'body', svg: pheran, on: robe, deep: deepB, cell: 7, morph: [k.breath(0.02), { by: 'shiv', d: (_p, _x, y) => [2.2 * soft((y - 120) / 70), 0, 0] }, { by: 'wind', d: (_p, _x, y) => [18 * soft((y - 90) / 100), -4 * soft((y - 120) / 70), 0] }, { by: 'flare', d: (_p, x, y) => { const u = soft((y - 70) / 120); return [(x - 6) * 0.8 * u, -12 * u, 0]; } }] },
      ...[1, 2, 3].map((q) => ({ name: `warm${q}`, svg: hemWarm(q / 3), on: robe, deep: deepB, cell: 10, when: { by: 'warm', is: q } })),
      { name: 'glow', svg: glow, on: 'glow', cell: 40 },
      k.hang(`sl${nearI}`, sleeveArt(nearI), { cell: 6 }),
      k.arm(1, [11, 10, 9], SHIRT, { when: out }),
      // (behind his face and the neckline: the hand and the cup come out of the neck and go back in the same way, full size)
      ...k.hand(1, { part: 'back' }), ...k.hand(1, { part: 'front' }), { name: 'cup', svg: cup, on: 'cupB', cell: 40, placed: true, when: { by: 'cupAt', is: 1 } },
      HEAD,
      { name: 'chinWarm', svg: chinWarm, on: 'glowH', cell: 40, placed: true },
      // (in front of his face, for the blow and the sip)
      ...[...k.hand(1, { part: 'back' }), ...k.hand(1, { part: 'front' })].map((q) => ({ ...q, name: `${q.name}f`, when: { by: 'hand1f', is: q.when!.is } })), { name: 'cupF', svg: cup, on: 'cupB', cell: 40, placed: true, when: { by: 'cupAt', is: 2 } },
      { name: 'steam', svg: steam, on: 'steam', cell: 40, placed: true, when: { by: 'steamOn', is: 1 } },
      { name: 'puff', svg: [[0, 0, 5.5], [8, -5, 7.5], [18, -3, 9]].map(([x, y, q]) => `<circle cx="${n(sp.mouth[0] + 14 + x)}" cy="${n(sp.mouth[1] - 6 + y)}" r="${q}" fill="#FFFFFF" fill-opacity=".92"/>`).join(''), on: 'puff', cell: 40, placed: true },
      { name: 'snowF', svg: snow(true), on: 'snowF', cell: 60, box: [-240, -700, 500, 980] },
    ];
  },
  head(f, v) {
    const K = karakul(v), under = fill(shift(K.out, 2, 7), '#3A1420', ' fill-opacity=".3"');
    return [
      { name: 'face', svg: (q) => bareFace(f, v, q, under), deep: bareDeep(v), on: 'head', cell: 9 },
      { name: 'cap', svg: K.svg, deep: () => v.z([0, 0, 0]) + 20, on: 'cap', cell: 40 },
    ];
  },
  play: {
    open: OPEN, loop: LOOP, base: { ct: 0, fr: 0, wind: 0, up: 470, flare: 1, life: 0.6, cold: 0, glow: 0, warm: 0, out: 0, arm: 0 }, beats, lag: { cold: 0, out: 0, glow: 0, warm: 0 },
    faces: {
      float: { xp: 'relief' }, land: { xp: 'wow', gaze: [0, 0.6], act: { mouth: 'oh' } },
      cold: { xp: 'wow', gaze: [-0.3, -0.2], act: { mouth: 'grit', lids: { l: [0.1, 0.25], r: [0.1, 0.25], arch: 0.25 } } }, coldUp: { xp: 'wow', gaze: [0.4, -0.7], act: { mouth: 'grit', lids: { l: [0.1, 0.25], r: [0.1, 0.25], arch: 0.25 } } },
      idea: { xp: 'think', gaze: [0.2, 1] }, lit: { xp: 'wow', gaze: [0.2, 0.9], act: { mouth: 'gasp' } }, melt: { xp: 'relief', act: { mouth: 'smile' } },
      sly: { xp: 'aside', gaze: [1, 0.1], act: { lids: { l: [0.35, 0.1], r: [0.35, 0.1] } } }, proud: { xp: 'happy', gaze: [0.9, 0.2] },
      blow: { xp: 'think', gaze: [0.7, 0.6], act: { mouth: 'blow' } }, sip: { xp: 'relief', act: { mouth: 'flat' } }, ahh: { xp: 'relief', act: { mouth: 'cheer' } },
      gust: { xp: 'wow', gaze: [-0.8, -0.2], act: { mouth: 'gasp' } }, part: { xp: 'happy', act: { mouth: 'part' } }, oh: { xp: 'wow', act: { mouth: 'oh' } },
    },
    mood: [[0, 'float'], [T.land, 'oh'], [T.land + 0.06, 'land'], [T.land + 0.35, 'cold'], [O + 0.6, 'cold/half'], [O + 0.64, 'cold'], [O + 0.9, 'coldUp'], [T.idea - 0.04, 'cold/half'], [T.idea + 0.04, 'idea'],
      [T.lit, 'oh'], [T.lit + 0.05, 'lit'], [T.melt, 'part'], [T.melt + 0.06, 'melt'], [T.sly - 0.06, 'melt/half'], [T.sly, 'sly'], [T.out + 0.1, 'proud'], [T.blow - 0.05, 'part'], [T.blow, 'blow'],
      [T.sip - 0.04, 'oh'], [T.sip + 0.02, 'sip'], [T.ahh, 'part'], [T.ahh + 0.06, 'ahh'], [T.ahh + 0.55, 'melt'], [T.gust, 'oh'], [T.gust + 0.04, 'gust'], [T.back + 0.2, 'cold']],
    hands: [undefined, [[0, 'fist']]],
    play({ t, C }) {
      // (his teeth go, his whole body goes: small, fast, never the same twice in a second)
      // (the tea arm: out of the neck from nothing to its whole length; its angles moved from the still's)
      C.u1 *= mix(0.1, 1, C.arm); C.f1 *= mix(0.1, 1, C.arm); C.a1 += C.ra; C.b1 += C.rb;
      // (cold, he rocks from foot to foot)
      const rk = Math.sin(((t - O) / LOOP) * 10 * 2 * Math.PI) * C.cold; C.px += rk * 4; C.roll += rk * 2.5; C.heel0 += Math.max(0, rk) * 12; C.heel1 += Math.max(0, -rk) * 12;
      const k = C.cold, z = (a: number, b: number) => Math.sin(t * a) * 0.6 + Math.sin(t * b + 1.3) * 0.4;
      C.px += z(71, 53) * 1.3 * k; C.hr += z(83, 61) * 1.6 * k; C.hh += Math.abs(z(64, 97)) * 1.1 * k; C.s0 += z(77, 59) * 1.2 * k; C.s1 += z(69, 91) * 1.2 * k;
    },
    will({ C, K, t, F }) {
      const nearOf = sleeve(F.view, 0).z > sleeve(F.view, 1).z ? 0 : 1;
      // (in the air the sleeves float up like the pheran; cold they shiver; otherwise they hang)
      for (const [i, d] of [[0, -1], [1, 1]] as const) for (let j = 1; j < 4; j++) K[`sl${i}`].bend[j] = [d * (-C.flare * (j === 1 ? 0.6 : 0.2) + C.cold * XB[i === nearOf ? 0 : 1][j] - Math.sin(t * 40 + i) * 0.03 * C.cold) - C.wind * (j === 1 ? (i ? 0.7 : -0.55) : (i ? 0.25 : -0.1)), 0];
    },
    own(q: Now) {
      const { t, C, P, p, F } = q, S = SPOTS(F), set = (k: string, s: number, dx = 0, dy = 0) => { const M = P[k]; P[k] = mat(grown(Array.from(M).slice(0, 9), Math.max(0.001, s), Math.max(0.001, s)), [M[9] + dx, M[10] + dy, M[11]]); };
      set('glow', C.glow); set('glowF', C.glow); set('glowH', C.glow * 0.98);
      if (C.up > 1) { set('sole0', 0); set('sole1', 0); }
      p.shiv = Math.sin(t * 58) * C.cold; p.wind = C.wind;
      p.flare = C.flare; p.warm = Math.round(Math.max(0, Math.min(1, C.warm)) * 3);
      // (the cap jumps when the kangri catches, and when the gust comes)
      const hop = Math.max(0, Math.sin(Math.min(1, Math.max(0, (t - T.lit) / 0.32)) * Math.PI)) * 11 + Math.max(0, Math.sin(Math.min(1, Math.max(0, (t - T.gust) / 0.28)) * Math.PI)) * 8; set('cap', 1, -hop * 0.15, -hop);
      // (a breath in the cold, every so often: it leaves his mouth, grows, rises, goes)
      const BR = [T.land + 0.55, O + 0.55, O + 1.25, T.back + 0.45].filter((b) => b < O + LOOP), bi = BR.findIndex((b) => t >= b && t < b + 0.7), bu = bi < 0 ? 1 : (t - BR[bi]) / 0.7;
      set('puff', bi < 0 ? 0 : Math.sin(Math.PI * Math.min(1, bu * 1.2)) * (0.6 + bu * 0.7), bu * 14, -bu * 12);
      // (his right hand never leaves the pheran: no hand is drawn there)
      p.hand0 = -1;
      const out = C.arm > 0.02, a = 1;
       p.out = out ? 1 : 0; p.steamOn = out && t < T.sip ? 1 : 0; const fr = C.fr > 0.5; p.cupAt = out ? (fr ? 2 : 1) : 0; p.hand1f = out && fr ? p.hand1 : -1; if (!out || fr) p.hand1 = -1;
      // (the cup stays upright in his hand, only tipped to his mouth for the sip; its steam rises from it)
      const cb = P.cupB, hw = P.hand1, cp: V3 = [hw[9] + (cb[9] - hw[9]) * a, hw[10] + (cb[10] - hw[10]) * a, cb[11]]; P.cupB = mat(grown(turned(C.ct), Math.max(0.001, a), Math.max(0.001, a)), cp);
      P.steam = mat(turned(0), [cp[0] + Math.sin(t * 5) * 2, cp[1] - Math.abs(Math.sin(t * 2.6)) * 3, cp[2]]);
      // (the snow falls the same in every round: down the height of the frame a whole number of times)
      const fall = (k: string, times: number, drift: number) => { const u = (((t - O) / LOOP) * times) % 1, w = ((u % 1) + 1) % 1; P[k] = mat(turned(0), [Math.sin(w * 2 * Math.PI) * drift, w * 480, 0]); };
      fall('snowB', 3, 6); fall('snowF', 6, 10);
      // (the gust: the snow streaks sideways with it)
      for (const q of ['snowB', 'snowF']) { const M = P[q]; P[q] = mat(grown(turned(0), 1 + 2.6 * C.wind, 1 - 0.5 * C.wind), [M[9] + 40 * C.wind, M[10], M[11]]); }
      void S; void mix; void mul;
    },
  },
};

/** A shalwar leg as seen: wide at the knee, gathered at the ankle, a little puff above it. */
function legOutline(v: View, [h, k, a]: P3[]): P2[] {
  const H = v.at(h), K = v.at(k), A = v.at(a), side = (p: P2, q: P2, w: number, s: number): P2 => { const dx = q[0] - p[0], dy = q[1] - p[1], l = Math.hypot(dx, dy) || 1; return [p[0] - (dy / l) * w * s, p[1] + (dx / l) * w * s]; };
  const L = [side(H, K, 24, 1), side(K, A, 23, 1), side(A, K, -13, -1), [A[0] - 11, A[1] - 2] as P2], R = [[A[0] + 11, A[1] - 2] as P2, side(A, K, 13, -1), side(K, A, -23, -1), side(H, K, -24, 1)];
  return soften([...L, ...R], 6);
}
export type { Weights };
