// Costume sketches on today's look (owner pick 2026-12-23, cleaned): 4 everyday outfits from the Ummah + 3 rare
// costumes that read by their silhouette. Sketch level: front view only, no motion. ?only=n for one card.
import { DEFAULT, figureSvg, normalize, setAnime, type Fig } from '../src/ui/figure';
import * as F from '../src/ui/figure';
setAnime(true);
(F as any).setClean(true);
const q = new URLSearchParams(location.search);

type Layers = { behind?: string; mid?: string; over?: string; back?: string; top?: string };
/** End of the group that opens at i. */
function groupEnd(s: string, i: number) {
  const re = /<g[\s>]|<\/g>/g; re.lastIndex = i; let d = 0;
  for (let m = re.exec(s); m; m = re.exec(s)) { d += m[0] === '</g>' ? -1 : 1; if (!d) return m.index + 4; }
  return s.length;
}
/** The character with costume layers: behind the robe, over the robe (under the arms), over the arms, behind the
 *  head, over the head. All in the figure's own u units. */
function dress(f: Partial<Fig>, size: number, L: Layers, recolor: [string, string][] = []) {
  let s = figureSvg(normalize({ ...DEFAULT, ...f } as Fig), { still: true, plain: true, size } as any);
  for (const [a, b] of recolor) s = s.split(a).join(b).split(a.toLowerCase()).join(b);
  const m = /<g class="fg-bob"><g transform="([^"]+)">/.exec(s)!;
  const T = m[1], g = (x?: string) => (x ? `<g transform="${T}">${x}</g>` : '');
  const iBody = m.index + m[0].length;
  const iFront = s.indexOf('<g class="fg-arms">', iBody), iFrontEnd = groupEnd(s, iFront);
  const iHead = s.indexOf('<g class="fg-head">'), iHeadEnd = groupEnd(s, iHead);
  const ins: [number, string][] = [[iHeadEnd, g(L.top)], [iHead, g(L.back)], [iFrontEnd, L.over ?? ''], [iFront, L.mid ?? ''], [iBody, L.behind ?? '']];
  for (const [i, x] of ins) s = s.slice(0, i) + x + s.slice(i);
  return s.replace('<svg ', '<svg style="overflow:visible" ');
}

let uid = 0;
const id = () => `cs${++uid}`;
/** His one-step cel shading: the shape in its shade, the lit colour over it moved up-left, inside the shape. */
const cel = (d: string, l: string, sh: string, o = 3.5) => { const c = id(); return `<clipPath id="${c}"><path d="${d}"/></clipPath><path d="${d}" fill="${sh}"/><g clip-path="url(#${c})"><path d="${d}" fill="${l}" transform="translate(${-o} ${-o})"/></g>`; };
const clip = (shape: string, inner: string) => { const c = id(); return `<clipPath id="${c}">${shape}</clipPath><g clip-path="url(#${c})">${inner}</g>`; };
const st = (d: string, c: string, w = 3.5, extra = '') => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"${extra}/>`;
const rr = (x: number, y: number, w: number, h: number, r: number, c: string) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${c}"/>`;
const ell = (cx: number, cy: number, rx: number, ry: number, c: string, extra = '') => `<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" fill="${c}"${extra}/>`;
const ellD = (cx: number, cy: number, rx: number, ry: number) => `M${cx - rx},${cy} A${rx},${ry} 0 1 0 ${cx + rx},${cy} A${rx},${ry} 0 1 0 ${cx - rx},${cy} Z`;
const TM = 'M-66,124 A66,66 0 0 1 66,124 L72,188 Q72,204 56,204 L-56,204 Q-72,204 -72,188 Z';
const TK = 'M-56,116 A56,56 0 0 1 56,116 L62,158 Q62,174 46,174 L-46,174 Q-62,174 -62,158 Z';
const range = (a: number, b: number, s: number) => { const r: number[] = []; for (let x = a; x <= b; x += s) r.push(x); return r; };
/** A hood round the face: a ring (face hole cut out), shaded. */
const hood = (l: string, sh: string, kid = false, extra = '') => {
  const d = ellD(0, -6, 62, 66) + ' ' + ellD(0, 14, 41, kid ? 45 : 46), c = id();
  return `<clipPath id="${c}"><path d="${d}" clip-rule="evenodd"/></clipPath><path d="${d}" fill="${sh}" fill-rule="evenodd"/><g clip-path="url(#${c})"><path d="${d}" fill="${l}" fill-rule="evenodd" transform="translate(-3.5 -3.5)"/>${extra}</g>`;
};

const MAN: Partial<Fig> = { body: 0, skin: 2, hair: 1, beard: 1, head: 0, headC: 0, outfit: 0, outC: 2, hold: 0 };
const WOMAN: Partial<Fig> = { body: 1, skin: 1, head: 2, headC: 6, outfit: 3, outC: 9, hold: 0, beard: 0 };
const BOY: Partial<Fig> = { body: 2, skin: 4, hair: 2, hairC: 0, head: 0, outfit: 0, outC: 5, hold: 0, beard: 0 };
const GIRL: Partial<Fig> = { body: 3, skin: 3, hair: 4, hairC: 1, head: 0, outfit: 3, outC: 8, hold: 0, beard: 0 };

type C = { n: string; w?: string; t: string; draw: (size: number) => string };

// 1. Kurdistan: shal u shapik
const kurd = (size: number) => {
  const S = '#8C7C64', SD = '#6F604A', R = '#C8413C', RD = '#9C2D2D', G = '#F0C24E';
  const TR = 'M-66,146 C-104,160 -112,192 -76,201 L-62,207 L-24,207 L-18,196 Q0,188 18,196 L24,207 L62,207 L76,201 C112,192 104,160 66,146 Z';
  const mid = cel(TR, S, SD) + st('M-88,172 Q-74,182 -80,196 M-56,168 Q-44,184 -50,200 M88,172 Q74,182 80,196 M56,168 Q44,184 50,200', SD)
    + rr(-64, 198, 42, 10, 5, SD) + rr(22, 198, 42, 10, 5, SD)
    + `<path d="M-21,61 L0,104 L21,61 Q0,69 -21,61 Z" fill="#FFFFFF"/>` + st('M-21,61 L0,104 L21,61', SD, 4) + st('M0,104 L0,134', SD, 3)
    + cel('M-71,130 Q0,140 71,130 L72,160 Q0,170 -72,160 Z', R, RD) + st('M-71,140 Q0,150 71,140 M-71,150 Q0,160 71,150', G, 3)
    + cel('M30,160 L42,159 L48,190 L33,193 Z', R, RD) + st('M34,193 L33,201 M38,192 L38,200 M42,191 L43,199 M46,190 L47,198', G, 2.4);
  const wrapShape = `${rr(-58, -60, 116, 34, 17, '#000')}${ell(0, -62, 54, 24, '#000')}`;
  const top = rr(-58, -60, 116, 34, 17, RD) + ell(0, -63, 54, 24, R)
    + clip(wrapShape, range(-50, 50, 13).map((x, i) => range(-82, -30, 11).map((y, j) => ell(x + ((j % 2) * 6.5), y, 2.3, 2.3, '#FFF3E6')).join('')).join(''))
    + st('M-48,-50 Q0,-70 50,-52', RD, 5) + st('M-40,-74 Q-4,-88 34,-76', RD, 4.5)
    + [-58, -54, -50].map((x, i) => st(`M${x},-34 L${x - 2},${-14 + i * 3}`, R, 3.4) + ell(x - 2, -12 + i * 3, 2.6, 2.6, '#FFF3E6')).join('');
  return dress({ ...MAN }, size, { mid, top }, [['#E2C08E', S], ['#CCA46C', SD]]);
};

// 2. Somalia: dirac and garbasaar (the garbasaar is the shawl over her head, one end falling longer over a shoulder)
const dirac = (size: number) => {
  const P = '#E0508A', PD = '#BF3A70', G = '#F4BF45', GD = '#D99E22';
  const DR = 'M-57,90 Q-82,150 -92,200 Q-62,212 -31,204 Q0,214 31,204 Q62,212 92,200 Q82,150 57,90 Z';
  const flower = (x: number, y: number) => [0, 72, 144, 216, 288].map((a) => ell(x + 4 * Math.cos(a * Math.PI / 180), y + 4 * Math.sin(a * Math.PI / 180), 2.4, 2.4, '#FFFFFF', ' opacity=".6"')).join('') + ell(x, y, 1.8, 1.8, G);
  const mid = `<path d="M-86,194 Q0,214 86,194 L84,210 Q0,222 -84,210 Z" fill="#8E2350"/>` + cel(DR, P, PD)
    + clip(`<path d="${DR}"/>`, range(-80, 80, 26).map((x) => range(112, 200, 24).map((y, j) => flower(x + (j % 2) * 13, y)).join('')).join(''));
  const TL = 'M40,70 Q66,64 78,96 L84,190 Q76,198 66,192 L60,120 Q54,96 40,92 Z';
  const top = cel(TL, G, GD) + st('M64,104 L70,186', '#FFFFFF', 2.6, ' stroke-dasharray="1 6" opacity=".9"')
    + st('M68,194 L67,203 M73,195 L73,204 M78,195 L79,204 M83,193 L84,202', GD, 2.4);
  return dress({ ...WOMAN, headC: 7 }, size, { mid, top }, [['#7E63E0', P], ['#6549C4', PD], ['#EBD3AC', G], ['#D6BA8C', GD]]);
};

// 3. Kashmir: the pheran
const pheran = (size: number) => {
  const W = '#4E5260', WD = '#393C48', R = '#D9733B', L = '#EAE3D5', LD = '#D2C8B3';
  const PH = 'M-56,116 A56,56 0 0 1 56,116 L71,148 Q74,162 60,162 L-60,162 Q-74,162 -71,148 Z';
  const mid = cel('M-62,150 L-62,166 Q-62,174 -52,174 L-9,174 L-6,166 Q0,161 6,166 L9,174 L52,174 Q62,174 62,166 L62,150 Z', L, LD)
    + cel(PH, W, WD) + clip(`<path d="${PH}"/>`, range(-70, 70, 9).map((x) => range(64, 160, 9).map((y) => st(`M${x},${y} l3,3`, ((x + y) / 9) % 2 ? '#5D6272' : '#444855', 1.6)).join('')).join(''))
    + st('M-24,62 Q0,76 24,62', R, 6) + st('M0,72 L0,100', R, 4) + st('M-71,153 Q0,163 71,153', R, 4.5);
  const cuff = (sd: number) => cel(`M${sd * 44},122 L${sd * 72},126 L${sd * 84},168 Q${sd * 66},174 ${sd * 46},168 Z`, W, WD) + st(`M${sd * 82},164 Q${sd * 66},170 ${sd * 48},164`, R, 3.5);
  const over = cuff(-1) + cuff(1);
  return dress({ ...BOY }, size, { mid, over }, [['#3A3D4A', W], ['#2A2C36', WD]]);
};

// 4. East Turkestan (Uyghur): atlas dress and doppa
const atlas = (size: number) => {
  const R = '#D1435A', RD = '#B12F46', Y = '#F6C445', Wh = '#FFF4DC';
  const DG = 'M-53,98 Q-68,130 -76,162 Q-40,172 0,166 Q40,172 76,162 Q68,130 53,98 Z';
  const flame = (x: number) => range(56, 176, 16).map((y) => `<path d="M${x - 7},${y + 9} L${x},${y} L${x + 7},${y + 9} L${x + 4},${y + 9} L${x},${y + 5} L${x - 4},${y + 9} Z" fill="${Y}"/>`).join('') + st(`M${x},54 L${x},176`, Wh, 1.6, ' opacity=".7" stroke-dasharray="3 5"');
  const shape = `<path d="${TK}"/><path d="${DG}"/>`;
  const braid = (sd: number) => range(0, 6, 1).map((k) => ell(sd * (40 + k * 1.2), 44 + k * 13, 8, 8.5, k % 2 ? '#472B19' : '#5E3B24')).join('') + ell(sd * 48, 128, 5, 4, Y);
  const mid = cel('M-62,152 L-62,166 Q-62,174 -52,174 L-9,174 L-6,166 Q0,161 6,166 L9,174 L52,174 Q62,174 62,166 L62,152 Z', '#7A2A3E', '#5E1F30')
    + cel(DG, R, RD) + clip(shape, range(-66, 66, 22).map(flame).join('')) + st('M-53,98 Q0,104 53,98', RD, 3);
  const over = braid(-1) + braid(1);
  const D = 'M-34,-56 L-30,-84 Q0,-90 30,-84 L34,-56 Q0,-62 -34,-56 Z';
  const almond = (sd: number) => `<path d="M${sd * 16},-64 C${sd * 27},-71 ${sd * 23},-83 ${sd * 14},-81 C${sd * 8},-79 ${sd * 8},-71 ${sd * 16},-64 Z" fill="#FFFFFF"/>`;
  const top = cel(D, '#2A2C36', '#1C1D24') + st('M0,-88 L0,-60', '#4A4D5A', 3) + almond(-1) + almond(1)
    + st('M-34,-58 Q0,-64 34,-58', '#FFFFFF', 2.2, ' stroke-dasharray="1 5"');
  return dress({ ...GIRL }, size, { mid, top, over });
};

// 5. Rare: the date palm (fronds arch out and droop like a fountain; trunk rings, not a lattice, so it never reads as a pineapple)
const palm = (size: number) => {
  const B = '#A87A4C', BD = '#8A5F38', LF = '#3EAF5C', LFD = '#2A8C47', DT = '#E8963A', DTD = '#C4721F';
  // A frond in local units pointing right from the crown: a tapered arch whose lower edge is combed into leaflets.
  const frond = (a: number, len: number, droop: number, mir: number) => {
    const pt = (t: number) => [len * t, -26 * Math.sin(Math.PI * t * .8) + droop * t * t];
    const up: number[][] = [], lo: number[][] = [];
    for (let k = 0; k <= 10; k++) { const t = k / 10, [x, y] = pt(t), w = 13 * (1 - t) + 2.5; up.push([x, y - w * .6]); lo.push([x + (k % 2 ? 4 : 0), y + w * (k % 2 ? 2.1 : .7)]); }
    const d = 'M' + up.map((p) => p.map((v) => v.toFixed(1)).join(',')).join(' L') + ' L' + lo.reverse().map((p) => p.map((v) => v.toFixed(1)).join(',')).join(' L') + ' Z';
    const rib = 'M' + range(0, 10, 1).map((k) => pt(k / 10).map((v) => v.toFixed(1)).join(',')).join(' L');
    return `<g transform="translate(0,-60) scale(${mir},1) rotate(${a})">${cel(d, LF, LFD, 2.6)}${st(rib, '#86DB95', 2.2)}</g>`;
  };
  const fronds = [[-2, 132, 84], [-26, 124, 62], [-52, 106, 40]].map(([a, l, d]) => frond(a, l, d, 1) + frond(a, l, d, -1)).join('') + frond(-84, 64, 14, 1) + frond(-96, 60, 12, -1);
  const rings = (y0: number, y1: number) => range(y0, y1, 15).map((y, j) => st(`M-90,${y} Q0,${y + 8} 90,${y}`, BD, 3.2) + range(-80, 80, 32).map((x) => st(`M${x + (j % 2) * 16},${y + 2} l-3,8`, BD, 2.6)).join('')).join('');
  const mid = clip(`<path d="${TM}"/>`, rings(72, 204));
  const bunch = (sd: number) => range(0, 9, 1).map((k) => { const r = Math.floor(k / 3), c = k % 3; return ell(sd * (52 + c * 8 - r * 2), -36 + r * 10 + (c % 2) * 3, 5.2, 6.6, (k + r) % 2 ? DTD : DT); }).join('') + st(`M${sd * 56},-58 Q${sd * 58},-48 ${sd * 60},-40`, '#7A5A2E', 2.4);
  const back = fronds + cel(ellD(0, -6, 62, 66), LF, LFD);
  const top = hood(LF, LFD, false, range(-60, 60, 20).map((x) => st(`M${x},-80 Q${x * 1.08},-40 ${x * 1.2},4`, LFD, 3)).join('')) + bunch(-1) + bunch(1);
  return dress({ ...MAN, hair: 0 }, size, { mid, back, top }, [['#E2C08E', B], ['#CCA46C', BD]]);
};

// 6. Rare: the rain cloud (rain is mercy): a cloud sits on her head, strands of raindrops hang round her face
const cloud = (size: number) => {
  const C = '#DCE6F2', CD = '#A7BCD6', RB = '#2F86D6', HB = '#A9CFF5', HBD = '#8AB6E6';
  const puffs: number[][] = [[-76, -72, 20], [-52, -92, 28], [-16, -108, 34], [24, -106, 32], [58, -88, 27], [80, -68, 18]];
  const drop = (x: number, y: number, r: number, c = RB) => `<path d="M${x},${y - r * 1.9} Q${x + r * 1.1},${y - r * .2} ${x},${y + r} Q${x - r * 1.1},${y - r * .2} ${x},${y - r * 1.9} Z" fill="${c}"/>`;
  const base = `<rect x="-92" y="-82" width="184" height="26" rx="13" fill="${CD}"/>`;
  const top = base + puffs.map(([x, y, r]) => ell(x, y, r, r, CD)).join('') + `<rect x="-95" y="-85" width="184" height="24" rx="12" fill="${C}"/>` + puffs.map(([x, y, r]) => ell(x - 3, y - 3, r - 2, r - 2, C)).join('')
    + [[-84, 3], [-68, 4], [68, 4], [84, 3]].map(([x, n]) => st(`M${x},-58 L${x},${-58 + n * 15}`, CD, 1.8) + range(1, n, 1).map((k) => drop(x, -58 + k * 15, 4.4)).join('')).join('');
  const mid = clip(`<path d="${TM}"/>`, range(-60, 60, 28).map((x) => range(96, 196, 30).map((y, j) => drop(x + (j % 2) * 14, y, 3.6, '#FFFFFF')).join('')).join(''));
  return dress({ ...WOMAN, headC: 7, outC: 7 }, size, { mid, top }, [['#EBD3AC', HB], ['#D6BA8C', HBD]]);
};

// 7. Rare: the camel (its neck rises from the hump on his shoulder; the head looks over him, sleepy, with a droopy lip)
const camel = (size: number) => {
  const S = '#E2C08E', SD = '#CCA46C', BL = '#F7E8C8', R = '#D1435A', RD = '#B12F46', E = '#5A3A20';
  const neck = 'M34,70 Q34,0 40,-60 Q42,-92 28,-104 L60,-110 Q74,-84 70,-50 Q66,10 66,74 Z';
  const back = cel(ellD(64, 46, 36, 30), S, SD) + cel('M30,40 Q64,20 98,44 L96,56 Q64,34 32,52 Z', R, RD)
    + range(0, 3, 1).map((k) => { const x = 40 + k * 18, y = 50 - Math.sin((k + .5) / 3 * Math.PI) * 6; return st(`M${x},${y} L${x},${y + 8}`, RD, 1.8) + ell(x, y + 11, 3, 4, R); }).join('')
    + cel(neck, S, SD)
    + `<g transform="translate(30 -108) scale(1.25) translate(-30 108)">` + cel(ellD(38, -122, 30, 20), S, SD) + cel(ellD(2, -112, 30, 17), S, SD) + cel(ellD(-24, -106, 12, 11), S, SD)
    + cel(ellD(-12, -95, 16, 7.5), BL, SD) + cel('M54,-134 Q62,-150 70,-140 Q68,-130 60,-128 Z', S, SD)
    + range(0, 4, 1).map((k) => ell(30 + k * 7, -141 + Math.abs(k - 1.5) * 1.5, 5, 4.5, SD)).join('')
    + ell(30, -125, 8, 7, '#FFFFFF') + ell(28, -124, 4, 4.5, E) + `<path d="M21,-127 Q30,-136 39,-127 L39,-129 Q30,-140 21,-129 Z" fill="${SD}"/>` + st('M21,-127 Q30,-134 39,-127', E, 2.6)
    + st('M-32,-114 Q-29,-110 -32,-106', E, 2.4) + st('M-34,-101 Q-22,-99 -10,-102', E, 2.2)
    + st('M-26,-118 Q8,-126 46,-116', R, 4) + st('M0,-121 L0,-104', R, 3.2) + [-18, -4, 10].map((x) => st(`M${x},-104 L${x},-96`, R, 1.8) + ell(x, -92, 3, 4.2, R)).join('') + '</g>';
  const mid = ell(0, 134, 32, 30, BL) + st('M-44,82 Q0,104 44,82', R, 3.4) + [-30, -10, 10, 30].map((x) => `<path d="M${x - 3},${91 - Math.abs(x) * .2} Q${x},${102 - Math.abs(x) * .2} ${x + 3},${91 - Math.abs(x) * .2} Z" fill="${R}"/>`).join('');
  const top = hood(S, SD, true) + range(-24, 24, 12).map((x) => ell(x, -70 + Math.abs(x) * .15, 8, 7, SD)).join('');
  return dress({ ...BOY, hair: 0, outC: 2 }, size, { mid, back, top });
};

const EVERY: C[] = [
  { n: 'Shal u shapik', w: 'Kurdistan', t: 'Very full trousers gathered at the ankle, a short matching jacket, a wide striped sash, the fringed jamadani wrap.', draw: kurd },
  { n: 'Dirac and garbasaar', w: 'Somalia', t: 'A long light dress over its underskirt; the garbasaar shawl over the head and down one shoulder.', draw: dirac },
  { n: 'Pheran', w: 'Kashmir', t: 'A loose woollen pheran to below the knee, round collar, plain for boys; long sleeves, so his hands hide inside to keep warm.', draw: pheran },
  { n: 'Atlas dress and doppa', w: 'Uyghur, East Turkestan', t: "Atlas silk's flame stripes, a dress that flares from the waist, a black doppa with white almonds, long plaits.", draw: atlas },
];
const RARE: C[] = [
  { n: 'Date palm', t: 'Fronds arch out from a green crown, the robe is the trunk, dates hang on both sides.', draw: palm },
  { n: 'Rain cloud', t: 'A cloud sits on her head with strands of raindrops round her face; drops on the robe. Rain is mercy.', draw: cloud },
  { n: 'Camel', t: "The camel's neck rises from the hump on his shoulder; its sleepy head looks over him. Red tassels on the bridle.", draw: camel },
];

const g = document.getElementById('g')!;
const only = q.get('only');
const card = (c: C, rare: boolean, big = 330) => `<div class="card"><div class="stage">${c.draw(big)}</div><div class="n">${c.n}</div>${c.w ? `<div class="w">${c.w}</div>` : ''}<div class="t">${c.t}</div>`
  + `<div class="sm">${rare ? `<div class="sw blk">${c.draw(48)}<b>shape</b></div>` : ''}<div class="sw">${c.draw(48)}<b>48 px</b></div><div class="sd">${c.draw(48)}<b>48 px</b></div><div class="sw">${c.draw(72)}<b>72 px</b></div></div></div>`;
if (only !== null) {
  const all = [...EVERY, ...RARE], c = all[+only];
  g.innerHTML = `<div class="row">${card(c, +only >= 4, +(q.get('size') ?? 520))}</div>`;
} else {
  g.innerHTML = `<h1>Costume sketches</h1><p class="sub">On today's look (cleaned). Front view, sketch level: no angles, motion or finish yet. Pick the ones you like and only those get finished.</p>`
    + `<h2>Everyday, from across the Muslim world</h2><div class="row">${EVERY.map((c) => card(c, false)).join('')}</div>`
    + `<h2>Rare, each recognisable by its shape alone</h2><div class="row rare">${RARE.map((c) => card(c, true)).join('')}</div>`
    + `<ul><li>Not repeated: the wardrobe already has the bisht, djellaba, shalwar kameez, abaya, kaftan, boubou, baju koko, kanzu, dishdasha, futa and chapan.</li>`
    + `<li>Rulebook (17 to 19): the face always shows, one main colour and one accent, each reads as a filled shape at 48 px, his own one-step shading.</li></ul>`;
}
(window as any).__ready = true;
