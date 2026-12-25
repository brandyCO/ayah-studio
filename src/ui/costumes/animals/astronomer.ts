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

const NIGHT: Tone = { c: '#24306E', sh: '#0C1236', op: 0.5, hi: '#4152A0' }, HOODT: Tone = { c: '#2E3D86', sh: '#10174A', op: 0.5, hi: '#5468BA' };
const BRASS: Tone = { c: '#E0A93C', sh: '#7A4A12', op: 0.5, hi: '#FFD777' }, DEEPB = '#A8701E', GOLD = '#FFD25A', STAR = '#FFE68A';
const SOLE: Tone = { c: '#5A2E1A', sh: '#2A1208', op: 0.4 }, PLATE: Tone = { c: '#1A2357', sh: '#070B26', op: 0.4 };
const n = (x: number) => Math.round(x * 100) / 100, SKIN_I = 3, SKIN: Tone = { c: COSTUME_KIT.skin[SKIN_I][0], sh: COSTUME_KIT.skin[SKIN_I][1], op: 0.8 };

/** The robe: loose from the shoulders, falling straight and a little wider to a hem on the floor; no waist. */
const ROBE = new Lathe([[48, 26, 24], [58, 40, 35], [72, 48, 41], [100, 50, 43], [140, 54, 46], [180, 58, 49], [203, 62, 52], [207, 59, 50]]);
const HEM = 204, DEG = 14;
/** The hood round her face, under her chin, onto the shoulders. */
const HOOD = new Lathe([[-80, 0, 0], [-76, 27, 28, 0, -2], [-62, 49, 51, 0, -2], [-36, 61, 61, 0, -2], [0, 63, 60, 0, -2], [26, 60, 56, 0, -1], [44, 55, 51], [58, 50, 47], [70, 49, 45], [82, 53, 48]]);
const OPEN = oval(2, 4, 47, 47, 80), RIM = OPEN.map(([x, y]) => [(Math.asin(Math.max(-1, Math.min(1, x / HOOD.at(y).a))) * 180) / Math.PI, y] as P2);

/** Still and tall, the weight back a little; the left hand up beside her head with the disc's ring between finger and thumb,
 *  the right laid flat on her chest. */
const STANCE: Stance<SuitPose> = { deg: DEG, pose: {
  still: true, xp: 'happy', post: { hip: -6, chest: 4, hips: 0.04, shoulders: -0.06 },
  arms: [{ s: [-36, 84, 0], e: [-54, 120, 20], h: [-14, 104, 42] }, { s: [36, 84, 0], e: [86, 50, 6], h: [128, -6, 10] }],
  legs: [[[-14, 138, 0], [-14, 168, 6], [-14, 199, 8]], [[14, 138, 0], [16, 168, 4], [18, 199, 4]]], feet: [{ yaw: 10 }, { yaw: 14 }],
  head: { turn: 14, tilt: -6, gaze: [0.4, -0.5] },
} };

/** A reed pen in the hand on her chest, its nib up. */
function penArt(F: Frame): string {
  const [, e, w] = F.arms[0], a = Math.atan2(w[1] - e[1], w[0] - e[0]), c: P2 = [w[0] + Math.cos(a) * 20, w[1] + Math.sin(a) * 20], d = -1.15, ux = Math.cos(d), uy = Math.sin(d), nx = -uy, ny = ux;
  const at = (l: number, q: number): P2 => [c[0] + ux * l + nx * q, c[1] + uy * l + ny * q];
  return mass([poly([at(-4, -3), at(26, -2.6), at(36, 0), at(26, 2.6), at(-4, 3)])], { c: '#B9783A', sh: '#5A3010', op: 0.45, hi: '#E2A562' }, { dx: -1, dy: -1, over: fill(poly([at(30, -1), at(36, 0), at(30, 1)]), '#2A1408') + line(`M${n(at(6, -2.8)[0])},${n(at(6, -2.8)[1])}L${n(at(6, 2.8)[0])},${n(at(6, 2.8)[1])}`, '#5A3010', 1.4) });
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
const starArt = () => { const [x, y] = STAR0, P: P2[] = []; for (let i = 0; i < 16; i++) { const a = (i * Math.PI) / 8 - Math.PI / 2, r = i % 4 === 0 ? 21 : i % 2 ? 6.5 : 9.5; P.push([x + Math.cos(a) * r, y + Math.sin(a) * r]); }
  return `<circle cx="${x}" cy="${y}" r="24" fill="#FFFFFF" fill-opacity=".45"/>` + mass([poly(soften(P.map(([a, b]) => [x + (a - x) * 1.3, y + (b - y) * 1.3] as P2), 2))], { c: '#E8860E', sh: '#9A4A00', op: 0.3 }, { dx: 0, dy: 0 }) + mass([poly(soften(P, 2))], { c: '#FFFBE6', sh: '#F2B23A', op: 0.45, hi: '#FFFFFF' }, { dx: -1.5, dy: -1.5 }); };

// ---------- the scene
const O = 3.0, LOOP = 9.4;
const T = { lids: 0.55, blink: 1.45, shrink: 1.85, home: 2.55, pop: O + 0.35, look: O + 0.7, away: O + 1.55, back: O + 2.15, find: O + 2.75, turn: O + 3.45, away2: O + 3.9, back2: O + 4.5, find2: O + 4.95, peek: O + 5.6, caught: O + 6.05, drift: O + 6.35, sits: O + 7.05, warm: O + 7.3, rest: O + 8.6 };
/** Where the star is, in picture units: A up left, B up right, C high middle, then onto the disc. */
const SA: P2 = [-118, -152], SB: P2 = [150, -205], SC: P2 = [-30, -228];
const LOOK_A: Pose = { hy: -22, hr: -8, hp: 14, hh: -4, bend: -2, bend2: -3, roll: -2, px: -2 };
const LOOK_B: Pose = { hy: 26, hr: 6, hp: 16, hh: -5, bend: -2, bend2: -3, roll: 2, px: 3 };
const LOOK_C: Pose = { hy: 0, hr: -2, hp: 20, hh: -6, bend: -3, bend2: -4, roll: 0, px: 0, tall: 1.02 };
const DOWN: Pose = { hy: 18, hr: 9, hp: -14, hh: 5, bend: 3, bend2: 3, roll: 1, px: 2 };

const beats: Move[] = [
  { at: 0, in: 0.001, feel: 'soft', to: { eo: 0, sh: 1, hy: 0, hr: 0, hp: 0 } },
  // ---- the opening: the disc fills the frame; its lids part like an eye on her eye; a blink; it swings away to her hand
  { at: T.lids, in: 0.28, feel: 'pop', to: { eo: 1 } },
  { at: T.blink, in: 0.07, feel: 'snap', to: { eo: 0 } }, { at: T.blink + 0.1, in: 0.16, feel: 'pop', to: { eo: 1 } },
  { at: T.shrink, in: 0.6, feel: 'soft', to: { sh: 0 } },
  { at: T.shrink + 0.32, in: 0.3, feel: 'pop', to: { tall: 1.03, hp: 6, py: -2 } },
  { at: T.home, in: 0.4, feel: 'soft', to: 'rest', lag: leads(0.03, 0, 0.05) },
  // ---- the round: a star comes out; whenever she looks away it moves
  { at: T.look, in: 0.35, feel: 'pop', to: LOOK_A, lag: leads(0.05, 0, 0.06) },
  { at: T.away, in: 0.32, feel: 'soft', to: { ...DOWN, al: 1 }, lag: leads(0.04, 0, 0.05) },
  { at: T.back, in: 0.3, feel: 'pop', to: LOOK_A, lag: leads(0.05, 0, 0.06) },
  { at: T.find - 0.05, in: 0.24, feel: 'snap', to: LOOK_B, lag: leads(0.06, 0, 0.04) },
  { at: T.turn, in: 0.36, feel: 'soft', to: { ...DOWN, al: 2.2, hy: -8, hr: -6 }, lag: leads(0.04, 0, 0.05) },
  { at: T.back2, in: 0.28, feel: 'pop', to: LOOK_B, lag: leads(0.05, 0, 0.06) },
  { at: T.find2, in: 0.3, feel: 'snap', to: LOOK_C, lag: leads(0.06, 0, 0.04) },
  // (she pretends to look down, and peeks: it is caught halfway, and gives in)
  { at: T.peek, in: 0.34, feel: 'soft', to: { ...DOWN, hy: 6, hr: 4, al: 3 } },
  { at: T.caught, in: 0.12, feel: 'snap', to: { hp: 4, hr: 2, hy: 4, tall: 1.03 } },
  { at: T.drift, in: 0.6, feel: 'soft', to: { hy: -4, hr: 8, hp: -2, hh: 2, bend: 1, bend2: 1 } },
  { at: T.sits, in: 0.12, feel: 'pop', to: { sw: 1 } }, { at: T.sits + 0.14, in: 0.6, feel: 'soft', to: { sw: 0 } },
  { at: T.warm, in: 0.5, feel: 'soft', to: { tall: 1.03, hh: 2, hr: 12, s0: -6, s1: -6 } },
  { at: T.warm + 0.7, in: 0.3, feel: 'soft', to: { hp: -6 } }, { at: T.warm + 1.0, in: 0.3, feel: 'soft', to: { hp: 2 } },
  { at: T.rest, in: 0.5, feel: 'soft', to: 'rest', lag: leads(0.03, 0, 0.05) },
];

const TRAIL = 6, JUMPS = [T.away + 0.1, T.turn + 0.2];
/** The star's own little life: it crouches before a hop, lands with a squash and a bounce, and pops in with one. */
function squash(t: number) {
  let x = 1, y = 1, lift = 0, spin = 0;
  const pop = t - T.pop; if (pop > 0 && pop < 0.5) { const e = Math.exp(-pop * 9) * Math.sin(pop * 26); x += 0.25 * e; y -= 0.25 * e; }
  for (const j of JUMPS) {
    const pre = j - t; if (pre > 0 && pre < 0.18) { const u = 1 - pre / 0.18; x += 0.18 * u; y -= 0.22 * u; lift -= 4 * u; }
    const d = t - (j + 0.16); if (d > 0 && d < 0.7) { const e = Math.exp(-d * 7); x += 0.3 * e * Math.cos(d * 22); y -= 0.3 * e * Math.cos(d * 22); lift += Math.abs(Math.sin(d * 11)) * 12 * e; }
    if (t > j && t < j + 0.16) spin += 180 * soft((t - j) / 0.16);
  }
  const l = t - T.sits; if (l > 0 && l < 0.7) { const e = Math.exp(-l * 7); x += 0.35 * e * Math.cos(l * 22); y -= 0.35 * e * Math.cos(l * 22); }
  // (caught halfway: it freezes, then shivers once)
  const c = t - T.caught; if (c > 0 && c < 0.3) { x += 0.06 * Math.sin(c * 60); }
  return { x, y, lift, spin };
}
/** Where the star is at time t (picture units) and how bright. */
function starAt(t: number, disc: P2): { p: P2; k: number } {
  const jump = (a: P2, b: P2, t0: number, d = 0.16): P2 => { const u = soft((t - t0) / d); return [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u - Math.sin(Math.PI * u) * 30]; };
  if (t < T.pop) return { p: SA, k: 0 };
  if (t < T.away + 0.1) return { p: SA, k: Math.min(1, (t - T.pop) / 0.2) };
  if (t < T.turn + 0.2) return { p: jump(SA, SB, T.away + 0.1), k: 1 };
  if (t < T.peek + 0.2) return { p: jump(SB, SC, T.turn + 0.2), k: 1 };
  const mid: P2 = [-4, -196];
  if (t < T.caught) return { p: jump(SC, mid, T.peek + 0.2, 0.5), k: 1 };
  const on: P2 = [disc[0] + 6, disc[1] - 4];
  if (t < T.sits) { const u = soft((t - T.drift) / (T.sits - T.drift)); return { p: [mid[0] + (on[0] - mid[0]) * u + Math.sin(u * Math.PI * 2) * 18 * (1 - u), mid[1] + (on[1] - mid[1]) * u], k: 1 }; }
  if (t < T.rest) return { p: on, k: 1 };
  const u = soft((t - T.rest) / 0.7); return { p: [on[0] + (SA[0] - on[0]) * u, on[1] + (SA[1] - on[1]) * u - Math.sin(Math.PI * u) * 40], k: 1 - u };
}

const mul = (a: ArrayLike<number>, b: ArrayLike<number>) => [0, 1, 2].flatMap((r) => [0, 1, 2].map((c) => a[r * 3] * b[c] + a[r * 3 + 1] * b[3 + c] + a[r * 3 + 2] * b[6 + c]));

export const astronomer: Costume = {
  id: 'astronomer', who: { body: 1, skin: SKIN_I, hair: 0, beard: 0 }, stance: STANCE, heads: [0, 30], swaps: [15],
  film: { bg: 'E2B3AE', at: [0, 20], high: 580 },
  own(F) {
    const D = discAt(F), c: V3 = [D.c[0], D.c[1], 0];
    return { disc: { on: 'hand1', at: c }, alid: { on: 'disc', at: c }, lidU: { on: 'disc', at: c }, lidL: { on: 'disc', at: c }, star: { on: 'world', at: STAR0 }, ...Object.fromEntries(Array.from({ length: 6 }, (_, i) => [`tr${i}`, { on: 'world', at: STAR0 }])) };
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
    const arm = (i: 0 | 1): Piece[] => [...k.hand(i, { part: 'back' }), ...k.hand(i, { part: 'front' }), k.arm(i, W, NIGHT), cuff(i), ...(i === 0 ? [{ name: 'pen', svg: penArt(F), on: 'hand0', cell: 30, placed: true } as Piece] : [])];
    return [
      ...Array.from({ length: TRAIL }, (_, i): Piece => ({ name: `tr${i}`, svg: `<circle cx="${STAR0[0]}" cy="${STAR0[1]}" r="9" fill="#FFF4C2" fill-opacity=".55"/><circle cx="${STAR0[0]}" cy="${STAR0[1]}" r="4.5" fill="#FFFFFF" fill-opacity=".8"/>`, on: `tr${i}`, cell: 20, placed: true, box: [STAR0[0] - 12, STAR0[1] - 12, 24, 24] })),
      { name: 'star', svg: starArt(), on: 'star', cell: 20, placed: true, fade: 'stv', box: [STAR0[0] - 32, STAR0[1] - 32, 64, 64] },
      ...k.floor({ rx: 74 }),
      ...(far === 1 ? arm(1) : []), ...(far === 0 ? arm(0) : []),
      k.foot(far, foot(far)), k.foot(near, foot(near)),
      { name: 'neck', svg: fill(new Lathe([[40, 18, 18], [60, 20, 19]]).outline(v), SKIN.c), on: 'neck', cell: 40 },
      { name: 'robe', svg: robe, on: F.robe(0.25), deep: deepB, cell: 8, morph: [k.breath(0.02)] },
      HEAD,
      ...(near === 1 ? arm(1) : []), ...(near === 0 ? arm(0) : []),
      ...disc,
    ];
  },
  head(f, v) {
    const hole = HOOD.patch(RIM, v), cloth = HOOD.outline(v), shows = v.c > -0.3;
    const under = `<g opacity=".28"><path fill-rule="evenodd" d="M-200,-200H200V200H-200Z${shift(hole, 3, 6)}" fill="#1A1440"/></g>`;
    const folds = [[[-66, -14], [-64, 18], [-48, 44], [-16, 58], [14, 62]], [[64, 26], [48, 44], [26, 54]], [[150, -14], [156, 20], [150, 54]]].map((p) => HOOD.fold(p as P2[], v, 6));
    const edge = HOOD.patch([...RIM, ...RIM.map(([t, y]) => [t * 1.1, y * 1.07 + 1] as P2).reverse()], v);
    const pin = (() => { const p = HOOD.pt(-58, -8), [x, y] = v.at(p), P: P2[] = []; for (let i = 0; i < 8; i++) { const a = (i * Math.PI) / 4 - Math.PI / 2, r = i % 2 ? 2.6 : 7; P.push([x + Math.cos(a) * r, y + Math.sin(a) * r]); } return v.z(p) > 0 ? fill(poly(P), GOLD) : ''; })();
    return [
      { name: 'well', svg: fill(curve(RIM.map(([t, y]) => { const p = HOOD.pt(t, y); return [v.x(p), y] as P2; }), true), '#1E2550'), deep: () => 20, on: 'head' },
      { name: 'face', svg: (q) => `<g transform="translate(${n(v.s * 5)} 0)">${inside(HEAD_D, bareFace(f, v, q, under))}</g>`, deep: bareDeep(v), on: 'head', cell: 9 },
      { name: 'hood', svg: mass([cloth], HOODT, { dx: -9, dy: -7, cut: shows ? hole : undefined, cast: folds, over: (shows && edge ? mass([edge], BRASS, { dx: -2, dy: -2 }) : '') + pin }), deep: (x: number, y: number) => deepLathe(HOOD, v)(x, Math.max(y, -58)), on: 'head', cell: 9 },
    ];
  },
  play: {
    open: O, loop: LOOP, base: { eo: 1, sh: 0, al: 0, sw: 0 }, beats, lag: { eo: 0, sh: 0, al: 0.06, sw: 0 },
    faces: {
      calm: { xp: 'happy', gaze: [0.4, -0.5], act: { mouth: 'part' } }, through: { xp: 'happy', gaze: [0.1, -0.1] }, side: { xp: 'happy', gaze: [-0.8, -0.2] },
      upA: { xp: 'happy', gaze: [-0.7, -0.8], act: { mouth: 'part' } }, down: { xp: 'happy', gaze: [0.3, 0.8] },
      where: { xp: 'wow', gaze: [-0.8, -0.8], act: { mouth: 'oh' } }, oh: { xp: 'wow', gaze: [0.8, -0.8], act: { mouth: 'oh' } },
      upB: { xp: 'happy', gaze: [0.8, -0.8], act: { mouth: 'smile' } }, upC: { xp: 'wow', gaze: [0, -1], act: { mouth: 'part' } },
      sly: { xp: 'aside', gaze: [-0.2, -0.9], act: { mouth: 'side', lids: { l: [0.35, 0.15], r: [0.35, 0.15] } } },
      caught: { xp: 'excited', gaze: [-0.1, -0.9], act: { mouth: 'oh', lids: { l: [0, 0], r: [0, 0] } } },
      wonder: { xp: 'happy', gaze: [0.7, -0.3], act: { mouth: 'smile' } },
    },
    mood: [[0, 'through'], [0.9, 'side'], [1.2, 'through'], [T.shrink + 0.2, 'calm'], [T.shrink + 0.6, 'calm/half'], [T.shrink + 0.65, 'calm'],
      [O, 'calm'], [T.look, 'upA'], [T.away, 'down'], [T.back, 'where'], [T.find, 'oh'], [T.find + 0.4, 'upB'], [T.turn, 'down'], [T.back2, 'where'], [T.find2, 'upC'],
      [T.find2 + 0.35, 'sly'], [T.peek, 'sly'], [T.caught, 'caught'], [T.drift, 'wonder'], [T.warm + 0.9, 'wonder/half'], [T.warm + 0.95, 'wonder'], [T.rest + 0.3, 'calm']],
    hands: [[[0, 'fist']], [[0, 'fist']]],
    play({ t, C }) {
      // (the disc hangs: it sways a little all the time, and swings when the star lands on it)
      C.sway = Math.sin(t * ((2 * Math.PI * 6) / LOOP)) * 2.5 + C.sw * 9 * Math.sin((t - T.sits) * 12) * Math.exp(-Math.max(0, t - T.sits) * 2);
    },
    own(q: Now) {
      const { t, C, P, F, p } = q, D = discAt(F), M = P.disc;
      // (sway about the ring: turn the disc and move its middle round the ring)
      const sw = ((C.sway ?? 0) * Math.PI) / 180, rc = place(M, F.rests.disc, [D.ring[0], D.ring[1], 0]), mc: V3 = [M[9], M[10], M[11]];
      let rot = mul(mul(Array.from(M).slice(0, 9), turned(C.sway ?? 0)), [1 / BIG, 0, 0, 0, 1 / BIG, 0, 0, 0, 1 / BIG]), pos: V3 = [rc[0] + (mc[0] - rc[0]) * Math.cos(sw) - (mc[1] - rc[1]) * Math.sin(sw), rc[1] + (mc[0] - rc[0]) * Math.sin(sw) + (mc[1] - rc[1]) * Math.cos(sw), mc[2]];
      // (the opening: big over her face, the sight hole on her eye, then it swings down and away to her hand)
      if (C.sh > 0.001) {
        const eye = place(P.head, F.rests.head, F.inHead([12, -2, 52])[0]), s = (1 + (BIG - 1) * C.sh) / BIG, u = C.sh;
        rot = mul(turned(0), [s, 0, 0, 0, s, 0, 0, 0, s]); pos = [pos[0] + (eye[0] - pos[0]) * u, pos[1] + (eye[1] + 34 - pos[1]) * u - 26 * Math.sin(Math.PI * u) * (1 - u), pos[2]];
      }
      P.disc = mat(rot, pos); P.lidU = P.disc; P.lidL = P.disc;
      P.alid = mat(mul(rot, turned((C.al ?? 0) * 40)), pos);
      p.eo = Math.max(0, Math.min(1, C.eo)); p.lv = C.eo < 0.985 ? 1 : 0;
      const s = starAt(t, [pos[0], pos[1]]), tw = 1.3 + 0.1 * Math.sin(t * 9) * s.k, sq = squash(t), Z = (x: number) => Math.max(0.001, x);
      P.star = mat(grown(turned(Math.sin(t * 2) * 8 + sq.spin), Z(tw * s.k * sq.x), Z(tw * s.k * sq.y)), [s.p[0], s.p[1] - sq.lift, 0]); p.stv = s.k > 0.01 ? 1 : 0;
      // (a trail of light behind it while it moves)
      for (let i = 0; i < TRAIL; i++) { const b = starAt(t - 0.035 * (i + 1), [pos[0], pos[1]]), d = Math.hypot(b.p[0] - s.p[0], b.p[1] - s.p[1]), k = Math.min(1, d / 14) * s.k * (1 - i / TRAIL); P[`tr${i}`] = mat(grown(turned(0), Z(k * (1 - i * 0.12)), Z(k * (1 - i * 0.12))), [b.p[0], b.p[1], 0]); }
    },
  },
};
