// The native stage checked in a browser: what the page hands the phone (src/native/stage.ts calls, caught by `__stage`)
// played back the way StageBendy.java / StageBendy.swift play it: the parts decoded from their PNGs, each move's track
// read frame by frame into the bendy player's wants (bendy.ts `Bendy`, the engine the phones copy), the idle breath,
// blinks and glances worked out here. Each look: the page's own bendy actor on the left, the native one on the right.
// bench/nstage.html?figs=[...]&size=180 · window.__ready() · window.__play(g) plays a move on both.
import { actor, type Actor } from '../src/ui/actor';
import { DEFAULT, encode, normalize, type Fig } from '../src/ui/figure';
import { initI18n } from '../src/i18n';
import { stageActor, type StageActor } from '../src/native/stageActor';
import { calls, figures, frames, pend } from './nmirror';


const q = new URLSearchParams(location.search);
await initI18n();
const looks: Partial<Fig>[] = q.get('figs') ? JSON.parse(q.get('figs')!) : [{}, { body: 1, head: 4 }, { body: 2, head: 0, hair: 6 }, { body: 1, head: 4, hold: 2 }];
const size = Number(q.get('size') ?? 160);
const cls = q.get('bold') ? 'cel-actor' : 'bench-actor';
const grid = document.createElement('div');
grid.style.cssText = 'display:flex;flex-wrap:wrap;gap:10px;padding:60px 10px';
document.body.append(grid);
const web: Actor[] = [], nat: StageActor[] = [];
if (q.get('auto')) {
  // stageAuto.ts on an ordinary screen: a scrolling list of characters (only the native one, the still picture under it).
  const { autoActor } = await import('../src/native/stageAuto');
  grid.style.cssText = 'height:70vh;overflow:auto;padding:20px;display:grid;gap:30px'; grid.id = 'scroller';
  for (let i = 0; i < 6; i++) {
    const f = normalize({ ...DEFAULT, ...looks[i % looks.length] } as Fig);
    const cell = document.createElement('div');
    cell.style.cssText = 'position:relative;height:260px;background:#d6e4f7;border-radius:12px';
    const n = autoActor('bench-actor', encode(f))!;
    n.el.style.cssText = `position:absolute;left:30px;bottom:6px;width:${size}px`;
    const img = document.createElement('img');
    img.className = 'fg-bph'; img.style.cssText = 'position:absolute;inset:0 0 auto 0;width:100%';
    img.src = 'data:image/svg+xml,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 262"><rect x="60" y="80" width="80" height="170" fill="#f0a" opacity=".5"/></svg>');
    const lay = document.createElement('span'); lay.className = 'fg-blay'; lay.append(img); n.el.append(lay);
    cell.append(n.el); grid.append(cell); nat.push(n);
  }
  const tab = document.createElement('nav'); tab.className = 'tabbar';
  tab.style.cssText = 'position:fixed;left:0;right:0;bottom:0;height:70px;background:#333;z-index:5';
  document.body.append(tab);
}
for (const l of q.get('auto') ? [] : looks) {
  const f = normalize({ ...DEFAULT, ...l } as Fig);
  const cell = document.createElement('div');
  cell.style.cssText = 'display:flex;gap:70px;align-items:flex-end;background:#d6e4f7;border-radius:12px;padding:40px 30px 6px';
  const a = actor(cls, encode(f))!, n = stageActor(cls, encode(f))!;
  for (const x of [a, n]) { x.el.style.cssText = `position:relative;display:block;width:${size}px`; cell.append(x.el); }
  grid.append(cell);
  web.push(a); nat.push(n);
}
if (!q.get('auto')) requestAnimationFrame(() => requestAnimationFrame(() => nat.forEach((n) => n.show())));
const W = window as unknown as Record<string, unknown>;
W.__ready = async () => {
  for (let i = 0; i < 100; i++) { await new Promise((r) => setTimeout(r, 100)); await Promise.all(pend); if ([...figures.values()].every((f) => f.ready())) break; }
  await new Promise((r) => setTimeout(r, 300)); await Promise.all(pend);
};
// window.__state(s, o): a character state (src/ui/charStates.ts: right, wrong, cheer, wave, tap, think, flyin, big) on the native ones
W.__state = async (st: string, o: Record<string, unknown> = {}) => { const { charState } = await import('../src/ui/charStates'); for (const x of nat) charState(x as never, st as never, o as never); };
/** Plays move `g` (an Actor method) on both sides. */
W.__play = (g: string) => { for (const x of [...web, ...nat]) (x as unknown as Record<string, () => void>)[g]?.(); };
W.__frames = () => frames;
/** window.__leap(n, rise): the big leap (stageMoves.ts) on the native ones; __warmLeap gets it ready first. */
W.__leap = (n: 5 | 10, rise?: number) => Promise.all(nat.map((x) => x.leap(n, rise)));
W.__warmLeap = (n: 5 | 10, rise?: number) => Promise.all(nat.map((x) => x.warmLeap(n, rise)));
W.__calls = () => calls.splice(0);
/** window.__move(g, k, a, v): a big move by name (stageMoves.ts MOVES, e.g. 'row5' with move version v) on the native
 *  ones; __warmMove gets it ready first. */
W.__move = (g: string, k?: number, a?: number, v?: number) => Promise.all(nat.map((x) => x.move(g, k, a, v)));
W.__warmMove = (g: string, k?: number, a?: number, v?: number) => Promise.all(nat.map((x) => x.warmMove(g, k, a, true, v)));
