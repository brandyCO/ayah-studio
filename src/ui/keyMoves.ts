// Pose-to-pose acting (the standard for character moments, "Anime craft": each move is a handful of key poses on a
// timing chart with eased frames between them; physics only adds the follow-through). A move is a list of keys; each
// key sets the channels it names at its time, and every channel is eased from the last key that named it. The bendy
// player's springs (bendy.ts) then give the trailing hem, sleeves and the single overshoot after a hit; the keys
// themselves never bounce. While a pose holds he keeps breathing, so a hold never freezes.
import { W0, type Want } from './bendy';

/** How a channel travels into a key: in-out (slow, fast, slow), out (fast then settling: a launch, a rise slowing to
 *  its top), in (slow then fast: a fall under gravity), linear, or a step at the key (a cut, an impact frame). */
export type Ease = 'io' | 'o2' | 'o3' | 'i2' | 'lin' | 'step';
const EASE: Record<Ease, (x: number) => number> = {
  io: (x) => (x < 0.5 ? 4 * x * x * x : 1 - ((2 - 2 * x) ** 3) / 2),
  o2: (x) => 1 - (1 - x) * (1 - x),
  o3: (x) => 1 - (1 - x) ** 3,
  i2: (x) => x * x,
  lin: (x) => x,
  step: (x) => (x < 1 ? 0 : 1),
};

type Num = 'h' | 'lift' | 'sq' | 'bulge' | 'bend' | 'hip' | 'tilt' | 'dip' | 'tx' | 'rot' | 'yaw' | 'sc' | 'flare' | 'snap' | 'arm' | 'wob';
type Vec = 'h0' | 'h1' | 'look' | 'hz';
/** A key pose. `h` is the feet's height (units, up +; the caller turns it into the player's `ty`), `h0` / `h1` the
 *  screen-left and screen-right hands (arm lengths from the shoulder, y − up), `look` where the pupils go (0, 0 = at
 *  the user), `hz` each hand's depth (+ towards the user). `e` eases every channel this key names on its way in. */
export type Key = { t: number; e?: Ease; face?: string; open?: boolean[] } & Partial<Record<Num, number>> & Partial<Record<Vec, number[]>>;

const NUMS: Num[] = ['h', 'lift', 'sq', 'bulge', 'bend', 'hip', 'tilt', 'dip', 'tx', 'rot', 'yaw', 'sc', 'flare', 'snap', 'arm', 'wob'];
const VECS: Vec[] = ['h0', 'h1', 'look', 'hz'];
/** Channels that change sign in the mirrored move (leans, bends, sideways), and those that keep it. */
const FLIP = new Set<Num>(['bend', 'hip', 'tilt', 'tx', 'rot', 'yaw']);

export interface Chart { keys: Key[]; d: number }
/** One channel's value at `t`: eased from the last key that named it to the next one that does. */
function chan<T>(keys: Key[], t: number, get: (k: Key) => T | undefined, mix: (a: T, b: T, q: number) => T, rest: T): T {
  let a: Key | null = null, b: Key | null = null;
  for (const k of keys) {
    if (get(k) === undefined) continue;
    if (k.t <= t) a = k; else { b = k; break; }
  }
  if (!a) return b ? get(b)! : rest;
  if (!b) return get(a)!;
  const q = (t - a.t) / (b.t - a.t);
  return mix(get(a)!, get(b)!, EASE[b.e ?? 'io'](Math.max(0, Math.min(1, q))));
}
const lerp = (a: number, b: number, q: number) => a + (b - a) * q;
const lerpV = (a: number[], b: number[], q: number) => a.map((x, i) => lerp(x, b[i], q));
/** The last key at or before `t` that names a step channel (a face, open hands). */
function last<T>(keys: Key[], t: number, get: (k: Key) => T | undefined): T | undefined {
  let v: T | undefined;
  for (const k of keys) { if (k.t > t) break; const g = get(k); if (g !== undefined) v = g; }
  return v;
}

/** The want at `t` s: every channel from its keys, mirrored when `m` (the other hand leads, leans the other way), with
 *  the breath on top (a 3.2 s cycle, so a held pose is never still). `ty` carries the feet's height `h`. */
export function sample(c: Chart, t: number, m = false, breath = 0.008): Want {
  const w = W0(), K = c.keys;
  const raw = w as unknown as Record<string, unknown>;
  for (const n of NUMS) {
    if (n === 'h') continue;
    const v = chan<number>(K, t, (k) => k[n], lerp, raw[n] as number);
    raw[n] = m && FLIP.has(n) ? -v : v;
  }
  w.ty = chan<number>(K, t, (k) => k.h, lerp, 0);
  let h0 = chan<number[] | null>(K, t, (k) => k.h0, (a, b, q) => lerpV(a!, b!, q), null);
  let h1 = chan<number[] | null>(K, t, (k) => k.h1, (a, b, q) => lerpV(a!, b!, q), null);
  let hz = chan<number[] | null>(K, t, (k) => k.hz, (a, b, q) => lerpV(a!, b!, q), null);
  let open = last(K, t, (k) => k.open) ?? [false, false];
  const look = chan<number[] | null>(K, t, (k) => k.look, (a, b, q) => lerpV(a!, b!, q), null);
  if (m) {
    const flipX = (p: number[] | null) => (p ? [-p[0], p[1]] : null);
    [h0, h1] = [flipX(h1), flipX(h0)];
    hz = hz ? [hz[1], hz[0]] : null;
    open = [open[1], open[0]];
  }
  w.hands = [h0, h1]; w.open = [!!open[0], !!open[1]]; w.hz = hz;
  w.look = look ? [m ? -look[0] : look[0], look[1]] : null;
  w.face = last(K, t, (k) => k.face) ?? '';
  w.sq *= 1 + breath * Math.sin((2 * Math.PI * t) / 3.2);
  return w;
}
/** The feet's height alone at `t` (the scene's timings: when the head crosses an edge, when it falls clear). */
export const heightAt = (c: Chart, t: number) => chan<number>(c.keys, t, (k) => k.h, lerp, 0);
/** The first time in [t0, t1] that `ok(t)` holds, to 1/240 s (or t1). */
export function when(t0: number, t1: number, ok: (t: number) => boolean): number {
  for (let t = t0; t <= t1; t += 1 / 240) if (ok(t)) return t;
  return t1;
}
