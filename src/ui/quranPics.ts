// Pictures for "Understand the Quran" meaning cards (Al-Fatiha pilot, Marwan 14 Dec). Things only, flat, 200 × 200, in
// the course pictures' palette (actPics.ts): never Allah, a prophet, a Companion, an angel, the Throne or anything
// unseen, and no people at all. Each answers one word's meaning (al-'alamin: every kind of creation; as-sirat al-mustaqim:
// a clear, wide road with no bends) or is a near-miss for it (one house, one tree, one city; a maze, a dead end, a bend).
import { scene } from './actPics';

const svg = (inner: string) => `<svg viewBox="0 0 200 200" xmlns="http://www.w3.org/2000/svg">${inner}</svg>`;
const sky = (c = '#A9DBF7') => `<rect width="200" height="200" fill="${c}"/>`;
const ground = (y: number, c = '#A6DC7A', c2 = '#8BCB5C') => `<path d="M0 ${y}Q50 ${y - 14} 100 ${y - 2}T200 ${y - 6}V200H0Z" fill="${c}"/><path d="M0 ${y + 18}Q60 ${y + 6} 120 ${y + 16}T200 ${y + 12}V200H0Z" fill="${c2}"/>`;
const tree = (x: number, y: number, s = 1) => `<g transform="translate(${x} ${y}) scale(${s})"><rect x="-5" y="-6" width="10" height="34" rx="3" fill="#9A6038"/><circle cy="-22" r="24" fill="#4FAE5A"/><circle cx="-14" cy="-10" r="16" fill="#5CBF66"/><circle cx="14" cy="-12" r="16" fill="#46A050"/><circle cx="-6" cy="-30" r="7" fill="#7FD487" opacity=".7"/></g>`;
const house = (x: number, y: number, s = 1) => `<g transform="translate(${x} ${y}) scale(${s})"><path d="M-34 0h68v46h-68Z" fill="#F6E7CF"/><path d="M-42 2L0 -32L42 2Z" fill="#E2725B"/><rect x="-9" y="18" width="18" height="28" rx="3" fill="#8A5A33"/><rect x="-28" y="10" width="14" height="14" rx="2" fill="#CDE8F6"/><rect x="14" y="10" width="14" height="14" rx="2" fill="#CDE8F6"/></g>`;

const PICS: Record<string, () => string> = {
  /** every kind of creation: sky, sun, moon and stars, sea and fish, land and plants, birds, animals */
  worlds: () => svg(`<rect width="200" height="200" fill="#2C3A66"/><rect width="200" height="96" fill="#7FB8E8"/>`
    + `<circle cx="160" cy="34" r="18" fill="#FFE07A"/><circle cx="36" cy="30" r="10" fill="#FFF1B8"/><circle cx="41" cy="26" r="9" fill="#7FB8E8"/>`
    + `<g fill="#FFF1B8"><circle cx="70" cy="18" r="2"/><circle cx="104" cy="40" r="1.6"/><circle cx="128" cy="14" r="1.8"/></g>`
    + `<path d="M60 58q8 -8 16 0q8 -8 16 0" stroke="#2C3A66" stroke-width="3" fill="none" stroke-linecap="round"/><path d="M110 70q6 -6 12 0q6 -6 12 0" stroke="#2C3A66" stroke-width="2.6" fill="none" stroke-linecap="round"/>`
    + `<path d="M0 96Q40 84 90 98T200 92V140H0Z" fill="#8BCB5C"/>${tree(150, 96, 0.7)}`
    + `<g transform="translate(46 108)"><ellipse rx="16" ry="9" fill="#F3D3A6"/><circle cx="14" cy="-6" r="6" fill="#F3D3A6"/><rect x="-12" y="4" width="4" height="10" fill="#C9A27A"/><rect x="8" y="4" width="4" height="10" fill="#C9A27A"/></g>`
    + `<rect y="140" width="200" height="60" fill="#3E8FD1"/><path d="M0 146q25 -8 50 0t50 0t50 0t50 0" stroke="#7FC3F2" stroke-width="4" fill="none"/>`
    + `<g transform="translate(70 172)"><ellipse rx="14" ry="7" fill="#F2A541"/><path d="M12 0l10 -7v14Z" fill="#F2A541"/><circle cx="-7" cy="-2" r="1.8" fill="#2C3A66"/></g>`
    + `<g transform="translate(140 182) scale(.8)"><ellipse rx="14" ry="7" fill="#F26D8C"/><path d="M12 0l10 -7v14Z" fill="#F26D8C"/><circle cx="-7" cy="-2" r="1.8" fill="#2C3A66"/></g>`),
  /** one house only */
  house: () => svg(`${sky()}${ground(150)}${house(100, 104, 1.3)}`),
  /** one tree only */
  tree: () => svg(`${sky()}${ground(150)}${tree(100, 128, 1.7)}`),
  /** a map of one city */
  citymap: () => svg(`<rect width="200" height="200" fill="#F4ECD8"/><rect x="18" y="18" width="164" height="164" rx="8" fill="#FBF6EA" stroke="#C9B48A" stroke-width="3"/>`
    + `<path d="M18 80H182M18 130H182M70 18V182M130 18V182" stroke="#E2D2AE" stroke-width="10"/>`
    + `<g fill="#D9C39A">${[[28, 28], [82, 28], [142, 28], [28, 92], [142, 92], [28, 142], [82, 142], [142, 142]].map(([x, y]) => `<rect x="${x}" y="${y}" width="${x === 28 || x === 142 ? 30 : 38}" height="30" rx="4"/>`).join('')}</g>`
    + `<path d="M100 92c-10 0-16 8-16 16 0 12 16 26 16 26s16-14 16-26c0-8-6-16-16-16Z" fill="#E2725B"/><circle cx="100" cy="108" r="6" fill="#FBF6EA"/>`),
  /** a clear, wide, straight road to the horizon */
  road: () => svg(`${sky('#BFE3FA')}<circle cx="100" cy="64" r="20" fill="#FFE07A"/><path d="M0 92H200V200H0Z" fill="#A6DC7A"/>`
    + `<path d="M92 92H108L170 200H30Z" fill="#7E8A99"/><path d="M92 92H108L170 200H30Z" fill="none" stroke="#F4F6F8" stroke-width="3"/>`
    + `<g fill="#FFE07A">${[[100, 104, 2, 8], [100, 128, 3, 14], [100, 162, 4, 22]].map(([x, y, w, hh]) => `<rect x="${x - w / 2}" y="${y}" width="${w}" height="${hh}" rx="1.5"/>`).join('')}</g>`
    + `${tree(30, 112, 0.5)}${tree(176, 116, 0.55)}`),
  /** a maze */
  maze: () => svg(`<rect width="200" height="200" fill="#CFE8C0"/><rect x="20" y="20" width="160" height="160" rx="6" fill="#EAF5E2"/>`
    + `<path d="M20 20H180V180H20ZM20 60H140M60 60V140M100 100H180M140 100V140M60 140H120M100 20V60M20 100H40M160 140V180" stroke="#4FAE5A" stroke-width="12" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`),
  /** a road that ends at a wall */
  deadend: () => svg(`${sky('#BFE3FA')}<path d="M0 92H200V200H0Z" fill="#A6DC7A"/><path d="M84 112H116L150 200H50Z" fill="#7E8A99"/>`
    + `<rect x="64" y="86" width="72" height="32" rx="3" fill="#C9775A"/><path d="M64 96H136M64 107H136M82 86V96M110 86V96M94 96V107M124 96V107M78 107V118M106 107V118" stroke="#A65A40" stroke-width="2.4"/>`
    + `<rect x="74" y="122" width="52" height="16" rx="4" fill="#E2725B"/><path d="M80 130H120" stroke="#fff" stroke-width="4" stroke-linecap="round"/>`),
  /** a road full of bends */
  winding: () => svg(`${sky('#BFE3FA')}<path d="M0 84H200V200H0Z" fill="#A6DC7A"/>`
    + `<path d="M96 84C150 100 40 118 110 132S10 160 90 200" stroke="#7E8A99" stroke-width="22" fill="none" stroke-linecap="round"/>`
    + `<path d="M96 84C150 100 40 118 110 132S10 160 90 200" stroke="#FFE07A" stroke-width="2.4" fill="none" stroke-dasharray="7 7"/>${tree(170, 150, 0.6)}${tree(26, 112, 0.5)}`),
};

/** A picture by its sheet id: one of ours, or `act:{id}` one of the course's action scenes (its first variant). */
export function quranPic(id: string): string {
  if (id.startsWith('act:')) return scene(id.slice(4), 0);
  return PICS[id]?.() ?? '';
}
