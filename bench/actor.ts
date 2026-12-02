// Character preview (cute redesign, phase 1): each look as the still drawing beside the layered actor, with every
// move and feeling one tap away. bench/actor.html?figs=[{...}] (Fig fields), &size=180, &flat=0 (actors only), &ride=1
// (riders ride), &desert=1 (each rider in the profile's desert scene, &w=360 wide).
import { actor, type Actor } from '../src/ui/actor';
import { DEFAULT, XPS, XPS2, encode, figureSvg, normalize, type Fig, type Xp } from '../src/ui/figure';
import { initI18n } from '../src/i18n';
import { gesture, type Gesture } from '../src/ui/rig';
import type { Persona } from '../src/data/persona';
import { rideStage } from '../src/ui/rideScene';

const q = new URLSearchParams(location.search);
await initI18n();
const looks: Partial<Fig>[] = q.get('figs') ? JSON.parse(q.get('figs')!) : [{}, { body: 1, head: 4 }, { body: 2, head: 0, hair: 6 }, { body: 3, head: 4 }, { body: 1, head: 4, hold: 2 }, { head: 2, beard: 2, hold: 5 }];
const size = Number(q.get('size') ?? 180);
const grid = document.createElement('div');
grid.style.cssText = 'display:flex;flex-wrap:wrap;gap:12px;padding:12px;font:13px sans-serif';
document.body.append(grid);
const actors: Actor[] = [];
const figs: Fig[] = [];
for (const l of looks) {
  const f = normalize({ ...DEFAULT, ...l } as Fig);
  const cell = document.createElement('div');
  cell.style.cssText = 'display:flex;gap:6px;align-items:flex-end;background:#d6e4f7;border-radius:12px;padding:6px';
  if (q.get('flat') !== '0') {
    const still = document.createElement('span');
    still.className = 'flat';
    still.style.cssText = `display:block;width:${size}px`;
    still.innerHTML = figureSvg(f, { still: true });
    cell.append(still);
  }
  const ride = q.get('ride') === '1';
  if (q.get('desert') === '1') {
    const st = rideStage(encode(f));
    if (st) { st.scene.style.width = `${q.get('w') ?? 360}px`; cell.append(st.scene); actors.push(st.who); figs.push(f); grid.append(cell); continue; }
  }
  const a = actor('bench-actor', encode(f), { ride });
  if (a) { a.el.style.cssText = `position:relative;display:block;width:${size}px;pointer-events:auto`; cell.append(a.el); actors.push(a); figs.push(f); }
  grid.append(cell);
}
const bar = document.createElement('div');
bar.style.cssText = 'display:flex;flex-wrap:wrap;gap:6px;padding:12px';
const btn = (label: string, run: (a: Actor) => void) => {
  const b = document.createElement('button');
  b.textContent = label; b.className = 'chip';
  b.onclick = () => actors.forEach(run);
  bar.append(b);
  return b;
};
btn('hop', (a) => a.hop(0.6)); btn('wave', (a) => a.wave(1800)); btn('cheer', (a) => a.cheer(1800));
btn('happy', (a) => a.happy()); btn('encourage', (a) => a.encourage()); btn('proud', (a) => a.proud());
btn('nod', (a) => a.nod()); btn('glance', (a) => a.glance(1)); btn('sink', (a) => a.sink()); btn('lean', (a) => a.lean(1));
btn('think', (a) => a.think()); btn('surprised', (a) => a.surprised()); btn('salam', (a) => a.salam()); btn('dua', (a) => a.dua());
const G: Gesture[] = ['happy', 'proud', 'cheer', 'encourage', 'think', 'surprised', 'salam', 'dua', 'heart', 'pump', 'point', 'thumb', 'wave',
  'grateful', 'shy', 'determined', 'excited', 'relief', 'welcome', 'listen', 'sleepy'];
const play = (g: Gesture, p: Persona = 'calm') => actors.forEach((a, i) => gesture(a.el, g, { fig: figs[i], persona: p, ride: q.get('ride') === '1' || q.get('desert') === '1', face: (xp, ms) => a.face(xp as Xp, ms) }));
for (const g of G) btn(`g:${g}`, () => undefined).onclick = () => play(g);
for (const x of [...XPS, ...XPS2]) btn(`face ${x}`, (a) => a.face(x as Xp, 2000));
/** Plays gesture `g` and holds it at `t` seconds (timers held back), for still checks. */
(window as unknown as Record<string, unknown>).__freeze = (g: Gesture, t: number, p: Persona = 'calm') => {
  const st = window.setTimeout;
  (window as unknown as { setTimeout: unknown }).setTimeout = () => 0;
  try { play(g, p); } finally { window.setTimeout = st; }
  for (const an of document.getAnimations()) { an.pause(); an.currentTime = t * 1000; }
};
(window as unknown as Record<string, unknown>).__play = play;
document.body.prepend(bar);
(window as unknown as { __actors: Actor[] }).__actors = actors;
