// Today's look (owner pick 2026-12-23), polished: ?clean=0|1 &view=sheet|small|one&who=0..3&xp=&pose=
import { DEFAULT, figureSvg, normalize, setAnime, type Fig, type Xp } from '../src/ui/figure';
import * as F from '../src/ui/figure';
setAnime(true);
const q = new URLSearchParams(location.search);
(F as any).setClean?.(q.get('clean') === '1');
const CAST: [string, Partial<Fig>][] = [
  ['Man', { body: 0, skin: 2, hair: 1, beard: 1, head: 1, headC: 0, outfit: 0, outC: 0, hold: 0 }],
  ['Woman', { body: 1, skin: 1, head: 2, headC: 4, outfit: 3, outC: 5, hold: 0, beard: 0 }],
  ['Boy', { body: 2, skin: 4, hair: 2, hairC: 0, head: 0, outfit: 2, outC: 7, hold: 0, beard: 0 }],
  ['Girl', { body: 3, skin: 3, hair: 4, hairC: 1, head: 0, outfit: 3, outC: 8, hold: 0, beard: 0 }],
];
const fig = (f: Partial<Fig>, size: number, o: Record<string, unknown> = {}) =>
  figureSvg(normalize({ ...DEFAULT, ...f } as Fig), { still: true, plain: true, size, ...o } as any).replace('<svg ', '<svg style="overflow:visible" ');
const g = document.getElementById('g')!;
const view = q.get('view') ?? 'sheet';
const cell = (svg: string, cls: string, b = '') => `<div class="c ${cls}">${svg}${b ? `<b>${b}</b>` : ''}</div>`;
if (view === 'sheet') {
  const bg = q.get('bg') === 'd' ? 'd' : 'w';
  g.innerHTML = `<div class="row">${CAST.map(([n, f]) => cell(fig(f, 260), bg, n)).join('')}${CAST.map(([n, f]) => cell(fig(f, 260, { xp: 'happy', pose: 'cheer' }), bg, n + ' · happy')).join('')}</div>`;
}
if (view === 'small') {
  g.innerHTML = [['w', 'white'], ['d', 'dark']].map(([bg]) => `<div class="row">${[40, 56, 72, 96].map((s) => CAST.map(([, f]) => cell(fig(f, s), bg)).join('')).join('')}</div>`).join('');
}
if (view === 'one') {
  const who = CAST[+(q.get('who') ?? 0)][1];
  g.innerHTML = `<div class="row">${cell(fig(who, +(q.get('size') ?? 600), { xp: (q.get('xp') || undefined) as Xp, pose: q.get('pose') || undefined }), q.get('bg') === 'd' ? 'd' : 'w')}</div>`;
}
if (view === 'compare') {
  document.body.style.width = '2080px';
  // Today beside the cleaned version: big, then at the sizes the app uses (white and dark).
  const both = (f: Partial<Fig>, size: number, o: Record<string, unknown> = {}) => {
    (F as any).setClean(false); const a = fig(f, size, o);
    (F as any).setClean(true); const b = fig(f, size, o);
    (F as any).setClean(false); return [a, b];
  };
  const pair = (n: string, f: Partial<Fig>, o: Record<string, unknown> = {}) => {
    const [a, b] = both(f, 230, o);
    return `<div class="pr"><div class="pn">${n}</div><div class="row">${cell(a, 'w', 'Today')}${cell(b, 'w', 'Cleaned')}</div></div>`;
  };
  const small = (bg: string) => [48, 72].map((sz) => {
    const t = CAST.map(([, f]) => both(f, sz));
    return `<div class="sm"><div class="row">${t.map(([a]) => cell(a, bg)).join('')}</div><div class="row">${t.map(([, b]) => cell(b, bg)).join('')}</div></div>`;
  }).join('');
  g.innerHTML = `<h1>Today's look, cleaned up</h1><p class="sub">Same face, eyes, beard, proportions and colours. Only craft faults fixed.</p>`
    + `<div class="row">${CAST.map(([n, f]) => pair(n, f)).join('')}</div>`
    + `<div class="row">${CAST.map(([n, f]) => pair(n + ' · happy', f, { xp: 'happy', pose: 'cheer' })).join('')}</div>`
    + `<h2>Phone size (48 and 72 px). Top row today, bottom row cleaned</h2><div class="row smr">${small('w')}${small('d')}</div>`
    + `<h2>What changed</h2><ol>
<li>The arms hang in front of the body, so shoulder, arm and hand read as one arm. Before, the arms were hidden behind the body and only the hands stuck out at the sides.</li>
<li>Resting hands are relaxed and a little smaller: fingers together, the thumb in front, resting at the hips instead of big paddles.</li>
<li>White clothes (thobe, sleeves, kufi) keep a soft edge, so they no longer melt into white screens.</li>
<li>The light side of each sleeve stays inside its outline (it used to poke out and break the edge).</li>
<li>Children's arms sit a little further out, so the hoodie pocket and dress still show.</li></ol>`;
}
(window as any).__ready = true;
