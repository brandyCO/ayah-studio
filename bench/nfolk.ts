// The Learn path's people recorded for the native player (src/native/rec.ts): every person drawn into the recorder at
// 30 frames a second for `?ms=` (12 s), and the lists replayed on a real canvas beside the player's own drawing, to check
// the replay matches (window.__at(ms) shows that moment on both). Reports floats per frame and bytes a second.
import { FOLK, KIDS, PLAN_NAMES } from '../src/ui/pathFolk';
import { pieces } from '../src/ui/folkDraw';
import { Folk, VB, key, needs, PLANS } from '../src/ui/folkPlay';
import { Pics, Rec } from '../src/native/rec';
import { between, replay } from '../src/native/replay';
import { initI18n } from '../src/i18n';
await initI18n();
const q = new URLSearchParams(location.search);
const W = Number(q.get('w') ?? 120), dpr = devicePixelRatio, MS = Number(q.get('ms') ?? 12000), FPS = Number(q.get('fps') ?? 30);
document.body.style.cssText = 'margin:0;background:#cfe6d8;display:flex;flex-wrap:wrap;gap:8px;padding:8px';
const store = new Map<string, unknown>();
const imgs = new Map<number, CanvasImageSource>();
const pics = new Pics((id, img) => imgs.set(id, img));
const rows: { f: Folk; rec: Rec; real: HTMLCanvasElement; copy: HTMLCanvasElement; frames: { ops: Float32Array; sig: number }[] }[] = [];
const stats: Record<string, unknown>[] = [];
let n = 0;
const jobs: Promise<void>[] = [];
for (let k = 0; k < FOLK.length; k++) FOLK[k].forEach((code, i) => {
  const at = n++;
  const plan = PLANS[PLAN_NAMES[k][i]];
  const px = (W * 290 / 200) * dpr / VB.w;
  const mkc = () => { const c = document.createElement('canvas'); c.width = Math.round(VB.w * px); c.height = Math.round(VB.h * px); c.style.width = `${W * 290 / 200}px`; return c; };
  const real = mkc(), copy = mkc();
  const cell = document.createElement('div'); cell.style.cssText = 'display:flex;gap:2px;outline:1px dashed #0002'; cell.append(real, copy); document.body.append(cell);
  jobs.push((async () => {
    for (const [pose, face, which] of needs(plan)) {
      const ps = await pieces(code, pose as never, (face || null) as never, which, px);
      for (const w of which) store.set(key(code, w, pose, face, px), ps[w] ? ps[w].p : null);
    }
    const get = (kk: string) => store.get(kk) as never;
    const f = new Folk(real, px, code, plan, KIDS[k][i], 0, get, 0);
    const rec = new Rec(real, pics);
    const fr = new Folk({ width: real.width, height: real.height, getContext: () => rec } as never, px, code, plan, KIDS[k][i], 0, get, 0);
    const frames: { ops: Float32Array; sig: number }[] = [];
    const t0 = performance.now();
    for (let j = 0; j * 1000 / FPS < MS; j++) { fr.draw(j * 1000 / FPS); frames.push(rec.take()); }
    const took = performance.now() - t0;
    let fl = 0, mx = 0, same = 0;
    frames.forEach((x, j) => { fl += x.ops.length; mx = Math.max(mx, x.ops.length); if (j && x.sig === frames[j - 1].sig) same++; });
    stats[at] = { plan: PLAN_NAMES[k][i], floatsPerFrame: Math.round(fl / frames.length), max: mx, eased: `${same}/${frames.length - 1}`, kBps: Math.round(fl * 4 * FPS / frames.length / 1024 * 1.33), msPerFrame: +(took / frames.length).toFixed(3) };
    rows[at] = { f, rec, real, copy, frames };
  })());
});
const w = window as unknown as Record<string, unknown>;
w.__at = (ms: number) => rows.forEach((r) => {
  if (!r) return;
  r.f.draw(ms);
  // As the phone: the frame before `ms` eased towards the next.
  const x = ms / (1000 / FPS), j = Math.min(r.frames.length - 1, Math.floor(x)), a = r.frames[j], b = r.frames[j + 1];
  const g = r.copy.getContext('2d')!; g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, r.copy.width, r.copy.height);
  replay(g, between({ f: a.ops, sig: a.sig }, b && { f: b.ops, sig: b.sig }, x - j), imgs);
});
void Promise.all(jobs).then(() => { w.__stats = stats; w.__imgs = imgs.size; w.__ready = true; (w.__at as (n: number) => void)(0); });
/** How far the replay is from the drawing at `ms`: per person, the share of pixels off by more than 24 (of 255). */
w.__diff = (ms: number) => { (w.__at as (n: number) => void)(ms); return rows.map((r) => {
  const a = r.real.getContext('2d')!.getImageData(0, 0, r.real.width, r.real.height).data, b = r.copy.getContext('2d')!.getImageData(0, 0, r.copy.width, r.copy.height).data;
  let bad = 0; for (let i = 0; i < a.length; i += 4) if (Math.abs(a[i] - b[i]) + Math.abs(a[i + 1] - b[i + 1]) + Math.abs(a[i + 2] - b[i + 2]) + Math.abs(a[i + 3] - b[i + 3]) > 24) bad++;
  return +(100 * bad / (a.length / 4)).toFixed(2);
}); };
