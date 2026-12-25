// A stand-in for the phone's NativeUi (benches): the trees drawn with nativeUi's own lay() + mockDraw() on canvases over
// the page, the body scrolling, taps found in the tree and sent back like the phone does.
import { lay, mockDraw, mockInk, canvasMeasure, mockClock, mockReplay, type N, type Box } from '../src/native/nativeUi';
type L = (e: { sid: string; i: number; tap?: string; y: number }) => void;
const imgs = new Map<string, HTMLImageElement>();
// The phone's surfaces are never part of the page, so covering the page (coverPage.ts) leaves them alone.
document.head.append(Object.assign(document.createElement('style'), { textContent: '[data-nui].page-off{content-visibility:visible!important;visibility:visible!important}' }));
const ls: L[] = [];
const fls: any[] = [];
const sls: any[] = [];
const count = (n: any): number => 1 + (n?.kids ?? []).filter(Boolean).reduce((s: number, k: any) => s + count(k), 0);
const fields = new Map<string, HTMLInputElement>();
const surf = new Map<string, { wrap: HTMLElement; o: any }>();
const cx = document.createElement('canvas').getContext('2d')!;
const m = canvasMeasure(cx);
function render(sid: string, o: any) {
  // Benches: when the app's tree reached the kit (the phone's side starts here), and how long this stand-in drew.
  const r0 = performance.now(); if (!(globalThis as any).__nuiRenderAt) (globalThis as any).__nuiRenderAt = r0;
  try { return render0(sid, o); } finally { (globalThis as any).__nuiMs = ((globalThis as any).__nuiMs ?? 0) + performance.now() - r0; }
}
function render0(sid: string, o: any) {
  const rtl = o.rtl ?? surf.get(sid)?.o.rtl ?? document.documentElement.dir === 'rtl';
  let s = surf.get(sid);
  if (!s) {
    const wrap = document.createElement('div');
    wrap.dataset.nui = '1';
    wrap.style.cssText = 'position:fixed;inset:0;z-index:50;overflow-y:auto;background:' + '#fff';
    wrap.addEventListener('scroll', () => sls.forEach((f) => f({ sid, a: '', y: wrap.scrollTop })));
    document.body.append(wrap);
    s = { wrap, o }; surf.set(sid, s);
  }
  s.o = { ...s.o, ...o };
  o = s.o;
  // where the surface sits (a whole screen by default), drawn over the page like the phone does
  s.wrap.style.cssText = `position:fixed;left:${o.x ?? 0}px;top:${o.y ?? 0}px;width:${o.w || innerWidth}px;height:${o.h || innerHeight}px;z-index:${50 + (o.z ?? 0)};overflow-y:${o.scroll ? 'auto' : 'hidden'}`;
  const W = o.w || innerWidth;
  const tb = o.top ? lay(o.top, W, m, rtl) : null;
  const bb = lay(o.body, W, m, rtl);
  const laid: Record<string, number[]> = {};
  const find = (n: N, b: Box, x: number, y: number) => { x += b.x + (rtl ? -(n.dx ?? 0) : (n.dx ?? 0)); y += b.y; if (n.id) laid[n.id] = [x, y + (tb?.h ?? 0), b.w, b.h]; (n.kids ?? []).forEach((k, i) => find(k, b.kids![i], x, y)); };
  find(o.body, bb, 0, 0);
  if (o.top && tb) { const ft = (n: N, b: Box, x: number, y: number) => { x += b.x; y += b.y; if (n.id) laid[n.id] = [x, y, b.w, b.h]; (n.kids ?? []).forEach((k, i) => ft(k, b.kids![i], x, y)); }; ft(o.top, tb, 0, 0); }
  const d = 2;
  const cv = (b: Box, n: N) => { const c = document.createElement('canvas'); c.width = W * d; c.height = Math.ceil(b.h * d); c.style.cssText = `width:${W}px;height:${b.h}px;display:block`; const g = c.getContext('2d')!; g.scale(d, d); mockDraw(g, n, b, 0, 0, imgs as any, rtl); return c; };
  s.wrap.style.background = o.bg ? cssC(o.bg) : 'transparent';
  if (o.grad) s.wrap.style.backgroundImage = `linear-gradient(${o.grad.stops.map(([f, c]: [number, string]) => `${cssC(c)} ${o.grad.y0 + f * (o.grad.y1 - o.grad.y0)}px`).join(',')})`;
  if (o.grad) { s.wrap.style.backgroundSize = `100% ${Math.max(bb.h + (tb?.h ?? 0), o.grad.y1)}px`; s.wrap.style.backgroundRepeat = 'no-repeat'; s.wrap.style.backgroundAttachment = 'local'; }
  const y = o.at != null ? o.at : s.wrap.scrollTop;
  delete o.at;
  // A next step: the old body's canvases leave while the new ones come in, as the phone does (depth: the old falls back).
  const slid = o.slide ? [...s.wrap.querySelectorAll<HTMLCanvasElement>('canvas[data-b]')] : [];
  const slide = o.slide ? o.slide * (rtl ? -1 : 1) : 0, depth = !!o.depth;
  delete o.slide; delete o.depth;
  if (slid.length) {
    var ov = document.createElement('div');
    ov.style.cssText = `position:absolute;left:0;top:${slid[0].offsetTop}px;width:${W}px;z-index:0;pointer-events:none`;
    slid.forEach((c) => ov.append(c));
    ov.animate(depth ? [{ transform: 'none', opacity: 1 }, { opacity: 0, offset: 0.6 }, { transform: `translateX(${-W * 0.28 * slide}px) scale(.94)`, opacity: 0 }]
      : [{ transform: 'none', opacity: 1 }, { transform: `translateX(${-W * slide}px)`, opacity: 0 }],
    { duration: depth ? 300 : 320, easing: depth ? 'ease' : 'cubic-bezier(.2,.9,.25,1.06)', fill: 'forwards' }).finished.then(() => ov.remove());
  }
  s.wrap.replaceChildren();
  if (tb) { const t = cv(tb, o.top); t.style.position = 'sticky'; t.style.top = '0'; t.style.zIndex = '2'; t.onclick = (e) => tap(sid, o.top, tb, e.offsetX, e.offsetY); s.wrap.append(t); }
  // a tall body (a long surah) in slices: one canvas can't be that tall
  const SL = 8000;
  for (let y0 = 0; y0 < Math.max(1, bb.h); y0 += SL) {
    const hh = Math.min(SL, bb.h - y0), c = document.createElement('canvas');
    c.width = W * d; c.height = Math.max(1, Math.ceil(hh * d)); c.style.cssText = `width:${W}px;height:${hh}px;display:block;position:relative;z-index:1;flex:none`;
    const g = c.getContext('2d')!; g.scale(d, d); g.translate(0, -y0); mockDraw(g, o.body, bb, 0, 0, imgs as any, rtl);
    c.dataset.b = '1';
    if (slide) c.animate([{ transform: `translateX(${W * slide}px)` }, { transform: 'none' }], { duration: depth ? 380 : 320, easing: 'cubic-bezier(.2,.9,.25,1.06)' });
    c.onclick = (e) => tap(sid, o.body, bb, e.offsetX, e.offsetY + y0); s.wrap.append(c);
  }
  if (slid.length) { s.wrap.style.position = 'fixed'; s.wrap.append(ov!); }
  s.wrap.scrollTop = y;
  // The dock: pinned to the bottom of the surface and taking no room in what scrolls, like the phone's (what the body does
  // not leave room for ends behind it).
  if (o.dock) {
    const db = lay(o.dock, W, m, rtl);
    { const fd = (n: N, b: Box, x: number, y: number) => { x += b.x; y += b.y; if (n.id) laid[n.id] = [x, y, b.w, b.h]; (n.kids ?? []).forEach((k, i) => fd(k, b.kids![i], x, y)); }; fd(o.dock, db, 0, innerHeight - (o.dockB ?? 0) - db.h); }
    const dc = cv(db, o.dock), foot = document.createElement('div'); foot.style.cssText = 'position:sticky;bottom:0;z-index:2;margin-top:auto;height:0;flex:none'; dc.style.position = 'absolute'; dc.style.bottom = '0'; foot.append(dc); s.wrap.style.display = 'flex'; s.wrap.style.flexDirection = 'column';
    dc.onclick = (e) => tap(sid, o.dock, db, e.offsetX, e.offsetY);
    s.wrap.append(foot);
  }
  (globalThis as any).__nuiLog?.push({ sid, h: bb.h, laid, at: performance.now(), nodes: count(o.body) });
  return { laid, h: bb.h };
}
// A picture that lands after its screen was drawn: the screens drawn again (the phone draws it the moment it arrives).
let artT = 0;
function artLanded() { clearTimeout(artT); artT = window.setTimeout(() => { for (const [sid] of surf) render(sid, {}); }, 60); }
const cssC = (c: string) => `rgba(${parseInt(c.slice(3, 5), 16)},${parseInt(c.slice(5, 7), 16)},${parseInt(c.slice(7, 9), 16)},${parseInt(c.slice(1, 3), 16) / 255})`;
function tap(sid: string, n: N, b: Box, px: number, py: number) {
  let hit: string | undefined;
  const walk = (n: N, b: Box, x: number, y: number) => { x += b.x; y += b.y; if (px >= x && py >= y && px <= x + b.w && py <= y + b.h && n.tap) hit = n.tap; (n.kids ?? []).forEach((k, i) => walk(k, b.kids![i], x, y)); };
  walk(n, b, 0, 0);
  if (hit) ls.forEach((f) => f({ sid, i: 0, tap: hit, y: 0 }));
}
/** Benches: taps the node of the top surface whose label is `label`, else the first that starts with it (a modal dialog on the page makes the
 *  stand-in's canvases inert, unlike the phone's own surfaces). */
(globalThis as any).__nuiTap = (label: string) => {
  (globalThis as any).__nuiTapAt = performance.now();
  for (const exact of [true, false]) for (const [sid, x] of [...surf].reverse()) for (const n of [x.o.dock, x.o.top, x.o.body]) {
    let hit: string | undefined;
    const walk = (k: N) => { if (hit) return; if (k.tap && k.label && (exact ? k.label === label : k.label.startsWith(label))) hit = k.tap; (k.kids ?? []).forEach(walk); };
    if (n) walk(n);
    if (hit) { ls.forEach((f) => f({ sid, i: 0, tap: hit, y: 0 })); return true; }
  }
  return false;
};
/** Benches: the labels of every tappable node (each surface's dock, top and body), in tree order. */
(globalThis as any).__nuiLabels = () => {
  const out: string[] = [];
  for (const [, x] of surf) for (const n of [x.o.dock, x.o.top, x.o.body]) { const walk = (k: N) => { if (!k) return; if (k.tap && k.label) out.push(k.label); (k.kids ?? []).forEach(walk); }; if (n) walk(n); }
  return out;
};
(globalThis as any).__nuiLive = () => [...surf.keys()];
/** Benches (pictures): the live characters stand on the phone's Stage, which this stand-in has not; `svgOf(code)` gives a
 *  still, put where the topmost screen left the place for it (gone with the screen's next drawing). */
(globalThis as any).__nuiFigures = (svgOf: (code: string) => string) => {
  const [, x] = [...surf].filter(([, q]) => q.o.scroll !== undefined || q.o.body).pop() ?? [];
  if (!x) return 0;
  let n = 0;
  const rtl = x.o.rtl ?? document.documentElement.dir === 'rtl', W = x.o.w || innerWidth, tb = x.o.top ? lay(x.o.top, W, m, rtl) : null;
  const put = (k: N, b: Box, px: number, py: number) => {
    px += b.x + (rtl ? -(k.dx ?? 0) : (k.dx ?? 0)); py += b.y;
    if (k.t === 'a' && k.code) {
      const i = new Image(); i.src = `data:image/svg+xml,${encodeURIComponent(svgOf(k.code).replace(/^<svg(?![^>]*xmlns)/, '<svg xmlns="http://www.w3.org/2000/svg"'))}`; i.dataset.fig = '1';
      i.style.cssText = `position:absolute;left:${px}px;top:${py}px;width:${b.w}px;height:${b.h}px;object-fit:contain;object-position:50% 100%;z-index:1;pointer-events:none`;
      x.wrap.append(i); n++;
    }
    (k.kids ?? []).forEach((c, i) => put(c, b.kids![i], px, py));
  };
  x.wrap.querySelectorAll('[data-fig]').forEach((e) => e.remove());
  if (x.o.top && tb) put(x.o.top, tb, 0, 0);
  put(x.o.body, lay(x.o.body, W, m, rtl), 0, tb?.h ?? 0);
  return n;
};
/** Benches: pictures the screens name that never came (a hole on the phone). */
(globalThis as any).__nuiMissing = () => {
  const out = new Set<string>(), walk = (k: N) => { if (!k) return; const i = (k as any).img; if (i && !imgs.has(i)) out.add(i); (k.kids ?? []).forEach(walk); };
  for (const [, x] of surf) for (const n of [x.o.dock, x.o.top, x.o.body]) if (n) walk(n);
  return [...out];
};
/** Benches (accessibility scan): every tappable node TalkBack would read with no name — no `label` and no text inside. */
(globalThis as any).__nuiUnnamed = () => {
  const out: string[] = [];
  const said = (k: N): boolean => (k.t === 'x' && !!(k as any).s?.trim()) || (k.kids ?? []).some(said);
  for (const [sid, x] of surf) for (const n of [x.o.dock, x.o.top, x.o.body]) {
    const walk = (k: N, path: string) => { if (!k) return; if ((k.tap || (k as any).hold) && !k.label && !said(k)) out.push(`${sid} ${path} ${k.tap} img=${(k.kids ?? []).map((c: any) => c.img ?? c.t).join(',')}`); (k.kids ?? []).forEach((c, i) => walk(c, path + '/' + i)); };
    if (n) walk(n, '');
  }
  return out;
};
/** Benches (frame-stepped videos): the kit's motion at `t` s on one clock (null = still, every motion at its end), every
 *  surface drawn again; `replay` starts each once-per-key motion afresh from this moment. */
(globalThis as any).__nuiClock = (t: number | null, replay = false) => { if (replay) mockReplay(); mockClock.t = t; for (const [sid] of surf) render(sid, {}); };
const tls: any[] = [];
/** Benches: a stroke written on the pad `tr` (points x, y, … 0–1 of the pad), as the phone sends it; the ink is drawn. */
(globalThis as any).__nuiTrace = (tr: string, pts: number[]) => {
  for (const [sid, x] of surf) {
    let has = false;
    const walk = (k: N) => { if (has || !k) return; if (k.tr === tr) has = true; (k.kids ?? []).forEach(walk); };
    for (const n of [x.o.dock, x.o.top, x.o.body]) if (n) walk(n);
    if (!has) continue;
    mockInk.set(tr, [...(mockInk.get(tr) ?? []), pts]);
    render(sid, {});
    tls.forEach((f) => f({ sid, tr, pts }));
    return true;
  }
  return false;
};
(globalThis as any).__nui = {
  font: async () => {}, art: async (o: any) => { const ms = (globalThis as any).__nuiSlowArt; if (ms) await new Promise((r) => setTimeout(r, ms)); const i = new Image(); i.src = `data:image/png;base64,${o.png}`; await i.decode(); imgs.set(o.key, i); artLanded(); },
  drop: async (o: any) => { for (const k of o.keys ?? []) imgs.delete(k); },
  show: async (o: any) => render(o.sid, o), update: async (o: any) => render(o.sid, o),
  move: async (o: any) => { const x = surf.get(o.sid); if (!x) return; if (o.x != null) { x.o.x = o.x; x.wrap.style.left = `${o.x}px`; } if (o.y != null) { x.o.y = o.y; x.wrap.style.top = `${o.y}px`; } if (o.op != null) x.wrap.style.opacity = String(o.op); if (o.sy != null) { const w = x.wrap, a = w.scrollTop, b = Math.max(0, o.sy), t0 = performance.now(), d = o.ms || 0; (globalThis as any).__nuiScrollTo = b; if (!d) w.scrollTop = b; else { const f = () => { const k = Math.min(1, (performance.now() - t0) / d); w.scrollTop = a + (b - a) * (1 - Math.pow(1 - k, 2.6)); if (k < 1) requestAnimationFrame(f); }; requestAnimationFrame(f); } } }, hide: async (o: any) => { surf.get(o.sid)?.wrap.remove(); surf.delete(o.sid); return { y: 0 }; },
  gone: async (o: any) => { surf.get(o.sid)?.wrap.remove(); surf.delete(o.sid); },
  addListener: async (e: string, f: any) => { (e === 'field' ? fls : e === 'tap' ? ls : e === 'scroll' ? sls : e === 'trace' ? tls : []).push(f); return { remove: () => {} }; },
  // A text field: an <input> over the box, like the phone's own field.
  field: async (o: any) => {
    const k = o.sid + ':' + o.fid;
    let i = fields.get(k);
    if (!i) {
      i = document.createElement('input');
      i.addEventListener('input', () => fls.forEach((f) => f({ sid: o.sid, fid: o.fid, value: i!.value, submit: false })));
      i.addEventListener('keydown', (ev) => { if (ev.key === 'Enter') fls.forEach((f) => f({ sid: o.sid, fid: o.fid, value: i!.value, submit: true })); });
      document.body.append(i); fields.set(k, i);
    }
    if (o.value !== undefined && i.value !== o.value) i.value = o.value;
    i.placeholder = o.hint ?? '';
    i.style.cssText = `position:fixed;left:${o.x}px;top:${o.y}px;width:${o.w}px;height:${o.h}px;z-index:99;border:0;background:transparent;font:600 ${o.z ?? 15}px Nunito;color:${o.c ? cssC(o.c) : '#000'};outline:none`;
    if (o.focus) i.focus();
  },
  fieldGone: async (o: any) => { fields.get(o.sid + ':' + o.fid)?.remove(); fields.delete(o.sid + ':' + o.fid); },
};
