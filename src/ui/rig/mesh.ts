// The drawing on the skeleton (Rive's idea, in our own player): a finished picture is made once, each of its pieces lies on
// a small grid whose points hold to one, two or three bones, and only those points move. Nothing is drawn again, nothing is
// clipped. A body's points know how deep they lie, so what is drawn on it slides round it when it turns.
//   Skin: a piece on a grid of points in space, bound to bones.
//   Strip: a piece drawn straight (an arm, a tail) laid along a line of joints; always as wide as it was drawn.
//   Form: a solid on the bones, its outline worked out from where it is now (./form).
import type { Mat, V3 } from './skeleton';
import { layForm, type Form } from './form';

/** A picture: its drawing and the box it fills, in the figure's units. */
export interface Pic { svg: string; box: [number, number, number, number] }
export type Weights = [bone: string, share: number][];
export interface Base { name: string; pic: Pic; cols: number; rows: number; /** A param that says how solid it is (0 gone .. 1): a glow, smoke, a puff of breath. */ fade?: string; /** Seen only while a param has this value (one face of several). */ when?: { by: string; is: number; and?: { by: string; is: number } }; /** Seen while he spins too (param `spin`: which drawing of all of him turned shows, -1 none). */ always?: boolean; /** Keeps its own colours where he is drawn in one flat colour (flat.ts): his shade on the floor. */ plain?: boolean }
export interface Skin extends Base {
  kind: 'skin'; rest: Float32Array; bone: Uint8Array; share: Float32Array;
  /** Added to its points, as made, times a param: a chest that fills, an iris that looks aside. */
  morph?: { by: string; d: Float32Array }[];
  /** Or its points at several values of a param (a lid). */
  keys?: { by: string; at: number[]; rest: Float32Array[] };
}
export interface Strip extends Base {
  kind: 'strip'; line: string; /** Where along the picture each joint lies, and a corner's roundness (0: a chain's soft curve). */ at: number[]; round: number;
  /** Added to its points, along the line and across it, times a param: fingers that curl. */ morph?: { by: string; d: Float32Array }[];
  /** The same piece lit from its other side: shown where it turns away from the light. */
  other?: Pic; /** Its half width at each column, for a picture of six even rows (nothing, its light edge, itself, itself, its shade, nothing); `band`: how wide
   *  the light and the shade are laid. Where it turns from one side of the light to the other they run out to nothing, as a brush would. */ wide?: Float32Array; band?: [number, number]; /** Laid as a shade on what is under it: moved `by`, seen only between `x`'s first two and gone softly over its third, below `y`, and past `u` along
   *  the line (each: where, over how far). */ shade?: { /** A param: how much of it there is. */ on?: string; by: [number, number]; op: number; /** Its colour (0..1 each): only the picture's shape counts. */ tint: [number, number, number]; x: [number, number, number]; y: [number, number]; u: [number, number] };
}
export type Part = Skin | Strip | Form;
export type Params = Record<string, number>;
/** What moves a drawing: its bones' places, the lines its strips lie on, and its params. */
export interface Moved { bones: Mat[]; lines: Record<string, V3[]>; p: Params; /** Its forms need every bone's depth too: kept as a line of its own, `z` (4 numbers a bone: its turn's third row x 64, and where it puts the origin). */ deep?: boolean }

/** A grid over a picture's box, bound: `deep` gives each point its depth towards the viewer, `hold` its bones. */
export function skin(name: string, pic: Pic, bones: string[], view: { c: number; s: number }, o: { cols: number; rows: number; deep: (x: number, y: number) => number; hold: (p: V3) => Weights; morph?: { by: string; d: (p: V3, x: number, y: number) => V3 }[]; keys?: { by: string; at: number[]; to: (k: number, i: number, j: number) => [number, number] }; when?: Base['when'] }): Skin {
  const n = (o.cols + 1) * (o.rows + 1), rest = new Float32Array(n * 3), bone = new Uint8Array(n * 3), share = new Float32Array(n * 3), [bx, by, bw, bh] = pic.box, morph = o.morph?.map((q) => ({ by: q.by, d: new Float32Array(n * 3) }));
  const space = (x: number, y: number): V3 => { const z = o.deep(x, y); return [x * view.c - z * view.s, y, x * view.s + z * view.c]; };
  for (let j = 0, i = 0; j <= o.rows; j++) for (let k = 0; k <= o.cols; k++, i++) {
    const x = bx + (bw * k) / o.cols, y = by + (bh * j) / o.rows, p = space(x, y), h = o.hold(p).filter((q) => q[1] > 0.004).sort((a, b) => b[1] - a[1]).slice(0, 3), all = h.reduce((a, q) => a + q[1], 0);
    rest.set(p, i * 3); h.forEach(([b, w], q) => { const id = bones.indexOf(b); if (id < 0) throw new Error(`${name}: no bone ${b}`); bone[i * 3 + q] = id; share[i * 3 + q] = w / all; });
    o.morph?.forEach((q, m) => morph![m].d.set(q.d(p, x, y), i * 3));
  }
  const keys = o.keys && { by: o.keys.by, at: o.keys.at, rest: o.keys.at.map((v) => { const r = new Float32Array(n * 3); for (let j = 0, i = 0; j <= o.rows; j++) for (let k = 0; k <= o.cols; k++, i++) r.set(space(...o.keys!.to(v, k / o.cols, j / o.rows)), i * 3); return r; }) };
  return { kind: 'skin', name, pic, cols: o.cols, rows: o.rows, rest, bone, share, morph, keys, when: o.when };
}

/** What a strip's points can do of their own: `d` along and across it at a place of its picture, for each param. */
export const bends = (p: Pick<Strip, 'cols' | 'rows' | 'pic'>, o: Record<string, (x: number, y: number) => [number, number]>): NonNullable<Strip['morph']> => Object.entries(o).map(([by, f]) => {
  const d = new Float32Array((p.cols + 1) * (p.rows + 1) * 2), [bx, by0, bw, bh] = p.pic.box;
  for (let j = 0, i = 0; j <= p.rows; j++) for (let k = 0; k <= p.cols; k++, i++) d.set(f(bx + (bw * k) / p.cols, by0 + (bh * j) / p.rows), i * 2);
  return { by, d };
});

/** Is a part seen at this moment? While he spins, one whole drawing of him turned stands for all his parts. */
/** How solid a part is. */
export const solid = (p: Part, q: Params) => (p.fade ? Math.max(0, Math.min(1, q[p.fade] ?? 0)) : 1);
export const shows = (p: Part, q: Params) => solid(p, q) > 0.004 && (!p.when || (q[p.when.by] === p.when.is && (!p.when.and || q[p.when.and.by] === p.when.and.is))) && (p.always || p.when?.by === 'spin' || !(q.spin >= 0));
/** The points of a part at this moment on the screen (x, y pairs), and how much of each shows. */
export interface Laid { xy: Float32Array; a: Float32Array; /** `other`'s share at each point. */ b?: Float32Array; /** A form's points take their colour from another place of its picture every time. */ uv?: Float32Array }
export const laid = (p: Part): Laid => { const n = (p.cols + 1) * (p.rows + 1); return { xy: new Float32Array(n * 2), a: new Float32Array(n).fill(1), b: p.kind === 'strip' && p.other ? new Float32Array(n) : undefined, uv: p.kind === 'form' ? new Float32Array(n * 2) : undefined }; };
const mix = (a: number, b: number, t: number) => a + (b - a) * t;
const soft = (t: number) => { const u = t < 0 ? 0 : t > 1 ? 1 : t; return u * u * (3 - 2 * u); };

/** A moment as it is seen from the front, all a part needs: each bone as two rows of its turn and where it puts the origin
 *  (8 numbers), each line's joints (x, y pairs), the params. A film of these is all a phone plays (./film). */
export interface Seen { T: Float32Array; lines: Record<string, Float32Array>; p: Params }
/** `rests`: where each bone's joint is as made. `c`, `s`: the view. */
export function see(M: Moved, rests: V3[], c: number, s: number, o: Seen = { T: new Float32Array(M.bones.length * 8), lines: {}, p: M.p }): Seen {
  for (let b = 0; b < rests.length; b++) {
    const m = M.bones[b], r = rests[b], T = o.T, a = b * 8;
    for (let j = 0; j < 3; j++) { T[a + j] = m[j] * c + m[6 + j] * s; T[a + 4 + j] = m[3 + j]; }
    T[a + 3] = m[9] * c + m[11] * s - T[a] * r[0] - T[a + 1] * r[1] - T[a + 2] * r[2]; T[a + 7] = m[10] - T[a + 4] * r[0] - T[a + 5] * r[1] - T[a + 6] * r[2];
  }
  if (M.deep) { const Z = (o.lines.z ??= new Float32Array(rests.length * 4)); for (let b = 0; b < rests.length; b++) { const m = M.bones[b], r = rests[b], a = b * 4; let z = m[11] * c - m[9] * s; for (let j = 0; j < 3; j++) { const q = m[6 + j] * c - m[j] * s; Z[a + j] = q * 64; z -= q * r[j]; } Z[a + 3] = z; } }
  for (const k in M.lines) { const L = M.lines[k], q = (o.lines[k] ??= new Float32Array(L.length * 2)); for (let i = 0; i < L.length; i++) { q[i * 2] = L[i][0] * c + L[i][2] * s; q[i * 2 + 1] = L[i][1]; } }
  o.p = M.p; return o;
}
/** Where a part's points are at that moment. */
export function lay(p: Part, M: Seen, out: Laid) {
  if (p.kind === 'skin') return laySkin(p, M, out); if (p.kind === 'form') return layForm(p, M, out);
  Q = M.lines[p.line]; const n = Q.length / 2, [bx, by, bw, bh] = p.pic.box, m = p.cols + 1, du = bw / p.cols;
  // (its middle line, one place beyond each end, and which way it runs there)
  for (let k = -1; k <= m; k++) along(n, p.at, bx + du * k, p.round, (k + 1) * 2);
  for (let k = 0; k < m; k++) { const x = C[k * 2 + 4] - C[k * 2], y = C[k * 2 + 5] - C[k * 2 + 1], l = Math.hypot(x, y) || 1; D[k * 2] = x / l; D[k * 2 + 1] = y / l; }
  for (let k = 0; k < m; k++) {
    const u = bx + du * k, x = C[k * 2 + 2], y = C[k * 2 + 3], tx = D[k * 2], ty = D[k * 2 + 1], a = Math.max(0, k - 1) * 2, b = Math.min(m - 1, k + 1) * 2;
    // (inside a sharp bend the cloth is pressed together: a hair past its middle, so it closes)
    const turn = D[a] * D[b + 1] - D[a + 1] * D[b], run = Math.hypot(C[b + 2] - C[a + 2], C[b + 3] - C[a + 3]), far = (1.35 * run) / Math.max(1e-4, Math.abs(turn));
    // (lit from the upper left: which of its sides is away from it)
    const lit = -ty * 0.6 + tx * 0.8, H = p.wide?.[k] ?? 0, dark = soft(0.5 - lit * (H ? 12 : 1.5));
    if (p.wide) { const a = Math.max(0, k - 7) * 2, b = Math.min(m - 1, k + 7) * 2, fold = D[a] * D[b + 1] - D[a + 1] * D[b], q = soft((Math.abs(lit) - 0.05) / 0.4), s = p.band![1] * q * (fold * lit > 0 ? 1 - 0.9 * soft(Math.abs(fold) / 0.9) : 1),
      // (no light down in the fold of an elbow; the shade runs out into it like a crease)
      l = p.band![0] * q * (fold * lit < 0 ? 1 - soft(Math.abs(fold) / 0.5) : 1), up = lit > 0 ? l : s, low = lit > 0 ? s : l; V[0] = -H - 6; V[1] = -H; V[2] = Math.min(0, up - H); V[3] = 0; V[4] = Math.max(0, H - low); V[5] = H; V[6] = H + 6; }
    // (a sleeve that points at us throws no long shade)
    const flat = p.shade ? p.shade.op * (p.shade.on ? M.p[p.shade.on] ?? 0 : 1) * soft((run / ((du * (b - a)) / 2) - 0.3) / 0.35) : 0;
    for (let j = 0; j <= p.rows; j++) {
      const i = j * m + k; let w = p.wide ? V[j] : by + (bh * j) / p.rows, e = 0;
      if (p.morph) for (const q of p.morph) { const v = M.p[q.by] ?? 0; if (v) { e += q.d[i * 2] * v; w += q.d[i * 2 + 1] * v; } }
      if (turn > 0 ? w > far : w < -far) w = turn > 0 ? far : -far;
      const h = p.shade, X = x + tx * e - ty * w + (h ? h.by[0] : 0), Y = y + ty * e + tx * w + (h ? h.by[1] : 0);
      out.xy[i * 2] = X; out.xy[i * 2 + 1] = Y; if (out.b) out.b[i] = dark; if (h) out.a[i] = flat * soft((X - h.x[0]) / h.x[2]) * soft((h.x[1] - X) / h.x[2]) * soft((h.y[0] - Y) / h.y[1]) * soft((h.u[0] - u) / h.u[1]);
    }
  }
}
let Q: Float32Array = new Float32Array(0); const C = new Float64Array(256), D = new Float64Array(256), V = new Float64Array(7); // (a strip's joints, its middle line, its direction, its rows)
/** A place `u` along the line of joints, into `C` at `o`. */
function along(n: number, at: number[], u: number, r: number, o: number) {
  let i = 0; while (i < n - 2 && u > at[i + 1]) i++;
  const k = (u - at[i]) / (at[i + 1] - at[i]), a = i * 2, b = a + 2;
  if (!r) {
    // (past its ends it goes on as it was going)
    const K = Math.max(0, Math.min(1, k)), X = k - K, K2 = K * K, K3 = K2 * K, h0 = 2 * K3 - 3 * K2 + 1, h1 = K3 - 2 * K2 + K, h2 = 3 * K2 - 2 * K3, h3 = K3 - K2;
    for (let j = 0; j < 2; j++) {
      const A = Q[a + j], B = Q[b + j], m1 = (B - (i ? Q[a - 2 + j] : 2 * A - B)) / 2, m2 = ((i < n - 2 ? Q[b + 2 + j] : 2 * B - A) - A) / 2;
      C[o + j] = h0 * A + h1 * m1 + h2 * B + h3 * m2 + X * (X < 0 ? m1 : m2);
    }
    return;
  }
  const next = k > 1 - r && i < n - 2, prev = k < r && i > 0;
  if (!next && !prev) { C[o] = mix(Q[a], Q[b], k); C[o + 1] = mix(Q[a + 1], Q[b + 1], k); return; }
  const A = next ? a : a - 2, J = next ? b : a, B = next ? b + 2 : b, t = next ? (k - 1 + r) / r / 2 : 0.5 + k / r / 2;
  for (let j = 0; j < 2; j++) { const x = mix(Q[J + j], Q[A + j], r), y = mix(Q[J + j], Q[B + j], r); C[o + j] = (1 - t) * (1 - t) * x + 2 * t * (1 - t) * Q[J + j] + t * t * y; }
}
function laySkin(p: Skin, M: Seen, out: Laid) {
  const n = out.a.length, T = M.T;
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
