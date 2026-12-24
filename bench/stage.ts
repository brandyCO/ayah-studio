// The bendy stage on the page, on a clock the bench sets (frame-exact videos of the characters as the app plays them):
// the same BendyStage the player runs in its worker (bendyStage.ts), its parts drawn by folkDraw `pieces()` here.
// `?figs=[…]` the looks, `?w=` px per character, `?bold=0,1,…` big-moment characters, `?feel=calm,…` personalities,
// `?plan=[[s, who, {cmd}], …]` what each does when (who = index or -1 for all). window.__at(ms) draws that moment;
// window.__ready once every resting look is in.
import { pieces } from '../src/ui/folkDraw';
import { key, type Piece, type Req } from '../src/ui/folkPlay';
import { BendyStage, FEELS, type Cmd } from '../src/ui/bendyStage';
import { BOLD_BOX, CALM_BOX } from '../src/ui/bendyBox';
import { ENERGY } from '../src/ui/rig';
import { DEFAULT, bendyData, encode, setAnime, type Fig } from '../src/ui/figure';
import type { Xp } from '../src/ui/figure';
import { initI18n } from '../src/i18n';
await initI18n();
const q = new URLSearchParams(location.search);
const W = Number(q.get('w') ?? 220), dpr = devicePixelRatio;
const figs: Record<string, number>[] = JSON.parse(q.get('figs') ?? '[{"body":0,"skin":2,"beard":1,"head":1,"outfit":0}]');
const bolds = (q.get('bold') ?? '').split(','), feels = (q.get('feel') ?? '').split(',');
const plan: [number, number, Cmd][] = JSON.parse(q.get('plan') ?? '[]');
// `?anime=0`: the phone's look of today (no finish), to compare cost and pictures.
if (q.get('anime') === '0') setAnime(false);
document.body.style.cssText = `margin:0;background:${q.get('bg') ?? '#f4f1ea'};display:flex;flex-wrap:wrap;justify-content:center`;
const got = new Map<string, Piece['p']>();
let waiting = 0;
const stages: { s: BendyStage; done: Set<number> }[] = [];
for (let i = 0; i < figs.length; i++) {
  const f = { ...DEFAULT, hold: 0, pose: 0, pet: 0, ...figs[i] } as Fig, code = encode(f);
  // `?box=x,y,w,h` a bigger box in figure units (a leap or a fire day goes far past the usual one)
  const qb = q.get('box')?.split(',').map(Number);
  const bold = bolds[i] === '1', box = qb?.length === 4 ? qb : bold ? BOLD_BOX : CALM_BOX, per = (feels[i] || 'calm') as keyof typeof ENERGY;
  const px = (W * dpr) / 200;
  const cv = document.createElement('canvas');
  cv.width = Math.round(box[2] * px); cv.height = Math.round(box[3] * px);
  cv.style.cssText = `width:${(W * box[2]) / 200}px;height:${(W * box[3]) / 200}px`;
  cv.dataset.i = String(i);
  document.body.append(cv);
  const ask = (r: Req) => {
    waiting++;
    void pieces(r.code, r.pose as never, (r.face || null) as Xp | null, r.want, r.px).then((ps) => {
      for (const k of r.want) got.set(key(r.code, k, r.pose, r.face, r.px), ps[k] ? ps[k].p : null);
    }).finally(() => { waiting--; });
  };
  const bd = bendyData(f); if (q.get('cel') === '0') (bd.rig as { cel: string | null }).cel = null;
  const s = new BendyStage(cv, px, code, bd, bold, FEELS[per] ?? FEELS.calm, ENERGY[per] ?? 0.75, box, (k) => got.get(k), ask, 0);
  stages.push({ s, done: new Set() });
}
// Every face and pose a plan will use, asked for before the clock starts (as the app's player has them by the time).
let T0 = 1e12;
for (const [, who, c] of plan) for (const [i, x] of stages.entries()) if (who < 0 || who === i) x.s.play({ ...c }, -1e9);
let t = 0;
const step = (ms: number) => {
  while (t < ms) {
    t = Math.min(ms, t + 1000 / 60);
    for (const [i, x] of stages.entries()) {
      plan.forEach(([at, who, c], j) => { if ((who < 0 || who === i) && !x.done.has(j) && t >= T0 + at * 1000) { x.done.add(j); x.s.play({ ...c }, t); } });
      x.s.draw(t);
    }
  }
};
// Settle: every piece in (the stage asks for more as it first draws), then the resting breath from the start.
for (let n = 0; n < 400; n++) { step(t + 1000 / 60); await new Promise((r) => setTimeout(r, 10)); if (n > 30 && !waiting) break; }
for (let n = 0; n < 200 && waiting; n++) await new Promise((r) => setTimeout(r, 25));
T0 = t + 1000;
step(T0);
(window as unknown as Record<string, unknown>).__at = (ms: number) => step(T0 + ms);
// `__cost(ms)`: plays that long from where the clock is and returns the main-thread ms each 60 fps frame took (all stages).
(window as unknown as Record<string, unknown>).__cost = (ms: number) => { const out: number[] = []; const end = t + ms;
  while (t < end) { const a = performance.now(); step(t + 1000 / 60); out.push(performance.now() - a); } return out; };
(window as unknown as Record<string, unknown>).__built = performance.now();
(window as unknown as Record<string, unknown>).__ready = true;
