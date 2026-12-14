// A canvas that draws nothing and writes down what was drawn (going native, phase 2): the page's own canvas renderers
// (the Learn path's people, folkPlay.ts `Folk`) draw into it, and the phone replays the list with its own canvas
// (Android StageRemote.java, iPhone StageRemote in StagePlugin.swift), so the art and the motion stay the page's and the
// phone only paints. One frame is a list of numbers (`Float32Array`), as below; pictures are sent once each, by id.
//
//   1 IMG   id alpha a b c d e f sx sy sw sh       a bitmap's source rect drawn at the same rect under the matrix
//   2 FILL  alpha paint… a b c d e f n cmds…        a path filled (the matrix places the paint and the path)
//   3 STROKE alpha paint… width cap a b c d e f n cmds…
//   4 CLIP  a b c d e f n cmds…                     until the matching RESTORE
//   5 SAVE  6 RESTORE
//   paint: 0 r g b a  |  1 x0 y0 r0 x1 y1 r1 n (off r g b a)…   (colours 0–1)
//   cmds:  0 M x y  1 L x y  2 Q x1 y1 x y  3 C x1 y1 x2 y2 x y  4 Z   (in the matrix's space)
// Arcs and ellipses are written as curves. A frame's `sig` says what kind of list it is (ops, pictures, path sizes),
// so the phone eases between two frames of the same kind and cuts between two that differ.

type M = [number, number, number, number, number, number];
const ID: M = [1, 0, 0, 1, 0, 0];
const mul = (m: M, n: M): M => [m[0] * n[0] + m[2] * n[1], m[1] * n[0] + m[3] * n[1], m[0] * n[2] + m[2] * n[3], m[1] * n[2] + m[3] * n[3],
  m[0] * n[4] + m[2] * n[5] + m[4], m[1] * n[4] + m[3] * n[5] + m[5]];
const inv = (m: M): M => {
  const d = m[0] * m[3] - m[1] * m[2] || 1e-9;
  return [m[3] / d, -m[1] / d, -m[2] / d, m[0] / d, (m[2] * m[5] - m[3] * m[4]) / d, (m[1] * m[4] - m[0] * m[5]) / d];
};

let probe: CanvasRenderingContext2D | null = null;
const colours = new Map<string, number[]>();
/** A CSS colour as r g b a (0–1). */
function rgba(c: string): number[] {
  let v = colours.get(c);
  if (v) return v;
  const m = /^#([0-9a-f]{3,8})$/i.exec(c);
  if (m) {
    let s = m[1];
    if (s.length <= 4) s = [...s].map((x) => x + x).join('');
    v = [0, 2, 4].map((i) => parseInt(s.slice(i, i + 2), 16) / 255).concat(s.length === 8 ? parseInt(s.slice(6, 8), 16) / 255 : 1);
  } else {
    const r = /^rgba?\(([^)]+)\)$/.exec(c.replace(/\s+/g, ''));
    if (r) { const p = r[1].split(/[,/]/).map(Number); v = [p[0] / 255, p[1] / 255, p[2] / 255, p.length > 3 ? p[3] : 1]; }
    else {
      // Named and other colours: through a real canvas once.
      probe ??= document.createElement('canvas').getContext('2d');
      if (probe) {
        probe.fillStyle = '#000'; probe.fillStyle = c;
        const p = String(probe.fillStyle);
        if (p.startsWith('#') || p.startsWith('rgb')) return colours.set(c, rgba(p)).get(c)!;
        // color(srgb …), oklab(…) (color-mix on web views ≥ 111) come back as written: the colour as painted
        probe.canvas.width = probe.canvas.height = 1; probe.fillStyle = p; probe.fillRect(0, 0, 1, 1);
        const d = probe.getImageData(0, 0, 1, 1).data;
        v = [d[0] / 255, d[1] / 255, d[2] / 255, d[3] / 255];
      } else v = [0, 0, 0, 1];
    }
  }
  if (colours.size > 400) colours.clear();
  colours.set(c, v);
  return v;
}

class Grad { stops: number[] = []; constructor(public g: number[]) {} addColorStop(o: number, c: string) { this.stops.push(o, ...rgba(c)); } }

/** Pictures by id: each image object the renderer draws gets one, and is handed to `onImage` the first time. */
export class Pics {
  private ids = new WeakMap<object, number>();
  private n = 0;
  constructor(private onImage: (id: number, img: CanvasImageSource & { width: number; height: number }) => void) {}
  id(img: CanvasImageSource & { width: number; height: number }): number {
    let i = this.ids.get(img);
    if (i === undefined) { i = ++this.n; this.ids.set(img, i); this.onImage(i, img); }
    return i;
  }
}

/** The recording context: what `Folk` uses of a 2D context. */
export class Rec {
  private m: M = [...ID] as M;
  private stack: { m: M; a: number; fill: string | Grad; stroke: string | Grad; lw: number; cap: CanvasLineCap; clip: boolean }[] = [];
  private path: number[] = []; // device space
  private ops = new Float32Array(1024);
  private n = 0;
  private sig = 0;
  /** Room for `k` more numbers. */
  private room(k: number) {
    if (this.n + k <= this.ops.length) return;
    const b = new Float32Array(Math.max(this.ops.length * 2, this.n + k)); b.set(this.ops.subarray(0, this.n)); this.ops = b;
  }
  private put(v: number) { this.ops[this.n++] = v; }
  private putM(m: M) { const o = this.ops, n = this.n; o[n] = m[0]; o[n + 1] = m[1]; o[n + 2] = m[2]; o[n + 3] = m[3]; o[n + 4] = m[4]; o[n + 5] = m[5]; this.n += 6; }
  globalAlpha = 1;
  fillStyle: string | Grad = '#000';
  strokeStyle: string | Grad = '#000';
  lineWidth = 1;
  lineCap: CanvasLineCap = 'butt';
  globalCompositeOperation = 'source-over';
  constructor(public canvas: { width: number; height: number }, private pics: Pics) {}

  /** The frame drawn since the last call, and its kind. */
  take(): { ops: Float32Array; sig: number } {
    const o = { ops: this.ops.slice(0, this.n), sig: this.sig >>> 0 };
    this.n = 0; this.sig = 0; this.stack.length = 0; this.m = [...ID] as M; this.globalAlpha = 1;
    return o;
  }
  private mark(v: number) { this.sig = (Math.imul(this.sig ^ v, 16777619) + 1) | 0; }

  save() { this.stack.push({ m: this.m, a: this.globalAlpha, fill: this.fillStyle, stroke: this.strokeStyle, lw: this.lineWidth, cap: this.lineCap, clip: false }); }
  restore() {
    const s = this.stack.pop();
    if (!s) return;
    this.m = s.m; this.globalAlpha = s.a; this.fillStyle = s.fill; this.strokeStyle = s.stroke; this.lineWidth = s.lw; this.lineCap = s.cap;
    if (s.clip) { this.room(1); this.put(6); this.mark(6); }
  }
  setTransform(a: number, b: number, c: number, d: number, e: number, f: number) { this.m = [a, b, c, d, e, f]; }
  transform(a: number, b: number, c: number, d: number, e: number, f: number) { this.m = mul(this.m, [a, b, c, d, e, f]); }
  translate(x: number, y: number) { const m = this.m; this.m = [m[0], m[1], m[2], m[3], m[0] * x + m[2] * y + m[4], m[1] * x + m[3] * y + m[5]]; }
  scale(x: number, y: number) { const m = this.m; this.m = [m[0] * x, m[1] * x, m[2] * y, m[3] * y, m[4], m[5]]; }
  rotate(r: number) { const c = Math.cos(r), s = Math.sin(r), m = this.m; this.m = [m[0] * c + m[2] * s, m[1] * c + m[3] * s, m[2] * c - m[0] * s, m[3] * c - m[1] * s, m[4], m[5]]; }
  clearRect() { /* the phone clears each frame */ }

  // ---------- paths, kept in device space as they are made (a transform between two points is honoured)
  private pt(x: number, y: number): [number, number] { const m = this.m; return [m[0] * x + m[2] * y + m[4], m[1] * x + m[3] * y + m[5]]; }
  private cx = 0; private cy = 0; private sx = 0; private sy = 0;
  beginPath() { this.path.length = 0; }
  moveTo(x: number, y: number) { const p = this.pt(x, y); this.path.push(0, p[0], p[1]); this.cx = this.sx = x; this.cy = this.sy = y; }
  lineTo(x: number, y: number) { const p = this.pt(x, y); this.path.push(this.path.length ? 1 : 0, p[0], p[1]); this.cx = x; this.cy = y; }
  quadraticCurveTo(x1: number, y1: number, x: number, y: number) { this.path.push(2, ...this.pt(x1, y1), ...this.pt(x, y)); this.cx = x; this.cy = y; }
  bezierCurveTo(x1: number, y1: number, x2: number, y2: number, x: number, y: number) {
    this.path.push(3, ...this.pt(x1, y1), ...this.pt(x2, y2), ...this.pt(x, y)); this.cx = x; this.cy = y;
  }
  closePath() { this.path.push(4); this.cx = this.sx; this.cy = this.sy; }
  rect(x: number, y: number, w: number, h: number) { this.moveTo(x, y); this.lineTo(x + w, y); this.lineTo(x + w, y + h); this.lineTo(x, y + h); this.closePath(); }
  arc(x: number, y: number, r: number, a0: number, a1: number, ccw = false) { this.ellipse(x, y, r, r, 0, a0, a1, ccw); }
  ellipse(x: number, y: number, rx: number, ry: number, rot: number, a0: number, a1: number, ccw = false) {
    // As the canvas: the sweep normalised, a line from where the path is to the start, then curves of ≤ 90°.
    const T = Math.PI * 2;
    let sw = a1 - a0;
    if (!ccw && sw >= T || ccw && -sw >= T) sw = ccw ? -T : T;
    else { if (!ccw) { sw %= T; if (sw < 0) sw += T; } else { sw %= T; if (sw > 0) sw -= T; } }
    const cr = Math.cos(rot), sr = Math.sin(rot);
    const at = (a: number): [number, number] => { const ex = rx * Math.cos(a), ey = ry * Math.sin(a); return [x + ex * cr - ey * sr, y + ex * sr + ey * cr]; };
    const d = (a: number): [number, number] => { const ex = -rx * Math.sin(a), ey = ry * Math.cos(a); return [ex * cr - ey * sr, ex * sr + ey * cr]; };
    const s = at(a0);
    if (this.path.length) this.lineTo(s[0], s[1]); else this.moveTo(s[0], s[1]);
    const n = Math.max(1, Math.ceil(Math.abs(sw) / (Math.PI / 2) - 1e-9)), h = sw / n, k = (4 / 3) * Math.tan(h / 4);
    for (let i = 0; i < n; i++) {
      const p = a0 + i * h, q = p + h, P = at(p), Q = at(q), dp = d(p), dq = d(q);
      this.bezierCurveTo(P[0] + k * dp[0], P[1] + k * dp[1], Q[0] - k * dq[0], Q[1] - k * dq[1], Q[0], Q[1]);
    }
  }
  /** The path in the space of matrix `m` (it was kept in device space). */
  private local(m: M): number[] {
    const iv = inv(m), out: number[] = [], P = this.path;
    const tp = (x: number, y: number) => out.push(iv[0] * x + iv[2] * y + iv[4], iv[1] * x + iv[3] * y + iv[5]);
    for (let i = 0; i < P.length;) {
      const c = P[i++]; out.push(c);
      const n = c === 0 || c === 1 ? 1 : c === 2 ? 2 : c === 3 ? 3 : 0;
      for (let j = 0; j < n; j++) { tp(P[i], P[i + 1]); i += 2; }
    }
    return out;
  }
  private paint(p: string | Grad) {
    if (typeof p === 'string') { const c = rgba(p); this.room(5); this.put(0); for (const v of c) this.put(v); this.mark(0); return; }
    this.room(8 + p.stops.length); this.put(1); for (const v of p.g) this.put(v); this.put(p.stops.length / 5); for (const v of p.stops) this.put(v);
    this.mark(1); this.mark(p.stops.length);
  }
  private emitPath(m: M) { const l = this.local(m); this.room(7 + l.length); this.putM(m); this.put(l.length); this.ops.set(l, this.n); this.n += l.length; this.mark(l.length); }
  fill() {
    if (!this.path.length) return;
    this.room(2); this.put(2); this.put(this.globalAlpha); this.mark(2); this.paint(this.fillStyle); this.emitPath(this.m);
  }
  stroke() {
    if (!this.path.length) return;
    this.room(2); this.put(3); this.put(this.globalAlpha); this.mark(3); this.paint(this.strokeStyle);
    this.room(2); this.put(this.lineWidth); this.put(this.lineCap === 'round' ? 1 : this.lineCap === 'square' ? 2 : 0); this.emitPath(this.m);
  }
  fillRect(x: number, y: number, w: number, h: number) { const keep = this.path; this.path = []; this.rect(x, y, w, h); this.fill(); this.path = keep; }
  clip() {
    const top = this.stack[this.stack.length - 1];
    if (!top) return; // a clip outside save/restore would last the whole frame: not used by the renderers
    if (!top.clip) { top.clip = true; this.room(1); this.put(5); this.mark(5); }
    this.room(1); this.put(4); this.mark(4); this.emitPath(this.m);
  }
  createRadialGradient(x0: number, y0: number, r0: number, x1: number, y1: number, r1: number) { return new Grad([x0, y0, r0, x1, y1, r1]); }

  drawImage(img: CanvasImageSource & { width: number; height: number }, ...a: number[]) {
    let sx = 0, sy = 0, sw = img.width, sh = img.height, dx: number, dy: number, dw = sw, dh = sh;
    if (a.length === 2) [dx, dy] = a;
    else if (a.length === 4) [dx, dy, dw, dh] = a;
    else [sx, sy, sw, sh, dx, dy, dw, dh] = a;
    if (!sw || !sh || !dw || !dh) return;
    // The source rect drawn at itself, under the matrix that puts it where the canvas would.
    const kx = dw / sw, ky = dh / sh, m = this.m, ex = dx - sx * kx, ey = dy - sy * ky;
    const id = this.pics.id(img);
    this.room(13);
    const o = this.ops, n = this.n;
    o[n] = 1; o[n + 1] = id; o[n + 2] = this.globalAlpha;
    o[n + 3] = m[0] * kx; o[n + 4] = m[1] * kx; o[n + 5] = m[2] * ky; o[n + 6] = m[3] * ky;
    o[n + 7] = m[0] * ex + m[2] * ey + m[4]; o[n + 8] = m[1] * ex + m[3] * ey + m[5];
    o[n + 9] = sx; o[n + 10] = sy; o[n + 11] = sw; o[n + 12] = sh;
    this.n += 13;
    this.mark(1); this.mark(id);
  }
}
