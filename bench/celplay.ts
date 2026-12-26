// A film of flat shapes played as a phone plays it, and how long its pictures take:
//   bench/celplay.html?size=360&many=1&slow=1   (`size` CSS pixels wide, `many` of them at once, `slow`: the worker so many times slower)
import { CelPlay } from '../src/ui/rig/celplay';
const q = new URLSearchParams(location.search), n = (k: string, d: number) => +(q.get(k) ?? d), size = n('size', 360), many = n('many', 1), dpr = Math.min(3, devicePixelRatio), W = window as unknown as Record<string, unknown>;
/** The film's own frame: 456 units high, his origin at (-75, 20) of its middle. */
const HIGH = 456, AT = [-75, 20], k = (size * dpr) / HIGH, from = performance.now(), L: CelPlay[] = [];
for (let i = 0; i < many; i++) {
  const c = document.createElement('canvas'); c.width = c.height = Math.round(size * dpr); c.style.cssText = `width:${size}px;height:${size}px;display:inline-block`; document.body.append(c);
  L.push(new CelPlay(c.getContext('webgl', { alpha: true, premultipliedAlpha: true, antialias: false })!, new Worker(new URL('./celplayWorker.ts', import.meta.url), { type: 'module' }), { k, x: c.width / 2 - AT[0] * k, y: c.height / 2 - AT[1] * k }, n('slow', 1)));
}
const work: number[] = [], gap: number[] = []; let last = 0, start = 0; const now = () => performance.now();
const go = (t: number) => { start ||= t; const a = now(); L.forEach((l, i) => { if (l.show((t - start) / 1000 + i * 2.3) && !i) W.__load ??= now() - from; }); work.push(now() - a); if (last) gap.push(t - last); last = t; requestAnimationFrame(go); }; requestAnimationFrame(go);
/** What happened since it was asked last. */
W.__told = () => { const s = (a: number[]) => { const b = [...a].sort((x, y) => x - y), p = (u: number) => +(b[Math.floor((b.length - 1) * u)] ?? 0).toFixed(2); return { mid: p(0.5), p95: p(0.95), most: p(1) }; }, r = { pictures: work.length, page: s(work), gap: s(gap), late: gap.filter((g) => g > 25).length, each: L.map((l) => l.each).join(), moment: L.map((l) => +l.took.toFixed(1)).join() }; work.length = gap.length = 0; return r; };
