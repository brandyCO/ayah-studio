// What is round a figure drawn as flat shapes: his shade on the floor and on a round thing he touches, the dust he throws up, the
// drops that fly off him. Each keeps its number of points, and goes to nothing by getting small, never by fading.
import { hull, none, ribbon, type Cel, type Egg, type P2, type Ring, type Style } from '../../rig/cel';
import type { Bones, P3 } from './celBody';

const D = Math.PI / 180, clamp = (x: number, a = 0, b = 1) => Math.max(a, Math.min(b, x));
/** Shade lying on something: one colour, see-through. */
const shade = (c: string, op: number): Style => ({ tone: { c, sh: c, hi: c, edge: c }, flat: true, inner: true, op });
export const FLOOR = 216;
/** The parts of him his shade on the floor comes from, and how wide each is. */
const OVER: [string, number, number][] = [['hips', 0, 30], ['ribs', 0, 34], ['head', -50, 34], ['sn0', 26, 15], ['sn1', 26, 15], ['ft0', 0, 17], ['ft1', 0, 17]];
/** His shade on the floor: under all of him that is near it, gone when he is high up. */
export function floorShade(c: Cel, name: string, P: Bones, more: Egg[] = []) {
  const at = OVER.map(([b, y, r]) => { const M = P[b], X = M[9] + M[1] * y, Y = M[10] + M[4] * y, Z = M[11] + M[7] * y; return { x: X, z: Z, r, on: clamp((190 - (FLOOR - Y)) / 150) }; }), all = at.reduce((s, q) => s + q.on, 0) || 1, mx = at.reduce((s, q) => s + q.x * q.on, 0) / all;
  const eggs = at.map(({ x, z, r, on }): Egg => { const k = on ** 0.7 * clamp((all - 0.12) / 1.5), q = r * k; return { x: mx + (x - mx) * k + 5, y: FLOOR + 3 + z * 0.1 * k, a: [q, 0, 0, 0, q * 0.26, 0] }; });
  c.add(name, !more.length && Math.max(...eggs.map((e) => e.a[0])) < 7 ? none(2 * Math.round(28 * 0.75)) : hull(28, [...eggs, ...more]), shade('#1C2B4A', 0.26));
}
export const flatOn = (x: number, r: number): Egg => ({ x: x + 5, y: FLOOR + 3, a: [r, 0, 0, 0, r * 0.13, 0] });

/** The shade he throws on a ball (its middle, how big): `spots` = places of his that may lie on it, how far from their skin to it. */
export function ballShade(c: Cel, name: string, B: P3, R: number, spots: { p: P3; off: number; size: number }[], op = 0.34) {
  const on = spots.map(({ p, off, size }) => { const d = [p[0] - B[0], p[1] - B[1], p[2] - B[2]], l = Math.hypot(...d) || 1, k = clamp(1.4 - Math.abs(l - R - off) / 9) * clamp((d[2] / l + 0.45) * 3), n = [d[0] / l + 0.07, d[1] / l + 0.13, d[2] / l + 0.12], m = Math.hypot(...n); return { n: n.map((q) => q / m), size, k }; });
  const all = on.reduce((s, q) => s + q.k, 0), mid = [0, 1, 2].map((i) => (all ? on.reduce((s, q) => s + q.n[i] * q.k, 0) / all : on[0].n[i]));
  c.add(name, hull(18, on.map(({ n, size, k }): Egg => {
    const v = n.map((q, i) => mid[i] + (q - mid[i]) * k), l = Math.hypot(...v) || 1, [x, y, z] = v.map((q) => q / l), a = (size * k) / R, C = R * Math.cos(a), S = R * Math.sin(a), h = Math.hypot(x, y) || 1, u = [-y / h, x / h], w = [(-x * z) / h, (-y * z) / h]; // (a round patch on the ball: its two ways as they are seen)
    return { x: B[0] + x * C, y: B[1] + y * C, a: [u[0] * S, w[0] * S, 0, u[1] * S, w[1] * S, 0] };
  })), shade('#7A5A9C', op));
}

/** A low cloud on a flat foot, 40 across at size 1: a few lumps of very different size, the big one towards where it goes (`way`). */
function cloud(k: number, x: number, y: number, w: number, h: number): Ring {
  const way = k % 2 ? 1 : -1, lumps = [[-16, 3, 4.5], [-8, -0.5, 8], [4, -4, 11.5], [15, 0, 7.5]].map(([a, b, r], i) => [a * way, b, r * (1 + 0.1 * Math.sin(k * 2.3 + i * 1.9))]), n = 36, p = new Float64Array(n * 2);
  for (let i = 0; i < n; i++) { const t = ((i + 0.5) / n) * 2 * Math.PI, dx = Math.sin(t), dy = -Math.cos(t); let far = 0; for (const [a, b, r] of lumps) { const u = a * dx + b * dy, q = r * r - (a * a + b * b - u * u); if (q > 0) far = Math.max(far, u + Math.sqrt(q)); } if (dy > 0) far = Math.min(far, 6 / dy); p[i * 2] = x + dx * far * w; p[i * 2 + 1] = y + (dy * far - 6) * h; }
  return { p };
}
/** The clouds of a Dust (dust.ts, `Waves`), the ones from `from` to `to`: pale, lit from above, no dark line. */
export function clouds(c: Cel, id: string, P: Bones, from: number, to: number) {
  const S: Style = { tone: { c: '#FFF9EC', sh: '#EBDCC2', hi: '#FFFFFF', edge: '#CDB48C' }, shade: [1.5, 5], rim: 0, soft: 0.1, brief: true };
  for (let j = from; j < to; j++) { const M = P[`${id}${j}`]; c.add(`${id}${j}`, M[0] < 0.02 ? none(36) : cloud(j, M[9], M[10], M[0], M[4]), S); }
}

/** Drops that fly off his head while he strains: from one moment to another, one every `each` seconds, to both sides in turn. */
export interface Sweat { from: number; to: number; each: number }
const SLOTS = 3;
/** Where they are at a moment, as bones (`drop0` ...): how big, which way, where. */
export function sweatAt(P: Bones, t: number, sweat: Sweat[], at: { x: number; y: number; roll: number }) {
  const C = Math.cos(at.roll * D), N = Math.sin(at.roll * D);
  for (let i = 0; i < SLOTS; i++) {
    let x = 0, y = -60, s = 0, a = 0;
    for (const q of sweat) {
      const long = q.each * SLOTS * 0.96, last = Math.floor((Math.min(t, q.to) - q.from) / q.each); if (t < q.from) continue;
      for (let k = last; k > last - SLOTS && k >= 0; k--) if (k % SLOTS === i) {
        // (out and up from his temple, slower and slower, then it falls)
        const u = (t - q.from - k * q.each) / long, own = (m: number) => 0.5 + 0.5 * Math.sin(k * 5.1 + m * 2.7), side = k % 2 ? -1 : 1; if (u < 0 || u >= 1) continue;
        const fx = 26 + 16 * own(1), fy = 34 + 20 * own(2), v = [side * fx * 1.6 * (1 - u) ** 0.6, -fy * 1.7 + 2 * 62 * u]; x = side * (50 + fx * (1 - (1 - u) ** 1.6)); y = -72 - 12 * own(3) - fy * 1.7 * u + 62 * u * u; s = (0.8 + 0.4 * own(4)) * Math.min(1, u / 0.14) * (1 - clamp((u - 0.72) / 0.28) ** 2); a = Math.atan2(v[0], -v[1]);
      }
    }
    const e = a + at.roll * D, c = Math.cos(e) * s, n = Math.sin(e) * s; P[`drop${i}`] = [c, -n, 0, n, c, 0, 0, 0, 1, at.x + x * C - y * N, at.y + x * N + y * C, 0];
  }
}
export function drops(c: Cel, P: Bones) {
  const S: Style = { tone: { c: '#A9E2FB', sh: '#56A9E0', hi: '#FFFFFF', edge: '#2B1230' }, shade: [2.4, 2.4], rim: 1.3, soft: 0.2, brief: true };
  for (let i = 0; i < SLOTS; i++) { const M = P[`drop${i}`], s = Math.hypot(M[0], M[3]); if (s < 0.02) { c.add(`drop${i}`, none(26), S); continue; } const put = (l: number, r: number): number[] => [M[9] + M[1] * l, M[10] + M[4] * l, r * s]; c.add(`drop${i}`, ribbon([put(9, 0.5), put(5.5, 1.9), put(1.5, 4), put(-2.5, 5.2), put(-5, 5)], 4), S); }
}
/** The ends of something a Dangle (dangle.ts) has worked out, as places along each: its bones and how long each is. */
export const hung = (P: Bones, bones: string[], long: number): P2[] => { const M = P[bones[bones.length - 1]]; return [...bones.map((b): P2 => [P[b][9], P[b][10]]), [M[9] + M[1] * long, M[10] + M[4] * long]]; };
