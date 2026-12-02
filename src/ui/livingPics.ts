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

export const LIVING: Record<string, Living> = { palm: PALM, lantern: LANTERN, night: NIGHT };

let uids = 0;
/** A picture's parts as HTML layers. `live` starts its loops; otherwise it shows the first frame, still. */
export function livingEl(id: string, live = false): HTMLElement {
  const pic = LIVING[id], uid = ++uids;
  const root = h('span', { class: 'lv', 'aria-hidden': 'true' });
  const loops: [HTMLElement, Loop][] = [];
  const add = (into: HTMLElement, p: Part, box: [number, number, number] | null) => {
    const el = h('span', { class: 'lv-p' });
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
      const win = h('span', { class: 'lv-win', style: `left:${(cx - r) / 2}%;top:${(cy - r) / 2}%;width:${r}%;height:${r}%` });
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
/** Starts a picture's loops (a picture just unlocked comes alive). */
export function wake(root: HTMLElement) {
  const loops = (root as HTMLElement & { lvLoops?: [HTMLElement, Loop][] }).lvLoops ?? [];
  root.classList.add('alive');
  for (const [el, a] of loops) el.animate(a.k.map(frame), { duration: a.d, delay: a.delay ?? 0, iterations: Infinity });
}
