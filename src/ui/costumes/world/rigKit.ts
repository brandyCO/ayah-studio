// What the seven world outfits share to stand on bones (the camel's way, rig/: each piece drawn once, its points held by
// bones, only the points move): a piece cut from its drawing with the box it really fills, a hold along a hanging chain,
// turns and places in the picture's own plane, and how a beat feels on a single number.
import type { P2 } from '../../costume3d';
import { mat, type Mat, type V3 } from '../../rig/skeleton';
import type { Pic, Weights } from '../../rig/mesh';

const S = 1.2, X0 = -230, Y0 = -200, BW = 460, BH = 450, PAD = 2;
let sheet: CanvasRenderingContext2D | undefined;
/** A drawing with the box it really fills (figure units). */
export async function inked(svg: string): Promise<Pic | null> {
  if (!svg) return null;
  const W = BW * S, H = BH * S, im = new Image(); im.src = `data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="${X0} ${Y0} ${BW} ${BH}" width="${W}" height="${H}">${svg}</svg>`)}`; await im.decode();
  if (!sheet) { const cv = document.createElement('canvas'); cv.width = W; cv.height = H; sheet = cv.getContext('2d', { willReadFrequently: true })!; }
  sheet.clearRect(0, 0, W, H); sheet.drawImage(im, 0, 0);
  const a = new Uint32Array(sheet.getImageData(0, 0, W, H).data.buffer); let x0 = W, y0 = H, x1 = -1, y1 = 0;
  for (let i = 0; i < a.length; i++) if (a[i] >>> 26) { const x = i % W, y = (i / W) | 0; if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; y1 = y; }
  return x1 < 0 ? null : { svg, box: [x0 / S + X0 - PAD, y0 / S + Y0 - PAD, (x1 + 1 - x0) / S + PAD * 2, (y1 + 1 - y0) / S + PAD * 2] };
}

export const soft = (t: number) => { const u = Math.max(0, Math.min(1, t)); return u * u * (3 - 2 * u); };
export const mix = (a: number, b: number, t: number) => a + (b - a) * t;
const D = Math.PI / 180;
/** A turn in the picture's plane (degrees, clockwise on the screen), scaled across and down. */
export const rot = (deg: number, kx = 1, ky = 1): number[] => { const c = Math.cos(deg * D), s = Math.sin(deg * D); return [c * kx, -s * ky, 0, s * kx, c * ky, 0, 0, 0, 1]; };
/** A bone: its turn, and where its joint (made at `rest`) now is. */
export const bone = (R: number[], at: V3): Mat => mat(R, at);
/** Where a point made at `p` goes with a bone made at `rest`. */
export const carry = (M: Mat, rest: V3, p: V3): V3 => { const d = [p[0] - rest[0], p[1] - rest[1], p[2] - rest[2]]; return [M[9] + M[0] * d[0] + M[1] * d[1] + M[2] * d[2], M[10] + M[3] * d[0] + M[4] * d[1] + M[5] * d[2], M[11] + M[6] * d[0] + M[7] * d[1] + M[8] * d[2]]; };
export const mul3 = (A: ArrayLike<number>, B: ArrayLike<number>) => { const o = new Array<number>(9); for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) o[i * 3 + j] = A[i * 3] * B[j] + A[i * 3 + 1] * B[3 + j] + A[i * 3 + 2] * B[6 + j]; return o; };

/** What a point is held by along a chain drawn through `pts` (its links named `k.0`, `k.1` …): the three links round it,
 *  their shares running over into each other, so a bend stays one smooth line. `from`: the share of the bone the chain
 *  hangs from near its root. */
export function chainHold(k: string, pts: P2[], p: V3, root?: string): Weights {
  const n = pts.length - 1; let best = 0, far = Infinity;
  for (let i = 0; i < n; i++) { const [ax, ay] = pts[i], [bx, by] = pts[i + 1], dx = bx - ax, dy = by - ay, t = Math.max(0, Math.min(1, ((p[0] - ax) * dx + (p[1] - ay) * dy) / (dx * dx + dy * dy || 1))), q = Math.hypot(ax + dx * t - p[0], ay + dy * t - p[1]); if (q < far) { far = q; best = i + t; } }
  const j = Math.max(0, Math.min(n - 1, Math.floor(best))), d = best - 0.5 - j, W: Record<string, number> = {};
  for (const [i, w] of [[j - 1, (0.5 - d) ** 2 / 2], [j, 0.75 - d * d], [j + 1, (0.5 + d) ** 2 / 2]] as [number, number][]) { const q = Math.max(0, Math.min(n - 1, i)); W[`${k}.${q}`] = (W[`${k}.${q}`] ?? 0) + w; }
  const out = Object.entries(W) as Weights;
  if (root) { const r = 1 - soft((best - 0.25) / 1.1); return [...out.map(([b, w]): [string, number] => [b, w * (1 - r)]), [root, r]]; }
  return out;
}
/** A quick shiver: a sum of a few fast waves, the same every time it is played. */
export const shiver = (t: number) => Math.sin(t * 2 * Math.PI * 17.3) * 0.6 + Math.sin(t * 2 * Math.PI * 23.1 + 1.3) * 0.4;
/** A bump of one beat: 0 → 1 → 0 between `a` and `a + len`, soft at both ends. */
export const bump = (t: number, a: number, len: number) => { const u = (t - a) / len; return u <= 0 || u >= 1 ? 0 : Math.sin(Math.PI * u) ** 2; };
