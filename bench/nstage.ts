// The native stage checked in a browser: what the page hands the phone (src/native/stage.ts calls, caught by `__stage`)
// played back the way StageBendy.java / StageBendy.swift play it: the parts decoded from their PNGs, each move's track
// read frame by frame into the bendy player's wants (bendy.ts `Bendy`, the engine the phones copy), the idle breath,
// blinks and glances worked out here. Each look: the page's own bendy actor on the left, the native one on the right.
// bench/nstage.html?figs=[...]&size=180 · window.__ready() · window.__play(g) plays a move on both.
import { actor, type Actor } from '../src/ui/actor';
import { DEFAULT, bendyData, encode, normalize, type Fig } from '../src/ui/figure';
import { initI18n } from '../src/i18n';
import { Bendy, W0, type Want } from '../src/ui/bendy';
import type { EyesPart, Part } from '../src/ui/folkPlay';
import { stageActor, NUL, SHAPES, TRACK_F, type StageActor } from '../src/native/stageActor';

type J = Record<string, any>; // eslint-disable-line @typescript-eslint/no-explicit-any
async function part(o: J | null | undefined): Promise<Part | null> {
  if (!o || !o.png) return null;
  const b = await (await fetch(`data:image/png;base64,${o.png}`)).blob();
  return { bm: await createImageBitmap(b), x: o.x, y: o.y, w: o.w, h: o.h } as Part;
}
async function read(k: string, o: J | null): Promise<unknown> {
  if (!k.startsWith('e|')) return part(o);
  if (!o) return null;
  const [whole, white, pupil, lid] = await Promise.all([part(o.whole), part(o.white), part(o.pupil), part(o.lid)]);
  return { whole, white, pupil, lid, blink: o.blink ?? true, c: o.c ?? [0, 0], s: o.s ?? [1, 1] } as EyesPart;
}

const cv = document.createElement('canvas');
cv.style.cssText = 'position:fixed;inset:0;width:100vw;height:100vh;pointer-events:none;z-index:9';
document.body.append(cv);
const ctx = cv.getContext('2d')!;
const lib = new Map<string, unknown>();
const figures = new Map<number, Nat>();
const codes = new Map<string, Fig>();
const DART: [number, number, number][] = [[0, 0, 0], [0.21, -4.5, 0], [0.33, 0, 0], [0.58, 4, -2.5], [0.66, 4.5, 0], [0.78, 0, 0], [0.92, -3, 1.5], [0.97, 0, 0]];

/** One native character, as StageBendy plays it. */
class Nat {
  x = 0; y = 0; w = 0; placed = false; b: Bendy | null = null; t: number; last = 0;
  cur: J | null = null; curAt = 0; faceO: string | null = null; faceTill = 0;
  constructor(public o: J) { this.t = o.phase; }
  P(k: string) { return lib.get(this.o.scope + '|' + k) as Part | null | undefined; }
  ready() { return lib.has(this.o.scope + '|b|') && !!this.P('h|') && lib.has(this.o.scope + '|e|'); }
  make() {
    const code = String(this.o.scope).split('|')[0], f = codes.get(code)!, rig = bendyData(f).rig;
    const hold = this.o.hold, act = hold === 'one' ? 'one' : 'wave', P = (k: string) => this.P(k);
    const look = {
      get body() { return hold === 'two' ? null : P('b|' + act) ?? null; },
      rest: P('b|') ?? null, fore: P('f|') ?? null,
      head: (x: string) => P('h|' + x) ?? null, eyes: (x: string) => (lib.get(this.o.scope + '|e|' + x) as EyesPart | undefined) ?? null,
      over: (x: string) => P('o|' + x) ?? null,
    };
    const [k, damp, bend, arms, head] = this.o.feel;
    const free = hold === 'two' ? [false, false] : hold === 'one' ? [true, false] : [true, true];
    this.b = new Bendy(rig, look, Number(String(this.o.scope).split('|').pop()) || 1, { k, damp, bend, arms, head }, 250, this.o.bold, { free, phase: this.t });
  }
  want(now: number): Want {
    if (this.cur) {
      const i = Math.floor(((now - this.curAt) / 1000) * 60);
      if (i >= this.cur.n) this.cur = null;
      else {
        const d = this.cur.data, o = i * TRACK_F, w = W0();
        [w.lift, w.sq, w.bulge, w.bend, w.hip, w.tilt, w.dip, w.snap, w.arm, w.wob] = d.slice(o, o + 10);
        const two = (j: number) => (d[j] === NUL ? null : [d[j], d[j + 1]]);
        w.hands = [two(o + 10), two(o + 12)]; w.open = [!!d[o + 14], !!d[o + 15]];
        w.at = [two(o + 16), two(o + 18)]; w.el = [two(o + 20), two(o + 22)];
        w.shape = [SHAPES[d[o + 24]] ?? null, SHAPES[d[o + 25]] ?? null];
        w.face = this.cur.faces[d[o + 26]] ?? ''; (w as J).lookX = d[o + 27];
        return w;
      }
    }
    const w = W0(), T = this.t, amp = this.o.bold ? 1 : 0.8;
    w.sq = 1 + 0.016 * amp * Math.sin((T * Math.PI * 2) / 3.2); w.bulge = 0.022 * amp * Math.sin((T * Math.PI * 2) / 3.2);
    w.bend = 2 * amp * Math.sin((T * Math.PI * 2) / 4.6); w.tilt = -1.6 * Math.sin((T * Math.PI * 2) / 7.4 + 0.8);
    return w;
  }
  draw(c: CanvasRenderingContext2D, now: number) {
    if (!this.placed || !this.ready()) return;
    if (!this.b) this.make();
    const dt = this.last ? Math.min(0.05, Math.max(0, (now - this.last) / 1000)) : 1 / 60;
    this.last = now;
    const w = this.want(now);
    if (this.faceO && now > this.faceTill) this.faceO = null;
    let f = w.face || this.faceO || '';
    if (f && !this.P('h|' + f)) f = '';
    w.face = f;
    let look = [0, 0];
    if (!this.cur && !this.faceO) { const p = (this.t % 11.6) / 11.6; for (const [a, x, y] of DART) if (p >= a) look = [x, y]; }
    else if (this.cur) look = [(w as J).lookX, 0];
    this.b!.look = look;
    this.b!.step(dt, w);
    this.t += dt;
    const u = this.w / 200;
    c.setTransform(u, 0, 0, u, this.x, this.y);
    this.b!.draw(c);
  }
}

const pend: Promise<unknown>[] = [];
(globalThis as { __stage?: unknown }).__stage = (k: string, o: J) => {
  const now = performance.now();
  if (k === 'actor') figures.set(o.id, new Nat(o));
  else if (k === 'parts') pend.push(Promise.all(o.list.map(async (x: J) => lib.set(o.scope + '|' + x.key, await read(x.key, x.part)))));
  else if (k === 'track') lib.set(o.scope + '|t|' + o.key, o);
  else if (k === 'show' || k === 'move') { const f = figures.get(o.id); if (f) { [f.x, f.y, f.w] = [o.rect.x * o.dpr, o.rect.y * o.dpr, o.rect.w * o.dpr]; f.placed = true; } }
  else if (k === 'act') {
    const f = figures.get(o.id); if (!f) return;
    if (o.a === 'play') { const t = lib.get(f.o.scope + '|t|' + o.key) as J | undefined; if (t) { f.cur = t; f.curAt = now; } }
    else if (o.a === 'face') { f.faceO = o.key || null; f.faceTill = now + (o.ms ?? 1600); }
  } else if (k === 'hide') figures.delete(o.id);
};
let frames = 0;
const loop = () => {
  const d = devicePixelRatio;
  if (cv.width !== innerWidth * d) { cv.width = innerWidth * d; cv.height = innerHeight * d; }
  ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.clearRect(0, 0, cv.width, cv.height);
  const now = performance.now();
  figures.forEach((f) => f.draw(ctx, now));
  frames++;
  requestAnimationFrame(loop);
};
requestAnimationFrame(loop);

const q = new URLSearchParams(location.search);
await initI18n();
const looks: Partial<Fig>[] = q.get('figs') ? JSON.parse(q.get('figs')!) : [{}, { body: 1, head: 4 }, { body: 2, head: 0, hair: 6 }, { body: 1, head: 4, hold: 2 }];
const size = Number(q.get('size') ?? 160);
const cls = q.get('bold') ? 'cel-actor' : 'bench-actor';
const grid = document.createElement('div');
grid.style.cssText = 'display:flex;flex-wrap:wrap;gap:10px;padding:60px 10px';
document.body.append(grid);
const web: Actor[] = [], nat: StageActor[] = [];
for (const l of looks) {
  const f = normalize({ ...DEFAULT, ...l } as Fig);
  codes.set(encode(f), f);
  const cell = document.createElement('div');
  cell.style.cssText = 'display:flex;gap:70px;align-items:flex-end;background:#d6e4f7;border-radius:12px;padding:40px 30px 6px';
  const a = actor(cls, encode(f))!, n = stageActor(cls, encode(f))!;
  for (const x of [a, n]) { x.el.style.cssText = `position:relative;display:block;width:${size}px`; cell.append(x.el); }
  grid.append(cell);
  web.push(a); nat.push(n);
}
requestAnimationFrame(() => requestAnimationFrame(() => nat.forEach((n) => n.show())));
const W = window as unknown as Record<string, unknown>;
W.__ready = async () => {
  for (let i = 0; i < 100; i++) { await new Promise((r) => setTimeout(r, 100)); await Promise.all(pend); if ([...figures.values()].every((f) => f.ready())) break; }
  await new Promise((r) => setTimeout(r, 300)); await Promise.all(pend);
};
/** Plays move `g` (an Actor method) on both sides. */
W.__play = (g: string) => { for (const x of [...web, ...nat]) (x as unknown as Record<string, () => void>)[g]?.(); };
W.__frames = () => frames;
