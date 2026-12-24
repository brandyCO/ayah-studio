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
type DO = { pose?: string; xp?: string; turn?: number; arms?: [F.ArmS | null, F.ArmS | null]; after?: (hands: ([number, number] | null)[]) => string };
function dress(f: Partial<Fig>, size: number, L: Layers, recolor: [string, string][] = [], o: DO = {}) {
  const fig = normalize({ ...DEFAULT, ...f } as Fig);
  const fa = o.arms ? F.figureArms(fig, o.arms, o.xp as any) : null;
  let s = fa ? fa.svg.replace('<svg viewBox="0 0 200 262"', `<svg viewBox="0 0 200 262" width="${size}" height="${Math.round(size * 1.31)}"`)
    : figureSvg(fig, { still: true, plain: true, size, ...o } as any);
  for (const [a, b] of recolor) s = s.split(a).join(b).split(a.toLowerCase()).join(b);
  const m = /<g class="fg-bob"><g transform="([^"]+)">/.exec(s)!;
  const T = m[1], g = (x?: string) => (x ? `<g transform="${T}">${x}</g>` : '');
  const iBody = m.index + m[0].length;
  const iHead = s.indexOf('<g class="fg-head">'), iHeadEnd = groupEnd(s, iHead);
  // A turned figure has no arms group: what goes over the robe goes just before the head.
  const iFront = s.indexOf('<g class="fg-arms">', iBody), iFrontEnd = iFront < 0 ? -1 : groupEnd(s, iFront);
  const ins: [number, string][] = iFront < 0
    ? [[iHeadEnd, g(L.top)], [iHead, g(L.back) + g((L.mid ?? '') + (L.over ?? ''))], [iBody, L.behind ?? '']]
    : [[iHeadEnd, g(L.top)], [iHead, g(L.back)], [iFrontEnd, L.over ?? ''], [iFront, L.mid ?? ''], [iBody, L.behind ?? '']];
  for (const [i, x] of ins.sort((a, b) => b[0] - a[0])) s = s.slice(0, i) + x + s.slice(i);
  if (o.after && fa) s = s.replace(/<\/svg>$/, o.after(fa.hands) + '</svg>');
  return s.replace('<svg ', '<svg style="overflow:visible" ');
}

/** dress() where 'behind' may use TT for the body's own transform. */
function dressT(f: Partial<Fig>, size: number, L: Layers, recolor: [string, string][] = [], o: DO = {}) {
  const probe = figureSvg(normalize({ ...DEFAULT, ...f } as Fig), { still: true, plain: true, size, ...o } as any);
  const T = /<g class="fg-bob"><g transform="([^"]+)">/.exec(probe)![1];
  return dress(f, size, { ...L, behind: L.behind?.split('TT').join(T) }, recolor, o);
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

type C = { n: string; w?: string; t: string; draw: (size: number) => string; back?: (size: number) => string };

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

// 5. Rare: the date palm, a whole suit. The onesie is the trunk: rows of frond bases all over the body (brown, so it
// never reads as a pineapple); the hood is the crown, a ring of short leaf bases round his face and five fat fronds
// arching out; dates hang in two bunches. He offers you one (dates for iftar). Main colour brown, accent the green crown.
const PB = '#A9784A', PBD = '#875A33', PBL = '#C8955F', PL = '#42B05E', PLD = '#2C8C48', PLL = '#7ED68E', PD = '#E8913A', PDD = '#B86A1E';
// One fat frond in local units pointing right: a wide soft leaf that arches and droops at the tip, its lower edge in
// three shallow scallops (the leaflets), a light rib along it.
const fatFrond = (len: number, droop: number, w: number) => {
  const pt = (t: number) => [len * t, -22 * Math.sin(Math.PI * t * .85) + droop * t * t * t];
  const N = 24, up: number[][] = [], lo: number[][] = [];
  for (let k = 0; k <= N; k++) {
    const t = k / N, [x, y] = pt(t), [x2, y2] = pt(Math.min(1, t + .01)), dx = x2 - x, dy = y2 - y, l = Math.hypot(dx, dy) || 1;
    const nx = -dy / l, ny = dx / l, hw = w * Math.pow(Math.sin(Math.PI * Math.pow(t, .75)), .9) * (1 - t * .35) + .5;
    const sc = 1 - .28 * Math.pow(Math.abs(Math.sin(Math.PI * 3.5 * t)), 3) * (t > .12 ? 1 : 0);
    up.push([x + nx * hw * .45, y + ny * hw * .45]); lo.push([x - nx * hw * sc, y - ny * hw * sc]);
  }
  const f = (p: number[]) => `${p[0].toFixed(1)},${p[1].toFixed(1)}`;
  const d = `M${up.map(f).join(' L')} L${lo.reverse().map(f).join(' L')} Z`;
  const rib = 'M' + range(0, 20, 1).map((k) => f(pt(k / 24))).join(' L');
  return cel(d, PL, PLD, 3.4) + st(rib, PLL, 2.8);
};
const palmCrown = (back: boolean) => {
  const fr = (x: number, y: number, a: number, mir: number, len: number, droop: number, w: number) => `<g transform="translate(${x} ${y}) scale(${mir} 1) rotate(${a})">${fatFrond(len, droop, w)}</g>`;
  const fronds = fr(-8, -66, -4, -1, 120, 64, 40) + fr(8, -66, -4, 1, 120, 64, 40) + fr(-4, -72, -42, -1, 100, 46, 36) + fr(4, -72, -42, 1, 100, 46, 36) + fr(0, -74, -82, 1, 66, 30, 32);
  const bunch = (sd: number) => {
    const stem = st(`M${sd * 54},-44 Q${sd * 59},-38 ${sd * 60},-30`, '#C79A3E', 3.6);
    const dates = [[0, 0], [-8, 6], [8, 6], [0, 12], [-8, 18], [8, 18], [0, 24]].map(([dx, dy]) => {
      const x = sd * 60 + dx, y = -28 + dy;
      return ell(x, y, 6.4, 8, PDD) + ell(x - 1.2, y - 1.4, 5, 6.4, PD) + ell(x - 2.2, y - 4, 1.6, 2.2, '#F8C27A');
    }).join('');
    return stem + dates;
  };
  // The hood is the top of the trunk (its rings), the fronds spring from its crown.
  const rings = range(-72, 60, 24).map((y) => `<path d="M-70,${y + 10} Q0,${y + 20} 70,${y + 10} L70,${y + 15} Q0,${y + 25} -70,${y + 15} Z" fill="${PBD}"/>` + st(`M-70,${y + 7} Q0,${y + 17} 70,${y + 7}`, PBL, 2.6)).join('');
  const chev = trunkV(ellD(0, -6, 62, 66), -82, 64, -80, 80);
  const hoodT = back ? cel(ellD(0, -6, 62, 66), PB, PBD, 4) + chev : hood(PB, PBD, false, chev);
  return fronds + hoodT + (back ? '' : bunch(-1) + bunch(1));
};
// The trunk: stacked rings, each a soft band bulging down with a lit top edge, a dark lower edge and the notched stubs
// of old fronds at the sides.
const trunk = (path: string, y0: number, y1: number) => clip(`<path d="${path}"/>`, range(y0, y1, 24).map((y) =>
  `<path d="M-90,${y + 14} Q0,${y + 26} 90,${y + 14} L90,${y + 20} Q0,${y + 32} -90,${y + 20} Z" fill="${PBD}"/>` + st(`M-90,${y + 11} Q0,${y + 23} 90,${y + 11}`, PBL, 3)
  + [-1, 1].map((sd) => `<path d="M${sd * 88},${y + 6} L${sd * 64},${y + 16} L${sd * 88},${y + 22} Z" fill="${PBD}"/>`).join('')).join(''));
const trunkV = (path: string, y0: number, y1: number, x0 = -102, x1 = 102) => clip(`<path d="${path}"/>`, range(y0, y1, 22).map((y, j) => range(x0, x1, 32).map((x) => {
  const cx = x + (j % 2) * 16;
  return `<path d="M${cx - 16},${y + 14} L${cx},${y - 5} L${cx + 16},${y + 14} L${cx + 16},${y + 21} L${cx},${y + 3} L${cx - 16},${y + 21} Z" fill="${PBD}"/>`
    + st(`M${cx - 12},${y + 9} L${cx},${y - 5} L${cx + 12},${y + 9}`, PBL, 2.8);
}).join('')).join(''));
const TRUNK = q.get('trunk') === 'rings' ? trunk : trunkV;
const palm = (size: number) => {
  // He holds out one date on his open hand (dates for iftar).
  const date = (h: number[] | null) => h ? `<g transform="translate(${h[0]} ${h[1] - 9}) scale(.74)">${ell(0, 0, 9, 11.5, PDD)}${ell(-1.5, -1.8, 7, 9.2, PD)}${ell(-3, -6, 2.2, 3, '#F8C27A')}${st('M1,-11 Q4,-17 9,-18', '#7A5A2E', 2.2)}</g>` : '';
  return dress({ ...MAN, hair: 0 }, size, { mid: TRUNK(TM, 58, 206), top: palmCrown(false) }, [['#E2C08E', PB], ['#CCA46C', PBD]],
    { xp: 'happy', arms: [{ x: -84, y: 160 }, { x: 112, y: 108, hand: 'cup', bend: .3 }], after: (hs) => date(hs[1]) });
};
const palmBack = (size: number) => dress({ ...MAN, hair: 0 }, size, { mid: TRUNK(TM, 58, 206), top: palmCrown(true) }, [['#E2C08E', PB], ['#CCA46C', PBD]], { turn: 180 });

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

// 7. Rare: the camel, a whole suit. The hood is its head: the muzzle hangs over his brow and his face looks out from
// under it; sleepy lids, a droopy lip chewing a stalk. The onesie is its body: cream belly, knee pads, two-toed hooves;
// from behind, the hump in the middle of his back and the rope tail. One colour (sand) + one accent (red bridle).
const CS = '#E2B97E', CSD = '#C99A5C', CSL = '#F0D3A2', CBL = '#F8EBD0', CBLD = '#E6D2AC', CE = '#4A3020', CR = '#D9434F', CRD = '#B02E3D', CH = '#7E5A3A';
const camelHead = () => {
  // Small rounded ears set up and back, a shaggy forelock, the dome over his head.
  const ear = (sd: number) => cel(`M${sd * 40},-94 Q${sd * 58},-114 ${sd * 66},-102 Q${sd * 62},-88 ${sd * 46},-84 Z`, CS, CSD, 2.4);
  const tuft = [[-14, -110, 9], [-3, -115, 10], [9, -112, 9], [-8, -103, 8], [5, -104, 8]].map(([x, y, r]) => ell(x, y, r, r, '#A8743E')).join('')
    + [[-14, -112, 6], [-3, -117.5, 7], [9, -114, 6]].map(([x, y, r]) => ell(x - 1, y, r, r * .8, '#C48D52')).join('');
  const dome = cel(ellD(0, -56, 62, 36), CS, CSD, 4) + cel(ellD(0, -76, 52, 40), CS, CSD, 4);
  // The muzzle hangs towards us over his brow: wider at the bottom, slit nostrils, the split upper lip, and a droopy
  // lower lip working a stalk.
  const MZ = 'M-24,-64 Q0,-70 24,-64 Q40,-50 36,-34 Q30,-24 0,-25 Q-30,-24 -36,-34 Q-40,-50 -24,-64 Z';
  const muzzle = cel(MZ, CBL, CBLD, 3)
    + `<ellipse cx="-14" cy="-46" rx="7" ry="2.8" fill="${CE}" transform="rotate(32 -14 -46)"/><ellipse cx="14" cy="-46" rx="7" ry="2.8" fill="${CE}" transform="rotate(-32 14 -46)"/>`
    + st('M0,-40 L0,-30 M-13,-28 Q-6,-25 0,-30 Q6,-25 13,-28', '#B59A70', 2.6);
  const lip = cel('M-10,-28 Q8,-31 22,-26 Q24,-15 10,-13 Q-6,-13 -10,-28 Z', '#F2DDBA', CBLD, 2.2) + st('M-4,-22 Q8,-19 18,-23', '#D8BE93', 2);
  const stalk = st('M18,-21 Q34,-23 48,-11', '#5DB353', 3.6) + st('M30,-21 Q40,-29 50,-27', '#4C9E45', 3) + ell(49, -11, 3, 2.4, '#7FCB6E');
  // Sleepy eyes under heavy lids, high on the dome (his own eyes stay the face's).
  const eye = (sd: number) => {
    const x = sd * 28, c = id();
    return `<clipPath id="${c}"><ellipse cx="${x}" cy="-80" rx="10" ry="10"/></clipPath>` + ell(x, -80, 10, 10, '#FFFFFF')
      + `<g clip-path="url(#${c})">${ell(x, -75.5, 6, 6.5, CE)}${ell(x - 2, -77.5, 1.8, 1.8, '#FFFFFF')}<path d="M${x - 12},-92 L${x + 12},-92 L${x + 12},-81 Q${x},-76 ${x - 12},-81 Z" fill="${CS}"/></g>`
      + st(`M${x - 10.5},-80.5 Q${x},-75.5 ${x + 10.5},-80.5`, CE, 2.8);
  };
  // The bridle: a red band over the muzzle, tassels at the cheeks.
  const bridle = st('M-36,-58 Q0,-66 36,-58', CR, 5) + [-1, 1].map((sd) => st(`M${sd * 38},-58 Q${sd * 50},-42 ${sd * 55},-26`, CR, 3.4)
    + ell(sd * 55, -21, 5, 6.5, CR) + st(`M${sd * 52},-16 L${sd * 51},-6 M${sd * 55},-15 L${sd * 55},-4 M${sd * 58},-16 L${sd * 59},-6`, CRD, 2.2)).join('');
  return ear(-1) + ear(1) + dome + tuft + eye(-1) + eye(1) + muzzle + lip + stalk + bridle;
};
const camelHood = () => hood(CS, CSD, true, range(-50, 50, 14).map((x, i) => st(`M${x},${-60 + (i % 2) * 4} q3,6 0,11`, CSD, 2.4)).join(''));
// Hooves over the shoes: two wide toes each, a soft pad line.
const hooves = (P: { G: number; w: number }) => [-1, 1].map((sd) => {
  const x0 = sd < 0 ? -P.w - 4 : 4;
  return rr(x0 - 3, P.G - 19, P.w + 6, 20, 9, CH) + rr(x0 - 3, P.G - 21, P.w + 6, 15, 8, '#9A744E') + st(`M${x0 + P.w / 2},${P.G - 14} L${x0 + P.w / 2},${P.G - 1}`, '#5E4128', 3);
}).join('');
const camelTail = (x: number, y: number, sd: number) => st(`M${x},${y} Q${x + sd * 22},${y} ${x + sd * 24},${y - 26}`, CSD, 6)
  + cel(`M${x + sd * 16},${y - 28} Q${x + sd * 30},${y - 38} ${x + sd * 36},${y - 26} Q${x + sd * 34},${y - 14} ${x + sd * 22},${y - 16} Z`, '#A8743E', '#7E5428', 2);
const CHAIR: [string, string][] = [['#3A2A22', '#C99A5C'], ['#2A1D17', '#B0874C']];
const camel = (size: number) => {
  const behind = camelTail(50, 150, 1);
  const belly = cel(ellD(0, 126, 33, 35), CBL, CBLD, 3) + range(0, 3, 1).map((k) => st(`M${-22 + k * 10},${106 + k * 4} q4,5 0,10`, CBLD, 2)).join('');
  const mid = belly + hooves({ G: 186, w: 30 });
  return dress({ ...BOY, hair: 0, outC: 2 }, size, { mid, top: camelHood() + camelHead(), behind }, [['#E2C08E', CS], ['#CCA46C', CSD], ...CHAIR],
    { xp: 'happy', arms: [{ x: -84, y: 150 }, { x: 108, y: 14, hand: 'thumb', bend: .5 }] });
};
// From the side (facing right): the hump rises in the middle of his back, the tail hangs behind, the muzzle juts out
// over his face.
const camelSide = (size: number) => {
  const hump = cel('M-50,134 Q-104,124 -100,90 Q-96,56 -62,58 Q-36,60 -30,84 Z', CS, CSD, 4) + cel('M-98,100 Q-72,84 -40,92 L-38,108 Q-70,100 -98,116 Z', CR, CRD, 2.5)
    + range(0, 4, 1).map((k) => { const x = -92 + k * 15, y = 110 - k * 3; return st(`M${x},${y} L${x},${y + 9}`, CRD, 2) + ell(x, y + 12, 3, 4, CR); }).join('');
  const tail = st('M-58,146 Q-80,150 -82,176', CSD, 6) + cel('M-90,172 Q-80,164 -74,176 Q-76,190 -86,188 Z', '#A8743E', '#7E5428', 2);
  // The hood from the side: round over the back of his head, open at the face; the camel's head on top with the
  // muzzle out in front, its ear laid back, the forelock, a sleepy eye, the droopy lip and stalk.
  const HD = 'M46,-58 Q-20,-86 -56,-52 Q-76,-18 -62,24 Q-50,58 -8,64 L14,60 Q0,34 4,10 Q8,-14 26,-34 Q34,-48 46,-58 Z';
  const hoodS = cel(HD, CS, CSD, 4) + range(0, 4, 1).map((k) => st(`M${-52 + k * 8},${-30 + k * 14} q6,2 10,0`, CSD, 2.4)).join('');
  const head = cel('M-50,-70 Q-40,-118 10,-112 Q40,-108 52,-80 Q74,-70 82,-52 Q88,-34 72,-26 Q54,-14 30,-22 Q0,-32 -24,-34 Q-54,-38 -50,-70 Z', CS, CSD, 4)
    + cel('M50,-80 Q74,-70 82,-52 Q88,-34 72,-26 Q58,-21 44,-28 Q50,-50 50,-80 Z', CBL, CBLD, 3)
    + `<ellipse cx="74" cy="-56" rx="6" ry="2.6" fill="${CE}" transform="rotate(-20 74 -56)"/>`
    + cel('M54,-30 Q70,-28 74,-20 Q70,-10 58,-12 Q50,-18 54,-30 Z', '#F2DDBA', CBLD, 2) + st('M68,-16 Q82,-12 92,-2', '#5DB353', 3.6)
    + cel('M-34,-98 Q-56,-112 -62,-102 Q-58,-90 -40,-88 Z', CS, CSD, 2.2)
    + [[-2, -112, 9], [8, -116, 9], [18, -112, 8], [4, -105, 7]].map(([x, y, r]) => ell(x, y, r, r, '#A8743E')).join('')
    + (() => { const c = id(); return `<clipPath id="${c}"><ellipse cx="28" cy="-82" rx="8.5" ry="9"/></clipPath>` + ell(28, -82, 8.5, 9, '#FFFFFF') + `<g clip-path="url(#${c})">${ell(32, -78, 5, 6, CE)}<rect x="18" y="-94" width="20" height="10" fill="${CS}"/></g>` + st('M19,-83 Q28,-80.5 37,-83', CE, 2.6); })()
    + st('M36,-62 Q46,-66 56,-60', CR, 5) + st('M40,-60 Q38,-44 36,-34', CR, 3.4) + ell(36, -29, 5, 6.5, CR);
  return dress({ ...BOY, hair: 0, outC: 2 }, size, { top: hoodS + head, mid: hump + tail + rr(-18, 167, 40, 20, 9, CH) + rr(-18, 165, 40, 15, 8, '#9A744E') + st('M8,172 L8,186', '#5E4128', 3) }, [['#E2C08E', CS], ['#CCA46C', CSD], ...CHAIR], { turn: 90 });
};

const EVERY: C[] = [
  { n: 'Shal u shapik', w: 'Kurdistan', t: 'Very full trousers gathered at the ankle, a short matching jacket, a wide striped sash, the fringed jamadani wrap.', draw: kurd },
  { n: 'Dirac and garbasaar', w: 'Somalia', t: 'A long light dress over its underskirt; the garbasaar shawl over the head and down one shoulder.', draw: dirac },
  { n: 'Pheran', w: 'Kashmir', t: 'A loose woollen pheran to below the knee, round collar, plain for boys; long sleeves, so his hands hide inside to keep warm.', draw: pheran },
  { n: 'Atlas dress and doppa', w: 'Uyghur, East Turkestan', t: "Atlas silk's flame stripes, a dress that flares from the waist, a black doppa with white almonds, long plaits.", draw: atlas },
];
const RARE: C[] = [
  { n: 'Date palm', t: 'His whole suit is the trunk; five fat fronds arch out of the crown round his face, dates hang on both sides, and he offers you one.', draw: palm, back: palmBack },
  { n: 'Rain cloud', t: 'A cloud sits on her head with strands of raindrops round her face; drops on the robe. Rain is mercy.', draw: cloud },
  { n: 'Camel', t: "The hood is its head: the sleepy muzzle hangs over his brow, chewing a stalk. Hump and rope tail on the back, hooves on his feet.", draw: camel, back: camelSide },
];

const g = document.getElementById('g')!;
const only = q.get('only');
if (q.get('poses')) {
  const who = ({ MAN, WOMAN, BOY, GIRL } as any)[q.get('poses')!] as Partial<Fig>;
  g.innerHTML = '<div class="row" style="flex-wrap:wrap">' + Object.keys(F.POSE_FACE).map((p) => `<div class="card" style="width:150px"><div class="stage">${figureSvg(normalize({ ...DEFAULT, ...who } as Fig), { still: true, plain: true, size: 130, pose: p as any } as any)}</div><div class="n">${p}</div></div>`).join('') + '</div>';
  (window as any).__ready = true;
  throw 0;
}
const card = (c: C, rare: boolean, big = 330) => `<div class="card"><div class="stage">${c.draw(big)}</div><div class="n">${c.n}</div>${c.w ? `<div class="w">${c.w}</div>` : ''}<div class="t">${c.t}</div>`
  + `<div class="sm">${rare ? `<div class="sw blk">${c.draw(48)}<b>shape</b></div>` : ''}<div class="sw">${c.draw(48)}<b>48 px</b></div><div class="sd">${c.draw(48)}<b>48 px</b></div><div class="sw">${c.draw(72)}<b>72 px</b></div></div></div>`;
if (q.get('turns')) {
  const who = ({ MAN, WOMAN, BOY, GIRL } as any)[q.get('turns')!] as Partial<Fig>;
  g.innerHTML = '<div class="row">' + [0, 45, 90, 135, 180, -90].map((t) => `<div class="card"><div class="stage">${figureSvg(normalize({ ...DEFAULT, ...who } as Fig), { still: true, plain: true, size: 220, turn: t } as any)}</div><div class="n">${t}</div></div>`).join('') + '</div>';
} else if (q.get('suit') !== null) {
  const c = RARE[+q.get('suit')!], z = +(q.get('size') ?? 420);
  g.innerHTML = `<div class="row rare"><div class="card"><div class="stage" style="gap:30px">${c.draw(z)}${c.back ? c.back(z) : ''}</div><div class="n">${c.n}</div><div class="t">${c.t}</div>`
    + `<div class="sm"><div class="sw blk">${c.draw(48)}<b>shape</b></div>${c.back ? `<div class="sw blk">${c.back(48)}<b>back</b></div>` : ''}<div class="sw">${c.draw(48)}<b>48 px</b></div><div class="sd">${c.draw(48)}<b>48 px</b></div><div class="sw">${c.draw(72)}<b>72 px</b></div></div></div></div>`;
} else if (only !== null) {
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
