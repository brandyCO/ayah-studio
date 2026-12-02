// Living pictures of the surahs' own names and stories (owner 2026-12-02: "don't we have a lot of stories … that we can
// create these beautiful little animations for?"; picked "Names and stories, things only"): a surah's unit on the
// Learn path opens with the thing its name or story is about — the cow, the bee, the ant, the spider, the cave, the
// elephant, the fig, the pen, the moon, the camel… — drawn like the rest of the set (livingPics.ts) and never with
// people, prophets, Companions, angels or anything of the unseen. Each melts into the path, no frame.
import {
  S, SS, band, bloom, cloud, glowOf, lawn, mote, pulse, shadowOf, soft, spark, stem, sway, tufts, twinkle,
  type Key, type Living, type Loop, type Part,
} from './livingKit';

const f = (n: number) => +n.toFixed(1);
/** A blink: open, shut for a moment, open (scale in y about the eyes). */
const blink = (d: number, delay = 0): Loop => ({ d, delay, k: [{ t: 0, sy: 1 }, { t: 0.46, sy: 1 }, { t: 0.5, sy: 0.12 }, { t: 0.54, sy: 1 }, { t: 1, sy: 1 }] });
/** Wings beating (scale in y about their root). */
const flap = (d: number, lo = 0.35, delay = 0): Loop => ({ d, delay, k: [{ t: 0, sy: 1 }, { t: 0.5, sy: lo, e: 'ease-in-out' }, { t: 1, sy: 1, e: 'ease-in-out' }] });
/** Little legs stepping: the legs flip back and forth about the body (scale in x). */
const step = (d: number, delay = 0): Loop => ({ d, delay, k: [{ t: 0, sx: 1 }, { t: 0.5, sx: -1, e: 'ease-in-out' }, { t: 1, sx: 1, e: 'ease-in-out' }] });
/** A quick flick now and then (ears). */
const flick = (deg: number, d: number, delay = 0): Loop => ({ d, delay, k: [{ t: 0, r: 0 }, { t: 0.6, r: 0 }, { t: 0.63, r: deg }, { t: 0.66, r: 0 }, { t: 0.69, r: deg * 0.7 }, { t: 0.72, r: 0 }, { t: 1, r: 0 }] });
/** A walk along a line that comes round again: from rest to `end` (box units), gone, back at `start`, on to rest. The
 *  same speed all the way, so a line of walkers keeps its spacing. */
function lap(end: [number, number], start: [number, number], d: number, delay = 0): Loop {
  const le = Math.hypot(...end), ls = Math.hypot(...start), a = (0.94 * le) / (le + ls);
  return { d, delay, k: [
    { t: 0, x: 0, y: 0, op: 1 }, { t: f(a * 1000) / 1000, x: end[0], y: end[1], op: 1 }, { t: f(a * 1000 + 20) / 1000, x: end[0], y: end[1], op: 0 },
    { t: f(a * 1000 + 30) / 1000, x: start[0], y: start[1], op: 0 }, { t: f(a * 1000 + 60) / 1000, x: f(start[0] * 0.95), y: f(start[1] * 0.95), op: 1 },
    { t: 1, x: 0, y: 0, op: 1 },
  ] };
}
/** A flight round a closed path of offsets (box units), easing through each point, back to rest. */
const flight = (pts: [number, number][], d: number, delay = 0): Loop => ({ d, delay, k: [[0, 0], ...pts, [0, 0]].map(([x, y], i, all): Key => ({ t: f((i / (all.length - 1)) * 1000) / 1000, x, y, e: 'ease-in-out' })) });

// ---------- Al-Baqarah: the cow (2:69, "a yellow cow, bright in colour")
const COW_C = '#f2c14e', COW_D = '#dda63b', COW_H = '#ffe08a';
const COW: Living = {
  parts: [
    { svg: SS([lawn('cwL', '#a6dd7a', '#c2ea9c', tufts([[28, 160], [170, 162], [100, 172]], '#5fb944')), shadowOf('cwS', 114, 160, 52, 7, 0.24, '#2f5a1e')]) },
    // far legs, in shade
    { svg: S(`<rect x="88" y="128" width="9" height="30" rx="4" fill="${COW_D}"/><rect x="138" y="128" width="9" height="30" rx="4" fill="${COW_D}"/>`
      + '<rect x="88" y="153" width="9" height="6" rx="2" fill="#5a3a1e"/><rect x="138" y="153" width="9" height="6" rx="2" fill="#5a3a1e"/>') },
    { svg: S(`<path d="M156 106Q168 118 163 138" fill="none" stroke="${COW_D}" stroke-width="3" stroke-linecap="round"/><path d="M159 135Q162 148 168 137Q167 131 162 131Z" fill="#b97f2a"/>`),
      o: [156, 106], a: [sway(11, 2600, 300)] },
    // the body, its belly in shade, light along the back
    { svg: S(`<path d="M80 104Q80 96 92 96H136Q147 94 153 101Q160 109 158 122Q156 138 144 140H88Q76 140 74 128Q72 112 80 104Z" fill="${COW_C}"/>`
      + `<path d="M76 127Q81 140 90 140H144Q154 138 157 125Q118 134 76 127Z" fill="${COW_D}"/>`
      + `<path d="M94 100H138" stroke="${COW_H}" stroke-width="4" stroke-linecap="round" opacity=".85"/>`
      + '<ellipse cx="128" cy="114" rx="9" ry="6" fill="#fff" opacity=".18"/>') },
    // near legs
    { svg: S(`<rect x="78" y="128" width="10" height="31" rx="4.5" fill="${COW_C}"/><rect x="128" y="128" width="10" height="31" rx="4.5" fill="${COW_C}"/>`
      + '<rect x="78" y="154" width="10" height="6" rx="2" fill="#6b4422"/><rect x="128" y="154" width="10" height="6" rx="2" fill="#6b4422"/>') },
    { svg: S(`<path d="M86 99Q72 88 63 84L59 104Q67 117 79 125Z" fill="${COW_C}"/>`) },
    // the head: a slow nod; ears flick; eyes blink
    { o: [70, 100], a: [{ d: 5600, k: [{ t: 0, r: 0 }, { t: 0.3, r: 4, e: 'ease-in-out' }, { t: 0.55, r: 0, e: 'ease-in-out' }, { t: 0.78, r: -2, e: 'ease-in-out' }, { t: 1, r: 0, e: 'ease-in-out' }] }], kids: [
      { svg: S('<path d="M37 89Q24 84 21 92Q29 97 38 95Z" fill="#dda63b"/><path d="M34 90Q26 88 25 92Q30 94 35 93Z" fill="#f4a9a0"/>'), o: [38, 92], a: [flick(-14, 4800, 600)] },
      { svg: S('<path d="M67 87Q80 81 84 89Q76 95 66 93Z" fill="#dda63b"/><path d="M70 88Q78 85 80 89Q75 92 70 91Z" fill="#f4a9a0"/>'), o: [66, 90], a: [flick(14, 5200, 2200)] },
      { svg: S('<path d="M45 80Q38 71 42 63Q45 72 51 77Z" fill="#fff1d0"/><path d="M61 78Q66 69 62 62Q59 71 55 76Z" fill="#fff1d0"/>'
        + `<path d="M42 81Q54 74 67 81Q71 93 67 105Q63 115 56 117H40Q32 113 34 101Q34 87 42 81Z" fill="${COW_C}"/>`
        + `<path d="M61 80Q71 87 67 105Q63 115 56 117Q63 100 61 80Z" fill="${COW_D}"/>`
        + `<path d="M47 79Q52 73 57 79Q53 77 50 81Z" fill="${COW_D}"/>`
        + '<ellipse cx="47" cy="110" rx="14.5" ry="9" fill="#f6c9a8"/><ellipse cx="45" cy="107" rx="8" ry="3" fill="#fff" opacity=".35"/>'
        + '<ellipse cx="42" cy="110.5" rx="2" ry="2.6" fill="#b46f4e"/><ellipse cx="52" cy="110.5" rx="2" ry="2.6" fill="#b46f4e"/>'
        + '<path d="M43 116Q47 118.5 51 116" fill="none" stroke="#b46f4e" stroke-width="1.4" stroke-linecap="round"/>'
        + '<circle cx="37" cy="101" r="3" fill="#ff9e8a" opacity=".45"/><circle cx="64" cy="101" r="3" fill="#ff9e8a" opacity=".45"/>') },
      { svg: S('<circle cx="45" cy="94" r="3.6" fill="#3a2a20"/><circle cx="58" cy="94" r="3.6" fill="#3a2a20"/><circle cx="44" cy="92.8" r="1.3" fill="#fff"/><circle cx="57" cy="92.8" r="1.3" fill="#fff"/>'),
        o: [51, 94], a: [blink(4200, 900)] },
    ] },
    { svg: S(tufts([[70, 166], [122, 167], [146, 165]], '#5fb944')) },
    // a butterfly about the cow
    { o: [36, 60], a: [flight([[14, -8], [30, 2], [22, 14], [4, 10], [-8, 2]], 7600)], kids: [
      { svg: S('<ellipse cx="32" cy="58" rx="5" ry="6.5" fill="#ff8fb3" transform="rotate(-20 32 58)"/><ellipse cx="40" cy="58" rx="5" ry="6.5" fill="#ffb3cb" transform="rotate(20 40 58)"/>'
        + '<ellipse cx="33" cy="64" rx="3.4" ry="4" fill="#ff8fb3"/><ellipse cx="39" cy="64" rx="3.4" ry="4" fill="#ffb3cb"/>'), o: [36, 60], a: [{ d: 260, k: [{ t: 0, sx: 1, sy: 1 }, { t: 0.5, sx: 0.3, sy: 1, e: 'ease-in-out' }, { t: 1, sx: 1, sy: 1, e: 'ease-in-out' }] }] },
      { svg: S('<path d="M36 55V66" stroke="#5a3b4a" stroke-width="2" stroke-linecap="round"/>') },
    ] },
  ],
};

// ---------- An-Nahl: the bee, its comb hanging from a branch, honey dripping
const hex = (x: number, y: number, r: number) => `M${f(x)} ${f(y - r)}L${f(x + r * 0.866)} ${f(y - r / 2)}V${f(y + r / 2)}L${f(x)} ${f(y + r)}L${f(x - r * 0.866)} ${f(y + r / 2)}V${f(y - r / 2)}Z`;
const COMB: [number, number][] = [[94, 56], [107, 56], [87.5, 67.3], [100.5, 67.3], [113.5, 67.3], [94, 78.6], [107, 78.6], [100.5, 89.9]];
/** A bee facing right, its wings beating. */
const bee = (x: number, y: number, a: Loop[]): Part => ({ o: [x, y], a, kids: [
  { svg: S(`<path d="M${x - 8} ${y}l-3 1.4 3 1" fill="#3b2a20"/>`
    + `<ellipse cx="${x}" cy="${y}" rx="8" ry="5.6" fill="#ffd23a"/><path d="M${x - 3} ${y - 5.2}v10.4M${x + 2} ${y - 5.4}v10.8" stroke="#3b2a20" stroke-width="2.4"/>`
    + `<circle cx="${x + 8}" cy="${y - 0.6}" r="3.6" fill="#3b2a20"/><circle cx="${x + 9.2}" cy="${y - 1.6}" r="1.1" fill="#fff"/>`
    + `<ellipse cx="${x - 1}" cy="${y - 2.6}" rx="4" ry="1.4" fill="#fff" opacity=".45"/>`) },
  { svg: S(`<ellipse cx="${x - 3}" cy="${y - 7}" rx="4" ry="6" fill="#e6f6ff" stroke="#a8cde6" stroke-width=".8" opacity=".92" transform="rotate(-24 ${x - 3} ${y - 7})"/>`
    + `<ellipse cx="${x + 2}" cy="${y - 7}" rx="3.4" ry="5.4" fill="#f4fbff" stroke="#a8cde6" stroke-width=".8" opacity=".92" transform="rotate(18 ${x + 2} ${y - 7})"/>`),
    o: [x, y - 3], a: [flap(150, 0.3)] },
] });
const BEE: Living = {
  parts: [
    { svg: SS([lawn('beL', '#9edb6d', '#bfe896', tufts([[34, 160], [168, 158], [106, 170]], '#5fb944'), 160)],
      stem(52, 160, 50, 132, true) + bloom(50, 128, 9, '#ff8fb3', '#ffd0e0', '#ffd36a') + stem(150, 162, 152, 136, false) + bloom(152, 132, 8, '#b48cff', '#e2d4ff', '#ffe08a')
      + stem(126, 164, 124, 148, true) + bloom(124, 145, 6, '#ffb347', '#ffe0a8', '#fff1a8')) },
    // the branch, its leaves stirring
    { o: [100, 44], a: [sway(1.2, 5400)], kids: [
      { svg: S('<path d="M22 34Q60 30 100 44T180 40" fill="none" stroke="#8a5a2b" stroke-width="6" stroke-linecap="round"/><path d="M8 37Q16 34 24 34M180 40Q188 39 194 36" fill="none" stroke="#8a5a2b" stroke-width="3" stroke-linecap="round"/><path d="M34 33Q28 22 34 14" fill="none" stroke="#8a5a2b" stroke-width="3" stroke-linecap="round"/>'
        + [[34, 14, -30], [48, 28, 40], [150, 34, -40], [168, 46, 30], [132, 40, 60], [8, 34, -20], [192, 32, 20]].map(([x, y, r]) => `<ellipse cx="${x}" cy="${y}" rx="9" ry="4.6" fill="#4fb052" transform="rotate(${r} ${x} ${y})"/><path d="M${x - 7} ${y}H${x + 7}" stroke="#8edb6c" stroke-width="1.2" transform="rotate(${r} ${x} ${y})"/>`).join('')) },
      { o: [101, 44], a: [sway(2.4, 4400, 600)], kids: [
        { svg: S('<path d="M101 44V52" stroke="#8a5a2b" stroke-width="3"/><ellipse cx="100.5" cy="72" rx="23" ry="26" fill="#e89a1c"/>'
          + COMB.map(([x, y]) => `<path d="${hex(x, y, 7)}" fill="#ffc23a"/><path d="${hex(x, y, 4.6)}" fill="#f2a51f"/>`).join('')
          + '<path d="M86 62Q88 54 96 51" fill="none" stroke="#fff3c4" stroke-width="2.4" stroke-linecap="round" opacity=".8"/>') },
        { svg: S('<path d="M100.5 96Q96.5 103 100.5 106Q104.5 103 100.5 96Z" fill="#ffb21f"/><circle cx="99.4" cy="102" r="1" fill="#fff6c8"/>'), o: [100.5, 96],
          a: [{ d: 3400, k: [{ t: 0, x: 0, y: 0, s: 1, op: 1 }, { t: 0.55, x: 0, y: 0, s: 1.45, op: 1, e: 'ease-in-out' }, { t: 0.62, x: 0, y: 2, s: 1.45, op: 1 },
            { t: 0.82, x: 0, y: 46, s: 1.2, op: 1, e: 'ease-in' }, { t: 0.84, x: 0, y: 48, s: 1.2, op: 0 }, { t: 0.85, x: 0, y: 0, s: 0.2, op: 0 }, { t: 0.92, x: 0, y: 0, s: 0.5, op: 1 }, { t: 1, x: 0, y: 0, s: 1, op: 1 }] }] },
      ] },
    ] },
    bee(70, 86, [flight([[16, -14], [38, -4], [30, 14], [8, 18], [-12, 8], [-14, -6]], 6400)]),
    bee(138, 112, [flight([[-10, -12], [6, -22], [20, -8], [12, 10], [-6, 12]], 5200, 900)]),
    { svg: S(spark(60, 52, 4)), o: [60, 52], a: [twinkle(2800, 400, 0.15)] },
    { svg: S(spark(150, 70, 3.4)), o: [150, 70], a: [twinkle(3200, 1700, 0.15)] },
  ],
};

// ---------- An-Naml: ants carrying grain home in a line
/** An ant facing right at (x, y), drawn k times its size, a grain held up; its legs step and its body bobs. */
const ANT_K = 1.7;
const ant = (x: number, y: number, end: [number, number], start: [number, number], d: number): Part => {
  const at = (body: string) => `<g transform="translate(${x} ${y}) scale(${ANT_K})">${body}</g>`;
  return { a: [lap(end, start, d)], kids: [
    { svg: S(at('<path d="M-4 0l-3 5M-1 0l0 5.4M2 0l3 5" fill="none" stroke="#4a2616" stroke-width="1.3" stroke-linecap="round"/>')), o: [f(x - ANT_K), y], a: [step(300)] },
    { o: [x, y], a: [{ d: 300, k: [{ t: 0, x: 0, y: 0 }, { t: 0.5, x: 0, y: -1.2, e: 'ease-in-out' }, { t: 1, x: 0, y: 0, e: 'ease-in-out' }] }], kids: [
      { svg: S(at('<ellipse cx="-7" cy="-.5" rx="5.2" ry="3.9" fill="#6a3420"/><ellipse cx="-8" cy="-2" rx="2.6" ry="1.2" fill="#fff" opacity=".3"/>'
        + '<ellipse cx="-1" cy="-.8" rx="2.6" ry="2.2" fill="#6a3420"/><circle cx="4" cy="-2" r="3.1" fill="#7a3d24"/>'
        + '<circle cx="5.2" cy="-2.8" r=".9" fill="#fff"/><path d="M5-4.6q2-4 5-4.4M3-4.8q0-4 3-6" fill="none" stroke="#4a2616" stroke-width="1" stroke-linecap="round"/>'
        + '<ellipse cx="1" cy="-7.6" rx="3.6" ry="2.4" fill="#f3c351"/><ellipse cx="0" cy="-8.3" rx="1.4" ry=".8" fill="#fff4c8"/>')) },
    ] },
  ] };
};
const ANT: Living = {
  parts: [
    { svg: SS([lawn('anL', '#d4a46c', '#e3bd8a', tufts([[22, 156], [176, 160], [96, 170]], '#6cbf4a')
      + '<ellipse cx="70" cy="166" rx="4" ry="2.4" fill="#b98a58"/><ellipse cx="112" cy="168" rx="3" ry="2" fill="#b98a58"/>', 158, 86, 20)]) },
    // the anthill
    { svg: S('<path d="M132 162Q138 132 162 130Q186 132 192 162Z" fill="#b5793f"/><path d="M162 130Q186 132 192 162H170Q172 142 162 130Z" fill="#9a6332"/>'
      + '<path d="M142 146Q148 136 160 133" fill="none" stroke="#d29b62" stroke-width="2.4" stroke-linecap="round"/>'
      + '<ellipse cx="163" cy="150" rx="8" ry="5.6" fill="#4a2c16"/>'
      + [[146, 156], [180, 154], [172, 140], [152, 142]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="1.6" fill="#d9a86e"/>`).join('')) },
    // a stalk of wheat swaying
    { o: [30, 162], a: [sway(3, 4600)], kids: [
      { svg: S('<path d="M30 162Q30 128 38 98" fill="none" stroke="#c9a03c" stroke-width="2.4" stroke-linecap="round"/><path d="M31 136Q20 130 18 120Q28 124 31 132Z" fill="#9ccc5a"/>'
        + Array.from({ length: 7 }, (_, i) => { const y = 100 + i * 5.6, x = 38 - i * 0.9; return `<ellipse cx="${f(x - 3.6)}" cy="${f(y)}" rx="4" ry="2.4" fill="#f0c54e" transform="rotate(-35 ${f(x - 3.6)} ${f(y)})"/><ellipse cx="${f(x + 3.6)}" cy="${f(y)}" rx="4" ry="2.4" fill="#e6b23c" transform="rotate(35 ${f(x + 3.6)} ${f(y)})"/>`; }).join('')
        + '<ellipse cx="39" cy="95" rx="2.6" ry="4" fill="#f0c54e"/>') },
    ] },
    ant(52, 150, [106, -4], [-32, 0], 7000),
    ant(88, 150, [70, -4], [-68, 0], 7000),
    ant(124, 150, [34, -4], [-104, 0], 7000),
    { svg: S(tufts([[104, 167], [44, 165]], '#5fb944')) },
  ],
};

// ---------- Al-'Ankabut: the spider's web between two twigs, dew on it, the spider letting itself down
const WEB_C: [number, number] = [100, 86];
const WEB_ANCHORS: [number, number][] = [[100, 36], [146, 52], [154, 92], [138, 130], [100, 138], [60, 128], [46, 88], [56, 50]];
const webSvg = () => {
  const [cx, cy] = WEB_C;
  const at = (k: number, i: number) => { const [x, y] = WEB_ANCHORS[i % 8]; return `${f(cx + (x - cx) * k)} ${f(cy + (y - cy) * k)}`; };
  const rings = [0.22, 0.42, 0.62, 0.82].map((k) => `M${Array.from({ length: 9 }, (_, i) => at(k, i)).join('L')}`).join('');
  return `<g fill="none" stroke-linecap="round" stroke-linejoin="round"><path d="${WEB_ANCHORS.map(([x, y]) => `M${cx} ${cy}L${x} ${y}`).join('')}${rings}" stroke="#97a3b8" stroke-width="1.3"/>`
    + `<path d="${WEB_ANCHORS.map(([x, y]) => `M${cx} ${cy}L${x} ${y}`).join('')}${rings}" stroke="#fff" stroke-width=".6" opacity=".9" transform="translate(-.6 -.6)"/></g>`;
};
const WEB: Living = {
  parts: [
    { svg: SS([lawn('wbL', '#9edb6d', '#bfe896', tufts([[30, 160], [166, 158], [110, 170]], '#5fb944'), 160)],
      stem(150, 162, 152, 140, false) + bloom(152, 136, 7, '#ffd36a', '#fff1b8', '#ff9f43')) },
    // the twigs
    { svg: S('<path d="M20 30Q38 38 56 50Q50 70 60 128Q62 146 56 162" fill="none" stroke="#8a5a2b" stroke-width="4.6" stroke-linecap="round"/><path d="M6 26Q14 27 20 30" fill="none" stroke="#8a5a2b" stroke-width="2.6" stroke-linecap="round"/>'
      + '<path d="M180 42Q164 46 146 52Q158 72 154 92Q150 112 138 130" fill="none" stroke="#8a5a2b" stroke-width="4" stroke-linecap="round"/><path d="M180 42Q188 40 194 37" fill="none" stroke="#8a5a2b" stroke-width="2.4" stroke-linecap="round"/>'
      + '<path d="M100 36Q100 20 112 8" fill="none" stroke="#8a5a2b" stroke-width="3" stroke-linecap="round"/>'
      + [[24, 24, -20], [38, 44, 50], [174, 36, 20], [112, 10, -50]].map(([x, y, r]) => `<ellipse cx="${x}" cy="${y}" rx="8" ry="4" fill="#5cbf52" transform="rotate(${r} ${x} ${y})"/>`).join('')) },
    { svg: S(webSvg()), o: WEB_C, a: [{ d: 5600, k: [{ t: 0, sx: 1, sy: 1 }, { t: 0.5, sx: 1.015, sy: 0.99, e: 'ease-in-out' }, { t: 1, sx: 1, sy: 1, e: 'ease-in-out' }] }] },
    ...([[78, 66, 0], [126, 104, 900], [116, 62, 1800], [72, 112, 2600], [134, 76, 3300]] as number[][]).map(([x, y, delay]): Part => ({
      svg: S(`<circle cx="${x}" cy="${y}" r="2.6" fill="#a9dcff"/><circle cx="${x - 0.8}" cy="${y - 0.9}" r=".9" fill="#fff"/>`), o: [x, y], a: [twinkle(2800, delay, 0.55)] })),
    // the spider on its thread
    { svg: S(`<path d="M${WEB_C[0]} ${WEB_C[1]}V108" stroke="#7d889c" stroke-width="1.1"/>`), o: WEB_C,
      a: [{ d: 5600, k: [{ t: 0, sx: 1, sy: 1 }, { t: 0.32, sx: 1, sy: 2.2, e: 'ease-in-out' }, { t: 0.5, sx: 1, sy: 2.2 }, { t: 0.8, sx: 1, sy: 1, e: 'ease-in-out' }, { t: 1, sx: 1, sy: 1 }] }] },
    { a: [{ d: 5600, k: [{ t: 0, x: 0, y: 0 }, { t: 0.32, x: 0, y: 26.4, e: 'ease-in-out' }, { t: 0.5, x: 0, y: 26.4 }, { t: 0.8, x: 0, y: 0, e: 'ease-in-out' }, { t: 1, x: 0, y: 0 }] }], kids: [
      { svg: S('<path d="M96 112q-8-6-12-2M96 115q-9-1-12 4M104 112q8-6 12-2M104 115q9-1 12 4M97 117q-6 4-7 10M103 117q6 4 7 10" fill="none" stroke="#4a3b6b" stroke-width="1.6" stroke-linecap="round"/>'),
        o: [100, 114], a: [{ d: 900, k: [{ t: 0, sx: 1, sy: 1 }, { t: 0.5, sx: 0.88, sy: 1.06, e: 'ease-in-out' }, { t: 1, sx: 1, sy: 1, e: 'ease-in-out' }] }] },
      { svg: S('<circle cx="100" cy="117" r="7.4" fill="#5b4a8a"/><circle cx="100" cy="108.6" r="4.8" fill="#6c5aa0"/><ellipse cx="97.6" cy="114.4" rx="2.6" ry="1.6" fill="#fff" opacity=".3"/>'
        + '<circle cx="98" cy="108" r="1.8" fill="#fff"/><circle cx="102" cy="108" r="1.8" fill="#fff"/><circle cx="98.3" cy="108.4" r=".9" fill="#2a2140"/><circle cx="102.3" cy="108.4" r=".9" fill="#2a2140"/>') },
    ] },
  ],
};

// ---------- Al-Kahf: the cave in the hill, the sun passing over it (18:17)
const CAVE: Living = {
  parts: [
    { svg: S(cloud(40, 40, 0.8)), a: [sway(8, 9800, 0, 'x')] },
    { o: [154, 44], a: [{ d: 14000, k: [
      { t: 0, x: 0, y: 0, op: 1 }, { t: 0.22, x: -26, y: -12, op: 1 }, { t: 0.45, x: -54, y: -16, op: 1 }, { t: 0.68, x: -82, y: -12, op: 1 }, { t: 0.86, x: -104, y: 0, op: 1 },
      { t: 0.9, x: -108, y: 4, op: 0 }, { t: 0.91, x: 14, y: 6, op: 0 }, { t: 0.96, x: 6, y: 3, op: 1 }, { t: 1, x: 0, y: 0, op: 1 }] }], kids: [
      { svg: SS([glowOf('cvG', 154, 44, 30, '#fff2a8', 0.85, 0.4)], '<circle cx="154" cy="44" r="13" fill="#ffd84a"/><circle cx="150" cy="40" r="4.4" fill="#fff6c8"/>'), o: [154, 44], a: [pulse(1.08, 3000)] },
    ] },
    // the hill of rock, the cave's mouth dark in it, melting into the path at its foot and sides
    { svg: SS([band('cvB', 160, 194,
      '<path d="M-6 178Q10 110 64 94Q100 82 136 94Q190 110 206 178Z" fill="#cdb79c"/><path d="M136 94Q190 110 206 178H152Q162 122 136 94Z" fill="#b39d82"/>'
      + '<path d="M38 112Q70 92 106 90" fill="none" stroke="#e6d6c0" stroke-width="4" stroke-linecap="round"/>'
      + '<path d="M22 140Q40 132 56 136M140 128Q156 124 170 132M150 150Q164 146 176 152" fill="none" stroke="#a8927a" stroke-width="2.2" stroke-linecap="round"/>'
      + '<path d="M72 170V146Q72 116 100 110Q128 116 128 146V170Q100 176 72 170Z" fill="#5a4a5e"/><path d="M80 168V150Q80 126 100 121Q120 126 120 150V168Q100 172 80 168Z" fill="#3a2f44"/>'
      + '<path d="M86 116Q94 111 102 110" fill="none" stroke="#e6d6c0" stroke-width="2.4" stroke-linecap="round" opacity=".7"/>'
      + '<ellipse cx="34" cy="160" rx="16" ry="11" fill="#5cbf52"/><ellipse cx="28" cy="156" rx="8" ry="5" fill="#8edb6c"/><ellipse cx="166" cy="164" rx="14" ry="9" fill="#4fb052"/>'
      + tufts([[56, 170], [136, 172], [150, 168]], '#5fb944'), 0.14)]) },
    // a bush on the hilltop, stirring
    { o: [112, 88], a: [sway(3, 4200)], kids: [
      { svg: S('<path d="M112 90V80" stroke="#8a5a2b" stroke-width="2.6" stroke-linecap="round"/><ellipse cx="112" cy="74" rx="11" ry="9" fill="#4fb052"/><ellipse cx="108" cy="71" rx="5" ry="3.6" fill="#8edb6c"/>') },
    ] },
    { svg: S('<path d="M66 54q4-4 8 0q4-4 8 0" fill="none" stroke="#5a6478" stroke-width="2" stroke-linecap="round"/>'), o: [74, 54],
      a: [lap([60, -8], [-30, 4], 9000), flap(700, 0.4)] },
  ],
};

// ---------- Al-Fil: the elephant
const EL_C = '#aab4c4', EL_D = '#8f9aab';
const ELEPHANT: Living = {
  parts: [
    { svg: SS([lawn('elL', '#a6dd7a', '#c2ea9c', tufts([[26, 160], [172, 162], [100, 172]], '#5fb944')), shadowOf('elS', 98, 160, 56, 7, 0.24, '#2f5a1e')]) },
    { svg: S(`<rect x="68" y="126" width="13" height="32" rx="5" fill="${EL_D}"/><rect x="114" y="126" width="13" height="32" rx="5" fill="${EL_D}"/>`) },
    { svg: S(`<path d="M54 112Q46 120 48 134" fill="none" stroke="${EL_D}" stroke-width="3" stroke-linecap="round"/><path d="M45 132Q47 142 52 134Z" fill="#6f7a8c"/>`), o: [54, 112], a: [sway(12, 2400, 500)] },
    { svg: S(`<ellipse cx="92" cy="116" rx="40" ry="29" fill="${EL_C}"/><path d="M53 120Q60 145 92 145Q124 145 131 120Q110 134 53 120Z" fill="${EL_D}"/>`
      + '<path d="M68 96Q90 86 112 92" fill="none" stroke="#d3dae5" stroke-width="4" stroke-linecap="round"/>') },
    { svg: S(`<rect x="60" y="128" width="14" height="32" rx="5" fill="${EL_C}"/><rect x="106" y="128" width="14" height="32" rx="5" fill="${EL_C}"/>`
      + [[63, 157], [67, 157], [71, 157], [109, 157], [113, 157], [117, 157]].map(([x, y]) => `<ellipse cx="${x}" cy="${y}" rx="1.7" ry="1.3" fill="#eef0ea"/>`).join('')) },
    // the head: ear fans, trunk swings, eyes blink
    { o: [122, 104], a: [{ d: 6000, k: [{ t: 0, r: 0 }, { t: 0.35, r: -3, e: 'ease-in-out' }, { t: 0.7, r: 1.5, e: 'ease-in-out' }, { t: 1, r: 0, e: 'ease-in-out' }] }], kids: [
      { svg: S(`<path d="M140 104Q156 108 156 126Q156 140 168 137Q172 135 170 129" fill="none" stroke="${EL_C}" stroke-width="12" stroke-linecap="round"/>`
        + '<path d="M150 116h6M151 124h6M152 131h5" stroke="#8f9aab" stroke-width="1.4" stroke-linecap="round"/>'), o: [146, 104], a: [sway(7, 3400, 200)] },
      { svg: S(`<circle cx="134" cy="96" r="23" fill="${EL_C}"/><path d="M146 80Q160 92 152 112Q146 118 140 116Q152 100 146 80Z" fill="${EL_D}"/>`
        + '<path d="M120 84Q128 76 140 76" fill="none" stroke="#d3dae5" stroke-width="3.4" stroke-linecap="round"/>'
        + '<path d="M146 111Q154 118 161 114Q152 112 148 107Z" fill="#fff8e8"/><circle cx="141" cy="104" r="4" fill="#f4b6c2" opacity=".6"/>') },
      { svg: S(`<ellipse cx="119" cy="99" rx="16" ry="20" fill="${EL_D}"/><ellipse cx="121" cy="99" rx="10" ry="14" fill="#f2b3c0"/>`), o: [128, 86],
        a: [{ d: 2800, k: [{ t: 0, sx: 1, sy: 1 }, { t: 0.5, sx: 0.8, sy: 1, e: 'ease-in-out' }, { t: 1, sx: 1, sy: 1, e: 'ease-in-out' }] }] },
      { svg: S('<circle cx="142" cy="93" r="3.4" fill="#2a2f3a"/><circle cx="141" cy="91.8" r="1.2" fill="#fff"/>'), o: [142, 93], a: [blink(4600, 1500)] },
    ] },
    { svg: S(tufts([[56, 166], [102, 167], [124, 165]], '#5fb944')) },
    // birds crossing the sky
    ...([[34, 40, 0], [52, 30, 400], [44, 52, 800]] as number[][]).map(([x, y, delay]): Part => ({
      svg: S(`<path d="M${x - 5} ${y}q2.5-3.5 5 0q2.5-3.5 5 0" fill="none" stroke="#5a6478" stroke-width="1.8" stroke-linecap="round"/>`), o: [x, y],
      a: [lap([110, -6], [-30, 2], 11000, delay), flap(600, 0.4, delay)] })),
  ],
};

// ---------- At-Tin: the fig tree and the olive tree
const figLeaf = (x: number, y: number, s: number, r: number, c: string) =>
  `<path d="M0 0C-6-6-14-4-13-13C-17-18-8-24-4-17C-4-26 4-26 4-17C8-24 17-18 13-13C14-4 6-6 0 0Z" fill="${c}" transform="translate(${x} ${y}) rotate(${r}) scale(${s})"/>`;
const fig = (x: number, y: number) => `<path d="M${x} ${y - 7}Q${x + 6} ${y - 2} ${x + 5} ${y + 3}Q${x + 3} ${y + 7} ${x} ${y + 7}Q${x - 3} ${y + 7} ${x - 5} ${y + 3}Q${x - 6} ${y - 2} ${x} ${y - 7}Z" fill="#7b3f8c"/><ellipse cx="${x - 2}" cy="${y}" rx="1.4" ry="2.4" fill="#c48ad6" opacity=".7"/>`;
const oliveLeaf = (x: number, y: number, r: number, c: string) => `<ellipse cx="${x}" cy="${y}" rx="8" ry="2.4" fill="${c}" transform="rotate(${r} ${x} ${y})"/>`;
const FIG: Living = {
  parts: [
    { svg: SS([lawn('fgL', '#a6dd7a', '#c2ea9c', tufts([[24, 162], [176, 160], [104, 172]], '#5fb944')), shadowOf('fgS', 62, 160, 28, 6, 0.22, '#2f5a1e'), shadowOf('fgS2', 140, 160, 26, 6, 0.22, '#2f5a1e')]) },
    // the fig tree
    { o: [62, 160], a: [sway(1.4, 5600)], kids: [
      { svg: S('<path d="M62 160Q58 132 62 108M61 128Q48 118 42 104M62 118Q74 108 82 96" fill="none" stroke="#9a6a3c" stroke-width="7" stroke-linecap="round"/><path d="M64 158Q62 134 64 112" fill="none" stroke="#b98452" stroke-width="2.4" stroke-linecap="round"/>') },
      { o: [62, 100], a: [sway(3, 4400, 600)], kids: [
        { svg: S(figLeaf(40, 104, 1.1, -40, '#3d9a45') + figLeaf(84, 96, 1.1, 40, '#3d9a45') + figLeaf(62, 92, 1.2, 0, '#3d9a45') + figLeaf(48, 84, 1, -20, '#4fb052')
          + figLeaf(76, 82, 1, 25, '#4fb052') + figLeaf(62, 72, 1, 5, '#5cbf52') + figLeaf(34, 92, 0.9, -65, '#4fb052') + figLeaf(92, 84, 0.9, 60, '#4fb052')
          + fig(52, 98) + fig(72, 92) + fig(44, 84) + fig(64, 80) + fig(84, 86)) },
      ] },
    ] },
    // the olive tree
    { o: [142, 160], a: [sway(-1.2, 6000, 900)], kids: [
      { svg: S('<path d="M142 160Q148 140 138 124Q130 112 142 98M140 126Q154 120 160 108" fill="none" stroke="#8a7a66" stroke-width="7" stroke-linecap="round"/><path d="M144 156Q148 140 140 126" fill="none" stroke="#a8977e" stroke-width="2.2" stroke-linecap="round"/>') },
      { o: [144, 96], a: [sway(-3, 4800, 300)], kids: [
        { svg: S('<ellipse cx="144" cy="92" rx="30" ry="24" fill="#8fae6a"/><ellipse cx="136" cy="84" rx="18" ry="12" fill="#a9c48a"/>'
          + [[122, 96, 30], [130, 76, -20], [150, 72, 25], [166, 92, -30], [158, 108, 20], [130, 108, -15], [146, 88, 10], [140, 100, -40], [160, 80, -10]]
            .map(([x, y, r], i) => oliveLeaf(x, y, r, i % 2 ? '#6f9150' : '#c3d9a6')).join('')
          + [[132, 98], [150, 104], [156, 86], [138, 82], [126, 90]].map(([x, y], i) => `<ellipse cx="${x}" cy="${y}" rx="2.8" ry="3.6" fill="${i % 2 ? '#7aa33c' : '#3d2f4a'}"/><circle cx="${x - 0.8}" cy="${y - 1.2}" r=".8" fill="#fff" opacity=".6"/>`).join('')) },
      ] },
    ] },
    mote(62, 96, 1.8, '#fff6c8', 3800, 0, 40, 6),
    mote(144, 90, 1.8, '#fff6c8', 4200, 1800, 40, -6),
    { svg: S(spark(104, 60, 4)), o: [104, 60], a: [twinkle(3000, 500, 0.15)] },
  ],
};

// ---------- Al-Qalam: the reed pen writing on a scroll, right to left, beside its inkwell (flowing lines, never text)
const INK_LINES: [number, number, number][] = [[78, 128, 72], [98, 128, 86], [118, 128, 86]]; // y, from x, to x
const INK_TIMES: [number, number][] = [[0.1, 0.36], [0.4, 0.6], [0.64, 0.84]];
const inkSegs = (): Part[] => INK_LINES.flatMap(([y, x0, x1], li) => {
  const n = Math.round((x0 - x1) / 14), [t0, t1] = INK_TIMES[li];
  return Array.from({ length: n }, (_, k): Part => {
    const x = x0 - k * 14, at = f((t0 + ((k + 1) * (t1 - t0)) / n) * 1000) / 1000;
    return { svg: S(`<path d="M${x} ${y}q-3.5-4.4-7 0t-7 0" fill="none" stroke="#2b3a67" stroke-width="2.4" stroke-linecap="round"/>`),
      a: [{ d: 9000, k: [{ t: 0, op: 1 }, { t: 0.05, op: 0 }, { t: f(at * 1000 - 20) / 1000, op: 0 }, { t: at, op: 1 }, { t: 1, op: 1 }] }] };
  });
});
const PEN: Living = {
  parts: [
    { svg: SS([lawn('pnL', '#a6dd7a', '#c2ea9c', tufts([[26, 162], [176, 162], [100, 172]], '#5fb944'), 160, 80, 18), shadowOf('pnS', 100, 158, 46, 6, 0.22, '#2f5a1e')]) },
    // the scroll on its stand
    { svg: S('<path d="M76 160L84 146M124 160L116 146" stroke="#8a5a2b" stroke-width="3.4" stroke-linecap="round"/>'
      + '<rect x="62" y="56" width="76" height="90" rx="3" fill="#fff7e6"/><path d="M62 56H138V64Q100 60 62 64Z" fill="#f3e6c8"/>'
      + '<path d="M62 138Q100 134 138 138V146H62Z" fill="#f3e6c8"/><path d="M66 62V140" stroke="#efdcb4" stroke-width="2"/>'
      + '<rect x="56" y="50" width="88" height="8" rx="4" fill="#a8693a"/><rect x="56" y="144" width="88" height="8" rx="4" fill="#a8693a"/>'
      + '<circle cx="56" cy="54" r="5" fill="#d8a24a"/><circle cx="144" cy="54" r="5" fill="#d8a24a"/><circle cx="56" cy="148" r="5" fill="#d8a24a"/><circle cx="144" cy="148" r="5" fill="#d8a24a"/>') },
    ...inkSegs(),
    // the inkwell
    { svg: S('<path d="M150 160Q144 160 145 152Q146 142 156 140H164Q174 142 175 152Q176 160 170 160Z" fill="#2b3a67"/><rect x="153" y="134" width="14" height="7" rx="2" fill="#d8a24a"/>'
      + '<path d="M150 152Q151 146 156 144" fill="none" stroke="#7d8fc4" stroke-width="2" stroke-linecap="round"/>') },
    { svg: S(spark(152, 146, 3.4, '#fff')), o: [152, 146], a: [twinkle(2600, 600, 0.2)] },
    // the reed pen: lifts, writes three lines from the right, rests
    { a: [{ d: 9000, k: [
      { t: 0, x: 0, y: 0, r: 0 }, { t: 0.05, x: 0, y: -6, r: 0 }, { t: 0.09, x: 42, y: -46, r: 0, e: 'ease-in-out' }, { t: 0.1, x: 42, y: -40, r: 0 },
      { t: 0.23, x: 14, y: -41, r: 0 }, { t: 0.36, x: -14, y: -40, r: 0 }, { t: 0.38, x: -10, y: -26, r: 0, e: 'ease-in-out' }, { t: 0.4, x: 42, y: -20, r: 0, e: 'ease-in-out' },
      { t: 0.5, x: 21, y: -21, r: 0 }, { t: 0.6, x: 0, y: -20, r: 0 }, { t: 0.62, x: 4, y: -6, r: 0, e: 'ease-in-out' }, { t: 0.64, x: 42, y: 0, r: 0, e: 'ease-in-out' },
      { t: 0.74, x: 21, y: -1, r: 0 }, { t: 0.84, x: 0, y: 0, r: 0 }, { t: 1, x: 0, y: 0, r: 0 }] }], kids: [
      { svg: S('<path d="M86 118L118 80" stroke="#c98b4c" stroke-width="5" stroke-linecap="round"/><path d="M110 89L118 80" stroke="#a8693a" stroke-width="5" stroke-linecap="round"/>'
        + '<path d="M86 118L90 110L94 114Z" fill="#2b3a67"/><path d="M96 104L112 86" stroke="#f0c48a" stroke-width="1.4" stroke-linecap="round"/>') },
    ] },
  ],
};

// ---------- Al-Qamar: the full moon over quiet hills, clouds passing
const MOON: Living = {
  parts: [
    { svg: SS([glowOf('mnG', 100, 74, 74, '#fff1b8', 0.7, 0.3)]), o: [100, 74], a: [pulse(1.06, 5200, 0, 0.75)] },
    { o: [100, 74], a: [{ d: 8000, k: [{ t: 0, x: 0, y: 0 }, { t: 0.5, x: 0, y: -4, e: 'ease-in-out' }, { t: 1, x: 0, y: 0, e: 'ease-in-out' }] }], kids: [
      { svg: S('<circle cx="100" cy="74" r="31" fill="#ffefb6"/><path d="M124 56A31 31 0 0 1 100 105A31 31 0 0 0 124 56Z" fill="#f6dc8f"/>'
        + '<circle cx="90" cy="64" r="6" fill="#f6dc8f"/><circle cx="112" cy="82" r="7.4" fill="#f6dc8f"/><circle cx="96" cy="88" r="3.6" fill="#f6dc8f"/><circle cx="114" cy="60" r="3" fill="#f6dc8f"/>'
        + '<path d="M80 62Q86 50 98 46" fill="none" stroke="#fffbe6" stroke-width="3" stroke-linecap="round" opacity=".9"/>') },
    ] },
    ...([[34, 40, 4, 0], [164, 30, 3.4, 1100], [150, 110, 3, 2100], [44, 96, 2.8, 2900], [176, 70, 2.6, 600]] as number[][]).map(([x, y, r, delay]): Part => ({
      svg: S(spark(x, y, r)), o: [x, y], a: [twinkle(2800, delay, 0.15)] })),
    { svg: S(cloud(64, 96, 1.1, '#f3edff', '#d4c8f2')), a: [sway(12, 9000, 0, 'x')] },
    { svg: S(cloud(144, 70, 0.8, '#f6f1ff', '#d4c8f2')), a: [sway(-10, 10400, 1600, 'x')] },
    { svg: SS([band('mnB', 172, 198,
      '<path d="M0 150Q50 128 100 144T200 138V200H0Z" fill="#c9b8ec"/><path d="M0 166Q60 148 120 164T200 158V200H0Z" fill="#ad99df"/>'
      + '<path d="M150 150Q152 136 148 124" fill="none" stroke="#7d69bb" stroke-width="3" stroke-linecap="round"/>'
      + '<path d="M148 124Q136 118 128 124Q140 122 148 126ZM148 124Q160 116 168 122Q156 122 148 126ZM148 124Q142 110 132 108Q142 114 147 124ZM148 124Q156 110 166 110Q156 116 149 125Z" fill="#7d69bb"/>'
      + '<path d="M0 180Q70 166 140 180T200 176V200H0Z" fill="#9683d3"/>', 0.2)]) },
  ],
};

// ---------- Al-Ghashiyah: the camel (88:17, "do they not look at the camels, how they are created")
/** A camel facing left: colours (body, shade, light), with or without its saddle cloth, `extra` parts after it. */
const camel = (id: string, CM_C: string, CM_D: string, CM_H: string, cloth: boolean, extra: Part[] = []): Living => ({
  parts: [
    { svg: SS([band(`${id}B`, 170, 198,
      '<path d="M-10 162Q50 148 110 158T210 154V200H-10Z" fill="#f4cf92"/><path d="M-10 176Q60 164 130 176T210 172V200H-10Z" fill="#ecbd78"/>'
      + '<path d="M24 158Q50 152 76 156" fill="none" stroke="#fde3b4" stroke-width="2.4" stroke-linecap="round"/>', 0.18), shadowOf(`${id}S`, 108, 162, 50, 6, 0.22, '#7a4b16')]) },
    { svg: S(`<path d="M88 126L90 146Q88 156 92 160" fill="none" stroke="${CM_D}" stroke-width="7" stroke-linecap="round"/><path d="M140 124L142 146Q140 156 144 160" fill="none" stroke="${CM_D}" stroke-width="7" stroke-linecap="round"/>`
      + '<ellipse cx="93" cy="161" rx="6" ry="2.6" fill="#a87440"/><ellipse cx="145" cy="161" rx="6" ry="2.6" fill="#a87440"/>') },
    { svg: S(`<path d="M150 104Q160 114 156 130" fill="none" stroke="${CM_D}" stroke-width="3" stroke-linecap="round"/><path d="M153 128Q155 138 160 129Z" fill="#9a6332"/>`), o: [150, 104], a: [sway(10, 2800, 400)] },
    // body and hump
    { svg: S(`<path d="M72 108Q74 96 88 94Q98 70 116 70Q134 72 140 92Q152 98 152 114Q150 128 136 130H84Q70 128 72 108Z" fill="${CM_C}"/>`
      + `<path d="M72 112Q76 130 86 130H136Q148 128 151 118Q112 128 72 112Z" fill="${CM_D}"/>`
      + `<path d="M98 80Q106 72 118 72" fill="none" stroke="${CM_H}" stroke-width="4" stroke-linecap="round"/>`) },
    ...(cloth ? [
    // the saddle cloth, its tassels swinging
      { svg: S('<path d="M94 92Q116 82 140 94L136 114Q116 108 98 114Z" fill="#d9534f"/><path d="M96 98Q116 90 138 100M97 106Q116 100 137 108" fill="none" stroke="#f6c453" stroke-width="2"/>'
      + '<path d="M94 92Q116 82 140 94" fill="none" stroke="#2f8a7e" stroke-width="3" stroke-linecap="round"/>') },
    ...([[100, 113, 0], [110, 110, 300], [120, 110, 600], [130, 112, 900]] as number[][]).map(([x, y, delay]): Part => ({
      svg: S(`<path d="M${x} ${y}v6" stroke="#2f8a7e" stroke-width="1.6"/><circle cx="${x}" cy="${y + 8}" r="2.4" fill="${delay % 600 ? '#f6c453' : '#2f8a7e'}"/>`), o: [x, y], a: [sway(14, 2200, delay)] })),
    ] as Part[] : []),
    { svg: S(`<path d="M80 126L82 146Q80 156 84 160" fill="none" stroke="${CM_C}" stroke-width="7.4" stroke-linecap="round"/><path d="M130 126L132 146Q130 156 134 160" fill="none" stroke="${CM_C}" stroke-width="7.4" stroke-linecap="round"/>`
      + '<ellipse cx="85" cy="161" rx="6.4" ry="2.8" fill="#b98250"/><ellipse cx="135" cy="161" rx="6.4" ry="2.8" fill="#b98250"/>'
      + `<circle cx="81.5" cy="142" r="3.4" fill="${CM_C}"/><circle cx="131.5" cy="142" r="3.4" fill="${CM_C}"/>`) },
    // the neck and head: a slow bob, the jaw chewing, the eyes blinking
    { o: [84, 104], a: [{ d: 6400, k: [{ t: 0, r: 0 }, { t: 0.3, r: 4, e: 'ease-in-out' }, { t: 0.6, r: -1.5, e: 'ease-in-out' }, { t: 1, r: 0, e: 'ease-in-out' }] }], kids: [
      { svg: S(`<path d="M86 104Q70 104 62 88Q56 76 48 70L60 62Q68 74 74 84Q80 92 92 96Z" fill="${CM_C}"/><path d="M64 70Q70 80 76 88" fill="none" stroke="${CM_H}" stroke-width="2.6" stroke-linecap="round"/>`) },
      { svg: S(`<path d="M30 70Q32 74 40 76L50 74Q48 80 40 80Q32 80 30 74Z" fill="${CM_D}"/>`), o: [44, 74],
        a: [{ d: 1400, k: [{ t: 0, x: 0, y: 0 }, { t: 0.25, x: -1, y: 1, e: 'ease-in-out' }, { t: 0.5, x: 0, y: 0, e: 'ease-in-out' }, { t: 0.75, x: 1, y: 0.6, e: 'ease-in-out' }, { t: 1, x: 0, y: 0, e: 'ease-in-out' }] }] },
      { svg: S(`<path d="M28 66Q30 54 44 54Q58 54 60 62Q60 70 52 72L38 76Q28 75 28 66Z" fill="${CM_C}"/><path d="M52 52Q56 46 60 50Q58 54 54 56Z" fill="${CM_D}"/>`
        + '<ellipse cx="31" cy="64" rx="1.6" ry="1" fill="#7a4b26"/><path d="M30 71Q34 72 38 71" fill="none" stroke="#7a4b26" stroke-width="1.2" stroke-linecap="round"/>'
        + '<circle cx="50" cy="66" r="3" fill="#ff9e8a" opacity=".4"/>') },
      { svg: S('<circle cx="44" cy="60" r="3.2" fill="#3a2a20"/><circle cx="43" cy="59" r="1.1" fill="#fff"/><path d="M41 56.4l-1.4-1.8M44 55.6v-2M47 56.4l1.4-1.8" stroke="#3a2a20" stroke-width="1" stroke-linecap="round"/>'),
        o: [44, 60], a: [blink(5000, 1200)] },
    ] },
    ...([[40, 168, 0], [120, 174, 1800]] as number[][]).map(([x, y, delay]): Part => ({
      svg: S(`<path d="M${x} ${y}q12-4 24 0" fill="none" stroke="#fff2d8" stroke-width="2.4" stroke-linecap="round"/>`), op: 0,
      a: [{ d: 4200, delay, k: [{ t: 0, x: -10, y: 0, op: 0 }, { t: 0.3, x: 4, y: 0, op: 0.9 }, { t: 1, x: 34, y: 0, op: 0, e: 'ease-in' }] }] })),
    ...extra,
  ],
});
const CAMEL = camel('cm', '#e0a96a', '#c98d50', '#f2c993', true);

// ---------- the ark (Nuh, and Hud: settled on al-Judi, 11:44)
const arkSvg = () => '<path d="M30 122H170L160 144Q153 152 140 152H60Q47 152 40 144Z" fill="#a8693a"/><path d="M30 122H170L167 129H33Z" fill="#c98b4c"/>'
  + '<path d="M38 136H162M44 144H156" stroke="#8a5228" stroke-width="1.6"/><path d="M60 122V100H140V122Z" fill="#e0ad6a"/><path d="M118 122V100H140V122Z" fill="#c98f4e"/>'
  + '<path d="M54 102L100 82L146 102Z" fill="#8a5228"/><path d="M54 102L100 82L104 86L62 103Z" fill="#a8693a"/>'
  + '<circle cx="78" cy="111" r="4" fill="#5a3a1e"/><circle cx="100" cy="111" r="4" fill="#5a3a1e"/><circle cx="122" cy="111" r="4" fill="#5a3a1e"/>'
  + '<path d="M30 122Q24 112 26 104L34 122Z M170 122Q176 112 174 104L166 122Z" fill="#a8693a"/>';
const sea = (id: string, y = 0) => SS([band(id, 172, 198,
  `<path d="M0 ${138 + y}Q25 ${132 + y} 50 ${138 + y}T100 ${138 + y}T150 ${138 + y}T200 ${138 + y}V200H0Z" fill="#7fd3f4"/>`
  + `<path d="M0 ${152 + y}Q30 ${146 + y} 60 ${152 + y}T120 ${152 + y}T180 ${152 + y}T240 ${152 + y}V200H0Z" fill="#4fb6ea"/>`
  + `<path d="M0 ${168 + y}Q35 ${162 + y} 70 ${168 + y}T140 ${168 + y}T210 ${168 + y}V200H0Z" fill="#3299d8"/>`, 0.2)]);
const crests = (pts: number[][]): Part[] => pts.map(([x, y, delay]) => ({
  svg: S(`<path d="M${x} ${y}q6-4 12 0q6 4 12 0" fill="none" stroke="#e8fbff" stroke-width="2.4" stroke-linecap="round"/>`),
  a: [{ d: 3400, delay, k: [{ t: 0, x: 0, y: 0, op: 0.9 }, { t: 0.5, x: 8, y: 0, op: 0.9, e: 'ease-in-out' }, { t: 0.64, x: 10, y: 0, op: 0 }, { t: 0.65, x: -8, y: 0, op: 0 }, { t: 0.85, x: -4, y: 0, op: 0.9, e: 'ease-out' }, { t: 1, x: 0, y: 0, op: 0.9 }] }],
}));
const ARK: Living = {
  parts: [
    { svg: S(cloud(46, 50, 1, '#eef3fa', '#b3c6df') + cloud(150, 40, 0.8, '#eef3fa', '#b3c6df')), a: [sway(8, 9000, 0, 'x')] },
    { svg: sea('akB') },
    { o: [100, 140], a: [{ d: 4200, k: [{ t: 0, r: 0, x: 0, y: 0 }, { t: 0.25, r: 3, x: 0, y: -2, e: 'ease-in-out' }, { t: 0.5, r: 0, x: 0, y: 0, e: 'ease-in-out' }, { t: 0.75, r: -3, x: 0, y: -2, e: 'ease-in-out' }, { t: 1, r: 0, x: 0, y: 0, e: 'ease-in-out' }] }], kids: [
      { svg: S(arkSvg()) },
    ] },
    ...crests([[34, 156, 0], [130, 160, 900], [70, 168, 1700], [150, 150, 2400]]),
  ],
};
const JUDI: Living = {
  parts: [
    { svg: SS([glowOf('jdG', 150, 44, 34, '#fff2a8', 0.85, 0.4)], '<circle cx="150" cy="44" r="15" fill="#ffd84a"/><circle cx="146" cy="40" r="5" fill="#fff6c8"/>'), o: [150, 44], a: [pulse(1.08, 3400)] },
    { svg: S(cloud(50, 46, 0.9)), a: [sway(8, 9400, 0, 'x')] },
    // the mountain, the ark at rest on its shoulder
    { svg: SS([band('jdM', 150, 176, '<path d="M-10 150L70 64L102 98L118 82L210 150V200H-10Z" fill="#8fb56a"/><path d="M70 64L102 98L92 98Q82 80 70 64Z" fill="#7aa05a"/><path d="M118 82L210 150H170Q150 110 118 82Z" fill="#7aa05a"/>'
      + '<path d="M70 64L60 76L68 74L74 80Z" fill="#fff"/>', 0.12)],
      `<g transform="translate(64 50) scale(.42)">${arkSvg()}</g>`) },
    // the water going down
    { a: [{ d: 7000, k: [{ t: 0, x: 0, y: 0 }, { t: 0.5, x: 0, y: 5, e: 'ease-in-out' }, { t: 1, x: 0, y: 0, e: 'ease-in-out' }] }], kids: [{ svg: sea('jdS', 8) }] },
    ...crests([[40, 162, 0], [132, 166, 1200]]),
    { svg: S('<path d="M30 78q4-4 8 0q4-4 8 0" fill="none" stroke="#5a6478" stroke-width="2" stroke-linecap="round"/>'), o: [38, 78], a: [lap([60, -14], [-20, 4], 9000), flap(700, 0.4)] },
  ],
};

// ---------- the she-camel (Al-A'raf 7:73, Ash-Shams 91:13), free, beside a spring
const SHE = camel('sc', '#f3dfc0', '#dcc4a0', '#fff3e0', false, [
  { svg: S('<ellipse cx="34" cy="160" rx="22" ry="6" fill="#4fb6ea"/><ellipse cx="30" cy="158.6" rx="12" ry="2.2" fill="#bfeaff"/>') },
  ...[0, 1200].map((delay): Part => ({ svg: S('<ellipse cx="34" cy="160" rx="10" ry="2.6" fill="none" stroke="#e8f8ff" stroke-width="1.4"/>'), o: [34, 160], op: 0,
    a: [{ d: 2400, delay, k: [{ t: 0, s: 0.4, op: 0.9 }, { t: 1, s: 1.8, op: 0, e: 'ease-out' }] }] })),
  { svg: S(stem(176, 166, 178, 146, false) + bloom(178, 142, 5, '#ff8fb3', '#ffd0e0', '#ffd36a')) },
]);

// ---------- An-Naml: the hoopoe (27:20) on a branch, its crest fanning
const HOOPOE: Living = {
  parts: [
    { svg: SS([lawn('hpL', '#9edb6d', '#bfe896', tufts([[30, 162], [168, 160], [100, 172]], '#5fb944'), 162, 80, 16)],
      stem(46, 164, 44, 140, true) + bloom(44, 136, 7, '#ffd36a', '#fff1b8', '#ff9f43') + stem(156, 166, 158, 146, false) + bloom(158, 142, 6, '#b48cff', '#e2d4ff', '#ffe08a')) },
    { svg: S('<path d="M8 118Q60 108 110 116T188 108" fill="none" stroke="#8a5a2b" stroke-width="5" stroke-linecap="round"/>'
      + [[24, 108, -30], [150, 104, 30], [176, 112, -20], [60, 120, 40]].map(([x, y, r]) => `<ellipse cx="${x}" cy="${y}" rx="9" ry="4.4" fill="#4fb052" transform="rotate(${r} ${x} ${y})"/>`).join('')) },
    // the bird: tail, body, wings in bands of black and white
    { o: [96, 114], a: [{ d: 5200, k: [{ t: 0, r: 0, x: 0, y: 0 }, { t: 0.4, r: 0, x: 0, y: 0 }, { t: 0.45, r: 0, x: 0, y: 2 }, { t: 0.5, r: 0, x: 0, y: 0 }, { t: 1, r: 0, x: 0, y: 0 }] }], kids: [
      { svg: S('<path d="M76 98L50 104L54 98L48 92Z" fill="#2f2a2a"/><path d="M60 99L52 101M58 96L52 96" stroke="#fff" stroke-width="2"/>') },
      { svg: S('<ellipse cx="94" cy="96" rx="22" ry="13" fill="#e8a56a"/><path d="M76 100Q92 114 112 104" fill="#d98e52"/>'
        + '<path d="M74 92Q90 86 104 96L98 106Q86 108 74 100Z" fill="#2f2a2a"/><path d="M80 94L86 104M88 92L94 104M96 94L100 104" stroke="#fff" stroke-width="2.6"/>'
        + '<path d="M90 110L88 116M98 110L100 116" stroke="#5a3a1e" stroke-width="2" stroke-linecap="round"/>') },
      { o: [110, 88], a: [{ d: 3000, k: [{ t: 0, r: 0 }, { t: 0.2, r: 8, e: 'ease-in-out' }, { t: 0.35, r: 0, e: 'ease-in-out' }, { t: 0.6, r: -4, e: 'ease-in-out' }, { t: 0.8, r: 0, e: 'ease-in-out' }, { t: 1, r: 0 }] }], kids: [
        // the crest fans open now and then
        { svg: S([-50, -30, -10, 10, 30].map((r) => `<g transform="rotate(${r} 112 80)"><path d="M112 80Q109 66 112 56Q115 66 112 80Z" fill="#f0a05a"/><path d="M112 58Q110 54 112 51Q114 54 112 58Z" fill="#2f2a2a"/></g>`).join('')),
          o: [112, 80], a: [{ d: 4600, delay: 600, k: [{ t: 0, s: 0.8 }, { t: 0.5, s: 0.8 }, { t: 0.58, s: 1.15, e: 'ease-out' }, { t: 0.82, s: 1.15 }, { t: 0.92, s: 0.8, e: 'ease-in-out' }, { t: 1, s: 0.8 }] }] },
        { svg: S('<circle cx="114" cy="86" r="10" fill="#f0b07a"/><path d="M122 86Q140 90 146 98Q136 94 122 90Z" fill="#3a3030"/>'
          + '<circle cx="117" cy="84" r="2.6" fill="#2a2020"/><circle cx="116.2" cy="83.2" r=".9" fill="#fff"/><circle cx="112" cy="90" r="2.4" fill="#ff9e8a" opacity=".45"/>') },
      ] },
    ] },
    { svg: S(spark(140, 60, 4)), o: [140, 60], a: [twinkle(2800, 300, 0.15)] },
    { svg: S(spark(56, 64, 3.4)), o: [56, 64], a: [twinkle(3200, 1500, 0.15)] },
  ],
};

// ---------- the Kaaba (Ali 'Imran 3:96, Al-Hajj, Quraysh 106:3): doves circling above
const KAABA: Living = {
  parts: [
    { svg: SS([lawn('kbL', '#eef0f3', '#ffffff', '', 158, 90, 22), shadowOf('kbS', 104, 156, 56, 8, 0.2, '#3a3a48')]) },
    { svg: S('<path d="M146 146Q170 140 176 124Q178 116 170 112" fill="none" stroke="#f4f4f6" stroke-width="7" stroke-linecap="round"/><path d="M146 146Q170 140 176 124Q178 116 170 112" fill="none" stroke="#d6d8de" stroke-width="2" stroke-linecap="round" transform="translate(0 3)"/>'
      + '<path d="M56 98L102 88L148 98L102 108Z" fill="#3a3b44"/>'
      + '<path d="M56 98L102 108V160L56 150Z" fill="#23242b"/><path d="M102 108L148 98V150L102 160Z" fill="#17181d"/>'
      + '<path d="M56 110L102 120V128L56 118Z" fill="#d4a62a"/><path d="M102 120L148 110V118L102 128Z" fill="#b88d1e"/>'
      + Array.from({ length: 6 }, (_, i) => `<circle cx="${f(62 + i * 7.6)}" cy="${f(115.6 + i * 1.66)}" r="1.2" fill="#fff1b8"/><circle cx="${f(108 + i * 7.6)}" cy="${f(122.4 - i * 1.66)}" r="1.2" fill="#ffe08a"/>`).join('')
      + '<path d="M84 136L96 138.6V156L84 153.4Z" fill="#d4a62a"/><path d="M86 139L94 140.8V153L86 151.2Z" fill="#b88d1e"/>'
      + '<path d="M54 150L102 160L150 150V154L102 164L54 154Z" fill="#e6e7ea"/>') },
    { svg: S(spark(102, 76, 5)), o: [102, 76], a: [twinkle(3000, 0, 0.2)] },
    ...([[0, 0], [1, 2600], [2, 5200]] as number[][]).map(([i, delay]): Part => ({
      svg: S(`<path d="M${96 + i * 4} ${42 + i * 4}q4-5 8 0q4-5 8 0" fill="none" stroke="#7d8496" stroke-width="2" stroke-linecap="round"/>`), o: [104 + i * 4, 42 + i * 4],
      a: [flight([[-30, 12], [-50, 30], [-30, 44], [10, 46], [46, 32], [52, 12], [28, -2]], 7800, delay), flap(640, 0.4, delay)] })),
  ],
};

// ---------- An-Nur: the lamp in a niche, the glass like a shining star, lit from a blessed olive tree (24:35)
const NICHE: Living = {
  parts: [
    { svg: SS([soft('nhW', 100, 104, 76, 84, '<path d="M40 176V82Q40 30 100 18Q160 30 160 82V176Z" fill="#f1dfbd"/><path d="M58 166V88Q58 50 100 40Q142 50 142 88V166Z" fill="#d9bf92"/>'
      + '<path d="M58 88Q58 50 100 40" fill="none" stroke="#ecd6ac" stroke-width="3" stroke-linecap="round"/>', 0.55)]) },
    { svg: SS([glowOf('nhG', 100, 104, 56, '#fff1a8', 0.85, 0.2)]), o: [100, 104], a: [pulse(1.1, 2600, 0, 0.7)] },
    { o: [100, 44], a: [sway(2, 4200)], kids: [
      { svg: S('<path d="M100 44V76" stroke="#b88d1e" stroke-width="2"/><path d="M90 76H110L106 82H94Z" fill="#d4a62a"/>'
        + '<path d="M94 82Q78 96 84 116Q90 128 100 128Q110 128 116 116Q122 96 106 82Z" fill="#eaf7ff" opacity=".9"/>'
        + '<path d="M90 92Q84 104 88 116" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round" opacity=".9"/>'
        + '<path d="M92 128H108L104 136H96Z" fill="#d4a62a"/>') },
      { svg: S('<path d="M100 96Q94 106 96 113Q100 118 104 113Q106 106 100 96Z" fill="#ffb21f"/><path d="M100 103Q97 109 99 113Q100 114 101 113Q103 109 100 103Z" fill="#fff3b0"/>'),
        o: [100, 114], a: [{ d: 900, k: [{ t: 0, sx: 1, sy: 1 }, { t: 0.3, sx: 0.9, sy: 1.1, e: 'ease-in-out' }, { t: 0.6, sx: 1.06, sy: 0.94, e: 'ease-in-out' }, { t: 1, sx: 1, sy: 1, e: 'ease-in-out' }] }] },
    ] },
    // a branch of the olive tree
    { o: [28, 176], a: [sway(2.4, 5000, 600)], kids: [
      { svg: S('<path d="M28 176Q36 150 60 136" fill="none" stroke="#8a7a66" stroke-width="3.4" stroke-linecap="round"/>'
        + [[40, 156, -50], [48, 146, 30], [56, 140, -20], [62, 134, 20], [34, 166, 40]].map(([x, y, r], i) => oliveLeaf(x, y, r, i % 2 ? '#6f9150' : '#a9c48a')).join('')
        + '<ellipse cx="46" cy="152" rx="2.6" ry="3.4" fill="#3d2f4a"/><ellipse cx="58" cy="143" rx="2.6" ry="3.4" fill="#7aa33c"/>') },
    ] },
    { svg: S(spark(100, 104, 6, '#fff')), o: [100, 104], a: [twinkle(2200, 0, 0.5)] },
    mote(100, 92, 1.6, '#fff6c8', 3600, 0, 50, 8),
    mote(92, 100, 1.4, '#fff6c8', 4000, 1800, 44, -6),
  ],
};

// ---------- the whale (Yunus, As-Saffat 37:142): its back in the waves, its spout rising
const WHALE: Living = {
  parts: [
    { svg: SS([glowOf('whG', 156, 46, 30, '#fff2a8', 0.85, 0.4)], '<circle cx="156" cy="46" r="13" fill="#ffd84a"/><circle cx="152" cy="42" r="4.4" fill="#fff6c8"/>'), o: [156, 46], a: [pulse(1.08, 3600)] },
    ...([[100, 92, 0], [92, 88, 120], [108, 88, 240], [96, 80, 360], [104, 80, 480]] as number[][]).map(([x, y, delay]): Part => ({
      svg: S(`<circle cx="${x}" cy="${y}" r="3.4" fill="#8fd8f7"/><circle cx="${x - 1}" cy="${y - 1}" r="1.2" fill="#fff"/>`), op: 0,
      a: [{ d: 3600, delay, k: [{ t: 0, x: 0, y: 30, op: 0 }, { t: 0.1, x: 0, y: 26, op: 1 }, { t: 0.35, x: (x - 100) * 1.4, y: -18, op: 1, e: 'ease-out' }, { t: 0.6, x: (x - 100) * 2.4, y: 4, op: 0, e: 'ease-in' }, { t: 1, x: 0, y: 30, op: 0 }] }] })),
    { a: [{ d: 4800, k: [{ t: 0, x: 0, y: 0 }, { t: 0.5, x: 0, y: 3, e: 'ease-in-out' }, { t: 1, x: 0, y: 0, e: 'ease-in-out' }] }], kids: [
      { svg: S('<path d="M40 146Q44 112 90 108Q136 106 150 146Z" fill="#4a7fc1"/><path d="M48 140Q56 122 82 118" fill="none" stroke="#7fb0e6" stroke-width="4" stroke-linecap="round"/>'
        + '<circle cx="66" cy="130" r="3.4" fill="#1f2f4f"/><circle cx="65" cy="129" r="1.2" fill="#fff"/><path d="M52 138Q60 142 70 140" fill="none" stroke="#1f2f4f" stroke-width="1.8" stroke-linecap="round"/>'
        + '<circle cx="76" cy="136" r="3.4" fill="#ff9e8a" opacity=".45"/><path d="M96 108Q100 104 104 108" fill="none" stroke="#2f5a99" stroke-width="2" stroke-linecap="round"/>') },
    ] },
    { o: [160, 140], a: [{ d: 4800, delay: 600, k: [{ t: 0, r: 0 }, { t: 0.5, r: -10, e: 'ease-in-out' }, { t: 1, r: 0, e: 'ease-in-out' }] }], kids: [
      { svg: S('<path d="M150 146Q158 130 162 118Q160 110 150 106Q164 104 170 114Q178 106 190 108Q178 114 172 124Q168 136 164 146Z" fill="#4a7fc1"/>') },
    ] },
    { svg: sea('whB', 6) },
    ...crests([[30, 160, 0], [120, 164, 900], [66, 172, 1700], [158, 156, 2400]]),
  ],
};

// ---------- Yusuf: the well (12:10), its bucket going down and coming up
const WELL: Living = {
  parts: [
    { svg: SS([band('wlB', 168, 196, '<path d="M-10 156Q50 146 110 154T210 150V200H-10Z" fill="#f4cf92"/><path d="M-10 172Q60 162 130 172T210 168V200H-10Z" fill="#ecbd78"/>', 0.18)]) },
    { o: [168, 160], a: [sway(1.6, 5200)], kids: [{ svg: S('<path d="M168 160Q166 130 172 110" fill="none" stroke="#b98452" stroke-width="4" stroke-linecap="round"/>'
      + '<path d="M172 110Q160 102 150 108Q162 104 172 112ZM172 110Q186 102 196 108Q184 104 172 112ZM172 110Q166 96 156 94Q166 100 171 110ZM172 110Q180 96 190 96Q180 102 173 111Z" fill="#4fb052"/>') }] },
    { svg: S('<path d="M62 52V128M138 52V128" stroke="#8a5a2b" stroke-width="5" stroke-linecap="round"/><path d="M56 52H144" stroke="#a8693a" stroke-width="6" stroke-linecap="round"/>'
      + '<rect x="92" y="47" width="16" height="10" rx="3" fill="#6b4422"/>'
      + '<ellipse cx="100" cy="114" rx="40" ry="10" fill="#6b5a48"/><ellipse cx="100" cy="114" rx="32" ry="7" fill="#2f2620"/>') },
    { svg: S('<path d="M100 57V96" stroke="#c9a46a" stroke-width="1.6"/>'), o: [100, 57],
      a: [{ d: 6000, k: [{ t: 0, sx: 1, sy: 1 }, { t: 0.3, sx: 1, sy: 1.7, e: 'ease-in-out' }, { t: 0.45, sx: 1, sy: 1.7 }, { t: 0.8, sx: 1, sy: 1, e: 'ease-in-out' }, { t: 1, sx: 1, sy: 1 }] }] },
    { a: [{ d: 6000, k: [{ t: 0, x: 0, y: 0 }, { t: 0.3, x: 0, y: 27, e: 'ease-in-out' }, { t: 0.45, x: 0, y: 27 }, { t: 0.8, x: 0, y: 0, e: 'ease-in-out' }, { t: 1, x: 0, y: 0 }] }], kids: [
      { svg: S('<path d="M92 96H108L106 110H94Z" fill="#a8693a"/><path d="M92 96H108" stroke="#6b4422" stroke-width="2"/><path d="M93 96Q100 88 107 96" fill="none" stroke="#6b4422" stroke-width="1.4"/>') },
    ] },
    { svg: S('<path d="M60 114V140Q100 150 140 140V114Q100 124 60 114Z" fill="#c8b8a0"/><path d="M118 120Q130 118 140 114V140Q130 144 118 146Z" fill="#ae9e86"/>'
      + [[70, 124], [86, 128], [104, 128], [120, 126], [78, 136], [96, 140], [114, 138], [130, 132]].map(([x, y]) => `<rect x="${x - 6}" y="${y - 3.4}" width="12" height="6.8" rx="2.4" fill="#d9cbb4"/>`).join('')
      + '<path d="M60 114Q100 124 140 114" fill="none" stroke="#e6dac6" stroke-width="3" stroke-linecap="round"/>') },
    { svg: S(spark(46, 46, 4)), o: [46, 46], a: [twinkle(3000, 400, 0.15)] },
  ],
};

// ---------- Ar-Ra'd: thunder, the storm cloud lit by lightning, rain falling
const THUNDER: Living = {
  parts: [
    { svg: SS([glowOf('thG', 104, 84, 70, '#fff6c0', 0.9, 0.1)]), o: [104, 84], op: 0,
      a: [{ d: 4200, k: [{ t: 0, op: 0 }, { t: 0.5, op: 0 }, { t: 0.52, op: 1 }, { t: 0.56, op: 0.2 }, { t: 0.6, op: 0.9 }, { t: 0.72, op: 0 }, { t: 1, op: 0 }] }] },
    { svg: SS([lawn('thL', '#8fd16a', '#b6e690', '<ellipse cx="128" cy="166" rx="22" ry="5.6" fill="#6fb2ee"/><ellipse cx="124" cy="164.6" rx="11" ry="2" fill="#bfe2ff"/>' + tufts([[40, 160], [156, 158], [76, 168]], '#4c9a3a'), 160)]) },
    { svg: S('<path d="M108 92L94 122H106L98 150L124 112H110L120 92Z" fill="#ffd23a"/><path d="M108 92L94 122H100L112 92Z" fill="#fff3a8"/>'), op: 0,
      a: [{ d: 4200, k: [{ t: 0, op: 0 }, { t: 0.5, op: 0 }, { t: 0.52, op: 1 }, { t: 0.56, op: 0.1 }, { t: 0.6, op: 1 }, { t: 0.7, op: 0 }, { t: 1, op: 0 }] }] },
    ...[[60, 100, 0, 900], [78, 108, 380, 960], [132, 102, 700, 880], [148, 110, 200, 1000], [88, 122, 820, 940], [140, 124, 120, 980], [70, 126, 560, 920]]
      .map(([x, y, delay, d]): Part => ({
        svg: S(`<path d="M${x} ${y}l-3 9" stroke="#4a9ce6" stroke-width="3.2" stroke-linecap="round"/>`),
        a: [{ d, delay, k: [{ t: 0, x: 0, y: 0, op: 1 }, { t: 0.86, x: -6, y: 40, op: 1 }, { t: 0.9, x: -7, y: 44, op: 0 }, { t: 0.91, x: 0, y: 0, op: 0 }, { t: 1, x: 0, y: 0, op: 1 }] }],
      })),
    { a: [sway(4, 7400, 0, 'x')], kids: [
      { svg: S(cloud(108, 74, 2.1, '#aebbd0', '#7d8aa3') + cloud(66, 84, 1.2, '#c3cde0', '#8f9cb5') + cloud(146, 86, 1, '#c3cde0', '#8f9cb5')), a: [sway(2, 3000, 0, 'y')] },
    ] },
  ],
};

// ---------- the horse at the gallop, dust and sparks at its hooves (Al-'Adiyat 100:1–4; Sad 38:31)
const HO_C = '#b5652e', HO_D = '#8f4c20', HO_M = '#4a2a18';
const HORSE: Living = {
  parts: [
    { svg: SS([band('hoB', 168, 196, '<path d="M-10 158Q50 148 110 156T210 152V200H-10Z" fill="#f4cf92"/><path d="M-10 172Q60 162 130 172T210 168V200H-10Z" fill="#ecbd78"/>', 0.18)]) },
    ...([[56, 150, 0], [64, 154, 260], [48, 154, 520]] as number[][]).map(([x, y, delay]): Part => ({
      svg: S(`<circle cx="${x}" cy="${y}" r="6" fill="#f6dcae"/>`), o: [x, y], op: 0,
      a: [{ d: 780, delay, k: [{ t: 0, x: 0, y: 0, s: 0.4, op: 0.9 }, { t: 1, x: -34, y: -10, s: 1.6, op: 0, e: 'ease-out' }] }] })),
    ...([[150, 156, 0], [86, 156, 390]] as number[][]).map(([x, y, delay]): Part => ({ svg: S(spark(x, y, 3.4, '#ffb21f')), o: [x, y], op: 0,
      a: [{ d: 780, delay, k: [{ t: 0, s: 0.3, op: 0 }, { t: 0.1, s: 1, op: 1 }, { t: 0.4, s: 0.2, op: 0 }, { t: 1, s: 0.2, op: 0 }] }] })),
    { o: [110, 120], a: [{ d: 520, k: [{ t: 0, r: 0, x: 0, y: 0 }, { t: 0.5, r: -2, x: 0, y: -5, e: 'ease-out' }, { t: 1, r: 0, x: 0, y: 0, e: 'ease-in' }] }], kids: [
      { svg: S(`<path d="M128 118L138 138L132 150M92 120L86 140L94 150" fill="none" stroke="${HO_D}" stroke-width="6.4" stroke-linecap="round" stroke-linejoin="round"/>`) },
      { svg: S(`<path d="M72 100Q56 94 42 102Q52 104 56 110Q46 114 42 124Q58 118 72 108Z" fill="${HO_M}"/>`), o: [72, 102], a: [sway(8, 520, 0)] },
      { svg: S(`<path d="M70 104Q70 92 86 90H124Q138 90 144 98Q150 108 144 118Q138 126 124 126H88Q72 126 70 114Z" fill="${HO_C}"/>`
        + `<path d="M70 112Q74 126 88 126H124Q138 126 144 118Q110 124 70 112Z" fill="${HO_D}"/><path d="M86 94H120" stroke="#d98a50" stroke-width="3.4" stroke-linecap="round"/>`
        + `<path d="M124 96Q130 76 144 66L158 74Q148 84 146 102Z" fill="${HO_C}"/>`
        + `<path d="M84 120L72 136L60 140M134 118L148 130L156 126" fill="none" stroke="${HO_C}" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/>`
        + '<path d="M60 140l-4 1M156 126l3-3" stroke="#3a2416" stroke-width="5" stroke-linecap="round"/>') },
      { o: [148, 74], a: [{ d: 520, k: [{ t: 0, r: 0 }, { t: 0.5, r: 4, e: 'ease-out' }, { t: 1, r: 0, e: 'ease-in' }] }], kids: [
        { svg: S(`<path d="M144 66Q150 56 160 58L172 72Q176 79 170 82Q164 84 160 80L152 76Z" fill="${HO_C}"/><path d="M150 60L152 50L157 60Z" fill="${HO_D}"/>`
          + '<path d="M160 60L170 74" stroke="#fff4e4" stroke-width="3" stroke-linecap="round"/><circle cx="157" cy="66" r="2.4" fill="#2a1a10"/><circle cx="156.3" cy="65.3" r=".8" fill="#fff"/>'
          + '<ellipse cx="170" cy="78" rx="1.4" ry="1" fill="#5a3020"/>') },
      ] },
      { svg: S(`<path d="M148 60Q136 60 128 74Q124 86 122 98Q128 86 134 80Q132 88 134 94Q138 80 146 72Z" fill="${HO_M}"/>`), o: [146, 64], a: [sway(-6, 520, 120)] },
    ] },
  ],
};

// ---------- the scales (Al-Mutaffifin, Al-Qari'ah 101:6–9): weighed fairly, settling level
const SCALE_K = [{ t: 0, v: 0 }, { t: 0.25, v: 1 }, { t: 0.5, v: 0 }, { t: 0.75, v: -0.6 }, { t: 1, v: 0 }];
const SCALES: Living = {
  parts: [
    { svg: S('<ellipse cx="100" cy="164" rx="44" ry="7" fill="#5a3b1a" opacity=".16"/><path d="M80 162H120L114 150H86Z" fill="#b88d1e"/><path d="M80 162H120V166H80Z" fill="#9a7414"/>'
      + '<path d="M98 150V62H102V150Z" fill="#d4a62a"/><path d="M100 62V150" stroke="#fff1b8" stroke-width="1" opacity=".7"/><circle cx="100" cy="56" r="6" fill="#d4a62a"/><circle cx="98.4" cy="54.4" r="2" fill="#fff1b8"/>') },
    { svg: S('<path d="M50 66H150" stroke="#b88d1e" stroke-width="5" stroke-linecap="round"/><circle cx="100" cy="66" r="4.4" fill="#f0c14a"/><circle cx="50" cy="66" r="3" fill="#f0c14a"/><circle cx="150" cy="66" r="3" fill="#f0c14a"/>'),
      o: [100, 66], a: [{ d: 6400, k: SCALE_K.map(({ t, v }): Key => ({ t, r: v * 6, e: 'ease-in-out' })) }] },
    ...([[50, -1], [150, 1]] as number[][]).map(([x, sgn]): Part => ({
      a: [{ d: 6400, k: SCALE_K.map(({ t, v }): Key => ({ t, x: 0, y: f(sgn * v * 5.2), e: 'ease-in-out' })) }],
      svg: S(`<path d="M${x} 66L${x - 18} 112M${x} 66L${x + 18} 112M${x} 66V112" stroke="#9a7414" stroke-width="1.2"/>`
        + `<path d="M${x - 24} 112H${x + 24}Q${x + 20} 126 ${x} 126Q${x - 20} 126 ${x - 24} 112Z" fill="#d4a62a"/><path d="M${x - 24} 112H${x + 24}" stroke="#f0c14a" stroke-width="2.4" stroke-linecap="round"/>`
        + (sgn < 0 ? `<path d="M${x - 12} 112Q${x} 100 ${x + 12} 112Z" fill="#f3c351"/>` + [[-6, 108], [0, 106], [6, 108], [-2, 110]].map(([dx, y]) => `<ellipse cx="${x + dx}" cy="${y}" rx="2.4" ry="1.6" fill="#e0aa3a"/>`).join('')
          : `<rect x="${x - 12}" y="102" width="10" height="10" rx="2" fill="#8a8f9a"/><rect x="${x + 2}" y="104" width="9" height="8" rx="2" fill="#a3a8b3"/><rect x="${x - 10}" y="98" width="6" height="4" rx="1" fill="#8a8f9a"/>`)) })),
    { svg: S(spark(64, 40, 4)), o: [64, 40], a: [twinkle(2800, 300, 0.15)] },
    { svg: S(spark(140, 36, 3.4)), o: [140, 36], a: [twinkle(3200, 1500, 0.15)] },
  ],
};

/** The surahs' own living pictures by id. */
export const SURAH_LIVING: Record<string, Living> = {
  cow: COW, bee: BEE, ant: ANT, web: WEB, cave: CAVE, elephant: ELEPHANT, fig: FIG, pen: PEN, moon: MOON, camel: CAMEL,
  ark: ARK, judi: JUDI, she: SHE, hoopoe: HOOPOE, kaaba: KAABA, niche: NICHE, whale: WHALE, well: WELL, thunder: THUNDER, horse: HORSE, scales: SCALES,
};
/** Which pictures open each surah's unit (its first part first). */
export const SURAH_PICS: Record<number, string[]> = {
  2: ['cow'], 3: ['kaaba'], 7: ['she'], 10: ['whale'], 11: ['judi'], 12: ['well'], 13: ['thunder'], 16: ['bee'], 18: ['cave'], 22: ['kaaba'],
  23: ['ark'], 24: ['niche'], 27: ['ant', 'hoopoe'], 29: ['web', 'ark'], 37: ['whale'], 38: ['horse'], 54: ['moon', 'ark'], 68: ['pen'], 71: ['ark'],
  83: ['scales'], 88: ['camel'], 91: ['sun', 'she'], 95: ['fig'], 100: ['horse'], 101: ['scales'], 105: ['elephant'], 106: ['kaaba'],
};
