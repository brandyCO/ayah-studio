// A costume alive, played the way the phone plays it (StageLiving.java's rules, on a canvas): every piece one picture, no
// drawing while it moves. ?w=&h= the frame, ?size= the box in pixels, ?live=1 its own clock (a click is a tap),
// ?n= how many side by side. __at(ms, tapMs) one frame; __cost() what it holds.
import { DEFAULT, normalize, setAnime, setClean, type Fig } from '../src/ui/figure';
import { camelAlive } from '../src/ui/costumes/camelAlive';
import type { AlivePart } from '../src/ui/costumes/alive';
import type { Key, Loop } from '../src/ui/livingKit';
setAnime(true); setClean(false);
const q = new URLSearchParams(location.search), N = (k: string, d: number) => +(q.get(k) ?? d);
const W = N('w', 540), H = N('h', 720), SIZE = N('size', 480), PAD = 20, SPAN = 240;
const WHO: Record<string, Partial<Fig>> = { man: { body: 0, skin: 2, hair: 1, beard: 1, head: 0, headC: 0, outfit: 0, outC: 2, hold: 0 }, boy: { body: 2, skin: 4, hair: 2, hairC: 0, head: 0, outfit: 0, outC: 5, hold: 0, beard: 0 } };
const t0 = performance.now(), alive = camelAlive(normalize({ ...DEFAULT, ...WHO[q.get('who') ?? 'man'] } as Fig)), cutMs = performance.now() - t0;
interface P { p: AlivePart; up: number; depth: number; im?: ImageBitmap | HTMLCanvasElement; b: [number, number, number, number]; al: number; a: Tr[]; act: Tr[]; actD: number }
interface Tr { d: number; k: { t: number; v: number }[]; p: number }
const flat: P[] = [];
const PR: [number, (k: Key) => number | undefined][] = [[0, (k) => k.x], [1, (k) => k.y], [2, (k) => k.r], [3, (k) => k.sx ?? k.s], [4, (k) => k.sy ?? k.s], [5, (k) => k.op]];
const tracks = (a: Loop[] = []): Tr[] => a.flatMap((l) => PR.map(([p, g]) => ({ d: l.d, p, k: l.k.filter((k) => g(k) !== undefined).map((k) => ({ t: k.t, v: g(k)! })) })).filter((t) => t.k.length));
const add = (p: AlivePart, up: number, depth: number) => { const i = flat.length; flat.push({ p, up, depth, b: [0, 0, 0, 0], al: 1, a: tracks(p.a), act: tracks(p.act), actD: p.act?.[0]?.d ?? 0 }); for (const c of p.kids ?? []) add(c, i, depth + 1); };
for (const p of alive.parts) add(p, -1, 0);
const cv = document.getElementById('c') as HTMLCanvasElement, g = cv.getContext('2d')!;
cv.width = W; cv.height = H; cv.style.width = `${W / N('css', 1)}px`;
let bytes = 0, pics = 0;
const px = Math.ceil((SPAN * SIZE) / 200), made = new Map<string, Promise<[HTMLCanvasElement, [number, number, number, number]]>>();
async function raster(svg: string): Promise<[HTMLCanvasElement, [number, number, number, number]]> {
  const im = new Image();
  im.src = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg.replace(/viewBox="0 0 200 200"/, `viewBox="${-PAD} ${-PAD} ${SPAN} ${SPAN}" width="${px}" height="${px}"`))}`;
  await im.decode();
  const s = 4, sp = Math.ceil(px / s), sc = document.createElement('canvas'); sc.width = sc.height = sp;
  const sg = sc.getContext('2d', { willReadFrequently: true })!; sg.drawImage(im, 0, 0, sp, sp);
  const d = sg.getImageData(0, 0, sp, sp).data; let x0 = sp, y0 = sp, x1 = -1, y1 = -1;
  for (let y = 0; y < sp; y++) for (let x = 0; x < sp; x++) if (d[(y * sp + x) * 4 + 3]) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
  const X = Math.max(0, x0 - 1) * s, Y = Math.max(0, y0 - 1) * s, w = Math.min(px, (x1 + 2) * s) - X, h = Math.min(px, (y1 + 2) * s) - Y, c = document.createElement('canvas');
  c.width = Math.max(1, w); c.height = Math.max(1, h); c.getContext('2d')!.drawImage(im, -X, -Y, px, px);
  bytes += w * h * 4; pics++;
  const u = SPAN / px; return [c, [X * u - PAD, Y * u - PAD, w * u, h * u]];
}
const val = (t: Tr, ph: number) => { const k = t.k; let i = 0; while (i < k.length - 1 && k[i + 1].t < ph) i++; const a = k[i], b = k[Math.min(k.length - 1, i + 1)]; return b.t === a.t || ph <= a.t ? a.v : a.v + (b.v - a.v) * Math.min(1, (ph - a.t) / (b.t - a.t)); };
const v = [0, 0, 0, 1, 1, 1], w = [0, 0, 0, 1, 1, 1];
function frame(ms: number, tap = -1) {
  g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, W, H);
  g.setTransform(SIZE / 200, 0, 0, SIZE / 200, (W - SIZE) / 2, H - SIZE * 1.04 + N('dy', 0)); g.save();
  let depth = 0; draws = 0;
  for (const f of flat) {
    while (depth > f.depth) { g.restore(); depth--; }
    const rest = f.p.op ?? 1; v[0] = v[1] = v[2] = 0; v[3] = v[4] = 1; v[5] = rest;
    for (const t of f.a) v[t.p] = val(t, (ms % t.d) / t.d);
    const s = tap >= 0 ? ms - tap : -1;
    if (s >= 0 && s < f.actD) {
      const m = Math.min(1, s / 50, (f.actD - s) / 300), q = m * m * (3 - 2 * m);
      w[0] = w[1] = w[2] = 0; w[3] = w[4] = 1; w[5] = rest;
      for (const t of f.act) w[t.p] = val(t, s / t.d);
      for (let i = 0; i < 5; i++) v[i] += (w[i] - v[i]) * q; v[5] = w[5];
    }
    const [ox, oy] = f.p.o ?? [100, 100];
    f.al = v[5] * (f.up >= 0 ? flat[f.up].al : 1);
    g.save(); depth++;
    g.translate(ox + v[0], oy + v[1]); if (v[2]) g.rotate((v[2] * Math.PI) / 180); g.scale(v[3], v[4]); g.translate(-ox, -oy);
    if (f.im && f.al > 0.002) { g.globalAlpha = f.al; g.drawImage(f.im, f.b[0], f.b[1], f.b[2], f.b[3]); draws++; }
    if (f.p.round) { g.beginPath(); g.arc(f.p.round[0], f.p.round[1], f.p.round[2], 0, 7); g.clip(); }
  }
  while (depth-- > 0) g.restore();
  g.restore();
}
let draws = 0;
(async () => {
  const t1 = performance.now();
  for (const f of flat) if (f.p.svg) { if (!made.has(f.p.svg)) made.set(f.p.svg, raster(f.p.svg)); [f.im, f.b] = await made.get(f.p.svg)!; }
  const drawMs = performance.now() - t1;
  frame(0);
  Object.assign(window as any, { __at: frame, __flat: flat, __alive: alive, __cost: () => ({ parts: flat.length, pics, mb: +(bytes / 1048576).toFixed(2), draws, cutMs: Math.round(cutMs), drawMs: Math.round(drawMs), keys: flat.reduce((s, f) => s + [...f.a, ...f.act].reduce((z, t) => z + t.k.length, 0), 0), json: JSON.stringify(alive.parts, (k, x) => (k === 'svg' ? undefined : x)).length }), __ready: true });
  if (q.get('live')) {
    let tap = -1; const z = performance.now(); addEventListener('pointerdown', () => { tap = performance.now() - z; });
    const work: number[] = [], gap: number[] = []; let last = 0; (window as any).__live = { work, gap, tap: () => { tap = performance.now() - z; } };
    const loop = (n: number) => { if (last) gap.push(n - last); last = n; const a = performance.now(); frame(n - z, tap); work.push(performance.now() - a); requestAnimationFrame(loop); }; requestAnimationFrame(loop);
  }
})();
