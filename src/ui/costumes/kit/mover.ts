// What moves a costume: strong poses held, short moves between them (../../rig/act.ts), real people's small unrest under the
// holds (../../rig/skeleton.ts, CMU recordings), and everything that hangs following by itself. The same for every costume;
// who it is comes from its poses, its timing and its own hooks (`Play`).
//
// Its channels (angles in degrees as seen, clockwise from the right; places in units, right and down):
//   px py  the hips; roll their slant; bend bend2 the waist, the chest on top of that; twist the trunk turned to the right
//   go up  all of him, his feet too: along the floor, off it (up: how high)
//   tall   the trunk longer (over 1) or shorter; press all of him pressed down on his feet (0..), or stretched (below 0)
//   hr hy hp  the head tilted, turned to the right, its front up; hx hh moved
//   s0 s1  a shoulder down; o0 o1 moved sideways (real.ts gives all of an arm's channels from where its hand is); a0 u0 the upper arm's angle and length, b0 f0 the forearm's, w0 the hand's own bend; pin0 on its place
//   x0 y0 heel0  a foot moved, its heel up (degrees); 0 his right (left on the screen), 1 his left
//   life   how much of the unrest; faceX faceY wide chin cheek brow  the face between two drawings
import { acted, since, type Beat, type Scene } from '../../rig/act';
import { Chain } from '../../rig/chain';
import { baseOf, expR, logR, mat, mixShot, place, shot, type Base, type Clip, type Mat, type Shot, type V3 } from '../../rig/skeleton';
import type { Moved, Params } from '../../rig/mesh';
import type { Costume, Play } from './build';
import type { HandName } from './hand';
import { BODY, D, Frame, LINKS, add, ang, at2, bentTo, flat, grown, joint, limb, limbAt, long, mix, mul, near, soft, turned } from './frame';

const LAG: Record<string, number> = { bend: 0.02, bend2: 0.035, twist: 0.02, s0: 0.03, s1: 0.03, a0: 0.03, a1: 0.03, b0: 0.055, b1: 0.065, w0: 0.08, w1: 0.1, hr: 0.05, hp: 0.05, hy: 0.04, hx: 0.04, heel0: 0.01, heel1: 0.01 };
/** Who starts when, for a move the head leads (or trails): its delay, the body's, the arms'. */
export const leads = (h: number, body: number, arms: number): Record<string, number> => ({ hy: h, hp: h, hr: h, hx: h, hh: h, px: body, py: body, roll: body, bend: body * 0.7, bend2: body * 0.4, twist: body * 0.5, a0: arms, b0: arms + 0.04, w0: arms + 0.07, a1: arms, b1: arms + 0.05, w1: arms + 0.09, x0: body, y0: body, heel0: body, heel1: body });
/** The stance itself in channels: where every pose starts from. */
export function restOf(F: Frame): Record<string, number> {
  const [A, B] = F.arms, hip = (i: 0 | 1) => (F.pose.arms[i].hand === 'hip' ? 1 : 0);
  return { px: 0, py: 0, go: 0, up: 0, roll: 0, bend: 0, bend2: 0, twist: 0, tall: 1, press: 0, hr: 0, hy: 0, hp: 0, hx: 0, hh: 0, s0: 0, s1: 0, o0: 0, o1: 0,
    a0: near(ang(A[0], A[1]), 170), u0: long(A[0], A[1]), b0: near(ang(A[1], A[2]), 220), f0: long(A[1], A[2]), w0: 0, pin0: hip(0), a1: near(ang(B[0], B[1]), 20), u1: long(B[0], B[1]), b1: near(ang(B[1], B[2]), 150), f1: long(B[1], B[2]), w1: 0, pin1: hip(1),
    x0: 0, y0: 0, heel0: 0, x1: 0, y1: 0, heel1: 0, life: 1, faceX: 0, faceY: 0, wide: 0, chin: 0, cheek: 0, brow: 0 };
}
export const beatsOf = (t: number, at: number, n: number, each: number) => { const q = (t - at) / each; return q < 0 || q > n ? 0 : Math.sin(q * 2 * Math.PI) * Math.min(1, q * 2, (n - q) * 2); };
const STEPS = 3; // (in-between drawings of a hand)

export class SuitMover {
  /** Every face the scene shows, each in the drawing of the head it is seen in; every shape of each hand: from, to, how far. */
  faces: [string, number][] = []; hands: [HandName, HandName, number][][] = [[], []];
  now = 0; moved!: Moved; rest: Record<string, number>; open: number; loop: number;
  private scene: Scene<string>; private base: Base; private ch: Record<string, Chain> = {}; private still: { pelvis: number[]; chest: number[]; head: number[]; dx: number }; private was: Record<string, Mat> | null = null; private play: Play; private deep?: boolean; private real: boolean; private handAt: [number, number][][] = []; private legs: { l1: number; l2: number; side: number; way: number[] }[];
  constructor(c: Costume, public F: Frame, private wait: Clip) {
    const P = (this.play = c.play); this.deep = c.solid; this.real = !!c.real; this.open = P.open ?? 0; this.loop = P.loop; this.rest = { ...restOf(F), ...(P.base as Record<string, number> | undefined) };
    for (const k in P.base) if (/^[aubf][01]$/.test(k)) throw new Error(`${c.id}: ${k} is the arm's own channel: give yours another name`);
    // (a channel only its beats speak of starts at nothing)
    for (const b of P.beats) if (b.to !== 'rest') for (const k in b.to) this.rest[k] ??= 0;
    const now = { ...this.rest }, home = (near?: boolean) => { const to = { ...this.rest }; if (near) for (const k of ['a0', 'b0', 'a1', 'b1']) to[k] += 360 * Math.round((now[k] - to[k]) / 360); return to; };
    const beats = P.beats.map((b) => { const to = b.to === 'rest' ? home(b.near) : b.to; Object.assign(now, to); return { ...b, to }; }) as Beat<string>[], end = { ...this.rest }, from = { ...this.rest };
    for (const b of beats) { Object.assign(end, b.to); if (b.at < this.open) Object.assign(from, b.to); }
    // (an arm may come home a whole turn on: up on one side of him and down on the other)
    for (const k in end) if (Math.abs(end[k] - from[k]) > 1e-6 && !(/^[ab][01]$/.test(k) && Math.abs(Math.abs(end[k] - from[k]) - 360) < 1e-6)) throw new Error(`${c.id}: the scene does not come back: ${k} ${from[k]} -> ${end[k]}`);
    this.scene = { loop: P.loop, open: this.open, base: this.rest, beats, lag: { ...LAG, ...P.lag } };
    this.base = baseOf(wait, 28.8, 35.4); const s = this.stands(this.open); this.still = { pelvis: logR(s.R.pelvis), chest: logR(s.R.chest), head: logR(s.R.head), dx: s.dx };
    for (const k in F.chains) this.ch[k] = new Chain(F.chains[k].s, F.homeOf(k));
    this.legs = [0, 1].map((i) => ({ l1: long(F.hip[i], F.knee[i]), l2: long(F.knee[i], F.ankle[i]), side: bentTo(F.hip[i], F.knee[i], F.ankle[i]), way: Array.from({ length: LINKS }, (_, j) => limbAt(F.hip[i], F.knee[i], F.ankle[i], j / (LINKS - 1))[2]) }));
    // ---- the hands: from one shape to the next through the drawings between
    for (const i of [0, 1] as const) {
      const T = P.hands?.[i] ?? [[0, F.pose.arms[i].hand === 'hip' ? 'hip' : 'loose']], each = (P.ease ?? 0.1) / STEPS, L = this.hands[i], id = (a: string, b: string, u: number) => { const [x, y, w] = u > 0.5 ? [b, a, 1 - u] : [a, b, u], j = L.findIndex((q) => q[0] === x && (w ? q[1] === y : !q[2]) && Math.abs(q[2] - w) < 1e-6); return j < 0 ? L.push([x, y, w]) - 1 : j; }, out: [number, number][] = [];
      T.forEach(([t, s], k) => { const from = k ? T[k - 1][1] : this.open ? s : T[T.length - 1][1]; if (from !== s) for (let q = 1; q <= STEPS; q++) out.push([t + (q - 1) * each, id(from, s, q / (STEPS + 1))]); out.push([from === s ? t : t + STEPS * each, id(s, s, 0)]); });
      this.handAt[i] = out;
    }
    // ---- which faces are seen in which drawing of the head
    for (let t = 0; t <= this.open + this.loop; t += 1 / 120) { const C = this.channels(t), h = F.drawing(this.turn(C.hy + 1.5)), g = F.drawing(this.turn(C.hy - 1.5)), n = since(P.mood, this.clock(t)); for (const s of new Set([h, g])) if (!this.faces.some((q) => q[0] === n && q[1] === s)) this.faces.push([n, s]); }
  }
  /** The scene's own time: past its end it goes round, its opening left out. */
  clock(t: number) { const { open, loop } = this; return t < open ? Math.max(0, t) : open + ((((t - open) % loop) + loop) % loop); }
  /** A pose looked at by itself, whatever the moment (bench/rig.ts, `__pose`). */ held?: Record<string, number>;
  private channels(t: number) { if (this.held) return { ...this.rest, ...this.held }; const C = acted(this.scene, t); this.play.play?.({ t: this.clock(t), C, beats: (a, n, e) => beatsOf(this.clock(t), a, n, e), now: t }); return C; }
  /** The head goes no further round than its drawings do. */
  private turn(y: number) { const T = this.F.turns, lo = T[0] - 4, hi = T[T.length - 1] + 14; return y < lo ? lo + 4 * Math.tanh((y - lo) / 4) : y > hi ? hi + 4 * Math.tanh((y - hi) / 4) : y; }
  /** A person who only stands there, at a moment of the scene: his weight, his breath, never quite still. */
  private stands(t: number): Shot { const { from = 29.62, speed = 0.72 } = this.play.unrest ?? {}, W = (u: number) => shot(this.wait, Math.max(0, u), this.base), T = this.clock(t) - this.open, b = W(from + T * speed); return T > this.loop - 1 ? mixShot(b, W(from + (T - this.loop) * speed), soft(T - this.loop + 1)) : b; }
  private breath(t: number) { const p = ((((t * (this.play.breaths ?? 3)) / this.loop) % 1) + 1) % 1; return p < 0.38 ? soft(p / 0.38) : p < 0.46 ? 1 : p < 0.94 ? 1 - soft((p - 0.46) / 0.48) : 0; }
  to(t: number) {
    if (this.open) t = Math.max(t, 0.012); // (an opening's own values stand from its first beat on, at 0.001: at 0 he would flash up as he stands)
    if (!this.was || t < this.now) { this.was = null; for (const k in this.ch) this.ch[k].reset(); this.now = this.open ? Math.max(0, t - 3) - 1 / 60 : t - 3; this.step(1 / 60); }
    while (this.now < t - 1e-6) this.step(Math.min(1 / 60, t - this.now));
    return this.moved;
  }
  private step(dt: number) {
    this.now += dt; const { F, play } = this, now = this.now, t = this.clock(now), C = this.channels(now), br = this.breath(now - this.open), V = F.view, R = this.rest, beats = (a: number, n: number, e: number) => beatsOf(t, a, n, e);
    // ---- his unrest, turned the way he stands in the picture
    const s = this.stands(now), z = this.still, turn = (k: 'pelvis' | 'chest' | 'head', g: number): V3 => { const w = logR(s.R[k]).map((x, i) => ((x - z[k][i]) * g * C.life) / D); return [w[0] * V.c + w[2] * V.s, w[1], -w[0] * V.s + w[2] * V.c]; }, lp = turn('pelvis', 0.9), lc = turn('chest', 0.9), lh = turn('head', 0.14);
    // ---- the hips over the feet, the back out of the hips
    const P: Record<string, Mat> = {}, pel: V3 = [F.pelvis[0] + C.px + C.go + (s.dx - z.dx) * 5 * C.life, F.pelvis[1] + C.py - C.up, 0], wide = 1 / Math.sqrt(C.tall), rollP = C.roll + lp[2];
    const next = (R: number[], from: Mat, a: V3, b: V3): Mat => mat(R, place(from, a, b));
    P.pelvis = mat(turned(rollP, C.twist * 0.3 + lp[1]), pel);
    P.waist = next(grown(turned(rollP + C.bend, C.twist * 0.6 + lp[1]), wide, C.tall), P.pelvis, F.pelvis, F.waist);
    const rollC = C.roll + C.bend + C.bend2 + lc[2]; P.chest = next(grown(turned(rollC, C.twist + lc[1]), wide, C.tall), P.waist, F.waist, F.chest);
    // ---- the head: its own will, carried by the neck; it dips as it swings round
    const swing = acted(this.scene, now + 0.02).hy - acted(this.scene, now - 0.02).hy, dip = Math.min(9, Math.abs(swing) * 0.55), hr = F.tilt + C.hr + rollC * 0.22 + lh[2], hp = C.hp - dip + lh[0], hy = this.turn(C.hy + lh[1]);
    P.neck = next(turned((rollC + C.hr) / 2, C.twist * 0.5 + hy * 0.3), P.chest, F.chest, F.neck);
    // (thrown round, it is drawn out along its way for a moment, its far side still where it was)
    let out = 0, dx = 0; for (const q of play.smear ?? []) { const k = Math.max(0, 1 - Math.abs(t - q.at) / 0.05); out += k * (q.k ?? 0.26); dx += k * q.dx; }
    P.head = mat(grown(turned(hr, hy, hp), 1 + out, 1 - out * 0.35), add(place(P.neck, F.neck, F.seat), [C.hx + dx, C.hh - br * 0.7, 0]));
    // ---- the legs: feet where they stand, knees where they were drawn
    const G = F.ground;
    for (const i of [0, 1] as const) {
      const heel = C[`heel${i}`], w = F.way[i], air = -C[`y${i}`] + C.up, toe = add(F.toe[i], [C[`x${i}`] + C.go, -air, -F.toe[i][2]]), up = soft(air / 9), L = this.legs[i], dip = (x: number) => mix(x, 15 * Math.tanh(x / 15), up);
      // (its heel up; in the air it tips towards us only a little: a picture has no underside to show)
      const lean = (k: number, more = 0) => mul(turned(more), expR([dip(-w[2] * heel * k) * D, 0, w[0] * heel * k * D])), foot = lean(1), hip = flat(place(P.pelvis, F.pelvis, F.hip[i])), an = flat(place(mat(foot, toe), flat(F.toe[i]), F.ankle[i])), k = joint(hip, an, L.l1, L.l2, L.side), shin = near(ang(k, an) - L.way[LINKS - 1] / D, 0);
      // (in the air it goes with the shin, round the ankle; on the floor its toes stay flat)
      const swung = shin * 0.62 * soft((air - 8) / 22), F1 = lean(1, swung), off = place(mat(F1, [0, 0, 0]), flat(F.toe[i]), F.ankle[i]), at: V3 = [an[0] - off[0], an[1] - off[1], toe[2]];
      P[`foot${i}`] = mat(F1, at); P[`ball${i}`] = mat(lean(heel > 0 ? Math.min(1, Math.max(0, air / 9)) : 1, swung), at);
      P[`cuff${i}`] = mat(mul(turned(shin * 0.6), lean(0.4)), an); // (a trim stays round the ankle: it goes with the shin)
      P[`hip${i}`] = limb(F.hip[i], F.knee[i], hip, k); P[`knee${i}`] = limb(F.knee[i], F.ankle[i], k, an);
      for (let j = 0; j < LINKS; j++) { const [x, y, q] = limbAt(hip, k, an, j / (LINKS - 1)); P[`leg${i}.${j}`] = mat(turned(near((q - L.way[j]) / D, 0)), [x, y, 0]); }
      P[`sole${i}`] = mat(((u) => grown(turned(0), u, Math.min(1, u * 2)))(Math.max(0.001, 1 - 0.022 * Math.max(0, air) - Math.abs(heel) * 0.004)), [F.rests[`sole${i}`][0] + C[`x${i}`] + C.go, G - 1, 0]);
    }
    P.floor = mat(grown(turned(0), Math.max(0.2, 1 + C.py * 0.004 - C.up * 0.0045), 1), [F.rests.floor[0] + C.px * 0.5 + C.go, G, 0]); P.world = mat(turned(0), F.rests.world);
    // ---- the arms, from shoulders that move on the chest: drawn from the shoulder out, each part a little after the one before
    const lines: Record<string, V3[]> = {}, set: Record<string, Mat> = {};
    const arm = (i: 0 | 1) => {
      const A = F.arms[i], S = add(place(P.chest, F.chest, A[0]), [C[`o${i}`], C[`s${i}`] - br * 0.9, 0]), l1 = C[`u${i}`], l2 = C[`f${i}`], pin = Math.min(1, Math.max(0, C[`pin${i}`])); S[2] = 0;
      let e = at2(S, C[`a${i}`], l1), w = at2(e, C[`b${i}`], l2), hand = C[`b${i}`] + C[`w${i}`] - R[`b${i}`];
      if (pin > 0.001) {
        const q = (typeof play.pins === 'function' ? play.pins(t) : play.pins)?.[i], b = q?.on ?? 'waist', M = P[b] ?? set[b] ?? this.was?.[b] ?? P.waist, on = flat(place(M, F.rests[b], q?.at ?? A[2])), side = bentTo(A[0], A[1], A[2]) * (q?.flip ? -1 : 1), free: V3 = w, to = (o: V3) => { w = [mix(free[0], o[0], pin), mix(free[1], o[1], pin), 0]; e = joint(S, w, l1, l2, side); }; to(on);
        // (what his fingers hold is that far past his wrist, along his forearm; else the hand turns with what it lies on)
        if (q?.grip) for (let j = 0; j < 3; j++) { const l = Math.hypot(on[0] - e[0], on[1] - e[1]) || 1; to([on[0] - ((on[0] - e[0]) / l) * q.grip, on[1] - ((on[1] - e[1]) / l) * q.grip, 0]); }
        hand = mix(hand, q?.grip ? near(ang(e, w), C[`b${i}`]) + C[`w${i}`] - R[`b${i}`] : b === 'waist' ? C.roll + C.bend : Math.atan2(M[3], M[0]) / D, pin);
      }
      const fore = near(ang(e, w), C[`b${i}`]) - R[`b${i}`];
      P[`fore${i}`] = mat(expR([0, 0, fore * D]), w); P[`hand${i}`] = mat(expR([0, 0, hand * D]), w); P[`upper${i}`] = mat(expR([0, 0, (near(ang(S, e), R[`a${i}`]) - R[`a${i}`]) * D]), S); lines[`arm${i}`] = [S, e, w];
      // (from the side of his neck over that shoulder: what his garment is stretched along when it lifts)
      const N = place(P.chest, F.chest, [mix(F.neck[0], A[0][0], 0.2), F.neck[1] + 5 * F.k, 0]); N[2] = 0; lines[`yoke${i}`] = [N, S, e];
    };
    arm(0); arm(1);
    // ---- its own bones go with theirs; what hangs follows, with a little will of its own
    const was = this.was ?? P, K = this.ch, p: Params = {}, own: Record<string, V3[]> = { ...lines }, N = { t, C, P, p, K, F, L: own, beats, now, breath: br };
    const goes = (k: string) => { const q = F.own[k], M = P[q.on]; if (M) P[k] = mat(M, place(M, F.rests[q.on], q.at)); };
    for (const k in F.own) goes(k);
    play.will?.(N);
    const hang = () => { for (const k in K) {
      const h = F.chains[k], on = h.on; if (!P[on]) { const [c, i] = on.split('.'); P[on] = Float64Array.from(K[c].m[+i]); }
      K[k].step(now, was[on] ?? P[on], P[on]); if (h.swing) p[h.swing] = Math.atan2(K[k].m[0][3], K[k].m[0][0]) - Math.atan2(P[on][3], P[on][0]);
    }
    for (const k in F.own) if (!P[k]) { const [c, i] = F.own[k].on.split('.'); P[F.own[k].on] ??= Float64Array.from(K[c].m[+i]); goes(k); }
    this.was = P; };
    // (a body on real bones is only there once `own` has set it: what hangs from it comes after that)
    if (!this.real) hang();
    // ---- the faces and the hands
    // (which drawing of the head: by where he has turned it, not by his small sway, or a face could be asked for that was never drawn)
    const head = F.drawing(this.turn(C.hy)), n = since(play.mood, t); let m = this.faces.findIndex((q) => q[0] === n && q[1] === head); if (m < 0) m = this.faces.findIndex((q) => q[1] === head);
    Object.assign(p, { head, mood: Math.max(0, m), breath: br, hand0: since(this.handAt[0], t), hand1: since(this.handAt[1], t), faceX: C.faceX, faceY: C.faceY, wide: C.wide, chin: C.chin, cheek: C.cheek, brow: C.brow, spin: -1, low: Math.max(0, P.pelvis[10] - F.pelvis[1]) });
    play.own?.(N); if (this.real) hang();
    // (pressed down over his feet he widens, stretched he narrows)
    const tall = 1 - C.press, w1 = 1 + C.press * 0.7, ox = P.pelvis[9], base = G - C.up, put = (q: ArrayLike<number>): V3 => [ox + (q[0] - ox) * w1, base + (q[1] - base) * tall, q[2]], still = (k: string) => k === 'world' || F.own[k]?.on === 'world';
    const links = Object.keys(F.chains).flatMap((k) => K[k].m), names = [...BODY, ...Object.keys(F.own)], bones = [...names.map((k) => P[k]), ...links].map((m, i) => { const o = (this.out[i] ??= new Float64Array(12)); if (i < names.length && still(names[i])) { o.set(m); return o; } const q = put([m[9], m[10], m[11]]); for (let j = 0; j < 9; j++) o[j] = m[j] * (j < 3 ? w1 : j < 6 ? tall : 1); o[9] = q[0]; o[10] = q[1]; o[11] = q[2]; return o; });
    // (its hooks may have moved an arm: that is his, and pressed with him)
    for (const l in lines) { lines[l] = own[l].map(put); delete own[l]; } Object.assign(lines, own);
    this.moved = { bones, lines, p, deep: this.deep };
  }
  private out: Mat[] = [];
}
