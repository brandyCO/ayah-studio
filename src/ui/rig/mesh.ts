// The drawing on the skeleton (Rive's idea, in our own player): a finished picture is made once, each of its pieces lies on
// a small grid whose points hold to one, two or three bones, and only those points move. Nothing is drawn again, nothing is
// clipped. A body's points know how deep they lie, so what is drawn on it slides round it when it turns.
//   Skin: a piece on a grid of points in space, bound to bones.
//   Strip: a piece drawn straight (an arm, a tail) laid along a line of joints; always as wide as it was drawn.
import type { Mat, V3 } from './skeleton';

/** A picture: its drawing and the box it fills, in the figure's units. */
export interface Pic { svg: string; box: [number, number, number, number] }
export type Weights = [bone: string, share: number][];
interface Base { name: string; pic: Pic; cols: number; rows: number; /** How much it shows (0..1) with these params. */ show?: (p: Params) => number }
export interface Skin extends Base {
  kind: 'skin'; rest: Float32Array; bone: Uint8Array; share: Float32Array;
  /** Added to its points, as made, times a param: a chest that fills, an iris that looks aside. */
  morph?: { by: string; d: Float32Array }[];
  /** Or its points at several values of a param (a lid). */
  keys?: { by: string; at: number[]; rest: Float32Array[] };
}
export interface Strip extends Base {
  kind: 'strip'; line: string; /** Where along the picture each joint lies, and a corner's roundness (0: a chain's soft curve). */ at: number[]; round: number;
  /** The same piece lit from its other side: shown where it turns away from the light. */
  other?: Pic; /** Laid as a shade on what is under it: moved, and only where `on` is (0..1 at a place of the picture). */ shade?: { by: [number, number]; on: (x: number, y: number) => number; op: number };
}
export type Part = Skin | Strip;
export type Params = Record<string, number>;
/** What moves a drawing: its bones' places, the lines its strips lie on, and its params. */
export interface Moved { bones: Mat[]; lines: Record<string, V3[]>; p: Params }

/** A grid over a picture's box, bound: `deep` gives each point its depth towards the viewer, `hold` its bones. */
export function skin(name: string, pic: Pic, bones: string[], view: { c: number; s: number }, o: { cols: number; rows: number; deep: (x: number, y: number) => number; hold: (p: V3) => Weights; morph?: { by: string; d: (p: V3, x: number, y: number) => V3 }[]; keys?: { by: string; at: number[]; to: (k: number, i: number, j: number) => [number, number] }; show?: Base['show'] }): Skin {
  const n = (o.cols + 1) * (o.rows + 1), rest = new Float32Array(n * 3), bone = new Uint8Array(n * 3), share = new Float32Array(n * 3), [bx, by, bw, bh] = pic.box, morph = o.morph?.map((q) => ({ by: q.by, d: new Float32Array(n * 3) }));
  const space = (x: number, y: number): V3 => { const z = o.deep(x, y); return [x * view.c - z * view.s, y, x * view.s + z * view.c]; };
  for (let j = 0, i = 0; j <= o.rows; j++) for (let k = 0; k <= o.cols; k++, i++) {
    const x = bx + (bw * k) / o.cols, y = by + (bh * j) / o.rows, p = space(x, y), h = o.hold(p).filter((q) => q[1] > 0.004).sort((a, b) => b[1] - a[1]).slice(0, 3), all = h.reduce((a, q) => a + q[1], 0);
    rest.set(p, i * 3); h.forEach(([b, w], q) => { const id = bones.indexOf(b); if (id < 0) throw new Error(`${name}: no bone ${b}`); bone[i * 3 + q] = id; share[i * 3 + q] = w / all; });
    o.morph?.forEach((q, m) => morph![m].d.set(q.d(p, x, y), i * 3));
  }
  const keys = o.keys && { by: o.keys.by, at: o.keys.at, rest: o.keys.at.map((v) => { const r = new Float32Array(n * 3); for (let j = 0, i = 0; j <= o.rows; j++) for (let k = 0; k <= o.cols; k++, i++) r.set(space(...o.keys!.to(v, k / o.cols, j / o.rows)), i * 3); return r; }) };
  return { kind: 'skin', name, pic, cols: o.cols, rows: o.rows, rest, bone, share, morph, keys, show: o.show };
}

/** The points of a part at this moment on the screen (x, y pairs), and how much of each shows. */
export interface Laid { xy: Float32Array; a: Float32Array; /** `other`'s share at each point. */ b?: Float32Array }
export const laid = (p: Part): Laid => { const n = (p.cols + 1) * (p.rows + 1); return { xy: new Float32Array(n * 2), a: new Float32Array(n).fill(1), b: p.kind === 'strip' && p.other ? new Float32Array(n) : undefined }; };
const mix = (a: number, b: number, t: number) => a + (b - a) * t;
const soft = (t: number) => { const u = t < 0 ? 0 : t > 1 ? 1 : t; return u * u * (3 - 2 * u); };

/** `rests`: where each bone's joint is as made. `c`, `s`: the view. */
export function lay(p: Part, M: Moved, rests: V3[], c: number, s: number, out: Laid) {
  if (p.kind === 'skin') return laySkin(p, M, rests, c, s, out);
  const L = M.lines[p.line], q = L.map((v): [number, number] => [v[0] * c + v[2] * s, v[1]]), [bx, by, bw, bh] = p.pic.box, C: [number, number] = [0, 0], D: [number, number] = [0, 0];
  for (let k = 0; k <= p.cols; k++) {
    const u = bx + (bw * k) / p.cols; along(q, p.at, u - 0.75, p.round, C); along(q, p.at, u + 0.75, p.round, D);
    const l = Math.hypot(D[0] - C[0], D[1] - C[1]) || 1, tx = (D[0] - C[0]) / l, ty = (D[1] - C[1]) / l, x = (C[0] + D[0]) / 2, y = (C[1] + D[1]) / 2;
    // (lit from the upper left: which of its sides is away from it)
    const dark = soft(0.5 - (-ty * 0.6 + tx * 0.8) * 1.5);
    for (let j = 0; j <= p.rows; j++) {
      const w = by + (bh * j) / p.rows, i = j * (p.cols + 1) + k, X = x - ty * w + (p.shade?.by[0] ?? 0), Y = y + tx * w + (p.shade?.by[1] ?? 0);
      out.xy[i * 2] = X; out.xy[i * 2 + 1] = Y; if (out.b) out.b[i] = dark; if (p.shade) out.a[i] = p.shade.op * p.shade.on(X, Y);
    }
  }
}
/** A place `u` along the line of joints. */
function along(q: [number, number][], at: number[], u: number, r: number, o: [number, number]) {
  const n = q.length; let i = 0; while (i < n - 2 && u > at[i + 1]) i++;
  const k = (u - at[i]) / (at[i + 1] - at[i]), a = q[i], b = q[i + 1];
  if (!r) {
    // (past its ends it goes on as it was going)
    const p = i ? q[i - 1] : [2 * a[0] - b[0], 2 * a[1] - b[1]], d = i < n - 2 ? q[i + 2] : [2 * b[0] - a[0], 2 * b[1] - a[1]], K = Math.max(0, Math.min(1, k)), X = k - K;
    for (let j = 0; j < 2; j++) {
      const m1 = (b[j] - p[j]) / 2, m2 = (d[j] - a[j]) / 2, K2 = K * K, K3 = K2 * K;
      o[j] = (2 * K3 - 3 * K2 + 1) * a[j] + (K3 - 2 * K2 + K) * m1 + (3 * K2 - 2 * K3) * b[j] + (K3 - K2) * m2 + X * (X < 0 ? m1 : m2);
    }
    return;
  }
  const next = k > 1 - r && i < n - 2, prev = k < r && i > 0;
  if (!next && !prev) { o[0] = mix(a[0], b[0], k); o[1] = mix(a[1], b[1], k); return; }
  const A = next ? a : q[i - 1], J = next ? b : a, B = next ? q[i + 2] : b, t = next ? (k - 1 + r) / r / 2 : 0.5 + k / r / 2;
  for (let j = 0; j < 2; j++) { const x = mix(J[j], A[j], r), y = mix(J[j], B[j], r); o[j] = (1 - t) * (1 - t) * x + 2 * t * (1 - t) * J[j] + t * t * y; }
}
let T = new Float64Array(0);
function laySkin(p: Skin, M: Moved, rests: V3[], c: number, s: number, out: Laid) {
  const n = out.a.length, B = M.bones.length; if (T.length < B * 8) T = new Float64Array(B * 8);
  // (each bone as it is seen: two rows of its turn, and where it puts the origin)
  for (let b = 0; b < B; b++) { const m = M.bones[b], r = rests[b]; for (let j = 0; j < 3; j++) { T[b * 8 + j] = m[j] * c + m[6 + j] * s; T[b * 8 + 4 + j] = m[3 + j]; } for (const k of [0, 4]) T[b * 8 + k + 3] = (k ? m[10] : m[9] * c + m[11] * s) - T[b * 8 + k] * r[0] - T[b * 8 + k + 1] * r[1] - T[b * 8 + k + 2] * r[2]; }
  let R = p.rest, R2 = R, h = 0;
  if (p.keys) { const v = M.p[p.keys.by] ?? 0, A = p.keys.at; let i = 0; while (i < A.length - 2 && v > A[i + 1]) i++; h = Math.max(0, Math.min(1, (v - A[i]) / (A[i + 1] - A[i]))); R = p.keys.rest[i]; R2 = p.keys.rest[i + 1]; }
  for (let i = 0; i < n; i++) {
    const o = i * 3; let x = R[o], y = R[o + 1], z = R[o + 2], X = 0, Y = 0;
    if (h) { x += (R2[o] - x) * h; y += (R2[o + 1] - y) * h; z += (R2[o + 2] - z) * h; }
    if (p.morph) for (const m of p.morph) { const v = M.p[m.by] ?? 0; if (v) { x += m.d[o] * v; y += m.d[o + 1] * v; z += m.d[o + 2] * v; } }
    for (let k = 0; k < 3; k++) { const w = p.share[o + k]; if (!w) break; const b = p.bone[o + k] * 8; X += w * (T[b] * x + T[b + 1] * y + T[b + 2] * z + T[b + 3]); Y += w * (T[b + 4] * x + T[b + 5] * y + T[b + 6] * z + T[b + 7]); }
    out.xy[i * 2] = X; out.xy[i * 2 + 1] = Y;
  }
}
