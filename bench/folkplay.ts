// Our own character player beside the live character (pathFolk.ts, folkPlay.ts): every person of the path's cast, the
// live actor on the left and the player's canvas on the right, at `?w=` px wide. `?still=1` the player's still;
// `?t=ms` holds the player at that moment of its loop (window.__at(ms) to move it). bench/folkplay.html?w=180
import { actor } from '../src/ui/actor';
import { FOLK, KIDS, PLAN_NAMES } from '../src/ui/pathFolk';
import { pieces, bitmaps } from '../src/ui/folkDraw';
import { Folk, VB, key, needs, PLANS } from '../src/ui/folkPlay';
import { initI18n } from '../src/i18n';
import { figureSvg, parse } from '../src/ui/figure';
await initI18n();
const q = new URLSearchParams(location.search);
const W = Number(q.get('w') ?? 180), dpr = devicePixelRatio;
const css = document.createElement('style');
css.textContent = `html,body{margin:0;background:${q.get('bg') ?? '#cfe6d8'}} .row{display:flex;gap:24px;padding:12px;align-items:flex-end}
.cell{position:relative;width:${W * 290 / 200}px;height:${W * 308 / 200}px;outline:1px dashed #0002}
.cell .fg-actor{position:absolute;left:${W * 45 / 200}px;top:${W * 32 / 200}px;width:${W}px}
.cell canvas{position:absolute;inset:0;width:100%;height:100%}`;
document.head.append(css);
const store = new Map<string, unknown>();
// ?grid=1: only the player, every person in a grid as on the path (each scene on a clock of its own, the halaqah pair
// sharing one), for recordings: window.__at(ms) draws that moment, window.__tap(n, ms) taps person n at that moment.
const grid = !!q.get('grid');
if (grid) document.body.style.cssText = 'display:flex;flex-wrap:wrap;justify-content:center;align-content:flex-start;padding:8px';
const folks: Folk[] = [];
const jobs: Promise<void>[] = [];
let n = 0;
// ?only=n: only person n (counted over every scene), on a clock starting at 0 (to look at its moves frame by frame).
const only = q.get('only') === null ? -1 : Number(q.get('only'));
for (let k = 0; k < FOLK.length; k++) FOLK[k].forEach((code, i) => {
  const at = n++;
  if (only >= 0 && at !== only) return;
  const row = document.createElement('div'); row.className = 'row';
  const a = document.createElement('div'); a.className = 'cell';
  const b = document.createElement('div'); b.className = 'cell';
  if (grid) { row.style.padding = '0'; b.style.outline = 'none'; row.append(b); } else row.append(a, b);
  document.body.append(row);
  const plan = PLANS[PLAN_NAMES[k][i]];
  // ?ref=1: the still drawing of the plan's look (face, pose) instead of the live actor, to check the parts against.
  if (grid) { /* the player only */ }
  else if (q.get('ref')) { const f = parse(code)!; const w = document.createElement('div'); w.className = 'fg-actor'; w.innerHTML = figureSvg(f, { still: true, ...(plan.face ? { xp: plan.face as never } : {}), ...(plan.pose ? { pose: plan.pose as never } : {}) }); w.querySelector('svg')!.style.cssText = 'width:100%;height:auto;display:block;overflow:visible'; a.append(w); }
  else if (!q.get('nolive')) { const x = actor('', code); if (x) a.append(x.el); }
  const cv = document.createElement('canvas'); b.append(cv);
  const px = (W * 290 / 200) * dpr / VB.w;
  cv.width = Math.round(VB.w * px); cv.height = Math.round(VB.h * px);
  jobs.push((async () => {
    for (const [pose, face, which] of needs(plan)) {
      const ps = await pieces(code, pose as never, (face || null) as never, which, px);
      for (const w of which) store.set(key(code, w, pose, face, px), ps[w] ? ps[w].p : null);
    }
    void bitmaps;
    const f = new Folk(cv, px, code, plan, KIDS[k][i], grid && only < 0 ? (k * 2711) % 12000 : 0, (kk) => store.get(kk) as never, 0);
    folks[at] = f;
    f.draw(Number(q.get('t') ?? 0), !!q.get('still'));
  })());
});
const w = window as unknown as Record<string, unknown>;
w.__at = (ms: number) => folks.forEach((f) => f.draw(ms));
w.__tap = (i: number, ms: number) => folks[i]?.tap(ms);
void Promise.all(jobs).then(() => { w.__ready = true; });
