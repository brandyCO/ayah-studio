// The camel suit's scene, acted: he offers the leaves; the camel on his head sniffs, says no, and takes him along with it;
// he sinks; it steals a look; he sees that, and offers them again. Strong poses held, short moves between them (rig/act.ts),
// real people's small unrest under the holds (../rig, CMU recordings), and everything that hangs follows by itself.
import { ARMS, CHAINS, MOUTH, REST, RESTS, SWAP, VIEW, homeOf, limb, mul, turned, type Face } from './camelSuitRig';
import { acted, since, type Beat, type Scene } from '../rig/act';
import { Chain } from '../rig/chain';
import { baseOf, expR, logR, mat, mixShot, place, shot, type Base, type Clip, type Mat, type Shot, type V3 } from '../rig/skeleton';
import type { Moved, Params } from '../rig/mesh';

const D = Math.PI / 180, soft = (t: number) => { const u = Math.max(0, Math.min(1, t)); return u * u * (3 - 2 * u); }, mix = (a: number, b: number, t: number) => a + (b - a) * t;
const ang = (a: V3, b: V3) => Math.atan2(b[1] - a[1], b[0] - a[0]) / D, long = (a: V3, b: V3) => Math.hypot(b[0] - a[0], b[1] - a[1]);
const up = (x: number, near: number) => x + 360 * Math.round((near - x) / 360);

/** Everything he moves, as it is seen. Angles in degrees, clockwise; places in units, right and down. */
type Ch = 'px' | 'py' | 'roll' | 'bend' | 'bend2' | 'twist' | 'tall' | 'press' | 'hr' | 'hy' | 'hp' | 'hx' | 'hh' | 's0' | 's1' | 'a0' | 'u0' | 'b0' | 'f0' | 'w0' | 'a1' | 'u1' | 'b1' | 'f1' | 'w1' | 'pin'
  | 'x0' | 'y0' | 'heel0' | 'x1' | 'y1' | 'heel1' | 'lid' | 'ears' | 'tail' | 'life' | 'pout' | 'faceX' | 'faceY' | 'wide' | 'chin' | 'cheek' | 'brow';
type Pose = Partial<Record<Ch, number>>;
const [F0, F1] = ARMS;
/** The approved picture: he offers, hopeful. */
const OFFER: Record<Ch, number> = {
  px: 0, py: 0, roll: 0, bend: 0, bend2: 0, twist: 0, tall: 1, press: 0, hr: 0, hy: 0, hp: 0, hx: 0, hh: 0, s0: 0, s1: 0,
  a0: up(ang(F0[0], F0[1]), 170), u0: long(F0[0], F0[1]), b0: up(ang(F0[1], F0[2]), 220), f0: long(F0[1], F0[2]), w0: 0,
  a1: up(ang(F1[0], F1[1]), 20), u1: long(F1[0], F1[1]), b1: up(ang(F1[1], F1[2]), 150), f1: long(F1[1], F1[2]), w1: 0, pin: 1,
  x0: 0, y0: 0, heel0: 0, x1: 0, y1: 0, heel1: 0, lid: 0.56, ears: 0, tail: 0, life: 1, pout: 0, faceX: 0, faceY: 0, wide: 0, chin: 0, cheek: 0, brow: 0,
};
/** Down over his knees, the leaves pulled back to him, his eyes already on where they will go. */
const COIL: Pose = { px: 9, py: 17, roll: 7, bend: 4, bend2: 3, twist: 5, tall: 0.95, press: 0.03, hr: 5, hy: 5, hp: -5, hh: 3, s0: 3, s1: -2, a0: 132, u0: 50, b0: 216, f0: 48, w0: -6, a1: 14, u1: 56, b1: 52, f1: 44, w1: -14, pin: 0, life: 0.2, ears: 0, lid: 0.62, tail: -0.6, brow: 0.3 };
/** All of him one long line up to its nose, on his toes, the other arm thrown back. */
const SHOW: Pose = { px: -15, py: -19, roll: -11, bend: -6, bend2: -6, twist: -7, tall: 1.06, press: -0.02, hr: -4, hy: -3, hp: 4, hx: 3, hh: -4, s0: -9, s1: -3, a0: 197, u0: 56, b0: 206, f0: 52, w0: 26, a1: 15, u1: 56, b1: 24, f1: 46, w1: -12, pin: 0, heel0: 40, heel1: 36, x0: 0, x1: 0, life: 0.12, ears: 0.34, lid: 0.18, tail: 2.6, brow: 0.8, cheek: 0.5, wide: 0.2 };
/** It bends to the leaves; he holds his breath. */
const SNIFF: Pose = { hy: -5, hp: -8, hr: -10, hx: -3, hh: 3, a0: 190, b0: 200, f0: 54, w0: 18, lid: 0.3, ears: 0.2, px: -13, py: -17, bend2: -4, brow: 1, wide: -0.3, cheek: 0, a1: 19, b1: 31 };
/** Its head goes the other way, nose high, and he goes with it: one foot off the floor, an arm in the air. */
const SNUB: Pose = { hy: 34, hp: 9, hr: 17, hx: 9, hh: -2, lid: 0.86, ears: -0.42, pout: 1, px: 15, py: -4, roll: 12, bend: 7, bend2: 6, twist: 12, tall: 1.02, press: 0, s0: -2, s1: -10, a0: 176, u0: 54, b0: 236, f0: 50, w0: 10, a1: 14, u1: 56, b1: -2, f1: 48, w1: -14, x0: -9, y0: -22, heel0: 20, heel1: 4, tail: -0.4, life: 0.1, brow: 1, wide: 0.2, cheek: 0 };
/** Caught: the foot is back, the weight comes the other way. */
const CATCH: Pose = { px: -7, py: 9, roll: -5, bend: -5, bend2: -3, twist: 2, tall: 0.98, press: 0.03, y0: 0, x0: -5, heel0: 0, heel1: 0, a1: 26, b1: -14, w1: 10, a0: 150, b0: 206, w0: 0, s1: -4, hr: 13, hh: 1, tail: 0.1 };
/** The body gives up; its nose stays high. */
const SINK: Pose = { px: 10, py: 6, roll: -11, bend: -12, bend2: -14, twist: 0, tall: 0.96, press: 0.01, hr: 10, hx: 2, hy: 30, hp: -2, hh: 11, s0: 5, s1: 5, a0: 134, u0: 46, b0: 176, f0: 44, w0: -88, a1: 22, u1: 64, b1: 66, f1: 30, w1: 26, x0: -5, life: 0.5, tail: -0.5, ears: -0.25, lid: 0.8, pout: 0.3, brow: 0, wide: 0 };
/** It steals a look at the leaves. */
const PEEK: Pose = { hy: 24, hp: -3, hr: 10, hx: 0, lid: 0.3, ears: 0.26, pout: 0 };

type S = Scene<Ch>;
export const LOOP = 7.6;
/** The scene's moments. */
const T = { coil: 1.35, show: 1.66, sniff: 2.52, dip: 3.5, no: 3.62, catch: 4.02, sink: 4.42, sigh: 5.14, peek: 5.62, see: 6.26, again: 6.54 };
const HEAD = (h: number, body: number, arms: number): Pose => ({ hy: h, hp: h, hr: h, hx: h, hh: h, px: body, py: body, roll: body, bend: body * 0.7, bend2: body * 0.4, twist: body * 0.5, a0: arms, b0: arms + 0.04, w0: arms + 0.07, a1: arms, b1: arms + 0.05, w1: arms + 0.09, x0: body, y0: body, heel0: body, heel1: body });
const beats: Beat<Ch>[] = [
  { at: T.coil, in: 0.26, feel: 'soft', to: COIL },
  { at: T.show, in: 0.25, feel: 'pop', to: SHOW },
  { at: T.sniff, in: 0.3, feel: 'soft', to: SNIFF },
  { at: T.dip, in: 0.14, feel: 'soft', to: { hy: -8, hp: -14, hr: -16, hh: 6, lid: 0.55 } },
  { at: T.no, in: 0.2, feel: 'pop', to: SNUB, lag: HEAD(0, 0.06, 0.1) },
  { at: T.catch, in: 0.24, feel: 'pop', to: CATCH },
  { at: T.sink, in: 0.42, feel: 'soft', to: SINK },
  // (a breath in, and all of it out: the shoulders go, the head goes with them)
  { at: T.sigh - 0.24, in: 0.2, feel: 'soft', to: { tall: 1, s0: 0, s1: 0, hh: 7, hp: 1, py: 2 } },
  { at: T.sigh, in: 0.34, feel: 'soft', to: { tall: 0.93, s0: 9, s1: 9, hh: 15, hp: -8, hr: 15, py: 7, faceY: 2, a0: 127, b0: 170, a1: 27, b1: 72 } },
  { at: T.peek, in: 0.2, feel: 'soft', to: PEEK },
  { at: T.see, in: 0.16, feel: 'soft', to: { py: 8, tall: 0.97, bend: -5, bend2: -6, hh: 6, hp: 3, hr: 5, faceY: 0, brow: 1, s0: 3, s1: 3, a0: 138, b0: 160, w0: -34, a1: 24, b1: 64 } },
  { at: T.again, in: 0.27, feel: 'pop', to: OFFER, lag: { hy: 0.1, hp: 0.1, hr: 0.08, lid: 0.12, ears: 0.12, pin: 0.05 } },
];
/** Who comes when, in an everyday move: the hips, the back, the shoulders, the arm, the hand, the head. */
const scene: S = { loop: LOOP, base: OFFER, beats, lag: { bend: 0.02, bend2: 0.035, twist: 0.02, s0: 0.03, s1: 0.03, a0: 0.03, a1: 0.03, b0: 0.055, b1: 0.065, w0: 0.08, w1: 0.1, hr: 0.05, hp: 0.05, hy: 0.04, hx: 0.04, tail: 0.05, ears: 0.03, heel0: 0.01, heel1: 0.01 } };

/** His faces. */
export const FACES: Face[] = [
  // (0 hopeful, 1 a blink, 2 what he has in mind, 3 joy, 4 holding his breath)
  { head: 0, xp: 'happy', gaze: [-0.4, -0.35] }, { head: 0, xp: 'happy', gaze: [-0.4, -0.35], act: { lids: { l: [0.72, 0.72], r: [0.72, 0.72], arch: -0.35, shut: true } } }, { head: 0, xp: 'think', gaze: [-0.9, 0.35], act: { lids: { l: [0.26, 0.16], r: [0.26, 0.16] } } },
  { head: 0, xp: 'excited', gaze: [-0.55, -0.55], act: { mouth: 'cheer' } }, { head: 0, xp: 'think', gaze: [-0.55, -0.75], act: { lids: { l: [0, 0.36], r: [0, 0.36], arch: 0.1 } } },
  // (5 turned away from: alarm, 6 the leaves, lost, 7 shut, 8 up at it, asking, 9 hope again)
  { head: 1, xp: 'wow', gaze: [-0.75, -0.3], act: { mouth: 'gasp' } }, { head: 1, xp: 'wow', gaze: [-0.55, 0.7], act: { mouth: 'gasp', lids: { l: [0.02, 0.42], r: [0.02, 0.42], arch: 0.05 } } }, { head: 1, xp: 'think', gaze: [-0.5, 1], act: { mouth: 'worry', lids: { l: [0.6, 0.8], r: [0.6, 0.8], arch: -0.1, shut: true } } },
  { head: 1, xp: 'think', gaze: [0.1, -0.9], act: { mouth: 'worry', lids: { l: [0, 0.4], r: [0, 0.4], arch: 0.1 } } }, { head: 1, xp: 'excited', gaze: [-0.2, -0.8] }, { head: 0, xp: 'aside', gaze: [-0.4, -0.75], act: { lids: { l: [0, 0.3], r: [0, 0.3], arch: 0.1 } } }, { head: 0, xp: 'wow', gaze: [-0.75, -0.3], act: { mouth: 'gasp' } },
  // (on the way from one to the next: 12 to joy and back, 13 to alarm, 14 his eyes going down to the leaves, 15 opening, 16 to hope, 17 half a blink)
  { head: 0, xp: 'excited', gaze: [-0.65, -0.3], act: { mouth: 'part' } }, { head: 0, xp: 'wow', gaze: [-0.65, -0.55], act: { mouth: 'oh' } }, { head: 1, xp: 'wow', gaze: [-0.55, 0.9], act: { mouth: 'oh', lids: { l: [0.14, 0.5], r: [0.14, 0.5] } } }, { head: 1, xp: 'think', gaze: [0, -0.3], act: { mouth: 'worry', lids: { l: [0.32, 0.6], r: [0.32, 0.6] } } },
  { head: 1, xp: 'excited', gaze: [-0.05, -0.85], act: { mouth: 'part', lids: { l: [0, 0.2], r: [0, 0.2] } } }, { head: 0, xp: 'happy', gaze: [-0.4, -0.35], act: { lids: { l: [0.42, 0.42], r: [0.42, 0.42] } } },
  // (18 the leaves he has left, 19 lower still)
  { head: 1, xp: 'think', gaze: [-0.55, 1], act: { mouth: 'worry', lids: { l: [0.18, 0.54], r: [0.18, 0.54] } } }, { head: 1, xp: 'think', gaze: [-0.55, 1], act: { mouth: 'worry', lids: { l: [0.42, 0.68], r: [0.42, 0.68] } } },
];
const MOOD: [number, number][] = [[0, 0], [0.7, 17], [0.735, 1], [0.8, 17], [0.835, 0], [T.coil - 0.05, 17], [T.coil - 0.015, 1], [T.coil + 0.07, 2], [T.show + 0.05, 12], [T.show + 0.1, 3], [T.sniff + 0.02, 12], [T.sniff + 0.07, 10], [T.sniff + 0.34, 4], [T.no + 0.03, 13], [T.no + 0.07, 5], [T.catch + 0.05, 6], [T.sink + 0.05, 14], [T.sink + 0.1, 18], [T.sigh - 0.06, 19], [T.sigh, 7], [T.see - 0.09, 19], [T.see - 0.05, 15], [T.see, 8], [T.see + 0.13, 16], [T.see + 0.18, 9], [T.again + 0.1, 3], [T.again + 0.46, 12], [T.again + 0.52, 0]];
const LOOK: [number, number][] = [[0, 3], [0.95, 2], [1.12, 3], [T.show + 0.16, 1], [T.show + 0.34, 0], [T.no, 3], [T.peek - 0.05, 1], [T.peek + 0.1, 0], [T.again + 0.06, 3]];
/** Its lids over the leaves, and its blinks. */
const BLINK = [0.9, T.show + 0.14, T.peek - 0.06, T.again + 0.04];
const HAND: [number, number][] = [[0, 0], [T.coil + 0.03, 1], [T.coil + 0.08, 2], [T.show + 0.05, 3], [T.show + 0.1, 4], [T.sink + 0.1, 3], [T.sink + 0.17, 2], [T.again + 0.15, 1], [T.again + 0.22, 0]];
const beatsOf = (t: number, at: number, n: number, each: number) => { const q = (t - at) / each; return q < 0 || q > n ? 0 : Math.sin(q * 2 * Math.PI) * Math.min(1, q * 2, (n - q) * 2); };
const breath = (t: number) => { const p = (((((t * 3) / LOOP) % 1) + 1) % 1); return p < 0.38 ? soft(p / 0.38) : p < 0.46 ? 1 : p < 0.94 ? 1 - soft((p - 0.46) / 0.48) : 0; };

const BODY = ['pelvis', 'waist', 'chest', 'neck', 'head', 'hip0', 'knee0', 'foot0', 'hip1', 'knee1', 'foot1', 'fore0', 'hand0', 'fore1', 'hand1', 'floor', 'sole0', 'sole1', 'ball0', 'ball1', 'cuff0', 'cuff1'] as const;
const add = (a: V3, b: V3): V3 => [a[0] + b[0], a[1] + b[1], a[2] + b[2]], at2 = (a: V3, deg: number, l: number): V3 => [a[0] + Math.cos(deg * D) * l, a[1] + Math.sin(deg * D) * l, 0];
/** A turn that also makes its part wider and taller. */
const grown = (R: number[], w: number, h: number) => R.map((x, i) => x * (i % 3 === 1 ? h : w));
/** The middle joint of a limb in the picture, on the side it was drawn bent to (`side`: 1 or -1); past its length it stretches. */
function joint(a: V3, b: V3, l1: number, l2: number, side: number): V3 {
  const x = b[0] - a[0], y = b[1] - a[1], d = Math.hypot(x, y) || 1e-6, k = Math.max(1, d / ((l1 + l2) * 0.995)), A = l1 * k, B = l2 * k, q = Math.max(-1, Math.min(1, (A * A + d * d - B * B) / (2 * A * d))), h = A * Math.sqrt(1 - q * q) * side;
  return [a[0] + (x / d) * A * q - (y / d) * h, a[1] + (y / d) * A * q + (x / d) * h, 0];
}
const bentTo = (a: V3, m: V3, b: V3) => Math.sign((b[0] - a[0]) * (m[1] - a[1]) - (b[1] - a[1]) * (m[0] - a[0])) || 1;
const LEG = [0, 1].map((i) => ({ l1: long(REST.hip[i], REST.knee[i]), l2: long(REST.knee[i], REST.ankle[i]), side: bentTo(REST.hip[i], REST.knee[i], REST.ankle[i]) }));

export class CamelSuitMover {
  private base: Base; private ch: Record<string, Chain> = {}; private still: { pelvis: number[]; chest: number[]; head: number[]; dx: number }; private was: Record<string, Mat> | null = null; now = 0; moved!: Moved; joints: Record<string, V3> = {};
  constructor(private wait: Clip) { this.base = baseOf(wait, 28.8, 35.4); const s = this.stands(0); this.still = { pelvis: logR(s.R.pelvis), chest: logR(s.R.chest), head: logR(s.R.head), dx: s.dx }; for (const k in CHAINS) this.ch[k] = new Chain(CHAINS[k].s, homeOf(k)); }
  /** A person who only stands there, at a moment of the scene: his weight, his breath, never quite still. */
  private stands(t: number): Shot { const W = (u: number) => shot(this.wait, u, this.base), b = W(29.62 + t * 0.72); return t > LOOP - 1 ? mixShot(b, W(29.62 + (t - LOOP) * 0.72), soft(t - LOOP + 1)) : b; }
  to(t: number) {
    if (!this.was || t < this.now) { this.was = null; for (const k in this.ch) this.ch[k].reset(); this.now = t - 3; this.step(1 / 60); }
    while (this.now < t - 1e-6) this.step(Math.min(1 / 60, t - this.now));
    return this.moved;
  }
  private step(dt: number) {
    this.now += dt; const t = ((this.now % LOOP) + LOOP) % LOOP, C = acted(scene, t), br = breath(this.now);
    // ---- his unrest, turned the way he stands in the picture
    const s = this.stands(t), z = this.still, turn = (k: 'pelvis' | 'chest' | 'head', g: number): V3 => { const w = logR(s.R[k]).map((x, i) => ((x - z[k][i]) * g * C.life) / D); return [w[0] * VIEW.c + w[2] * VIEW.s, w[1], -w[0] * VIEW.s + w[2] * VIEW.c]; }, lp = turn('pelvis', 0.9), lc = turn('chest', 0.9), lh = turn('head', 0.14);
    const tremble = beatsOf(t, T.show + 0.3, 8, 0.125) * 0.5; // (on his toes, held)
    // ---- the hips over the feet, the back out of the hips
    const P: Record<string, Mat> = {}, pel: V3 = [REST.pelvis[0] + C.px + (s.dx - z.dx) * 5 * C.life + tremble, REST.pelvis[1] + C.py, 0], wide = 1 / Math.sqrt(C.tall), rollP = C.roll + lp[2];
    const next = (R: number[], from: Mat, a: V3, b: V3): Mat => mat(R, place(from, a, b));
    P.pelvis = mat(turned(rollP, C.twist * 0.3 + lp[1]), pel);
    P.waist = next(grown(turned(rollP + C.bend, C.twist * 0.6 + lp[1]), wide, C.tall), P.pelvis, REST.pelvis, REST.waist);
    const rollC = C.roll + C.bend + C.bend2 + lc[2]; P.chest = next(grown(turned(rollC, C.twist + lc[1]), wide, C.tall), P.waist, REST.waist, REST.chest);
    // ---- the head: its own will, carried by the neck; it dips as it swings round
    const swing = acted(scene, t + 0.02).hy - acted(scene, t - 0.02).hy, dip = Math.min(9, Math.abs(swing) * 0.55), hr = REST.tilt + C.hr + rollC * 0.22 + lh[2], hp = C.hp - dip + lh[0], turnTo = C.hy + lh[1], hy = turnTo > -4 ? turnTo : -4 - 4 * Math.tanh((-4 - turnTo) / 4); // (its drawings go no further round)
    P.neck = next(turned((rollC + C.hr) / 2, C.twist * 0.5 + hy * 0.3), P.chest, REST.chest, REST.neck);
    // (thrown round, it is drawn out along its way for a moment, its far side still where it was)
    const drawn = Math.max(0, 1 - Math.abs(t - T.no - 0.135) / 0.05) * 0.26;
    P.head = mat(grown(turned(hr, hy, hp), 1 + drawn, 1 - drawn * 0.35), add(place(P.neck, REST.neck, REST.seat), [C.hx - drawn * 42, C.hh - br * 0.7, 0]));
    // ---- the legs: feet where they stand, knees where they were drawn
    for (const i of [0, 1] as const) {
      const heel = C[`heel${i}`], w = REST.way[i], toe = add(REST.toe[i], [C[`x${i}`], C[`y${i}`], -REST.toe[i][2]]), lean = (k: number) => expR([-w[2] * heel * k * D, 0, w[0] * heel * k * D]), R = lean(1);
      P[`foot${i}`] = mat(R, toe); P[`ball${i}`] = mat(lean(heel > 0 ? Math.min(1, Math.max(0, -C[`y${i}`] / 9)) : 1), toe); // (on the floor its toes stay flat, in the air they hang)
      const an = place(P[`foot${i}`], flat(REST.toe[i]), REST.ankle[i]), hip = place(P.pelvis, REST.pelvis, REST.hip[i]), k = joint(hip, an, LEG[i].l1, LEG[i].l2, LEG[i].side);
      P[`cuff${i}`] = mat(lean(0.5), flat(an)); // (the wool stays round the ankle, half with the foot)
      P[`hip${i}`] = limb(REST.hip[i], REST.knee[i], flat(hip), k); P[`knee${i}`] = limb(REST.knee[i], REST.ankle[i], k, flat(an));
      P[`sole${i}`] = mat(grown(turned(0), 1 - 0.022 * Math.max(0, -C[`y${i}`]) - heel * 0.004, 1), [RESTS[`sole${i}`][0] + C[`x${i}`], 215, 0]);
    }
    P.floor = mat(grown(turned(0), 1 + C.py * 0.004, 1), [REST.pelvis[0] + C.px * 0.5, 216, 0]);
    // ---- the arms, from shoulders that move on the chest: drawn from the shoulder out, each part a little after the one before
    const shake = beatsOf(t, T.show + 0.27, 3, 0.2) * 9 + beatsOf(t, T.again + 0.34, 2, 0.22) * 6, wave = beatsOf(t, T.no + 0.2, 1.5, 0.26) * 24, lines: Record<string, V3[]> = {};
    for (const i of [0, 1] as const) {
      const S = add(place(P.chest, REST.chest, ARMS[i][0]), [0, C[`s${i}`] - br * 0.9, 0]), l1 = C[`u${i}`], l2 = C[`f${i}`]; S[2] = 0;
      let e = at2(S, C[`a${i}`] + (i ? wave * 0.6 : shake * 0.12), l1), w = at2(e, C[`b${i}`] + (i ? wave : shake * 0.4), l2), hand = C[`b${i}`] + C[`w${i}`] + (i ? wave : shake) - (i ? OFFER.b1 : OFFER.b0);
      if (i && C.pin > 0.001) { const on = flat(place(P.waist, REST.waist, ARMS[1][2])), k = Math.min(1, Math.max(0, C.pin)); w = [mix(w[0], on[0], k), mix(w[1], on[1], k), 0]; e = joint(S, w, l1, l2, bentTo(ARMS[1][0], ARMS[1][1], ARMS[1][2])); hand = mix(hand, C.roll + C.bend, k); }
      const fore = up(ang(e, w), C[`b${i}`]) - OFFER[`b${i}`];
      P[`fore${i}`] = mat(expR([0, 0, fore * D]), w); P[`hand${i}`] = mat(expR([0, 0, hand * D]), w); lines[`arm${i}`] = [S, e, w];
    }
    // ---- what hangs, with a little will of its own
    const was = this.was ?? P, K = this.ch, flick = (a: number) => Math.max(0, beatsOf(t, a, 0.5, 0.26)) * 0.5;
    for (let i = 1; i < 8; i++) K.tail.bend[i] = [C.tail * (0.1 + i * 0.045) + 0.055 * Math.sin((t / LOOP) * 6 * Math.PI - i * 0.55) * (0.4 + C.life), 0];
    for (let i = 1; i < 4; i++) { K.ear1.bend[i] = [(-C.ears - flick(0.42) - flick(T.peek + 0.34)) * (i === 1 ? 1 : 0.35), 0]; K.ear0.bend[i] = [(C.ears + flick(0.6)) * (i === 1 ? 1 : 0.35), 0]; }
    for (const k in K) { const on = CHAINS[k].on; if (!P[on]) { const [c, i] = on.split('.'); P[on] = Float64Array.from(K[c].m[+i]); } K[k].step(this.now, was[on] ?? P[on], P[on]); }
    const hung = K.fringe.m[0], on = P[CHAINS.fringe.on], fringe = Math.atan2(hung[3], hung[0]) - Math.atan2(on[3], on[0]);
    this.was = P;
    // ---- its mouth: it chews, sniffs at the leaves, blows out its lips
    const chew = (beatsOf(t, 0.12, 2, 0.6) + beatsOf(t, T.again + 0.62, 1, 0.58)) * 4.6, sniff = Math.max(0, beatsOf(t, T.sniff + 0.3, 1, 0.24)) + Math.max(0, beatsOf(t, T.sniff + 0.56, 1, 0.24)), puff = beatsOf(t, T.no + 0.2, 4, 0.1) * 2.6, Hm = P.head;
    const lip = (k: string, o: V3, r: number) => mat(mul(Hm, expR([0, 0, r])), place(Hm, REST.head, add(MOUTH[k], o)));
    P.lip0 = lip('lip0', [chew * 0.5 - sniff * 2, -chew * 0.5 - sniff * 4.5 - puff + C.pout * 1.5, sniff * 3], chew * 0.012); P.lip1 = lip('lip1', [chew * 0.5 - sniff * 2, chew * 0.5 - sniff * 4.5 + puff + C.pout * 1.5, sniff * 3], chew * 0.012); P.jaw = lip('jaw', [-chew * 0.9, Math.abs(chew) * 0.5 + sniff * 1.5 + Math.abs(puff), 0], -chew * 0.01);
    // ---- the faces
    const head = hy > SWAP ? 1 : 0, look = since(LOOK, t), shut = Math.max(...BLINK.map((b) => 1 - Math.min(1, Math.abs(t - b) / 0.07))), lid = Math.min(1, Math.max(0, mix(C.lid, 1, Math.max(0, shut) ** 0.6)));
    let mood = since(MOOD, t); if (FACES[mood].head !== head) mood = t < T.sink ? (head ? 5 : 11) : head ? 9 : 3; // (the same feeling in the other drawing of his head)
    const p: Params = { head, look0: head ? -1 : look, look1: head ? look : -1, hand: since(HAND, t), mood, breath: br, lid, rim: lid - 0.5, faceX: C.faceX, faceY: C.faceY + sniff * 0.6, wide: C.wide, chin: C.chin + Math.abs(shake) * 0.05, cheek: C.cheek, brow: C.brow, fringe };
    for (const k of ['arm0', 'arm1']) this.joints[k] = lines[k][2];
    // (pressed down over his feet he widens, stretched he narrows)
    const tall = 1 - C.press, w1 = 1 + C.press * 0.7, ox = P.pelvis[9], put = (q: ArrayLike<number>): V3 => [ox + (q[0] - ox) * w1, 216 + (q[1] - 216) * tall, q[2]];
    const bones = [...BODY.map((k) => P[k]), P.lip0, P.lip1, P.jaw, ...Object.keys(CHAINS).flatMap((k) => K[k].m)].map((m, i) => { const o = (this.out[i] ??= new Float64Array(12)), q = put([m[9], m[10], m[11]]); for (let j = 0; j < 9; j++) o[j] = m[j] * (j < 3 ? w1 : j < 6 ? tall : 1); o[9] = q[0]; o[10] = q[1]; o[11] = q[2]; return o; });
    for (const l in lines) lines[l] = lines[l].map(put);
    this.moved = { bones, lines, p };
  }
  private out: Mat[] = [];
}
const flat = (p: V3): V3 => [p[0], p[1], 0];
