// Craft samples for the rulebook (section 14): a badge built layer by layer to the recipe around our own character,
// in every tier. ?show=badge|tiers  (scratch bench: stills only)
import { DEFAULT, figureSvg, normalize, setAnime, type Fig, type PoseName, type Xp } from '../src/ui/figure';

setAnime(true);
const q = new URLSearchParams(location.search);

type Tier = { rim: string; rimD: string; band: string; num: string; numD: string; holo?: boolean };
const TIERS: Record<string, Tier> = {
  bronze: { rim: '#D9925A', rimD: '#A8642F', band: '#F6D2B0', num: '#C97B3F', numD: '#8E4E1F' },
  silver: { rim: '#B9C6D6', rimD: '#8495AA', band: '#EEF3F9', num: '#9DB0C6', numD: '#64768C' },
  gold: { rim: '#FFC800', rimD: '#D99A00', band: '#FFF0AE', num: '#F2B200', numD: '#B87800' },
  platinum: { rim: '#B79BFF', rimD: '#7E5CE0', band: '#EEE6FF', num: '#A07EFF', numD: '#6A45D0' },
  diamond: { rim: 'url(#holo)', rimD: '#5AA9D6', band: '#F3FBFF', num: 'url(#holoN)', numD: '#4A8FC0', holo: true },
};

/** A figure from figure.ts placed as a nested SVG at (x, y) w wide. */
function fig(f: Partial<Fig>, x: number, y: number, w: number, xp?: Xp, pose?: PoseName, clip?: string): string {
  const s = figureSvg(normalize({ ...DEFAULT, ...f } as Fig), { still: true, plain: true, xp, pose });
  const h = w * 1.31;
  return s.replace('<svg viewBox="0 0 200 262"', `<svg x="${x}" y="${y}" width="${w}" height="${h}" overflow="visible"${clip ? ` clip-path="url(#${clip})"` : ''} viewBox="0 0 200 262"`);
}

/** A rounded diamond (a rounded square turned 45 degrees) centred at cx, cy, from tip to tip 2r, corner radius k. */
const diamond = (cx: number, cy: number, r: number, k: number, attrs: string) => {
  const s = r * Math.SQRT2;
  return `<rect x="${cx - s / 2}" y="${cy - s / 2}" width="${s}" height="${s}" rx="${k}" transform="rotate(45 ${cx} ${cy})" ${attrs}/>`;
};

const spark = (x: number, y: number, r: number, c = '#fff') =>
  `<path d="M${x},${y - r} Q${x + r * 0.18},${y - r * 0.18} ${x + r},${y} Q${x + r * 0.18},${y + r * 0.18} ${x},${y + r} Q${x - r * 0.18},${y + r * 0.18} ${x - r},${y} Q${x - r * 0.18},${y - r * 0.18} ${x},${y - r}Z" fill="${c}"/>`;

/** A hanging lantern (brass cap and ring, warm glass with a window pattern, a glow), centred at x, top y, w wide. */
function lantern(x: number, y: number, w: number): string {
  const h = w * 1.5, gx = x - w / 2;
  return `<g>
    <circle cx="${x}" cy="${y + h * 0.55}" r="${w * 1.1}" fill="url(#glow)"/>
    <circle cx="${x}" cy="${y + w * 0.08}" r="${w * 0.12}" fill="none" stroke="#C98A12" stroke-width="${w * 0.07}"/>
    <path d="M${gx + w * 0.18},${y + h * 0.26} Q${x},${y + h * 0.02} ${gx + w * 0.82},${y + h * 0.26} Z" fill="#E9A81C"/>
    <path d="M${gx + w * 0.18},${y + h * 0.26} Q${x},${y + h * 0.13} ${gx + w * 0.82},${y + h * 0.26} Z" fill="#C98A12"/>
    <rect x="${gx + w * 0.12}" y="${y + h * 0.25}" width="${w * 0.76}" height="${h * 0.55}" rx="${w * 0.16}" fill="#FFD95A"/>
    <rect x="${gx + w * 0.12}" y="${y + h * 0.25}" width="${w * 0.76}" height="${h * 0.55}" rx="${w * 0.16}" fill="none" stroke="#E9A81C" stroke-width="${w * 0.08}"/>
    <path d="M${x},${y + h * 0.27} V${y + h * 0.78} M${gx + w * 0.14},${y + h * 0.52} H${gx + w * 0.86}" stroke="#E9A81C" stroke-width="${w * 0.06}"/>
    <path d="M${gx + w * 0.62},${y + h * 0.3} Q${gx + w * 0.78},${y + h * 0.33} ${gx + w * 0.78},${y + h * 0.46}" stroke="#fff" stroke-width="${w * 0.07}" stroke-linecap="round" fill="none" opacity=".85"/>
    <rect x="${gx + w * 0.2}" y="${y + h * 0.79}" width="${w * 0.6}" height="${h * 0.09}" rx="${w * 0.05}" fill="#C98A12"/>
    <rect x="${gx + w * 0.2}" y="${y + h * 0.79}" width="${w * 0.6}" height="${h * 0.04}" rx="${w * 0.02}" fill="#E9A81C"/>
  </g>`;
}

/** Four-finger grips over a held book's bottom edge (fingers wrap in front of what they hold): finger tips at (x, y),
 *  side -1 left hand / 1 right hand, s = scale. */
function grip(x: number, y: number, side: number, s: number, sk: string, skd: string): string {
  let o = '';
  for (let i = 0; i < 3; i++) {
    const fx = x + side * (-i * 8.6) * s, fy = y + Math.abs(i - 0.6) * 1.2 * s;
    o += `<rect x="${fx - 4.6 * s}" y="${fy - 7 * s}" width="${9.2 * s}" height="${14 * s}" rx="${4.6 * s}" fill="${sk}"/>`
      + `<rect x="${fx - 4.6 * s}" y="${fy + 2.6 * s}" width="${9.2 * s}" height="${4.4 * s}" rx="${2.2 * s}" fill="${skd}"/>`;
  }
  return o;
}

/** An arch (our mihrab window): x0..x1 wide, flat bottom at yb with round corners, sides up to ys, pointed apex at ya. */
function arch(x0: number, x1: number, yb: number, ys: number, ya: number, rb: number): string {
  const cx = (x0 + x1) / 2, w = x1 - x0, h = ys - ya;
  return `M${x0 + rb},${yb} Q${x0},${yb} ${x0},${yb - rb} L${x0},${ys}`
    + ` C${x0},${ys - h * .62} ${cx - w * .2},${ya + h * .18} ${cx},${ya}`
    + ` C${cx + w * .2},${ya + h * .18} ${x1},${ys - h * .62} ${x1},${ys}`
    + ` L${x1},${yb - rb} Q${x1},${yb} ${x1 - rb},${yb} Z`;
}
const archIn = (d: number) => arch(50 + d, 270 - d, 352 - d, 236, 150 + d * 1.5, Math.max(8, 30 - d));

/** A thumb on the page's lower corner and finger creases on the fist (the hand holds the mushaf, fingers in front). */
function thumb(x: number, y: number, side: number, s: number, sk: string, skd: string): string {
  return `<g transform="translate(${x} ${y}) rotate(${side * -52}) scale(${s})"><rect x="-6.4" y="-12" width="12.8" height="19" rx="6.4" fill="${skd}" transform="translate(0 1.6)"/><rect x="-6.4" y="-12" width="12.8" height="19" rx="6.4" fill="${sk}"/></g>`;
}

/** The badge: 320 x 420 box; an arch 220 wide (x 50..270), bottom at 352, the number across it. */
function badge(tier: Tier, n: string, uid: string, o: { locked?: boolean; xp?: Xp } = {}): string {
  const locked = !!o.locked, cx = 160;
  const t = locked ? { rim: '#5B6770', rimD: '#46525A', band: '#7D8991', num: '#5B6770', numD: '#46525A' } as Tier : tier;
  const face = locked ? '#6B7780' : '#A9B6F2';
  const fclip = `ff${uid}`;
  const s = 1.15, fw = 200 * s, fx = cx - fw / 2, fy = 50;
  const B = (bx: number, by: number) => [fx + bx * s, fy + by * s];
  let person = fig({ hold: 2, outC: 4, head: 1, headC: 0 }, fx, fy, fw, o.xp ?? 'happy').replace(/<rect[^>]*class="fg-shadow"[^>]*\/>/, '');
  if (!locked) { const [l1, l2] = B(76, 204), [r1, r2] = B(124, 204); person += thumb(l1, l2, -1, s, '#E9A27A', '#C7774F') + thumb(r1, r2, 1, s, '#E9A27A', '#C7774F'); }
  const body = locked ? `<g filter="url(#sil${uid})">${person}</g>` : person;
  const stars = locked ? '' : [[78, 268, 2.2], [246, 262, 2], [96, 236, 1.6], [232, 300, 1.8], [70, 312, 1.5]].map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#fff" opacity=".9"/>`).join('');
  return `<svg viewBox="0 0 320 420" width="320" height="420" overflow="visible">
  <defs>
    <linearGradient id="holo" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#7FE7FF"/><stop offset=".5" stop-color="#FFB3E6"/><stop offset="1" stop-color="#FFF2C9"/></linearGradient>
    <linearGradient id="holoN" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#5FD8F8"/><stop offset="1" stop-color="#C8A6FF"/></linearGradient>
    <radialGradient id="glow"><stop offset="0" stop-color="#FFE48A" stop-opacity=".6"/><stop offset="1" stop-color="#FFE48A" stop-opacity="0"/></radialGradient>
    <clipPath id="${fclip}"><path d="${archIn(19)}"/></clipPath>
    <filter id="sil${uid}"><feColorMatrix type="matrix" values="0 0 0 0 .29  0 0 0 0 .33  0 0 0 0 .36  0 0 0 1 0"/></filter>
  </defs>
  ${locked ? '' : `<g transform="rotate(-24 252 170)"><path d="M248,140 a32,32 0 1 0 30,48 a25,25 0 1 1 -30,-48Z" fill="#D99A00" transform="translate(0 4)"/><path d="M248,140 a32,32 0 1 0 30,48 a25,25 0 1 1 -30,-48Z" fill="#FFC800"/><path d="M234,156 q-5,10 0,20" stroke="#FFF3C4" stroke-width="3.5" stroke-linecap="round" fill="none"/></g>`}
  <path d="${archIn(0)}" transform="translate(0 9)" fill="${t.rimD}"/>
  <path d="${archIn(0)}" fill="${t.rim}"/>
  <path d="${archIn(11)}" fill="${t.band}"/>
  <path d="${archIn(19)}" fill="${face}"/>
  <g clip-path="url(#${fclip})">
    <path d="M0,360 L130,120 L176,120 L46,360Z M84,360 L214,120 L238,120 L108,360Z M170,360 L300,120 L312,120 L182,360Z" fill="#fff" opacity=".12"/>
    ${stars}
  </g>
  ${locked ? '' : `<circle cx="70" cy="244" r="58" fill="url(#glow)" clip-path="url(#${fclip})"/><path d="M70,192 V214" stroke="#B87800" stroke-width="3"/>${lantern(70, 210, 40)}`}
  ${body}
  ${locked ? '' : spark(262, 116, 15) + spark(288, 146, 7) + spark(42, 176, 8, '#FFE27A') + `<circle cx="252" cy="330" r="3" fill="#FFE27A"/><circle cx="64" cy="340" r="2.4" fill="#fff"/>`}
  <g font-family="Nunito" font-weight="900" font-size="76" text-anchor="middle" letter-spacing="-3">
    <text x="${cx}" y="${386}" fill="${t.numD}" stroke="${t.numD}" stroke-width="21" stroke-linejoin="round">${n}</text>
    <text x="${cx}" y="${379}" fill="#fff" stroke="${t.num}" stroke-width="21" stroke-linejoin="round" paint-order="stroke">${n}</text>
  </g>
</svg>`;
}


/** The fanous costume (rulebook section 14, costume recipe), in the figure's box units (200 x 262). The person's own face
 *  shows through the lantern's window; hands and feet still show; the cap and ring add height. Epic: a tassel. */
function fanous(f: Partial<Fig>, uid: string, xp: Xp = 'happy'): string {
  const G = '#FFC800', Gd = '#D99A00', Gl = '#FFE27A', T = '#22B8A6', Td = '#15907F', Rb = '#E2475E', Rbd = '#B8324A', sk = '#E9A27A', skd = '#C7774F';
  const win = 'M56,156 L56,100 C56,68 78,48 100,40 C122,48 144,68 144,100 L144,156 Z';
  const head = figureSvg(normalize({ ...DEFAULT, head: 0, hold: 0, ...f } as Fig), { still: true, plain: true, xp })
    .replace(/^<svg[^>]*>/, '').replace(/<\/svg>$/, '');
  const hand = (x: number, y: number, side: number) => `<g transform="translate(${x} ${y}) rotate(${side * 18})"><rect x="-11" y="-10" width="22" height="22" rx="10" fill="${skd}" transform="translate(0 2)"/><rect x="-11" y="-10" width="22" height="22" rx="10" fill="${sk}"/><rect x="${side > 0 ? -15 : 5}" y="-12" width="10" height="15" rx="5" fill="${sk}" transform="rotate(${side * -24} ${side > 0 ? -10 : 10} -4)"/><path d="M-6,4 h12 M-6,9 h12" stroke="${skd}" stroke-width="2" stroke-linecap="round"/></g>`;
  // body: brass top band, three glass panels (side panels foreshortened), brass base
  const body = `
    <path d="M58,162 L142,162 L160,206 L136,236 L64,236 L40,206 Z" fill="${Gd}" transform="translate(0 5)"/>
    <path d="M58,162 L142,162 L160,206 L136,236 L64,236 L40,206 Z" fill="${G}"/>
    <path d="M66,170 L82,170 L78,228 L68,228 L50,206 Z" fill="${T}"/><path d="M118,170 L134,170 L150,206 L132,228 L122,228 Z" fill="${Td}"/>
    <path d="M88,170 L112,170 L116,228 L84,228 Z" fill="${Rb}"/>
    <path d="M100,180 l5,8 9,-1 -4,8 6,7 -9,1 -2,9 -5,-6 -5,6 -2,-9 -9,-1 6,-7 -4,-8 9,1 Z" fill="${Gl}"/>
    <path d="M88,170 L112,170 L113,184 L87,184 Z" fill="#fff" opacity=".18"/>
    <path d="M104,170 L112,170 L116,228 L108,228 Z" fill="${Rbd}" opacity=".55"/>
    <path d="M56,160 h88 v10 h-88 Z" fill="${Gd}"/><path d="M56,158 h88 v8 h-88 Z" fill="${G}"/>
    <path d="M62,234 h76 l-8,10 h-60 Z" fill="${Gd}"/><path d="M62,232 h76 l-6,8 h-64 Z" fill="${G}"/>
    <circle cx="64" cy="164" r="2" fill="${Gd}"/><circle cx="100" cy="164" r="2" fill="${Gd}"/><circle cx="136" cy="164" r="2" fill="${Gd}"/>`;
  // hood: the lantern's dome round the head, a teal band of pierced diamonds, the window for the face
  const dome = `
    <path d="M24,166 C14,116 30,76 60,56 C80,43 94,36 100,14 C106,36 120,43 140,56 C170,76 186,116 176,166 Z" fill="${Gd}" transform="translate(0 4)"/>
    <path d="M24,166 C14,116 30,76 60,56 C80,43 94,36 100,14 C106,36 120,43 140,56 C170,76 186,116 176,166 Z" fill="${G}"/>
    <path d="M140,56 C170,76 186,116 176,166 L158,166 C162,124 154,90 128,64 Z" fill="${Gd}" opacity=".6"/>
    <path d="M26,138 C27,130 28,124 30,118 L170,118 C172,124 173,130 174,138 Z" fill="${T}"/>
    ${[34, 46, 154, 166].map((x) => `<path d="M${x},122 l4,6 -4,6 -4,-6 Z" fill="${Td}"/>`).join('')}
    <path d="M36,108 C40,92 48,80 60,70" stroke="#fff" stroke-width="5" stroke-linecap="round" fill="none" opacity=".85"/>`;
  const top = `<path d="M93,18 h14 l-3,-10 h-8 Z" fill="${Gd}"/><circle cx="100" cy="0" r="9" fill="${G}"/><circle cx="100" cy="0" r="9" fill="none" stroke="${Gd}" stroke-width="2.5"/>
    <circle cx="100" cy="-18" r="7.5" fill="none" stroke="${Gd}" stroke-width="4"/><circle cx="96.5" cy="-3.5" r="2.4" fill="#fff"/>`;
  const tassel = `<path d="M100,244 v8" stroke="${Rbd}" stroke-width="3"/><circle cx="100" cy="254" r="4.5" fill="${Rb}"/><path d="M95,257 L93,274 M100,258 L100,276 M105,257 L107,274" stroke="${Rb}" stroke-width="4" stroke-linecap="round"/>`;
  const feet = `<rect x="70" y="240" width="24" height="12" rx="6" fill="#5A3420"/><rect x="106" y="240" width="24" height="12" rx="6" fill="#5A3420"/>`;
  const arms = `<path d="M44,196 L24,214" stroke="${Td}" stroke-width="20" stroke-linecap="round"/><path d="M156,196 L176,214" stroke="${Td}" stroke-width="20" stroke-linecap="round"/>
    <path d="M44,196 L24,214" stroke="${T}" stroke-width="16" stroke-linecap="round"/><path d="M156,196 L176,214" stroke="${T}" stroke-width="16" stroke-linecap="round"/>
    ${hand(20, 220, -1)}${hand(180, 220, 1)}`;
  return `<defs><clipPath id="w${uid}"><path d="${win}"/></clipPath></defs>
    <ellipse cx="100" cy="252" rx="62" ry="6" fill="#0A1215" opacity=".35"/>
    ${feet}${arms}${body}${dome}
    <path d="${win}" fill="#FFE9A8"/>
    <g clip-path="url(#w${uid})">${head}</g>
    <path d="${win}" fill="none" stroke="${Gd}" stroke-width="5.5"/><path d="${win}" fill="none" stroke="#8C5A00" stroke-width="1.6" transform="translate(0 0)" opacity=".5"/>
    ${top}${tassel}`;
}

/** A shop / collection card: radius 16, 2 px border, 4 px bottom edge; the art fills 80 %, rarity tag on the top border. */
function costumeCard(art: string, name: string, rarity: string, rc: string, price: string): string {
  return `<div class="card"><div class="tag" style="background:${rc}">${rarity}</div>
    <svg viewBox="-14 -34 228 316" width="230" height="319">${art}</svg>
    <div class="chip"><svg viewBox="0 0 20 20" width="18" height="18"><path d="M10,1 L12.6,7 19,7.6 14.2,12 15.6,18.5 10,15.2 4.4,18.5 5.8,12 1,7.6 7.4,7Z" fill="#FFC800"/></svg>${price}</div></div><b class="nm">${name}</b>`;
}

const g = document.getElementById('g')!;
const show = q.get('show') || 'badge';
if (show === 'costume') {
  g.innerHTML = `<div class="c">${costumeCard(fanous({}, 'm'), 'Fanous lantern', 'EPIC', '#A560E8', '600')}</div>`
    + `<div class="c">${costumeCard(fanous({ body: 1, head: 4, headC: 3 }, 'h'), 'Fanous lantern', 'EPIC', '#A560E8', '600')}</div>`;
} else if (show === 'badge') {
  g.innerHTML = `<div class="c">${badge(TIERS.gold, '100', 'a')}<b>Night Reader</b><i>100 nights</i></div>`
        + `<div class="c">${badge(TIERS.gold, '300', 'b', { locked: true })}<b>Night Reader</b><i>Read on 300 nights</i></div>`;
} else {
  g.innerHTML = (['bronze', 'silver', 'gold', 'platinum', 'diamond'] as const).map((t, i) =>
    `<div class="c">${badge(TIERS[t], ['10', '50', '100', '300', '1000'][i], t)}<b>${t[0].toUpperCase() + t.slice(1)}</b></div>`).join('');
}
document.fonts.ready.then(() => { (window as unknown as { __ready: boolean }).__ready = true; });
