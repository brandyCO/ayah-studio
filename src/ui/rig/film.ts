// A scene worked out once and kept: every bone, line and param as it is seen (`Seen`), 30 times a second. A phone only reads
// between two of these and lays the points, so the slowest one never solves a skeleton or a tail while it plays.
import type { Params, Seen } from './mesh';

export interface FilmHead {
  fps: number; n: number; /** It goes round: the last moment runs into the first, or into the moment `back` (what comes before that is its opening, seen once). */ loop: boolean; back?: number;
  bones: number; /** Each line's name and joints. */ lines: [string, number][]; params: string[]; /** Params that jump (which face): never read between two. */ steps: string[];
}
/** The channels of a moment in their order (8 a bone, x and y a joint, the params), and the fineness of each: a turn, a place, a param. */
const grains = (h: FilmHead): Float32Array => Float32Array.from([...Array.from({ length: h.bones * 8 }, (_, j) => (j % 4 === 3 ? 1 / 32 : 1 / 4096)), ...h.lines.flatMap(([, n]) => new Array<number>(n * 2).fill(1 / 32)), ...h.params.map(() => 1 / 256)]);
export interface Film { head: FilmHead; /** 16 bits a value, channel after channel, each as the change from the one before (it packs small). */ d: Int16Array }

/** `at`: the scene at a time. From `from`, `n` moments. */
export function record(at: (t: number) => Seen, o: { from: number; n: number; fps: number; loop: boolean; back?: number; steps: string[] }): Film {
  const rows: Float32Array[] = []; let S = at(o.from); const lines = Object.keys(S.lines).map((k): [string, number] => [k, S.lines[k].length / 2]), params = Object.keys(S.p);
  for (let i = 0; i < o.n; i++) { S = at(o.from + i / o.fps); rows.push(Float32Array.from([...S.T, ...lines.flatMap(([k]) => [...S.lines[k]]), ...params.map((k) => S.p[k])])); }
  const head: FilmHead = { fps: o.fps, n: o.n, loop: o.loop, back: o.back, bones: S.T.length / 8, lines, params, steps: o.steps }, g = grains(head), d = new Int16Array(g.length * o.n);
  for (let j = 0, w = 0; j < g.length; j++) { let was = 0; for (const q of rows) { const v = Math.round(q[j] / g[j]); d[w++] = v - was; was = v; } }
  return { head, d };
}

/** Plays one: `to(t)` is the scene at a time, always the same object. */
export class Player {
  private v: Float32Array; private row: Float32Array; private seen: Seen; private step: number[]; private c: number;
  constructor(private f: Film) {
    const h = f.head, g = grains(h), c = (this.c = g.length), p: Params = {}; this.v = new Float32Array(c * h.n); this.row = new Float32Array(c);
    for (let j = 0, r = 0; j < c; j++) { let q = 0; for (let i = 0; i < h.n; i++) { q += f.d[r++]; this.v[i * c + j] = q * g[j]; } }
    const lines: Seen['lines'] = {}; let o = h.bones * 8; for (const [k, n] of h.lines) { lines[k] = this.row.subarray(o, o + n * 2); o += n * 2; }
    this.seen = { T: this.row.subarray(0, h.bones * 8), lines, p }; this.step = h.steps.map((k) => o + h.params.indexOf(k));
  }
  to(t: number): Seen {
    const { n, fps, loop, back = 0, params } = this.f.head, c = this.c, v = this.v, row = this.row, m = n - back, q = t * fps, x = !loop ? Math.max(0, Math.min(n - 1, q)) : back && q < n ? Math.max(0, q) : back + ((((q - back) % m) + m) % m), i = Math.min(n - 1, Math.floor(x)), u = x - i;
    const of = (k: number) => (loop && (!back || k >= n) ? ((k - back + m) % m) + back : Math.max(0, Math.min(n - 1, k))) * c, a = of(i - 1), b = of(i), d = of(i + 1), e = of(i + 2);
    // (a curve through the moments, so a fast swing keeps its round path)
    const u2 = u * u, u3 = u2 * u, A = (2 * u2 - u3 - u) / 2, B = (3 * u3 - 5 * u2 + 2) / 2, D = (4 * u2 - 3 * u3 + u) / 2, E = (u3 - u2) / 2;
    for (let j = 0; j < c; j++) row[j] = v[a + j] * A + v[b + j] * B + v[d + j] * D + v[e + j] * E;
    for (const j of this.step) row[j] = Math.round(v[b + j]);
    const o = c - params.length; for (let j = 0; j < params.length; j++) this.seen.p[params[j]] = row[o + j];
    return this.seen;
  }
}
