// A stand-in for the phone's NativeUi (benches): the trees drawn with nativeUi's own lay() + mockDraw() on canvases over
// the page, the body scrolling, taps found in the tree and sent back like the phone does.
import { lay, mockDraw, canvasMeasure, type N, type Box } from '../src/native/nativeUi';
type L = (e: { sid: string; i: number; tap?: string; y: number }) => void;
const imgs = new Map<string, HTMLImageElement>();
const ls: L[] = [];
const surf = new Map<string, { wrap: HTMLElement; o: any }>();
const cx = document.createElement('canvas').getContext('2d')!;
const m = canvasMeasure(cx);
function render(sid: string, o: any) {
  const rtl = document.documentElement.dir === 'rtl';
  let s = surf.get(sid);
  if (!s) {
    const wrap = document.createElement('div');
    wrap.style.cssText = 'position:fixed;inset:0;z-index:50;overflow-y:auto;background:' + '#fff';
    document.body.append(wrap);
    s = { wrap, o }; surf.set(sid, s);
  }
  s.o = o;
  const W = o.w || innerWidth;
  const tb = o.top ? lay(o.top, W, m, rtl) : null;
  const bb = lay(o.body, W, m, rtl);
  const laid: Record<string, number[]> = {};
  const find = (n: N, b: Box, x: number, y: number) => { x += b.x; y += b.y; if (n.id) laid[n.id] = [x, y + (tb?.h ?? 0), b.w, b.h]; (n.kids ?? []).forEach((k, i) => find(k, b.kids![i], x, y)); };
  find(o.body, bb, 0, 0);
  const d = 2;
  const cv = (b: Box, n: N) => { const c = document.createElement('canvas'); c.width = W * d; c.height = Math.ceil(b.h * d); c.style.cssText = `width:${W}px;height:${b.h}px;display:block`; const g = c.getContext('2d')!; g.scale(d, d); mockDraw(g, n, b, 0, 0, imgs as any, rtl); return c; };
  s.wrap.style.background = cssC(o.bg ?? '#ffffffff');
  const y = s.wrap.scrollTop;
  s.wrap.replaceChildren();
  if (tb) { const t = cv(tb, o.top); t.style.position = 'sticky'; t.style.top = '0'; t.style.zIndex = '2'; t.onclick = (e) => tap(sid, o.top, tb, e.offsetX, e.offsetY); s.wrap.append(t); }
  const bc = cv(bb, o.body); bc.onclick = (e) => tap(sid, o.body, bb, e.offsetX, e.offsetY); s.wrap.append(bc);
  s.wrap.scrollTop = y;
  (globalThis as any).__nuiLog?.push({ sid, h: bb.h, laid });
  return { laid, h: bb.h };
}
const cssC = (c: string) => `rgba(${parseInt(c.slice(3, 5), 16)},${parseInt(c.slice(5, 7), 16)},${parseInt(c.slice(7, 9), 16)},${parseInt(c.slice(1, 3), 16) / 255})`;
function tap(sid: string, n: N, b: Box, px: number, py: number) {
  let hit: string | undefined;
  const walk = (n: N, b: Box, x: number, y: number) => { x += b.x; y += b.y; if (px >= x && py >= y && px <= x + b.w && py <= y + b.h && n.tap) hit = n.tap; (n.kids ?? []).forEach((k, i) => walk(k, b.kids![i], x, y)); };
  walk(n, b, 0, 0);
  if (hit) ls.forEach((f) => f({ sid, i: 0, tap: hit, y: 0 }));
}
(globalThis as any).__nui = {
  font: async () => {}, art: async (o: any) => { const i = new Image(); i.src = `data:image/png;base64,${o.png}`; await i.decode(); imgs.set(o.key, i); },
  show: async (o: any) => render(o.sid, o), update: async (o: any) => render(o.sid, o),
  move: async () => {}, hide: async (o: any) => { surf.get(o.sid)?.wrap.remove(); surf.delete(o.sid); return { y: 0 }; },
  gone: async (o: any) => { surf.get(o.sid)?.wrap.remove(); surf.delete(o.sid); },
  addListener: async (_e: string, f: L) => { ls.push(f); return { remove: () => {} }; },
};
