// Makes the small file of a film of bones (track.ts reads it): every bone as it lies on the one it hangs from, so a joint that only
// bends is one number and a bone that never moves on another is none. Runs on our side only, never on a phone.
import type { Line, TrackHead } from './track';

/** One moment: every bone (three ways, row after row, and its joint), and what else belongs to it. */
export interface Row { P: Record<string, ArrayLike<number>>; more: Record<string, number> }
export interface How {
  /** What each bone hangs from (not named: from nothing). */ on: Record<string, string>;
  /** How many steps to one unit, to a whole turn's radian, to its own size, are kept of a bone; and of each other number. */ fine?: (bone: string) => [number, number, number]; more?: (name: string) => number;
}
const FINE: [number, number, number] = [16, 1024, 256];
/** The turn from one set of ways to another, as a way to turn about times how far; the nearest to the one before (a wheel that rolls on goes on counting). */
function turn(m: number[], last: number[]): number[] {
  const w = [m[7] - m[5], m[2] - m[6], m[3] - m[1]].map((q) => q / 2), s = Math.hypot(...w), c = (m[0] + m[4] + m[8] - 1) / 2, a = Math.atan2(s, c), was = Math.hypot(...last); let ax: number[];
  if (s > 1e-6) ax = w.map((q) => q / s);
  else if (c > 0) { if (was < 3) return [0, 0, 0]; const k = (2 * Math.PI * Math.round(was / (2 * Math.PI))) / was; return last.map((q) => q * k); }
  else { const d = [m[0], m[4], m[8]].map((q) => (q + 1) / 2), j = d.indexOf(Math.max(...d)), r = Math.sqrt(d[j]); ax = [0, 1, 2].map((k) => (k === j ? r : (m[k * 3 + j] + m[j * 3 + k]) / 4 / r)); }
  let best = [0, 0, 0], far = Infinity; for (let k = -6; k <= 6; k++) { const v = ax.map((q) => q * (a + 2 * Math.PI * k)), d = Math.hypot(...v.map((q, i) => q - last[i])); if (d < far) { far = d; best = v; } } return best;
}
/** `rows`: one moment after another, the last one the same as the first (it goes round). */
export function packTrack(rows: Row[], fps: number, how: How): { file: ArrayBuffer; sizes: [string, number][] } {
  const names: string[] = [], put = (n: string) => { if (names.includes(n)) return; const p = how.on[n]; if (p) put(p); names.push(n); }; Object.keys(rows[0].P).forEach(put);
  const out: number[] = [], sizes: [string, number][] = [];
  const line = (name: string, k: number, v: number[], s: number): Line => {
    const q = v.map((x) => Math.round(x * s)), lo = Math.min(...v), hi = Math.max(...v); if ((hi - lo) * s < 1) return { k, v: +((lo + hi) / 2).toFixed(5) };
    const tries = ([1, 2] as const).map((d) => { let x = 0, w = 0; const b: number[] = []; for (const y of q) { let e = y - x; x = y; if (d === 2) { const z = e; e -= w; w = z; } let u = e < 0 ? -2 * e - 1 : 2 * e; while (u > 127) { b.push((u % 128) | 128); u = Math.floor(u / 128); } b.push(u); } return { d, b, sum: b.reduce((a, c) => a + Math.log2(1 + c), 0) }; }), best = tries[0].sum < tries[1].sum ? tries[0] : tries[1];
    for (const c of best.b) out.push(c); sizes.push([name, Math.round(best.sum / 8)]); return { k, s, d: best.d };
  };
  const plain = rows.map((r) => Object.fromEntries(names.map((n) => { const m = r.P[n], size = [0, 1, 2].map((c) => Math.hypot(m[c], m[c + 3], m[c + 6]) || 1e-6); return [n, { q: Array.from({ length: 9 }, (_, i) => m[i] / size[i % 3]), p: [m[9], m[10], m[11]], size }]; })));
  const bones = names.map((n) => {
    const on = how.on[n], [sp, sr, ss] = how.fine?.(n) ?? FINE, C: number[][] = Array.from({ length: 9 }, () => []); let last = [0, 0, 0];
    for (const r of plain) {
      const b = r[n], a = on ? r[on] : undefined, into = (v: number[]) => (a ? [0, 1, 2].map((c) => a.q[c] * v[0] + a.q[c + 3] * v[1] + a.q[c + 6] * v[2]) : v), p = into(a ? b.p.map((q, i) => q - a.p[i]) : b.p), ways = [0, 1, 2].map((c) => into([b.q[c], b.q[c + 3], b.q[c + 6]])); last = turn([0, 1, 2].flatMap((g) => ways.map((w) => w[g])), last);
      [...p, ...last, ...b.size].forEach((x, i) => C[i].push(x));
    }
    const still = [0, 0, 0, 0, 0, 0, 1, 1, 1]; return { name: n, on: on ? names.indexOf(on) : -1, lines: C.map((v, k) => line(`${n}.${k}`, k, v, k < 3 ? sp : k < 6 ? sr : ss)).filter((l) => l.s || Math.abs(l.v! - still[l.k]) > 1e-4) };
  });
  const more = Object.keys(rows[0].more).map((name) => ({ name, line: line(name, 0, rows.map((r) => r.more[name]), how.more?.(name) ?? 64) }));
  const head: TrackHead = { v: 1, fps, n: rows.length, bones, more }, text = new TextEncoder().encode(JSON.stringify(head)), file = new ArrayBuffer(4 + text.length + out.length), u = new Uint8Array(file); new DataView(file).setUint32(0, text.length, true); u.set(text, 4); u.set(out, 4 + text.length);
  return { file, sizes: sizes.sort((a, b) => b[1] - a[1]) };
}
