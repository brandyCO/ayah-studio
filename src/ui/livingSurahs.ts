// Living pictures of the surahs' own names and stories (owner 2026-12-02: "don't we have a lot of stories … that we can
// create these beautiful little animations for?"; picked "Names and stories, things only"): a surah's unit on the
// Learn path opens with the thing its name or story is about — the cow, the bee, the ant, the spider, the cave, the
// elephant, the fig, the pen, the moon, the camel… — drawn like the rest of the set (livingPics.ts) and never with
// people, prophets, Companions, angels or anything of the unseen. Each melts into the path, no frame.
import {
  S, SS, band, bloom, cloud, glowOf, lawn, mote, pulse, shadowOf, spark, stem, sway, tufts, twinkle,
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
const CM_C = '#e0a96a', CM_D = '#c98d50', CM_H = '#f2c993';
const CAMEL: Living = {
  parts: [
    { svg: SS([band('cmB', 170, 198,
      '<path d="M-10 162Q50 148 110 158T210 154V200H-10Z" fill="#f4cf92"/><path d="M-10 176Q60 164 130 176T210 172V200H-10Z" fill="#ecbd78"/>'
      + '<path d="M24 158Q50 152 76 156" fill="none" stroke="#fde3b4" stroke-width="2.4" stroke-linecap="round"/>', 0.18), shadowOf('cmS', 108, 162, 50, 6, 0.22, '#7a4b16')]) },
    { svg: S(`<path d="M88 126L90 146Q88 156 92 160" fill="none" stroke="${CM_D}" stroke-width="7" stroke-linecap="round"/><path d="M140 124L142 146Q140 156 144 160" fill="none" stroke="${CM_D}" stroke-width="7" stroke-linecap="round"/>`
      + '<ellipse cx="93" cy="161" rx="6" ry="2.6" fill="#a87440"/><ellipse cx="145" cy="161" rx="6" ry="2.6" fill="#a87440"/>') },
    { svg: S(`<path d="M150 104Q160 114 156 130" fill="none" stroke="${CM_D}" stroke-width="3" stroke-linecap="round"/><path d="M153 128Q155 138 160 129Z" fill="#9a6332"/>`), o: [150, 104], a: [sway(10, 2800, 400)] },
    // body and hump
    { svg: S(`<path d="M72 108Q74 96 88 94Q98 70 116 70Q134 72 140 92Q152 98 152 114Q150 128 136 130H84Q70 128 72 108Z" fill="${CM_C}"/>`
      + `<path d="M72 112Q76 130 86 130H136Q148 128 151 118Q112 128 72 112Z" fill="${CM_D}"/>`
      + `<path d="M98 80Q106 72 118 72" fill="none" stroke="${CM_H}" stroke-width="4" stroke-linecap="round"/>`) },
    // the saddle cloth, its tassels swinging
    { svg: S('<path d="M94 92Q116 82 140 94L136 114Q116 108 98 114Z" fill="#d9534f"/><path d="M96 98Q116 90 138 100M97 106Q116 100 137 108" fill="none" stroke="#f6c453" stroke-width="2"/>'
      + '<path d="M94 92Q116 82 140 94" fill="none" stroke="#2f8a7e" stroke-width="3" stroke-linecap="round"/>') },
    ...([[100, 113, 0], [110, 110, 300], [120, 110, 600], [130, 112, 900]] as number[][]).map(([x, y, delay]): Part => ({
      svg: S(`<path d="M${x} ${y}v6" stroke="#2f8a7e" stroke-width="1.6"/><circle cx="${x}" cy="${y + 8}" r="2.4" fill="${delay % 600 ? '#f6c453' : '#2f8a7e'}"/>`), o: [x, y], a: [sway(14, 2200, delay)] })),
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
  ],
};

/** The surahs' own living pictures by id. */
export const SURAH_LIVING: Record<string, Living> = {
  cow: COW, bee: BEE, ant: ANT, web: WEB, cave: CAVE, elephant: ELEPHANT, fig: FIG, pen: PEN, moon: MOON, camel: CAMEL,
};
/** Which pictures open each surah's unit (its first part first). */
export const SURAH_PICS: Record<number, string[]> = {
  2: ['cow'], 16: ['bee'], 18: ['cave'], 27: ['ant'], 29: ['web'], 54: ['moon'], 68: ['pen'], 88: ['camel'], 95: ['fig'], 105: ['elephant'],
};
