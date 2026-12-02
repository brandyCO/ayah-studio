// The phone's scroll view of a screen (src/native/screenNative.ts, ScreenPlugin.java / .swift) in a browser: the
// pictures stacked in a scrolling layer over the page, the pinned bar on top, taps sent back as the phone does.
// Calls land in `__screenLog` (scripts/screen-bench.mjs).
type J = Record<string, any>; // eslint-disable-line @typescript-eslint/no-explicit-any
const log: J[] = ((globalThis as J).__screenLog = []);
const on: Record<string, (e: J) => void> = {};
let view: HTMLElement | null = null, content: HTMLElement | null = null, bar: HTMLElement | null = null, fixd: HTMLElement | null = null, taps: J[] = [];
const els = new Map<number, HTMLElement>();
const sticks = new Map<number, J>();
const sides: Record<number, string | null> = {};
let pager: J | null = null;
function applySticks() {
  if (!view) return;
  const sy = view.scrollTop, vh = view.clientHeight;
  for (const [id, p] of sticks) {
    const el = els.get(id); if (!el) continue;
    const [t, b, c0, c1] = p.st; let y = p.y;
    if (t >= 0) y = Math.max(y, Math.min(sy + t, c1 - p.h));
    if (b >= 0) y = Math.min(y, Math.max(sy + vh - b - p.h, c0));
    el.style.translate = `0 ${y - p.y}px`;
  }
}
function setSides(o: J) {
  if (o.pager) pager = o.pager;
  for (const sd of o.sides ?? []) if ('img' in sd) sides[sd.s] = sd.img;
}
/** What the phone does on a sideways drag let go past its point: slides to the pane beside, then says so. */
(globalThis as J).__screenSwipe = async (sgn: -1 | 1) => {
  if (!view || !pager?.on || !sides[sgn]) return false;
  const W = innerWidth, y = Math.max(pager.top - view.scrollTop, pager.bar);
  const im = document.createElement('img');
  im.src = `data:image/webp;base64,${sides[sgn]}`;
  im.style.cssText = `position:fixed;left:0;top:${y}px;width:${W}px;height:${innerHeight}px;z-index:51;translate:${sgn * W}px 0;transition:translate .25s`;
  document.documentElement.append(im);
  content!.style.transition = 'translate .25s';
  await new Promise((r) => requestAnimationFrame(r));
  im.style.translate = '0 0'; content!.style.translate = `${-sgn * W}px 0`;
  await new Promise((r) => setTimeout(r, 300));
  view.addEventListener('nscreen-gone', () => im.remove(), { once: true });
  on.page?.({ s: sgn });
  return true;
};
const strips = new Map<number, { box: HTMLElement; p: J; off0: number }>();
function place(p: J) {
  if (p.hx) {
    let st = strips.get(p.id);
    if (!st) {
      const box = document.createElement('div'); box.style.cssText = 'position:absolute;overflow-x:auto;scrollbar-width:none';
      box.append(document.createElement('img'));
      st = { box, p, off0: p.hx[1] }; strips.set(p.id, st);
      (p.pin ? bar! : content!).append(box);
      requestAnimationFrame(() => { box.scrollLeft = p.hx[1]; });
    }
    st.p = p;
    const im = st.box.firstChild as HTMLImageElement;
    if (p.img) im.src = `data:image/webp;base64,${p.img}`;
    im.style.cssText = `display:block;width:${p.hx[0]}px;height:${p.h}px;max-width:none`;
    Object.assign(st.box.style, { left: `${p.x}px`, top: `${p.y}px`, width: `${p.w}px`, height: `${p.h}px`, zIndex: String(Math.round((p.z ?? 1) * 2)) });
    return;
  }
  let el = els.get(p.id);
  if (!el) { el = document.createElement('img'); el.style.cssText = 'position:absolute;display:block'; els.set(p.id, el); }
  if (p.img) (el as HTMLImageElement).src = `data:image/${p.live ? 'png' : 'webp'};base64,${p.img}`;
  Object.assign(el.style, { left: `${p.x}px`, top: `${p.y}px`, width: `${p.w}px`, height: `${p.h}px`, zIndex: p.live ? '100' : String(Math.round((p.z ?? 1) * 2)) });
  (p.pin ? bar! : p.fix ? fixd! : content!).append(el);
  if (p.st) sticks.set(p.id, p); else sticks.delete(p.id);
}
(globalThis as J).__screen = {
  on: (ev: string, f: (e: J) => void) => { on[ev] = f; },
  send: async (k: string, o: J) => {
    log.push({ k, t: performance.now(), sides: o?.sides?.map((x: J) => [x.s, x.img ? x.img.length : x.img]), n: o?.parts?.length, imgs: o?.parts?.filter((p: J) => p.img).length, geo: o?.parts?.map((p: J) => [p.id, Math.round(p.x), Math.round(p.y), Math.round(p.w), Math.round(p.h), p.z, p.pin ? 'pin' : '', p.live ? 'live' : '']) });
    if (k === 'show') {
      view?.remove();
      strips.clear();
      view = document.createElement('div');
      view.className = 'nscreen-mock';
      view.style.cssText = `position:fixed;inset:0;overflow-y:auto;z-index:50;background:${o.bg}`;
      content = document.createElement('div'); content.style.cssText = `position:relative;z-index:0;height:${o.h}px`;
      if (o.grad) { // #aarrggbb → css
        const css = (c: string) => c.length === 7 ? c : `rgba(${parseInt(c.slice(3, 5), 16)},${parseInt(c.slice(5, 7), 16)},${parseInt(c.slice(7, 9), 16)},${parseInt(c.slice(1, 3), 16) / 255})`;
        const g = o.grad as { y0: number; y1: number; stops: [number, string][] };
        content.style.background = `linear-gradient(${g.stops.map(([f, c]) => `${css(c)} ${f * 100}%`).join(',')}) 0 ${g.y0}px / 100% ${g.y1 - g.y0}px no-repeat`;
      }
      bar = document.createElement('div'); bar.style.cssText = `position:fixed;left:0;right:0;top:0;height:${o.top}px;z-index:3`;
      fixd = document.createElement('div'); fixd.style.cssText = 'position:fixed;inset:0;z-index:4;pointer-events:none';
      view.append(content, bar, fixd);
      document.documentElement.append(view) // outside the body: the screen watches the body for sheets laid over it;
      view.scrollTop = o.y;
      taps = o.taps;
      sticks.clear(); for (const k of [-1, 1]) delete sides[k]; pager = null;
      setSides(o);
      for (const [id, el] of els) if (!o.parts.some((p: J) => p.id === id)) { el.remove(); els.delete(id); }
      o.parts.forEach(place);
      applySticks();
      let t = 0;
      view.addEventListener('scroll', () => { applySticks(); clearTimeout(t); t = window.setTimeout(() => on.scroll?.({ y: view!.scrollTop }), 120); });
      view.addEventListener('click', (e) => {
        let d = 0;
        for (const st of strips.values()) { const r = st.box.getBoundingClientRect(); if (e.clientX >= r.left && e.clientX <= r.right && e.clientY >= r.top && e.clientY <= r.bottom) d = st.box.scrollLeft - st.off0; }
        const cx = e.clientX + d, y = e.clientY + view!.scrollTop;
        const hit = taps.filter((tp) => cx >= tp.x && cx <= tp.x + tp.w && (tp.pin || tp.fix ? e.clientY : y) >= tp.y && (tp.pin || tp.fix ? e.clientY : y) <= tp.y + tp.h)
          .sort((a, b) => a.w * a.h - b.w * b.h)[0];
        if (hit) on.tap?.({ i: hit.i });
      });
      return;
    }
    if (k === 'update') {
      if (o.h) content!.style.height = `${o.h}px`;
      if (o.top !== undefined) bar!.style.height = `${o.top}px`;
      if (o.taps) taps = o.taps;
      setSides(o);
      o.parts.forEach(place);
      applySticks();
      for (const id of o.gone) { els.get(id)?.remove(); els.delete(id); }
      return;
    }
    if (k === 'release') { if (view) view.style.pointerEvents = 'none'; return { y: view?.scrollTop ?? 0, hx: Object.fromEntries([...strips].map(([id, st]) => [id, st.box.scrollLeft])) }; }
    if (k === 'gone') { view?.dispatchEvent(new Event('nscreen-gone')); view?.remove(); view = null; if (o.forget) els.clear(); return; }
  },
};
