// What a costume is made of. Every material takes the same light (from the top left, in front) but shows it in its own way:
// a short coat shines in one broad band, long fur's shade ends in hairs, wool swallows the light and ends in curls, leather
// has one hard white streak, metal turns from bright to dark and back. So two cloths of one colour can be told apart.
//
//   const t = turned(TORSO, v);                       where the light ends on a round body, where it is brightest
//   mass([d], tone, { ...lit(t, 'coat', tone), cast: […], over: … })
import { Egg, Lathe, View, curve, fill, leaf, line, mass, poly, rope, soften, type P2, type P3, type Tone } from '../../costume3d';
import type { Strip } from '../../rig/mesh';
import { armhole, type Art, type Kit } from './build';
import { mix, soft } from './frame';

export type Stuff = 'coat' | 'fur' | 'wool' | 'knit' | 'cloth' | 'silk' | 'leather' | 'metal' | 'wood' | 'peel' | 'horn';
/** The light: from the top left, in front of the picture (x right, y down, z towards us). */
const LIGHT: P3 = [-0.52, -0.55, 0.65];
/** A round thing under the light. `dark`: all of it that is in the shade; `end`: the line where that begins; `top`: the line where it is brightest. */
export interface Turned { dark: string; end: P2[]; top: P2[]; mid: P2; size: number }

/** Any surface seen from in front: row `i` of `n`, `u` degrees across it (-90 its left edge, 90 its right one). `egg`: the middle of a closed one: its last rows lie
 *  inside its outline when it is tipped, so what is all in the shade there runs on outwards. */
function shaded(n: number, at: (i: number, u: number) => P3, least: number, spill: number, egg?: P2): Turned {
  const end: P2[] = [], top: P2[] = [], out: P2[] = [], all: P2[] = [];
  const light = (i: number, u: number) => {
    const h = 0.25, p = at(Math.max(0, i - h), u), q = at(Math.min(n, i + h), u), r = at(i, u - 1), s = at(i, u + 1), a = [s[0] - r[0], s[1] - r[1], s[2] - r[2]], b = [q[0] - p[0], q[1] - p[1], q[2] - p[2]];
    let m = [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]; const l = Math.hypot(m[0], m[1], m[2]) || 1; if (m[2] < 0) m = m.map((x) => -x);
    return (m[0] * LIGHT[0] + m[1] * LIGHT[1] + m[2] * LIGHT[2]) / l;
  };
  for (let i = 0; i <= n; i++) {
    let last = -90, best = -2, bu = 0; const L: number[] = []; for (let u = -88; u <= 88; u += 4) { const x = light(i, u); L.push(x); if (x > best) { best = x; bu = u; } }
    // (from the right: the shade is all that hangs together with the far edge)
    for (let j = L.length - 1; j >= 0; j--) if (L[j] >= least) { last = j === L.length - 1 ? 90 : -88 + 4 * j + (4 * (L[j] - least)) / (L[j] - L[j + 1]); break; }
    const j = (bu + 88) / 4, [a, b, c] = [L[j - 1], L[j], L[j + 1]], more = j > 0 && j < L.length - 1 && a + c < 2 * b ? (2 * (a - c)) / (a - 2 * b + c) : 0; // (between the places looked at)
    const p = at(i, last), e = at(i, 90), t = at(i, Math.max(-62, Math.min(62, bu + more))), w = at(i, -90); const off = (q: P3, by: number): P2 => { const x = q[0] - egg![0], y = q[1] - egg![1], l = Math.hypot(x, y) || 1; return [q[0] + (by * x) / l, q[1] + (by * y) / l]; }; end.push(last <= -90 ? egg ? off(w, 34) : [w[0] - 30, w[1]] : last >= 90 ? [e[0] + 8, e[1]] : [p[0], p[1]]); out.push(egg && last < 90 ? off(e, spill) : [e[0] + spill, e[1]]); top.push([t[0], t[1]]); all.push([w[0], w[1]], [e[0], e[1]]);
  }
  const E = soften(end, 3), o0 = out[0], o1 = out[n], xs = all.map((p) => p[0]), ys = all.map((p) => p[1]), wide = Math.max(...xs) - Math.min(...xs);
  // (it runs on past the first and the last row: what is drawn there is cut by the outline)
  const d = `M${[[E[0][0], E[0][1] - 30], ...E, [E[E.length - 1][0], E[E.length - 1][1] + 40], [o1[0], o1[1] + 40], ...out.slice().reverse(), [o0[0], o0[1] - 30]].map((p) => `${p[0].toFixed(1)},${p[1].toFixed(1)}`).join('L')}Z`, k = Math.round(n * 0.35), calm = top.map((_, i): P2 => { let x = 0, y = 0, m = 0; for (let j = Math.max(0, i - 3); j <= Math.min(n, i + 3); j++) { x += top[j][0]; y += top[j][1]; m++; } return [x / m, y / m]; });
  return { dark: d, end: E, top: soften(calm, 3), mid: calm[k], size: Math.max(wide, Math.max(...ys) - Math.min(...ys)) };
}
/** Where the light ends on a body, a round thing, a limb. `least`: how much light still counts as lit (higher: more shade); `spill`: how far its shade runs on past its far edge (0 for a part of something larger). */
export function turned(o: Lathe | Egg | { pts: P3[]; w: number[] }, v: View, least = 0.3, o2: { from?: number; to?: number; spill?: number } = {}): Turned {
  const { from, to, spill = 60 } = o2;
  if (o instanceof Lathe) { const y0 = from ?? o.rows[0].y, y1 = to ?? o.rows[o.rows.length - 1].y, n = 22; return shaded(n, (i, u) => { const y = y0 + ((y1 - y0) * i) / n, r = o.at(y), e = Math.atan2(r.a * v.c, r.b * v.s) * 180 / Math.PI - 90, p = o.pt(e + u, y), q = v.at(p); return [q[0], q[1], v.z(p)]; }, least, spill); }
  if (o instanceof Egg) { const n = 20; return shaded(n, (i, u) => { const a = ((i / n) * 172 - 86) * Math.PI / 180, b = u * Math.PI / 180, x = Math.cos(a) * Math.sin(b), z = Math.cos(a) * Math.cos(b), p = o.pt([x * v.c - z * v.s, Math.sin(a), x * v.s + z * v.c]), q = v.at(p); return [q[0], q[1], v.z(p)]; }, least, spill, v.at(o.o)); }
  const P = o.pts.map((p): P3 => [...v.at(p), v.z(p)] as P3), m = P.length - 1, n = 22, at = (t: number): [P3, number] => { const x = Math.max(0, Math.min(m - 1e-6, t * m)), j = Math.floor(x), f = x - j, cr = (g: (q: number) => number) => { const [p, q, r, s] = [j - 1, j, j + 1, j + 2].map((k) => g(Math.max(0, Math.min(m, k)))); return 0.5 * (2 * q + (r - p) * f + (2 * p - 5 * q + 4 * r - s) * f * f + (3 * q - p - 3 * r + s) * f * f * f); }; return [[0, 1, 2].map((a) => cr((k) => P[k][a])) as P3, cr((k) => o.w[k])]; };
  return shaded(n, (i, u) => { const t = i / n, [c, w] = at(t), [a] = at(Math.max(0, t - 0.02)), [b] = at(Math.min(1, t + 0.02)), l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, x = -(b[1] - a[1]) / l, y = (b[0] - a[0]) / l, side = x > 0 ? 1 : -1, r = u * Math.PI / 180; return [c[0] + side * x * w * Math.sin(r), c[1] + side * y * w * Math.sin(r), c[2] + w * Math.cos(r)]; }, least, spill);
}

const seed = (i: number) => { const x = Math.sin(i * 127.1 + 11.7) * 43758.5453; return x - Math.floor(x); };
const along = (L: P2[], gap: number, f: (p: P2, dir: P2, i: number) => void) => { let left = gap * 0.6, i = 0; for (let j = 1; j < L.length; j++) { const [a, b] = [L[j - 1], L[j]], l = Math.hypot(b[0] - a[0], b[1] - a[1]); let s = left; for (; s < l; s += gap) f([a[0] + ((b[0] - a[0]) * s) / l, a[1] + ((b[1] - a[1]) * s) / l], [(b[0] - a[0]) / l, (b[1] - a[1]) / l], i++); left = s - l; } };
/** Part of a line, its two ends as shares of it. */
const cutOf = (L: P2[], a: number, b: number) => L.slice(Math.round((L.length - 1) * a), Math.round((L.length - 1) * b) + 1);
const move = (L: P2[], x: number, y: number) => L.map(([a, b]): P2 => [a + x, b + y]);
/** Short hairs lying one way (`dir`: where they point), each thick at its root and out to nothing. */
export const hairs = (L: P2[], gap: number, len: number, dir: P2, w = 2) => { let d = ''; along(L, gap, ([x, y], _, i) => { const k = len * (0.65 + 0.7 * seed(i)), q = (seed(i + 50) - 0.5) * 0.5, a = Math.atan2(dir[1], dir[0]) + q, b = a + 0.5; d += leaf(soften([[x, y], [x + Math.cos(a) * k * 0.55, y + Math.sin(a) * k * 0.55], [x + Math.cos(b) * k, y + Math.sin(b) * k]], 5), w * (0.8 + 0.5 * seed(i + 9))); }); return d; };
/** Curls along a line: wool's edge. */
export const curls = (L: P2[], gap: number, r: number) => { let d = ''; along(L, gap, ([x, y], _, i) => { const q = r * (0.8 + 0.45 * seed(i)); d += `M${(x - q).toFixed(1)},${y.toFixed(1)}A${q.toFixed(1)},${q.toFixed(1)} 0 1 0 ${(x + q).toFixed(1)},${y.toFixed(1)}A${q.toFixed(1)},${q.toFixed(1)} 0 1 0 ${(x - q).toFixed(1)},${y.toFixed(1)}Z`; }); return d; };
/** Folds: strokes that begin thick where the cloth is held and run out to nothing. */
export const folds = (S: P2[][], c: string, w = 3) => S.map((q) => fill(leaf(soften(q, 8), w), c)).join('');
/** A seam sewn by hand: short even stitches. */
export const stitches = (d: string, c: string, w = 1.5) => (d ? `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-dasharray="4.2 3.6"/>` : '');

type Lit = { dark: string[]; glow: [number, number, number]; shine: string; marks: string };
/** How `kind` takes that light, for `mass`. `k`: how strongly it shines; `size`: how big its hairs or curls are; `lie`: which way hair lies. */
export function lit(t: Turned, kind: Stuff, tone: Tone, o: { k?: number; size?: number; lie?: P2 } = {}): Lit {
  const { end, top } = t, k = o.k ?? 1, z = o.size ?? 1, S = t.size, hi = tone.hi ?? tone.c, W = '#FFFFFF', glow: Lit['glow'] = [t.mid[0], t.mid[1], S * 0.5], inside = (L: P2[]) => L.filter((p) => p[0] > t.mid[0] - S && p[0] < t.mid[0] + S);
  const band = (a: number, b: number, w: number, c: string, op: number, x = 0, y = 0) => fill(leaf(soften(move(cutOf(top, a, b), x, y), 4), w, true), c, ` fill-opacity="${op}"`), E = inside(cutOf(end, 0.04, 0.96));
  switch (kind) {
    // one broad silky band, a brighter one in it
    case 'coat': return { dark: [t.dark], glow, shine: band(0.08, 0.72, S * 0.12, hi, 0.55 * k) + band(0.16, 0.5, S * 0.045, '#FFEBD6', 0.7 * k, -S * 0.012), marks: '' };
    // the same light on longer hair: its shade ends in tufts that lie with it
    case 'fur': return { dark: [t.dark, hairs(E, 9 * z, 11 * z, o.lie ?? [-0.55, 0.85], 3.4 * z)], glow, shine: band(0.06, 0.78, S * 0.13, hi, 0.5 * k) + band(0.16, 0.6, S * 0.055, '#FFE3C8', 0.55 * k, -S * 0.012), marks: '' };
    // it swallows the light: no streak, only curls at the end of the shade and a few in the light
    case 'wool': return { dark: [t.dark, curls(E, 8.5 * z, 5.6 * z)], glow, shine: fill(curls(move(cutOf(top, 0.12, 0.8), -S * 0.03, 0), 15 * z, 4.6 * z), hi, ` fill-opacity="${0.75 * k}"`), marks: '' };
    case 'knit': case 'cloth': return { dark: [t.dark], glow: [glow[0], glow[1], S * 0.62], shine: '', marks: '' };
    // two streaks with a sharp edge, one of them in the shade's half
    case 'silk': return { dark: [t.dark], glow, shine: band(0.05, 0.9, S * 0.1, W, 0.5 * k) + band(0.12, 0.7, S * 0.035, W, 0.6 * k, S * 0.09), marks: fill(leaf(soften(move(cutOf(end, 0.25, 0.85), S * 0.1, 0), 4), S * 0.035, true), hi, ' fill-opacity=".55"') };
    case 'leather': return { dark: [t.dark], glow: [glow[0], glow[1], S * 0.34], shine: band(0.14, 0.62, S * 0.05, W, 0.72 * k) + band(0.66, 0.78, S * 0.036, W, 0.6 * k), marks: '' };
    case 'metal': return { dark: [t.dark], glow, shine: band(0.08, 0.92, S * 0.17, W, 0.85 * k), marks: fill(leaf(soften(move(cutOf(end, 0.12, 0.9), S * 0.14, 0), 4), S * 0.08, true), hi, ' fill-opacity=".9"') };
    case 'horn': return { dark: [t.dark], glow, shine: band(0.1, 0.8, S * 0.09, W, 0.55 * k), marks: '' };
    case 'wood': return { dark: [t.dark], glow: [glow[0], glow[1], S * 0.5], shine: '', marks: '' };
    // fruit skin: one round light and a soft one under it
    case 'peel': { const [x, y] = top[Math.round((top.length - 1) * 0.28)]; return { dark: [t.dark], glow: [x, y, S * 0.5], shine: `<ellipse cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" rx="${(S * 0.085).toFixed(1)}" ry="${(S * 0.05).toFixed(1)}" transform="rotate(-32 ${x.toFixed(1)} ${y.toFixed(1)})" fill="#fff" fill-opacity="${0.85 * k}"/>` + `<circle cx="${(x - S * 0.085).toFixed(1)}" cy="${(y + S * 0.085).toFixed(1)}" r="${(S * 0.018).toFixed(1)}" fill="#fff" fill-opacity="${0.8 * k}"/>`, marks: '' }; }
  }
}
/** A lock of hair as one ribbon: it lies along `P`, `W` its half width at each place; its lower side in the shade, a pale band on the upper one, a few drawn lines
 *  that run with it. */
export function strandArt(P: P2[], W: number[], tone: Tone, o: { lines?: number; cast?: (string | undefined)[]; gloss?: [number, number]; side?: 1 | -1 } = {}): string {
  const m = P.length - 1, N = P.map((_, i): P2 => { const a = P[Math.max(0, i - 1)], b = P[Math.min(m, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, x = -(b[1] - a[1]) / l, y = (b[0] - a[0]) / l, away = x * LIGHT[0] + y * LIGHT[1] < 0 ? 1 : -1; return [x * (o.side ?? away), y * (o.side ?? away)]; });
  // (where the lock turns over, its shade changes sides softly, not in one step)
  const S = N.map((n, i) => { let x = 0, y = 0; for (let j = Math.max(0, i - 4); j <= Math.min(m, i + 4); j++) { const f = N[j][0] * n[0] + N[j][1] * n[1] < 0 ? -1 : 1; x += N[j][0] * (f < 0 ? 0.4 : 1); y += N[j][1] * (f < 0 ? 0.4 : 1); } const l = Math.hypot(x, y) || 1; return [x / l, y / l] as P2; });
  const on = (i: number, k: number, e = 0): P2 => [P[i][0] + S[i][0] * (W[i] * k + e), P[i][1] + S[i][1] * (W[i] * k + e)], at = (a: number, b: number, k: (t: number) => number) => { const L: P2[] = []; for (let i = Math.round(m * a); i <= Math.round(m * b); i++) L.push(on(i, k((i / m - a) / (b - a)))); return L; };
  const under = poly([...P.map((_, i) => on(i, 0.62 - 0.46 * Math.sin(Math.PI * Math.min(1, (i / m) * 1.15)))), ...P.map((_, i) => on(i, 1, 6)).reverse()]), n = o.lines ?? 2, [g0, g1] = o.gloss ?? [0.22, 0.6];
  let marks = ''; for (let j = 0; j < n; j++) { const k = n > 1 ? -0.42 + (0.8 * j) / (n - 1) : 0.05, a = 0.06 + 0.13 * j, b = 0.8 - 0.12 * ((j * 2) % 3); marks += fill(leaf(at(a, b, (t) => k * (1 - 0.5 * t)), 1.9), tone.ink ?? tone.sh, tone.ink ? ' fill-opacity=".8"' : ' fill-opacity=".5"'); }
  return mass([rope(P, W)], tone, { dark: [under], cast: o.cast, shine: fill(leaf(at(g0, g1, () => -0.5), Math.max(...W) * 0.5, true), '#FFFFFF', ' fill-opacity=".8"'), marks, hi: 1.6 });
}
/** The loose end of a scarf along `P`, half as wide as `w` at its start and at its end: folds, a stripe between two threads, a fringe. */
export function scarfEnd(P: P2[], w: [number, number], tone: Tone, stripe: string, thread: Tone): string {
  const Q = soften(P, 8), N = Q.length - 1, dir = (i: number): P2 => { const a = Q[Math.max(0, i - 2)], b = Q[Math.min(N, i + 2)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [(b[0] - a[0]) / l, (b[1] - a[1]) / l]; }, at = (i: number, e: number): P2 => { const [ux, uy] = dir(i), k = mix(w[0], w[1], soft((i / N) * 1.2)) ; return [Q[i][0] - uy * k * e, Q[i][1] + ux * k * e]; };
  const rim = (e: number, a = 0, b = N) => Array.from({ length: b - a + 1 }, (_, j) => at(a + j, e)), over = (i: number) => line(poly([at(i, -1.2), at(i, 0), at(i, 1.2)], false), stripe, 9) + [-6, 6].map((o) => { const [ux, uy] = dir(i), s = [-1.2, 0, 1.2].map((e): P2 => { const q = at(i, e); return [q[0] + ux * o, q[1] + uy * o]; }); return line(poly(s, false), thread.c, 2.6); }).join(''), ends = [-0.86, -0.43, 0, 0.43, 0.86].map((e) => { const q = at(N, e), [ux, uy] = dir(N); return poly([[q[0] - ux * 3, q[1] - uy * 3], [q[0] + ux * 10 - uy * e * 3, q[1] + uy * 10 + ux * e * 3]], false); }).join('');
  const fold = [-0.5, 0.12, 0.62].map((e, j) => leaf(rim(e, 2 + j * 3, N - 6 + j).filter((_, i) => i % 3 === 0), 5.6));
  return line(ends, thread.ink!, 6.4) + line(ends, thread.c, 4) + mass([poly([...rim(-1), ...rim(1).reverse()])], tone, { dx: -2, dy: -8, hi: 2, cast: fold, over: over(N - 5) });
}
/** The line round a sleeve: the same sleeve a little wider, all in that colour, laid right under it. */
export function inkArm(k: Kit, i: 0 | 1, w: [number, number, number], t: Tone, o: { name?: string; when?: Strip['when']; from?: number } = {}): (Strip | Art)[] {
  if (!t.ink || k.still) return []; const q = t.inkW ?? 1.3; return [k.arm(i, w.map((x) => x + q) as [number, number, number], { c: t.ink, sh: t.ink, op: 1, hi: t.ink }, { ...o, name: o.name ?? `ink${i}` })];
}
/** A sleeve that lies over the body it is part of (the near arm, with no waistcoat or strap over its top): the garment is drawn out
 *  from his neck over the shoulder, wherever that lifts to, and the sleeve is set into it with a seam. `under`: the side of the arm
 *  his armpit is on (1: below it when it points right, -1 when it points left); `from`: how far his neck is from that shoulder. */
export function openArm(k: Kit, i: 0 | 1, w: [number, number, number], t: Tone, under: 1 | -1, o: { band?: [number, number]; seam?: string; from?: number } = {}): (Strip | Art)[] {
  const ink = inkArm(k, i, w, t, { from: 0 }), q = t.inkW ?? 1.3, a = w[0], m = armhole(a, under).slice(0, 18); if (k.still) return [k.arm(i, w, t)];
  const F = k.F, A = F.arms[i][0], N = [mix(F.neck[0], A[0], 0.2), F.neck[1] + 5 * F.k], D = o.from ?? Math.hypot(A[0] - N[0], A[1] - N[1]) / F.k, up = (x: number) => -under * a * mix(0.42, 1, soft(x / D)), xs = Array.from({ length: 13 }, (_, n) => (n / 12) * (D + 12)), top = xs.map((x): P2 => [x, up(x)]);
  const yoke = `<path d="${poly([...top, [D + 12, under * a * 0.8], [D, under * a * 0.9], [D * 0.45, under * a * 0.3], [0, 0]])}" fill="${t.c}"/>` + fill(rope(top, top.map((_, n) => q * mix(0.5, 1, n / 12))), t.ink ?? t.sh);
  return [{ kind: 'strip', name: `yoke${i}`, pic: { svg: yoke, box: [-2, -a - 3, D + 16, a * 2 + 6] }, line: `yoke${i}`, at: [0, D, D + 60], round: 0.5, cols: 24, rows: 3 }, ...ink, k.arm(i, w, t, { band: o.band ?? [2.6, 13], grows: under }), k.onArm(i, fill(leaf(m, 2.6), o.seam ?? t.ink ?? t.sh), [-10, -a - 2, 22, a * 2 + 4], { name: `seam${i}` })];
}
/** A sleeve's end as an open edge: a drawn line round it, bowed towards us. `x`: how far along the arm (108: the wrist). */
export function cuffLine(k: Kit, i: 0 | 1, w: number, t: Tone, o: { name?: string; when?: Strip['when']; x?: number } = {}): (Strip | Art)[] {
  if (!t.ink || k.still) return []; const x = o.x ?? 107.4, L = soften([[x, -w - 0.4], [x + 2.6, 0], [x, w + 0.4]] as P2[], 10);
  return [k.onArm(i, fill(rope(L, L.map(() => (t.inkW ?? 1.3) * 0.62)), t.ink), [x - 4, -w - 3, 12, w * 2 + 6], { name: o.name ?? `end${i}`, when: o.when })];
}
/** What a bent sleeve does at the elbow: three folds from the inside of the bend, each thick where the cloth is pinched. `w`: half its width there; `side`: which side the inside of the bend is on. */
export function elbowFolds(k: Kit, i: 0 | 1, w: number, c: string, side: 1 | -1, o: { name?: string; when?: Strip['when'] } = {}): Strip | Art {
  const y = side * w, f = (x0: number, x1: number, d: number) => leaf(soften([[x0, y * 1.02], [(x0 + x1) / 2, y * (0.72 - d * 0.12)], [x1, y * (0.1 - d * 0.2)]], 7), 3.1);
  return k.onArm(i, fill(f(58, 48, 0.9), c) + fill(f(62, 70, 0.3), c), [30, -w * 1.1, 60, w * 2.2], { name: o.name ?? `fold${i}`, when: o.when });
}
export { line };
/** The soft uneven edge of fleece, wool or cloud round a drawn shape (straight pieces only, as `outline`, `patch` and `poly` give them): bumps about
 *  `size` long that stand `tall` high, no two alike, a crease between one and the next. */
export function fleece(d: string, size = 13, tall = 3.4, seed = 1): string {
  return d.split('M').filter(Boolean).map((part) => {
    const P = part.replace('Z', '').split('L').map((q) => q.split(',').map(Number) as P2), L = [0]; P.push(P[0]);
    for (let i = 1; i < P.length; i++) L.push(L[i - 1] + Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]));
    const all = L[L.length - 1], area = P.reduce((t, p, i) => (i ? t + P[i - 1][0] * p[1] - p[0] * P[i - 1][1] : 0), 0), out: P2[] = [], m = Math.max(3, Math.round(all / size));
    const at = (l: number): P2 => { const x = ((l % all) + all) % all; let i = 1; while (i < L.length - 1 && L[i] < x) i++; const u = (x - L[i - 1]) / (L[i] - L[i - 1] || 1); return [P[i - 1][0] + (P[i][0] - P[i - 1][0]) * u, P[i - 1][1] + (P[i][1] - P[i - 1][1]) * u]; };
    const any = (i: number) => { const x = Math.sin((i + seed) * 127.1) * 43758.5453; return x - Math.floor(x); }, cut = Array.from({ length: m + 1 }, (_, i) => ((i + (i % m ? (any(i) - 0.5) * 0.5 : 0)) / m) * all);
    for (let i = 0; i < m; i++) for (let j = 0; j < 9; j++) {
      const u = j / 9, l = cut[i] + (cut[i + 1] - cut[i]) * u, a = at(l - size * 0.6), b = at(l + size * 0.6), k = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, h = tall * (0.75 + 0.5 * any(i + 40)) * Math.sin(u * Math.PI) ** 0.62 * (area > 0 ? 1 : -1), p = at(l);
      out.push([p[0] + ((b[1] - a[1]) / k) * h, p[1] - ((b[0] - a[0]) / k) * h]);
    }
    return poly(out);
  }).join('');
}
/** One feather along a line from where it grows to its tip: broad and round-ended, its end in another colour, its shaft a fine line. */
export function feather(at: P2[], w: number, tone: Tone, tip: string, o: { dip?: number; cast?: (string | undefined)[]; dusk?: P3 } = {}): string {
  const P = soften(at, 12), m = P.length - 1, W = P.map((_, i) => { const t = i / m; return Math.max(0.4, w * (0.62 + 0.38 * Math.sin(Math.min(1, t * 1.7) * Math.PI / 2)) * (t > 0.62 ? (1 - ((t - 0.62) / 0.38) ** 1.9) ** 0.72 : 1)); }), n = Math.round(m * (1 - (o.dip ?? 0.36)));
  const [a, b] = [P[n - 1], P[n + 1]], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, x = (b[0] - a[0]) / l, y = (b[1] - a[1]) / l, q = w * 1.3, end = P[m], far: P2 = [end[0] + x * 6, end[1] + y * 6], c = P[n];
  const dipped = curve([[c[0] - y * q, c[1] + x * q], [c[0] + x * w * 0.7, c[1] + y * w * 0.7], [c[0] + y * q, c[1] - x * q], [far[0] + y * q, far[1] - x * q], [far[0] - y * q, far[1] + x * q]], true);
  return mass([rope(P, W)], tone, { dx: -w * 0.34, dy: -w * 0.24, cast: o.cast, dusk: o.dusk, hi: w * 0.16, over: fill(dipped, tip), marks: line(poly(P.slice(Math.round(m * 0.3), Math.round(m * 0.84)), false), tone.ink!, 1.1).replace('<path', '<path opacity=".55"') });
}
