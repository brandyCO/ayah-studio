// Hands with form: every finger its own rounded shape with its own shade, thick at the knuckle, each a little different in
// length, so they can be counted at phone size and the outline of the hand has knuckles in it.
import { curve, fill, leaf, mass, rope, soften, type P2, type Tone } from '../costume3d';
import { COSTUME_KIT } from '../figure';

export interface Hand { back: string; front: string; d: string[] }
const skinOf = (skin: number): Tone => ({ c: COSTUME_KIT.skin[skin][0], sh: COSTUME_KIT.skin[skin][1], op: 0.85 });
/** One finger through its joints, `w` its half width at the root and at the tip. */
const finger = (pts: P2[], w: [number, number]) => { const P = soften(pts, 7), m = P.length - 1; return rope(P, P.map((_, i) => w[0] + (w[1] - w[0]) * (i / m))); };

/** A hand closed round something thin at `at`: `ang` the way the forearm comes, `ax` the way the thing runs (its far end).
 *  Four fingers come round it one above the other, the thumb lies along it. */
export function gripHand(at: P2, ang: number, ax: number, skin: number, k = 1): Hand {
  const t = skinOf(skin), ux = Math.cos(ax), uy = Math.sin(ax), q = -uy * Math.cos(ang) + ux * Math.sin(ang) < 0 ? -1 : 1, px = -uy * q, py = ux * q;
  // (a: along the thing, up; b: across it, from the wrist's side to the finger tips)
  const T = (a: number, b: number): P2 => [at[0] + (ux * a + px * b) * k, at[1] + (uy * a + py * b) * k], R = (w: number) => w * k;
  const palm = curve([T(-17, -8), T(-10, -15.5), T(4, -17), T(16, -14), T(19.5, -5), T(15, 4), T(-12, 5), T(-18, 1)], true);
  const F: [number, number, number][] = [[-14.2, 7.4, 5], [-5, 10.6, 5.6], [4.8, 11.4, 5.8], [14.6, 9.6, 5.7]];
  const f = F.map(([a, l, w], i) => finger([T(a * 0.9, -12), T(a + 0.6, -3), T(a + (i - 1.5) * 0.5, l)], [R(w), R(w * 0.94)]));
  const thumb = finger([T(9, -17), T(17, -14), T(23.5, -7), T(28, 0.5)], [R(6.6), R(5.4)]);
  // (from the little finger up: each lies over the one below and shades it)
  const front = f.map((d, i) => mass([d], t, { dx: -R(1.4) * (1 + 0), dy: -R(3), cast: [i < 3 ? shiftD(f[i + 1], 0.6 * k, 2.6 * k) : shiftD(thumb, 1, 2.4 * k)] })).join('');
  return { back: mass([palm], t, { dx: -R(2), dy: -R(3), cast: [shiftD(thumb, 1.5 * k, 3 * k)] }), front: front + mass([thumb], t, { dx: -R(1.5), dy: -R(2.6) }), d: [palm, ...f, thumb] };
}
/** The back of a hand set on the hip: four fingers side by side forward over it, their tips bent round it. One shape with one
 *  shade; between the fingers a line that runs out into the back of the hand. `side`: which way the fingers fall (1 down
 *  when it points left to right). */
export function hipHand(at: P2, ang: number, skin: number, side: -1 | 1, k = 1): Hand {
  const t = skinOf(skin), c = Math.cos(ang), s = Math.sin(ang), T = (x: number, y: number): P2 => [at[0] + (x * c - y * side * s) * k, at[1] + (x * s + y * side * c) * k];
  const back = curve([T(-19, -9.5), T(-10, -12.6), T(0, -14.6), T(8, -12), T(10, 0), T(7, 16), T(0, 17.6), T(-10, 14), T(-19, 8.5)], true);
  // (each: where across, how long, how it fans out)
  const F: [number, number, number, number][] = [[-10.6, 19, -0.02, 5.7], [-0.6, 23, 0.06, 5.9], [9, 20, 0.16, 5.6], [16.2, 13, 0.2, 4.9]];
  const along = ([y, l, a]: number[], u: number): P2 => { const q = l * u, b = a + 0.5 * Math.max(0, u - 0.4); return [4 + q * Math.cos(b), y * (0.92 + 0.08 * u) + q * Math.sin(b)]; };
  const f = F.map((g) => rope(Array.from({ length: 13 }, (_, i) => T(...along(g, i / 12))), Array.from({ length: 13 }, (_, i) => (g[3] - 0.5 * (i / 12)) * k)));
  const gaps = [0, 1, 2].map((i) => { const m = (u: number): P2 => { const p = along(F[i], u), q = along(F[i + 1], u); return T((p[0] + q[0]) / 2, (p[1] + q[1]) / 2); }; return leaf(soften([m(1.12), m(0.7), m(0.3), m(-0.1)], 7), 3.6 * k); });
  const all = [back, ...f];
  return { back: '', front: mass(all, t, { dx: -2.2 * k, dy: -3.4 * k, cast: gaps }), d: all };
}
const shiftD = (d: string, x: number, y: number) => d.replace(/A[\d.]+,[\d.]+ \d+ \d \d |(-?[\d.]+),(-?[\d.]+)/g, (m, a, b) => (a === undefined ? m : `${Math.round((+a + x) * 100) / 100},${Math.round((+b + y) * 100) / 100}`));
