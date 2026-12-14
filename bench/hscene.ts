// The hadith scenes (ui/courseScenes.ts): ?h=66511|4563|66512&end=0|1&t=ms (frame) or live
import { sceneId } from '../src/ui/courseScenes';
import { livingEl } from '../src/ui/livingPics';
const q = new URLSearchParams(location.search);
const hs = (q.get('h') ?? '66511,4563,66512').split(','), ends = (q.get('end') ?? '0,1').split(',');
const t = q.get('t');
for (const h of hs) for (const e of ends) {
  const id = sceneId(h, e === '1', 'karim')!;
  const box = document.createElement('div'); box.className = 's';
  const el = livingEl(id, true); el.style.width = el.style.height = '300px'; box.append(el); document.body.append(box);
  if (t) for (const a of (el as unknown as { lvAnims: Animation[] }).lvAnims) { a.pause(); a.currentTime = Number(t); }
}
(window as unknown as { __ready: boolean }).__ready = true;
