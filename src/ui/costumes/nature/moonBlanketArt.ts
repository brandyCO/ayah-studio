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
export function blanketBack(i: number, dx = 0, dy = 0): string {
  if (i === 0) {
    // (yawn: pinned at her neck, lying over her shoulders, sliding off the near one, falling in long folds and pooling behind her)
    const D = smooth([[0, 52], [-28, 78], [-50, 124], [-66, 168], [-86, 200], [-30, 208], [60, 210], [140, 210], [200, 206], [188, 188], [146, 160], [108, 110], [82, 70], [52, 48], [22, 44]]);
    const lining = smooth([[0, 52], [-28, 78], [-50, 124], [-66, 168], [-86, 200], [-64, 203], [-46, 164], [-30, 122], [-12, 80]]);
    return at(dx, dy, cloth(D, B, { folds: [[[30, 70], [40, 130], [44, 204]], [[80, 90], [110, 150], [150, 200]], [[120, 150], [170, 196]]], ties: [[60, 150], [120, 186], [10, 180]], stars: [[94, 128, 15, 8], [168, 192, 11, 20]], light: [40, 70, 70, 50], edge: [[200, 206], [140, 210], [60, 210], [-30, 208]] })
      + cloth(lining, G, { edge: [[-86, 200], [-66, 168], [-50, 124], [-28, 78]], light: [-50, 110, 20, 60] }));
  }
  if (i === 1) {
    // (sweep: she turns, and the far side swings round after her from her hand in a wide arc, its gold inside towards us,
    //  the night side rolled over along its outer edge; the near side falls straight down her back)
    const back = smooth([[-40, 66], [-66, 112], [-84, 164], [-96, 202], [-40, 206], [-30, 150], [-26, 96]]);
    // (her far hand holds the corner high; the cloth runs from it behind her to the floor far behind, a great sail with its gold
    //  side to us, the night side rolled over along the top edge, the hem swinging round over the floor)
    const sweep = smooth([[-118, -60], [-104, -78], [-60, -70], [-10, -60], [50, -36], [110, 4], [160, 60], [190, 124], [196, 176], [170, 206], [110, 210], [50, 204], [10, 178], [-10, 130], [-30, 80], [-60, 10]]);
    const rim = smooth([[-118, -60], [-104, -78], [-60, -70], [-10, -60], [50, -36], [110, 4], [160, 60], [190, 124], [196, 176], [180, 170], [172, 128], [146, 76], [100, 26], [46, -14], [-6, -38], [-56, -48]]);
    return at(dx, dy, cloth(back, B, { folds: [[[-50, 90], [-66, 150], [-74, 200]]], edge: [[-96, 202], [-40, 206]] })
      + cloth(sweep, G, { folds: [[[-70, -40], [20, 20], [100, 110], [150, 200]], [[-60, -30], [0, 60], [50, 140], [70, 204]], [[-40, 0], [40, 70], [130, 150], [180, 190]]], ties: [[60, 120], [120, 170]], light: [40, 60, 70, 50], edge: [[170, 206], [110, 210], [50, 204], [10, 178]] })
      + cloth(rim, B, { stars: [[60, -18, 9, 12], [160, 98, 8, 30]], edge: [[180, 170], [172, 128], [146, 76], [100, 26], [46, -14], [-6, -38], [-56, -48]] }));
  }
  return '';
}
/** The blanket over her, pose by pose. */
export function blanketFront(i: number, dx = 0, dy = 0): string {
  if (i === 0) return at(dx, dy, button(16, 54));
  if (i === 1) {
    // (the corner in her fist, falling in front of her shoulder before it runs behind her)
    const corner = smooth([[-112, -74], [-92, -70], [-70, -50], [-58, -20], [-54, 10], [-66, 6], [-78, -22], [-96, -46]]);
    return at(dx, dy, cloth(corner, G, { edge: [[-54, 10], [-66, 6], [-78, -22], [-96, -46]] }) + line(smooth([[-92, -70], [-70, -50], [-58, -20], [-54, 10]], false), B.c, 9) + button(-30, 72));
  }
  return '';
}
/** The heap: a round mound of blanket on the floor, her sleeping face looking out of it, the cap's tip flopped over, the star hugging its crescent. */
export function heap(paper: string): string {
  const D = smooth([[-140, 203], [-152, 158], [-124, 122], [-70, 104], [-20, 112], [30, 104], [84, 108], [124, 128], [150, 166], [144, 203], [0, 208]]);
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
 *  `mood` 0 naughty grin, 1 asleep. */
export function plush(x: number, y: number, r: number, o: { rot?: number; mood?: 0 | 1; arm?: number; leg?: number } = {}): string {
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
  const face = o.mood === 1
    ? line(`M${x - ex - e * 1.4},${ey}q${e * 1.4},${e * 1.3} ${e * 2.8},0M${x + ex - e * 1.4},${ey}q${e * 1.4},${e * 1.3} ${e * 2.8},0`, PL.eye, 2.2) + line(`M${x - e},${y + r * 0.2}q${e},${e * 0.8} ${e * 2},0`, PL.eye, 2)
    : `<circle cx="${x - ex}" cy="${ey}" r="${e * 1.3}" fill="${PL.eye}"/><circle cx="${x + ex}" cy="${ey}" r="${e * 1.3}" fill="${PL.eye}"/><circle cx="${x - ex + e * 0.4}" cy="${ey - e * 0.5}" r="${e * 0.45}" fill="#fff"/><circle cx="${x + ex + e * 0.4}" cy="${ey - e * 0.5}" r="${e * 0.45}" fill="#fff"/>`
      + `<path d="M${x - r * 0.16},${y + r * 0.14}q${r * 0.18},${r * 0.26} ${r * 0.36},${-r * 0.02}z" fill="#7A2A1C" stroke="${PL.ink}" stroke-width="1.4"/><rect x="${x - r * 0.04}" y="${y + r * 0.13}" width="${r * 0.1}" height="${r * 0.09}" rx="1" fill="#fff"/>`;
  return fill(D, PL.c) + inside(D, `<ellipse cx="${x - r * 0.25}" cy="${y - r * 0.32}" rx="${r * 0.5}" ry="${r * 0.34}" fill="${PL.hi}" opacity=".8"/>` + line(D, PL.sh, r * 0.24, ' stroke-opacity=".45" transform="translate(3 4)"'))
    + line(seam, PL.seam, 1.5, ' stroke-dasharray="3 3"') + line(D, PL.ink, 2.4) + patch + sock(2, '#8FD3C0', '#FFFFFF') + sock(3, '#F59AB8', '#FFE08A') + face
    + `<circle cx="${x - ex - e * 2}" cy="${ey + e * 3}" r="${e * 1.4}" fill="#F27A6A" opacity=".4"/><circle cx="${x + ex + e * 2}" cy="${ey + e * 3}" r="${e * 1.4}" fill="#F27A6A" opacity=".4"/>`;
}
