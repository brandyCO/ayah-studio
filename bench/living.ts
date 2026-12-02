// The Learn path's living pictures (livingPics.ts): each one grey and still (locked), then alive.
// ?size=N px; ?only=id[,id…]; ?unlock=id (the unlock moment); ?cap=1 pauses everything and exposes __at(ms) (the grey row turns to colour at 1 s, live from
// 1.2 s) for frame-exact recordings.
import '../src/ui/learnPath.css';
import { LIVING, livingEl, wake } from '../src/ui/livingPics';

const q = new URLSearchParams(location.search);
const size = Number(q.get('size') ?? 160);
const ids = q.get('only') ? q.get('only')!.split(',') : Object.keys(LIVING);
const screen = document.createElement('div');
screen.className = 'screen lp';
screen.style.cssText = 'max-width:none;display:flex;flex-wrap:wrap;gap:28px;align-items:center;justify-content:center;padding:28px 12px;min-height:100dvh';
const pics: HTMLElement[] = [];
for (const id of ids) {
  const box = document.createElement('div');
  box.style.cssText = `position:relative;width:${size}px;height:${size}px`;
  const grey = livingEl(id); grey.classList.add('grey');
  const col = livingEl(id);
  col.style.cssText = 'position:absolute;inset:0;opacity:0';
  grey.style.cssText = 'position:absolute;inset:0';
  box.append(grey, col);
  screen.append(box);
  pics.push(col);
  (box as HTMLElement & { g?: HTMLElement }).g = grey;
}
document.body.append(screen);
const cap = !!q.get('cap');
const go = () => {
  for (const c of pics) {
    c.animate([{ opacity: 0, scale: '.92' }, { opacity: 1, scale: '1.04', offset: 0.6 }, { opacity: 1, scale: '1' }], { duration: 500, fill: 'forwards', easing: 'ease-out' });
    (c.parentElement as HTMLElement & { g: HTMLElement }).g.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 300, fill: 'forwards' });
    wake(c);
  }
};
if (cap) {
  setTimeout(() => { go(); for (const a of document.getAnimations()) a.pause(); }, 50);
  (window as unknown as { __at: (ms: number) => void }).__at = (ms: number) => {
    for (const a of document.getAnimations()) a.currentTime = Math.max(0, ms - 1000);
  };
} else setTimeout(go, Number(q.get('wait') ?? 1000));
// ?unlock=id: the path's unlock moment for that picture (sceneUnlock.ts).
const un = q.get('unlock');
if (un) {
  screen.remove();
  void import('../src/ui/sceneUnlock').then((m) => m.sceneUnlock(18, 'Al-Kahf', un));
}
