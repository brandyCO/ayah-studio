// A fanous lantern for the moments, drawn once as rig pieces: the lantern, its glow (night only) and the flash it gives when
// touched. Its own units: the hanging ring at (0, 0), the finial 56 below; `U` picture units a lantern unit. Lit from the upper
// left like the people: brass with a warm shade, an indigo frame round three panes of warm glass, arched like a window, a
// flame in the middle one. The far ones (behind, small) are drawn a little paler and cooler, as the air between would.
import type { Pic } from '../dayRig/mesh';

/** The near lanterns' colours, and the far ones': the same drawing, paler and a touch cooler. */
const TONES = {
  near: { brass: '#F0B648', brassSh: '#C2822C', brassHi: '#FFE7A8', frame: '#3B3A7A', frameSh: '#2A2960', glassHi: '#FFF8DE', glass: '#FFD674', glassLo: '#FF9F45', glassSide: '#F4B65E', flame: '#FFFDF4' },
  far: { brass: '#E3B565', brassSh: '#B68A4A', brassHi: '#F7E2B4', frame: '#55548E', frameSh: '#45447A', glassHi: '#FFF6DD', glass: '#FBD88E', glassLo: '#F2AE6A', glassSide: '#EDC07F', flame: '#FFFBEF' },
};
/** Where the glass's middle is, below the ring (lantern units): the light comes from there. */
export const GLASS_Y = 33;

/** The lantern itself, its ring at `at` (picture units), `U` picture units a lantern unit. */
export function lanternPic(id: string, at: [number, number], U: number, far = false): Pic {
  const c = far ? TONES.far : TONES.near, [x, y] = at;
  // (three panes of a six-sided lantern: the middle one full, the two sides turned away, each with a pointed arch at its top)
  const pane = (x0: number, x1: number, fill: string, op = 1) => `<path d="M${x0} 44 L${x0} 27.5 Q${x0} 23.2 ${(x0 + x1) / 2} 22.6 Q${x1} 23.2 ${x1} 27.5 L${x1} 44 Z" fill="${fill}" opacity="${op}"/>`;
  const svg = `<defs>
<linearGradient id="${id}g" x1="0" y1="22" x2="0" y2="45" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="${c.glassHi}"/><stop offset="0.5" stop-color="${c.glass}"/><stop offset="1" stop-color="${c.glassLo}"/></linearGradient>
<linearGradient id="${id}s" x1="0" y1="22" x2="0" y2="45" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="${c.glass}"/><stop offset="1" stop-color="${c.glassSide}"/></linearGradient>
<radialGradient id="${id}f" cx="0" cy="35" r="7" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="#FFFFFF" stop-opacity="0.95"/><stop offset="0.5" stop-color="${c.glassHi}" stop-opacity="0.6"/><stop offset="1" stop-color="${c.glass}" stop-opacity="0"/></radialGradient>
</defs>
<g transform="translate(${x} ${y}) scale(${U})">
<circle cx="0" cy="3.3" r="3" fill="none" stroke="${c.brassSh}" stroke-width="1.9"/>
<path d="M-11.2 17.6 C-11.2 11.4 -4 10.4 0 5.2 C4 10.4 11.2 11.4 11.2 17.6 Z" fill="${c.brass}"/>
<path d="M0 5.2 C4 10.4 11.2 11.4 11.2 17.6 L3 17.6 C4 13 2.4 8.8 0 5.2 Z" fill="${c.brassSh}"/>
<path d="M-8.2 15.4 C-7.8 12.4 -4.8 10.9 -2.8 9.2" fill="none" stroke="${c.brassHi}" stroke-width="1.2" stroke-linecap="round"/>
<path d="M0 10.6 l0.9 1.9 2.1 0.3 -1.5 1.4 0.4 2 -1.9 -1 -1.9 1 0.4 -2 -1.5 -1.4 2.1 -0.3 Z" fill="${c.glassHi}"/>
<circle cx="-5.6" cy="15.2" r="0.85" fill="${c.glassHi}" opacity="0.9"/><circle cx="5.6" cy="15.2" r="0.85" fill="${c.glass}" opacity="0.8"/>
<rect x="-13.2" y="16.6" width="26.4" height="4.6" rx="2.3" fill="${c.brass}"/>
<rect x="1" y="16.6" width="12.2" height="4.6" rx="2.3" fill="${c.brassSh}"/>
<rect x="-12.2" y="17.2" width="9" height="1.3" rx="0.65" fill="${c.brassHi}" opacity="0.8"/>
<path d="M-12.2 21.2 L12.2 21.2 L10.2 45.4 L-10.2 45.4 Z" fill="${c.frame}"/>
<path d="M4.2 21.2 L12.2 21.2 L10.2 45.4 L3.9 45.4 Z" fill="${c.frameSh}"/>
${pane(-10.6, -4.6, `url(#${id}s)`)}
${pane(-3.2, 3.2, `url(#${id}g)`)}
${pane(4.6, 10.6, `url(#${id}s)`, 0.78)}
<circle cx="0" cy="35" r="7" fill="url(#${id}f)"/>
<path d="M0 29.2 C1.8 31.8 2.8 33.8 2.8 35.6 C2.8 37.5 1.5 38.8 0 38.8 C-1.5 38.8 -2.8 37.5 -2.8 35.6 C-2.8 33.8 -1.8 31.8 0 29.2 Z" fill="${c.flame}"/>
<path d="M0 32.6 C0.9 34 1.3 35 1.3 35.9 C1.3 36.8 0.7 37.4 0 37.4 C-0.7 37.4 -1.3 36.8 -1.3 35.9 C-1.3 35 -0.9 34 0 32.6 Z" fill="${c.glass}"/>
<rect x="-11.4" y="45" width="22.8" height="4.2" rx="1.9" fill="${c.brass}"/>
<rect x="1" y="45" width="10.4" height="4.2" rx="1.9" fill="${c.brassSh}"/>
<path d="M-7.8 49.2 L7.8 49.2 L5.5 54 L-5.5 54 Z" fill="${c.brass}"/>
<path d="M2 49.2 L7.8 49.2 L5.5 54 L1.6 54 Z" fill="${c.brassSh}"/>
<circle cx="0" cy="56" r="2" fill="${c.brassSh}"/>
</g>`;
  return { svg, box: [x - 14 * U, y - 1 * U, 28 * U, 59.5 * U] };
}

/** The glow round its glass, seen only at night (on a light screen it would be a dirty yellow patch): `r` lantern units. */
export function glowPic(id: string, at: [number, number], r: number, far = false): Pic {
  const [x, y] = at, a = far ? 0.32 : 0.5;
  return { svg: `<defs><radialGradient id="${id}h" cx="${x}" cy="${y}" r="${r}" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="#FFE9AE" stop-opacity="${a}"/><stop offset="0.3" stop-color="#FFD27A" stop-opacity="${a * 0.45}"/><stop offset="0.65" stop-color="#FFBE5C" stop-opacity="${a * 0.12}"/><stop offset="1" stop-color="#FFB24D" stop-opacity="0"/></radialGradient></defs><circle cx="${x}" cy="${y}" r="${r}" fill="url(#${id}h)"/>`, box: [x - r, y - r, r * 2, r * 2] };
}

/** The flash when it is touched: a bright core over the glass, gone soft at its edge (small, so it reads on a light screen too). */
export function flashPic(id: string, at: [number, number], r: number): Pic {
  const [x, y] = at;
  return { svg: `<defs><radialGradient id="${id}b" cx="${x}" cy="${y}" r="${r}" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="#FFFFFF" stop-opacity="0.95"/><stop offset="0.22" stop-color="#FFF4CF" stop-opacity="0.75"/><stop offset="0.55" stop-color="#FFD983" stop-opacity="0.25"/><stop offset="1" stop-color="#FFC765" stop-opacity="0"/></radialGradient></defs><circle cx="${x}" cy="${y}" r="${r}" fill="url(#${id}b)"/>`, box: [x - r, y - r, r * 2, r * 2] };
}

/** The colour of its light on what it falls on (0..1 each), how much of it at most, and how much of that on a light screen
 *  (by day a lantern's light is weaker, and a warm cast on white on a pale screen would read as a stain). */
export const LIGHT = { tint: [1, 0.8, 0.44] as [number, number, number], most: 0.6, day: 0.55 };
/** How much light a point gets from one lamp: `d` from the glass, `reach` how far it carries, `glow` how bright it is. */
export const lightAt = (d: number, reach: number, glow: number) => { const x = d / reach; return x >= 1 ? 0 : glow * (1 - x * x) * (1 - x * x); };

// ---- the streak flame, as the person holds it in a moment: the app's own flame (../flatFireCore `drawFire`: one soft
// teardrop leaning a little right, a deeper inner flame low inside it, a round white drop), in the streak's orange (the
// native streak screens' FIRE / FIRE2), standing on its base at (0, 0) in flame units, `U` picture units a flame unit.

/** The streak flame's colours: the outer flame, the inner flame, the drop. */
export const STREAK_FIRE = { top: '#FFB636', bottom: '#FF8A1C', inTop: '#FFE7A0', inBottom: '#FFC74E', core: '#FFFDF5' };
/** The flame's size in its own units (half its width, its height) and where its light comes from: the middle of its bulb. */
export const FLAME = { r: 11, h: 30, glass: 11 };
/** Its light on what it falls on (see LIGHT): a deeper, more orange warmth than a lantern's. */
export const FLAME_LIGHT: [number, number, number] = [1, 0.7, 0.38];

/** One soft teardrop standing on (x, y): drawFire's own curve (flamePath) written as an SVG path. */
function tear(x: number, y: number, R: number, H: number, lean = 0): string {
  const cy = y - R, rise = H - R, Tx = x + R * 0.12 + lean, Ty = y - H, f = (v: number) => v.toFixed(2);
  return `M${f(x + R)} ${f(cy)} C${f(x + R)} ${f(cy - rise * 0.55)} ${f(Tx + R * 0.32)} ${f(Ty + rise * 0.28)} ${f(Tx)} ${f(Ty)} `
    + `C${f(Tx - R * 0.42)} ${f(Ty + rise * 0.3)} ${f(x - R)} ${f(cy - rise * 0.42)} ${f(x - R)} ${f(cy)} A${f(R)} ${f(R)} 0 0 0 ${f(x + R)} ${f(cy)} Z`;
}
/** The flame, its base at `at` (picture units): outer flame, inner flame, drop, as drawFire lays them (soft rounded edges). */
export function flamePic(id: string, at: [number, number], U: number, look = STREAK_FIRE): Pic {
  const [x, y] = at, { r: R, h: H } = FLAME, soft = Math.min(R * 0.22, H * 0.2), base = -soft * 0.5;
  const iw = R * 0.7, ih = Math.max(R * 0.75, H * 0.68), ib = base - R * 0.08, dr = R * 0.3, dcy = base - R * 0.62;
  const drop = `M0 ${dcy - dr * 1.75} C${dr * 0.35} ${dcy - dr * 1.25} ${dr} ${dcy - dr * 0.7} ${dr} ${dcy} A${dr} ${dr} 0 0 1 ${-dr} ${dcy} C${-dr} ${dcy - dr * 0.7} ${-dr * 0.35} ${dcy - dr * 1.25} 0 ${dcy - dr * 1.75} Z`;
  const svg = `<defs>
<linearGradient id="${id}o" x1="0" y1="${base - H}" x2="0" y2="${base}" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="${look.top}"/><stop offset="1" stop-color="${look.bottom}"/></linearGradient>
<linearGradient id="${id}i" x1="0" y1="${ib - ih}" x2="0" y2="${ib}" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="${look.inTop}"/><stop offset="1" stop-color="${look.inBottom}"/></linearGradient>
</defs>
<g transform="translate(${x} ${y}) scale(${U})">
<path d="${tear(0, base, R, H)}" fill="url(#${id}o)" stroke="url(#${id}o)" stroke-width="${soft}" stroke-linejoin="round"/>
<path d="${tear(0, ib, iw, ih)}" fill="url(#${id}i)" stroke="url(#${id}i)" stroke-width="${soft * 0.75}" stroke-linejoin="round"/>
<path d="${drop}" fill="${look.core}"/>
</g>`;
  return { svg, box: [x - (R + 2) * U, y - (H + 3) * U, (2 * R + 4) * U, (H + 4) * U] };
}
/** The flame's glow round its bulb, night only (see glowPic): `r` picture units. */
export function flameGlowPic(id: string, at: [number, number], r: number): Pic {
  const [x, y] = at;
  return { svg: `<defs><radialGradient id="${id}h" cx="${x}" cy="${y}" r="${r}" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="#FFD58A" stop-opacity="0.55"/><stop offset="0.3" stop-color="#FFB45C" stop-opacity="0.25"/><stop offset="0.65" stop-color="#FF9A3C" stop-opacity="0.07"/><stop offset="1" stop-color="#FF8A2C" stop-opacity="0"/></radialGradient></defs><circle cx="${x}" cy="${y}" r="${r}" fill="url(#${id}h)"/>`, box: [x - r, y - r, r * 2, r * 2] };
}

/** A leaf the wind carries past (drawn once; it tumbles on its bone): the two halves either side of its middle vein in two
 *  greens, light from the upper left, a short stalk. Pointing right, about 18 x 9 lantern units, its middle at `at`. */
export function leafPic(id: string, at: [number, number], U: number): Pic {
  const [x, y] = at;
  const svg = `<g transform="translate(${x} ${y}) scale(${U})">
<path d="M-9 0.4 L-11.6 1.6" stroke="#4C7F2F" stroke-width="1.1" stroke-linecap="round" fill="none"/>
<path d="M-9 0.4 C-6 -4.6 3 -5.6 9 -0.2 L9 0 Z" fill="#8FCB57"/>
<path d="M-9 0.4 C-5 4.6 4 4.4 9 0 L9 -0.2 Z" fill="#5EA43C"/>
<path d="M-8.4 0.3 C-3 -0.1 3 -0.2 8.4 -0.1" stroke="#4C8A30" stroke-width="0.7" stroke-linecap="round" fill="none"/>
<path d="M-3.6 0.1 L-1.4 -2.4 M1 0 L3.2 -2.2 M-2.2 0.2 L-0.2 2.3" stroke="#4C8A30" stroke-width="0.5" stroke-linecap="round" fill="none" opacity="0.8"/>
</g>`; void id;
  return { svg, box: [x - 13 * U, y - 7 * U, 25 * U, 13 * U] };
}
/** A line of wind going by (to the right; mirror it with the bone): thin, drawn in from nothing at its tail to round at its
 *  head, the first of a gust curling up at its head. Two colours: pale on the night sky, a soft blue-grey by day. */
/** A spark thrown off the streak flame when it bursts: a soft four-pointed star in the flame's own colours, a warm orange rim so it
 *  reads on the light background too (its middle at `at`). */
export function sparkPic(id: string, at: [number, number], U: number, night = true): Pic {
  // (by day it is solid gold with a deeper gold rim, so it reads on a pale screen; at night the fire's own colours)
  const [x, y] = at, f = night ? STREAK_FIRE : { ...STREAK_FIRE, top: '#FFC800', inTop: '#FFE14D', core: '#FFF6C9' }, rim = night ? '#F07A12' : '#B86E00';
  const star = (r: number, w: number) => `M0 ${-r} C${w} ${-w} ${w} ${-w} ${r} 0 C${w} ${w} ${w} ${w} 0 ${r} C${-w} ${w} ${-w} ${w} ${-r} 0 C${-w} ${-w} ${-w} ${-w} 0 ${-r} Z`;
  const svg = `<g transform="translate(${x} ${y}) scale(${U})">
<path d="${star(6.4, 1.5)}" fill="${rim}"/>
<path d="${star(5.2, 1.15)}" fill="${f.top}"/>
<path d="${star(3.3, 0.8)}" fill="${f.inTop}"/>
<circle r="1.1" fill="${f.core}"/>
</g>`; void id;
  return { svg, box: [x - 7 * U, y - 7 * U, 14 * U, 14 * U] };
}

/** An empty star waiting to be lit (the 7-day promise's path): a dark filled face with only its edge lit in gold, so the lit
 *  star (`sparkPic`, drawn over it) really pops; a little raised middle in a lighter tone. Lying on the floor the moment
 *  squashes it flat. At night a deep indigo face, by day a slate one (both well clear of the screen behind). */
export function starOutlinePic(id: string, at: [number, number], U: number, night = true): Pic {
  const [x, y] = at, line = night ? '#F4CF73' : '#C08A12', face = night ? '#262F57' : '#3E4A68', mid = night ? '#313C6B' : '#4B5879';
  const star = (r: number, w: number) => `M0 ${-r} C${w} ${-w} ${w} ${-w} ${r} 0 C${w} ${w} ${w} ${w} 0 ${r} C${-w} ${w} ${-w} ${w} ${-r} 0 C${-w} ${-w} ${-w} ${-w} 0 ${-r} Z`;
  const svg = `<g transform="translate(${x} ${y}) scale(${U})">
<path d="${star(5.8, 1.35)}" fill="${face}" stroke="${line}" stroke-width="${night ? 1.05 : 1.15}" stroke-linejoin="round" stroke-opacity="${night ? 0.9 : 1}"/>
<path d="${star(3.2, 0.8)}" fill="${mid}" transform="translate(-0.3 -0.4)"/>
</g>`; void id;
  return { svg, box: [x - 7 * U, y - 7 * U, 14 * U, 14 * U] };
}

export function windPic(id: string, at: [number, number], U: number, curl: boolean, night: boolean): Pic {
  const [x, y] = at, col = night ? '#D7E6F7' : '#55759E', op = night ? 0.72 : 0.95;
  const d = curl ? 'M-38 3 C-22 -1 -6 5 10 1 C20 -1.6 28 -5 28 -11 C28 -16 22 -17 20.5 -13' : 'M-40 1 C-20 -2.4 4 3 34 -0.6';
  const svg = `<defs><linearGradient id="${id}w${night ? 'n' : 'd'}" x1="${-40}" y1="0" x2="${32}" y2="0" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="${col}" stop-opacity="0"/><stop offset="0.55" stop-color="${col}" stop-opacity="${op}"/><stop offset="1" stop-color="${col}" stop-opacity="${op}"/></linearGradient></defs>
<g transform="translate(${x} ${y}) scale(${U})"><path d="${d}" stroke="url(#${id}w${night ? 'n' : 'd'})" stroke-width="2.8" stroke-linecap="round" fill="none"/></g>`;
  return { svg, box: [x - 42 * U, y - 20 * U, 80 * U, 26 * U] };
}
