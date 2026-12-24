// An animal suit acted (the camel's mover, ../camelSuitAct.ts, opened up): strong poses held, short moves between them
// (../../rig/act.ts), real people's small unrest under the holds (CMU recordings), and whatever hangs follows by itself.
// Each animal brings its own scene, its faces and a `drive` for what only it has (ears that swivel, a trunk, spines).
import { acted, since, type Beat, type Scene } from '../../rig/act';
import { Chain } from '../../rig/chain';
import { baseOf, expR, logR, mat, mixShot, place, shot, type Base, type Clip, type Mat, type Shot, type V3 } from '../../rig/skeleton';
import type { Moved, Params } from '../../rig/mesh';
import { limb, turned, mul, type Built, type Face } from './kitRig';

const D = Math.PI / 180;
export const soft = (t: number) => { const u = Math.max(0, Math.min(1, t)); return u * u * (3 - 2 * u); };
export const mix = (a: number, b: number, t: number) => a + (b - a) * t;
const ang = (a: V3, b: V3) => Math.atan2(b[1] - a[1], b[0] - a[0]) / D, long = (a: V3, b: V3) => Math.hypot(b[0] - a[0], b[1] - a[1]);
const up = (x: number, near: number) => x + 360 * Math.round((near - x) / 360);

/** Everything he moves, as seen. `q1`…`q4`: the animal's own (ears, trunk, wool, spines: its file says which). */
export type Ch = 'px' | 'py' | 'roll' | 'bend' | 'bend2' | 'twist' | 'tall' | 'press' | 'hr' | 'hy' | 'hp' | 'hx' | 'hh' | 's0' | 's1' | 'a0' | 'u0' | 'b0' | 'f0' | 'w0' | 'a1' | 'u1' | 'b1' | 'f1' | 'w1' | 'pin' | 'pin0'
  | 'x0' | 'y0' | 'heel0' | 'x1' | 'y1' | 'heel1' | 'lid' | 'tail' | 'life' | 'faceX' | 'faceY' | 'wide' | 'chin' | 'cheek' | 'brow' | 'q1' | 'q2' | 'q3' | 'q4';
export type Pose = Partial<Record<Ch, number>>;

/** The still's own pose: every channel as drawn. */
export function restOf(B: Built): Record<Ch, number> {
  const [F0, F1] = B.ARMS;
  return {
    px: 0, py: 0, roll: 0, bend: 0, bend2: 0, twist: 0, tall: 1, press: 0, hr: 0, hy: 0, hp: 0, hx: 0, hh: 0, s0: 0, s1: 0,
    a0: up(ang(F0[0], F0[1]), 170), u0: long(F0[0], F0[1]), b0: up(ang(F0[1], F0[2]), 180), f0: long(F0[1], F0[2]), w0: 0,
    a1: up(ang(F1[0], F1[1]), 20), u1: long(F1[0], F1[1]), b1: up(ang(F1[1], F1[2]), 90), f1: long(F1[1], F1[2]), w1: 0, pin: B.spec.stance.pose.arms[1].ang !== undefined ? 1 : 0, pin0: B.spec.stance.pose.arms[0].ang !== undefined ? 1 : 0,
    x0: 0, y0: 0, heel0: 0, x1: 0, y1: 0, heel1: 0, lid: B.spec.stance.pose.lid ?? 0.5, tail: 0, life: 1, faceX: 0, faceY: 0, wide: 0, chin: 0, cheek: 0, brow: 0, q1: 0, q2: 0, q3: 0, q4: 0,
  };
}

/** What an animal's file hands the mover. */
export interface Act {
  loop: number; beats: Beat<Ch>[]; lag?: Pose; base?: Pose; faces: Face[];
  mood: [number, number][]; look: [number, number][]; blink: number[]; hand0: [number, number][]; hand1: [number, number][];
  /** The same feeling in the other drawing of the head, when the head turns past the swap. */
  other?: (mood: number, head: 0 | 1, t: number) => number;
  /** What only this animal does each step: bends its chains, sets its own bones, adds params. */
  drive?: (x: { t: number; now: number; C: Record<Ch, number>; P: Record<string, Mat>; K: Record<string, Chain>; p: Params; head: Mat; B: Built; beats: (at: number, n: number, each: number) => number }) => void;
  /** Before the chains: where the body's unrest goes (more or less). */
  shake?: (t: number, C: Record<Ch, number>) => { arm0: number; arm1: number; body: number };
}
const BODY = ['pelvis', 'waist', 'chest', 'neck', 'head', 'hip0', 'knee0', 'foot0', 'hip1', 'knee1', 'foot1', 'fore0', 'hand0', 'fore1', 'hand1', 'floor', 'sole0', 'sole1', 'ball0', 'ball1', 'cuff0', 'cuff1'] as const;
const add = (a: V3, b: V3): V3 => [a[0] + b[0], a[1] + b[1], a[2] + b[2]], at2 = (a: V3, deg: number, l: number): V3 => [a[0] + Math.cos(deg * D) * l, a[1] + Math.sin(deg * D) * l, 0];
const grown = (R: number[], w: number, h: number) => R.map((x, i) => x * (i % 3 === 1 ? h : w));
function joint(a: V3, b: V3, l1: number, l2: number, side: number): V3 {
  const x = b[0] - a[0], y = b[1] - a[1], d = Math.hypot(x, y) || 1e-6, k = Math.max(1, d / ((l1 + l2) * 0.995)), A = l1 * k, B = l2 * k, q = Math.max(-1, Math.min(1, (A * A + d * d - B * B) / (2 * A * d))), h = A * Math.sqrt(1 - q * q) * side;
  return [a[0] + (x / d) * A * q - (y / d) * h, a[1] + (y / d) * A * q + (x / d) * h, 0];
}
const bentTo = (a: V3, m: V3, b: V3) => Math.sign((b[0] - a[0]) * (m[1] - a[1]) - (b[1] - a[1]) * (m[0] - a[0])) || 1;
export const beatsOf = (t: number, at: number, n: number, each: number) => { const q = (t - at) / each; return q < 0 || q > n ? 0 : Math.sin(q * 2 * Math.PI) * Math.min(1, q * 2, (n - q) * 2); };

export class KitMover {
  private base: Base; private ch: Record<string, Chain> = {}; private still: { pelvis: number[]; chest: number[]; head: number[]; dx: number }; private was: Record<string, Mat> | null = null; now = 0; moved!: Moved; joints: Record<string, V3> = {};
  private scene: Scene<Ch>; private rest: Record<Ch, number>; private LEG: { l1: number; l2: number; side: number }[]; private out: Mat[] = [];
  constructor(private B: Built, private A: Act, private wait: Clip) {
    this.rest = { ...restOf(B), ...(A.base ?? {}) } as Record<Ch, number>;
    this.scene = { loop: A.loop, base: this.rest, beats: A.beats, lag: { bend: 0.02, bend2: 0.035, twist: 0.02, s0: 0.03, s1: 0.03, a0: 0.03, a1: 0.03, b0: 0.055, b1: 0.065, w0: 0.08, w1: 0.1, hr: 0.05, hp: 0.05, hy: 0.04, hx: 0.04, tail: 0.05, q1: 0.03, heel0: 0.01, heel1: 0.01, ...(A.lag ?? {}) } };
    this.base = baseOf(wait, 28.8, 35.4); const s = this.stands(0); this.still = { pelvis: logR(s.R.pelvis), chest: logR(s.R.chest), head: logR(s.R.head), dx: s.dx };
    for (const k in B.CHAINS) this.ch[k] = new Chain(B.CHAINS[k].s, B.homeOf(k));
    const R = B.REST; this.LEG = [0, 1].map((i) => ({ l1: long(R.hip[i], R.knee[i]), l2: long(R.knee[i], R.ankle[i]), side: bentTo(R.hip[i], R.knee[i], R.ankle[i]) }));
  }
  get loop() { return this.A.loop; }
  private stands(t: number): Shot { const L = this.A.loop, W = (u: number) => shot(this.wait, u, this.base), b = W(29.62 + t * 0.72); return t > L - 1 ? mixShot(b, W(29.62 + (t - L) * 0.72), soft(t - L + 1)) : b; }
  to(t: number) {
    if (!this.was || t < this.now) { this.was = null; for (const k in this.ch) this.ch[k].reset(); this.now = t - 3; this.step(1 / 60); }
    while (this.now < t - 1e-6) this.step(Math.min(1 / 60, t - this.now));
    return this.moved;
  }
  private step(dt: number) {
    const B = this.B, REST = B.REST, ARMS = B.ARMS, L = this.A.loop, O = this.rest;
    this.now += dt; const t = ((this.now % L) + L) % L, C = acted(this.scene, t), br = (() => { const p = (((((this.now * 3) / L) % 1) + 1) % 1); return p < 0.38 ? soft(p / 0.38) : p < 0.46 ? 1 : p < 0.94 ? 1 - soft((p - 0.46) / 0.48) : 0; })();
    const s = this.stands(t), z = this.still, turn = (k: 'pelvis' | 'chest' | 'head', g: number): V3 => { const w = logR(s.R[k]).map((x, i) => ((x - z[k][i]) * g * C.life) / D); return [w[0] * B.VIEW.c + w[2] * B.VIEW.s, w[1], -w[0] * B.VIEW.s + w[2] * B.VIEW.c]; }, lp = turn('pelvis', 0.9), lc = turn('chest', 0.9), lh = turn('head', 0.14);
    const sh = this.A.shake?.(t, C) ?? { arm0: 0, arm1: 0, body: 0 };
    const P: Record<string, Mat> = {}, pel: V3 = [REST.pelvis[0] + C.px + (s.dx - z.dx) * 5 * C.life + sh.body, REST.pelvis[1] + C.py, 0], wide = 1 / Math.sqrt(C.tall), rollP = C.roll + lp[2];
    const next = (R: number[], from: Mat, a: V3, b: V3): Mat => mat(R, place(from, a, b));
    P.pelvis = mat(turned(rollP, C.twist * 0.3 + lp[1]), pel);
    P.waist = next(grown(turned(rollP + C.bend, C.twist * 0.6 + lp[1]), wide, C.tall), P.pelvis, REST.pelvis, REST.waist);
    const rollC = C.roll + C.bend + C.bend2 + lc[2]; P.chest = next(grown(turned(rollC, C.twist + lc[1]), wide, C.tall), P.waist, REST.waist, REST.chest);
    const swing = acted(this.scene, t + 0.02).hy - acted(this.scene, t - 0.02).hy, dip = Math.min(9, Math.abs(swing) * 0.55), hr = REST.tilt + C.hr + rollC * 0.22 + lh[2], hp = C.hp - dip + lh[0], turnTo = C.hy + lh[1];
    const lo = -4, hi = B.spec.turn2 + 4, hy = turnTo < lo ? lo - 4 * Math.tanh((lo - turnTo) / 4) : turnTo > hi ? hi + 4 * Math.tanh((turnTo - hi) / 4) : turnTo;
    P.neck = next(turned((rollC + C.hr) / 2, C.twist * 0.5 + hy * 0.3), P.chest, REST.chest, REST.neck);
    P.head = mat(turned(hr, hy, hp), add(place(P.neck, REST.neck, REST.seat), [C.hx, C.hh - br * 0.7, 0]));
    for (const i of [0, 1] as const) {
      const heel = C[`heel${i}`], w = REST.way[i], toe = add(REST.toe[i], [C[`x${i}`], C[`y${i}`], -REST.toe[i][2]]), lean = (k: number) => expR([-w[2] * heel * k * D, 0, w[0] * heel * k * D]), R = lean(1);
      P[`foot${i}`] = mat(R, toe); P[`ball${i}`] = mat(lean(heel > 0 ? Math.min(1, Math.max(0, -C[`y${i}`] / 9)) : 1), toe);
      const an = place(P[`foot${i}`], [REST.toe[i][0], REST.toe[i][1], 0], REST.ankle[i]), hip = place(P.pelvis, REST.pelvis, REST.hip[i]), k = joint(hip, an, this.LEG[i].l1, this.LEG[i].l2, this.LEG[i].side);
      P[`cuff${i}`] = mat(lean(0.5), [an[0], an[1], 0]);
      P[`hip${i}`] = limb(REST.hip[i], REST.knee[i], [hip[0], hip[1], 0], k); P[`knee${i}`] = limb(REST.knee[i], REST.ankle[i], k, [an[0], an[1], 0]);
      P[`sole${i}`] = mat(grown(turned(0), 1 - 0.022 * Math.max(0, -C[`y${i}`]) - heel * 0.004, 1), [B.RESTS[`sole${i}`][0] + C[`x${i}`], 215, 0]);
    }
    P.floor = mat(grown(turned(0), 1 + C.py * 0.004, 1), [REST.pelvis[0] + C.px * 0.5, 216, 0]);
    const lines: Record<string, V3[]> = {};
    for (const i of [0, 1] as const) {
      const S = add(place(P.chest, REST.chest, ARMS[i][0]), [0, C[`s${i}`] - br * 0.9, 0]), l1 = C[`u${i}`], l2 = C[`f${i}`], wob = i ? sh.arm1 : sh.arm0; S[2] = 0;
      let e = at2(S, C[`a${i}`] + wob * 0.3, l1), w = at2(e, C[`b${i}`] + wob, l2), hand = C[`b${i}`] + C[`w${i}`] + wob * 1.4 - O[i ? 'b1' : 'b0'];
      const pin = i ? C.pin : C.pin0;
      if (pin > 0.001) { const on = place(P.waist, REST.waist, ARMS[i][2]), k = Math.min(1, Math.max(0, pin)); w = [mix(w[0], on[0], k), mix(w[1], on[1], k), 0]; e = joint(S, w, l1, l2, bentTo(ARMS[i][0], ARMS[i][1], ARMS[i][2])); hand = mix(hand, C.roll + C.bend, k); }
      const fore = up(ang(e, w), C[`b${i}`]) - O[i ? 'b1' : 'b0'];
      P[`fore${i}`] = mat(expR([0, 0, fore * D]), w); P[`hand${i}`] = mat(expR([0, 0, hand * D]), w); lines[`arm${i}`] = [S, e, w];
    }
    const was = this.was ?? P, K = this.ch, p: Params = {};
    for (const k in B.own) P[k] = mat(P.head.slice(0, 9), place(P.head, REST.head, B.own[k]));
    this.A.drive?.({ t, now: this.now, C, P, K, p, head: P.head, B, beats: (a, n, e) => beatsOf(t, a, n, e) });
    for (const k in K) { const on = B.CHAINS[k].on; if (!P[on]) { const [c, i] = on.split('.'); P[on] = Float64Array.from(K[c].m[+i]); } K[k].step(this.now, was[on] ?? P[on], P[on]); }
    this.was = P;
    const head = hy > B.SWAP ? 1 : 0, look = since(this.A.look, t), shut = Math.max(...this.A.blink.map((b) => 1 - Math.min(1, Math.abs(t - b) / 0.07))), lid = Math.min(1, Math.max(0, mix(C.lid, 1, Math.max(0, shut) ** 0.6)));
    let mood = since(this.A.mood, t); if (this.A.faces[mood].head !== head) mood = this.A.other?.(mood, head, t) ?? this.A.faces.findIndex((f) => f.head === head);
    Object.assign(p, { head, look0: head ? -1 : look, look1: head ? look : -1, hand0: since(this.A.hand0, t), hand1: since(this.A.hand1, t), mood, breath: br, lid, rim: lid - 0.5, faceX: C.faceX, faceY: C.faceY, wide: C.wide, chin: C.chin, cheek: C.cheek, brow: C.brow });
    for (const k of ['arm0', 'arm1']) this.joints[k] = lines[k][2];
    const tall = 1 - C.press, w1 = 1 + C.press * 0.7, ox = P.pelvis[9], put = (q: ArrayLike<number>): V3 => [ox + (q[0] - ox) * w1, 216 + (q[1] - 216) * tall, q[2]];
    const bones = [...BODY.map((k) => P[k]), ...Object.keys(B.own).map((k) => P[k]), ...Object.keys(B.CHAINS).flatMap((k) => K[k].m)].map((m, i) => { const o = (this.out[i] ??= new Float64Array(12)), q = put([m[9], m[10], m[11]]); for (let j = 0; j < 9; j++) o[j] = m[j] * (j < 3 ? w1 : j < 6 ? tall : 1); o[9] = q[0]; o[10] = q[1]; o[11] = q[2]; return o; });
    for (const l in lines) lines[l] = lines[l].map(put);
    this.moved = { bones, lines, p };
  }
}
export { mul, turned, expR, mat, place, type Beat };
