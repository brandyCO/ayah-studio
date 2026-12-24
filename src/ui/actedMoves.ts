// Acted moves: character moments built pose to pose to the standard (Claude Doc "Living character moments: the
// standard", approved by the owner 2026-12-23): a three-beat story (he notices, feels, shares it with the user), key
// poses that hold, eyes before the body, one hit with an impact pose, and the user's eyes met at the payoff.
import type { Want } from './bendy';
import { AIR_TOP } from './moveLib';
import { G } from './physics';
import { heightAt, sample, when, type Chart, type Key } from './keyMoves';

/** One honest flight under the app's one gravity (physics.ts G), the timing every acted jump keeps (owner 2026-12-24:
 *  "they spend too much time in air as if they are standing there"; references: a real jump stays up under 1 s even
 *  for top athletes, a hop about half a second; animators never hold a drawing at the top of a jump, it only slows into
 *  the top and the pose keeps changing there). It leaves `k` under its ground already at the speed that takes it to
 *  `A`, reaches the top at `up` and falls out of the bottom (160 more) at `end`. The keys put `h` only at 0, `up` and
 *  `end`: rising eased out ('o2') and falling eased in ('i2') is exactly that parabola. */
export function flightOf(k: number, A: number) {
  const up = Math.sqrt((2 * (k + A)) / G), end = up + Math.sqrt((2 * (A + k + 160)) / G);
  return { up, end };
}

/** Five in a row: one flight. The 5 bursts above him as he shoots up from under the screen, eyes on it, arms trailing;
 *  the arms catch up and spring open as he sees it (wide eyes), then on the way up he gathers himself (squashed, fists
 *  in, a set grin), his eyes come to you, and right at the top he punches: one fist high at the 5, the other hand open
 *  to you, stretched for four frames. He grins at you, nods once ("yes!") as he starts to drop, laughs, and falls away
 *  out of the bottom, arms floating up. No pose is held in the air. `k` how far under its ground it starts (all of it
 *  below the screen), `A` the feet's height at the top. */
export const JOY5_MS = 2000;
function joy5Keys(k: number, A: number): Key[] {
  const { up: T, end } = flightOf(k, A), hit = T + 0.03;
  const keys: Key[] = [
    // Shooting up from below, stretched by the speed, the hem pressed in, the arms trailing; eyes up at the 5.
    { t: 0, h: -k, sq: 1.12, flare: -0.16, h0: [-0.2, 0.96], h1: [0.4, 0.84], open: [false, false], look: [0, -2.2], snap: 1.5, arm: 1.6, wob: 1 },
    { t: T * 0.4, open: [true, true] },
    // He sees it: wide eyes first, then the arms spring up and out as the rise slows.
    { t: Math.max(0.06, T - 0.32), face: 'wow', look: [0, -2.6] },
    { t: T - 0.22, e: 'o3', sq: 1.04, flare: 0.06, h0: [-0.82, -0.04], h1: [0.86, -0.12] },
    // The gather, still rising: squashed, fists in at his chest, leaning away from the side he will punch, a set grin.
    { t: T - 0.21, face: 'set', open: [false, false] },
    { t: T - 0.07, e: 'io', sq: 0.88, dip: 4, tilt: -3, bend: -2, flare: -0.1, h0: [-0.22, 0.06], h1: [0.18, 0.14], look: [0, -1.4], hz: [0, 0] },
    // His eyes come to you just before he goes.
    { t: T - 0.045, e: 'o3', look: [0, 0], face: 'excited' },
    { t: T - 0.02, open: [true, false] },
    { t: T - 0.02, sq: 0.88, dip: 4, tilt: -3, bend: -2, flare: -0.1, h0: [-0.22, 0.06], h1: [0.18, 0.14] },
    // The hit at the top: fist high at the 5, the other hand open to you, stretched (the impact pose, four frames).
    { t: hit, e: 'o2', sq: 1.15, dip: -4, tilt: 5, bend: 6, flare: 0.22, h0: [-0.84, -0.22], h1: [0.32, -1.12], hz: [0.45, 0], snap: 2.2, arm: 2.4, wob: 1.6 },
    { t: hit + 0.067, sq: 1.15, dip: -4, tilt: 5, bend: 6, h0: [-0.84, -0.22], h1: [0.32, -1.12] },
    // Share, already dropping: grinning at you, a nod ("yes!"), a laugh.
    { t: hit + 0.2, e: 'io', sq: 1.04, dip: -1, tilt: 3, bend: 4, flare: 0.1, h0: [-0.72, -0.12], h1: [0.27, -1.03], snap: 1.2, arm: 1.6, wob: 1.2 },
    { t: hit + 0.18, face: 'laugh' },
    { t: hit + 0.27, e: 'io', dip: 3 },
    { t: hit + 0.35, e: 'io', dip: -1 },
    // Falling away under gravity, arms floating up, the hem lifting, upright again.
    { t: hit + 0.24, hz: [0.45, 0] },
    { t: hit + 0.46, e: 'o2', h0: [-0.64, -0.76], h1: [0.5, -0.92], hz: [0, 0], flare: 0.4, tilt: 0, bend: 0 },
    // The flight itself: up to the top, then out of the bottom.
    { t: T, e: 'o2', h: A },
    { t: end, e: 'i2', h: -k - 160, sq: 1.1 },
  ];
  return keys.sort((a, b) => a.t - b.t);
}
const charts = new Map<string, Chart>();
function joy5Chart(k: number, A: number): Chart {
  const key = `${Math.round(k)}|${Math.round(A)}`;
  let c = charts.get(key);
  if (!c) { c = { keys: joy5Keys(k, A), d: Math.max(JOY5_MS / 1000, flightOf(k, A).end) }; charts.set(key, c); if (charts.size > 8) charts.delete(charts.keys().next().value!); }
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
  const { up } = flightOf(k, A), hit = up + 0.03;
  return { h, in: when(0, d, vis), out: when(up, d, (t) => !vis(t)), hit, fall: hit + 0.3, look: Math.max(0.06, up - 0.32), below: (y: number) => when(up, d, (t) => h(t) < y) };
}

/** Ten in a row, two characters, one flight each (owner 2026-12-23: "a mid-air high five"; rulebook section 3: contact
 *  only between two of the same kind, so the friend is always the user's own kind; 2026-12-24: no standing in the air,
 *  flightOf). Both shoot up from under the screen, apart, eyes on the 10, drifting together as they rise. The friend
 *  notices the user first and grins; the user catches the look a beat later and grins back. Still rising they wind up,
 *  near hands cocked high and back, and right at the top they swing in: the hands meet high between them (the impact
 *  pose four frames, the 10 bumps, light bursts at the hands). Already dropping, they spring a little apart; the friend
 *  shakes the stinging hand, laughing (the joke), while the user turns to you with both arms up; then they fall away
 *  out of the bottom, arms floating up. Version: bit 0 = the side (0 on the left), bit 1 = who (0 the user, 1 the
 *  friend). */
export const HI5_MS = 2000;
/** How far apart the two start and where they meet (box units from the middle of the screen to the body's middle). */
export const HI5_APART = 124;
const HI5_MEET = 82;
function hi5Keys(k: number, A: number, friend: boolean): Key[] {
  const X0 = -HI5_APART, X = -HI5_MEET, { up: T, end } = flightOf(k, A), hit = T + 0.02;
  // (the friend notices first; the user catches the look 0.08 s later)
  const nt = Math.max(0.08, T - (friend ? 0.42 : 0.34));
  const keys: Key[] = [
    // Up from under the screen, stretched by the speed, arms trailing, eyes on the 10.
    { t: 0, h: -k, tx: X0, sq: 1.12, flare: -0.16, h0: [-0.2, 0.96], h1: [0.36, 0.88], open: [false, false], look: [0, -2.2], snap: 1.5, arm: 1.6, wob: 1 },
    { t: T * 0.4, open: [true, true], sq: 1.06, flare: 0, h0: [-0.56, 0.34], h1: [0.62, 0.3] },
    // Notice: eyes to the other one first (the eyes lead the body by four frames), then the grin and a lean in.
    { t: nt - 0.06, look: [0, -2.2] },
    { t: nt, e: 'o3', look: [1.9, -0.5], face: friend ? 'wow' : 'happy' },
    { t: nt + 0.06, face: 'excited' },
    // The wind up, still rising: squashed, leaning away, the near hand cocked high and back; a set grin.
    { t: T - 0.2, tilt: 0, dip: 0, sq: 1.04, h0: [-0.56, 0.34], h1: [0.62, 0.3] },
    { t: T - 0.19, face: 'set' },
    { t: T - 0.06, e: 'io', sq: 0.87, dip: 4, tilt: -5, bend: -3, flare: -0.1, h0: [-0.3, 0.12], h1: [0.08, -0.88], look: [1.5, -1.5], hz: [0, 0] },
    { t: T - 0.06, open: [true, true] },
    { t: T - 0.02, sq: 0.87, dip: 4, tilt: -5, bend: -3, flare: -0.1, h0: [-0.3, 0.12], h1: [0.08, -0.88] },
    // Drifting together on the way up, then the swing at the top: up and in, stretched, the hand flat out to meet the
    // other's (impact pose).
    { t: T - 0.02, e: 'io', tx: X0 + 10 },
    { t: hit, e: 'o2', tx: X, sq: 1.14, dip: -3, tilt: 10, bend: 8, flare: 0.22, h0: [-0.74, 0.02], h1: [0.9, -0.84], hz: [0, 0.3], snap: 2.2, arm: 2.4, wob: 1.6 },
    { t: hit + 0.02, face: 'laugh' },
    { t: hit + 0.067, tx: X, sq: 1.14, dip: -3, tilt: 10, bend: 8, h0: [-0.74, 0.02], h1: [0.9, -0.84] },
    // Springing a little apart as they drop.
    { t: hit + 0.22, e: 'o3', tx: X - 12, sq: 1.03, dip: -1, tilt: 4, bend: 3, flare: 0.1, snap: 1.2, arm: 1.6, wob: 1.2 },
  ];
  if (friend) keys.push(
    // The joke: the friend shakes the stinging hand, laughing, eyes on it…
    { t: hit + 0.12, look: [1.2, -1.2] },
    { t: hit + 0.14, h1: [0.42, -0.42], h0: [-0.62, 0.14] },
    ...[0, 1, 2].map((i) => ({ t: hit + 0.2 + i * 0.06, e: 'io' as const, h1: i % 2 ? [0.42, -0.42] : [0.5, -0.32] })),
    // …then to you, the other arm up as well.
    { t: hit + 0.36, look: [0, 0] },
    { t: hit + 0.4, e: 'io', h0: [-0.5, -0.92], h1: [0.48, -0.9], face: 'excited' },
  );
  else keys.push(
    // The user turns to you first, eyes then body: both arms up.
    { t: hit + 0.14, look: [1.2, -1.2] },
    { t: hit + 0.18, e: 'o3', look: [0, 0], face: 'excited' },
    { t: hit + 0.12, h0: [-0.74, 0.02], h1: [0.9, -0.84] },
    { t: hit + 0.3, e: 'io', h0: [-0.52, -0.94], h1: [0.5, -0.92] },
  );
  keys.push(
    // Falling away under gravity, arms floating up, upright again.
    { t: hit + 0.5, e: 'o2', h0: [-0.62, -0.76], h1: [0.6, -0.8], flare: 0.4, tilt: 0, bend: 0 },
    { t: T, e: 'o2', h: A },
    { t: end, e: 'i2', h: -k - 160, tx: X - 20, sq: 1.1 },
  );
  return keys.sort((a, b) => a.t - b.t);
}
function hi5Chart(k: number, A: number, friend: boolean): Chart {
  const key = `h|${Math.round(k)}|${Math.round(A)}|${friend ? 1 : 0}`;
  let c = charts.get(key);
  if (!c) { c = { keys: hi5Keys(k, A, friend), d: Math.max(HI5_MS / 1000, flightOf(k, A).end) }; charts.set(key, c); if (charts.size > 8) charts.delete(charts.keys().next().value!); }
  return c;
}
/** The move as the player asks for it (stageMoves.ts MOVES row10). `v` bit 0: on the right (the mirror); bit 1: the
 *  friend's part. */
export function hi5(t: number, k: number, o: { v?: number; a?: number }): Want {
  const v = o.v ?? 0, K = k > 1 ? k : 560, A = o.a ?? 150, w = sample(hi5Chart(K, A, (v & 2) !== 0), t, (v & 1) === 1);
  w.ty -= A + AIR_TOP;
  return w;
}
/** The scene's beats for the pair (rowScene.ts), as joy5Beats. */
export function hi5Beats(k: number, A: number, bottom: number, head: number) {
  const c = hi5Chart(k, A, false), h = (t: number) => heightAt(c, t), d = c.d;
  const vis = (t: number) => h(t) + head * 1.12 > -bottom;
  const { up } = flightOf(k, A), hit = up + 0.02;
  return { h, in: when(0, d, vis), out: when(up, d, (t) => !vis(t)), hit, fall: hit + 0.3, look: Math.max(0.08, up - 0.34), below: (y: number) => when(up, d, (t) => h(t) < y) };
}
