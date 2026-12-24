// The finish where it is most likely to fail (owner 2026-12-24, "the finish everywhere"): small sizes, a white robe,
// light mode. bench/finish.html (?flat=1 the look without it).
import { DEFAULT, figureSvg, bustMarkup, normalize, setAnime, type Fig } from '../src/ui/figure';
const q = new URLSearchParams(location.search);
if (q.get('flat')) setAnime(false);
const F = (o: Partial<Fig>) => normalize({ ...DEFAULT, hold: 0, ...o } as Fig);
const P: [string, Partial<Fig>][] = [
  ['White thobe', { body: 0, skin: 2, beard: 1, head: 1, headC: 0, outfit: 0, outC: 0 }],
  ['Vest', { body: 0, skin: 3, beard: 2, head: 1, outfit: 1, outC: 2 }],
  ['Woman', { body: 1, skin: 2, head: 4, headC: 1, outfit: 3, outC: 8 }],
  ['Boy, white', { body: 2, skin: 1, hair: 1, head: 1, headC: 0, outfit: 0, outC: 0 }],
  ['Girl', { body: 3, skin: 4, head: 4, headC: 3, glasses: 1, outfit: 3, outC: 5 }],
];
const img = (svg: string, w: number, h: number) => `<img width="${w}" height="${h}" style="display:block" src="data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg.replace('<svg ', '<svg xmlns="http://www.w3.org/2000/svg" '))}">`;
const band = (bg: string, ink: string, lab: string) => `<div style="background:${bg};border-radius:22px;padding:14px 18px;margin-bottom:14px">
  <div style="font:900 24px system-ui;color:${ink};margin-bottom:6px">${lab}</div>
  <div style="display:flex;gap:18px;align-items:flex-end">${P.map(([n, o]) => { const f = F(o), s = figureSvg(f, { still: true });
    return `<div style="text-align:center">${img(s, 170, 223)}<div style="display:flex;gap:10px;align-items:flex-end;justify-content:center;margin-top:6px">
      ${img(s, 88, 115)}${img(`<svg viewBox="3 3 34 34">${bustMarkup(f)}</svg>`, 52, 52)}${img(`<svg viewBox="3 3 34 34">${bustMarkup(f)}</svg>`, 36, 36)}</div>
      <div style="font:800 15px system-ui;color:${ink};margin-top:4px">${n}</div></div>`; }).join('')}</div></div>`;
document.getElementById('g')!.innerHTML = band('#ffffff', '#3c3c3c', 'Light mode (white): 170 px, then 88 px, 52 px and 36 px')
  + band('#f7f4ee', '#3c3c3c', 'Light mode (paper)') + band('#1f2a27', '#ffffff', 'Dark mode');
(window as unknown as Record<string, unknown>).__ready = true;
