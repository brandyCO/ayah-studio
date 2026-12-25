// The camel's saddlebag: a woven sack that stands, bulges and is squashed, and then falls open into the round rug he lands
// on. One cloth: every place on it is `s` from its middle (0) to its rim (1) and an angle `a` round it (0: towards us), and
// param `fall` (0 a sack .. 1 a rug) says where that place is now. Three pictures lie on it: the sack's outside, its dark
// inside, and the rug, drawn once each.
import { curve, fill, line, mass, poly, rope, type P2, type P3, type Tone } from '../../costume3d';
import type { V3 } from '../../rig/skeleton';
import type { Art } from '../kit/build';
import { mix, soft } from '../kit/frame';

const RED: Tone = { c: '#D8394A', sh: '#6A0C3A', op: 0.46, hi: '#F2686C' }, GOLD: Tone = { c: '#F5B62E', sh: '#A24A12', op: 0.46, hi: '#FFDC72' }, INK = '#4A1B2C', MILK = '#FFF1D6', DARK = '#5E1430', DEEP = '#3E0C25', WARM: P3 = [0.85, 0.69, 0.62];
/** Its middle, the floor it stands on, how flat a circle on that floor looks, and how far the rug reaches. */
export const X = 3, FLOOR = 214, FLAT = 0.17, REACH = 150;
/** The sack from the side: how far along the cloth, how wide it is there, how high. */
const SACK: [number, number, number][] = [[0, 0, 214], [0.27, 96, 214.5], [0.35, 115, 208], [0.47, 128, 183], [0.62, 125, 146], [0.78, 115, 105], [0.91, 110, 77], [1, 116, 60]];
const line3 = (s: number): [number, number] => {
  if (s > 1) { const [a, b] = [line3(0.98), line3(1)]; return [b[0] + ((b[0] - a[0]) / 0.02) * (s - 1), b[1] + ((b[1] - a[1]) / 0.02) * (s - 1)]; }
  let i = 1; while (i < SACK.length - 1 && SACK[i][0] < s) i++;
  const P = [i - 2, i - 1, i, i + 1].map((j) => (j < 0 ? [-SACK[1][0], -SACK[1][1], SACK[1][2]] : SACK[Math.min(SACK.length - 1, j)])), h = P[2][0] - P[1][0], t = Math.max(0, (s - P[1][0]) / h);
  const at = (k: number) => { const a = ((P[2][k] - P[0][k]) / (P[2][0] - P[0][0] || 1)) * h, b = ((P[3][k] - P[1][k]) / (P[3][0] - P[1][0] || 1)) * h; return (2 * t ** 3 - 3 * t * t + 1) * P[1][k] + (t ** 3 - 2 * t * t + t) * a + (3 * t * t - 2 * t ** 3) * P[2][k] + (t ** 3 - t * t) * b; };
  return [at(1), at(2)];
};
/** Its rim falls first and widest, and round: out, then down. */
const falls = (s: number, f: number) => Math.min(1.06, Math.max(0, f * 1.22 - (1 - Math.min(1, s)) * 0.34 * (1 - Math.min(1, f))));
/** A place on the cloth as it lies now (`m`: past its side edge, for a grid that reaches a little further than the drawing). */
export function cloth(s: number, a: number, f: number, m = 1): P2 {
  const [r0, y0] = line3(s), k = falls(s, f), up = Math.sin(Math.PI * Math.min(1, k)) * 16 * s, r = mix(r0, REACH * s, k), y = Math.min(FLOOR + 2, mix(y0, FLOOR, Math.min(1, k)) - up), loose = (1 - Math.min(1, f * 1.5)) * Math.min(1, s) ** 5;
  return [X + r * Math.sin(a) * m, y + FLAT * r * Math.cos(a) + loose * (4.2 * Math.cos(2 * a) + 3 * Math.sin(3 * a + 0.6))];
}
/** The lowest place of the rim towards us: what is in the sack shows only above it. */
export const lip = (f: number) => cloth(1, 0, f)[1];
/** How far it has fallen when its side towards us lies flat: its outside is not seen from then on. */
export const FLIP = (() => { let f = 0; while (f < 1 && lip(f) < cloth(0.36, 0, f)[1] + 1) f += 0.01; return f; })();

const Q = Math.PI / 2, M = 18;
const arc = (s: number, a: number, b: number, f = 0, n = 44): P2[] => Array.from({ length: n + 1 }, (_, i) => cloth(s, mix(a, b, i / n), f));
const BANDS: [number, number, string][] = [[0, 0.45, RED.c], [0.45, 0.475, GOLD.c], [0.475, 0.51, INK], [0.51, 0.715, MILK], [0.715, 0.75, INK], [0.75, 0.775, GOLD.c], [0.775, 1, RED.c]];
/** A big diamond with its own heart, woven into it. */
const gem = (at: (s: number, a: number) => P2, s: number, a: number, h: number, w: number, c: string, heart?: string) => { const D = (k: number) => poly([at(s - h * k, a), at(s, a + w * k), at(s + h * k, a), at(s, a - w * k)]); return fill(D(1), c) + (heart ? fill(D(0.42), heart) : ''); };
/** Its rim: a thick twisted cord. */
function cord(P: P2[], w: number, ink?: string): string {
  const L = [0]; for (let i = 1; i < P.length; i++) L.push(L[i - 1] + Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]));
  let twist = ''; for (let l = 6, i = 1; l < L[L.length - 1] - 3; l += 11) { while (L[i] < l) i++; const u = (l - L[i - 1]) / (L[i] - L[i - 1]), x = mix(P[i - 1][0], P[i][0], u), y = mix(P[i - 1][1], P[i][1], u), d = Math.atan2(P[i][1] - P[i - 1][1], P[i][0] - P[i - 1][0]), c = Math.cos(d), n = Math.sin(d), T = (a: number, b: number): P2 => [x + a * c - b * n, y + a * n + b * c]; twist += line(curve([T(-3, w * 1.05), T(-0.6, 0), T(3, -w * 1.05)]), GOLD.sh, 1.5, ' stroke-opacity=".5"'); }
  return mass([rope(P, P.map(() => w))], { ...GOLD, ink }, { dx: -1.5, dy: -3.4, inner: twist, hi: 1.7 });
}
/** The sack seen from outside. */
function outside(ink?: string): string {
  const edge = [...arc(1, -Q, Q), ...Array.from({ length: 27 }, (_, i) => cloth(1 - i * 0.026, Q, 0)), ...arc(0.3, Q, -Q), ...Array.from({ length: 27 }, (_, i) => cloth(0.324 + i * 0.026, -Q, 0))], at = (s: number, a: number) => cloth(s, a, 0);
  let woven = BANDS.map(([a, b, c]) => fill(poly([...arc(b, -Q, Q), ...arc(a, Q, -Q)]), c)).join('');
  for (let i = -5; i <= 5; i++) woven += gem(at, 0.612, (i * 2 * Math.PI) / M, 0.082, 0.135, RED.c, GOLD.c) + gem(at, 0.862, ((i + 0.5) * 2 * Math.PI) / M, 0.047, 0.068, MILK);
  // (cloth gathers under the cord, and is pushed together where it sits on the floor)
  const fold = (a: number, s0: number, s1: number, lean: number, w: number) => curve([at(s0, a - w), at(s0, a + w), at((s0 + s1) / 2, a + lean + w * 0.55), at(s1, a + lean * 1.7), at((s0 + s1) / 2, a + lean - w * 0.35)], true);
  return mass([poly(edge)], { ...RED, ink }, { dx: -20, dy: -9, over: woven, dusk: WARM, hi: 3, cast: [fold(-0.92, 0.99, 0.58, 0.1, 0.075), fold(-0.2, 0.99, 0.7, -0.05, 0.06), fold(0.34, 0.99, 0.62, 0.07, 0.07), fold(-0.62, 0.31, 0.5, 0.07, 0.09), fold(0.16, 0.31, 0.47, -0.06, 0.09), poly([...arc(0.975, -Q, Q), ...arc(0.945, Q, -Q)])] }) + cord(arc(1, -Q * 1.02, Q * 1.02), 5.4, ink);
}
/** What is seen past its rim: the far wall, dark, darkest down in it. */
function inside(ink?: string): string {
  const far = (s: number) => arc(s, Q, 3 * Q), all = poly(arc(1, 0, 4 * Q, 0, 80)), at = (s: number, a: number) => cloth(s, a, 0);
  let gems = ''; for (let i = -4; i <= 4; i++) gems += gem(at, 0.862, Math.PI + ((i + 0.5) * 2 * Math.PI) / M, 0.047, 0.068, '#B98A83');
  return fill(all, DARK) + fill(poly([...far(1), ...far(0.93).reverse()]), '#8E1F3C') + gems + fill(poly([...arc(0.84, Q, 3 * Q), ...arc(1, -Q, Q).map(([x, y]): P2 => [x, y + 6])]), DEEP) + cord(arc(1, Q * 0.98, 3.02 * Q), 5, ink);
}
/** The rug from above, only half as flat as it will lie: its far half stands up for a moment. */
const HIGH = 0.4, at0 = (s: number, a: number): P2 => [X + REACH * s * Math.sin(a), REACH * s * HIGH * Math.cos(a)];
function rug(ink?: string): string {
  const ring = (s: number, dy = 0) => poly(Array.from({ length: 96 }, (_, i) => { const [x, y] = at0(s, (i * 2 * Math.PI) / 96); return [x, y + dy] as P2; }));
  let tufts = '', gems = ''; const N = 52;
  for (let i = 0; i < N; i++) { const a = ((i + 0.5) * 2 * Math.PI) / N, w = 0.043; tufts += fill(poly([at0(0.98, a - w * 0.6), at0(0.98, a + w * 0.6), at0(1.1, a + w), at0(1.085, a), at0(1.1, a - w)]), i % 2 ? '#F2C04A' : '#FFE9BF'); }
  for (let i = 0; i < M; i++) { const a = (i * 2 * Math.PI) / M; gems += gem(at0, 0.612, a, 0.082, 0.135, RED.c, GOLD.c) + gem(at0, 0.862, a + Math.PI / M, 0.047, 0.068, MILK); }
  for (let i = 0; i < 10; i++) gems += gem(at0, 0.29, (i * 2 * Math.PI) / 10, 0.09, 0.2, GOLD.c, RED.c);
  return fill(ring(1.075, 17), '#16243F', ' fill-opacity=".16"') + (ink ? `<g stroke="${ink}" stroke-width="2.4" stroke-linejoin="round">${tufts}</g>` : '') + tufts + (ink ? fill(ring(1.012, 10.6), ink) : '') + fill(ring(1, 9), '#8E1B38') + BANDS.slice().reverse().map(([, b, c]) => fill(ring(b), c)).join('') + gems + mass([rope(Array.from({ length: 97 }, (_, i) => at0(0.985, (i * 2 * Math.PI) / 96)), Array(97).fill(4.6))], { ...GOLD, ink, inkW: 1 }, { dx: -2, dy: -5, hi: 2 });
}

const STAGES = Array.from({ length: 13 }, (_, i) => i / 12 * 1.12);
/** Which place of the cloth lies at a place of the picture of the sack, on its side towards us (1) or away (-1). */
function found(x: number, y: number, side: 1 | -1): [s: number, a: number, m: number] {
  const on = (s: number): [number, number, number] => { const u = (x - X) / line3(s)[0], v = Math.max(-1, Math.min(1, u)), a = Math.asin(v); return [side > 0 ? a : Math.PI - a, Math.max(1, Math.abs(u)), 0]; };
  let lo = 0.28, hi = 1.12; for (let i = 0; i < 24; i++) { const s = (lo + hi) / 2, [a] = on(s); if (cloth(s, a, 0)[1] > y) lo = s; else hi = s; }
  const s = (lo + hi) / 2, [a, m] = on(s); return [s, a, m];
}
/** Its three pictures. Params: `fall`; `sack`, `well`, `rug`: how much of each shows; `lift`: the rug's edge, thrown up; `pushL`, `pushR`: somebody inside. `ink`: a drawn line round all of it. */
export function bagPieces(ink?: string): { rug: Art; inside: Art; outside: Art } {
  const lies = (box: [number, number, number, number], side: 1 | -1): Art['keys'] => { const seen = new Map<string, [number, number, number]>(); return { by: 'fall', at: STAGES, to: (f, i, j) => { const k = `${i.toFixed(4)},${j.toFixed(4)}`; let q = seen.get(k); if (!q) seen.set(k, (q = found(box[0] + box[2] * i, box[1] + box[3] * j, side))); return cloth(q[0], q[1], f, q[2]); } }; };
  const O: [number, number, number, number] = [X - 138, 42, 276, 202], I: [number, number, number, number] = [X - 127, 24, 254, 76], R: [number, number, number, number] = [X - 170, -72, 340, 152], all = { on: 'bag', placed: true, plain: true } as const, push = (d: number) => (_: V3, x: number, y: number): V3 => [d * 17 * Math.exp(-(((y - 146) / 40) ** 2)) * soft((d * (x - X)) / 110), 0, 0];
  const polar = (x: number, y: number) => { const u = (x - X) / REACH, v = y / (REACH * HIGH); return [Math.hypot(u, v), Math.atan2(u, v)]; };
  return {
    rug: { ...all, name: 'rug', svg: rug(ink), box: R, cols: 40, rows: 18, fade: 'rug', keys: { by: 'fall', at: STAGES, to: (f, i, j) => { const [s, a] = polar(R[0] + R[2] * i, R[1] + R[3] * j); return cloth(s, a, f); } }, morph: [{ by: 'lift', d: (_, x, y) => [0, -(Math.min(1.1, polar(x, y)[0]) ** 4), 0] }] },
    inside: { ...all, name: 'inside', svg: inside(ink), box: I, cols: 24, rows: 8, fade: 'well', keys: lies(I, -1) },
    outside: { ...all, name: 'outside', svg: outside(ink), box: O, cols: 30, rows: 20, fade: 'sack', keys: lies(O, 1), morph: [{ by: 'pushL', d: push(-1) }, { by: 'pushR', d: push(1) }] },
  };
}
/** Where its tassels are tied: the two sides of the rim. */
export const knot = (i: 0 | 1, f: number): P2 => cloth(1, (i ? 1 : -1) * 1.28, f);
