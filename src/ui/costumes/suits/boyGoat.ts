// What the little mountain goat does on the Kurdish boy: the places where it stands (each hoof on something of his), how it goes from
// one to the next, and its airs in between. Every hop is thrown: its front goes first, its hind legs last, it goes over in one arc, it is
// pressed together as it lands and comes up again; its ears and its tail arrive after it.
import type { P2 } from '../../costume3d';
import { mat, type V3 } from '../../rig/skeleton';
import type { Art, Now } from '../kit/build';
import { soft } from '../kit/frame';
import { goatAt, type Goat, type GoatEye } from './goatKid';

/** What a hoof is on: `floor` in the picture, the rest a place of his. */
export type On = 'floor' | 'top' | 'knee' | 'shoulder';
export interface Perch extends Omit<Goat, 'at' | 'hoof' | 'way'> { way: 1 | -1; /** Its body from the middle of its hooves (`hind`: from the middle of its hind ones). */ body: P2; hind?: boolean; hoof: [On, number, number?][] }
/** It leaves at `at`, is in the air for `long`, lands on perch `to`; `high`: its arc over the straight way; `tip`: its front up (positive) as it leaves,
 *  down as it lands; `hard`: how much it is pressed together. */
export interface Hop { at: number; long: number; to: number; high?: number; tip?: number; hard?: number }
/** An air of its own on top of its perch, from a time on: angles, its eye. */
export interface Air { at: number; in?: number; up?: number; neck?: number; head?: number; ears?: [number, number]; tail?: number; eye?: GoatEye }
export interface GoatPart { perch: Perch[]; first: number; hops: Hop[]; airs: Air[]; /** It turns round on the spot, with a little hop. */ turns: number[]; /** It lifts its near front hoof and stamps: when it hits. */ stamps: number[]; /** Its tail wags: from, to. */ wags: [number, number][] }

const clamp = (u: number) => Math.min(1, Math.max(0, u)), mix = (a: number, b: number, u: number) => a + (b - a) * u, TURN = 0.2;
/** A leg is only so long: `p`, but no further than `most` from `q`. */
const near = (p: P2, q: P2, most: number): P2 => { const d = Math.hypot(p[0] - q[0], p[1] - q[1]), k = d > 0.01 ? (most * Math.tanh(d / most)) / d : 1; return [q[0] + (p[0] - q[0]) * k, q[1] + (p[1] - q[1]) * k]; };

export function goatPlays(q: Now, part: GoatPart, spot: (on: [On, number, number?]) => P2, hold?: number): void {
  const t = q.t, { perch } = part;
  let hop: Hop | undefined, from = hold ?? part.first;
  if (hold === undefined) for (const h of part.hops) { if (t < h.at) break; if (hop) from = hop.to; hop = h; }
  const u = hop ? clamp((t - hop.at) / hop.long) : 1, to = hop?.to ?? from, next = hold === undefined ? part.hops.find((h) => h.at > t) : undefined;
  // (which way it looks: turned over like a leaf, from the last perch's way)
  const done = part.turns.filter((a) => hold === undefined && t >= a), v = done.length ? clamp((t - done[done.length - 1]) / TURN) : 1, side = (n: number) => (n % 2 ? -1 : 1), A = perch[from], B = perch[to];
  const flipped = mix(side(done.length - 1), side(done.length), v < 1 ? 0.5 - 0.5 * Math.cos(Math.PI * v) : 1), looks = flipped * mix(A.way, B.way, u < 1 ? soft((u - 0.22) / 0.5) : 1), way = Math.sign(looks || 1) * Math.max(0.55, Math.abs(looks) ** 0.42); // (seen from the front only for a drawing or two)
  const stand = (p: Perch) => {
    const H = p.hoof.map(spot), some = p.hind ? H.slice(2) : H, c: P2 = [some.reduce((a, h) => a + h[0], 0) / some.length, some.reduce((a, h) => a + h[1], 0) / some.length];
    // (turned round, everything of it lies on the other side of its middle)
    const s = way * p.way;
    return { at: [c[0] + p.body[0] * s, c[1] + p.body[1]] as P2, hoof: H.map((h): P2 => [c[0] + (h[0] - c[0]) * s, h[1]]) };
  };
  const a = stand(A), b = from === to ? a : stand(B), high = hop?.high ?? 0, over = (w: number) => 4 * high * w * (1 - w), go = (P: P2, Q: P2, w: number): P2 => [mix(P[0], Q[0], w), mix(P[1], Q[1], w) - over(w)];
  const fore = clamp(u / 0.84), hind = clamp((u - 0.16) / 0.84), e = soft(u), air = Math.sin(Math.PI * u) * (high ? 1 : 0);
  const hoof = a.hoof.map((h, i): P2 => { const w = i < 2 ? fore : hind, own = go(h, b.hoof[i], high ? w : soft(w)), mid = go(h, b.hoof[i], u), g = high ? near(own, mid, 15) : own, tuck = 11 * Math.sin(Math.PI * w) * (high ? 1 : 0.5); return [g[0], g[1] - tuck]; }), at = go(a.at, b.at, high ? u : e);
  // before it leaves it goes down; as it lands it is pressed together, and comes up again
  const ready = next?.high ? soft((t - next.at + 0.24) / 0.16) * (next.hard ?? 1) : 0, since = hop ? t - hop.at - hop.long : 9, land = since > 0 && hop?.high ? Math.exp(-since * 9) * Math.cos(since * 21) * (hop.hard ?? 1) : 0, late = since > 0.05 && hop?.high ? Math.exp(-(since - 0.05) * 7) * Math.cos((since - 0.05) * 17) * (hop.hard ?? 1) : 0;
  const lift = v < 1 ? Math.sin(Math.PI * v) : 0, tip = (hop?.tip ?? 0) * Math.cos(Math.PI * u) * (u < 1 ? 1 : 0);
  // its airs
  const F = { up: 0, neck: 0, head: 0, e0: 0, e1: 0, tail: 0 }; let eye: GoatEye = u < 0.5 ? A.eye ?? 'open' : B.eye ?? 'open';
  if (hold === undefined) for (const o of part.airs) { const w = soft((t - o.at) / (o.in ?? 0.18)); if (!w) break; const [e0, e1] = o.ears ?? [0, 0]; for (const [k, x] of Object.entries({ up: o.up ?? 0, neck: o.neck ?? 0, head: o.head ?? 0, e0, e1, tail: o.tail ?? 0 })) F[k as keyof typeof F] = mix(F[k as keyof typeof F], x, w); if (w > 0.35 && o.eye) eye = o.eye; else if (w > 0.35) eye = B.eye ?? 'open'; }
  let stamp = 0, hit = 0;
  for (const s of part.stamps) { const d = t - s; if (hold !== undefined) break; stamp = Math.max(stamp, d < 0 ? soft((d + 0.3) / 0.16) * (d > -0.05 ? -d / 0.05 : 1) : 0); if (d >= 0) hit += Math.exp(-d * 11) * Math.cos(d * 24); }
  hoof[0] = [hoof[0][0] + way * 6 * stamp, hoof[0][1] - 24 * stamp];
  const wag = part.wags.some(([x, y]) => t > x && t < y) ? 16 * Math.sin(t * 46) * Math.min(1, ...part.wags.filter(([x, y]) => t > x && t < y).map(([x, y]) => Math.min(t - x, y - t) / 0.08)) : 0;
  const m = (k: 'up' | 'arch' | 'neck' | 'head' | 'tail') => mix(A[k] ?? 0, B[k] ?? 0, e), ear = (i: 0 | 1) => mix(A.ears?.[i] ?? 0, B.ears?.[i] ?? 0, e);
  goatAt(q, {
    size: 0.78, at: [at[0], at[1] + 8 * ready + 9 * land - 7 * lift - 3 * stamp + 3 * hit], way,
    hoof: hoof.map(([x, y]): P2 => [x, y - 8 * lift]), up: m('up') + tip + F.up + 5 * stamp - 5 * ready, arch: m('arch') + 9 * ready - 10 * air + 9 * Math.max(0, land), neck: m('neck') + F.neck - 10 * ready - 13 * late - 6 * hit + 6 * air, head: m('head') + F.head - 6 * ready - 9 * late + 5 * stamp,
    ears: [ear(0) + F.e0 - 0.9 * late - 0.7 * air - 0.35 * lift, ear(1) + F.e1 - 0.8 * late - 0.6 * air - 0.35 * lift], tail: m('tail') + F.tail + wag + 22 * late + 14 * air, tall: 1 - 0.1 * ready - 0.13 * land + 0.08 * air - 0.03 * hit, eye,
  });  // (its shade on the floor, only while its hooves are on it or near)
  const G = q.F.ground, high0 = G - Math.max(...hoof.map((h) => h[1])), xs = hoof.map((h) => h[0]), x0 = Math.min(...xs), x1 = Math.max(...xs);
  q.p.g_shade = 1 - clamp(high0 / 44); q.P.g_shade = mat([(x1 - x0 + 26) / 60, 0, 0, 0, 1, 0, 0, 0, 1], [(x0 + x1) / 2, G + 1, 0]);
}
/** The shade under it. */
export const goatShade: Art = { name: 'g_shade', svg: '<ellipse cx="0" cy="0" rx="34" ry="5.5" fill="#16243F" fill-opacity=".17"/>', on: 'g_shade', fade: 'g_shade', placed: true, plain: true };
export const goatShadeBone = { g_shade: { on: 'world', at: [0, 0, 0] as V3 } };
