// The sale-quality costumes (src/ui/costumes): ?c=camel|kurdish, ?a=0,30,90 the angles, ?size=, ?who=man|woman|boy|girl,
// ?small=1 the phone sizes and black silhouettes. __draw(c, who, deg, pose) for a film stepped by the page's clock.
import { DEFAULT, figureSvg, normalize, setAnime, setClean, type Fig } from '../src/ui/figure';
import { camel } from '../src/ui/costumes/camel';
import { SUIT_STANCE, camelSuit } from '../src/ui/costumes/camelSuit';
import { CAMEL_STANCE, KURD_STANCE } from '../src/ui/costumes/stances';
import { kurdish } from '../src/ui/costumes/kurdish';
setAnime(true); setClean(false);
const q = new URLSearchParams(location.search);
const WHO: Record<string, Partial<Fig>> = {
  man: { body: 0, skin: 2, hair: 1, beard: 1, head: 0, headC: 0, outfit: 0, outC: 2, hold: 0 },
  woman: { body: 1, skin: 1, head: 2, headC: 6, outfit: 3, outC: 9, hold: 0, beard: 0 },
  boy: { body: 2, skin: 4, hair: 2, hairC: 0, head: 0, outfit: 0, outC: 5, hold: 0, beard: 0 },
  girl: { body: 3, skin: 3, hair: 5, hairC: 1, head: 0, outfit: 3, outC: 8, hold: 0, beard: 0 },
};
const SUITS: Record<string, (f: Fig, deg: number, o?: any) => string> = { camel, suit: camelSuit, kurdish };
const fig = (who: string) => normalize({ ...DEFAULT, ...WHO[who] } as Fig);
export function draw(c: string, who: string, deg: number, size: number, o: any = {}): string {
  const f = fig(who), kid = f.body > 1, hy = kid ? 110.2 : 88;
  return `<svg viewBox="0 0 200 262" width="${size}" height="${Math.round(size * 1.31)}"><rect x="38" y="242.6" width="124" height="10.4" rx="5.2" fill="#1d2440" opacity=".16"/><g transform="translate(100 ${hy}) scale(.74)">${SUITS[c](f, deg, o)}</g></svg>`;
}
const c = q.get('c') ?? 'camel', who = q.get('who') ?? 'man', size = +(q.get('size') ?? 260), A = (q.get('a') ?? '0,30,60,90,135,180,225,-30').split(',').map(Number);
const cell = (s: string, t: string, cls = '') => `<div class="cell ${cls}">${s}${t ? `<b>${t}</b>` : ''}</div>`;
let h = '';
const per = +(q.get('per') ?? 4);
for (let i = 0; i < A.length; i += per) h += `<div class="row">${A.slice(i, i + per).map((a) => cell(draw(c, who, a, size), `${a}`)).join('')}</div>`;
if (q.get('small')) h += `<div class="row">${[48, 72, 112].map((s) => cell(draw(c, who, 0, s), '') + cell(draw(c, who, -30, s), '', 'dark') + cell(draw(c, who, 0, s), '', 'blk') + cell(draw(c, who, 90, s), '', 'blk')).join('')}</div>`;
document.getElementById('g')!.innerHTML = h;
if (q.get('bg')) document.body.style.background = `#${q.get('bg')}`;
(window as any).__draw = draw;
(window as any).__raw = (c: string, w: string, deg: number, o: any = {}) => SUITS[c](fig(w), deg, o);
(window as any).__stance = (c: string, w: string, dd = 0, o: any = {}) => { const s: any = c === 'suit' ? SUIT_STANCE : c === 'camel' ? CAMEL_STANCE : (KURD_STANCE as any)[w]; return SUITS[c](fig(w), s.deg + dd, { ...s.pose, ...o }); };
(window as any).__plain = (w: string, o: any = {}) => figureSvg(fig(w), { plain: true, xp: 'happy', ...o });
(window as any).__ready = true;
