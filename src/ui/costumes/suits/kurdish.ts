// Kurdish (one costume for all four): the man and the boy in the wide trousers, the wound sash and the checked turban. Its
// shape in plain black: a great turban, both arms thrown wide, two bells of trouser pulled in at the ankle.
// His feeling: the heartiest welcome there is. His joke: he bows so low that the turban's end slides down over his eyes, and
// he welcomes everyone all the same.
import { Egg, Lathe, View, fill, leaf, line, mass, oval, poly, shift, soften, type P2, type P3, type Tone } from '../../costume3d';
import { CREAM_CLOTH, bloom, headShade, type Fig } from '../common';
import { CHECK, KURD, SASH, SHOE, SOLE, TORSO, legOf } from '../kurdish';
import { HEAD, deepEgg, deepLathe, type Costume, type Kit, type Move, type Piece, type Pose } from '../kit/build';
import { flat, mix, soft, type Frame, type Stance, type SuitPose } from '../kit/frame';
import { HANDS, type Shape } from '../kit/hand';
import { leads } from '../kit/mover';
import { bareDeep, bareFace, clothCuff, footAt, n2 as n } from '../kit/parts';
import type { V3 } from '../../rig/skeleton';

const L = KURD.blue, CREAM: Tone = { ...CREAM_CLOTH, op: 0.36, hi: '#FFFFFF' };

const STANCE: Stance<SuitPose> = { deg: 24, pose: {
  still: true, xp: 'happy', post: { hip: 9, chest: -4, hips: -0.12, shoulders: 0.1 },
  arms: [{ s: [-42, 84, 0], e: [-90, 119, 26], h: [-14, 97, 66] }, { s: [42, 84, 0], e: [84, 112, -4], h: [128, 84, 26] }],
  legs: [[[-24, 138, 2], [-38, 168, 10], [-46, 199, 12]], [[24, 138, 0], [33, 168, 6], [34, 199, -2]]], feet: [{ yaw: 62 }, { yaw: 20 }],
  head: { turn: -14, tilt: -5, y: -1, gaze: [0.1, 0] },
} };
/** The turban's loose end as it falls over his eyes, from the fold it is tucked in; how it folds up over the crown. */
const END: P3[] = [[-5, -52, 64], [-5, -34, 69], [-4, -16, 71], [-3, 2, 71], [-2, 20, 70], [-1, 34, 69]], UP = [0, 3.3, 3.42, 3.5, 3.46, 3.3], LEAN = [0, 0.02, 0.06, 0.12, 0.22, 0.34];

/** Two bells of cloth pulled in at the waist and the ankle, a red band closing each. */
export function trousers(k: Kit) {
  const v = k.F.view, H = k.F.pose, sash = SASH.outline(v), D = [0, 1].map((i) => { const a = H.legs[i][2], d = i ? 1 : -1; return legOf(d, [a[0] - d * 35, a[1] - 199, a[2] - 2], 0, 0); }), near = k.F.near;
  const band = [0, 1].map((i) => { const [X, Y, Z] = H.legs[i][2]; return new Lathe([[192, 22, 24, X, Z], [198 + Y - 199, 23.5, 25.5, X, Z], [204 + Y - 199, 22, 24, X, Z]]).outline(v); });
  const leg = (i: 0 | 1): Piece => {
    const l = D[i], d = i ? 1 : -1, folds: string[] = [], out = l.outline(v);
    for (const [t, y1, b] of [[-128, 166, 6], [-58, 160, -8], [22, 170, 9], [92, 160, 7], [160, 166, -7]]) folds.push(l.fold([[t * d, 134], [(t + b * 0.6) * d, (134 + y1) / 2], [(t + b * 2) * d, y1]], v, 6));
    for (const [t, y0, b] of [[-92, 172, -5], [-24, 175, -7], [52, 170, 6], [120, 175, 6]]) folds.push(l.fold([[t * d, 199], [(t + b * 0.4) * d, (199 + y0) / 2], [(t + b * 1.6) * d, y0]], v, 6.4));
    const side = d * 9;
    return { name: `leg${i}`, svg: mass([out], L.suit, { dx: -13, dy: -7, cast: [...folds, shift(sash, -6, 8), shift(sash, 6, 8), ...(i === near ? [] : [shift(D[near].outline(v), 5, 4)])] }), on: k.F.bag(i), deep: deepLathe(l, v), cell: 7,
      // (its bell: it swings after his hips, and fills with air)
      morph: [{ by: 'bags', d: (_, x, y) => { const q = Math.sin(Math.PI * soft((y - 132) / 66)); return [q * 30, 0, 0]; } }, { by: 'puff', d: (_, x, y) => { const q = Math.sin(Math.PI * soft((y - 136) / 58)); return [(x - v.x([side * 3.6, 0, 4])) * 0.26 * q, -9 * q, 0]; } }] };
  };
  const cuff = (i: 0 | 1): Piece => ({ name: `band${i}`, svg: mass([band[i]], L.sash, { dx: -6, dy: 0, hi: 0, cast: [shift(D[i].outline(v), 0, -4)] }), on: `cuff${i}`, cell: 40 });
  return { leg, cuff, near, far: k.F.far };
}
/** White knitted shoes, turned up a little at the toe. */
export function shoe(k: Kit, i: 0 | 1): Piece {
  const v = k.F.view, H = k.F.pose, a = H.legs[i][2], yaw = (i ? 1 : -1) * (H.feet?.[i].yaw ?? 10), P = footAt([a[0], a[1], a[2]], yaw, k.F.stance.ball ?? 17), e = new Egg(P(0, 204.5, 10), [20.5, 12.5, 31], -5, yaw), toe = new Egg(P(0, 199, 37), [11.5, 9.5, 11], -30, yaw), sole = new Egg(P(0, 212.4, 10), [21.5, 4.6, 33], 0, yaw);
  const knit = [0.86, 0.5].map((z) => e.line([0, -0.62, z], [[-13, 5], [-7, 1.4], [0, 0], [7, 1.4], [13, 5]], v)).join('');
  return k.foot(i, mass([sole.outline(v)], SOLE, { dx: -4, dy: -1 }) + mass([e.outline(v), toe.outline(v)], { ...SHOE, hi: '#FFFFFF' }, { dx: -5, dy: -4, over: line(knit, L.sash.c, 3) }));
}
/** The jacket, open to the waist over a cream shirt, its edges bound in red and gold. */
export function jacket(k: Kit, f: Fig): string {
  const v = k.F.view, vee = soften([[-35, 48], [-32, 64], [-21, 90], [-10, 116]], 6), right = vee.map(([t, y]) => [-t, y] as P2), head = headShade(f, v, k.F.pose, 3, 12);
  const shirt = mass([TORSO.patch([...vee, ...right.slice().reverse()], v)], CREAM, { dx: -99, dy: 0, lit: [TORSO.patch([[-60, 40], [8, 40], [4, 130], [-60, 130]], v)], hi: 0, cast: [head, TORSO.fold([[3, 80], [2, 97], [3, 113]], v, 3.6)], over: [86, 99].map((y) => fill(TORSO.decal(-6, y, oval(0, 0, 3, 3, 18), v), L.sash.c)).join('') });
  const trim = [vee, right].map((q, i) => line(TORSO.line(q.map(([t, y]) => [t + (i ? 4.6 : -4.6), y] as P2), v), L.sash.c, 9.4) + line(TORSO.line(q.map(([t, y]) => [t + (i ? 9.6 : -9.6), y] as P2), v), L.stitch, 3)).join('');
  const col = [1, -1].map((s) => TORSO.patch([[3 * s, 64], [13 * s, 82], [34 * s, 69], [39 * s, 52], [8 * s, 52]], v)).map((q) => (q ? mass([q], CREAM, { dx: -2.5, dy: -3, hi: 0, cast: [headShade(f, v, k.F.pose, 2, 7)] }) : '')).join('');
  return mass([new Lathe([[46, 27, 26], [64, 33, 31]]).outline(v)], CREAM, { dx: -4, dy: 0, hi: 0, cast: [head] }) + mass([TORSO.outline(v, 52, 130)], L.suit, { dx: -14, dy: -6, cast: [head, TORSO.fold([[-52, 106], [-62, 98], [-76, 94]], v, 5), TORSO.fold([[62, 108], [74, 99], [86, 95]], v, 5)], over: trim }) + shirt + col;
}
/** The sash wound round him: three soft turns, a row of large flowers. */
export function sash(k: Kit): string {
  const v = k.F.view, bow = (y: number, q: number) => (th: number) => y + q * Math.cos(((th + v.deg) * Math.PI) / 180), wind = [[-150, 117, 8], [-40, 116, 9], [70, 118, 8], [-95, 129.5, -7], [15, 130.5, -8], [125, 129.5, -7]].map(([t, y, a]) => SASH.fold([[t - 42, y - a * 0.4], [t, y], [t + 42, y + a * 0.4]], v, 5, true));
  let fl = ''; for (let i = 0; i < 9; i++) { const t = i * 40 - 20, q = i % 3; if (Math.abs(((t - 56 + 540) % 360) - 180) > 16 && SASH.face(t, 123, v) > 0.34) fl += bloom(SASH, v, t, bow(123.4, 2.2)(t), 9.8, L.petals[q === 1 ? 1 : 0], q === 1 ? L.petals[0] : L.sash.c, i, L.petals[2]); }
  return mass([SASH.outline(v, bow(107, 2), bow(139, 2.6))], L.sash, { dx: -11, dy: -5, cast: wind, over: fl + line(SASH.ring(bow(108.4, 2), v), L.stitch, 3) + line(SASH.ring(bow(137.6, 2.6), v), L.stitch, 3) });
}
/** One of the sash's two ends, hanging: its fringe, its gold stripe. `Q`: a place on it, down (0..1) and across (-1..1). */
export function sashEnd(P: P2[], w: [number, number]): string {
  const [a, b] = P, len = Math.hypot(b[0] - a[0], b[1] - a[1]), ux = (b[0] - a[0]) / len, uy = (b[1] - a[1]) / len, Q = (t: number, e: number): P2 => { const q = mix(w[0], w[1], t ** 0.7) * e; return [a[0] + ux * len * t - uy * q, a[1] + uy * len * t + ux * q]; }, side = (e: number) => Array.from({ length: 9 }, (_, i) => Q(i / 8, e));
  const tuft = [-0.78, -0.26, 0.26, 0.78].map((e) => { const [x, y] = Q(0.99, e); return `M${n(x)},${n(y)}l${n(ux * 7 - uy * e * 1.6)},${n(uy * 7 + ux * e * 1.6)}`; }).join('');
  return line(tuft, L.petals[0], 4.6) + mass([poly([...side(-1), ...side(1).reverse()])], L.sash, { dx: -4, dy: -1, over: line(`M${Q(0.8, -1.1).map(n).join(',')}L${Q(0.8, 1.1).map(n).join(',')}`, L.stitch, 3.4) });
}
/** The turban: a great checked cloth wound over a crown, two turns crossing over the brow, each with its two dark stripes.
 *  `tuck`: the fold its loose end is pushed under. */
export function wound(v: View, big = 1): { back: string; tuck: string; edge: string } {
  const E = (y: number, r: P3, pitch: number, roll: number) => new Egg([0, y * big + 34 * (big - 1), -2], [r[0] * big, r[1] * big, r[2] * big], pitch, 0, roll), crown = E(-64, [55, 35, 54], -5, 0), brow = E(-37, [63, 17, 61], -8, 1), one = E(-54, [62.5, 16.5, 61], -6, 13), two = E(-49.5, [64, 16, 62.5], -4, -13), D = (e: Egg) => e.outline(v);
  const check = [0.3, 0.55, 0.77].map((lat, j) => Array.from({ length: 14 }, (_, i) => { const a = ((i + (j % 2) * 0.5) * 2 * Math.PI) / 14, c = Math.sqrt(1 - lat * lat), k = 6.6 - j * 0.7; return fill(crown.decal([c * Math.sin(a), -lat, c * Math.cos(a)], [[0, -k], [k * 1.05, 0], [0, k], [-k * 1.05, 0]], v, 0.14), CHECK); }).join('')).join('');
  const stripes = (e: Egg) => fill(e.belt(0.3, 4.6, v), CHECK) + fill(e.belt(-0.18, 4.6, v), CHECK);
  // (a few long folds where it is pulled round)
  const pull = (e: Egg, at: number[], w = 4.4) => at.map((a) => { const P: P2[] = []; for (let i = 0; i <= 10; i++) { const t = ((a + i * 5) * Math.PI) / 180, la = -0.42 + 0.03 * i, c = Math.sqrt(1 - la * la), q: P3 = [c * Math.sin(t), -la, c * Math.cos(t)]; if (e.face(q, v) < 0.02) return ''; P.push(v.at(e.pt(q, 1))); } return leaf(P, w, true); });
  const back = mass([D(crown)], CREAM, { dx: -8, dy: -7, cast: [shift(D(one), 0, -5), shift(D(two), 0, -5)], over: check })
    + mass([D(brow)], CREAM, { dx: -7, dy: -5, cast: [shift(D(one), 1, 5), shift(D(two), 1, 5), ...pull(brow, [-60, 20, 90], 4)], over: fill(brow.belt(-0.45, 4, v), L.sash.c) })
    + mass([D(one)], CREAM, { dx: -7, dy: -8, cast: [shift(D(two), 1, 5), ...pull(one, [-70, 30, 120, 210])], over: stripes(one) }) + mass([D(two)], CREAM, { dx: -7, dy: -8, cast: pull(two, [-60, 40, 140, 230]), over: stripes(two) });
  const [tx, ty] = v.at(END[0]), tuck = mass([poly(oval(tx, ty * big + 34 * (big - 1), 23 * big, 8.6 * big, 40, -9))], CREAM, { dx: -4, dy: -4, over: fill(poly(oval(tx + 1, ty + 0.6, 24, 2, 30, -9)), CHECK) });
  return { back, tuck, edge: [brow, one, two].map((e) => fill(D(e), '#4A1626')).join('') };
}
/** A hand laid on the heart: fingers side by side, the thumb up along them. */
const SHAPES: Record<string, Shape> = { heart: { ...HANDS.hip, web: 0.5, thumb: [[-11, 5], [-3, 14], [5, 19.5], [13, 22]], tw: [6.8, 5.4], curl: 0.35, press: 0.9 } };
const KNOT = 56;
/** The checked cloth's loose end: two dark stripes down it, a red line, its fringe. */
export function looseEnd(P: P2[], w: [number, number]): string {
  const [a, b] = [P[0], P[P.length - 1]], ln = b[1] - a[1], Q = (t: number, e: number): P2 => [mix(a[0], b[0], t) + mix(w[0], w[1], soft(t * 1.4)) * e, a[1] + ln * t], side = (e: number) => Array.from({ length: 11 }, (_, i) => Q(i / 10, e)), dia = (t: number, e: number, k: number) => { const [x, y] = Q(t, e); return `M${n(x)},${n(y - k)}L${n(x + k)},${n(y)}L${n(x)},${n(y + k)}L${n(x - k)},${n(y)}Z`; };
  const tuft = [-0.88, -0.63, -0.38, -0.13, 0.13, 0.38, 0.63, 0.88].map((e) => { const [x, y] = Q(0.99, e); return `M${n(x)},${n(y)}l${n(e * 1.6)},9`; }).join('');
  const rows = [0.16, 0.34, 0.52, 0.7].flatMap((t, r) => (r % 2 ? [-0.62, -0.02, 0.6] : [-0.32, 0.3]).map((e) => dia(t, e, 6)));
  return line(tuft, CHECK, 5) + mass([poly([...side(-1), ...side(1).reverse()])], { ...CREAM, hi: undefined }, { dx: -7, dy: -2, over: fill(rows.join(''), CHECK) + line(poly([Q(0.87, -1.1), Q(0.87, 1.1)], false), L.sash.c, 5.4) });
}


/** The sash before it is wound: a long red ribbon, gold along both edges, its fringe at the far end. */
const RLONG = 660, RN = 23, RIBBON = ((): string => {
  const bar = (y: number, h: number, c: string) => `<rect x="-2" y="${y}" width="${RLONG - 4}" height="${h}" fill="${c}"/>`, bed = (x: number) => fill([0, 1, 2, 3, 4].map((i) => poly(oval(x + 5.6 * Math.cos(i * 1.2566), 5.6 * Math.sin(i * 1.2566), 4.6, 4.6, 20))).join(''), L.petals[0]) + fill(poly(oval(x, 0, 3.2, 3.2, 16)), L.sash.c);
  return line([-12, -4, 4, 12].map((y) => `M${RLONG - 8},${y}h6`).join(''), L.petals[0], 4.6) + bar(-15, 30, L.sash.c) + bar(5, 10, '#A02742') + Array.from({ length: 10 }, (_, j) => bed(40 + j * 62)).join('') + bar(-13.4, 2.8, L.stitch) + bar(10.6, 2.8, '#D2994C') + `<rect x="${RLONG - 24}" y="-15" width="3" height="30" fill="${L.stitch}"/>`;
})();

/** Its moments; the opening's come before `O`. */
const O = 2.95, LOOP = 7.9, SPIN = 8, T = { in: 0.32, stop: 1.4, hail: 1.78, bow: 2.5, gather: O + 0.95, wide: O + 1.2, slap: O + 1.98, odd: O + 2.72, in1: O + 3.16, blow1: O + 3.42, in2: O + 3.98, blow2: O + 4.34, reach: O + 4.98, peek: O + 5.28, fling: O + 6.16, home: O + 6.62 };
/** Everyone is welcome: all of him thrown open, up on his toes. */
const WIDE: Pose = { px: 2, py: -9, roll: 3, bend: -4, bend2: -4, tall: 1.06, press: -0.02, hr: 4, hy: 0, hp: 6, hh: -4, s0: -8, s1: -8, a0: 203, u0: 56, b0: 238, f0: 60, w0: 14, a1: -21, u1: 56, b1: -56, f1: 60, w1: -14, heel0: 22, heel1: 22, puff: 0.8, life: 0.15, cheek: 0.5, wide: 0.25 };
const GATHER: Pose = { px: -2, py: 15, roll: -2, bend: 5, bend2: 5, tall: 0.94, press: 0.04, hr: -4, hp: -8, hh: 5, s0: 4, s1: 4, a0: 140, u0: 50, b0: 356, f0: 40, w0: -30, a1: 40, u1: 50, b1: -160, f1: 38, w1: 20, puff: 0.2, life: 0.1, cheek: 0.2 };
/** Who put out the light? */
const ODD: Pose = { px: -5, py: 3, roll: -3, bend: -4, bend2: 2, tall: 1, press: 0, hr: -12, hy: 6, hp: 2, hh: 0, hx: -3, s0: -1, s1: -3, a0: 170, u0: 52, b0: 214, f0: 56, w0: 8, a1: 12, u1: 52, b1: -38, f1: 56, w1: -8, heel0: 0, heel1: 0, puff: 0.1, wide: 0, cheek: 0 };
const INHALE: Pose = { py: 6, tall: 1.05, bend: -5, bend2: -4, hp: 8, hr: -4, hx: 0, hh: -2, s0: -7, s1: -7, a0: 160, b0: 222, a1: 20, b1: -46, wide: -0.35, cheek: 0.75, puff: 0.3 };
const PUFF: Pose = { py: 9, tall: 0.96, bend: 5, bend2: 5, hp: -7, hr: 2, hx: 3, hh: 5, s0: 3, s1: 3, a0: 150, b0: 212, a1: 30, b1: -34, wide: -0.2, cheek: 0.1 };
/** One corner lifted: a sheepish look from under it. */
const PEEK: Pose = { px: 5, py: 5, roll: 4, bend: 4, bend2: 3, tall: 0.98, press: 0.01, hr: 9, hy: 3, hp: -2, hx: 2, hh: 3, s0: -5, s1: 2, pin0: 1, a0: 160, u0: 52, b0: 296, f0: 50, w0: 0, a1: 38, u1: 50, b1: -20, f1: 48, w1: 10, lift: 1, wide: 0.1, cheek: 0.3, puff: 0, life: 0.5 };
const FLING: Pose = { px: 0, py: -5, roll: -3, bend: -6, bend2: -5, tall: 1.05, hr: -8, hy: 0, hp: 9, hh: -4, hx: 0, s0: -10, s1: -2, pin0: 0, a0: 216, u0: 54, b0: 262, f0: 52, w0: -14, a1: 30, b1: -30, lift: 0, tuck: 1, heel0: 12, heel1: 12, cheek: 0.6, wide: 0.2 };

/** An arm on its way home to the heart: the elbow down first, the forearm short as it comes towards us, so the hand passes under the face. */
const folds = (at: number): Move[] => [{ at: at + 0.001, in: 0.12, feel: 'soft', to: { a0: 108, f0: 30 } }, { at: at + 0.16, in: 0.2, feel: 'pop', to: { a0: 116.1, f0: 70.9 } }];

const beats: Move[] = [
  // (the opening: he stops in a slide, and there he is)
  { at: 1.3, in: 0.06, feel: 'soft', to: { px: -14, py: 8, roll: -13, bend: -7, bend2: -4, tall: 0.97, press: 0.03, hr: -7, hy: 4, hp: -4, hh: 4, s0: -6, s1: -6, a0: 212, u0: 54, b0: 256, f0: 52, w0: 10, a1: -36, u1: 54, b1: -78, f1: 52, w1: -12, x0: -8, x1: 15, heel1: 0, puff: 0.5, life: 0 } },
  { at: T.hail - 0.2, in: 0.17, feel: 'soft', to: { ...GATHER, x0: 0, x1: 0 } },
  { at: T.hail, in: 0.24, feel: 'pop', to: WIDE },
  { at: T.bow, in: 0.34, feel: 'pop', to: 'rest', lag: leads(0.02, 0, 0.05) }, ...folds(T.bow),
  { at: T.gather, in: 0.24, feel: 'soft', to: GATHER },
  { at: T.wide, in: 0.24, feel: 'pop', to: WIDE },
  // (its end slaps down over his eyes; he is still smiling at everyone)
  { at: T.slap, in: 0.2, feel: 'soft', to: { tuck: 0 } }, { at: T.slap + 0.17, in: 0.11, feel: 'pop', to: { hp: -5, hh: 4, py: -1, heel0: 8, heel1: 8, press: 0.02, s0: -5, s1: -5, puff: 0.3, tall: 1.02 } },
  { at: T.odd, in: 0.3, feel: 'soft', to: ODD },
  { at: T.in1, in: 0.22, feel: 'soft', to: INHALE }, { at: T.blow1, in: 0.13, feel: 'pop', to: PUFF }, { at: T.blow1 + 0.02, in: 0.12, feel: 'soft', to: { blow: 0.8 } }, { at: T.blow1 + 0.3, in: 0.2, feel: 'soft', to: { blow: 0 } },
  { at: T.in2, in: 0.3, feel: 'soft', to: { ...INHALE, tall: 1.08, hp: 12, hh: -5, s0: -11, s1: -11, py: -2, heel0: 14, heel1: 14, cheek: 1, a0: 152, a1: 28 } }, { at: T.blow2, in: 0.13, feel: 'pop', to: { ...PUFF, tall: 0.93, bend: 8, bend2: 8, hp: -12, hh: 8, py: 13, heel0: 0, heel1: 0, press: 0.02 } }, { at: T.blow2 + 0.02, in: 0.12, feel: 'soft', to: { blow: 1.25 } }, { at: T.blow2 + 0.4, in: 0.2, feel: 'soft', to: { blow: 0 } },
  { at: T.reach, in: 0.3, feel: 'soft', to: PEEK, lag: { lift: 0.24, pin0: 0.02, hr: 0.22 } },
  { at: T.fling, in: 0.22, feel: 'pop', to: FLING },
  { at: T.home - 0.06, in: 0.14, feel: 'soft', to: { f0: 40, a0: 128, b0: 246 } }, { at: T.home, in: 0.36, feel: 'pop', to: 'rest', lag: { a0: 0.09, b0: 0.09, f0: 0.18, hy: 0.06, hr: 0.05 } }, ...folds(T.home),
];
/** What the loose end does: folded up over the crown, blown up off his face, held up by a corner. */
const BLOWN = [0, 0.75, 1.35, 1.9, 2.3, 2.6], HELD = [0, 0.32, 0.55, 0.75, 0.9, 0.9], ASIDE = [0, 0.3, 0.5, 0.7, 0.82, 0.85];
const run = (t: number) => { const u = Math.max(0, Math.min(1, (t - T.in) / (T.stop + 0.2 - T.in))); return -350 * (1 - u) ** 2.1; };
/** The ribbon in the air: he winds himself into it on his way, then its end comes round after him. */
function ribbon(t: number, from: V3): V3[] {
  const u = soft((t - 1.02) / 0.44), all = t < T.in ? Math.max(4, RLONG * soft(t / T.in)) : Math.max(4, (from[0] < -40 ? 300 - from[0] : 340) * (1 - u) ** 1.5), out: V3[] = [], n = 60, S: V3[] = [[from[0], from[1], 0]];
  for (let i = 1; i <= n; i++) { const s = (all * i) / n, a = -4.3 * soft(u * 1.7 - s / 420) + 0.16 * Math.sin(s * 0.021 - t * 17) * Math.min(1, s / 120) * (0.4 + 2.4 * u), q = S[i - 1]; S.push([q[0] + (all / n) * Math.cos(a), q[1] + (all / n) * Math.sin(a) * (1 - 0.3 * u), 0]); }
  for (let j = 0; j < RN; j++) { const s = Math.max(0, all - RLONG * (1 - j / (RN - 1))), x = (s / all) * n, i = Math.min(n - 1, Math.floor(x)), k = x - i; out.push([mix(S[i][0], S[i + 1][0], k), mix(S[i][1], S[i + 1][1], k), 0]); }
  return out;
}

export const man: Costume = {
  id: 'kurdish', who: { body: 0, skin: 2, hair: 1, beard: 1 }, stance: STANCE, heads: [0, 30], swaps: [15],
  spin: { n: SPIN, face: 'joy', hands: ['open', 'open'], pose: { arms: [{ s: [-42, 84, 0], e: [-92, 66, 6], h: [-138, 32, 8] }, { s: [42, 84, 0], e: [92, 66, 6], h: [138, 32, 8] }], legs: [[[-20, 138, 0], [-28, 168, 8], [-30, 199, 8]], [[20, 138, 0], [28, 168, 6], [28, 199, -2]]] } },
  chains(F) {
    const k = SASH.pt(KNOT, 122, 3), hang = (dx: number, len: number, lean: number): V3[] => { const [[x, y]] = F.body(k); return [0, 0.25, 0.5, 0.75, 1].map((t) => [x + dx + lean * t * t, y + 4 + len * t, 0]); };
    return {
      end: { on: 'head', s: { pts: F.inHead(...END), firm: [30, 24], keep: 0.5, most: 1.2, weight: 260 } },
      endA: { on: 'waist', s: { pts: hang(6, 36, 9), firm: [17, 12], keep: 0.34, most: 0.7, weight: 500 } }, endB: { on: 'waist', s: { pts: hang(-3, 48, -1), firm: [14, 10], keep: 0.34, most: 0.7, weight: 500 } },
      bags: { on: 'pelvis', swing: 'bags', s: { pts: F.body([0, 132, 30], [0, 172, 30]).map(flat), firm: [16, 16], keep: 0.24, most: 0.5, weight: 200 } },
    };
  },
  /** (where his fingers hold the loose end: its near corner) */
  own: (F) => { const [q] = F.inHead(END[4]); return { corner: { on: 'end.4', at: [q[0] - 52, q[1] + 34, q[2]] } }; },
  body(f, F, k) {
    const v = F.view, t = trousers(k), [[kx, ky]] = F.body(SASH.pt(KNOT, 122, 3)), kf = SASH.face(KNOT, 123, v), knot = poly(oval(kx, ky, 12.5 * (0.5 + 0.5 * kf), 10.5, 36)), dS = deepLathe(SASH, v);
    const cuff = (i: 0 | 1) => clothCuff(k, i, { tone: CREAM, trim: L.stitch, w: [14, 16.8], long: 11, band: { tone: L.sash, w: 16.6, long: 7 } }), W: [number, number, number] = [19.5, 17.5, 15.5];
    return [
      ...k.floor({ rx: 92 }), k.ribbon('ribbon', RIBBON, { long: RLONG, wide: 40, n: RN, cols: 88, when: { by: 'loose', is: 1 }, always: true }),
      ...k.hand(1, { side: 1 }), k.arm(1, W, L.sleeve), cuff(1),
      shoe(k, t.far), t.leg(t.far), t.cuff(t.far), shoe(k, t.near), t.leg(t.near), t.cuff(t.near),
      { name: 'jacket', svg: jacket(k, f), on: (p) => F.trunk(p[1]), deep: deepLathe(TORSO, v), morph: [k.breath()], cell: 8 },
      { name: 'sash', svg: sash(k), on: (p) => F.trunk(p[1]), deep: dS, morph: [k.breath(0.02)], cell: 9 },
      ...(k.still ? [] : [k.hang('endA', sashEnd([[kx + 6, ky + 4], [kx + 15, ky + 40]], [5, 12.5])), k.hang('endB', sashEnd([[kx - 3, ky + 4], [kx - 4, ky + 52]], [5, 13]))]),
      { name: 'knot', svg: kf > 0 ? mass([knot], L.sash, { dx: -4, dy: -4, cast: [poly(oval(kx + 3.6, ky + 1, 2.4, 7.4, 20, 24))] }) : undefined, on: (p) => F.trunk(p[1]), deep: dS, cell: 20 },
      HEAD,
      ...k.hand(0, { side: 1, shapes: SHAPES }), k.arm(0, W, L.sleeve), cuff(0),
    ];
  },
  head(f, v, k) {
    const q = wound(v), shade = `<g opacity=".3" transform="translate(3 9)">${q.edge}</g>`, P = END.map((p) => v.at(p)), z = END.map((p) => v.z(p)), deep = (_: number, y: number) => { const i = Math.max(1, P.findIndex((p) => p[1] >= y)), a = P[i - 1][1], b = P[i][1]; return y >= P[5][1] ? z[5] : mix(z[i - 1], z[i], soft((y - a) / (b - a))); };
    return [
      { name: 'face', svg: (s) => bareFace(f, v, s, shade), deep: bareDeep(v), on: 'head', cell: 9 },
      { name: 'turban', svg: q.back, deep: deepEgg([0, -50, -2], [62, 46, 61], v), on: 'head', cell: 12 },
      ...(k.still ? [] : [k.hang('end', looseEnd(P, [19, 41]), { deep, cell: 6 }), { name: 'tuck', svg: q.tuck, deep: () => z[0], on: 'head' as const, cell: 14 }]),
    ];
  },
  play: {
    open: O, loop: LOOP, base: { tuck: 1, puff: 0, blow: 0, lift: 0 }, beats, lag: { tuck: 0, blow: 0, puff: 0.03 }, pins: [{ on: 'corner', at: [0, 0, 0], grip: 20 }],
    faces: {
      warm: { xp: 'happy', gaze: [0.1, 0] }, plan: { xp: 'happy', gaze: [0.1, 0.2], act: { mouth: 'part', lids: { l: [0.2, 0.2], r: [0.2, 0.2] } } }, joy: { xp: 'excited', gaze: [0.05, -0.2], act: { mouth: 'cheer' } }, laugh: { xp: 'excited', act: { mouth: 'cheer', lids: { l: [0.7, 0.7], r: [0.7, 0.7], arch: -0.35, shut: true } } },
      still: { xp: 'happy', act: { mouth: 'flat' } }, oh: { xp: 'wow', gaze: [0, -0.8], act: { mouth: 'oh' } }, draw: { xp: 'wow', gaze: [0, -0.9], act: { mouth: 'part' } }, blow: { xp: 'think', gaze: [0, -0.9], act: { mouth: 'blow', lids: { l: [0.1, 0.4], r: [0.1, 0.4] } } }, side: { xp: 'think', gaze: [0, -0.7], act: { mouth: 'side' } },
      sorry: { xp: 'aside', gaze: [0.25, 0.1], act: { mouth: 'grit', lids: { l: [0.1, 0.24], r: [0.1, 0.24], arch: 0.12 } } }, part: { xp: 'excited', gaze: [0, -0.3], act: { mouth: 'part' } },
    },
    mood: [[0, 'joy'], [T.hail - 0.2, 'part'], [T.hail + 0.05, 'joy'], [T.bow + 0.06, 'laugh'], [T.bow + 0.4, 'warm/half'], [T.bow + 0.44, 'warm'], [O, 'warm'], [O + 0.42, 'warm/half'], [O + 0.45, 'warm/shut'], [O + 0.52, 'warm/half'], [O + 0.55, 'warm'], [T.gather, 'warm/half'], [T.gather + 0.04, 'plan'], [T.wide + 0.02, 'part'], [T.wide + 0.07, 'joy'], [T.wide + 0.42, 'laugh'],
      [T.slap + 0.2, 'part'], [T.slap + 0.26, 'still'], [T.odd + 0.08, 'oh'], [T.in1, 'draw'], [T.blow1, 'blow'], [T.blow1 + 0.34, 'side'], [T.in2 + 0.02, 'draw'], [T.blow2, 'blow'], [T.blow2 + 0.46, 'side'], [T.peek, 'sorry'], [T.peek + 0.46, 'sorry/shut'], [T.peek + 0.54, 'sorry'], [T.fling, 'part'], [T.fling + 0.06, 'joy'], [T.home + 0.08, 'laugh'], [T.home + 0.62, 'warm/half'], [T.home + 0.66, 'warm']],
    hands: [[[0, 'heart'], [1.3, 'open'], [T.hail - 0.18, 'fist'], [T.hail, 'open'], [T.bow, 'half'], [T.bow + 0.16, 'heart'], [T.gather, 'fist'], [T.wide, 'open'], [T.odd, 'half'], [T.blow1, 'loose'], [T.in2, 'fist'], [T.blow2 + 0.2, 'loose'], [T.reach, 'half'], [T.reach + 0.16, 'pinch'], [T.fling + 0.04, 'open'], [T.home + 0.06, 'heart']], [[0, 'half'], [1.3, 'open'], [T.hail - 0.18, 'fist'], [T.hail, 'open'], [T.bow, 'half'], [T.gather, 'fist'], [T.wide, 'open'], [T.odd, 'half'], [T.in2, 'fist'], [T.blow2 + 0.2, 'loose'], [T.fling, 'half']]],
    play({ t, C, beats }) {
      C.go = run(t); if (t < T.stop) { C.up += 5 + 4 * Math.sin(t * 24); }
      const shake = beats(T.wide + 0.36, 3, 0.17) + beats(T.home + 0.24, 2, 0.18) + beats(T.hail + 0.3, 2, 0.17); C.hh += shake * 2; C.py += shake * 1.2; C.s0 += shake * 2; C.s1 += shake * 2; C.b0 += shake * 3; C.b1 -= shake * 3;
      // (under the cloth he looks for the light: a turn to each side)
      C.hy += beats(T.odd + 0.16, 1, 0.42) * 9; C.tuck += beats(T.bow + 0.5, 1, 0.5) * 0.02;
    },
    will({ t, C, K }) { const e = K.end.bend, fl = C.blow * Math.sin(t * 58) * 0.16; for (let i = 1; i < 6; i++) e[i] = [LEAN[i] * C.tuck + ASIDE[i] * C.lift + fl * (i / 5) * 0.5, UP[i] * C.tuck + (1 - Math.min(1, Math.max(0, C.tuck))) * (BLOWN[i] * C.blow + HELD[i] * C.lift + fl * (i / 5))]; },
    own({ t, C, p, F, L, K }) {
      // (the bow is only tied as he stops: its two ends start from there, not from the whirl)
      if (t < 1.47) { K.endA.reset(); K.endB.reset(); }
      p.puff = C.puff; p.loose = t < 1.46 ? 1 : 0; const u = (t - T.in) / (T.stop - T.in); p.spin = u >= 0 && u < 1 ? Math.floor((1 - (1 - u) ** 1.5) * SPIN * 3) % SPIN : -1;
      L.ribbon = ribbon(Math.min(t, 1.46), [F.waist[0] + C.go, F.waist[1] - 3 - C.up, 0]);
    },
  },
  film: { bg: 'FFD9A8', at: [6, 40], high: 480 },
};
export { woman } from './kurdishDress';
export { girl } from './kurdishGirl';
export { boy } from './kurdishBoy';
