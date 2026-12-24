// The supporter badge (Marwan picked it 2026-12-24, "Heart is better"): Monaya's ayah marker (two rounded squares, one
// turned 45°, as in the app icon) in a gold rim, cream inside, a coral heart. The same badge for every amount and kept
// apart from the earned badges (no ribbon, no number, no character). It reads at 16 px beside a name on Ranks.
import { svgArt } from './base';

const sq = (r: number, rot: number, fill: string) =>
  `<rect x="${50 - r}" y="${50 - r}" width="${2 * r}" height="${2 * r}" rx="${r * 0.28}" fill="${fill}" transform="rotate(${rot} 50 50)"/>`;
const HEART = 'M50 70s-15-9.2-19.2-18.4C27.8 44.8 32 37 39.4 37c4.2 0 7.2 2.4 10.6 6.2 3.4-3.8 6.4-6.2 10.6-6.2 7.4 0 11.6 7.8 8.6 14.6C65 60.8 50 70 50 70z';

/** The badge's drawing in a 0 0 100 100 box (for any screen, web or kit). */
export const SUPPORT_BADGE = `<g transform="translate(0 3)">${sq(34, 0, '#c98a22')}${sq(34, 45, '#c98a22')}</g>`
  + `${sq(34, 0, '#f5b648')}${sq(34, 45, '#f5b648')}${sq(27, 0, '#fff4dc')}${sq(27, 45, '#fff4dc')}`
  + `<g transform="translate(50 52) scale(1.32) translate(-50 -52)"><path d="${HEART}" fill="#ff5a36"/></g>`
  + `<path d="M34 40c-3.4.8-5.2 4-4.6 7.4" stroke="#fff" stroke-opacity=".75" stroke-width="3" fill="none" stroke-linecap="round"/>`;

/** The badge as kit art at `size` px (16 beside a name on Ranks and profiles). */
export const supportBadgeArt = (size: number) => svgArt(`sp-badge`, SUPPORT_BADGE, size, size, '#ffffffff', '0 0 100 100');
