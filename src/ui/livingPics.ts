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
    { svg: S(
      // the island: a sandy top over a darker side, a pool, a few tufts of grass, the palm's shadow
      '<path d="M18 156A82 22 0 0 0 182 156V168A82 22 0 0 1 18 168Z" fill="#c78636"/>'
      + '<ellipse cx="100" cy="156" rx="82" ry="22" fill="#f3cd82"/><ellipse cx="94" cy="152" rx="60" ry="12" fill="#f9dda3" opacity=".7"/>'
      + '<ellipse cx="86" cy="160" rx="24" ry="5" fill="#7a4b16" opacity=".16"/>'
      + '<ellipse cx="134" cy="163" rx="29" ry="9.5" fill="#2387b3"/><ellipse cx="134" cy="161.5" rx="27" ry="8" fill="#3fbde6"/>'
      + '<ellipse cx="128" cy="159.5" rx="13" ry="2.6" fill="#a7e9fa"/>'
      + '<path d="M58 160l3-9 2 8 3-11 2 11 3-7 1 8Z M110 150l2-7 2 6 3-9 1 9 2-5 1 6Z M160 160l2-6 2 5 2-8 2 8 2-4 1 5Z" fill="#5fb944" stroke="#5fb944" stroke-width="1.4" stroke-linejoin="round"/>'
      + '<path d="M60 160l2-5 2 4 2-6 2 6Z" fill="#7fd05a"/>') },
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
const spark = (x: number, y: number, r: number) => `<path d="M${x} ${y - r}Q${x + r * 0.16} ${y - r * 0.16} ${x + r} ${y}Q${x + r * 0.16} ${y + r * 0.16} ${x} ${y + r}Q${x - r * 0.16} ${y + r * 0.16} ${x - r} ${y}Q${x - r * 0.16} ${y - r * 0.16} ${x} ${y - r}Z" fill="#fff8d6"/>`;
const NIGHT: Living = {
  parts: [
    { svg: S('<circle cx="100" cy="106" r="80" fill="#1a2156"/><circle cx="100" cy="98" r="80" fill="url(#sky)"/>',
      '<linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#232f7a"/><stop offset="1" stop-color="#5068c8"/></linearGradient>') },
    { round: [100, 98, 80], kids: [
      { svg: S('<circle cx="122" cy="66" r="50" fill="url(#mg)"/>', '<radialGradient id="mg"><stop offset=".45" stop-color="#fff2b8" stop-opacity=".42"/><stop offset="1" stop-color="#fff2b8" stop-opacity="0"/></radialGradient>'), o: [122, 66],
        a: [{ d: 4200, k: [{ t: 0, s: 1, op: 1 }, { t: 0.5, s: 1.12, op: 0.6, e: 'ease-in-out' }, { t: 1, s: 1, op: 1, e: 'ease-in-out' }] }] },
      { svg: S(`<path d="${crescent(122, 66, 26, 11, -8, 22)}" fill="#ffe27a"/><path d="${crescent(122, 66, 26, 11, -8, 22)}" fill="#f5c84a" transform="translate(3 3) scale(.97)" transform-origin="122 66" opacity=".5"/>`) },
      ...[[52, 52, 6, 0, 2400], [76, 34, 4, 700, 2000], [150, 112, 5, 1300, 2600], [44, 96, 4, 1900, 2200], [160, 64, 3.5, 400, 1800], [86, 80, 3, 1500, 2800]].map(([x, y, r, delay, d]): Part => ({
        svg: S(spark(x, y, r)), o: [x, y],
        a: [{ d, delay, k: [{ t: 0, s: 1, op: 1 }, { t: 0.5, s: 0.45, op: 0.45, e: 'ease-in-out' }, { t: 1, s: 1, op: 1, e: 'ease-in-out' }] }],
      })),
      { svg: S('<path d="M30 60L58 74" stroke="url(#ss)" stroke-width="3" stroke-linecap="round"/><circle cx="58" cy="74" r="2.6" fill="#fff"/>',
        '<linearGradient id="ss" x1="30" y1="60" x2="58" y2="74" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#fff"/></linearGradient>'),
        op: 0, a: [{ d: 6400, k: [{ t: 0, x: -30, y: -15, op: 0 }, { t: 0.62, x: -30, y: -15, op: 0 }, { t: 0.66, x: -14, y: -7, op: 1 }, { t: 0.8, x: 70, y: 35, op: 0, e: 'ease-in' }, { t: 1, x: 70, y: 35, op: 0 }] }] },
      { svg: S('<path d="M60 128a10 10 0 0 1 16-8a14 14 0 0 1 26 2a9 9 0 0 1 4 17H62a9 9 0 0 1-2-11Z" fill="#c9d4ff" opacity=".75"/>'),
        a: [sway(9, 9000, 0, 'x')] },
      { svg: S('<path d="M16 150Q62 116 112 146T188 136V200H16Z" fill="#e7a85e"/><path d="M16 166Q70 138 124 164T188 158V200H16Z" fill="#cf8a44"/>'
        + '<path d="M30 152Q62 128 96 140" stroke="#f6cb8b" stroke-width="2.5" fill="none" stroke-linecap="round" opacity=".8"/>'
        + '<path d="M143 148Q144 132 149 118L152 118Q148 132 149 148Z" fill="#2a2350"/>'
        + [[200, 22, 8], [335, 22, 8], [160, 20, 10], [20, 20, 10], [250, 15, 5], [292, 15, 5]].map(([d, l, dr]) => frond([150, 118], d, l, dr, 3.6, '#2a2350', '#2a2350', '#2a2350')).join('')) },
    ] },
  ],
};

// ---------- shared pieces for the rest of the set
const spin = (deg: number, d: number, delay = 0): Loop => ({ d, delay, k: [{ t: 0, r: 0 }, { t: 1, r: deg }] });
const twinkle = (d: number, delay = 0, lo = 0.45): Loop => ({ d, delay, k: [{ t: 0, s: 1, op: 1 }, { t: 0.5, s: lo, op: lo, e: 'ease-in-out' }, { t: 1, s: 1, op: 1, e: 'ease-in-out' }] });
const pulse = (s: number, d: number, delay = 0, op = 1): Loop => ({ d, delay, k: [{ t: 0, s: 1, op: 1 }, { t: 0.5, s, op, e: 'ease-in-out' }, { t: 1, s: 1, op: 1, e: 'ease-in-out' }] });
/** A rising mote: unseen at rest, comes up, drifts and fades. */
const mote = (x: number, y: number, r: number, c: string, d: number, delay: number, rise = 48, dx = 0): Part => ({
  svg: S(`<circle cx="${x}" cy="${y}" r="${r}" fill="${c}"/>`), op: 0,
  a: [{ d, delay, k: [{ t: 0, x: 0, y: 0, op: 0 }, { t: 0.2, x: dx * 0.3, y: -rise * 0.2, op: 1, e: 'ease-out' }, { t: 1, x: dx, y: -rise, op: 0, e: 'ease-in' }] }],
});
/** A round window onto a scene, its bottom edge a shade darker (the picture's own 3D edge). */
const medal = (id: string, top: string, bottom: string, edge: string, mid?: string) => S(
  `<circle cx="100" cy="106" r="80" fill="${edge}"/><circle cx="100" cy="98" r="80" fill="url(#${id})"/>`,
  `<linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${top}"/>${mid ? `<stop offset=".55" stop-color="${mid}"/>` : ''}<stop offset="1" stop-color="${bottom}"/></linearGradient>`);
const WIN: [number, number, number] = [100, 98, 80];
/** A grassy (or sandy) island, like the palm's. */
const island = (top: string, side: string, hi: string) => `<path d="M18 156A82 22 0 0 0 182 156V168A82 22 0 0 1 18 168Z" fill="${side}"/>`
  + `<ellipse cx="100" cy="156" rx="82" ry="22" fill="${top}"/><ellipse cx="94" cy="152" rx="60" ry="12" fill="${hi}" opacity=".7"/>`;
const tufts = (pts: number[][], c: string) => `<path d="${pts.map(([x, y]) => `M${x} ${y}l3-9 2 8 3-11 2 11 3-7 1 8Z`).join('')}" fill="${c}" stroke="${c}" stroke-width="1.4" stroke-linejoin="round"/>`;
const CLOUD = 'M-23 0a10 10 0 0 1 16-8a14 14 0 0 1 26 2a9 9 0 0 1 4 17H-21a9 9 0 0 1-2-11Z';
/** A puffy cloud with a flat shade under it. */
const cloud = (x: number, y: number, s: number, fill = '#fff', shade = '#d9e6f5', op = 1) =>
  `<g transform="translate(${x} ${y}) scale(${s})" opacity="${op}"><path d="${CLOUD}" fill="${shade}" transform="translate(0 3)"/><path d="${CLOUD}" fill="${fill}"/></g>`;
/** A band of sea or sand with a wavy top, wider than the window so it can slide. */
function band(y: number, amp: number, step: number, fill: string, crest = '', cw = 2.4): string {
  let d = `M-40 ${y}`;
  for (let x = -40; x < 240; x += step) d += `q${step / 2} ${-amp} ${step} 0`;
  return `<path d="${d}V220H-40Z" fill="${fill}"/>` + (crest ? `<path d="${d}" fill="none" stroke="${crest}" stroke-width="${cw}" stroke-linecap="round" opacity=".7"/>` : '');
}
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
    { svg: S(island('#a6dd7a', '#5f9f3f', '#c2ea9c')
      + '<ellipse cx="100" cy="160" rx="56" ry="8" fill="#3f6f2a" opacity=".18"/>'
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
      + `<path d="${crescent(96, 30, 6, 3, -2, 5)}" fill="#f0b947"/>`
      + tufts([[30, 162], [160, 166], [118, 170]], '#5fb944')) },
    { svg: S('<circle cx="147" cy="81" r="9" fill="#fff3b0" opacity=".5"/><circle cx="147" cy="81" r="3.4" fill="#fff8d6"/>'), o: [147, 81], a: [pulse(1.35, 2400, 0, 0.55)] },
    { svg: S(spark(102, 26, 6)), o: [102, 26], a: [twinkle(2600, 400, 0.2)] },
    { svg: S(spark(70, 70, 4)), o: [70, 70], a: [twinkle(3100, 1500, 0.2)] },
    { svg: S(spark(124, 54, 3.4)), o: [124, 54], a: [twinkle(2800, 2300, 0.2)] },
  ],
};

// ---------- the sea, a little boat on it
const WAVES: Living = {
  parts: [
    { svg: medal('svSky', '#6cc6f2', '#d4f2ff', '#145e93') },
    { round: WIN, kids: [
      { svg: S('<circle cx="142" cy="60" r="30" fill="url(#svSun)"/><circle cx="142" cy="60" r="15" fill="#ffe27a"/><circle cx="138" cy="56" r="5" fill="#fff6c8"/>',
        '<radialGradient id="svSun"><stop offset=".4" stop-color="#fff2a8" stop-opacity=".8"/><stop offset="1" stop-color="#fff2a8" stop-opacity="0"/></radialGradient>'),
        o: [142, 60], a: [pulse(1.06, 3600)] },
      { svg: S(cloud(58, 52, 0.8)), a: [sway(8, 9000, 0, 'x')] },
      { svg: S(band(114, 6, 28, '#7fd0f5', '#e8fbff')), a: [sway(9, 5200, 0, 'x')] },
      { o: [100, 124], a: [sway(4, 3000, 200), sway(2.2, 2400, 0, 'y')], kids: [
        { svg: S('<path d="M101 72V120" stroke="#8a5a2b" stroke-width="2.6" stroke-linecap="round"/>'
          + '<path d="M99 76L99 114L72 114Q80 96 99 76Z" fill="#fff"/><path d="M99 76L99 114L86 114Q90 96 99 76Z" fill="#e6eef5"/>'
          + '<path d="M104 84L104 114L124 114Q118 98 104 84Z" fill="#ff8a65"/>'
          + '<path d="M101 72L112 76L101 80Z" fill="#e94b5f"/>'
          + '<path d="M70 116H132L122 132H80Z" fill="#c0703a"/><path d="M70 116H132L130 120H72Z" fill="#e39a5a"/>') },
      ] },
      { svg: S(band(128, 7, 32, '#3fa9e0', '#c9f1ff')), a: [sway(-11, 4400, 300, 'x')] },
      { svg: S(band(146, 7, 36, '#2a8bd0', '#a8e3ff')), a: [sway(12, 3800, 900, 'x')] },
      { svg: S(band(162, 6, 30, '#1f74ba', '#7cc9f3', 2)), a: [sway(-8, 3300, 500, 'x')] },
      { svg: S('<path d="M120 136h10M136 140h7" stroke="#fff" stroke-width="2.2" stroke-linecap="round"/>'),
        a: [{ d: 2600, k: [{ t: 0, x: 0, op: 0.9 }, { t: 0.5, x: -8, op: 0.25, e: 'ease-in-out' }, { t: 1, x: 0, op: 0.9, e: 'ease-in-out' }] }] },
    ] },
  ],
};

// ---------- three flowers on a grassy mound
const stem = (x0: number, y0: number, x1: number, y1: number, leafL: boolean) =>
  `<path d="M${x0} ${y0}Q${x0 + (x1 - x0) * 0.2 - 4} ${(y0 + y1) / 2} ${x1} ${y1}" fill="none" stroke="#3f9a45" stroke-width="4" stroke-linecap="round"/>`
  + `<path d="M${x0 - 1} ${y0 - 14}Q${x0 + (leafL ? -18 : 18)} ${y0 - 26} ${x0 + (leafL ? -22 : 22)} ${y0 - 14}Q${x0 + (leafL ? -10 : 10)} ${y0 - 8} ${x0 - 1} ${y0 - 14}Z" fill="#5cbf52"/>`;
const FLOWER: Living = {
  parts: [
    { svg: S(island('#9edb6d', '#5d9e3b', '#bfe896') + tufts([[34, 160], [150, 166], [92, 170], [166, 152]], '#5fb944')
      + '<ellipse cx="62" cy="166" rx="7" ry="4" fill="#c9c2b4"/><ellipse cx="61" cy="164.5" rx="5" ry="2.4" fill="#e7e1d4"/>') },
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
    { svg: medal('rnSky', '#8db6dd', '#dcebf6', '#3d6f99') },
    { round: WIN, kids: [
      { svg: S('<path d="M0 150Q60 126 120 140T200 134V200H0Z" fill="#7cc35a"/><path d="M0 168Q70 148 140 162T200 158V200H0Z" fill="#5ea545"/>'
        + '<ellipse cx="120" cy="168" rx="24" ry="6" fill="#6fb2ee"/><ellipse cx="116" cy="166.5" rx="12" ry="2.2" fill="#bfe2ff"/>'
        + tufts([[40, 154], [150, 150], [70, 170]], '#4c9a3a')
        + bloom(54, 146, 5, '#ff8fb3', '#ffd0e0', '#ffd36a') + bloom(160, 140, 4.6, '#ffd36a', '#fff1b8', '#ff9f43')) },
      ...[[120, 168, 0], [96, 176, 1100], [146, 172, 600]].map(([x, y, delay]): Part => ({
        svg: S(`<ellipse cx="${x}" cy="${y}" rx="10" ry="3" fill="none" stroke="#e8f5ff" stroke-width="1.6"/>`), o: [x, y],
        a: [{ d: 1700, delay, k: [{ t: 0, s: 0.3, op: 0.9 }, { t: 1, s: 1.5, op: 0, e: 'ease-out' }] }],
      })),
      ...[[62, 92, 0, 980], [80, 100, 420, 1040], [98, 94, 760, 920], [116, 102, 220, 1080], [134, 92, 560, 1000], [72, 116, 880, 960], [124, 120, 140, 1020], [106, 112, 640, 940]]
        .map(([x, y, delay, d]): Part => ({
          svg: S(`<path d="M${x} ${y}l-3 9" stroke="#5aa9ec" stroke-width="3.4" stroke-linecap="round"/>`),
          a: [{ d, delay, k: [{ t: 0, x: 0, y: 0, op: 1 }, { t: 0.86, x: -6, y: 44, op: 1 }, { t: 0.9, x: -7, y: 48, op: 0 }, { t: 0.91, x: 0, y: 0, op: 0 }, { t: 1, x: 0, y: 0, op: 1 }] }],
        })),
      { a: [sway(4, 7000, 0, 'x')], kids: [
        { svg: S(cloud(100, 70, 1.9, '#f4f8fd', '#c6d6ea') + cloud(66, 78, 1, '#e9f1fa', '#c6d6ea')), a: [sway(2, 3200, 0, 'y')] },
      ] },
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
    { svg: medal('dwSky', '#6a5bc4', '#ffd88a', '#4b3a7a', '#ff9a78') },
    { round: WIN, kids: [
      { svg: S(Array.from({ length: 12 }, (_, i) => `<path d="M100 128L94 54H106Z" fill="#fff3c0" opacity=".35" transform="rotate(${i * 30} 100 128)"/>`).join('')),
        o: [100, 128], a: [spin(30, 9000)] },
      { svg: S('<circle cx="100" cy="128" r="44" fill="url(#dwSun)"/><circle cx="100" cy="128" r="26" fill="#fff1b0"/><circle cx="100" cy="128" r="20" fill="#ffe680"/>',
        '<radialGradient id="dwSun"><stop offset=".5" stop-color="#ffe9a0" stop-opacity=".8"/><stop offset="1" stop-color="#ffe9a0" stop-opacity="0"/></radialGradient>'),
        o: [100, 128], a: [{ d: 7000, k: [{ t: 0, y: 0, s: 1 }, { t: 0.5, y: -7, s: 1.05, e: 'ease-in-out' }, { t: 1, y: 0, s: 1, e: 'ease-in-out' }] }] },
      { svg: S(cloud(54, 62, 0.85, '#ffd0d8', '#f3a9bd')), a: [sway(7, 8600, 0, 'x')] },
      { svg: S(cloud(150, 82, 0.6, '#ffd8c8', '#f4b39e')), a: [sway(-6, 7800, 900, 'x')] },
      { svg: S('<path d="M0 138Q50 112 100 130T200 122V200H0Z" fill="#9a5f9c"/>'
        + '<path d="M128 124V110Q128 102 134 100Q140 102 140 110V124Z M146 124V96H149V124Z" fill="#7a4683"/><path d="M134 100V95" stroke="#7a4683" stroke-width="1.6"/>'
        + '<path d="M0 154Q60 130 120 150T200 144V200H0Z" fill="#6e4386"/><path d="M0 172Q70 154 140 170T200 166V200H0Z" fill="#4c2f6b"/>') },
      { svg: S(spark(46, 42, 3.4)), o: [46, 42], a: [twinkle(2600, 0, 0.15)] },
      { svg: S(spark(152, 34, 2.8)), o: [152, 34], a: [twinkle(3000, 1300, 0.15)] },
    ] },
  ],
};

// ---------- snowy mountains with clouds passing
const PEAKS: Living = {
  parts: [
    { svg: medal('pkSky', '#86c8f5', '#e6f6ff', '#2e6f9e') },
    { round: WIN, kids: [
      { svg: S('<circle cx="52" cy="50" r="26" fill="url(#pkSun)"/><circle cx="52" cy="50" r="11" fill="#fff3b0"/>',
        '<radialGradient id="pkSun"><stop offset=".4" stop-color="#fff8d0" stop-opacity=".85"/><stop offset="1" stop-color="#fff8d0" stop-opacity="0"/></radialGradient>'),
        o: [52, 50], a: [pulse(1.08, 3800)] },
      { svg: S(cloud(150, 54, 0.75)), a: [sway(-8, 9600, 0, 'x')] },
      { svg: S('<path d="M10 150L58 84L84 116L100 98L140 150Z" fill="#a9bddb"/>'
        + '<path d="M60 160L112 52L170 160Z" fill="#6c86b6"/><path d="M112 52L170 160H128Q124 104 112 52Z" fill="#536c9c"/>'
        + '<path d="M112 52L98 82L106 78L112 86L118 78L127 84Z" fill="#fff"/><path d="M112 52L127 84L118 78Q116 64 112 52Z" fill="#dce8f7"/>'
        + '<path d="M58 84L50 96L56 94L60 99L64 93Z" fill="#fff"/>'
        + '<path d="M0 158Q50 136 100 150T200 146V200H0Z" fill="#7cc35a"/><path d="M0 172Q60 156 120 168T200 164V200H0Z" fill="#5ea545"/>'
        + tufts([[36, 160], [146, 158]], '#4c9a3a')) },
      { svg: S(spark(110, 64, 4)), o: [110, 64], a: [twinkle(2400, 300, 0.15)] },
      { svg: S(spark(58, 90, 3)), o: [58, 90], a: [twinkle(2900, 1500, 0.15)] },
      { svg: S('<ellipse cx="100" cy="132" rx="60" ry="6" fill="#fff" opacity=".32"/>'), a: [sway(12, 7400, 0, 'x')] },
      { svg: S(cloud(70, 108, 0.9)), a: [sway(10, 8200, 600, 'x')] },
    ] },
  ],
};

// ---------- the desert at midday
const DUNES: Living = {
  parts: [
    { svg: medal('dnSky', '#78c3ee', '#ffe7b6', '#a0582a') },
    { round: WIN, kids: [
      { svg: S('<circle cx="136" cy="58" r="34" fill="url(#dnSun)"/><circle cx="136" cy="58" r="17" fill="#fff2a8"/><circle cx="132" cy="54" r="5" fill="#fffbe0"/>',
        '<radialGradient id="dnSun"><stop offset=".4" stop-color="#fff2a8" stop-opacity=".85"/><stop offset="1" stop-color="#fff2a8" stop-opacity="0"/></radialGradient>'),
        o: [136, 58], a: [pulse(1.08, 2800)] },
      { svg: S(cloud(56, 54, 0.62)), a: [sway(6, 9800, 0, 'x')] },
      { svg: S('<path d="M-10 132Q40 104 96 124T210 118V200H-10Z" fill="#f4c37c"/><path d="M-10 132Q40 104 96 124" fill="none" stroke="#ffe0a8" stroke-width="2.6" stroke-linecap="round"/>'
        + '<path d="M-10 152Q60 124 120 146T210 140V200H-10Z" fill="#e8a258"/><path d="M60 136Q90 134 120 146" fill="none" stroke="#f7c98a" stroke-width="2.6" stroke-linecap="round"/>'
        + '<path d="M-10 170Q70 148 140 166T210 160V200H-10Z" fill="#d1823c"/>'
        + '<ellipse cx="150" cy="134" rx="10" ry="7" fill="#6aa84f"/><ellipse cx="160" cy="137" rx="7" ry="5" fill="#5a9a42"/><ellipse cx="147" cy="131" rx="4" ry="2.4" fill="#8fcb6a"/>'
        + '<ellipse cx="54" cy="168" rx="9" ry="4" fill="#a8652c"/><ellipse cx="53" cy="166.5" rx="6" ry="2" fill="#c98446"/>') },
      ...[[40, 140, 0], [96, 158, 1500], [130, 124, 2600]].map(([x, y, delay]): Part => ({
        svg: S(`<path d="M${x} ${y}q12-4 24 0" fill="none" stroke="#fff2d8" stroke-width="2.4" stroke-linecap="round"/>`), op: 0,
        a: [{ d: 3600, delay, k: [{ t: 0, x: -10, op: 0 }, { t: 0.3, x: 4, op: 0.9 }, { t: 1, x: 34, op: 0, e: 'ease-in' }] }],
      })),
    ] },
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
const ARCH: Living = {
  parts: [
    { svg: S('<ellipse cx="100" cy="180" rx="66" ry="7" fill="#5a3b1a" opacity=".14"/>'
      + '<path d="M34 178V88Q34 38 100 16Q166 38 166 88V178Z" fill="#d9a441"/>'
      + '<path d="M38 174V88Q38 42 100 21Q162 42 162 88V174Z" fill="#f6ead0"/>'
      + '<path d="M52 174V92Q52 56 100 38Q148 56 148 92V174Z" fill="#2f8a7e"/>'
      + '<path d="M58 174V94Q58 62 100 46Q142 62 142 94V174Z" fill="url(#arSky)"/>'
      + [[78, 72, 2.2], [122, 66, 1.8], [70, 110, 1.6], [134, 104, 2], [116, 132, 1.4], [84, 140, 1.8]].map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#fff8d6" opacity=".8"/>`).join('')
      + `<path d="${crescent(124, 84, 11, 5, -3, 9.5)}" fill="#ffe27a"/>`
      + '<path d="M58 174V160Q100 148 142 160V174Z" fill="#1e2a5e"/>'
      + Array.from({ length: 9 }, (_, i) => `<circle cx="${f(100 + 56 * Math.cos(Math.PI * (0.18 + i * 0.08)))}" cy="${f(94 - 56 * Math.sin(Math.PI * (0.18 + i * 0.08)))}" r="2" fill="#d9a441"/>`).join('')
      + '<rect x="26" y="174" width="148" height="10" rx="3" fill="#c98a24"/><rect x="26" y="174" width="148" height="4" rx="2" fill="#f0c564"/>',
      '<linearGradient id="arSky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1e2a6e"/><stop offset="1" stop-color="#5a4fb0"/></linearGradient>') },
    ...[[78, 72, 300], [134, 104, 1400], [84, 140, 2200]].map(([x, y, delay]): Part => ({ svg: S(spark(x, y, 4)), o: [x, y], a: [twinkle(2400, delay, 0.15)] })),
    { o: [100, 46], a: [sway(5, 3200)], kids: [
      { svg: S('<path d="M100 46V78" stroke="#d9a441" stroke-width="2" stroke-dasharray="3 2"/>'
        + '<path d="M90 80H110L106 86H94Z" fill="#f0b947"/><path d="M92 86Q86 100 94 112H106Q114 100 108 86Z" fill="#ffcf5a"/>'
        + '<path d="M100 86Q114 100 106 112H100Z" fill="#e9a93a"/><circle cx="100" cy="99" r="5" fill="#fff6c8"/>'
        + '<path d="M94 112H106L102 118H98Z" fill="#d39a2a"/>') },
      { svg: S('<circle cx="100" cy="99" r="18" fill="#fff2a8" opacity=".35"/>'), o: [100, 99], a: [pulse(1.25, 1800, 0, 0.5)] },
    ] },
  ],
};

// ---------- a turning rosette of tiles
const ORNAMENT: Living = {
  parts: [
    { svg: S('<circle cx="100" cy="106" r="76" fill="#14625c"/><circle cx="100" cy="98" r="76" fill="#1f8a83"/><circle cx="100" cy="98" r="64" fill="#f6ead0"/>') },
    { svg: S(Array.from({ length: 16 }, (_, i) => { const a = (i * Math.PI) / 8; return `<circle cx="${f(100 + 70 * Math.cos(a))}" cy="${f(98 + 70 * Math.sin(a))}" r="3.4" fill="#f0c564"/>`; }).join('')),
      o: [100, 98], a: [spin(22.5, 4000)] },
    { svg: S(`<g transform="rotate(0 100 98)">${[0, 45].map((r) => `<rect x="60" y="58" width="80" height="80" rx="6" fill="#2f8a7e" transform="rotate(${r} 100 98)"/>`).join('')}</g>`
      + [0, 45].map((r) => `<rect x="68" y="66" width="64" height="64" rx="5" fill="#f0b947" transform="rotate(${r} 100 98)"/>`).join('')),
      o: [100, 98], a: [spin(-45, 14000)] },
    { svg: S('<circle cx="100" cy="98" r="24" fill="#fff6e0"/>' + [0, 1, 2, 3, 4, 5, 6, 7].map((i) => `<ellipse cx="100" cy="82" rx="5.5" ry="11" fill="#e0558a" transform="rotate(${i * 45} 100 98)"/>`).join('')
      + '<circle cx="100" cy="98" r="6" fill="#ffd36a"/>'),
      o: [100, 98], a: [spin(45, 10000), pulse(1.06, 2600)] },
    { svg: S(spark(152, 46, 5)), o: [152, 46], a: [twinkle(2500, 200, 0.15)] },
    { svg: S(spark(44, 140, 4)), o: [44, 140], a: [twinkle(2900, 1400, 0.15)] },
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
  const root = h('span', { class: 'lpv', 'aria-hidden': 'true' });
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
/** A picture on the path: alive only while mostly on screen; still with reduced motion and on slow phones. Each loop
 * the compositor runs still costs the page a little on every frame it draws (its characters draw every frame), so
 * pictures off screen or half out rest where they are. */
export function watchLiving(root: HTMLElement) {
  if (typeof IntersectionObserver === 'undefined' || matchMedia('(prefers-reduced-motion: reduce)').matches || still()) return;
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