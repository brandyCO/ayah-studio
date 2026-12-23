// One gravity and the body's own physics for every whole-body move (stageMoves.ts, moveLib.ts): owner 2026-12-22,
// "all feel realistic with realistic physics?". Every number is in the figure's box units (200 wide, the ground at 250)
// and seconds.
import type { Want } from './bendy';

export const clamp = (x: number) => Math.max(0, Math.min(1, x));
export const smooth = (x: number) => { const q = clamp(x); return q * q * (3 - 2 * q); };
/** Hands, in arm lengths from each shoulder (screen left / right: x − is left, y − is up), their shape and the arms'
 *  stiffness this moment. */
export function hands(w: Want, h: number[][], open: boolean, arm = 2.4) {
  w.hands = [h[0].slice(), h[1].slice()]; w.open = [open, open]; w.arm = arm;
}


/** Gravity, in box units a second squared (the character is 262 tall): one pull for every leap, hop and drop, so up and
 *  down mirror each other, the top of an arc is slow by itself, and a higher jump takes longer in true proportion
 *  (height ∝ time²). About six times Earth's for the character's size: animation's heavy, snappy pull, the same in every
 *  moment. */
export const G = 9000;
export const speedFor = (h: number) => Math.sqrt(2 * G * Math.max(0, h));
/** How long a fall from `h` units takes (s). */
export const fallTime = (h: number) => Math.sqrt((2 * Math.max(0, h)) / G);
/** Height after `s` s of a throw at `v` units/s up. */
export const fly = (v: number, s: number) => v * s - (G / 2) * s * s;
/** Drawn out along the way it goes by its speed (`v` units/s), round at the top of an arc where it stops. */
export const stretch = (v: number) => 1 + Math.min(0.3, Math.abs(v) * 0.000105);
/** The landing squash, from how fast it hits the ground (`v` units/s). */
export const squashFor = (v: number) => 1 - Math.min(0.38, Math.abs(v) * 0.0002);
/** The robe's hem in flight (its weightlessness is the player's own, from the fall): the air it moves through presses it
 *  in going up and lifts it coming down (`v` units/s, up +), and a spin flings it out (`w` degrees a second). */
export const hemIn = (v: number, w = 0) => Math.max(-0.22, Math.min(0.5, -0.00007 * v + 0.28 * Math.min(1.2, (w / 1400) ** 2)));
/** Small hops on the spot, `h` units high, one every `p` s, the rest of each on the ground with the knees giving:
 *  height and squash `c` s in. */
export function hops(c: number, p: number, h: number) {
  const f = ((c % p) + p) % p, air = 2 * fallTime(h);
  return f < air ? { y: fly(speedFor(h), f), sq: 1 + 0.03 * Math.sin((Math.PI * f) / air) } : { y: 0, sq: 1 - 0.045 * Math.sin((Math.PI * (f - air)) / (p - air)) };
}
/** Moment of inertia about the up axis with the hands `x` arm lengths out from it and the knees drawn in by `kn` (0–1),
 *  the body alone 1. */
export const inertia = (x: number, kn = 0) => 1 - 0.15 * kn + 2.2 * x * x;
/** A spin in the air keeps its angular momentum: its speed is that momentum over the body's moment of inertia `I(t)`
 *  (arms and knees in, small: it whips round; arms out, large: it slows, as a skater's), the arms taking ~70 ms to get
 *  where they are sent. It starts as the feet push off (the `push` s before `t0`) and stops as they land at `t1`, by then
 *  `deg` round (or by `tRef`). Gives how far round at `t` (degrees) and how fast (degrees a second). */
export function spinOf(I: (t: number) => number, t0: number, t1: number, deg: number, push = 0.05, tRef?: number) {
  const N = 240, a = t0 - push, dt = (t1 - a) / N, acc = [0], rate = [0];
  let lag = I(a);
  for (let i = 1; i <= N; i++) {
    const t = a + (i - 0.5) * dt;
    lag += (I(t) - lag) * Math.min(1, dt / 0.07);
    const r = clamp((t - a) / push) / lag;
    rate.push(r); acc.push(acc[i - 1] + r * dt);
  }
  // (`tRef`: `deg` round by then instead of by the landing; it carries on turning after, as a body in the air does)
  const at = (t: number) => { const x = Math.max(0, Math.min(N, (t - a) / dt)), i = Math.min(N - 1, Math.floor(x)); return acc[i] + (acc[i + 1] - acc[i]) * (x - i); };
  const k = deg / (tRef !== undefined ? at(tRef) : acc[N]);
  return (t: number) => {
    if (t <= a) return { yaw: 0, w: 0 };
    if (t >= t1) return { yaw: k * acc[N], w: 0 };
    const x = (t - a) / dt, i = Math.floor(x), f = x - i;
    return { yaw: k * (acc[i] + (acc[i + 1] - acc[i]) * f), w: k * rate[Math.min(N, i + 1)] };
  };
}
const spins = new Map<string, ReturnType<typeof spinOf>>();
export function spinMemo(key: string, make: () => ReturnType<typeof spinOf>) {
  let s = spins.get(key);
  if (!s) { if (spins.size > 24) spins.clear(); s = make(); spins.set(key, s); }
  return s;
}

