// Gold standard set (owner 2026-12-24: "premium quality of design ideas and execution of characters, costumes, and every
// designable thing"). ?show=today|faces|sil  &gold=1 turns the redrawn finish on. Scratch bench: stills only.
import { DEFAULT, figureSvg, normalize, setAnime, type Fig, type Xp } from '../src/ui/figure';
import * as F from '../src/ui/figure';

setAnime(true);
const q = new URLSearchParams(location.search);
const gold = q.get('gold') === '1';
(F as any).setGold?.(gold);
const show = q.get('show') ?? 'today';
const size = +(q.get('size') ?? 300);
const g = document.getElementById('g')!;
if (q.get('bg') === 'light') document.body.classList.add('light');

const CAST: [string, Partial<Fig>][] = [
  ['Man', { body: 0, skin: 2, hair: 1, beard: 1, head: 1, headC: 0, outfit: 0, outC: 0, hold: 0 }],
  ['Woman', { body: 1, skin: 1, head: 2, headC: 4, outfit: 3, outC: 5, hold: 0, beard: 0 }],
  ['Boy', { body: 2, skin: 4, hair: 2, hairC: 0, head: 0, outfit: 2, outC: 7, hold: 0, beard: 0 }],
  ['Girl', { body: 3, skin: 3, hair: 4, hairC: 1, head: 0, outfit: 3, outC: 8, hold: 0, beard: 0 }],
];
const fig = (f: Partial<Fig>, o: Parameters<typeof figureSvg>[1] = {}) =>
  figureSvg(normalize({ ...DEFAULT, ...f } as Fig), { still: true, plain: true, size, ...o }).replace('<svg ', '<svg style="overflow:visible" ');
const cell = (svg: string, b: string, i = '') => `<div class="c">${svg}<b>${b}</b>${i ? `<i>${i}</i>` : ''}</div>`;

if (show === 'today') g.innerHTML = CAST.map(([n, f]) => cell(fig(f), n)).join('');
if (show === 'faces') {
  const faces: [string, Xp | undefined][] = [['calm', 'calm'], ['happy', 'happy'], ['laugh', 'laugh'], ['wow', 'wow'], ['set', 'set' as Xp], ['sleepy', 'sleepy'], ['encourage', 'kind']];
  const who = CAST[+(q.get('who') ?? 0)][1];
  g.innerHTML = faces.map(([n, x]) => cell(fig(who, { xp: x }), n)).join('');
}
if (show === 'sil') g.innerHTML = CAST.map(([n, f]) => cell(fig(f).replace('<svg ', '<svg style="filter:brightness(0) invert(.85)" '), n)).join('');
if (show === 'turn') {
  const who = CAST[+(q.get('who') ?? 0)][1];
  g.innerHTML = [0, 45, 90, 135, 180, -135, -90, -45].map((a) => cell(fig(who, { turn: a }), a + '°')).join('');
}
if (show === 'allfaces') {
  const faces: [string, Xp | undefined][] = [['calm', 'calm'], ['happy', 'happy'], ['laugh', 'laugh'], ['wow', 'wow'], ['set', 'set' as Xp], ['sleepy', 'sleepy'], ['encourage', 'kind']];
  g.innerHTML = CAST.map(([n, who]) => `<div class="row">${faces.map(([fn, x]) => cell(fig(who, { xp: x }), n + ' · ' + fn)).join('')}</div>`).join('');
}
(window as any).__ready = true;
// The lantern costume (gold 2): ?show=suit|suitfaces|suitturn  (&who=0..3)
if (show.startsWith('suit')) {
  (F as any).setSuit?.('fanous', +(q.get('flame') ?? 1));
  const who = CAST[+(q.get('who') ?? 0)][1];
  const faces: [string, Xp | undefined][] = [['calm', 'calm'], ['happy', 'happy'], ['laugh', 'laugh'], ['wow', 'wow'], ['set', 'set' as Xp], ['sleepy', 'sleepy'], ['encourage', 'kind']];
  if (show === 'suit') g.innerHTML = CAST.map(([n, f]) => cell(fig(f), n)).join('');
  if (show === 'suitfaces') g.innerHTML = faces.map(([n, x]) => cell(fig(who, { xp: x }), n)).join('');
  if (show === 'suitturn') g.innerHTML = [0, 45, 90, 135, 180, -135, -90, -45].map((a) => cell(fig(who, { turn: a }), a + '°')).join('');
}
// The three lantern ideas side by side: ?show=ideas
if (show === 'ideas') {
  const who = CAST[+(q.get('who') ?? 0)][1];
  const one = (name: string, xp: Xp) => { (F as any).setSuit(name, 1); return fig(who, { xp }); };
  g.innerHTML = cell(one('fanous', 'happy'), 'A · Brass fanous') + cell(one('paper', 'happy'), 'B · Paper lantern') + cell(one('storm', 'happy'), 'C · Storm lantern');
}
// Poses inside the fanous: ?show=suitposes
if (show === 'suitposes') {
  const who = CAST[+(q.get('who') ?? 0)][1];
  (F as any).setSuit('fanous', 1);
  g.innerHTML = (['dua', 'offer', 'cheer', 'happy', 'welcome', 'clap'] as const).map((p) => cell(fig(who, { pose: p as any }).replace('</svg>', '<g stroke="#f0f" stroke-width=".5" fill="none"><path d="M0,0 H200 M0,50 H200 M0,100 H200 M0,150 H200 M0,200 H200 M50,0 V262 M100,0 V262 M150,0 V262"/></g></svg>'), p)).join('');
}
