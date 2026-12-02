// The bendy player's test bench: characters in a row, each playing the same run of gestures, on one clock.
// `?figs=[…]` the looks (figure fields), `?w=` px per character, `?feel=calm,playful,…` one per character.
// window.__at(ms) draws that moment (the springs are run up to it); window.__ready once the pieces are drawn.
import { pieces } from '../src/ui/folkDraw';
import { VB, gait, dust, type EyesPart, type Part, type RideKit } from '../src/ui/folkPlay';
import { Bendy, FEELS, GESTURES, POSED, type Want } from '../src/ui/bendy';
import { DEFAULT, bendyRig, encode, ridePlan } from '../src/ui/figure';
import { initI18n } from '../src/i18n';
await initI18n();
const q = new URLSearchParams(location.search);
const W = Number(q.get('w') ?? 220), dpr = devicePixelRatio;
const figs: Record<string, number>[] = JSON.parse(q.get('figs') ?? '[{"body":0,"skin":2,"beard":1,"head":1,"outfit":0}]');
const feels = (q.get('feel') ?? '').split(',');
// `?v=1,2,…` per character: 2 = test 2 (posed hop and cheer, the head stretching, the eyes acting, smears).
const vers = (q.get('v') ?? '').split(',');
document.body.style.cssText = `margin:0;background:${q.get('bg') ?? '#f4f1ea'};display:flex;flex-wrap:wrap;justify-content:center;gap:0;padding:0`;
export const RUN: [string, number][] = JSON.parse(q.get('run') ?? '[["idle",1.2],["hop",1.25],["idle",0.5],["wave",2.2],["idle",0.4],["cheer",1.9],["idle",0.4],["wiggle",2.2],["idle",0.8]]');
const total = RUN.reduce((s, r) => s + r[1], 0);
const RIDE_RUN: [string, number][] = [['ride', 2.4], ['ridewave', 2.4], ['ride', 0.8], ['ridecheer', 1.9], ['ride', 2.6]];
function want(t: number, R: Parameters<typeof GESTURES.idle>[2], v2 = false): Want {
  let s = 0;
  const run = R.mount ? RIDE_RUN : RUN;
  for (const [g, d] of run) { if (t < s + d) return ((v2 && POSED[g]) || GESTURES[g])(t - s, d, R, t); s += d; }
  return GESTURES[R.mount ? 'ride' : 'idle'](t, 1, R, t);
}
const FACES = ['', 'happy', 'laugh', 'wow'];
const TOP = 70; // headroom for a hop
const actors: { b: Bendy; cv: HTMLCanvasElement; rig: ReturnType<typeof bendyRig>; t: number; kit: RideKit | null; bit: number[]; v2: boolean }[] = [];
const px = (W * 290 / 200) * dpr / VB.w;
for (let i = 0; i < figs.length; i++) {
  const f = { ...DEFAULT, hold: 0, pose: 0, pet: 0, ...figs[i] } as typeof DEFAULT, code = encode(f);
  const cv = document.createElement('canvas');
  cv.width = Math.round(VB.w * px); cv.height = Math.round((VB.h + TOP) * px);
  cv.style.cssText = `width:${W * 290 / 200}px;height:${W * (308 + TOP) / 200}px`;
  document.body.append(cv);
  const body = (await pieces(code, 'wave', null, 'b', px)).b?.p as Part | null;
  const heads: Record<string, { h: Part | null; e: EyesPart | null; o: Part | null }> = {};
  for (const fc of FACES) { const ps = await pieces(code, '', (fc || null) as never, 'heo', px); heads[fc] = { h: (ps.h?.p as Part) ?? null, e: (ps.e?.p as EyesPart) ?? null, o: (ps.o?.p as Part) ?? null }; }
  const rig = bendyRig(f);
  const kit = rig.mount ? ((await pieces(code, '', null, 'r', px)).r?.p as RideKit | null) : null;
  const rp = rig.mount ? ridePlan(f) : { mx: 0, ms: 0 }, bp = rig.mount === 'camel' ? [189, -363] : [181, -239];
  const b = new Bendy(rig, { body, head: (fc) => heads[fc]?.h ?? null, eyes: (fc) => heads[fc]?.e ?? null, over: (fc) => heads[fc]?.o ?? null }, px,
    FEELS[feels[i] || 'calm'] ?? FEELS.calm, kit ? kit.at[3] : 250, vers[i] === '2');
  actors.push({ b, cv, rig, t: 0, kit, bit: [rp.mx + bp[0] * rp.ms, 249 + bp[1] * rp.ms], v2: vers[i] === '2' });
}
function at(ms: number) {
  const T = Math.min(ms / 1000, total + 5);
  for (const a of actors) {
    if (T < a.t) { a.t = 0; } // (a jump back: run again from the start)
    while (a.t < T) { const dt = Math.min(1 / 120, T - a.t); a.b.step(dt, want(a.t + dt, a.rig, a.v2)); a.t += dt; }
    const ctx = a.cv.getContext('2d')!;
    ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.clearRect(0, 0, a.cv.width, a.cv.height);
    ctx.setTransform(px, 0, 0, px, -VB.x * px, (TOP - VB.y) * px);
    if (a.kit) ride(ctx, a, a.t); else a.b.draw(ctx);
  }
}
const rad = (d: number) => (d * Math.PI) / 180;
const pt = (p: { x: number; y: number; w: number; h: number; bm: CanvasImageSource } | null, ctx: CanvasRenderingContext2D) => { if (p) ctx.drawImage(p.bm, p.x, p.y, p.w, p.h); };
/** The mount as the folk player draws it (folkPlay `ride()`), the bendy rider in its saddle, and reins from its hands. */
function ride(ctx: CanvasRenderingContext2D, a: (typeof actors)[number], T: number) {
  const K = a.kit!, G = gait(K.kind, T);
  pt(K.sh as never, ctx);
  const body = () => { ctx.translate(0, G.bob); ctx.translate(K.body[0], K.body[1]); ctx.rotate(rad(G.rock)); ctx.translate(-K.body[0], -K.body[1]); };
  const turn = (o: [number, number], deg: number) => { ctx.translate(o[0], o[1]); ctx.rotate(rad(deg)); ctx.translate(-o[0], -o[1]); };
  ctx.save(); body();
  for (const it of K.items) {
    if (!it.p) continue;
    const deg = it.k === 'g' ? G.legs[it.leg ?? 0] ?? 0 : it.k === 'h' ? G.head : it.k === 't' ? G.tail : 0;
    if (it.k === 'run' || (!deg && it.k !== 'q') || !it.o) { pt(it.p as never, ctx); continue; }
    ctx.save();
    if (it.k === 'q') { ctx.translate(it.o[0], it.o[1]); ctx.transform(1, 0, Math.tan(rad(G.q)), 1, 0, 0); ctx.translate(-it.o[0], -it.o[1]); } else turn(it.o, deg);
    pt(it.p as never, ctx); ctx.restore();
  }
  ctx.restore();
  const [tx, ty, R, ay] = K.at;
  const M = new DOMMatrix().translate(tx, ty).scale(R).translate(0, G.rb).translate(100, ay).rotate(G.rl).translate(-100, -ay);
  ctx.save();
  ctx.translate(tx, ty); ctx.scale(R, R);
  ctx.beginPath(); ctx.rect(-60, -80, 320, ay + 80); ctx.clip();
  ctx.translate(0, G.rb); turn([100, ay], G.rl);
  a.b.draw(ctx);
  ctx.restore();
  ctx.save(); body(); pt(K.front as never, ctx); ctx.restore();
  // The hands on the reins come in front of the robe draped over the saddle: the arms again, from the lap down.
  ctx.save();
  ctx.translate(tx, ty); ctx.scale(R, R); ctx.translate(0, G.rb); turn([100, ay], G.rl);
  ctx.beginPath(); ctx.rect(-60, ay - 40, 320, 200); ctx.clip();
  a.b.draw(ctx, 'arms');
  ctx.restore();
  // The reins, from each hand on them to the bit, which moves with the head.
  const bit = new DOMMatrix().translate(0, G.bob).translate(K.body[0], K.body[1]).rotate(G.rock).translate(-K.body[0], -K.body[1])
    .translate(K.head[0], K.head[1]).rotate(G.head).translate(-K.head[0], -K.head[1]).transformPoint(new DOMPoint(a.bit[0], a.bit[1]));
  ctx.strokeStyle = '#6B3E26'; ctx.lineWidth = 1.6; ctx.lineCap = 'round';
  a.b.handsAt().forEach((h, i) => {
    const q = M.transformPoint(new DOMPoint(h[0], h[1]));
    if (q.y < M.transformPoint(new DOMPoint(100, ay - 60)).y) return; // a hand up off the reins
    ctx.beginPath(); ctx.moveTo(q.x, q.y); ctx.quadraticCurveTo((q.x + bit.x) / 2, Math.max(q.y, bit.y) + 8, bit.x, bit.y); ctx.stroke();
  });
  if (K.kind === 'horse') K.dust.forEach(([x, y], i) => {
    const [al, s, dr] = dust(T, i === 0);
    if (al <= 0) return;
    ctx.globalAlpha = al; ctx.fillStyle = 'rgb(226,205,170)';
    const dx = (i === 0 ? -1 : 1) * dr * 40, r = 13 * s;
    ctx.beginPath(); ctx.ellipse(x + dx, y - 3 - dr * 20, r, r * 0.5, 0, 0, Math.PI * 2); ctx.fill();
    ctx.globalAlpha = 1;
  });
}
const w = window as unknown as Record<string, unknown>;
w.__at = at; w.__total = total; w.__Bendy = Bendy; w.__ready = true; w.__dbg = () => actors.map((a) => ({ sh: a.rig.sh, rest: a.rig.rest, len: a.rig.len, r: a.rig.r, at: a.kit?.at, hands: a.b.handsAt(), hc: (a.b as never as { headC: number[] }).headC, neck: (a.b as never as { neck: number[] }).neck, hp: [(a.b as never as { hx: { x: number } }).hx.x, (a.b as never as { hy: { x: number } }).hy.x], open: (a.b as never as { open: boolean[] }).open }));
if (!q.get('hold')) { const t0 = performance.now(); const loop = () => { at((performance.now() - t0) % (total * 1000)); requestAnimationFrame(loop); }; requestAnimationFrame(loop); }
else at(Number(q.get('t') ?? 0));
