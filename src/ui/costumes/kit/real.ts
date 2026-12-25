// Arms that work like a real person's. A pose says where a hand is; the arm that takes it there is made here, in depth, with
// bones as long as his own: the elbow hangs down and out as elbows do, a hand near the body has its elbow behind it and the
// arm looks short because it comes towards us, not because it shrank; the shoulder blade goes along, up and in when the arm
// is lifted, out when it reaches. (An arm set by angles alone soon has a length no arm has, or a hand without its arm.)
import { mat, place, type Mat, type V3 } from '../../rig/skeleton';
import { Frame, add, ang, flat, grown, long, mix, near, soft, turned } from './frame';

type To = Record<string, number>;
/** Where a hand is (the middle of its palm): a place of the picture as he stands in it, on his chest (it goes along when the body bends), on his head, or in the world. */
export interface Reach {
  at: [number, number]; on?: 'chest' | 'head' | 'world'; /** How far towards us it is, from his shoulder (14: a little in front of him; below 0: behind). */ z?: number;
  /** Where his elbow would like to go: out from the body, down, towards us. */ elbow?: [out: number, down: number, front: number]; /** The hand's own bend; else it droops a little, at ease. */ w?: number; /** Instead of it: how far the hand is turned in the picture from the way it was drawn, and what it holds with it (0: as drawn). */ turn?: number;
  /** A whole turn on (1) or back (-1), when the arm should go round the other way. */ way?: [number, number];
}
/** His chest and his head in a pose, his small unrest left out (the same sums as SuitMover.step). */
export function bodyIn(F: Frame, q: To): { chest: Mat; head: Mat } {
  const c = (k: string, o = 0) => q[k] ?? o, tall = c('tall', 1), wide = 1 / Math.sqrt(tall), next = (R: number[], from: Mat, a: V3, b: V3) => mat(R, place(from, a, b));
  const pelvis = mat(turned(c('roll'), c('twist') * 0.3), [F.pelvis[0] + c('px') + c('go'), F.pelvis[1] + c('py') - c('up'), 0]), waist = next(grown(turned(c('roll') + c('bend'), c('twist') * 0.6), wide, tall), pelvis, F.pelvis, F.waist);
  const r = c('roll') + c('bend') + c('bend2'), chest = next(grown(turned(r, c('twist')), wide, tall), waist, F.waist, F.chest), neck = next(turned((r + c('hr')) / 2, c('twist') * 0.5 + c('hy') * 0.3), chest, F.chest, F.neck);
  return { chest, head: mat(turned(F.tilt + c('hr') + r * 0.22, c('hy'), c('hp')), add(place(neck, F.neck, F.seat), [c('hx'), c('hh'), 0])) };
}
/** From the sleeve's end to the middle of his palm. */
const PALM = 17;
/** The longest he can make each: his upper arm; his forearm as far as his palm. */
const bones = (F: Frame): [number, number] => { const A = F.pose.arms, d = (a: number[], b: number[]) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]); return [Math.max(...A.map((q) => d(q.s, q.e))) * F.k, (Math.max(...A.map((q) => d(q.e, q.h))) - F.reach + PALM) * F.k]; };
/** A pose with its arms: `body` as it would be written, all of the trunk's channels that are not at rest in it, and where the hands are. */
export function reach(F: Frame, body: To, hands: [Reach?, Reach?]): To {
  const out: To = { ...body }, { chest, head } = bodyIn(F, body), [l1, l2] = bones(F);
  hands.forEach((h, i) => {
    if (!h) return;
    const side = i ? 1 : -1, A = F.arms[i], s3 = F.body(F.pose.arms[i].s)[0], S0 = place(chest, F.chest, A[0]), at: V3 = [h.at[0], h.at[1], 0], on = h.on ?? 'chest', p = on === 'world' ? at : on === 'head' ? place(head, F.head, at) : place(chest, F.chest, at), W: V3 = [p[0], p[1], s3[2] + (h.z ?? 14)];
    let S: V3 = [S0[0], S0[1], s3[2]], E: V3 = S, up = 0, slide = 0;
    // (twice: the shoulder goes with the arm, then the arm from there)
    for (let n = 0; n < 2; n++) {
      S = [S0[0] - side * 6 * up + slide, S0[1] - 13 * up, s3[2]];
      let d = Math.hypot(W[0] - S[0], W[1] - S[1], W[2] - S[2]); const most = (l1 + l2) * 0.985, least = Math.abs(l1 - l2) + 10;
      if (!n && d > most) slide = ((W[0] - S[0]) / d) * Math.min(9, d - most);
      if (d < least) { W[2] = S[2] + Math.sqrt(Math.max(0, least * least - (W[0] - S[0]) ** 2 - (W[1] - S[1]) ** 2)); d = least; }
      const k = Math.max(1, d / most), a = l1 * k, b = l2 * k, u: V3 = [(W[0] - S[0]) / d, (W[1] - S[1]) / d, (W[2] - S[2]) / d], over = soft((S[1] - W[1]) / 44), cross = soft((-side * (W[0] - S[0])) / 50);
      const e = h.elbow ?? [mix(0.55, 1, Math.max(over, cross)), mix(1, 0.3, over), mix(-0.35, 0.25, cross)], P: V3 = [e[0] * side, e[1], e[2]], q = P[0] * u[0] + P[1] * u[1] + P[2] * u[2], N: V3 = [P[0] - q * u[0], P[1] - q * u[1], P[2] - q * u[2]], m = Math.hypot(...N) || 1, along = (a * a - b * b + d * d) / (2 * d), off = Math.sqrt(Math.max(0, a * a - along * along));
      E = [0, 1, 2].map((j) => S[j] + u[j] * along + (N[j] / m) * off) as V3; up = Math.max(0, Math.min(1, ((S[1] - E[1]) / l1) * 0.9 + 0.12 * over));
    }
    const k = 1 - (PALM * F.k) / Math.hypot(W[0] - E[0], W[1] - E[1], W[2] - E[2]), s = flat(S), e = flat(E), w: V3 = [mix(E[0], W[0], k), mix(E[1], W[1], k), 0], R = [near(ang(A[0], A[1]), i ? 20 : 170), near(ang(A[1], A[2]), i ? 150 : 220)], a = near(ang(s, e), R[0]) + 360 * (h.way?.[0] ?? 0), b = near(ang(e, w), R[1]) + 360 * (h.way?.[1] ?? 0);
    Object.assign(out, { [`s${i}`]: S[1] - S0[1] + (body[`s${i}`] ?? 0), [`o${i}`]: S[0] - S0[0], [`a${i}`]: a, [`u${i}`]: Math.max(7, long(s, e)), [`b${i}`]: b, [`f${i}`]: Math.max(7, long(e, w)), [`w${i}`]: h.turn !== undefined ? near(h.turn + near(ang(A[1], A[2]), i ? 150 : 220) - b, 0) : h.w ?? near(90 - b, 0) * 0.16 });
  });
  return out;
}
