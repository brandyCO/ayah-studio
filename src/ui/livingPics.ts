// Living pictures beside the Learn path (owner 2026-12-02: "pretty basic and not Duolingo level … ACTUAL LOOP"): little
// illustrated scenes whose parts move all the time — a palm's fronds sway one by one, a lantern swings while its flame
// flickers, stars twinkle under a crescent and a shooting star crosses now and then. Locked: the first frame, flat grey
// and still; open: in colour and alive.
//
// One format for the web and the native player (owner: "have those natively as well"): a picture is a tree of parts on
// a 200 × 200 box. Each part is an SVG drawing of the whole box (so parts line up without offsets), an optional pivot
// `o` (box units), optional loops `a` (keyframes of rotate in degrees, scale, x / y in box units and opacity, at
// offsets 0…1 that start and end at the rest pose, so frame 0 is the still picture) and child parts that move with it.
// A part with `round` clips its children to that circle. The web plays each part as an HTML layer moved by Web
// Animations on transform / opacity only (the compositor's work, smooth on slow phones).
import { h } from './dom';
import { pageSlow } from './stageHost';
import { remoteFolkOk } from '../native/remoteFolk';

export interface Key { t: number; r?: number; s?: number; sx?: number; sy?: number; x?: number; y?: number; op?: number; e?: string }
export interface Loop { k: Key[]; d: number; delay?: number }
export interface Part { svg?: string; o?: [number, number]; a?: Loop[]; kids?: Part[]; round?: [number, number, number]; op?: number }
export interface Living { parts: Part[] }

const S = (body: string, defs = '') => `<svg viewBox="0 0 200 200" xmlns="http://www.w3.org/2000/svg">${defs ? `<defs>${defs}</defs>` : ''}${body}</svg>`;
const f = (n: number) => +n.toFixed(1);
/** A sway that starts at rest: +a, back, −a, back (eased like a pendulum). */
const sway = (a: number, d: number, delay = 0, k: 'r' | 'x' | 'y' = 'r'): Loop => ({
  d, delay, k: [{ t: 0, [k]: 0 }, { t: 0.25, [k]: a }, { t: 0.5, [k]: 0 }, { t: 0.75, [k]: -a }, { t: 1, [k]: 0 }].map((q) => ({ ...q, e: 'ease-in-out' })),
});

/** Ground that melts into the path (owner 2026-12-02: "no border … it's a part of the path"): what is drawn inside
 *  fades out towards the rim of the ellipse (cx, cy, rx, ry), fully there inside `inner` of it, so no picture has an
 *  edge, a frame or a rim. Returns [body, defs] for `SS()`. */
const soft = (id: string, cx: number, cy: number, rx: number, ry: number, body: string, inner = 0.5): [string, string] => [
  `<g mask="url(#${id})">${body}</g>`,
  `<radialGradient id="${id}g"><stop offset="0" stop-color="#fff"/><stop offset="${inner}" stop-color="#fff"/><stop offset="1" stop-color="#000"/></radialGradient>`
  + `<mask id="${id}" maskUnits="userSpaceOnUse" x="-20" y="-20" width="240" height="240"><ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" fill="url(#${id}g)"/></mask>`,
];
/** What is drawn fades out downwards between y0 and y1 (mountains melting into the grass). */
const fadeDown = (id: string, y0: number, y1: number, body: string): [string, string] => [
  `<g mask="url(#${id})">${body}</g>`,
  `<linearGradient id="${id}g" gradientUnits="userSpaceOnUse" x1="0" y1="${y0}" x2="0" y2="${y1}"><stop offset="0" stop-color="#fff"/><stop offset="1" stop-color="#000"/></linearGradient>`
  + `<mask id="${id}" maskUnits="userSpaceOnUse" x="-20" y="-20" width="240" height="240"><rect x="-20" y="-20" width="240" height="240" fill="url(#${id}g)"/></mask>`,
];
/** Land or sea as a band across the picture: fully there in the middle, melting into the path towards both sides
 *  (the outer `side` of the width) and downwards from y0 to y1, so it never reads as an island, a pond or a frame. */
const band = (id: string, y0: number, y1: number, body: string, side = 0.22): [string, string] => [
  `<g mask="url(#${id}v)"><g mask="url(#${id}h)">${body}</g></g>`,
  `<linearGradient id="${id}hg" x1="0" x2="1"><stop offset="0" stop-color="#000"/><stop offset="${side}" stop-color="#fff"/><stop offset="${1 - side}" stop-color="#fff"/><stop offset="1" stop-color="#000"/></linearGradient>`
  + `<mask id="${id}h" maskUnits="userSpaceOnUse" x="0" y="-20" width="200" height="240"><rect x="0" y="-20" width="200" height="240" fill="url(#${id}hg)"/></mask>`
  + `<linearGradient id="${id}vg" gradientUnits="userSpaceOnUse" x1="0" y1="${y0}" x2="0" y2="${y1}"><stop offset="0" stop-color="#fff"/><stop offset="1" stop-color="#000"/></linearGradient>`
  + `<mask id="${id}v" maskUnits="userSpaceOnUse" x="-20" y="-20" width="240" height="240"><rect x="-20" y="-20" width="240" height="240" fill="url(#${id}vg)"/></mask>`,
];
/** One SVG layer from [body, defs] pieces and plain drawing on top. */
const SS = (pieces: [string, string][], top = '', defs = '') => S(pieces.map((q) => q[0]).join('') + top, pieces.map((q) => q[1]).join('') + defs);
/** A lawn (or sand) that fades into the path, a lighter patch on it. */
const lawn = (id: string, c: string, hi: string, extra = '', cy = 158, rx = 84, ry = 22): [string, string] => soft(id, 100, cy + 2, rx + 8, ry + 6,
  `<ellipse cx="100" cy="${cy}" rx="${rx}" ry="${ry}" fill="${c}"/><ellipse cx="94" cy="${cy - 4}" rx="${f(rx * 0.7)}" ry="${f(ry * 0.55)}" fill="${hi}" opacity=".7"/>${extra}`);
/** A soft shadow on the ground. */
const shadowOf = (id: string, cx: number, cy: number, rx: number, ry: number, op = 0.22, c = '#3b2a10'): [string, string] => [
  `<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" fill="url(#${id})"/>`,
  `<radialGradient id="${id}"><stop offset="0" stop-color="${c}" stop-opacity="${op}"/><stop offset="1" stop-color="${c}" stop-opacity="0"/></radialGradient>`,
];
/** A soft glow, brightest in the middle. */
const glowOf = (id: string, cx: number, cy: number, r: number, c: string, op = 0.6, from = 0.3): [string, string] => [
  `<circle cx="${cx}" cy="${cy}" r="${r}" fill="url(#${id})"/>`,
  `<radialGradient id="${id}"><stop offset="${from}" stop-color="${c}" stop-opacity="${op}"/><stop offset="1" stop-color="${c}" stop-opacity="0"/></radialGradient>`,
];

// ---------- loops shared by the set
const spin = (deg: number, d: number, delay = 0): Loop => ({ d, delay, k: [{ t: 0, r: 0 }, { t: 1, r: deg }] });
const twinkle = (d: number, delay = 0, lo = 0.45): Loop => ({ d, delay, k: [{ t: 0, s: 1, op: 1 }, { t: 0.5, s: lo, op: lo, e: 'ease-in-out' }, { t: 1, s: 1, op: 1, e: 'ease-in-out' }] });
const pulse = (s: number, d: number, delay = 0, op = 1): Loop => ({ d, delay, k: [{ t: 0, s: 1, op: 1 }, { t: 0.5, s, op, e: 'ease-in-out' }, { t: 1, s: 1, op: 1, e: 'ease-in-out' }] });
/** A rising mote: unseen at rest, comes up, drifts and fades. */
const mote = (x: number, y: number, r: number, c: string, d: number, delay: number, rise = 48, dx = 0): Part => ({
  svg: S(`<circle cx="${x}" cy="${y}" r="${r}" fill="${c}"/>`), op: 0,
  a: [{ d, delay, k: [{ t: 0, x: 0, y: 0, op: 0 }, { t: 0.2, x: dx * 0.3, y: -rise * 0.2, op: 1, e: 'ease-out' }, { t: 1, x: dx, y: -rise, op: 0, e: 'ease-in' }] }],
});
// ---------- the palm oasis
/** A palm frond from the crown `c`, pointing at `deg` (0 = right, 90 = down), `len` long, drooping by `droop`: one
 *  smooth leaf cut into leaflets by a few V notches on each edge, its upper half a lighter shade, a pale rib. */
function frond(c: [number, number], deg: number, len: number, droop: number, wid: number, fill: string, rib: string, top = rib): string {
  const rad = (deg * Math.PI) / 180, cs = Math.cos(rad), sn = Math.sin(rad);
  droop *= cs >= 0 ? 1 : -1; // a frond always bends down, whichever side it leans to
  const up = droop >= 0 ? -1 : 1; // the side of the leaf that faces the sky
  const at = (u: number, v: number) => `${f(c[0] + u * cs - v * sn)} ${f(c[1] + u * sn + v * cs)}`;
  const width = (s: number) => wid * Math.pow(Math.sin(Math.PI * Math.min(s, 1)), 0.65) * (1 - 0.25 * s);
  const notches = (side: number) => (side === up ? [0.36, 0.55, 0.74] : [0.3, 0.47, 0.64, 0.81]);
  const edge = (side: number) => {
    const ss = new Set<number>(Array.from({ length: 31 }, (_, i) => i / 30));
    for (const n of notches(side)) for (const d of [-0.055, 0, 0.022]) ss.add(+(n + d).toFixed(3));
    return [...ss].sort((a, b) => a - b).map((s) => {
      const cut = notches(side).some((n) => Math.abs(s - n) < 1e-6) ? 0.18 : 1;
      // The leaflet tip leans back towards the crown, as real leaflets do.
      const back = notches(side).some((n) => Math.abs(s - (n + 0.022)) < 1e-6) ? -2.5 : 0;
      return at(len * s + back, droop * s * s + side * width(s) * cut);
    });
  };
  const mid = Array.from({ length: 31 }, (_, i) => { const s = i / 30; return at(len * s, droop * s * s); });
  const a = edge(up), b = edge(-up);
  const body = `M${a.join('L')}L${b.reverse().join('L')}Z`;
  const half = `M${a.join('L')}L${[...mid].reverse().join('L')}Z`;
  const ribD = `M${at(0, 0)}Q${at(len * 0.5, droop * 0.25)} ${at(len * 0.94, droop * 0.88)}`;
  return `<path d="${body}" fill="${fill}" stroke="${fill}" stroke-width="1.2" stroke-linejoin="round"/>`
    + `<path d="${half}" fill="${top}" opacity=".55"/>`
    + `<path d="${ribD}" fill="none" stroke="${rib}" stroke-width="1.5" stroke-linecap="round"/>`;
}
const CROWN: [number, number] = [98, 70];
function trunk(): string {
  const P0 = [80, 160], P1 = [76, 112], P2 = [98, 72];
  const B = (t: number) => [0, 1].map((k) => (1 - t) ** 2 * P0[k] + 2 * (1 - t) * t * P1[k] + t * t * P2[k]);
  const D = (t: number) => [0, 1].map((k) => 2 * (1 - t) * (P1[k] - P0[k]) + 2 * t * (P2[k] - P1[k]));
  const side = (sgn: number, scale = 1) => Array.from({ length: 13 }, (_, i) => {
    const t = i / 12, [x, y] = B(t), [dx, dy] = D(t), l = Math.hypot(dx, dy), w = (8 - 3.5 * t) * scale;
    return `${f(x + (sgn * -dy * w) / l)} ${f(y + (sgn * dx * w) / l)}`;
  });
  const l = side(1), r = side(-1), shade = side(-1, 0.45);
  const rings = Array.from({ length: 9 }, (_, i) => {
    const t = 0.1 + i * 0.095, [x, y] = B(t), [dx, dy] = D(t), len = Math.hypot(dx, dy), w = 8 - 3.5 * t;
    const nx = -dy / len, ny = dx / len;
    return `<path d="M${f(x + nx * w)} ${f(y + ny * w)}Q${f(x + dx / len * 3)} ${f(y + dy / len * 3)} ${f(x - nx * w)} ${f(y - ny * w)}" fill="none" stroke="#8a4f22" stroke-width="1.6" stroke-linecap="round" opacity=".55"/>`;
  }).join('');
  return `<path d="M${l.join('L')}L${r.reverse().join('L')}Z" fill="#c07a3c"/>`
    + `<path d="M${shade.join('L')}L${side(-1).reverse().join('L')}Z" fill="#9a5b2a"/>${rings}`;
}
const PALM: Living = {
  parts: [
    { svg: SS([lawn('pmL', '#f3cd82', '#f9dda3',
      '<ellipse cx="134" cy="163" rx="29" ry="9.5" fill="#2387b3"/><ellipse cx="134" cy="161.5" rx="27" ry="8" fill="#3fbde6"/>'
      + '<ellipse cx="128" cy="159.5" rx="13" ry="2.6" fill="#a7e9fa"/>'
      + '<path d="M58 160l3-9 2 8 3-11 2 11 3-7 1 8Z M110 150l2-7 2 6 3-9 1 9 2-5 1 6Z M160 160l2-6 2 5 2-8 2 8 2-4 1 5Z" fill="#5fb944" stroke="#5fb944" stroke-width="1.4" stroke-linejoin="round"/>'
      + '<path d="M60 160l2-5 2 4 2-6 2 6Z" fill="#7fd05a"/>'), shadowOf('pmS', 84, 160, 30, 7, 0.28, '#7a4b16')]) },
    { svg: S('<path d="M120 162h12M136 165h9" stroke="#fff" stroke-width="2.2" stroke-linecap="round"/>'),
      a: [{ d: 3200, k: [{ t: 0, x: 0, op: 0.9 }, { t: 0.5, x: 6, op: 0.35, e: 'ease-in-out' }, { t: 1, x: 0, op: 0.9, e: 'ease-in-out' }] }] },
    { o: [80, 160], a: [sway(1.4, 5200)], kids: [
      { svg: S(frond(CROWN, 200, 52, 22, 7, '#2f8f3b', '#4fb052') + frond(CROWN, 330, 50, 20, 7, '#2f8f3b', '#4fb052')),
        o: CROWN, a: [sway(3, 4600, 700)] },
      { svg: S(trunk()) },
      { svg: S(frond(CROWN, 160, 56, 26, 8, '#3fae49', '#8edb6c')), o: CROWN, a: [sway(4.5, 4200, 1200)] },
      { svg: S(frond(CROWN, 18, 58, 24, 8, '#3fae49', '#8edb6c')), o: CROWN, a: [sway(-4.5, 4400, 400)] },
      { svg: S(frond(CROWN, 250, 44, 16, 7, '#45b84e', '#8edb6c')), o: CROWN, a: [sway(3.5, 3900, 2000)] },
      { svg: S(frond(CROWN, 292, 46, 18, 7, '#45b84e', '#8edb6c')), o: CROWN, a: [sway(-3.5, 4100, 1500)] },
      { svg: S(frond(CROWN, 115, 40, 18, 7, '#52c45a', '#9ee47c') + frond(CROWN, 62, 40, 18, 7, '#52c45a', '#9ee47c')), o: CROWN, a: [sway(5, 3700, 900)] },
      { svg: S('<path d="M98 72q-3 6-2 12" stroke="#7a4a1d" stroke-width="2" fill="none"/>'
        + [[95, 84], [101, 86], [98, 91], [104, 81], [92, 89], [104, 90]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="4" fill="#e88530"/><circle cx="${x - 1.2}" cy="${y - 1.3}" r="1.2" fill="#ffd29c"/>`).join('')),
        o: CROWN, a: [sway(4, 4600, 300)] },
    ] },
  ],
};

// ---------- the lantern (fanous)
const star8 = (x: number, y: number, r: number, fill: string, op = 1) => `<path d="${Array.from({ length: 16 }, (_, i) => {
  const a = (i * Math.PI) / 8 - Math.PI / 2, rr = i % 2 ? r * 0.45 : r;
  return `${i ? 'L' : 'M'}${f(x + rr * Math.cos(a))} ${f(y + rr * Math.sin(a))}`;
}).join('')}Z" fill="${fill}" opacity="${op}"/>`;
const LANTERN: Living = {
  parts: [
    { svg: S('<circle cx="100" cy="116" r="74" fill="url(#lg)"/>', '<radialGradient id="lg"><stop offset="0" stop-color="#ffd76a" stop-opacity=".75"/><stop offset=".45" stop-color="#ffc94a" stop-opacity=".3"/><stop offset="1" stop-color="#ffc94a" stop-opacity="0"/></radialGradient>'),
      o: [100, 116], a: [{ d: 1900, k: [{ t: 0, s: 1, op: 0.85 }, { t: 0.5, s: 1.07, op: 1, e: 'ease-in-out' }, { t: 1, s: 1, op: 0.85, e: 'ease-in-out' }] }] },
    { o: [100, 4], a: [sway(3.2, 3600)], kids: [
      { svg: S(
        // chain, cap, body with its glass panels, base and finial
        [8, 17, 26, 35].map((y) => `<rect x="97" y="${y}" width="6" height="10" rx="3" fill="none" stroke="#b07a2a" stroke-width="2.2"/>`).join('')
        + '<circle cx="100" cy="47" r="5" fill="#f0b947"/><circle cx="98.5" cy="45.5" r="1.6" fill="#fff3c4"/>'
        + '<path d="M74 68Q78 50 100 46Q122 50 126 68Z" fill="#eaae3e"/><path d="M100 46Q122 50 126 68H108Q108 54 100 46Z" fill="#c98a24"/>'
        + '<rect x="70" y="66" width="60" height="8" rx="3" fill="#c98a24"/><rect x="70" y="66" width="60" height="3" rx="1.5" fill="#f3c25a"/>'
        + '<path d="M74 74H90L89 150H81L66 116Z" fill="#27b3a7"/><path d="M110 74H126L134 116L119 150H111Z" fill="#e0558a"/>'
        + '<path d="M90 74H110L111 150H89Z" fill="#ffe8a3"/>'
        + '<path d="M74 74H90L89 150H81L66 116Z" fill="#000" opacity=".12"/>'
        + star8(79, 104, 6, '#fff', 0.55) + star8(121, 104, 6, '#fff', 0.45)
        + '<path d="M74 74L66 116L81 150M126 74L134 116L119 150M90 74L89 150M110 74L111 150M66 116H134" fill="none" stroke="#b5781e" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"/>'
        + '<rect x="76" y="148" width="48" height="8" rx="3" fill="#c98a24"/><rect x="76" y="148" width="48" height="3" rx="1.5" fill="#f3c25a"/>'
        + '<path d="M84 156H116L100 176Z" fill="#eaae3e"/><path d="M100 156H116L100 176Z" fill="#c98a24"/>'
        + '<circle cx="100" cy="180" r="4.5" fill="#f0b947"/>') },
      { svg: S('<ellipse cx="100" cy="122" rx="9" ry="22" fill="#fff8d8"/>'), o: [100, 128],
        a: [{ d: 1300, k: [{ t: 0, op: 0.55 }, { t: 0.4, op: 0.9, e: 'ease-in-out' }, { t: 1, op: 0.55, e: 'ease-in-out' }] }] },
      { svg: S('<path d="M100 104C109 116 110 124 100 132C90 124 91 116 100 104Z" fill="#ff9f2e"/><path d="M100 112C105 119 105 125 100 130C95 125 95 119 100 112Z" fill="#fff1a8"/>'),
        o: [100, 132], a: [{ d: 900, k: [
          { t: 0, sx: 1, sy: 1, r: 0 }, { t: 0.2, sx: 0.94, sy: 1.1, r: 3, e: 'ease-in-out' }, { t: 0.45, sx: 1.05, sy: 0.92, r: -2, e: 'ease-in-out' },
          { t: 0.7, sx: 0.97, sy: 1.06, r: 2, e: 'ease-in-out' }, { t: 1, sx: 1, sy: 1, r: 0, e: 'ease-in-out' }] }] },
    ] },
    ...[[86, 120, 0], [116, 128, 900], [100, 110, 1800], [92, 132, 2600]].map(([x, y, delay]): Part => ({
      svg: S(`<circle cx="${x}" cy="${y}" r="2.2" fill="#fff6c8"/>`),
      op: 0, a: [{ d: 3600, delay, k: [{ t: 0, y: 0, op: 0 }, { t: 0.2, y: -12, op: 1, e: 'ease-out' }, { t: 1, y: -64, op: 0, e: 'ease-in' }] }],
    })),
  ],
};

// ---------- the night sky over the dunes, with a crescent
function crescent(cx: number, cy: number, R: number, dx: number, dy: number, r: number): string {
  // The outer circle minus a smaller one moved by (dx, dy): from one crossing point round the outside, back round the inside.
  const d = Math.hypot(dx, dy), a = (d * d + R * R - r * r) / (2 * d), hh = Math.sqrt(Math.max(0, R * R - a * a));
  const ux = dx / d, uy = dy / d, mx = cx + a * ux, my = cy + a * uy;
  const p1 = [mx - hh * uy, my + hh * ux], p2 = [mx + hh * uy, my - hh * ux];
  return `M${f(p1[0])} ${f(p1[1])}A${R} ${R} 0 1 1 ${f(p2[0])} ${f(p2[1])}A${r} ${r} 0 0 0 ${f(p1[0])} ${f(p1[1])}Z`;
}
const spark = (x: number, y: number, r: number, c = GOLD) => `<path d="M${x} ${y - r}Q${x + r * 0.16} ${y - r * 0.16} ${x + r} ${y}Q${x + r * 0.16} ${y + r * 0.16} ${x} ${y + r}Q${x - r * 0.16} ${y + r * 0.16} ${x - r} ${y}Q${x - r * 0.16} ${y - r * 0.16} ${x} ${y - r}Z" fill="${c}"/>`;
/** Sparkles are gold: pale ones vanish on the path's light sky. */
const GOLD = '#ffc93a';
const NIGHT: Living = {
  parts: [
    // a dune fading into the path, a small palm on it
    { svg: SS([soft('ntM', 100, 162, 96, 30,
      '<path d="M8 172Q50 146 98 156T194 164Q100 186 8 172Z" fill="#e7a85e"/><path d="M40 166Q86 138 132 154T182 162Q110 178 40 166Z" fill="#f2c27f"/>'
      + '<path d="M54 160Q84 146 112 152" stroke="#fbdca6" stroke-width="2.4" fill="none" stroke-linecap="round"/>', 0.55)],
      '<path d="M150 162Q151 144 156 128L159.5 128Q155 144 155.5 162Z" fill="#a8652c"/><path d="M153 162Q153 146 157 130L159.5 128Q155 144 155.5 162Z" fill="#8a4f22"/>'
      + [[200, 24, 8], [335, 24, 8], [160, 22, 10], [20, 22, 10], [250, 16, 5], [292, 16, 5]].map(([d, l, dr]) => frond([157.5, 128], d, l, dr, 4, '#3f9a45', '#7fd05a', '#6cc85a')).join('')) },
    { svg: SS([glowOf('ntG', 84, 72, 54, '#ffe9a0', 0.6, 0.35)]), o: [84, 72], a: [pulse(1.12, 4200, 0, 0.6)] },
    { o: [84, 72], a: [{ d: 6000, k: [{ t: 0, y: 0, r: 0 }, { t: 0.5, y: -5, r: -5, e: 'ease-in-out' }, { t: 1, y: 0, r: 0, e: 'ease-in-out' }] }], kids: [
      { svg: S(`<path d="${crescent(84, 72, 30, 13, -9, 25)}" fill="#f0a92e" transform="translate(2 3)"/><path d="${crescent(84, 72, 30, 13, -9, 25)}" fill="#ffd95a"/>`
        + '<path d="M62 84Q58 66 70 52" fill="none" stroke="#fff3b8" stroke-width="3.6" stroke-linecap="round" opacity=".85"/>') },
    ] },
    ...[[34, 50, 6, 0, 2400], [132, 36, 5, 700, 2000], [158, 84, 4.4, 1300, 2600], [40, 112, 4, 1900, 2200], [120, 100, 3.6, 400, 1800], [104, 20, 3.6, 1500, 2800]].map(([x, y, r, delay, d]): Part => ({
      svg: S(spark(x, y, r)), o: [x, y], a: [twinkle(d, delay, 0.35)],
    })),
    { svg: S('<path d="M120 40L152 56" stroke="url(#ss)" stroke-width="3" stroke-linecap="round"/>' + spark(152, 56, 4),
      '<linearGradient id="ss" x1="120" y1="40" x2="152" y2="56" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="#ffc93a" stop-opacity="0"/><stop offset="1" stop-color="#ffc93a"/></linearGradient>'),
      op: 0, a: [{ d: 6400, k: [{ t: 0, x: -30, y: -15, op: 0 }, { t: 0.62, x: -30, y: -15, op: 0 }, { t: 0.66, x: -14, y: -7, op: 1 }, { t: 0.8, x: 40, y: 20, op: 0, e: 'ease-in' }, { t: 1, x: 40, y: 20, op: 0 }] }] },
  ],
};

// ---------- shared pieces for the rest of the set
const tufts = (pts: number[][], c: string) => `<path d="${pts.map(([x, y]) => `M${x} ${y}l3-9 2 8 3-11 2 11 3-7 1 8Z`).join('')}" fill="${c}" stroke="${c}" stroke-width="1.4" stroke-linejoin="round"/>`;
const CLOUD = 'M-23 0a10 10 0 0 1 16-8a14 14 0 0 1 26 2a9 9 0 0 1 4 17H-21a9 9 0 0 1-2-11Z';
/** A puffy cloud with a flat shade under it. */
const cloud = (x: number, y: number, s: number, fill = '#fff', shade = '#d9e6f5', op = 1) =>
  `<g transform="translate(${x} ${y}) scale(${s})" opacity="${op}"><path d="${CLOUD}" fill="${shade}" transform="translate(0 3)"/><path d="${CLOUD}" fill="${fill}"/></g>`;
/** A flower head: six petals round a centre. */
const bloom = (cx: number, cy: number, r: number, petal: string, hi: string, core: string) =>
  [0, 1, 2, 3, 4, 5].map((i) => `<ellipse cx="${cx}" cy="${f(cy - r * 0.85)}" rx="${f(r * 0.52)}" ry="${f(r * 0.78)}" fill="${petal}" transform="rotate(${i * 60 + 30} ${cx} ${cy})"/>`).join('')
  + [0, 1, 2, 3, 4, 5].map((i) => `<ellipse cx="${cx}" cy="${f(cy - r * 0.92)}" rx="${f(r * 0.24)}" ry="${f(r * 0.42)}" fill="${hi}" opacity=".7" transform="rotate(${i * 60 + 30} ${cx} ${cy})"/>`).join('')
  + `<circle cx="${cx}" cy="${cy}" r="${f(r * 0.48)}" fill="${core}"/><circle cx="${f(cx - r * 0.15)}" cy="${f(cy - r * 0.16)}" r="${f(r * 0.16)}" fill="#fff" opacity=".6"/>`;

// ---------- the masjid on its island
const DOME: Living = {
  parts: [
    { svg: S(cloud(50, 58, 0.95)), a: [sway(7, 8200, 0, 'x')] },
    { svg: S(cloud(150, 40, 0.7)), a: [sway(-6, 9400, 1200, 'x')] },
    { svg: SS([lawn('dmL', '#a6dd7a', '#c2ea9c', tufts([[30, 162], [160, 166], [118, 170]], '#5fb944')), shadowOf('dmS', 100, 160, 62, 9, 0.24, '#2f5a1e')], ''
      // the minaret
      + '<path d="M140 156V70H154V156Z" fill="#f4ead5"/><path d="M147 156V70H154V156Z" fill="#e2d2ae"/>'
      + '<rect x="136" y="88" width="22" height="6" rx="2" fill="#2f8a7e"/><rect x="138" y="72" width="18" height="4" rx="2" fill="#2f8a7e"/>'
      + '<path d="M140 70Q147 50 154 70Z" fill="#f0b947"/><path d="M147 56Q151 62 154 70H147Z" fill="#d39a2a"/>'
      + '<path d="M144 108V100Q144 96 147 95Q150 96 150 100V108Z" fill="#2f8a7e"/>'
      // the hall and its door
      + '<path d="M56 160V108H136V160Z" fill="#f6eedb"/><path d="M110 160V108H136V160Z" fill="#e6d6b2"/>'
      + '<rect x="54" y="106" width="84" height="6" rx="2" fill="#2f8a7e"/>'
      + '<path d="M86 160V138Q86 126 96 123Q106 126 106 138V160Z" fill="#2f8a7e"/><path d="M90 160V140Q90 131 96 128Q102 131 102 140V160Z" fill="#1f6b61"/>'
      + '<path d="M64 140V128Q64 122 69 121Q74 122 74 128V140Z M118 140V128Q118 122 123 121Q128 122 128 128V140Z" fill="#2f8a7e"/>'
      // the drum and dome
      + '<rect x="66" y="98" width="60" height="10" fill="#ecdfc0"/><rect x="66" y="98" width="60" height="3" fill="#fff6e2"/>'
      + '<path d="M66 100Q63 62 96 50Q129 62 126 100Z" fill="#f0b947"/><path d="M96 50Q129 62 126 100H106Q110 70 96 50Z" fill="#d39a2a"/>'
      + '<path d="M75 88Q75 68 90 59" fill="none" stroke="#ffe39a" stroke-width="4" stroke-linecap="round" opacity=".85"/>'
      + '<path d="M96 50V36" stroke="#d39a2a" stroke-width="2.6" stroke-linecap="round"/><circle cx="96" cy="44" r="3.2" fill="#f0b947"/>'
      + `<path d="${crescent(96, 30, 6, 3, -2, 5)}" fill="#f0b947"/>`) },
    { svg: S('<circle cx="147" cy="81" r="9" fill="#fff3b0" opacity=".5"/><circle cx="147" cy="81" r="3.4" fill="#fff8d6"/>'), o: [147, 81], a: [pulse(1.35, 2400, 0, 0.55)] },
    { svg: S(spark(102, 26, 6)), o: [102, 26], a: [twinkle(2600, 400, 0.2)] },
    { svg: S(spark(70, 70, 4)), o: [70, 70], a: [twinkle(3100, 1500, 0.2)] },
    { svg: S(spark(124, 54, 3.4)), o: [124, 54], a: [twinkle(2800, 2300, 0.2)] },
  ],
};

// ---------- the sea, a little boat on it
const WAVES: Living = {
  parts: [
    { svg: SS([glowOf('svG', 150, 50, 32, '#fff2a8', 0.8, 0.4)], '<circle cx="150" cy="50" r="15" fill="#ffd84a"/><circle cx="146" cy="46" r="5" fill="#fff6c8"/>'),
      o: [150, 50], a: [pulse(1.06, 3600)] },
    { svg: S(cloud(52, 56, 0.85)), a: [sway(8, 9000, 0, 'x')] },
    // the sea, a band melting into the path at both sides and below
    { svg: SS([band('svB', 172, 198,
      '<path d="M0 138Q25 132 50 138T100 138T150 138T200 138V200H0Z" fill="#7fd3f4"/>'
      + '<path d="M0 150Q30 144 60 150T120 150T180 150T240 150V200H0Z" fill="#4fb6ea"/>'
      + '<path d="M0 166Q35 160 70 166T140 166T210 166V200H0Z" fill="#3299d8"/>'
      + '<path d="M30 141Q60 137 90 141" fill="none" stroke="#c9f1ff" stroke-width="2.4" stroke-linecap="round" opacity=".8"/>', 0.2)]) },
    ...[[36, 158, 0], [138, 162, 900], [64, 170, 1700], [112, 150, 2400], [150, 150, 600]].map(([x, y, delay]): Part => ({
      svg: S(`<path d="M${x} ${y}q6-4 12 0q6 4 12 0" fill="none" stroke="#e8fbff" stroke-width="2.4" stroke-linecap="round"/>`),
      a: [{ d: 3400, delay, k: [{ t: 0, x: 0, op: 0.9 }, { t: 0.5, x: 8, op: 0.9, e: 'ease-in-out' }, { t: 0.64, x: 10, op: 0 }, { t: 0.65, x: -8, op: 0 }, { t: 0.85, x: -4, op: 0.9, e: 'ease-out' }, { t: 1, x: 0, op: 0.9 }] }],
    })),
    ...[0, 1300].map((delay): Part => ({
      svg: S('<ellipse cx="100" cy="150" rx="30" ry="6" fill="none" stroke="#e8fbff" stroke-width="1.8"/>'), o: [100, 150], op: 0,
      a: [{ d: 2600, delay, k: [{ t: 0, s: 0.6, op: 0 }, { t: 0.15, s: 0.7, op: 0.8 }, { t: 1, s: 1.5, op: 0, e: 'ease-out' }] }],
    })),
    { o: [100, 142], a: [sway(4, 3000, 200), sway(2.2, 2400, 0, 'y')], kids: [
      { svg: S('<path d="M101 88V136" stroke="#8a5a2b" stroke-width="2.6" stroke-linecap="round"/>'
        + '<path d="M99 92L99 130L72 130Q80 112 99 92Z" fill="#fff"/><path d="M99 92L99 130L86 130Q90 112 99 92Z" fill="#e6eef5"/>'
        + '<path d="M104 100L104 130L124 130Q118 114 104 100Z" fill="#ff8a65"/>'
        + '<path d="M101 88L112 92L101 96Z" fill="#e94b5f"/>'
        + '<path d="M70 132H132L122 148H80Z" fill="#c0703a"/><path d="M70 132H132L130 136H72Z" fill="#e39a5a"/>') },
    ] },
    { svg: S('<path d="M74 150q-6 2-12 0M128 150q6 2 12 0" fill="none" stroke="#fff" stroke-width="2.2" stroke-linecap="round"/>'),
      a: [{ d: 2600, k: [{ t: 0, op: 0.9 }, { t: 0.5, op: 0.3, e: 'ease-in-out' }, { t: 1, op: 0.9, e: 'ease-in-out' }] }] },
  ],
};

// ---------- three flowers on a grassy mound
const stem = (x0: number, y0: number, x1: number, y1: number, leafL: boolean) =>
  `<path d="M${x0} ${y0}Q${x0 + (x1 - x0) * 0.2 - 4} ${(y0 + y1) / 2} ${x1} ${y1}" fill="none" stroke="#3f9a45" stroke-width="4" stroke-linecap="round"/>`
  + `<path d="M${x0 - 1} ${y0 - 14}Q${x0 + (leafL ? -18 : 18)} ${y0 - 26} ${x0 + (leafL ? -22 : 22)} ${y0 - 14}Q${x0 + (leafL ? -10 : 10)} ${y0 - 8} ${x0 - 1} ${y0 - 14}Z" fill="#5cbf52"/>`;
const FLOWER: Living = {
  parts: [
    { svg: SS([lawn('flL', '#9edb6d', '#bfe896', tufts([[34, 160], [150, 166], [92, 170], [166, 152]], '#5fb944')
      + '<ellipse cx="62" cy="166" rx="7" ry="4" fill="#c9c2b4"/><ellipse cx="61" cy="164.5" rx="5" ry="2.4" fill="#e7e1d4"/>')]) },
    { o: [70, 156], a: [sway(5, 3600, 300)], kids: [
      { svg: S(stem(70, 156, 64, 108, true)) },
      { svg: S(bloom(64, 104, 13, '#ffb347', '#ffe0a8', '#fff1a8')), o: [64, 104], a: [pulse(1.07, 2600, 900)] },
    ] },
    { o: [134, 158], a: [sway(-5, 3900, 1100)], kids: [
      { svg: S(stem(134, 158, 140, 114, false)) },
      { svg: S(bloom(140, 110, 13, '#b48cff', '#e2d4ff', '#ffe08a')), o: [140, 110], a: [pulse(1.07, 2900, 300)] },
    ] },
    { o: [100, 160], a: [sway(3.6, 4300, 0)], kids: [
      { svg: S(stem(100, 160, 100, 84, false) + `<path d="M99 138Q80 130 76 116Q92 118 99 130Z" fill="#4fb04a"/>`) },
      { svg: S(bloom(100, 78, 18, '#ff6f9f', '#ffc2d6', '#ffd36a')), o: [100, 78], a: [pulse(1.08, 2400, 600), spin(0, 1)] },
    ] },
    mote(96, 74, 2, '#fff6c8', 3400, 600, 44, 8),
    mote(66, 100, 1.8, '#fff6c8', 3800, 1900, 40, -6),
    mote(140, 106, 1.8, '#fff6c8', 3600, 2800, 40, 6),
    { svg: S(spark(126, 74, 4.4)), o: [126, 74], a: [twinkle(2700, 900, 0.2)] },
    { svg: S(spark(48, 82, 3.6)), o: [48, 82], a: [twinkle(3200, 2000, 0.2)] },
  ],
};

// ---------- a rain cloud over a green hill
const RAIN: Living = {
  parts: [
    // a rainbow behind the cloud, coming and going
    { svg: SS([soft('rnR', 100, 118, 74, 78, ['#ff8a8a', '#ffc06a', '#ffe27a', '#8fd67a', '#7cc0f0'].map((c, i) => {
      const r = 64 - i * 6;
      return `<path d="M${100 - r} 160A${r} ${r} 0 0 1 ${100 + r} 160" fill="none" stroke="${c}" stroke-width="6"/>`;
    }).join(''), 0.45)]), a: [{ d: 7000, k: [{ t: 0, op: 0.55 }, { t: 0.5, op: 0.95, e: 'ease-in-out' }, { t: 1, op: 0.55, e: 'ease-in-out' }] }], op: 0.55 },
    { svg: SS([lawn('rnL', '#8fd16a', '#b6e690', '<ellipse cx="120" cy="166" rx="24" ry="6" fill="#6fb2ee"/><ellipse cx="116" cy="164.5" rx="12" ry="2.2" fill="#bfe2ff"/>'
      + tufts([[40, 160], [152, 158], [72, 168]], '#4c9a3a'), 160)],
      stem(54, 162, 52, 142, true) + bloom(52, 138, 6, '#ff8fb3', '#ffd0e0', '#ffd36a') + stem(162, 160, 164, 140, false) + bloom(164, 136, 5.6, '#ffd36a', '#fff1b8', '#ff9f43')) },
    ...[[120, 166, 0], [104, 168, 1100], [134, 166, 600]].map(([x, y, delay]): Part => ({
      svg: S(`<ellipse cx="${x}" cy="${y}" rx="9" ry="2.6" fill="none" stroke="#e8f5ff" stroke-width="1.6"/>`), o: [x, y], op: 0,
      a: [{ d: 1700, delay, k: [{ t: 0, s: 0.3, op: 0.9 }, { t: 1, s: 1.5, op: 0, e: 'ease-out' }] }],
    })),
    ...[[66, 96, 0, 980], [84, 104, 420, 1040], [102, 98, 760, 920], [120, 106, 220, 1080], [138, 96, 560, 1000], [76, 118, 880, 960], [128, 122, 140, 1020], [110, 114, 640, 940]]
      .map(([x, y, delay, d]): Part => ({
        svg: S(`<path d="M${x} ${y}l-3 9" stroke="#4a9ce6" stroke-width="3.4" stroke-linecap="round"/>`),
        a: [{ d, delay, k: [{ t: 0, x: 0, y: 0, op: 1 }, { t: 0.86, x: -6, y: 44, op: 1 }, { t: 0.9, x: -7, y: 48, op: 0 }, { t: 0.91, x: 0, y: 0, op: 0 }, { t: 1, x: 0, y: 0, op: 1 }] }],
      })),
    { a: [sway(4, 7000, 0, 'x')], kids: [
      { svg: S(cloud(104, 74, 1.9, '#eef3fa', '#b3c6df') + cloud(70, 82, 1, '#e2eaf5', '#b3c6df')), a: [sway(2, 3200, 0, 'y')] },
    ] },
  ],
};

// ---------- an oil lamp, its flame flickering
const OIL: Living = {
  parts: [
    { svg: S('<circle cx="146" cy="98" r="56" fill="url(#olG)"/>', '<radialGradient id="olG"><stop offset="0" stop-color="#ffd76a" stop-opacity=".7"/><stop offset=".5" stop-color="#ffc94a" stop-opacity=".25"/><stop offset="1" stop-color="#ffc94a" stop-opacity="0"/></radialGradient>'),
      o: [146, 98], a: [pulse(1.1, 2100, 0, 0.75)] },
    { svg: S('<ellipse cx="96" cy="168" rx="62" ry="10" fill="#7a4b16" opacity=".14"/>'
      // a small brass plate, the lamp's body, spout, handle and lid
      + '<ellipse cx="94" cy="160" rx="50" ry="10" fill="#b5781e"/><ellipse cx="94" cy="157" rx="50" ry="10" fill="#f0b947"/><ellipse cx="94" cy="156" rx="38" ry="6" fill="#ffd56b" opacity=".6"/>'
      + '<path d="M38 114Q20 116 22 132Q24 146 44 140" fill="none" stroke="#c98a24" stroke-width="7" stroke-linecap="round"/>'
      + '<path d="M118 120Q138 116 148 108Q156 104 158 110Q154 116 140 128Q130 136 118 138Z" fill="#e3a63a"/>'
      + '<path d="M150 110Q154 112 140 126L132 130Q146 118 150 110Z" fill="#c98a24"/>'
      + '<path d="M40 128Q40 104 84 100Q128 104 128 128Q128 150 84 152Q40 150 40 128Z" fill="#f0b947"/>'
      + '<path d="M84 100Q128 104 128 128Q128 150 84 152Q110 140 110 126Q110 108 84 100Z" fill="#cf9028"/>'
      + '<path d="M52 122Q58 108 78 106" fill="none" stroke="#ffe39a" stroke-width="4.5" stroke-linecap="round" opacity=".9"/>'
      + '<path d="M44 132Q84 142 126 132" fill="none" stroke="#b5781e" stroke-width="2.6" stroke-linecap="round"/>'
      + star8(84, 128, 7, '#fff3c4', 0.7)
      + '<path d="M70 102Q70 88 84 86Q98 88 98 102Z" fill="#e3a63a"/><path d="M84 86Q98 88 98 102H88Q90 92 84 86Z" fill="#c98a24"/>'
      + '<circle cx="84" cy="82" r="4.6" fill="#f0b947"/><circle cx="82.6" cy="80.6" r="1.5" fill="#fff3c4"/>'
      + '<path d="M70 148Q84 152 98 148L102 158H66Z" fill="#cf9028"/>') },
    { svg: S('<ellipse cx="156" cy="94" rx="8" ry="16" fill="#fff8d8"/>'), o: [156, 104], a: [{ d: 1300, k: [{ t: 0, op: 0.55 }, { t: 0.4, op: 0.9, e: 'ease-in-out' }, { t: 1, op: 0.55, e: 'ease-in-out' }] }] },
    { svg: S('<path d="M156 78C165 90 166 98 156 106C146 98 147 90 156 78Z" fill="#ff9f2e"/><path d="M156 86C161 93 161 99 156 104C151 99 151 93 156 86Z" fill="#fff1a8"/>'),
      o: [156, 106], a: [{ d: 850, k: [
        { t: 0, sx: 1, sy: 1, r: 0 }, { t: 0.22, sx: 0.92, sy: 1.12, r: 4, e: 'ease-in-out' }, { t: 0.5, sx: 1.06, sy: 0.9, r: -3, e: 'ease-in-out' },
        { t: 0.75, sx: 0.96, sy: 1.08, r: 2, e: 'ease-in-out' }, { t: 1, sx: 1, sy: 1, r: 0, e: 'ease-in-out' }] }] },
    mote(156, 76, 2.2, '#fff6c8', 3000, 0, 50, -6),
    mote(152, 80, 1.8, '#fff6c8', 3400, 1300, 46, 8),
    mote(160, 78, 1.6, '#fff6c8', 3200, 2300, 52, 2),
  ],
};

// ---------- dawn over the hills
const DAWN: Living = {
  parts: [
    { svg: SS([glowOf('dwG', 100, 114, 90, '#ffb07a', 0.6, 0.25)]), o: [100, 114], a: [pulse(1.06, 5000, 0, 0.75)] },
    { svg: S(Array.from({ length: 12 }, (_, i) => `<path d="M100 118L94 64H106Z" fill="#ffd27a" opacity=".45" transform="rotate(${i * 30} 100 118)"/>`).join('')),
      o: [100, 118], a: [spin(30, 9000)] },
    { svg: SS([glowOf('dwS', 100, 118, 44, '#ffe9a0', 0.8, 0.5)], '<circle cx="100" cy="118" r="26" fill="#ffd04a"/><circle cx="100" cy="118" r="20" fill="#ffe680"/><circle cx="93" cy="111" r="6" fill="#fff6c8"/>'),
      o: [100, 118], a: [{ d: 7000, k: [{ t: 0, y: 0, s: 1 }, { t: 0.5, y: -7, s: 1.05, e: 'ease-in-out' }, { t: 1, y: 0, s: 1, e: 'ease-in-out' }] }] },
    { svg: S(cloud(50, 62, 0.85, '#ffd0d8', '#f3a9bd')), a: [sway(7, 8600, 0, 'x')] },
    { svg: S(cloud(154, 80, 0.6, '#ffd8c8', '#f4b39e')), a: [sway(-6, 7800, 900, 'x')] },
    // rose hills in the first light, melting into the path at both sides and below
    { svg: SS([band('dwB', 172, 198,
      '<path d="M0 146Q50 124 100 140T200 134V200H0Z" fill="#f7b49c"/>'
      + '<path d="M122 148V134H142V148Z M124 134Q124 122 132 118Q140 122 140 134Z M145 148V112H149V148Z M144 116H150L147 108Z" fill="#e3898a"/><path d="M132 118V112" stroke="#e3898a" stroke-width="1.6"/>'
      + '<path d="M0 160Q60 140 120 158T200 152V200H0Z" fill="#ef9a93"/><path d="M0 176Q70 162 140 176T200 172V200H0Z" fill="#dc7d86"/>', 0.2)]) },
    { svg: S(spark(44, 40, 4)), o: [44, 40], a: [twinkle(2600, 0, 0.15)] },
    { svg: S(spark(156, 34, 3.4)), o: [156, 34], a: [twinkle(3000, 1300, 0.15)] },
  ],
};

// ---------- snowy mountains with clouds passing
const PEAKS: Living = {
  parts: [
    { svg: SS([glowOf('pkS', 48, 46, 28, '#fff2b0', 0.85, 0.4)], '<circle cx="48" cy="46" r="12" fill="#ffd84a"/><circle cx="45" cy="43" r="4" fill="#fff6c8"/>'),
      o: [48, 46], a: [pulse(1.08, 3800)] },
    { svg: S(cloud(152, 52, 0.75)), a: [sway(-8, 9600, 0, 'x')] },
    // the mountains melt into the grass at their foot, the grass into the path
    { svg: SS([fadeDown('pkF', 132, 160,
      '<path d="M18 160L58 84L84 116L100 98L140 160Z" fill="#a9bddb"/><path d="M58 84L84 116L74 116Q66 98 58 84Z" fill="#93a8ca"/>'
      + '<path d="M60 166L112 52L168 166Z" fill="#6c86b6"/><path d="M112 52L168 166H128Q124 104 112 52Z" fill="#536c9c"/>'
      + '<path d="M112 52L98 82L106 78L112 86L118 78L127 84Z" fill="#fff"/><path d="M112 52L127 84L118 78Q116 64 112 52Z" fill="#dce8f7"/>'
      + '<path d="M58 84L50 98L56 95L60 100L65 94Z" fill="#fff"/>'),
      lawn('pkL', '#8fd16a', '#b6e690', tufts([[36, 162], [146, 160], [92, 170]], '#4c9a3a'), 158, 86, 18)]) },
    { svg: S(spark(110, 64, 4.4)), o: [110, 64], a: [twinkle(2400, 300, 0.15)] },
    { svg: S(spark(58, 92, 3.4)), o: [58, 92], a: [twinkle(2900, 1500, 0.15)] },
    { svg: SS([glowOf('pkMist', 100, 132, 54, '#ffffff', 0.7, 0.2)]), o: [100, 132], a: [sway(10, 7400, 0, 'x')] },
    { svg: S(cloud(64, 116, 0.9)), a: [sway(10, 8200, 600, 'x')] },
  ],
};

// ---------- the desert at midday
const DUNES: Living = {
  parts: [
    { svg: SS([glowOf('dnG', 140, 52, 36, '#fff2a8', 0.85, 0.4)], '<circle cx="140" cy="52" r="17" fill="#ffd84a"/><circle cx="136" cy="48" r="5" fill="#fffbe0"/>'),
      o: [140, 52], a: [pulse(1.08, 2800)] },
    { svg: S(cloud(56, 54, 0.62)), a: [sway(6, 9800, 0, 'x')] },
    // two dunes, melting into the path at both sides and below
    { svg: SS([band('dnB', 170, 198,
      '<path d="M-10 176Q40 124 92 118Q140 116 210 172V200H-10Z" fill="#f4c37c"/><path d="M92 118Q140 116 210 172V200H150Q142 140 92 118Z" fill="#e5a95e"/>'
      + '<path d="M30 152Q56 126 92 118" fill="none" stroke="#ffe2ad" stroke-width="2.6" stroke-linecap="round"/>'
      + '<path d="M-6 180Q50 144 112 152T206 178V200H-6Z" fill="#e8a258"/><path d="M40 160Q80 146 112 152" fill="none" stroke="#f7c98a" stroke-width="2.4" stroke-linecap="round"/>'
      + '<ellipse cx="150" cy="150" rx="10" ry="7" fill="#6aa84f"/><ellipse cx="160" cy="153" rx="7" ry="5" fill="#5a9a42"/><ellipse cx="147" cy="147" rx="4" ry="2.4" fill="#8fcb6a"/>'
      + '<ellipse cx="54" cy="170" rx="9" ry="4" fill="#a8652c"/><ellipse cx="53" cy="168.5" rx="6" ry="2" fill="#c98446"/>', 0.18)]) },
    ...[[40, 150, 0], [96, 164, 1500], [124, 138, 2600]].map(([x, y, delay]): Part => ({
      svg: S(`<path d="M${x} ${y}q12-4 24 0" fill="none" stroke="#fff2d8" stroke-width="2.4" stroke-linecap="round"/>`), op: 0,
      a: [{ d: 3600, delay, k: [{ t: 0, x: -10, op: 0 }, { t: 0.3, x: 4, op: 0.9 }, { t: 1, x: 34, op: 0, e: 'ease-in' }] }],
    })),
  ],
};

// ---------- the sun, its rays turning
const SUN: Living = {
  parts: [
    { svg: S('<circle cx="100" cy="94" r="80" fill="url(#snG)"/>', '<radialGradient id="snG"><stop offset=".3" stop-color="#ffe27a" stop-opacity=".55"/><stop offset="1" stop-color="#ffe27a" stop-opacity="0"/></radialGradient>'),
      o: [100, 94], a: [pulse(1.08, 3000, 0, 0.7)] },
    { svg: S(Array.from({ length: 12 }, (_, i) => `<path d="M100 22Q106 34 104 46H96Q94 34 100 22Z" fill="#ffb627" transform="rotate(${i * 30} 100 94)"/>`).join('')),
      o: [100, 94], a: [spin(30, 6000)] },
    { svg: S(Array.from({ length: 12 }, (_, i) => `<path d="M100 36Q104 44 103 52H97Q96 44 100 36Z" fill="#ffd34a" transform="rotate(${i * 30 + 15} 100 94)"/>`).join('')),
      o: [100, 94], a: [spin(-30, 9000)] },
    { svg: S('<circle cx="100" cy="98" r="38" fill="#f5a623"/><circle cx="100" cy="94" r="38" fill="#ffcf3a"/><circle cx="100" cy="94" r="29" fill="#ffdd55"/>'
      + '<path d="M78 82Q84 68 100 64" fill="none" stroke="#fff3b8" stroke-width="5" stroke-linecap="round"/>'),
      o: [100, 94], a: [pulse(1.04, 2400)] },
    { svg: S(cloud(140, 140, 1.05)), a: [sway(-8, 7600, 0, 'x')] },
    { svg: S(cloud(52, 50, 0.7)), a: [sway(7, 8800, 900, 'x')] },
  ],
};

// ---------- an arch onto the night, a lamp swinging in it
// The arch stands in a garden: open, the path seen through it.
const archRing = (o: string, i: string) => `<path d="${o}${i}" fill-rule="evenodd"/>`;
const ARCH: Living = {
  parts: [
    { svg: SS([lawn('arL', '#a6dd7a', '#c2ea9c', tufts([[24, 170], [168, 168]], '#5fb944'), 170, 80, 16), shadowOf('arS', 100, 172, 70, 7, 0.24, '#2f5a1e')],
      archRing('M34 174V88Q34 38 100 16Q166 38 166 88V174H142V94Q142 62 100 46Q58 62 58 94V174Z', '').replace('<path', '<path fill="#d9a441"')
      + '<path d="M38 172V88Q38 42 100 21Q162 42 162 88V172H146V93Q146 58 100 42Q54 58 54 93V172Z" fill="#f6ead0"/>'
      + '<path d="M54 172V93Q54 58 100 42Q146 58 146 93V172H142V94Q142 62 100 46Q58 62 58 94V172Z" fill="#2f8a7e"/>'
      + Array.from({ length: 9 }, (_, i) => `<circle cx="${f(100 + 52 * Math.cos(Math.PI * (0.16 + i * 0.085)))}" cy="${f(96 - 52 * Math.sin(Math.PI * (0.16 + i * 0.085)))}" r="2" fill="#d9a441"/>`).join('')
      + '<path d="M38 172V100H54V172Z" fill="#000" opacity=".06"/>'
      + '<rect x="30" y="168" width="32" height="8" rx="3" fill="#c98a24"/><rect x="138" y="168" width="32" height="8" rx="3" fill="#c98a24"/>'
      + '<path d="M100 16V6" stroke="#d39a2a" stroke-width="2.4" stroke-linecap="round"/>' + `<path d="${crescent(100, 2, 5, 2.6, -1.6, 4.2)}" fill="#f0b947"/>`
      // a climbing rose on the left pillar
      + '<path d="M40 168Q30 140 42 118Q52 98 44 80" fill="none" stroke="#3f9a45" stroke-width="2.6" stroke-linecap="round"/>'
      + [[36, 150], [44, 124], [40, 100], [46, 84]].map(([x, y], i) => `<ellipse cx="${x + (i % 2 ? 5 : -5)}" cy="${y}" rx="5" ry="2.6" fill="#5cbf52" transform="rotate(${i % 2 ? -30 : 30} ${x} ${y})"/>`).join('')
      + bloom(38, 138, 4.6, '#ff6f9f', '#ffc2d6', '#ffd36a') + bloom(46, 108, 4, '#ff8fb3', '#ffd0e0', '#ffd36a')) },
    ...[[30, 60, 300], [172, 70, 1400], [158, 132, 2200]].map(([x, y, delay]): Part => ({ svg: S(spark(x, y, 4)), o: [x, y], a: [twinkle(2400, delay, 0.15)] })),
    { o: [100, 46], a: [sway(5, 3200)], kids: [
      { svg: S('<path d="M100 46V78" stroke="#d9a441" stroke-width="2" stroke-dasharray="3 2"/>'
        + '<path d="M90 80H110L106 86H94Z" fill="#f0b947"/><path d="M92 86Q86 100 94 112H106Q114 100 108 86Z" fill="#ffcf5a"/>'
        + '<path d="M100 86Q114 100 106 112H100Z" fill="#e9a93a"/><circle cx="100" cy="99" r="5" fill="#fff6c8"/>'
        + '<path d="M94 112H106L102 118H98Z" fill="#d39a2a"/>') },
      { svg: SS([glowOf('arG', 100, 99, 22, '#fff2a8', 0.7, 0.2)]), o: [100, 99], a: [pulse(1.25, 1800, 0, 0.5)] },
    ] },
  ],
};

// ---------- a turning rosette of tiles
// A tiled fountain in a courtyard (the "ornament": zellige stars on its basin).
const ORNAMENT: Living = {
  parts: [
    { svg: SS([lawn('orL', '#e9dcc0', '#f6eedb', tufts([[22, 166], [170, 164]], '#5fb944'), 164, 86, 20), shadowOf('orS', 100, 168, 70, 8, 0.22)],
      // the lower basin: teal tiles with gold stars, a cream rim, water inside
      '<path d="M38 142V156Q38 174 100 176Q162 174 162 156V142Z" fill="#1f7a70"/><path d="M38 142V156Q38 174 100 176Q118 176 130 174V142Z" fill="#2f8a7e"/>'
      + [56, 78, 100, 122, 144].map((x) => star8(x, 158, 6, '#f0c564')).join('')
      + '<ellipse cx="100" cy="142" rx="62" ry="13" fill="#f6ead0"/><ellipse cx="100" cy="142" rx="54" ry="9" fill="#3fb1e0"/><ellipse cx="92" cy="140" rx="30" ry="4" fill="#a6e6fb" opacity=".8"/>'
      // the pedestal, the upper bowl and the spout
      + '<path d="M92 142V110H108V142Z" fill="#f6ead0"/><path d="M101 142V110H108V142Z" fill="#e2d2ae"/>'
      + '<path d="M72 106Q76 122 100 122Q124 122 128 106Z" fill="#2f8a7e"/><ellipse cx="100" cy="106" rx="28" ry="6" fill="#f6ead0"/><ellipse cx="100" cy="106" rx="22" ry="4" fill="#3fb1e0"/>'
      + '<path d="M94 106V98Q100 92 106 98V106Z" fill="#f0b947"/>') },
    // the jet rising and falling back into the bowl
    { svg: S('<path d="M100 96V64" stroke="#8fdcff" stroke-width="5" stroke-linecap="round"/><path d="M100 96V70" stroke="#e8fbff" stroke-width="2" stroke-linecap="round"/>'),
      o: [100, 96], a: [{ d: 1600, k: [{ t: 0, sy: 1 }, { t: 0.5, sy: 0.82, e: 'ease-in-out' }, { t: 1, sy: 1, e: 'ease-in-out' }] }] },
    { svg: S('<path d="M100 66Q82 70 76 104M100 66Q118 70 124 104" fill="none" stroke="#8fdcff" stroke-width="3" stroke-linecap="round" opacity=".9"/>'),
      o: [100, 66], a: [{ d: 1600, k: [{ t: 0, sy: 1, op: 0.9 }, { t: 0.5, sy: 0.9, op: 0.6, e: 'ease-in-out' }, { t: 1, sy: 1, op: 0.9, e: 'ease-in-out' }] }] },
    // water spilling from the bowl's lip into the basin
    ...[[76, 124, 0], [124, 124, 500], [88, 124, 900], [112, 124, 1300]].map(([x, y, delay]): Part => ({
      svg: S(`<circle cx="${x}" cy="${y}" r="2.2" fill="#8fdcff"/>`), op: 0,
      a: [{ d: 1100, delay, k: [{ t: 0, y: 0, op: 0 }, { t: 0.15, y: 2, op: 1 }, { t: 0.85, y: 16, op: 1, e: 'ease-in' }, { t: 1, y: 18, op: 0 }] }],
    })),
    ...[[78, 142, 0], [122, 142, 700], [100, 146, 1400]].map(([x, y, delay]): Part => ({
      svg: S(`<ellipse cx="${x}" cy="${y}" rx="8" ry="2.4" fill="none" stroke="#e8fbff" stroke-width="1.5"/>`), o: [x, y], op: 0,
      a: [{ d: 2000, delay, k: [{ t: 0, s: 0.4, op: 0.9 }, { t: 1, s: 1.6, op: 0, e: 'ease-out' }] }],
    })),
    { svg: S(spark(150, 52, 5)), o: [150, 52], a: [twinkle(2500, 200, 0.15)] },
    { svg: S(spark(50, 80, 4)), o: [50, 80], a: [twinkle(2900, 1400, 0.15)] },
  ],
};

// ---------- an eight-pointed star with sparkles circling it
const STAR: Living = {
  parts: [
    { svg: S('<ellipse cx="100" cy="176" rx="38" ry="7" fill="#5a3b1a" opacity=".14"/>'), o: [100, 176],
      a: [{ d: 3200, k: [{ t: 0, s: 1 }, { t: 0.5, s: 0.82, e: 'ease-in-out' }, { t: 1, s: 1, e: 'ease-in-out' }] }] },
    { svg: S('<circle cx="100" cy="92" r="70" fill="url(#stG)"/>', '<radialGradient id="stG"><stop offset=".3" stop-color="#ffe27a" stop-opacity=".5"/><stop offset="1" stop-color="#ffe27a" stop-opacity="0"/></radialGradient>'),
      o: [100, 92], a: [pulse(1.1, 3200, 0, 0.7)] },
    { o: [100, 92], a: [{ d: 3200, k: [{ t: 0, y: 0, r: 0 }, { t: 0.5, y: -8, r: 4, e: 'ease-in-out' }, { t: 1, y: 0, r: 0, e: 'ease-in-out' }] }], kids: [
      { svg: S([0, 45].map((r) => `<rect x="62" y="58" width="76" height="76" rx="4" fill="#d39a2a" transform="translate(0 5) rotate(${r} 100 96)"/>`).join('')
        + [0, 45].map((r) => `<rect x="62" y="58" width="76" height="76" rx="4" fill="#f0b947" transform="rotate(${r} 100 96)"/>`).join('')
        + [0, 45].map((r) => `<rect x="76" y="72" width="48" height="48" rx="3" fill="#ffd56b" transform="rotate(${r} 100 96)"/>`).join('')
        + '<circle cx="100" cy="96" r="14" fill="#fff3c4"/><path d="M76 76Q84 66 98 64" fill="none" stroke="#fff6d8" stroke-width="5" stroke-linecap="round" opacity=".9"/>') },
    ] },
    { o: [100, 92], a: [spin(360, 12000)], kids: [
      { svg: S(spark(100, 18, 6)), o: [100, 18], a: [twinkle(1800, 0, 0.3)] },
      { svg: S(spark(164, 120, 4.6)), o: [164, 120], a: [twinkle(2100, 600, 0.3)] },
      { svg: S(spark(36, 120, 5.2)), o: [36, 120], a: [twinkle(2000, 1200, 0.3)] },
    ] },
  ],
};

export const LIVING: Record<string, Living> = {
  palm: PALM, lantern: LANTERN, night: NIGHT, dome: DOME, waves: WAVES, flower: FLOWER, rain: RAIN, lamp: OIL, dawn: DAWN,
  peaks: PEAKS, dunes: DUNES, sun: SUN, arch: ARCH, ornament: ORNAMENT, star: STAR,
};

let uids = 0;
/** A picture's parts as HTML layers. `live` starts its loops; otherwise it shows the first frame, still. */
export function livingEl(id: string, live = false): HTMLElement {
  const pic = LIVING[id], uid = ++uids;
  const root = h('span', { class: 'lpv', 'aria-hidden': 'true', 'data-lv': id });
  const loops: [HTMLElement, Loop][] = [];
  const add = (into: HTMLElement, p: Part, box: [number, number, number] | null) => {
    const el = h('span', { class: 'lpv-p' });
    if (box) { // a child of a round window: its own 200-box, set back by the window's place
      const [cx, cy, r] = box, k = 100 / (2 * r);
      el.style.cssText = `right:auto;bottom:auto;width:${200 * k}%;height:${200 * k}%;left:${-(cx - r) * k}%;top:${-(cy - r) * k}%`;
    }
    // Gradient ids made unique to this picture, so a second copy on the page never borrows the first one's.
    if (p.svg) el.innerHTML = p.svg.replace(/id="(\w+)"/g, `id="$1-${uid}"`).replace(/url\(#(\w+)\)/g, `url(#$1-${uid})`);
    if (p.op !== undefined) el.style.opacity = String(p.op);
    if (p.o) el.style.transformOrigin = `${p.o[0] / 2}% ${p.o[1] / 2}%`;
    for (const a of p.a ?? []) loops.push([el, a]);
    into.append(el);
    if (p.round) {
      const [cx, cy, r] = p.round;
      const win = h('span', { class: 'lpv-win', style: `left:${(cx - r) / 2}%;top:${(cy - r) / 2}%;width:${r}%;height:${r}%` });
      el.append(win);
      for (const c of p.kids ?? []) add(win, c, p.round);
    } else for (const c of p.kids ?? []) add(el, c, null);
  };
  for (const p of pic.parts) add(root, p, null);
  (root as HTMLElement & { lvLoops?: typeof loops }).lvLoops = loops;
  if (live) wake(root);
  return root;
}

const frame = (q: Key): Keyframe => {
  const o: Keyframe = { offset: q.t };
  if (q.r !== undefined) o.rotate = `${q.r}deg`;
  if (q.s !== undefined || q.sx !== undefined || q.sy !== undefined) o.scale = `${q.sx ?? q.s ?? 1} ${q.sy ?? q.s ?? 1}`;
  if (q.x !== undefined || q.y !== undefined) o.translate = `${(q.x ?? 0) / 2}% ${(q.y ?? 0) / 2}%`;
  if (q.op !== undefined) o.opacity = q.op;
  if (q.e) o.easing = q.e;
  return o;
};
type Lv = HTMLElement & { lvLoops?: [HTMLElement, Loop][]; lvAnims?: Animation[] };
/** Starts a picture's loops (a picture just unlocked comes alive), or plays them on where they were paused. */
export function wake(root: HTMLElement) {
  const r = root as Lv;
  root.classList.add('alive');
  if (r.lvAnims) { for (const a of r.lvAnims) a.play(); return; }
  r.lvAnims = (r.lvLoops ?? []).map(([el, a]) => {
    // One animation holds a minute of its loop, repeated: the browser wakes the page at every iteration's end even for a
    // loop the compositor runs, so short loops on one picture meant a style + layer update several times a second.
    const n = Math.max(1, Math.round(LONG / a.d)), keys: Keyframe[] = [];
    for (let i = 0; i < n; i++) for (const q of a.k) keys.push({ ...frame(q), offset: (i + q.t) / n });
    return el.animate(keys, { duration: a.d * n, delay: a.delay ?? 0, iterations: Infinity });
  });
}
const LONG = 60000;
/** Pauses a picture's loops where they are (off screen). */
export function sleep(root: HTMLElement) {
  for (const a of (root as Lv).lvAnims ?? []) a.pause();
}
let io: IntersectionObserver | null = null;
const seen = new Set<HTMLElement>();
/** Too slow a phone for the loops: old-phone mode, or the page's own characters had to step down. */
const still = () => document.documentElement.classList.contains('lite') || pageSlow();
/** Whether the page keeps pictures still (the phone's own player still plays them: livingNative.ts). */
export const livingStill = still;
/** A picture on the path: alive only while mostly on screen; still with reduced motion and on slow phones. Each loop
 * the compositor runs still costs the page a little on every frame it draws (its characters draw every frame), so
 * pictures off screen or half out rest where they are. */
export function watchLiving(root: HTMLElement) {
  if (typeof IntersectionObserver === 'undefined' || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  // In the app the phone plays them (60 fps on every phone, slow ones too); the page's copy stays still meanwhile.
  if (remoteFolkOk()) {
    const web = () => { if (!still()) webWatch(root); };
    void import('../native/livingNative').then((m) => { if (!m.watchNative(root, web)) web(); }).catch(web);
    return;
  }
  if (!still()) webWatch(root);
}
function webWatch(root: HTMLElement) {
  if (!io) {
    io = new IntersectionObserver((es) => {
      for (const e of es) {
        const el = e.target as HTMLElement;
        if (!el.isConnected) { io!.unobserve(el); seen.delete(el); sleep(el); continue; }
        if (e.isIntersecting && e.intersectionRatio >= 0.4) wake(el); else sleep(el);
      }
    }, { threshold: [0, 0.4] });
    // The page found the phone slow after all: every picture rests where it is.
    addEventListener('stage-dpr', () => {
      if (!still()) return;
      for (const el of seen) { io!.unobserve(el); sleep(el); }
      seen.clear();
    });
  }
  seen.add(root);
  io.observe(root);
}