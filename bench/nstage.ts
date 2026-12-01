// The native stage checked in a browser: StageFigure.java written again line for line on a 2D canvas over the page,
// fed by exactly what the page would send Android (src/native/stage.ts calls, caught by `__stage`). Each look: the
// live web actor on the left, the native one (empty place + this mirror) on the right.
// bench/stage.html?figs=[...]&size=180 · window.__freeze(gesture, t) holds both at t seconds.
import { actor, type Actor } from '../src/ui/actor';
import { DEFAULT, encode, normalize, type Fig } from '../src/ui/figure';
import { initI18n } from '../src/i18n';
import { gesture, type Gesture } from '../src/ui/rig';
import { stageActor, type StageActor } from '../src/native/stageActor';

// ---------- easing (StageEase.java)
class Ease {
  ax: number; bx: number; cx: number; ay: number; by: number; cy: number;
  constructor(x1: number, y1: number, x2: number, y2: number) {
    this.cx = 3 * x1; this.bx = 3 * (x2 - x1) - this.cx; this.ax = 1 - this.cx - this.bx;
    this.cy = 3 * y1; this.by = 3 * (y2 - y1) - this.cy; this.ay = 1 - this.cy - this.by;
  }
  at(x: number) {
    if (x <= 0 || x >= 1) return x;
    let t = x;
    for (let i = 0; i < 6; i++) {
      const X = ((this.ax * t + this.bx) * t + this.cx) * t - x, d = (3 * this.ax * t + 2 * this.bx) * t + this.cx;
      if (Math.abs(d) < 1e-6) break;
      t -= X / d;
    }
    t = Math.max(0, Math.min(1, t));
    return ((this.ay * t + this.by) * t + this.cy) * t;
  }
}
const EASE = new Ease(0.25, 0.1, 0.25, 1), IN_OUT = new Ease(0.42, 0, 0.58, 1), IN = new Ease(0.42, 0, 1, 1);
const HOP = new Ease(0.3, 0.7, 0.4, 1), HOP_UP = new Ease(0.3, 0, 0.6, 1), SLIDE = new Ease(0.2, 0.9, 0.3, 1.15);
const clamp = (v: number) => v < 0 ? 0 : v > 1 ? 1 : v;
function key(off: number[], val: number[][], seg: (Ease | null)[] | null, ease: Ease | null, p: number): number[] {
  let i = 0;
  while (i < off.length - 2 && p > off[i + 1]) i++;
  const o0 = off[i], o1 = off[i + 1];
  let q = o1 > o0 ? clamp((p - o0) / (o1 - o0)) : 1;
  const e = seg && seg[i] ? seg[i] : ease;
  if (e) q = e.at(q);
  return val[i].map((a, j) => a + (val[i + 1][j] - a) * q);
}
function sample(v: number[] | undefined, s: number, rate: number) {
  if (!v || !v.length) return 0;
  const f = s * rate;
  if (f <= 0) return v[0];
  const i = Math.floor(f);
  if (i >= v.length - 1) return v[v.length - 1];
  return v[i] + (v[i + 1] - v[i]) * (f - i);
}

// ---------- the parts (StageFigure.read)
type Part = { bm: ImageBitmap; x: number; y: number; w: number; h: number; ox: number; oy: number };
type Eyes = { whole?: Part; white?: Part; pupil?: Part; lid?: Part; blink: boolean; cx: number; cy: number; sx: number; sy: number };
type J = Record<string, any>; // eslint-disable-line @typescript-eslint/no-explicit-any
async function part(o: J | null | undefined): Promise<Part | undefined> {
  if (!o || !o.png) return undefined;
  const b = await (await fetch(`data:image/png;base64,${o.png}`)).blob();
  return { bm: await createImageBitmap(b), x: o.x, y: o.y, w: o.w, h: o.h, ox: o.o?.[0] ?? 0, oy: o.o?.[1] ?? 0 };
}
async function read(k: string, o: J | null): Promise<unknown> {
  if (!k.startsWith('e|')) return part(o);
  if (!o) return undefined;
  const [whole, white, pupil, lid] = await Promise.all([part(o.whole), part(o.white), part(o.pupil), part(o.lid)]);
  return { whole, white, pupil, lid, blink: o.blink ?? true, cx: o.c?.[0] ?? 0, cy: o.c?.[1] ?? 0, sx: o.s?.[0] ?? 1, sy: o.s?.[1] ?? 1 } as Eyes;
}

// ---------- the stage
const cv = document.createElement('canvas');
cv.style.cssText = 'position:fixed;inset:0;width:100vw;height:100vh;pointer-events:none;z-index:9';
document.body.append(cv);
const ctx = cv.getContext('2d')!;
const layer = document.createElement('canvas'), lctx = layer.getContext('2d')!;
const lib = new Map<string, unknown>();
const figures = new Map<number, Fig2>();
let frozen: number | null = null;
const clock = () => frozen ?? performance.now();

const BOB_O = [0, 0.5, 1], BOB = [[0, 1, 1], [-3, 1.01, 0.99], [0, 1, 1]], SHADOW = [[1, 1, 0.16], [0.94, 0.9, 0.24], [1, 1, 0.16]];
const SWAY_O = [0, 0.3, 0.62, 1], SWAY = [[0, 0], [2.2, 0], [-1.6, 0.5], [0, 0]];
const BLINK_O = [0, 0.28, 0.295, 0.31, 0.76, 0.775, 0.79, 0.83, 0.845, 0.86, 1], BLINK = [[1], [1], [0.1], [1], [1], [0.1], [1], [1], [0.1], [1], [1]];
const DART_O = [0, 0.209, 0.21, 0.329, 0.33, 0.579, 0.58, 0.659, 0.66, 0.779, 0.78, 0.919, 0.92, 0.969, 0.97, 1];
const DART = [[0, 0], [0, 0], [-4.5, 0], [-4.5, 0], [0, 0], [0, 0], [4, -2.5], [4, -2.5], [4.5, 0], [4.5, 0], [0, 0], [0, 0], [-3, 1.5], [-3, 1.5], [0, 0], [0, 0]];
const HOP_O = [0, 0.16, 0.42, 0.72, 0.86, 1], HOP_SEG = [null, HOP_UP, null, null, null];
const HOPSH_O = [0, 0.16, 0.42, 0.72, 1], HOPSH = [[1], [1.06], [0.45], [1.1], [1]];
const NOD_O = [0, 0.35, 0.7, 1], GL_O = [0, 0.25, 0.7, 1];
const R = Math.PI / 180;

class Fig2 {
  x = 0; y = 0; w = 0; placed = false; readyAt = 0;
  slide = 0; slideAt = 0; slideMs = 0; slideDelay = 0;
  face = ''; faceTill = 0;
  hopAt = -1e12; hopH = 21; hopMs = 560; nodAt = -1e12; nodDeg = 6; glAt = -1e12; glDir = 1; glMs = 1300;
  g: J | null = null; gAt = 0;
  eyeCache = new Map<string, Part>();
  constructor(public kid: boolean, public scope: string, public t0: number) { this.scope += '|'; }
  P(k: string) { return lib.get(this.scope + k) as Part | undefined; }
  E(k: string) { return lib.get(this.scope + k) as Eyes | undefined; }
  has(k: string) { return lib.has(this.scope + k); }
  act(a: string, o: J, now: number) {
    if (a === 'hop') { this.hopAt = now; this.hopH = o.height ?? 21; this.hopMs = o.ms ?? 560; }
    else if (a === 'nod') { this.nodAt = now; this.nodDeg = o.deg ?? 6; }
    else if (a === 'glance') { this.glAt = now; this.glDir = o.dir ?? 1; this.glMs = o.ms ?? 1300; }
    else if (a === 'face') { if (!o.key) this.faceTill = 0; else { this.face = o.key; this.faceTill = now + (o.ms ?? 1600); } }
    else if (a === 'play') {
      const x = lib.get(this.scope + 'g|' + o.key) as J | undefined;
      if (!x) return;
      this.g = x; this.gAt = now; this.hopAt = -1e12; this.nodAt = -1e12;
      if (x.face && this.P('h|' + x.face)) { this.face = x.face; this.faceTill = now + x.faceMs; }
    } else if (a === 'stop') this.g = null;
  }
  part(c: CanvasRenderingContext2D, p?: Part) { if (p) c.drawImage(p.bm, p.x, p.y, p.w, p.h); }
  draw(c: CanvasRenderingContext2D, now: number) {
    if (!this.placed || !(this.P('b|') && this.P('h|') && this.has('e|'))) return;
    if (!this.readyAt) this.readyAt = now;
    let alpha = frozen != null ? 1 : clamp((now - this.readyAt) / 200), dx = 0;
    if (this.slideMs > 0 || this.slide) {
      const p = this.slideMs > 0 ? clamp((now - this.slideAt - this.slideDelay) / this.slideMs) : 1, e = SLIDE.at(p);
      dx = this.slide * (1 - e); alpha *= clamp(e);
    }
    if (alpha <= 0) return;
    c.globalAlpha = alpha;
    const t = now - this.t0;
    let G = this.g;
    const ge = G ? now - this.gAt : 0;
    if (G && ge >= G.ms) { this.g = G = null; }
    let sq = 0, lift = 0, tilt = 0, dip = 0;
    if (G) { const s = ge / 1000; sq = sample(G.F.sq, s, 30); lift = sample(G.F.lift, s, 30); tilt = sample(G.F.tilt, s, 30); dip = sample(G.F.dip, s, 30); }
    let fc = now < this.faceTill ? this.face : '';
    if (fc && (!this.P('h|' + fc) || !this.has('e|' + fc))) fc = '';
    const posing = !!(G && G.rig), waving = !!(G && G.wave && this.P('b|wave') && this.P('a|wave'));
    let pk = 0, fk = 0, frame = 0;
    if (posing) { frame = Math.floor(ge / 1000 * 60); pk = sample(G!.rig.p, ge / 1000, 60); fk = sample(G!.rig.f, ge / 1000, 60); }
    c.save();
    const u = this.w / 200;
    c.translate(this.x + dx, this.y); c.scale(u, u);
    const v3 = key(BOB_O, SHADOW, null, IN_OUT, (t % 3200) / 3200);
    const hp = (now - this.hopAt) / this.hopMs, hopping = !G && hp >= 0 && hp < 1;
    let hs = hopping ? key(HOPSH_O, HOPSH, null, null, hp)[0] : 1;
    hs *= 1 - lift / 40;
    c.save(); c.translate(100, 247.8); c.scale(v3[0] * hs, v3[1] * hs);
    c.fillStyle = `rgba(0,0,0,${v3[2] * alpha})`; c.globalAlpha = 1;
    const rx = this.kid ? 46 : 56;
    c.beginPath(); c.ellipse(0, 0, rx, 5.2, 0, 0, 2 * Math.PI); c.fill();
    c.restore(); c.globalAlpha = alpha;
    c.save(); c.translate(100, 250);
    if (hopping) {
      const k = key(HOP_O, [[0, 1, 1], [4, 1.08, 0.9], [-this.hopH, 0.94, 1.08], [2, 1.12, 0.86], [-3, 0.98, 1.03], [0, 1, 1]], HOP_SEG, null, HOP.at(hp));
      c.translate(0, k[0]); c.scale(k[1], k[2]);
    } else if (G) { const sy = 1 + sq, sx = 1 / Math.sqrt(Math.max(0.5, sy)); c.translate(0, -lift); c.scale(sx, sy); }
    const b = key(BOB_O, BOB, null, IN_OUT, (t % 3200) / 3200);
    c.translate(0, b[0]); c.scale(b[1], b[2]); c.translate(-100, -250);
    if (posing) this.nodes(c, G!.rig.behind, pk, fk, frame);
    this.part(c, this.P(posing ? 'B|' + (G!.rig.one ? 1 : 0) : waving ? 'b|wave' : 'b|'));
    if (posing) this.nodes(c, G!.rig.mid, pk, fk, frame);
    const hy = this.kid ? 147.2 : 125;
    c.save(); c.translate(100, hy);
    const v2 = key(SWAY_O, SWAY, null, IN_OUT, (t % 7400) / 7400);
    c.translate(0, v2[1]); c.rotate(v2[0] * R);
    let nodR = 0, nodY = 0;
    const np = (now - this.nodAt) / 560;
    if (np >= 0 && np < 1) { const n = key(NOD_O, [[0, 0], [-this.nodDeg, 2], [this.nodDeg * 0.5, 0], [0, 0]], null, IN_OUT, np); nodR += n[0]; nodY += n[1]; }
    const gp = (now - this.glAt) / this.glMs;
    let glX = 0;
    if (gp >= 0 && gp < 1) { nodR += key(GL_O, [[0], [this.glDir * 4], [this.glDir * 4], [0]], null, IN_OUT, gp)[0]; if (gp >= 0.15 && gp < 0.7) glX = this.glDir * 4; }
    if (G) { nodR -= tilt; nodY += dip - lift * 0.15; }
    c.translate(0, nodY); c.rotate(nodR * R); c.translate(-100, -hy);
    this.part(c, this.P('h|' + fc));
    const e = this.E('e|' + fc);
    if (e) {
      const bl = e.blink ? key(BLINK_O, BLINK, null, EASE, (t % 8400) / 8400)[0] : 1;
      c.save();
      if (glX) c.translate(glX * e.sx, 0);
      if (bl !== 1) { c.translate(e.cx, e.cy); c.scale(1, bl); c.translate(-e.cx, -e.cy); }
      if (e.whole) this.part(c, e.whole);
      else { const d = key(DART_O, DART, null, null, (t % 11600) / 11600); this.eyes(c, e, fc, d[0], d[1]); }
      c.restore();
    }
    this.part(c, this.P('o|' + fc));
    c.restore();
    if (!waving && !(posing && !G!.rig.one)) this.part(c, this.P('f|'));
    if (posing) this.nodes(c, G!.rig.over, pk, fk, frame);
    if (waving) {
      this.part(c, this.P('u|wave'));
      const arm = this.P('a|wave');
      if (arm) {
        const n = ge / 500, q = IN_OUT.at(n % 1), ang = Math.floor(n) % 2 === 1 ? 12 - 26 * q : -14 + 26 * q;
        c.save(); c.translate(arm.ox, arm.oy); c.rotate(ang * R); c.translate(-arm.ox, -arm.oy); this.part(c, arm); c.restore();
      }
    }
    c.restore(); c.restore();
    c.globalAlpha = 1;
  }
  eyes(c: CanvasRenderingContext2D, e: Eyes, fc: string, dx: number, dy: number) {
    if (!e.white || !e.pupil) return;
    const id = `${fc}|${dx}|${dy}`;
    let m = this.eyeCache.get(id);
    if (!m) {
      const W = e.white, L = e.lid;
      const x0 = Math.min(W.x, L ? L.x : W.x), y0 = Math.min(W.y, L ? L.y : W.y);
      const x1 = Math.max(W.x + W.w, L ? L.x + L.w : 0), y1 = Math.max(W.y + W.h, L ? L.y + L.h : 0);
      const k = W.bm.width / W.w;
      const o = new OffscreenCanvas(Math.max(1, Math.round((x1 - x0) * k)), Math.max(1, Math.round((y1 - y0) * k)));
      const g = o.getContext('2d')!;
      g.drawImage(e.pupil.bm, (e.pupil.x + dx * e.sx - x0) * k, (e.pupil.y + dy * e.sy - y0) * k, e.pupil.w * k, e.pupil.h * k);
      g.globalCompositeOperation = 'destination-in'; g.drawImage(W.bm, (W.x - x0) * k, (W.y - y0) * k, W.w * k, W.h * k);
      g.globalCompositeOperation = 'destination-over'; g.drawImage(W.bm, (W.x - x0) * k, (W.y - y0) * k, W.w * k, W.h * k);
      g.globalCompositeOperation = 'source-over';
      if (L) g.drawImage(L.bm, (L.x - x0) * k, (L.y - y0) * k, L.w * k, L.h * k);
      m = { bm: o.transferToImageBitmap(), x: x0, y: y0, w: x1 - x0, h: y1 - y0, ox: 0, oy: 0 };
      this.eyeCache.set(id, m);
    }
    this.part(c, m);
  }
  nodes(c: CanvasRenderingContext2D, ns: J[] | undefined, pk: number, fk: number, frame: number) { for (const n of ns ?? []) this.node(c, n, pk, fk, frame); }
  node(c: CanvasRenderingContext2D, n: J, pk: number, fk: number, frame: number) {
    if (n.show) { let v = n.show[0][1]; for (const [f, x] of n.show) if (frame >= f) v = x; if (v <= 0) return; }
    const k = n.c === 'f' ? fk : pk, lerp = (v: number[]) => v[0] + (v[1] - v[0]) * k;
    const ox = n.ox ?? 0, oy = n.oy ?? 0;
    c.save();
    c.translate((n.x ?? 0) + ox, (n.y ?? 0) + oy);
    if (n.t) c.translate(lerp(n.t), 0);
    const rot = (n.rot ?? 0) + (n.r ? lerp(n.r) : 0);
    if (rot) c.rotate(rot * R);
    if (n.s) c.scale(lerp(n.s), 1);
    c.translate(-ox, -oy);
    if (n.k === 'r') { c.fillStyle = n.col; c.fillRect(0, 0, n.w, n.h); }
    else if (n.k === 'd') { c.fillStyle = n.col; c.beginPath(); c.arc(n.w / 2, n.h / 2, n.w / 2, 0, 2 * Math.PI); c.fill(); }
    else if (n.k === 'i') { const p = n.img ? this.P(n.img) : undefined; if (p) c.drawImage(p.bm, n.ix, n.iy, n.iw, n.ih); }
    if (n.kids?.length) {
      const m = n.mask ? this.P(n.mask.img) : undefined;
      if (m) {
        // saveLayer: the kids on a layer of their own, cut to the cloth, then put down.
        layer.width = cv.width; layer.height = cv.height;
        lctx.setTransform(c.getTransform()); lctx.globalAlpha = c.globalAlpha;
        for (const q of n.kids) this.node(lctx, q, pk, fk, frame);
        lctx.globalAlpha = 1;
        const { ix, iy, iw, ih } = n.mask;
        lctx.globalCompositeOperation = 'destination-out';
        lctx.fillRect(-n.w, -n.h, 3 * n.w, iy + n.h); lctx.fillRect(-n.w, iy + ih, 3 * n.w, 2 * n.h - iy - ih);
        lctx.fillRect(-n.w, iy, ix + n.w, ih); lctx.fillRect(ix + iw, iy, 2 * n.w - ix - iw, ih);
        lctx.globalCompositeOperation = 'destination-in'; lctx.drawImage(m.bm, ix, iy, iw, ih);
        lctx.globalCompositeOperation = 'source-over';
        const tr = c.getTransform(), ga = c.globalAlpha;
        c.setTransform(1, 0, 0, 1, 0, 0); c.globalAlpha = 1; c.drawImage(layer, 0, 0); c.setTransform(tr); c.globalAlpha = ga;
      } else for (const q of n.kids) this.node(c, q, pk, fk, frame);
    }
    c.restore();
  }
}

// ---------- the plugin, caught
const pend: Promise<unknown>[] = [];
(globalThis as { __stage?: unknown }).__stage = (k: string, o: J) => {
  const now = clock();
  const vw = (r: J) => [r.x * o.dpr, r.y * o.dpr, r.w * o.dpr]; // the overlay is the whole window, like the WebView
  if (k === 'actor') figures.set(o.id, new Fig2(o.kid, o.scope, now));
  else if (k === 'parts') {
    pend.push(Promise.all(o.list.map(async (x: J) => lib.set(o.scope + '|' + x.key, await read(x.key, x.part)))).then(() => figures.forEach((f) => f.eyeCache.clear())));
  } else if (k === 'gesture') lib.set(o.scope + '|g|' + o.key, o.g);
  else if (k === 'show' || k === 'move') {
    const f = figures.get(o.id); if (!f) return;
    [f.x, f.y, f.w] = vw(o.rect); f.placed = true;
    if (k === 'show') { f.slide = o.dx * o.dpr; f.slideDelay = o.delay; f.slideMs = o.ms; f.slideAt = now; }
  } else if (k === 'act') figures.get(o.id)?.act(o.a, o, now);
  else if (k === 'hide') figures.delete(o.id);
};
const loop = () => {
  const d = devicePixelRatio;
  if (cv.width !== innerWidth * d) { cv.width = innerWidth * d; cv.height = innerHeight * d; }
  ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.clearRect(0, 0, cv.width, cv.height);
  const now = clock();
  figures.forEach((f) => f.draw(ctx, now));
  requestAnimationFrame(loop);
};
requestAnimationFrame(loop);

// ---------- the page
const q = new URLSearchParams(location.search);
await initI18n();
const looks: Partial<Fig>[] = q.get('figs') ? JSON.parse(q.get('figs')!) : [{}, { body: 1, head: 4 }, { body: 2, head: 0, hair: 6 }, { body: 1, head: 4, hold: 2 }];
const size = Number(q.get('size') ?? 160);
const grid = document.createElement('div');
grid.style.cssText = 'display:flex;flex-wrap:wrap;gap:10px;padding:10px';
document.body.append(grid);
const web: Actor[] = [], nat: StageActor[] = [], figs: Fig[] = [];
for (const l of looks) {
  const f = normalize({ ...DEFAULT, ...l } as Fig);
  const cell = document.createElement('div');
  cell.style.cssText = 'display:flex;gap:6px;align-items:flex-end;background:#d6e4f7;border-radius:12px;padding:6px';
  const a = actor('bench-actor', encode(f))!, n = stageActor('bench-actor', encode(f))!;
  for (const x of [a, n]) { x.el.style.cssText = `position:relative;display:block;width:${size}px`; cell.append(x.el); }
  grid.append(cell);
  web.push(a); nat.push(n); figs.push(f);
}
requestAnimationFrame(() => requestAnimationFrame(() => nat.forEach((n) => n.show())));
const W = window as unknown as Record<string, unknown>;
/** Gets the native side's pictures and feeling `g` ready (resolves when every call so far has been decoded). */
W.__ready = async (g?: Gesture) => {
  if (g) for (const n of nat) n[g as 'think']?.();
  for (let i = 0; i < 100; i++) { await new Promise((r) => setTimeout(r, 100)); await Promise.all(pend); if ([...figures.values()].every((f) => f.has('e|') && (!g || [...lib.keys()].some((k) => k.startsWith(f.scope + 'g|'))))) break; }
  await new Promise((r) => setTimeout(r, 300)); await Promise.all(pend);
};
/** Holds both sides at `t` s into feeling `g` (or at rest, g = ''). */
W.__freeze = (g: Gesture | '', t: number) => {
  const now = performance.now();
  frozen = now;
  figures.forEach((f) => {
    f.t0 = now - t * 1000; f.readyAt = 1; f.slideMs = 0; f.slide = 0;
    if (g) { const key = [...lib.keys()].find((k) => k.startsWith(f.scope + 'g|') && k.endsWith('|' + g)); if (key) f.act('play', { key: key.slice(f.scope.length + 2) }, now - t * 1000); }
  });
  const st = window.setTimeout;
  (window as unknown as { setTimeout: unknown }).setTimeout = () => 0;
  try { if (g) web.forEach((a, i) => gesture(a.el, g, { fig: figs[i], persona: 'calm', face: (xp, ms) => a.face(xp as never, ms) })); } finally { window.setTimeout = st; }
  for (const an of document.getAnimations()) { an.pause(); an.currentTime = t * 1000; }
};
