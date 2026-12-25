// The Amazigh akhnif (outfit, man). One shape in plain black: a tall pointed hood, and under it a great cloak that the
// wind has caught, streaming out behind him like a sail while he leans into it. Deep red-brown wool with cream stripes
// woven across it near the hem; a cream djellaba under it with a brown cord down the front; two wool tassels on a cord at
// his throat; pointed saffron babouches.
// Its joke: the wind. He leans into it, proud and unbothered; a gust turns his hood inside out over his face; he walks on
// blind, pulls it back with great dignity, and the wind does it again.
// It arrives the way the wind does: he walks in against it from the side, cloak flying.
import { Egg, Lathe, curve, fill, inside, line, mass, oval, shift, type P2, type P3, type Tone } from '../../costume3d';
import { HEAD_D, headShade } from '../common';
import { COSTUME_KIT } from '../../figure';
import { mat, type V3 } from '../../rig/skeleton';
import { HEAD, deepLathe, type Costume, type Move, type Now, type Piece, type Pose } from '../kit/build';
import { grown, turned, type Stance, type SuitPose } from '../kit/frame';
import { leads } from '../kit/mover';
import { bareDeep, bareFace, clothCuff } from '../kit/parts';

const WOOL: Tone = { c: '#8E2F1E', sh: '#3E0E08', op: 0.5, hi: '#B4482E' }, CREAM: Tone = { c: '#F6E9CF', sh: '#B89A72', op: 0.36, hi: '#FFFFFF' };
const SAFF = '#F2A93B', INDIGO = '#2B2F6B', STRIPE = '#F3DEB4', CORD = '#5A2414', SOLE: Tone = { c: '#7A4A12', sh: '#3A1E06', op: 0.4 }, BABOUCHE: Tone = { c: '#F7B52A', sh: '#A0600E', op: 0.42, hi: '#FFD76A' };
const n = (x: number) => Math.round(x * 100) / 100, SKIN_I = 4;
/** Where the wind comes from: the left of the picture; it streams everything to the right. */
const WIND = 1;

/** The djellaba under it: straight, to the ankle. */
const DJ = new Lathe([[48, 26, 24], [60, 38, 34], [90, 44, 38], [140, 48, 42], [186, 51, 44], [193, 51, 44]]);
/** The cloak: wide from the shoulders, falling to the calf, open down the front. */
const CLOAK = new Lathe([[44, 30, 28], [54, 47, 42], [68, 60, 51], [90, 66, 55], [120, 72, 59], [150, 79, 62], [176, 85, 64], [184, 86, 64]]);
const CHEM = 182;
/** The hood: close round the face, then rising to a tall point that leans back a little. */
const HOOD = new Lathe([[-100, 0.5, 0.5, 6, -8], [-98, 15, 15, 5, -7], [-93, 28, 29, 4, -6], [-85, 39, 41, 3, -4], [-73, 50, 52, 1, -2], [-56, 57, 58, 0, -1], [-34, 63, 62], [0, 65, 61], [26, 61, 57], [44, 56, 51], [58, 52, 47], [70, 55, 48], [80, 60, 52]]);
/** The hood's tip: it grows out of the back of the crown and trails off behind him. */
const TIP: P2[] = [[-2, -88], [18, -98], [40, -102], [62, -97], [82, -88], [96, -76]];
const OPEN = oval(2, 6, 46, 48, 80), RIM = OPEN.map(([x, y]) => [(Math.asin(Math.max(-1, Math.min(1, x / HOOD.at(y).a))) * 180) / Math.PI, y] as P2);

/** How he stands: leaning into the wind from the left, chin up, the near hand holding his hood's edge by the temple, the far
 *  arm back holding the cloak's edge out so it fills like a sail. */
const STANCE: Stance<SuitPose> = { deg: -12, pose: {
  still: true, xp: 'happy', post: { hip: 10, chest: -16, hips: 0, shoulders: 0.04 },
  arms: [{ s: [-44, 74, 0], e: [-68, 106, 16], h: [-44, 96, 42] }, { s: [44, 74, 0], e: [70, 100, -8], h: [94, 112, -12] }],
  legs: [[[-14, 138, 0], [-12, 168, 10], [-12, 200, 14]], [[14, 138, 0], [24, 168, -4], [36, 200, -10]]], feet: [{ yaw: 6 }, { yaw: 14 }],
  head: { turn: -14, tilt: -8, gaze: [-0.5, -0.1] },
} };

const legOf = (d: number, [X, , Z]: P3) => new Lathe(([[150, 14, 16], [170, 13, 15], [188, 12, 14], [198, 11.5, 13.5]] as [number, number, number][])
  .map(([y, a, b]) => { const k = Math.max(0, (y - 150) / 48); return [y, a, b, d * 14 * (1 - k) + (X + d * 1) * k, Z * k] as [number, number, number, number, number]; }));

// ---- the acting
const O = 2.6, LOOP = 7.4;
const T = { plant: 1.95, slap: O + 0.8, back: O + 1.28, calm: O + 1.75, catch: O + 2.02, relax: O + 2.35, gust: O + 2.95, blind: O + 3.25, reach: O + 4.15, pull: O + 4.42, nod: O + 4.7, gale: O + 5.15, out: O + 6.15, tidy: O + 6.5 };
const sm = (u: number) => { const e = Math.max(0, Math.min(1, u)); return e * e * (3 - 2 * e); };
/** How hard the wind blows (1 its usual), at a moment of the scene. */
function windAt(t: number): number {
  if (t < O) return 1.15 - 0.15 * sm((t - 2.1) / 0.5);
  const u = t - O;
  if (u < 1.75) return 1;
  if (u < 2.95) return 1 - sm((u - 1.75) / 0.1);
  if (u < 5.15) return 1.45 * sm((u - 2.95) / 0.1) - 0.35 * sm((u - 3.1) / 0.5);
  if (u < 6.15) return 1.1 + 0.5 * sm((u - 5.15) / 0.12);
  return 1.6 - 0.6 * sm((u - 6.15) / 0.45);
}
/** How far the hood's tip has been thrown over the crown (degrees). */
function tipAt(t: number): number {
  const over = -258, throwOver = (t0: number, d: number) => over * sm((t - t0) / d), wob = (t0: number) => Math.exp(-(t - t0) * 9) * Math.sin((t - t0) * 30) * 14;
  if (t < T.slap) return 0;
  if (t < T.back) return throwOver(T.slap, 0.07) + (t > T.slap + 0.07 ? wob(T.slap + 0.07) : 0);
  const u = (t - T.back) / 0.12; return u < 1 ? over * (1 - sm(u)) : Math.exp(-(t - T.back - 0.12) * 8) * Math.sin((t - T.back - 0.12) * 22) * 18;
}
/** The walk in: he comes from the right against the wind, short steps, each foot planted where it lands. */
const FROM = 300, WALK = 1.9, STEPS = [0.1, 0.4, 0.7, 1.0, 1.3, 1.6], SWING = 0.24;
const goAt = (t: number) => FROM * (1 - sm(t / WALK) * 0.35 - Math.min(1, t / WALK) * 0.65);
function feet(t: number): [number, number, number, number] {
  const out: [number, number, number, number] = [0, 0, 0, 0], g = goAt(Math.min(t, WALK));
  for (const i of [0, 1]) {
    let w = goAt(0), lift = 0;
    STEPS.forEach((s0, k) => { if (k % 2 !== i) return; const land = Math.min(WALK, s0 + SWING), to = k >= STEPS.length - 2 ? 0 : goAt(land) - 16; if (t >= s0 + SWING) w = to; else if (t > s0) { const u = (t - s0) / SWING; w = w + (to - w) * sm(u); lift = Math.sin(Math.PI * u); } });
    out[i] = w - g; out[2 + i] = lift;
  }
  return out;
}
/** Blind: small steps on the spot, one foot then the other. */
const BLIND = [T.blind, T.blind + 0.3, T.blind + 0.6];
/** Walking into the wind: low, head down, the cloak edge gripped. */
const PUSH: Pose = { bend: -10, bend2: -6, hp: -8, hr: -4, hy: -6, py: 4, tall: 0.98 };
const PROUD: Pose = { hp: 8, hr: -2, hy: 4, tall: 1.04, py: -4, bend: -3, bend2: -4 };
/** The tip slaps him: head flung back, eyes screwed shut. */
const SLAPPED: Pose = { hp: 14, hr: 10, hy: 10, hh: -3, px: 6, roll: 2, bend: 3, tall: 1.02 };
/** The wind drops: he falls forward into the air he was leaning on. */
const STUMBLE: Pose = { px: -38, bend: -24, bend2: -12, hp: 4, hr: -10, hy: -8, py: 8, x0: -40, y0: 10, heel1: 18, a1: -14, b1: -60, f1: 40, s1: -8, roll: -4 };
const CAUGHT: Pose = { px: -26, bend: -14, bend2: -8, x0: -40, x1: 0, y0: 0, heel1: 10, press: 0.07, py: 12, a1: 6, b1: -30 };
const RELAXED: Pose = { px: -6, bend: 4, bend2: 3, hp: 2, hr: 6, hy: -12, x0: -14, heel1: 0, press: 0, py: 2, tall: 1.0, a1: 50, b1: 60, s0: 4, s1: 6, roll: 1 };
/** The gust throws him back. */
const JOLT: Pose = { px: 14, bend: 8, bend2: 6, hp: 10, hr: 4, hy: 0, x0: 0, py: -2, a0: 170, b0: 230, a1: -30, b1: -20, s1: -10, tall: 1.03 };
/** Blind, feeling the air with both hands. */
const GROPE: Pose = { px: -4, bend: -4, bend2: -2, hp: 0, hr: 0, hy: -10, a0: 158, b0: 196, f0: 36, a1: -14, b1: -24, f1: 40, s1: -4, tall: 1.0 };
const REACH: Pose = { a1: -64, b1: -150, u1: 50, f1: 44, s1: -14, hp: 4, hy: -4, px: 0, bend: 0, bend2: 0, a0: 120, b0: 0 };
const PULLED: Pose = { a1: -40, b1: -110, s1: -8, hp: 12, hr: -4, hy: 6, tall: 1.05, py: -5 };
/** Wrapped up: a bundle that sways on its feet. */
const BUNDLE: Pose = { px: 6, bend: 6, bend2: 2, hp: 2, hr: 6, hy: -4, tall: 0.97, py: 2, a0: 110, b0: 0, a1: 30, b1: 20 };
/** Out again: both arms thrown wide, pushing the cloak open. */
const OPENED: Pose = { a0: 196, b0: 210, f0: 40, a1: -26, b1: -36, f1: 42, s0: -6, s1: -6, hp: 10, hr: 0, hy: 2, tall: 1.05, py: -4, px: 0, bend: -2, bend2: -2 };
const beats: Move[] = [
  // ---- the opening: walking in against the wind; feet planted; up, proud
  { at: 0, in: 0.001, feel: 'soft', to: PUSH },
  { at: T.plant, in: 0.08, feel: 'snap', to: { press: 0.09, py: 10, tall: 0.95, hp: -10 } },
  { at: T.plant + 0.12, in: 0.36, feel: 'pop', to: 'rest', lag: leads(0.04, 0, 0.05) },
  { at: T.plant + 0.13, in: 0.36, feel: 'pop', to: PROUD, lag: leads(0.04, 0, 0.05) },
  // ---- the round: proud in the wind, leaning on it; his feet slide back a little
  { at: O + 0.1, in: 0.6, feel: 'soft', to: { bend: -9, bend2: -6, x0: 9, x1: 13, px: 6 } },
  { at: T.slap + 0.04, in: 0.09, feel: 'snap', to: SLAPPED, lag: leads(0, 0.02, 0.04) },
  { at: T.back - 0.1, in: 0.3, feel: 'soft', to: { ...PROUD, px: 0, roll: 0, hh: 0, hr: -6, hy: 12 } },
  { at: T.calm + 0.02, in: 0.16, feel: 'snap', to: STUMBLE, lag: leads(0.03, 0, 0.04) },
  { at: T.catch, in: 0.12, feel: 'pop', to: CAUGHT },
  { at: T.relax, in: 0.4, feel: 'soft', to: RELAXED, lag: leads(0.05, 0, 0.06) },
  { at: T.gust + 0.02, in: 0.1, feel: 'snap', to: JOLT, lag: leads(0, 0.02, 0.03) },
  { at: T.blind - 0.05, in: 0.3, feel: 'soft', to: { ...GROPE, x0: 0, s0: 0 } },
  ...BLIND.map((at, k): Move => ({ at, in: 0.2, feel: 'soft', to: { hy: k % 2 ? 10 : -14, px: k % 2 ? 4 : -6, b0: k % 2 ? 186 : 200, b1: k % 2 ? -34 : -20 } })),
  { at: T.reach - 0.2, in: 0.24, feel: 'soft', to: REACH, lag: leads(0, 0, 0.02) },
  { at: T.pull, in: 0.14, feel: 'snap', to: PULLED },
  { at: T.nod, in: 0.3, feel: 'pop', to: 'rest', lag: leads(0.04, 0, 0.05) },
  { at: T.nod + 0.01, in: 0.3, feel: 'pop', to: PROUD, lag: leads(0.04, 0, 0.05) },
  { at: T.gale, in: 0.14, feel: 'snap', to: BUNDLE },
  { at: T.gale + 0.4, in: 0.22, feel: 'soft', to: { px: -4, hr: -6, bend: -3, heel0: 10 } },
  { at: T.gale + 0.65, in: 0.22, feel: 'soft', to: { px: 6, hr: 6, bend: 5, heel0: 0, heel1: 10 } },
  { at: T.out - 0.06, in: 0.18, feel: 'pop', to: { ...OPENED, heel1: 0 } },
  { at: T.tidy, in: 0.36, feel: 'soft', to: 'rest', lag: leads(0.06, 0, 0.04) },
  { at: T.tidy + 0.01, in: 0.36, feel: 'soft', to: PROUD, lag: leads(0.06, 0, 0.04) },
];

export const amazigh: Costume = {
  id: 'amazigh', who: { body: 0, skin: SKIN_I, hair: 1, beard: 2 }, stance: STANCE, heads: [0, 30], swaps: [15],
  film: { bg: '8FC6C9', at: [0, 20], high: 440 },
  body(f, F, k) {
    const v = F.view, legs = F.pose.legs, shade = headShade(f, v, F.pose, 2, 10), near = F.near, far = F.far;
    const L = [0, 1].map((i) => legOf(i ? 1 : -1, legs[i][2]));
    const leg = (i: 0 | 1): Piece => ({ name: `leg${i}`, svg: mass([L[i].outline(v)], CREAM, { dx: -6, dy: -3 }), on: F.bag(i), deep: deepLathe(L[i], v), cell: 7 });
    // ---- babouches: soft pointed saffron slippers, the toe a long point, the heel folded down
    const shoe = (i: 0 | 1) => {
      const a = legs[i][2], yaw = ((i ? 1 : -1) * (F.pose.feet?.[i].yaw ?? 8) * Math.PI) / 180, c = Math.cos(yaw), q = Math.sin(yaw), Pp = (x: number, y: number, z: number): P3 => [a[0] + x * c + z * q, y, a[2] + 3 - x * q + z * c], yd = (yaw * 180) / Math.PI;
      return k.foot(i, mass([new Egg(Pp(0, 208, 12), [12.5, 3.4, 27], 0, yd).outline(v)], SOLE) + mass([new Egg(Pp(0, 204, 13), [12, 6.5, 26], -5, yd).outline(v)], BABOUCHE, { dx: -2, dy: -2 }));
    };
    // ---- the djellaba: cream, a brown cord down the front with little knots
    const knots = [62, 74, 86, 98, 110].map((y) => fill(DJ.decal(0, y, oval(0, 0, 2.6, 2.6, 14), v), CORD)).join('');
    const dj = mass([DJ.outline(v, 48, 192)], CREAM, { dx: -10, dy: -4, cast: [shade, DJ.fold([[-30, 130], [-34, 160], [-30, 188]], v, 4)], over: line(DJ.line([[0, 54], [0, 120]], v), CORD, 2.4) + knots });
    // ---- the cloak: red-brown wool, open down the front; cream stripes across it near the hem; streams out behind in the wind
    const front = 15, panel = (s: 1 | -1, y0: number, y1: number) => CLOAK.patch([[s * (front + (y0 - 50) * 0.1), y0], [s * (front + (y1 - 50) * 0.1), y1], [s * 182, y1], [s * 182, y0]], v);
    const band = (y0: number, y1: number, col: string) => fill(panel(1, y0, y1), col) + fill(panel(-1, y0, y1), col);
    let weave = band(140, 143, STRIPE) + band(146, 166, STRIPE) + band(169, 172, SAFF) + band(175, 178, STRIPE);
    // (diamonds in a row across the wide band, each with a dark-blue heart; zigzags in saffron above and below them)
    for (let t = -170; t <= 170; t += 17) { if (Math.abs(t) < front + 6) continue; const f = CLOAK.face(t, 156, v); if (f < 0.05) continue;
      weave += fill(CLOAK.decal(t, 156, [[0, -8], [6.5, 0], [0, 8], [-6.5, 0]], v), INDIGO) + fill(CLOAK.decal(t, 156, [[0, -3.4], [2.8, 0], [0, 3.4], [-2.8, 0]], v), SAFF); }
    const zz = (y: number) => { const p: P2[] = []; for (let t = -178; t <= 178; t += 6) p.push([t, y + ((Math.round((t + 178) / 6) % 2) ? 2.6 : -2.6)]); return [p.filter(([t]) => t > front + 2), p.filter(([t]) => t < -front - 2)].map((q) => line(CLOAK.line(q, v), WOOL.c, 2)).join(''); };
    weave += zz(149) + zz(163);
    const stripes = weave;
    const fringe = [1, -1].map((d) => { let q = ''; for (let t = front + 16; t < 176; t += 5) { if (CLOAK.face(d * t, CHEM, v) < 0) continue; const a = v.at(CLOAK.pt(d * t, CHEM)); q += `M${n(a[0])},${n(a[1] - 1)}l${n(-0.6)},7.5`; } return q ? line(q, STRIPE, 2.2) : ''; }).join('');
    const edgeL = CLOAK.line([[front, 50], [front + 13, CHEM]], v), edgeR = CLOAK.line([[-front, 50], [-(front + 13), CHEM]], v);
    const cloakFolds = [[60, 70, CHEM - 4, 10], [110, 66, CHEM - 4, 6], [-70, 72, CHEM - 4, -6]].map(([t, y0, y1, b]) => CLOAK.fold([[t, y0], [t + b * 0.5, (y0 + y1) / 2], [t + b, y1]], v, 6));
    const cloak = mass([panel(1, 46, CHEM), panel(-1, 46, CHEM)], WOOL, { dx: -12, dy: -5, cast: [shade, ...cloakFolds], over: stripes }) + line(edgeL, STRIPE, 6) + line(edgeR, STRIPE, 6) + line(edgeL, WOOL.sh, 1.6) + line(edgeR, WOOL.sh, 1.6) + fringe;
    // (the wind: what lies right of his middle streams out to the right, more towards the hem, and lifts)
    const flut = (_p: V3, x: number, y: number): V3 => { const h = Math.max(0, (y - 150) / 36); return [0, Math.sin(x / 11) * 5 * h * h, 0]; };
    // (a great gust: the cloak blown right round him, its right side over the left, tight as a bundle)
    const wrap = (_p: V3, x: number, y: number): V3 => { const e = Math.max(0, Math.min(1, (x + 8) / 22)), q = e * e * (3 - 2 * e), h = Math.max(0, Math.min(1, (y - 50) / 40)); return [x * -0.4 * h - 18 * q * h, -Math.max(0, 70 - y) * 0.2, 0]; };
    const wind = (_p: V3, x: number, y: number): V3 => { const s = Math.max(0, x * WIND + 18) / 100, h = Math.max(0, Math.min(1, (y - 50) / 130)); return [WIND * s ** 1.5 * 64 * (0.45 + 0.7 * h), -s * s * 34 * h + Math.sin(x / 16 + y / 26) * 5 * s * h, 0]; };
    // ---- the cloak blown right round him: a tight bundle, its edge slanting across from the shoulder to the hem
    const WR = new Lathe([[42, 27, 25], [52, 44, 40], [70, 52, 47], [110, 55, 50], [150, 57, 51], [178, 58, 52], [184, 58, 52]]);
    const ring = (y0: number, y1: number, col: string) => fill(WR.patch([[-178, y0], [-178, y1], [178, y1], [178, y0]], v), col);
    let wband = ring(140, 143, STRIPE) + ring(146, 166, STRIPE) + ring(169, 172, SAFF) + ring(175, 178, STRIPE);
    for (let t = -170; t <= 170; t += 22) { if (WR.face(t, 156, v) < 0.1) continue; wband += fill(WR.decal(t, 156, [[0, -8], [6.5, 0], [0, 8], [-6.5, 0]], v), INDIGO) + fill(WR.decal(t, 156, [[0, -3.4], [2.8, 0], [0, 3.4], [-2.8, 0]], v), SAFF); }
    const wedge = WR.line([[-34, 48], [-14, 100], [10, 150], [28, 183]], v);
    let wfr = ''; for (let t = -70; t <= 70; t += 5) { const a = v.at(WR.pt(t, 183)); wfr += `M${n(a[0])},${n(a[1] - 1)}l-0.6,7.5`; }
    const bundle = mass([WR.outline(v, 44, 184)], WOOL, { dx: -10, dy: -4, cast: [shade, WR.fold([[40, 60], [44, 110], [40, 176]], v, 6), WR.fold([[-60, 70], [-64, 120], [-60, 176]], v, 6)], over: wband }) + line(wedge, STRIPE, 6) + line(wedge, WOOL.sh, 1.6) + line(wfr, STRIPE, 2.2);
    // ---- the cord at his throat, two wool tassels hanging from it
    const tassel = (x: number) => { const top = v.at(CLOAK.pt(x, 60, 3)); return line(`M${n(top[0])},${n(top[1] - 10)}L${n(top[0] + x * 0.05)},${n(top[1] + 8)}`, CORD, 2.2) + `<circle cx="${n(top[0] + x * 0.05)}" cy="${n(top[1] + 12)}" r="5.4" fill="${STRIPE}"/><path d="M${n(top[0] + x * 0.05 - 4)},${n(top[1] + 15)}l-1,9h10l-1,-9z" fill="${STRIPE}"/><path d="M${n(top[0] + x * 0.05 - 4)},${n(top[1] + 18)}h8" stroke="${CORD}" stroke-width="1.4"/>`; };
    const cuff = (i: 0 | 1) => clothCuff(k, i, { tone: CREAM, trim: CORD, w: [10.5, 13], long: 10 });
    const W: [number, number, number] = [14.5, 13, 11.5];
    // (inside the wrapped cloak his arms are gone)
    const shown = { by: 'arms', is: 1 }, hid = <T extends object>(x: T): T => Object.assign(x, { when: shown });
    const arm = (i: 0 | 1): Piece[] => [...k.hand(i, { part: 'back' }).map(hid), ...k.hand(i, { part: 'front' }).map(hid), k.arm(i, W, CREAM, { when: shown }), hid(cuff(i) as object) as Piece];
    return [
      ...k.floor({ rx: 70 }),
      leg(far), shoe(far), leg(near), shoe(near),
      { name: 'neck', svg: fill(new Lathe([[40, 18, 18], [60, 20, 19]]).outline(v), COSTUME_KIT.skin[SKIN_I][0]), on: 'neck', cell: 40 },
      { name: 'djellaba', svg: dj, on: F.robe(0.25), deep: deepLathe(DJ, v), cell: 8, morph: [k.breath(0.02)] },
      { name: 'cloak', svg: cloak, on: F.robe(0.15), deep: (x: number, y: number) => deepLathe(CLOAK, v)(x, y) + 1, cell: 8, fade: 'cloakF', morph: [{ by: 'wind', d: wind }, { by: 'flut', d: flut }, { by: 'wrap', d: wrap }] },
      { name: 'tassels', svg: tassel(-14) + tassel(10), on: (p: V3) => F.trunk(p[1]), deep: () => v.z([0, 0, 60]) + 4, cell: 6, morph: [{ by: 'tw', d: (_: V3, _x: number, y: number): V3 => { const k = Math.max(0, Math.min(1, (y - 56) / 30)); return [k * 9, -k * k * 3, 0]; } }] },
      { name: 'bundle', svg: bundle, on: F.robe(0.15), deep: (x: number, y: number) => deepLathe(WR, v)(x, y) + 3, cell: 8, fade: 'wrapF' },
      ...arm(far),
      HEAD,
      ...arm(near),
    ];
  },
  head(f, v) {
    const hole = HOOD.patch(RIM, v), cloth = HOOD.outline(v), shows = v.c > -0.3;
    const under = `<g opacity=".3"><path fill-rule="evenodd" d="M-200,-200H200V200H-200Z${shift(hole, 3, 6)}" fill="#2A0804"/></g>`;
    const folds = [[[-70, -30], [-66, 10], [-50, 42], [-18, 58]], [[60, 30], [44, 46], [22, 56]], [[0, -120], [-6, -96], [-14, -70]]].map((p) => HOOD.fold(p as P2[], v, 6));
    const cloth2 = HOOD.outline(v, undefined, (th: number) => 70 + 12 * Math.cos((th * Math.PI) / 180));
    // the tip: soft wool flopping over the back of the crown and trailing out behind in the wind, a tassel swinging from its end
    const P: P2[] = TIP, Wd = [22, 17, 13, 9.5, 7, 5];
    const L: P2[] = [], Rr: P2[] = [];
    P.forEach((p, i) => { const a = P[Math.max(0, i - 1)], b = P[Math.min(P.length - 1, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]), nx = -(b[1] - a[1]) / l, ny = (b[0] - a[0]) / l; L.push([p[0] + nx * Wd[i], p[1] + ny * Wd[i]]); Rr.push([p[0] - nx * Wd[i], p[1] - ny * Wd[i]]); });
    const end = P[P.length - 1], tail = curve([...L, [end[0] + 5, end[1] + 3], ...Rr.reverse()], true);
    const tasselArt = line(`M${end[0] + 2},${end[1] + 2}l3,9`, CORD, 2.2) + `<circle cx="${end[0] + 5}" cy="${end[1] + 13}" r="5" fill="${STRIPE}"/><path d="M${end[0] + 1},${end[1] + 15}l-1.5,11h11l-1.5,-11z" fill="${STRIPE}"/><path d="M${end[0] + 1},${end[1] + 19}h8" stroke="${CORD}" stroke-width="1.3"/>`;
    const tipArt = mass([tail], WOOL, { dx: -4, dy: -5 }) + line(curve(P.slice(2, -1), false), WOOL.sh, 2) + tasselArt;
    // (the tip bends with the wind: limp when it drops, flicking at its end in a gust)
    const along = (x: number) => Math.max(0, Math.min(1.15, (x - TIP[0][0]) / 98));
    const tipMorph = [{ by: 'droop', d: (_: V3, x: number): V3 => { const a = along(x); return [-a * a * 34, a ** 1.5 * 74, 0]; } }, { by: 'flick', d: (_: V3, x: number): V3 => { const a = along(x); return [0, a * a * 14, 0]; } }];
    // the hood turned down over his face by a gust: its front edge, cream side out, hanging to his chin
    const vx = (t: number, y: number) => v.x(HOOD.pt(t, y, 3));
    const veilD = curve([[vx(-80, -36), -36], [vx(-40, -54), -54], [vx(0, -58), -58], [vx(40, -54), -54], [vx(80, -36), -36], [vx(80, 6), 8], [vx(70, 22), 24], [vx(40, 18), 20], [vx(0, 22), 22], [vx(-40, 16), 18], [vx(-70, 22), 24], [vx(-80, 6), 8]], true);
    const veilBand = curve([[vx(-72, 14), 16], [vx(-40, 10), 11], [vx(0, 14), 15], [vx(40, 11), 12], [vx(72, 14), 16]], false);
    const veil = mass([veilD], WOOL, { dx: -6, dy: -6, cast: [HOOD.fold([[-30, -40], [-36, -10], [-32, 14]], v, 5), HOOD.fold([[34, -30], [30, -6], [36, 12]], v, 5)] }) + line(veilBand, STRIPE, 7) + line(veilBand, WOOL.sh, 1.4);
    // the cloak's top blown round his face: only his eyes show over it
    const muf = curve([[-56, 12], [-26, 6], [10, 8], [42, 4], [60, 14], [64, 40], [56, 70], [14, 80], [-34, 76], [-58, 52]], true);
    const mufBand = curve([[-57, 28], [-26, 22], [10, 24], [42, 20], [62, 30]], false), mufBand2 = curve([[-58, 38], [-26, 32], [10, 34], [42, 30], [63, 40]], false);
    const mufArt = mass([muf], WOOL, { dx: -6, dy: -4 }) + line(curve([[-20, 44], [-2, 62], [8, 84]], false), WOOL.sh, 2.4) + line(mufBand, STRIPE, 5) + line(mufBand2, SAFF, 2.4) + line('M-54,13C-24,5 26,5 58,14', STRIPE, 5);
    return [
      { name: 'tail', svg: tipArt, deep: () => v.z([0, 0, -40]), on: 'tipB', cell: 9, morph: tipMorph, when: { by: 'tipF', is: 0 } },
      { name: 'well', svg: fill(curve(RIM.map(([t, y]) => { const p = HOOD.pt(t, y); return [v.x(p), y] as P2; }), true), '#3A0E06'), deep: () => 20, on: 'head' },
      { name: 'face', svg: (q) => `<g transform="translate(${n(v.s * 5)} 0)">${inside(HEAD_D, bareFace(f, v, q, under))}</g>`, deep: bareDeep(v), on: 'head', cell: 9, morph: [{ by: 'bw', d: (_: V3, x: number, y: number): V3 => { const k = Math.max(0, Math.min(1, (y - 30) / 34)); return [k * k * 7, -k * k * 2, 0]; } }] },
      { name: 'hood', svg: mass([cloth2], WOOL, { dx: -9, dy: -7, cut: shows ? hole : undefined, cast: folds, over: '' }) + (shows ? line(curve(RIM.map(([t, y]) => { const p = HOOD.pt(t, y, 1.5); return [v.x(p), y] as P2; }), true), STRIPE, 4) : ''), deep: (x: number, y: number) => deepLathe(HOOD, v)(x, Math.max(y, -58)), on: 'head', cell: 9 },
      { name: 'tailF', svg: tipArt, deep: () => v.z([0, 0, 0]) + 30, on: 'tipB', cell: 9, morph: tipMorph, when: { by: 'tipF', is: 1 } },
      { name: 'veil', svg: veil, deep: () => v.z([0, 0, 0]) + 28, on: 'veilB', cell: 8, when: { by: 'veil', is: 1 } },
      { name: 'muffle', svg: mufArt, deep: () => v.z([0, 0, 0]) + 32, on: 'head', cell: 8, fade: 'muf' },
    ];
  },
  own(F) { return { tipB: { on: 'head', at: F.inHead([TIP[0][0], TIP[0][1], -12])[0] }, veilB: { on: 'head', at: F.inHead([0, -56, 30])[0] } }; },
  play: {
    open: O, loop: LOOP, base: { wind: 1 }, beats,
    faces: {
      push: { xp: 'happy', gaze: [-0.6, 0.1], act: { mouth: 'grit', lids: { l: [0.22, 0.18], r: [0.22, 0.18] } } },
      up: { xp: 'happy', gaze: [-0.4, -0.15], act: { mouth: 'cheer', lids: { l: [0.05, 0.05], r: [0.05, 0.05] } } },
      ow: { xp: 'happy', act: { mouth: 'grit', lids: { l: [0.9, 0.9], r: [0.9, 0.9], arch: -0.3, shut: true } } },
      huff: { xp: 'aside', gaze: [0.7, -0.7], act: { mouth: 'side', lids: { l: [0.2, 0.15], r: [0.2, 0.15] } } },
      shock: { xp: 'wow', gaze: [-0.7, 0.4], act: { mouth: 'gasp', lids: { l: [0, 0], r: [0, 0] } } },
      blind: { xp: 'wow', act: { mouth: 'oh', lids: { l: [0, 0], r: [0, 0] } } },
      blind2: { xp: 'happy', act: { mouth: 'grit', lids: { l: [0.3, 0.3], r: [0.3, 0.3] } } },
      phew: { xp: 'happy', gaze: [0.3, 0.1], act: { mouth: 'smile', lids: { l: [0.25, 0.25], r: [0.25, 0.25] } } },
      grand: { xp: 'happy', gaze: [-0.3, -0.4], act: { mouth: 'smile', lids: { l: [0.2, 0.2], r: [0.2, 0.2] } } },
      peek: { xp: 'wow', gaze: [-0.8, 0], act: { mouth: 'flat', lids: { l: [0, 0], r: [0, 0] } } },
      peek2: { xp: 'wow', gaze: [0.8, 0], act: { mouth: 'flat', lids: { l: [0.2, 0.2], r: [0.2, 0.2] } } },
    },
    mood: [[0, 'push'], [T.plant + 0.14, 'up'], [T.slap + 0.03, 'ow'], [T.back + 0.05, 'huff'], [T.calm + 0.02, 'shock'], [T.relax, 'phew'], [T.gust + 0.02, 'blind'], [T.blind + 0.3, 'blind2'], [T.pull + 0.1, 'grand'], [T.nod + 0.3, 'up'], [T.gale + 0.12, 'peek'], [T.gale + 0.5, 'peek2'], [T.gale + 0.75, 'peek'], [T.out, 'grand'], [T.tidy + 0.3, 'up']],
    hands: [[[0, 'fist'], [T.gust + 0.04, 'open'], [T.reach, 'fist'], [T.out - 0.04, 'open'], [T.tidy + 0.1, 'fist']], [[0, 'fist'], [T.calm + 0.04, 'flat'], [T.relax, 'loose'], [T.gust + 0.04, 'flat'], [T.reach + 0.12, 'pinch'], [T.nod + 0.06, 'fist'], [T.out - 0.04, 'open'], [T.tidy + 0.1, 'fist']]],
    play({ t, C }) {
      if (t < WALK + 0.1) { const f = feet(t); C.go = goAt(Math.min(t, WALK)); C.x0 += f[0]; C.x1 += f[1]; C.y0 += f[2] * 12; C.y1 += f[3] * 12; C.heel0 += f[2] * 22; C.heel1 += f[3] * 22; C.py += (f[2] + f[3]) * -3; C.roll += (f[2] - f[3]) * 2; }
      // blind, stepping on the spot
      BLIND.forEach((at, k) => { const u = (t - at) / 0.26; if (u > 0 && u < 1) { const i = (k % 2) as 0 | 1, l = Math.sin(Math.PI * u); C[`y${i}`] += l * 11; C[`heel${i}`] += l * 18; C[`x${i}`] += (i ? 6 : -6) * l; } });
    },
    own(q: Now) {
      const { t, P, p } = q, w = (d: number) => windAt(t - d);
      const wrapped = t < T.gale ? 0 : t < T.out ? sm((t - T.gale) / 0.18) : 1 - sm((t - T.out) / 0.3);
      const sw = wrapped > 0.6 ? 1 : 0; p.wrap = wrapped; p.wrapF = sw; p.cloakF = 1 - sw; p.arms = 1 - sw; p.muf = sw;
      p.wind = w(0.06) * (1 - 0.75 * wrapped); p.flut = Math.sin(t * 23) * w(0.06); p.tw = w(0.16); p.bw = w(0.03) * (0.8 + 0.2 * Math.sin(t * 17));
      p.droop = Math.max(0, 1 - w(0.1)); p.flick = Math.sin(t * 13 + 1) * Math.min(1, w(0.12));
      // the tip: thrown over the crown onto his face, and back
      const a = tipAt(t); p.tipF = a < -200 ? 1 : a < -50 ? 2 : 0; // (on its way over the crown it comes straight at us: two drawings with no tip)
      const M = P.tipB; P.tipB = mat(turned(a), [M[9], M[10], M[11]]);
      // the hood itself over his face: it drops like a blind, swings while he walks, and is lifted off
      const vs = t < T.gust ? 0 : t < T.pull ? sm((t - T.gust - 0.03) / 0.1) : 1 - sm((t - T.pull) / 0.12);
      p.veil = vs > 0.22 ? 1 : 0; const V = P.veilB; P.veilB = mat(grown(turned(Math.sin((t - T.gust) * 9) * 3 * vs), 1, Math.max(0.02, vs)), [V[9], V[10], V[11]]);
    },
  },
};
