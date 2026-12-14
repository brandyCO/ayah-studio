// Devoted's badge (Marwan 2026-12-14, "approved": the jewel, v2). The ayah marker, the shape the app is built round, set
// in a thick gold rim on a deep violet base, with the hilal inside it: Devoted runs on Hijri months (a new look every
// month, a monthly repair), and the hilal opens each one. The moon fills with time in Devoted: hilal when joining, fuller
// at 3 and 6 months, the full moon (badr) at a year. Flat tones only, layered for depth (rim bevel, lit top of the face,
// the moon's own edge); the live light that passes over it is the phone's `sheen` animation, never part of the picture.
// Devoted's buttons stay flat violet with a darker edge (8 Dec rulebook: no gradient buttons).
// Bench: bench/zcrest9.html (sizes, top bar, light, tenure).

const C = {
  base: '#3f22a6', gEdge: '#b86c00', gold: '#ffc23a', gLite: '#ffe28a',
  vDeep: '#5a34d6', face: '#8f5cff', fLite: '#a982ff', mEdge: '#c97a00', moon: '#ffcf4a', mLite: '#fff1bf',
};

/** How long someone has been Devoted, as the badge shows it: 0 under 3 months, 1 from 3, 2 from 6, 3 from 12 (badr). */
export type DvTier = 0 | 1 | 2 | 3;
export const dvTierOf = (months: number): DvTier => (months >= 12 ? 3 : months >= 6 ? 2 : months >= 3 ? 1 : 0);
/** How far the shadow circle sits from the moon, per tier (the lit part grows; 3 = the full moon). */
const DX = [17, 25, 34, 0];

/** The eight-pointed ayah marker of half-size r (two rounded squares), as bare shapes (usable inside a clipPath). */
const star = (r: number, rx: number) => `<rect x="${50 - r}" y="${50 - r}" width="${2 * r}" height="${2 * r}" rx="${rx}"/>`
  + `<rect x="${50 - r}" y="${50 - r}" width="${2 * r}" height="${2 * r}" rx="${rx}" transform="rotate(45 50 50)"/>`;
const starAt = (r: number, rx: number, fill: string, dy = 0, extra = '') =>
  `<g fill="${fill}"${dy ? ` transform="translate(0 ${dy})"` : ''}${extra}>${star(r, rx)}</g>`;

/** The badge inside a 0 0 100 100 box. `small` (drawn at 18 px or less) leaves out the shine and the bevel lines, which
 *  would only blur there, and keeps the edges a whole pixel deep. `id` keeps its clip and mask ids apart on one page. */
export function devotedCrest(small = false, id = 'dvc', tier: DvTier = 0): string {
  const dx = DX[tier], R = 21, cx = 50, cy = 50;
  const cut = dx ? `<circle cx="${cx + dx}" cy="${cy - dx * 0.2}" r="${R}" fill="#000"/>` : '';
  const art = `<defs><clipPath id="${id}i">${star(28, 7.5)}</clipPath><clipPath id="${id}t"><rect x="0" y="0" width="100" height="48"/></clipPath>`
    + `<mask id="${id}m" maskUnits="userSpaceOnUse" x="0" y="0" width="100" height="110"><circle cx="${cx}" cy="${cy}" r="${R}" fill="#fff"/>${cut}</mask></defs>`
    // the chunky 3D edge, then the gold rim with its darker underside
    + starAt(36, 10, C.base, small ? 8 : 9) + starAt(36, 10, C.gEdge, 3) + starAt(36, 10, C.gold)
    // the rim's lit top bevel
    + (small ? '' : starAt(36, 10, C.gLite, 0, ` clip-path="url(#${id}t)"`) + `<g clip-path="url(#${id}t)">${starAt(31, 8, C.gold, 3)}</g>`)
    // the violet face, sunk under the rim: a deep line at the top, light falling on its upper half
    + starAt(28, 7.5, C.vDeep)
    + `<g clip-path="url(#${id}i)">${starAt(28, 7.5, C.face, 3)}${small ? '' : `<path d="M10 52 Q50 30 90 52 L90 10 L10 10Z" fill="${C.fLite}" opacity=".55"/>`}</g>`
    // the moon with its own gold edge
    + `<g mask="url(#${id}m)"><circle cx="${cx}" cy="${cy}" r="${R + 4}" fill="${C.mEdge}"/></g>`
    + `<g mask="url(#${id}m)" transform="translate(0 -3)"><circle cx="${cx}" cy="${cy + 3}" r="${R + 4}" fill="${C.moon}"/>`
    // the moon's lit rim, inside its own shape
    + (small ? '' : `<path d="M37 38 Q31 46 34 58" stroke="${C.mLite}" stroke-width="4" stroke-linecap="round" fill="none"/>`) + '</g>'
    + (small ? '' : `<path d="M22 30 Q27 20 38 17" stroke="#fff" stroke-width="4.5" stroke-linecap="round" fill="none" opacity=".75"/>`);
  // drawn on a 100 × 110 board (the edge hangs below): fitted into the square box, centred
  return `<g transform="translate(4.5 0) scale(.91)">${art}</g>`;
}

/** The member badge beside a name on the web boards and profiles (rank_face.dv, dvm months). */
export function crestBadge(on: boolean | undefined, size = 15, months = 0): HTMLElement | string {
  if (!on) return '';
  const t = dvTierOf(months);
  const el = document.createElement('span');
  el.style.cssText = `display:inline-block;width:${size}px;height:${size}px;vertical-align:-2px;margin-inline-start:4px`;
  el.innerHTML = `<svg viewBox="0 0 100 100" width="${size}" height="${size}" aria-label="Devoted">${devotedCrest(size <= 18, `cb${size}t${t}`, t)}</svg>`;
  return el;
}
