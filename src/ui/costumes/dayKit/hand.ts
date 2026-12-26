// A hand as numbers, so that it never changes shape in one step: between any two of its shapes the in-between drawings are
// made by moving its fingers from one to the other, the way it is done by hand. Every finger is its own rounded form, thick
// at the knuckle, with its own shade, so they can be counted at phone size.
// In its own space: x the way the fingers point, y towards the thumb.
import { curve, fill, leaf, mass, rope, soften, type P2, type Tone } from '../../dayCostume3d';
import { COSTUME_KIT } from '../../dayFigure';

type Finger = [y: number, length: number, fan: number, width: number];
export interface Shape {
  /** The hand bent in the wrist, towards the thumb (radians), and where its middle is: along the forearm past the sleeve, then along the hand. */ tilt: number; out: [number, number];
  /** Forefinger to little finger. */ F: [Finger, Finger, Finger, Finger]; /** Where the fingers begin; how far they bend and from where; how much thinner their tips are. */ from: number; curl: number; bend: number; thin: number;
  /** Each finger's own bend on top of that: a pointing hand. */ each?: [number, number, number, number];
  /** The back of the hand between the two sides of the wrist, along the little finger's side and back along the thumb's. */ palm: P2[]; wrist: [number, number, number];
  thumb: [P2, P2, P2, P2]; tw: [number, number]; /** The thumb lies over the fingers. */ over?: boolean; /** The thumb is on the other side of what it holds (a brim, a tray): drawn with what is behind that. */ behind?: boolean; /** Without a thumb to be seen (behind the hip): 0..1 of it. */ web: number;
  /** How strongly it presses on what it lies on: that is darker round the fingers. */ press: number; shade: [number, number]; under: [number, number, number, number, number];
}
const PALM: P2[] = [[-6, -12.4], [3, -14.6], [8, -8], [9, 2], [7, 11.4], [-2, 13.4], [-9, 10.6]];
const loose: Shape = { tilt: 0, out: [26, 9], F: [[8.1, 19.7, 0.14, 5.9], [-0.74, 22.6, 0.03, 6.1], [-9.2, 20.2, -0.08, 5.8], [-16, 14.6, -0.18, 5]], from: 3, curl: 1.05, bend: 0.4, thin: 0.7, palm: PALM, wrist: [8.6, 8.8, 0.4], thumb: [[-11, 5], [-4, 14], [3, 21], [11, 24.5]], tw: [7.2, 5.6], web: 1, press: 0, shade: [-1.4, -3], under: [1.3, 0.95, 0.5, 0.04, 6.4] };
const fan = (k: number, tall: number): Shape['F'] => ([[8.1, 21, 0.14, 5.9], [-0.74, 24, 0.03, 6.1], [-9.2, 21.5, -0.08, 5.8], [-16, 15.5, -0.18, 5]] as Finger[]).map(([y, l, a, w]): Finger => [y, l * tall, 0.03 + (a - 0.03) * k, w]) as Shape['F'];
/** The shapes; a costume may add its own. */
export const HANDS = {
  /** Holding his own hip, seen from outside: broad at the knuckles, the fingers pressed into the cloth, the thumb behind. */
  hip: { tilt: 0, out: [26, 9], F: [[11.4, 21, 0.2, 6], [3, 24.5, 0.05, 6.3], [-5.8, 23, -0.08, 6.1], [-13.8, 17.5, -0.2, 5.4]], from: 1, curl: 0.55, bend: 0.35, thin: 0.5, palm: [[-9, -13.4], [1, -17], [6, -9], [7, 3], [4, 15.4], [-1.5, 15], [-7, 14.6]], wrist: [9, 9.4, 0.5], thumb: [[-11, 5], [-6, 9], [-3, 11], [0, 11]], tw: [6, 5], web: 0, press: 1, shade: [-1.2, -2.6], under: [1.25, 0.9, 0.5, 0.16, 4.6] },
  /** Hanging: the fingers half curled. */ loose,
  /** On the way to being thrown open. */ half: { ...loose, F: fan(1.9, 1.04), curl: 0.42, thumb: [[-11, 5], [-5, 14.5], [0, 22.5], [7, 28.5]] },
  /** Thrown wide open. */ open: { ...loose, F: fan(2.9, 1.12), curl: -0.2, thumb: [[-11, 5], [-6, 15], [-2, 24], [3, 32]] },
  /** Held out flat, the fingers side by side: to offer, to show, to stop someone. */ flat: { ...loose, F: [[8, 22.5, 0.05, 5.9], [-0.7, 25, 0, 6.1], [-9, 23, -0.03, 5.8], [-16, 17, -0.08, 5]], curl: 0.06, thumb: [[-11, 5], [-5, 15], [0, 23], [6, 29]] },
  /** Closed: four knuckles, the thumb across them. */ fist: { ...loose, out: [24, 7], F: [[9.4, 11, 0.02, 6.4], [0.6, 12.4, 0, 6.6], [-8.2, 11.4, -0.02, 6.3], [-15.8, 8.6, -0.06, 5.6]], from: 6, curl: 0.2, bend: 0.4, thin: 0.3, thumb: [[-8, 8], [1, 15], [9, 13], [15, 6]], tw: [6.8, 5.8], over: true, web: 0, under: [1.2, 0.9, 0.5, 0.1, 5.4] },
  /** The forefinger out, the others closed. */ point: { ...loose, out: [24, 7], F: [[8.6, 25, 0.03, 5.8], [0.2, 11.6, 0, 6.5], [-8.4, 10.6, -0.02, 6.2], [-15.8, 8.2, -0.06, 5.5]], from: 5, curl: 0.12, bend: 0.5, thin: 0.5, thumb: [[-8, 7], [0, 14], [7, 11.5], [12, 4]], tw: [6.6, 5.6], over: true, web: 0, under: [1.2, 0.9, 0.5, 0.1, 5.4] },
  /** Laid on something high (a hat, a mane): the hand bent back, the fingers long over it. */ on: { ...loose, tilt: 0.2, F: [[8.6, 20, 0.1, 5.9], [0, 22.6, 0.02, 6.1], [-8.8, 21, -0.06, 5.9], [-15.8, 15.6, -0.14, 5.1]], curl: 0.5, press: 0.6 },
  /** Forefinger and thumb hold something small, the others fanned. */ pinch: { ...loose, F: [[8.1, 16, 0.3, 5.9], [-0.74, 19.6, -0.1, 6], [-9.2, 19, -0.34, 5.7], [-15.6, 15, -0.6, 5]], curl: 0.2, each: [-0.9, 0.3, 0, 0], thumb: [[-10, 6], [-1, 15.5], [9, 19.5], [18, 19]], over: true },
} satisfies Record<string, Shape>;
export type HandName = keyof typeof HANDS | (string & {});

const lp = (a: number, b: number, u: number) => a + (b - a) * u;
function deep<T>(a: T, b: T, u: number): T {
  if (typeof a === 'number') return lp(a, b as number, u) as T;
  if (Array.isArray(a)) return a.map((x, i) => deep(x, (b as unknown[])[i], u)) as T;
  return (u < 0.5 ? a : b);
}
/** The hand on its way from one shape to another. */
export function between(a: Shape, b: Shape, u: number): Shape {
  const o = {} as Record<string, unknown>, Z = [0, 0, 0, 0]; for (const k of Object.keys({ ...a, ...b }) as (keyof Shape)[]) o[k] = k === 'over' || k === 'behind' ? (u < 0.5 ? a[k] : b[k]) : k === 'each' ? deep(a.each ?? Z, b.each ?? Z, u) : deep(a[k], b[k], u);
  return o as unknown as Shape;
}

const shiftD = (d: string, x: number, y: number) => d.replace(/A[\d.]+,[\d.]+ \d+ \d \d |(-?[\d.]+),(-?[\d.]+)/g, (m, a, b) => (a === undefined ? m : `${Math.round((+a + x) * 100) / 100},${Math.round((+b + y) * 100) / 100}`));
export interface HandArt { /** What is behind something it holds; what closes over it. */ back: string; front: string; /** Its outlines. */ d: string[]; /** Its middle. */ at: P2 }
/** It at a wrist: `wr` the way the forearm points (radians), `side` which side the thumb is on (1: up, when it points right), `k` its size. */
export function handArt(S: Shape, w: P2, wr: number, skin: number | Tone, side: -1 | 1, k = 0.94, press = '#7A2A20'): HandArt {
  const t: Tone = typeof skin === 'number' ? { c: COSTUME_KIT.skin[skin][0], sh: COSTUME_KIT.skin[skin][1], op: 0.85 } : skin, ang = wr - S.tilt * side, at: P2 = [w[0] + Math.cos(wr) * S.out[0] + Math.cos(ang) * S.out[1], w[1] + Math.sin(wr) * S.out[0] + Math.sin(ang) * S.out[1]];
  const c = Math.cos(ang), s = Math.sin(ang), T = (x: number, y: number): P2 => [at[0] + (x * c + y * side * s) * k, at[1] + (x * s - y * side * c) * k];
  // (its wrist goes 11 further back into the sleeve than is seen of it: bent, or under a cuff cut in points, no gap opens)
  const off = -S.tilt, wx = -13 - 26 * Math.cos(off), wy = -26 * Math.sin(off), nx = -Math.sin(off), ny = Math.cos(off), W = (q: number, u = 1): P2 => T(-13 + (wx + 13) * u + nx * q, wy * u + ny * q), [w0, w1, wu] = S.wrist;
  const back = curve([W(-w0), W(-w1, wu * 0.58), ...S.palm.map((p) => T(...p)), W(w1, wu * 0.58), W(w0)], true);
  const on = (i: number, u: number, x = 0): P2 => { const [y, l, a] = S.F[i], b = a - (S.curl + (S.each?.[i] ?? 0)) * Math.max(0, u - S.bend); return T(S.from + l * u * Math.cos(b) + x * Math.sin(b), y + l * u * Math.sin(b) - x * Math.cos(b)); };
  const f = S.F.map((g, i) => rope(Array.from({ length: 13 }, (_, j) => on(i, j / 12)), Array.from({ length: 13 }, (_, j) => (g[3] - S.thin * (j / 12)) * k)));
  const TP = soften(S.thumb.map((p) => T(...p)), 7), m = TP.length - 1, thumb = rope(TP, TP.map((_, i) => lp(S.tw[0], S.tw[1], i / m) * k));
  // (each finger's own shade along its lower side: broad at the tip, run out to nothing at the knuckle)
  const [a, b, c1, d, uw] = S.under, under = S.F.slice(0, 3).map((g, i) => leaf(soften([on(i, a, g[3] * 0.68), on(i, b, g[3] * 0.85), on(i, c1, g[3] * 0.92), on(i, d, g[3] * 0.8)], 8), uw * k));
  const web = S.web > 0.05 ? [leaf(soften([T(14, 17.4), T(6, 15.8), T(0, 12.6), T(-4, 8)], 8), 5.4 * k * S.web)] : [], o = { dx: S.shade[0] * k, dy: S.shade[1] * k };
  const pressed = S.press > 0.03 ? fill(f.map((q) => shiftD(q, -0.4 * k, 3 * k)).join(''), press, ` fill-opacity="${Math.round(S.press * 34) / 100}"`) : '';
  // (drawn with a line round it, its fingers are told apart by lines too: thick between the tips, out to nothing at the knuckles)
  const marks = t.ink ? fill(S.F.slice(0, 3).map((g, i) => leaf(soften([on(i, 0.97, g[3] * 1.02), on(i, 0.6, g[3] * 1.06), on(i, 0.1, g[3] * 0.96)], 8), 2.1 * k)).join(''), t.ink) : '';
  if (S.over) return { back: mass([back], t, o), front: pressed + mass([back, ...f], t, { ...o, marks, cast: [...under, shiftD(thumb, 1 * k, 2.6 * k)] }) + mass([thumb], t, o), d: [back, ...f, thumb], at };
  if (S.behind) return { back: mass([thumb, back], t, o), front: pressed + mass([back, ...f], t, { ...o, marks, cast: under }), d: [thumb, back, ...f], at };
  return { back: '', front: pressed + mass([thumb, back, ...f], t, { ...o, marks, cast: [...under, ...web] }), d: [thumb, back, ...f], at };
}
