// The opening films (?c=camel|kurdish&who=man|woman|boy|girl): __at(seconds) draws one frame, so a recorder can step it;
// ?play=1 plays it, ?t= shows one moment.
import { q } from './openKit';
const show = q.get('c') === 'kurdish' ? (await import('./openKurdish')).kurdishShow : (await import('./openCamel')).camelShow, w = window as any, el = document.getElementById('s')!;
w.__at = (t: number) => { el.innerHTML = show.frame(t); }; w.__end = show.END; w.__marks = show.marks;
document.fonts.load('900 40px Nunito').then(() => {
  if (q.get('t')) w.__at(+q.get('t')!);
  else if (q.get('play')) { const t0 = performance.now(), go = () => { w.__at(((performance.now() - t0) / 1000) % (show.END + 0.6)); requestAnimationFrame(go); }; go(); }
  w.__ready = true;
});
