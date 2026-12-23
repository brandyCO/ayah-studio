// Craft round 2 (owner 2026-12-23: "they look flat"; "focus on differences more in badges"; "as if I have a studio").
// Duolingo's own method: flat colour, but every surface in 3 to 5 tones shaped to its form (light, base, shade, deep,
// one shine), parts overlapping with flat cast shadows. Badge tiers grow in SHAPE, not only colour: each tier keeps the
// one before and adds a structure (frame → beads, scrolls, ribbon → finial, minarets, lanterns → star crown, gems, olive
// wreath, rays → crystal frame, floating shards, halo). ?show=ladder (scratch bench: stills only)
import { DEFAULT, figureSvg, normalize, setAnime, type Fig, type Xp } from '../src/ui/figure';

setAnime(true);
const q = new URLSearchParams(location.search);

/** A material in five flat tones. */
type M = { lt: string; b: string; sh: string; dp: string; sp: string };
const BRONZE: M = { lt: '#F4B98A', b: '#DC915A', sh: '#B56C36', dp: '#8C4D22', sp: '#FFE6CF' };
const SILVER: M = { lt: '#F1F5FA', b: '#C7D2DF', sh: '#97A8BC', dp: '#6E8099', sp: '#FFFFFF' };
const GOLD: M = { lt: '#FFE36B', b: '#FFC800', sh: '#F0A000', dp: '#C27A00', sp: '#FFF7CC' };
const PLAT: M = { lt: '#EAE2FF', b: '#C4B0FF', sh: '#9C82F2', dp: '#7458D6', sp: '#FFFFFF' };
const ICE: M = { lt: '#DDFBFF', b: '#8FE6FF', sh: '#4FC3EE', dp: '#2E8FC6', sp: '#FFFFFF' };
const RUBY: M = { lt: '#FF8FA0', b: '#F0506A', sh: '#C93450', dp: '#9A2238', sp: '#FFE1E6' };
const AMETHYST: M = { lt: '#E3C6FF', b: '#B07CFF', sh: '#8550E6', dp: '#5F30C0', sp: '#FFFFFF' };
const TEAL: M = { lt: '#7FEBDC', b: '#2CC4AE', sh: '#1B9C8A', dp: '#11766A', sp: '#E6FFFB' };
const OLIVE = { lt: '#9BE36A', b: '#5FBF3A', sh: '#3F9A28', dp: '#2C731B' };

let uidN = 0;
const uid = () => `u${uidN++}`;

/** A figure from figure.ts as a nested SVG at (x, y), w wide. */
function fig(f: Partial<Fig>, x: number, y: number, w: number, xp?: Xp): string {
  const s = figureSvg(normalize({ ...DEFAULT, ...f } as Fig), { still: true, plain: true, xp });
  return s.replace('<svg viewBox="0 0 200 262"', `<svg x="${x}" y="${y}" width="${w}" height="${w * 1.31}" overflow="visible" viewBox="0 0 200 262"`)
    .replace(/<rect[^>]*class="fg-shadow"[^>]*\/>/, '');
}

const spark = (x: number, y: number, r: number, c = '#fff', o = 1) =>
  `<path d="M${x},${y - r} Q${x + r * 0.16},${y - r * 0.16} ${x + r},${y} Q${x + r * 0.16},${y + r * 0.16} ${x},${y + r} Q${x - r * 0.16},${y + r * 0.16} ${x - r},${y} Q${x - r * 0.16},${y - r * 0.16} ${x},${y - r}Z" fill="${c}" opacity="${o}"/>`;

/** Our mihrab arch: x0..x1, flat bottom at yb (round corners rb), straight sides up to ys, pointed apex at ya. */
function arch(x0: number, x1: number, yb: number, ys: number, ya: number, rb: number): string {
  const cx = (x0 + x1) / 2, w = x1 - x0, h = ys - ya;
  return `M${x0 + rb},${yb} Q${x0},${yb} ${x0},${yb - rb} L${x0},${ys}`
    + ` C${x0},${ys - h * .62} ${cx - w * .2},${ya + h * .18} ${cx},${ya}`
    + ` C${cx + w * .2},${ya + h * .18} ${x1},${ys - h * .62} ${x1},${ys}`
    + ` L${x1},${yb - rb} Q${x1},${yb} ${x1 - rb},${yb} Z`;
}
/** The badge's arch, inset by d. */
const A = (d: number) => arch(72 + d, 288 - d, 394 - d, 240, 112 + d * 1.45, Math.max(8, 30 - d));

/** Points evenly along a path (measured by the browser). */
function along(d: string, n: number, from = 0, to = 1): [number, number][] {
  const p = document.createElementNS('http://www.w3.org/2000/svg', 'path');
  p.setAttribute('d', d);
  const L = p.getTotalLength(), out: [number, number][] = [];
  for (let i = 0; i < n; i++) { const q = p.getPointAtLength(L * (from + (to - from) * (n === 1 ? 0.5 : i / (n - 1)))); out.push([q.x, q.y]); }
  return out;
}

/** Light comes from the top left: the half planes either side of a diagonal through the badge's middle. */
const LIT = 'M-200,-200 H560 L-200,660 Z', DARK = 'M560,-200 V660 H-200 Z';

/** A raised metal rim (the ring between two paths): an outer slope lit at the top left, an inner slope lit at the
 *  bottom right, a thickness under it, one shine. */
function rim(o: string, mid: string, i: string, m: M, id: string, thick = 9): string {
  return `<clipPath id="L${id}"><path d="${LIT}"/></clipPath><clipPath id="D${id}"><path d="${DARK}"/></clipPath>
    <path d="${o}" transform="translate(0 ${thick})" fill="${m.dp}"/>
    <path d="${o} ${mid}" fill-rule="evenodd" fill="${m.b}"/>
    <path d="${o} ${mid}" fill-rule="evenodd" fill="${m.lt}" clip-path="url(#L${id})"/>
    <path d="${mid} ${i}" fill-rule="evenodd" fill="${m.sh}"/>
    <path d="${mid} ${i}" fill-rule="evenodd" fill="${m.b}" clip-path="url(#D${id})"/>`;
}

/** A faceted gem (a rhombus cut in four), centred at x, y, r tall. */
function gem(x: number, y: number, r: number, m: M, w = 0.72): string {
  const W = r * w;
  return `<path d="M${x},${y - r} L${x + W},${y} L${x},${y + r} L${x - W},${y} Z" fill="${m.dp}" transform="translate(0 ${r * 0.18})"/>
    <path d="M${x},${y - r} L${x + W},${y} L${x},${y} Z" fill="${m.b}"/><path d="M${x},${y - r} L${x - W},${y} L${x},${y} Z" fill="${m.lt}"/>
    <path d="M${x},${y + r} L${x + W},${y} L${x},${y} Z" fill="${m.dp}"/><path d="M${x},${y + r} L${x - W},${y} L${x},${y} Z" fill="${m.sh}"/>
    <path d="M${x - W * 0.5},${y - r * 0.18} L${x - W * 0.12},${y - r * 0.62}" stroke="${m.sp}" stroke-width="${r * 0.16}" stroke-linecap="round"/>`;
}

/** A crescent (outer circle r minus an inner one shifted), opening to the right, at x, y; in a material. */
function crescent(x: number, y: number, r: number, m: M, rot = -20): string {
  const d = `M${x},${y - r} A${r},${r} 0 1 0 ${x + r * 0.94},${y + r * 0.34} A${r * 0.8},${r * 0.8} 0 1 1 ${x},${y - r}Z`;
  return `<g transform="rotate(${rot} ${x} ${y})"><path d="${d}" fill="${m.dp}" transform="translate(0 ${r * 0.14})"/><path d="${d}" fill="${m.b}"/>
    <path d="M${x - r * 0.62},${y - r * 0.52} A${r * 0.86},${r * 0.86} 0 0 0 ${x - r * 0.5},${y + r * 0.6}" stroke="${m.lt}" stroke-width="${r * 0.2}" stroke-linecap="round" fill="none"/>
    <path d="M${x - r * 0.1},${y + r * 0.9} A${r},${r} 0 0 0 ${x + r * 0.74},${y + r * 0.52}" stroke="${m.sh}" stroke-width="${r * 0.18}" stroke-linecap="round" fill="none"/></g>`;
}

/** A hanging lantern, flat in five tones: brass cap and base lit left, glass in warm light with its frame, a stepped
 *  glow round it. Centred at x, top y, w wide. */
function lantern(x: number, y: number, w: number, glow = true): string {
  const h = w * 1.55, gx = x - w / 2, B = GOLD;
  const glass = `M${gx + w * 0.14},${y + h * 0.3} L${gx + w * 0.86},${y + h * 0.3} L${gx + w * 0.8},${y + h * 0.78} L${gx + w * 0.2},${y + h * 0.78} Z`;
  return `<g>
    ${glow ? `<circle cx="${x}" cy="${y + h * 0.54}" r="${w * 1.5}" fill="#FFD86B" opacity=".13"/><circle cx="${x}" cy="${y + h * 0.54}" r="${w * 1.05}" fill="#FFD86B" opacity=".16"/><circle cx="${x}" cy="${y + h * 0.54}" r="${w * 0.7}" fill="#FFE9A0" opacity=".22"/>` : ''}
    <path d="M${x},${y - w * 0.5} V${y + w * 0.06}" stroke="${B.dp}" stroke-width="${w * 0.07}"/>
    <circle cx="${x}" cy="${y + w * 0.08}" r="${w * 0.11}" fill="none" stroke="${B.sh}" stroke-width="${w * 0.07}"/>
    <path d="M${gx + w * 0.06},${y + h * 0.31} Q${x},${y - h * 0.02} ${gx + w * 0.94},${y + h * 0.31} Z" fill="${B.dp}" transform="translate(0 ${w * 0.05})"/>
    <path d="M${gx + w * 0.06},${y + h * 0.31} Q${x},${y - h * 0.02} ${gx + w * 0.94},${y + h * 0.31} Z" fill="${B.b}"/>
    <path d="M${gx + w * 0.06},${y + h * 0.31} Q${x - w * 0.1},${y + h * 0.02} ${x},${y + h * 0.12} L${x - w * 0.1},${y + h * 0.31} Z" fill="${B.lt}"/>
    <path d="${glass}" fill="#FFD24A"/>
    <path d="M${gx + w * 0.5},${y + h * 0.3} L${gx + w * 0.86},${y + h * 0.3} L${gx + w * 0.8},${y + h * 0.78} L${gx + w * 0.5},${y + h * 0.78} Z" fill="#FFB52E"/>
    <ellipse cx="${x - w * 0.05}" cy="${y + h * 0.56}" rx="${w * 0.17}" ry="${h * 0.13}" fill="#FFF6C8"/>
    <path d="${glass}" fill="none" stroke="${B.sh}" stroke-width="${w * 0.07}" stroke-linejoin="round"/>
    <path d="M${x},${y + h * 0.31} V${y + h * 0.77} M${gx + w * 0.17},${y + h * 0.54} H${gx + w * 0.83}" stroke="${B.sh}" stroke-width="${w * 0.055}"/>
    <path d="M${gx + w * 0.24},${y + h * 0.36} L${gx + w * 0.26},${y + h * 0.48}" stroke="#fff" stroke-width="${w * 0.07}" stroke-linecap="round" opacity=".9"/>
    <path d="M${gx + w * 0.16},${y + h * 0.78} H${gx + w * 0.84} L${gx + w * 0.72},${y + h * 0.9} H${gx + w * 0.28} Z" fill="${B.sh}"/>
    <path d="M${gx + w * 0.16},${y + h * 0.78} H${x} L${x - w * 0.02},${y + h * 0.9} H${gx + w * 0.28} Z" fill="${B.b}"/>
    <circle cx="${x}" cy="${y + h * 0.95}" r="${w * 0.07}" fill="${B.sh}"/>
  </g>`;
}

/** A minaret beside the arch, as a flat cylinder (lit strip, base, shade, deep edge): x centre, ground yb, w wide. */
function minaret(x: number, yb: number, top: number, w: number, m: M, cap: M): string {
  const cyl = (x0: number, x1: number, y0: number, y1: number) => {
    const W = x1 - x0;
    return `<rect x="${x0}" y="${y0}" width="${W}" height="${y1 - y0}" fill="${m.b}"/><rect x="${x0}" y="${y0}" width="${W * 0.28}" height="${y1 - y0}" fill="${m.lt}"/>`
      + `<rect x="${x0 + W * 0.66}" y="${y0}" width="${W * 0.34}" height="${y1 - y0}" fill="${m.sh}"/><rect x="${x0 + W * 0.88}" y="${y0}" width="${W * 0.12}" height="${y1 - y0}" fill="${m.dp}"/>`;
  };
  const bal = top + (yb - top) * 0.36, w2 = w * 1.5;
  return `<g>
    ${cyl(x - w / 2, x + w / 2, bal, yb)}
    ${[0.25, 0.55, 0.85].map((f) => `<rect x="${x - w / 2}" y="${bal + (yb - bal) * f}" width="${w}" height="3" fill="${m.dp}" opacity=".45"/>`).join('')}
    <path d="M${x - w * 0.18},${bal + 14} a${w * 0.18},${w * 0.24} 0 0 1 ${w * 0.36},0 v12 h${-w * 0.36}Z" fill="${m.dp}"/>
    <path d="M${x - w2 / 2},${bal} H${x + w2 / 2} L${x + w * 0.5},${bal + 10} H${x - w * 0.5} Z" fill="${m.sh}"/>
    ${cyl(x - w2 / 2, x + w2 / 2, bal - 8, bal)}
    ${cyl(x - w * 0.4, x + w * 0.4, top + 22, bal - 8)}
    <path d="M${x - w * 0.52},${top + 24} Q${x - w * 0.5},${top + 4} ${x},${top - 12} Q${x + w * 0.5},${top + 4} ${x + w * 0.52},${top + 24} Z" fill="${cap.b}"/>
    <path d="M${x - w * 0.52},${top + 24} Q${x - w * 0.5},${top + 4} ${x},${top - 12} Q${x - w * 0.18},${top + 8} ${x - w * 0.12},${top + 24} Z" fill="${cap.lt}"/>
    <path d="M${x + w * 0.52},${top + 24} Q${x + w * 0.5},${top + 4} ${x},${top - 12} Q${x + w * 0.3},${top + 8} ${x + w * 0.26},${top + 24} Z" fill="${cap.sh}"/>
    <path d="M${x},${top - 12} V${top - 22}" stroke="${GOLD.sh}" stroke-width="2.4"/>
    <circle cx="${x}" cy="${top - 24}" r="3" fill="${GOLD.b}"/>
  </g>`;
}

/** A scroll curl (the badge's foot), at x, y; mirrored with side -1. */
function scroll(x: number, y: number, side: number, m: M): string {
  const t = `translate(${x} ${y}) scale(${side} 1)`;
  const d = 'M0,-46 C-30,-44 -40,-8 -22,8 C-8,20 12,12 10,-4 C8,-16 -6,-18 -10,-8';
  return `<g transform="${t}"><path d="${d}" fill="none" stroke="${m.dp}" stroke-width="15" stroke-linecap="round" transform="translate(0 5)"/>
    <path d="${d}" fill="none" stroke="${m.b}" stroke-width="15" stroke-linecap="round"/>
    <path d="M-4,-44 C-26,-40 -34,-12 -24,2" fill="none" stroke="${m.lt}" stroke-width="5" stroke-linecap="round"/>
    <path d="M-14,12 C-2,16 8,8 8,-2" fill="none" stroke="${m.sh}" stroke-width="5" stroke-linecap="round"/>
    <circle cx="-4" cy="-6" r="5" fill="${m.sh}"/></g>`;
}

/** The ribbon across the badge's foot: a band curving up in the middle, folded tails behind with V notches. */
function ribbon(cy: number, w: number, m: M, n: string, numM: M): string {
  const x0 = 180 - w / 2, x1 = 180 + w / 2, h = 50, b = 12;
  const tail = (side: number) => {
    const xe = side < 0 ? x0 : x1, xo = xe + side * 46;
    return `<path d="M${xe},${cy - h / 2 + 14} L${xo},${cy - h / 2 + 10} L${xo - side * 14},${cy + 6} L${xo},${cy + h / 2 + 8} L${xe},${cy + h / 2 + 12} Z" fill="${m.sh}"/>
      <path d="M${xe},${cy + h / 2 - 2} L${xe - side * 16},${cy + h / 2 + 12} L${xe},${cy + h / 2 + 12} Z" fill="${m.dp}"/>
      <path d="M${xe},${cy - h / 2 + 14} L${xo},${cy - h / 2 + 10} L${xo - side * 5},${cy - h / 2 + 17} L${xe},${cy - h / 2 + 22} Z" fill="${m.b}"/>`;
  };
  const band = `M${x0},${cy - h / 2 + b} Q180,${cy - h / 2 - b} ${x1},${cy - h / 2 + b} L${x1},${cy + h / 2 + b * 0.4} Q180,${cy + h / 2 - b * 1.6} ${x0},${cy + h / 2 + b * 0.4} Z`;
  return `${tail(-1)}${tail(1)}
    <path d="${band}" fill="${m.dp}" transform="translate(0 6)"/>
    <path d="${band}" fill="${m.b}"/>
    <path d="M${x0},${cy - h / 2 + b} Q180,${cy - h / 2 - b} ${x1},${cy - h / 2 + b} L${x1},${cy - h / 2 + b + 10} Q180,${cy - h / 2 - b + 10} ${x0},${cy - h / 2 + b + 10} Z" fill="${m.lt}"/>
    <path d="M${x0},${cy + h / 2 + b * 0.4 - 9} Q180,${cy + h / 2 - b * 1.6 - 9} ${x1},${cy + h / 2 + b * 0.4 - 9} L${x1},${cy + h / 2 + b * 0.4} Q180,${cy + h / 2 - b * 1.6} ${x0},${cy + h / 2 + b * 0.4} Z" fill="${m.sh}"/>
    ${num(n, cy + 14, 46, numM)}`;
}

/** Big lettering (rulebook 14): Nunito 900, white face, a thick tier coloured edge, a deep shadow under it. */
function num(n: string, y: number, size: number, m: M): string {
  const sw = size * 0.26;
  return `<g font-family="Nunito" font-weight="900" font-size="${size}" text-anchor="middle" letter-spacing="${-size * 0.03}">
    <text x="180" y="${y + size * 0.09}" fill="${m.dp}" stroke="${m.dp}" stroke-width="${sw}" stroke-linejoin="round">${n}</text>
    <text x="180" y="${y}" fill="#fff" stroke="${m.sh}" stroke-width="${sw}" stroke-linejoin="round" paint-order="stroke">${n}</text>
    <text x="180" y="${y}" fill="none" stroke="#fff" stroke-width="${size * 0.04}" stroke-linejoin="round" opacity=".0">${n}</text></g>`;
}

/** An eight pointed star (khatam): two squares, r to the points. */
const khatam = (x: number, y: number, r: number) => {
  const s = r * 0.71, sq = (a: number) => `<rect x="${x - s}" y="${y - s}" width="${2 * s}" height="${2 * s}" transform="rotate(${a} ${x} ${y})"/>`;
  return { sq, s };
};

/** An olive branch curving round the badge's foot (side -1 left, 1 right): leaves in two greens, lit half and shade
 *  half, a few olives. */
function olive(side: number): string {
  const t = `translate(180 0) scale(${side} 1) translate(-180 0)`;
  const stem = 'M176,438 C120,436 78,404 62,346 C54,318 56,292 62,272';
  const pts = along(stem, 9, 0.08, 0.98);
  let leaves = '';
  pts.forEach(([x, y], i) => {
    for (const s of [-1, 1]) {
      if (i === 8 && s > 0) continue;
      const a = (i < 3 ? -100 : -60 - i * 6) + s * 42, L = 22 - i * 0.6;
      const lf = `M0,0 C${L * 0.3},${-L * 0.34} ${L * 0.8},${-L * 0.3} ${L},0 C${L * 0.8},${L * 0.3} ${L * 0.3},${L * 0.34} 0,0Z`;
      leaves += `<g transform="translate(${x} ${y}) rotate(${a})"><path d="${lf}" fill="${OLIVE.sh}"/><path d="M0,0 C${L * 0.3},${-L * 0.34} ${L * 0.8},${-L * 0.3} ${L},0 Z" fill="${s < 0 ? OLIVE.lt : OLIVE.b}"/></g>`;
    }
  });
  const olives = [pts[2], pts[5]].map(([x, y]) => `<ellipse cx="${x + 8}" cy="${y + 4}" rx="6" ry="7.5" fill="#4E3A8C"/><ellipse cx="${x + 6.5}" cy="${y + 2}" rx="2.2" ry="2.8" fill="#8C78D6"/>`).join('');
  return `<g transform="${t}"><path d="${stem}" fill="none" stroke="${OLIVE.dp}" stroke-width="5" stroke-linecap="round"/>${leaves}${olives}</g>`;
}

/** Light rays behind the badge: wedges in two tones turning round (cx, cy). */
function rays(cx: number, cy: number, r: number, n: number, c: string, o: number): string {
  let s = '';
  for (let i = 0; i < n; i++) {
    const a0 = (i / n) * Math.PI * 2, a1 = a0 + (Math.PI / n) * 0.9;
    s += `<path d="M${cx},${cy} L${cx + Math.cos(a0) * r},${cy + Math.sin(a0) * r} L${cx + Math.cos(a1) * r},${cy + Math.sin(a1) * r} Z"/>`;
  }
  const id = uid();
  return `<defs><radialGradient id="R${id}" cx="${cx}" cy="${cy}" r="${r}" gradientUnits="userSpaceOnUse"><stop offset=".25" stop-color="#fff"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient>
    <mask id="K${id}"><rect x="-400" y="-400" width="1200" height="1200" fill="url(#R${id})"/></mask></defs><g fill="${c}" opacity="${o}" mask="url(#K${id})">${s}</g>`;
}

/** A crystal shard: a long six sided gem, facets in four tones, at x, y turned a, size r. */
function shard(x: number, y: number, r: number, a: number, m: M = ICE): string {
  const w = r * 0.42;
  return `<g transform="translate(${x} ${y}) rotate(${a})">
    <path d="M0,${-r} L${w},${-r * 0.35} L${w},${r * 0.45} L0,${r} L${-w},${r * 0.45} L${-w},${-r * 0.35} Z" fill="${m.dp}" transform="translate(2 3)" opacity=".5"/>
    <path d="M0,${-r} L${w},${-r * 0.35} L0,${-r * 0.2} Z" fill="${m.lt}"/><path d="M0,${-r} L${-w},${-r * 0.35} L0,${-r * 0.2} Z" fill="#fff"/>
    <path d="M${-w},${-r * 0.35} L0,${-r * 0.2} L0,${r * 0.6} L${-w},${r * 0.45} Z" fill="${m.b}"/>
    <path d="M${w},${-r * 0.35} L0,${-r * 0.2} L0,${r * 0.6} L${w},${r * 0.45} Z" fill="${m.sh}"/>
    <path d="M${-w},${r * 0.45} L0,${r * 0.6} L0,${r} Z" fill="${m.sh}"/><path d="M${w},${r * 0.45} L0,${r * 0.6} L0,${r} Z" fill="${m.dp}"/>
    <path d="M${-w * 0.55},${-r * 0.18} L${-w * 0.55},${r * 0.28}" stroke="#fff" stroke-width="${w * 0.22}" stroke-linecap="round" opacity=".8"/></g>`;
}

type TierName = 'bronze' | 'silver' | 'gold' | 'platinum' | 'diamond';
const TIER_M: Record<TierName, M> = { bronze: BRONZE, silver: SILVER, gold: GOLD, platinum: PLAT, diamond: ICE };

/** The Night Reader badge in a tier: 360 × 470 box. */
function nightReader(t: TierName, n: string): string {
  const id = uid(), m = TIER_M[t], lvl = ['bronze', 'silver', 'gold', 'platinum', 'diamond'].indexOf(t);
  const sc = [0.86, 0.9, 0.94, 0.97, 1][lvl];
  // the night inside the arch: deeper with every tier
  const sky = [['#3C3496', '#4A42B4', '#5A52C8', '#6C64D8'], ['#363A9E', '#4148B6', '#5058CA', '#6470DC'], ['#2F2A8C', '#3D36AA', '#4E46C2', '#6158D6'],
    ['#2A1F7E', '#3A2C9E', '#4C3CBC', '#6352D4'], ['#1E1660', '#2C2088', '#3E2EAA', '#5844CC']][lvl];
  const face = A(17);
  // the reader: our man with the mushaf held at his chest (thumbs on the page corners, fingers in front)
  const s = 1.04, fw = 200 * s, fx = 180 - fw / 2, fy = 138;
  const xp: Xp = (['calm', 'happy', 'happy', 'laugh', 'laugh'] as Xp[])[lvl];
  const person = fig({ hold: 2, outC: 4, head: 1, headC: 0 }, fx, fy, fw, xp);
  const P = (bx: number, by: number) => [fx + bx * s, fy + by * s];
  const thumb = (bx: number, by: number, side: number) => {
    const [x, y] = P(bx, by);
    return `<g transform="translate(${x} ${y}) rotate(${side * -52}) scale(${s})"><rect x="-6.4" y="-11" width="12.8" height="18" rx="6.4" fill="#C7774F" transform="translate(0 1.6)"/><rect x="-6.4" y="-11" width="12.8" height="18" rx="6.4" fill="#E9A27A"/><rect x="-3.4" y="-8" width="4" height="7" rx="2" fill="#F6C4A2"/></g>`;
  };
  const glowAt = P(100, 120);
  let back = '', front = '', inside = '';
  // behind everything: rays (platinum up), the diamond's halo
  if (lvl >= 3) back += rays(180, 250, 260, 18, lvl === 4 ? '#7FE7FF' : '#B79BFF', lvl === 4 ? 0.55 : 0.5);
  if (lvl === 4) back += `<circle cx="180" cy="250" r="196" fill="#9FEFFF" opacity=".10"/><circle cx="180" cy="250" r="168" fill="#C9F7FF" opacity=".12"/>`;
  // minarets (gold up)
  if (lvl >= 2) back += minaret(46, 392, 196, 22, lvl === 4 ? ICE : m, lvl === 3 ? AMETHYST : lvl === 4 ? PLAT : TEAL) + minaret(314, 392, 196, 22, lvl === 4 ? ICE : m, lvl === 3 ? AMETHYST : lvl === 4 ? PLAT : TEAL);
  // the frame
  let frame = '';
  if (lvl === 4) {
    // crystal: the rim cut into facets, each lit by its angle to the top-left light
    const pts = along(A(0), 40), ptsI = along(A(17), 40);
    frame += `<path d="${A(0)}" transform="translate(0 9)" fill="${ICE.dp}"/>`;
    for (let i = 0; i < 39; i++) {
      const [a, b] = [pts[i], pts[i + 1]], [c, d] = [ptsI[i + 1], ptsI[i]];
      const nx = (a[0] + b[0]) / 2 - 180, ny = (a[1] + b[1]) / 2 - 260, lit = -(nx * 0.7 + ny * 0.7) / Math.hypot(nx, ny);
      const tone = lit > 0.45 ? '#FFFFFF' : lit > 0.05 ? ICE.lt : lit > -0.4 ? ICE.b : ICE.sh;
      const mx = (a[0] + b[0] + c[0] + d[0]) / 4, my = (a[1] + b[1] + c[1] + d[1]) / 4;
      frame += `<path d="M${a[0]},${a[1]} L${b[0]},${b[1]} L${mx},${my} Z" fill="${tone}"/><path d="M${b[0]},${b[1]} L${c[0]},${c[1]} L${mx},${my} Z" fill="${i % 2 ? ICE.b : ICE.sh}"/>`
        + `<path d="M${c[0]},${c[1]} L${d[0]},${d[1]} L${mx},${my} Z" fill="${i % 3 ? ICE.sh : '#FFB8EA'}"/><path d="M${d[0]},${d[1]} L${a[0]},${a[1]} L${mx},${my} Z" fill="${lit > 0 ? ICE.lt : ICE.b}"/>`;
    }
  } else {
    frame += rim(A(0), A(9), A(17), m, id);
  }
  // engraving: silver's beads, gold's star band, platinum's gems
  if (lvl === 1) frame += along(A(13), 34).map(([x, y]) => `<circle cx="${x}" cy="${y + 0.6}" r="2.6" fill="${m.dp}"/><circle cx="${x}" cy="${y}" r="2.6" fill="${m.lt}"/>`).join('');
  if (lvl === 2 || lvl === 3) frame += along(A(4.5), 26, 0.02, 0.98).map(([x, y], i) => i % 2 ? `<circle cx="${x}" cy="${y}" r="2.4" fill="${m.dp}"/>` : (() => { const k = khatam(x, y, 5.2); return `<g fill="${m.sh}">${k.sq(0)}${k.sq(45)}</g><circle cx="${x - 0.8}" cy="${y - 0.8}" r="1.6" fill="${m.sp}"/>`; })()).join('');
  if (lvl === 3) frame += along(A(8.5), 7, 0.1, 0.9).map(([x, y]) => `<circle cx="${x}" cy="${y}" r="10.5" fill="${m.dp}"/>` + gem(x, y, 12, { ...AMETHYST, b: '#C99BFF', lt: '#F0E0FF' }, 0.82)).join('');
  // inside: the night, a recess shadow at the top, stepped glow behind the reader, stars, the moon, lanterns
  inside += `<path d="${face}" fill="${sky[0]}"/>`;
  inside += `<g clip-path="url(#F${id})"><path d="${face}" transform="translate(0 11)" fill="${sky[1]}"/>
    <circle cx="${glowAt[0]}" cy="${glowAt[1]}" r="130" fill="${sky[2]}"/><circle cx="${glowAt[0]}" cy="${glowAt[1]}" r="96" fill="${sky[3]}"/>
    ${lvl === 4 ? `<ellipse cx="120" cy="214" rx="70" ry="34" fill="#7B4FD6" opacity=".55" transform="rotate(-24 120 214)"/><ellipse cx="236" cy="330" rx="60" ry="26" fill="#3EA6D8" opacity=".45" transform="rotate(-20 236 330)"/>` : ''}
    ${[[108, 196, 2.6], [252, 210, 2.2], [98, 300, 1.8], [262, 300, 2], [132, 160, 1.6], [226, 168, 1.8], [96, 252, 1.4], [246, 352, 1.6]].slice(0, 3 + lvl).map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#fff"/>`).join('')}
    ${lvl >= 2 ? spark(250, 250, 7, '#FFF3B0') + spark(110, 228, 5, '#fff', 0.9) : ''}
    ${lvl === 4 ? spark(118, 330, 6, '#CFF8FF') + spark(242, 180, 9, '#fff') : ''}
    ${crescent(238, 194, lvl >= 3 ? 16 : 14, lvl === 4 ? { ...GOLD, b: '#FFF0A0', lt: '#FFFBE0' } : GOLD, -28)}
    ${lvl === 4 ? `<circle cx="238" cy="194" r="32" fill="#FFF3B0" opacity=".16"/>` : ''}
  </g>`;
  // lanterns hang from the arch (silver: one, gold up: two)
  if (lvl >= 1) inside += `<g clip-path="url(#F${id})">${lantern(118, 196, 30)}${lvl >= 2 ? lantern(250, 250, 24) : ''}</g>`;
  // the reader casts a flat shadow onto the night (down right), then stands in front of everything
  inside += `<g clip-path="url(#F${id})"><g filter="url(#S${id})">${person}</g></g>`;
  if (lvl === 4) inside += `<circle cx="${P(100, 70)[0]}" cy="${P(100, 70)[1]}" r="62" fill="#DFFBFF" opacity=".16"/>`;
  front += `<g filter="url(#V${id})">${person}</g>` + thumb(76, 204, -1) + thumb(124, 204, 1);
  // the top: gold a crescent finial, platinum and diamond a star crown with a gem
  let top = '';
  const ax = 180, ay = 112;
  if (lvl === 2) top = `<path d="M${ax},${ay + 6} V${ay - 22}" stroke="${m.dp}" stroke-width="6"/><circle cx="${ax}" cy="${ay - 14}" r="9" fill="${m.sh}"/><circle cx="${ax - 2}" cy="${ay - 16}" r="6" fill="${m.b}"/><circle cx="${ax - 4}" cy="${ay - 18}" r="2.2" fill="${m.sp}"/>${crescent(ax, ay - 44, 15, m, -45)}`;
  if (lvl >= 3) {
    const k = khatam(ax, ay - 30, 38), M2 = lvl === 4 ? ICE : m;
    top = `<g fill="${M2.dp}" transform="translate(0 7)">${k.sq(0)}${k.sq(45)}</g><g fill="${M2.b}">${k.sq(0)}${k.sq(45)}</g>
      <g fill="${M2.lt}" clip-path="url(#L${id}c)">${k.sq(0)}${k.sq(45)}</g>
      <circle cx="${ax}" cy="${ay - 30}" r="20" fill="${M2.sh}"/>${gem(ax, ay - 30, 17, lvl === 4 ? { ...RUBY, b: '#FF7FC8', lt: '#FFC4E8', sh: '#E04FA8', dp: '#B02E82' } : AMETHYST, 0.86)}`;
  }
  // the foot: bronze a plaque, silver up the ribbon (+ scrolls), platinum up olive branches
  let foot = '';
  if (lvl === 0) {
    const pl = 'M126,366 H234 Q246,366 246,378 V414 Q246,426 234,426 H126 Q114,426 114,414 V378 Q114,366 126,366 Z';
    foot = `<path d="${pl}" transform="translate(0 7)" fill="${m.dp}"/><path d="${pl}" fill="${m.b}"/><path d="M126,366 H234 Q246,366 246,378 V384 H114 V378 Q114,366 126,366Z" fill="${m.lt}"/><path d="M114,412 H246 V414 Q246,426 234,426 H126 Q114,426 114,414Z" fill="${m.sh}"/>
      ${[[124, 376], [236, 376], [124, 416], [236, 416]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="3" fill="${m.dp}"/>`).join('')}${num(n, 412, 44, m)}`;
  } else {
    if (lvl >= 3) foot += olive(-1) + olive(1);
    if (lvl <= 2) foot += scroll(84, 396, -1, m) + scroll(276, 396, 1, m);
    const rb = lvl === 1 ? { lt: '#7FC4FF', b: '#3D9BF0', sh: '#2A78CC', dp: '#1D5AA0', sp: '#fff' } : lvl === 2 ? RUBY : lvl === 3 ? { lt: '#C5A8FF', b: '#9A6CF5', sh: '#7A4CDA', dp: '#5A32B0', sp: '#fff' } : { lt: '#FFFFFF', b: '#C9F6FF', sh: '#86DDF8', dp: '#4BB0DE', sp: '#fff' };
    foot += ribbon(404, lvl === 1 ? 188 : 204, rb, n, lvl === 4 ? { ...ICE, sh: '#3E7FE0', dp: '#2A56B0' } : m);
  }
  // diamond: shards floating round it, breaking the outline; sparkles
  let fx2 = '';
  if (lvl === 4) fx2 = shard(34, 150, 20, -24) + shard(330, 128, 24, 20) + shard(20, 300, 14, -8, { ...ICE, b: '#FFC4EE', sh: '#F08FD0', dp: '#C05AA8', lt: '#FFE6F7' }) + shard(342, 318, 16, 14) + shard(70, 84, 11, -30) + shard(292, 66, 12, 26)
    + spark(330, 210, 10) + spark(26, 226, 8, '#CFF8FF') + spark(300, 448, 7) + spark(52, 440, 6, '#CFF8FF');
  if (lvl === 3) fx2 = spark(318, 120, 10) + spark(40, 140, 7, '#E7DDFF') + spark(330, 300, 6);
  if (lvl === 2) fx2 = spark(316, 150, 8, '#FFF3B0') + spark(44, 166, 6);
  if (lvl === 1) fx2 = spark(292, 196, 6);
  const shine = `<path d="M${84},${300} L84,238 C84,190 106,154 140,128" fill="none" stroke="${lvl === 4 ? '#fff' : m.sp}" stroke-width="4" stroke-linecap="round" opacity=".9"/>`;
  return `<svg viewBox="0 0 360 470" width="340" height="444" overflow="visible">
  <defs>
    <clipPath id="F${id}"><path d="${face}"/></clipPath>
    <clipPath id="L${id}c"><path d="M80,0 H180 V112 H80 Z M0,82 H180 V200 H0 Z"/></clipPath>
    <filter id="V${id}" x="-10%" y="-10%" width="120%" height="120%">
      <feOffset in="SourceAlpha" dx="-15" dy="-4" result="r"/><feComposite in="SourceAlpha" in2="r" operator="out" result="rb"/>
      <feFlood flood-color="#160F5A" flood-opacity=".36"/><feComposite in2="rb" operator="in" result="core"/>
      <feOffset in="SourceAlpha" dx="2.6" dy="1" result="l"/><feComposite in="SourceAlpha" in2="l" operator="out" result="lb"/>
      <feFlood flood-color="${lvl === 4 ? '#D8FBFF' : '#FFD98A'}" flood-opacity=".6"/><feComposite in2="lb" operator="in" result="rimL"/>
      <feMerge><feMergeNode in="SourceGraphic"/><feMergeNode in="core"/><feMergeNode in="rimL"/></feMerge></filter>
    <filter id="S${id}" x="-20%" y="-20%" width="140%" height="140%"><feOffset in="SourceAlpha" dx="9" dy="6" result="o"/><feFlood flood-color="#120C46" flood-opacity=".42"/><feComposite in2="o" operator="in"/></filter>
  </defs>
  <ellipse cx="180" cy="452" rx="${120 * sc}" ry="10" fill="#060D10" opacity=".35"/>
  <g transform="translate(180 260) scale(${sc}) translate(-180 -260)">
    ${back}${frame}${inside}${shine}${top}${front}${foot}${fx2}
  </g>
</svg>`;
}


// ---------------------------------------------------------------- costumes (rulebook 14: costume recipe, rich flat)
const SK: M = { lt: '#FFCDB2', b: '#F5B092', sh: '#E28C68', dp: '#C46E4C', sp: '#FFE8DA' };

/** One form in rich flat: a light band along its top-left edge and a shade band along its bottom-right edge, each the
 *  shape minus a shifted copy of itself, so the bands follow the form. `l`, `d`: band widths; `t`: a thickness drawn
 *  under it (its own deep tone), for forms that stand off what is behind them. */
function F(d: string, m: M, o: { l?: number; dk?: number; t?: number; x?: string } = {}): string {
  const id = uid(), l = o.l ?? 6, dk = o.dk ?? 10, x = o.x ?? '';
  return `<defs><clipPath id="c${id}"><path d="${d}"/></clipPath>
    <mask id="m${id}"><path d="${d}" fill="#fff"/><path d="${d}" fill="#000" transform="translate(${l * 0.7} ${l})"/></mask></defs>
    ${o.t ? `<path d="${d}" fill="${m.dp}" transform="translate(0 ${o.t})" ${x}/>` : ''}
    <path d="${d}" fill="${m.sh}" ${x}/>
    <g clip-path="url(#c${id})"><path d="${d}" fill="${m.b}" transform="translate(${-dk * 0.8} ${-dk * 0.55})"/></g>
    <path d="${d}" fill="${m.lt}" mask="url(#m${id})"/>`;
}
/** A shine: a short round stroke. */
const shineS = (d: string, w: number, c = '#fff', o = 0.85) => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" opacity="${o}"/>`;

/** A hand with four fingers and a thumb (rulebook 14: about 45 % of head height), at x, y, turned rot; side 1 = the
 *  right hand (thumb on its left), -1 the left. Fingers as four rounded bumps along the top, creases between them. */
function hand(x: number, y: number, rot: number, side: number, sk: M = SK): string {
  const palm = 'M-13,-4 C-13,-14 13,-14 13,-4 L13,8 C13,16 -13,16 -13,8 Z';
  const fingers = [-9.6, -3.4, 2.8, 9].map((fx, i) => `<rect x="${fx - 3.6}" y="${-17 + Math.abs(i - 1.5) * 1.6}" width="7.4" height="14" rx="3.7" fill="${sk.b}"/>`).join('');
  const creases = [-6.5, -0.3, 5.9].map((cx) => `<path d="M${cx},-12 V-6" stroke="${sk.sh}" stroke-width="1.6" stroke-linecap="round"/>`).join('');
  const th = `<g transform="translate(${-side * 12} 2) rotate(${-side * 38})"><rect x="-4.4" y="-10" width="8.8" height="16" rx="4.4" fill="${sk.sh}"/><rect x="-4.4" y="-11" width="8.8" height="15" rx="4.4" fill="${sk.b}"/></g>`;
  return `<g transform="translate(${x} ${y}) rotate(${rot}) scale(${side} 1)">
    <path d="${palm}" fill="${sk.dp}" transform="translate(0 2.4)"/>${th}${fingers}<path d="${palm}" fill="${sk.b}"/>
    <path d="M13,-4 L13,8 C13,16 -13,16 -13,8 L-13,6 C-6,12 8,12 13,2 Z" fill="${sk.sh}"/>${creases}
    <path d="M-8,-1 C-6,-6 0,-7 4,-6" stroke="${sk.lt}" stroke-width="2.4" stroke-linecap="round" fill="none"/></g>`;
}

/** A sleeve from shoulder (x0, y0) to wrist (x1, y1), a cylinder: shade side, base, lit strip. */
function sleeve(x0: number, y0: number, x1: number, y1: number, w: number, m: M): string {
  return `<path d="M${x0},${y0} L${x1},${y1}" stroke="${m.dp}" stroke-width="${w + 4}" stroke-linecap="round"/>
    <path d="M${x0},${y0} L${x1},${y1}" stroke="${m.sh}" stroke-width="${w}" stroke-linecap="round"/>
    <path d="M${x0 - 1.5},${y0 - 2} L${x1 - 1.5},${y1 - 2}" stroke="${m.b}" stroke-width="${w * 0.62}" stroke-linecap="round"/>
    <path d="M${x0 - 3.5},${y0 - 3.5} L${x1 - 3},${y1 - 3.5}" stroke="${m.lt}" stroke-width="${w * 0.22}" stroke-linecap="round"/>`;
}
/** The right arm: hanging out, or (WAVE) raised in a wave, the open hand turned to the viewer. */
let WAVE = false, LATE = '';
function rArm(x0: number, y0: number, x1: number, y1: number, w: number, m: M, hx: number, hy: number, r: number): string {
  if (!WAVE) return sleeve(x0, y0, x1, y1, w, m) + hand(hx, hy, r, 1);
  // (raised over the costume: drawn last, from the costume's side)
  const sx = Math.max(x0, 146);
  LATE = sleeve(sx - 4, y0 + 2, sx + 22, y0 - 12, w, m) + sleeve(sx + 22, y0 - 12, sx + 30, y0 - 50, w, m) + hand(sx + 32, y0 - 62, 10, 1);
  return '';
}
const shoes = (c: M) => [70, 106].map((x) => `<path d="M${x},252 v-6 a12,9 0 0 1 24,0 v6 Z" fill="${c.sh}"/><path d="M${x},248 v-2 a12,9 0 0 1 24,0 v2 Z" fill="${c.b}"/><path d="M${x + 5},242 q4,-4 9,-4" stroke="${c.lt}" stroke-width="2.2" stroke-linecap="round" fill="none"/>`).join('');
const SHOE: M = { lt: '#8A5A3C', b: '#6B4128', sh: '#4E2D1A', dp: '#3A2010', sp: '#C49478' };

/** The person's head (face, hair, beard, glasses, hijab), from figure.ts, shown through a costume's face opening `win`:
 *  the hood casts a shadow band across the top of the face, the light inside tinted by the costume (`tint`). */
function faceIn(win: string, f: Partial<Fig>, xp: Xp, tint: string, shade = '#3B1C00'): string {
  const id = uid();
  const head = figureSvg(normalize({ ...DEFAULT, hold: 0, ...f } as Fig), { still: true, plain: true, xp }).replace(/^<svg[^>]*>/, '').replace(/<\/svg>$/, '');
  return `<defs><clipPath id="w${id}"><path d="${win}"/></clipPath><mask id="s${id}"><path d="${win}" fill="#fff"/><path d="${win}" fill="#000" transform="translate(3 13)"/></mask></defs>
    <path d="${win}" fill="${tint}"/>
    <g clip-path="url(#w${id})">${head}<path d="${win}" fill="${tint}" opacity=".16" style="mix-blend-mode:multiply"/></g>
    <path d="${win}" fill="${shade}" opacity=".28" mask="url(#s${id})"/>`;
}
const MAN: Partial<Fig> = { head: 0 }, WOMAN = (headC: number): Partial<Fig> => ({ body: 1, head: 4, headC });
const ground = (rx = 64) => `<ellipse cx="100" cy="253" rx="${rx}" ry="7" fill="#050B0E" opacity=".38"/>`;

/** 1. Fanous lantern (Legendary: glowing glass). */
function cFanous(f: Partial<Fig>, xp: Xp = 'happy'): string {
  const win = 'M58,152 L58,100 C58,70 78,52 100,44 C122,52 142,70 142,100 L142,152 Z';
  const dome = 'M24,166 C14,118 30,78 60,58 C80,45 94,38 100,16 C106,38 120,45 140,58 C170,78 186,118 176,166 Z';
  const holes = [[38, 112], [46, 96], [56, 82], [162, 112], [154, 96], [144, 82], [34, 130], [166, 130]].map(([x, y]) => `<path d="M${x},${y - 4} l3,4 -3,4 -3,-4Z" fill="#7A4A00"/><path d="M${x},${y - 2.6} l1.8,2.6 -1.8,2.6 -1.8,-2.6Z" fill="#FFF1A8"/>`).join('');
  const glass = (d: string, c: M, glowC: string) => `${F(d, c, { l: 4, dk: 8 })}<path d="${d}" fill="${glowC}" opacity=".18"/>`;
  return `${ground(70)}
    <circle cx="100" cy="200" r="88" fill="#FFC84A" opacity=".08"/><circle cx="100" cy="200" r="64" fill="#FFD86B" opacity=".10"/>
    ${shoes(SHOE)}
    ${sleeve(46, 190, 26, 214, 18, TEAL)}${hand(22, 222, -20, -1)}${rArm(154, 190, 174, 214, 18, TEAL, 178, 222, 20)}
    ${F('M54,160 L146,160 L162,204 L138,238 L62,238 L38,204 Z', GOLD, { t: 6 })}
    ${glass('M64,170 L82,170 L78,228 L68,228 L48,204 Z', { ...TEAL, lt: '#B2F5EC' }, '#FFF7C8')}
    ${glass('M118,170 L136,170 L152,204 L132,228 L122,228 Z', { ...TEAL, b: '#1FA894', lt: '#4FD8C4' }, '#FFF7C8')}
    ${glass('M88,170 L112,170 L116,228 L84,228 Z', RUBY, '#FFE6A0')}
    <g transform="translate(100 199)"><g fill="${GOLD.sh}"><rect x="-10" y="-10" width="20" height="20"/><rect x="-10" y="-10" width="20" height="20" transform="rotate(45)"/></g><g fill="#FFF3B8"><rect x="-6.5" y="-6.5" width="13" height="13"/><rect x="-6.5" y="-6.5" width="13" height="13" transform="rotate(45)"/></g></g>
    ${shineS('M91,176 L90,190', 3.5)}
    ${F('M52,156 H148 V170 H52 Z', GOLD, { l: 3, dk: 5 })}${F('M60,232 H140 L132,246 H68 Z', GOLD, { l: 3, dk: 6 })}
    ${[62, 100, 138].map((x) => `<circle cx="${x}" cy="163" r="2.4" fill="${GOLD.dp}"/>`).join('')}
    ${F(dome, GOLD, { l: 8, dk: 16, t: 5 })}${holes}
    ${F('M26,140 C27,131 28,125 30,118 L170,118 C172,125 173,131 174,140 Z', TEAL, { l: 3, dk: 5 })}
    ${[34, 48, 152, 166].map((x) => gem(x, 129, 5.5, RUBY, 0.8)).join('')}
    ${shineS('M38,104 C42,88 50,77 62,68', 5)}${shineS('M104,26 C106,34 110,40 114,44', 3, '#fff', 0.7)}
    <path d="${win}" fill="none" stroke="${GOLD.dp}" stroke-width="9"/><path d="${win}" fill="none" stroke="${GOLD.sh}" stroke-width="5"/>
    ${faceIn(win, f, xp, '#FFE3A0')}
    <path d="M93,20 h14 l-3,-10 h-8 Z" fill="${GOLD.sh}"/>${F('M91,0 a9,9 0 1 0 18,0 a9,9 0 1 0 -18,0Z', GOLD, { l: 2.5, dk: 4 })}
    <circle cx="100" cy="-18" r="7.5" fill="none" stroke="${GOLD.dp}" stroke-width="4.5"/><circle cx="100" cy="-19" r="7.5" fill="none" stroke="${GOLD.b}" stroke-width="2.6"/>
    <path d="M100,246 v8" stroke="${RUBY.dp}" stroke-width="3"/>${F('M95,256 a5,5 0 1 0 10,0 a5,5 0 1 0 -10,0Z', GOLD, { l: 2, dk: 3 })}
    ${[-5, 0, 5].map((dx) => `<path d="M${100 + dx * 0.6},260 L${100 + dx * 1.5},276" stroke="${dx ? RUBY.sh : RUBY.b}" stroke-width="4" stroke-linecap="round"/>`).join('')}
    ${spark(168, 172, 7, '#FFF3B0')}${spark(30, 160, 5)}`;
}

/** A palm frond along a curve from root r through c to tip t (quadratic): a rib, lit leaflets above, shaded saw-tooth
 *  leaflets below, tapering at both ends. */
function frond(r: number[], c: number[], t: number[], W: number, LF: M): string {
  const n = 16, up: string[] = [], lo: string[] = [], rib: string[] = [];
  const P = (u: number) => [(1 - u) ** 2 * r[0] + 2 * u * (1 - u) * c[0] + u * u * t[0], (1 - u) ** 2 * r[1] + 2 * u * (1 - u) * c[1] + u * u * t[1]];
  for (let i = 0; i <= n; i++) {
    const u = i / n, p = P(u), q = P(Math.min(1, u + 0.01)), o = P(Math.max(0, u - 0.01));
    let nx = -(q[1] - o[1]), ny = q[0] - o[0];
    const L = Math.hypot(nx, ny) || 1; nx /= L; ny /= L;
    if (ny > 0) { nx = -nx; ny = -ny; }
    const w = W * Math.pow(Math.sin(Math.PI * Math.min(1, u * 1.15)), 0.6) * (1 - 0.35 * u);
    up.push(`${p[0] + nx * w * 0.55},${p[1] + ny * w * 0.55}`);
    const k = i % 2 ? 1 : 0.5;
    lo.push(`${p[0] - nx * w * k},${p[1] - ny * w * k}`);
    rib.push(`${p[0]},${p[1]}`);
  }
  const all = `M${up.join(' L')} L${lo.reverse().join(' L')} Z`;
  return `<path d="${all}" fill="${LF.dp}" transform="translate(1.5 3)"/><path d="M${up.join(' L')} L${rib.slice().reverse().join(' L')} Z" fill="${LF.b}"/>
    <path d="M${rib.join(' L')} L${lo.join(' L')} Z" fill="${LF.sh}"/>
    <path d="M${rib.join(' L')}" fill="none" stroke="${LF.lt}" stroke-width="2.2" stroke-linecap="round"/>`;
}

/** 2. Date palm (Rare: the trunk's scales). */
function cPalm(f: Partial<Fig>, xp: Xp = 'happy'): string {
  const TR: M = { lt: '#D9A86A', b: '#B9824A', sh: '#93612F', dp: '#6E4520', sp: '#F2D2A8' };
  const LF: M = { lt: '#9BE885', b: '#4CBF4A', sh: '#2F9A36', dp: '#1F7428', sp: '#D6FFC8' };
  const LF2: M = { lt: '#8AD474', b: '#3FA843', sh: '#2A8430', dp: '#1A6222', sp: '#D6FFC8' };
  const win = 'M62,148 C56,112 64,70 100,62 C136,70 144,112 138,148 Z';
  const R = [100, 44];
  const back = [[[30, -10], [-26, 40], 26], [[170, -10], [226, 40], 26], [[70, -40], [36, -36], 22], [[130, -40], [164, -36], 22]] as const;
  const front = [[[24, 10], [-30, 96], 28], [[176, 10], [230, 96], 28], [[50, 30], [10, 128], 24], [[150, 30], [190, 128], 24], [[92, -20], [100, -40], 18]] as const;
  const fr = (L: readonly (readonly [readonly number[], readonly number[], number])[], m: M) => L.map(([c, t, w]) => frond(R, c as number[], t as number[], w, m)).join('');
  const dates = (cx: number, cy: number) => `<path d="M${cx},${cy - 22} C${cx + 2},${cy - 12} ${cx},${cy - 6} ${cx},${cy}" stroke="#C98A30" stroke-width="3" fill="none"/>` + [[0, 0], [8, 3], [-7, 4], [2, 10], [10, 12], [-6, 13], [4, 20], [-2, 26]].map(([dx, dy]) => `<ellipse cx="${cx + dx}" cy="${cy + dy}" rx="5" ry="6.4" fill="#9A3E10"/><ellipse cx="${cx + dx - 0.6}" cy="${cy + dy - 0.6}" rx="4.3" ry="5.6" fill="${dy > 12 ? '#E07A1E' : '#F2A21E'}"/><circle cx="${cx + dx - 1.8}" cy="${cy + dy - 2.6}" r="1.4" fill="#FFE2B0"/>`).join('');
  const trunkBody = 'M60,150 C50,180 52,220 66,244 L134,244 C148,220 150,180 140,150 Z';
  const id = uid();
  const scales = Array.from({ length: 8 }, (_, r) => Array.from({ length: 7 }, (_, c) => { const x = 46 + c * 18 + (r % 2) * 9, y = 150 + r * 13; return `<path d="M${x - 10},${y} Q${x},${y + 16} ${x + 10},${y} Q${x},${y + 8} ${x - 10},${y}Z" fill="${TR.dp}"/><path d="M${x - 7},${y + 2} Q${x},${y + 9} ${x + 7},${y + 2}" stroke="${TR.lt}" stroke-width="1.6" fill="none"/>`; }).join('')).join('');
  const hood = 'M46,156 C34,112 52,64 100,56 C148,64 166,112 154,156 Z';
  const fib = Array.from({ length: 9 }, (_, i) => `<path d="M${52 + i * 12},${66 + Math.abs(i - 4) * 6} L${46 + i * 13},156" stroke="${TR.sh}" stroke-width="1.6" opacity=".7"/>`).join('');
  return `${ground(64)}${fr(back, LF2)}${shoes(SHOE)}
    ${sleeve(54, 176, 30, 208, 18, TR)}${rArm(146, 176, 170, 208, 18, TR, 174, 216, 26)}${hand(26, 216, -26, -1)}
    <clipPath id="t${id}"><path d="${trunkBody}"/></clipPath>
    ${F(trunkBody, TR, { t: 5 })}<g clip-path="url(#t${id})">${scales}</g>
    <clipPath id="h${id}"><path d="${hood}"/></clipPath>
    ${F(hood, TR, { l: 6, dk: 12, t: 4 })}<g clip-path="url(#h${id})">${fib}</g>
    <path d="${win}" fill="none" stroke="${TR.dp}" stroke-width="8"/>
    ${faceIn(win, f, xp, '#FFE9C8', '#3A2000')}
    ${fr(front, LF)}
    ${F('M84,52 C84,34 116,34 116,52 C116,60 84,60 84,52 Z', TR, { l: 3, dk: 6 })}
    ${dates(46, 120)}${dates(156, 120)}`;
}

/** 3. Crescent moon (Mythic: glowing stars, a shimmer travelling across the moon). */
function cCrescent(f: Partial<Fig>, xp: Xp = 'happy'): string {
  const MO: M = { lt: '#FFFBE0', b: '#FFEC9E', sh: '#F5CF5C', dp: '#D9A62E', sp: '#FFFFFF' };
  const NT: M = { lt: '#5C6EE6', b: '#3A48C8', sh: '#2A35A0', dp: '#1C2478', sp: '#C8D2FF' };
  const win = 'M64,146 C58,112 66,70 100,62 C134,70 142,112 136,146 Z';
  const moon = 'M150,-14 C78,-10 22,48 22,124 C22,196 74,250 146,256 C96,232 66,184 66,124 C66,60 100,10 150,-14 Z';
  const id = uid();
  const robe = 'M58,150 C48,184 50,222 62,246 L138,246 C150,222 152,184 142,150 Z';
  const star = (x: number, y: number, r: number) => `<circle cx="${x}" cy="${y}" r="${r * 2.2}" fill="#FFF3B0" opacity=".22"/>${spark(x, y, r, '#FFF6C8')}`;
  return `${ground(66)}
    <circle cx="70" cy="120" r="96" fill="#FFF0A0" opacity=".08"/>
    ${F(moon, MO, { l: 7, dk: 16, t: 6 })}
    <clipPath id="m${id}"><path d="${moon}"/></clipPath>
    <g clip-path="url(#m${id})">
      <circle cx="40" cy="96" r="9" fill="${MO.sh}"/><circle cx="41.5" cy="94" r="7" fill="${MO.b}"/>
      <circle cx="44" cy="176" r="12" fill="${MO.sh}"/><circle cx="46" cy="173.5" r="9.5" fill="${MO.b}"/>
      <circle cx="70" cy="40" r="6" fill="${MO.sh}"/><circle cx="71" cy="38.6" r="4.6" fill="${MO.b}"/>
      <path d="M-20,150 L120,10 L138,10 L-2,150Z" fill="#fff" opacity=".45"/>
    </g>
    ${shineS('M40,70 C48,40 70,16 100,4', 4)}
    ${shoes({ ...SHOE, b: '#2A35A0', sh: '#1C2478', lt: '#5C6EE6' })}
    ${sleeve(56, 178, 34, 206, 18, NT)}${rArm(144, 178, 168, 204, 18, NT, 172, 212, 26)}${hand(30, 214, -24, -1)}
    ${F(robe, NT, { t: 5 })}
    <clipPath id="r${id}"><path d="${robe}"/></clipPath>
    <g clip-path="url(#r${id})">${[[76, 176, 3], [118, 168, 2.4], [96, 204, 3.4], [130, 222, 2.6], [70, 228, 2.2], [112, 238, 2]].map(([x, y, r]) => star(x, y, r)).join('')}</g>
    ${F('M48,154 C40,110 58,58 100,52 C142,58 160,110 152,154 Z', NT, { l: 6, dk: 12, t: 4 })}
    ${[[62, 80, 3], [140, 84, 3.4], [56, 124, 2.6], [146, 128, 2.4], [100, 58, 2.8]].map(([x, y, r]) => star(x, y, r)).join('')}
    <path d="${win}" fill="none" stroke="${NT.dp}" stroke-width="8"/>
    ${faceIn(win, f, xp, '#FFF1D0', '#0E1450')}
    ${star(172, 40, 7)}${star(188, 96, 4.5)}${star(168, 150, 3.5)}`;
}

/** 4. Honey pot (Common: two accents, the rope and the drips). */
function cHoney(f: Partial<Fig>, xp: Xp = 'laugh'): string {
  const POT: M = { lt: '#FFB36B', b: '#F08A3A', sh: '#CC6824', dp: '#A04E16', sp: '#FFE2C2' };
  const HN: M = { lt: '#FFE48A', b: '#FFC21F', sh: '#F29E00', dp: '#C77800', sp: '#FFFBE0' };
  const win = 'M60,142 C56,104 66,66 100,62 C134,66 144,104 140,142 Z';
  const pot = 'M66,150 C30,160 24,214 52,240 C64,250 136,250 148,240 C176,214 170,160 134,150 Z';
  const lid = 'M38,68 C38,40 66,22 100,20 C134,22 162,40 162,68 C162,78 38,78 38,68 Z';
  const drips = 'M40,70 C38,86 44,104 50,96 C52,116 60,122 62,100 C64,84 68,80 70,76 C76,82 84,80 88,74 L112,74 C116,80 124,82 130,76 C132,80 136,84 138,100 C140,122 148,116 150,96 C156,104 162,86 160,70 Z';
  return `${ground(70)}${shoes(SHOE)}
    ${sleeve(54, 176, 28, 196, 18, POT)}${sleeve(146, 176, 168, 160, 18, POT)}${hand(24, 202, -40, -1)}
    <g transform="rotate(-30 176 150)"><rect x="172" y="104" width="7" height="62" rx="3.5" fill="#8E5A2C"/><rect x="172" y="104" width="3" height="62" rx="1.5" fill="#C08A54"/>
      ${F('M162,96 C162,84 190,84 190,96 L190,108 C190,120 162,120 162,108 Z', HN, { l: 3, dk: 5 })}
      ${[100, 106, 112].map((y) => `<path d="M163,${y} H189" stroke="${HN.dp}" stroke-width="2"/>`).join('')}</g>
    ${hand(170, 160, 30, 1)}
    ${F(pot, POT, { l: 8, dk: 18, t: 5 })}
    ${shineS('M48,190 C48,176 54,166 64,160', 6, POT.sp)}
    ${F('M60,146 C70,138 130,138 140,146 L142,160 C130,168 70,168 58,160 Z', { lt: '#E9D2A0', b: '#D4B474', sh: '#B08E4C', dp: '#86683A', sp: '#fff' }, { l: 3, dk: 6 })}
    <path d="M62,152 C80,158 120,158 138,152" stroke="#86683A" stroke-width="2.4" fill="none" stroke-dasharray="5 4"/>
    <path d="M128,156 C134,168 128,182 122,186 M128,156 C138,166 140,178 136,186" stroke="#B08E4C" stroke-width="4" stroke-linecap="round" fill="none"/>
    ${F('M44,72 C36,110 42,152 56,158 L144,158 C158,152 164,110 156,72 Z', POT, { l: 5, dk: 10 })}
    <path d="${win}" fill="none" stroke="${POT.dp}" stroke-width="8"/>
    ${faceIn(win, f, xp, '#FFE6B0')}
    ${F(lid, POT, { l: 5, dk: 10, t: 4 })}
    ${F(drips, HN, { l: 3, dk: 5 })}${shineS('M45,82 v8 M144,86 v8', 2.6, HN.sp)}
    ${F('M88,24 C88,8 112,8 112,24 Z', POT, { l: 3, dk: 6 })}${F('M94,10 C94,0 106,0 106,10 Z', HN, { l: 2, dk: 3 })}
    ${shineS('M54,44 C62,34 76,28 90,26', 4, POT.sp)}`;
}

/** 5. Camel (Rare: the saddle blanket's pattern and tassels). */
function cCamel(f: Partial<Fig>, xp: Xp = 'happy'): string {
  const FUR: M = { lt: '#F2CF94', b: '#DDAA62', sh: '#BF8840', dp: '#96652A', sp: '#FFF0D4' };
  const win = 'M62,150 C56,112 64,70 100,64 C136,70 144,112 138,150 Z';
  const hood = 'M40,160 C26,112 40,50 76,22 C88,14 112,14 124,22 C160,50 174,112 160,160 Z';
  const snout = 'M64,22 C60,-2 80,-20 104,-20 C128,-20 146,-2 142,22 C140,42 124,54 104,54 C82,54 66,42 64,22 Z';
  const body = 'M60,154 C44,190 48,226 64,246 L136,246 C152,226 156,190 140,154 Z';
  const id = uid();
  const blanket = 'M44,166 C70,178 130,178 156,166 L160,204 C130,214 70,214 40,204 Z';
  const tri = Array.from({ length: 9 }, (_, i) => { const x = 46 + i * 13.5; return `<path d="M${x},184 l6.7,9 h-13.4Z" fill="${i % 2 ? '#1E2A44' : '#F4F1E8'}"/>`; }).join('');
  return `${ground(66)}${shoes(SHOE)}
    ${F('M128,150 C134,122 162,114 176,132 C186,146 178,166 160,170 Z', FUR, { l: 5, dk: 10, t: 4 })}
    ${sleeve(54, 178, 32, 210, 18, FUR)}${rArm(146, 178, 168, 210, 18, FUR, 172, 218, 24)}${hand(28, 218, -24, -1)}
    ${F(body, FUR, { t: 5 })}
    <clipPath id="b${id}"><path d="${blanket}"/></clipPath>
    ${F(blanket, { lt: '#FF7A7A', b: '#E2404E', sh: '#B82838', dp: '#8E1C2A', sp: '#fff' }, { l: 3, dk: 6, t: 3 })}
    <g clip-path="url(#b${id})"><rect x="30" y="176" width="140" height="4" fill="#F4F1E8"/>${tri}<rect x="30" y="196" width="140" height="4" fill="#1E2A44"/></g>
    ${[50, 74, 100, 126, 150].map((x, i) => `<path d="M${x},${208 + (i % 2 ? 2 : 0)} v10" stroke="#B82838" stroke-width="3"/><circle cx="${x}" cy="${222 + (i % 2 ? 2 : 0)}" r="4.5" fill="${i % 2 ? '#FFC800' : '#2CC4AE'}"/>`).join('')}
    ${F(hood, FUR, { l: 7, dk: 14, t: 4 })}
    ${F('M60,20 C46,10 42,-6 52,-10 C60,-12 66,2 70,14 Z', FUR, { l: 2, dk: 4 })}${F('M140,20 C154,10 158,-6 148,-10 C140,-12 134,2 130,14 Z', FUR, { l: 2, dk: 4 })}
    ${F(snout, FUR, { l: 5, dk: 10, t: 4 })}
    ${F('M76,32 C76,20 130,20 130,32 C130,50 76,50 76,32 Z', { lt: '#F7DDB0', b: '#ECC584', sh: '#D3A65E', dp: '#B08440', sp: '#fff' }, { l: 2, dk: 4 })}
    <path d="M90,31 q3,4 6,0 M110,31 q3,4 6,0" stroke="#6E4520" stroke-width="3" stroke-linecap="round" fill="none"/>
    <path d="M94,41 q9,6 18,0" stroke="#6E4520" stroke-width="2.6" stroke-linecap="round" fill="none"/>
    <path d="M78,4 q7,-6 14,0 M114,4 q7,-6 14,0" stroke="#4A2C14" stroke-width="3.4" stroke-linecap="round" fill="none"/>
    <path d="M76,8 q9,5 17,0 M112,8 q9,5 17,0" fill="#4A2C14"/>
    ${shineS('M74,-8 C84,-16 96,-18 106,-18', 3.5, FUR.sp)}
    <path d="${win}" fill="none" stroke="${FUR.dp}" stroke-width="8"/>
    ${faceIn(win, f, xp, '#FFEBC8', '#3A2000')}`;
}

/** 6. Dallah, the Arabic coffee pot (Epic: steam rising from the spout). */
function cDallah(f: Partial<Fig>, xp: Xp = 'happy'): string {
  const BR: M = { lt: '#FFE79A', b: '#F2BE3A', sh: '#CF9420', dp: '#A06C10', sp: '#FFF8D8' };
  const CU: M = { lt: '#F7A27A', b: '#D9714A', sh: '#B4522F', dp: '#8A3A1E', sp: '#FFD6C2' };
  const win = 'M62,142 C58,106 66,70 100,66 C134,70 142,106 138,142 Z';
  const lid = 'M54,62 C56,34 80,16 100,2 C120,16 144,34 146,62 Z';
  const neck = 'M46,150 C36,116 46,70 100,62 C154,70 164,116 154,150 Z';
  const belly = 'M66,152 C34,166 26,214 44,238 C56,252 144,252 156,238 C174,214 166,166 134,152 Z';
  const spout = 'M150,176 C176,168 186,140 182,104 C180,92 190,88 196,96 C202,130 190,186 156,200 Z';
  return `${ground(70)}${shoes(SHOE)}
    ${F('M46,166 C14,170 12,214 44,222 L46,210 C24,204 26,180 50,178 Z', BR, { l: 2, dk: 4 })}
    ${F(spout, BR, { l: 4, dk: 8, t: 3 })}${shineS('M186,104 C186,130 182,160 170,178', 2.6, BR.sp)}
    ${[0, 1, 2].map((i) => `<path d="M${193 + i * 3},${80 - i * 16} c-8,-8 8,-12 0,-20" stroke="#fff" stroke-width="${5 - i}" stroke-linecap="round" fill="none" opacity="${0.6 - i * 0.15}"/>`).join('')}
    ${sleeve(56, 176, 34, 204, 18, CU)}${rArm(144, 176, 166, 204, 18, CU, 170, 212, 24)}${hand(30, 212, -24, -1)}
    ${F(belly, BR, { l: 8, dk: 18, t: 5 })}
    ${[184, 214].map((y) => F(`M40,${y} C70,${y + 8} 130,${y + 8} 160,${y} L160,${y + 9} C130,${y + 17} 70,${y + 17} 40,${y + 9} Z`, CU, { l: 2, dk: 3 })).join('')}
    ${[60, 80, 100, 120, 140].map((x) => `<circle cx="${x}" cy="${200 + (x === 100 ? 2 : x === 80 || x === 120 ? 1.4 : 0)}" r="3" fill="${BR.dp}"/><circle cx="${x - 0.8}" cy="${199.2 + (x === 100 ? 2 : x === 80 || x === 120 ? 1.4 : 0)}" r="1.6" fill="${BR.lt}"/>`).join('')}
    ${shineS('M46,212 C44,196 50,180 62,170', 5, BR.sp)}
    ${F(neck, BR, { l: 6, dk: 12, t: 4 })}
    ${F('M50,146 C74,156 126,156 150,146 L152,156 C126,166 74,166 48,156 Z', CU, { l: 2, dk: 4 })}
    <path d="${win}" fill="none" stroke="${BR.dp}" stroke-width="8"/>
    ${faceIn(win, f, xp, '#FFEBB8')}
    ${F(lid, BR, { l: 5, dk: 10, t: 4 })}
    ${F('M52,58 C74,66 126,66 148,58 L148,66 C126,74 74,74 52,66 Z', CU, { l: 2, dk: 4 })}
    ${[70, 85, 100, 115, 130].map((x) => `<path d="M${x},${30 + Math.abs(x - 100) * 0.5} l3,5 -3,5 -3,-5Z" fill="${BR.dp}"/>`).join('')}
    ${F('M92,6 C92,-8 108,-8 108,6 Z', CU, { l: 2, dk: 3 })}${F('M96,-6 C96,-18 104,-18 104,-6 Z', BR, { l: 1.5, dk: 3 })}
    ${shineS('M64,50 C70,32 82,20 94,12', 4, BR.sp)}`;
}


// ---------------------------------------------------------------- the badge collection: 8 families, own shape each
/** A polygon with rounded corners (radius r). */
function roundPoly(pts: number[][], r: number): string {
  const n = pts.length; let d = '';
  for (let i = 0; i < n; i++) {
    const p = pts[i], a = pts[(i + n - 1) % n], b = pts[(i + 1) % n];
    const la = Math.hypot(a[0] - p[0], a[1] - p[1]), lb = Math.hypot(b[0] - p[0], b[1] - p[1]), k = Math.min(r, la / 2.2, lb / 2.2);
    const p1 = [p[0] + (a[0] - p[0]) / la * k, p[1] + (a[1] - p[1]) / la * k], p2 = [p[0] + (b[0] - p[0]) / lb * k, p[1] + (b[1] - p[1]) / lb * k];
    d += `${i ? 'L' : 'M'}${p1[0].toFixed(1)},${p1[1].toFixed(1)} Q${p[0]},${p[1]} ${p2[0].toFixed(1)},${p2[1].toFixed(1)} `;
  }
  return d + 'Z';
}
type Shape = 'arch' | 'circle' | 'shield' | 'hexagon' | 'diamond' | 'khatam' | 'pennant' | 'rosette';
const C0 = [180, 262];
/** The family's outline, inset by d. */
function shapeD(k: Shape, d: number): string {
  const sc = (pts: number[][], R: number) => pts.map(([x, y]) => [C0[0] + (x - C0[0]) * (1 - d / R), C0[1] + (y - C0[1]) * (1 - d / R)]);
  const ring = (n: number, R: number, a0: number, f?: (i: number) => number) => Array.from({ length: n }, (_, i) => { const a = a0 + (i / n) * Math.PI * 2, r = R * (f ? f(i) : 1); return [C0[0] + Math.cos(a) * r, C0[1] + Math.sin(a) * r]; });
  switch (k) {
    case 'arch': return A(d);
    case 'circle': return `M${C0[0] - (128 - d)},${C0[1]} a${128 - d},${128 - d} 0 1 0 ${2 * (128 - d)},0 a${128 - d},${128 - d} 0 1 0 ${-2 * (128 - d)},0Z`;
    case 'shield': { const R = 140, P = sc([[64, 128], [180, 116], [296, 128], [292, 262], [180, 404], [68, 262]], R); return roundPoly(P, 30 - d * 0.6); }
    case 'hexagon': return roundPoly(sc(ring(6, 142, -Math.PI / 2), 142), 26 - d * 0.6);
    case 'diamond': return roundPoly(sc(ring(4, 150, -Math.PI / 2), 150), 36 - d);
    case 'khatam': return roundPoly(sc(ring(16, 146, -Math.PI / 2, (i) => (i % 2 ? 0.8 : 1)), 146), 10 - d * 0.3);
    case 'pennant': return roundPoly(sc([[70, 118], [290, 118], [290, 380], [180, 336], [70, 380]], 150), 22 - d * 0.5);
    case 'rosette': { const R = 134 - d, n = 16; let s2 = ''; for (let i = 0; i < n; i++) { const a = (i / n) * Math.PI * 2 - Math.PI / 2, b = ((i + 1) / n) * Math.PI * 2 - Math.PI / 2; const p1 = [C0[0] + Math.cos(a) * R * 0.94, C0[1] + Math.sin(a) * R * 0.94], p2 = [C0[0] + Math.cos(b) * R * 0.94, C0[1] + Math.sin(b) * R * 0.94]; const m = (a + b) / 2, cp = [C0[0] + Math.cos(m) * R * 1.12, C0[1] + Math.sin(m) * R * 1.12]; s2 += `${i ? '' : `M${p1[0]},${p1[1]}`} Q${cp[0]},${cp[1]} ${p2[0]},${p2[1]}`; } return s2 + 'Z'; }
  }
}

/** A sleepy owl perched at (x, y), its eyes closing (the Night Reader's joke: he outlasts the night bird). */
function owl(x: number, y: number, s: number): string {
  const B: M = { lt: '#C79A6E', b: '#A47448', sh: '#835530', dp: '#603A1C', sp: '#fff' };
  return `<g transform="translate(${x} ${y}) scale(${s})">
    ${F('M-22,0 C-26,-30 -14,-46 0,-46 C14,-46 26,-30 22,0 C18,12 -18,12 -22,0 Z', B, { l: 3, dk: 6, t: 3 })}
    <path d="M-16,-40 L-20,-56 L-6,-44 Z M16,-40 L20,-56 L6,-44 Z" fill="${B.sh}"/>
    <path d="M-12,-8 C-14,-22 14,-22 12,-8 C10,4 -10,4 -12,-8 Z" fill="#EAD2B0"/>
    ${[-6, 0, 6].map((dx) => `<path d="M${dx - 2},${-12 + Math.abs(dx) * 0.3} l2,3 2,-3" stroke="${B.sh}" stroke-width="1.4" fill="none"/>`).join('')}
    <circle cx="-8" cy="-30" r="8" fill="#F4E4C8"/><circle cx="8" cy="-30" r="8" fill="#F4E4C8"/>
    <path d="M-13,-29 q5,4 10,0 M3,-29 q5,4 10,0" stroke="${B.dp}" stroke-width="2.4" stroke-linecap="round" fill="none"/>
    <path d="M-3,-26 L3,-26 L0,-20 Z" fill="#F2A21E"/>
    <path d="M-10,4 v5 M-6,4 v5 M6,4 v5 M10,4 v5" stroke="#F2A21E" stroke-width="2.6" stroke-linecap="round"/>
    <g font-family="Nunito" font-weight="900" fill="#E6E9FF"><text x="20" y="-48" font-size="13">z</text><text x="30" y="-60" font-size="10">z</text></g></g>`;
}
/** A puffed wind cloud blowing from the left (the Flame Keeper's joke: the flame will not go out). */
function windCloud(x: number, y: number): string {
  const W: M = { lt: '#FFFFFF', b: '#E3EAF6', sh: '#BCC8DC', dp: '#93A2BC', sp: '#fff' };
  return `<g transform="translate(${x} ${y})">${F('M-30,8 C-40,8 -42,-8 -32,-12 C-32,-26 -14,-30 -6,-20 C0,-32 22,-30 22,-14 C34,-14 36,6 24,8 Z', W, { l: 3, dk: 6, t: 3 })}
    <circle cx="20" cy="-2" r="6.5" fill="#FFC2C8"/><path d="M-12,-10 q4,-3 8,0 M2,-10 q4,-3 8,0" stroke="#5A6680" stroke-width="2.4" stroke-linecap="round" fill="none"/>
    <ellipse cx="26" cy="-2" rx="4" ry="3.4" fill="#5A6680"/>
    ${[[34, -10, 34], [34, 0, 42], [34, 10, 30]].map(([x0, y0, L]) => `<path d="M${x0},${y0} q${L / 2},${-6} ${L},0" stroke="#fff" stroke-width="3" stroke-linecap="round" fill="none" opacity=".75"/>`).join('')}</g>`;
}
/** A small bird (the Dhikr badge's joke: it joins in), at x, y. */
function bird(x: number, y: number, s: number): string {
  const B: M = { lt: '#9FE4FF', b: '#4FC3F7', sh: '#2A9CD6', dp: '#1B78AE', sp: '#fff' };
  return `<g transform="translate(${x} ${y}) scale(${s})">${F('M-14,0 C-14,-16 10,-18 14,-6 L22,-8 L16,0 C14,10 -14,10 -14,0 Z', B, { l: 2, dk: 4, t: 2 })}
    <path d="M-12,-2 C-6,-6 4,-4 6,2 C0,4 -8,4 -12,-2Z" fill="${B.sh}"/><path d="M-4,-8 q3,-3 6,0" stroke="#1E2A44" stroke-width="2" stroke-linecap="round" fill="none"/>
    <path d="M14,-8 L21,-6 L14,-3 Z" fill="#F2A21E"/><path d="M-4,8 v4 M2,8 v4" stroke="#F2A21E" stroke-width="2" stroke-linecap="round"/></g>`;
}
/** A cat curled asleep, one ear up (the Listener's joke: it listens too). */
function cat(x: number, y: number, s: number): string {
  const C: M = { lt: '#FFC68A', b: '#F5A04E', sh: '#D67E2C', dp: '#A85E1A', sp: '#fff' };
  return `<g transform="translate(${x} ${y}) scale(${s})">${F('M-34,6 C-38,-16 -14,-26 8,-22 C30,-18 40,-4 34,8 C28,16 -30,16 -34,6 Z', C, { l: 3, dk: 6, t: 3 })}
    <path d="M30,6 C44,4 46,-10 36,-12" stroke="${C.sh}" stroke-width="7" stroke-linecap="round" fill="none"/>
    ${F('M-36,0 C-40,-16 -24,-24 -14,-18 C-6,-12 -8,4 -20,6 C-28,7 -34,5 -36,0 Z', C, { l: 2, dk: 4 })}
    <path d="M-34,-12 L-34,-26 L-26,-18 Z" fill="${C.b}"/><path d="M-18,-20 L-12,-32 L-10,-18 Z" fill="${C.b}"/><path d="M-16,-21 L-12,-28 L-12,-20 Z" fill="#FFB3C0"/>
    <path d="M-31,-8 q3,2 6,0 M-21,-8 q3,2 6,0" stroke="${C.dp}" stroke-width="1.8" stroke-linecap="round" fill="none"/>
    ${[-6, 4, 14].map((dx) => `<path d="M${dx},-18 q3,6 0,12" stroke="${C.sh}" stroke-width="2.6" stroke-linecap="round" fill="none"/>`).join('')}</g>`;
}
/** Three books balanced on the head, the top one tipping (the Learner's joke). */
function books(x: number, y: number): string {
  const bk = (y0: number, w: number, c: M, rot: number) => `<g transform="rotate(${rot} ${x} ${y0})">${F(`M${x - w / 2},${y0 - 12} H${x + w / 2} V${y0} H${x - w / 2} Z`, c, { l: 2, dk: 4, t: 2 })}<rect x="${x - w / 2 + 3}" y="${y0 - 9}" width="${w - 10}" height="6" rx="1" fill="#FFF8E8"/></g>`;
  return bk(y, 86, RUBY, 0) + bk(y - 13, 78, TEAL, -4) + bk(y - 27, 70, { lt: '#FFE36B', b: '#FFC800', sh: '#F0A000', dp: '#C27A00', sp: '#fff' }, 9);
}
/** A tall trophy (the Champion's joke: bigger than him, his face in its shine). */
function trophy(x: number, y: number, s: number): string {
  return `<g transform="translate(${x} ${y}) scale(${s})">
    ${F('M-20,60 H20 L16,74 H-16 Z', GOLD, { l: 2, dk: 4, t: 3 })}${F('M-6,34 H6 L8,60 H-8 Z', GOLD, { l: 2, dk: 3 })}
    <path d="M-30,-30 C-52,-30 -50,4 -24,6" stroke="${GOLD.sh}" stroke-width="7" fill="none"/><path d="M30,-30 C52,-30 50,4 24,6" stroke="${GOLD.sh}" stroke-width="7" fill="none"/>
    ${F('M-34,-40 H34 C34,0 18,34 0,36 C-18,34 -34,0 -34,-40 Z', GOLD, { l: 4, dk: 8, t: 3 })}
    <ellipse cx="0" cy="-40" rx="34" ry="6" fill="${GOLD.dp}"/>
    <circle cx="-8" cy="-6" r="9" fill="#F5B092" opacity=".55"/><path d="M-12,-4 q4,3 8,0" stroke="#7A3E1A" stroke-width="1.6" fill="none" opacity=".6"/>
    ${shineS('M-24,-30 C-24,-14 -20,0 -12,12', 3.4, GOLD.sp)}${spark(22, -22, 6)}</g>`;
}
/** The Eid gift's bow, far bigger than the head (the Generous badge's joke). */
function bigBow(x: number, y: number): string {
  const R2: M = { lt: '#FF9AD0', b: '#FF5CAE', sh: '#E03A8E', dp: '#B0226C', sp: '#fff' };
  return `<g transform="translate(${x} ${y})">${F('M0,0 C-30,-40 -76,-30 -66,0 C-60,18 -24,14 0,0 Z', R2, { l: 3, dk: 6, t: 3 })}${F('M0,0 C30,-40 76,-30 66,0 C60,18 24,14 0,0 Z', R2, { l: 3, dk: 6, t: 3 })}
    <path d="M-6,4 L-26,40 L-14,38 L-10,50 Z M6,4 L26,40 L14,38 L10,50 Z" fill="${R2.sh}"/>${F('M-12,-8 a12,12 0 1 0 24,0 a12,12 0 1 0 -24,0Z', R2, { l: 2, dk: 4 })}</g>`;
}

type Fam = { f?: Partial<Fig>; shape: Shape; tier: TierName; n: string; name: string; what: string; sky: string[]; ribbon: M; hold?: number; xp: Xp; joke: string; under?: string; deco: string };
function familyBadge(o: Fam): string {
  const id = uid(), m = TIER_M[o.tier], lvl = ['bronze', 'silver', 'gold', 'platinum', 'diamond'].indexOf(o.tier);
  const S = (d: number) => shapeD(o.shape, d), face = S(17);
  const s = 1.04, fw = 200 * s, fx = 180 - fw / 2, fy = o.shape === 'pennant' ? 128 : 138;
  const person = fig({ hold: o.hold ?? 0, outC: 4, head: 1, headC: 0, ...o.f }, fx, fy, fw, o.xp);
  let back = '', frame = '', top = '', fx2 = '';
  if (lvl >= 3) back += rays(180, 262, 262, 18, lvl === 4 ? '#7FE7FF' : '#B79BFF', 0.5);
  if (lvl === 4) back += `<circle cx="180" cy="262" r="196" fill="#9FEFFF" opacity=".10"/><circle cx="180" cy="262" r="168" fill="#C9F7FF" opacity=".12"/>`;
  if (lvl === 4) {
    const pts = along(S(0), 44), ptsI = along(S(17), 44);
    frame += `<path d="${S(0)}" transform="translate(0 9)" fill="${ICE.dp}"/>`;
    for (let i = 0; i < 43; i++) {
      const [a, b] = [pts[i], pts[i + 1]], [c, d] = [ptsI[i + 1], ptsI[i]];
      const nx = (a[0] + b[0]) / 2 - 180, ny = (a[1] + b[1]) / 2 - 262, lit = -(nx * 0.7 + ny * 0.7) / Math.hypot(nx, ny);
      const tone = lit > 0.45 ? '#FFFFFF' : lit > 0.05 ? ICE.lt : lit > -0.4 ? ICE.b : ICE.sh;
      const mx = (a[0] + b[0] + c[0] + d[0]) / 4, my = (a[1] + b[1] + c[1] + d[1]) / 4;
      frame += `<path d="M${a[0]},${a[1]} L${b[0]},${b[1]} L${mx},${my} Z" fill="${tone}"/><path d="M${b[0]},${b[1]} L${c[0]},${c[1]} L${mx},${my} Z" fill="${i % 2 ? ICE.b : ICE.sh}"/><path d="M${c[0]},${c[1]} L${d[0]},${d[1]} L${mx},${my} Z" fill="${i % 3 ? ICE.sh : '#FFB8EA'}"/><path d="M${d[0]},${d[1]} L${a[0]},${a[1]} L${mx},${my} Z" fill="${lit > 0 ? ICE.lt : ICE.b}"/>`;
    }
  } else frame += rim(S(0), S(9), S(17), m, id);
  if (lvl === 1) frame += along(S(13), 34).map(([x, y]) => `<circle cx="${x}" cy="${y + 0.6}" r="2.6" fill="${m.dp}"/><circle cx="${x}" cy="${y}" r="2.6" fill="${m.lt}"/>`).join('');
  if (lvl === 2) frame += along(S(4.5), 28).map(([x, y], i) => i % 2 ? `<circle cx="${x}" cy="${y}" r="2.4" fill="${m.dp}"/>` : (() => { const k = khatam(x, y, 5.2); return `<g fill="${m.sh}">${k.sq(0)}${k.sq(45)}</g><circle cx="${x - 0.8}" cy="${y - 0.8}" r="1.6" fill="${m.sp}"/>`; })()).join('');
  if (lvl === 3) frame += along(S(8.5), 8, 0.06, 0.94).map(([x, y]) => `<circle cx="${x}" cy="${y}" r="10.5" fill="${m.dp}"/>` + gem(x, y, 12, { ...AMETHYST, b: '#C99BFF', lt: '#F0E0FF' }, 0.82)).join('');
  // the top of the frame: gold a gem, platinum and diamond the star crown
  const topY = Math.min(...along(S(0), 60).map((p) => p[1]));
  if (lvl === 2) top = `<circle cx="180" cy="${topY + 2}" r="15" fill="${m.dp}"/>${gem(180, topY, 14, RUBY, 0.86)}`;
  if (lvl >= 3) { const k = khatam(180, topY - 12, 34), M2 = lvl === 4 ? ICE : m; top = `<g fill="${M2.dp}" transform="translate(0 7)">${k.sq(0)}${k.sq(45)}</g><g fill="${M2.b}">${k.sq(0)}${k.sq(45)}</g><circle cx="180" cy="${topY - 12}" r="18" fill="${M2.sh}"/>${gem(180, topY - 12, 15, lvl === 4 ? { ...RUBY, b: '#FF7FC8', lt: '#FFC4E8', sh: '#E04FA8', dp: '#B02E82' } : AMETHYST, 0.86)}`; }
  if (lvl === 4) fx2 = shard(30, 150, 18, -24) + shard(332, 132, 22, 20) + shard(22, 320, 13, -8, { ...ICE, b: '#FFC4EE', sh: '#F08FD0', dp: '#C05AA8', lt: '#FFE6F7' }) + shard(340, 330, 15, 14) + spark(330, 216, 10) + spark(28, 232, 8, '#CFF8FF');
  if (lvl === 3) fx2 = spark(322, 126, 10) + spark(38, 146, 7, '#E7DDFF');
  if (lvl === 2) fx2 = spark(318, 150, 8, '#FFF3B0') + spark(42, 170, 6);
  const glowAt = [180, 260];
  const inside = `<path d="${face}" fill="${o.sky[0]}"/><g clip-path="url(#F${id})"><path d="${face}" transform="translate(0 11)" fill="${o.sky[1]}"/>
      <circle cx="${glowAt[0]}" cy="${glowAt[1]}" r="128" fill="${o.sky[2]}"/><circle cx="${glowAt[0]}" cy="${glowAt[1]}" r="94" fill="${o.sky[3]}"/>
      <path d="M0,420 L150,100 L196,100 L46,420Z M120,420 L270,100 L294,100 L144,420Z" fill="#fff" opacity=".07"/>
      ${o.deco}${o.under ?? ''}<g filter="url(#S${id})">${person}</g></g>`;
  let foot = '';
  if (lvl === 0) {
    const pl = 'M126,370 H234 Q246,370 246,382 V418 Q246,430 234,430 H126 Q114,430 114,418 V382 Q114,370 126,370 Z';
    foot = `<path d="${pl}" transform="translate(0 7)" fill="${m.dp}"/><path d="${pl}" fill="${m.b}"/><path d="M126,370 H234 Q246,370 246,382 V388 H114 V382 Q114,370 126,370Z" fill="${m.lt}"/><path d="M114,416 H246 V418 Q246,430 234,430 H126 Q114,430 114,418Z" fill="${m.sh}"/>${num(o.n, 416, 44, m)}`;
  } else foot = (lvl <= 2 ? scroll(84, 400, -1, m) + scroll(276, 400, 1, m) : '') + ribbon(408, 204, o.ribbon, o.n, lvl === 4 ? { ...ICE, sh: '#3E7FE0', dp: '#2A56B0' } : m);
  const sc = [0.86, 0.9, 0.94, 0.97, 1][lvl];
  return `<svg viewBox="0 0 360 470" width="300" height="392" overflow="visible">
  <defs><clipPath id="F${id}"><path d="${face}"/></clipPath>
    <filter id="S${id}" x="-20%" y="-20%" width="140%" height="140%"><feOffset in="SourceAlpha" dx="9" dy="6" result="o"/><feFlood flood-color="#120C46" flood-opacity=".38"/><feComposite in2="o" operator="in"/></filter>
    <filter id="V${id}" x="-10%" y="-10%" width="120%" height="120%"><feOffset in="SourceAlpha" dx="-15" dy="-4" result="r"/><feComposite in="SourceAlpha" in2="r" operator="out" result="rb"/>
      <feFlood flood-color="#160F5A" flood-opacity=".32"/><feComposite in2="rb" operator="in" result="core"/><feMerge><feMergeNode in="SourceGraphic"/><feMergeNode in="core"/></feMerge></filter></defs>
  <ellipse cx="180" cy="456" rx="${120 * sc}" ry="10" fill="#060D10" opacity=".35"/>
  <g transform="translate(180 262) scale(${sc}) translate(-180 -262)">
    ${back}${frame}${inside}${top}<g filter="url(#V${id})">${person}</g>${o.joke}${foot}${fx2}
  </g></svg>`;
}

const FAMS: Fam[] = [
  { shape: 'arch', tier: 'gold', n: '100', name: 'Night Reader', what: 'pages read after Isha · the owl gives up first', sky: ['#2F2A8C', '#3D36AA', '#4E46C2', '#6158D6'], ribbon: RUBY, hold: 2, xp: 'happy',
    deco: [[110, 190], [252, 206], [100, 300], [262, 300]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="2.4" fill="#fff"/>`).join('') + lantern(110, 196, 26), joke: owl(180, 108, 1.35) },
  { shape: 'shield', tier: 'platinum', n: '100', name: 'Flame Keeper', what: '100 days in a row · the wind tries, the flame stays', sky: ['#B8402E', '#D8563A', '#EE7440', '#FF9A52'], ribbon: { lt: '#FFB07A', b: '#FF7A3A', sh: '#E05A20', dp: '#B04012', sp: '#fff' }, hold: 6, xp: 'laugh', f: { body: 1, head: 4, headC: 6, outC: 9 },
    deco: `<circle cx="180" cy="330" r="70" fill="#FFC870" opacity=".35"/>`, joke: `<g transform="translate(334 330) scale(-1.15 1.15)">${windCloud(0, 0).replace(/q\$\{[^}]*\}/g, '')}</g>` },
  { shape: 'circle', tier: 'silver', n: '10K', name: 'Remembrance', what: '10,000 dhikr · a little bird joins in', sky: ['#1E8C6E', '#26A782', '#36BE96', '#52D4AC'], ribbon: { lt: '#7FEBC8', b: '#2CC48E', sh: '#1B9C6E', dp: '#117654', sp: '#fff' }, hold: 1, xp: 'kind', f: { outC: 0 },
    deco: [[106, 210], [256, 220], [98, 300]].map(([x, y], i) => `<path d="M${x},${y} c6,-10 16,-10 18,0 c-6,8 -14,8 -18,0Z" fill="#7FE6C2" transform="rotate(${i * 40 - 30} ${x} ${y})"/>`).join(''), joke: bird(204, 142, 1.5) },
  { shape: 'hexagon', tier: 'bronze', n: '10', name: 'Listener', what: '10 hours of recitation · the cat stays for all of it', sky: ['#2A6FC0', '#3584D6', '#4A9AE6', '#64B0F2'], ribbon: SILVER, xp: 'peace', f: { body: 1, head: 4, headC: 7, outC: 1 },
    deco: [64, 88].map((r, i) => `<path d="M${180 - r},${200} a${r},${r} 0 0 1 0,${90}" stroke="#BFE2FF" stroke-width="5" fill="none" opacity="${0.6 - i * 0.2}" stroke-linecap="round" transform="translate(-6 0)"/><path d="M${180 + r},${200} a${r},${r} 0 0 0 0,${90}" stroke="#BFE2FF" stroke-width="5" fill="none" opacity="${0.6 - i * 0.2}" stroke-linecap="round" transform="translate(6 0)"/>`).join(''), joke: cat(114, 364, 1.3) },
  { shape: 'diamond', tier: 'silver', n: '50', name: 'Learner', what: '50 Learn lessons · the books get higher', sky: ['#C2446E', '#D85A84', '#EA729A', '#F78CB0'], ribbon: { lt: '#7FC4FF', b: '#3D9BF0', sh: '#2A78CC', dp: '#1D5AA0', sp: '#fff' }, xp: 'think', f: { outC: 3, head: 1, headC: 0 },
    deco: `<path d="M120,190 h120 M110,214 h140 M104,238 h152" stroke="#fff" stroke-width="2" opacity=".18"/>`, joke: books(180, 168) },
  { shape: 'khatam', tier: 'diamond', n: '52', name: 'Friday Light', what: 'Al-Kahf on 52 Fridays · the oud smoke curls into a heart', sky: ['#0E6E6A', '#138A84', '#1CA69C', '#2EC2B4'], ribbon: { lt: '#FFFFFF', b: '#C9F6FF', sh: '#86DDF8', dp: '#4BB0DE', sp: '#fff' }, hold: 12, xp: 'happy', f: { outC: 0 },
    deco: [[104, 214], [258, 230], [96, 300]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="3" fill="#CFFFF6" opacity=".8"/>`).join(''), joke: `<path d="M182,330 C210,316 224,292 240,270 C256,248 246,228 262,212" stroke="#F2FFFC" stroke-width="7" fill="none" stroke-linecap="round" opacity=".7"/><path d="M188,326 C214,310 226,288 236,272" stroke="#fff" stroke-width="3" fill="none" stroke-linecap="round" opacity=".5"/><g transform="translate(270 196) scale(1.5)"><path d="M0,6 c-10,-14 -28,-2 -16,12 l16,14 16,-14 c12,-14 -6,-26 -16,-12Z" transform="translate(0 4)" fill="#D6468A"/><path d="M0,6 c-10,-14 -28,-2 -16,12 l16,14 16,-14 c12,-14 -6,-26 -16,-12Z" fill="#FF7EB8"/><path d="M-11,8 c-2,-4 2,-8 6,-6" stroke="#FFD3E8" stroke-width="3" fill="none" stroke-linecap="round"/></g>` },
  { shape: 'pennant', tier: 'gold', n: '#1', name: 'Champion', what: 'first in your league · the trophy is almost her size', sky: ['#9A2238', '#B82C48', '#D23A5A', '#E85470'], ribbon: { lt: '#9FD6FF', b: '#4AA8F0', sh: '#2C86D0', dp: '#1D64A8', sp: '#fff' }, xp: 'laugh', f: { body: 1, head: 4, headC: 3, outC: 4 },
    deco: [[120, 160, '#FFC800'], [240, 150, '#7FE7FF'], [270, 230, '#fff'], [96, 250, '#9BE885']].map(([x, y, c]) => `<rect x="${x}" y="${y}" width="9" height="5" rx="2" fill="${c}" transform="rotate(30 ${x} ${y})"/>`).join(''), joke: trophy(270, 292, 1.5) },
  { shape: 'rosette', tier: 'platinum', n: '25', name: 'Generous', what: '25 gifts given · the bow is bigger than his head', sky: ['#6A3CC8', '#7E4EDC', '#9264EC', '#A87CF6'], ribbon: { lt: '#FF9AD0', b: '#FF5CAE', sh: '#E03A8E', dp: '#B0226C', sp: '#fff' }, hold: 16, xp: 'laugh', f: { outC: 1 },
    deco: [[110, 200], [252, 196], [100, 290], [262, 288]].map(([x, y]) => `<path d="M${x},${y + 4} c-6,-8 -16,-2 -10,6 l10,8 10,-8 c6,-8 -4,-14 -10,-6Z" fill="#FFB3DA" opacity=".7"/>`).join(''), joke: `<g transform="translate(180 318) scale(1.45) translate(-180 -318)">${bigBow(180, 318)}</g>` },
];

const RAR: Record<string, string> = { COMMON: '#58C24E', RARE: '#3D9BF0', EPIC: '#A560E8', LEGENDARY: '#FFB020', MYTHIC: '#FF5C9A' };
/** A collection card: the costume on the man and on the woman side by side (radius 16, 2 px border, 4 px edge). */
function pairCard(fn: (f: Partial<Fig>, xp?: Xp) => string, name: string, rarity: string, price: string, hc: number): string {
  const rc = RAR[rarity];
  const stage = `<circle cx="100" cy="128" r="122" fill="${rc}" opacity=".10"/><circle cx="100" cy="128" r="92" fill="${rc}" opacity=".12"/><ellipse cx="100" cy="252" rx="92" ry="14" fill="${rc}" opacity=".22"/>`;
  const art = (f: Partial<Fig>, wave: boolean) => { WAVE = wave; LATE = ''; const a = fn(f) + LATE; WAVE = false; return `<svg viewBox="-26 -44 252 330" width="178" height="233" overflow="visible">${stage}${a}</svg>`; };
  return `<div class="c2"><div class="card2"><div class="tag" style="background:${RAR[rarity]}">${rarity}</div>
    <div class="pair">${art(MAN, true)}${art(WOMAN(hc), false)}</div>
    <div class="chip"><svg viewBox="0 0 20 20" width="18" height="18"><path d="M10,1 L12.6,7 19,7.6 14.2,12 15.6,18.5 10,15.2 4.4,18.5 5.8,12 1,7.6 7.4,7Z" fill="#FFC800"/></svg>${price}</div></div><b class="nm">${name}</b></div>`;
}

const g = document.getElementById('g')!;
const show = q.get('show') || 'ladder';
if (show === 'ladder') {
  const names: TierName[] = ['bronze', 'silver', 'gold', 'platinum', 'diamond'];
  const what = ['the frame', '+ beads, scrolls, ribbon, a lantern', '+ crescent, minarets, 2 lanterns, star band', '+ star crown, gems, olive branches, rays', '+ crystal frame, shards, halo'];
  g.innerHTML = names.map((t, i) => `<div class="c">${nightReader(t, ['10', '50', '100', '300', '1000'][i])}<b>${t[0].toUpperCase() + t.slice(1)}</b><i>${what[i]}</i></div>`).join('');
}
if (show === 'families') {
  g.innerHTML = FAMS.map((f) => `<div class="c3">${familyBadge(f)}<b>${f.name}</b><i>${f.what}</i></div>`).join('');
}
if (show === 'costumes') {
  g.innerHTML = pairCard(cFanous, 'Fanous lantern', 'LEGENDARY', '1200', 3) + pairCard(cPalm, 'Date palm', 'RARE', '400', 7)
    + pairCard(cCrescent, 'Crescent moon', 'MYTHIC', '2000', 2) + pairCard(cHoney, 'Honey pot', 'COMMON', '150', 7)
    + pairCard(cCamel, 'Camel', 'RARE', '450', 4) + pairCard(cDallah, 'Dallah coffee pot', 'EPIC', '800', 1);
}
document.fonts.ready.then(() => { (window as unknown as { __ready: boolean }).__ready = true; });
