// The native stage played back in a browser, the way StageBendy.java / StageBendy.swift play it (bench/nstage.ts, and
// any page of the app on the dev server: `import('/bench/nmirror.ts')` before it starts, so `__stage` catches what the
// page hands the phone): the parts decoded from their PNGs, each move's track read frame by frame into the bendy
// player's wants (bendy.ts `Bendy`, the engine the phones copy), the idle breath, blinks and glances worked out here.
import { bendyData, parse } from '../src/ui/figure';
import { Bendy, W0, type Want } from '../src/ui/bendy';
import type { EyesPart, Part } from '../src/ui/folkPlay';
import { NUL, SHAPES, TRACK_F } from '../src/native/stageActor';
import { engine } from '../src/ui/sparksCore';
import { between, decodeFrames, replay } from '../src/native/replay';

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
/** The page's scroll, or the stood-in phone screen's while it shows (bench/nscreen.ts), as StageView reads ScreenPlugin's. */
const pageY = () => { const m = document.querySelector<HTMLElement>('.nscreen-mock'); return m ? m.scrollTop : scrollY; };
cv.style.cssText = 'position:fixed;inset:0;width:100vw;height:100vh;pointer-events:none;z-index:2147483647';
cv.dataset.moment = 'mirror';
document.body.append(cv);
const ctx = cv.getContext('2d')!;
export const lib = new Map<string, unknown>();
export const figures = new Map<number, Nat>();
const DART: [number, number, number][] = [[0, 0, 0], [0.21, -4.5, 0], [0.33, 0, 0], [0.58, 4, -2.5], [0.66, 4.5, 0], [0.78, 0, 0], [0.92, -3, 1.5], [0.97, 0, 0]];

/** One native character, as StageBendy plays it. */
export class Nat {
  x = 0; y = 0; w = 0; placed = false; seen = true; clip: number[] | null = null; doc = false; vclip: number[] | null = null; b: Bendy | null = null; t: number; last = 0;
  cur: J | null = null; curAt = 0; faceO: string | null = null; faceTill = 0;
  constructor(public o: J) { this.t = o.phase; }
  P(k: string) { return lib.get(this.o.scope + '|' + k) as Part | null | undefined; }
  ready() { return lib.has(this.o.scope + '|b|') && !!this.P('h|') && lib.has(this.o.scope + '|e|'); }
  make() {
    const code = String(this.o.scope).split('|')[0], f = parse(code)!, rig = bendyData(f).rig;
    const hold = this.o.hold, act = hold === 'one' ? 'one' : 'wave', P = (k: string) => this.P(k);
    const look = {
      get body() { return hold === 'two' ? null : P('b|' + act) ?? null; },
      rest: P('b|') ?? null, fore: P('f|') ?? null,
      head: (x: string) => P('h|' + x) ?? null, eyes: (x: string) => (lib.get(this.o.scope + '|e|' + x) as EyesPart | undefined) ?? null,
      over: (x: string) => P('o|' + x) ?? null,
      turned: (i: number, x: string) => { const tp = hold === 'two' ? '' : act; return { body: P(`b|${tp}|y${i}`) ?? null, head: P(`h|${x}|y${i}`) ?? null }; },
    };
    const [k, damp, bend, arms, head] = this.o.feel;
    const free = hold === 'two' ? [false, false] : hold === 'one' ? [true, false] : [true, true];
    this.b = new Bendy(rig, look, Number(String(this.o.scope).split('|').pop()) || 1, { k, damp, bend, arms, head }, 250, this.o.bold, { free, phase: this.t });
  }
  want(now: number): Want {
    if (this.cur) {
      // frames of 1/60 s with the fraction between two, blended as StageBendy.java's Want.frame(t, fr) does
      const fr = ((now - this.curAt) / 1000) * 60, i = Math.floor(fr), u = fr - i;
      if (i >= this.cur.n) this.cur = null;
      else {
        const d = this.cur.data, F = Math.round(d.length / this.cur.n) || TRACK_F, o = i * F, w = W0();
        const q = i + 1 < this.cur.n && u > 1e-3 ? o + F : -1;
        const mix = (a: number, j: number) => (q < 0 ? a : a + (d[q + j] - a) * u);
        const turn = (a: number, j: number) => { if (q < 0) return a; let e = d[q + j] - a; e -= 360 * Math.round(e / 360); return a + e * u; };
        const mixed = () => {
          if (q < 0) return w;
          [w.lift, w.sq, w.bulge, w.bend, w.hip, w.tilt, w.dip, w.snap, w.arm, w.wob] = [w.lift, w.sq, w.bulge, w.bend, w.hip, w.tilt, w.dip, w.snap, w.arm, w.wob].map((v, j) => mix(v, j));
          const two = (p: number[] | null, j: number) => (p && d[q + j] !== NUL ? [mix(p[0], j), mix(p[1], j + 1)] : p);
          w.hands = [two(w.hands[0], 10), two(w.hands[1], 12)]; w.at = [two(w.at[0], 16), two(w.at[1], 18)]; w.el = [two(w.el[0], 20), two(w.el[1], 22)];
          (w as J).lookX = mix((w as J).lookX as number, 27);
          if (F > 28) { w.tx = mix(w.tx, 28); w.ty = mix(w.ty, 29); w.rot = turn(w.rot, 30); w.yaw = turn(w.yaw, 31); w.sc = mix(w.sc, 32); }
          if (F > 33) { (w as J).lookY = mix((w as J).lookY as number, 33); w.flare = mix(w.flare, 34); }
          if (F > 35 && w.hz) w.hz = [mix(w.hz[0] ?? 0, 35), mix(w.hz[1] ?? 0, 36)];
          return w;
        };
        [w.lift, w.sq, w.bulge, w.bend, w.hip, w.tilt, w.dip, w.snap, w.arm, w.wob] = d.slice(o, o + 10);
        const two = (j: number) => (d[j] === NUL ? null : [d[j], d[j + 1]]);
        w.hands = [two(o + 10), two(o + 12)]; w.open = [!!d[o + 14], !!d[o + 15]];
        w.at = [two(o + 16), two(o + 18)]; w.el = [two(o + 20), two(o + 22)];
        w.shape = [SHAPES[d[o + 24]] ?? null, SHAPES[d[o + 25]] ?? null];
        w.face = this.cur.faces[d[o + 26]] ?? ''; (w as J).lookX = d[o + 27];
        if (F > 28) [w.tx, w.ty, w.rot, w.yaw, w.sc] = d.slice(o + 28, o + 33);
        if (F > 33) { (w as J).lookY = d[o + 33]; w.flare = d[o + 34]; }
        if (F > 35) { w.hz = [d[o + 35], d[o + 36]]; w.front = [!!d[o + 37], !!d[o + 38]]; }
        return mixed();
      }
    }
    const w = W0(), T = this.t, amp = this.o.bold ? 1 : 0.8;
    w.sq = 1 + 0.016 * amp * Math.sin((T * Math.PI * 2) / 3.2); w.bulge = 0.022 * amp * Math.sin((T * Math.PI * 2) / 3.2);
    w.bend = 2 * amp * Math.sin((T * Math.PI * 2) / 4.6); w.tilt = -1.6 * Math.sin((T * Math.PI * 2) / 7.4 + 0.8);
    return w;
  }
  draw(c: CanvasRenderingContext2D, now: number) {
    if (!this.placed || !this.ready() || !this.seen) return;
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
    else if (this.cur) look = [(w as J).lookX, (w as J).lookY ?? 0];
    this.b!.look = look;
    this.b!.step(dt, w);
    this.t += dt;
    const u = this.w / 200;
    c.save();
    // Pinned to the page: cut to the window between its bars, moved by the page's scroll right now.
    const ox = this.doc ? -scrollX * devicePixelRatio : 0, oy = this.doc ? -pageY() * devicePixelRatio : 0;
    if (this.vclip) { c.setTransform(1, 0, 0, 1, 0, 0); c.beginPath(); c.rect(this.vclip[0], this.vclip[1], this.vclip[2], this.vclip[3]); c.clip(); }
    if (this.clip) { c.setTransform(1, 0, 0, 1, ox, oy); c.beginPath(); c.rect(this.clip[0], this.clip[1], this.clip[2], this.clip[3]); c.clip(); }
    c.setTransform(u, 0, 0, u, this.x + ox, this.y + oy);
    this.b!.draw(c);
    c.restore();
  }
}

export const pend: Promise<unknown>[] = [];
const sparkLayers = new Map<number, { c: HTMLCanvasElement; e: ReturnType<typeof engine> }>();
(globalThis as { __stage?: unknown }).__stage = (k: string, o: J) => {
  if (remote(k, o)) return;
  const now = performance.now();
  if (k === 'actor') figures.set(o.id, new Nat(o));
  else if (k === 'parts') pend.push(Promise.all(o.list.map(async (x: J) => lib.set(o.scope + '|' + x.key, await read(x.key, x.part)))));
  else if (k === 'track') lib.set(o.scope + '|t|' + o.key, o);
  else if (k === 'show' || k === 'move') {
    const f = figures.get(o.id);
    const px = (q: J | null | undefined) => (q ? [q.x * o.dpr, q.y * o.dpr, q.w * o.dpr, q.h * o.dpr] : null);
    if (f) { [f.x, f.y, f.w] = [o.rect.x * o.dpr, o.rect.y * o.dpr, o.rect.w * o.dpr]; f.placed = true; f.clip = px(o.clip); f.doc = !!o.doc; f.vclip = o.doc ? px(o.vclip) : null; }
  } else if (k === 'see') { const f = figures.get(o.id); if (f) f.seen = o.on; calls.push(`see ${o.id} ${o.on}`); }
  else if (k === 'act') {
    const f = figures.get(o.id); if (!f) return;
    if (o.a === 'play') { const t = lib.get(f.o.scope + '|t|' + o.key) as J | undefined; if (t) { f.cur = t; f.curAt = now; } }
    else if (o.a === 'face') { f.faceO = o.key || null; f.faceTill = now + (o.ms ?? 1600); }
  } else if (k === 'hide') figures.delete(o.id);
  else if (k === 'bar') {
    // The native tab bar (ShellBar): its pictures, drawn by the loop below; a click on it is the phone's tap.
    const img = (b: string) => { const i = new Image(); i.src = 'data:image/png;base64,' + b; return i; };
    bar = { o, bg: img(o.bg), offI: img(o.off), onI: img(o.on), items: o.items, active: -1, hidden: false, on: true };
    calls.push('bar');
  } else if (k === 'barState') { if (bar) Object.assign(bar, { active: o.active, hidden: o.hidden, on: true }); calls.push(`barState ${o.active} ${o.hidden} ${o.hop}`); }
  else if (k === 'barOff') { if (bar) bar.on = false; calls.push('barOff'); }
  else if (k === 'fly') {
    // The flying Light (StageFly): the same dots drawn on a canvas over the page for the check.
    const c = document.createElement('canvas'); c.width = innerWidth; c.height = innerHeight;
    c.style.cssText = 'position:fixed;inset:0;pointer-events:none;z-index:2147483647';
    cv.parentElement!.append(c); const g = c.getContext('2d')!; const t0 = performance.now();
    const ease = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2);
    const f = () => {
      g.clearRect(0, 0, c.width, c.height); let left = 0;
      for (let i = 0; i < o.n; i++) {
        const r = 18 + (i % 4) * 10, sx = o.x0 + Math.cos(i * 2.4) * r, sy = o.y0 + Math.sin(i * 2.4) * r;
        const mx = (sx + o.x1) / 2 + (i % 2 ? 60 : -60), my = Math.min(sy, o.y1) - 40, p = Math.min(1, (performance.now() - t0) / (820 + i * 45));
        let x, y; if (p < 0.25) { const k2 = ease(p / 0.25); x = o.x0 + (sx - o.x0) * k2; y = o.y0 + (sy - o.y0) * k2; }
        else { const k2 = ease((p - 0.25) / 0.75), u = 1 - k2; x = u * u * sx + 2 * u * k2 * mx + k2 * k2 * o.x1; y = u * u * sy + 2 * u * k2 * my + k2 * k2 * o.y1; }
        if (p < 1) { left++; g.fillStyle = '#' + o.mid.slice(3); g.beginPath(); g.arc(x, y, i ? 7 : 11, 0, 7); g.fill(); }
      }
      if (left) requestAnimationFrame(f); else c.remove();
    };
    requestAnimationFrame(f); calls.push('fly');
  } else if (k === 'sparks') {
    // The native particles (StageSparks): the same engine on a canvas over the box, in the mirror's layer.
    const c = document.createElement('canvas');
    c.style.cssText = `position:fixed;left:${o.rect.x}px;top:${o.rect.y}px;width:${o.rect.w}px;height:${o.rect.h}px;pointer-events:none;z-index:2147483647`;
    cv.parentElement!.append(c);
    const rgba = (a: string) => { const n = parseInt(a.slice(1), 16); return `rgba(${(n >> 16) & 255},${(n >> 8) & 255},${n & 255},1)`; };
    sparkLayers.set(o.id, { c, e: engine(c, o.colors.map(rgba), o.lite, o.dpr, o.rect.w, o.rect.h) });
    calls.push(`sparks ${o.id}`);
  } else if (k === 'sparksDo') {
    const l = sparkLayers.get(o.id); if (!l) return;
    if (o.a === 'burst') l.e.burst(o.x, o.y, o.n, o.power); else if (o.a === 'motes') l.e.motes(o.on);
    else { setTimeout(() => { l.e.stop(); l.c.remove(); }, o.ms ?? 0); sparkLayers.delete(o.id); }
    calls.push(`sparksDo ${o.a}`);
  }
};
// The path's people played by the phone (remoteFolk.ts, StageRemote): pictures by id, frames by the page's clock, each
// person at their place on the page (the page's scroll read every frame, as the phones read the web view's).
const rImgs = new Map<number, CanvasImageSource>();
const remotes = new Map<number, { lv?: Lv; w: number; h: number; fr: { t: number; f: Float32Array; sig: number }[]; off: number; still: boolean; on: boolean; x: number; y: number; cw: number }>();
let rBand = [0, 1e9];
function remote(k: string, o: J) {
  const now = performance.now();
  if (k === 'remote') remotes.set(o.id, { w: o.w, h: o.h, fr: [], off: -1e9, still: false, on: false, x: 0, y: 0, cw: 0 });
  else if (k === 'remoteDrop') remotes.delete(o.id);
  else if (k === 'remoteImg') { const im = new Image(); im.src = `data:image/png;base64,${o.d}`; rImgs.set(o.i, im); }
  else if (k === 'remoteBand') rBand = [o.top, o.bottom];
  else if (k === 'remoteLiving') {
    const r = remotes.get(o.id) ?? { w: 200, h: 200, fr: [], off: -1e9, still: false, on: false, x: 0, y: 0, cw: 0 };
    r.lv = { born: now, parts: JSON.parse(o.data).parts };
    remotes.set(o.id, r);
  } else if (k === 'remotePlace') { const r = remotes.get(o.id); if (r) { r.on = o.on; if (o.on) Object.assign(r, { x: o.x, y: o.y, cw: o.w }); } }
  else if (k === 'remoteFrames') {
    const r = remotes.get(o.id); if (!r) return;
    r.off = Math.max(r.off, o.pnow - now); // the page's clock against ours (the smallest delay seen)
    r.still = o.still;
    if (o.from) r.fr = r.fr.filter((x) => x.t < o.t0);
    decodeFrames(o.data).forEach((x, j) => r.fr.push({ t: o.t0 + j * o.dt, ...x }));
  } else return false;
  calls.push(k);
  return true;
}
function drawRemotes(c: CanvasRenderingContext2D, now: number) {
  const d = devicePixelRatio;
  for (const r of remotes.values()) {
    if (r.on && r.lv) {
      const k = (r.cw / r.w) * d;
      c.save(); c.setTransform(1, 0, 0, 1, 0, 0);
      c.beginPath(); c.rect(0, rBand[0] * d, c.canvas.width, (rBand[1] - rBand[0]) * d); c.clip();
      c.setTransform(k, 0, 0, k, (r.x - scrollX) * d, (r.y - pageY()) * d);
      drawLiving(c, r.lv, now);
      c.restore();
      continue;
    }
    if (!r.on || !r.fr.length) continue;
    const t = now + r.off;
    while (r.fr.length > 2 && r.fr[1].t <= t) r.fr.shift();
    let a = r.fr[0], b = r.fr[1];
    if (r.still || t <= a.t) b = undefined as never;
    const q = b ? Math.min(1, (t - a.t) / (b.t - a.t)) : 0;
    const f = between(a, b, q);
    const k = (r.cw / r.w) * d;
    c.save(); c.setTransform(1, 0, 0, 1, 0, 0);
    c.beginPath(); c.rect(0, rBand[0] * d, c.canvas.width, (rBand[1] - rBand[0]) * d); c.clip();
    replay(c, f, rImgs, [k, 0, 0, k, (r.x - scrollX) * d, (r.y - pageY()) * d]);
    c.restore();
  }
}
// StageLiving.java, line for line (the living pictures of the path).
interface LvTrack { p: number; t: number[]; v: number[]; e: (number[] | null)[] }
interface LvPart { i: number; b: number[]; o?: number[]; op?: number; p?: number; rd?: number[]; a?: { d: number; dl?: number; tr: LvTrack[] }[] }
interface Lv { born: number; parts: LvPart[] }
const cbz = (a: number, b: number, s: number) => ((1 - 3 * b + 3 * a) * s + (3 * b - 6 * a)) * s * s + 3 * a * s;
function bez(e: number[], q: number) {
  if (q <= 0) return 0; if (q >= 1) return 1;
  let lo = 0, hi = 1, s = q;
  for (let i = 0; i < 30; i++) { if (cbz(e[0], e[2], s) < q) lo = s; else hi = s; s = (lo + hi) / 2; }
  return cbz(e[1], e[3], s);
}
function lvAt(t: LvTrack, ph: number, rest: number) {
  let t0 = 0, v0 = rest, e0: number[] | null = null, i = 0;
  if (t.t.length && t.t[0] <= 0) { v0 = t.v[0]; e0 = t.e[0]; i = 1; }
  const seg = (a: number, b: number, q: number, e: number[] | null) => a + (b - a) * (e ? bez(e, q) : q);
  for (; i < t.t.length; i++) {
    if (ph <= t.t[i]) return seg(v0, t.v[i], (ph - t0) / Math.max(1e-6, t.t[i] - t0), e0);
    t0 = t.t[i]; v0 = t.v[i]; e0 = t.e[i];
  }
  return t0 >= 1 ? v0 : seg(v0, rest, (ph - t0) / Math.max(1e-6, 1 - t0), e0);
}
function drawLiving(c: CanvasRenderingContext2D, lv: Lv, now: number) {
  const ms = now - lv.born, alpha: number[] = [], depthOf: number[] = [];
  let depth = 0;
  lv.parts.forEach((q, n) => {
    const d = q.p !== undefined && q.p >= 0 ? depthOf[q.p] + 1 : 0;
    depthOf[n] = d;
    while (depth > d) { c.restore(); depth--; }
    const v = [0, 0, 0, 1, 1, q.op ?? 1];
    for (const l of q.a ?? []) {
      if (ms < (l.dl ?? 0)) continue;
      const ph = ((ms - (l.dl ?? 0)) % l.d) / l.d;
      for (const t of l.tr) v[t.p] = lvAt(t, ph, t.p === 3 || t.p === 4 ? 1 : t.p === 5 ? q.op ?? 1 : 0);
    }
    const [ox, oy] = q.o ?? [100, 100];
    alpha[n] = Math.max(0, Math.min(1, v[5])) * (q.p !== undefined && q.p >= 0 ? alpha[q.p] : 1);
    c.save();
    c.translate(ox + v[0], oy + v[1]); c.rotate((v[2] * Math.PI) / 180); c.scale(v[3], v[4]); c.translate(-ox, -oy);
    const im = rImgs.get(q.i);
    if (im && alpha[n] > 0.002) { c.globalAlpha = alpha[n]; c.drawImage(im, q.b[0], q.b[1], q.b[2], q.b[3]); c.globalAlpha = 1; }
    const kids = lv.parts.some((x) => x.p === n);
    if (kids) {
      if (q.rd) { c.beginPath(); c.arc(q.rd[0], q.rd[1], q.rd[2], 0, Math.PI * 2); c.clip(); }
      depth++;
    } else c.restore();
  });
  while (depth > 0) { c.restore(); depth--; }
}
export let frames = 0;
let bar: J | null = null;
addEventListener('pointerdown', (e) => {
  if (!bar?.on || bar.hidden) return;
  const top = bar.o.y;
  const i = bar.items.findIndex((it: J) => e.clientX >= it.x && e.clientX < it.x + it.w && e.clientY >= top + it.y + it.hy && e.clientY < top + it.y + it.h);
  if (i < 0) return;
  e.preventDefault(); e.stopPropagation();
  (globalThis as { __stageOn?: Record<string, (e: unknown) => void> }).__stageOn?.barTap?.({ i });
}, true);
export const calls: string[] = [];
const loop = () => {
  // A modal dialog sits in the top layer, above any z-index: the mirror goes inside it (the phone's layer is above all).
  const top = [...document.querySelectorAll('dialog[open]')].pop() ?? document.body;
  if (cv.parentElement !== top) top.append(cv);
  for (const l of sparkLayers.values()) { if (l.c.parentElement !== top) top.append(l.c); if (l.c.className) l.c.className = ''; }
  if (cv.className) cv.className = ''; // a moment hides the page behind it by class (juice.ts holdPage)
  const d = devicePixelRatio;
  if (cv.width !== innerWidth * d) { cv.width = innerWidth * d; cv.height = innerHeight * d; }
  ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.clearRect(0, 0, cv.width, cv.height);
  const now = performance.now();
  figures.forEach((f) => f.draw(ctx, now));
  drawRemotes(ctx, now);
  if (bar?.on && !bar.hidden) {
    ctx.setTransform(d, 0, 0, d, 0, 0);
    const y = bar.o.y;
    ctx.drawImage(bar.bg, 0, y, bar.o.w, bar.o.h);
    const k = bar.o.dpr;
    bar.items.forEach((it: J, i: number) => ctx.drawImage(i === bar!.active ? bar!.onI : bar!.offI, it.x * k, (it.y + bar!.o.top) * k, it.w * k, it.h * k, it.x, y + it.y, it.w, it.h));
  }
  frames++;
  requestAnimationFrame(loop);
};
requestAnimationFrame(loop);
(globalThis as unknown as Record<string, unknown>).__nm = { figures, lib, calls, bar: () => bar, remotes };
