// Three base directions for the man (coordinator 2026-12-24, after Marwan "i hate them"): stills only, nothing in the app
// changes. Each direction changes the base shapes and the face, not the finish. ?only=a|b|c&pose=relax|happy for one.
import { DEFAULT, figureSvg, normalize, setAnime, type Fig } from '../src/ui/figure';

setAnime(true);
const C = {
  sk: '#F5B092', skS: '#E8946F', skD: '#CF6E4C', br: '#3A2A22', brS: '#2A1D17', brL: '#5A4236',
  cl: '#FFFFFF', clS: '#D2DDEE', clD: '#B4C3DA', ku: '#FFFFFF', kuS: '#DCE6F3', sh: '#6B4433', shS: '#4E2F22',
  ink: '#2A1D1A', mo: '#6E2A2C', to: '#E86F78',
};
let uid = 0;
const id = () => `d${++uid}`;
type Pose = 'relax' | 'happy';

/** A sleeve (or limb): a tube in the shade colour with its lit part a little up and to the left. */
const limb = (d: string, w: number, lit = C.cl, sh = C.clS) =>
  `<path d="${d}" fill="none" stroke="${C.clD}" stroke-width="${w + 3}" stroke-linecap="round" stroke-linejoin="round" transform="translate(2.5 3)" opacity=".55"/>`
  + `<path d="${d}" fill="none" stroke="${sh}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`
  + `<path d="${d}" fill="none" stroke="${lit}" stroke-width="${w - 9}" stroke-linecap="round" stroke-linejoin="round" transform="translate(-2.6 -2.2)"/>`;
/** A ball lit from the top left (hands, ears). */
const ball = (x: number, y: number, r: number, lit = C.sk, sh = C.skS) =>
  `<circle cx="${x}" cy="${y}" r="${r}" fill="${sh}"/><circle cx="${x - r * 0.09}" cy="${y - r * 0.09}" r="${r * 0.86}" fill="${lit}"/>`;
/** A mitten hand: a ball with a thumb bump pointing at angle a (degrees). */
const mitt = (x: number, y: number, r: number, a: number) => {
  const t = (a * Math.PI) / 180, tx = x + Math.cos(t) * r * 0.78, ty = y + Math.sin(t) * r * 0.78;
  return ball(x, y, r) + ball(+tx.toFixed(1), +ty.toFixed(1), +(r * 0.44).toFixed(1));
};
/** A shape with its shade: the shade colour, then the lit colour moved up-left inside the same outline. */
const lit = (d: string, l: string, s: string, dx = -7, dy = -5) => {
  const k = id();
  return `<clipPath id="${k}"><path d="${d}"/></clipPath><path d="${d}" fill="${s}"/><path d="${d}" fill="${l}" clip-path="url(#${k})" transform="translate(${dx} ${dy})"/>`;
};
const clipIn = (d: string, inner: string) => { const k = id(); return `<clipPath id="${k}"><path d="${d}"/></clipPath><g clip-path="url(#${k})">${inner}</g>`; };
const shadow = (rx = 72) => `<ellipse cx="150" cy="399" rx="${rx}" ry="9" fill="#1E3442" opacity=".16"/>`;
const svg = (body: string) => `<svg viewBox="0 0 300 420" width="300" height="420">${body}</svg>`;

// ---------------------------------------------------------------------------------------------------------------- A
// Bold shapes: a big soft-square head, small half-lidded eyes under strong brows, a block beard, a trapezoid thobe,
// thick tube arms, big mitten hands. Personality from the lids and one raised brow (Duolingo's people get attitude
// from the lid line, never from big shiny eyes).
function dirA(p: Pose): string {
  const happy = p === 'happy';
  const body = 'M95,216 Q97,198 120,196 L180,196 Q203,198 205,216 C207,252 203,284 201,300 C205,330 211,354 214,370 Q216,386 200,386 L100,386 Q84,386 86,370 C89,354 95,330 99,300 C97,284 93,252 95,216 Z';
  let s = shadow(78);
  s += `<ellipse cx="124" cy="390" rx="18" ry="9" fill="${C.sh}"/><ellipse cx="176" cy="390" rx="18" ry="9" fill="${C.sh}"/>`;
  s += clipIn(body, `<path d="${body}" fill="${C.cl}"/><path d="M170,190 C188,250 194,320 192,400 L250,400 L250,190 Z" fill="${C.clS}"/><rect x="60" y="374" width="200" height="20" fill="${C.clS}"/>`);
  s += `<path d="M150,214 V266" stroke="${C.clS}" stroke-width="3" stroke-linecap="round"/>` + [226, 242, 258].map((y) => `<circle cx="150" cy="${y}" r="2.6" fill="${C.clD}"/>`).join('');
  if (!happy) {
    s += limb('M106,214 C90,246 85,276 92,301', 31) + mitt(93, 312, 15, -40);
    s += limb('M194,214 Q233,236 228,263 Q224,283 209,290', 31) + mitt(205, 292, 14, -105);
  } else {
    s += limb('M106,214 Q80,240 90,266 Q98,280 112,276', 31) + mitt(114, 274, 15, -95);
    s += limb('M194,212 Q232,196 242,164 Q248,144 247,130', 31) + mitt(247, 118, 16, 200);
  }
  // Head.
  let h = '';
  h += ball(97, 132, 13) + `<circle cx="99" cy="133" r="5.5" fill="${C.skS}"/>` + ball(203, 132, 13) + `<circle cx="201" cy="133" r="5.5" fill="${C.skS}"/>`;
  const face = 'M101,96 Q101,78 120,78 L180,78 Q199,78 199,96 L201,148 Q201,186 150,190 Q99,186 99,148 Z';
  h += clipIn(face, `<path d="${face}" fill="${C.sk}"/><path d="M184,70 Q206,110 198,170 Q190,192 160,202 L240,202 L240,70 Z" fill="${C.skS}"/>`);
  const dome = 'M94,101 Q94,46 150,44 Q206,46 206,101 Q150,87 94,101 Z';
  h += clipIn(dome, `<path d="${dome}" fill="${C.ku}"/><path d="M168,36 Q210,58 208,104 L240,104 L240,36 Z" fill="${C.kuS}"/>`);
  h += `<path d="M94,101 Q150,87 206,101 L206,109 Q150,96 94,109 Z" fill="${C.kuS}"/>`;
  h += [112, 128, 144, 160, 176, 192].map((x, i) => `<circle cx="${x + 4}" cy="${86 - Math.sin(((i + 0.5) / 6) * Math.PI) * 5}" r="2.3" fill="${C.kuS}"/>`).join('');
  const by = happy ? -4 : 0;
  h += `<path d="M116,${108 + by} Q128,${101 + by} 141,${106 + by}" stroke="${C.br}" stroke-width="6.5" fill="none" stroke-linecap="round"/>`;
  h += `<path d="M159,${104 + by - (happy ? 0 : 2)} Q172,${97 + by - (happy ? 0 : 3)} 185,${102 + by - (happy ? 0 : 2)}" stroke="${C.br}" stroke-width="6.5" fill="none" stroke-linecap="round"/>`;
  if (!happy) {
    for (const x of [128, 172]) {
      const e = `M${x - 11},116 Q${x},112.5 ${x + 11},116 Q${x + 11},129 ${x},129 Q${x - 11},129 ${x - 11},116 Z`;
      h += clipIn(e, `<path d="${e}" fill="#fff"/><circle cx="${x + 0.5}" cy="121.5" r="5.6" fill="${C.ink}"/><circle cx="${x + 2.2}" cy="119.4" r="1.6" fill="#fff"/>`);
      h += `<path d="M${x - 13},116.6 Q${x},111.6 ${x + 13},116.2" stroke="${C.ink}" stroke-width="3.4" fill="none" stroke-linecap="round"/>`;
    }
  } else {
    for (const x of [128, 172]) h += `<path d="M${x - 11},124 Q${x},111 ${x + 11},124" stroke="${C.ink}" stroke-width="4.4" fill="none" stroke-linecap="round"/>`;
  }
  h += `<path d="M147,124 Q164,140 159,148 Q151,153 141,148 Q156,141 147,124 Z" fill="${C.skS}"/>`;
  const beard = 'M99,112 L99,148 Q99,212 150,214 Q201,212 201,148 L201,112 Q198,146 184,152 Q168,144 150,146 Q132,144 116,152 Q102,146 99,112 Z';
  h += clipIn(beard, `<path d="${beard}" fill="${C.br}"/><path d="M178,140 Q202,172 180,216 L240,216 L240,140 Z" fill="${C.brS}"/>`)
    + `<path d="M108,166 Q112,190 128,200" stroke="${C.brL}" stroke-width="4" fill="none" stroke-linecap="round"/>`;
  if (!happy) {
    h += `<path d="M133,158 Q150,156 167,158 Q165,176 150,177 Q135,176 133,158 Z" fill="${C.skS}"/><path d="M137,160 Q150,172 163,160" stroke="${C.mo}" stroke-width="3.2" fill="none" stroke-linecap="round"/>`;
  } else {
    const m = 'M132,157 Q150,153 168,157 Q167,186 150,188 Q133,186 132,157 Z';
    h += clipIn(m, `<path d="${m}" fill="${C.mo}"/><path d="M130,150 L170,150 L170,163 Q150,159 130,163 Z" fill="#fff"/><ellipse cx="150" cy="183" rx="11" ry="7" fill="${C.to}"/>`);
  }
  h += `<path d="M150,151 Q132,145 120,156 Q131,164 150,158 Q169,164 180,156 Q168,145 150,151 Z" fill="${C.br}"/>`;
  s += `<g transform="rotate(${happy ? 4 : -5} 150 198)">${h}</g>`;
  return svg(s);
}

// ---------------------------------------------------------------------------------------------------------------- B
// Soft round: head and body one soft bean, no neck, short stubby limbs, dot eyes with one catch light, a cloud beard,
// a small kufi on the crown. Personality from a bashful lean and the clasped hands.
function dirB(p: Pose): string {
  const happy = p === 'happy';
  const body = 'M102,228 Q90,300 96,350 Q102,392 150,392 Q198,392 204,350 Q210,300 198,228 Q150,216 102,228 Z';
  let s = shadow(66);
  s += `<ellipse cx="132" cy="394" rx="15" ry="8" fill="${C.sh}"/><ellipse cx="168" cy="394" rx="15" ry="8" fill="${C.sh}"/>`;
  s += lit(body, C.cl, C.clS, -8, -4);
  if (!happy) s += limb('M110,244 Q103,282 134,300', 25) + limb('M190,244 Q197,282 166,300', 25) + ball(162, 302, 12) + ball(139, 302, 12);
  else s += limb('M108,250 Q70,240 58,208', 25) + limb('M192,250 Q230,240 242,208', 25) + ball(56, 198, 13) + ball(244, 198, 13);
  let h = '';
  h += ball(73, 162, 12) + `<circle cx="75" cy="163" r="5" fill="${C.skS}"/>` + ball(227, 162, 12) + `<circle cx="225" cy="163" r="5" fill="${C.skS}"/>`;
  const head = 'M72,158 A78,78 0 1 1 228,158 A78,78 0 1 1 72,158 Z';
  h += lit(head, C.sk, C.skS, -6, -5);
  h += clipIn(head, `<path d="M66,80 L106,80 Q92,108 89,136 Q88,168 102,202 L66,202 Z" fill="${C.br}"/><path d="M234,80 L194,80 Q208,108 211,136 Q212,168 198,202 L234,202 Z" fill="${C.brS}"/>`);
  const cap = 'M76,122 Q80,66 150,63 Q220,66 224,122 Q150,105 76,122 Z';
  h += clipIn(cap, `<path d="${cap}" fill="${C.ku}"/><path d="M174,58 Q210,76 212,114 L260,114 L260,58 Z" fill="${C.kuS}"/>`) + `<path d="M76,122 Q150,105 224,122 L224,129 Q150,112 76,129 Z" fill="${C.kuS}"/>`
    + [108, 124, 140, 156, 172, 188].map((x, i) => `<circle cx="${x + 4}" cy="${108 - Math.sin(((i + 0.5) / 6) * Math.PI) * 6}" r="2" fill="${C.kuS}"/>`).join('');
  h += `<path d="M117,${139 - (happy ? 4 : 0)} Q126,${134 - (happy ? 4 : 0)} 135,${138 - (happy ? 4 : 0)}" stroke="${C.br}" stroke-width="4.6" fill="none" stroke-linecap="round"/><path d="M165,${138 - (happy ? 4 : 0)} Q174,${134 - (happy ? 4 : 0)} 183,${139 - (happy ? 4 : 0)}" stroke="${C.br}" stroke-width="4.6" fill="none" stroke-linecap="round"/>`;
  if (!happy) for (const x of [127, 173]) h += `<ellipse cx="${x}" cy="161" rx="8.5" ry="11" fill="${C.ink}"/><circle cx="${x - 2.8}" cy="156" r="3.2" fill="#fff"/>`;
  else for (const x of [127, 173]) h += `<path d="M${x - 10},165 Q${x},152 ${x + 10},165" stroke="${C.ink}" stroke-width="4.8" fill="none" stroke-linecap="round"/>`;
  h += `<ellipse cx="151" cy="181" rx="8.5" ry="6.5" fill="${C.skS}"/>`;
  const beard = 'M76,166 Q78,242 150,244 Q222,242 224,166 Q214,198 190,203 Q170,193 150,195 Q130,193 110,203 Q86,198 76,166 Z';
  h += lit(beard, C.br, C.brS, -6, -3) + `<path d="M90,200 Q98,222 118,232" stroke="${C.brL}" stroke-width="4" fill="none" stroke-linecap="round"/>`;
  if (!happy) h += `<path d="M140,203 Q150,201 160,203 Q158,214 150,215 Q142,214 140,203 Z" fill="${C.skS}"/><path d="M142,205 Q150,211 158,205" stroke="${C.mo}" stroke-width="2.6" fill="none" stroke-linecap="round"/>`;
  else { const m = 'M138,200 Q150,197 162,200 Q161,220 150,221 Q139,220 138,200 Z'; h += clipIn(m, `<path d="${m}" fill="${C.mo}"/><ellipse cx="150" cy="217" rx="8" ry="5" fill="${C.to}"/>`); }
  h += `<path d="M150,197 Q137,192 129,200 Q138,206 150,202 Q162,206 171,200 Q163,192 150,197 Z" fill="${C.br}"/>`;
  s += `<g transform="rotate(${happy ? -4 : 6} 150 230)">${h}</g>`;
  return svg(happy ? s : `<g transform="rotate(-3 150 400)">${s}</g>`);
}

// ---------------------------------------------------------------------------------------------------------------- C
// Tall graphic: a long egg face, a tall kufi, a long beard tapering to a soft point, a bell thobe flaring to the hem,
// narrow shoulders, long arms. Small dot eyes under thin arched brows; personality from posture (chest up, hands
// behind the back, chin raised a little).
function dirC(p: Pose): string {
  const happy = p === 'happy';
  const body = 'M114,176 Q116,160 134,158 L166,158 Q184,160 186,176 Q198,250 214,382 Q214,390 206,390 L94,390 Q86,390 86,382 Q102,250 114,176 Z';
  let s = shadow(80);
  s += `<path d="M104,396 Q108,382 134,382 Q150,384 150,396 Z" fill="${C.sh}"/><path d="M150,396 Q150,384 166,382 Q192,382 196,396 Z" fill="${C.sh}"/>`;
  if (!happy) s += limb('M120,174 Q88,206 106,250 Q110,258 120,262', 23) + limb('M180,174 Q212,206 194,250 Q190,258 180,262', 23);
  s += clipIn(body, `<path d="${body}" fill="${C.cl}"/><path d="M164,150 Q190,250 190,400 L250,400 L250,150 Z" fill="${C.clS}"/><rect x="60" y="378" width="200" height="16" fill="${C.clS}"/>`);
  s += `<path d="M150,206 V300" stroke="${C.clS}" stroke-width="3" stroke-linecap="round"/>` + [222, 240, 258, 276].map((y) => `<circle cx="150" cy="${y}" r="2.4" fill="${C.clD}"/>`).join('');
  if (happy) s += limb('M115,176 Q88,206 64,206', 23) + `<ellipse cx="54" cy="203" rx="14" ry="10" fill="${C.skS}"/><ellipse cx="53" cy="201" rx="12" ry="8" fill="${C.sk}"/>` + ball(64, 196, 5.5)
    + limb('M185,176 Q212,206 236,206', 23) + `<ellipse cx="246" cy="203" rx="14" ry="10" fill="${C.skS}"/><ellipse cx="245" cy="201" rx="12" ry="8" fill="${C.sk}"/>` + ball(236, 196, 5.5);
  let h = '';
  h += ball(113, 106, 10) + ball(187, 106, 10);
  const face = 'M118,72 Q118,54 150,54 Q182,54 182,72 L185,118 Q185,152 150,156 Q115,152 115,118 Z';
  h += clipIn(face, `<path d="${face}" fill="${C.sk}"/><path d="M170,50 Q190,100 184,140 Q176,158 158,164 L230,164 L230,50 Z" fill="${C.skS}"/>`);
  const cap = 'M112,81 L114,52 Q150,40 186,52 L188,81 Q150,73 112,81 Z';
  h += clipIn(cap, `<path d="${cap}" fill="${C.ku}"/><path d="M166,28 Q186,40 188,84 L230,84 L230,28 Z" fill="${C.kuS}"/>`) + `<path d="M112,81 Q150,73 188,81 L188,88 Q150,80 112,88 Z" fill="${C.kuS}"/>`;
  h += [124, 137, 150, 163, 176].map((x) => `<rect x="${x - 3}" y="${62}" width="6" height="6" transform="rotate(45 ${x} 65)" fill="${C.kuS}"/>`).join('');
  const by = happy ? -3 : 0;
  h += `<path d="M127,${93 + by} Q136,${86 + by} 145,${91 + by}" stroke="${C.br}" stroke-width="3.8" fill="none" stroke-linecap="round"/><path d="M155,${91 + by} Q164,${86 + by} 173,${93 + by}" stroke="${C.br}" stroke-width="3.8" fill="none" stroke-linecap="round"/>`;
  if (!happy) for (const x of [136, 164]) h += `<ellipse cx="${x}" cy="104" rx="5" ry="5.6" fill="${C.ink}"/><circle cx="${x - 1.6}" cy="102.2" r="1.6" fill="#fff"/>`;
  else for (const x of [136, 164]) h += `<path d="M${x - 7},106 Q${x},98 ${x + 7},106" stroke="${C.ink}" stroke-width="3.6" fill="none" stroke-linecap="round"/>`;
  h += `<path d="M147,100 Q161,124 157,131 Q150,135 142,131 Q155,124 147,100 Z" fill="${C.skS}"/>`;
  const beard = 'M115,112 Q117,178 150,216 Q183,178 185,112 Q180,140 168,142 Q160,136 150,138 Q140,136 132,142 Q120,140 115,112 Z';
  h += clipIn(beard, `<path d="${beard}" fill="${C.br}"/><path d="M168,130 Q186,160 156,218 L230,218 L230,130 Z" fill="${C.brS}"/>`) + `<path d="M123,150 Q128,176 142,194" stroke="${C.brL}" stroke-width="3.4" fill="none" stroke-linecap="round"/>`;
  if (!happy) h += `<path d="M140,145 Q150,143 160,145 Q158,155 150,156 Q142,155 140,145 Z" fill="${C.skS}"/><path d="M141,147 Q150,155 159,147" stroke="${C.mo}" stroke-width="2.8" fill="none" stroke-linecap="round"/>`;
  else { const m = 'M137,143 Q150,140 163,143 Q162,165 150,167 Q138,165 137,143 Z'; h += clipIn(m, `<path d="${m}" fill="${C.mo}"/><path d="M135,138 L165,138 L165,148 Q150,145 135,148 Z" fill="#fff"/><ellipse cx="150" cy="163" rx="8" ry="5" fill="${C.to}"/>`); }
  h += `<path d="M150,138 Q138,131 125,140 Q137,147 150,142 Q163,147 175,140 Q162,131 150,138 Z" fill="${C.br}"/>`;
  s += `<g transform="rotate(${happy ? -9 : -3} 150 162)">${h}</g>`;
  return svg(s);
}

// ---------------------------------------------------------------------------------------------------------------- today
const man: Fig = normalize({ ...DEFAULT, body: 0, skin: 2, hair: 1, beard: 1, head: 1, headC: 0, outfit: 0, outC: 0, hold: 0 } as Fig);
const today = (p: Pose) => figureSvg(man, { still: true, plain: true, size: 300, ...(p === 'happy' ? { xp: 'happy', pose: 'cheer' as any } : {}) })
  .replace(/width="[\d.]+" height="[\d.]+"/, 'width="300" height="393"').replace('<svg ', '<svg style="overflow:visible;margin-bottom:12px" ');

const q = new URLSearchParams(location.search);
const g = document.getElementById('g')!;
const D: Record<string, (p: Pose) => string> = { today, a: dirA, b: dirB, c: dirC };
if (q.get('only')) g.innerHTML = `<div class="c" style="width:300px">${D[q.get('only')!](q.get('pose') === 'happy' ? 'happy' : 'relax')}</div>`;
else {
  const cols: [string, string, string][] = [['today', 'Today', 'the look you picked on 23 Dec'], ['a', 'A', 'bold shapes'], ['b', 'B', 'soft round'], ['c', 'C', 'tall graphic']];
  g.innerHTML = `<h1>Three new directions for your character</h1><p class="s">Stills only. Top: relaxed. Bottom: happy. Same skin, beard, kufi and thobe in all four.</p>`
    + `<div class="g">${cols.map(([, n, i]) => `<div class="h">${n}<i>${i}</i></div>`).join('')}`
    + cols.map(([k]) => `<div class="c">${D[k]('relax')}</div>`).join('') + cols.map(([k]) => `<div class="c">${D[k]('happy')}</div>`).join('') + '</div>';
}
(window as any).__ready = true;
