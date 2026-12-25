// The Fennec (rare), worn by a girl. One clear shape in plain black: two ears bigger than the whole head, a small slim body
// up on its toes, a great brush of a tail. Two colours, pale apricot and cream, and one accent, a teal kerchief.
// Its feeling: curious, then startled. Its joke: the ears hear first and drag her round; when she is sad they droop.
// It arrives: two ear tips come up over the floor's edge, then the rest.
import { Egg, Lathe, View, curve, fill, inside, leaf, line, mass, oval, poly, rope, shift, soften, type P2, type P3, type Tone } from '../../costume3d';
import { headShade } from '../common';
import { deepEgg, deepLathe, type Costume, type Art, type Kit, type Move, type Piece, type Pose } from '../kit/build';
import { flat, grown, soft, turned, type Frame, type Stance, type SuitPose } from '../kit/frame';
import { mat, type V3 } from '../../rig/skeleton';
import { Hood, LOOKS, ankleWool, fur, hoodEye, legTube, lock, padFoot, pinch, watch, woolCuff, openTo, type EyeSpec } from '../kit/parts';
import { tube } from '../../costume3d';

const FUR: Tone = { c: '#F5BD7E', sh: '#B4501E', op: 0.38, hi: '#FFDDAE' }, CREAM: Tone = { c: '#FFF1DC', sh: '#CF8350', op: 0.36, hi: '#FFFFFF' };
const PINK: Tone = { c: '#F6AE9C', sh: '#B4554C', op: 0.4, hi: '#FFC9B8' }, TEAL: Tone = { c: '#1CA59B', sh: '#0A4A57', op: 0.46, hi: '#5AD6C8' };
const TIP = '#6B3B27', INK = '#2C1913', WARM: P3 = [0.86, 0.7, 0.62];

const TORSO = new Lathe([[48, 22, 21], [62, 30, 28, 0, 0], [82, 33, 31, 0, 1], [104, 35, 34, 0, 3], [124, 37, 37, 0, 5], [142, 36, 34, 0, 3], [155, 26, 24, 0, 1], [161, 0, 0]]);
const SHELL = new Lathe([[-100, 0, 0, 0, -6], [-94, 34, 33, 0, -6], [-78, 57, 56, 0, -5], [-50, 69, 68, 0, -3], [-14, 72, 70, 0, -2], [22, 69, 63, 0, 1], [46, 58, 52, 0, 4], [62, 46, 41, 0, 4], [68, 32, 28, 0, 4]]);
const COLLAR = new Lathe([[52, 36, 34, 0, 3], [60, 45, 43, 0, 3], [70, 47, 45, 0, 2], [84, 43, 42, 0, 2]]);
const HOOD = new Hood({ shell: SHELL, tone: FUR, open: [54, 51, 6], rim: [63, 60, 4], rimTone: { ...FUR, c: '#FFD8A4', hi: '#FFEED2' }, lining: '#5C281C', well: '#D98F52', dusk: WARM });
const EYE: EyeSpec = { at: [29, -80, 42], r: 19, dir: [0.3, 0.02, 0.95], w: 15, h: 18, iris: '#4A2A1A', ball: { ...FUR, sh: '#E9A564' }, lid: '#E2A062', lit: '#F5BD7E', ink: INK, slant: 0.8, pupil: [0.3, 0.36] };

// ---------- the ears: great pointed leaves on planes leaning out from the top of the hood
const EU = (d: number): P3 => { const l = Math.hypot(0.46, 1, 0.12); return [(d * 0.46) / l, -1 / l, -0.12 / l]; };
const EA = (d: number): P3 => { const l = Math.hypot(1, 0.46); return [1 / l, (d * 0.46) / l, 0]; };
const EB = (d: number): P3 => [d * 32, -90, -12];
const onEar = (d: number, u: number, w: number, out = 0): P3 => { const U = EU(d), A = EA(d), B = EB(d), cup = 9 * (1 - Math.min(1, (u / 40) ** 2)) * Math.min(1, w / 40); return [B[0] + A[0] * u + U[0] * w, B[1] + A[1] * u + U[1] * w, B[2] + A[2] * u + U[2] * w - cup + out]; };
const EK = 1.16, EAR = (d: number): P3[] => [0, 46, 92, 148 * EK].map((w) => onEar(d, 0, w));
const EDGE: P2[] = [[-31, 0], [-34, 22], [-31, 52], [-20, 88], [-7, 116], [0, 128], [8, 114], [21, 84], [31, 48], [32, 20], [29, 0], [0, -12]].map(([u, w]) => [u * 1.3, w * EK] as P2);
function ear(v: View, d: number): string {
  const ring = (k: number, dw: number, out: number) => poly(soften(EDGE.map(([u, w]): P2 => v.at(onEar(d, u * k, w * k + dw, out))), 5));
  const fluff = [0, 1, 2].map((k) => lock(v, [onEar(d, (k - 1) * 14, 6, 7), onEar(d, (k - 1) * 17, 26 + k * 3, 7), onEar(d, (k - 1) * 14, 48 + k * 4, 7)], 8.6 - k * 0.6)).join('');
  const tip = poly(soften([onEar(d, -50, 104 * EK), onEar(d, 0, 96 * EK, 1), onEar(d, 50, 104 * EK), onEar(d, 0, 170 * EK)].map((p) => v.at(p)), 4));
  return mass([ring(1, 0, 0)], FUR, { dx: -6, dy: -5, inner: inside(ring(1, 0, 0), fill(tip, TIP)) + mass([ring(0.64, 13, 2)], PINK, { dx: -4, dy: -4, inner: fill(fluff, CREAM.c) }) });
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
  const bridge = new Egg([0, -72, 58], [19, 15, 30], 14), mid = new Egg([0, -66, 88], [13, 11, 25], 10), tip = new Egg([0, -62, 112], [8.6, 8, 16], 8), nose = new Egg([0, -63.5, 127], [7.6, 6.3, 5.5], 6), chin = new Egg([0, -55, 98], [10, 7, 30], 6);
  const D = [bridge.outline(v), mid.outline(v), tip.outline(v)], mouth = v.c > -0.2 ? fill(leaf(soften([v.at([-7, -56, 112]), v.at([0, -54.5, 121]), v.at([7, -56, 112])], 7), 2.8, true), INK) : '';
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

const TAIL: P3[] = [[0, 140, -28], [0, 152, -58], [0, 142, -94], [0, 114, -122], [0, 78, -134], [0, 44, -124], [0, 22, -102]];
function tailArt(P: P2[]): string {
  const S = soften(P, 20), m = S.length - 1, W = S.map((_, i) => { const t = i / m; return Math.max(0.4, 31 * (0.28 + 0.72 * Math.sin(Math.min(1, t * 1.7) * Math.PI / 2)) * (1 - t ** 3.2)); }), k = Math.round(m * 0.76);
  return mass([rope(S, W)], FUR, { dx: -7, dy: -5, inner: fill(rope(S.slice(k), W.slice(k)), TIP) + fill(leaf(soften(S.slice(3, k - 4).map(([x, y]): P2 => [x + 8, y + 6]), 7), 10), CREAM.c, ' fill-opacity=".9"') });
}

// ---------- the burrow she comes out of: the dark hole and the mound behind it, the front lip of sand in front of all of her,
// grains thrown up when she springs. All on bones of their own that hold to the world; the mound flattens into the floor.
const SAND: Tone = { c: '#F3D7A2', sh: '#C08850', op: 0.42, hi: '#FFF0CF' };
const hole = (F: Frame) => { const a = F.ankle; return [(a[0][0] + a[1][0]) / 2, F.ground] as P2; };
function burrow(F: Frame) {
  const [cx, gy] = hole(F), rx = 80, ry = 16, P = (pts: P2[]) => poly(soften(pts.map(([x, y]): P2 => [cx + x, gy + y]), 8));
  const back = mass([P([[-128, 8], [-104, -12], [-64, -26], [0, -32], [64, -26], [104, -12], [128, 8]])], SAND, { dx: -10, dy: -6 }) + fill(poly(oval(cx, gy - 6, rx, ry, 48)), '#4A2C1A') + fill(poly(oval(cx, gy - 9, rx * 0.86, ry * 0.62, 40)), '#2E190E');
  const front = mass([P([[-400, 5], [-300, 5], [-rx - 24, 5], [-rx, -6], [-40, 4], [0, 9], [40, 4], [rx, -6], [rx + 24, 5], [300, 5], [400, 5], [400, 110], [-400, 110]])], SAND, { dx: -8, dy: -5, cast: [P([[-58, -3], [0, 6], [58, -3], [0, 12]])] });
  const grains = [[-30, -20, 4], [-12, -34, 3], [8, -26, 4.5], [24, -38, 3], [40, -18, 3.5], [-44, -36, 2.6], [52, -30, 2.4]].map(([x, y, r]) => fill(poly(oval(cx + x, gy + y, r, r * 0.86, 12)), SAND.c)).join('');
  return { back, front, grains };
}

/** Up on her toes, leaning in, the near hand up open beside her (listening), the far one at her chest. */
const STANCE: Stance<SuitPose> = { deg: -40, kid: true, pose: {
  still: true, xp: 'wow', post: { hip: -8, chest: 8, hips: 0.1, shoulders: -0.1 },
  arms: [{ s: [-30, 80, 0], e: [-58, 112, 8], h: [-64, 64, 18] }, { s: [30, 76, 0], e: [78, 96, 4], h: [114, 56, 8] }],
  legs: [[[-17, 140, 2], [-22, 168, 14], [-22, 199, 2]], [[19, 140, 0], [32, 168, 16], [38, 199, -10]]], feet: [{ yaw: 8, heel: 24 }, { yaw: 30, heel: 30 }],
  head: { x: 2, turn: 4, tilt: -8, gaze: [-0.6, -0.4] },
} };

// ---------- the scene
// Opening: two ear tips over the bottom edge; they turn about, the eyes come up to look, and she springs up onto her toes.
// Then: a sound to the right drags her round by the ears; one to the left whips her back; both ears forward, she stretches
// up to hear... nothing. The ears droop, all of her sinks with them. A tiny sound: one ear springs up, then the other, she
// lights up, home.
const OPEN = 2.4, LOOP = 7.6, T = { hear: OPEN + 0.55, lean: OPEN + 0.72, other: OPEN + 2.05, whip: OPEN + 2.16, tall: OPEN + 3.05, none: OPEN + 4.1, droop: OPEN + 4.35, sigh: OPEN + 5.2, tick: OPEN + 6.0, perk: OPEN + 6.12, home: OPEN + 6.62 };
/** Dragged to her right by the ears: up on the near toes, the head first, the far arm flung out. */
const LEAN: Pose = { px: 13, py: 3, roll: 9, bend: 6, bend2: 6, twist: 10, hy: 12, hr: 12, hx: 7, a0: 168, b0: 214, a1: 28, b1: 296, heel0: 40, heel1: 12, e0: 0.32, e1: 0.5, tail: 0.6, life: 0.3 };
/** Whipped back the other way, further. */
const WHIP: Pose = { px: -9, py: 2, roll: -8, bend: -6, bend2: -5, twist: -13, hy: -8, hr: -12, hx: -6, a0: 168, b0: 238, a1: 62, b1: 330, heel0: 8, heel1: 42, x0: -5, e0: -0.55, e1: -0.32, tail: -0.4, life: 0.3 };
/** Both ears forward, all of her up on her toes, chin up, the near hand cupped high. */
const TALL: Pose = { px: 0, py: -13, roll: 2, bend: 2, bend2: -3, twist: 4, tall: 1.07, press: -0.03, hy: 6, hr: 0, hp: 9, hx: 0, hh: -4, a0: 158, b0: 238, a1: 18, b1: 286, heel0: 46, heel1: 46, x0: 0, e0: 0.12, e1: -0.12, tail: 0.3 };
/** Nothing. The ears droop to the sides, the shoulders fall, the head goes down with them. */
const SAD: Pose = { px: 4, py: 9, roll: -3, bend: -9, bend2: -11, twist: 0, tall: 0.95, press: 0.02, hy: 4, hr: -8, hp: -10, hx: 2, hh: 10, s0: 6, s1: 6, a0: 118, b0: 150, a1: 62, b1: 392, heel0: 0, heel1: 0, e0: -0.4, e1: 0.3, lid: 0.42, tail: -0.9, life: 0.45 };

const beats: Move[] = [
  // (the opening: everything below the bottom edge but the ear tips)
  { at: -0.05, in: 0.01, feel: 'snap', to: { up: -440, e0: 0.8, e1: -0.3 } },
  { at: 0.3, in: 0.22, feel: 'pop', to: { up: -385 } },
  { at: 0.72, in: 0.12, feel: 'snap', to: { e0: 0.6, e1: -0.42 } },
  { at: 1.0, in: 0.12, feel: 'snap', to: { e0: 0.9, e1: -0.12 } },
  { at: 1.22, in: 0.24, feel: 'soft', to: { up: -318, e0: 0.55, e1: -0.25, hy: 6 } },
  { at: 1.66, in: 0.12, feel: 'soft', to: { press: 0.06, e0: -0.5, e1: 0.5 } },
  { at: 1.8, in: 0.24, feel: 'pop', to: { up: 12, press: -0.05, e0: 0.15, e1: -0.15, tail: 0.8, heel0: 40, heel1: 40 } },
  { at: 2.06, in: 0.13, feel: 'pop', to: { up: 0, press: 0.05, e0: -0.35, e1: 0.35, heel0: 0, heel1: 0 } },
  { at: 2.2, in: 0.22, feel: 'soft', to: { press: 0, hy: 0, e0: 0, e1: 0, tail: 0, heel0: 0, heel1: 0 } },
  // (the round)
  { at: T.hear, in: 0.1, feel: 'snap', to: { e1: 0.55, e0: 0.2 } },
  { at: T.lean, in: 0.3, feel: 'pop', to: LEAN, lag: { e0: 0, e1: 0, hy: 0.02, hr: 0.04, px: 0.08, roll: 0.1, bend: 0.12, a0: 0.14, a1: 0.12 } },
  { at: T.other, in: 0.08, feel: 'snap', to: { e0: -0.6, e1: -0.2 } },
  { at: T.whip, in: 0.26, feel: 'snap', to: WHIP, lag: { e0: 0, e1: 0, hy: 0, hr: 0.02, px: 0.06, twist: 0.05, roll: 0.08, a0: 0.1, a1: 0.12, b1: 0.16 } },
  { at: T.tall, in: 0.3, feel: 'pop', to: TALL, lag: { e0: 0, e1: 0.03, hp: 0.04, py: 0.06, heel0: 0.08, heel1: 0.08 } },
  { at: T.none, in: 0.3, feel: 'soft', to: { e0: -0.35, e1: 0.3, hp: 3, py: -8, heel0: 30, heel1: 30 } },
  { at: T.droop, in: 0.55, feel: 'soft', to: SAD, lag: { e0: 0, e1: 0, hp: 0.06, hh: 0.08, py: 0.12, bend: 0.14, s0: 0.16, s1: 0.16, a0: 0.18, a1: 0.2 } },
  // (the ears give up one after the other, folding at the root, each with a little bounce)
    { at: T.droop + 0.15, in: 0.14, feel: 'snap', to: { e0: -0.9, fl0: 1, fb0: 0.7 } },
  { at: T.droop + 0.29, in: 0.4, feel: 'pop', to: { fb0: 0, e0: -0.3 } },
  { at: T.droop + 0.65, in: 0.14, feel: 'snap', to: { e1: 0.9, fl1: 1, fb1: -0.7 } },
  { at: T.droop + 0.79, in: 0.4, feel: 'pop', to: { fb1: 0, e1: 0.3 } },
  // (a breath in, and out: still sad)
  { at: T.sigh, in: 0.3, feel: 'soft', to: { tall: 0.98, s0: 2, s1: 2, hh: 6, hp: -5, py: 5 } },
  { at: T.sigh + 0.36, in: 0.4, feel: 'soft', to: { tall: 0.94, s0: 8, s1: 8, hh: 12, hp: -12, py: 10 } },
  { at: T.tick, in: 0.1, feel: 'snap', to: { fl1: 0, e1: 0.5, fb1: 0, lid: 0.1, hp: -4 } },
  { at: T.perk, in: 0.1, feel: 'snap', to: { fl0: 0, e0: -0.5, fb0: 0 } },
  { at: T.perk + 0.06, in: 0.26, feel: 'pop', to: { ...TALL, py: -6, tall: 1.03, heel0: 30, heel1: 30, e0: 0.3, e1: -0.3, tail: 1, lid: 0, hp: 6, s0: 0, s1: 0, hh: -2, a0: 196, b0: 236, a1: -4, b1: 268 }, lag: { e0: 0, e1: 0, hp: 0.03, py: 0.05 } },
  { at: T.home, in: 0.42, feel: 'soft', to: 'rest', lag: { e0: 0.06, e1: 0.1, tail: 0.12 } },
];

const base: Costume = {
  id: 'fennecA', who: { body: 3, skin: 2, hair: 5, eyes: 2 }, stance: STANCE, heads: [0], swaps: [],
  film: { bg: 'D3EEE6', at: [10, -38], high: 520 },
  own: (F) => { const [cx, gy] = hole(F); return { mound: { on: 'world', at: [cx, gy, 0] }, sand: { on: 'world', at: [cx, gy - 10, 0] } }; },
  chains(F) {
    const B = (...p: P3[]) => F.body(...p);
    return {
      tail: { on: 'pelvis', s: { pts: B(...TAIL).map(flat), firm: [22, 13], keep: 0.6, most: 0.32 } },
      ear0: { on: 'head', s: { pts: F.inHead(...EAR(-1)), firm: [40, 26], keep: 0.42, most: 0.4 } },
      ear1: { on: 'head', s: { pts: F.inHead(...EAR(1)), firm: [40, 26], keep: 0.42, most: 0.4 } },
      flop0: { on: 'head', s: { pts: F.inHead(...FLOP(-1)), firm: [40, 26], keep: 0.58, most: 0.3 } },
      flop1: { on: 'head', s: { pts: F.inHead(...FLOP(1)), firm: [40, 26], keep: 0.58, most: 0.3 } },
    };
  },
  body(f, F, k) {
    const v = F.view, legs = F.pose.legs, L = legTube([21, 20, 16.5, 13.5, 12.5]), D = legs.map((q) => tube(L.pts(q), L.w, v, 9)), torso = TORSO.outline(v), collarD = COLLAR.outline(v, undefined, fur(3, 80, 28, v.deg, 40, 4));
    const tail = tailArt(TAIL.map((p) => v.at(p))), Bu = burrow(F);
    const bib = mass([TORSO.patch(soften([[-30, 56], [-27, 76], [-38, 96], [-48, 116], [-42, 136], [-20, 150], [0, 153], [20, 150], [42, 136], [48, 116], [38, 96], [27, 76], [30, 56]], 7), v)], CREAM, { dx: -8, dy: -7, hi: 0 });
    const [h, kn, a] = legs[F.near].map((p) => v.at(p)), side = [52, 72, 92, 112, 126].map((y): P2 => [v.x(TORSO.pt(Math.round(-v.deg) + 33 + (y > 100 ? (y - 100) * 0.35 : 0), y)), y]), day = poly([...soften([...side, [h[0] + 11, h[1] + 8], [kn[0] + 8, kn[1] - 2], [(kn[0] + a[0]) / 2 + 6, (kn[1] + a[1]) / 2], [a[0] + 4, a[1] + 8]], 9), [-260, 240], [-260, 40]]);
    const far = F.far, near = F.near, trunkDeep = deepLathe(TORSO, v), nearLeg = deepEgg([22, 160, 4], [30, 60, 28], v), wraps = [0, 1].map((i) => ankleWool(k, i as 0 | 1, CREAM, { w: 19, points: 7 })), foot = (i: 0 | 1) => k.foot(i, padFoot(k, i, FUR, '#F3C9B0', { long: 0.9, cast: [shift(wraps[i].D, 2, 4)] })), wrap = (i: 0 | 1) => ({ name: `wrap${i}`, svg: wraps[i].svg, on: `cuff${i}`, cell: 40 });
    return [
      ...k.floor(),
      { name: 'burrow', svg: Bu.back, on: 'mound', placed: true, cell: 40 },
      { name: 'tail', svg: tail, on: (p) => F.onChain('tail', p), cell: 7 },
      ...k.hand(0), k.arm(0, [15, 12.5, 11], FUR), seat(k, 0, woolCuff(k, 0, CREAM, { c: 15, open: openTo(k, 0) })),
      { name: 'legFar', svg: mass([D[far]], FUR, { dx: -10, dy: -6, cast: [shift(torso, 3, 9), pinch(v, legs[far])] }), on: (p) => F.leg(far, p[0], p[1]), cell: 7 }, foot(far), wrap(far),
      { name: 'body', svg: mass([torso, D[near]], FUR, { dx: -99, dy: 0, lit: [day], cast: [shift(collarD, 3, 8), pinch(v, legs[near])], inner: bib, dusk: WARM }), deep: (x, y) => trunkDeep(x, y) * (1 - soft((y - 134) / 26)) + nearLeg(x, y) * soft((y - 134) / 26), on: (p) => (p[1] < 134 ? F.trunk(p[1]) : F.leg(near, p[0], p[1])), morph: [k.breath()], cell: 6.5 }, foot(near), wrap(near),
      { name: 'collar', svg: mass([collarD], TEAL, { dx: -99, dy: 0, lit: [shift(COLLAR.outline(v), -22, 6)], cast: [headShade(f, v, F.pose, 4, 13)] }), deep: deepLathe(COLLAR, v), on: 'chest', cell: 10 },
      'head',
      ...k.hand(1), k.arm(1, [15, 12.5, 11], FUR), seat(k, 1, woolCuff(k, 1, CREAM, { c: 15, open: openTo(k, 1) })),
      { name: 'lip', svg: Bu.front, on: 'mound', placed: true, cell: 40, box: [hole(F)[0] - 404, F.ground - 14, 808, 128] }, { name: 'grains', svg: Bu.grains, on: 'sand', placed: true, cell: 40 },
    ];
  },
  head(f, v, k, s) {
    const z = (p: P3) => v.z(p), M = muzzle(v), earZ = (i: number) => z([i ? 50 : -50, 0, -14]), earP = (i: number) => [k.hang(`ear${i}`, ear(v, i ? 1 : -1), { deep: () => earZ(i), when: { by: `flop${i}`, is: 0 } }), k.hang(`flop${i}`, flopArt(v, i ? 1 : -1), { deep: () => earZ(i) + 30, when: { by: `flop${i}`, is: 1 } })], behind = [0, 1].filter((i) => earZ(i) < -2);
    const fringe = mass([lock(v, [[-2, -46, 52], [-16, -38, 56], [-30, -24, 54], [-38, -8, 48]], 12), lock(v, [[10, -46, 52], [2, -36, 57], [-4, -26, 57]], 8)], { c: '#4A2A1C', sh: '#1E0E08', op: 0.5, hi: '#7A4A32' }, { dx: -3, dy: -3 });
    const [well, face, hood] = HOOD.pieces(f, v, { cast: M.D.map((d) => shift(d, 9, 12)), rimCast: M.D.map((d) => shift(d, 6, 12)), on: streak(v) });
    const front: [number, ReturnType<typeof hoodEye>][] = [
      [z([-34, 0, 38]), foxEye(0, v, k, s)], [z([34, 0, 38]), foxEye(1, v, k, s)],
      [z([0, 0, 60]) + 40, [{ name: 'muzzle', svg: M.svg, deep: deepEgg([0, -66, 90], [19, 15, 56], v), on: 'head', cell: 10 }]],
    ];
    return [...behind.flatMap(earP), well, face, { name: 'fringe', svg: fringe, deep: () => z([0, 0, 60]), on: 'head', cell: 12 }, hood, ...[0, 1].filter((i) => !behind.includes(i)).flatMap(earP), ...front.sort((a, b) => a[0] - b[0]).flatMap((q) => q[1])];
  },
  play: {
    open: OPEN, loop: LOOP, base: { lid: 0 }, beats, lag: { tail: 0.05 },
    faces: {
      alert: { xp: 'wow', gaze: [-0.6, -0.4] }, peek: { xp: 'think', gaze: [0.6, -0.8], act: { lids: { l: [0.1, 0.1], r: [0.1, 0.1] } } }, hop: { xp: 'excited', gaze: [-0.2, -0.7], act: { mouth: 'cheer' } },
      right: { xp: 'think', gaze: [1, -0.3], act: { mouth: 'part', lids: { l: [0.04, 0], r: [0.04, 0], arch: 0.12 } } }, left: { xp: 'think', gaze: [-1, -0.25], act: { mouth: 'part', lids: { l: [0.04, 0], r: [0.04, 0], arch: 0.12 } } },
      wonder: { xp: 'wow', gaze: [0, -0.95], act: { mouth: 'oh' } }, none: { xp: 'think', gaze: [-0.5, -0.4], act: { mouth: 'flat', lids: { l: [0.28, 0.32], r: [0.28, 0.32] } } },
      sad: { xp: 'think', gaze: [-0.4, 0.95], act: { mouth: 'worry', lids: { l: [0.5, 0.72], r: [0.5, 0.72], arch: -0.12 } } }, ask: { xp: 'wow', gaze: [0.8, -0.3], act: { mouth: 'oh', lids: { l: [0.05, 0.2], r: [0.05, 0.2] } } },
      joy: { xp: 'excited', gaze: [0.3, -0.6], act: { mouth: 'cheer' } }, part: { xp: 'excited', gaze: [0, -0.5], act: { mouth: 'part' } },
    },
    mood: [[0, 'peek'], [1.7, 'part'], [1.76, 'hop'], [2.32, 'alert'], [T.hear - 0.04, 'alert/half'], [T.hear, 'right'], [T.other - 0.02, 'part'], [T.other + 0.03, 'left'], [T.tall, 'part'], [T.tall + 0.06, 'wonder'], [T.none + 0.1, 'none'],
      [T.droop + 0.1, 'none/half'], [T.droop + 0.16, 'sad'], [T.tick + 0.02, 'ask'], [T.perk + 0.1, 'part'], [T.perk + 0.16, 'joy'], [T.home + 0.3, 'part'], [T.home + 0.36, 'alert']],
    hands: [[[0, 'half'], [1.8, 'open'], [2.2, 'half'], [T.lean, 'open'], [T.tall, 'half'], [T.droop + 0.1, 'half'], [T.perk + 0.1, 'open'], [T.home + 0.2, 'half']],
      [[0, 'open'], [T.lean, 'half'], [T.whip, 'open'], [T.tall, 'half'], [T.droop + 0.1, 'half'], [T.perk + 0.1, 'open']]],
    will({ t, C, K }) {
      const flick = (a: number) => Math.max(0, 1 - Math.abs(t - a) / 0.09) * 0.25;
      for (let i = 1; i < 4; i++) { const k = i === 1 ? 1 : i === 2 ? 0.16 : 0.06; K.ear0.bend[i] = [(C.e0 - flick(OPEN + 1.6)) * k, 0]; K.ear1.bend[i] = [(C.e1 + flick(OPEN + 3.7)) * k, 0]; }
      for (let i = 1; i < 5; i++) { const k = i === 1 ? 1 : 0.35; K.flop0.bend[i] = [(C.fb0 ?? 0) * k, 0]; K.flop1.bend[i] = [(C.fb1 ?? 0) * k, 0]; }
      for (let i = 1; i < 6; i++) K.tail.bend[i] = [C.tail * (0.06 + i * 0.04) + 0.05 * Math.sin(t * 2.4 - i * 0.6) * (0.4 + C.life), 0];
    },
    own(q) {
      // (the mound flattens into the floor once she is out, then is taken away whole: flat it would be a hair's line over her feet; the grains fly up and out when she springs, then are gone)
      const { now, P, F } = q, [cx, gy] = hole(F), flatK = soft((now - 2.0) / 0.32), g = (now - 1.8) / 0.5, gk = g > 0 && g < 1 ? 1 : 0;
      P.mound = mat(grown(turned(0), 1 + flatK * 0.15, Math.max(0.001, 1 - flatK)), [cx, flatK < 1 ? gy : gy + 900, 0] as V3);
      P.sand = mat(grown(turned(0), gk ? 0.6 + g * 1.1 : 0.001, gk ? 0.6 + g * 0.7 : 0.001), [cx, gy - 10 - (gk ? 70 * g - 60 * g * g : 0), 0] as V3);
      q.p.flop0 = (q.C.fl0 ?? 0) > 0.5 ? 1 : 0; q.p.flop1 = (q.C.fl1 ?? 0) > 0.5 ? 1 : 0;
      watch(q, [[0, 2], [0.9, 0], [1.3, 3], [1.75, 1], [T.hear, 3], [T.other, 0], [T.tall + 0.05, 2], [T.none + 0.2, 1], [T.droop, 1], [T.tick, 3], [T.home + 0.3, 1]], [0.5, 2.5, T.other + 0.08, T.none + 0.5, T.home + 0.1]);
    },
  },
};


// ---------- round 2 ideas: a second creature who wants something else
// A "Caught you": a little beetle wants to sneak its ball of sand past her. Its steps are tiny, but her ears hear every one
//   and swing round to point straight at it, so it freezes mid-step, one leg in the air.
// B "Shade": a small lizard on hot sand wants the shade of her ear; each time the ear turns to a sound the shade runs off and
//   it scurries after. In the end she lowers one ear like a parasol and stays still while it naps.
const BUG: Tone = { c: '#4E3B78', sh: '#1E1638', op: 0.45, hi: '#8D78C4' }, LIZ: Tone = { c: '#9CB85E', sh: '#4C6A26', op: 0.42, hi: '#D2E79A' };
const eye = (x: number, y: number, r: number) => fill(poly(oval(x, y, r, r * 1.08, 20)), '#FFFFFF') + fill(poly(oval(x + r * 0.15, y + r * 0.1, r * 0.62, r * 0.7, 20)), '#1B1210') + fill(poly(oval(x - r * 0.12, y - r * 0.25, r * 0.26, r * 0.26, 12)), '#FFFFFF');
function beetleArt(x: number, y: number, ball: [number, number]): string {
  const legs = [[-14, 6, -30, -2], [0, 11, -2, 24], [14, 8, 22, 20]].map(([a, b, c, d]) => fill(rope([[x + a, y + b], [x + (a + c) / 2, y + b + 8], [x + c, y + d]], [4, 3.4, 3]), '#2A1E44')).join('');
  const shell = poly(soften([[x - 22, y + 6], [x - 18, y - 10], [x, y - 16], [x + 18, y - 10], [x + 22, y + 6], [x + 10, y + 12], [x - 10, y + 12]], 6));
  const head = poly(oval(x + 25, y + 2, 11, 10, 20)), horn = fill(rope([[x + 30, y - 6], [x + 34, y - 16], [x + 30, y - 22]], [4, 3, 1.5]), '#2A1E44');
  const sball = mass([poly(oval(ball[0], ball[1], 17, 16, 28))], SAND, { dx: -5, dy: -5 }) + [[-6, -4], [5, 3], [2, -8], [-4, 7]].map(([a, b]) => fill(poly(oval(ball[0] + a, ball[1] + b, 2, 1.7, 8)), '#C08850', ' fill-opacity=".7"')).join('');
  return sball + legs + mass([shell], BUG, { dx: -5, dy: -6, inner: line(`M${x} ${y - 15}L${x} ${y + 11}`, '#1E1638', 2) }) + horn + mass([head], BUG, { dx: -3, dy: -3 }) + eye(x + 27, y, 5.6) + fill(poly(oval(x + 29, y + 7, 2.4, 2.8, 10)), '#1B1210') + mass([poly(soften([[x + 12, y - 30], [x + 16, y - 22], [x + 12, y - 18], [x + 8, y - 22]], 3))], { c: '#BFE6F2', sh: '#5FA3BE', op: 0.4, hi: '#FFFFFF' }, { dx: -2, dy: -2 });
}
function lizardArt(x: number, y: number): string {
  const tail = rope(soften([[x - 30, y + 2], [x - 56, y + 4], [x - 74, y - 6], [x - 72, y - 22], [x - 60, y - 22]], 8), [12, 9, 6, 3.5, 1.5]);
  const body = poly(soften([[x - 34, y + 4], [x - 24, y - 10], [x + 4, y - 14], [x + 22, y - 10], [x + 30, y + 2], [x + 18, y + 8], [x - 20, y + 9]], 7));
  const head = poly(soften([[x + 18, y - 4], [x + 24, y - 22], [x + 40, y - 26], [x + 56, y - 18], [x + 58, y - 6], [x + 44, y + 2], [x + 26, y + 4]], 6));
  const feet = [[-22, 6, -30, 14], [-8, 7, -4, 15], [14, 6, 10, 15], [24, 4, 32, 12]].map(([a, b, c, d]) => fill(rope([[x + a, y + b], [x + c, y + d]], [6, 5]), '#7E9C44')).join('');
  const spots = [[-14, -6, 3.5], [-2, -9, 3], [10, -8, 3.2], [-26, -2, 2.6]].map(([a, b, r]) => fill(poly(oval(x + a, y + b, r, r * 0.8, 10)), '#6E8B36')).join('');
  return feet + mass([tail, body], LIZ, { dx: -5, dy: -6, inner: spots }) + mass([head], LIZ, { dx: -4, dy: -5 }) + line(`M${x + 37} ${y - 16}Q${x + 42} ${y - 11} ${x + 47} ${y - 16}`, '#1B1210', 2.4) + fill(leaf([[x + 44, y - 3], [x + 52, y - 4], [x + 57, y - 8]], 1.6, true), '#2E3B16') + line(`M${x + 62} ${y - 40}l8 0l-8 9l8 0M${x + 74} ${y - 56}l6 0l-6 7l6 0`, '#4C6A26', 2.4);
}
const shadeArt = (x: number, y: number) => fill(poly(oval(x, y, 92, 15, 36)), '#8C6A3E', ' fill-opacity=".38"');
const PIC: Record<string, (cx: number, gy: number) => string> = {
  beetle: (cx, gy) => fill(poly(oval(cx + 150, gy + 4, 46, 7, 24)), '#7A8C86', ' fill-opacity=".3"') + beetleArt(cx + 132, gy - 16, [cx + 182, gy - 14]),
  lizard: (cx, gy) => shadeArt(cx + 140, gy + 4) + lizardArt(cx + 134, gy - 6),
};
const I0 = OPEN + 7.05;
/** A: crouched low, leaning to the beetle, both ears swung round and pointing down at it, the near hand up: caught you. */
const SECRET: Move[] = [
  { at: I0, in: 0.3, feel: 'soft', to: { px: 12, py: 16, roll: 10, bend: 12, bend2: 10, twist: 10, tall: 0.92, press: 0.04, hy: 14, hr: 14, hp: -14, hx: 6, e0: 0.55, e1: 0.9, a0: 168, b0: 214, a1: 40, b1: 300, heel0: 30, heel1: 10, tail: 0.9, lid: 0 } },
];
/** B: the far ear tipped right out over the lizard like a parasol, her weight on the near leg, looking down at it, smiling. */
const SHADE: Move[] = [
  { at: I0, in: 0.3, feel: 'soft', to: { px: 6, py: 4, roll: 6, bend: 4, twist: 6, hy: 8, hr: 10, hp: -12, hx: 4, e0: 0.1, e1: 0.9, a0: 158, b0: 238, a1: 70, b1: 380, heel0: 0, heel1: 10, tail: -0.4, lid: 0.2 } },
];
function idea(id: string, pic: string, moves: Move[], face: string): Costume {
  return {
    ...base, id,
    own: (F) => { const [cx, gy] = hole(F); return { ...base.own!(F), pal: { on: 'world', at: [cx, gy, 0] } }; },
    body: (f, F, k) => { const [cx, gy] = hole(F); return [...base.body(f, F, k), { name: 'pal', svg: PIC[pic](cx, gy), on: 'pal', placed: true, cell: 40 }]; },
    play: { ...base.play, loop: LOOP + 1.4, beats: [...beats, ...moves, { at: I0 + 0.9, in: 0.4, feel: 'soft', to: 'rest' }], mood: [...base.play.mood!, [I0 + 0.1, face]], faces: { ...base.play.faces, secret: { xp: 'excited', gaze: [0.9, 0.8], act: { mouth: 'cheer' } }, shade: { xp: 'excited', gaze: [0.8, 0.7], act: { mouth: 'smile' } } } },
  };
}
export const fennecA = idea('fennecA', 'beetle', SECRET, 'secret');
export const fennecB = idea('fennecA.lizard', 'lizard', SHADE, 'shade');
