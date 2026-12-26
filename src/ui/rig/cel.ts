// A figure as flat coloured shapes (docs/costume-body.md, "The bold look"): nothing but outlines that move. A shape is one closed
// line of points; from that line alone come its shade, its light, its line and the shade it throws, as rings of triangles with
// their own colours. No picture is loaded and nothing is cut out: one list of points and three ways of laying colour on the canvas.
//   Cel     one moment as it is drawn: shape after shape, from behind to in front
//   Layout  the triangles of a set of shapes; `lay` moves them to where the points are now
//   CelPainter  puts them on a canvas in four strokes of the brush, however many shapes there are
// He is ONE body: a shape's own line is only seen where it lies on another part of him, one line goes round all of him, and where
// two parts grow into one another (`Ring.w` 0) there is no line, no shade and no light between them.
// The bones it all hangs on come out of a small file (track.ts); everything here is done anew for every moment, so it is written to
// be quick: no shape is laid that cannot be seen, and nothing is worked out twice.

/** `c` itself, `sh` its shade, `hi` its lit edge, `edge` its line on another part, `back` the light that comes back into its shade. */
export interface Tone { c: string; sh: string; hi: string; edge: string; back?: string }
export interface Style {
  tone: Tone;
  /** Its own line on what is under it (0: none). */ line?: number;
  /** How far its shade reaches in, seen from the right and below; its lit edge on the other side. */ shade?: [number, number]; rim?: number; /** One colour, no shade. */ flat?: boolean;
  /** The shade it throws on what is under it: how far aside and below, how dark. */ cast?: [number, number]; dark?: number;
  /** No part of the figure's outline. */ inner?: boolean; /** It comes and goes, now here, now there (dust, a drop): never drawn on its way from the one place to the other. */ brief?: boolean;
  /** Light above, dark below, softly (0..1); the parts it shares that light with (an arm, its hand and its fingers are lit as one). */ soft?: number; lit?: string; /** How much of it covers (0..1). */ op?: number;
}
/** A closed line: its points `x, y, x, y ...`, down one side and back up the other (point i lies across from the i-th from the end).
 *  `w`: how much of an edge it has at each point: 0 where it grows out of another part.
 *  `dim`: how far it lies in the shade of what is before it (0..1): the far leg and the far arm, so two never read as one. */
export interface Ring { p: Float64Array; w?: Float64Array; dim?: number }
/** Nothing, as a ring of so many points: what cannot be seen now is not worked out. */
export const none = (n: number): Ring => { let r = NONE.get(n); if (!r) { r = { p: new Float64Array(n * 2) }; NONE.set(n, r); } return r; };
const NONE = new Map<number, Ring>();
export interface Drawn { name: string; ring: Ring; style: Style }
/** What is drawn together, `ink` one line round all of it (its colour, its width). `body`: the figure; `behind` and `front` of it: plain things. */
export interface Group { kind: 'behind' | 'body' | 'front'; ink?: [string, number]; shapes: Drawn[] }

export class Cel {
  groups: Group[] = [];
  group(kind: Group['kind'], ink?: [string, number]) { this.groups.push({ kind, ink, shapes: [] }); return this; }
  add(name: string, ring: Ring, style: Style) { this.groups[this.groups.length - 1].shapes.push({ name, ring, style }); return this; }
}

const rgb = (c: string) => [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16)), pack = (r: number, g: number, b: number, a: number) => (((a * 255 + 0.5) << 24) | ((b * a + 0.5) << 16) | ((g * a + 0.5) << 8) | (r * a + 0.5)) >>> 0, packed = (c: string, a = 1) => { const [r, g, b] = rgb(c); return pack(r, g, b, a); };
const DARK = rgb('#2B1230'), darker = (a: number[], b: number[], k: number) => a.map((x, i) => x + (b[i] - x) * k);
/** A colour that covers less. */
const less = (c: number, k: number) => ((((c >>> 24) * k + 0.5) << 24) | ((((c >>> 16) & 255) * k + 0.5) << 16) | ((((c >>> 8) & 255) * k + 0.5) << 8) | ((c & 255) * k + 0.5)) >>> 0;
const LIGHT = rgb('#FFF6DC'), CAST = '#2A0F2E';
interface Tris { at: number; ix: Uint16Array }
/** A shape as it is kept: how many points, where the corners of its triangles are, its colours ready. */
export interface Kept { name: string; n: number; group: number; style: Style; body: Tris; /** All that it covers, whatever its colours. */ mask: Uint16Array; edge?: Tris; ink?: Tris; cast?: Tris; /** What its light is laid over. */ box: Float64Array; c: number[]; sh: number[]; hi: number[]; back: number[]; col: Record<'edge' | 'c' | 'cast' | 'ink', number>; /** Its first corner and the one after its last. */ from: number; to: number; /** There is something of it now. */ seen: boolean; /** Not drawn: there is nothing of it now, or there was nothing the moment before (or it was somewhere else: a new puff of dust), so there is no way it could come. */ gone: boolean; x: number; y: number }
/** One stretch of triangles and how it is laid: over what is there, only within it, or behind it. */
export type Stroke = 'over' | 'within' | 'behind';
export interface Order { ix: Uint16Array; /** How many there are to draw. */ n: number; runs: { from: number; n: number; how: Stroke }[]; /** How often it changed. */ turn: number }

export class Layout {
  kept: Kept[] = []; /** The corners and their colours. */ xy: Float32Array; col: Uint32Array; verts = 0; private by = new Map<string, Kept>(); private boxes = new Map<string, Float64Array>(); private N = new Float64Array(512); private S = new Float64Array(256); private T = new Float64Array(256);
  private now: Kept[] = []; private was: Kept[] = []; readonly order: Order;
  /** `half`: half a pixel, in units: how soft every edge is. */
  constructor(moments: Iterable<Cel>, readonly half: number) {
    let most = 0; const some = (n: number, rings: number, filled: boolean): Tris => {
      const at = this.verts, out: number[] = []; this.verts += rings * n;
      for (let r = 0; r < rings - 1; r++) for (let i = 0; i < n; i++) { const a = at + r * n + i, b = at + r * n + ((i + 1) % n); out.push(a, b, a + n, b, b + n, a + n); }
      if (filled) fill(out, at + (rings - 1) * n, n); return { at, ix: Uint16Array.from(out) };
    }, fill = (out: number[], f: number, n: number) => { for (let i = 0; i < n / 2 - 1; i++) out.push(f + i, f + i + 1, f + n - 1 - i, f + i + 1, f + n - 2 - i, f + n - 1 - i); };
    for (const m of moments) m.groups.forEach((g, gi) => g.shapes.forEach((s) => {
      const n = s.ring.p.length / 2, was = this.by.get(s.name); if (was) { if (was.n !== n || was.group !== gi) throw new Error(`${s.name}: ${n} points in group ${gi}, was ${was.n} in ${was.group}`); return; }
      if (n % 2 || n > 256) throw new Error(`${s.name}: ${n} points, not two sides`);
      const o = s.style, t = o.tone, op = o.op ?? 1, on = g.kind === 'body', from = this.verts, body = some(n, o.flat ? 2 : 4, true), mask = on && !o.inner ? Array.from(body.ix.subarray(0, 6 * n)) : []; if (mask.length) fill(mask, body.at + n, n);
      const k: Kept = { name: s.name, n, group: gi, style: o, body, mask: Uint16Array.from(mask), edge: o.line && on ? some(n, 3, false) : undefined, ink: g.ink && !o.inner ? some(n, 2, true) : undefined, cast: o.cast && on ? some(n, 2, true) : undefined, c: rgb(t.c), sh: rgb(t.sh), hi: rgb(t.hi), back: rgb(t.back ?? t.sh), box: (o.lit && this.boxes.get(o.lit)) || new Float64Array(4), from, to: 0, seen: true, gone: false, x: s.ring.p[0], y: s.ring.p[1],
        col: { edge: packed(t.edge), c: packed(t.c, op), cast: packed(CAST, o.dark ?? 0.3), ink: g.ink ? packed(g.ink[0]) : 0 } };
      k.to = this.verts; this.kept.push(k); this.by.set(s.name, k); if (o.lit) this.boxes.set(o.lit, k.box); for (const q of [k.body, k.edge, k.ink, k.cast]) most += q?.ix.length ?? 0; most += mask.length;
    }));
    if (this.verts > 65535) throw new Error(`${this.verts} points`);
    this.xy = new Float32Array(this.verts * 2); this.col = new Uint32Array(this.verts); this.order = { ix: new Uint16Array(most), n: 0, runs: [], turn: 0 };
  }
  get size(): Sizes { return { xy: this.xy.length * 2, col: this.col.byteLength, ix: this.order.ix.byteLength }; }
  get(name: string) { return this.by.get(name)!; }
  /** A moment: every corner of every shape to where it is now, and the shapes in their order. */
  set(m: Cel): Order {
    const now = this.now; let c = 0, same = true; now.length = 0;
    for (const q of this.kept) { q.box[0] = q.box[1] = Infinity; q.box[2] = q.box[3] = -Infinity; }
    for (const g of m.groups) for (const s of g.shapes) { const k = this.by.get(s.name)!; now.push(k); if (this.was[c++] !== k) same = false; if (!k.style.flat) this.reach(k.box, s.ring.p); }
    c = 0; for (const g of m.groups) for (const s of g.shapes) { const k = now[c++], was = k.gone, p = s.ring.p, seen = k.seen && (!k.style.brief || Math.abs(p[0] - k.x) + Math.abs(p[1] - k.y) < 40); k.x = p[0]; k.y = p[1]; this.lay(k, s.ring.p, s.ring.w, g.ink ? g.ink[1] : 0, s.ring.dim ?? 0); k.seen = !k.gone; k.gone ||= !seen; if (k.gone !== was) same = false; }
    if (!same || c !== this.was.length) { this.sort(m); this.now = this.was; this.was = now; } return this.order;
  }
  private reach(b: Float64Array, p: Float64Array) { let [x0, y0, x1, y1] = b; for (let i = 0; i < p.length; i += 2) { const x = p[i], y = p[i + 1]; if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; } b[0] = x0; b[1] = y0; b[2] = x1; b[3] = y1; }
  /** The triangles in the order they are laid: only worked out again when what lies before what changes. First all that the figure covers;
   *  within that, shape after shape, each with its line and the shade it throws on those before it; then, behind it all, the line round
   *  him and what lies behind him from near to far; then what is before him. So a figure is four strokes, not one for every line. */
  private sort(m: Cel) {
    const o = this.order, ix = o.ix, runs = (o.runs = [] as Order['runs']); let n = 0, c = 0; const K = m.groups.map((g) => g.shapes.map(() => this.now[c++]).filter((k) => !k.gone));
    const put = (a: Uint16Array | undefined, how: Stroke) => { if (!a || !a.length) return; const l = runs[runs.length - 1]; if (l && l.how === how) l.n += a.length; else runs.push({ from: n, n: a.length, how }); ix.set(a, n); n += a.length; }, body = m.groups.findIndex((g) => g.kind === 'body');
    if (body >= 0) { for (const k of K[body]) put(k.mask, 'over'); for (const k of K[body]) { put(k.cast?.ix, 'within'); put(k.edge?.ix, 'within'); put(k.body.ix, 'within'); } for (const k of K[body]) put(k.ink?.ix, 'behind'); }
    for (let g = K.length - 1; g >= 0; g--) if (m.groups[g].kind === 'behind') { for (let i = K[g].length - 1; i >= 0; i--) put(K[g][i].body.ix, 'behind'); for (const k of K[g]) put(k.ink?.ix, 'behind'); }
    m.groups.forEach((g, i) => { if (g.kind !== 'front') return; for (const k of K[i]) put(k.ink?.ix, 'over'); for (const k of K[i]) put(k.body.ix, 'over'); });
    o.n = n; o.turn++;
  }
  /** One shape's corners, from its points `p` and edges `w`. `inkW`: the width of the line round its group; `dim`: how far it lies in shade. */
  private lay(k: Kept, p: Float64Array, w: Float64Array | undefined, inkW: number, dim = 0) {
    const n = k.n, xy = this.xy, col = this.col, H = this.half, S = k.style, N = this.N, C = k.col; if (NONE.get(n)?.p === p) { k.gone = true; return; }
    // how thick the whole of it is; what is thinner than a pixel covers less of it, and what is nothing is left out
    let area = 0, round = 0, ax = p[n * 2 - 2], ay = p[n * 2 - 1];
    for (let i = 0; i < n * 2; i += 2) { const bx = p[i], by = p[i + 1], dx = bx - ax, dy = by - ay; area += ax * by - bx * ay; round += Math.sqrt(dx * dx + dy * dy); ax = bx; ay = by; }
    const way = area < 0 ? -1 : 1, thick = (1.25 * Math.abs(area)) / (round || 1), thin = Math.min(1, thick / (1.25 * H)); k.gone = thick < 0.12 * H; if (k.gone) return;
    // which way each point looks (out of the shape); where two points lie in one place, the next ones on both sides tell
    for (let i = 0; i < n; i++) { let a = i ? i - 1 : n - 1, b = i + 1 < n ? i + 1 : 0, dx = 0, dy = 0, l = 0; for (let q = 0; q < 3; q++) { dx = p[b * 2] - p[a * 2]; dy = p[b * 2 + 1] - p[a * 2 + 1]; l = dx * dx + dy * dy; if (l > 1e-5) break; a = a ? a - 1 : n - 1; b = b + 1 < n ? b + 1 : 0; } l = way / Math.sqrt(l || 1); N[i * 2] = dy * l; N[i * 2 + 1] = -dx * l; }
    if (S.flat) {
      const c = thin < 1 ? less(C.c, thin) : C.c, h = Math.min(H, thick * 0.8); let v = k.body.at, u = v + n;
      for (let i = 0; i < n * 2; i += 2, v++, u++) { const x = p[i], y = p[i + 1], a = N[i], b = N[i + 1]; xy[v * 2] = x + a * H; xy[v * 2 + 1] = y + b * H; col[v] = 0; xy[u * 2] = x - a * h; xy[u * 2 + 1] = y - b * h; col[u] = c; }
    } else {
      const sx = S.shade ? S.shade[0] : 4, sy = S.shade ? S.shade[1] : 5, deep = Math.sqrt(sx * sx + sy * sy) || 1, ux = sx / deep, uy = sy / deep, rim = Math.min(S.rim ?? 1.8, thick * 0.6), soft = S.soft ?? 0.5, op = (S.op ?? 1) * thin, x0 = k.box[0], y0 = k.box[1], across = 0.35 * (k.box[2] - x0) + 0.65 * (k.box[3] - y0) || 1, c = dim ? darker(k.c, k.sh, dim * 0.8) : k.c, sh = dim ? darker(k.sh, DARK, dim * 0.3) : k.sh, hi = dim ? darker(k.hi, k.c, dim) : k.hi, back = dim ? darker(k.back, k.sh, dim) : k.back, r = c[0], g = c[1], b = c[2], R = sh[0], G = sh[1], B = sh[2], full = 2.2 * thick;
      // (its shade reaches no farther than two thirds across it: from each point to where the light comes in on the other side)
      const along = this.S, side = this.T; for (let i = 0, j = 0; i < n; i++, j += 2) { side[i] = p[j] * uy - p[j + 1] * ux; along[i] = p[j] * ux + p[j + 1] * uy; }
      const at = k.body.at; let v0 = at, v1 = at + n, v2 = at + 2 * n, v3 = at + 3 * n;
      for (let i = 0, j = 0; i < n; i++, j += 2, v0++, v1++, v2++, v3++) {
        const x = p[j], y = p[j + 1], nx = N[j], ny = N[j + 1], q = w ? w[i] : 1, f = nx * ux + ny * uy, lit = f < 0, m = Math.min(1, (lit ? -f : f) * 2.5) * q; let d = 0;
        if (m > 0) {
          if (lit) d = rim * m;
          else { let far = deep / 0.66; const z = side[i] - (nx * uy - ny * ux) * 0.02, o = along[i] - (nx * ux + ny * uy) * 0.02; for (let a = n - 1, e = 0, was = side[a] > z; e < n; a = e++) { const is = side[e] > z; if (is === was) continue; was = is; const t = o - along[a] - ((along[e] - along[a]) * (z - side[a])) / (side[e] - side[a]); if (t > 1e-4 && t < far) far = t; } d = Math.min(full, far * 0.66) * m; }
        }
        const ix = lit ? x + (ux * 0.6 - nx * 0.5) * d : x - ux * d, iy = lit ? y + (uy * 0.6 - ny * 0.5) * d : y - uy * d, h = d > 0.05 ? H * 1.6 : H;
        // (the light from above lies softly over it, and goes out below; where it runs on into another part its edge has that same light)
        const v = (0.35 * (ix - x0) + 0.65 * (iy - y0)) / across, up = v < 0.45 ? (0.45 - v) * 0.49 * soft : 0, dn = v > 0.45 ? (v - 0.45) * 1.3 * soft : 0, a0 = (r + (LIGHT[0] - r) * up) * (1 - dn) + R * dn, a1 = (g + (LIGHT[1] - g) * up) * (1 - dn) + G * dn, a2 = (b + (LIGHT[2] - b) * up) * (1 - dn) + B * dn, own = pack(a0, a1, a2, op);
        let on = own, rimmed = own; if (q > 0) { const u = q * 1.5 > 1 ? 1 : q * 1.5, t = lit ? hi : sh, z = lit ? hi : back; on = pack(a0 + (t[0] - a0) * u, a1 + (t[1] - a1) * u, a2 + (t[2] - a2) * u, op); rimmed = lit ? on : pack(a0 + (z[0] - a0) * u, a1 + (z[1] - a1) * u, a2 + (z[2] - a2) * u, op); }
        const X = nx * H, Y = ny * H; xy[v0 * 2] = x + X; xy[v0 * 2 + 1] = y + Y; col[v0] = 0; xy[v1 * 2] = x - X; xy[v1 * 2 + 1] = y - Y; col[v1] = rimmed; xy[v2 * 2] = ix - X; xy[v2 * 2 + 1] = iy - Y; col[v2] = on;
        xy[v3 * 2] = ix - X - (lit ? 0.5 * nx : ux * 0.8) * h; xy[v3 * 2 + 1] = iy - Y - (lit ? 0.5 * ny : uy * 0.8) * h; col[v3] = own;
      }
    }
    if (k.edge) { const line = S.line!; let v = k.edge.at, u = v + n, z = u + n; for (let i = 0, j = 0; i < n; i++, j += 2, v++, u++, z++) { const x = p[j], y = p[j + 1], nx = N[j], ny = N[j + 1], e = line * (w ? w[i] : 1), c = e > 0.04 ? C.edge : 0, o = e + H, q = e > 0 ? e - H : -H; xy[v * 2] = x + nx * o; xy[v * 2 + 1] = y + ny * o; col[v] = 0; xy[u * 2] = x + nx * q; xy[u * 2 + 1] = y + ny * q; col[u] = c; xy[z * 2] = x - nx * H * 2; xy[z * 2 + 1] = y - ny * H * 2; col[z] = c; } }
    // (the line round him is a little heavier below; round something tiny it is thinner, round nothing there is none)
    if (k.ink) { const small = Math.min(1, thick / 2.5), W = inkW * small, ink = small < 0.05 ? 0 : C.ink; let v = k.ink.at, u = v + n; for (let j = 0; j < n * 2; j += 2, v++, u++) { const x = p[j], y = p[j + 1], nx = N[j], ny = N[j + 1], e = W * (1 + 0.3 * Math.max(-0.4, ny)); xy[v * 2] = x + nx * (e + H); xy[v * 2 + 1] = y + ny * (e + H); col[v] = 0; xy[u * 2] = x + nx * (e - H); xy[u * 2 + 1] = y + ny * (e - H); col[u] = ink; } }
    if (k.cast) { const cx = S.cast![0], cy = S.cast![1]; let v = k.cast.at, u = v + n; for (let i = 0, j = 0; i < n; i++, j += 2, v++, u++) { const q = w ? w[i] : 1, x = p[j] + cx * q, y = p[j + 1] + cy * q, nx = N[j] * H * 2, ny = N[j + 1] * H * 2; xy[v * 2] = x + nx; xy[v * 2 + 1] = y + ny; col[v] = 0; xy[u * 2] = x - nx; xy[u * 2 + 1] = y - ny; col[u] = C.cast; } }
  }
}

// ---------- the lines things are made of
/** A round thing as it is seen: its middle, its two rows (what a step along its own ways is to the right and down, times its size).
 *  `w`: how much of an edge it has (0..1); `to`: the way it runs on into another part (no edge there; the shorter this way is seen, the less). */
export interface Egg { x: number; y: number; a: [number, number, number, number, number, number]; w?: number; to?: P2 }
export type P2 = [number, number];
export const ball = (x: number, y: number, r: number, w = 1, to?: P2): Egg => ({ x, y, a: [r, 0, 0, 0, r, 0], w, to });
/** How many points big round things get, over what is asked for: enough that no corner shows at the size of a phone's screen. */
const DETAIL = 1.5, BIG = 18;
/** The ways round, for so many points. */
const ROUND = new Map<number, Float64Array>(), around = (n: number) => { let r = ROUND.get(n); if (!r) { r = new Float64Array(n * 2); for (let i = 0; i < n; i++) { const t = ((i + 0.5) / n) * 2 * Math.PI; r[i * 2] = Math.sin(t); r[i * 2 + 1] = -Math.cos(t); } ROUND.set(n, r); } return r; }, FAR = new Float64Array(256), LEN = new Float64Array(256), WHO = new Uint8Array(256);
/** The skin round some eggs, `n` points of it, each where the skin looks its own way: they keep their places however he turns. */
export function hull(count: number, eggs: Egg[]): Ring {
  const n = count < BIG ? count : 2 * Math.round(count * DETAIL * 0.5), way = around(n), p = new Float64Array(n * 2), w = new Float64Array(n);
  for (let j = 0; j < eggs.length; j++) {
    const e = eggs[j], a = e.a, x = e.x, y = e.y, a0 = a[0], a1 = a[1], a2 = a[2], a3 = a[3], a4 = a[4], a5 = a[5], xx = a0 * a0 + a1 * a1 + a2 * a2, yy = a3 * a3 + a4 * a4 + a5 * a5, xy = 2 * (a0 * a3 + a1 * a4 + a2 * a5);
    for (let i = 0; i < n; i++) { const dx = way[i * 2], dy = way[i * 2 + 1], l = Math.sqrt(xx * dx * dx + yy * dy * dy + xy * dx * dy), d = x * dx + y * dy + l; if (!j || d > FAR[i] + 1e-9) { FAR[i] = d; LEN[i] = l; WHO[i] = j; } }
  }
  for (let i = 0; i < n; i++) { const e = eggs[WHO[i]], a = e.a, dx = way[i * 2], dy = way[i * 2 + 1], l = 1 / (LEN[i] || 1e-9), u = (a[0] * dx + a[3] * dy) * l, v = (a[1] * dx + a[4] * dy) * l, q = (a[2] * dx + a[5] * dy) * l, o = e.to ? (dx * e.to[0] + dy * e.to[1] - 0.15) / 0.55 : 0; p[i * 2] = e.x + a[0] * u + a[1] * v + a[2] * q; p[i * 2 + 1] = e.y + a[3] * u + a[4] * v + a[5] * q; w[i] = (e.w ?? 1) * (o > 0 ? (o < 1 ? 1 - o : 0) : 1); }
  return { p, w };
}
/** A smooth curve through its points (each a list of numbers: a place, a width ...). */
export function through<T extends number[]>(p: T[], each = 6): T[] {
  const out: T[] = [], m = p[0].length;
  for (let i = 0; i < p.length - 1; i++) { const a = p[i ? i - 1 : 0], b = p[i], c = p[i + 1], d = p[Math.min(p.length - 1, i + 2)]; for (let j = 0; j < each; j++) { const t = j / each, q = [] as number[] as T; for (let k = 0; k < m; k++) q.push(b[k] + 0.5 * t * (c[k] - a[k] + t * (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k] + t * (3 * (b[k] - c[k]) + d[k] - a[k])))); out.push(q); } }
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
const VS = 'precision highp float;attribute vec2 p,q;attribute vec4 c,d;uniform vec4 m;uniform float u;varying vec4 C;void main(){gl_Position=vec4(mix(p,q,u)*m.xy+m.zw,0,1);C=mix(c,d,u);}', FS = 'precision mediump float;varying vec4 C;void main(){gl_FragColor=C;}';
/** The screen gets places in sixty-fourths of a unit, as short whole numbers: half as much to hand over. */
const STEP = 64;
export const fine = (xy: Float32Array, to = new Int16Array(xy.length)) => { for (let i = 0; i < xy.length; i++) to[i] = xy[i] * STEP; return to; };
/** How large a figure's corners, colours and triangles are together, in bytes: the same at every moment. */
export interface Sizes { xy: number; col: number; ix: number }
/** Draws a figure on a canvas. It only hands over what was laid: nothing is worked out here. */
export class CelPainter {
  private xy: WebGLBuffer[]; private col: WebGLBuffer[]; private at: number[]; private m: WebGLUniformLocation; private u: WebGLUniformLocation; private last = 0; private runs: Order['runs'] = [];
  constructor(readonly gl: WebGLRenderingContext, size: Sizes) {
    const pr = gl.createProgram()!; for (const [k, s] of [[gl.VERTEX_SHADER, VS], [gl.FRAGMENT_SHADER, FS]] as const) { const o = gl.createShader(k)!; gl.shaderSource(o, s); gl.compileShader(o); gl.attachShader(pr, o); }
    gl.linkProgram(pr); gl.useProgram(pr); this.m = gl.getUniformLocation(pr, 'm')!; this.u = gl.getUniformLocation(pr, 'u')!; this.at = ['p', 'q', 'c', 'd'].map((k) => gl.getAttribLocation(pr, k)); gl.enable(gl.BLEND); gl.clearColor(0, 0, 0, 0); for (const a of this.at) gl.enableVertexAttribArray(a);
    const made = (size: number) => { const b = gl.createBuffer()!; gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, size, gl.DYNAMIC_DRAW); return b; }; this.xy = [made(size.xy), made(size.xy)]; this.col = [made(size.col), made(size.col)]; gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, size.ix, gl.DYNAMIC_DRAW);
  }
  /** Takes over a moment that was laid; the one taken before it stays as the other end of the way. `order`: only when it changed. */
  take(xy: Int16Array, col: Uint32Array, order?: Pick<Order, 'ix' | 'n' | 'runs'>) {
    const { gl } = this, i = (this.last = 1 - this.last), set = (b: WebGLBuffer, a: number, n: number, kind: number) => { gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.vertexAttribPointer(this.at[a], n, kind, n === 4, 0, 0); };
    gl.bindBuffer(gl.ARRAY_BUFFER, this.xy[i]); gl.bufferSubData(gl.ARRAY_BUFFER, 0, xy); gl.bindBuffer(gl.ARRAY_BUFFER, this.col[i]); gl.bufferSubData(gl.ARRAY_BUFFER, 0, col);
    set(this.xy[1 - i], 0, 2, gl.SHORT); set(this.xy[i], 1, 2, gl.SHORT); set(this.col[1 - i], 2, 4, gl.UNSIGNED_BYTE); set(this.col[i], 3, 4, gl.UNSIGNED_BYTE);
    if (order) { gl.bufferSubData(gl.ELEMENT_ARRAY_BUFFER, 0, order.ix.subarray(0, order.n)); this.runs = order.runs; }
  }
  /** Draws: `k` pixels a unit, the figure's origin at (x, y) in pixels, `u` of the way from the moment before the last one taken to that one.
   *  The canvas must keep what is see-through (alpha). */
  draw(k: number, x: number, y: number, u = 1) {
    const { gl } = this, W = gl.drawingBufferWidth, H = gl.drawingBufferHeight; gl.viewport(0, 0, W, H); gl.clear(gl.COLOR_BUFFER_BIT); gl.uniform4f(this.m, (2 * k) / W / STEP, (-2 * k) / H / STEP, (2 * x) / W - 1, 1 - (2 * y) / H); gl.uniform1f(this.u, u);
    for (const r of this.runs) { if (r.how === 'behind') gl.blendFunc(gl.ONE_MINUS_DST_ALPHA, gl.ONE); else gl.blendFunc(r.how === 'within' ? gl.DST_ALPHA : gl.ONE, gl.ONE_MINUS_SRC_ALPHA); gl.drawElements(gl.TRIANGLES, r.n, gl.UNSIGNED_SHORT, r.from * 2); }
  }
}
