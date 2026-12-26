// A costume's pieces made light for a phone, for its file (../../rig/suit): a grid is cut down to what is drawn on it, and where it is
// finer than its movement needs, only every second, third or fourth line of it stays. Nothing seen moves by more than `FAR`. Take its film
// before this (./take).
import { laid, lay, see, shows, type Part, type Pic, type Skin } from '../../rig/mesh';
import type { Worn } from './all';

/** Units (a figure is about 300 high): a third of a pixel at the films' size. */
const FAR = 0.2;
/** How much of its opening and two rounds is looked at, a second. */
const LOOKS = 10;
const STEPS = [2, 3, 4];

/** Which squares of a grid have something drawn on them, a pixel and a half a unit, with a unit to spare round it. */
async function drawn({ svg, box: [x, y, w, h] }: Pic, cols: number, rows: number): Promise<Uint8Array> {
  const S = 1.5, W = Math.ceil(w * S), H = Math.ceil(h * S), im = new Image(), c = document.createElement('canvas'); c.width = W; c.height = H;
  im.src = `data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="${x} ${y} ${w} ${h}" preserveAspectRatio="none">${svg}</svg>`)}`; await im.decode();
  const g = c.getContext('2d', { willReadFrequently: true })!; g.drawImage(im, 0, 0); const a = g.getImageData(0, 0, W, H).data, on = new Uint8Array(cols * rows), at = (v: number, all: number, n: number) => Math.max(0, Math.min(n - 1, Math.floor((v / all) * n)));
  for (let j = 0, i = 3; j < H; j++) for (let k = 0; k < W; k++, i += 4) if (a[i]) for (let r = at(j - S, H, rows); r <= at(j + 1 + S, H, rows); r++) for (let q = at(k - S, W, cols); q <= at(k + 1 + S, W, cols); q++) on[r * cols + q] = 1;
  return on;
}
/** The lines of a grid to keep: `n` squares from line `a`, every `step`th. */
interface Lines { a: number; step: number; n: number }

/** The grid's own numbers, `size` a point, at the lines kept. */
function pick<T extends Float32Array | Uint8Array>(v: T, size: number, cols: number, X: Lines, Y: Lines): T {
  const o = new (v.constructor as new (n: number) => T)((X.n + 1) * (Y.n + 1) * size);
  for (let j = 0, i = 0; j <= Y.n; j++) for (let k = 0; k <= X.n; k++, i += size) { const at = ((Y.a + j * Y.step) * (cols + 1) + X.a + k * X.step) * size; for (let s = 0; s < size; s++) o[i + s] = v[at + s]; }
  return o;
}
/** The fewest lines that hold what is drawn from line `a` to `b` of `most`, `far` out at each of `STEPS`: never past the grid, whose picture may go on there. */
function lines([a, b]: number[], far: number[], most: number): Lines {
  for (let q = STEPS.length - 1; q >= 0; q--) { const step = STEPS[q], n = Math.ceil((b - a) / step); if (far[q] <= FAR && b - a > 1 && n * step <= most) return { a: Math.min(a, most - n * step), step, n }; }
  return { a, step: 1, n: b - a };
}

/** Makes every piece's grid (not the sleeves and ribbons, whose way of bending counts on theirs) as small as it can be. */
export async function snug(w: Worn): Promise<{ from: number; to: number }> {
  const { mover, drawing: { parts, rests } } = w, one = new Map<string, Skin[]>(), other = new Set<string>(); let from = 0, to = 0;
  for (const p of parts) if (p.kind === 'skin') one.set(p.pic.svg, [...(one.get(p.pic.svg) ?? []), p]); else if (p.kind === 'strip') { other.add(p.pic.svg); if (p.other) other.add(p.other.svg); }
  const sets = [...one].filter(([svg, L]) => !other.has(svg) && L.every((p) => p.cols === L[0].cols && p.rows === L[0].rows && p.pic.box.every((v, i) => v === L[0].pic.box[i]))).map(([, L]) => L);
  const on = await Promise.all(sets.map(([p]) => drawn(p.pic, p.cols, p.rows)));
  // (how far each grid would be out, leaving out lines: the worst place of a line left out from the straight way between the two that stay)
  const cut = sets.map(([{ cols, rows }], i) => { let a = cols, b = -1, c = rows, d = -1; on[i].forEach((v, q) => { if (!v) return; const x = q % cols, y = (q / cols) | 0; a = Math.min(a, x); b = Math.max(b, x); c = Math.min(c, y); d = Math.max(d, y); }); return b < 0 ? { x: [0, cols], y: [0, rows] } : { x: [a, b + 1], y: [c, d + 1] }; });
  const out = sets.map(() => ({ x: STEPS.map(() => 0), y: STEPS.map(() => 0) })), place = new Map<Part, ReturnType<typeof laid>>(sets.flat().map((p) => [p, laid(p)])); let seen: ReturnType<typeof see> | undefined;
  for (let t = 0, end = mover.open + mover.loop * 2; t < end; t += 1 / 60) {
    const moved = mover.to(t); if (Math.round(t * 60) % (60 / LOOKS)) continue; seen = see(moved, rests, 1, 0, seen); const M = seen;
    sets.forEach((L, i) => L.forEach((p) => {
      if (!shows(p, M.p)) return; const P = place.get(p)!; lay(p, M, P); const { xy } = P, m = p.cols + 1, { x: [x0, x1], y: [y0, y1] } = cut[i], lit = (r: number, c: number) => [0, 1, 2, 3].some((q) => { const a = r - (q >> 1), b = c - (q & 1); return a >= 0 && b >= 0 && a < p.rows && b < p.cols && on[i][a * p.cols + b]; });
      const off = (a: number, b: number, c: number, u: number) => Math.hypot(xy[c * 2] - xy[a * 2] - (xy[b * 2] - xy[a * 2]) * u, xy[c * 2 + 1] - xy[a * 2 + 1] - (xy[b * 2 + 1] - xy[a * 2 + 1]) * u);
      for (let r = y0; r <= y1; r++) for (let c = x0; c <= x1; c++) {
        if (!lit(r, c)) continue;
        STEPS.forEach((s, q) => { const u = (c - x0) % s, v = (r - y0) % s; if (u && c - u + s <= p.cols) out[i].x[q] = Math.max(out[i].x[q], off(r * m + c - u, r * m + c - u + s, r * m + c, u / s)); if (v && r - v + s <= p.rows) out[i].y[q] = Math.max(out[i].y[q], off((r - v) * m + c, (r - v + s) * m + c, r * m + c, v / s)); });
      }
    }));
  }
  sets.forEach((L, i) => {
    const { cols, rows, pic: { svg, box: [x, y, w, h] } } = L[0], X = lines(cut[i].x, out[i].x, cols), Y = lines(cut[i].y, out[i].y, rows), dx = w / cols, dy = h / rows, pic: Pic = { svg, box: [x + X.a * dx, y + Y.a * dy, X.n * X.step * dx, Y.n * Y.step * dy] };
    const of = <T extends Float32Array | Uint8Array>(v: T) => pick(v, 3, cols, X, Y);
    for (const p of L) { from += (cols + 1) * (rows + 1); to += (X.n + 1) * (Y.n + 1); Object.assign(p, { pic, cols: X.n, rows: Y.n, rest: of(p.rest), bone: of(p.bone), share: of(p.share), morph: p.morph?.map((q) => ({ by: q.by, d: of(q.d) })), keys: p.keys && { ...p.keys, rest: p.keys.rest.map(of) } }); }
  });
  return { from, to };
}
