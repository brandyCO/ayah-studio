// The astronomer (outfit, woman). One shape in plain black: a long, still column of a robe, and up beside her head a great
// brass disc hung from her raised fingers by its ring, the way an astrolabe is held to the sky. Midnight blue with a few
// small gold stars, a hood of the same blue edged in brass, the disc all brass with a pierced lace of star pointers.
// Her feeling: quiet wonder. Her joke: a little star comes out above her, and every time she looks away it is somewhere else.
// She opens the way the disc does: it fills the frame, its brass lids part like an eye, and it is her eye behind it.
import { Egg, Lathe, curve, fill, inside, leaf, line, mass, oval, poly, shift, soften, type P2, type P3, type Tone } from '../../costume3d';
import { HEAD_D, headShade } from '../common';
import { COSTUME_KIT } from '../../figure';
import { mat, place, type V3 } from '../../rig/skeleton';
import { HEAD, deepLathe, type Costume, type Move, type Now, type Piece, type Pose } from '../kit/build';
import { grown, soft, turned, type Frame, type Stance, type SuitPose } from '../kit/frame';
import { leads } from '../kit/mover';
import { bareDeep, bareFace, clothCuff } from '../kit/parts';

const NIGHT: Tone = { c: '#0F5B4C', sh: '#06281F', op: 0.5, hi: '#2E8A74' }, HOODT: Tone = { c: '#14705C', sh: '#0A3A2E', op: 0.5, hi: '#43A088' };
const BRASS: Tone = { c: '#E0A93C', sh: '#7A4A12', op: 0.5, hi: '#FFD777' }, DEEPB = '#A8701E', GOLD = '#FFD25A', STAR = '#FFE68A';
const SOLE: Tone = { c: '#5A2E1A', sh: '#2A1208', op: 0.4 }, PLATE: Tone = { c: '#1A2357', sh: '#070B26', op: 0.4 };
const n = (x: number) => Math.round(x * 100) / 100, SKIN_I = 3, SKIN: Tone = { c: COSTUME_KIT.skin[SKIN_I][0], sh: COSTUME_KIT.skin[SKIN_I][1], op: 0.8 }, RING_HAND: Tone = { c: COSTUME_KIT.skin[SKIN_I][0], sh: '#5E2C12', op: 0.85 };
/** The back of the hood follows the body late (units of `hb`). */
const HOOD_TRAIL = { by: 'hb', d: (_: V3, _x: number, y: number): V3 => [Math.max(0, Math.min(1, (y - 20) / 60)) * -1, 0, 0] };

/** The robe: loose from the shoulders, falling straight and a little wider to a hem on the floor; no waist. */
const ROBE = new Lathe([[48, 26, 24], [58, 40, 35], [72, 48, 41], [100, 50, 43], [140, 54, 46], [180, 58, 49], [203, 62, 52], [207, 59, 50]]);
const HEM = 204, DEG = 14;
/** The hood round her face, under her chin, onto the shoulders. */
const HOOD = new Lathe([[-81, 0, 0], [-80, 11.2, 11.1, 0, -2], [-78, 19.2, 19.0, 0, -2], [-75, 26.8, 26.6, 0, -2], [-71, 34.1, 33.7, 0, -2], [-66, 40.8, 40.4, 0, -2], [-60, 47.0, 46.5, 0, -2], [-53, 52.4, 51.9, 0, -2], [-45, 56.9, 56.4, 0, -2], [-36, 61, 61, 0, -2], [0, 63, 60, 0, -2], [26, 60, 56, 0, -1], [44, 55, 51], [58, 50, 47], [70, 49, 45], [82, 53, 48]]);
const OPEN = oval(2, 4, 47, 47, 80), RIM = OPEN.map(([x, y]) => [(Math.asin(Math.max(-1, Math.min(1, x / HOOD.at(y).a))) * 180) / Math.PI, y] as P2);

/** Still and tall, the weight back a little; the left hand up beside her head with the disc's ring between finger and thumb,
 *  the right laid flat on her chest. */
const STANCE: Stance<SuitPose> = { deg: DEG, pose: {
  still: true, xp: 'happy', post: { hip: -6, chest: 4, hips: 0.04, shoulders: -0.06 },
  arms: [{ s: [-36, 84, 0], e: [-54, 120, 20], h: [-14, 104, 42] }, { s: [36, 84, 0], e: [86, 50, 6], h: [128, -6, 10] }],
  legs: [[[-14, 138, 0], [-14, 168, 6], [-14, 199, 8]], [[14, 138, 0], [16, 168, 4], [18, 199, 4]]], feet: [{ yaw: 10 }, { yaw: 14 }],
  head: { turn: 14, tilt: -6, gaze: [0.4, -0.5] },
} };

/** The raised arm's sleeve: wide, hanging open from the wrist with its gold lining showing, the cloth falling below the
 *  forearm. `lining` = the inside seen in the mouth (behind the hand), else the cloth with its brass hem. */
function sleeveArt(F: Frame, lining: boolean): string {
  const [, e, w] = F.arms[1], L = Math.hypot(w[0] - e[0], w[1] - e[1]), ux = (w[0] - e[0]) / L, uy = (w[1] - e[1]) / L, nx = uy, ny = -ux;
  const at = (l: number, q: number): P2 => [e[0] + ux * l + nx * q, e[1] + uy * l + ny * q], m = at(L - 4, 0);
  // (the mouth: an open oval across the wrist; the lower lip hangs, the cloth drops from it in a soft bag to below the elbow)
  const lipT = at(L - 2, 15), lipB = at(L - 10, -19), bag: P2 = [e[0] - 4, e[1] + 54], back: P2 = [e[0] - 14, e[1] + 18];
  if (lining) return mass([poly(soften([lipT, at(L + 2, 4), at(L - 2, -12), lipB, at(L - 14, -8), at(L - 12, 8)], 4))], { c: '#F2C35A', sh: '#B07A1E', op: 0.5 }, { dx: 2, dy: 2 });
  const cloth = poly(soften([at(-6, 15), at(L * 0.5, 16), lipT, at(L - 5, 4), at(L - 9, -8), lipB, at(L * 0.62, -24), [bag[0] + 12, bag[1] - 6], bag, [bag[0] - 9, bag[1] - 8], back, at(-6, -14)], 7));
  const hem = `M${n(lipT[0])},${n(lipT[1])}Q${n(at(L - 1, -3)[0])},${n(at(L - 1, -3)[1])} ${n(lipB[0])},${n(lipB[1])}`;
  const fold = `M${n(at(L * 0.55, -6)[0])},${n(at(L * 0.55, -6)[1])}Q${n(bag[0] + 2)},${n(bag[1] - 14)} ${n(bag[0] - 2)},${n(bag[1] - 2)}`;
  void m;
  return mass([cloth], NIGHT, { dx: -6, dy: -5, over: line(fold, NIGHT.sh, 2.2) + `<path d="M${n(at(L * 0.62, -24)[0])},${n(at(L * 0.62, -24)[1])}Q${n(bag[0] + 16)},${n(bag[1] - 4)} ${n(bag[0])},${n(bag[1])}" fill="none" stroke="#F2C35A" stroke-width="4.5" stroke-linecap="round"/>` + `<path d="${hem}" fill="none" stroke="${BRASS.c}" stroke-width="5" stroke-linecap="round"/>` });
}

/** A reed pen in the hand on her chest, its nib up. */
function penArt(F: Frame, from = -16): string {
  const [, e, w] = F.arms[0], a = Math.atan2(w[1] - e[1], w[0] - e[0]), c: P2 = [w[0] + Math.cos(a) * 20, w[1] + Math.sin(a) * 20], d = -1.15, ux = Math.cos(d), uy = Math.sin(d), nx = -uy, ny = ux;
  const at = (l: number, q: number): P2 => [c[0] + ux * l + nx * q, c[1] + uy * l + ny * q];
  return mass([poly([at(from, -3), at(26, -2.6), at(36, 0), at(26, 2.6), at(from, 3)])], { c: '#B9783A', sh: '#5A3010', op: 0.45, hi: '#E2A562' }, { dx: -1, dy: -1, over: fill(poly([at(30, -1), at(36, 0), at(30, 1)]), '#2A1408') + (from < 14 ? line(`M${n(at(17, -2.8)[0])},${n(at(17, -2.8)[1])}L${n(at(17, 2.8)[0])},${n(at(17, 2.8)[1])}`, '#5A3010', 1.4) : '') });
}

// ---------- the disc
const R = 58, A = 14, BIG = 3.4;
/** The disc's pieces are drawn BIG times over (sharp when it fills the frame) and carried at 1/BIG. */
const big = (c: P2, svg: string) => `<g transform="translate(${n(c[0])} ${n(c[1])}) scale(${BIG}) translate(${n(-c[0])} ${n(-c[1])})">${svg}</g>`;
const bigBox = (c: P2, x: number, y: number, w: number, h: number): [number, number, number, number] => [c[0] + (x - c[0]) * BIG, c[1] + (y - c[1]) * BIG, w * BIG, h * BIG];
/** Where the ring is (between finger and thumb) and the disc's middle, below it. */
function discAt(F: Frame): { ring: P2; c: P2 } {
  const [, e, w] = F.arms[1], a = Math.atan2(w[1] - e[1], w[0] - e[0]), ring: P2 = [w[0] + Math.cos(a) * 40, w[1] + Math.sin(a) * 40];
  return { ring, c: [ring[0], ring[1] + R + 17] };
}
/** The disc: a brass ring with its scale, the dark plate inside, the lace of the rete over it with star pointers, the sight
 *  hole in the middle; the throne on top and the ring she holds it by. */
function discArt(c: P2): string {
  const [x, y] = c, ring = (r: number) => poly(oval(x, y, r, r, 72)), hole = poly(oval(x, y, A, A, 40).reverse());
  const ticks = Array.from({ length: 36 }, (_, i) => { const a = (i * Math.PI) / 18, r0 = R - 3, r1 = R - (i % 3 ? 7 : 10); return `M${n(x + Math.cos(a) * r0)},${n(y + Math.sin(a) * r0)}L${n(x + Math.cos(a) * r1)},${n(y + Math.sin(a) * r1)}`; }).join('');
  const throne = poly(soften([[x - 15, y - R + 4], [x - 11, y - R - 8], [x - 5, y - R - 12], [x + 5, y - R - 12], [x + 11, y - R - 8], [x + 15, y - R + 4]], 4));
  const loop = `${poly(oval(x, y - R - 17, 7.5, 7.5, 30))}${poly(oval(x, y - R - 17, 4, 4, 24).reverse())}`;
  // (the rete: an off-centre ring, and from it flame-like pointers with a tiny star at each tip)
  const ec = ring(R * 0.52).replace(/(-?\d+\.?\d*),(-?\d+\.?\d*)/g, (_, a, b) => `${n(+a + 5)},${n(+b - 8)}`), ecIn = poly(oval(x + 5, y - 8, R * 0.52 - 3.6, R * 0.52 - 3.6, 60).reverse());
  const ptr = [[-0.9, 0.62], [0.35, 0.74], [2.1, 0.7], [-2.5, 0.6], [1.2, 0.56]].map(([a, k]) => { const tx = x + Math.cos(a) * R * k * 1.12, ty = y + Math.sin(a) * R * k * 1.12, bx = x + Math.cos(a) * R * 0.3, by = y + Math.sin(a) * R * 0.3, nx = -Math.sin(a) * 4, ny = Math.cos(a) * 4;
    return poly(soften([[bx + nx, by + ny], [(bx + tx) / 2 + nx * 0.8, (by + ty) / 2 + ny * 0.8], [tx, ty], [(bx + tx) / 2 - nx * 0.4, (by + ty) / 2 - ny * 0.4], [bx - nx, by - ny]], 3)) + poly(oval(tx, ty, 3.2, 3.2, 14)); }).join('');
  const plate = mass([`${ring(R - 11)}${hole}`], PLATE, { dx: 3, dy: 3, over: `<path d="${ring(R - 24)}" fill="none" stroke="#3B4A92" stroke-width="1.6"/>` });
  const rete = mass([`${ec}${ecIn}`, ptr, `${ring(A + 5)}${poly(oval(x, y, A, A, 40).reverse())}`], { ...BRASS, hi: '#FFE08F' }, { dx: -1.5, dy: -1.5 });
  const mater = mass([`${ring(R)}${poly(oval(x, y, R - 11, R - 11, 72).reverse())}`, throne, loop], BRASS, { dx: -5, dy: -4, over: line(ticks, DEEPB, 1.8) + `<path d="${ring(R - 0.5)}" fill="none" stroke="#FFE7A6" stroke-width="1.4" stroke-opacity=".6"/>` });
  return plate + rete + mater;
}
/** The alidade: a brass bar across the face of the disc with a sight vane at each end, turning about the pin. */
function alidade(c: P2): string {
  const [x, y] = c, bar = poly(soften([[x - R + 6, y - 3], [x - A - 2, y - 2.4], [x - A - 2, y + 2.4], [x - R + 6, y + 3]], 1)) + poly(soften([[x + A + 2, y - 2.4], [x + R - 6, y - 3], [x + R - 6, y + 3], [x + A + 2, y + 2.4]], 1));
  return mass([bar, poly(oval(x - R + 10, y, 3.4, 6, 14)), poly(oval(x + R - 10, y, 3.4, 6, 14))], { ...BRASS, c: '#F0BC52' }, { dx: -1, dy: -1.2 });
}
/** Its lids, for the opening (and a blink): two brass halves over the sight hole that part like an eye. */
const lidArt = (c: P2, up: boolean) => { const [x, y] = c, r = A + 1.5, P = Array.from({ length: 21 }, (_, i): P2 => { const a = Math.PI * (i / 20); return [x + Math.cos(a) * r, y + (up ? -1 : 1) * Math.sin(a) * r]; }); return mass([poly(P)], { ...BRASS, c: '#C98E2C' }, { dx: 0, dy: up ? 2 : -2 }) + line(`M${n(x - r)},${n(y)}H${n(x + r)}`, '#5A3008', 1.6); };
const LIDS = (c: P2, up: boolean) => ({ by: 'eo', d: (_: V3, _x: number, y: number): V3 => [0, up ? (c[1] - (A + 1.5) * BIG - y) : (c[1] + (A + 1.5) * BIG - y), 0] });

/** The little star: four soft points and a glow. */
const STAR0: V3 = [0, -230, 0];
const starArt = (glow = true) => { const [x, y] = STAR0, P: P2[] = []; for (let i = 0; i < 16; i++) { const a = (i * Math.PI) / 8 - Math.PI / 2, r = i % 4 === 0 ? 31 : i % 2 ? 9.5 : 14; P.push([x + Math.cos(a) * r, y + Math.sin(a) * r]); }
  const grow = (k: number) => P.map(([a, b]) => [x + (a - x) * k, y + (b - y) * k] as P2);
  return (glow ? `<circle cx="${x}" cy="${y}" r="34" fill="#FFE27A" fill-opacity=".38"/><circle cx="${x}" cy="${y}" r="20" fill="#FFF1A8" fill-opacity=".5"/>` : `<path d="${poly(soften(grow(1.42), 2))}" fill="#FFE9A0" fill-opacity=".55"/>`) + fill(poly(soften(grow(1.2), 2)), '#7A3600') + mass([poly(soften(P, 2))], { c: '#FFC22E', sh: '#E07800', op: 0.5, hi: '#FFF2A6' }, { dx: -2, dy: -2 }) + fill(poly(oval(x - 4, y - 5, 4, 3, 12)), '#FFFBE0'); };

// ---------- the scene
const O = 3.0, LOOP = 9.4;
const T = { lids: 0.55, blink: 1.45, shrink: 1.85, home: 2.55, pop: O + 0.35, look: O + 0.7, away: O + 1.55, back: O + 2.15, find: O + 2.75, turn: O + 3.45, back2: O + 4.5, find2: O + 4.95, think: O + 5.25, peek: O + 5.7, lunge: O + 6.0, bolt: O + 6.13, caught: O + 6.29, land: O + 6.55, show: O + 6.9, sits: O + 7.25, warm: O + 7.6, rest: O + 8.7 };
/** Where the star is, in picture units: A up left, B up right, C high middle; then it bolts and the disc scoops it. */
const SA: P2 = [-130, -124], SB: P2 = [150, -150], SC: P2 = [-10, -172];
// (her whole body chases it, both arms too: the pen points, taps her chin, flings wide; the disc arm swings out, up, across.
//  The head turns only a little in the hood.)
const LOOK_A: Pose = { hy: -12, hr: -8, hp: 10, hh: -4, px: -11, roll: -7, twist: -12, bend: -3, bend2: -3, heel1: 22, x0: -6, a0: 205, b0: 226, a1: -10, b1: 356, w1: 14, rsl: -11 };
const DOWN: Pose = { hy: 4, hr: 7, hp: -7, hh: 4, px: 3, roll: 2, twist: 2, bend: 4, bend2: 3, heel0: 0, heel1: 0, x0: 0, a0: 123, b0: 344, a1: 22, b1: 298, w1: 0, rsl: 3 };
const LOOK_B: Pose = { hy: 6, hr: 9, hp: 11, hh: -4, px: 17, roll: 10, twist: 13, bend: -3, bend2: -4, x1: 16, heel0: 32, heel1: 0, x0: 0, tall: 1.03, a0: 158, b0: 172, a1: -46, b1: 326, w1: -8, rsl: 17 };
const LOOK_C: Pose = { hy: -2, hr: -3, hp: 14, hh: -6, px: 2, roll: -1, twist: -3, bend: -4, bend2: -5, tall: 1.06, press: -0.03, x1: 6, heel0: 32, heel1: 32, a0: 236, b0: 262, a1: 2, b1: 378, w1: 10, rsl: 2 };
const THINK: Pose = { hy: 2, hr: 6, hp: 6, hh: 1, px: -3, roll: -2, twist: -2, bend: 1, bend2: 1, tall: 1, press: 0, x1: 6, heel0: 0, heel1: 0, a0: 2, b0: 284, a1: 10, b1: 330, w1: 0, rsl: -3 };
const CROUCH: Pose = { hy: 2, hr: 4, hp: 5, hh: 2, px: -6, roll: -3, twist: -4, bend: 7, bend2: 4, tall: 0.94, press: 0.07, x1: 6, heel0: 0, heel1: 0, a0: 140, b0: 120, a1: 16, b1: 336, rsl: -6 };
const LUNGE: Pose = { hy: 6, hr: 12, hp: 12, hh: -3, px: 24, py: -10, roll: 13, twist: 15, bend: -6, bend2: -6, tall: 1.09, press: -0.04, x1: 28, heel0: 55, y0: -26, x0: -10, heel1: 0, a0: 186, b0: 178, a1: -58, b1: 318, w1: -14, rsl: 24 };
const LAND: Pose = { hy: 6, hr: 10, hp: 2, hh: 3, px: -4, py: 2, roll: 3, twist: 4, bend: 7, bend2: 4, tall: 0.94, press: 0.08, x1: 8, heel0: 0, y0: 0, x0: -4, a0: 150, b0: 125, a1: -30, b1: 330, w1: 0, rsl: 15 };
const SHOW: Pose = { hy: 0, hr: 2, hp: 2, hh: 0, px: -11, py: 0, roll: -1, twist: -4, bend: -2, bend2: -3, tall: 1.03, press: -0.01, x1: 0, x0: 0, heel0: 10, heel1: 10, a0: 200, b0: 248, a1: 12, b1: 318, w1: 8, rsl: 6 };
const BODY_LAGS = leads(0, 0.05, 0.1);

const beats: Move[] = [
  { at: 0, in: 0.001, feel: 'soft', to: { eo: 0, sh: 1, hy: 0, hr: 0, hp: 0 } },
  // ---- the opening: the disc fills the frame; its lids part like an eye on her eye; a blink; it swings away to her hand
  { at: T.lids, in: 0.28, feel: 'pop', to: { eo: 1 } },
  { at: T.blink, in: 0.07, feel: 'snap', to: { eo: 0 } }, { at: T.blink + 0.1, in: 0.16, feel: 'pop', to: { eo: 1 } },
  { at: T.shrink, in: 0.6, feel: 'soft', to: { sh: 0 } },
  { at: T.shrink + 0.32, in: 0.3, feel: 'pop', to: { tall: 1.03, hp: 6, py: -2 } },
  { at: T.home, in: 0.4, feel: 'soft', to: 'rest', lag: leads(0.03, 0, 0.05) },
  // ---- the round: a star comes out; whenever she looks away it moves, and she goes after it with all of her
  { at: T.look, in: 0.34, feel: 'pop', to: LOOK_A, lag: BODY_LAGS },
  { at: T.away, in: 0.32, feel: 'soft', to: DOWN, lag: leads(0.03, 0.04, 0.07) },
  { at: T.back, in: 0.3, feel: 'pop', to: LOOK_A, lag: BODY_LAGS },
  { at: T.find - 0.05, in: 0.3, feel: 'snap', to: LOOK_B, lag: BODY_LAGS },
  { at: T.turn, in: 0.36, feel: 'soft', to: { ...DOWN, x1: 12, px: 6, rsl: 6 }, lag: leads(0.03, 0.04, 0.07) },
  { at: T.back2, in: 0.28, feel: 'pop', to: { ...LOOK_B, heel0: 10 }, lag: BODY_LAGS },
  { at: T.find2, in: 0.3, feel: 'snap', to: LOOK_C, lag: BODY_LAGS },
  // (she thinks, tapping her chin with the pen; sinks down as if she had given up; it bolts, she lunges and scoops it)
  { at: T.think, in: 0.3, feel: 'soft', to: THINK, lag: leads(0, 0.04, 0.02) },
  { at: T.think + 0.2, in: 0.1, feel: 'snap', to: { b0: 296 } }, { at: T.think + 0.3, in: 0.1, feel: 'snap', to: { b0: 282 } }, { at: T.think + 0.4, in: 0.1, feel: 'snap', to: { b0: 296 } },
  { at: T.peek, in: 0.26, feel: 'soft', to: CROUCH, lag: leads(0, 0.02, 0.04) },
  { at: T.lunge, in: 0.2, feel: 'snap', to: LUNGE, lag: leads(0, 0, 0.02) },
  { at: T.caught, in: 0.1, feel: 'snap', to: { hp: 8, tall: 1.1 } },
  { at: T.land, in: 0.2, feel: 'pop', to: LAND, lag: leads(0.03, 0, 0.05) },
  { at: T.show, in: 0.4, feel: 'pop', to: SHOW, lag: leads(0, 0.04, 0.08) },
  { at: T.sits, in: 0.12, feel: 'pop', to: { sw: 1 } }, { at: T.sits + 0.14, in: 0.6, feel: 'soft', to: { sw: 0 } },
  { at: T.warm, in: 0.5, feel: 'soft', to: { tall: 1.03, hh: 2, hr: 12, s0: -6, s1: -6, x1: 0, px: 4, roll: 2, twist: 3, rsl: 4 }, lag: leads(0, 0.06, 0.08) },
  { at: T.warm + 0.7, in: 0.3, feel: 'soft', to: { hp: -6 } }, { at: T.warm + 1.0, in: 0.3, feel: 'soft', to: { hp: 2 } },
  { at: T.rest, in: 0.5, feel: 'soft', to: 'rest', lag: leads(0.03, 0.05, 0.08) },
];
/** The disc swings after the arm and goes past: a kick at each sudden move (degrees), dying away. */
const KICKS: [number, number][] = [[T.look + 0.1, 7], [T.back + 0.1, 5], [T.find + 0.05, -13], [T.find2 + 0.1, 6], [T.lunge + 0.12, -16], [T.caught + 0.02, 9], [T.land + 0.05, 7], [T.show + 0.1, -6]];

/** How big the caught star is in the disc's middle. */
const HELD = 1.06;
/** How big the disc is over her face in the opening (of its big drawing). */
const OPEN_K = 0.88;
const TRAIL = 6, JUMPS = [T.away + 0.1, T.turn + 0.2, T.bolt];
/** The star's own little life: it crouches before a hop, lands with a squash and a bounce, and pops in with one. */
function squash(t: number) {
  let x = 1, y = 1, lift = 0, spin = 0;
  const pop = t - T.pop; if (pop > 0 && pop < 0.5) { const e = Math.exp(-pop * 9) * Math.sin(pop * 26); x += 0.25 * e; y -= 0.25 * e; }
  for (const j of JUMPS) {
    const pre = j - t; if (pre > 0 && pre < 0.18) { const u = 1 - pre / 0.18; x += 0.18 * u; y -= 0.22 * u; lift -= 4 * u; }
    const d = t - (j + 0.16); if (d > 0 && d < 0.7) { const e = Math.exp(-d * 7); x += 0.3 * e * Math.cos(d * 22); y -= 0.3 * e * Math.cos(d * 22); lift += Math.abs(Math.sin(d * 11)) * 12 * e * (j === T.bolt ? 0 : 1); }
    if (t > j && t < j + 0.16) spin += 180 * soft((t - j) / 0.16);
  }
  const l = t - T.sits; if (l > 0 && l < 0.7) { const e = Math.exp(-l * 7); x += 0.35 * e * Math.cos(l * 22); y -= 0.35 * e * Math.cos(l * 22); }
  // (caught: it freezes, then shivers once)
  const c = t - T.caught; if (c > 0.1 && c < 0.4) { x += 0.07 * Math.sin(c * 60); }
  return { x, y, lift, spin };
}
/** Where the star is at time t (picture units) and how bright. */
function starAt(t: number, disc: P2): { p: P2; k: number } {
  const jump = (a: P2, b: P2, t0: number, d = 0.16, h = 30): P2 => { const u = soft((t - t0) / d); return [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u - Math.sin(Math.PI * u) * h]; };
  const on: P2 = [disc[0], disc[1]];
  if (t < T.pop) return { p: SA, k: 0 };
  if (t < T.away + 0.1) return { p: SA, k: Math.min(1, (t - T.pop) / 0.2) };
  if (t < T.turn + 0.2) return { p: jump(SA, SB, T.away + 0.1), k: 1 };
  if (t < T.bolt) return { p: jump(SB, SC, T.turn + 0.2), k: 1 };
  if (t < T.caught) return { p: jump(SC, on, T.bolt, T.caught - T.bolt, -20), k: 1 };
  if (t < T.rest) return { p: on, k: 1 };
  const u = soft((t - T.rest) / 0.7); return { p: [on[0] + (SA[0] - on[0]) * u, on[1] + (SA[1] - on[1]) * u - Math.sin(Math.PI * u) * 40], k: 1 - u };
}

/** The skirt follows the hips late: its lower half is left behind (units of `rs`). */
const SKIRT = { by: 'rs', d: (_: V3, _x: number, y: number): V3 => [Math.max(0, Math.min(1, (y - 90) / 116)) ** 1.6, 0, 0] };
const mul = (a: ArrayLike<number>, b: ArrayLike<number>) => [0, 1, 2].flatMap((r) => [0, 1, 2].map((c) => a[r * 3] * b[c] + a[r * 3 + 1] * b[3 + c] + a[r * 3 + 2] * b[6 + c]));

export const astronomer: Costume = {
  id: 'astronomer', who: { body: 1, skin: SKIN_I, hair: 0, beard: 0 }, stance: STANCE, heads: [0, 30], swaps: [15],
  film: { bg: 'C9788A', at: [0, 8], high: 470 },
  own(F) {
    const D = discAt(F), c: V3 = [D.c[0], D.c[1], 0];
    return { disc: { on: 'hand1', at: c }, alid: { on: 'disc', at: c }, lidU: { on: 'disc', at: c }, lidL: { on: 'disc', at: c }, held: { on: 'disc', at: c }, star: { on: 'world', at: STAR0 }, ...Object.fromEntries(Array.from({ length: 6 }, (_, i) => [`tr${i}`, { on: 'world', at: STAR0 }])) };
  },
  body(f, F, k) {
    const v = F.view, B = ROBE, bodyD = B.outline(v, 48, HEM), deepB = deepLathe(B, v), shade = headShade(f, v, F.pose, 2, 10), legs = F.pose.legs, D = discAt(F);
    const foot = (i: 0 | 1) => { const a = legs[i][2], yaw = ((i ? 1 : -1) * (F.pose.feet?.[i].yaw ?? 8) * Math.PI) / 180, c = Math.cos(yaw), q = Math.sin(yaw), Pp = (x: number, y: number, z: number): P3 => [a[0] + x * c + z * q, y, a[2] + 3 - x * q + z * c], yd = (yaw * 180) / Math.PI;
      return mass([new Egg(Pp(0, 210, 14), [13, 6.5, 22], -4, yd).outline(v)], SOLE, { dx: -2, dy: -2 }); };
    // ---- the robe: deep night blue, a scatter of small gold stars, a brass band and a row of stars at the hem
    const star4 = (th: number, y: number, r: number) => { const P: P2[] = []; for (let i = 0; i < 8; i++) { const a = (i * Math.PI) / 4, rr = i % 2 ? r * 0.38 : r; P.push([Math.cos(a) * rr, Math.sin(a) * rr]); } return fill(B.decal(th, y, P, v), GOLD); };
    const dots = [[-50, 96, 4], [-14, 122, 3.2], [28, 104, 3.6], [58, 132, 3], [-34, 150, 3.4], [12, 160, 4.4], [46, 172, 3], [-62, 168, 3], [-20, 182, 2.8]].map(([t, y, r]) => star4(t, y, r)).join('');
    const hemRow = Array.from({ length: 18 }, (_, i) => (i * 360) / 18 - 180).map((t) => star4(t, 192, 4.2)).join('');
    const band = B.patch([...Array.from({ length: 37 }, (_, q): P2 => [-180 + q * 10, 197]), ...Array.from({ length: 37 }, (_, q): P2 => [180 - q * 10, HEM - 0.5])], v);
    const folds = [[-44, 140, 200, -6], [-10, 146, 202, 3], [24, 142, 200, 5], [58, 138, 198, 8]].map(([t, y0, y1, b]) => B.fold([[t, y0], [t + b * 0.5, (y0 + y1) / 2], [t + b, y1]], v, 5));
    const robe = mass([bodyD], NIGHT, { dx: -14, dy: -5, cast: [shade, ...folds], over: dots + hemRow + mass([band], BRASS, { dx: -1, dy: -1 }) + line(B.ring(() => 186, v), BRASS.c, 2.4) });
    const cuff = (i: 0 | 1) => clothCuff(k, i, { tone: NIGHT, trim: BRASS.c, w: [13, 25], long: 24, band: { tone: BRASS, w: 13.5, long: 5 } });
    const W: [number, number, number] = [15, 13.5, 12], far = F.far, near = F.near;
    const c = D.c, disc: Piece[] = [{ name: 'disc', svg: big(c, discArt(c)), on: 'disc', cell: 30, placed: true, box: bigBox(c, c[0] - R - 4, c[1] - R - 30, 2 * R + 8, 2 * R + 34) }, { name: 'alid', svg: big(c, alidade(c)), on: 'alid', cell: 30, placed: true, box: bigBox(c, c[0] - R, c[1] - 8, 2 * R, 16) },
      { name: 'lidU', svg: big(c, lidArt(c, true)), on: 'lidU', cell: 12, placed: true, morph: [LIDS(c, true)], fade: 'lv', box: bigBox(c, c[0] - A - 4, c[1] - A - 4, 2 * A + 8, A + 6) },
      { name: 'lidL', svg: big(c, lidArt(c, false)), on: 'lidL', cell: 12, placed: true, morph: [LIDS(c, false)], fade: 'lv', box: bigBox(c, c[0] - A - 4, c[1] - 2, 2 * A + 8, A + 6) }];
    const pen = (from: number, name: string): Piece => ({ name, svg: penArt(F, from), on: 'hand0', cell: 30, placed: true });
    const arm = (i: 0 | 1): Piece[] => i === 0 ? [...k.hand(0, { part: 'back' }), pen(-16, 'pen'), ...k.hand(0, { part: 'front' }), k.arm(0, W, NIGHT), cuff(0), pen(13, 'nib')]
      : [{ name: 'lining', svg: sleeveArt(F, true), on: 'fore1', cell: 30, placed: true }, ...k.hand(1, { part: 'back', tone: RING_HAND }), ...k.hand(1, { part: 'front', tone: RING_HAND }), k.arm(1, W, NIGHT), { name: 'sleeve1', svg: sleeveArt(F, false), on: 'fore1', cell: 30, placed: true }];
    return [
      ...Array.from({ length: TRAIL }, (_, i): Piece => ({ name: `tr${i}`, svg: `<circle cx="${STAR0[0]}" cy="${STAR0[1]}" r="9" fill="#FFF4C2" fill-opacity=".55"/><circle cx="${STAR0[0]}" cy="${STAR0[1]}" r="4.5" fill="#FFFFFF" fill-opacity=".8"/>`, on: `tr${i}`, cell: 20, placed: true, box: [STAR0[0] - 12, STAR0[1] - 12, 24, 24] })),
      { name: 'star', svg: starArt(), on: 'star', cell: 20, placed: true, fade: 'stv', box: [STAR0[0] - 42, STAR0[1] - 42, 84, 84] },
      ...k.floor({ rx: 74 }),
      ...(far === 1 ? arm(1) : []), ...(far === 0 ? arm(0) : []),
      k.foot(far, foot(far)), k.foot(near, foot(near)),
      { name: 'neck', svg: fill(new Lathe([[40, 18, 18], [60, 20, 19]]).outline(v), SKIN.c), on: 'neck', cell: 40 },
      { name: 'robe', svg: robe, on: F.robe(0.25), deep: deepB, cell: 8, morph: [k.breath(0.02), SKIRT] },
      HEAD,
      ...(near === 1 ? arm(1) : []), ...(near === 0 ? arm(0) : []),
      ...disc,
      { name: 'star2', svg: big(c, `<g transform="translate(${n(c[0])} ${n(c[1])}) scale(${HELD}) translate(${-STAR0[0]} ${-STAR0[1]})">${starArt(false)}</g>`), on: 'held', cell: 30, placed: true, fade: 'stf', box: bigBox(c, c[0] - 46, c[1] - 46, 92, 92) },
    ];
  },
  head(f, v) {
    const hole = HOOD.patch(RIM, v), cloth = HOOD.outline(v), shows = v.c > -0.3;
    const under = `<g opacity=".28"><path fill-rule="evenodd" d="M-200,-200H200V200H-200Z${shift(hole, 3, 6)}" fill="#1A1440"/></g>`;
    const folds = [[[-66, -14], [-64, 18], [-48, 44], [-16, 58], [14, 62]], [[64, 26], [48, 44], [26, 54]], [[150, -14], [156, 20], [150, 54]]].map((p) => HOOD.fold(p as P2[], v, 6));
    const edge = HOOD.patch([...RIM, ...RIM.map(([t, y]) => [t * 1.1, y * 1.07 + 1] as P2).reverse()], v);
    const band2 = HOOD.patch([...RIM.map(([t, y]) => [t * 1.2, y * 1.13] as P2), ...RIM.map(([t, y]) => [t * 1.26, y * 1.17] as P2).reverse()], v);
    const pin = (() => { const p = HOOD.pt(-58, -8), [x, y] = v.at(p), P: P2[] = []; for (let i = 0; i < 8; i++) { const a = (i * Math.PI) / 4 - Math.PI / 2, r = i % 2 ? 2.6 : 7; P.push([x + Math.cos(a) * r, y + Math.sin(a) * r]); } return v.z(p) > 0 ? fill(poly(P), GOLD) : ''; })();
    return [
      { name: 'well', svg: fill(curve(RIM.map(([t, y]) => { const p = HOOD.pt(t, y); return [v.x(p), y] as P2; }), true), '#0F4438'), deep: () => 20, on: 'head' },
      { name: 'face', svg: (q) => `<g transform="translate(${n(v.s * 5)} 0)">${inside(HEAD_D, bareFace(f, v, q, under))}</g>`, deep: bareDeep(v), on: 'head', cell: 9 },
      { name: 'hood', svg: mass([cloth], HOODT, { dx: -9, dy: -7, cut: shows ? hole : undefined, cast: folds, over: (shows && edge ? mass([edge], BRASS, { dx: -2, dy: -2 }) : '') + (shows && band2 ? fill(band2, GOLD) : '') + pin }), deep: (x: number, y: number) => deepLathe(HOOD, v)(x, Math.max(y, -58)), on: 'head', cell: 9, morph: [HOOD_TRAIL] },
    ];
  },
  play: {
    open: O, loop: LOOP, base: { eo: 1, sh: 0, al: 0, sw: 0, rsl: 0 }, beats, lag: { eo: 0, sh: 0, al: 0.06, sw: 0, rsl: 0.2 },
    faces: {
      calm: { xp: 'happy', gaze: [0.4, -0.5], act: { mouth: 'smile' } }, through: { xp: 'happy', gaze: [0.1, -0.1] }, side: { xp: 'happy', gaze: [-0.8, -0.2] },
      upA: { xp: 'happy', gaze: [-0.7, -0.8], act: { mouth: 'part' } }, down: { xp: 'happy', gaze: [0.3, 0.8] },
      where: { xp: 'wow', gaze: [-0.8, -0.65], act: { mouth: 'oh' } }, oh: { xp: 'wow', gaze: [0.8, -0.8], act: { mouth: 'oh' } },
      upB: { xp: 'happy', gaze: [0.8, -0.8], act: { mouth: 'smile' } }, upC: { xp: 'wow', gaze: [0.15, -0.72], act: { mouth: 'part' } },
      sly: { xp: 'happy', gaze: [-0.1, -0.9], act: { mouth: 'smile', lids: { l: [0, 0.16], r: [0, 0] } } },
      caught: { xp: 'excited', gaze: [-0.1, -0.9], act: { mouth: 'oh', lids: { l: [0, 0], r: [0, 0] } } },
      joy: { xp: 'excited', gaze: [0.1, 0.3], act: { mouth: 'cheer' } },
      wonder: { xp: 'happy', gaze: [0.7, -0.3], act: { mouth: 'smile' } },
    },
    mood: [[0, 'through'], [0.9, 'side'], [1.2, 'through'], [T.shrink + 0.2, 'calm'], [T.shrink + 0.6, 'calm/half'], [T.shrink + 0.65, 'calm'],
      [O, 'calm'], [T.look, 'upA'], [T.away, 'down'], [T.back, 'where'], [T.find, 'oh'], [T.find + 0.4, 'upB'], [T.turn, 'down'], [T.back2, 'where'], [T.find2, 'upC'],
      [T.think, 'sly'], [T.caught, 'caught'], [T.show, 'joy'], [T.sits + 0.5, 'wonder'], [T.warm + 0.9, 'wonder/half'], [T.warm + 0.95, 'wonder'], [T.rest + 0.3, 'calm']],
    hands: [[[0, 'fist']], [[0, 'fist']]],
    play({ t, C }) {
      // (the disc hangs: it sways a little all the time, and swings when the star lands on it)
      C.sway = Math.sin(t * ((2 * Math.PI * 6) / LOOP)) * 2.5 + C.sw * 9 * Math.sin((t - T.sits) * 12) * Math.exp(-Math.max(0, t - T.sits) * 2)
        + KICKS.reduce((a, [k, amp]) => { const d = t - k; return d > 0 ? a + amp * Math.exp(-d * 3.2) * Math.sin(d * 10) : a; }, 0);
    },
    own(q: Now) {
      const { t, C, P, F, p } = q, D = discAt(F), M = P.disc;
      // (sway about the ring: turn the disc and move its middle round the ring)
      const sw = ((C.sway ?? 0) * Math.PI) / 180, rc = place(M, F.rests.disc, [D.ring[0], D.ring[1], 0]), mc: V3 = [M[9], M[10], M[11]];
      let rot = mul(mul(Array.from(M).slice(0, 9), turned(C.sway ?? 0)), [1 / BIG, 0, 0, 0, 1 / BIG, 0, 0, 0, 1 / BIG]), pos: V3 = [rc[0] + (mc[0] - rc[0]) * Math.cos(sw) - (mc[1] - rc[1]) * Math.sin(sw), rc[1] + (mc[0] - rc[0]) * Math.sin(sw) + (mc[1] - rc[1]) * Math.cos(sw), mc[2]];
      // (the opening: big over her face, the sight hole on her eye, then it swings down and away to her hand)
      if (C.sh > 0.001) {
        const eye = place(P.head, F.rests.head, F.inHead([12, -2, 52])[0]), s = (1 + (BIG * OPEN_K - 1) * C.sh) / BIG, u = C.sh;
        rot = mul(turned(0), [s, 0, 0, 0, s, 0, 0, 0, s]); pos = [pos[0] + (eye[0] - pos[0]) * u, pos[1] + (eye[1] + 34 - pos[1]) * u - 26 * Math.sin(Math.PI * u) * (1 - u), pos[2]];
      }
      P.disc = mat(rot, pos); P.lidU = P.disc; P.lidL = P.disc;
      P.alid = mat(mul(rot, turned((C.al ?? 0) * 40)), pos);
      p.rs = Math.max(-26, Math.min(26, ((C.rsl ?? 0) - (C.px ?? 0)) * 1.5)); p.eo = Math.max(0, Math.min(1, C.eo)); p.lv = C.eo < 0.985 ? 1 : 0;
      const s = starAt(t, [pos[0], pos[1]]), tw = 1.3 + 0.1 * Math.sin(t * 9) * s.k, sq = squash(t), Z = (x: number) => Math.max(0.001, x);
      const held = t >= T.caught && t < T.rest + 0.35, g = 1 - 0.32 * soft(Math.min(1, (t - T.caught) / 0.25)) * (t > T.caught ? 1 - soft(Math.max(0, t - T.rest) / 0.5) : 0);
      P.star = mat(grown(turned(Math.sin(t * 2) * 8 + sq.spin), Z(tw * g * s.k * sq.x), Z(tw * g * s.k * sq.y)), [s.p[0], s.p[1] - sq.lift, 0]); p.stv = s.k > 0.01 && !held ? 1 : 0; p.stf = held ? 1 : 0;
      { const d = t - T.caught, b = d > 0 && d < 0.32 ? 1 + 0.16 * Math.sin((Math.PI * d) / 0.32) : 1; P.held = mat(mul(rot, [b, 0, 0, 0, b, 0, 0, 0, b]), pos); } p.hb = (p.rs ?? 0) * 0.5;
      // (a trail of light behind it while it moves)
      for (let i = 0; i < TRAIL; i++) { const b = starAt(t - 0.035 * (i + 1), [pos[0], pos[1]]), d = Math.hypot(b.p[0] - s.p[0], b.p[1] - s.p[1]), k = Math.min(1, d / 14) * s.k * (1 - i / TRAIL); P[`tr${i}`] = mat(grown(turned(0), Z(k * (1 - i * 0.12)), Z(k * (1 - i * 0.12))), [b.p[0], b.p[1], 0]); }
    },
  },
};
