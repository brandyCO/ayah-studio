// Devoted's own mark (owner 2026-12-13: "I hope Devoted feels premium like Duolingo's Super"): an eight-pointed khatam
// star in Devoted's violet, rimmed in the Light's gold, the Light star at its heart and one sweep of sheen. The sheen
// lives only here (badges, frames, the reveal, art); Devoted's buttons stay flat violet with a darker edge (8 Dec
// rulebook: no gradient buttons). The same drawing on the Devoted page, the member badge and the joining moment.
import { WORDMARK } from './devotedWordmark';

const V = '#7c4dff', VD = '#5b34d6', VN = '#3a1f8f', G = '#ffc83d', GD = '#d99a12', GL = '#fff1b8';
const pts = (r: number, k: number, rot = 0) => Array.from({ length: 16 }, (_, i) => {
  const a = rot + (i * Math.PI) / 8, rr = i % 2 ? r * k : r;
  return `${(50 + Math.cos(a) * rr).toFixed(2)},${(50 + Math.sin(a) * rr).toFixed(2)}`;
}).join(' ');
const LSTAR = (r: number) => Array.from({ length: 8 }, (_, i) => {
  const a = -Math.PI / 2 + (i * Math.PI) / 4, rr = i % 2 ? r * 0.42 : r;
  return `${(50 + Math.cos(a) * rr).toFixed(2)},${(50 + Math.sin(a) * rr).toFixed(2)}`;
}).join(' ');

/** How long someone has been Devoted, as the crest shows it (Marwan 2026-12-14): 0 under 3 months, 1 from 3, 2 from 6,
 *  3 from 12. The rim grows from lilac silver to gold, gems come at 6 months, a halo of light at a year. */
export type DvTier = 0 | 1 | 2 | 3;
export const dvTierOf = (months: number): DvTier => (months >= 12 ? 3 : months >= 6 ? 2 : months >= 3 ? 1 : 0);
/** Whole months between `since` (ms) and now. */
export const monthsSince = (since: number, now = Date.now()) => (since > 0 ? Math.max(0, Math.floor((now - since) / (30.44 * 86400_000))) : 0);
const RIM: Record<DvTier, [string, string, string]> = { // light, middle, dark
  0: ['#f4efff', '#cbbcf6', '#9a86de'], 1: [GL, G, GD], 2: [GL, G, GD], 3: ['#fffbe6', '#ffd75e', '#e0a417'] };

/** The crest, inside a 0 0 100 100 box. `sheen` adds the still gold-white sweep (off where it is tiny; the live sweep is
 *  the phone's `sheen` animation). `tier`: how long a member (DvTier); 1 = the gold crest. */
export function devotedCrest(sheen = true, id = 'dvc', tier: DvTier = 1): string {
  const [l, m, d] = RIM[tier];
  const gems = tier >= 2 ? Array.from({ length: 8 }, (_, i) => {
    const a = Math.PI / 16 + (i * Math.PI) / 4, x = 50 + Math.cos(a) * 44, y = 50 + Math.sin(a) * 44;
    return `<circle cx="${x.toFixed(1)}" cy="${(y + 0.8).toFixed(1)}" r="4.6" fill="${VN}"/><circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="4.3" fill="${tier === 3 ? '#ff8fc8' : '#b98cff'}"/><circle cx="${(x - 1.3).toFixed(1)}" cy="${(y - 1.4).toFixed(1)}" r="1.5" fill="#fff" opacity=".9"/>`;
  }).join('') : '';
  const halo = tier === 3 ? `<radialGradient id="${id}h"><stop offset=".5" stop-color="${GL}" stop-opacity="1"/><stop offset="1" stop-color="${G}" stop-opacity="0"/></radialGradient>` : '';
  return `<defs><linearGradient id="${id}g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${l}"/><stop offset=".45" stop-color="${m}"/><stop offset="1" stop-color="${d}"/></linearGradient>`
    + `<linearGradient id="${id}s" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${GL}"/><stop offset=".45" stop-color="${G}"/><stop offset="1" stop-color="${GD}"/></linearGradient>`
    + `<linearGradient id="${id}v" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${V}"/><stop offset="1" stop-color="${VD}"/></linearGradient>${halo}`
    + `<clipPath id="${id}c"><polygon points="${pts(40, 0.8, Math.PI / 16)}"/></clipPath></defs>`
    + (tier === 3 ? `<circle cx="50" cy="50" r="50" fill="url(#${id}h)"/>` : '')
    + `<polygon points="${pts(48, 0.8, Math.PI / 16)}" fill="${d}" transform="translate(0 2.4)"/>`
    + `<polygon points="${pts(48, 0.8, Math.PI / 16)}" fill="url(#${id}g)"/>`
    + `<polygon points="${pts(40, 0.8, Math.PI / 16)}" fill="url(#${id}v)"/>`
    + `<circle cx="50" cy="50" r="23" fill="${VN}" opacity=".45"/>`
    + `<polygon points="${LSTAR(22)}" fill="${GD}" transform="translate(0 1.6)"/><polygon points="${LSTAR(22)}" fill="url(#${id}s)"/>`
    + `<polygon points="${LSTAR(9)}" fill="${GL}" opacity=".9"/>` + gems
    + (tier === 3 ? [[14, 14, 7], [88, 20, 5], [84, 86, 6], [10, 80, 4]].map(([x, y, r]) =>
      `<path d="M${x} ${y - r}Q${x} ${y} ${x + r} ${y}Q${x} ${y} ${x} ${y + r}Q${x} ${y} ${x - r} ${y}Q${x} ${y} ${x} ${y - r}Z" fill="#fff"/>`).join('') : '')
    + (sheen ? `<g clip-path="url(#${id}c)" opacity=".55"><path d="M18 -4L40 -4L4 96L-18 96Z" fill="#fff" opacity=".5"/><path d="M46 -4L52 -4L16 96L10 96Z" fill="#fff" opacity=".7"/></g>` : '');
}

/** The wordmark: DEVOTED (Arabic المُخلِص) in gold with a deep violet outline and edge, readable on light and dark.
 *  Returns the SVG's inner markup and its viewBox size (outlines from scripts/make-devoted-wordmark.py). */
export function devotedWordmark(ar: boolean, id = 'dvw'): { svg: string; w: number; h: number } {
  const g = WORDMARK[ar ? 'ar' : 'latin'], o = 70, e = Math.round(g.h * 0.1);
  const w = g.w + 2 * o, h = g.h + 2 * o + e;
  const at = `transform="translate(${o - g.x} ${o - g.y})"`;
  return { w, h, svg: `<defs><linearGradient id="${id}g" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${GL}"/><stop offset=".5" stop-color="${G}"/><stop offset="1" stop-color="${GD}"/></linearGradient></defs>`
    + `<g ${at}><path d="${g.d}" fill="${VN}" stroke="${VN}" stroke-width="${o * 2}" stroke-linejoin="round" transform="translate(0 ${e})"/>`
    + `<path d="${g.d}" fill="${VD}" stroke="${VD}" stroke-width="${o * 2}" stroke-linejoin="round"/>`
    + `<path d="${g.d}" fill="url(#${id}g)"/></g>` };
}

/** The member badge beside a name on the web boards and profiles (rank_face.dv): the crest, small. */
export function crestBadge(on: boolean | undefined, size = 15, months = 0): HTMLElement | string {
  if (!on) return '';
  const t = dvTierOf(months);
  const el = document.createElement('span');
  el.style.cssText = `display:inline-block;width:${size}px;height:${size}px;vertical-align:-2px;margin-inline-start:4px`;
  el.innerHTML = `<svg viewBox="0 0 100 100" width="${size}" height="${size}" aria-label="Devoted">${devotedCrest(false, `cb${size}t${t}`, t)}</svg>`;
  return el;
}
