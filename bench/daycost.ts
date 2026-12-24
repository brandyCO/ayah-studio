// Speed proof for the everyday stills (thread "Design living character moments"): a profile character and a league of 16
// people opened cold, the way the app would show them. ?how=today (today's drawing as <img>), naive (new drawing as
// <img> made on the page), worker (new drawing painted in a worker, kept as WebP), warm (the kept WebPs). The list scrolls
// every frame while it runs; window.__res: time until every picture shows, the page's long tasks, frame times.
import { figureSvg, DEFAULT, normalize, type Fig } from '../src/ui/figure';
import { daySvg, person } from './dayLook';
const q = new URLSearchParams(location.search), how = q.get('how') ?? 'worker', N = +(q.get('n') ?? 16), dpr = devicePixelRatio;
const list = document.getElementById('list')!, longs: number[] = [], frames: number[] = [];
new PerformanceObserver((l) => { for (const e of l.getEntries()) longs.push(Math.round(e.duration)); }).observe({ type: 'longtask', buffered: false });
const slots: { el: HTMLElement; i: number; h: number }[] = [];
const hero = document.createElement('div'); hero.className = 'hero'; list.append(hero);
const mk = (i: number, h: number, into: HTMLElement) => { const el = document.createElement('div'); el.className = 'av'; el.style.width = `${(h * 200) / 262}px`; el.style.height = `${h}px`; into.append(el); slots.push({ el, i, h }); };
mk(0, 260, hero);
for (let i = 0; i < N; i++) { const r = document.createElement('div'); r.className = 'row'; mk(i, 64, r); const b = document.createElement('div'); b.className = 'bar'; r.append(b); list.append(r); }
const place = (s: (typeof slots)[0], img: ImageBitmap, box: number[]) => {
  const u = s.h / 262, c = document.createElement('canvas'); c.width = img.width; c.height = img.height;
  Object.assign(c.style, { left: `${box[0] * u}px`, top: `${box[1] * u}px`, width: `${box[2] * u}px`, height: `${box[3] * u}px` });
  (c.getContext('bitmaprenderer') as ImageBitmapRenderingContext).transferFromImageBitmap(img); s.el.append(c);
};
const t0 = performance.now(); let shown = 0, tAll = 0; const work: number[][] = [];
const done = () => { if (++shown === slots.length) tAll = performance.now() - t0; };
const key = (s: (typeof slots)[0]) => `/daychar/${s.i}-${Math.round(s.h * dpr)}.webp`;
async function run() {
  if (how === 'today' || how === 'naive') {
    for (const s of slots) {
      let svg: string;
      if (how === 'today') { const { f } = person(s.i); svg = figureSvg(f as Fig, { plain: true, still: true, xp: 'happy' }).replace(/<svg [^>]*>/, '<svg viewBox="0 0 200 262">'); } else svg = daySvg(s.i);
      const im = new Image(); im.src = 'data:image/svg+xml,' + encodeURIComponent(svg.replace('<svg', '<svg xmlns="http://www.w3.org/2000/svg"'));
      Object.assign(im.style, { left: '0', top: '0', width: '100%', height: '100%' }); s.el.append(im);
      im.decode().then(done, done);
      await new Promise((r) => setTimeout(r, 0));
    }
    return;
  }
  const cache = await caches.open('daychar');
  if (how === 'warm') {
    for (const s of slots) { const r = await cache.match(key(s)); if (!r) { done(); continue; } const box = JSON.parse(r.headers.get('x-box')!); createImageBitmap(await r.blob()).then((b) => { place(s, b, box); done(); }); }
    return;
  }
  const K = +(q.get('workers') ?? 2), WS = Array.from({ length: K }, () => new Worker(new URL('./dayWorker.ts', import.meta.url), { type: 'module' })); let id = 0; const wait = new Map<number, (typeof slots)[0]>();
  for (const W of WS) W.onmessage = (e) => { const s = wait.get(e.data.id)!; if (e.data.webp) { void cache.put(key(s), new Response(e.data.webp, { headers: { 'x-box': JSON.stringify(e.data.box) } })); return; } place(s, e.data.img, e.data.box); work.push(e.data.ms.map((x: number) => Math.round(x))); done(); };
  for (const s of slots) { wait.set(++id, s); WS[id % K].postMessage({ id, i: s.i, px: (s.h * dpr) / 262, rest: true }); }
}
let last = performance.now();
const tick = (t: number) => { frames.push(t - last); last = t; list.scrollTop += 2; if (!tAll || t - t0 < tAll + 800) requestAnimationFrame(tick); else finish(); };
function finish() {
  const f = frames.slice(2).sort((a, b) => b - a);
  (window as any).__res = { how: how === 'worker' ? `worker×${q.get('workers') ?? 2}` : how, dpr, n: slots.length, shownMs: Math.round(tAll), longTasks: longs, longTotal: longs.reduce((a, b) => a + b, 0), worstFrame: Math.round(f[0] ?? 0), slowFrames: f.filter((x) => x > 20).length, frames: frames.length, workerMs: work };
}
requestAnimationFrame(tick); void run();
void DEFAULT; void normalize;
