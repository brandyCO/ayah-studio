// DESIGN STUDY D, "the hiker" (round 2, beside turtle.ts): a normal standing body in a soft sand suit and a huge round shell on
// his back, taller and wider than he is, carried like a hiker's pack on two thick straps; he leans forward under it, gripping the
// straps. A small sand hood like a cap, no animal face. 48 px: a big circle with a small walker leaning out of it.
import { Lathe, View, fill, inside, line, mass, oval, poly, shift, soften, type P2, type P3, type Tone } from '../../costume3d';
import { headShade } from '../common';
import { deepEgg, deepLathe, type Costume, type Move, type Pose } from '../kit/build';
import { grown, mul, soft, turned, type Frame, type Stance, type SuitPose } from '../kit/frame';
import { mat, type V3 } from '../../rig/skeleton';
import { lit, turned as shadeOf } from '../kit/stuff';
import { Hood, ankleWool, fur, hoodEye, legTube, padFoot, pinch, watch, woolCuff, openTo, type EyeSpec } from '../kit/parts';
import { tube } from '../../costume3d';

const SEA: Tone = { c: '#D9B062', sh: '#6A3C4E', op: 0.5, hi: '#F2D493', back: '#B98A6A', ink: '#4A2A30' }, BELLY: Tone = { c: '#F8D8B0', sh: '#B4746A', op: 0.4, hi: '#FFF0DC', back: '#E0B08C', ink: '#6A3C34' };
const SHELLT: Tone = { c: '#4A6FA5', sh: '#1E1F5C', op: 0.52, hi: '#9CC0EE', back: '#3E5E9A', ink: '#141A40' }, RIM: Tone = { c: '#F4E3B5', sh: '#A0705E', op: 0.46, hi: '#FFF8E2', back: '#D9B490', ink: '#6A4A36' };
const STRAP: Tone = { c: '#7A4A32', sh: '#2E1420', op: 0.55, hi: '#B07A56', back: '#8A5A4A', ink: '#2A1018' };
const SCUTE = '#34548A', SPOT = '#C99A50', INK = '#13312F', SEAWARM: P3 = [0.8, 0.86, 0.84];

const TORSO = new Lathe([[50, 22, 21], [64, 31, 29, 0, 0], [86, 35, 33, 0, 2], [108, 38, 37, 0, 5], [128, 40, 39, 0, 6], [146, 38, 35, 0, 3], [158, 27, 24, 0, 1], [164, 0, 0]]);
/** The shell: a low wide dome standing off his back, from the shoulders to below the hips. */
const DOME = new Lathe([[-166, 0, 0, 0, -70], [-154, 76, 40, 0, -80], [-116, 136, 66, 0, -92], [-56, 170, 80, 0, -100], [14, 180, 84, 0, -102], [84, 168, 78, 0, -98], [144, 126, 60, 0, -88], [172, 92, 48, 0, -80], [186, 48, 26, 0, -74], [190, 0, 0, 0, -70]]);
const LIP = new Lathe([[-176, 0, 0, 0, -66], [-164, 86, 42, 0, -76], [-124, 148, 68, 0, -88], [-60, 184, 82, 0, -96], [14, 194, 86, 0, -98], [88, 180, 80, 0, -94], [150, 136, 64, 0, -84], [184, 100, 52, 0, -76], [200, 58, 32, 0, -70], [206, 0, 0, 0, -66]]);
/** The turtle's head: rounder and wider than a hood, a soft brow over the opening. */
const SKULL = new Lathe([[-85.12, 0.0, 0.0, 0, -4], [-79.96, 35.3, 33.6, 0, -4], [-67.92, 55.4, 52.1, 0, -3], [-47.28, 66.4, 61.3, 0, -1], [-18.04, 68.0, 63.0, 0, 1], [9.48, 63.8, 58.0, 0, 3], [30.119999999999997, 54.6, 48.7, 0, 5], [43.88, 42.8, 37.8, 0, 5], [50.76, 30.2, 25.2, 0, 4]]);
const COLLAR = new Lathe([[50, 36, 34, 0, 3], [58, 45, 43, 0, 3], [68, 48, 46, 0, 2], [82, 44, 43, 0, 2]]);
const HOOD = new Hood({ shell: SKULL, tone: SEA, open: [52, 50, 8], rim: [58, 56, 3], rimTone: { ...SEA, c: '#E6C27A', hi: '#FFE7B0' }, lining: '#4A2A30', well: '#B98A5A', dusk: SEAWARM });
/** Turtle eyes: high on the head, round, a heavy shy lid. */
const EYE: EyeSpec = { at: [50, -56, 36], r: 15, dir: [0.7, 0.02, 0.72], w: 11, h: 12, iris: '#1D3B34', ball: { ...SEA, sh: '#1F8E86' }, lid: '#2A9C8F', lit: '#35B5A4', ink: INK, open: { glow: '#4F8F80', pupil: '#0B1514' }, pupil: [0.34, 0.4] };

/** Spots on the head and the plates of the shell, laid on their surfaces as (degrees round, height). */
const spots = (v: View) => {
  const plate = (d: number, y: number, w: number, h: number) => fill(SKULL.patch(soften([[d - w, y], [d - w * 0.55, y - h], [d + w * 0.55, y - h], [d + w, y], [d + w * 0.55, y + h], [d - w * 0.55, y + h]] as P2[], 3), v), SPOT, ' fill-opacity=".5"');
  return [plate(0, -78, 14, 9), plate(-30, -74, 12, 8), plate(30, -74, 12, 8), plate(-58, -66, 10, 8), plate(58, -66, 10, 8), plate(-90, -40, 9, 7), plate(90, -40, 9, 7), plate(-15, -96, 9, 6), plate(15, -96, 9, 6)].join('');
};
/** The dome's outline as one smooth egg-shaped curve (rest units, view v): its silhouette by angle from the middle, the radius
 * smoothed round, never inside the true outline; g grows it outward. */
function eggOf(v: View, g = 0): P2[] {
  const pts: P2[] = [];
  for (let th = 0; th < 360; th += 6) for (let y = -166; y <= 190; y += 6) pts.push(v.at(DOME.pt(th, y, 0)) as P2);
  const c = pts.reduce((a, q) => [a[0] + q[0] / pts.length, a[1] + q[1] / pts.length], [0, 0]), N = 120, r = new Array(N).fill(0);
  for (const q of pts) { const a = Math.atan2(q[1] - c[1], q[0] - c[0]), i = ((Math.round((a / (2 * Math.PI)) * N) % N) + N) % N, d = Math.hypot(q[0] - c[0], q[1] - c[1]); if (d > r[i]) r[i] = d; }
  for (let i = 0; i < N; i++) if (!r[i]) r[i] = Math.max(r[(i + N - 1) % N], r[(i + 1) % N]);
  let m = r.slice(); for (let k = 0; k < 5; k++) m = m.map((_, i) => { let t = 0; for (let j = -9; j <= 9; j++) t += m[(i + j + N) % N]; return t / 19; });
  const avg = (x: number[], w: number, n: number) => { let o = x.slice(); for (let q = 0; q < n; q++) o = o.map((_, i) => { let t = 0; for (let j = -w; j <= w; j++) t += o[(i + j + N) % N]; return t / (2 * w + 1); }); return o; };
  const lo = avg(r, 2, 2), R = avg(m.map((d, i) => Math.max(d, lo[i])), 3, 3);
  return R.map((d, i) => { const a = (i / N) * 2 * Math.PI, q = d + g; return [c[0] + Math.cos(a) * q, c[1] + Math.sin(a) * q] as P2; });
}
function scutes(v: View, mid = false): string {
  const plate = (d: number, y: number, w: number, h: number) => DOME.patch(soften([[d - w, y], [d - w * 0.6, y - h], [d + w * 0.6, y - h], [d + w, y], [d + w * 0.6, y + h], [d - w * 0.6, y + h]] as P2[], 3), v);
  const P: string[] = [];
  // (one big plate in the middle of his back and a ring of six round it, each raised: a dark edge, its face, a light on its upper left)
  for (const [d, y, w, h] of [[56, 40, 30, 56], [44, -64, 26, 40], [52, 140, 26, 38], [10, -112, 34, 22], [-56, 40, 30, 56], [-44, -64, 26, 40], [-52, 140, 26, 38], ...(mid ? [[0, 40, 26, 60], [0, 150, 22, 30]] as const : [])] as const) P.push(plate(d, y, w, h));
  // (one shell from every side: big plates close together in rows, one even dark groove between them; a plate's colour goes by
  // where it faces, light toward his upper left, shade away from it; on the far side they narrow away with the dome)
  void P; void plate; void mid;
  const G = '#22386A', slab = (d: number, y: number, w: number, h: number) => DOME.patch(soften([[d - w, y - h * 0.35], [d - w * 0.88, y - h], [d + w * 0.88, y - h], [d + w, y - h * 0.35], [d + w, y + h * 0.35], [d + w * 0.88, y + h], [d - w * 0.88, y + h], [d - w, y + h * 0.35]] as P2[], 6), v);
  const cols: [number, number, number, number][] = [];
  for (const d of [0]) cols.push([d, -98, 34, 54], [d, 22, 34, 62], [d, 138, 30, 46]);
  for (const d of [-68, 68]) cols.push([d, -84, 32, 60], [d, 42, 32, 60], [d, 154, 30, 42]);
  for (const d of [-134, 134]) cols.push([d, -128, 30, 30], [d, -46, 32, 48], [d, 60, 32, 56], [d, 160, 28, 30]);
  cols.push([180, -10, 13, 90], [180, 130, 13, 50]);
  const ramp = ['#446AA6', '#4E76B2', '#5A84C0', '#6690CA', '#729CD4'], his = ['#7498CC', '#7EA2D6', '#94B8E6', '#A4C6F0', '#B0D0F4'];
  const face = (d: number, y: number) => { const a = v.at(DOME.pt(d, y, 0)), b = v.at(DOME.pt(d, y, 20)); return [b[0] - a[0], b[1] - a[1], v.z(DOME.pt(d, y, 20)) - v.z(DOME.pt(d, y, 0))]; };
  const out: string[] = [];
  for (const [d, y, w, h] of cols) {
    const n = face(d, y), l = Math.hypot(n[0], n[1], n[2]) || 1, lit = Math.max(0, Math.min(0.999, 0.5 + 0.5 * ((-n[0] - n[1] * 0.6) / l) * 1.2)), k = Math.floor(lit * 5);
    const p = slab(d, y, w, h), top = slab(d + w * 0.05, y + h * 0.06, w * 0.93, h * 0.92), ring = slab(d + w * 0.03, y + h * 0.04, w * 0.62, h * 0.62);
    out.push(fill(p, his[k]) + fill(top, ramp[k]) + line(ring, G, 2.2, ' stroke-opacity=".4"') + line(p, G, 3));
  }
  return fill(poly(eggOf(v)), '#2A447C') + out.join('');
}

// ---------- the shell alone: the closed house he arrives in and pulls back into. Drawn round the spot between his feet, on a
// bone of its own that holds to the world; below the floor a strip of the paper hides him while he is still under the ground.
const BG = '#CFEDEA', R = 128, H = 196;
const spot = (F: Frame) => { const a = F.ankle; return [(a[0][0] + a[1][0]) / 2 + 6, F.ground] as P2; };
/** The convex hull of some points (monotone chain), in order round it. */
function hullOf(pts: P2[]): P2[] {
  const P = [...pts].sort((a, b) => a[0] - b[0] || a[1] - b[1]), x = (o: P2, a: P2, b: P2) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]);
  const lo: P2[] = [], up: P2[] = [];
  for (const p of P) { while (lo.length > 1 && x(lo[lo.length - 2], lo[lo.length - 1], p) <= 0) lo.pop(); lo.push(p); }
  for (const p of [...P].reverse()) { while (up.length > 1 && x(up[up.length - 2], up[up.length - 1], p) <= 0) up.pop(); up.push(p); }
  return [...lo.slice(0, -1), ...up.slice(0, -1)];
}
/** Where the hideout's opening is, from the head at rest (rest units; tuned so his face comes out of it). */
export const HOLE = { x: 22, y: 26, rx: 38, ry: 30 };
function house(F: Frame, shell: string, v: View) {
  const [cx, gy] = spot(F);
  // (the shell alone is one clean ring: the rim's whole outline under it, so no notch shows where the open side turns away)
  const ring: P2[] = [];
  for (let th = 0; th < 360; th += 10) for (let y = -166; y <= 190; y += 6) ring.push(v.at(DOME.pt(th, y, 5)) as P2);
  void ring; const rimD = poly(eggOf(v, 13)), under = fill(rimD, RIM.c) + line(rimD, '#6B4A34', 2.5);
  const alone = under + shell;
  // (pulled in: the same plated shell, its open side a dark opening ringed by the warm lining, his own two eyes in it, where his
  // face comes out again)
  // (pulled in: the same shell, tipped a little forward; in the shadow under its front edge his eyes and four fingertips)
  const H = hullOf(ring), lo = H.reduce((m, q) => (0.25 * q[1] - q[0] > 0.25 * m[1] - m[0] ? q : m), H[0]), ov = (x: number, y: number, a: number, b: number, c: string, o = '') => fill(poly(oval(x, y, a, b, 28, 0)), c, o);
  const gx = lo[0] + HOLE.x, gyy = lo[1] + HOLE.y, eye = (x: number, y: number) => ov(x, y, 9, 11, '#FFFFFF') + ov(x - 1.5, y + 1.5, 6, 7.5, '#5A3418') + ov(x - 1.5, y + 2.5, 3.4, 4.4, '#160E0A') + ov(x - 4, y - 2.5, 2.2, 2.2, '#FFFFFF');
  const tips = [0, 1, 2, 3].map((i) => ov(gx - 6 + i * 13 + (i > 1 ? 10 : 0), gyy + 22 - Math.abs(i - 1.5) * 1.5, 6, 5, '#C98A5E') + ov(gx - 7 + i * 13 + (i > 1 ? 10 : 0), gyy + 20.5 - Math.abs(i - 1.5) * 1.5, 3, 2, '#E8B48A')).join('');
  const arc = `M${gx - HOLE.rx + 2},${gyy + 4}Q${gx + 8},${gyy - HOLE.ry - 14} ${gx + HOLE.rx + 14},${gyy + 2}`;
  const hole = ov(gx + 8, gyy + 10, HOLE.rx, HOLE.ry, '#1A1420') + ov(gx + 10, gyy + 18, HOLE.rx - 10, HOLE.ry - 14, '#2A2030') + eye(gx - 2, gyy + 8) + eye(gx + 20, gyy + 8) + tips + line(arc, RIM.sh, 15) + line(arc, RIM.c, 11) + line(arc, RIM.hi!, 3);
  const dark = alone + hole;
  const skirt = fill(`M${cx - 300},${gy + 1}H${cx + 300}V${gy + 300}H${cx - 300}Z`, BG);
  // (its shadow lies right under the shell itself, touching its lowest edge, not under his spot)
  const hx0 = Math.min(...H.map((q) => q[0])), hx1 = Math.max(...H.map((q) => q[0])), hb = Math.max(...H.map((q) => q[1]));
  const shadow = fill(poly(oval((hx0 + hx1) / 2 + 6, hb - 2, (hx1 - hx0) * 0.5, 15, 32, 0)), '#3A5A58', ' fill-opacity=".32"') + fill(poly(oval((hx0 + hx1) / 2 + 10, hb - 3, (hx1 - hx0) * 0.3, 8, 28, 0)), '#2C4846', ' fill-opacity=".3"');
  return { shell: alone, dark, skirt, shadow, box: [cx - 302, gy - 2, 604, 304] as [number, number, number, number] };
}

/** The same shell seen straight from behind, sitting on the floor: he has turned his back and squatted, so only it shows, all
 *  its plates, two foot tips under its rim and four fingers over its top edge, where his face comes up. */
function backShell(F: Frame) {
  const [cx0, gy] = spot(F), cx = cx0 + 17, bv = new View(0), pts: P2[] = [];
  for (let th = 0; th < 360; th += 10) for (let y = -176; y <= 206; y += 6) pts.push(bv.at(LIP.pt(th, y, 0)) as P2);
  const xs = pts.map((q) => q[0]), ys = pts.map((q) => q[1]), mx = (Math.min(...xs) + Math.max(...xs)) / 2, top = Math.min(...ys), bot = Math.max(...ys);
  const dx = cx - mx, dy = gy - 6 - bot, ov = (x: number, y: number, a: number, b: number, c: string, o = '') => fill(poly(oval(x, y, a, b, 28, 0)), c, o);
  const lip = mass([LIP.outline(bv)], RIM, { ...lit(shadeOf(LIP, bv, 0.34), 'horn', RIM) });
  // (front on: the shell's face is the dark groove colour, so between the plates there is one even dark line; its edge in ink)
  const face = DOME.outline(bv), dome = scutes(bv, true) + line(face, '#16264E', 5);
  const toes = [-1, 1].map((d) => ov(mx + d * 46, bot + 5, 26, 12, SEA.sh as string) + ov(mx + d * 46, bot + 3, 24, 10, SEA.c) + ov(mx + d * 46 - 6, bot, 9, 4, '#F3D7A0', ' fill-opacity=".8"')).join('');
  const BS = 0.8, sc = `translate(${dx.toFixed(1)},${dy.toFixed(1)}) translate(${mx.toFixed(1)},${bot.toFixed(1)}) scale(${BS}) translate(${(-mx).toFixed(1)},${(-bot).toFixed(1)})`;
  const shade = fill(poly(oval(cx, gy + 3, (Math.max(...xs) - Math.min(...xs)) * BS * 0.5, 13, 28, 0)), '#7FA9A4', ' fill-opacity=".38"');
  const shell = shade + `<g transform="${sc}">${toes}${lip}${dome}</g>`;
  const fingers = (x0: number) => [0, 1, 2, 3].map((i) => ov(x0 + i * 15, top + 8 - Math.abs(i - 1.5) * 2 + 0.0, 8, 10, '#B8774E') + ov(x0 + i * 15, top + 6 - Math.abs(i - 1.5) * 2, 7, 9, '#D99A6C') + ov(x0 + i * 15 - 1, top + 1 - Math.abs(i - 1.5) * 2, 4, 3, '#F2C29C')).join('');
  const hands = `<g transform="${sc}">${fingers(mx - 92)}${fingers(mx + 48)}</g>`;
  return { shell, hands, top: bot - (bot - top) * BS + dy };
}

/** Crouched low, knees out, shoulders up; both hands drawn together under his chin: shy. */
const STANCE: Stance<SuitPose> = { deg: -56, kid: false, pose: {
  still: true, xp: 'happy', post: { hip: -20, chest: 44, hips: 0.12, shoulders: -0.04 },
  arms: [{ s: [-30, 80, 0], e: [-94, 104, 0], h: [-38, 94, 40] }, { s: [30, 78, 0], e: [94, 102, 6], h: [38, 92, 42] }],
  legs: [[[-18, 140, 2], [-22, 170, -24], [-22, 199, -58]], [[20, 140, 0], [26, 162, 40], [26, 199, 62]]], feet: [{ yaw: 10, heel: 22 }, { yaw: 20, heel: 0 }],
  head: { x: 0, turn: 20, tilt: -4, gaze: [-0.7, -0.1] },
} };

// ---------- the scene
// Opening: the shell slides in alone and stops with a rock; two feet come out under it and it rises on them; he stands up
// under it and his head pops out at the front. His story is effort: he trudges three heavy steps; the shell swings on late
// and nearly pulls him over backwards (toes up, arms windmilling); he catches himself with a stamp, phew; he plops down,
// and he is gone inside: only two eyes in the dark; then he peeks out and stands, proud, ready to go on.
const OPEN = 2.4, LOOP = 8.1, T = { step: OPEN + 0.3, step2: OPEN + 1.1, swing: OPEN + 2.1, back: OPEN + 2.4, catch: OPEN + 3.15, phew: OPEN + 3.45, hear: OPEN + 3.9, spin: OPEN + 4.0, hide: OPEN + 4.34, rise: OPEN + 5.24, peek: OPEN + 5.34, peekR: OPEN + 5.8, grin: OPEN + 6.24, turn: OPEN + 6.56, proud: OPEN + 6.92, home: OPEN + 7.72 };
/** Pulled in, crouched low under the shell, head down (the opening). */
const IN: Pose = { py: 70, press: 0.06, tall: 0.9, hp: -20, hh: 10, a0: 96, b0: 300, a1: 74, b1: 244 };
/** Squatting to sit in it: the moment before he pulls in (and the moment he is back out). */
const SIT: Pose = { py: 22, hx: 16, hp: -22, hh: 8, a0: 120, b0: 250, a1: 60, b1: 290 };
/** Proud: up straight under it, chin up, chest out. */
const PROUD: Pose = { py: -6, tall: 1.04, press: -0.02, bend: 6, bend2: 8, hp: 12, hh: -6, a0: 140, b0: 250, a1: 40, b1: 300 };
/** Pulled over backwards by the shell: tipped back, toes up, arms windmilling forward. */
const BACK: Pose = { px: 26, py: -8, roll: 10, bend: 7, bend2: 6, tall: 1.02, hp: 12, hh: -6, heel0: -18, heel1: -14, y1: 0, a0: 210, b0: 200, a1: -14, b1: 320 };
/** Caught: thrown forward over the front foot. */
const FORE: Pose = { px: -10, py: 8, roll: -4, bend: -4, bend2: -2, tall: 0.97, hp: -8, hh: 4, press: 0.06 };
/** The shell on his back bobs after him: it stays up as he drops, then sinks past and settles (0.35 to 0.6 s behind). */
const bob = (t: number, k: number): Move[] => [
  { at: t, in: 0.08, feel: 'snap', to: { sby: 7 * k, sbr: -2 * k } },
  { at: t + 0.12, in: 0.3, feel: 'soft', to: { sby: -9 * k, sbr: 3 * k } },
  { at: t + 0.45, in: 0.35, feel: 'soft', to: { sby: 0, sbr: 0 } },
];
/** The copy on the floor sits where the shell he wears is in SIT; then it drops by GAP onto the floor (rest units). */
const SHY = -2, SHX = -20, GAP = 22;
const beats: Move[] = [
  // (the opening: he is under the floor; the shell alone slides in on the floor from the right)
  { at: -0.05, in: 0.01, feel: 'snap', to: { ...IN, up: -230, shf: 1, bk: 0, skf: 1, dk: 0, shs: 1, shy: -14, shr: -5, shx: 250, y1: 0, heel1: 0 } },
  { at: 0.0, in: 0.6, feel: 'soft', to: { shx: -34, shr: -3 } },
  { at: 0.65, in: 0.1, feel: 'snap', to: { shr: 6 } }, { at: 0.75, in: 0.14, feel: 'pop', to: { shr: -2 } }, { at: 0.89, in: 0.16, feel: 'soft', to: { shr: 0 } },
  // (feet come out under it and it rises on them)
  { at: 0.95, in: 0.005, feel: 'snap', to: { up: 0, skf: 0, py: 10, tall: 0.97, hh: 4 } }, { at: 1.05, in: 0.2, feel: 'pop', to: { shy: 14 } },
  { at: 1.3, in: 0.08, feel: 'snap', to: { y0: -12 } }, { at: 1.38, in: 0.08, feel: 'snap', to: { y0: 0, y1: -12 } }, { at: 1.46, in: 0.08, feel: 'snap', to: { y1: 0 } },
  // (he stands up under it, the shell settles on his back and his head pops out)
  { at: 1.62, in: 0.16, feel: 'pop', to: { py: -10, tall: 1.04, hp: 10, hh: -4, press: -0.03, shy: 0, shx: 0, a0: 160, b0: 240, a1: 20, b1: 300 } },
  { at: 1.78, in: 0.005, feel: 'snap', to: { shf: 0, bk: 1, skf: 0 } },
  { at: 1.86, in: 0.14, feel: 'snap', to: { py: 6, press: 0.07, tall: 0.98 } },
  { at: 2.0, in: 0.36, feel: 'soft', to: 'rest', lag: { a0: 0.05, a1: 0.08, hp: 0.06 } },
  // (the round: two big heavy steps; on each the hips drop and he holds there low, the shell pressing his head down, then
  // pushes up again; his hands pull on the two straps, one higher than the other, changing at each step)
  { at: T.step, in: 0.2, feel: 'soft', to: { y1: 0, heel1: 0, y0: -30, heel0: 34, roll: 4, py: -8, tall: 1.02, pin0: 1, pin1: 1 } },
  { at: T.step + 0.22, in: 0.16, feel: 'snap', to: { y0: 0, heel0: 0, x0: -8, roll: -3, py: 13, press: 0.08, tall: 0.93, hh: 6, hp: -18, bend: -6, sbl: 26 } }, ...bob(T.step + 0.28, 1.6),
  { at: T.step2, in: 0.22, feel: 'soft', to: { y1: -30, heel1: 34, x1: -8, roll: -4, py: -6, press: 0, tall: 1.02, hh: 2, hp: -4, bend: 0, sbl: 0 } },
  { at: T.step2 + 0.24, in: 0.16, feel: 'snap', to: { y1: 0, heel1: 0, x1: -6, roll: 3, py: 13, press: 0.08, tall: 0.93, hh: 6, hp: -20, bend: -6, sbl: 26 } }, ...bob(T.step2 + 0.3, 1.8),
  { at: T.step2 + 0.9, in: 0.2, feel: 'soft', to: { py: 6, press: 0.03, tall: 1, hh: 4, hp: -6, bend: 0, roll: 0, x0: -40, pin0: 0, pin1: 0, skf: 0, sbl: 0 } },
  // (he stops; the shell swings on late and pulls him over backwards; he hangs there, arms going round)
  { at: T.swing, in: 0.2, feel: 'soft', to: { px: -6, roll: -4, bend: -4, py: 4, hh: 0, hp: 0, sbr: -6 } },
  { at: T.back, in: 0.34, feel: 'soft', to: { ...BACK, x0: -40, x1: -16, sbr: 3 }, lag: { a0: 0.06, a1: 0.1, hp: 0.06 } },
  { at: T.back + 0.22, in: 0.12, feel: 'snap', to: { a0: 150, a1: 40 } }, { at: T.back + 0.36, in: 0.12, feel: 'snap', to: { a0: 220, a1: -24 } },
  { at: T.back + 0.5, in: 0.12, feel: 'snap', to: { a0: 150, a1: 40 } }, { at: T.back + 0.64, in: 0.1, feel: 'snap', to: { a0: 210, a1: -14 } },
  // (catches himself: a stamp forward, then phew)
  { at: T.catch - 0.1, in: 0.1, feel: 'snap', to: { y0: -18, heel0: 20 } },
  { at: T.catch, in: 0.2, feel: 'soft', to: { ...FORE, heel0: 0, heel1: 0, y0: 0, x0: -46, x1: -10, a0: 120, b0: 260, a1: 60, b1: 300, sbr: 0 } }, ...bob(T.catch + 0.12, 1.4),
  { at: T.phew, in: 0.4, feel: 'soft', to: { px: 0, roll: 0, bend: 0, bend2: 0, py: 4, tall: 1, hp: 4, hh: 0, press: 0.02, x0: -20, x1: 0, sbr: 0 } },
  // (he hears something behind him: head snaps round; he spins round and squats with his back to us: only the shell, front on,
  // two foot tips under it; it trembles once; then his hood, eyes and fingers come up over its top edge; left, right, a grin)
  { at: T.hear, in: 0.1, feel: 'snap', to: { hy: 16, hp: 6, hh: -4, py: 0, x0: -6 } },
  { at: T.spin - 0.08, in: 0.08, feel: 'snap', to: { py: 12, press: 0.06 } },
  { at: T.spin, in: 0.005, feel: 'snap', to: { spn: 11.99 } }, { at: T.spin, in: 0.32, feel: 'soft', to: { spn: 11 } },
  { at: T.hide, in: 0.005, feel: 'snap', to: { spn: -1, bsf: 1, bhf: 0, skf: 1, px: 17, py: 110, tall: 0.92, hp: -10, hy: -30, hh: 0, x0: 10, x1: 50, a0: 96, b0: 300, a1: 74, b1: 244, press: 0.06, bss: 0.94 } },
  { at: T.hide + 0.01, in: 0.16, feel: 'pop', to: { bss: 1 } },
  { at: T.hide + 0.36, in: 0.05, feel: 'snap', to: { bsx: -4 } }, { at: T.hide + 0.41, in: 0.05, feel: 'snap', to: { bsx: 4 } },
  { at: T.hide + 0.46, in: 0.05, feel: 'snap', to: { bsx: -2 } }, { at: T.hide + 0.51, in: 0.08, feel: 'soft', to: { bsx: 0 } },
  { at: T.rise - 0.04, in: 0.04, feel: 'snap', to: { bhf: 1 } },
  { at: T.rise, in: 0.2, feel: 'pop', to: { py: -40, up: 60, tall: 1.08, hp: 12, press: 0, bhy: 0 } },
  { at: T.peekR, in: 0.14, feel: 'snap', to: { hy: -6, hx: 8 } },
  { at: T.grin, in: 0.2, feel: 'pop', to: { hy: -24, hx: 0, hp: 16, py: -46, up: 64 } },
  { at: T.turn - 0.08, in: 0.08, feel: 'snap', to: { py: 30, up: 10, tall: 0.94, press: 0.1, bhf: 0 } },
  { at: T.turn, in: 0.005, feel: 'snap', to: { bsf: 0, skf: 0, spn: 11, up: 0, px: 0, py: 10, tall: 1, hp: 0, hy: 0, x1: 0, a0: 120, b0: 260, a1: 60, b1: 300, press: 0.04 } },
  { at: T.turn + 0.005, in: 0.34, feel: 'soft', to: { spn: 11.99 } },
  { at: T.proud - 0.01, in: 0.005, feel: 'snap', to: { spn: -1 } },
    { at: T.proud, in: 0.3, feel: 'pop', to: { ...PROUD, skf: 0, hy: 0, y1: 0, heel1: 0, x1: -12 } }, { at: T.proud + 0.05, in: 0.1, feel: 'snap', to: { y1: -16, heel1: 22 } }, { at: T.proud + 0.2, in: 0.12, feel: 'pop', to: { y1: 0, heel1: 0 } }, ...bob(T.proud + 0.15, 1),
  { at: T.home, in: 0.4, feel: 'soft', to: 'rest', lag: { a0: 0.05, a1: 0.08, hp: 0.06 } },
];

export const turtleD: Costume = {
  id: 'turtleD', who: { body: 2, skin: 3, hair: 1, eyes: 2, brows: 3 }, stance: STANCE, heads: [0], swaps: [],
  film: { bg: 'CFEDEA', at: [70, 50], high: 560 },
  spin: { n: 12, face: 'whoa', hands: ['fist', 'fist'], pose: { head: { x: 0, turn: 10, tilt: -4, gaze: [0.99, -0.05] } } },
  own: (F) => { const [cx, gy] = spot(F); return { wsh: { on: 'chest', at: F.rests.chest }, cov: { on: 'world', at: [cx, gy, 0] }, low: { on: 'world', at: [cx, gy, 0] }, csh: { on: 'world', at: [cx, gy, 0] }, bsh: { on: 'world', at: [cx, gy, 0] } }; },
  body(f, F, k) {
    const v = F.view, legs = F.pose.legs, L = legTube([24, 23, 19, 16, 15]), D = legs.map((q) => tube(L.pts(q), L.w, v, 9)), torso = TORSO.outline(v), collarD = COLLAR.outline(v, undefined, fur(3, 80, 24, v.deg, 40, 3));
    const plate = TORSO.patch(soften([[-26, 66], [-30, 90], [-34, 116], [-30, 140], [-16, 154], [0, 157], [16, 154], [30, 140], [34, 116], [30, 90], [26, 66]], 7), v);
    const seams = [96, 120, 142].map((y) => fill(TORSO.patch([[-36, y - 1.6], [36, y - 1.6], [36, y + 1.6], [-36, y + 1.6]], v), '#D6A85A', ' fill-opacity=".6"')).join('') + fill(TORSO.patch([[-1.4, 70], [1.4, 70], [1.4, 152], [-1.4, 152]], v), '#D6A85A', ' fill-opacity=".45"');
    const belly = mass([plate], BELLY, { dx: -8, dy: -7, hi: 0, inner: inside(plate, seams) });
    const lipArt = mass([LIP.outline(v)], RIM, { ...lit(shadeOf(LIP, v, 0.34), 'horn', RIM) }), domeArt = mass([poly(eggOf(v))], SHELLT, { shine: fill(poly(oval(v.at([-30, -60, -150])[0], v.at([-30, -60, -150])[1], 34, 52, 24, -0.5)), '#BFD8FF', ' fill-opacity=".35"'), over: scutes(v) }); const shell = lipArt + domeArt;
    const strap = (d: number) => { const over = TORSO.patch(soften([[d * 22, 54], [d * 50, 50], [d * 86, 50], [d * 112, 56], [d * 110, 68], [d * 84, 62], [d * 50, 62], [d * 36, 60]] as P2[], 6), v), band = TORSO.patch(soften([[d * 22, 54], [d * 26, 80], [d * 30, 110], [d * 30, 138], [d * 44, 138], [d * 44, 110], [d * 40, 80], [d * 36, 54]] as P2[], 6), v), buckle = TORSO.patch([[d * 26, 102], [d * 48, 102], [d * 48, 114], [d * 26, 114]] as P2[], v), hole = TORSO.patch([[d * 31, 105], [d * 43, 105], [d * 43, 111], [d * 31, 111]] as P2[], v); return mass([over, band], STRAP, { dx: -4, dy: -3, over: fill(buckle, '#D9A441') + fill(hole, '#5A3A22') + line(buckle, '#6A4316', 2.4) }); };
    const home = F.pose.head?.gaze?.[0] !== 0.99, Hs = house(F, domeArt, v), Bk = backShell(F), far = F.far, near = F.near, trunkDeep = deepLathe(TORSO, v), nearLeg = deepEgg([22, 160, 4], [30, 60, 28], v), wraps = [0, 1].map((i) => ankleWool(k, i as 0 | 1, BELLY, { w: 21, points: 6 })), foot = (i: 0 | 1) => k.foot(i, padFoot(k, i, SEA, '#F3D7A0', { long: 0.95, cast: [shift(wraps[i].D, 2, 4)] })), wrap = (i: 0 | 1) => ({ name: `wrap${i}`, svg: wraps[i].svg, on: `cuff${i}`, cell: 40 });
    return [
      ...k.floor(),
      { name: 'shell', svg: shell, deep: deepLathe(DOME, v), on: 'wsh', cell: 8, fade: 'bk' },
      { name: 'straps', svg: strap(-1) + strap(1), deep: (x, y) => trunkDeep(x, y) + 4, on: (p) => F.trunk(p[1]), cell: 8 },
      ...k.hand(0), k.arm(0, [16, 13.5, 12], SEA), woolCuff(k, 0, BELLY, { c: 16, open: openTo(k, 0), points: 5, down: 10 }),
      { name: 'legFar', svg: mass([D[far]], SEA, { dx: -10, dy: -6, cast: [shift(torso, 3, 9), pinch(v, legs[far])] }), on: (p) => F.leg(far, p[0], p[1]), cell: 7 }, foot(far), wrap(far),
      { name: 'body', svg: mass([torso, D[near]], SEA, { dx: -99, dy: 0, cast: [shift(collarD, 3, 8), pinch(v, legs[near])], dusk: SEAWARM }), deep: (x, y) => trunkDeep(x, y) * (1 - soft((y - 134) / 26)) + nearLeg(x, y) * soft((y - 134) / 26), on: (p) => (p[1] < 134 ? F.trunk(p[1]) : F.leg(near, p[0], p[1])), morph: [k.breath()], cell: 6.5 }, foot(near), wrap(near),
      { name: 'belly', svg: belly, deep: (x, y) => trunkDeep(x, y) + 2, on: (p) => F.trunk(p[1]), cell: 8 },
      { name: 'collar', svg: mass([collarD], RIM, { dx: -99, dy: 0, lit: [shift(COLLAR.outline(v), -22, 6)], cast: [headShade(f, v, F.pose, 4, 13)] }), deep: deepLathe(COLLAR, v), on: 'chest', cell: 10 },
      'head',
      ...k.hand(1), k.arm(1, [16, 13.5, 12], SEA), woolCuff(k, 1, BELLY, { c: 16, open: openTo(k, 1), points: 5, down: 10 }),
      ...(home ? [
        { name: 'skirt', svg: Hs.skirt, on: 'low', placed: true, cell: 60, fade: 'skf', box: Hs.box },
        { name: 'cshadow', svg: Hs.shadow, on: 'csh', placed: true, cell: 40, fade: 'csf' },
        { name: 'house', svg: Hs.shell, on: 'cov', placed: true, cell: 30, fade: 'shf' },
        { name: 'hideout', svg: Hs.dark, on: 'cov', placed: true, cell: 30, fade: 'dk' },
        { name: 'backShell', svg: Bk.shell, on: 'bsh', placed: true, cell: 30, fade: 'bsf' },
        { name: 'backHands', svg: Bk.hands, on: 'bsh', placed: true, cell: 30, fade: 'bhf' },
      ] : []),
    ];
  },
  head(f, v, k, s) {
    const z = (p: P3) => v.z(p), nos = v.c > -0.1 ? [-1, 1].map((d) => fill(SKULL.patch(soften(oval(d * 9, -56, 2.6, 1.6, 8), 2), v), INK, ' fill-opacity=".7"')).join('') : '';
    void z; void nos; void spots; void hoodEye; void EYE; void k; void s;
    return HOOD.pieces(f, v, {});
  },
  play: {
    open: OPEN, loop: LOOP, base: { sbl: 0, bsf: 0, bhf: 0, bss: 1, bsx: 0, bhy: 0, spn: -1, lid: 0.1, y1: -14, heel1: 24, pin0: 0, pin1: 0, sby: 0, sbr: 0, shf: 0, skf: 0, dk: 0, shs: 1, shy: 0, shx: 0, shr: 0 }, beats,
    faces: {
      hide: { xp: 'think', gaze: [0, 0.6], act: { mouth: 'flat' } },
      pop: { xp: 'wow', gaze: [-0.4, -0.3], act: { mouth: 'part' } },
      haul: { xp: 'think', gaze: [-0.8, -0.05], act: { mouth: 'flat' } },
      whoa: { xp: 'wow', gaze: [0.2, -0.7], act: { mouth: 'oh' } },
      phew: { xp: 'happy', gaze: [-0.4, 0.2], act: { mouth: 'smile', low: [0.4, 0.4] } },
      peek: { xp: 'wow', gaze: [-0.9, -0.1], act: { mouth: 'flat' } }, peekR: { xp: 'wow', gaze: [0.9, -0.1], act: { mouth: 'flat' } },
      proud: { xp: 'happy', gaze: [-0.5, -0.3], act: { mouth: 'smile' } },
      grinB: { xp: 'happy', gaze: [-0.4, 0], act: { mouth: 'smile' } },
      over: { xp: 'wow', gaze: [-0.35, 0.05], act: { mouth: 'flat', brow: [[0.8, -0.4, 0.7], [0.8, 0.4, 0.7]] } },
      strain: { xp: 'think', gaze: [-0.5, 0.45], act: { mouth: 'puff', low: [0.3, 0.3] } },
      slip: { xp: 'wow', gaze: [-0.3, 0.6], act: { mouth: 'part' } },
      grip: { xp: 'think', gaze: [-0.9, 0.1], act: { mouth: 'oh' } },
    },
    mood: [[0, 'hide'], [1.66, 'pop'], [2.1, 'haul'], [T.step + 0.2, 'strain'], [T.step2 - 0.05, 'haul'], [T.step2 + 0.22, 'strain'], [T.step2 + 0.9, 'haul'], [T.back - 0.06, 'whoa'], [T.catch + 0.1, 'grip'], [T.phew + 0.1, 'phew'], [T.hear - 0.04, 'whoa'], [T.rise, 'over'], [T.peek + 0.12, 'peek'], [T.peekR, 'peekR'], [T.grin, 'grinB'], [T.proud, 'proud'], [T.home + 0.1, 'haul']],
    hands: [[[0, 'fist']], [[0, 'fist']]],
    pins: (t) => { const r = t < OPEN ? 0 : (t - OPEN) % LOOP, k = (u: number) => Math.min(1, Math.max(0, (r - u) / 0.25)), a = k(0.3) - k(1.1), y = (i: number) => 74 + 34 * (i ? 1 - a : a); return [{ on: 'chest', at: [-40, y(0), 26] }, { on: 'chest', at: [44, y(1), 30] }]; },
    own(q) {
      const { P, F, C } = q, [cx, gy] = spot(F);
      P.cov = mat(grown(turned(C.shr), C.shs, C.shs), [cx + C.shx, gy - C.shy, 0] as V3);
      P.low = mat(grown(turned(0), 1, 1), [cx, gy, 0] as V3);
      P.bsh = mat(grown(turned(C.bsx * 0.5), C.bss, 2 - C.bss), [cx + C.bsx, gy, 0] as V3);
      { const W = P.wsh; P.wsh = mat(mul(W, turned(C.sbr)), [W[9], W[10] - C.sby - C.sbl, W[11]] as V3); }
      // (binary swaps: the copy on the floor, the hideout, or the shell he wears; never two at once)
      const on = C.shf > 0.5, dk = C.dk > 0.5, bs = C.bsf > 0.5; q.p.shf = on ? 1 : 0; q.p.dk = dk && !on ? 1 : 0; q.p.bsf = bs ? 1 : 0; q.p.bhf = bs && C.bhf > 0.5 ? 1 : 0; q.p.spin = C.spn >= 0 ? Math.floor(C.spn) % 12 : -1; q.p.bk = on || dk || bs ? 0 : 1; q.p.skf = Math.max(0, Math.min(1, C.skf));
      { const lift = Math.max(0, C.shy - (SHY - GAP)), k = Math.max(0.45, 1 - lift / 90); P.csh = mat(grown(turned(0), k, k), [cx + C.shx, gy + Math.max(14, -C.shy), 0] as V3); q.p.csf = on || dk ? Math.max(0.25, k) : 0; }
      watch(q, [[0, 1], [1.7, 0], [T.back, 3], [T.catch, 0], [T.peek, 2], [T.proud, 0]], [2.2, T.step + 2.2, T.phew + 0.3, T.proud + 0.5]);
    },
  },
};
export type { Pose };
void poly;
