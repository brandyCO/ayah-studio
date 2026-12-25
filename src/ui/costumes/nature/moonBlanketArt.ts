// The night-sky blanket she wears (far too big for her), its cap tip with a chubby crescent at the end, and the little star
// that will not go to bed. Rough drawings, one shape per pose, in the world's own numbers.
import { fill, inside, line } from '../../costume3d';

type P2 = [number, number];
const B = { c: '#2C3488', sh: '#161B5A', hi: '#4450B0', stitch: '#5A66C8', ink: '#141848' };
const G = { c: '#F6C25A', sh: '#D6913A', hi: '#FFE6A0', ink: '#7A4A16' };
const S = { c: '#FFD663', sh: '#E9A23A', hi: '#FFF1B8', ink: '#80520E', eye: '#2A1C10' };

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
/** A sewn star: five round points. */
function sewnStar(x: number, y: number, r: number, rot = 0, c = G.c): string {
  const P: P2[] = Array.from({ length: 10 }, (_, k) => { const a = ((k * 36 + rot - 90) * Math.PI) / 180, q = k % 2 ? r * 0.5 : r; return [x + Math.cos(a) * q, y + Math.sin(a) * q]; });
  return fill(smooth(P), c) + line(smooth(P), G.sh, 1.4, ' stroke-dasharray="3 3"');
}
/** Quilted cloth inside a shape: puffy diamonds (a soft shade under each seam), stitched seams, a few big stars. */
function quilt(D: string, tone: typeof B, o: { box: [number, number, number, number]; stars?: [number, number, number, number][]; light?: P2 }): string {
  const [x0, y0, w, h] = o.box, step = 34, seams: string[] = [];
  for (let k = -h; k < w + h; k += step) { seams.push(`M${x0 + k},${y0}l${h},${h}`); seams.push(`M${x0 + k},${y0 + h}l${h},${-h}`); }
  const S0 = seams.join(''), [lx, ly] = o.light ?? [x0 + w * 0.3, y0 + h * 0.2];
  return fill(D, tone.c) + inside(D, `<ellipse cx="${lx}" cy="${ly}" rx="${w * 0.45}" ry="${h * 0.4}" fill="${tone.hi}" opacity=".35"/>`
    + `<path d="${S0}" stroke="${tone.sh}" stroke-width="9" stroke-opacity=".28" fill="none" transform="translate(2 3)"/>`
    + `<path d="${S0}" stroke="${tone.stitch ?? tone.hi}" stroke-width="1.6" stroke-dasharray="4 4" stroke-opacity=".8" fill="none"/>`
    + (o.stars ?? []).map(([x, y, r, a]) => sewnStar(x, y, r, a)).join('')
    + line(D, tone.sh, 14, ' stroke-opacity=".35"')) + line(D, tone.ink, 2.8);
}
const GOLD = { ...G, stitch: '#FFE29A' } as typeof B & typeof G;

/** The blanket behind her, pose by pose. */
export function blanketBack(i: number): string {
  if (i === 0) {
    // (yawn: it hangs from the back of her head, open at the front, sliding off her near shoulder, trailing far behind on the floor)
    const D = smooth([[-34, 30], [-58, 80], [-80, 140], [-96, 194], [-40, 202], [40, 203], [120, 204], [196, 200], [184, 176], [150, 120], [110, 50], [70, 6], [24, -12], [-14, 2]]);
    const lining = smooth([[-34, 30], [-58, 80], [-80, 140], [-96, 194], [-70, 198], [-52, 150], [-36, 92], [-20, 46]]);
    return quilt(D, B, { box: [-110, -20, 320, 230], stars: [[120, 120, 16, 8], [36, 176, 12, -14], [168, 182, 10, 20]], light: [60, 40] }) + quilt(lining, GOLD, { box: [-100, 20, 80, 190] });
  }
  if (i === 1) {
    // (sweep: thrown out to one side from her far hand, the gold inside towards us, the hem swirling on the floor; the rest falls behind her)
    const back = smooth([[-34, 50], [-66, 110], [-88, 170], [-96, 200], [-40, 202], [-10, 150], [-4, 96]]);
    const sweep = smooth([[-10, 66], [30, 40], [80, 22], [118, 16], [168, 40], [206, 96], [214, 160], [196, 202], [130, 206], [70, 200], [30, 186], [14, 150], [6, 110]]);
    const rim = smooth([[-10, 66], [30, 40], [80, 22], [118, 16], [168, 40], [206, 96], [214, 160], [204, 150], [190, 92], [160, 52], [118, 32], [80, 38], [34, 56]]);
    return quilt(back, B, { box: [-110, 40, 120, 170] }) + quilt(sweep, GOLD, { box: [-20, 10, 240, 200], light: [120, 90] }) + quilt(rim, B, { box: [-20, 10, 240, 160], stars: [[150, 56, 9, 10]] });
  }
  return '';
}
/** The blanket over her, pose by pose. */
export function blanketFront(i: number): string {
  if (i === 0) {
    // (the side still on her: over her far shoulder and down her back, its gold edge turned out)
    const D = smooth([[22, 20], [60, 30], [84, 80], [96, 140], [104, 198], [60, 200], [44, 150], [34, 96], [20, 50]]);
    const edge = smooth([[22, 20], [20, 50], [34, 96], [44, 150], [60, 200], [72, 200], [56, 150], [46, 96], [36, 48], [36, 24]]);
    return quilt(D, B, { box: [10, 10, 100, 200], stars: [[76, 130, 13, 0]] }) + quilt(edge, GOLD, { box: [10, 10, 70, 200] });
  }
  return '';
}
/** The heap: a round mound of blanket on the floor with only her face looking out, the cap's tip flopped over it, one star foot. */
export function heap(face: [number, number, number, number]): string {
  const D = smooth([[-130, 202], [-144, 150], [-124, 98], [-88, 66], [-40, 52], [14, 56], [64, 74], [112, 110], [140, 158], [136, 202], [0, 207]]);
  const [fx, fy, rx, ry] = face, hole = `M${fx - rx},${fy}a${rx},${ry} 0 1 0 ${2 * rx},0a${rx},${ry} 0 1 0 ${-2 * rx},0Z`;
  const gold = smooth([[fx - rx - 8, fy + 6], [fx - rx * 0.6, fy + ry + 10], [fx + rx * 0.6, fy + ry + 10], [fx + rx + 8, fy + 6], [fx + rx * 0.7, fy + ry + 1], [fx - rx * 0.7, fy + ry + 1]]);
  const body = quilt(D, B, { box: [-150, 40, 300, 170], stars: [[56, 140, 16, 10], [-96, 160, 12, -20], [-60, 186, 9, 0]], light: [-40, 80] });
  const tip = capTip([[-22, 24], [10, 30], [52, 50], [96, 76], [124, 118], [132, 146]], 40) + crescent(134, 168, 24, -50);
  const foot = starFoot(-150, 194, 20);
  return `<defs><clipPath id="mbHeap"><path d="M-400,-400H400V400H-400Z${hole}" clip-rule="evenodd"/></clipPath></defs><g clip-path="url(#mbHeap)">${body}</g>` + quilt(gold, GOLD, { box: [fx - rx - 10, fy, 2 * rx + 20, ry + 14] }) + foot + tip;
}
/** The cap's long soft tip along a line of points, thick at its root, a gold cuff near its end. */
export function capTip(P: P2[], w: number): string {
  const n = 40, pts = Array.from({ length: n + 1 }, (_, k) => { const t = k / n, m = (P.length - 1) * t, j = Math.min(P.length - 2, Math.floor(m)), u = m - j, a = P[j], b = P[j + 1]; return [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u] as P2; });
  const L: P2[] = [], R: P2[] = [];
  pts.forEach((p, k) => { const q = pts[Math.min(n, k + 1)], o = pts[Math.max(0, k - 1)], dx = q[0] - o[0], dy = q[1] - o[1], m = Math.hypot(dx, dy) || 1, hw = (w / 2) * (1 - 0.55 * (k / n)); L.push([p[0] - (dy / m) * hw, p[1] + (dx / m) * hw]); R.push([p[0] + (dy / m) * hw, p[1] - (dx / m) * hw]); });
  const D = smooth([...L, ...R.reverse()]);
  return quilt(D, B, { box: [Math.min(...pts.map((p) => p[0])) - w, Math.min(...pts.map((p) => p[1])) - w, 260, 220], light: pts[8] });
}
/** The chubby crescent hanging off the cap's end. */
export function crescent(x: number, y: number, r: number, rot: number): string {
  const a = (rot * Math.PI) / 180, c = Math.cos(a), s = Math.sin(a), T = (px: number, py: number): P2 => [x + px * c - py * s, y + px * s + py * c];
  const P: P2[] = [...Array.from({ length: 19 }, (_, k) => { const t = ((40 + (k * 280) / 18) * Math.PI) / 180; return T(Math.cos(t) * r, Math.sin(t) * r); }), ...Array.from({ length: 13 }, (_, k) => { const t = ((250 - (k * 140) / 12) * Math.PI) / 180; return T(r * 0.5 + Math.cos(t) * r * 0.72, Math.sin(t) * r * 0.72); })];
  const D = smooth(P);
  return fill(D, G.c) + inside(D, `<circle cx="${T(-r * 0.5, -r * 0.4)[0]}" cy="${T(-r * 0.5, -r * 0.4)[1]}" r="${r * 0.45}" fill="${G.hi}" opacity=".7"/>` + line(D, G.sh, 6, ' stroke-opacity=".4"')) + line(D, G.ink, 2.4);
}
/** The little star: chubby, five round points (the two low ones its legs, the side ones its arms), a toddler's face. `mood` 0 naughty grin, 1 asleep. */
export function star(x: number, y: number, r: number, o: { rot?: number; mood?: 0 | 1; arm?: number; leg?: number } = {}): string {
  const rot = o.rot ?? 0, pts: P2[] = [];
  const tipOf = (k: number) => [0, (o.arm ?? 0), (o.leg ?? 0), -(o.leg ?? 0), -(o.arm ?? 0)][k];
  for (let k = 0; k < 5; k++) {
    const a0 = ((k * 72 + rot + tipOf(k) - 90) * Math.PI) / 180, a1 = ((k * 72 + 36 + rot - 90) * Math.PI) / 180, R = k === 0 ? r * 0.92 : r;
    pts.push([x + Math.cos(a0 - 0.2) * R * 0.86, y + Math.sin(a0 - 0.2) * R * 0.86], [x + Math.cos(a0) * R, y + Math.sin(a0) * R], [x + Math.cos(a0 + 0.2) * R * 0.86, y + Math.sin(a0 + 0.2) * R * 0.86], [x + Math.cos(a1) * r * 0.6, y + Math.sin(a1) * r * 0.6]);
  }
  const D = smooth(pts), e = r * 0.13, ex = r * 0.2, ey = y - r * 0.05;
  const face = o.mood === 1
    ? line(`M${x - ex - e},${ey}q${e},${e * 0.9} ${2 * e},0M${x + ex - e},${ey}q${e},${e * 0.9} ${2 * e},0`, S.eye, 2.2) + line(`M${x - e * 0.5},${y + r * 0.2}q${e * 0.5},${e * 0.5} ${e},0`, S.eye, 2)
    : `<ellipse cx="${x - ex}" cy="${ey}" rx="${e * 0.8}" ry="${e * 1.1}" fill="${S.eye}"/><ellipse cx="${x + ex}" cy="${ey}" rx="${e * 0.8}" ry="${e * 1.1}" fill="${S.eye}"/><circle cx="${x - ex + e * 0.3}" cy="${ey - e * 0.4}" r="${e * 0.32}" fill="#fff"/><circle cx="${x + ex + e * 0.3}" cy="${ey - e * 0.4}" r="${e * 0.32}" fill="#fff"/>`
      + `<path d="M${x - r * 0.2},${y + r * 0.16}q${r * 0.2},${r * 0.24} ${r * 0.4},0z" fill="#8A2E1E"/>`;
  return fill(D, S.c) + inside(D, `<ellipse cx="${x - r * 0.25}" cy="${y - r * 0.3}" rx="${r * 0.5}" ry="${r * 0.36}" fill="${S.hi}" opacity=".8"/>` + line(D, S.sh, r * 0.22, ' stroke-opacity=".45" transform="translate(2 3)"'))
    + line(D, S.ink, 2.4) + face + `<ellipse cx="${x - ex - e * 0.6}" cy="${ey + e * 1.8}" rx="${e}" ry="${e * 0.6}" fill="#F59A6A" opacity=".55"/><ellipse cx="${x + ex + e * 0.6}" cy="${ey + e * 1.8}" rx="${e}" ry="${e * 0.6}" fill="#F59A6A" opacity=".55"/>`;
}
/** One round star foot sticking out of something. */
export function starFoot(x: number, y: number, r: number): string {
  const D = smooth([[x - r * 0.9, y - r * 0.5], [x - r * 0.2, y - r * 0.9], [x + r * 0.9, y - r * 0.3], [x + r, y + r * 0.25], [x + r * 0.3, y + r * 0.5], [x - r * 0.8, y + r * 0.3]]);
  return fill(D, S.c) + inside(D, line(D, S.sh, 6, ' stroke-opacity=".4" transform="translate(2 3)"')) + line(D, S.ink, 2.2);
}
