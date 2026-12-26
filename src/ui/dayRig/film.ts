// (From the costume branch claude/project-thread-u2dha8 07b43976f, unchanged: the everyday moments are taken down with it.)
// A scene worked out once and kept: every bone, line and param as it is seen (`Seen`), about 30 times a second and 60 where it
// moves too fast for that. A phone only reads between two of these and lays the points, so the slowest one never solves a skeleton
// or a tail while it plays. Time is counted in ticks, 60 to a second.
import type { Params, Seen } from './mesh';

export interface FilmHead {
  /** Ticks a second. */ fps: number; /** From each moment to the next, in ticks; after the last one it goes round, to the tick `back`, where a moment is
   *  (what comes before that is its opening, seen once). */ gaps: number[]; back: number;
  bones: number; /** Each line's name and joints. */ lines: [string, number][]; params: string[];
  /** Params that jump, never read between two: [tick, value, tick, value …]. They have no channel. */ jumps: Record<string, number[]>;
  /** For each bone the middle of what it carries (x, y, z), where its place is kept, and the fineness of its turn: a small thing's
   *  needs fewer steps than a whole body's to be as exact at its edge. */ about: number[][];
  /** The fineness of each param. */ fine: number[];
}
export interface Film {
  head: FilmHead; /** 16 bits a value, channel after channel, each as the change from the one before (it packs small). */ d: Int16Array;
  /** When each part of the drawing shows: from, to, from, to … in ticks (./mesh's `shows`, worked out once). */ on: number[][];
}
/** The fineness of each channel of a moment, in their order: 8 a bone (its turn, its place), x and y a joint, the params. */
const grains = (h: FilmHead): Float32Array => Float32Array.from([...h.about.flatMap(([, , , g]) => [g, g, g, 1 / 32, g, g, g, 1 / 32]), ...h.lines.flatMap(([, n]) => new Array<number>(n * 2).fill(1 / 32)), ...h.fine]);

/** A scene, one row a tick, before it is kept. */
export interface Rows { bones: number; lines: [string, number][]; params: string[]; rows: Float32Array[] }
/** `at`: the scene at a time. From `from`, `n` ticks; `look` sees each. */
export function sample(at: (t: number) => Seen, from: number, n: number, fps: number, look: (S: Seen) => void): Rows {
  const rows: Float32Array[] = []; let S = at(from); const lines = Object.keys(S.lines).map((k): [string, number] => [k, S.lines[k].length / 2]), params = Object.keys(S.p), bones = S.T.length / 8;
  for (let i = 0; i < n; i++) { S = at(from + i / fps); look(S); rows.push(Float32Array.from([...S.T, ...lines.flatMap(([k]) => [...S.lines[k]]), ...params.map((k) => S.p[k])])); }
  return { bones, lines, params, rows };
}
/** `at`: the ticks to keep. */
export function keep({ bones, lines, params, rows: all }: Rows, at: number[], o: Pick<FilmHead, 'fps' | 'back' | 'jumps' | 'about'>, on: number[][]): Film {
  const rows = at.map((i) => all[i]), first = rows[0].length - params.length, kept = params.filter((k) => !o.jumps[k]), from = [...Array.from({ length: first }, (_, j) => j), ...kept.map((k) => first + params.indexOf(k))];
  const most = (j: number) => rows.reduce((a, q, i) => Math.max(a, Math.abs(q[j] - (i ? rows[i - 1][j] : 0))), 0);
  const head: FilmHead = { ...o, gaps: at.map((t, i) => (at[i + 1] ?? all.length) - t), bones, lines, params: kept, fine: from.slice(first).map((j) => Math.max(1 / 256, most(j) / 32000)) }, g = grains(head), d = new Int16Array(g.length * rows.length);
  for (let j = 0, w = 0; j < g.length; j++) {
    const c = j < bones * 8 && j % 4 === 3 ? o.about[j >> 3] : undefined; let was = 0;
    for (const q of rows) {
      const v = Math.round((c ? q[j] + q[j - 3] * c[0] + q[j - 2] * c[1] + q[j - 1] * c[2] : q[from[j]]) / g[j]);
      if (Math.abs(v - was) > 32767) throw new Error(`${j < bones * 8 ? `bone ${j >> 3}` : j < first ? 'a line' : kept[j - first]} jumps too far to keep`); d[w++] = v - was; was = v;
    }
  }
  return { head, d, on };
}

/** What the four moments round a time count for there: `t` is how long after the second, of the `h` ticks to the third; `p` ticks are from
 *  the first to the second, `n` from the third to the fourth. A curve through them, so a fast swing keeps its round path. */
export function weigh(t: number, h: number, p: number, n: number, o: Float32Array | number[]) {
  const u = t / h, u2 = u * u, u3 = u2 * u, a = (u3 - 2 * u2 + u) * h, e = (u3 - u2) * h; o[0] = p ? (-a * h) / (p * (p + h)) : 0; o[3] = (e * h) / (n * (h + n));
  o[1] = 2 * u3 - 3 * u2 + 1 + a * (1 / (p || Infinity) - 1 / h) - (e * n) / (h * (h + n)); o[2] = 1 - o[0] - o[1] - o[3];
}
/** Plays one: `to(t)` is the scene at a time, always the same object. */
export class Player {
  private v: Float32Array; private row: Float32Array; private seen: Seen; private c: number; private jumps: [string, number[]][]; /** The tick of each moment, and the end. */ private at: number[] = [0]; private first: number; private i = 0; private x = 0; private w = [0, 0, 0, 0];
  constructor(private f: Film) {
    const h = f.head, n = h.gaps.length, g = grains(h), c = (this.c = g.length), p: Params = {}, v = (this.v = new Float32Array(c * n)); this.row = new Float32Array(c); this.jumps = Object.entries(h.jumps);
    for (let i = 0; i < n; i++) this.at.push(this.at[i] + h.gaps[i]); this.first = this.at.indexOf(h.back);
    for (let j = 0, r = 0; j < c; j++) { let q = 0; for (let i = 0; i < n; i++) { q += f.d[r++]; v[i * c + j] = q * g[j]; } }
    for (let i = 0; i < n; i++) for (let j = 3; j < h.bones * 8; j += 4) { const [x, y, z] = h.about[j >> 3], o = i * c + j; v[o] -= v[o - 3] * x + v[o - 2] * y + v[o - 1] * z; }
    const lines: Seen['lines'] = {}; let o = h.bones * 8; for (const [k, m] of h.lines) { lines[k] = this.row.subarray(o, o + m * 2); o += m * 2; }
    this.seen = { T: this.row.subarray(0, h.bones * 8), lines, p };
  }
  to(t: number): Seen {
    const { gaps, fps, back, params } = this.f.head, { c, v, row, at, first, w } = this, n = gaps.length, end = at[n], q = t * fps, x = q < end ? Math.max(0, q) : back + ((q - back) % (end - back));
    let i = this.i; if (at[i] > x) i = 0; while (at[i + 1] <= x) i++; this.i = i;
    // (before the opening nothing moves; after the last moment comes the first of the round again)
    const of = (k: number) => (k < 0 ? (first ? 0 : n - 1) : k < n ? k : k - n + first), z = of(i - 1), y = of(i + 1), a = z * c, b = i * c, d = y * c, e = of(i + 2) * c; weigh(x - at[i], gaps[i], i || !first ? gaps[z] : 0, gaps[y], w);
    const [A, B, D, E] = w; for (let j = 0; j < c; j++) row[j] = v[a + j] * A + v[b + j] * B + v[d + j] * D + v[e + j] * E;
    const o = c - params.length, p = this.seen.p; for (let j = 0; j < params.length; j++) p[params[j]] = row[o + j];
    this.x = x + 2e-3; for (const [k, L] of this.jumps) { let m = 0; while (m + 2 < L.length && L[m + 2] <= this.x) m += 2; p[k] = L[m + 1]; }
    return this.seen;
  }
  /** Whether part `i` of the drawing shows at that time. */
  shown(i: number) { const L = this.f.on[i]; let k = 0; while (k < L.length && L[k] <= this.x) k++; return (k & 1) === 1; }
}
