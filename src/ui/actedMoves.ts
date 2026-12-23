// Acted moves: character moments built pose to pose to the standard (Claude Doc "Living character moments: the
// standard", approved by the owner 2026-12-23): a three-beat story (he notices, feels, shares it with the user), key
// poses that hold, eyes before the body, one hit with an impact pose, and the user's eyes met at the payoff.
import type { Want } from './bendy';
import { AIR_TOP } from './moveLib';
import { heightAt, sample, when, type Chart, type Key } from './keyMoves';

/** Five in a row, 2.4 s. The 5 bursts above him as he shoots up from under the screen, looking up at it. He slows to
 *  a float, glances at you as if nothing happened, and snaps back to the 5: a double take, hands springing open. He
 *  gathers himself (squashed, fists in, a determined grin), holds that breath, and bursts up: one fist high at the 5,
 *  the other hand open towards you, stretched for four frames, then settles into the payoff. There he hangs, grinning
 *  at you, nods once ("yes!"), laughs, and lets go: he falls away out of the bottom, arms floating up. `k` how far
 *  under its ground it starts (all of it below the screen), `A` the feet's height at the top. */
export const JOY5_MS = 2400;
/** When the acted five lets go of the top and falls (s). */
export const J5_FALL = 1.84;
const J5 = { rise: 0.42, notice: 0.72, pop: 0.79, tuck0: 0.82, tuck: 0.98, burst0: 1.13, burst: 1.19, settle0: 1.23, settle: 1.32, fall: J5_FALL, out: 2.4 };
function joy5Keys(k: number, A: number): Key[] {
  const T = J5;
  return [
    // Notice: shooting up from below, stretched by the speed, the hem pressed in, the arms trailing; eyes up at the 5.
    { t: 0, h: -k, sq: 1.12, flare: -0.16, h0: [-0.2, 0.96], h1: [0.4, 0.84], open: [false, false], look: [0, -2.2], snap: 1.5, arm: 1.6, wob: 1 },
    // Slowing to a float just under the top (a rise slowing by itself), the arms lifting out as they catch up, hands
    // loosening open, as if balancing on the air.
    { t: 0.3, open: [true, true] },
    { t: T.rise, e: 'o2', h: A - 34, sq: 1, flare: 0.08, h0: [-0.58, 0.36], h1: [0.66, 0.26] },
    // The double take, eyes and face only while the body floats: a glance at you, calm ("hm?")…
    { t: 0.43, look: [0, -2.2] },
    { t: 0.47, e: 'o3', look: [0.25, 0.55], face: 'calm' },
    { t: 0.62, look: [0.25, 0.55] },
    // …and back up at the 5, wide-eyed.
    { t: 0.66, e: 'o3', look: [0, -2.6], face: 'wow' },
    { t: T.notice, h: A - 34, sq: 1, h0: [-0.58, 0.36], h1: [0.66, 0.26], dip: 0, tilt: 0 },
    // His body catches up with his eyes: a jolt up, stretched, hands springing up and out.
    { t: T.pop, e: 'o2', h: A - 24, sq: 1.06, dip: -3, h0: [-0.82, -0.04], h1: [0.86, -0.12] },
    // Feel: he gathers himself, squashed, fists in at his chest, leaning away from the side he will punch, a set grin.
    { t: T.tuck0, h: A - 24, sq: 1.06, dip: -3, h0: [-0.82, -0.04], h1: [0.86, -0.12], tilt: 0, bend: 0, flare: 0.08, look: [0, -2.6] },
    { t: T.tuck0 + 0.01, face: 'set', open: [false, false] },
    { t: T.tuck, e: 'io', h: A - 32, sq: 0.86, dip: 4, tilt: -3, bend: -2, flare: -0.1, h0: [-0.22, 0.06], h1: [0.18, 0.14], look: [0, -1.4] },
    // The breath before the hit: held, coiled. His eyes come to you just before he goes.
    { t: T.burst0 - 0.06, look: [0, -1.4], face: 'set' },
    { t: T.burst0 - 0.02, e: 'o3', look: [0, 0], face: 'excited' },
    { t: T.burst0 + 0.005, open: [true, false] },
    { t: T.burst0, h: A - 32, sq: 0.86, dip: 4, tilt: -3, bend: -2, flare: -0.1, h0: [-0.22, 0.06], h1: [0.18, 0.14], hz: [0, 0] },
    // The hit: up into the payoff, fist high at the 5, the other hand open to you, stretched (the impact pose holds).
    { t: T.burst, e: 'o2', h: A, sq: 1.15, dip: -4, tilt: 5, bend: 6, flare: 0.22, h0: [-0.84, -0.22], h1: [0.32, -1.12], hz: [0.45, 0], snap: 2.2, arm: 2.4, wob: 1.6 },
    { t: T.settle0, h: A, sq: 1.15, dip: -4, tilt: 5, bend: 6, h0: [-0.84, -0.22], h1: [0.32, -1.12] },
    // Share: settled into the payoff, hanging at the top, grinning at you.
    { t: T.settle, e: 'io', sq: 1.04, dip: -1, tilt: 3, bend: 4, flare: 0.1, h0: [-0.72, -0.12], h1: [0.27, -1.03], snap: 1.2, arm: 1.6, wob: 1.2 },
    // A nod to you inside the hang ("yes!").
    { t: 1.5, dip: -1 }, { t: 1.6, e: 'io', dip: 3 }, { t: 1.72, e: 'io', dip: -1 },
    // He laughs, and lets go.
    { t: T.fall - 0.07, face: 'laugh' },
    { t: T.fall, h: A, sq: 1.04, tilt: 3, bend: 4, flare: 0.1, h0: [-0.72, -0.12], h1: [0.27, -1.03], hz: [0.45, 0] },
    // Falling away under gravity (slow at first, then out of sight), arms floating up, the hem lifting, upright again.
    { t: T.fall + 0.28, e: 'o2', h0: [-0.64, -0.76], h1: [0.5, -0.92], hz: [0, 0], flare: 0.4, tilt: 0, bend: 0 },
    { t: T.out, e: 'i2', h: -k - 160, sq: 1.1 },
  ];
}
const charts = new Map<string, Chart>();
function joy5Chart(k: number, A: number): Chart {
  const key = `${Math.round(k)}|${Math.round(A)}`;
  let c = charts.get(key);
  if (!c) { c = { keys: joy5Keys(k, A), d: JOY5_MS / 1000 }; charts.set(key, c); if (charts.size > 8) charts.delete(charts.keys().next().value!); }
  return c;
}
/** The move as the player asks for it (stageMoves.ts MOVES row5): `t` s in, placed like the air moves (its ground
 *  AIR_TOP above the top of the flight, so no shadow is ever drawn under it). Version 1 is the mirror. */
export function joy5(t: number, k: number, o: { v?: number; a?: number }): Want {
  const K = k > 1 ? k : 560, A = o.a ?? 150, w = sample(joy5Chart(K, A), t, (o.v ?? 0) % 2 === 1);
  w.ty -= A + AIR_TOP;
  return w;
}
/** What the scene answers with (rowScene.ts), for a flight from `k` under its ground to `A` above it and a screen
 *  bottom `bottom` units under the ground: when the top of the head (`head` units over the feet) comes in and goes out,
 *  the hit, and when the feet fall below a height (the words come in as the head falls clear of them). */
export function joy5Beats(k: number, A: number, bottom: number, head: number) {
  const c = joy5Chart(k, A), h = (t: number) => heightAt(c, t), d = c.d;
  const vis = (t: number) => h(t) + head * 1.12 > -bottom;
  return {
    h,
    in: when(0, d, vis),
    out: when(J5.fall, d, (t) => !vis(t)),
    hit: J5.burst,
    below: (y: number) => when(J5.fall, d, (t) => h(t) < y),
  };
}
