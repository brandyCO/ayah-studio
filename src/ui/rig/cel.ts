// A figure as flat coloured shapes (docs/costume-body.md, "The bold look"): nothing but outlines that move. A shape is one closed
// line of points; from that line alone come its shade, its light, its line and the shade it throws, as rings of triangles with
// their own colours. No picture is loaded and nothing is cut out: one list of points and three ways of laying colour on the canvas.
//   Cel     one moment as it is drawn: shape after shape, from behind to in front
//   Layout  the triangles of a set of shapes; `lay` moves them to where the points are now
// He is ONE body: a shape's own line is only seen where it lies on another part of him, one line goes round all of him, and where
// two parts grow into one another (`Ring.w` 0) there is no line, no shade and no light between them.
// A phone does the same from a recording (celfilm.ts): between two moments it moves the points and lays the rings.

/** `c` itself, `sh` its shade, `hi` its lit edge, `edge` its line on another part, `back` the light that comes back into its shade. */
export interface Tone { c: string; sh: string; hi: string; edge: string; back?: string }
export interface Style {
  tone: Tone;
  /** Its own line on what is under it (0: none). */ line?: number;
  /** How far its shade reaches in, seen from the right and below; its lit edge on the other side. */ shade?: [number, number]; rim?: number; /** One colour, no shade. */ flat?: boolean;
  /** The shade it throws on what is under it: how far aside and below, how dark. */ cast?: [number, number]; dark?: number;
  /** No part of the figure's outline. */ inner?: boolean;
  /** Light above, dark below, softly (0..1); the parts it shares that light with (an arm, its hand and its fingers are lit as one). */ soft?: number; lit?: string; /** How much of it covers (0..1). */ op?: number;
}
/** A closed line: its points `x, y, x, y ...`, down one side and back up the other (point i lies across from the i-th from the end).
 *  `w`: how much of an edge it has at each point: 0 where it grows out of another part. */
export interface Ring { p: Float64Array; w?: Float64Array }
export interface Drawn { name: string; ring: Ring; style: Style }
/** What is drawn together, `ink` one line round all of it (its colour, its width). `body`: the figure; `behind` and `front` of it: plain things. */
export interface Group { kind: 'behind' | 'body' | 'front'; ink?: [string, number]; shapes: Drawn[] }

export class Cel {
  groups: Group[] = [];
  group(kind: Group['kind'], ink?: [string, number]) { this.groups.push({ kind, ink, shapes: [] }); return this; }
  add(name: string, ring: Ring, style: Style) { this.groups[this.groups.length - 1].shapes.push({ name, ring, style }); return this; }
}

const rgb = (c: string) => [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16)), pack = (r: number, g: number, b: number, a = 1) => ((Math.round(a * 255) << 24) | (Math.round(b * a) << 16) | (Math.round(g * a) << 8) | Math.round(r * a)) >>> 0, packed = (c: string, a = 1) => { const [r, g, b] = rgb(c); return pack(r, g, b, a); };
const LIGHT = rgb('#FFF6DC'), CAST = '#2A0F2E';
interface Tris { at: number; ix: Uint16Array }
/** A shape as it is kept: how many points, where the corners of its triangles are, its colours ready. */
export interface Kept { name: string; n: number; group: number; style: Style; body: Tris; edge?: Tris; ink?: Tris; cast?: Tris; /** What its light is laid over. */ box: Float64Array; c: number[]; sh: number[]; col: Record<'edge' | 'hiC' | 'backC' | 'c' | 'cast' | 'ink', number> }
/** One stretch of triangles and how it is laid: over what is there, only within it, or behind it. */
export type How = 'over' | 'within' | 'behind';
export interface Run { from: number; n: number; how: How }
export interface Order { ix: Uint16Array; runs: Run[] }
export interface Named { kind: Group['kind']; ink?: Group['ink']; shapes: string[] }
export const named = (m: Cel): Named[] => m.groups.map((g) => ({ kind: g.kind, ink: g.ink, shapes: g.shapes.map((s) => s.name) }));

export class Layout {
  kept: Kept[] = []; xy: Float32Array; col: Uint32Array; verts = 0; private by = new Map<string, Kept>(); private N = new Float64Array(1024); private boxes = new Map<string, Float64Array>(); private hi = [0, 0, 0]; private back = [0, 0, 0];
  /** `half`: half a pixel, in units: how soft every edge is. */
  constructor(moments: Iterable<Cel>, readonly half: number) {
    const some = (n: number, rings: number, filled: boolean): Tris => {
      const at = this.verts, out: number[] = []; this.verts += rings * n;
      for (let r = 0; r < rings - 1; r++) for (let i = 0; i < n; i++) { const a = at + r * n + i, b = at + r * n + ((i + 1) % n); out.push(a, b, a + n, b, b + n, a + n); }
      if (filled) for (let i = 0, f = at + (rings - 1) * n; i < n / 2 - 1; i++) out.push(f + i, f + i + 1, f + n - 1 - i, f + i + 1, f + n - 2 - i, f + n - 1 - i);
      return { at, ix: Uint16Array.from(out) };
    };
    for (const m of moments) m.groups.forEach((g, gi) => g.shapes.forEach((s) => {
      const n = s.ring.p.length / 2, was = this.by.get(s.name); if (was) { if (was.n !== n || was.group !== gi) throw new Error(`${s.name}: ${n} points in group ${gi}, was ${was.n} in ${was.group}`); return; }
      if (n % 2) throw new Error(`${s.name}: ${n} points, not two sides`);
      const o = s.style, t = o.tone, op = o.op ?? 1, on = g.kind === 'body';
      const k: Kept = { name: s.name, n, group: gi, style: o, body: some(n, o.flat ? 2 : 4, true), edge: o.line && on ? some(n, 3, false) : undefined, ink: g.ink && !o.inner ? some(n, 2, true) : undefined, cast: o.cast && on ? some(n, 2, true) : undefined, c: rgb(t.c), sh: rgb(t.sh), box: (o.lit && this.boxes.get(o.lit)) || new Float64Array(4),
        col: { edge: packed(t.edge), hiC: packed(t.hi), backC: packed(t.back ?? t.sh), c: packed(t.c, op), cast: packed(CAST, o.dark ?? 0.3), ink: g.ink ? packed(g.ink[0]) : 0 } };
      this.kept.push(k); this.by.set(s.name, k); if (o.lit) this.boxes.set(o.lit, k.box);
    }));
    if (this.verts > 65535) throw new Error(`${this.verts} points`);
    this.xy = new Float32Array(this.verts * 2); this.col = new Uint32Array(this.verts);
  }
  get(name: string) { return this.by.get(name)!; }
  /** The triangles in the order they are laid: worked out again only when what lies before what changes. First the figure, each line and
   *  thrown shade only within what is there of him, then the line round him behind it all, then what is behind him from near to far. */
  order(groups: Named[]): Order {
    const parts: Uint16Array[] = [], runs: Run[] = []; let n = 0;
    const put = (a: Tris | undefined, how: How) => { if (!a) return; const l = runs[runs.length - 1]; if (l && l.how === how) l.n += a.ix.length; else runs.push({ from: n, n: a.ix.length, how }); parts.push(a.ix); n += a.ix.length; }, of = (g: Named) => g.shapes.map((s) => this.by.get(s)!);
    // (what lies wholly on him can go with what only shows within him: fewer changes)
    for (const g of groups) if (g.kind === 'body') { const K = of(g); for (const k of K) { put(k.cast, 'within'); put(k.edge, 'within'); put(k.body, k.style.inner && runs.length && !k.cast && !k.edge ? runs[runs.length - 1].how : k.style.inner ? 'within' : 'over'); } for (const k of K) put(k.ink, 'behind'); }
    for (const g of [...groups].reverse()) if (g.kind === 'behind') { const K = of(g).reverse(); for (const k of K) put(k.body, 'behind'); for (const k of K) put(k.ink, 'behind'); }
    for (const g of groups) if (g.kind === 'front') { const K = of(g); for (const k of K) put(k.ink, 'over'); for (const k of K) put(k.body, 'over'); }
    const ix = new Uint16Array(n); let o = 0; for (const a of parts) { ix.set(a, o); o += a.length; } return { ix, runs };
  }
  /** Before the shapes of a moment are laid: `light` for none, then for each one, so what shares its light knows how far it reaches. */
  light(k?: Kept, p: ArrayLike<number> = [], o = 0) {
    if (!k) { for (const q of this.kept) { q.box[0] = q.box[1] = Infinity; q.box[2] = q.box[3] = -Infinity; } return; }
    const b = k.box; for (let i = o; i < o + k.n * 2; i += 2) { const x = p[i], y = p[i + 1]; if (x < b[0]) b[0] = x; if (x > b[2]) b[2] = x; if (y < b[1]) b[1] = y; if (y > b[3]) b[3] = y; }
  }
  /** One shape's corners, from its points `p` (starting at `o`) and edges `w`. `inkW`: the width of the line round its group. */
  lay(k: Kept, p: ArrayLike<number>, o: number, w: ArrayLike<number> | undefined, wo: number, inkW: number) {
    const n = k.n, xy = this.xy, col = this.col, H = this.half, S = k.style, N = this.N.length < n * 2 ? (this.N = new Float64Array(n * 2)) : this.N, C = k.col;
    // which way each point looks (out of the shape), and how thick the whole of it is
    const [x0, y0, x1, y1] = k.box; let area = 0, round = 0;
    for (let i = 0, j = n - 1; i < n; j = i++) { const ax = p[o + j * 2], ay = p[o + j * 2 + 1], bx = p[o + i * 2], by = p[o + i * 2 + 1], dx = bx - ax, dy = by - ay; area += ax * by - bx * ay; round += Math.sqrt(dx * dx + dy * dy); }
    const way = area < 0 ? -1 : 1, thick = (1.25 * Math.abs(area)) / (round || 1), thin = thick < 0.12 * H ? 0 : Math.min(1, thick / (1.25 * H)); // (what is thinner than a pixel covers less of it)
    for (let i = 0; i < n; i++) { let a = i ? i - 1 : n - 1, b = i + 1 < n ? i + 1 : 0, dx = 0, dy = 0, l = 0; for (let q = 0; q < 3; q++) { dx = p[o + b * 2] - p[o + a * 2]; dy = p[o + b * 2 + 1] - p[o + a * 2 + 1]; l = dx * dx + dy * dy; if (l > 1e-5) break; a = a ? a - 1 : n - 1; b = b + 1 < n ? b + 1 : 0; } l = (way / Math.sqrt(l || 1)); N[i * 2] = dy * l; N[i * 2 + 1] = -dx * l; }
    const at = k.body.at, less = (c: number) => (thin >= 1 ? c : [24, 16, 8, 0].reduce((o, b) => (o | (Math.round(((c >>> b) & 255) * thin) << b)) >>> 0, 0)), set = (v: number, x: number, y: number, c: number) => { xy[v * 2] = x; xy[v * 2 + 1] = y; col[v] = c; };
    if (S.flat) { const c = less(C.c), h = Math.min(H, thick * 0.8); for (let i = 0; i < n; i++) { const x = p[o + i * 2], y = p[o + i * 2 + 1], a = N[i * 2], b = N[i * 2 + 1]; set(at + i, x + a * H, y + b * H, 0); set(at + n + i, x - a * h, y - b * h, c); } }
    else {
      const sx = S.shade?.[0] ?? 4, sy = S.shade?.[1] ?? 5, sl = Math.sqrt(sx * sx + sy * sy) || 1, ux = sx / sl, uy = sy / sl, deep = sl, rim = Math.min(S.rim ?? 1.8, thick * 0.6), soft = S.soft ?? 0.5, op = (S.op ?? 1) * thin, across = 0.35 * (x1 - x0) + 0.65 * (y1 - y0) || 1, [r, g, b] = k.c, [R, G, B] = k.sh;
      const hi = this.hi, back = this.back; for (let j = 0; j < 3; j++) { hi[j] = (C.hiC >>> (8 * j)) & 255; back[j] = (C.backC >>> (8 * j)) & 255; }
      // (its shade reaches no farther than two thirds across it: from each point to where the light comes in on the other side)
      const across1 = (x: number, y: number) => { let far = deep / 0.66; for (let i = 0, j = n - 1; i < n; j = i++) { const ax = p[o + j * 2] - x, ay = p[o + j * 2 + 1] - y, bx = p[o + i * 2] - x, by = p[o + i * 2 + 1] - y, a = ax * uy - ay * ux, e = bx * uy - by * ux; if ((a > 0) === (e > 0)) continue; const u = a / (a - e), t = -((ax + (bx - ax) * u) * ux + (ay + (by - ay) * u) * uy); if (t > 1e-4 && t < far) far = t; } return far * 0.66; };
      for (let i = 0; i < n; i++) {
        const x = p[o + i * 2], y = p[o + i * 2 + 1], nx = N[i * 2], ny = N[i * 2 + 1], q = w ? w[wo + i] : 1, f = nx * ux + ny * uy, lit = f < 0, m = Math.min(1, Math.abs(f) * 2.5) * q, d = m && (lit ? rim : Math.min(2.2 * thick, across1(x - nx * 0.02, y - ny * 0.02))) * m;
        const ix = lit ? x + (ux * 0.6 - nx * 0.5) * d : x - ux * d, iy = lit ? y + (uy * 0.6 - ny * 0.5) * d : y - uy * d, h = d > 0.05 ? H * 1.6 : H, gx = lit ? 0.5 * nx : ux * 0.8, gy = lit ? 0.5 * ny : uy * 0.8;
        // (the light from above lies softly over it, and goes out below; where it runs on into another part its edge has that same light)
        const v = (0.35 * (ix - x0) + 0.65 * (iy - y0)) / across, up = v < 0.45 ? (0.45 - v) * 0.49 * soft : 0, dn = v > 0.45 ? (v - 0.45) * 1.3 * soft : 0, a = (r + (LIGHT[0] - r) * up) * (1 - dn) + R * dn, e = (g + (LIGHT[1] - g) * up) * (1 - dn) + G * dn, c = (b + (LIGHT[2] - b) * up) * (1 - dn) + B * dn, own = pack(a, e, c, op), u = Math.min(1, q * 1.5), t = lit ? hi : k.sh, z = lit ? hi : back;
        const on = u <= 0 ? own : pack(a + (t[0] - a) * u, e + (t[1] - e) * u, c + (t[2] - c) * u, op), rimmed = u <= 0 ? own : pack(a + (z[0] - a) * u, e + (z[1] - e) * u, c + (z[2] - c) * u, op);
        set(at + i, x + nx * H, y + ny * H, 0); set(at + n + i, x - nx * H, y - ny * H, rimmed); set(at + 2 * n + i, ix - nx * H, iy - ny * H, on); set(at + 3 * n + i, ix - nx * H - gx * h, iy - ny * H - gy * h, own);
      }
    }
    if (k.edge) { const v = k.edge.at, line = S.line!; for (let i = 0; i < n; i++) { const x = p[o + i * 2], y = p[o + i * 2 + 1], nx = N[i * 2], ny = N[i * 2 + 1], e = line * (w ? w[wo + i] : 1), c = e > 0.04 ? C.edge : 0; set(v + i, x + nx * (e + H), y + ny * (e + H), 0); set(v + n + i, x + nx * Math.max(-H, e - H), y + ny * Math.max(-H, e - H), c); set(v + 2 * n + i, x - nx * H * 2, y - ny * H * 2, c); } }
    // (the line round him is a little heavier below; round something tiny it is thinner, round nothing there is none)
    if (k.ink) { const v = k.ink.at, small = Math.min(1, thick / 2.5), W = inkW * small, ink = small < 0.05 ? 0 : C.ink; for (let i = 0; i < n; i++) { const x = p[o + i * 2], y = p[o + i * 2 + 1], nx = N[i * 2], ny = N[i * 2 + 1], e = W * (1 + 0.3 * Math.max(-0.4, ny)); set(v + i, x + nx * (e + H), y + ny * (e + H), 0); set(v + n + i, x + nx * (e - H), y + ny * (e - H), ink); } }
    if (k.cast) { const v = k.cast.at, [cx, cy] = S.cast!; for (let i = 0; i < n; i++) { const q = w ? w[wo + i] : 1, x = p[o + i * 2] + cx * q, y = p[o + i * 2 + 1] + cy * q, nx = N[i * 2] * H * 2, ny = N[i * 2 + 1] * H * 2; set(v + i, x + nx, y + ny, 0); set(v + n + i, x - nx, y - ny, C.cast); } }
  }
}

// ---------- the lines things are made of
/** A round thing as it is seen: its middle, its two rows (what a step along its own ways is to the right and down, times its size).
 *  `w`: how much of an edge it has (0..1); `to`: the way it runs on into another part (no edge there; the shorter this way is seen, the less). */
export interface Egg { x: number; y: number; a: [number, number, number, number, number, number]; w?: number; to?: P2 }
export type P2 = [number, number];
export const ball = (x: number, y: number, r: number, w = 1, to?: P2): Egg => ({ x, y, a: [r, 0, 0, 0, r, 0], w, to });
/** How many points round things get, over what is asked for: enough that no corner shows at twice the size of a phone's screen. */
const DETAIL = 1.5;
/** The skin round some eggs, `n` points of it, each where the skin looks its own way: they keep their places however he turns. */
export function hull(count: number, eggs: Egg[]): Ring {
  const n = 2 * Math.round(count * DETAIL * 0.5);
  const p = new Float64Array(n * 2), w = new Float64Array(n);
  for (let i = 0; i < n; i++) {
    const t = ((i + 0.5) / n) * 2 * Math.PI, dx = Math.sin(t), dy = -Math.cos(t); let far = -Infinity;
    for (const e of eggs) { const a = e.a, u = a[0] * dx + a[3] * dy, v = a[1] * dx + a[4] * dy, q = a[2] * dx + a[5] * dy, l = Math.sqrt(u * u + v * v + q * q) || 1e-9, d = e.x * dx + e.y * dy + l; if (d > far + 1e-9) { far = d; p[i * 2] = e.x + (a[0] * u + a[1] * v + a[2] * q) / l; p[i * 2 + 1] = e.y + (a[3] * u + a[4] * v + a[5] * q) / l; const o = e.to ? (dx * e.to[0] + dy * e.to[1] - 0.15) / 0.55 : 0; w[i] = (e.w ?? 1) * (1 - Math.max(0, Math.min(1, o))); } }
  }
  return { p, w };
}
/** A smooth curve through its points (each a list of numbers: a place, a width ...). */
export function through<T extends number[]>(p: T[], each = 6): T[] {
  const out: T[] = [];
  for (let i = 0; i < p.length - 1; i++) for (let j = 0; j < each; j++) { const t = j / each, a = p[Math.max(0, i - 1)], b = p[i], c = p[i + 1], d = p[Math.min(p.length - 1, i + 2)]; out.push(b.map((_, k) => b[k] + 0.5 * t * (c[k] - a[k] + t * (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k] + t * (3 * (b[k] - c[k]) + d[k] - a[k])))) as T); }
  out.push(p[p.length - 1]); return out;
}
/** A line of changing width: `[x, y, half its width]` along it. `ends`: how many points round each half of an end. */
export function ribbon(c: number[][], ends = 1): Ring {
  const m = c.length, half = m + 2 * ends, n = 2 * half, p = new Float64Array(n * 2), put = (i: number, x: number, y: number) => { p[i * 2] = x; p[i * 2 + 1] = y; };
  for (let j = 0; j < m; j++) {
    const a = c[Math.max(0, j - 1)], b = c[Math.min(m - 1, j + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, tx = (b[0] - a[0]) / l, ty = (b[1] - a[1]) / l, [x, y, r] = c[j]; put(j + ends, x + ty * r, y - tx * r); put(n - 1 - j - ends, x - ty * r, y + tx * r);
    if (j && j < m - 1) continue; const s = j ? 1 : -1;
    for (let e = 0; e < ends; e++) { const q = ((ends - e - 0.25) / (ends + 0.25)) * 0.5 * Math.PI, C = Math.cos(q) * r, S = Math.sin(q) * r * s, i = j ? half - 1 - e : e; put(i, x + tx * S + ty * C, y + ty * S - tx * C); put(n - 1 - i, x + tx * S - ty * C, y + ty * S + tx * C); }
  }
  return { p };
}
/** What lies between two lines of as many points, both from left to right. */
export function between(a: P2[], b: P2[], w?: [number[], number[]]): Ring {
  const m = a.length, p = new Float64Array(m * 4), W = w && new Float64Array(m * 2); for (let i = 0; i < m; i++) { p[i * 2] = a[i][0]; p[i * 2 + 1] = a[i][1]; const j = 2 * m - 1 - i; p[j * 2] = b[i][0]; p[j * 2 + 1] = b[i][1]; if (W) { W[i] = w![0][i]; W[j] = w![1][i]; } } return { p, w: W };
}

// ---------- on a canvas
const VS = 'attribute vec2 p;attribute vec4 c;uniform vec4 m;varying vec4 C;void main(){gl_Position=vec4(p*m.xy+m.zw,0,1);C=c;}', FS = 'precision mediump float;varying vec4 C;void main(){gl_FragColor=C;}';
export class CelPainter {
  private pr: WebGLProgram; private b: WebGLBuffer[]; private at: number[]; private m: WebGLUniformLocation; private ix: Uint16Array | null = null;
  constructor(readonly gl: WebGLRenderingContext) {
    const pr = (this.pr = gl.createProgram()!); for (const [k, s] of [[gl.VERTEX_SHADER, VS], [gl.FRAGMENT_SHADER, FS]] as const) { const o = gl.createShader(k)!; gl.shaderSource(o, s); gl.compileShader(o); gl.attachShader(pr, o); }
    gl.linkProgram(pr); this.b = [0, 1, 2].map(() => gl.createBuffer()!); this.at = ['p', 'c'].map((k) => gl.getAttribLocation(pr, k)); this.m = gl.getUniformLocation(pr, 'm')!;
  }
  /** `k` pixels a unit, the figure's origin at (x, y) in pixels. The canvas must keep what is see-through (alpha). */
  draw(l: Layout, o: Order, k: number, x: number, y: number) {
    const gl = this.gl, W = gl.drawingBufferWidth, H = gl.drawingBufferHeight; gl.viewport(0, 0, W, H); gl.useProgram(this.pr); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT); gl.enable(gl.BLEND);
    gl.uniform4f(this.m, (2 * k) / W, (-2 * k) / H, (2 * x) / W - 1, 1 - (2 * y) / H);
    gl.bindBuffer(gl.ARRAY_BUFFER, this.b[0]); gl.bufferData(gl.ARRAY_BUFFER, l.xy, gl.DYNAMIC_DRAW); gl.enableVertexAttribArray(this.at[0]); gl.vertexAttribPointer(this.at[0], 2, gl.FLOAT, false, 0, 0);
    gl.bindBuffer(gl.ARRAY_BUFFER, this.b[1]); gl.bufferData(gl.ARRAY_BUFFER, l.col, gl.DYNAMIC_DRAW); gl.enableVertexAttribArray(this.at[1]); gl.vertexAttribPointer(this.at[1], 4, gl.UNSIGNED_BYTE, true, 0, 0);
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, this.b[2]); if (this.ix !== o.ix) { gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, o.ix, gl.DYNAMIC_DRAW); this.ix = o.ix; }
    for (const r of o.runs) { if (r.how === 'behind') gl.blendFunc(gl.ONE_MINUS_DST_ALPHA, gl.ONE); else gl.blendFunc(r.how === 'within' ? gl.DST_ALPHA : gl.ONE, gl.ONE_MINUS_SRC_ALPHA); gl.drawElements(gl.TRIANGLES, r.n, gl.UNSIGNED_SHORT, r.from * 2); }
  }
}
/** One moment laid and drawn. */
export function show(l: Layout, m: Cel, paint: CelPainter, k: number, x: number, y: number) {
  l.light(); for (const g of m.groups) for (const s of g.shapes) l.light(l.get(s.name), s.ring.p);
  for (const g of m.groups) for (const s of g.shapes) l.lay(l.get(s.name), s.ring.p, 0, s.ring.w, 0, g.ink?.[1] ?? 0);
  const o = l.order(named(m)); paint.draw(l, o, k, x, y); return o;
}
