// The phone's scroll view of a screen (src/native/screenNative.ts, ScreenPlugin.java / .swift) in a browser: the
// pictures stacked in a scrolling layer over the page, the pinned bar on top, taps sent back as the phone does.
// Calls land in `__screenLog` (scripts/screen-bench.mjs).
type J = Record<string, any>; // eslint-disable-line @typescript-eslint/no-explicit-any
const log: J[] = ((globalThis as J).__screenLog = []);
const on: Record<string, (e: J) => void> = {};
let view: HTMLElement | null = null, content: HTMLElement | null = null, bar: HTMLElement | null = null, taps: J[] = [];
const els = new Map<number, HTMLElement>();
function place(p: J) {
  let el = els.get(p.id);
  if (!el) { el = document.createElement('img'); el.style.cssText = 'position:absolute;display:block'; els.set(p.id, el); }
  if (p.img) (el as HTMLImageElement).src = `data:image/${p.live ? 'png' : 'webp'};base64,${p.img}`;
  Object.assign(el.style, { left: `${p.x}px`, top: `${p.y}px`, width: `${p.w}px`, height: `${p.h}px`, zIndex: p.live ? '100' : String(Math.round((p.z ?? 1) * 2)) });
  (p.pin ? bar! : content!).append(el);
}
(globalThis as J).__screen = {
  on: (ev: string, f: (e: J) => void) => { on[ev] = f; },
  send: async (k: string, o: J) => {
    log.push({ k, t: performance.now(), n: o?.parts?.length, imgs: o?.parts?.filter((p: J) => p.img).length, geo: o?.parts?.map((p: J) => [p.id, Math.round(p.x), Math.round(p.y), Math.round(p.w), Math.round(p.h), p.z, p.pin ? 'pin' : '', p.live ? 'live' : '']) });
    if (k === 'show') {
      view?.remove();
      view = document.createElement('div');
      view.className = 'nscreen-mock';
      view.style.cssText = `position:fixed;inset:0;overflow-y:auto;z-index:50;background:${o.bg}`;
      content = document.createElement('div'); content.style.cssText = `position:relative;height:${o.h}px`;
      if (o.grad) { // #aarrggbb → css
        const css = (c: string) => c.length === 7 ? c : `rgba(${parseInt(c.slice(3, 5), 16)},${parseInt(c.slice(5, 7), 16)},${parseInt(c.slice(7, 9), 16)},${parseInt(c.slice(1, 3), 16) / 255})`;
        const g = o.grad as { y0: number; y1: number; stops: [number, string][] };
        content.style.background = `linear-gradient(${g.stops.map(([f, c]) => `${css(c)} ${f * 100}%`).join(',')}) 0 ${g.y0}px / 100% ${g.y1 - g.y0}px no-repeat`;
      }
      bar = document.createElement('div'); bar.style.cssText = `position:fixed;left:0;right:0;top:0;height:${o.top}px;z-index:3`;
      view.append(content, bar);
      document.documentElement.append(view) // outside the body: the screen watches the body for sheets laid over it;
      view.scrollTop = o.y;
      taps = o.taps;
      for (const [id, el] of els) if (!o.parts.some((p: J) => p.id === id)) { el.remove(); els.delete(id); }
      o.parts.forEach(place);
      let t = 0;
      view.addEventListener('scroll', () => { clearTimeout(t); t = window.setTimeout(() => on.scroll?.({ y: view!.scrollTop }), 120); });
      view.addEventListener('click', (e) => {
        const y = e.clientY + view!.scrollTop;
        const hit = taps.filter((tp) => e.clientX >= tp.x && e.clientX <= tp.x + tp.w && (tp.pin ? e.clientY : y) >= tp.y && (tp.pin ? e.clientY : y) <= tp.y + tp.h)
          .sort((a, b) => a.w * a.h - b.w * b.h)[0];
        if (hit) on.tap?.({ i: hit.i });
      });
      return;
    }
    if (k === 'update') {
      if (o.h) content!.style.height = `${o.h}px`;
      if (o.top !== undefined) bar!.style.height = `${o.top}px`;
      if (o.taps) taps = o.taps;
      o.parts.forEach(place);
      for (const id of o.gone) { els.get(id)?.remove(); els.delete(id); }
      return;
    }
    if (k === 'release') { if (view) view.style.pointerEvents = 'none'; return { y: view?.scrollTop ?? 0 }; }
    if (k === 'gone') { view?.remove(); view = null; if (o.forget) els.clear(); return; }
  },
};
