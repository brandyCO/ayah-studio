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
export function gripHand(at: P2, ang: number, ax: number, skin: number | Tone, k = 1): Hand {
  const t = typeof skin === 'number' ? skinOf(skin) : skin, ux = Math.cos(ax), uy = Math.sin(ax), q = -uy * Math.cos(ang) + ux * Math.sin(ang) < 0 ? -1 : 1, px = -uy * q, py = ux * q;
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
/** A hand that holds his own hip, seen from outside: the back of it broad and close, the four fingers short, wrapped round
 *  forward and in, their tips pressed into the cloth; the thumb is behind, out of sight. `under`: what they press on is
 *  darker round them. */
function heldHip(T: (x: number, y: number) => P2, W: (q: number, u?: number) => P2, t: Tone, k: number, press: string): Hand {
  const F: [number, number, number, number][] = [[11.4, 21, 0.2, 6], [3, 24.5, 0.05, 6.3], [-5.8, 23, -0.08, 6.1], [-13.8, 17.5, -0.2, 5.4]];
  const on = ([y, l, a]: number[], u: number, w = 0): P2 => { const b = a - 0.55 * Math.max(0, u - 0.35); return T(1 + l * u * Math.cos(b) + w * Math.sin(b), y + l * u * Math.sin(b) - w * Math.cos(b)); };
  const f = F.map((g) => rope(Array.from({ length: 11 }, (_, i) => on(g, i / 10)), Array.from({ length: 11 }, (_, i) => (g[3] - 0.5 * (i / 10)) * k)));
  const back = curve([W(-9), W(-9.4, 0.5), T(-9, -13.4), T(1, -17), T(6, -9), T(7, 3), T(4, 15.4), T(-7, 14.6), W(9.6, 0.5), W(9)], true);
  const under = F.slice(0, 3).map((g) => leaf(soften([on(g, 1.25, g[3] * 0.62), on(g, 0.9, g[3] * 0.84), on(g, 0.5, g[3] * 0.92), on(g, 0.16, g[3] * 0.84)], 8), 4.6 * k)), all = [back, ...f];
  return { back: '', front: fill(f.map((d) => shiftD(d, -0.4 * k, 3 * k)).join(''), press, ' fill-opacity=".34"') + mass(all, t, { dx: -1.2 * k, dy: -2.6 * k, cast: under }), d: all };
}
/** The back of a hand set on the hip: a narrow wrist, the back of it broad at the knuckles, four fingers side by side
 *  forward over the hip, the thumb up along the waist, well apart from them. `ang`: the way the fingers point, `wr` the way
 *  the forearm comes; `side`: which side of it is the thumb's (1: up, when the fingers point right). `way`: or hanging loose,
 *  its fingers half curled, or thrown wide open; `ease` and `half` are on the way between these. */
export type HandWay = 'set' | 'ease' | 'loose' | 'half' | 'open';
export function hipHand(at: P2, ang: number, wr: number, skin: number, side: -1 | 1, k = 1, way: HandWay = 'set', press = '#B24A1E'): Hand {
  const t = skinOf(skin), c = Math.cos(ang), s = Math.sin(ang), T = (x: number, y: number): P2 => [at[0] + (x * c + y * side * s) * k, at[1] + (x * s - y * side * c) * k];
  let off = (wr - ang) * -side; while (off > Math.PI) off -= 2 * Math.PI; while (off < -Math.PI) off += 2 * Math.PI;
  const wx = -13 - 15 * Math.cos(off), wy = -15 * Math.sin(off), nx = -Math.sin(off), ny = Math.cos(off), W = (q: number, u = 1): P2 => T(-13 + (wx + 13) * u + nx * q, wy * u + ny * q);
  if (way === 'set') return heldHip(T, W, t, k, press);
  const back = curve([W(-8.6), W(-8.8, 0.4), T(-6, -12.4), T(3, -14.6), T(8, -8), T(9, 2), T(7, 11.4), T(-2, 13.4), T(-9, 10.6), W(8.8, 0.4), W(8.6)], true);
  // (forefinger to little finger: where across, how long, how it fans out, how thick)
  const F: [number, number, number, number][] = [[8.8, 21, 0.14, 5.9], [-0.8, 24, 0.03, 6.1], [-10, 21.5, -0.08, 5.8], [-17.4, 15.5, -0.18, 5]], fan = { set: 1, ease: 1.1, loose: 1, half: 1.9, open: 2.9 }[way], curl = { set: 0.36, ease: 0.75, loose: 1.05, half: 0.42, open: -0.2 }[way], tall = { set: 1, ease: 0.97, loose: 0.94, half: 1.04, open: 1.12 }[way];
  F.forEach((g) => { g[1] *= tall; g[2] = 0.03 + (g[2] - 0.03) * fan; });
  const on = ([y, l, a]: number[], u: number, w = 0): P2 => { const b = a - curl * Math.max(0, u - 0.4); return T(3 + l * u * Math.cos(b) + w * Math.sin(b), y * 0.92 + l * u * Math.sin(b) - w * Math.cos(b)); };
  const f = F.map((g) => rope(Array.from({ length: 13 }, (_, i) => on(g, i / 12)), Array.from({ length: 13 }, (_, i) => (g[3] - 0.7 * (i / 12)) * k)));
  const thumb = finger(way === 'open' ? [T(-11, 5), T(-6, 15), T(-2, 24), T(3, 32)] : way === 'half' ? [T(-11, 5), T(-5, 14.5), T(0, 22.5), T(7, 28.5)] : [T(-11, 5), T(-4, 14), T(3, 21), T(11, 24.5)], [7.2 * k, 5.6 * k]);
  // (each finger's own shade along its lower side: broad at the tip, run out to nothing at the knuckle)
  const under = F.slice(0, 3).map((g) => leaf(soften([on(g, 1.3, g[3] * 0.7), on(g, 0.95, g[3] * 0.86), on(g, 0.5, g[3] * 0.92), on(g, 0.04, g[3] * 0.78)], 8), 6.4 * k));
  const web = leaf(soften([T(14, 17.4), T(6, 15.8), T(0, 12.6), T(-4, 8)], 8), 5.4 * k), all = [thumb, back, ...f];
  return { back: '', front: mass(all, t, { dx: -1.4 * k, dy: -3 * k, cast: [...under, web] }), d: all };
}
const shiftD = (d: string, x: number, y: number) => d.replace(/A[\d.]+,[\d.]+ \d+ \d \d |(-?[\d.]+),(-?[\d.]+)/g, (m, a, b) => (a === undefined ? m : `${Math.round((+a + x) * 100) / 100},${Math.round((+b + y) * 100) / 100}`));
