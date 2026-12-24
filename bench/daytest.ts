// The everyday stills' route, testable inside any page (the app's own WebView through DevTools, WebKit, Chromium):
// window.__dayTest({ how: 'worker' | 'slices' | 'none', n, h }) lays a profile and a league over the page, draws them and resolves
// with the time until all show, the page's long tasks and its frame times while the list scrolls.
//  - worker: built and painted in two workers (folkDraw's canvas renderer), handed over as bitmaps.
//  - slices: the fallback where canvases in workers are not trusted (WebKit froze on them, 1-2 Dec): the SVG text comes
//    from a worker, the page paints it one shape at a time, ≤ 6 ms of work a frame (folkKit.paint's steps).
import { folkKit } from '../src/ui/folkDraw';
import { VB } from '../src/ui/folkPlay';
import DayWorker from './dayWorker?worker&inline';
type Slot = { el: HTMLElement; i: number; h: number };
export interface DayRes { how: string; dpr: number; n: number; shownMs: number; longTasks: number[]; longTotal: number; worstFrame: number; slowFrames: number; frames: number; errors: string[]; webp: number; webpMs: number; webpKb: number }
export function dayTest(o: { how?: string; n?: number; h?: number; workers?: number; webp?: boolean } = {}): Promise<DayRes> {
  const how = o.how ?? 'worker', N = o.n ?? 16, dpr = devicePixelRatio, errors: string[] = [];
  const box = document.createElement('div');
  box.style.cssText = 'position:fixed;inset:0;z-index:2147483647;overflow:auto;background:#131F24;font:700 14px system-ui';
  document.body.append(box);
  const longs: number[] = [], frames: number[] = [], slots: Slot[] = [];
  let po: PerformanceObserver | null = null;
  try { po = new PerformanceObserver((l) => { for (const e of l.getEntries()) longs.push(Math.round(e.duration)); }); po.observe({ type: 'longtask', buffered: false }); } catch { /* WebKit: no long tasks; frame times still tell */ }
  const mk = (i: number, h: number, into: HTMLElement) => { const el = document.createElement('div'); el.style.cssText = `position:relative;flex:none;width:${(h * 200) / 262}px;height:${h}px;border-radius:50%;background:radial-gradient(closest-side,#22343c,#22343c00)`; into.append(el); slots.push({ el, i, h }); };
  const hero = document.createElement('div'); hero.style.cssText = 'height:300px;display:flex;justify-content:center;align-items:flex-end'; box.append(hero); mk(0, o.h ?? 260, hero);
  for (let i = 0; i < N; i++) { const r = document.createElement('div'); r.style.cssText = 'display:flex;align-items:center;gap:12px;height:72px;padding:0 16px;border-bottom:1px solid #1c2c33'; mk(i, 64, r); const b = document.createElement('div'); b.style.cssText = 'flex:1;height:12px;border-radius:6px;background:#22343c'; r.append(b); box.append(r); }
  const put = (s: Slot, src: CanvasImageSource & { width: number; height: number }, b: number[]) => {
    const u = s.h / 262, c = document.createElement('canvas'); c.width = src.width; c.height = src.height;
    c.style.cssText = `position:absolute;left:${b[0] * u}px;top:${b[1] * u}px;width:${b[2] * u}px;height:${b[3] * u}px`;
    if (src instanceof ImageBitmap) (c.getContext('bitmaprenderer') as ImageBitmapRenderingContext).transferFromImageBitmap(src); else c.getContext('2d')!.drawImage(src, 0, 0);
    s.el.append(c);
  };
  const t0 = performance.now(); let shown = 0, tAll = 0, webp = 0, webpMs = 0, webpKb = 0;
  const done = () => { if (++shown === slots.length) tAll = performance.now() - t0; };
  const K = o.workers ?? 2, WS = Array.from({ length: K }, () => new DayWorker()); let id = 0; const wait = new Map<number, Slot>();
  // slices: what is left to paint, one person at a time (the profile first)
  const jobs: { s: Slot; it: Generator<void, void, void>; cv: OffscreenCanvas | HTMLCanvasElement }[] = [];
  // Painting in each frame gets what the engine leaves of 16 ms (its own share = the frame's length minus what we
  // painted in it), 1-6 ms; on a phone whose frames are late even without us (an emulator without a GPU draws ~5 a
  // second) a steady 6 ms (a 2 ms cut there made the pictures take 40 s). More in idle time where the engine has a
  // requestIdleCallback (Safari has none).
  let mine = 0;
  const paintFor = (ms: number) => {
    const t0 = performance.now(), end = t0 + ms;
    do {
      const j = jobs[0]; if (!j) break;
      if (!j.it.next().done) continue;
      { jobs.shift(); put(j.s, j.cv as any, [VB.x, VB.y, VB.w, VB.h]); done(); }
    } while (performance.now() < end);
    mine += performance.now() - t0;
  };
  const budget = (frame: number) => { const own = frame - mine; mine = 0; return own > 16 ? 6 : Math.max(1, Math.min(6, 14 - own)); };
  const ric = (window as any).requestIdleCallback as undefined | ((f: (d: { timeRemaining(): number }) => void, o?: object) => number);
  let idling = false;
  const idle = () => {
    if (!ric || idling || !jobs.length) return;
    idling = true;
    ric((d) => { idling = false; const left = Math.min(8, d.timeRemaining() - 1); if (left > 1) paintFor(left); idle(); }, { timeout: 200 });
  };
  for (const W of WS) {
    W.onerror = (e) => errors.push(`worker: ${e.message}`);
    W.onmessage = (e) => {
      const s = wait.get(e.data.id)!;
      if (e.data.svg) {
        const px = (s.h * dpr) / 262, svg = e.data.svg as string;
        const cv: OffscreenCanvas | HTMLCanvasElement = typeof OffscreenCanvas !== 'undefined' ? new OffscreenCanvas(Math.round(VB.w * px), Math.round(VB.h * px)) : Object.assign(document.createElement('canvas'), { width: Math.round(VB.w * px), height: Math.round(VB.h * px) });
        // reading the 200 KB of SVG text is sliced too (it was one task of up to a second on the emulator)
        const it = (function* () { const d = yield* folkKit.reading(svg); yield* folkKit.paint(cv.getContext('2d', { willReadFrequently: true }) as any, d, d.root.k[0].k, px); })();
        jobs.push({ s, it, cv }); idle(); return;
      }
      if (e.data.img) { put(s, e.data.img, e.data.box); done(); }
      if (e.data.webp) { webp++; webpKb += e.data.webp.size / 1024; if (webp === slots.length) webpMs = performance.now() - t0; }
    };
  }
  // none: the same page and scrolling with nothing drawn (the engine's own frame times, to compare against)
  if (how === 'none') for (const _ of slots) done();
  else for (const s of slots) { wait.set(++id, s); WS[id % K].postMessage({ id, i: s.i, px: (s.h * dpr) / 262, rest: true, text: how === 'slices', webp: !!o.webp }); }
  let last = performance.now();
  return new Promise((ok) => {
    const tick = (t: number) => {
      frames.push(t - last); last = t; box.scrollTop += 2;
      if (how === 'slices') { paintFor(budget(frames[frames.length - 1])); idle(); }
      const wait = !tAll || (o.webp && how !== 'slices' && !webpMs && t - t0 < 30000);
      if ((wait && t - t0 < 60000) || t - t0 < tAll + 800) { requestAnimationFrame(tick); return; }
      po?.disconnect(); for (const W of WS) W.terminate(); box.remove();
      const f = frames.slice(2).sort((a, b) => b - a);
      ok({ how: how === 'worker' ? `worker×${K}` : how, dpr, n: slots.length, shownMs: Math.round(tAll || -1), longTasks: longs, longTotal: longs.reduce((a, b) => a + b, 0), worstFrame: Math.round(f[0] ?? 0), slowFrames: f.filter((x) => x > 20).length, frames: frames.length, errors, webp, webpMs: Math.round(webpMs), webpKb: Math.round(webpKb) });
    };
    requestAnimationFrame(tick);
  });
}
(window as any).__dayTest = dayTest;
