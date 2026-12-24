// The badges screen's big pictures (Marwan 24 Dec, "everything in screenshot": Duolingo's Achievements layout, our own
// art): a record's emblem or a badge family's medal with its number set in big outlined numerals across its foot.
// Drawn once into pictures by the native screens (mePages.ts); nothing here moves.
import { edge, two, starPath, mix } from './flat';
import { flame } from './flame';
import { badgeArt } from './badge';
import { TIER_RING } from './rankAvatars';
import { rewardPalette } from './theme';
import type { BadgeTier, BadgeIcon } from '../data/badges';

const NS = 'http://www.w3.org/2000/svg';
export type RecordKind = 'streak' | 'perfect' | 'xp' | 'league';

/** The number in white with a thick outline in the emblem's own dark colour (paint-order keeps the white whole). */
function numeral(text: string, outline: string, box: number): SVGSVGElement {
  const s = document.createElementNS(NS, 'svg');
  s.setAttribute('viewBox', `0 0 ${box} ${box}`);
  s.setAttribute('width', String(box));
  s.setAttribute('height', String(box));
  s.style.cssText = 'position:absolute;left:0;top:0;overflow:visible';
  const len = text.length, fs = Math.round(box * (len <= 3 ? 0.3 : len === 4 ? 0.26 : 0.22));
  s.innerHTML = `<text x="${box / 2}" y="${box - box * 0.05}" text-anchor="middle" font-family="Nunito, system-ui, sans-serif" font-weight="900"
    font-size="${fs}" fill="#fff" stroke="${outline}" stroke-width="${Math.max(5, fs * 0.22)}" stroke-linejoin="round" paint-order="stroke">${text}</text>`;
  return s;
}

function frame(box: number, art: Element, top: number, size: number, num: string | null, outline: string): HTMLElement {
  const el = document.createElement('div');
  el.style.cssText = `position:relative;width:${box}px;height:${box}px;overflow:hidden`;
  const holder = document.createElement('div');
  holder.style.cssText = `position:absolute;left:${(box - size) / 2}px;top:${top}px;width:${size}px;height:${size}px;display:flex;align-items:center;justify-content:center`;
  if (art instanceof SVGElement) { art.setAttribute('width', String(size)); art.setAttribute('height', String(size)); }
  holder.append(art);
  el.append(holder);
  if (num) el.append(numeral(num, outline, box));
  return el;
}

function svg(inner: string): SVGSVGElement {
  const s = document.createElementNS(NS, 'svg');
  s.setAttribute('viewBox', '0 0 100 100');
  s.innerHTML = inner;
  return s;
}

// Perfect lessons: a green shield with a white check and a gold spark. Most XP: the XP mark (a violet hexagon with a
// rising chevron) large. Both in the flat two-tone style with a chunky lower edge, like the rest of the reward art.
const SHIELD = 'M50 8C62 14 74 16 86 16C86 52 74 76 50 92C26 76 14 52 14 16C26 16 38 14 50 8Z';
const HEX = 'M50 6L88 28V72L50 94L12 72V28Z';
const perfectArt = () => svg(`${edge(SHIELD, '#2f7a00', 5)}${two(SHIELD, '#58cc02', '#46a302', -4, -4)}
  <path d="M30 50L44 64L72 36" fill="none" stroke="#2f7a00" stroke-width="13" stroke-linecap="round" stroke-linejoin="round" transform="translate(0 3)"/>
  <path d="M30 50L44 64L72 36" fill="none" stroke="#fff" stroke-width="12" stroke-linecap="round" stroke-linejoin="round"/>
  ${two(starPath(80, 18, 9, 3.6, 4), '#ffd84a', '#f2b51d', -1, -1)}`);
const xpArt = () => svg(`${edge(HEX, '#3f2fb0', 5)}${two(HEX, '#8b7cf6', '#6a59e0', -4, -4)}
  <path d="M12 28L50 6L88 28V40L50 18L12 40Z" fill="#fff" opacity=".16"/>
  <path d="M28 64L50 42L72 64" fill="none" stroke="#3f2fb0" stroke-width="13" stroke-linecap="round" stroke-linejoin="round" transform="translate(0 3)"/>
  <path d="M28 64L50 42L72 64" fill="none" stroke="#fff" stroke-width="12" stroke-linecap="round" stroke-linejoin="round"/>`);

const HUE: Record<RecordKind, string> = { streak: '#ff9600', perfect: '#58cc02', xp: '#7c6cf0', league: '#c47a4c' };
const INK: Record<RecordKind, string> = { streak: '#a33b00', // (the streak's own comes from the theme)
  perfect: '#2f7a00', xp: '#3f2fb0', league: '#5b3416' };
const ring = (tier: number) => TIER_RING[Math.max(0, Math.min(4, tier | 0))];
/** The record card's colour: the emblem's own (a league record takes its league's). */
// The flame is drawn in the user's Theme colours everywhere, so its card and outline follow the theme too.
export const recordHue = (kind: RecordKind, tier = 0) => (kind === 'league' ? ring(tier) : kind === 'streak' ? rewardPalette().n2 : HUE[kind]);

/** A record's picture, `box` square: its emblem and the number (a league record shows its best place, "#1").
 *  `emblem` draws a league's emblem (rankMoment.ts `tierEmblem`, loaded by the caller only when a league shows). */
export function recordArt(kind: RecordKind, num: string | null, box: number, tier = 0, emblem?: (t: number) => SVGSVGElement): HTMLElement {
  const size = Math.round(box * 0.84), top = Math.round(box * 0.02);
  if (kind === 'streak') return frame(box, flame(2, size, true), top, size, num, rewardPalette().deep);
  if (kind === 'league' && emblem) return frame(box, emblem(tier), top, size, num, mix(ring(tier), 0.55));
  return frame(box, kind === 'perfect' ? perfectArt() : xpArt(), top, size, num, INK[kind === 'league' ? 'xp' : kind]);
}

const FIT = [1.7, 1.16, 1, 1, 1];
const METAL_INK: Record<number, string> = { 0: '#6e3a12', 1: '#4b5563', 2: '#875600', 3: '#4b2a8a', 4: '#0b4f8a' };
/** A badge family's award: the medal of its highest tier won with that tier's count across its foot; a family with
 *  nothing won yet is its first medal in dark grey. */
export function awardArt(tier: BadgeTier, step: number, ic: BadgeIcon, num: string | null, box: number, dark: boolean): HTMLElement {
  // The medals grow with their tier (a bronze coin is half a diamond's size); here every award fills its tile alike.
  const size = Math.round(box * 0.92 * (FIT[step] ?? 1));
  const art = badgeArt(tier, ic, num !== null, size, true);
  // Not won yet: the real medal as a solid grey shape (its icon still reads), clearly there on dark and light cards.
  if (num === null) art.style.filter = dark ? 'grayscale(1) contrast(.5) brightness(.78)' : 'grayscale(1) contrast(.45) brightness(1.3)';
  return frame(box, art, Math.round((box * 0.92 - size) / 2 - box * 0.03), size, num, METAL_INK[step] ?? METAL_INK[0]);
}
