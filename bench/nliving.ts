// Checks the phone's living-picture player (StageLiving.java / .swift) against the web's: every part's values at a time
// from Web Animations, beside the loops as the phone receives them (livingNative.ts `loopOut`).
import { LIVING, livingEl, type Part } from '../src/ui/livingPics';
import { loopOut } from '../src/native/livingNative';

type W = Window & { __at?: (t: number) => unknown; __loops?: () => unknown };
const flat = (ps: Part[], out: { p: Part; up: number }[] = [], up = -1) => {
  for (const p of ps) { const i = out.length; out.push({ p, up }); flat(p.kids ?? [], out, i); }
  return out;
};
const roots: Record<string, HTMLElement> = {};
for (const id of Object.keys(LIVING)) {
  const el = livingEl(id, true);
  el.style.cssText = 'width:200px;height:200px;display:inline-block';
  document.body.append(el);
  roots[id] = el;
}
(window as W).__loops = () => Object.fromEntries(Object.keys(LIVING).map((id) => [id, flat(LIVING[id].parts).map(({ p, up }) => ({ op: p.op ?? 1, p: up, a: (p.a ?? []).map(loopOut) }))]));
(window as W).__at = (t: number) => {
  const out: Record<string, number[][]> = {};
  for (const [id, root] of Object.entries(roots)) {
    for (const a of (root as HTMLElement & { lvAnims?: Animation[] }).lvAnims ?? []) { a.pause(); a.currentTime = t; }
    out[id] = [...root.querySelectorAll<HTMLElement>('.lpv-p')].map((el) => {
      const cs = getComputedStyle(el);
      const tr = cs.translate === 'none' ? [0, 0] : cs.translate.split(' ').map((v) => parseFloat(v) * (v.endsWith('%') ? 2 : 1));
      const sc = cs.scale === 'none' ? [1, 1] : cs.scale.split(' ').map(parseFloat);
      if (sc.length === 1) sc.push(sc[0]);
      const r = cs.rotate === 'none' ? 0 : parseFloat(cs.rotate);
      // translate is in px of a 200 px box = units
      return [tr[0] ?? 0, tr[1] ?? 0, r, sc[0], sc[1], parseFloat(cs.opacity)];
    });
  }
  return out;
};
