// Sample sheet of the courses' action pictures (choose the picture): each a small scene with one of our characters.
// ?a=id one action's scenes; ?sheet=1 the sheet for review (each action's scenes, then two questions as a lesson asks them).
import { scene, ACTS } from '../src/ui/actPics';
const q = new URLSearchParams(location.search);
const g = document.getElementById('g')!;
const tile = (svg: string, w = 200, ring = '#e5e5e5') => `<div style="width:${w}px;height:${w}px;border:2px solid ${ring};border-bottom-width:4px;border-radius:16px;overflow:hidden;background:#fff">${svg}</div>`;
if (q.get('sheet')) {
  const NAMES: Record<string, string> = { 'eat-right': 'Eating with the right hand', 'eat-left': 'Wrong option: eating with the left hand', 'drink-sit': 'Drinking while sitting', 'drink-stand': 'Wrong option: drinking while standing', wudu: 'Wudu', pray: 'Salah: the right hand on the left (close-up of the hands)', 'pray-left': 'Wrong option: the left hand on the right', dua: "Du'a", salam: 'Giving salam: men with men, women with women' };
  g.style.cssText = 'padding:24px;font:800 20px Nunito,system-ui;color:#3c3c3c;width:1000px';
  let h = `<div style="font-size:30px;font-weight:900;margin-bottom:4px">Choose the picture: sample sheet</div><div style="font-weight:600;color:#777;margin-bottom:18px">Our own characters, every age, several scenes for each action. No prophets or Companions. The right hand is on the picture's left (the character faces us).</div>`;
  for (const a of ACTS) {
    h += `<div style="margin:18px 0 8px">${NAMES[a.id] ?? a.id}</div><div style="display:flex;gap:12px;flex-wrap:wrap">${Array.from({ length: a.n }, (_, v) => tile(scene(a.id, v), 180)).join('')}</div>`;
  }
  const ask = (title: string, opts: [string, number, boolean][]) => `<div style="margin:30px 0 10px;font-size:24px;font-weight:900">${title}</div><div style="display:grid;grid-template-columns:repeat(2,230px);gap:12px">${opts.map(([id, v, ok]) => `<div style="border:2px solid ${ok ? '#58cc02' : '#e5e5e5'};border-bottom-width:4px;border-radius:16px;padding:10px;display:grid;justify-items:center;gap:6px;background:${ok ? '#f0fbe6' : '#fff'}">${tile(scene(id, v), 180, 'transparent')}<span style="font-size:16px;color:${ok ? '#58a700' : '#3c3c3c'}">${ok ? '✓ ' : ''}${({ 'eat-right': 'Eating', 'eat-left': 'Eating', 'drink-sit': 'Drinking', 'drink-stand': 'Drinking', wudu: 'Wudu', pray: 'Salah', 'pray-left': 'Salah', dua: "Du'a", salam: 'Salam' } as Record<string, string>)[id]}</span></div>`).join('')}</div>`;
  h += ask('“Which picture shows eating as the Prophet ﷺ taught?” · Arabic: «أي صورة تُظهر الأكل كما علّمنا النبي ﷺ؟»', [['eat-left', 0, false], ['eat-right', 0, true], ['drink-stand', 1, false], ['eat-left', 2, false]]);
  h += ask('“Which picture shows drinking as the Prophet ﷺ taught?”', [['drink-stand', 0, false], ['drink-sit', 2, true], ['drink-stand', 2, false], ['wudu', 1, false]]);
  h += ask('“Which picture shows the hands in salah as the Prophet ﷺ placed them?”', [['pray-left', 0, false], ['pray', 2, true], ['pray-left', 1, false], ['pray', 0, false]].map((o, i) => (i === 3 ? ['dua', 1, false] : o)) as [string, number, boolean][]);
  g.innerHTML = h;
} else {
  g.style.cssText = 'display:grid;grid-template-columns:repeat(4,200px);gap:14px;padding:14px;font:700 12px system-ui';
  const only = q.get('a');
  for (const a of ACTS) {
    if (only && !only.split(',').includes(a.id)) continue;
    for (let v = 0; v < a.n; v++) { const d = document.createElement('div'); d.innerHTML = `${tile(scene(a.id, v))}<div>${a.id} ${v}</div>`; g.append(d); }
  }
}
(window as { __ready?: boolean }).__ready = true;
