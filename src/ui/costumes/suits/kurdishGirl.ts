// The Kurdish dress on a girl: her sleeves gathered, the flowered roll on her own hair, two plaits. She loves what the skirt
// does when she turns. Her opening: a tied-up bundle comes hopping in, giggles, and springs open into her. Her joke: she
// turns and drops, the skirt stands round her full of air; pressed down on one side it comes up on the other.
import { curve, fill, inside, leaf, line, mass, oval, poly, shift, soften, type P2, type Tone } from '../../costume3d';
import { HEAD_D, headShade } from '../common';
import { ROLL, Skirt, roll } from '../kurdishDress';
import { HEAD, deepLathe, type Costume, type Move, type Piece, type Pose } from '../kit/build';
import { flat, mix, soft, type Frame, type Stance, type SuitPose } from '../kit/frame';
import { bareDeep, bareFace, n2 as n } from '../kit/parts';
import { mat, type V3 } from '../../rig/skeleton';
import { L, dressed, posy, skirtChain } from './kurdishDress';

const HAIR: Tone = { c: '#5E3B24', sh: '#2E1710', op: 0.5, hi: '#8A5A33' };
const STANCE: Stance<SuitPose> = { deg: 22, kid: true, pose: {
  still: true, xp: 'happy', post: { hip: 7, chest: -3, hips: -0.1, shoulders: 0.1 },
  arms: [{ s: [-39, 84, 0], e: [-86, 98, 4], h: [-121, 126, 10], hand: 'fist' }, { s: [39, 84, 0], e: [86, 98, 0], h: [121, 126, 4], hand: 'fist' }],
  legs: [[[-16, 138, 0], [-20, 168, 8], [-22, 199, 10]], [[16, 138, 0], [21, 168, 8], [24, 199, 6]]], feet: [{ yaw: 24 }, { yaw: 20 }],
  head: { turn: -10, tilt: -5, gaze: [0, 0] },
} };

/** A plait: lumps laid over each other from side to side, a red tie, its tuft. */
function plait(P: P2[]): string {
  const Q = soften(P, 5), m = 5, at = (t: number): P2 => { const x = t * (Q.length - 1), i = Math.min(Q.length - 2, Math.floor(x)), u = x - i; return [mix(Q[i][0], Q[i + 1][0], u), mix(Q[i][1], Q[i + 1][1], u)]; }, lump: string[] = [];
  for (let i = 0; i < m; i++) { const [x, y] = at((i + 0.5) / (m + 1.1)), d = i % 2 ? 1 : -1, r = mix(12, 8.6, i / (m - 1)); lump.push(poly(oval(x + d * r * 0.16, y, r, r * 0.8, 36, d * 27))); }
  const [tx, ty] = at(0.88), [ex, ey] = at(1), tuft = curve([[tx - 5, ty + 1], [tx + 5, ty + 1], [ex + 8, ey - 1], [ex + 1, ey + 7], [ex - 7, ey]], true);
  return mass([tuft], HAIR, { dx: -2.4, dy: -2 }) + lump.map((d) => mass([d], HAIR, { dx: -3, dy: -2.6 })).join('') + mass([poly(oval(tx, ty - 1, 7.4, 4.4, 28))], L.sash, { dx: -2, dy: -1.5 }) + fill(poly(oval(tx, ty - 1, 2.4, 2.4, 16)), L.stitch);
}
const plaitLine = (F: Frame, i: 0 | 1): V3[] => { const d = i ? 1 : -1, [[x, y]] = F.inHead([d * 46, 22, 12]); return [0, 1, 2, 3, 4].map((j): V3 => [x + d * (2 + j * 1.6), y + j * 15.5, 0]); };

// ---------- the bundle: her skirt tied up over her, two ends of its knot standing like ears
const R = 45, BALL = ((): string => {
  const ball = curve([[0, -R - 5], [R * 0.72, -R * 0.74], [R, -2], [R * 0.76, R * 0.72], [0, R * 0.96], [-R * 0.76, R * 0.72], [-R, -2], [-R * 0.72, -R * 0.74]], true), pull = [-62, -34, -8, 20, 48].map((a) => { const s = Math.sin((a * Math.PI) / 180); return leaf(soften([[s * 5, -R - 3], [s * R * 0.62, -R * 0.42], [s * R * 0.92, mix(4, 14, Math.abs(s))]], 6), 6.4); });
  const on = [[-25, 4, 11, 1], [6, 13, 12, 3], [32, -4, 10, 0], [-8, -18, 9, 0], [-20, 33, 9, 3], [27, 28, 10, 1]].map(([x, y, r, k], i) => posy(x, y, r, k, i)).join('');
  return mass([ball], L.suit, { dx: -11, dy: -8, over: on, cast: pull });
})();
const LUG = (d: 1 | -1) => { const Q: P2[] = [[0, 2], [6, -13], [19, -27], [27, -24], [24, -9], [11, 3]], at = (q: P2[]) => q.map(([x, y]): P2 => [x * d, y]); return mass([curve(at(Q), true)], L.sash, { dx: -3, dy: -4, cast: [leaf(at([[3, -1], [12, -12], [21, -20]]), 4)] }) + line(curve(at(Q.slice(1, 5))), L.stitch, 2.6); };
const TIE = mass([poly(oval(0, 0, 11, 8, 36))], L.sash, { dx: -3, dy: -3, cast: [leaf([[-2, -6], [1, 0], [-1, 6]], 3)] });

/** Her moments; the opening's come before `O`. */
const O = 2.75, LOOP = 7.6, BITS = 6, W = { b1: 0.34, b2: 0.76, down: 1.14, pop: 1.66, tada: 2.02, home: 2.36, wind: O + 1.15, spin: O + 1.42, sink: O + 2.3, look: O + 2.75, left: O + 3.12, right: O + 3.78, both: O + 4.5, up: O + 4.78, laugh: O + 5.28, rest: O + 6.35 };
const HOP = 0.44, SPIN = 8;
/** She sits in the middle of it, the cloth standing round her. */
const DOME: Pose = { hold: 0, py: 41, tall: 0.97, puff: 0, dome: 1, roll: 0, bend: 0, bend2: 0, hr: 0, hy: 8, hp: 0, hh: 2, s0: 0, s1: 0, u0: 37, f0: 30, u1: 37, f1: 30, w0: 0, w1: 0, life: 0.3 };
const UPARMS: Pose = { a0: 214, u0: 39, b0: 252, f0: 38, w0: 8, a1: -34, u1: 39, b1: -72, f1: 38, w1: -8 };
const beats: Move[] = [
  { at: 0.001, in: 0.02, feel: 'soft', to: { hold: 0, ...DOME, py: 34, dome: 0.6, a0: 150, b0: 200, a1: 30, b1: -20, hh: 8, life: 0 } },
  { at: W.pop, in: 0.14, feel: 'pop', to: { py: -4, tall: 1.1, puff: 0.6, dome: 0, ...UPARMS, hh: -5, hp: 9, hr: 5, s0: -7, s1: -7, bend: -3, heel0: 26, heel1: 26 } },
  { at: W.pop + HOP, in: 0.07, feel: 'pop', to: { py: 15, press: 0.05, tall: 0.94, puff: 0.5, hh: 5, hp: -3, heel0: 0, heel1: 0, s0: -2, s1: -2 } },
  { at: W.pop + HOP + 0.09, in: 0.2, feel: 'pop', to: { py: -3, press: -0.02, tall: 1.05, puff: 0.35, hr: -7, hy: 2, hp: 6, hh: -3, bend: 4, bend2: 3, roll: -3, a0: 196, b0: 236, a1: -16, b1: -58, s0: -5, s1: -5, heel0: 10, heel1: 10, cheek: 0.5 } },
  { at: W.home, in: 0.32, feel: 'pop', to: 'rest' },
  // (round she goes)
  { at: W.wind, in: 0.22, feel: 'soft', to: { hold: 0, py: 11, roll: 4, bend: 5, bend2: 6, twist: 12, hy: 14, hr: 6, a0: 146, u0: 38, b0: 126, f0: 34, a1: 24, u1: 38, b1: 34, f1: 34, press: 0.02, hh: 3 } },
  { at: W.spin, in: 0.12, feel: 'pop', to: { py: -7, roll: 0, bend: 0, bend2: 0, twist: 0, hy: 0, hr: 0, a0: 196, u0: 40, b0: 208, f0: 40, a1: -16, b1: -28, f1: 40, press: -0.02, tall: 1.05, hh: 0, puff: 0.8 } },
  { at: W.sink, in: 0.2, feel: 'soft', to: { ...DOME, py: 45, a0: 222, u0: 38, b0: 262, f0: 38, a1: -42, u1: 38, b1: -82, f1: 38, hp: 8, hh: -5, dome: 1.35, puff: 0.2, press: 0 } },
  { at: W.sink + 0.2, in: 0.24, feel: 'soft', to: { ...DOME, a0: 158, b0: 200, a1: 22, b1: -20, hp: -3 } },
  // (what a lot of air. Pressed down here, it comes up there)
  { at: W.look, in: 0.22, feel: 'soft', to: { hr: -8, hy: 14, hp: -9, a0: 172, b0: 214, a1: 14, b1: -24, bend: -3, s0: -4 } },
  { at: W.left, in: 0.1, feel: 'pop', to: { a0: 160, u0: 31, b0: 108, f0: 22, w0: 52, s0: 4, pl: -1, pr: 1, hr: -12, hh: 5, hp: -12, bend: -7, bend2: -5, roll: -3 } },
  { at: W.left + 0.22, in: 0.2, feel: 'soft', to: { hy: 34, hr: 9, hp: -7, hh: 1, a1: -14, b1: -56, s1: -5 }, lag: { hy: 0, hr: 0 } },
  { at: W.right - 0.1, in: 0.1, feel: 'soft', to: { a1: -30, b1: -66, s1: -8 } },
  { at: W.right, in: 0.1, feel: 'pop', to: { a1: 20, u1: 31, b1: 72, f1: 22, w1: -52, s1: 4, pl: 1, pr: -1, hr: 13, hh: 5, hp: -12, bend: 7, bend2: 5, roll: 3, a0: 176, u0: 37, b0: 226, f0: 30, w0: 0, s0: -4 } },
  { at: W.right + 0.24, in: 0.2, feel: 'soft', to: { hy: -4, hr: -9, hp: -7, hh: 1 }, lag: { hy: 0, hr: 0 } },
  // (both at once, then)
  { at: W.both - 0.22, in: 0.2, feel: 'soft', to: { a0: 216, u0: 37, b0: 262, f0: 34, a1: -38, u1: 37, b1: -84, f1: 34, w1: 0, hy: 10, hr: 0, hp: 5, bend: 0, bend2: 0, roll: 0, py: 37, tall: 1.05, s0: -8, s1: -8, hh: -3 } },
  { at: W.both, in: 0.1, feel: 'pop', to: { a0: 156, u0: 31, b0: 104, f0: 22, w0: 56, a1: 24, u1: 31, b1: 76, f1: 22, w1: -56, s0: 5, s1: 5, pl: -1.1, pr: -1.1, py: 47, press: 0.05, tall: 0.93, hp: -12, hh: 8, dome: 1.2 } },
  // (it all goes out underneath, and up she goes)
  { at: W.up, in: 0.12, feel: 'snap', to: { py: -5, press: -0.04, tall: 1.1, puff: 0.8, dome: 0, pl: 0, pr: 0, a0: 208, u0: 39, b0: 236, f0: 38, w0: 0, a1: -28, u1: 39, b1: -58, f1: 38, w1: 0, hp: 6, hh: -5, s0: -8, s1: -8, heel0: 28, heel1: 28 } },
  { at: W.up + HOP, in: 0.07, feel: 'pop', to: { py: 16, press: 0.06, tall: 0.93, puff: 0.5, hh: 6, hp: -4, heel0: 0, heel1: 0, s0: -2, s1: -2, a0: 190, b0: 214, a1: -8, b1: -34 } },
  { at: W.laugh, in: 0.24, feel: 'pop', to: { py: 4, press: 0, tall: 0.99, puff: 0.1, bend: 5, bend2: 6, hr: -9, hy: 2, hp: 3, hh: 3, hold: 1, a0: 160, u0: 34, b0: 118, f0: 27, w0: 0, a1: 16, u1: 39, b1: 17, f1: 23, w1: 0, s0: -4, s1: -4, cheek: 0.7, life: 1 } },
  { at: W.rest, in: 0.34, feel: 'pop', to: 'rest' },
];

export const girl: Costume = {
  id: 'kurdish.girl', who: { body: 3, skin: 3, hair: 4, hairC: 1, head: 0, beard: 0 }, stance: STANCE, heads: [0, 30], swaps: [15],
  spin: { n: SPIN, face: 'joy', hands: ['open', 'open'], pose: { arms: [{ s: [-39, 84, 0], e: [-88, 78, 6], h: [-134, 62, 8] }, { s: [39, 84, 0], e: [88, 78, 6], h: [134, 62, 8] }] } },
  chains: (F) => ({ skirt: skirtChain(F), ...Object.fromEntries(([0, 1] as const).map((i) => [`plait${i}`, { on: 'head', s: { pts: plaitLine(F, i).filter((_, j) => j < 4).map((q, j): V3 => (j === 3 ? plaitLine(F, i)[4] : q)), firm: [17, 14] as [number, number], keep: 0.45, most: 0.5, weight: 640, hangs: true, turn: 0.85 } }])), drops: { on: 'head', swing: 'drops', s: { pts: F.inHead([0, -31, 60], [0, -21, 60], [0, -11, 60]).map(flat), firm: [10, 8], keep: 0.3, most: 0.8, weight: 700 } } }),
  own: (F) => { const c: V3 = [F.pelvis[0], F.ground - R + 1, 0]; return { crown: { on: 'head', at: F.inHead([0, -46, 0])[0] }, ball: { on: 'world', at: c }, lug0: { on: 'ball', at: [c[0], c[1] - R - 7, 0] }, lug1: { on: 'ball', at: [c[0], c[1] - R - 7, 0] }, under: { on: 'world', at: [c[0], F.ground - 1, 0] }, ...Object.fromEntries(Array.from({ length: BITS }, (_, i) => [`bit${i}`, { on: 'world', at: c }])) }; },
  body(f, F, k) {
    const v = F.view, cx = F.pelvis[0], [[, a], [, b]] = F.body([0, 112, 0], [0, 206, 0]), q = F.k, c: P2 = [cx, F.ground - R + 1], at = (x: number, y: number, svg: string) => `<g transform="translate(${n(x)} ${n(y)})">${svg}</g>`, tied = { by: 'tied', is: 1 };
    const u = (p: V3) => Math.max(0, Math.min(1.05, (p[1] - a) / (b - a))), side = (d: 1 | -1) => (p: V3): V3 => { const w = soft(((p[0] - cx) * d + 6) / (46 * q)) * Math.sin(Math.PI * Math.min(1, u(p) * 0.92 + 0.04)); return [d * 13 * w, -17 * w, 0]; };
    return [
      { name: 'under', svg: fill(poly(oval(cx, F.ground - 1, 46, 7, 48)), '#0E3A3A', ' fill-opacity=".2"'), on: 'under', cell: 60, when: tied, placed: true },
      ...([0, 1] as const).map((i): Piece => ({ name: `lug${i}`, svg: at(c[0], c[1] - R - 7, LUG(i ? 1 : -1)), on: `lug${i}`, cell: 30, when: tied, placed: true })), { name: 'ball', svg: at(c[0], c[1], BALL + at(0, -R - 5, TIE)), on: 'ball', cell: 60, when: tied, placed: true },
      ...dressed(f, F, k, { floor: 86, plain: true, skirt: new Skirt(k.still ? 1 : 0.32, 0), cape: [headShade(f, v, F.pose, 3, 11)], legs: L.sash, morph: [{ by: 'dome', d: (p: V3): V3 => { const w = Math.min(1, Math.max(0, u(p))); return [(p[0] - cx) * 0.62 * Math.sin(Math.PI * w ** 0.62) * (1 - 0.3 * w), (-24 * Math.sin(Math.PI * w ** 0.8) + 17 * w ** 1.6) * q, 0]; } }, { by: 'hold', d: (p: V3): V3 => { const y = u(p), w = Math.min(1.15, Math.max(0, Math.abs(p[0] - cx) - 8 * q) / (48 * q)) ** 1.5 * (y < 0.42 ? soft(y / 0.42) : mix(1, 0.62, soft((y - 0.42) / 0.6))); return [Math.sign(p[0] - cx) * 52 * q * w, -30 * q * w, 0]; } }, { by: 'pl', d: side(-1) }, { by: 'pr', d: side(1) }] }),
      ...Array.from({ length: BITS }, (_, i): Piece => ({ name: `bit${i}`, svg: at(c[0], c[1], posy(0, 0, 6.4, [1, 0, 3][i % 3], i)), on: `bit${i}`, cell: 40, when: { by: 'bits', is: 1 }, placed: true })),
    ];
  },
  head(f, v, k) {
    const r = roll(v, L), deep = ((d) => (x: number) => d(x, -46))(deepLathe(ROLL, v)), F = k.F;
    // (as she whirls round the plaits stand straight out, a little behind the turn)
    const flying = (front: 1 | -1): Piece[] => ([0, 1] as const).filter((i) => (v.z([i ? 62 : -62, 20, 0]) >= 0 ? 1 : -1) === front).map((i): Piece => ({ name: `out${i}`, svg: plait([0, 1, 2, 3, 4].map((j): P2 => v.at([(i ? 1 : -1) * (43 + j * 17), 24 - j * 1.5 - j * j * 0.7, (i ? 1 : -1) * j * 5]))), on: 'head', cell: 12 }));
    return [
      ...(k.still ? flying(-1) : ([0, 1] as const).map((i) => k.hang(`plait${i}`, plait(plaitLine(F, i).map(([x, y]) => [x, y] as P2)), { cell: 6 }))),
      { name: 'face', svg: (q) => bareFace(f, v, q, `<g opacity=".25">${inside(HEAD_D, fill(shift(r.d, 1, 7), '#4A1626'))}</g>`), deep: bareDeep(v), on: 'head', cell: 9 },
      { name: 'drops', svg: r.drops, deep, on: 'crown', cell: 8, morph: [{ by: 'drops', d: (_: V3, _x: number, y: number): V3 => [(y + 34) * 0.9, 0, 0] }] }, { name: 'roll', svg: r.svg, deep, on: 'crown', cell: 12 }, ...(k.still ? flying(1) : []),
    ];
  },
  play: {
    open: O, loop: LOOP, base: { hold: 1, puff: 0, dome: 0, pl: 0, pr: 0 }, beats, lag: { puff: 0.03, dome: 0.02, pl: 0, pr: 0.05 }, breaths: 3,
    faces: {
      warm: { xp: 'happy', gaze: [0.1, 0], act: { mouth: 'smile' } }, joy: { xp: 'excited', gaze: [0, -0.1], act: { mouth: 'cheer' } }, laugh: { xp: 'excited', act: { mouth: 'cheer', lids: { l: [0.84, 0.84], r: [0.84, 0.84], arch: 1.1, shut: true } } }, hit: { xp: 'excited', act: { mouth: 'grit', lids: { l: [0.86, 0.86], r: [0.86, 0.86], arch: 0.9, shut: true } } },
      ready: { xp: 'happy', gaze: [0.8, 0.2], act: { mouth: 'side' } }, oh: { xp: 'wow', gaze: [0, 0.3], act: { mouth: 'oh' } }, down0: { xp: 'happy', gaze: [-0.7, 0.8], act: { mouth: 'smile' } }, pushL: { xp: 'happy', gaze: [-0.6, 0.8], act: { mouth: 'side' } }, there: { xp: 'wow', gaze: [0.9, 0.3], act: { mouth: 'oh' } }, pushR: { xp: 'happy', gaze: [0.7, 0.8], act: { mouth: 'side' } }, here: { xp: 'wow', gaze: [-0.9, 0.3], act: { mouth: 'oh' } }, sure: { xp: 'happy', gaze: [0, 0.4], act: { mouth: 'side' } }, up: { xp: 'wow', gaze: [0, -0.3], act: { mouth: 'gasp' } },
    },
    mood: [[0, 'joy'], [W.tada + 0.1, 'laugh'], [W.home + 0.1, 'warm/half'], [W.home + 0.14, 'warm'], [O, 'warm'], [O + 0.7, 'warm/half'], [O + 0.73, 'warm/shut'], [O + 0.8, 'warm/half'], [O + 0.83, 'warm'], [W.wind + 0.02, 'ready'], [W.spin, 'joy'], [W.sink + 0.05, 'oh'], [W.look, 'oh/half'], [W.look + 0.04, 'down0'], [W.left - 0.02, 'pushL'], [W.left + 0.24, 'there'], [W.right - 0.04, 'pushR'], [W.right + 0.26, 'here'], [W.both - 0.24, 'sure'], [W.both, 'hit'], [W.up + 0.02, 'up'], [W.up + HOP, 'hit'], [W.laugh + 0.06, 'laugh'], [W.laugh + 0.7, 'joy'], [W.rest + 0.02, 'warm/half'], [W.rest + 0.06, 'warm']],
    hands: [[[0, 'open'], [W.home, 'half'], [W.home + 0.16, 'fist'], [W.wind, 'open'], [W.laugh, 'half'], [W.laugh + 0.14, 'fist']], [[0, 'open'], [W.home, 'half'], [W.home + 0.16, 'fist'], [W.wind, 'open'], [W.laugh, 'half'], [W.laugh + 0.14, 'fist']]],
    play({ t, C, beats }) {
      if (t < W.pop) C.go = -900;
      for (const [at, h] of [[W.pop, 40], [W.up, 46]]) { const u = (t - at) / HOP; if (u > 0 && u < 1) C.up += 4 * h * u * (1 - u); }
      // (the skirt swung from side to side)
      const s = Math.sin(((t - O) / 1.15) * 2 * Math.PI) * soft((t - O) / 0.2) * soft((W.wind - t) / 0.2); if (t > O && t < W.wind) { C.roll += 4.5 * s; C.px += 6 * s; C.bend -= 3 * s; C.hr -= 4 * s; C.a0 += 7 * s; C.b0 += 9 * s; C.a1 += 7 * s; C.b1 += 9 * s; C.hh += Math.abs(s) * 2; }
      const j = beats(W.laugh + 0.2, 4, 0.17); C.hh += j * 2; C.s0 += j * 2.4; C.s1 += j * 2.4; C.py += j;
    },
    will({ t, K }) { if (t < W.pop + 0.05) for (const k in K) K[k].reset(); },
    own({ t, C, p, P, F }) {
      p.tied = t < W.pop ? 1 : 0; p.legs = C.dome > 0.5 ? 0 : 1; p.hold = C.hold; p.puff = C.puff; p.dome = C.dome; p.pl = C.pl; p.pr = C.pr; p.wave0 = 0; p.wave1 = 0; p.cross0 = 0; p.cross1 = 0;
      const s = (t - W.spin) / (W.sink - W.spin); p.spin = s >= 0 && s < 1 ? Math.floor((1 - (1 - s) ** 1.35) * SPIN * 2) % SPIN : -1;
      // ---- the bundle: two hops and down, then it cannot keep still
      const c = F.rests.ball, X = [330, 190, 92, 0], T = [-0.12, W.b1, W.b2, W.down], i = t < T[1] ? 0 : t < T[2] ? 1 : 2, u = Math.min(1, (t - T[i]) / (T[i + 1] - T[i])), h = [120, 92, 70][i], x = c[0] + mix(X[i], X[i + 1], u), hit = t >= W.down ? t - W.down : t - T[i], ring = i || t > T[1] ? Math.exp(-hit * 9) * Math.cos(hit * 24) : 0, air = u < 1 ? 4 * h * u * (1 - u) : 0;
      const g = t > W.down + 0.2 ? soft((t - W.down - 0.2) / 0.08) * Math.sin((t - W.down) * 46) * soft((W.pop - 0.08 - t) / 0.06) : 0, last = soft((t - W.pop + 0.1) / 0.1), sq = 1 - 0.3 * ring * (u < 1 && t < W.down ? Math.max(0, 1 - u * 5) : 1) + (u < 1 ? 0.1 * Math.min(1, u * 4) * Math.abs(1 - 2 * u) : 0) - 0.3 * last + 0.03 * g, wide = 1 / Math.sqrt(Math.max(0.4, sq)), a = ((t < W.down ? (1 - (t - T[0]) / (W.down - T[0])) * 540 : g * 5) * Math.PI) / 180, C1 = Math.cos(a), S1 = Math.sin(a), y = F.ground - (R - 1) * sq - air;
      P.ball = mat([C1 * wide, -S1 * wide, 0, S1 * sq, C1 * sq, 0, 0, 0, 1], [x, y, 0]); const k = [x + S1 * (R + 7) * wide, y - C1 * (R + 7) * sq, 0] as V3;
      for (const d of [0, 1] as const) { const e = a + (d ? 1 : -1) * (0.28 * ring + 0.2 * g * (d ? 1 : -1) - 0.5 * last) , ce = Math.cos(e), se = Math.sin(e); P[`lug${d}`] = mat([ce, -se, 0, se, ce, 0, 0, 0, 1], k); }
      const w = Math.max(0.3, 1 - air / 170); P.under = mat([w * wide, 0, 0, 0, w, 0, 0, 0, 1], [x, F.ground - 1, 0]);
      // ---- a few of its flowers fly
      const f = t - W.pop; p.bits = f >= 0 && f < 0.62 ? 1 : 0; for (let j = 0; j < BITS; j++) { const q = ((-158 + j * 27) * Math.PI) / 180, v = 330 + 60 * ((j * 7) % 3), e = f * (j % 2 ? 6 : -7), z = Math.max(0.02, Math.min(1, f * 14, (0.62 - f) * 5)); P[`bit${j}`] = mat([Math.cos(e) * z, -Math.sin(e) * z, 0, Math.sin(e) * z, Math.cos(e) * z, 0, 0, 0, 1], [c[0] + Math.cos(q) * v * f * (1 - 0.5 * f), c[1] - 8 + Math.sin(q) * v * f + 470 * f * f, 0]); }
    },
  },
  film: { bg: 'BFE6DD', at: [4, 58], high: 450 },
};
