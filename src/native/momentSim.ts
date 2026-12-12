// The phone's moment player (MomentView.java / MomentPlugin.swift) written for a page: the same engine, drawn on a
// canvas over the page, used as `__moment` in the dev server and the benches so a native moment can be checked in
// Chromium (frame by frame, at any CPU slowdown). It is also the engine's reference: the Java and Swift players follow
// it line for line. Never loaded by the app.
import type { MomentEvent, NAnim, NCue, NLayer, SceneData } from './moment';
import { modalDialog } from '../modal';

/** Cubic bezier easing (the CSS one): y for x in 0…1. */
export function bezier(e: number[] | null, x: number): number {
  if (!e) return x;
  const [x1, y1, x2, y2] = e;
  if (x <= 0) return 0; if (x >= 1) return 1;
  const cx = 3 * x1, bx = 3 * (x2 - x1) - cx, ax = 1 - cx - bx;
  const cy = 3 * y1, by = 3 * (y2 - y1) - cy, ay = 1 - cy - by;
  let t = x;
  for (let i = 0; i < 8; i++) {
    const fx = ((ax * t + bx) * t + cx) * t - x;
    const d = (3 * ax * t + 2 * bx) * t + cx;
    if (Math.abs(fx) < 1e-5) break;
    if (Math.abs(d) < 1e-6) break;
    t -= fx / d;
  }
  if (t < 0 || t > 1) { // bisection fallback
    let lo = 0, hi = 1; t = x;
    for (let i = 0; i < 24; i++) { const fx = ((ax * t + bx) * t + cx) * t; if (fx < x) lo = t; else hi = t; t = (lo + hi) / 2; }
  }
  return ((ay * t + by) * t + cy) * t;
}

/** A move playing on a layer: it begins at `begin` (its start plus its delay, or its start when it shows its first
 *  frame during the delay); `props` the properties it still drives, `from` the layer's values when it began. */
interface Run { a: NAnim; start: number; begin: number; props: number; from: number[] }
interface Timer { at: number; cue: string; group: string }

/** One playing scene. `now` in ms. Moves on a layer: one move per property. A move takes over its properties when it
 *  begins (not when its cue starts, so a cue can line up moves one after another with delays); earlier moves keep
 *  driving their other properties. A move that ends keeps its last values. */
export class Player {
  readonly base: number[][];
  /** Begun moves per layer, in the order they began. */
  runs: Run[][];
  /** Moves waiting for their delay, per layer. */
  wait: Run[][];
  timers: Timer[] = [];
  taps: number[];
  regionOn: number[];
  fade: { from: number; ms: number } | null = null;
  pending: { at: number; f: () => void }[] = [];
  constructor(readonly s: SceneData, readonly emit: (n: string, c?: number, x?: number, y?: number) => void, readonly vibrate: (p: number[]) => void) {
    this.base = s.layers.map((l) => [0, 0, 0, 1, 1, l.op, l.v ?? 0]);
    this.runs = s.layers.map(() => []);
    this.wait = s.layers.map(() => []);
    this.taps = s.regions.map(() => 0);
    this.regionOn = s.regions.map((r) => r.on);
  }

  /** A property's value on a layer now. */
  value(l: number, p: number, now: number): number {
    const rs = this.runs[l];
    for (let i = rs.length - 1; i >= 0; i--) {
      const r = rs[i];
      if (r.props & (1 << p)) return this.sample(r, p, now);
    }
    return this.base[l][p];
  }
  /** A begun move's value of a property at `now`. */
  sample(r: Run, p: number, now: number): number {
    const a = r.a;
    const t = Math.max(0, now - r.start - a.dl);
    let k: number;
    if (a.it > 0 && t >= a.d * a.it) k = 1; else { k = t / a.d; k -= Math.floor(k); }
    const u = bezier(a.ae, k);
    const tr = a.tr.find((x) => x.p === p)!;
    // The keys, with the layer's value where the move starts or ends from wherever it was when it began (c0 / c1).
    const T = tr.t.slice(), V = tr.v.slice(), E = tr.e.slice();
    if (tr.c0) { if (T[0] > 0) { T.unshift(0); V.unshift(r.from[p]); E.unshift(null); } else V[0] = r.from[p]; }
    if (tr.c1) { if (T[T.length - 1] < 1) { T.push(1); V.push(r.from[p]); E.push(null); } else V[V.length - 1] = r.from[p]; }
    if (u <= T[0]) return V[0];
    for (let i = 0; i < T.length - 1; i++) {
      if (u <= T[i + 1]) {
        const span = T[i + 1] - T[i];
        const f = span > 0 ? (u - T[i]) / span : 1;
        return V[i] + (V[i + 1] - V[i]) * bezier(E[i], f);
      }
    }
    return V[V.length - 1];
  }
  /** A move's end values (its last frame). */
  endOf(r: Run, p: number): number { return this.sample(r, p, r.start + r.a.dl + r.a.d * r.a.it + 1); }

  startAnim(a: NAnim, now: number) {
    let props = 0;
    for (const t of a.tr) props |= 1 << t.p;
    const r: Run = { a, start: now, begin: now + (a.fb ? 0 : a.dl), props, from: [] };
    const w = this.wait[a.l];
    // Kept in the order they begin (equal: the order they were added).
    let i = w.length;
    while (i > 0 && w[i - 1].begin > r.begin) i--;
    w.splice(i, 0, r);
    this.promote(a.l, now);
  }
  /** Moves of layer `l` whose time has come take over their properties. */
  promote(l: number, now: number) {
    const w = this.wait[l];
    while (w.length && w[0].begin <= now) this.begin(l, w.shift()!, now);
  }
  begin(l: number, r: Run, now: number) {
    r.from = [0, 1, 2, 3, 4, 5, 6].map((p) => this.value(l, p, now));
    const rs = this.runs[l];
    for (let i = rs.length - 1; i >= 0; i--) {
      rs[i].props &= ~r.props;
      if (!rs[i].props) rs.splice(i, 1);
    }
    rs.push(r);
  }

  cue(n: string, now: number) {
    const c = this.s.cues.find((x) => x.n === n);
    if (!c) return;
    this.runCue(c, now);
  }
  runCue(c: NCue, now: number) {
    if (c.fin) this.finishAll(now);
    if (c.cx.length) this.timers = this.timers.filter((t) => !c.cx.includes(t.group));
    for (const a of c.a) this.startAnim(a, now);
    for (const [ms, name] of c.ev) this.later(now + ms, () => this.emit(name));
    for (const [ms, p] of c.hp) this.later(now + ms, () => this.vibrate(p));
    for (const [ms, r, on] of c.rg) this.later(now + ms, () => { this.regionOn[r] = on; });
    for (const [ms, cue, jit, group] of c.go) this.timers.push({ at: now + ms + Math.random() * jit, cue, group });
  }
  later(at: number, f: () => void) { this.pending.push({ at, f }); }
  /** Every move with an end jumps to it, the waiting ones too (a tap that skips); moves for ever keep going. Beats
   *  not played yet are dropped (a skip never plays a run of sounds at once); timers stay. */
  finishAll(now: number) {
    for (let l = 0; l < this.runs.length; l++) {
      for (const r of this.wait[l]) this.begin(l, r, now);
      this.wait[l] = [];
      const rs = this.runs[l];
      for (let i = 0; i < rs.length; i++) {
        const r = rs[i];
        if (r.a.it === 0) continue;
        for (let p = 0; p < 7; p++) if (r.props & (1 << p)) this.base[l][p] = this.endOf(r, p);
        rs.splice(i--, 1);
      }
    }
    this.pending = [];
  }

  /** Advances to `now`: runs beats and timers that are due, begins moves whose delay is over, ends moves that ended. */
  tick(now: number): boolean {
    if (this.pending.length) {
      this.pending.sort((a, b) => a.at - b.at);
      while (this.pending.length && this.pending[0].at <= now) this.pending.shift()!.f();
    }
    if (this.timers.length) {
      const due = this.timers.filter((t) => t.at <= now);
      this.timers = this.timers.filter((t) => t.at > now);
      for (const t of due) this.cue(t.cue, now);
    }
    for (let l = 0; l < this.runs.length; l++) {
      this.promote(l, now);
      const rs = this.runs[l];
      for (let i = 0; i < rs.length; i++) {
        const r = rs[i];
        if (r.a.it === 0 || now - r.start - r.a.dl < r.a.d * r.a.it) continue;
        for (let p = 0; p < 7; p++) if (r.props & (1 << p)) this.base[l][p] = this.endOf(r, p);
        rs.splice(i--, 1);
      }
    }
    return true;
  }

  /** A tap at x, y (CSS px). */
  tap(x: number, y: number, now: number) {
    const R = this.s.regions;
    for (let i = R.length - 1; i >= 0; i--) {
      if (!this.regionOn[i]) continue;
      const r = R[i].r;
      if (r && !(x >= r[0] && x <= r[0] + r[2] && y >= r[1] && y <= r[1] + r[3])) continue;
      const n = ++this.taps[i];
      const seq = R[i].seq;
      const cue = seq[n - 1] ?? (R[i].rep ? seq[seq.length - 1] : undefined);
      this.emit(R[i].ev, n, x, y);
      if (cue) this.cue(cue, now);
      return;
    }
  }

  /** Each layer's place on screen (2D matrix a b c d e f, CSS px) and opacity. */
  mats: number[][] = [];
  frame(now: number, draw: (l: NLayer, m: number[], op: number, v: number) => void) {
    const L = this.s.layers;
    const mats: number[][] = [], ops: number[] = [];
    const fade = this.fade ? Math.max(0, 1 - (now - this.fade.from) / this.fade.ms) : 1;
    for (let i = 0; i < L.length; i++) {
      const l = L[i];
      const [x, y, r, sx, sy, op, v] = [0, 1, 2, 3, 4, 5, 6].map((p) => this.value(i, p, now));
      const px = l.x + l.ox * l.w, py = l.y + l.oy * l.h;
      const rad = (r * Math.PI) / 180, cs = Math.cos(rad), sn = Math.sin(rad);
      // translate(px + x, py + y) · rotate · scale · translate(−ox·w, −oy·h), then the box origin is 0,0.
      const a = cs * sx, b = sn * sx, c = -sn * sy, d = cs * sy;
      const e = px + x + a * (-l.ox * l.w) + c * (-l.oy * l.h);
      const f = py + y + b * (-l.ox * l.w) + d * (-l.oy * l.h);
      let m = [a, b, c, d, e, f], o = Math.max(0, Math.min(1, op));
      if (l.p >= 0) { m = mul(mats[l.p], m); o *= ops[l.p]; }
      mats.push(m); ops.push(o);
      this.mats = mats;
      if (o > 0.002) draw(l, m, o * fade, v);
    }
  }
}
function mul(m: number[], n: number[]) {
  return [m[0] * n[0] + m[2] * n[1], m[1] * n[0] + m[3] * n[1], m[0] * n[2] + m[2] * n[3], m[1] * n[2] + m[3] * n[3],
    m[0] * n[4] + m[2] * n[5] + m[4], m[1] * n[4] + m[3] * n[5] + m[5]];
}

/** The digits of a counted number as text. */
export function numText(l: NLayer, v: number) { return `${l.pre ? '+' : ''}${Math.round(v)}`; }

/** Installs the stand-in on the page (dev server / benches only). */
let scratchCv: HTMLCanvasElement | null = null;
function scratch(w: number, h: number) {
  if (!scratchCv) scratchCv = document.createElement('canvas');
  if (scratchCv.width !== w || scratchCv.height !== h) { scratchCv.width = w; scratchCv.height = h; }
  return scratchCv;
}

export function installMomentSim() {
  const imgs = new Map<number, HTMLImageElement>();
  let listener: ((e: MomentEvent) => void) | null = null;
  let cv: HTMLCanvasElement | null = null, g: CanvasRenderingContext2D | null = null;
  const scenes = new Map<number, Player>();
  (globalThis as { __momentScenes?: unknown }).__momentScenes = scenes;
  let raf = 0;
  const stat = { frames: 0, slow: 0, worst: 0, ms: 0, last: 0 };
  const loop = (t: number) => {
    raf = 0;
    if (!cv || !g) return;
    if (stat.last) { const d = t - stat.last; stat.frames++; stat.ms += d; if (d > 20) stat.slow++; stat.worst = Math.max(stat.worst, d); }
    stat.last = t;
    const dpr = window.devicePixelRatio || 1;
    if (cv.width !== innerWidth * dpr) { cv.width = innerWidth * dpr; cv.height = innerHeight * dpr; }
    g.setTransform(1, 0, 0, 1, 0, 0);
    g.clearRect(0, 0, cv.width, cv.height);
    const noDraw = (globalThis as { __momentNoDraw?: boolean }).__momentNoDraw;
    for (const [id, p] of scenes) {
      p.tick(t);
      if (noDraw) { if (p.fade && t - p.fade.from >= p.fade.ms) { scenes.delete(id); listener?.({ id, n: 'gone' }); } continue; }
      p.frame(t, (l, m, op, v) => {
        // Masked: drawn on a scratch canvas, kept only where the mask layer's picture is.
        const mk = l.mk ?? -1;
        if (mk >= 0) {
          const ml = p.s.layers[mk], mim = ml.i !== undefined ? imgs.get(ml.i) : undefined;
          if (!mim) return;
          const sc = scratch(cv!.width, cv!.height), sg = sc.getContext('2d')!;
          sg.setTransform(1, 0, 0, 1, 0, 0); sg.globalCompositeOperation = 'source-over'; sg.clearRect(0, 0, sc.width, sc.height);
          const keep = g!; g = sg;
          sg.setTransform(m[0] * dpr, m[1] * dpr, m[2] * dpr, m[3] * dpr, m[4] * dpr, m[5] * dpr); sg.globalAlpha = op;
          if (l.k === 3 || l.k === 4 || l.k === 5) light(sg, l); else if (l.k === 1) { sg.fillStyle = css(l.c ?? '#ff000000'); sg.fillRect(0, 0, l.w, l.h); }
          g = keep;
          const n = p.mats[mk];
          sg.setTransform(n[0] * dpr, n[1] * dpr, n[2] * dpr, n[3] * dpr, n[4] * dpr, n[5] * dpr); sg.globalAlpha = 1;
          sg.globalCompositeOperation = 'destination-in'; sg.drawImage(mim, 0, 0, ml.w, ml.h);
          g!.setTransform(1, 0, 0, 1, 0, 0); g!.globalAlpha = 1; g!.drawImage(sc, 0, 0);
          return;
        }
        g!.setTransform(m[0] * dpr, m[1] * dpr, m[2] * dpr, m[3] * dpr, m[4] * dpr, m[5] * dpr);
        g!.globalAlpha = op;
        if (l.k === 1) { g!.fillStyle = css(l.c ?? '#ff000000'); g!.fillRect(0, 0, l.w, l.h); return; }
        if (l.k === 3 || l.k === 4 || l.k === 5) { light(g!, l); return; }
        if (l.k === 2) {
          const s = numText(l, v), gw = l.gw ?? 10, pw = l.pw || gw, W = s.length * gw - (l.pre ? gw - pw : 0);
          let x0 = l.al === 0 ? 0 : l.al === 2 ? l.w - W : (l.w - W) / 2;
          const im = l.i !== undefined ? imgs.get(l.i) : undefined;
          if (!im) return;
          const cw = im.naturalWidth / 11;
          for (const ch of s) { const j = ch === '+' ? 10 : +ch; g!.drawImage(im, j * cw, 0, cw, im.naturalHeight, j === 10 ? x0 - (gw - pw) / 2 : x0, 0, gw, l.h); x0 += j === 10 ? pw : gw; }
          return;
        }
        const im = l.i !== undefined ? imgs.get(l.i) : undefined;
        if (im) g!.drawImage(im, 0, 0, l.w, l.h);
      });
      if (p.fade && t - p.fade.from >= p.fade.ms) { scenes.delete(id); listener?.({ id, n: 'gone' }); }
    }
    if (scenes.size) raf = requestAnimationFrame(loop);
    else { cv.remove(); cv = null; g = null; }
  };
  const kick = () => { if (!raf) raf = requestAnimationFrame(loop); };
  const sim = {
    async call(k: string, o: Record<string, unknown>) {
      if (k === 'img') {
        // Decoded on the side, as the phones do: the call returns at once.
        const im = new Image();
        im.src = `data:image/png;base64,${o.d}`;
        void im.decode().then(() => imgs.set(o.i as number, im), () => {});
      } else if (k === 'play') {
        const id = o.id as number;
        const s = JSON.parse(o.scene as string) as SceneData;
        if (!cv) {
          cv = document.createElement('canvas');
          cv.style.cssText = 'position:fixed;inset:0;width:100vw;height:100vh;z-index:2147483000;touch-action:none;pointer-events:auto';
          cv.dataset.moment = 'sim';
          cv.addEventListener('pointerdown', (e) => { for (const p of scenes.values()) p.tap(e.clientX, e.clientY, performance.now()); });
          (modalDialog('dialog[open]') ?? document.body).append(cv); // over a modal dialog (the top layer), as the phone's view is
          g = cv.getContext('2d');
        }
        const p = new Player(s, (n, c, x, y) => listener?.({ id, n, c, x, y }), (pt) => { try { navigator.vibrate?.(pt); } catch { /* */ } });
        scenes.set(id, p);
        p.cue(s.start, performance.now());
        kick();
      } else if (k === 'cue') {
        const p = scenes.get(o.id as number);
        if (p && typeof o.def === 'string') {
          const c = JSON.parse(o.def) as NCue, at = p.s.cues.findIndex((x) => x.n === c.n);
          if (at >= 0) p.s.cues[at] = c; else p.s.cues.push(c);
        }
        p?.cue(o.n as string, performance.now()); kick();
      } else if (k === 'end') {
        const p = scenes.get(o.id as number);
        if (p) { p.fade = { from: performance.now(), ms: (o.ms as number) || 1 }; kick(); } else listener?.({ id: o.id as number, n: 'gone' });
      } else if (k === 'forget') {
        for (const i of o.ids as number[]) imgs.delete(i);
      } else if (k === 'stat') {
        const r = { frames: stat.frames, slow: stat.slow, worst: Math.round(stat.worst), ms: Math.round(stat.ms) };
        stat.frames = 0; stat.slow = 0; stat.worst = 0; stat.ms = 0;
        return r;
      }
      return undefined;
    },
    on(f: (e: MomentEvent) => void) { listener = f; },
  };
  (globalThis as { __moment?: unknown }).__moment = sim;
}
/** The light layers (kinds 3–5) as the phones draw them. */
export function light(g: CanvasRenderingContext2D, l: NLayer) {
  const st = l.st ?? [];
  if (l.k === 3) {
    // An ellipse: a circle of radius rx·w, squeezed to ry·h.
    const rx = (l.rx ?? 0.5) * l.w, ry = (l.ry ?? 0.5) * l.h;
    g.save();
    g.translate((l.cx ?? 0.5) * l.w, (l.cy ?? 0.5) * l.h);
    g.scale(1, ry / rx);
    const gr = g.createRadialGradient(0, 0, 0, 0, 0, rx);
    for (const [o, c] of st) gr.addColorStop(o, css(c));
    g.fillStyle = gr;
    const k = rx / ry;
    g.fillRect(-(l.cx ?? 0.5) * l.w, -(l.cy ?? 0.5) * l.h * k, l.w, l.h * k);
    g.restore();
  } else if (l.k === 4) {
    // The CSS gradient line: through the centre at the angle, as long as the box seen along it.
    const a = ((l.an ?? 180) * Math.PI) / 180, dx = Math.sin(a), dy = -Math.cos(a);
    const L = Math.abs(l.w * dx) + Math.abs(l.h * dy);
    const gr = g.createLinearGradient(l.w / 2 - (dx * L) / 2, l.h / 2 - (dy * L) / 2, l.w / 2 + (dx * L) / 2, l.h / 2 + (dy * L) / 2);
    for (const [o, c] of st) gr.addColorStop(o, css(c));
    g.fillStyle = gr;
    g.fillRect(0, 0, l.w, l.h);
  } else {
    // Rays: wedges clockwise from 12 o'clock, their colour's alpha times the fade's alpha.
    const cx = l.w / 2, cy = l.h / 2, R = Math.hypot(cx, cy);
    const gr = g.createRadialGradient(cx, cy, 0, cx, cy, R);
    const base = css(l.c ?? '#ffffffff');
    for (const [o, c] of st) gr.addColorStop(o, withAlpha(base, parseInt(c.slice(1, 3), 16) / 255));
    g.fillStyle = gr;
    g.beginPath();
    const sp = l.sp ?? 22, wd = l.wd ?? 7;
    for (let d = 0; d < 360; d += sp) {
      g.moveTo(cx, cy);
      g.arc(cx, cy, R, ((d - 90) * Math.PI) / 180, ((d + wd - 90) * Math.PI) / 180);
      g.closePath();
    }
    g.fill();
  }
}
function withAlpha(rgba: string, k: number) {
  const m = rgba.match(/[\d.]+/g)!.map(Number);
  return `rgba(${m[0]},${m[1]},${m[2]},${(m[3] ?? 1) * k})`;
}
const css = (c: string) => {
  if (c.length === 9) { const a = parseInt(c.slice(1, 3), 16) / 255; return `rgba(${parseInt(c.slice(3, 5), 16)},${parseInt(c.slice(5, 7), 16)},${parseInt(c.slice(7, 9), 16)},${a})`; }
  return c;
};
