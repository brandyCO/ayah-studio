// Everyday clothes drawn the costume way (Marwan 2026-12-24: "make the characters from the same place you made the
// costumes"): ?mode=probe shows the heads the costumes borrow. __draw(who, size) / __plain(who, size); ?mode=sheet = today beside new, large, 88 and 36 px, paper and dark.
import { DEFAULT, figureSvg, normalize, setAnime, setClean, type Fig } from '../src/ui/figure';
import { headOf } from '../src/ui/costumes/common';
import { DAY_REST, DAY_STANCE, everyday } from '../src/ui/costumes/everyday';
setAnime(true); setClean(false);
const q = new URLSearchParams(location.search);
export const WHO: Record<string, Partial<Fig>> = {
  man: { body: 0, skin: 2, beard: 1, head: 1, headC: 0, outfit: 0, outC: 0 },
  woman: { body: 1, skin: 2, head: 4, headC: 1, outfit: 3, outC: 8 },
  boy: { body: 2, skin: 1, hair: 1, head: 1, headC: 0, outfit: 0, outC: 0 },
  girl: { body: 3, skin: 4, head: 4, headC: 3, glasses: 1, outfit: 3, outC: 5 },
};
const fig = (who: string) => normalize({ ...DEFAULT, hold: 0, ...WHO[who] } as Fig);
const plain = (who: string, size: number) => figureSvg(fig(who), { plain: true, still: true, xp: 'happy' }).replace(/<svg [^>]*>/, `<svg viewBox="0 0 200 262" width="${size}" height="${Math.round(size * 1.31)}">`);
const probe = (who: string, deg: number, size: number) => `<svg viewBox="-100 -110 200 262" width="${size}" height="${Math.round(size * 1.31)}"><rect x="-100" y="-110" width="200" height="262" fill="#eee"/>${headOf(fig(who), deg, 'happy')}</svg>`;
export function draw(who: string, size: number, dd = 0, o: any = {}, rest = false): string {
  const f = fig(who), kid = f.body > 1, hy = kid ? 110.2 : 88, st = ((rest ? DAY_REST : DAY_STANCE) as any)[who];
  return `<svg viewBox="0 0 200 262" width="${size}" height="${Math.round(size * 1.31)}"><rect x="38" y="242.6" width="124" height="10.4" rx="5.2" fill="#1d2440" opacity=".16"/><g transform="translate(100 ${hy}) scale(.74)">${everyday(f, st.deg + dd, { ...st.pose, ...o })}</g></svg>`;
}
const cell = (s: string, t: string) => `<div class="cell">${s}<b>${t}</b></div>`;
let h = '';
if (q.get('mode') === 'probe') for (const w of Object.keys(WHO)) h += `<div class="row">${cell(plain(w, 200), w)}${[0, 24, -24].map((d) => cell(probe(w, d, 200), `${d}`)).join('')}</div>`;
const SZ = +(q.get('size') ?? 220), only = q.get('who')?.split(',') ?? Object.keys(WHO);
if (!q.get('mode')) h += `<div class="row">${only.map((w) => cell(plain(w, SZ), 'today') + cell(draw(w, SZ, 0, {}, true), 'standing') + cell(draw(w, SZ), 'acting')).join('')}</div>`;
if (q.get('bg')) document.body.style.background = `#${q.get('bg')}`;
if (q.get('mode') === 'sheet') {
  // today beside new: large on paper and on dark, then 88 and 36 px on both
  const W = Object.keys(WHO), lab = (t: string, c: string) => `<div style="font:800 22px Nunito;color:${c};padding:14px 20px 0">${t}</div>`;
  const blk = (bg: string, c: string) => `<div style="background:${bg}">${lab(bg === '#131F24' ? 'Dark' : 'Paper', c)}<div class="row">${W.map((w) => cell(plain(w, 200), 'today') + cell(draw(w, 200, 0, {}, true), 'new, standing') + cell(draw(w, 200), 'new, acting')).join('<div style="width:18px"></div>')}</div>`
    + `<div class="row" style="padding-left:24px">${[88, 36].map((z) => W.map((w) => cell(plain(w, z), '') + cell(draw(w, z, 0, {}, true), '')).join('<div style="width:14px"></div>')).join('<div style="width:40px"></div>')}</div></div>`;
  h = blk('#FAF6EE', '#3C3C3C') + blk('#131F24', '#DCE6F0');
}
if (q.get('mode') === 'var') {
  // standing hands: try-outs (who=man|boy)
  const w = q.get('who') ?? 'man', R = (DAY_REST as any)[w].pose, A = R.arms;
  const V: [string, any][] = [['now', {}],
    ['sides cup', { arms: [{ ...A[0], e: [-54, 118, 6], h: [-55, 150, 12], hand: 'cup' }, { ...A[1], e: [56, 118, 2], h: [58, 150, 8], hand: 'cup' }] }],
    ['sides grip', { arms: [{ ...A[0], e: [-54, 118, 6], h: [-55, 150, 12], hand: 'grip' }, { ...A[1], e: [56, 118, 2], h: [58, 150, 8], hand: 'grip' }] }],
    ['sides fist', { arms: [{ ...A[0], e: [-54, 118, 6], h: [-55, 150, 12], hand: 'fist' }, { ...A[1], e: [56, 118, 2], h: [58, 150, 8], hand: 'fist' }] }],
    ['folded', { arms: [{ ...A[0], e: [-58, 122, 26], h: [-6, 146, 54], hand: 'rest', ang: 0.35 }, { ...A[1], e: [58, 122, 22], h: [8, 150, 58], hand: 'rest', ang: 2.8, over: true }] }]];
  h = `<div class="row">${V.map(([t, o]) => cell(draw(w, 300, 0, o, true), t)).join('')}</div>`;
}
document.getElementById('g')!.innerHTML = h;
(window as any).__draw = draw;
(window as any).__plain = plain;
(window as any).__ready = true;
