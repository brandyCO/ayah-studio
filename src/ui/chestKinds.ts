// The five reward chests as five different objects (owner 2026-12-22: "a tiered chest only different in colour?").
// Each tier is its own build, not a recolour: its own size and silhouette, materials, lock, ornaments, glow and way of
// opening. Drawn in one unit square (200 wide, the ground at y 170) as separate layers, so a moment can move the
// part that opens and fade the lock:
//   0 wood     a small plain crate with a flat lid, tied with a rope knot          → the lid flips back
//   1 brass    a leather travel chest, barrel lid, brass bands, studs, a padlock   → the lid swings up, coins spill
//   2 cedar    a carved chest on bun feet, two arched doors, a star medallion       → the doors swing open
//   3 emerald  a tall gilded chest, its lid a crown, a ruby in a gold bezel         → the crown lifts and floats
//   4 pearl    a mother-of-pearl casket on a gold plinth under a ribbed dome        → the dome opens like petals
// Flat two-tone shapes with a darker bottom edge (docs/style.md), no outlines, one shine each.

export type OpenKind = 'flip' | 'swing' | 'doors' | 'float' | 'petals';
export interface ChestParts {
  /** The box: everything that stays (feet, body, doorway, what lies on the ground). */
  box: string;
  /** What is inside, seen once it opens (already cut to the opening). */
  heap: string;
  /** The part that opens: the lid, or for doors / petals each moving piece with its pivot. */
  lid: string;
  pieces: { svg: string; px: number; py: number; open: string }[];
  /** The lid's dark inside (shown under it once it opens). */
  inside: string;
  /** The lock: fades away as it opens. */
  lock: string;
  open: OpenKind;
  /** Where the light leaks out while it is tapped: a line [x0, y0, x1, y1]. */
  seam: number[];
  /** Its footprint: the shadow's half width, and the top of the drawing (for the glow). */
  rx: number; top: number;
  glow: boolean;
}

export interface Tone { body: string; shade: string; line: string; metal: string; mshade: string; gem: string }
export const TONES: Tone[] = [
  { body: '#d49a5e', shade: '#a8693b', line: '#86512b', metal: '#e2c27d', mshade: '#b38a45', gem: '#7cc7ff' },
  { body: '#9b5a34', shade: '#713d20', line: '#5a2d15', metal: '#ffd36e', mshade: '#d0952e', gem: '#5fd0ff' },
  { body: '#8a4e2e', shade: '#5f321b', line: '#4a2412', metal: '#ffdf80', mshade: '#d39a2e', gem: '#ff5c8a' },
  { body: '#1db37f', shade: '#0e7a55', line: '#0a6446', metal: '#ffe08a', mshade: '#d6a033', gem: '#ff4f7a' },
  { body: '#fff6e6', shade: '#ecd6b8', line: '#d9b878', metal: '#ffc93b', mshade: '#e0921c', gem: '#7de3ff' },
];

let uid = 0;
export function tint(a: string, b: string, k: number) {
  const x = (c: string, i: number) => parseInt(c.slice(i, i + 2), 16);
  return '#' + [1, 3, 5].map((i) => Math.round(x(a, i) + (x(b, i) - x(a, i)) * k).toString(16).padStart(2, '0')).join('');
}
const dk = (c: string, k = 0.25) => tint(c, '#24123a', k);
const lt = (c: string, k = 0.4) => tint(c, '#ffffff', k);
/** A flat shape in two tones: the shade, and the base shifted up-left inside it. */
function sh(tag: string, attrs: string, base: string, shade: string, dx: number, dy: number, extra = '') {
  const id = `kk${++uid}`;
  return `<clipPath id="${id}"><${tag} ${attrs}/></clipPath><${tag} ${attrs} fill="${shade}"/><g clip-path="url(#${id})"><${tag} ${attrs} fill="${base}" transform="translate(${dx},${dy})"/>${extra}</g>`;
}
const clip = (d: string, inner: string) => { const id = `kk${++uid}`; return `<clipPath id="${id}"><path d="${d}"/></clipPath><g clip-path="url(#${id})">${inner}</g>`; };
export const coin = (x: number, y: number, r = 9) =>
  `<circle cx="${x}" cy="${y + 2}" r="${r}" fill="#e0a000"/><circle cx="${x}" cy="${y}" r="${r}" fill="#ffd23f"/><circle cx="${x}" cy="${y}" r="${r * 0.55}" fill="none" stroke="#e0a000" stroke-width="${r * 0.2}"/><circle cx="${x - r * 0.35}" cy="${y - r * 0.35}" r="${r * 0.22}" fill="#fff8d0"/>`;
const flat = (x: number, y: number) => `<ellipse cx="${x}" cy="${y + 2}" rx="9" ry="4" fill="#e0a000"/><ellipse cx="${x}" cy="${y}" rx="9" ry="4" fill="#ffd23f"/>`;
export const gem = (x: number, y: number, k: number, c: string) =>
  `<g transform="translate(${x},${y}) scale(${k})"><path d="M-10,-4L-5,-10L5,-10L10,-4L0,10Z" fill="${dk(c)}"/><path d="M-10,-4L-5,-10L5,-10L10,-4L0,4Z" fill="${c}"/><path d="M-5,-8L-1,-8L-4,-4Z" fill="#fff"/></g>`;
const star8 = (x: number, y: number, r: number, c: string) => {
  const p = Array.from({ length: 16 }, (_, i) => { const a = (i * Math.PI) / 8 - Math.PI / 2, q = i % 2 ? r * 0.55 : r; return `${(x + Math.cos(a) * q).toFixed(1)},${(y + Math.sin(a) * q).toFixed(1)}`; });
  return `<path d="M${p.join('L')}Z" fill="${c}"/>`;
};
const khatam = (x: number, y: number, r: number, c: string, c2: string) =>
  `<g transform="translate(${x},${y})"><rect x="${-r}" y="${-r}" width="${2 * r}" height="${2 * r}" rx="${r * 0.2}" fill="${c}"/><rect x="${-r}" y="${-r}" width="${2 * r}" height="${2 * r}" rx="${r * 0.2}" fill="${c}" transform="rotate(45)"/><circle r="${r * 0.48}" fill="${c2}"/></g>`;
/** A heap of treasure under a line at y `rim`, between x0 and x1, `n` coins (gems from `g`). */
function heap(x0: number, x1: number, rim: number, n: number, gems: string[]) {
  const w = x1 - x0, cx = (x0 + x1) / 2;
  const pts: [number, number, number][] = [];
  for (let i = 0; i < n; i++) {
    const u = (i + 0.5) / n, x = x0 + w * (0.08 + 0.84 * u), hgt = Math.sin(Math.PI * u);
    pts.push([x, rim - 6 - hgt * w * 0.16 - (i % 2) * 6, Math.max(7, Math.min(11, w / 14))]);
  }
  return `<path d="M${x0},${rim + 4}Q${x0 + w * 0.12},${rim - w * 0.2} ${cx},${rim - w * 0.24}Q${x1 - w * 0.12},${rim - w * 0.2} ${x1},${rim + 4}Z" fill="#f0b414"/>`
    + pts.map(([x, y, r]) => coin(x, y, r)).join('')
    + gems.map((c, i) => gem(cx + (i - (gems.length - 1) / 2) * w * 0.28, rim - w * 0.22 - (i === Math.floor(gems.length / 2) ? 10 : 0), 1 - i * 0.1, c)).join('');
}

export function chestParts(tier: number, t: Tone = TONES[tier]): ChestParts {
  const B = t.body, Bd = t.shade, M = t.metal, Md = t.mshade, L = t.line;
  if (tier === 0) {
    // A small plain crate: posts at the corners, nailed planks, a flat slab lid, a rope tied round it.
    const box = `<rect x="52" y="106" width="96" height="64" rx="6" fill="${dk(Bd)}"/>`
      + sh('rect', 'x="52" y="100" width="96" height="64" rx="6"', B, Bd, -5, -4,
        `<path d="M64,121H136M64,142H136" stroke="${L}" stroke-width="5" stroke-linecap="round" opacity=".55"/><path d="M80,110q5,3 10,0M108,152q5,3 10,0" stroke="${L}" stroke-width="2.5" fill="none" stroke-linecap="round" opacity=".4"/>`)
      + `<rect x="52" y="100" width="12" height="64" rx="5" fill="${Bd}"/><rect x="136" y="100" width="12" height="64" rx="5" fill="${Bd}"/>`
      + [[58, 108], [58, 156], [142, 108], [142, 156]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="2.4" fill="${dk(L, 0.3)}"/>`).join('')
      + `<path d="M64,170q8,-6 16,-1M126,170q6,-5 12,0" stroke="#d9b45e" stroke-width="4" fill="none" stroke-linecap="round"/>`;
    const lidD = 'M46,86Q46,82 50,82H150Q154,82 154,86V98Q154,102 150,102H50Q46,102 46,98Z';
    const lid = `<path d="${lidD}" fill="${dk(Bd)}" transform="translate(0,5)"/>`
      + sh('path', `d="${lidD}"`, B, Bd, -5, -3, `<path d="M54,92H146" stroke="${L}" stroke-width="4.5" stroke-linecap="round" opacity=".5"/>`)
      + `<path d="M56,86H96" stroke="${lt(B, 0.5)}" stroke-width="4" stroke-linecap="round"/>`;
    const rope = (y0: number, y1: number) => `<rect x="95" y="${y0}" width="10" height="${y1 - y0}" rx="4" fill="${Md}"/><rect x="95" y="${y0}" width="8" height="${y1 - y0}" rx="4" fill="${M}"/>`
      + Array.from({ length: Math.floor((y1 - y0) / 7) }, (_, i) => `<path d="M95,${y0 + 4 + i * 7}l10,-4" stroke="${Md}" stroke-width="3" stroke-linecap="round"/>`).join('');
    const lock = rope(82, 164)
      + `<path d="M96,104q-10,10 -12,22M104,104q12,8 16,18" stroke="${Md}" stroke-width="7" fill="none" stroke-linecap="round"/><path d="M96,103q-10,10 -12,22M104,103q12,8 16,18" stroke="${M}" stroke-width="5" fill="none" stroke-linecap="round"/>`
      + `<ellipse cx="100" cy="102" rx="12" ry="9" fill="${Md}"/><ellipse cx="99" cy="100" rx="11" ry="8" fill="${M}"/><path d="M93,99q6,-5 12,0" stroke="${lt(M, 0.6)}" stroke-width="2.5" fill="none" stroke-linecap="round"/>`;
    return {
      box, lid, pieces: [], lock, open: 'flip', rx: 50, top: 82, glow: false, seam: [56, 100, 144, 100],
      heap: clip('M56,0H144V99H56Z', heap(58, 142, 100, 5, [])),
      inside: `<path d="M50,86H150V100H50Z" fill="${dk(Bd, 0.45)}"/>`,
    };
  }
  if (tier === 1) {
    // A leather travel chest: barrel lid, brass bands with studs, corner caps, side handles, a padlock on a hasp.
    const band = (x: number, y0: number) => `<rect x="${x}" y="${y0}" width="14" height="${166 - y0}" rx="3" fill="${Md}"/><rect x="${x}" y="${y0}" width="11" height="${164 - y0}" rx="3" fill="${M}"/>`
      + [y0 + 10, (y0 + 166) / 2, 156].map((y) => `<circle cx="${x + 5.5}" cy="${y}" r="2.6" fill="${lt(M, 0.6)}"/>`).join('');
    const box = `<path d="M24,118q-8,0 -8,10t8,10" stroke="${Md}" stroke-width="6" fill="none" stroke-linecap="round"/><path d="M176,118q8,0 8,10t-8,10" stroke="${Md}" stroke-width="6" fill="none" stroke-linecap="round"/>`
      + `<rect x="30" y="106" width="140" height="64" rx="10" fill="${dk(Bd)}"/>`
      + sh('rect', 'x="30" y="100" width="140" height="66" rx="10"', B, Bd, -5, -4,
        `<path d="M40,112H160M40,154H160" stroke="${L}" stroke-width="4" stroke-dasharray="6 7" stroke-linecap="round" opacity=".7"/>`)
      + band(56, 100) + band(130, 100)
      + `<path d="M30,150V156Q30,166 40,166H48Z" fill="${M}"/><path d="M170,150V156Q170,166 160,166H152Z" fill="${M}"/>`
      + flat(18, 168) + flat(184, 166);
    const lidD = 'M26,100V86Q26,50 100,50Q174,50 174,86V100Z';
    const lid = `<path d="${lidD}" fill="${dk(Bd)}" transform="translate(0,6)"/>`
      + sh('path', `d="${lidD}"`, B, Bd, -5, -4, `<path d="M34,70Q100,58 166,70" stroke="${L}" stroke-width="4" stroke-dasharray="6 7" fill="none" stroke-linecap="round" opacity=".7"/>`)
      + `<path d="M36,80Q40,60 72,56" stroke="${lt(B, 0.45)}" stroke-width="7" fill="none" stroke-linecap="round"/>`
      + `<path d="M56,100V58Q62,54 70,53V100Z" fill="${M}"/><path d="M130,100V53Q138,54 144,58V100Z" fill="${M}"/>`
      + `<circle cx="61.5" cy="66" r="2.6" fill="${lt(M, 0.6)}"/><circle cx="137.5" cy="66" r="2.6" fill="${lt(M, 0.6)}"/>`
      + `<rect x="22" y="92" width="156" height="10" rx="5" fill="${Md}"/><rect x="22" y="91" width="156" height="8" rx="4" fill="${M}"/>`;
    const lock = `<rect x="92" y="84" width="16" height="26" rx="4" fill="${Md}"/><rect x="92" y="84" width="14" height="24" rx="4" fill="${M}"/>`
      + `<path d="M89,118V112a11,11 0 0 1 22,0V118" stroke="${dk(Md, 0.3)}" stroke-width="5" fill="none"/>`
      + sh('rect', 'x="83" y="114" width="34" height="30" rx="9"', M, Md, -3, -3, `<rect x="88" y="118" width="12" height="4" rx="2" fill="${lt(M, 0.6)}"/>`)
      + `<circle cx="100" cy="127" r="4.5" fill="${dk(Md, 0.55)}"/><path d="M97.5,129L102.5,129L101.5,137L98.5,137Z" fill="${dk(Md, 0.55)}"/>`;
    return {
      box, lid, pieces: [], lock, open: 'swing', rx: 76, top: 50, glow: false, seam: [36, 100, 164, 100],
      heap: clip('M34,0H166V97H34Z', heap(36, 164, 100, 8, [t.gem])),
      inside: `<path d="M34,100V88Q34,62 100,62Q166,62 166,88V100Z" fill="${dk(Bd, 0.45)}"/>`,
    };
  }
  if (tier === 2) {
    // A carved cedar chest on bun feet: a moulded top, two doors with pointed-arch panels, a star medallion across them.
    const foot = (x: number) => `<ellipse cx="${x}" cy="166" rx="12" ry="7" fill="${dk(M, 0.35)}"/><ellipse cx="${x}" cy="163" rx="11" ry="7" fill="${Md}"/><ellipse cx="${x - 3}" cy="161" rx="4" ry="2.5" fill="${lt(M, 0.4)}"/>`;
    const box = foot(46) + foot(154)
      + `<rect x="28" y="64" width="144" height="98" rx="8" fill="${dk(Bd)}"/>`
      + sh('rect', 'x="28" y="58" width="144" height="98" rx="8"', B, Bd, -4, -3)
      + `<rect x="38" y="68" width="124" height="80" rx="4" fill="${dk(Bd, 0.55)}"/>`
      + `<rect x="20" y="48" width="160" height="16" rx="6" fill="${dk(Bd)}"/><rect x="20" y="46" width="160" height="14" rx="6" fill="${B}"/><rect x="22" y="56" width="156" height="5" rx="2.5" fill="${M}"/>`
      + `<rect x="34" y="40" width="132" height="9" rx="4" fill="${Bd}"/><rect x="38" y="40" width="40" height="3" rx="1.5" fill="${lt(B, 0.4)}"/>`
      + `<rect x="24" y="150" width="152" height="9" rx="4" fill="${Md}"/><rect x="24" y="149" width="152" height="7" rx="3.5" fill="${M}"/>`
      + flat(12, 168) + flat(190, 166) + coin(186, 156, 8);
    const arch = (x0: number) => `M${x0 + 8},142V104Q${x0 + 8},84 ${x0 + 31},76Q${x0 + 54},84 ${x0 + 54},104V142Z`;
    const door = (x0: number, side: 1 | -1) => sh('rect', `x="${x0}" y="68" width="62" height="80" rx="4"`, B, Bd, -3, -3,
      `<path d="${arch(x0)}" fill="${Bd}"/><path d="${arch(x0)}" fill="${dk(B, 0.12)}" transform="translate(-2,-2)"/><path d="${arch(x0)}" fill="none" stroke="${M}" stroke-width="4" transform="translate(-1,-1)" opacity=".85"/><path d="M${x0 + 18},134V108Q${x0 + 18},94 ${x0 + 31},88" stroke="${lt(B, 0.3)}" stroke-width="3" fill="none" stroke-linecap="round"/>`)
      + `<circle cx="${x0 + (side > 0 ? 54 : 8)}" cy="112" r="3.5" fill="${M}"/>`;
    const left = door(38, 1), right = door(100, -1);
    const lock = `<circle cx="100" cy="106" r="20" fill="${dk(Md, 0.2)}"/>` + khatam(100, 104, 14, M, t.gem)
      + `<circle cx="100" cy="104" r="4" fill="${dk(Md, 0.6)}"/><path d="M98,106L102,106L101,112L99,112Z" fill="${dk(Md, 0.6)}"/>`;
    return {
      box, lid: left + right, lock, open: 'doors', rx: 74, top: 40, glow: false, seam: [100, 72, 100, 144],
      pieces: [{ svg: left, px: 38, py: 108, open: 'scale(.28,1)' }, { svg: right, px: 162, py: 108, open: 'scale(.28,1)' }],
      heap: clip('M38,68H162V148H38Z', `<rect x="38" y="68" width="124" height="80" fill="${dk(Bd, 0.7)}"/><rect x="38" y="112" width="124" height="4" fill="${dk(Bd, 0.4)}"/>` + heap(44, 156, 146, 8, [t.gem, '#3fd17f']) + coin(70, 104, 8) + coin(132, 102, 8) + gem(100, 98, 0.9, '#7cc7ff')),
      inside: '',
    };
  }
  if (tier === 3) {
    // A tall gilded chest, wider at the foot, gold pilasters at its corners, its lid a crown with five points.
    const pil = (x: number) => `<path d="M${x},100L${x - 3},168H${x + 14}L${x + 14},100Z" fill="${Md}"/><path d="M${x},100L${x - 3},166H${x + 11}L${x + 11},100Z" fill="${M}"/>`
      + [116, 136, 156].map((y) => gem(x + 5, y, 0.32, y === 136 ? '#ff5c8a' : '#7cc7ff')).join('');
    const bodyD = 'M32,100L24,162Q23,170 31,170H169Q177,170 176,162L168,100Z';
    const box = `<path d="${bodyD}" fill="${dk(Bd)}" transform="translate(0,5)"/>`
      + sh('path', `d="${bodyD}"`, B, Bd, -5, -4,
        `<path d="M56,150q14,-24 32,-12t30,-6M144,150q-14,-24 -32,-12" stroke="${M}" stroke-width="4.5" fill="none" stroke-linecap="round" opacity=".55"/><path d="M48,118H152" stroke="${L}" stroke-width="3" stroke-linecap="round" opacity=".5"/>`)
      + pil(30) + pil(156)
      + flat(10, 170) + flat(192, 168) + coin(186, 158, 8) + gem(14, 160, 0.7, '#3fd17f');
    const crownD = 'M28,100V66L48,80L64,44L84,72L100,28L116,72L136,44L152,80L172,66V100Z';
    const lid = `<path d="${crownD}" fill="${Md}" stroke="${Md}" stroke-width="8" stroke-linejoin="round" transform="translate(0,5)"/>`
      + `<path d="${crownD}" fill="${M}" stroke="${M}" stroke-width="8" stroke-linejoin="round"/>`
      + `<path d="M36,80L48,88L64,58L84,82L100,44" stroke="${lt(M, 0.6)}" stroke-width="4" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`
      + [[64, 44], [100, 28], [136, 44], [28, 64], [172, 64]].map(([x, y]) => `<circle cx="${x}" cy="${y - 6}" r="6" fill="${Md}"/><circle cx="${x - 1}" cy="${y - 7}" r="5" fill="${lt(M, 0.35)}"/>`).join('')
      + sh('rect', 'x="26" y="80" width="148" height="22" rx="6"', B, Bd, -3, -3)
      + `<rect x="24" y="96" width="152" height="7" rx="3.5" fill="${M}"/>`
      + gem(62, 90, 0.6, '#ff5c8a') + gem(138, 90, 0.6, '#7cc7ff') + khatam(100, 64, 9, Md, '#fff');
    const lock = `<path d="M100,84L117,94V114L100,124L83,114V94Z" fill="${Md}"/><path d="M100,82L116,92V112L100,122L84,112V92Z" fill="${M}"/>` + gem(100, 102, 1.25, t.gem);
    return {
      box, lid, pieces: [], lock, open: 'float', rx: 80, top: 20, glow: true, seam: [32, 100, 168, 100],
      heap: clip('M32,0H168V98H32Z', heap(34, 166, 100, 9, ['#ff5c8a', t.gem, '#3fd17f'])),
      inside: `<path d="M30,100V84H170V100Z" fill="${dk(Bd, 0.5)}"/>`,
    };
  }
  // A mother-of-pearl casket: a stepped gold plinth, a rounded body with gold arches, a ribbed dome with a star on top.
  const bodyD = 'M40,100Q34,126 44,150H156Q166,126 160,100Z';
  const sheen = `<path d="M62,108q16,22 10,40" stroke="#ffd6ea" stroke-width="12" fill="none" opacity=".4" stroke-linecap="round"/><path d="M128,106q-8,22 2,40" stroke="#cdeeff" stroke-width="12" fill="none" opacity=".45" stroke-linecap="round"/>`;
  const arches = [52, 84, 116].map((x) => `<path d="M${x},146V124Q${x},112 ${x + 16},108Q${x + 32},112 ${x + 32},124V146" stroke="${M}" stroke-width="5" fill="none"/>`).join('');
  const box = `<rect x="28" y="160" width="144" height="12" rx="4" fill="${Md}"/><rect x="28" y="158" width="144" height="11" rx="4" fill="${M}"/>`
    + `<rect x="38" y="148" width="124" height="12" rx="3" fill="${Md}"/><rect x="38" y="147" width="124" height="10" rx="3" fill="${M}"/><rect x="44" y="149" width="50" height="3" rx="1.5" fill="${lt(M, 0.6)}"/>`
    + sh('path', `d="${bodyD}"`, B, Bd, -4, -3, sheen + arches)
    + flat(12, 170) + flat(190, 168) + coin(184, 158, 8) + coin(18, 158, 7) + gem(196, 156, 0.6, '#ff5c8a');
  const xs = [36, 68, 100, 132, 164];
  const domeD = 'M36,100C36,62 70,46 100,22C130,46 164,62 164,100Z';
  // Open, each quarter of the dome is a petal standing on its own stretch of the rim, its pearly inside towards us.
  const petalSvg = (i: number) => {
    const a = xs[i], b = xs[i + 1], m = (a + b) / 2, hw = (b - a) / 2 + 3;
    const d = `M${m - hw},100Q${m - hw - 4},62 ${m},34Q${m + hw + 4},62 ${m + hw},100Z`;
    return `<path d="${d}" fill="${dk(Bd, 0.2)}" transform="translate(0,4)"/>` + sh('path', `d="${d}"`, lt(B, 0.3), Bd, -3, -2,
      `<path d="M${m},96V44" stroke="${i % 2 ? '#bfe8ff' : '#ffc7e3'}" stroke-width="5" opacity=".7" stroke-linecap="round"/>`)
      + `<path d="${d}" fill="none" stroke="${M}" stroke-width="4.5"/>`;
  };
  const lid = `<path d="${domeD}" fill="${dk(Bd)}" transform="translate(0,5)"/>`
    + sh('path', `d="${domeD}"`, B, Bd, -4, -3, `<path d="M68,100Q71,62 100,22M132,100Q129,62 100,22M100,100V22" stroke="${M}" stroke-width="5" fill="none"/><path d="M50,84Q54,62 84,44" stroke="#bfe8ff" stroke-width="6" fill="none" opacity=".6" stroke-linecap="round"/><path d="M144,82Q140,64 118,46" stroke="#ffc7e3" stroke-width="6" fill="none" opacity=".55" stroke-linecap="round"/>`)
    + `<rect x="32" y="94" width="136" height="9" rx="4.5" fill="${Md}"/><rect x="32" y="93" width="136" height="7" rx="3.5" fill="${M}"/>`
    + `<rect x="97" y="12" width="6" height="12" rx="3" fill="${Md}"/>` + star8(100, 10, 9, Md) + star8(99, 9, 8, M) + `<circle cx="99" cy="9" r="3" fill="#fff"/>`;
  const lock = star8(100, 104, 15, Md) + star8(100, 103, 14, M) + `<circle cx="100" cy="103" r="7" fill="#fffbe8"/><circle cx="100" cy="103" r="3.5" fill="${t.gem}"/>`;
  return {
    box, lid, lock, open: 'petals', rx: 78, top: 2, glow: true, seam: [40, 100, 160, 100],
    pieces: [0, 1, 2, 3].map((i) => ({ svg: petalSvg(i), px: (xs[i] + xs[i + 1]) / 2, py: 100, open: `rotate(${[-50, -17, 17, 50][i]})` })),
    heap: clip('M40,0H160V98H40Z', heap(42, 158, 100, 9, ['#ff5c8a', t.gem, '#3fd17f']) + star8(100, 56, 10, '#fff8d0')),
    inside: `<path d="M40,100C40,70 72,54 100,34C128,54 160,70 160,100Z" fill="${dk(Bd, 0.35)}"/>`,
  };
}

// ---------- geometry for the places that move a chest (chest.ts layers, chest.css, the native moments) ----------
// Everything below is in the chests' shared 80 × 76 view box (chest.ts draws the art into it with ART), so the old
// frame, sizes and the moments' layout stay as they were.
const VX = (x: number) => 1.842 + 0.3816 * x, VY = (y: number) => 0.026 + 0.3816 * y;
const f2 = (n: number) => +n.toFixed(2);
/** A move of a layer the size of the whole box: its origin (fractions of the box), then translate (fractions of the
 *  box), rotate (degrees) and scale, applied in that order like CSS's individual properties. */
export interface Pose { ox: number; oy: number; t: [number, number]; r: number; s: [number, number] }
export interface ChestGeo {
  open: OpenKind;
  /** The lid (none for the doors, which are pieces); `peek` is how far it cracks open at most while tapped. */
  lid: { open: Pose; peek: Pose } | null;
  /** Doors and petals: each opens on its own. `rest` 1 = seen while closed (doors), 0 = comes in as it opens (petals,
   *  which take the dome's place). */
  pieces: { open: Pose; peek: Pose; rest: 0 | 1 }[];
  /** The line the light leaks from, the six cracks across the chest's own body, the light in the opening
   *  [cx, cy, rx, ry], the aura's centre and radius, four glints round it. */
  seam: string; cracks: string[]; mouth: number[]; aura: number[]; glints: number[][];
}
const CRACKS0 = ['M27 40l3 5.5-2.2 4.5 3.6 5.5 -1.6 4', 'M53 38.5l-2.4 6.5 3 3.6-2.2 6.4', 'M15 29l5.5 2.6 3.6-2.2', 'M64 45l-4.8 3 2 4.6-3.8 4', 'M41 15.5l-1.4 4.6 2.8 2.8-1.8 3.6', 'M33 60l3.4-3.2 3.6 2.6 3.2-3.4'];
const pose = (axArt: number, ayArt: number, t: [number, number], r: number, s: [number, number] = [1, 1]): Pose =>
  ({ ox: f2(VX(axArt) / 80 * 100) / 100, oy: f2(VY(ayArt) / 76 * 100) / 100, t, r, s });
export function chestGeo(tier: number): ChestGeo {
  const p = chestParts(tier);
  // The old drawings' body (art 18..182 × 34..170) mapped onto this chest's own: cracks and glints keep their pattern.
  const x0 = 100 - p.rx * 0.9, x1 = 100 + p.rx * 0.9, y0 = p.top + (170 - p.top) * 0.08;
  const sx = (x1 - x0) / 164, sy = (170 - y0) / 136;
  const map = (vx: number, vy: number) => {
    const ax = (vx - 1.842) / 0.3816, ay = (vy - 0.026) / 0.3816;
    return [VX(x0 + (ax - 18) * sx), VY(y0 + (ay - 34) * sy)];
  };
  const cracks = CRACKS0.map((d) => {
    const n = (d.match(/-?\d*\.?\d+/g) ?? []).map(Number);
    const [mx, my] = map(n[0], n[1]);
    const rel = [];
    for (let i = 2; i + 1 < n.length; i += 2) rel.push(`${f2(n[i] * sx)} ${f2(n[i + 1] * sy)}`);
    return `M${f2(mx)} ${f2(my)}l${rel.join(' ')}`;
  });
  const [a, b, c, d] = p.seam;
  const seam = `M${f2(VX(a))} ${f2(VY(b))}L${f2(VX(c))} ${f2(VY(d))}`;
  const upright = Math.abs(d - b) > Math.abs(c - a);
  const mouth = [f2(VX((a + c) / 2)), f2(VY((b + d) / 2)), upright ? 7 : f2(Math.abs(VX(c) - VX(a)) / 2 + 2), upright ? f2(Math.abs(VY(d) - VY(b)) / 2 + 2) : 7];
  const aura = [40, f2(VY((p.top + 170) / 2)), f2(Math.max(28, VX(100 + p.rx) - 40 + 8))];
  const glints = [[16, 12], [66, 16], [70, 44], [9, 50]].map(([x, y]) => map(x, y).map(f2));
  let lid: ChestGeo['lid'] = null, pieces: ChestGeo['pieces'] = [];
  const mid: [number, number] = [100, 100];
  if (p.open === 'flip') lid = { open: pose(p.seam[0] - 4, 100, [0, -0.02], -34, [1, -0.75]), peek: pose(p.seam[0] - 4, 100, [0, -0.03], -14) };
  else if (p.open === 'swing') lid = { open: pose(...mid, [-0.004, -0.186], -9, [1, 0.7]), peek: pose(...mid, [0, -0.18], -13) };
  else if (p.open === 'float') lid = { open: pose(...mid, [0, -0.22], 0), peek: pose(...mid, [0, -0.17], 0) };
  else if (p.open === 'petals') lid = { open: pose(...mid, [0, -0.06], 0, [0.9, 0.9]), peek: pose(...mid, [0, -0.12], 0) };
  if (p.open === 'doors') pieces = p.pieces.map((x) => ({ open: pose(x.px, x.py, [0, 0], 0, [0.28, 1]), peek: pose(x.px, x.py, [0, 0], 0, [0.72, 1]), rest: 1 }));
  if (p.open === 'petals') pieces = p.pieces.map((x) => {
    const r = +(x.open.match(/-?\d+/)?.[0] ?? 0);
    return { open: pose(x.px, x.py, [0, 0], r), peek: pose(x.px, x.py, [0, 0], r * 0.2), rest: 0 };
  });
  return { open: p.open, lid, pieces, seam, cracks, mouth, aura, glints };
}
