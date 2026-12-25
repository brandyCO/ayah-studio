// The moon pillow as cloth: a stuffed crescent that is never a clean curve. Each pose has its own shape of it (where it is,
// how it bends, where she presses it in), drawn in the world's own numbers: a soft centre line, a width that swells and
// sags unevenly, plump round tips, and a dent wherever something presses on it.
import { fill, inside, line } from '../../costume3d';

type P2 = [number, number];
/** A press into the cloth: where along it (0 at tip a, 1 at tip b), which side (1 the outer back, -1 the hollow), how deep, how wide. */
export interface Dent { t: number; side: 1 | -1; d: number; r?: number }
export interface PillowShape {
  /** Tip a, the bend's pull, tip b (a quadratic curve), and its width at the middle. */ a: P2; c: P2; b: P2; w: number;
  /** Soft uneven swells: along, side, how much. */ lumps?: [number, number, number][];
  dents?: Dent[];
  /** Where it lies on the floor, flattened there. */ floor?: number;
  /** A tip squeezed in a hand: along, how tight (0..1). */ pinch?: [number, number];
}
const C = { c: '#FFF1D2', light: '#FFFFFF', shade: '#E8B474', deep: '#C88A4C', ink: '#7A4A24', crater: '#FFFBEE' };

const bez = (s: PillowShape, t: number): P2 => [(1 - t) ** 2 * s.a[0] + 2 * (1 - t) * t * s.c[0] + t * t * s.b[0], (1 - t) ** 2 * s.a[1] + 2 * (1 - t) * t * s.c[1] + t * t * s.b[1]];
const gauss = (x: number, r: number) => Math.exp(-(x * x) / (2 * r * r));
/** The point at t, its normal pointing to the outer back (away from the hollow). */
function frame(s: PillowShape, t: number): { p: P2; n: P2 } {
  const p = bez(s, t), q = bez(s, Math.min(1, t + 0.004)), o = bez(s, Math.max(0, t - 0.004)), dx = q[0] - o[0], dy = q[1] - o[1], m = Math.hypot(dx, dy) || 1;
  let n: P2 = [-dy / m, dx / m];
  const mid: P2 = [(s.a[0] + s.b[0]) / 2, (s.a[1] + s.b[1]) / 2];
  // (the hollow faces the chord between the tips: the outer side points away from it)
  if ((s.c[0] - mid[0]) * n[0] + (s.c[1] - mid[1]) * n[1] < 0) n = [-n[0], -n[1]];
  return { p, n };
}
/** Half its thickness at t on one side. */
function half(s: PillowShape, t: number, side: 1 | -1): number {
  let h = (s.w / 2) * (0.62 + 0.38 * Math.pow(Math.sin(Math.PI * t), 0.5));
  for (const [u, sd, k] of s.lumps ?? []) if (sd === side) h += k * gauss(t - u, 0.07);
  for (const d of s.dents ?? []) if (d.side === side) h -= d.d * gauss(t - d.t, d.r ?? 0.05);
  if (s.pinch) h *= 1 - s.pinch[1] * gauss(t - s.pinch[0], 0.035);
  return Math.max(3, h);
}
/** Its outline: one side from a to b, the round tip at b, the other side back, the round tip at a. */
function outline(s: PillowShape, t0 = 0, t1 = 1): P2[] {
  const N = 90, side = (sd: 1 | -1) => Array.from({ length: N + 1 }, (_, i) => { const t = t0 + ((t1 - t0) * i) / N, { p, n } = frame(s, t), h = half(s, t, sd); return [p[0] + n[0] * h * sd, p[1] + n[1] * h * sd] as P2; });
  const cap = (t: number, from: 1 | -1): P2[] => {
    const { p, n } = frame(s, t), r = (half(s, t, 1) + half(s, t, -1)) / 2, off = (half(s, t, 1) - half(s, t, -1)) / 2, out = t === 0 ? -1 : 1, T: P2 = [-n[1], n[0]];
    // (T is along the curve one way or the other: point it away from the body at this tip)
    const q = bez(s, t === 0 ? 0.05 : 0.95), w = (p[0] - q[0]) * T[0] + (p[1] - q[1]) * T[1] > 0 ? 1 : -1, c: P2 = [p[0] + n[0] * off, p[1] + n[1] * off];
    void out;
    return Array.from({ length: 11 }, (_, k) => { const a = (Math.PI * (k + 1)) / 12, cs = Math.cos(a) * from, sn = Math.sin(a) * w; return [c[0] + n[0] * r * cs + T[0] * r * sn, c[1] + n[1] * r * cs + T[1] * r * sn] as P2; });
  };
  let pts = [...side(1), ...(t1 === 1 ? cap(1, 1) : []), ...side(-1).reverse(), ...(t0 === 0 ? cap(0, -1) : [])];
  if (s.floor !== undefined) pts = pts.map(([x, y]) => [x, y > s.floor! ? s.floor! + (y - s.floor!) * 0.12 : y] as P2);
  return pts;
}
/** A smooth closed path through points (Catmull-Rom). */
function smooth(P: P2[], close = true): string {
  const n = P.length, g = (i: number) => P[close ? (i + n) % n : Math.max(0, Math.min(n - 1, i))];
  let d = `M${P[0][0].toFixed(1)},${P[0][1].toFixed(1)}`;
  for (let i = 0; i < (close ? n : n - 1); i++) {
    const p0 = g(i - 1), p1 = g(i), p2 = g(i + 1), p3 = g(i + 2);
    d += `C${(p1[0] + (p2[0] - p0[0]) / 6).toFixed(1)},${(p1[1] + (p2[1] - p0[1]) / 6).toFixed(1)} ${(p2[0] - (p3[0] - p1[0]) / 6).toFixed(1)},${(p2[1] - (p3[1] - p1[1]) / 6).toFixed(1)} ${p2[0].toFixed(1)},${p2[1].toFixed(1)}`;
  }
  return d + (close ? 'Z' : '');
}
/** A line along it at a share of its thickness (1 the outer edge, -1 the hollow's edge). */
function along(s: PillowShape, k: number, t0: number, t1: number): string {
  const P = Array.from({ length: 41 }, (_, i) => { const t = t0 + ((t1 - t0) * i) / 40, { p, n } = frame(s, t), h = half(s, t, k > 0 ? 1 : -1); return [p[0] + n[0] * h * k, p[1] + n[1] * h * k] as P2; });
  return smooth(P, false);
}
/** The whole pillow, or only the part from t0 to t1 (drawn again over her, so the cloth closes round her). */
export function pillowSvg(s: PillowShape, part?: [number, number]): string {
  const D = smooth(outline(s)), w = s.w;
  const back = line(along(s, 0.5, 0.06, 0.94), C.light, w * 0.34, ' stroke-opacity=".85"');
  const hollow = line(along(s, -0.62, 0.04, 0.96), C.shade, w * 0.42, ' stroke-opacity=".55"');
  const rim = line(along(s, -0.92, 0.1, 0.9), C.deep, w * 0.1, ' stroke-opacity=".45"');
  const tips = [0, 1].map((t) => { const { p, n } = frame(s, t); return fill(`M${p[0] - n[0] * w * 0.1},${p[1] - n[1] * w * 0.1}m-${w * 0.16},0a${w * 0.16},${w * 0.12} 0 1 0 ${w * 0.32},0a${w * 0.16},${w * 0.12} 0 1 0 -${w * 0.32},0`, C.shade, ' fill-opacity=".35"'); }).join('');
  // (two round crater patches sewn on: what makes the cloth a moon)
  const crater = (t: number, k: number, r: number) => { const { p, n } = frame(s, t), h = half(s, t, k > 0 ? 1 : -1), x = p[0] + n[0] * h * k, y = p[1] + n[1] * h * k;
    return `<ellipse cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" rx="${r}" ry="${(r * 0.86).toFixed(1)}" fill="${C.crater}"/><path d="M${(x - r * 0.75).toFixed(1)},${(y + r * 0.3).toFixed(1)}Q${x.toFixed(1)},${(y + r * 1.05).toFixed(1)} ${(x + r * 0.75).toFixed(1)},${(y + r * 0.3).toFixed(1)}" stroke="${C.shade}" stroke-width="${(r * 0.32).toFixed(1)}" stroke-opacity=".7" fill="none" stroke-linecap="round"/>`; };
  const craters = crater(0.36, 0.3, w * 0.13) + crater(0.66, 0.05, w * 0.09);
  // (each dent: a soft shadow in the cloth and two short creases running out of it)
  const dents = (s.dents ?? []).map((d) => {
    const { p, n } = frame(s, d.t), h = half(s, d.t, d.side), x = p[0] + n[0] * h * d.side, y = p[1] + n[1] * h * d.side, tg: P2 = [n[1], -n[0]], r = d.d * 1.6 + 6;
    const cr = (k: number) => `M${(x - n[0] * d.side * 3 + tg[0] * k * r * 0.4).toFixed(1)},${(y - n[1] * d.side * 3 + tg[1] * k * r * 0.4).toFixed(1)}q${(-n[0] * d.side * r * 0.5).toFixed(1)},${(-n[1] * d.side * r * 0.5).toFixed(1)} ${(-n[0] * d.side * r * 0.9 + tg[0] * k * r * 0.7).toFixed(1)},${(-n[1] * d.side * r * 0.9 + tg[1] * k * r * 0.7).toFixed(1)}`;
    return `<ellipse cx="${(x - n[0] * d.side * r * 0.3).toFixed(1)}" cy="${(y - n[1] * d.side * r * 0.3).toFixed(1)}" rx="${(r * 1.1).toFixed(1)}" ry="${(r * 0.8).toFixed(1)}" fill="${C.shade}" fill-opacity=".45"/>`
      + line(cr(1), C.deep, 2.2, ' stroke-opacity=".7"') + line(cr(-1), C.deep, 2.2, ' stroke-opacity=".7"');
  }).join('');
  const pinch = s.pinch ? (() => { const { p, n } = frame(s, s.pinch![0]), tg: P2 = [n[1], -n[0]], h = s.w * 0.3; return [-1, 0, 1].map((k) => line(`M${(p[0] + n[0] * h * k * 0.6 - tg[0] * 4).toFixed(1)},${(p[1] + n[1] * h * k * 0.6 - tg[1] * 4).toFixed(1)}l${(tg[0] * 16 + n[0] * k * 3).toFixed(1)},${(tg[1] * 16 + n[1] * k * 3).toFixed(1)}`, C.deep, 2, ' stroke-opacity=".6"')).join(''); })() : '';
  const body = fill(D, C.c) + inside(D, back + hollow + rim + tips + craters + dents + pinch) + line(D, C.ink, 2.6);
  if (!part) return body;
  return inside(smooth(outline(s, part[0], part[1])), body);
}
/** Its soft shadow on the floor, under where it lies. */
export function pillowShadow(s: PillowShape, floor: number): string {
  const xs = outline(s).filter(([, y]) => y > floor - 30).map(([x]) => x);
  if (!xs.length) return '';
  const x0 = Math.min(...xs), x1 = Math.max(...xs);
  return `<ellipse cx="${((x0 + x1) / 2).toFixed(1)}" cy="${floor + 2}" rx="${((x1 - x0) / 2 + 10).toFixed(1)}" ry="9" fill="#2A2060" opacity=".22"/>`;
}
