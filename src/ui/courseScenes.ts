// The illustrated opening and ending of a hadith's first lesson (spec "Lesson recipe": an everyday scene opens the
// lesson, acted by the user's own character and the lesson's cast member; the lesson ends on the same scene done right).
// Each scene is a living picture (livingKit.ts): the web plays it with livingEl(), the phone with its own player
// (native/livingKit.ts), from the same parts. Things and places only, our own everyday people; never the Prophet ﷺ, a
// Companion, an angel or anyone from the hadith itself. No words drawn in the picture (it works in every language).
import { DEFAULT, figureSvg, parse, type Fig, type PoseName, type Xp } from './figure';
import { CAST_FIG, type CastId } from './courseCast';
import { LIVING, livingEl, livingStill, wake, type Living, type Loop, type Part } from './livingPics';
import { GOLD, S, f, spark, sway, twinkle } from './livingKit';
import { myFigureCode } from './actor';

/** The story runs once in the first seconds of a long loop and then holds (a living picture's loop repeats). */
const LEN = 60000;
type K = { r?: number; s?: number; sx?: number; sy?: number; x?: number; y?: number; op?: number; e?: string };
/** A one-shot timeline: [ms, key] pairs, held after the last one. */
function tl(...ks: [number, K][]): Loop {
  const k = ks.map(([ms, q]) => ({ t: Math.min(1, ms / LEN), e: 'ease-out', ...q }));
  if (k[0].t > 0) k.unshift({ ...k[0], t: 0 });
  const last = k[k.length - 1];
  if (last.t < 1) k.push({ ...last, t: 1, e: 'linear' });
  return { d: LEN, k };
}
/** Hidden until `ms`, then pops in (overshoot). */
const pop = (ms: number, from = 0.4): Loop => tl([0, { s: from, op: 0 }], [ms, { s: from, op: 0 }], [ms + 260, { s: 1.08, op: 1 }], [ms + 420, { s: 1, op: 1 }]);
/** Shown until `ms`, then fades out. */
const out = (ms: number, len = 360): Loop => tl([0, { op: 1 }], [ms, { op: 1 }], [ms + len, { op: 0 }]);
/** Hidden until `ms`, then fades in. */
const fadeIn = (ms: number, len = 360): Loop => tl([0, { op: 0 }], [ms, { op: 0 }], [ms + len, { op: 1 }]);

/** A character in the 200 box: its feet on `ground` at `cx`, `h` tall. */
function who(fig: Fig, cx: number, ground: number, h: number, o: { xp?: Xp; pose?: PoseName; flip?: boolean } = {}): string {
  const s = h / 250, svg = figureSvg(fig, { still: true, xp: o.xp, pose: o.pose });
  const inner = svg.replace(/^<svg[^>]*>/, '').replace(/<\/svg>$/, '');
  const x = o.flip ? cx + 100 * s : cx - 100 * s;
  return `<g transform="translate(${f(x)} ${f(ground - 250 * s)}) scale(${o.flip ? -f(s) : f(s)} ${f(s)})">${inner}</g>`;
}
/** The character at rest with a slow breath (scale about the feet). */
const breathe = (cx: number, ground: number, delay = 0): Loop => ({ d: 3400, delay, k: [{ t: 0, sy: 1 }, { t: 0.5, sy: 1.018, e: 'ease-in-out' }, { t: 1, sy: 1, e: 'ease-in-out' }] });
/** One character part per face, cross-faded at the given times: [[ms, xp, pose?], ...]. */
function faces(fig: Fig, cx: number, ground: number, h: number, seq: [number, Xp, PoseName?][], flip = false): Part {
  const kids: Part[] = seq.map(([ms, xp, pose], i) => {
    const next = seq[i + 1]?.[0];
    const show: Loop = i === 0 ? (next == null ? tl([0, { op: 1 }]) : out(next, 240)) : next == null ? fadeIn(ms, 240) : tl([0, { op: 0 }], [ms, { op: 0 }], [ms + 240, { op: 1 }], [next, { op: 1 }], [next + 240, { op: 0 }]);
    return { svg: S(who(fig, cx, ground, h, { xp, pose, flip })), op: i === 0 ? 1 : 0, a: [show] };
  });
  return { o: [cx, ground], a: [breathe(cx, ground, (cx * 37) % 900)], kids };
}
/** A hop at `ms` (about the feet). */
const hop = (ms: number): Loop => tl([0, { y: 0, sy: 1 }], [ms, { y: 0, sy: 1 }], [ms + 120, { y: 0, sy: 0.94 }], [ms + 300, { y: -9, sy: 1.04 }], [ms + 480, { y: 0, sy: 0.97 }], [ms + 620, { y: 0, sy: 1 }]);

// ---------- props
const heart = (x: number, y: number, r: number, c = '#ff4b6e') => `<path d="M${x} ${f(y + r * 0.9)}C${f(x - r * 1.6)} ${f(y - r * 0.1)} ${f(x - r * 0.9)} ${f(y - r * 1.3)} ${x} ${f(y - r * 0.45)}C${f(x + r * 0.9)} ${f(y - r * 1.3)} ${f(x + r * 1.6)} ${f(y - r * 0.1)} ${x} ${f(y + r * 0.9)}Z" fill="${c}"/>`;
/** A food parcel for a neighbour: a box with a ribbon and a bow. */
const parcel = (x: number, y: number, s = 1) => `<g transform="translate(${x} ${y}) scale(${s})"><rect x="-15" y="-12" width="30" height="24" rx="4" fill="#E8A94B"/><rect x="-15" y="-12" width="30" height="6" rx="3" fill="#F3C276"/><rect x="-2.5" y="-12" width="5" height="24" fill="#E2574C"/><path d="M0 -12c-8-9-14-3-8 1zM0 -12c8-9 14-3 8 1z" fill="#E2574C"/><circle cy="-12" r="2.4" fill="#C2413A"/></g>`;
const bubble = (x: number, y: number, w: number, h: number, tailX: number, tailY: number, inner = '') => {
  const bx = Math.max(x + 8, Math.min(x + w - 18, tailX - 5));
  return `<path d="M${bx} ${y + h - 1}L${tailX} ${tailY}L${bx + 11} ${y + h - 1}Z" fill="#fff"/><rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${Math.min(14, h / 2)}" fill="#fff"/>${inner}`;
};
const thought = (x: number, y: number, w: number, h: number, fx: number, fy: number, inner = '') =>
  `<circle cx="${fx}" cy="${fy}" r="2.6" fill="#fff"/><circle cx="${f(fx + (x + w / 2 - fx) * 0.35)}" cy="${f(fy + (y + h - fy) * 0.45)}" r="4" fill="#fff"/><rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${h / 2}" fill="#fff"/>${inner}`;
const qmark = (x: number, y: number, z: number, c = '#1CB0F6') => `<path d="M${f(x - z * 0.38)} ${f(y - z * 0.3)}a${f(z * 0.4)} ${f(z * 0.4)} 0 1 1 ${f(z * 0.55)} ${f(z * 0.37)}c-${f(z * 0.17)} ${f(z * 0.1)}-${f(z * 0.17)} ${f(z * 0.2)}-${f(z * 0.17)} ${f(z * 0.38)}" fill="none" stroke="${c}" stroke-width="${f(z * 0.16)}" stroke-linecap="round"/><circle cx="${x}" cy="${f(y + z * 0.62)}" r="${f(z * 0.1)}" fill="${c}"/>`;
const plant = (x: number, y: number) => `<path d="M${x - 9} ${y - 18}h18l-3 18h-12Z" fill="#C8754A"/><path d="M${x - 9} ${y - 18}h18" stroke="#A65B36" stroke-width="3"/>`;
const leaves = (x: number, y: number) => `<path d="M${x} ${y - 18}C${x - 14} ${y - 30} ${x - 18} ${y - 44} ${x - 4} ${y - 52}C${x - 2} ${y - 40} ${x + 2} ${y - 30} ${x} ${y - 18}Z" fill="#4FAE5A"/><path d="M${x} ${y - 18}C${x + 12} ${y - 28} ${x + 22} ${y - 34} ${x + 18} ${y - 48}C${x + 8} ${y - 40} ${x + 2} ${y - 30} ${x} ${y - 18}Z" fill="#62C46A"/><path d="M${x} ${y - 18}C${x - 4} ${y - 32} ${x + 2} ${y - 50} ${x + 6} ${y - 60}C${x + 8} ${y - 44} ${x + 4} ${y - 30} ${x} ${y - 18}Z" fill="#3E9A4B"/>`;
const steam = (x: number, y: number) => `<path d="M${x} ${y}c-4-6 4-9 0-15" fill="none" stroke="#fff" stroke-width="2.4" stroke-linecap="round" opacity=".8"/>`;
const rise = (ms: number, d: number, dy = -14): Loop => ({ d, delay: ms, k: [{ t: 0, y: 0, op: 0 }, { t: 0.3, y: dy * 0.3, op: 1, e: 'ease-out' }, { t: 1, y: dy, op: 0, e: 'ease-in' }] });

// ---------- places (200 × 200): each detailed, warm light, a floor the characters stand on (ground 176)
const G = 176;
const HOME = S(
  '<rect width="200" height="200" fill="#3A5466"/><rect width="200" height="112" fill="#41606F"/>'
  // window at dusk with a crescent and the first stars
  + '<rect x="122" y="20" width="62" height="74" rx="31" fill="#2D3F59"/><rect x="126" y="24" width="54" height="66" rx="27" fill="url(#hdk)"/>'
  + '<path d="M157 40a7 7 0 1 0 6 11a5.6 5.6 0 1 1 -6 -11Z" fill="#FFE7A3"/><circle cx="140" cy="44" r="1.2" fill="#fff"/><circle cx="170" cy="62" r="1" fill="#fff"/><circle cx="146" cy="58" r=".9" fill="#fff"/>'
  + '<path d="M126 66h54M153 24v66" stroke="#2D3F59" stroke-width="3"/><rect x="118" y="90" width="70" height="6" rx="3" fill="#2B4252"/>'
  // a frame with a geometric star and a hanging lamp's warm pool
  + '<rect x="30" y="30" width="34" height="34" rx="4" fill="#C9965A"/><rect x="34" y="34" width="26" height="26" fill="#2E5A57"/><path d="M47 38l3 6 6-1-3 6 3 6-6-1-3 6-3-6-6 1 3-6-3-6 6 1z" fill="#E9C46A"/>'
  + '<circle cx="96" cy="70" r="46" fill="url(#hlamp)"/><path d="M96 0v26" stroke="#1E2E38" stroke-width="2"/><path d="M86 26h20l-4 12h-12z" fill="#E9C46A"/><circle cx="96" cy="40" r="3.4" fill="#FFF2C2"/>'
  // floor, rug, low table
  + `<rect y="${G - 18}" width="200" height="${218 - G}" fill="#5C4334"/><rect y="${G - 18}" width="200" height="4" fill="#4A3529"/>`
  + `<ellipse cx="100" cy="${G + 4}" rx="86" ry="12" fill="#A8443D"/><ellipse cx="100" cy="${G + 4}" rx="74" ry="8" fill="none" stroke="#E9C46A" stroke-width="1.6" stroke-dasharray="4 3"/>`
  + `<rect x="128" y="${G - 34}" width="56" height="7" rx="3" fill="#B97A4B"/><rect x="134" y="${G - 27}" width="5" height="22" fill="#94603A"/><rect x="173" y="${G - 27}" width="5" height="22" fill="#94603A"/>`,
  '<linearGradient id="hdk" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3B3F7A"/><stop offset=".6" stop-color="#B36A8C"/><stop offset="1" stop-color="#F2A26B"/></linearGradient>'
  + '<radialGradient id="hlamp"><stop offset="0" stop-color="#FFE3A3" stop-opacity=".55"/><stop offset="1" stop-color="#FFE3A3" stop-opacity="0"/></radialGradient>',
);
const OFFICE = S(
  '<rect width="200" height="200" fill="#DCE7EE"/>'
  // a wide window on the city in daylight
  + '<rect x="70" y="16" width="118" height="82" rx="6" fill="#8FC9EE"/><path d="M78 98V70h12v-14h10v42M104 98V62h16v36M126 98V54h10v-8h8v52M150 98V68h14v30M168 98V60h12v38" fill="#B9DDF3"/>'
  + '<path d="M70 57h118M129 16v82" stroke="#fff" stroke-width="3"/><rect x="66" y="96" width="126" height="5" rx="2" fill="#B8C7D1"/>'
  + '<g fill="#fff" opacity=".9"><path d="M88 30a6 6 0 0 1 10-3a7 7 0 0 1 12 3a4 4 0 0 1 0 8h-22a4 4 0 0 1 0-8Z"/></g>'
  // shelf with books and a clock
  + '<rect x="10" y="40" width="44" height="4" rx="2" fill="#A0785A"/><rect x="14" y="24" width="6" height="16" fill="#E2574C"/><rect x="21" y="27" width="6" height="13" fill="#4C8DD6"/><rect x="28" y="22" width="5" height="18" fill="#F2B84B"/><circle cx="44" cy="31" r="7" fill="#fff" stroke="#5C6B77" stroke-width="2"/><path d="M44 27v4h3" stroke="#5C6B77" stroke-width="1.4" fill="none"/>'
  // floor and desk with a laptop and a mug
  + `<rect y="${G - 16}" width="200" height="${216 - G}" fill="#A9B7C3"/><rect y="${G - 16}" width="200" height="3" fill="#94A3AF"/>`
  + `<rect x="62" y="${G - 52}" width="78" height="7" rx="3" fill="#C99B6D"/><rect x="68" y="${G - 45}" width="5" height="40" fill="#A97E55"/><rect x="129" y="${G - 45}" width="5" height="40" fill="#A97E55"/>`
  + `<path d="M84 ${G - 52}l4-24h34l4 24Z" fill="#46525C"/><path d="M90 ${G - 55}l3-18h28l3 18Z" fill="#7FD1F2"/><rect x="80" y="${G - 54}" width="52" height="3" rx="1.5" fill="#5D6A74"/>`
  + `<rect x="114" y="${G - 64}" width="10" height="12" rx="2" fill="#fff"/><path d="M124 ${G - 61}a3 3 0 0 1 0 6" fill="none" stroke="#fff" stroke-width="2"/>`,
);
const CLASS = S(
  '<rect width="200" height="200" fill="#F1E3C8"/>'
  // chalkboard in a wooden frame, chalk ledge
  + '<rect x="40" y="16" width="124" height="74" rx="4" fill="#9B6B43"/><rect x="45" y="21" width="114" height="64" fill="#2F5D4A"/><rect x="42" y="88" width="120" height="5" rx="2" fill="#7E5434"/><rect x="58" y="86" width="10" height="3" rx="1" fill="#fff"/>'
  + '<path d="M52 30q20-6 40 0M52 40q14-4 28 0" stroke="#fff" stroke-width="1.6" fill="none" opacity=".25"/>'
  // a window and a clock
  + '<rect x="172" y="24" width="24" height="46" rx="3" fill="#9FD3F0"/><path d="M184 24v46M172 47h24" stroke="#fff" stroke-width="2"/><circle cx="20" cy="34" r="9" fill="#fff" stroke="#9B6B43" stroke-width="2.4"/><path d="M20 29v5h4" stroke="#444" stroke-width="1.4" fill="none"/>'
  // floor and two desks
  + `<rect y="${G - 16}" width="200" height="${216 - G}" fill="#C9A980"/><rect y="${G - 16}" width="200" height="3" fill="#B08F66"/>`
  + `<rect x="2" y="${G - 40}" width="40" height="6" rx="2" fill="#7FA8C9"/><rect x="6" y="${G - 34}" width="4" height="30" fill="#5E7E99"/><rect x="34" y="${G - 34}" width="4" height="30" fill="#5E7E99"/>`
  + `<rect x="158" y="${G - 40}" width="40" height="6" rx="2" fill="#7FA8C9"/><rect x="162" y="${G - 34}" width="4" height="30" fill="#5E7E99"/><rect x="190" y="${G - 34}" width="4" height="30" fill="#5E7E99"/>`
  + `<rect x="166" y="${G - 48}" width="18" height="8" rx="1.5" fill="#E2574C"/><rect x="168" y="${G - 47}" width="14" height="2" fill="#fff" opacity=".6"/>`,
);

// ---------- the scenes
type Who = { me: Fig; cast: Fig };
type Build = (w: Who) => Living;

// Hadith 1 (actions by intentions): about to post a good deed and wondering about the likes → giving it quietly.
const H1_OPEN: Build = ({ me }) => ({ parts: [
  { svg: HOME },
  { svg: S(parcel(156, G - 46)) },
  faces(me, 62, G, 116, [[0, 'calm'], [2600, 'wow'], [4200, 'think']]),
  // the phone in the hands
  { svg: S(`<g transform="rotate(-14 90 142)"><rect x="82" y="128" width="16" height="27" rx="3" fill="#1E2A33"/><rect x="84" y="131" width="12" height="20" rx="1.5" fill="#7FD1F2"/></g>`), o: [90, 142], a: [tl([0, { r: 0 }], [500, { r: -4 }], [800, { r: 0 }])] },
  // the post: the parcel's picture, a heart and a counter that keeps asking
  { svg: S(`<rect x="104" y="18" width="78" height="82" rx="10" fill="#fff"/><rect x="110" y="24" width="66" height="48" rx="6" fill="#FBE7C6"/>${parcel(143, 50, 1.15)}${heart(118, 84, 5)}<rect x="128" y="81" width="22" height="5" rx="2.5" fill="#E5E9EE"/>`), o: [80, 120], op: 0, a: [pop(700)] },
  { svg: S(qmark(166, 84, 13, '#FF4B6E')), o: [166, 86], op: 0, a: [pop(1900), { d: 1400, delay: 2400, k: [{ t: 0, r: 0 }, { t: 0.25, r: 8, e: 'ease-in-out' }, { t: 0.75, r: -8, e: 'ease-in-out' }, { t: 1, r: 0, e: 'ease-in-out' }] }] },
  // hearts rising, the eyes following them
  ...[0, 1, 2, 3].map((i): Part => ({ svg: S(heart(118 + i * 15, 70, 4.5 + (i % 2), i % 2 ? '#FF7A93' : '#FF4B6E')), op: 0, a: [rise(1500 + i * 420, 2600, -56)] })),
  // the thought: a heart and a question
  { svg: S(thought(16, 22, 56, 30, 58, 64, `${heart(34, 37, 6)}${qmark(54, 36, 13)}`)), o: [58, 64], op: 0, a: [pop(3200), { d: 2600, delay: 3800, k: [{ t: 0, s: 1 }, { t: 0.5, s: 1.05, e: 'ease-in-out' }, { t: 1, s: 1, e: 'ease-in-out' }] }] },
] });
const H1_END: Build = ({ me }) => ({ parts: [
  { svg: HOME },
  // the phone set down on the table, face down
  { svg: S(`<rect x="164" y="${G - 39}" width="16" height="5" rx="2" fill="#1E2A33"/>`) },
  faces(me, 62, G, 116, [[0, 'calm'], [1400, 'kind'], [3600, 'happy']]),
  // the parcel taken up and set at the neighbour's door, quietly
  { svg: S('<rect x="186" y="60" width="16" height="116" fill="#7A4E2D"/><rect x="186" y="60" width="4" height="116" fill="#5E3A20"/><circle cx="191" cy="122" r="2" fill="#E9C46A"/>') },
  { svg: S(parcel(156, G - 46)), a: [tl([0, { x: 0, y: 0 }], [700, { x: 0, y: 0 }], [1300, { x: -64, y: 14 }], [2300, { x: -64, y: 14 }], [3200, { x: 22, y: 34, e: 'ease-in-out' }])] },
  // light rising from it: for Allah alone, nobody watching
  { svg: S('<ellipse cx="178" cy="150" rx="20" ry="30" fill="url(#up)"/>', '<radialGradient id="up"><stop offset="0" stop-color="#FFE7A3" stop-opacity=".9"/><stop offset="1" stop-color="#FFE7A3" stop-opacity="0"/></radialGradient>'), o: [178, 160], op: 0, a: [tl([0, { op: 0, sy: 0.6 }], [3300, { op: 0, sy: 0.6 }], [4000, { op: 1, sy: 1 }]), { d: 2400, delay: 4100, k: [{ t: 0, s: 1 }, { t: 0.5, s: 1.08, e: 'ease-in-out' }, { t: 1, s: 1, e: 'ease-in-out' }] }] },
  ...[0, 1, 2].map((i): Part => ({ svg: S(spark(170 + i * 8, 140 - i * 6, 4 - i * 0.6)), op: 0, a: [rise(3700 + i * 500, 2200, -50)] })),
  { svg: S(spark(150, 34, 5)), o: [150, 34], op: 0, a: [pop(4300), twinkle(1800, 4700, 0.35)] },
] });

// Hadith 2 (Islam, iman and ihsan): a new friend at work asks what being a Muslim means → three steps, one above the other.
const H2_OPEN: Build = ({ me, cast }) => ({ parts: [
  { svg: OFFICE },
  ...[0, 1].map((i): Part => ({ svg: S(steam(117 + i * 4, 112)), op: 0, a: [rise(i * 900, 1800, -10)] })),
  { svg: S(`${plant(186, G - 2)}`) }, { svg: S(leaves(186, G - 2)), o: [186, G - 20], a: [sway(3, 4200)] },
  faces(cast, 40, G, 112, [[0, 'happy'], [900, 'think', 'point']]),
  faces(me, 152, G, 116, [[0, 'calm'], [2000, 'think', 'think']], true),
  { svg: S(bubble(16, 16, 46, 32, 34, 58, qmark(39, 30, 16))), o: [34, 58], op: 0, a: [pop(900)] },
  { svg: S(thought(120, 18, 58, 26, 146, 60, '<circle cx="136" cy="31" r="3.6" fill="#AFB8C1"/><circle cx="149" cy="31" r="3.6" fill="#AFB8C1"/><circle cx="162" cy="31" r="3.6" fill="#AFB8C1"/>')), o: [146, 60], op: 0, a: [pop(2400)] },
  ...[0, 1, 2].map((i): Part => ({ svg: S(`<circle cx="${136 + i * 13}" cy="31" r="3.6" fill="#1CB0F6"/>`), op: 0, a: [{ d: 1200, delay: 2800 + i * 200, k: [{ t: 0, op: 0 }, { t: 0.3, op: 1, e: 'ease-out' }, { t: 0.7, op: 1 }, { t: 1, op: 0, e: 'ease-in' }] }] })),
] });
const STEP_C = ['#58CC02', '#1CB0F6', '#FFC800'];
const H2_END: Build = ({ me, cast }) => ({ parts: [
  { svg: OFFICE },
  ...[0, 1].map((i): Part => ({ svg: S(steam(117 + i * 4, 112)), op: 0, a: [rise(i * 900, 1800, -10)] })),
  { svg: S(`${plant(186, G - 2)}`) }, { svg: S(leaves(186, G - 2)), o: [186, G - 20], a: [sway(3, 4200)] },
  { ...faces(cast, 40, G, 112, [[0, 'think'], [3200, 'happy'], [3900, 'wow']]), a: [breathe(40, G), hop(3300)] },
  faces(me, 152, G, 116, [[0, 'happy', 'point'], [3600, 'happy']], true),
  // three steps, each above the one before, lighting up in turn
  { svg: S(bubble(56, 14, 104, 66, 132, 92, '')), o: [132, 92], op: 0, a: [pop(400)] },
  ...[0, 1, 2].map((i): Part => ({ svg: S(`<rect x="${70 + i * 26}" y="${66 - (i + 1) * 14}" width="${76 - i * 26}" height="${(i + 1) * 14}" rx="3" fill="${STEP_C[i]}"/><rect x="${70 + i * 26}" y="${66 - (i + 1) * 14}" width="${76 - i * 26}" height="4" rx="2" fill="#fff" opacity=".45"/>`), o: [108, 66], op: 0, a: [tl([0, { op: 0, sy: 0.2 }], [900 + i * 600, { op: 0, sy: 0.2 }], [1150 + i * 600, { op: 1, sy: 1.08 }], [1300 + i * 600, { op: 1, sy: 1 }])] })),
  ...[0, 1, 2].map((i): Part => ({ svg: S(spark(84 + i * 26, 44 - i * 14, 4.4)), o: [84 + i * 26, 44 - i * 14], op: 0, a: [pop(1200 + i * 600), twinkle(1700, 2400 + i * 300, 0.3)] })),
] });

// Hadith 3 (Islam is built on five): a classmate asks where to start → a building rises on five pillars.
const H3_OPEN: Build = ({ me, cast }) => ({ parts: [
  { svg: CLASS },
  { svg: S(`<g opacity=".9">${qmark(102, 48, 30, '#fff')}</g>`), o: [102, 52], op: 0, a: [pop(600)] },
  faces(cast, 36, G, 108, [[0, 'happy'], [800, 'think', 'think']]),
  faces(me, 164, G, 112, [[0, 'calm'], [1800, 'think', 'think']], true),
  { svg: S(bubble(4, 18, 34, 28, 22, 62, qmark(21, 30, 14))), o: [22, 62], op: 0, a: [pop(1000)] },
  { svg: S(thought(124, 26, 44, 24, 156, 64, qmark(146, 36, 12))), o: [156, 64], op: 0, a: [pop(2200), { d: 1400, delay: 2700, k: [{ t: 0, r: 0 }, { t: 0.25, r: 6, e: 'ease-in-out' }, { t: 0.75, r: -6, e: 'ease-in-out' }, { t: 1, r: 0, e: 'ease-in-out' }] }] },
] });
const H3_END: Build = ({ me, cast }) => ({ parts: [
  { svg: CLASS },
  // the base, five pillars one by one, then the roof: Islam built on five
  { svg: S('<rect x="62" y="76" width="80" height="6" rx="2" fill="#fff" opacity=".9"/>'), o: [102, 79], op: 0, a: [pop(300, 0.6)] },
  ...[0, 1, 2, 3, 4].map((i): Part => ({ svg: S(`<rect x="${68 + i * 15}" y="44" width="8" height="32" rx="1.5" fill="#fff"/><rect x="${66 + i * 15}" y="42" width="12" height="3" rx="1" fill="#fff"/>`), o: [72 + i * 15, 76], op: 0, a: [tl([0, { op: 0, sy: 0 }], [700 + i * 380, { op: 0, sy: 0 }], [900 + i * 380, { op: 1, sy: 1.1 }], [1040 + i * 380, { op: 1, sy: 1 }])] })),
  { svg: S('<path d="M60 40L102 22L144 40Z" fill="#FFE7A3"/><rect x="60" y="38" width="84" height="4" rx="1.5" fill="#FFE7A3"/>'), op: 0, a: [tl([0, { op: 0, y: -16 }], [2700, { op: 0, y: -16 }], [3000, { op: 1, y: 2 }], [3150, { op: 1, y: 0 }])] },
  { svg: S('<circle cx="102" cy="52" r="48" fill="url(#bg3)"/>', '<radialGradient id="bg3"><stop offset="0" stop-color="#FFE7A3" stop-opacity=".45"/><stop offset="1" stop-color="#FFE7A3" stop-opacity="0"/></radialGradient>'), o: [102, 52], op: 0, a: [pop(3200, 0.5), { d: 2600, delay: 3700, k: [{ t: 0, s: 1 }, { t: 0.5, s: 1.08, e: 'ease-in-out' }, { t: 1, s: 1, e: 'ease-in-out' }] }] },
  ...[0, 1, 2].map((i): Part => ({ svg: S(spark(60 + i * 42, 28 + (i % 2) * 8, 4.6, GOLD)), o: [60 + i * 42, 28 + (i % 2) * 8], op: 0, a: [pop(3300 + i * 160), twinkle(1800, 3900 + i * 300, 0.3)] })),
  { ...faces(cast, 36, G, 108, [[0, 'think'], [1800, 'wow'], [3300, 'happy']]), a: [breathe(36, G), hop(3400)] },
  faces(me, 164, G, 112, [[0, 'happy', 'point'], [3400, 'happy', 'cheer']], true),
] });

/** His picture (the Prophet's ﷺ own likeness in the hadith, Muslim 16): objects only, no one in it. Hadith 3: a
 *  building rising on its base, five pillars one by one, then the roof, standing firm. */
const PICS: Record<string, () => Living> = {
  '66512': () => ({ parts: [
    { svg: S('<rect x="50" y="150" width="100" height="8" rx="3" fill="#fff" opacity=".9"/>'), o: [100, 154], op: 0, a: [pop(200, 0.6)] },
    ...[0, 1, 2, 3, 4].map((i): Part => ({ svg: S(`<rect x="${56 + i * 19}" y="86" width="10" height="64" rx="2" fill="#fff"/><rect x="${53 + i * 19}" y="82" width="16" height="5" rx="1.5" fill="#fff"/><rect x="${53 + i * 19}" y="146" width="16" height="5" rx="1.5" fill="#fff"/>`), o: [61 + i * 19, 150], op: 0,
      a: [tl([0, { op: 0, sy: 0 }], [600 + i * 420, { op: 0, sy: 0 }], [840 + i * 420, { op: 1, sy: 1.08 }], [1000 + i * 420, { op: 1, sy: 1 }])] })),
    { svg: S('<path d="M46 80L100 50L154 80Z" fill="#FFE7A3"/><rect x="46" y="78" width="108" height="6" rx="2" fill="#FFE7A3"/>'), op: 0, a: [tl([0, { op: 0, y: -18 }], [2900, { op: 0, y: -18 }], [3200, { op: 1, y: 2 }], [3360, { op: 1, y: 0 }])] },
    { svg: S('<circle cx="100" cy="110" r="70" fill="url(#pc3)"/>', '<radialGradient id="pc3"><stop offset="0" stop-color="#FFE7A3" stop-opacity=".35"/><stop offset="1" stop-color="#FFE7A3" stop-opacity="0"/></radialGradient>'), o: [100, 110], op: 0, a: [pop(3400, 0.5), { d: 2800, delay: 3900, k: [{ t: 0, s: 1 }, { t: 0.5, s: 1.06, e: 'ease-in-out' }, { t: 1, s: 1, e: 'ease-in-out' }] }] },
    ...[0, 1, 2].map((i): Part => ({ svg: S(spark(58 + i * 42, 40 + (i % 2) * 10, 5, GOLD)), o: [58 + i * 42, 40 + (i % 2) * 10], op: 0, a: [pop(3500 + i * 160), twinkle(1800, 4100 + i * 300, 0.3)] })),
  ] }),
};
/** His picture's living id, or null when the hadith carries no likeness. */
export function picId(hadith: string): string | null {
  const b = PICS[hadith];
  if (!b) return null;
  const id = `pic:${hadith}`;
  if (!LIVING[id]) LIVING[id] = b();
  return id;
}

const SCENES: Record<string, [Build, Build]> = { '66511': [H1_OPEN, H1_END], '4563': [H2_OPEN, H2_END], '66512': [H3_OPEN, H3_END] };

/** Whether a hadith has an illustrated scene. */
export const hasScene = (hadith: string) => hadith in SCENES;
/** Makes (once) the living picture of a hadith's scene with the user's own character and the lesson's cast member, and
 *  returns its id (LIVING[id]); null when the hadith has none. */
export function sceneId(hadith: string, end: boolean, cast: CastId): string | null {
  const s = SCENES[hadith];
  if (!s) return null;
  const code = myFigureCode() ?? '';
  const id = `hk:${hadith}:${end ? 1 : 0}:${cast}:${code || 'd'}`;
  if (!LIVING[id]) LIVING[id] = s[end ? 1 : 0]({ me: { ...(parse(code) ?? DEFAULT), hold: 0, pose: 0 }, cast: { ...CAST_FIG[cast], hold: 0, pose: 0 } }); // standing, hands free for the scene
  return id;
}

/** The scene at `ms` as one SVG (the phone's still until its parts are made; keys eased linearly). */
export function sceneStill(id: string, ms: number): string {
  const pic = LIVING[id];
  if (!pic) return '';
  let uid = 0;
  const at = (a: Loop): Record<string, number> | null => {
    const t = ms - (a.delay ?? 0);
    if (t < 0) return null;
    const ph = (t % a.d) / a.d, k = a.k;
    let i = 0;
    while (i < k.length - 1 && k[i + 1].t < ph) i++;
    const A = k[i], B = k[Math.min(i + 1, k.length - 1)], u = B.t > A.t ? (ph - A.t) / (B.t - A.t) : 0;
    const out: Record<string, number> = {};
    for (const p of ['r', 's', 'sx', 'sy', 'x', 'y', 'op'] as const) {
      const va = A[p], vb = B[p];
      if (va !== undefined || vb !== undefined) out[p] = (va ?? vb!) + ((vb ?? va!) - (va ?? vb!)) * Math.max(0, Math.min(1, u));
    }
    return out;
  };
  const one = (p: Part): string => {
    const v: Record<string, number> = {};
    for (const a of p.a ?? []) { const q = at(a); if (q) Object.assign(v, q); }
    const op = v.op ?? p.op ?? 1;
    if (op <= 0.01) return '';
    const [ox, oy] = p.o ?? [100, 100], sx = v.sx ?? v.s ?? 1, sy = v.sy ?? v.s ?? 1;
    const tr = `translate(${f(v.x ?? 0)} ${f(v.y ?? 0)}) translate(${ox} ${oy}) rotate(${f(v.r ?? 0)}) scale(${f(sx)} ${f(sy)}) translate(${-ox} ${-oy})`;
    const n = ++uid;
    const body = (p.svg ?? '').replace(/^<svg[^>]*>/, '').replace(/<\/svg>$/, '').replace(/id="(\w+)"/g, `id="$1-${n}"`).replace(/url\(#(\w+)\)/g, `url(#$1-${n})`);
    return `<g transform="${tr}" opacity="${f(op)}">${body}${(p.kids ?? []).map(one).join('')}</g>`;
  };
  return `<svg viewBox="0 0 200 200" xmlns="http://www.w3.org/2000/svg">${pic.parts.map(one).join('')}</svg>`;
}

// ---------- the web's copy: made ahead in a quiet moment (off screen), so the card shows it at once
const made = new Map<string, HTMLElement>();
let holder: HTMLElement | null = null;
let last: { id: string; el: HTMLElement; at: number } | null = null;
const calm = () => livingStill() || matchMedia('(prefers-reduced-motion: reduce)').matches;
/** Builds a scene's layers ahead (the card before it is showing). */
export function warmScene(id: string) {
  if (made.has(id) || !LIVING[id] || calm() || last?.id === id) return;
  const go = () => {
    if (made.has(id)) return;
    if (!holder) { holder = document.createElement('div'); holder.className = 'cc-scene'; holder.setAttribute('aria-hidden', 'true'); holder.style.cssText = 'position:fixed;left:-4000px;top:0;width:340px;pointer-events:none'; document.body.append(holder); }
    const el = livingEl(id);
    holder.append(el);
    made.set(id, el);
  };
  if ('requestIdleCallback' in window) requestIdleCallback(go, { timeout: 1500 }); else setTimeout(go, 200);
}
/** The scene for a card: alive (its story starts now), or its last picture, still, on slow phones and with reduced
 *  motion. A card drawn again keeps the same layers, so the story plays on where it was. */
export function sceneEl(id: string): HTMLElement {
  if (calm()) { const d = document.createElement('span'); d.className = 'lpv'; d.innerHTML = sceneStill(id, 7000); const g = d.firstElementChild as SVGElement | null; g?.setAttribute('width', '100%'); g?.setAttribute('height', '100%'); return d; }
  if (last && last.id === id && Date.now() - last.at < 120000) return last.el;
  const el = made.get(id) ?? livingEl(id);
  made.delete(id);
  wake(el);
  last = { id, el, at: Date.now() };
  return el;
}
