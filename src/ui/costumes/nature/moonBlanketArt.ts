// The night-sky blanket she wears (far too big for her), its cap tip with a chubby crescent at the end, and the little plush
// star that will not go to bed. One shape per pose, in the world's own numbers.
import { fill, inside, line } from '../../costume3d';

type P2 = [number, number];
interface Cl { c: string; sh: string; hi: string; ink: string; tie: string }
const B: Cl = { c: '#2C3488', sh: '#141957', hi: '#5562C4', ink: '#121644', tie: '#1C2268' };
const G: Cl = { c: '#F4BE58', sh: '#C98432', hi: '#FFE7A6', ink: '#7A4A16', tie: '#D99A40' };
const MOON = { c: '#F6C860', sh: '#D08A34', hi: '#FFEBB0', ink: '#7A4A16' };
const PL = { c: '#FFB993', sh: '#E4845E', hi: '#FFDCC4', ink: '#7A3420', seam: '#C8664A', eye: '#2A1A12', patch: '#9FDCC4', patchSh: '#5FAF94' };

/** A smooth closed (or open) path through points (Catmull-Rom). */
export function smooth(P: P2[], close = true): string {
  const n = P.length, g = (i: number) => P[close ? (i + n) % n : Math.max(0, Math.min(n - 1, i))];
  let d = `M${P[0][0].toFixed(1)},${P[0][1].toFixed(1)}`;
  for (let i = 0; i < (close ? n : n - 1); i++) {
    const p0 = g(i - 1), p1 = g(i), p2 = g(i + 1), p3 = g(i + 2);
    d += `C${(p1[0] + (p2[0] - p0[0]) / 6).toFixed(1)},${(p1[1] + (p2[1] - p0[1]) / 6).toFixed(1)} ${(p2[0] - (p3[0] - p1[0]) / 6).toFixed(1)},${(p2[1] - (p3[1] - p1[1]) / 6).toFixed(1)} ${p2[0].toFixed(1)},${p2[1].toFixed(1)}`;
  }
  return d + (close ? 'Z' : '');
}
/** A sewn star on the cloth. */
function sewnStar(x: number, y: number, r: number, rot = 0): string {
  const P: P2[] = Array.from({ length: 10 }, (_, k) => { const a = ((k * 36 + rot - 90) * Math.PI) / 180, q = k % 2 ? r * 0.52 : r; return [x + Math.cos(a) * q, y + Math.sin(a) * q]; });
  return fill(smooth(P), G.c) + line(smooth(P), G.sh, 1.4, ' stroke-dasharray="3 3" stroke-opacity=".8"');
}
/** Heavy cloth: one soft light, long folds (a shade with a lit ridge beside it), a few big quilt ties pulled into the stuffing, a rolled soft edge. */
interface ClothO { folds?: P2[][]; ties?: P2[]; edge?: P2[]; stars?: [number, number, number, number][]; light?: [number, number, number, number] }
function cloth(D: string, t: Cl, o: ClothO = {}): string {
  const [lx, ly, rx, ry] = o.light ?? [0, 0, 0, 0];
  const glow = rx ? `<ellipse cx="${lx}" cy="${ly}" rx="${rx}" ry="${ry}" fill="${t.hi}" opacity=".32"/>` : '';
  const folds = (o.folds ?? []).map((f) => { const d = smooth(f, false); return line(d, t.sh, 16, ' stroke-opacity=".34"') + line(d, t.hi, 5, ' stroke-opacity=".35" transform="translate(-6 -1)"'); }).join('');
  const ties = (o.ties ?? []).map(([x, y]) => `<ellipse cx="${x}" cy="${y + 2}" rx="11" ry="8" fill="${t.sh}" opacity=".3"/>` + line(`M${x - 4},${y - 4}l8,8M${x + 4},${y - 4}l-8,8`, t.tie, 2.2)).join('');
  const edge = o.edge ? line(smooth(o.edge, false), t.hi, 12, ' stroke-opacity=".55"') + line(smooth(o.edge, false), t.sh, 3, ' stroke-opacity=".5" transform="translate(4 5)"') : '';
  return fill(D, t.c) + inside(D, glow + folds + ties + (o.stars ?? []).map(([x, y, r, a]) => sewnStar(x, y, r, a)).join('') + edge + line(D, t.sh, 12, ' stroke-opacity=".3"')) + line(D, t.ink, 2.8);
}
/** The one big button that pins it at her neck. */
function button(x: number, y: number, r = 10): string {
  return `<circle cx="${x}" cy="${y}" r="${r}" fill="${G.c}" stroke="${G.ink}" stroke-width="2.2"/><circle cx="${x - r * 0.25}" cy="${y - r * 0.3}" r="${r * 0.4}" fill="${G.hi}" opacity=".8"/>`
    + [[-1, -1], [1, -1], [-1, 1], [1, 1]].map(([a, b]) => `<circle cx="${x + a * r * 0.3}" cy="${y + b * r * 0.3}" r="${r * 0.12}" fill="${G.ink}"/>`).join('');
}
const at = (dx: number, dy: number, svg: string) => `<g transform="translate(${dx} ${dy})">${svg}</g>`;

/** The blanket behind her, pose by pose (`dx`, `dy` move it to where her neck is). */
export function blanketBack(i: number, nx = 15, ny = 51): string {
  if (i === 0) {
    const sy = (210 - ny) / 159, dx = nx - 15, dy = ny - 51 * sy, at = (_x: number, _y: number, svg: string) => `<g transform="matrix(1 0 0 ${sy.toFixed(3)} ${dx} ${dy.toFixed(1)})">${svg}</g>`;
    // (yawn: pinned at her neck, lying over her shoulders, sliding off the near one, falling in long folds and pooling behind her)
    const D = smooth([[0, 52], [-28, 78], [-50, 124], [-66, 168], [-86, 200], [-56, 210], [-20, 203], [20, 211], [64, 202], [106, 212], [150, 203], [192, 210], [206, 198], [188, 184], [146, 158], [108, 110], [82, 70], [52, 48], [22, 44]]);
    const lining = smooth([[0, 52], [-28, 78], [-50, 124], [-66, 168], [-86, 200], [-46, 207], [-34, 166], [-18, 124], [-4, 82]]);
    return at(dx, dy, cloth(D, B, { folds: [[[18, 58], [30, 130], [20, 204]], [[20, 58], [70, 130], [106, 206]], [[22, 56], [110, 120], [188, 196]], [[14, 60], [-20, 130], [-40, 200]]], ties: [[64, 160], [140, 184]], stars: [[96, 130, 15, 8], [168, 192, 11, 20]], light: [40, 70, 70, 50], edge: [[192, 210], [150, 203], [106, 212], [64, 202], [20, 211], [-20, 203], [-56, 210]] })
      + cloth(lining, G, { edge: [[-86, 200], [-66, 168], [-50, 124], [-28, 78]], light: [-50, 110, 20, 60] }));
  }
  if (i === 1) return flight();
  return '';
}
/** The sweep: she spins on one foot and the blanket flies round her in one great arc from her fist, up over her head and
 *  out to the far side, lifting off the floor: the gold side open to us, the night side rolled along the outer edge, the hem
 *  in long soft waves, folds fanning out of the fist. In the world's numbers (her fist at about [-92, 6]). */
function flight(): string {
  const C: P2 = [16, 40], a0 = 196, a1 = 356, n = 40, P = (a: number, r: number): P2 => [C[0] + Math.cos((a * Math.PI) / 180) * r, C[1] + Math.sin((a * Math.PI) / 180) * r];
  const u = (k: number) => k / n, ang = (k: number) => a0 + (a1 - a0) * u(k);
  // (narrow in the fist, opening wider and wider as it flies, the inner edge rippling a little, the outer hem in big soft waves)
  const inner = (k: number) => 142 + 34 * Math.sin(u(k) * Math.PI) - 26 * u(k) ** 2 + 5 * Math.sin(u(k) * 17) * u(k);
  const width = (k: number) => 12 + 70 * u(k) + 66 * u(k) ** 3;
  const outer = (k: number) => inner(k) + width(k) + 11 * Math.sin(u(k) * 24) * u(k) ** 1.5;
  const O = Array.from({ length: n + 1 }, (_, k) => P(ang(k), outer(k))), I = Array.from({ length: n + 1 }, (_, k) => P(ang(k), inner(k)));
  const R = Array.from({ length: n + 1 }, (_, k) => P(ang(k), outer(k) - 10 - width(k) * 0.12 - 7 * Math.sin(u(k) * 24) * u(k) ** 1.5));
  // (the flying end in three rounded waves, its corners curling)
  const e0 = O[n], e1 = I[n], end: P2[] = [0.25, 0.5, 0.75].map((t, j) => { const x = e0[0] + (e1[0] - e0[0]) * t, y = e0[1] + (e1[1] - e0[1]) * t; return [x + 20 + (j % 2 ? -10 : 8), y + 12]; });
  const D = smooth([...O.filter((_, k) => k % 2 === 0), ...end, ...I.filter((_, k) => k % 2 === 0).reverse()]);
  const rim = smooth([...O.filter((_, k) => k % 2 === 0), ...R.filter((_, k) => k % 2 === 0).reverse()]);
  const fist = I[0], folds = [0.2, 0.45, 0.7, 0.92].map((f) => [fist, ...[8, 16, 24, 32, 40].map((k) => P(ang(k) + (f - 0.5) * 4, inner(k) + width(k) * f))] as P2[]);
  // (from the button at her neck it runs over her shoulder to the fist: the same cloak)
  const link = smooth([[-26, 58], [-4, 54], [-30, 26], [-74, 0], [-106, -18], [-100, 0], [-66, 22], [-40, 50]]);
  return cloth(link, B, { edge: [[-106, -18], [-74, 0], [-30, 26], [-4, 54]], folds: [[[-12, 52], [-50, 24], [-96, -4]]] }) + cloth(D, G, { folds, light: [C[0] - 20, C[1] - 150, 110, 40] })
    + cloth(rim, B, { stars: [[...P(ang(18), outer(18) - 12), 8, 10] as [number, number, number, number], [...P(ang(30), outer(30) - 14), 8, 30] as [number, number, number, number]], edge: O.filter((_, k) => k % 2 === 0 && k > 1) });
}
/** The blanket over her, pose by pose. */
export function blanketFront(i: number, nx = 15, ny = 51): string {
  if (i === 0) return button(nx + 1, ny + 3);
  if (i === 1) return button(nx + 4, ny + 6);
  return '';
}
/** The heap: a round mound of blanket on the floor, her sleeping face looking out of it, the cap's tip flopped over, the star hugging its crescent. */
export function heap(paper: string): string {
  const D = smooth([[-140, 203], [-152, 166], [-128, 140], [-86, 132], [-44, 138], [0, 126], [36, 100], [70, 98], [96, 116], [126, 112], [152, 140], [160, 176], [150, 203], [0, 208]]);
  const body = cloth(D, B, { folds: [[[-86, 116], [-96, 160], [-110, 200]], [[40, 112], [52, 160], [44, 202]], [[100, 124], [124, 160], [126, 200]]], ties: [[-60, 160], [86, 170], [-10, 184]], stars: [[16, 150, 15, 10], [-112, 176, 12, -20], [120, 186, 10, 0]], light: [-40, 128, 80, 22], edge: [[144, 203], [0, 208], [-140, 203]] });
  const lip = cloth(smooth([[-76, 110], [-40, 98], [0, 102], [40, 96], [70, 102], [60, 116], [20, 112], [-20, 120], [-60, 122]]), G, {});
  void lip;
  return `<rect x="-400" y="206" width="800" height="300" fill="${paper}"/>` + body;
}
/** The cap's long soft tip along a line of points: fat at its root (hidden in the hood), soft and round at its end. */
export function capTip(P: P2[], w0: number, w1: number): string {
  const n = 48, pts = Array.from({ length: n + 1 }, (_, k) => { const t = k / n, m = (P.length - 1) * t, j = Math.min(P.length - 2, Math.floor(m)), u = m - j, a = P[j], b = P[j + 1]; return [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u] as P2; });
  const L: P2[] = [], R: P2[] = [], hw = (k: number) => (w0 + (w1 - w0) * Math.pow(k / n, 0.8)) / 2;
  pts.forEach((p, k) => { const q = pts[Math.min(n, k + 1)], o = pts[Math.max(0, k - 1)], dx = q[0] - o[0], dy = q[1] - o[1], m = Math.hypot(dx, dy) || 1, h = hw(k); L.push([p[0] - (dy / m) * h, p[1] + (dx / m) * h]); R.push([p[0] + (dy / m) * h, p[1] - (dx / m) * h]); });
  const e = pts[n], f = pts[n - 1], ex = e[0] - f[0], ey = e[1] - f[1], em = Math.hypot(ex, ey) || 1, h = hw(n), cap: P2[] = [[e[0] + (ex / em) * h * 0.9, e[1] + (ey / em) * h * 0.9]];
  const D = smooth([...L.filter((_, k) => k % 6 === 0 || k === n), ...cap, ...R.filter((_, k) => k % 6 === 0 || k === n).reverse()]);
  return cloth(D, B, { light: [pts[12][0], pts[12][1] - w0 * 0.2, w0 * 0.6, w0 * 0.3] });
}
/** The chubby crescent hanging off the cap's end. */
export function crescent(x: number, y: number, r: number, rot: number): string {
  const a = (rot * Math.PI) / 180, c = Math.cos(a), s = Math.sin(a), T = (px: number, py: number): P2 => [x + px * c - py * s, y + px * s + py * c];
  const P: P2[] = [...Array.from({ length: 19 }, (_, k) => { const t = ((40 + (k * 280) / 18) * Math.PI) / 180; return T(Math.cos(t) * r, Math.sin(t) * r); }), ...Array.from({ length: 13 }, (_, k) => { const t = ((250 - (k * 140) / 12) * Math.PI) / 180; return T(r * 0.5 + Math.cos(t) * r * 0.72, Math.sin(t) * r * 0.72); })];
  const D = smooth(P), hl = T(-r * 0.55, -r * 0.35);
  return fill(D, MOON.c) + inside(D, `<circle cx="${hl[0]}" cy="${hl[1]}" r="${r * 0.42}" fill="${MOON.hi}" opacity=".7"/>` + line(D, MOON.sh, 7, ' stroke-opacity=".4" transform="translate(2 3)"')) + line(D, MOON.ink, 2.4);
}
/** The little star: a stitched plush toy, a bit lopsided, one tip patched, two odd socks on its legs, small round eyes set wide, one tooth.
 *  `mood` 0 naughty grin, 1 asleep, 2 scheming, 3 laughing, 4 straining, 5 startled. */
export function plush(x: number, y: number, r: number, o: { rot?: number; mood?: 0 | 1 | 2 | 3 | 4 | 5; arm?: number; leg?: number } = {}): string {
  const rot = o.rot ?? 0, len = [0.94, 1.06, 0.9, 1.0, 0.86], bend = [0, o.arm ?? 0, o.leg ?? 0, -(o.leg ?? 0), -(o.arm ?? 0)], pts: P2[] = [], tips: P2[] = [], dirs: number[] = [];
  const R = (a: number, q: number): P2 => { const t = ((a + rot - 90) * Math.PI) / 180; return [x + Math.cos(t) * q, y + Math.sin(t) * q]; };
  for (let k = 0; k < 5; k++) {
    const a = k * 72 + bend[k], q = r * len[k];
    pts.push(R(a - 13, q * 0.84), R(a, q), R(a + 13, q * 0.84), R(k * 72 + 36, r * 0.58));
    tips.push(R(a, q * 0.82)); dirs.push(a + rot);
  }
  const D = smooth(pts), seam = smooth(pts.map(([px, py]) => [x + (px - x) * 0.86, y + (py - y) * 0.86] as P2));
  const t1 = tips[1], patch = `<g transform="translate(${t1[0]} ${t1[1]}) rotate(${dirs[1] + 10})"><rect x="${-r * 0.24}" y="${-r * 0.22}" width="${r * 0.48}" height="${r * 0.44}" rx="3" fill="${PL.patch}" stroke="${PL.patchSh}" stroke-width="1.6"/><path d="M${-r * 0.17},${-r * 0.15}h${r * 0.34}v${r * 0.3}h${-r * 0.34}z" fill="none" stroke="${PL.patchSh}" stroke-width="1.2" stroke-dasharray="2 2"/></g>`;
  const sock = (k: number, c: string, stripe: string) => { const p = R(k * 72 + bend[k], r * len[k] * 0.84); return `<g transform="translate(${p[0]} ${p[1]}) rotate(${dirs[k]})"><rect x="${-r * 0.22}" y="${-r * 0.24}" width="${r * 0.44}" height="${r * 0.36}" rx="${r * 0.16}" fill="${c}" stroke="${PL.ink}" stroke-width="1.8"/><path d="M${-r * 0.2},${-r * 0.08}h${r * 0.4}" stroke="${stripe}" stroke-width="${r * 0.08}"/></g>`; };
  const e = r * 0.075, ex = r * 0.3, ey = y - r * 0.02;
  const mouth = (d: string, w = 1.4) => `<path d="${d}" fill="#7A2A1C" stroke="${PL.ink}" stroke-width="${w}" stroke-linejoin="round"/>`;
  const dot = (cx: number, k = 1.3) => `<circle cx="${cx}" cy="${ey}" r="${e * k}" fill="${PL.eye}"/><circle cx="${cx + e * 0.4 * k / 1.3}" cy="${ey - e * 0.5 * k / 1.3}" r="${e * 0.45 * k / 1.3}" fill="#fff"/>`;
  const extra: Record<number, string> = {
    // sly: lids drawn flat across the top of each eye, a lopsided smirk to one side
    2: dot(x - ex) + dot(x + ex) + line(`M${x - ex - e * 1.8},${ey - e * 0.2}h${e * 3.6}M${x + ex - e * 1.8},${ey - e * 0.5}h${e * 3.6}`, PL.c, e * 1.6) + line(`M${x - ex - e * 1.6},${ey - e * 0.2}h${e * 3.2}M${x + ex - e * 1.6},${ey - e * 0.5}h${e * 3.2}`, PL.ink, 1.8) + line(`M${x - r * 0.12},${y + r * 0.2}q${r * 0.2},${r * 0.08} ${r * 0.34},${-r * 0.1}`, PL.ink, 2.2),
    // laughing: eyes squeezed into arches, mouth wide open with the tooth
    3: line(`M${x - ex - e * 1.5},${ey + e * 0.6}q${e * 1.5},${-e * 2} ${e * 3},0M${x + ex - e * 1.5},${ey + e * 0.6}q${e * 1.5},${-e * 2} ${e * 3},0`, PL.eye, 2.4) + mouth(`M${x - r * 0.22},${y + r * 0.1}q${r * 0.22},${r * 0.42} ${r * 0.44},0z`) + `<rect x="${x - r * 0.05}" y="${y + r * 0.1}" width="${r * 0.11}" height="${r * 0.09}" rx="1" fill="#fff"/>`,
    // straining: eyes pinched shut (> <), teeth set in a flat grin
    4: line(`M${x - ex - e * 1.4},${ey - e}l${e * 2.2},${e}l${-e * 2.2},${e}M${x + ex + e * 1.4},${ey - e}l${-e * 2.2},${e}l${e * 2.2},${e}`, PL.eye, 2.2) + `<rect x="${x - r * 0.2}" y="${y + r * 0.12}" width="${r * 0.4}" height="${r * 0.14}" rx="${r * 0.05}" fill="#fff" stroke="${PL.ink}" stroke-width="1.5"/>` + line(`M${x - r * 0.07},${y + r * 0.12}v${r * 0.14}M${x + r * 0.07},${y + r * 0.12}v${r * 0.14}`, PL.ink, 1.1),
    // startled: big round eyes, a small round mouth
    5: dot(x - ex, 1.9) + dot(x + ex, 1.9) + mouth(`M${x},${y + r * 0.13}a${r * 0.08},${r * 0.1} 0 1 0 0.1,0z`),
  };
  const face = extra[o.mood ?? 0] ?? (o.mood === 1
    ? line(`M${x - ex - e * 1.4},${ey}q${e * 1.4},${e * 1.3} ${e * 2.8},0M${x + ex - e * 1.4},${ey}q${e * 1.4},${e * 1.3} ${e * 2.8},0`, PL.eye, 2.2) + line(`M${x - e},${y + r * 0.2}q${e},${e * 0.8} ${e * 2},0`, PL.eye, 2)
    : `<circle cx="${x - ex}" cy="${ey}" r="${e * 1.3}" fill="${PL.eye}"/><circle cx="${x + ex}" cy="${ey}" r="${e * 1.3}" fill="${PL.eye}"/><circle cx="${x - ex + e * 0.4}" cy="${ey - e * 0.5}" r="${e * 0.45}" fill="#fff"/><circle cx="${x + ex + e * 0.4}" cy="${ey - e * 0.5}" r="${e * 0.45}" fill="#fff"/>`
      + `<path d="M${x - r * 0.16},${y + r * 0.14}q${r * 0.18},${r * 0.26} ${r * 0.36},${-r * 0.02}z" fill="#7A2A1C" stroke="${PL.ink}" stroke-width="1.4"/><rect x="${x - r * 0.04}" y="${y + r * 0.13}" width="${r * 0.1}" height="${r * 0.09}" rx="1" fill="#fff"/>`);
  return fill(D, PL.c) + inside(D, `<ellipse cx="${x - r * 0.25}" cy="${y - r * 0.32}" rx="${r * 0.5}" ry="${r * 0.34}" fill="${PL.hi}" opacity=".8"/>` + line(D, PL.sh, r * 0.24, ' stroke-opacity=".45" transform="translate(3 4)"'))
    + line(seam, PL.seam, 1.5, ' stroke-dasharray="3 3"') + line(D, PL.ink, 2.4) + patch + sock(2, '#8FD3C0', '#FFFFFF') + sock(3, '#F59AB8', '#FFE08A') + face
    + `<circle cx="${x - ex - e * 2}" cy="${ey + e * 3}" r="${e * 1.4}" fill="#F27A6A" opacity=".4"/><circle cx="${x + ex + e * 2}" cy="${ey + e * 3}" r="${e * 1.4}" fill="#F27A6A" opacity=".4"/>`;
}
/** A lump pushing up under the blanket (a knee or an elbow wriggling), drawn round its base at [0, 0]: placed on a bone that slides along the heap's top. */
export function lump(r: number): string {
  const D = smooth([[-r * 1.3, r * 0.5], [-r * 0.9, -r * 0.25], [-r * 0.3, -r * 0.82], [r * 0.3, -r * 0.8], [r * 0.95, -r * 0.2], [r * 1.3, r * 0.5], [0, r * 0.7]]);
  return cloth(D, B, { folds: [[[-r * 0.7, -r * 0.1], [-r * 0.95, r * 0.4]], [[r * 0.6, -r * 0.2], [r * 0.9, r * 0.4]]], light: [-r * 0.25, -r * 0.5, r * 0.55, r * 0.22] }) + line(smooth([[-r * 1.2, r * 0.45], [0, r * 0.62], [r * 1.2, r * 0.45]], false), B.sh, 4, ' stroke-opacity=".5"');
}
/** Her stockinged foot poking out of the blanket's end, toes up, a cream slipper half off: drawn with its heel at [0, 0], pointing right. */
export function sockOut(stock: string, ink: string): string {
  return `<path d="M-14,-12C6,-18 26,-20 36,-14C46,-8 46,6 36,10C22,14 4,14 -14,12Z" fill="${stock}" stroke="${ink}" stroke-width="2.4" stroke-linejoin="round"/>`
    + `<path d="M24,-17C30,-12 30,8 24,12" fill="none" stroke="#FFFFFF" stroke-width="5" stroke-opacity=".7"/>`
    + `<path d="M-4,4C10,8 30,8 40,2" fill="none" stroke="${ink}" stroke-width="1.4" stroke-opacity=".35"/>`;
}
