// The award badges (Marwan 24 Dec: "the achievement... like the badges we agreed on, the Duolingo style one"; 11:14Z he
// picked a CAST OF PEOPLE to play them, like Duolingo, not the user's own character: the one exception to "every screen
// with a character shows the user's own"). One shaped badge per family (src/data/badges.ts), drawn on the 100 x 115 slot
// of ui/awardSet.ts (here 200 x 230): an everyday person acting the achievement's little story out of the top of the
// family's own outline, its prop over the rim, the tier's goal as a big white number over the foot. Tiers change the rim's
// metal and add one structure each: Silver studs, Gold gems + olive branches, Platinum violet gems, Diamond a cut crystal
// rim with glints. Not won = the outline in grey with the scene as a silhouette. Under 64 px wide only the person, the main
// prop and the rim are drawn (no back scene, sparkles or branches), so a 36 px row badge still reads.
// Rules: everyday people only (never a prophet, Companion or story person), calm faces, no halo-like shapes behind heads,
// no Quran text (the ayah-end rosette carries only its number).
// Drop-in: `Object.assign(AWARDS, (await import('./awardArt')).AWARD_DRAWS)` in ui/awardSet.ts (lazy, off first load).
import { DEFAULT, figureArms, figureSvg, normalize, type ArmS, type Fig, type Xp } from './figure';

/** What the Achievements screen asks for (ui/awardSet.ts AwardDraw). */
export type AwardOpts = { step: number; earned: boolean; num: string | null; w: number; h: number; dark: boolean };
type M = { lt: string; b: string; sh: string; dp: string };
const METAL: M[] = [
  { lt: '#F6C49A', b: '#DC915A', sh: '#B56C36', dp: '#8C4D22' },
  { lt: '#F4F7FB', b: '#CBD5E1', sh: '#97A8BC', dp: '#66788F' },
  { lt: '#FFE680', b: '#FFC800', sh: '#EE9F00', dp: '#B87300' },
  { lt: '#EFE8FF', b: '#C8B4FF', sh: '#9C82F2', dp: '#6C50CF' },
  { lt: '#E4FCFF', b: '#9BEAFF', sh: '#52C3EE', dp: '#2A86C0' },
];
const GREY: M = { lt: '#4A5A62', b: '#3B4950', sh: '#2E3A40', dp: '#222C31' };
const CX = 100, CY = 132, R = 82;

let N = 0;
const uid = () => `a${N++}`;
const P2 = (v: number) => Math.round(v * 10) / 10;

/** A polygon with rounded corners. */
function roundPoly(pts: number[][], r: number): string {
  const n = pts.length; let d = '';
  for (let i = 0; i < n; i++) {
    const p = pts[i], a = pts[(i + n - 1) % n], b = pts[(i + 1) % n];
    const la = Math.hypot(a[0] - p[0], a[1] - p[1]), lb = Math.hypot(b[0] - p[0], b[1] - p[1]), k = Math.min(r, la / 2.2, lb / 2.2);
    const p1 = [p[0] + ((a[0] - p[0]) / la) * k, p[1] + ((a[1] - p[1]) / la) * k], p2 = [p[0] + ((b[0] - p[0]) / lb) * k, p[1] + ((b[1] - p[1]) / lb) * k];
    d += `${i ? 'L' : 'M'}${P2(p1[0])},${P2(p1[1])} Q${P2(p[0])},${P2(p[1])} ${P2(p2[0])},${P2(p2[1])} `;
  }
  return d + 'Z';
}
const ring = (n: number, r: number, a0: number, f?: (i: number) => number, cy = CY) =>
  Array.from({ length: n }, (_, i) => { const a = a0 + (i / n) * Math.PI * 2, rr = r * (f ? f(i) : 1); return [CX + Math.cos(a) * rr, cy + Math.sin(a) * rr]; });

/** The 23 outlines, each its own, about 164 x 150 round (CX, CY); inset by d. */
type Shape = 'drop' | 'tablet' | 'khatam' | 'octagon' | 'cave' | 'hexagon' | 'diamond' | 'circle' | 'shield' | 'mihrab' | 'banner'
  | 'scallop' | 'heptagon' | 'lantern' | 'cloud' | 'rainbow' | 'squircle' | 'peak' | 'crest' | 'tallhex' | 'crown' | 'phone' | 'bubble';
function shapeD(k: Shape, d: number): string {
  const r = R - d, s = r / R;
  const sc = (pts: number[][]) => pts.map(([x, y]) => [CX + (x - CX) * s, CY + (y - CY) * s]);
  const circ = (cx: number, cy: number, rr: number) => `M${cx - rr},${cy} a${rr},${rr} 0 1 0 ${2 * rr},0 a${rr},${rr} 0 1 0 ${-2 * rr},0Z`;
  switch (k) {
    case 'circle': return circ(CX, CY, r * 0.96);
    case 'hexagon': return roundPoly(ring(6, r * 1.02, -Math.PI / 2), 22 * s);
    case 'tallhex': return roundPoly(sc([[100, 42], [176, 80], [176, 180], [100, 220], [24, 180], [24, 80]]), 20 * s);
    case 'octagon': return roundPoly(ring(8, r * 1.0, -Math.PI / 2 + Math.PI / 8), 16 * s);
    case 'heptagon': return roundPoly(ring(7, r * 1.04, -Math.PI / 2), 18 * s);
    case 'diamond': return roundPoly(sc([[100, 44], [188, 132], [100, 220], [12, 132]]), 30 * s);
    case 'khatam': return roundPoly(ring(16, r * 1.08, -Math.PI / 2, (i) => (i % 2 ? 0.82 : 1)), 9 * s);
    case 'scallop': { const n = 14; let p = ''; const pts = ring(n, r * 0.9, -Math.PI / 2); for (let i = 0; i < n; i++) { const a = pts[i], b = pts[(i + 1) % n], m = (-Math.PI / 2) + ((i + 0.5) / n) * Math.PI * 2; p += `${i ? '' : `M${P2(a[0])},${P2(a[1])}`} Q${P2(CX + Math.cos(m) * r * 1.1)},${P2(CY + Math.sin(m) * r * 1.1)} ${P2(b[0])},${P2(b[1])} `; } return p + 'Z'; }
    case 'shield': return roundPoly(sc([[22, 58], [100, 44], [178, 58], [174, 142], [100, 222], [26, 142]]), 24 * s);
    case 'crest': return roundPoly(sc([[22, 52], [62, 66], [100, 46], [138, 66], [178, 52], [172, 150], [100, 222], [28, 150]]), 14 * s);
    case 'crown': return roundPoly(sc([[24, 56], [62, 82], [100, 44], [138, 82], [176, 56], [170, 196], [100, 220], [30, 196]]), 12 * s);
    case 'banner': return roundPoly(sc([[26, 50], [174, 50], [174, 214], [100, 186], [26, 214]]), 18 * s);
    case 'tablet': return roundPoly(sc([[22, 54], [178, 54], [178, 212], [22, 212]]), 34 * s);
    case 'squircle': return roundPoly(sc([[20, 50], [180, 50], [180, 214], [20, 214]]), 52 * s);
    case 'phone': return roundPoly(sc([[36, 44], [164, 44], [164, 220], [36, 220]]), 28 * s);
    case 'peak': return roundPoly(sc([[100, 40], [140, 92], [186, 210], [14, 210], [60, 92]]), 22 * s);
    case 'drop': { const t = CY - r * 1.12, b = CY + r * 0.98; return `M${CX},${P2(t)} C${P2(CX + r * 0.38)},${P2(t + r * 0.5)} ${P2(CX + r * 0.98)},${P2(CY + r * 0.02)} ${P2(CX + r * 0.94)},${P2(CY + r * 0.36)} C${P2(CX + r * 0.88)},${P2(b)} ${P2(CX - r * 0.88)},${P2(b)} ${P2(CX - r * 0.94)},${P2(CY + r * 0.36)} C${P2(CX - r * 0.98)},${P2(CY + r * 0.02)} ${P2(CX - r * 0.38)},${P2(t + r * 0.5)} ${CX},${P2(t)}Z`; }
    case 'mihrab': { const x0 = CX - r * 0.94, x1 = CX + r * 0.94, yb = CY + r * 1.0, ys = CY - r * 0.2, ya = CY - r * 1.12, rb = 18 * s; return `M${P2(x0 + rb)},${P2(yb)} Q${P2(x0)},${P2(yb)} ${P2(x0)},${P2(yb - rb)} L${P2(x0)},${P2(ys)} C${P2(x0)},${P2(ys - (ys - ya) * 0.6)} ${P2(CX - r * 0.2)},${P2(ya + 14 * s)} ${CX},${P2(ya)} C${P2(CX + r * 0.2)},${P2(ya + 14 * s)} ${P2(x1)},${P2(ys - (ys - ya) * 0.6)} ${P2(x1)},${P2(ys)} L${P2(x1)},${P2(yb - rb)} Q${P2(x1)},${P2(yb)} ${P2(x1 - rb)},${P2(yb)} Z`; }
    case 'cave': { const x0 = CX - r * 1.0, x1 = CX + r * 1.0, yb = CY + r * 1.0, rb = 16 * s; return `M${P2(x0 + rb)},${P2(yb)} Q${P2(x0)},${P2(yb)} ${P2(x0)},${P2(yb - rb)} L${P2(x0 + r * 0.04)},${P2(CY + r * 0.1)} C${P2(x0 + r * 0.1)},${P2(CY - r * 1.2)} ${P2(x1 - r * 0.1)},${P2(CY - r * 1.2)} ${P2(x1 - r * 0.04)},${P2(CY + r * 0.1)} L${P2(x1)},${P2(yb - rb)} Q${P2(x1)},${P2(yb)} ${P2(x1 - rb)},${P2(yb)} Z`; }
    case 'rainbow': { const x0 = CX - r * 1.06, x1 = CX + r * 1.06, yb = CY + r * 0.98, rb = 20 * s; return `M${P2(x0 + rb)},${P2(yb)} Q${P2(x0)},${P2(yb)} ${P2(x0)},${P2(yb - rb)} L${P2(x0)},${P2(CY)} A${P2(r * 1.06)},${P2(r * 1.06)} 0 0 1 ${P2(x1)},${P2(CY)} L${P2(x1)},${P2(yb - rb)} Q${P2(x1)},${P2(yb)} ${P2(x1 - rb)},${P2(yb)} Z`; }
    case 'lantern': return roundPoly(sc([[100, 40], [134, 66], [174, 104], [166, 190], [128, 220], [72, 220], [34, 190], [26, 104], [66, 66]]), 18 * s);
    case 'cloud': { const k2 = (x: number, y: number) => `${P2(CX + (x - CX) * s)},${P2(CY + (y - CY) * s)}`; return `M${k2(40, 214)} C${k2(8, 214)} ${k2(6, 160)} ${k2(30, 148)} C${k2(14, 108)} ${k2(52, 74)} ${k2(80, 88)} C${k2(90, 46)} ${k2(150, 44)} ${k2(158, 92)} C${k2(196, 92)} ${k2(200, 146)} ${k2(176, 156)} C${k2(198, 180)} ${k2(188, 214)} ${k2(160, 214)} Z`; }
    case 'bubble': { const k2 = (x: number, y: number) => `${P2(CX + (x - CX) * s)},${P2(CY + (y - CY) * s)}`; return `M${k2(100, 46)} C${k2(160, 46)} ${k2(186, 86)} ${k2(186, 128)} C${k2(186, 172)} ${k2(156, 204)} ${k2(108, 206)} L${k2(66, 226)} L${k2(74, 200)} C${k2(36, 190)} ${k2(14, 162)} ${k2(14, 128)} C${k2(14, 86)} ${k2(40, 46)} ${k2(100, 46)} Z`; }
  }
}

/** A figure as a nested SVG at (x, y), s x its 200 x 262 box; hands in badge units. */
type Face = { tilt?: number; gaze?: [number, number]; look?: { lid?: number; smile?: boolean } };
function person(f: Fig, o: { arms?: [ArmS | null, ArmS | null]; xp?: Xp; x?: number; y?: number; s?: number; lean?: number; face?: Face }) {
  const s = o.s ?? 0.76, x = o.x ?? CX - 100 * s, y = (o.y ?? 0) + 2;
  let svg: string, hands: ([number, number] | null)[] = [null, null];
  if (o.arms) { const fa = figureArms(f, o.arms, o.xp, o.face); svg = fa.svg; hands = fa.hands; } else svg = figureSvg(f, { still: true, plain: true, xp: o.xp, ...o.face });
  svg = svg.replace(/<svg viewBox="0 0 200 262"[^>]*>/, `<svg x="${P2(x)}" y="${P2(y)}" width="${P2(200 * s)}" height="${P2(262 * s)}" viewBox="0 0 200 262" overflow="visible">`)
    .replace(/<rect[^>]*class="fg-shadow"[^>]*\/>/, '').replace(/<ellipse[^>]*class="fg-shadow"[^>]*\/>/, '');
  const L = ((o.lean ?? 0) * Math.PI) / 180, fx = x + 100 * s, fy = y + 210 * s;
  const rot = (px: number, py: number): [number, number] => { const dx = px - fx, dy = py - fy; return [fx + dx * Math.cos(L) - dy * Math.sin(L), fy + dx * Math.sin(L) + dy * Math.cos(L)]; };
  if (o.lean) svg = `<g transform="rotate(${o.lean} ${P2(fx)} ${P2(fy)})">${svg}</g>`;
  const at = (px: number, py: number) => rot(x + px * s, y + py * s);
  return { svg, hands: hands.map((h) => (h ? at(h[0], h[1]) : [CX, CY] as [number, number])), at, s };
}

// ------------------------------------------------------------------------------------------------ small props
const spark = (x: number, y: number, r: number, c = '#fff', o = 1) =>
  `<path d="M${x},${y - r} Q${x + r * 0.16},${y - r * 0.16} ${x + r},${y} Q${x + r * 0.16},${y + r * 0.16} ${x},${y + r} Q${x - r * 0.16},${y + r * 0.16} ${x - r},${y} Q${x - r * 0.16},${y - r * 0.16} ${x},${y - r}Z" fill="${c}" opacity="${o}"/>`;
/** A shape in base + a shade on its lower right + one lit stroke. */
const solid = (d: string, c: M, sh = true) => `<path d="${d}" fill="${c.b}"/>` + (sh ? `<path d="${d}" fill="${c.sh}" clip-path="url(#lowR)"/>` : '');
const FLAME: M = { lt: '#FFE38A', b: '#FF9D2E', sh: '#F2701E', dp: '#C94A12' };
function flame(x: number, y: number, k: number): string {
  const o = `M0,-40 C14,-22 30,-12 28,8 C26,26 12,34 0,34 C-12,34 -26,26 -28,8 C-30,-8 -16,-14 -10,-30 C-6,-20 -2,-16 0,-40Z`;
  const i = `M0,-12 C8,-2 16,6 14,18 C12,28 4,30 0,30 C-4,30 -12,28 -14,18 C-16,8 -6,2 0,-12Z`;
  return `<g transform="translate(${x} ${y}) scale(${k})"><path d="${o}" fill="${FLAME.b}"/><path d="${o}" fill="${FLAME.sh}" clip-path="url(#lowR)"/><path d="${i}" fill="${FLAME.lt}"/><ellipse cx="0" cy="22" rx="6" ry="7" fill="#fff"/></g>`;
}
function wind(x: number, y: number, k: number): string {
  return `<g transform="translate(${x} ${y}) scale(${k})" fill="none" stroke="${INK}" stroke-linecap="round">
    <path d="M0,-14 h-34 q-10,0 -10,-8 q0,-7 8,-7" stroke-width="5" opacity=".9"/><path d="M6,0 h-50" stroke-width="5" opacity=".75"/><path d="M0,14 h-30 q-10,0 -10,8 q0,7 8,7" stroke-width="5" opacity=".9"/></g>`;
}
function lanternP(x: number, y: number, k: number, lit = true, c = '#E8A21E'): string {
  return `<g transform="translate(${x} ${y}) scale(${k})">
    ${lit ? `<circle cx="0" cy="10" r="30" fill="#FFE9A0" opacity=".35"/>` : ''}
    <path d="M-2,-22 q2,-10 4,0" stroke="${c}" stroke-width="3" fill="none"/><path d="M-9,-20 h18 l-3,7 h-12 Z" fill="${c}"/>
    <path d="M-12,-13 h24 l5,16 -5,22 h-24 l-5,-22 Z" fill="${c}"/>
    <path d="M-8,-10 h16 l3,13 -3,18 h-16 l-3,-18 Z" fill="${lit ? '#FFF1B8' : '#6C5A3A'}"/>
    ${lit ? `<ellipse cx="0" cy="8" rx="4" ry="7" fill="#FF9D2E"/><ellipse cx="0" cy="10" rx="2" ry="3.4" fill="#fff"/>` : ''}
    <path d="M0,-10 V21 M-11,3 h22" stroke="${c}" stroke-width="2.2"/><path d="M-12,25 h24 l-4,6 h-16 Z" fill="${c}"/></g>`;
}
export function crescent(x: number, y: number, r: number, c = '#FFE27A'): string {
  return `<path d="M${x},${y - r} A${r},${r} 0 0 0 ${x},${y + r} A${r * 1.3},${r * 1.3} 0 0 1 ${x},${y - r}Z" fill="${c}" transform="rotate(-20 ${x} ${y})"/>`;
}
function sun(x: number, y: number, r: number): string {
  return `<g transform="translate(${x} ${y})">${Array.from({ length: 10 }, (_, i) => `<path d="M0,${-r - 4} l4,-9 h-8z" fill="#FFD84D" transform="rotate(${i * 36})"/>`).join('')}<circle r="${r}" fill="#FFC21E"/><circle r="${r * 0.68}" fill="#FFE27A"/></g>`;
}
function rubHizb(x: number, y: number, r: number, c: M): string {
  const sq = (a: number) => `<rect x="${-r * 0.7}" y="${-r * 0.7}" width="${r * 1.4}" height="${r * 1.4}" rx="${r * 0.08}" transform="rotate(${a})"/>`;
  return `<g transform="translate(${x} ${y})"><g fill="${c.dp}" transform="translate(0 4)">${sq(0)}${sq(45)}</g><g fill="${c.b}">${sq(0)}${sq(45)}</g><circle r="${r * 0.52}" fill="${c.lt}"/><circle r="${r * 0.36}" fill="${c.b}"/></g>`;
}
function marker(x: number, y: number, r: number, n: string): string {
  // the end-of-ayah rosette (not Quran text): a ring of petals round a number
  return `<g transform="translate(${x} ${y})">${Array.from({ length: 8 }, (_, i) => `<ellipse cx="0" cy="${-r * 0.86}" rx="${r * 0.32}" ry="${r * 0.22}" fill="#2BA878" transform="rotate(${i * 45})"/>`).join('')}
    <circle r="${r * 0.8}" fill="#FFF6D8"/><circle r="${r * 0.8}" fill="none" stroke="#2BA878" stroke-width="2.2"/><text y="${r * 0.36}" text-anchor="middle" font-family="Nunito, ArabicUI, sans-serif" font-weight="900" font-size="${r * 1.0}" fill="#1E7A58">${n}</text></g>`;
}
function books(x: number, y: number): string {
  const bk = (y0: number, w: number, c: string, sh: string, rot: number) => `<g transform="rotate(${rot} ${x} ${y0})"><rect x="${x - w / 2}" y="${y0 - 11}" width="${w}" height="11" rx="2.5" fill="${c}"/><rect x="${x - w / 2}" y="${y0 - 4}" width="${w}" height="4" rx="1.5" fill="${sh}"/><rect x="${x - w / 2 + 4}" y="${y0 - 8.5}" width="${w - 12}" height="4" rx="1" fill="#FFF8E8"/></g>`;
  return bk(y, 64, '#4EA8F5', '#3189DA', 0) + bk(y - 12, 58, '#3CC37A', '#2BA663', -5) + bk(y - 25, 52, '#FF7A59', '#E0573A', 9);
}
function teaGlass(x: number, y: number): string {
  return `<g transform="translate(${x} ${y})"><path d="M-8,-14 h16 l-3,22 h-10 Z" fill="#FFFFFF" opacity=".85"/><path d="M-6.5,-8 h13 l-2.2,15 h-8.6 Z" fill="#C2541E"/><ellipse cx="0" cy="9" rx="11" ry="3" fill="#E0B24A"/>
    <path d="M-3,-20 q-4,-6 0,-12 M4,-20 q-4,-6 0,-12" stroke="#fff" stroke-width="2.4" fill="none" stroke-linecap="round" opacity=".7"/></g>`;
}
function headphones(cx: number, cy: number, w: number): string {
  return `<path d="M${cx - w},${cy + 4} C${cx - w},${cy - w * 1.35} ${cx + w},${cy - w * 1.35} ${cx + w},${cy + 4}" stroke="#3A3D4A" stroke-width="7" fill="none" stroke-linecap="round"/>
    <rect x="${cx - w - 9}" y="${cy - 6}" width="15" height="26" rx="7" fill="#FF6B6B"/><rect x="${cx + w - 6}" y="${cy - 6}" width="15" height="26" rx="7" fill="#FF6B6B"/>
    <rect x="${cx - w - 9}" y="${cy + 8}" width="15" height="12" rx="6" fill="#E04848"/><rect x="${cx + w - 6}" y="${cy + 8}" width="15" height="12" rx="6" fill="#E04848"/>`;
}
/** Recitation reaching an ear: three arcs widening away from it and a small ayah marker riding them. */
function soundIn(x: number, y: number, sd: number): string {
  return [7, 13, 19].map((r, i) => `<path d="M${x + sd * r * 0.5},${y - r} a${r},${r} 0 0 ${sd > 0 ? 1 : 0} 0,${2 * r}" stroke="#fff" stroke-width="4.5" fill="none" stroke-linecap="round" opacity="${0.95 - i * 0.25}"/>`).join('');
}
function zs(x: number, y: number): string {
  return [[0, 0, 15], [14, -16, 11], [24, -30, 8]].map(([dx, dy, f]) => `<text x="${x + dx}" y="${y + dy}" font-family="Nunito, sans-serif" font-weight="1000" font-size="${f}" fill="#fff" opacity=".9">z</text>`).join('');
}
function cat(x: number, y: number, k: number): string {
  const C = { lt: '#FFC68A', b: '#F5A04E', sh: '#D67E2C', dp: '#A85E1A' };
  return `<g transform="translate(${x} ${y}) scale(${k})"><path d="M-30,6 C-34,-14 -12,-22 8,-19 C28,-16 36,-4 31,7 C25,14 -26,14 -30,6Z" fill="${C.b}"/>
    <path d="M28,6 C40,4 42,-8 33,-10" stroke="${C.sh}" stroke-width="6" stroke-linecap="round" fill="none"/>
    <path d="M-32,0 C-36,-14 -22,-21 -13,-16 C-6,-11 -8,3 -18,5 C-25,6 -30,4 -32,0Z" fill="${C.b}"/>
    <path d="M-30,-11 L-30,-23 L-23,-16Z" fill="${C.b}"/><path d="M-17,-18 L-12,-28 L-10,-16Z" fill="${C.b}"/>
    <path d="M-28,-7 q3,2 6,0 M-19,-7 q3,2 6,0" stroke="${C.dp}" stroke-width="1.8" stroke-linecap="round" fill="none"/>
    ${[-4, 6, 16].map((dx) => `<path d="M${dx},-16 q3,5 0,10" stroke="${C.sh}" stroke-width="2.4" stroke-linecap="round" fill="none"/>`).join('')}
    <text x="-6" y="-26" font-family="Nunito, ArabicUI, sans-serif" font-weight="900" font-size="11" fill="#fff" opacity=".9">z</text></g>`;
}
function bird(x: number, y: number, k: number): string {
  return `<g transform="translate(${x} ${y}) scale(${k})"><path d="M-14,0 C-14,-16 10,-18 14,-6 L22,-8 L16,0 C14,10 -14,10 -14,0Z" fill="#4FC3F7"/>
    <path d="M-12,-2 C-6,-6 4,-4 6,2 C0,4 -8,4 -12,-2Z" fill="#2A9CD6"/><circle cx="3" cy="-7" r="2.2" fill="#1E2A44"/><path d="M14,-8 L21,-6 L14,-3Z" fill="#F2A21E"/>
    <path d="M-4,8 v4 M2,8 v4" stroke="#F2A21E" stroke-width="2" stroke-linecap="round"/></g>`;
}
function smoke(x: number, y: number): string {
  // Two soft wisps of incense curling up (no shape at the end: a heart there read as a balloon on a string).
  return `<path d="M${x},${y} C${x + 14},${y - 12} ${x - 8},${y - 26} ${x + 8},${y - 40} C${x + 18},${y - 50} ${x + 8},${y - 58} ${x + 14},${y - 66}" stroke="#fff" stroke-width="5.5" fill="none" stroke-linecap="round" opacity=".75"/>
    <path d="M${x - 4},${y - 4} C${x - 16},${y - 16} ${x + 2},${y - 28} ${x - 8},${y - 42}" stroke="#fff" stroke-width="4" fill="none" stroke-linecap="round" opacity=".5"/>`;
}
function mabkhara(x: number, y: number): string {
  return `<g transform="translate(${x} ${y})"><path d="M-16,-8 h32 l-6,14 h-20 Z" fill="#C98A3A"/><path d="M-16,-8 h32 l-2,4 h-28 Z" fill="#E8B25E"/><path d="M-6,6 h12 l4,12 h-20 Z" fill="#A86A26"/>
    <path d="M-10,-12 q10,-8 20,0" fill="#E8B25E"/><circle cx="0" cy="-12" r="3" fill="#FF8A3A"/></g>`;
}
function brick(x: number, y: number, k = 1): string {
  // A sandstone block like the wall's (a gold block with a glint read as a gold bar), mortar line on its face.
  return `<g transform="translate(${x} ${y}) scale(${k})"><path d="M-22,-8 L14,-14 L24,-6 L-12,0 Z" fill="#FCE9C4"/><path d="M-22,-8 L-12,0 L-12,12 L-22,4 Z" fill="#C99A5E"/><path d="M-12,0 L24,-6 L24,6 L-12,12 Z" fill="#EFCF96"/><path d="M-12,6 L24,0" stroke="#D9B27A" stroke-width="1.6"/></g>`;
}
function wall(x: number, y: number): string {
  const b = (bx: number, by: number) => `<rect x="${bx}" y="${by}" width="26" height="12" rx="2.5" fill="#EFCF96"/><rect x="${bx}" y="${by + 8}" width="26" height="4" rx="1.5" fill="#C99A5E"/>`;
  return `<g transform="translate(${x} ${y})">${b(0, 0)}${b(28, 0)}${b(14, -14)}${b(-14, -14)}${b(0, -28)}</g>`;
}
function cloth(x: number, y: number): string {
  return `<path d="M${x - 10},${y - 6} q10,-8 20,0 q-2,10 -10,14 q-8,-4 -10,-14Z" fill="#7FD3F5"/><path d="M${x - 6},${y - 2} q6,-4 12,0" stroke="#fff" stroke-width="2" fill="none" opacity=".7"/>`;
}
function pillow(x: number, y: number): string {
  return `<g transform="translate(${x} ${y})"><path d="M-34,-18 Q0,-26 34,-18 Q40,0 34,18 Q0,26 -34,18 Q-40,0 -34,-18Z" fill="#B8C6FF"/><path d="M-34,6 Q0,14 34,6 Q36,12 34,18 Q0,26 -34,18 Q-36,12 -34,6Z" fill="#94A6F0"/>${[[-14, -6], [8, -10], [16, 4]].map(([a, b]) => `<circle cx="${a}" cy="${b}" r="2.4" fill="#fff" opacity=".8"/>`).join('')}</g>`;
}
function clipboard(x: number, y: number, rot = -8): string {
  return `<g transform="translate(${x} ${y}) rotate(${rot})"><rect x="-22" y="-28" width="44" height="56" rx="6" fill="#C98A3A"/><rect x="-18" y="-22" width="36" height="46" rx="3" fill="#FFFDF6"/><rect x="-9" y="-32" width="18" height="9" rx="3" fill="#97A8BC"/>
    ${[-12, 0, 12].map((yy) => `<path d="M-12,${yy} l4,4 7,-8" stroke="#2BB673" stroke-width="3.4" fill="none" stroke-linecap="round" stroke-linejoin="round"/><rect x="2" y="${yy - 2}" width="12" height="3.4" rx="1.7" fill="#C9D3DC"/>`).join('')}</g>`;
}
function flag(x: number, y: number, c = '#FF5C7A'): string {
  return `<g transform="translate(${x} ${y})"><rect x="-2" y="-60" width="5" height="64" rx="2.5" fill="#8C5A2E"/><path d="M3,-58 C18,-64 28,-50 46,-56 L40,-42 L46,-28 C28,-22 18,-36 3,-30 Z" fill="${c}"/><path d="M3,-36 C18,-42 28,-28 44,-32 L46,-28 C28,-22 18,-36 3,-30 Z" fill="#D63A5C"/><circle cx="0.5" cy="-62" r="4.5" fill="#FFC800"/></g>`;
}
function mountains(y: number, c1: string, c2: string): string {
  return `<path d="M0,${y} L46,${y - 60} L74,${y - 30} L104,${y - 78} L150,${y - 18} L176,${y - 44} L210,${y} Z" fill="${c1}"/><path d="M92,${y - 62} L104,${y - 78} L116,${y - 60} L108,${y - 64} L102,${y - 58} Z M36,${y - 46} L46,${y - 60} L56,${y - 46} L48,${y - 50}Z" fill="#fff" opacity=".85"/><path d="M0,${y} L60,${y - 24} L120,${y - 6} L210,${y - 30} L210,${y} Z" fill="${c2}"/>`;
}
function medal(x: number, y: number, k: number, place = '3'): string {
  const c = place === '1' ? METAL[2] : place === '2' ? METAL[1] : METAL[0];
  return `<g transform="translate(${x} ${y}) scale(${k})"><circle r="16" fill="${c.dp}" transform="translate(0 2)"/><circle r="16" fill="${c.b}"/><circle r="11" fill="${c.lt}"/><text y="6" text-anchor="middle" font-family="Nunito, ArabicUI, sans-serif" font-weight="1000" font-size="17" fill="${c.dp}">${place}</text></g>`;
}
function ribbonV(x0: number, y0: number, x1: number, y1: number): string {
  return `<path d="M${x0 - 10},${y0} L${x1 - 6},${y1} L${x1 + 6},${y1} L${x0 + 10},${y0}" fill="#3D8BF0"/><path d="M${x0 - 3},${y0} L${x1 - 2},${y1} L${x1 + 2},${y1} L${x0 + 3},${y0}" fill="#fff" opacity=".7"/>`;
}
function trophy(x: number, y: number, k: number): string {
  const G = METAL[2];
  return `<g transform="translate(${x} ${y}) scale(${k})"><path d="M-30,-30 C-50,-30 -48,2 -24,4" stroke="${G.sh}" stroke-width="7" fill="none"/><path d="M30,-30 C50,-30 48,2 24,4" stroke="${G.sh}" stroke-width="7" fill="none"/>
    <path d="M-34,-40 H34 C34,0 18,32 0,34 C-18,32 -34,0 -34,-40Z" fill="${G.b}"/><path d="M0,-40 H34 C34,0 18,32 0,34Z" fill="${G.sh}"/><ellipse cx="0" cy="-40" rx="34" ry="6" fill="${G.dp}"/>
    <path d="M-6,32 H6 L8,52 H-8Z" fill="${G.sh}"/><path d="M-20,52 H20 L16,64 H-16Z" fill="${G.b}"/><path d="M-22,-30 C-22,-12 -18,0 -10,10" stroke="#FFF7CC" stroke-width="4" fill="none" stroke-linecap="round"/>
    <path d="M0,-26 l4,9 10,1 -7,7 2,10 -9,-5 -9,5 2,-10 -7,-7 10,-1Z" fill="${G.lt}"/>${spark(26, -22, 7)}</g>`;
}
function phone(x: number, y: number, k: number): string {
  return `<g transform="translate(${x} ${y}) scale(${k})"><rect x="-16" y="-28" width="32" height="56" rx="7" fill="#2A2C36"/><rect x="-13" y="-23" width="26" height="44" rx="4" fill="#FF8A65"/><path d="M-13,10 L-2,0 L6,8 L13,2 V21 H-13Z" fill="#FFD3A8"/>
    <path d="M-4,-10 L6,-4 L-4,2 Z" fill="#fff"/><circle cx="8" cy="-18" r="3" fill="#FF3B3B"/></g>`;
}
function plane(x: number, y: number, k: number): string {
  return `<g transform="translate(${x} ${y}) scale(${k}) rotate(-18)"><path d="M-26,0 L30,-12 L-8,10 Z" fill="#fff"/><path d="M-8,10 L30,-12 L-4,18 Z" fill="#D8E6F2"/><path d="M-26,0 L-8,10 L-12,2 Z" fill="#B9CCDD"/></g>`;
}
function heart(x: number, y: number, k: number, c = '#FF6B9A'): string {
  return `<g transform="translate(${x} ${y}) scale(${k})"><path d="M0,6 c-8,-11 -22,-2 -13,9 l13,11 13,-11 c9,-11 -5,-20 -13,-9Z" fill="${c}"/><path d="M-9,8 c-1,-3 1,-6 5,-5" stroke="#fff" stroke-width="2.4" fill="none" stroke-linecap="round" opacity=".7"/></g>`;
}
function coin(x: number, y: number, k: number): string {
  const G = METAL[2];
  return `<g transform="translate(${x} ${y}) scale(${k})">${ribbonV(0, -26, 0, -12)}<circle r="13" fill="${G.dp}" transform="translate(0 1.6)"/><circle r="13" fill="${G.b}"/><path d="M0,-8 l2.4,5.4 5.8,.6 -4.4,4 1.3,5.8 -5.1,-3 -5.1,3 1.3,-5.8 -4.4,-4 5.8,-.6Z" fill="${G.lt}"/></g>`;
}
const stars = (pts: number[][], c = '#fff') => pts.map(([x, y, r]) => spark(x, y, r ?? 4, c, 0.9)).join('');
const dots = (pts: number[][], c = '#fff', o = 0.7) => pts.map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r ?? 2.2}" fill="${c}" opacity="${o}"/>`).join('');

// ------------------------------------------------------------------------------------------------ the families
type Scene = { arms?: [ArmS | null, ArmS | null]; xp?: Xp; face?: Face; hold?: number; pose?: number; s?: number; y?: number; x?: number; lean?: number;
  back?: (p: ReturnType<typeof person>) => string; front?: (p: ReturnType<typeof person>) => string; over?: (p: ReturnType<typeof person>) => string };
export type Fam = { id: string; name: string; shape: Shape; c: [string, string, string]; tiers: string[]; scene: Scene; cast?: Partial<Fig> };
const FAMS: Fam[] = [
  { id: 'streak', name: 'Steady flame', shape: 'drop', c: ['#FF7A3D', '#FFB26B', '#C2410C'], tiers: ['7', '30', '100', '180', '365'], scene: {
    xp: 'happy', lean: 10, arms: [{ x: -50, y: 150, hand: 'cup', elbow: [-100, 166], front: true }, { x: 52, y: 118, hand: 'palm', elbow: [104, 156], front: true }],
    front: (p) => flame((p.hands[0][0] + p.hands[1][0]) / 2 - 6, p.hands[0][1] - 24, 1.0), over: () => wind(198, 112, 0.95) } },
  { id: 'pages', name: 'Pages read', shape: 'tablet', c: ['#1FA58C', '#6FDCC5', '#0E6F5E'], tiers: ['10', '100', '604', '2K', '6K'], scene: {
    hold: 3, xp: 'happy', face: { tilt: 6, gaze: [0, 0.85], look: { lid: 0.16, smile: true } }, y: -14, s: 0.74, back: () => dots([[40, 90], [164, 84], [150, 120]], '#BFF5E8'), over: () => teaGlass(170, 176) } },
  { id: 'surahs', name: 'Surahs finished', shape: 'khatam', c: ['#2E9E5B', '#7BDA9C', '#1B6B3C'], tiers: ['1', '10', '30', '60', '114'], scene: {
    hold: 2, xp: 'excited', lean: -6, back: () => stars([[38, 100, 6], [164, 92, 7], [156, 140, 4]], '#FFF3B0'), over: () => stars([[146, 132, 5]], '#FFE680') } },
  { id: 'juz', name: 'Juz completed', shape: 'octagon', c: ['#4A55C9', '#8E98F2', '#2B3290'], tiers: ['1', '5', '10', '20', '30'], scene: {
    xp: 'laugh', arms: [{ x: -44, y: 122, hand: 'grip', elbow: [-98, 150], front: true }, { x: 44, y: 122, hand: 'grip', elbow: [98, 150], front: true }],
    back: () => stars([[34, 96, 6], [168, 92, 7], [36, 156, 4], [168, 156, 4]], '#DDE2FF'),
    front: (p) => rubHizb((p.hands[0][0] + p.hands[1][0]) / 2, p.hands[0][1] - 4, 34, METAL[2]) + stars([[p.hands[1][0] + 18, p.hands[1][1] - 40, 6]], '#FFF3B0') } },
  { id: 'kahf', name: 'Al-Kahf Fridays', shape: 'cave', c: ['#C98B4A', '#F0C285', '#8A5626'], tiers: ['1', '4', '12', '26', '52'], scene: {
    xp: 'peace', face: { tilt: 8 }, lean: -4,
    arms: [{ x: -62, y: 150, elbow: [-96, 118], front: true }, { x: 70, y: 100, hand: 'grip', elbow: [100, 146], front: true }],
    back: () => `<path d="M30,230 C30,110 170,110 170,230Z" fill="#6E4320" opacity=".45"/>` + sun(100, 78, 13),
    front: (p) => mabkhara(p.hands[1][0], p.hands[1][1] - 6), over: (p) => smoke(p.hands[1][0] + 2, p.hands[1][1] - 20) } },
  { id: 'listen', name: 'Hours of recitation', shape: 'hexagon', c: ['#2F7FD6', '#7DB9F2', '#1C548F'], tiers: ['1', '10', '50', '200', '500'], scene: {
    xp: 'peace', face: { tilt: -9 }, lean: 5, arms: [{ x: -10, y: 112, elbow: [-74, 146], front: true }, null],
    back: () => [52, 74].map((r, i) => `<path d="M${100 - r},${70} a${r},${r} 0 0 0 0,${70}" stroke="#CDE6FF" stroke-width="4.5" fill="none" opacity="${0.75 - i * 0.3}" stroke-linecap="round"/><path d="M${100 + r},${70} a${r},${r} 0 0 1 0,${70}" stroke="#CDE6FF" stroke-width="4.5" fill="none" opacity="${0.75 - i * 0.3}" stroke-linecap="round"/>`).join(''),
    front: (p) => { const [hx, hy] = p.at(100, 74); return headphones(hx, hy, 42 * p.s); },
    over: (p) => { const [hx, hy] = p.at(100, 74), w = 42 * p.s; return soundIn(hx - w - 14, hy + 8, -1) + marker(hx - w - 26, hy - 30, 10, ''); } } },
  { id: 'lessons', name: 'Lessons passed', shape: 'diamond', c: ['#E2558A', '#F79BBE', '#A82E5E'], tiers: ['1', '25', '100', '300', '1K'], scene: {
    xp: 'happy', face: { tilt: -6 }, lean: -11, arms: [{ x: -118, y: 70, hand: 'palm', bend: 0.3 }, { x: 118, y: 70, hand: 'palm', bend: 0.3 }], y: 10,
    over: (p) => { const [x, y] = p.at(100, KID ? 66 : 40); return books(x, y); } } },
  { id: 'memo', name: 'Ayat memorised', shape: 'circle', c: ['#7A55D8', '#B49BF5', '#4E2FA0'], tiers: ['10', '100', '500', '1.5K', '6K'], scene: {
    xp: 'think', lean: 8, arms: [null, { x: 22, y: 62, elbow: [82, 116], front: true }],
    over: () => marker(30, 74, 13, '١') + marker(170, 66, 15, '٢') + marker(176, 118, 11, '٣') } },
  { id: 'trees', name: 'Surahs by heart', shape: 'shield', c: ['#D9A21B', '#FFD866', '#94680A'], tiers: ['1', '5', '15', '38', '114'], scene: {
    xp: 'thanks', face: { tilt: 8 }, lean: -3, arms: [{ x: 4, y: 116, elbow: [-90, 140], front: true }, { x: 26, y: 122, elbow: [92, 146], front: true }],
    back: () => `<ellipse cx="100" cy="176" rx="74" ry="34" fill="#FFF1B0" opacity=".45"/>` + dots([[40, 110, 3], [160, 104, 3], [52, 160, 2.4], [150, 162, 2.4]], '#FFF7D6', 0.9),
    front: (p) => { const [x, y] = p.at(124, 150); return coin(x, y, 0.95); } } },
  { id: 'water', name: 'Surah reviews', shape: 'mihrab', c: ['#159C9A', '#62D6CF', '#0B6463'], tiers: ['5', '25', '100', '300', '1K'], scene: {
    xp: 'happy', lean: 6, arms: [{ x: -70, y: 140, hand: 'grip', elbow: [-100, 160], front: true }, { x: -20, y: 118, hand: 'fist', elbow: [80, 150], front: true }],
    front: (p) => lanternP(p.hands[0][0] + 4, p.hands[0][1] - 26, 1.25, true, '#E8A21E') + cloth(p.hands[1][0] - 8, p.hands[1][1] - 4) + stars([[p.hands[0][0] + 30, p.hands[0][1] - 56, 6], [p.hands[0][0] - 20, p.hands[0][1] - 50, 4]], '#FFF3B0') } },
  { id: 'strong', name: 'Pages held strong', shape: 'banner', c: ['#D9573B', '#F59A7E', '#93321D'], tiers: ['1', '10', '50', '200', '604'], scene: {
    xp: 'happy', lean: -8, arms: [{ x: -62, y: 150, elbow: [-96, 118], front: true }, { x: 78, y: 26, hand: 'palm', elbow: [104, 96] }],
    back: () => wall(18, 186), over: (p) => brick(p.hands[1][0] - 2, p.hands[1][1] - 14, 1.15) } },
  { id: 'dhikr', name: 'Dhikr', shape: 'scallop', c: ['#1F9E73', '#6CDBB2', '#0F6B4C'], tiers: ['1K', '10K', '50K', '100K', '500K'], scene: {
    hold: 1, xp: 'kind', face: { tilt: 8, gaze: [0.45, 0.5], look: { lid: 0.08 } }, lean: 6, back: () => dots([[38, 104, 3], [162, 96, 3], [48, 150, 2.4]], '#BFF5DE'), over: () => bird(150, 30, 1.25) } },
  { id: 'adhkar', name: 'Adhkar sessions', shape: 'heptagon', c: ['#3FA9E0', '#9AD8F7', '#1F6E9E'], tiers: ['7', '30', '100', '365', '1K'], scene: {
    xp: 'dua', face: { tilt: -6 }, lean: 4, arms: [{ x: -27, y: 100, hand: 'cup', elbow: [-88, 140], front: true }, { x: 27, y: 100, hand: 'cup', elbow: [88, 140], front: true }],
    over: () => sun(26, 66, 15) + crescent(176, 64, 15, '#FFF1B0') + stars([[186, 96, 3.5], [160, 50, 2.6]]) } },
  { id: 'lanterns', name: "Du'a lanterns", shape: 'lantern', c: ['#5B3FBF', '#9C86F2', '#35227F'], tiers: ['10', '100', '500', '1.5K', '5K'], scene: {
    xp: 'happy', lean: -8, arms: [{ x: -62, y: 150, elbow: [-96, 118], front: true }, { x: 100, y: -30, hand: 'grip', bend: 0.4 }],
    back: () => stars([[34, 96, 4], [60, 70, 3], [164, 150, 3.5]]), over: (p) => lanternP(p.hands[1][0], p.hands[1][1] + 34, 1.2) } },
  { id: 'nights', name: 'Peaceful nights', shape: 'cloud', c: ['#2C3E8F', '#6476D6', '#18245C'], tiers: ['7', '30', '100', '180', '365'], scene: {
    xp: 'peace', face: { tilt: 13 }, lean: 6, arms: [{ x: 30, y: 104, elbow: [-78, 130], front: true }, { x: -30, y: 108, elbow: [78, 136], front: true }],
    back: () => crescent(162, 84, 16) + stars([[36, 100, 4], [56, 78, 3], [178, 124, 3]]), front: (p) => { const [x, y] = p.at(108, 140); return pillow(x, y); },
    over: () => zs(146, 62) } },
  { id: 'fullday', name: 'Days full of light', shape: 'rainbow', c: ['#F2A516', '#FFD36B', '#B26F00'], tiers: ['1', '7', '30', '100', '365'], scene: {
    // She strings up the day's seven lanterns between her hands (a ring of them round her head read as a halo).
    xp: 'happy', face: { tilt: -7 }, lean: -4, y: 2,
    arms: [{ x: -108, y: 100, hand: 'grip', elbow: [-118, 132], front: true }, { x: 108, y: 92, hand: 'grip', elbow: [118, 126], front: true }],
    front: (p) => { const [a, b] = p.hands, cx = (a[0] + b[0]) / 2, cy = Math.max(a[1], b[1]) + 34;
      const at = (t: number) => [(1 - t) ** 2 * a[0] + 2 * t * (1 - t) * cx + t * t * b[0], (1 - t) ** 2 * a[1] + 2 * t * (1 - t) * cy + t * t * b[1]];
      return `<path d="M${a[0]},${a[1]} Q${cx},${cy} ${b[0]},${b[1]}" stroke="#8C5A2E" stroke-width="2.4" fill="none"/>`
        + Array.from({ length: 7 }, (_, i) => { const [x, y] = at((i + 0.5) / 7); return lanternP(x, y + 17, 0.5); }).join(''); } } },
  { id: 'goals', name: 'Every goal met', shape: 'squircle', c: ['#58B82E', '#A2E27E', '#357A16'], tiers: ['7', '30', '100', '180', '365'], scene: {
    xp: 'wink', lean: 8, arms: [{ x: -80, y: 28, hand: 'thumb', bend: 0.5 }, { x: 56, y: 118, hand: 'grip', elbow: [96, 150], front: true }],
    front: (p) => clipboard(p.hands[1][0] + 8, p.hands[1][1] - 26) } },
  { id: 'weeks', name: 'Weeks of goals', shape: 'peak', c: ['#18A7B5', '#6EDDE6', '#0B6C76'], tiers: ['1', '4', '12', '26', '52'], scene: {
    xp: 'excited', lean: -6, arms: [{ x: 40, y: 110, hand: 'grip', elbow: [-60, 140], front: true }, { x: 54, y: 66, hand: 'grip', elbow: [96, 120], front: true }],
    back: () => `<path d="M0,240 C40,186 160,186 210,240Z" fill="#0F8794"/>`, front: (p) => flag(p.hands[1][0] + 2, p.hands[1][1] + 40) } },
  { id: 'league', name: 'Leagues climbed', shape: 'crest', c: ['#4B6FD6', '#93AEF5', '#2B4394'], tiers: ['1', '2', '3', '4', '5'], scene: {
    xp: 'excited', lean: 8, arms: [{ x: -96, y: -6, hand: 'point', bend: 0.3 }, { x: 74, y: 112, hand: 'grip', elbow: [100, 150], front: true }],
    back: () => mountains(206, '#7A95E8', '#5A78D6') + flag(40, 116, '#FFC800'),
    front: (p) => `<rect x="${p.hands[1][0] - 3}" y="${p.hands[1][1] - 40}" width="6" height="110" rx="3" fill="#8C5A2E"/>` } },
  { id: 'top3', name: 'Top 3 finishes', shape: 'tallhex', c: ['#E0743A', '#F7AE7E', '#9C4417'], tiers: ['1', '3', '10', '25', '50'], scene: {
    xp: 'happy', lean: -8, arms: [{ x: -84, y: -54 }, { x: 22, y: 112, hand: 'grip', elbow: [84, 140], front: true }],
    back: () => `<rect x="20" y="168" width="52" height="60" rx="6" fill="#CBD5E1"/><rect x="128" y="182" width="52" height="50" rx="6" fill="#DC915A"/>` + `<rect x="74" y="150" width="52" height="80" rx="6" fill="#FFC800"/>`,
    front: (p) => { const [nx, ny] = p.at(100, 136); return ribbonV(nx, ny, p.hands[1][0] - 4, p.hands[1][1] - 6) + medal(p.hands[1][0] - 4, p.hands[1][1] + 6, 1.1, '1'); } } },
  { id: 'wins', name: 'Weeks won', shape: 'crown', c: ['#C2386A', '#F27EA6', '#841E44'], tiers: ['1', '2', '5', '10', '25'], scene: {
    xp: 'laugh', lean: -6, arms: [{ x: -62, y: 150, elbow: [-96, 118], front: true }, { x: 84, y: 60, hand: 'grip', bend: 0.4 }],
    back: () => dots([[30, 130, 3], [170, 126, 3]], '#FFD6E4'), over: (p) => trophy(p.hands[1][0] + 2, p.hands[1][1] - 18, 0.62) + stars([[34, 70, 6], [168, 60, 7]], '#FFF3B0') } },
  { id: 'reels', name: 'Reels made', shape: 'phone', c: ['#FF5E57', '#FF9E92', '#B32A26'], tiers: ['1', '10', '50', '150', '500'], scene: {
    xp: 'wink', lean: 6, arms: [{ x: 26, y: 150, hand: 'grip', elbow: [-60, 166], front: true }, { x: 48, y: 156, hand: 'grip', elbow: [96, 170], front: true }],
    front: (p) => phone((p.hands[0][0] + p.hands[1][0]) / 2, p.hands[0][1] - 14, 1.15) } },
  { id: 'shares', name: 'Ayat shared', shape: 'bubble', c: ['#2CA7E8', '#86D3F7', '#16689A'], tiers: ['1', '10', '50', '150', '500'], scene: {
    xp: 'laugh', lean: -10, arms: [{ x: -62, y: 150, elbow: [-96, 118], front: true }, { x: 96, y: 10, hand: 'palm', bend: 0.45 }],
    over: (p) => `<path d="M${p.hands[1][0] + 8},${p.hands[1][1] - 6} C${p.hands[1][0] + 30},${p.hands[1][1] - 40} ${p.hands[1][0] - 20},${p.hands[1][1] - 60} ${p.hands[1][0] + 10},${p.hands[1][1] - 86}" stroke="${INK}" stroke-width="3" stroke-dasharray="6 7" fill="none" stroke-linecap="round" opacity=".85"/>` + plane(p.hands[1][0] + 18, p.hands[1][1] - 96, 0.95) + heart(p.hands[1][0] - 26, p.hands[1][1] - 66, 0.75) } },
];


// ------------------------------------------------------------------------------------------------ the cast
/** Everyday people who play the badges (Marwan 24 Dec 11:14Z: a cast, like Duolingo). Never a prophet, Companion or
 *  story person: neighbours, a grandfather, a grandmother, children. */
const PPL: Record<string, Partial<Fig>> = {
  aisha: { body: 1, head: 4, headC: 5, outfit: 3, outC: 9, skin: 2 },
  maryam: { body: 1, head: 4, headC: 3, outfit: 3, outC: 4, skin: 5 },
  yusuf: { head: 7, headC: 2, beard: 3, outfit: 1, outC: 4, skin: 6 },
  omar: { body: 2, hair: 6, hairC: 0, head: 0, outfit: 2, outC: 7, skin: 4 },
  layla: { body: 3, hair: 5, hairC: 1, head: 0, outfit: 3, outC: 8, skin: 1 },
  grandpa: { age: 1, beard: 2, head: 2, headC: 4, outfit: 0, outC: 1, skin: 3, hairC: 5 },
  grandma: { body: 1, age: 1, head: 4, headC: 7, outfit: 3, outC: 3, skin: 4, glasses: 1 },
};
const CAST: Record<string, Partial<Fig>> = {
  streak: PPL.aisha, pages: PPL.grandpa, surahs: PPL.layla, juz: PPL.omar, kahf: PPL.yusuf, listen: PPL.maryam,
  lessons: PPL.omar, memo: PPL.omar, trees: PPL.grandpa, water: PPL.layla, strong: PPL.yusuf,
  dhikr: PPL.grandma, adhkar: PPL.grandpa, lanterns: PPL.layla, nights: PPL.grandma, fullday: PPL.aisha,
  goals: PPL.maryam, weeks: PPL.omar, league: PPL.yusuf, top3: PPL.maryam, wins: PPL.aisha, reels: PPL.layla, shares: PPL.omar,
};

// ------------------------------------------------------------------------------------------------ the badge
/** Grey for a badge not won yet, on a dark and on a light screen: rim, then face (base, light, deep), then silhouette. */
// 24 Dec critique: the rim and the face were one grey and the silhouette the strongest thing in it, so several read as a
// bottle or a lump. Now the rim stands apart from the face (lighter on a dark screen, darker on a light one), the person
// is a soft shade of the face kept inside its outline, and the light rim no longer fades into a white page.
const LOCK = {
  dark: { m: { lt: '#6A7A82', b: '#56666E', sh: '#46545B', dp: '#222C31' } as M, c: ['#2E393F', '#34414A', '#232D32'], fig: '#4A5A62', num: '#8A9BA4', lock: '#8A9BA4', hole: '#2E393F' },
  light: { m: { lt: '#D2DAE0', b: '#BCC7CE', sh: '#AAB6BE', dp: '#8B99A2' } as M, c: ['#E8EDF0', '#F1F4F6', '#D5DDE2'], fig: '#BCC7CE', num: '#6F7F89', lock: '#7D8C95', hole: '#E8EDF0' },
};
/** The person 12 % larger than the first sketch (24 Dec critique: too small in the badge). */
const BIG = 1.12;
let KID = false;
/** White lines that reach past the outline (wind, a paper plane's path, tier glints) turn slate on a light screen. */
let INK = '#fff';
const PEOPLE = new Map<string, ReturnType<typeof person>>();
const FITS = new Map<string, number>();
/** Locked badges keep the person whole inside the outline (24 Dec: a head cut off flat at the top looked broken): how much
 *  to shrink it about (CX, LOCK_Y) so its top clears the face's top and its sides the face's sides. Measured once per family
 *  from the drawing itself, so a changed cast never pokes out again. */
const LOCK_Y = CY + 50;
function lockFit(key: string, art: string, face: string): number {
  const kept = key ? FITS.get(key) : undefined;
  if (kept) return kept;
  let k = 0.72;
  if (typeof document !== 'undefined') {
    const NS = 'http://www.w3.org/2000/svg', svg = document.createElementNS(NS, 'svg');
    svg.setAttribute('viewBox', '0 0 200 230');
    svg.setAttribute('style', 'position:fixed;left:-9999px;top:0;width:200px;height:230px;visibility:hidden');
    svg.innerHTML = `<g>${art}</g><path d="${face}"/>`;
    document.body.append(svg);
    try {
      const bb = (svg.firstChild as SVGGElement).getBBox(), fp = svg.lastChild as SVGPathElement, len = fp.getTotalLength();
      if (bb.width > 0) {
        // the face's top over the person's middle half, taken at its lowest (a shield's or crown's dip counts)
        const h0 = bb.x + bb.width * 0.25, h1 = bb.x + bb.width * 0.75, bins = new Array<number>(8).fill(999);
        let x0 = 999, x1 = -999;
        for (let i = 0; i < 240; i++) {
          const q = fp.getPointAtLength((i / 240) * len);
          if (q.x > h0 && q.x < h1 && q.y < CY) { const b = Math.min(7, Math.floor(((q.x - h0) / (h1 - h0)) * 8)); bins[b] = Math.min(bins[b], q.y); }
          if (Math.abs(q.y - (bb.y + LOCK_Y) / 2) < 30) { x0 = Math.min(x0, q.x); x1 = Math.max(x1, q.x); }
        }
        const top = Math.max(...bins.filter((y) => y < 999), 0);
        const ky = (LOCK_Y - (top + 12)) / Math.max(1, LOCK_Y - bb.y);
        const half = Math.max(CX - bb.x, bb.x + bb.width - CX), room = x1 > x0 ? Math.min(CX - x0, x1 - CX) - 6 : half;
        k = Math.max(0.5, Math.min(1, ky, room / Math.max(1, half)));
      }
    } catch { /* keep the default */ }
    svg.remove();
  }
  if (key) FITS.set(key, k);
  return k;
}

/** One badge as SVG markup (200 x 230 viewBox). `who` swaps the cast for someone else (the bench's own-character column). */
export function badgeSvg(F: Fam, o: { step: number; earned: boolean; num: string | null; w: number; h?: number; dark?: boolean; who?: Partial<Fig> }): string {
  const { step, earned } = o, id = uid(), small = o.w < 64, L = o.dark === false ? LOCK.light : LOCK.dark;
  const m = earned ? METAL[step] : L.m, S = (d: number) => shapeD(F.shape, d);
  const [cb, cl, cd] = earned ? F.c : L.c;
  const sc = F.scene;
  const f = normalize({ ...DEFAULT, ...(o.who ?? CAST[F.id] ?? {}), hold: sc.hold ?? 0, pose: sc.pose ?? (sc.hold === 3 ? 1 : 0) } as Fig);
  KID = f.body >= 2;
  INK = o.dark === false ? '#8A99A2' : '#fff';
  // The person is the same in every tier, size and theme: drawn once per family (the figure is most of a badge's cost,
  // ~250 ms at 6x CPU), so the rows and the five tiers after the first cost only the rim.
  const pk = o.who ? '' : F.id;
  const p = (pk && PEOPLE.get(pk)) || person(f, { arms: sc.arms, xp: sc.xp, face: sc.face, s: (sc.s ?? 0.76) * BIG, y: sc.y, x: sc.x, lean: sc.lean });
  if (pk) PEOPLE.set(pk, p);
  const face = S(9);
  // rim: the 3D edge under it, the metal, its lit upper-left half, the face inside
  let rim = `<path d="${S(0)}" transform="translate(0 6)" fill="${m.dp}"/><path d="${S(0)}" fill="${m.b}"/><path d="${S(0)}" fill="${m.lt}" clip-path="url(#upL)"/><path d="${S(5)}" fill="${m.sh}"/>`;
  if (earned && step === 4) rim += facets(S(0), S(5)) + `<path d="${S(0)}" fill="none" stroke="#fff" stroke-width="2" opacity=".8"/>`;
  // the face's light sits low, behind the body, never round the head (no halo)
  const inner = `<path d="${face}" fill="${cb}"/><g clip-path="url(#F${id})"><ellipse cx="${CX}" cy="${CY + 46}" rx="98" ry="64" fill="${cl}" opacity=".55"/><ellipse cx="${CX}" cy="${CY + 60}" rx="62" ry="40" fill="${cl}" opacity=".5"/>
    <path d="M-20,250 L120,-20 L150,-20 L10,250Z" fill="#fff" opacity=".08"/>${sc.back && earned && !small ? sc.back(p) : ''}<path d="${face}" fill="none" stroke="${cd}" stroke-width="10" opacity=".35" transform="translate(0 4)"/></g>`;
  // the person: whole above the badge's middle, inside the outline below it (the feet never show)
  const clip = `<clipPath id="P${id}"><path d="${face}"/><rect x="-60" y="-80" width="320" height="${CY + 80}"/></clipPath>`;
  // Small (Stats, claim rows: 36-56 px): the person comes closer, head and hands filling the face, so they don't turn to mush.
  const zoom = (g: string) => (small ? `<g transform="translate(${CX} 92) scale(1.3) translate(${-CX} -92)">${g}</g>` : g);
  const shadow = small ? '' : `<g clip-path="url(#F${id})" opacity=".28"><g transform="translate(6 4)" filter="url(#K${id})">${p.svg}</g></g>`;
  const fig = `<g clip-path="url(#P${id})">${zoom(p.svg + (sc.front ? sc.front(p) : ''))}</g>`;
  let deco = '', rimDeco = '';
  if (earned && step === 1 && !small) rimDeco += along(S(2.5), 26).map(([x, y]) => `<circle cx="${x}" cy="${y + 0.8}" r="2.4" fill="${m.dp}"/><circle cx="${x}" cy="${y}" r="2.4" fill="#fff"/>`).join('');
  if (earned && step >= 2) {
    const gc = step === 2 ? ['#FF5C7A', '#FFB3C2'] : step === 3 ? ['#A560E8', '#E3C6FF'] : ['#DDF8FF', '#FFFFFF'], k = step === 4 ? 1.25 : 1;
    rimDeco += sidePts(S(2.5)).map(([x, y]) => `<g transform="translate(${x} ${y}) scale(${k})"><path d="M0,-12 L9,0 0,12 -9,0Z" fill="${m.dp}" transform="translate(0 3)"/><path d="M0,-12 L9,0 0,12 -9,0Z" fill="${gc[0]}"/><path d="M0,-12 L9,0 0,0Z" fill="${gc[1]}"/>${step === 4 ? '<path d="M0,-12 L-9,0 0,0Z" fill="#9BE3F5"/><path d="M0,12 L9,0 0,0Z" fill="#B8EEFA"/>' : ''}</g>`).join('');
  }
  const gl = (c: string) => (o.dark === false ? m.sh : c);
  if (earned && step === 4 && !small) deco += spark(22, 70, 9, gl('#E4FCFF')) + spark(182, 92, 7, gl('#fff')) + spark(178, 196, 6, gl('#E4FCFF')) + spark(30, 190, 5, gl('#fff'));
  if (earned && step === 3 && !small) deco += spark(24, 84, 7, gl('#EFE8FF')) + spark(180, 186, 6, gl('#fff'));
  if (earned && step >= 2 && !small) deco += laurel(-1, m, step) + laurel(1, m, step);
  const n = o.num ?? '';
  // In a row (under 64 px) the number is what reads: half as big again (a 36 px badge's 7 was ~5 px tall).
  const fs = (n.length <= 2 ? 48 : n.length === 3 ? 44 : n.length === 4 ? 38 : 32) * (small ? 1.5 : 1);
  const num = !n ? '' : earned
    ? `<text x="${CX}" y="${CY + R + 12}" text-anchor="middle" font-family="Nunito, ArabicUI, sans-serif" font-weight="1000" font-size="${fs}" fill="#fff" stroke="${cd}" stroke-width="9" stroke-linejoin="round" paint-order="stroke" letter-spacing="-1">${n}</text>`
    : `<text x="${CX}" y="${CY + R + 12}" text-anchor="middle" font-family="Nunito, ArabicUI, sans-serif" font-weight="1000" font-size="${fs}" fill="${L.num}" stroke="${L.c[2]}" stroke-width="9" stroke-linejoin="round" paint-order="stroke" letter-spacing="-1">${n}</text>`;
  // the lock under the person; on a small empty badge it sits large in the middle, where the person would be
  const lock = earned || n ? '' : `<g transform="translate(${CX} ${small ? `${CY - 10}) scale(1.9)` : `${CY + R + 4})`}"><rect x="-15" y="-6" width="30" height="24" rx="6" fill="${L.lock}"/><path d="M-9,-6 v-6 a9,9 0 0 1 18,0 v6" stroke="${L.lock}" stroke-width="5" fill="none"/><circle cy="5" r="3.4" fill="${L.hole}"/></g>`;
  const silh = earned ? '' : ` filter="url(#G${id})"`;
  // the props round the person only from 64 px (smaller: the person alone, closer)
  const over = sc.over && !small ? sc.over(p) : '';
  // Locked: the person shrunk to fit whole inside the outline, a soft shade of the face; under 64 px only the empty shape
  // and its lock (a person that small reads as a lump).
  let who = `<g${silh}>${earned ? shadow : ''}${fig}${over}</g>`;
  if (!earned) {
    const art = `${p.svg}${sc.front ? sc.front(p) : ''}${over}`, k = small ? 0 : lockFit(o.who ? '' : F.id, art, face);
    who = k ? `<g clip-path="url(#F${id})"><g${silh}><g transform="translate(${CX} ${LOCK_Y}) scale(${k.toFixed(3)}) translate(${-CX} ${-LOCK_Y})">${art}</g></g></g>` : '';
  }
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 230" width="${o.w}" height="${o.h ?? Math.round(o.w * 1.15)}">
  <defs><clipPath id="F${id}"><path d="${face}"/></clipPath>${clip}
    <clipPath id="upL"><path d="M-100,-100 L300,-100 L300,40 L-100,300Z"/></clipPath><clipPath id="lowR"><path d="M60,-60 L80,-60 L80,80 L-80,80Z"/></clipPath>
    <filter id="K${id}"><feFlood flood-color="${cd}"/><feComposite in2="SourceAlpha" operator="in"/></filter>
    <filter id="G${id}"><feFlood flood-color="${L.fig}"/><feComposite in2="SourceAlpha" operator="in"/></filter></defs>
  ${rim}${rimDeco}${inner}${who}${deco}${num}${lock}</svg>`;
}
/** Diamond's rim cut like a crystal: thin facets between the outer edge and the inner one, lit and shaded in turn. */
function facets(outer: string, innerD: string): string {
  const n = 30, a = along(outer, n), b = along(innerD, n);
  let s = '';
  for (let i = 0; i < n; i++) {
    const j = (i + 1) % n;
    s += `<path d="M${a[i][0]},${a[i][1]} L${a[j][0]},${a[j][1]} L${b[j][0]},${b[j][1]} L${b[i][0]},${b[i][1]}Z" fill="${i % 2 ? '#2A86C0' : '#fff'}" opacity="${i % 2 ? 0.22 : 0.42}"/>`;
  }
  return s;
}
/** An olive branch curving up beside the number (side -1 left, 1 right): Gold and up; leaves alternate along the stem. */
function laurel(sd: number, m: M, step: number): string {
  const d = `M${CX + sd * 34},${CY + R + 14} Q${CX + sd * 92},${CY + R + 4} ${CX + sd * 96},${CY + R - 62}`;
  const el = document.createElementNS('http://www.w3.org/2000/svg', 'path'); el.setAttribute('d', d);
  // Diamond's branches grow crystals instead of leaves (its own structure, not Platinum's in another colour)
  const L = el.getTotalLength(), n = step === 2 ? 5 : 6, leaf = step === 4 ? 'M0,0 L6,-9 0,-23 -6,-9Z' : 'M0,0 C5,-5 5,-15 0,-21 C-5,-15 -5,-5 0,0Z';
  let out = `<path d="${d}" stroke="${m.dp}" stroke-width="3.6" fill="none" stroke-linecap="round"/>`;
  for (let i = 0; i < n; i++) {
    const t = 0.18 + (i / (n - 1)) * 0.8, pt = el.getPointAtLength(t * L), pn = el.getPointAtLength(Math.min(L, t * L + 1));
    const ang = (Math.atan2(pn.y - pt.y, pn.x - pt.x) * 180) / Math.PI, side = i % 2 ? 1 : -1;
    const r = ang + 90 + side * 52 * sd;
    out += `<g transform="translate(${P2(pt.x)} ${P2(pt.y)}) rotate(${P2(r)})"><path d="${leaf}" fill="${m.dp}" transform="translate(1.5 1.5)"/><path d="${leaf}" fill="${m.b}"/>${step === 4 ? '<path d="M0,0 L6,-9 0,-23Z" fill="#fff" opacity=".85"/>' : `<path d="M0,-2 C2,-7 2,-13 0,-18 C-1,-12 -1,-7 0,-2Z" fill="${m.lt}"/>`}</g>`;
  }
  return out;
}
/** Where the outline crosses the badge's middle height on the left and right. */
function sidePts(d: string): number[][] {
  const pts = along(d, 120); const near = (side: number) => pts.filter((p) => (p[0] - CX) * side > 0).sort((a, b) => Math.abs(a[1] - (CY + 10)) - Math.abs(b[1] - (CY + 10)))[0];
  return [near(-1), near(1)];
}
/** Points spread along a path. */
// Kept per outline: each getPointAtLength walks the whole path, so 120 points cost ~25 ms a badge (Gold and up), and the
// outline is the same in every tier, size and theme.
const ALONG = new Map<string, number[][]>();
function along(d: string, n: number): number[][] {
  const k = `${n}|${d}`, kept = ALONG.get(k);
  if (kept) return kept;
  const el = document.createElementNS('http://www.w3.org/2000/svg', 'path'); el.setAttribute('d', d);
  const L = el.getTotalLength(), pts = Array.from({ length: n }, (_, i) => { const pt = el.getPointAtLength((i / n) * L); return [P2(pt.x), P2(pt.y)]; });
  ALONG.set(k, pts);
  return pts;
}


// ------------------------------------------------------------------------------------------------ for the app
/** The families in badges.ts order, for the bench. */
export const AWARD_FAMS = FAMS;
/** markup → element (the screen pictures it once, ui/awardSet.ts). */
function svgEl(markup: string): SVGSVGElement {
  const t = document.createElement('template');
  t.innerHTML = markup.trim();
  return t.content.firstElementChild as SVGSVGElement;
}
/** The badge's plain shape in its own colours (rim with its 3D edge, the face; no person, scene or number): laid under the
 *  drawing so a screen shows every badge the moment it opens while the drawings fill in (24 Dec). Drawn with the same
 *  outlines and colours as the drawing's rim, so the drawing lands on it without a seam. */
function shapeSvg(F: Fam, o: AwardOpts): string {
  const L = o.dark === false ? LOCK.light : LOCK.dark, m = o.earned ? METAL[o.step] : L.m, S = (d: number) => shapeD(F.shape, d);
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 230" width="${o.w}" height="${o.h}"><defs><clipPath id="upL"><path d="M-100,-100 L300,-100 L300,40 L-100,300Z"/></clipPath></defs>
  <path d="${S(0)}" transform="translate(0 6)" fill="${m.dp}"/><path d="${S(0)}" fill="${m.b}"/><path d="${S(0)}" fill="${m.lt}" clip-path="url(#upL)"/><path d="${S(5)}" fill="${m.sh}"/><path d="${S(9)}" fill="${o.earned ? F.c[0] : L.c[0]}"/></svg>`;
}
/** Each family's plain shape (see shapeSvg), cheap to draw: no person. */
export const AWARD_SHAPES: Record<string, (o: AwardOpts) => SVGSVGElement> = Object.fromEntries(
  FAMS.map((F) => [F.id, (o: AwardOpts) => svgEl(shapeSvg(F, o))]),
);
/** One drawing per family, in ui/awardSet.ts's AwardDraw shape. */
export const AWARD_DRAWS: Record<string, (o: AwardOpts) => SVGSVGElement> = Object.fromEntries(
  FAMS.map((F) => [F.id, (o: AwardOpts) => svgEl(badgeSvg(F, o))]),
);
