// The seven world outfits (src/ui/costumes/world): ?c=kashmiri&a=-30,0,90,180&size=300&small=1&camel=1 (the approved camel
// beside them, the bar). __stance(c, dd, o) the raw svg of an outfit in its own stance.
import { DEFAULT, normalize, setAnime, setClean, type Fig } from '../src/ui/figure';
import { SUIT_STANCE, camelSuit } from '../src/ui/costumes/camelSuit';
import { WORLD } from '../src/ui/costumes/world';
setAnime(true); setClean(false);
const q = new URLSearchParams(location.search);
const fig = (p: Partial<Fig>) => normalize({ ...DEFAULT, ...p } as Fig);
const CAMEL_WHO: Partial<Fig> = { body: 0, skin: 2, hair: 1, beard: 1, head: 0, headC: 0, outfit: 0, outC: 2, hold: 0 };
function svgOf(inner: string, size: number, kid = false) {
  const hy = kid ? 110.2 : 88;
  return `<svg viewBox="0 0 200 262" width="${size}" height="${Math.round(size * 1.31)}"><rect x="38" y="242.6" width="124" height="10.4" rx="5.2" fill="#1d2440" opacity=".16"/><g transform="translate(100 ${hy}) scale(.74)">${inner}</g></svg>`;
}
export function raw(c: string, dd = 0, o: Record<string, unknown> = {}): string {
  if (c === 'camel') return camelSuit(fig(CAMEL_WHO), SUIT_STANCE.deg + dd, { ...SUIT_STANCE.pose, ...o } as typeof SUIT_STANCE.pose);
  const w = WORLD[c]; return w.draw(fig(w.who), w.deg + dd, { ...w.pose, ...o });
}
const c = q.get('c') ?? Object.keys(WORLD)[0], size = +(q.get('size') ?? 300), A = (q.get('a') ?? '0').split(',').map(Number);
const cell = (s: string, t: string, cls = '') => `<div class="cell ${cls}">${s}${t ? `<b>${t}</b>` : ''}</div>`;
let h = '<div class="row">';
if (q.get('camel')) h += cell(svgOf(raw('camel'), size), 'camel (bar)');
for (const a of A) h += cell(svgOf(raw(c, a), size), `${c} ${a >= 0 ? '+' : ''}${a}`);
h += '</div>';
if (q.get('small')) h += `<div class="row">${[48, 72, 112].map((s) => cell(svgOf(raw(c), s), '') + cell(svgOf(raw(c), s), '', 'dark') + cell(svgOf(raw(c), s), '', 'blk') + (q.get('camel') ? cell(svgOf(raw('camel'), s), '', 'blk') : '')).join('')}</div>`;
document.getElementById('g')!.innerHTML = h;
(window as any).__raw = raw; (window as any).__ready = true;
