// A costume's whole scene taken down once as a film (../../rig/film), for its file (../../rig/suit): its opening, its first moments
// eased into the settled round, then that round once, so nothing is kept twice.
import { keep, sample, weigh, type Film, type Rows } from '../../rig/film';
import { laid, lay, see, shows, type Part } from '../../rig/mesh';
import type { Worn } from './all';

/** How long the cloth takes from how the opening left it to how it goes round, seconds. */
const EASE = 1.2;
/** How far a point may be from where it is, in units, before one more moment is kept; and how much of its way in a tick, when it is fast. */
const FAR = 3, FAST = 0.4;
/** The longest from one moment to the next, in ticks. */
const LONG = 8;

/** A thing that moves: where its numbers are in a row, and the parts that ride on it. */
interface Thing { o: number; n: number; mine: number[] }

export function filmOf(w: Worn): Film {
  const { mover, drawing: { parts, rests }, c: { film: { at: [cx, cy] = [16, 27], high = 480 } = {} } } = w, { open, loop } = mover, L = Math.round(loop * 60), fps = L / loop, O = Math.ceil(open * fps), b = O ? Math.round(EASE * fps) : 0, n = O + b + L;
  // (a part far outside the picture, further than the tallest phone sees, does not show)
  const place = parts.map(laid), on: boolean[][] = []; let seen: ReturnType<typeof see> | undefined;
  const R = sample((t) => (seen = see(mover.to(t), rests, 1, 0, seen)), O ? 0 : loop, O + L * (O ? 2 : 1), fps, (S) => on.push(parts.map((p, i) => {
    if (!shows(p, S.p)) return false; const { xy } = (lay(p, S, place[i]), place[i]); let l = 1e9, r = -1e9, t = 1e9, d = -1e9; for (let j = 0; j < xy.length; j += 2) { l = Math.min(l, xy[j]); r = Math.max(r, xy[j]); t = Math.min(t, xy[j + 1]); d = Math.max(d, xy[j + 1]); }
    return r > cx - high * 0.7 && l < cx + high * 0.7 && d > cy - high * 1.25 && t < cy + high * 1.25;
  })));
  const from = (i: number) => (O && i >= O + b && i < O + L ? i + L : i), shown = (part: number, i: number) => on[from(i)][part], back = O ? O + b : 0;
  const rows = Array.from({ length: n }, (_, i) => { const k = (i - O) / b, m = k * k * (3 - 2 * k), late = R.rows[i + L]; return !(k > 0 && k < 1) ? R.rows[from(i)].slice() : R.rows[i].map((v, j) => v + (late[j] - v) * m); });
  const spans = parts.map((_, j) => { const o: number[] = []; for (let i = 0, was = false; i <= n; i++) { const is = i < n && shown(j, i); if (is !== was) o.push(i); was = is; } return o; });
  const jump: number[] = [], flat = rows[0].length - R.params.length + R.params.indexOf('flat'); if (R.params.includes('flat')) rows.forEach((r, i) => { const v = Math.round(r[flat]); if (jump[jump.length - 1] !== v) jump.push(i, v); });
  const rides = (f: (p: Part) => boolean) => parts.flatMap((p, i) => (p.kind === 'form' || f(p) ? [i] : [])), middles = about(parts, R.bones); let o = R.bones * 8;
  const things: Thing[] = [...Array.from({ length: R.bones }, (_, k) => ({ o: k * 8, n: 8, mine: rides((p) => p.kind === 'skin' && p.bone.some((q, j) => q === k && p.share[j] > 0)) })), ...R.lines.map(([k, m]) => { o += m * 2; return { o: o - m * 2, n: m * 2, mine: rides((p) => p.kind === 'strip' && p.line === k) }; })];
  still(rows, things, shown); const at = moments(rows, back, things, middles, shown);
  return keep({ ...R, rows }, at, { fps, back, jumps: { ...(jump.length ? { flat: jump } : {}), ...leaps({ ...R, rows }, parts, at, back, shown) }, about: middles }, spans);
}
/** The params that leap somewhere (a drawing gone at once and another there, a shape changed on a blink) where the way between two moments
 *  would show it half gone for a picture or two: they are kept tick by tick. */
function leaps({ params, rows }: Rows, parts: Part[], at: number[], back: number, on: (part: number, i: number) => boolean) {
  const first = rows[0].length - params.length, end = rows.length, m = at.length, r = at.indexOf(back), w = [0, 0, 0, 0], o: Record<string, number[]> = {};
  // (how far a whole step of it carries a point, in units; how solid a part is counts 20, so it is never 15 hundredths off)
  const far = new Map<string, [number, number][]>(), ask = (k: string, i: number, u: number) => far.set(k, [...(far.get(k) ?? []), [i, u]]), most = (a: ArrayLike<number>, b?: ArrayLike<number>) => { let v = 0; for (let j = 0; j < a.length; j++) v = Math.max(v, Math.abs(a[j] - (b ? b[j] : 0))); return v; };
  parts.forEach((p, i) => {
    if (p.fade) ask(p.fade, i, 20); if (p.kind === 'form') return; for (const q of p.morph ?? []) ask(q.by, i, most(q.d));
    if (p.kind === 'skin' && p.keys) { const { by, at: t, rest } = p.keys; ask(by, i, Math.max(...rest.map((q, k) => (k ? most(q, rest[k - 1]) / Math.abs(t[k] - t[k - 1]) : 0)))); }
  });
  const of = (k: number) => (k < 0 ? (r ? 0 : m - 1) : k < m ? k : k - m + r), gap = (k: number) => (at[k + 1] ?? end) - at[k];
  for (const [name, asked] of far) {
    const c = first + params.indexOf(name); if (c < first || name === 'flat') continue; const off = new Float32Array(end);
    for (let i = 0; i < m; i++) { const z = of(i - 1), y = of(i + 1), e = of(i + 2); for (let t = 1; t < gap(i); t++) { weigh(t, gap(i), i || !r ? gap(z) : 0, gap(y), w); off[at[i] + t] = Math.abs(rows[at[z]][c] * w[0] + rows[at[i]][c] * w[1] + rows[at[y]][c] * w[2] + rows[at[e]][c] * w[3] - rows[at[i] + t][c]); } }
    if (!asked.some(([i, u]) => off.some((v, t) => v * u > FAR && on(i, t)))) continue;
    const L: number[] = []; for (let t = 0; t < end; t++) { const v = Math.round(rows[t][c] * 128) / 128; if (L[L.length - 1] !== v) L.push(t, v); } o[name] = L;
  }
  return o;
}
/** What nobody sees waits where it was last seen, or where it is seen next: out of sight it may be a thousand away, and the way between
 *  two moments would carry it across the picture. `on`: whether a part shows at a tick. */
function still(rows: Rows['rows'], things: Thing[], on: (part: number, i: number) => boolean) {
  for (const { o, n, mine } of things) {
    const seen = rows.flatMap((_, i) => (mine.some((k) => on(k, i)) ? [i] : [])); if (seen.length === rows.length) continue; if (!seen.length) { for (const r of rows) r.fill(0, o, o + n); continue; }
    const kept = seen.map((i) => rows[i].slice(o, o + n)); let s = 0;
    rows.forEach((r, i) => {
      while (s + 1 < seen.length && Math.abs(seen[s + 1] - i) < Math.abs(seen[s] - i)) s++; const far = Math.abs(seen[s] - i); if (!far) return;
      // (right before and after it is seen it moves on as it does, unless it leaps)
      if (far > 4 || r.slice(o, o + n).some((v, j) => Math.abs(v - kept[s][j]) > 40 * far)) r.set(kept[s], o);
    });
  }
}
/** The ticks to keep: far apart while he holds still, closer and closer (down to every one) where something that shows would be too far
 *  from its place without it. */
function moments(rows: Rows['rows'], back: number, things: Thing[], middles: number[][], on: (part: number, i: number) => boolean) {
  const end = rows.length, w = [0, 0, 0, 0], at: number[] = []; for (let i = 0; i < end; i = i < back ? Math.min(back, i + LONG) : i + LONG) at.push(i);
  const all = things.filter((q) => q.mine.length).map((q) => { const m = middles[q.o >> 3]; return { ...q, m, r: q.n === 8 && m ? 1 / (32 * m[3]) : 0, seen: rows.map((_, i) => q.mine.some((k) => on(k, i))) }; }), n = (i: number) => (i < end ? i : i - end + back);
  // (whether something is too far off at tick `t` between the moments `a` and `c`)
  const bad = (z: number, a: number, c: number, e: number, t: number) => {
    weigh(t - a, c - a, a - z, e - c, w); const A = rows[z], B = rows[a], C = rows[n(c)], E = rows[n(e)], r = rows[t], q = rows[t - 1]; let j = 0;
    const off = (k: number) => A[k] * w[0] + B[k] * w[1] + C[k] * w[2] + E[k] * w[3] - r[k], went = (k: number) => r[k] - q[k];
    return all.some(({ o, n: long, m, r: far, seen }) => {
      if (!seen[t]) return false; if (!far) { for (j = o; j < o + long; j++) if (Math.abs(off(j)) > Math.max(FAR, Math.abs(went(j)) * FAST)) return true; return false; }
      const size = (f: (k: number) => number, k: number) => Math.abs(f(k) * m[0] + f(k + 1) * m[1] + f(k + 2) * m[2] + f(k + 3)) + Math.hypot(f(k), f(k + 1), f(k + 2)) * far;
      return size(off, o) > Math.max(FAR, size(went, o) * FAST) || size(off, o + 4) > Math.max(FAR, size(went, o + 4) * FAST);
    });
  };
  for (let i = 0; i < at.length; i++) {
    const a = at[i], c = at[i + 1] ?? end, z = i ? at[i - 1] : a, e = at[i + 2] ?? end + (at[at.indexOf(back) + i + 2 - at.length] - back);
    for (let t = a + 1; t < c; t++) if (bad(z, a, c, e, t)) { at.splice(i + 1, 0, (a + c) >> 1); i = Math.max(-1, i - 3); break; }
  }
  return at;
}
/** The middle of what each bone carries, and how fine its turn is kept: a sixteenth of a unit at its furthest point (an eighth of a pixel on a phone). */
function about(parts: Part[], bones: number) {
  const at: number[][][] = Array.from({ length: bones }, () => []);
  for (const p of parts) if (p.kind === 'skin') p.bone.forEach((b, j) => { if (p.share[j] > 0.02) { const i = Math.floor(j / 3) * 3; for (const r of [p.rest, ...(p.keys?.rest ?? [])]) at[b].push([r[i], r[i + 1], r[i + 2]]); } });
  return at.map((L) => {
    if (!L.length) return [0, 0, 0, 1 / 4096]; const c = [0, 1, 2].map((k) => { const v = L.map((q) => q[k]); return Math.round((Math.min(...v) + Math.max(...v)) / 2); });
    return [...c, 1 / Math.ceil(Math.max(1, ...L.map((q) => Math.hypot(q[0] - c[0], q[1] - c[1], q[2] - c[2]))) * 16)];
  });
}
