// The drawing kit of the living pictures (livingPics.ts, livingSurahs.ts): the picture format, soft grounds that melt
// into the path, loops and shared pieces (clouds, sparkles, flowers, tufts).
export interface Key { t: number; r?: number; s?: number; sx?: number; sy?: number; x?: number; y?: number; op?: number; e?: string }
export interface Loop { k: Key[]; d: number; delay?: number }
export interface Part { svg?: string; o?: [number, number]; a?: Loop[]; kids?: Part[]; round?: [number, number, number]; op?: number }
export interface Living { parts: Part[] }

export const S = (body: string, defs = '') => `<svg viewBox="0 0 200 200" xmlns="http://www.w3.org/2000/svg">${defs ? `<defs>${defs}</defs>` : ''}${body}</svg>`;
export const f = (n: number) => +n.toFixed(1);
/** A sway that starts at rest: +a, back, −a, back (eased like a pendulum). */
export const sway = (a: number, d: number, delay = 0, k: 'r' | 'x' | 'y' = 'r'): Loop => ({
  d, delay, k: [{ t: 0, [k]: 0 }, { t: 0.25, [k]: a }, { t: 0.5, [k]: 0 }, { t: 0.75, [k]: -a }, { t: 1, [k]: 0 }].map((q) => ({ ...q, e: 'ease-in-out' })),
});

/** Ground that melts into the path (owner 2026-12-02: "no border … it's a part of the path"): what is drawn inside
 *  fades out towards the rim of the ellipse (cx, cy, rx, ry), fully there inside `inner` of it, so no picture has an
 *  edge, a frame or a rim. Returns [body, defs] for `SS()`. */
export const soft = (id: string, cx: number, cy: number, rx: number, ry: number, body: string, inner = 0.5): [string, string] => [
  `<g mask="url(#${id})">${body}</g>`,
  `<radialGradient id="${id}g"><stop offset="0" stop-color="#fff"/><stop offset="${inner}" stop-color="#fff"/><stop offset="1" stop-color="#000"/></radialGradient>`
  + `<mask id="${id}" maskUnits="userSpaceOnUse" x="-20" y="-20" width="240" height="240"><ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" fill="url(#${id}g)"/></mask>`,
];
/** What is drawn fades out downwards between y0 and y1 (mountains melting into the grass). */
export const fadeDown = (id: string, y0: number, y1: number, body: string): [string, string] => [
  `<g mask="url(#${id})">${body}</g>`,
  `<linearGradient id="${id}g" gradientUnits="userSpaceOnUse" x1="0" y1="${y0}" x2="0" y2="${y1}"><stop offset="0" stop-color="#fff"/><stop offset="1" stop-color="#000"/></linearGradient>`
  + `<mask id="${id}" maskUnits="userSpaceOnUse" x="-20" y="-20" width="240" height="240"><rect x="-20" y="-20" width="240" height="240" fill="url(#${id}g)"/></mask>`,
];
/** Land or sea as a band across the picture: fully there in the middle, melting into the path towards both sides
 *  (the outer `side` of the width) and downwards from y0 to y1, so it never reads as an island, a pond or a frame. */
export const band = (id: string, y0: number, y1: number, body: string, side = 0.22): [string, string] => [
  `<g mask="url(#${id}v)"><g mask="url(#${id}h)">${body}</g></g>`,
  `<linearGradient id="${id}hg" x1="0" x2="1"><stop offset="0" stop-color="#000"/><stop offset="${side}" stop-color="#fff"/><stop offset="${1 - side}" stop-color="#fff"/><stop offset="1" stop-color="#000"/></linearGradient>`
  + `<mask id="${id}h" maskUnits="userSpaceOnUse" x="0" y="-20" width="200" height="240"><rect x="0" y="-20" width="200" height="240" fill="url(#${id}hg)"/></mask>`
  + `<linearGradient id="${id}vg" gradientUnits="userSpaceOnUse" x1="0" y1="${y0}" x2="0" y2="${y1}"><stop offset="0" stop-color="#fff"/><stop offset="1" stop-color="#000"/></linearGradient>`
  + `<mask id="${id}v" maskUnits="userSpaceOnUse" x="-20" y="-20" width="240" height="240"><rect x="-20" y="-20" width="240" height="240" fill="url(#${id}vg)"/></mask>`,
];
/** One SVG layer from [body, defs] pieces and plain drawing on top. */
export const SS = (pieces: [string, string][], top = '', defs = '') => S(pieces.map((q) => q[0]).join('') + top, pieces.map((q) => q[1]).join('') + defs);
/** A lawn (or sand) that fades into the path, a lighter patch on it. */
export const lawn = (id: string, c: string, hi: string, extra = '', cy = 158, rx = 84, ry = 22): [string, string] => soft(id, 100, cy + 2, rx + 8, ry + 6,
  `<ellipse cx="100" cy="${cy}" rx="${rx}" ry="${ry}" fill="${c}"/><ellipse cx="94" cy="${cy - 4}" rx="${f(rx * 0.7)}" ry="${f(ry * 0.55)}" fill="${hi}" opacity=".7"/>${extra}`);
/** A soft shadow on the ground. */
export const shadowOf = (id: string, cx: number, cy: number, rx: number, ry: number, op = 0.22, c = '#3b2a10'): [string, string] => [
  `<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" fill="url(#${id})"/>`,
  `<radialGradient id="${id}"><stop offset="0" stop-color="${c}" stop-opacity="${op}"/><stop offset="1" stop-color="${c}" stop-opacity="0"/></radialGradient>`,
];
/** A soft glow, brightest in the middle. */
export const glowOf = (id: string, cx: number, cy: number, r: number, c: string, op = 0.6, from = 0.3): [string, string] => [
  `<circle cx="${cx}" cy="${cy}" r="${r}" fill="url(#${id})"/>`,
  `<radialGradient id="${id}"><stop offset="${from}" stop-color="${c}" stop-opacity="${op}"/><stop offset="1" stop-color="${c}" stop-opacity="0"/></radialGradient>`,
];

// ---------- loops shared by the set
export const spin = (deg: number, d: number, delay = 0): Loop => ({ d, delay, k: [{ t: 0, r: 0 }, { t: 1, r: deg }] });
export const twinkle = (d: number, delay = 0, lo = 0.45): Loop => ({ d, delay, k: [{ t: 0, s: 1, op: 1 }, { t: 0.5, s: lo, op: lo, e: 'ease-in-out' }, { t: 1, s: 1, op: 1, e: 'ease-in-out' }] });
export const pulse = (s: number, d: number, delay = 0, op = 1): Loop => ({ d, delay, k: [{ t: 0, s: 1, op: 1 }, { t: 0.5, s, op, e: 'ease-in-out' }, { t: 1, s: 1, op: 1, e: 'ease-in-out' }] });
/** A rising mote: unseen at rest, comes up, drifts and fades. */
export const mote = (x: number, y: number, r: number, c: string, d: number, delay: number, rise = 48, dx = 0): Part => ({
  svg: S(`<circle cx="${x}" cy="${y}" r="${r}" fill="${c}"/>`), op: 0,
  a: [{ d, delay, k: [{ t: 0, x: 0, y: 0, op: 0 }, { t: 0.2, x: dx * 0.3, y: -rise * 0.2, op: 1, e: 'ease-out' }, { t: 1, x: dx, y: -rise, op: 0, e: 'ease-in' }] }],
});
export const star8 = (x: number, y: number, r: number, fill: string, op = 1) => `<path d="${Array.from({ length: 16 }, (_, i) => {
  const a = (i * Math.PI) / 8 - Math.PI / 2, rr = i % 2 ? r * 0.45 : r;
  return `${i ? 'L' : 'M'}${f(x + rr * Math.cos(a))} ${f(y + rr * Math.sin(a))}`;
}).join('')}Z" fill="${fill}" opacity="${op}"/>`;
export function crescent(cx: number, cy: number, R: number, dx: number, dy: number, r: number): string {
  // The outer circle minus a smaller one moved by (dx, dy): from one crossing point round the outside, back round the inside.
  const d = Math.hypot(dx, dy), a = (d * d + R * R - r * r) / (2 * d), hh = Math.sqrt(Math.max(0, R * R - a * a));
  const ux = dx / d, uy = dy / d, mx = cx + a * ux, my = cy + a * uy;
  const p1 = [mx - hh * uy, my + hh * ux], p2 = [mx + hh * uy, my - hh * ux];
  return `M${f(p1[0])} ${f(p1[1])}A${R} ${R} 0 1 1 ${f(p2[0])} ${f(p2[1])}A${r} ${r} 0 0 0 ${f(p1[0])} ${f(p1[1])}Z`;
}
export const spark = (x: number, y: number, r: number, c = GOLD) => `<path d="M${x} ${y - r}Q${x + r * 0.16} ${y - r * 0.16} ${x + r} ${y}Q${x + r * 0.16} ${y + r * 0.16} ${x} ${y + r}Q${x - r * 0.16} ${y + r * 0.16} ${x - r} ${y}Q${x - r * 0.16} ${y - r * 0.16} ${x} ${y - r}Z" fill="${c}"/>`;
/** Sparkles are gold: pale ones vanish on the path's light sky. */
export const GOLD = '#ffc93a';
// ---------- shared pieces for the rest of the set
export const tufts = (pts: number[][], c: string) => `<path d="${pts.map(([x, y]) => `M${x} ${y}l3-9 2 8 3-11 2 11 3-7 1 8Z`).join('')}" fill="${c}" stroke="${c}" stroke-width="1.4" stroke-linejoin="round"/>`;
export const CLOUD = 'M-23 0a10 10 0 0 1 16-8a14 14 0 0 1 26 2a9 9 0 0 1 4 17H-21a9 9 0 0 1-2-11Z';
/** A puffy cloud with a flat shade under it. */
export const cloud = (x: number, y: number, s: number, fill = '#fff', shade = '#d9e6f5', op = 1) =>
  `<g transform="translate(${x} ${y}) scale(${s})" opacity="${op}"><path d="${CLOUD}" fill="${shade}" transform="translate(0 3)"/><path d="${CLOUD}" fill="${fill}"/></g>`;
/** A flower head: six petals round a centre. */
export const bloom = (cx: number, cy: number, r: number, petal: string, hi: string, core: string) =>
  [0, 1, 2, 3, 4, 5].map((i) => `<ellipse cx="${cx}" cy="${f(cy - r * 0.85)}" rx="${f(r * 0.52)}" ry="${f(r * 0.78)}" fill="${petal}" transform="rotate(${i * 60 + 30} ${cx} ${cy})"/>`).join('')
  + [0, 1, 2, 3, 4, 5].map((i) => `<ellipse cx="${cx}" cy="${f(cy - r * 0.92)}" rx="${f(r * 0.24)}" ry="${f(r * 0.42)}" fill="${hi}" opacity=".7" transform="rotate(${i * 60 + 30} ${cx} ${cy})"/>`).join('')
  + `<circle cx="${cx}" cy="${cy}" r="${f(r * 0.48)}" fill="${core}"/><circle cx="${f(cx - r * 0.15)}" cy="${f(cy - r * 0.16)}" r="${f(r * 0.16)}" fill="#fff" opacity=".6"/>`;

export const stem = (x0: number, y0: number, x1: number, y1: number, leafL: boolean) =>
  `<path d="M${x0} ${y0}Q${x0 + (x1 - x0) * 0.2 - 4} ${(y0 + y1) / 2} ${x1} ${y1}" fill="none" stroke="#3f9a45" stroke-width="4" stroke-linecap="round"/>`
  + `<path d="M${x0 - 1} ${y0 - 14}Q${x0 + (leafL ? -18 : 18)} ${y0 - 26} ${x0 + (leafL ? -22 : 22)} ${y0 - 14}Q${x0 + (leafL ? -10 : 10)} ${y0 - 8} ${x0 - 1} ${y0 - 14}Z" fill="#5cbf52"/>`;
