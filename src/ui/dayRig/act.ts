// Acting, the way the official films are drawn (24 clips timed frame by frame, 2026-12-24): a pose is reached and held, and
// between two poses the change is short: slow for a frame or two, most of the way in the middle third, then it eases in, or
// goes a little past and comes back. Every part starts at its own moment, so nothing arrives together.
// A scene is a list of poses; a channel's value at a time is the sum of its changes, each run through how a change arrives,
// so one may begin before the last has settled and nothing ever jumps. It is a pure function of time and goes round.

/** How a change arrives. drift: slow in, slow out; soft: a long ease in, never past; pop: a little past; snap: well past,
 *  back, still. */
export type Feel = 'drift' | 'soft' | 'pop' | 'snap';
const N = 64, SPAN = 9;
/** A weight on a spring whose wish moves over in a short ramp: its way there, with 1 where it first arrives. */
function made(z: number, ramp: number): Float32Array {
  const h = 0.002, X: number[] = []; let x = 0, v = 0, hit = 0;
  for (let i = 0; i < 60 / h; i++) { const u = Math.min(1, (i * h) / ramp), to = u * u * (3 - 2 * u); v += (to - x - 2 * z * v) * h; x += v * h; X.push(x); if (!hit && x >= (z < 0.8 ? 1 : 0.985)) hit = i; if (hit && i > hit * SPAN + 2) break; }
  return Float32Array.from({ length: N * SPAN + 1 }, (_, i) => X[Math.min(X.length - 1, Math.round((i / N) * hit))]);
}
const WAY: Record<Feel, Float32Array> = { drift: made(1, 5), soft: made(0.92, 1.6), pop: made(0.64, 1.7), snap: made(0.46, 1.7) };
export function arrive(u: number, f: Feel): number {
  if (u <= 0) return 0; const W = WAY[f], x = u * N, i = Math.floor(x);
  return i >= W.length - 1 ? 1 : W[i] + (W[i + 1] - W[i]) * (x - i);
}

export interface Beat<C extends string> {
  /** When it starts, and how long until it is there (seconds). */ at: number; in: number; feel?: Feel;
  /** What it changes; the rest stays as it was. */ to: Partial<Record<C, number>>;
  /** How long after `at` a channel starts, where it is not the usual (`Scene.lag`): who leads this move. */ lag?: Partial<Record<C, number>>;
}
export interface Scene<C extends string> { loop: number; /** An opening before the part that goes round (seconds): its beats come once. */ open?: number; /** Every channel at the start. */ base: Record<C, number>; beats: Beat<C>[]; lag: Partial<Record<C, number>> }

/** All channels at a time, into `out`. */
export function acted<C extends string>(s: Scene<C>, t: number, out = {} as Record<C, number>): Record<C, number> {
  const was = { ...s.base }, open = s.open ?? 0, round = Math.floor((t - open) / s.loop), T = open && t < open ? t : t - round * s.loop; for (const c in s.base) out[c] = s.base[c];
  for (const b of s.beats) for (const c in b.to) {
    const d = b.to[c]! - was[c]; was[c] = b.to[c]!; if (!d) continue;
    const u = (T - b.at - (b.lag?.[c] ?? s.lag[c] ?? 0)) / b.in, f = b.feel ?? 'soft', again = open ? b.at >= open : true;
    // (the opening is over once it goes round; this time round, and what is left of the last)
    out[c] += d * (open && (!again || round < 1) ? (!again && round > 0 ? 1 : arrive(u, f)) : arrive(u, f) + arrive(u + s.loop / b.in, f) - 1);
  }
  return out;
}
/** What does not move but changes, each [from when, what]. */
export const since = <T>(track: [number, T][], t: number): T => { let v = track[track.length - 1][1]; for (const [a, x] of track) if (t >= a) v = x; return v; };
