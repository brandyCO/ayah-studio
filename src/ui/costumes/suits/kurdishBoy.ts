// The Kurdish outfit on a boy: his father's trousers and jacket made small, and his father's turban, which nobody made
// small. His shape in plain black: a turban with a boy under it. His opening: the turban comes trotting in on two little
// shoes, looks about, and turns out to have him in it. His game: hide and seek, without ever leaving the turban.
import { inside, type P3 } from '../../costume3d';
import { CREAM_CLOTH, HEAD_D } from '../common';
import { KURD, SASH, TORSO } from '../kurdish';
import { HEAD, deepEgg, deepLathe, type Art, type Costume, type Move, type Piece, type Pose } from '../kit/build';
import { mix, soft, type Stance, type SuitPose } from '../kit/frame';
import { bareDeep, bareFace, clothCuff } from '../kit/parts';
import { mat, type V3 } from '../../rig/skeleton';
import { jacket, looseEnd, sash, sashEnd, shoe, trousers, wound } from './kurdish';

const STANCE: Stance<SuitPose> = { deg: 18, kid: true, pose: {
  still: true, xp: 'happy', post: { hip: -7, chest: 5, hips: 0.12, shoulders: -0.12 },
  arms: [{ s: [-42, 85, 0], e: [-86, 52, 14], h: [-78, 4, 40], hand: 'rest' }, { s: [42, 85, 0], e: [102, 96, -8], h: [76, 112, 8], ang: 3.0, hand: 'hip' }],
  legs: [[[-22, 138, 0], [-27, 168, 8], [-26, 199, 12]], [[22, 138, 0], [34, 168, 6], [40, 199, 4]]], feet: [{ yaw: 14 }, { yaw: 40 }],
  head: { turn: 4, tilt: 6, gaze: [0, 0] },
} };
/** How much too big it is; how much lower than a turban of his size it comes. */
const BIG = 1.3, DROP = 0;
const END: P3[] = [[-46, -44, -34], [-54, -30, -38], [-57, -14, -39], [-58, -1, -39], [-58, 11, -38]];

/** His moments; the opening's come before `O`. */
const O = 3.0, LOOP = 7.1, W = { stop: 1.0, sniff: 1.12, up: 1.62, grab: 2.02, push: 2.2, home: 2.62, idea: O + 0.35, grip: O + 0.95, hide: O + 1.25, peek: O + 2.15, seen: O + 3.12, duck: O + 3.26, pop: O + 3.9, thunk: O + 4.4, lift: O + 4.9, rest: O + 5.95 };
const FLY = 0.46;
/** His free hand on his hip. */
const HIP = { a1: 17, u1: 38, b1: 124, f1: 29 };
/** Down inside it, as far as it goes. */
const IN: Pose = { hat: 72, hatr: 0, py: 27, tall: 0.95, press: 0.02, bend: 3, bend2: 3, roll: 0, hr: -4, hy: 0, hp: 0, hh: 4, s0: -8, s1: -8, pin0: 1, pin1: 1, life: 0.2, cheek: 0 };
const WIDE: Pose = { pin0: 0, pin1: 0, a0: 208, u0: 42, b0: 244, f0: 40, w0: 10, a1: -28, u1: 42, b1: -64, f1: 40, w1: -10, s0: -8, s1: -8 };
const beats: Move[] = [
  { at: 0.001, in: 0.02, feel: 'soft', to: { hat: 78, py: 40, pin0: 0, pin1: 0, a0: 150, u0: 40, b0: 176, f0: 34, a1: 30, u1: 40, b1: 4, f1: 34, life: 0, hr: -6 } },
  // (a turban with a boy in it: where has everyone gone?)
  { at: W.up, in: 0.16, feel: 'pop', to: { py: -3, tall: 1.05, a0: 176, b0: 196, a1: 4, b1: -16, w0: 10, w1: -10, heel0: 16, heel1: 16, s0: -4, s1: -4 } },
  { at: W.up + 0.17, in: 0.12, feel: 'soft', to: { py: 2, tall: 1, heel0: 0, heel1: 0, roll: -4, hr: -10, bend: -2 } },
  { at: W.grab - 0.1, in: 0.12, feel: 'soft', to: { pin0: 1, pin1: 1, py: 8, roll: 0, hr: -2, bend: 3, s0: -6, s1: -6 } },
  { at: W.push, in: 0.13, feel: 'pop', to: { hat: -6, hatr: -3, py: -4, press: -0.02, tall: 1.05, bend: -4, bend2: -3, hr: -6, hp: 7, hh: -3, s0: -10, s1: -10, heel0: 12, heel1: 12, cheek: 0.5 } },
  { at: W.home - 0.1, in: 0.08, feel: 'soft', to: { pin1: 0, a1: 40, b1: -10 } }, { at: W.home, in: 0.32, feel: 'pop', to: 'rest', lag: { hat: 0.04, hatr: 0.08, pin1: 0.12 } },
  // (what if ...)
  { at: W.idea, in: 0.26, feel: 'soft', to: { px: -3, roll: -3, bend: 3, bend2: 3, hr: -6, hy: -14, hp: -4, hh: 2, s0: 3, s1: -5, py: 3 } },
  { at: W.idea + 0.2, in: 0.14, feel: 'soft', to: { pin1: 0, a1: 30, b1: 20 } }, { at: W.idea + 0.34, in: 0.18, feel: 'soft', to: { hy: 22, hr: 3 }, lag: { hr: 0.02, hy: 0 } },
  { at: W.grip, in: 0.2, feel: 'soft', to: { a1: 4, b1: -70, px: 0, roll: 0, bend: -3, bend2: -3, hy: 2, hr: -3, hp: 5, hh: -4, py: -2, tall: 1.05, hat: -8, pin1: 1, s0: -9, s1: -9, heel0: 8, heel1: 8 } },
  { at: W.hide, in: 0.11, feel: 'pop', to: { ...IN, hats: 0.24, heel0: 0, heel1: 0 } }, { at: W.hide + 0.12, in: 0.2, feel: 'pop', to: { hats: 0 } },
  // (one eye, slowly; then the other)
  { at: W.peek, in: 0.36, feel: 'soft', to: { hat: 22, hatr: -19, py: 25, px: -5, roll: -3, hr: 3, hp: 3, hh: 6, hats: -0.05 } },
  { at: W.peek + 0.56, in: 0.16, feel: 'pop', to: { hatr: 19, px: 6, roll: 4, hr: -3, hy: 6 }, lag: { hatr: 0 } },
  { at: W.seen, in: 0.09, feel: 'pop', to: { hat: -2, hatr: 0, px: 0, roll: 0, hr: 0, hy: 0, hats: -0.08, py: 21 }, lag: { hatr: 0 } },
  { at: W.duck, in: 0.08, feel: 'snap', to: { ...IN, py: 34, tall: 0.92, press: 0.05, hat: 76, hats: 0.32 } }, { at: W.duck + 0.09, in: 0.2, feel: 'pop', to: { hats: 0.06 } },
  // (here he is!)
  { at: W.pop - 0.16, in: 0.14, feel: 'soft', to: { py: 40, press: 0.08, hh: 8, hats: 0.26 } },
  { at: W.pop, in: 0.12, feel: 'pop', to: { ...WIDE, hats: -0.16, hat: 0, py: -6, tall: 1.09, press: -0.03, bend: -4, bend2: -4, hr: 5, hy: 0, hp: 10, hh: -5, heel0: 26, heel1: 26, life: 0, cheek: 0.5 } },
  { at: W.pop + 0.38, in: 0.08, feel: 'pop', to: { py: 9, tall: 0.97, press: 0.03, heel0: 0, heel1: 0, hh: 2, hp: 2, hr: 0, bend: 0, bend2: 0, hats: 0 } },
  // (and down it comes)
  { at: W.thunk - 0.02, in: 0.06, feel: 'pop', to: { hat: 38, hatr: 7, hats: 0.3, py: 13, tall: 0.94, press: 0.05, hh: 8, hp: -6, hr: 4, s0: -12, s1: -12, a0: 188, b0: 214, a1: -8, b1: -34, u0: 38, f0: 34, u1: 38, f1: 34, cheek: 0 } },
  { at: W.thunk + 0.1, in: 0.2, feel: 'pop', to: { py: 3, tall: 1, press: 0, hh: 1, hp: 2, a0: 172, b0: 206, a1: 8, b1: -26, s0: -5, s1: -5, hats: 0 } },
  { at: W.lift, in: 0.24, feel: 'soft', to: { pin0: 1, a0: 212, b0: 280 }, lag: { a0: 0, b0: 0 } },
  { at: W.lift + 0.26, in: 0.14, feel: 'pop', to: { hat: -4, hatr: -6, hr: -9, hp: 6, roll: -3, bend: 4, bend2: 5, py: 2, s0: -8, cheek: 0.7, life: 0.6 } },
  { at: W.lift + 0.44, in: 0.24, feel: 'soft', to: { pin1: 0, a1: HIP.a1, u1: HIP.u1, b1: HIP.b1, f1: HIP.f1, w1: 0, py: 6 }, lag: { a1: 0.13, u1: 0.13, b1: 0, f1: 0 } },
  { at: W.rest, in: 0.34, feel: 'pop', to: 'rest' },
];

export const boy: Costume = {
  id: 'kurdish.boy', who: { body: 2, skin: 2, hair: 1, head: 0, beard: 0 }, stance: STANCE, heads: [0, 30], swaps: [15],
  chains: (F) => ({ end: { on: 'hat', s: { pts: F.inHead(...END.map(([x, y, z]): P3 => [x * 1.12, y + 6, z])).map((q): V3 => [q[0], q[1], 0]), firm: [18, 13], keep: 0.42, most: 0.8, weight: 480, hangs: true, turn: 0.7 } }, bags: { on: 'pelvis', swing: 'bags', s: { pts: F.body([0, 132, 30], [0, 172, 30]).map((q): V3 => [q[0], q[1], 0]), firm: [16, 16], keep: 0.24, most: 0.5, weight: 200 } } }),
  own: (F) => ({ hat: { on: 'head', at: F.inHead([0, -54, 0])[0] } }),
  body(f, F, k) {
    const v = F.view, t = trousers(k), dS = deepLathe(SASH, v), L = KURD.blue, C = { ...CREAM_CLOTH, op: 0.36, hi: '#FFFFFF' };
    const cuff = (i: 0 | 1) => clothCuff(k, i, { tone: C, trim: L.stitch, w: [14, 16.8], long: 9, band: { tone: L.sash, w: 16.6, long: 7 } }), width: [number, number, number] = [18.5, 17, 15.2];
    // (all but his shoes come only once he stands up under it)
    const later = (list: Piece[]): Piece[] => list.map((p) => (p === HEAD || (p as Art).when ? p : { ...(p as Art), when: { by: 'seen', is: 1 } }));
    return [
      ...k.floor({ rx: 84 }), shoe(k, t.far), shoe(k, t.near),
      ...later([t.leg(t.far), t.cuff(t.far), t.leg(t.near), t.cuff(t.near),
        { name: 'jacket', svg: jacket(k, f), on: (p) => F.trunk(p[1]), deep: deepLathe(TORSO, v), morph: [k.breath()], cell: 8 }, { name: 'sash', svg: sash(k), on: (p) => F.trunk(p[1]), deep: dS, morph: [k.breath(0.02)], cell: 9 }]),
      HEAD, ...([1, 0] as const).flatMap((i) => later([...k.hand(i, { side: 1 }), k.arm(i, width, L.sleeve), cuff(i)] as Piece[])),
    ];
  },
  head(f, v, k) {
    const q = wound(v, BIG), P = END.map((p) => v.at(p)), low = `<g transform="translate(0 ${DROP})">`;
    return [
      ...(k.still ? [] : [k.hang('end', looseEnd(P, [15, 24]), { cell: 6 })]),
      { name: 'face', svg: (s) => bareFace(f, v, s), deep: bareDeep(v), on: 'head', cell: 9 },
      { name: 'shade', svg: `<g opacity=".3">${inside(HEAD_D, `<g transform="translate(3 9)">${q.edge}</g>`)}</g>`, deep: bareDeep(v), on: 'head', cell: 14, when: { by: 'worn', is: 1 } },
      { name: 'hat', svg: `${low}${q.back}${q.tuck}</g>`, deep: deepEgg([0, -56, -2], [83, 62, 80], v), on: 'hat', cell: 14 },
    ];
  },
  play: {
    open: O, loop: LOOP, base: { hat: 0, hatr: 0, hats: 0, pin0: 1 }, beats, lag: { hat: 0, hatr: 0.03, hats: 0 }, breaths: 3, pins: (t) => [{ on: 'hat', at: [-67, -4, 0], grip: 17 }, (t > W.grab - 0.2 && t < W.home) || (t > W.grip - 0.1 && t < W.pop + 0.3) ? { on: 'hat', at: [68, -4, 0], grip: 17, flip: true } : undefined],
    faces: {
      warm: { xp: 'happy', gaze: [0.05, 0], act: { mouth: 'smile' } }, joy: { xp: 'excited', gaze: [0, -0.1], act: { mouth: 'cheer' } }, laugh: { xp: 'excited', act: { mouth: 'cheer', lids: { l: [0.84, 0.84], r: [0.84, 0.84], arch: 1.1, shut: true } } }, left: { xp: 'happy', gaze: [-0.95, 0.1], act: { mouth: 'side' } }, right: { xp: 'happy', gaze: [0.95, 0.1], act: { mouth: 'side' } },
      plan: { xp: 'happy', gaze: [0, 0], act: { mouth: 'grit' } }, peekL: { xp: 'happy', gaze: [-1, 0.05], act: { mouth: 'side' } }, peekR: { xp: 'happy', gaze: [1, 0.05], act: { mouth: 'side' } }, peek: { xp: 'happy', gaze: [0, 0.2], act: { mouth: 'smile' } }, seen: { xp: 'wow', gaze: [0, 0], act: { mouth: 'oh' } }, oops: { xp: 'wow', gaze: [0, -0.4], act: { mouth: 'oh' } },
    },
    mood: [[0, 'joy'], [W.home + 0.1, 'warm/half'], [W.home + 0.14, 'warm'], [O, 'warm'], [W.idea - 0.06, 'warm/half'], [W.idea - 0.02, 'left'], [W.idea + 0.32, 'right'], [W.grip - 0.02, 'plan'], [W.hide + 0.1, 'peek'], [W.peek + 0.3, 'peekL'], [W.peek + 0.58, 'peekR'], [W.seen, 'seen'], [W.pop - 0.1, 'joy'], [W.thunk, 'oops'], [W.lift + 0.24, 'laugh'], [W.lift + 0.95, 'joy'], [W.rest + 0.04, 'warm/half'], [W.rest + 0.08, 'warm'], [O + 6.66, 'warm/half'], [O + 6.69, 'warm/shut'], [O + 6.76, 'warm/half'], [O + 6.79, 'warm']],
    hands: [[[0, 'open'], [W.grab - 0.08, 'half'], [W.grab, 'on'], [W.pop - 0.04, 'open'], [W.lift, 'half'], [W.lift + 0.14, 'on']], [[0, 'open'], [W.grab - 0.08, 'half'], [W.grab, 'on'], [W.home + 0.08, 'hip'], [W.grip - 0.04, 'half'], [W.grip + 0.12, 'on'], [W.pop - 0.04, 'open'], [W.lift + 0.44, 'half'], [W.lift + 0.6, 'hip']]],
    play({ t, C, beats }) {
      // (in on quick little steps, a skid, a look round)
      if (t < W.up) { const u = Math.min(1, t / W.stop), go = 300 * (1 - u) ** 1.25, st = t * 7.4, on = soft((W.stop - t) / 0.1); C.go = go; for (const i of [0, 1] as const) { const p = st * Math.PI * 2 + i * Math.PI; C[`x${i}`] = -11 * Math.cos(p) * on; C[`y${i}`] = -Math.max(0, Math.sin(p)) * 13 * on; C[`heel${i}`] = 26 * Math.max(0, -Math.sin(p - 0.6)) * on; } }
      const h = (t - W.pop) / 0.4; if (h > 0 && h < 1) C.up += 4 * 26 * h * (1 - h);
      // (thrown off, and on its way back)
      const u = (t - W.pop - 0.02) / FLY; if (u > 0 && u < 1) { C.hat -= 4 * 68 * u * (1 - u); C.hatr += 16 * Math.sin(u * Math.PI * 1.5); }
      // (giggles you can only see from outside)
      const g = beats(W.hide + 0.28, 3, 0.15); C.hatr += g * 4; C.hh += g * 1.5; C.s0 += g * 2; C.s1 += g * 2; C.hatr += beats(W.up + 0.18, 1, 0.3) * 5;
      const j = beats(W.lift + 0.46, 4, 0.17); C.hh += j * 2; C.py += j; C.s0 += j * 2; C.s1 += j * 2; C.hat += j * 1.4;
    },
    will({ t, C, P, F, K }) {
      const m = P.hat, a = (C.hatr * Math.PI) / 180, c = Math.cos(a), s = Math.sin(a), wide = 1 + C.hats * 0.55, high = 1 - C.hats, R = [0, 1, 2].flatMap((i) => [(m[i * 3] * c + m[i * 3 + 1] * s) * wide, (-m[i * 3] * s + m[i * 3 + 1] * c) * high, m[i * 3 + 2]]), on: V3 = [m[9] + m[1] * (C.hat + 40 * C.hats), m[10] + m[4] * (C.hat + 40 * C.hats), m[11]];
      // ---- by itself: over its two shoes
      const w = 1 - soft((t - W.up) / 0.12), u = Math.min(1, t / W.stop), st = t * 7.4 * Math.PI * 2, run = soft((W.stop - t) / 0.12), tilt = ((-9 * run + 2.4 * Math.sin(st) * run + 13 * Math.exp(-Math.max(0, t - W.stop) * 8) * Math.cos((t - W.stop) * 19) * (t > W.stop ? 1 : 0) - 11 * soft((t - W.sniff) / 0.1) * soft((W.sniff + 0.27 - t) / 0.1) + 11 * soft((t - W.sniff - 0.22) / 0.1) * soft((W.up - 0.08 - t) / 0.08)) * Math.PI) / 180, down = 9 * soft((t - W.up + 0.12) / 0.1);
      if (w > 0) { const x = F.pelvis[0] + 300 * (1 - u) ** 1.25, y = F.ground - 74 - Math.abs(Math.sin(st)) * 7 * run + down, ct = Math.cos(tilt), sn = Math.sin(tilt), T = [ct, -sn, 0, sn, ct, 0, 0, 0, 1]; for (let i = 0; i < 9; i++) R[i] = mix(R[i], T[i], w); on[0] = mix(on[0], x, w); on[1] = mix(on[1], y, w); }
      P.hat = mat(R, on); if (t < 0.05) K.end.reset();
    },
    own({ t, C, p }) { p.seen = t >= W.up ? 1 : 0; p.worn = C.hat > -12 && C.hat < 14 ? 1 : 0; if (C.hat > 48) p.mood = -1; if (t < W.up) { p.mood = -1; p.hand0 = -1; p.hand1 = -1; } },
  },
  film: { bg: 'CFE59A', at: [4, -4], high: 516 },
};
