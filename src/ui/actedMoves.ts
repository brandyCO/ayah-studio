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

// ---------- The hop (owner 2026-12-24, on the card "how 5 and 10 in a row move in the air": "duolinog ryhtym is like a
// real jump"). Duolingo's own clip, measured frame by frame (rulebook section 16): a crouch of 0.13 s, up in 0.2 s, a
// top that lasts 0.6–0.73 s while the arms pump every 0.1 s, down in 0.2 s, a squash of two frames on landing; the hop
// is a quarter of the body's height. A long top only reads as a jump when the hop is small and busy, so nothing is still
// up there: the arms swap every 0.1 s, the hips and the hem answer each beat, and the body itself keeps drifting (up to
// the middle of the top, then a little down) instead of locking. He comes on and goes off the way the owner asked on
// 2026-12-23: up from under the screen (a real jump onto his spot, under the one gravity) and out of the bottom.

/** The hop's height (units): a quarter of the body (the head's top is about 232 above the feet). */
export const HOP = 84;
/** Where his feet stand (units above the scene's ground) for a hop whose top is `A`. */
export const hopStand = (A: number) => A - HOP;
/** A real jump from `k` under the scene's ground onto his spot `S`, rising `over` above it first (s). */
function jumpOn(k: number, S: number, over = 30) {
  const top = Math.sqrt((2 * (k + S + over)) / G);
  return { top, land: top + Math.sqrt((2 * over) / G), over };
}
/** The way off: a small hop of `X` and the fall out of the bottom (160 under where he started), from `t0` (s). */
function jumpOff(t0: number, k: number, S: number, X = 34) {
  const top = t0 + Math.sqrt((2 * X) / G);
  return { top, end: top + Math.sqrt((2 * (X + S + k + 160)) / G), X };
}
/** The hop itself from `t0`: up 0.2 s, the top 0.6 s, down 0.2 s (Duolingo's rhythm). */
const HOP_UP = 0.2, HOP_TOP = 0.6, HOP_DOWN = 0.2;
/** Fists pumping, one up and one down, swapping every 0.1 s from `t0` to `t1` (`first` the hand that goes up first),
 *  the body answering each beat: a lean towards the raised fist, the hips the other way, the hem kicking. */
function pumps(t0: number, t1: number, first: 0 | 1): Key[] {
  const out: Key[] = [];
  const UP = [[-0.84, -0.96], [0.84, -0.96]], DN = [[-0.58, 0.08], [0.58, 0.08]];
  for (let i = 0, t = t0; t <= t1 + 1e-6; i++, t += 0.1) {
    const a = (i + first) % 2, s = a ? 1 : -1;
    out.push({ t, e: 'io', h0: a ? DN[0] : UP[0], h1: a ? UP[1] : DN[1], tilt: 3 * s, hip: -2 * s, bend: 2 * s, sq: i % 2 ? 0.985 : 1.03, flare: i % 2 ? 0.14 : 0.3, dip: i % 2 ? 0.8 : -0.6 });
  }
  return out;
}

/** Five in a row, the hop. He jumps up onto his spot from under the screen, eyes on the 5 (wide eyes as he sees it) and
 *  lands with a squash; his eyes come to you, he crouches (arms back, still grinning) and hops: up in 0.2 s into the hit, one
 *  fist high at the 5 and the other hand open to you (four frames), then six beats of fists pumping at the top, laughing
 *  at you, down in 0.2 s with his arms out, a two-frame squash, a nod at you ("yes!"), and he hops off and falls out of
 *  the bottom, arms floating up. `k` how far under the scene's ground he starts, `A` the top of the hop. */
export const HOP5_MS = 2750;
function hop5Keys(k: number, A: number): Key[] {
  const S = hopStand(A), on = jumpOn(k, S), L = on.land;
  const c0 = L + 0.17, t0 = c0 + 0.13, hit = t0 + HOP_UP, down = hit + HOP_TOP, land = down + HOP_DOWN;
  const off = jumpOff(land + 0.36, k, S);
  const keys: Key[] = [
    // Up from under the screen, stretched by the speed, the arms trailing, eyes up at the 5.
    { t: 0, h: -k, sq: 1.12, flare: -0.16, h0: [-0.2, 0.96], h1: [0.4, 0.84], open: [false, false], look: [0, -2.2], snap: 1.5, arm: 1.6, wob: 1 },
    { t: on.top * 0.45, open: [true, true] },
    { t: on.top, e: 'o2', h: S + on.over },
    // He sees it on the way up: wide eyes first, then the arms come out to land.
    { t: on.top - 0.12, face: 'wow', look: [0, -2.6] },
    { t: on.top + 0.02, e: 'o3', sq: 1.02, flare: 0.1, h0: [-0.7, 0.28], h1: [0.72, 0.24] },
    // Lands on his spot: a two-frame squash, the hem puffing out, then the springs settle it.
    { t: L, e: 'i2', h: S, sq: 1.04 },
    { t: L + 0.01, sq: 0.86, dip: 3, flare: 0.28, h0: [-0.74, 0.36], h1: [0.76, 0.32], snap: 1.6, wob: 1.3 },
    { t: L + 0.077, sq: 0.86, dip: 3 },
    { t: L + 0.17, e: 'o3', sq: 1, dip: 0, flare: 0.05 },
    // His eyes come to you.
    { t: L + 0.08, look: [0, -2.4] },
    { t: L + 0.03, face: 'happy' },
    { t: L + 0.14, e: 'o3', look: [0, 0] },
    // The crouch (0.13 s): squashed, leaning away from the side he will punch, both arms swung down and back, still
    // grinning at you (the narrowed 'set' look read as a glare at the learner at phone size).
    { t: c0, face: 'set', open: [false, false], h0: [-0.62, 0.3], h1: [0.62, 0.28], tilt: 0 },
    { t: t0, e: 'io', sq: 0.84, dip: 5, tilt: -3, bend: -2, flare: -0.08, h0: [-0.44, 0.72], h1: [0.42, 0.74] },
    // Up in 0.2 s, stretched, into the hit at the top: fist high at the 5, the other hand open to you (four frames).
    { t: t0 + 0.09, e: 'o2', sq: 1.12, dip: -2, tilt: 2, bend: 3, flare: -0.12, h0: [-0.6, -0.02], h1: [0.76, -0.64] },
    { t: hit - 0.02, open: [true, false] },
    { t: hit, e: 'o2', sq: 1.12, dip: -4, tilt: 5, bend: 6, flare: 0.22, h0: [-0.84, -0.22], h1: [0.86, -0.98], hz: [0.2, 0], snap: 2.2, arm: 2.4, wob: 1.6 },
    { t: hit + 0.067, sq: 1.12, dip: -4, tilt: 5, bend: 6, h0: [-0.84, -0.22], h1: [0.86, -0.98] },
    { t: t0 + 0.05, face: 'laugh' },
    // The top: fists pumping every 0.1 s, laughing at you; the body never still.
    { t: hit + 0.08, open: [false, false], hz: [0, 0], snap: 1.9, arm: 2.4 },
    ...pumps(hit + 0.13, down - 0.07, 0),
    { t: down, e: 'io', h0: [-0.8, -0.86], h1: [0.8, -0.86], tilt: 0, hip: 0, bend: 0, sq: 1.04, flare: 0.2, dip: 0 },
    // Down in 0.2 s, the arms out to land.
    { t: down + 0.14, e: 'o3', h0: [-0.8, 0.08], h1: [0.8, 0.06], sq: 1.06, flare: 0.3 },
    // Lands: a two-frame squash, then settled.
    { t: land, sq: 1.06 },
    { t: land + 0.01, sq: 0.84, dip: 4, flare: 0.34, h0: [-0.76, 0.34], h1: [0.78, 0.3], snap: 1.6, wob: 1.4 },
    { t: land + 0.077, sq: 0.84, dip: 4 },
    { t: land + 0.18, e: 'o3', sq: 1, dip: 0, flare: 0.05 },
    // Shares it: grinning at you, one hand open to you, a nod ("yes!").
    { t: land + 0.06, face: 'happy' },
    { t: land + 0.2, e: 'o3', h0: [-0.72, -0.1], h1: [0.5, 0.36], hz: [0.4, 0], open: [true, false] },
    { t: land + 0.24, e: 'io', dip: 3 },
    { t: land + 0.32, e: 'io', dip: -0.5 },
    // Off: a quick crouch, a small hop, and the fall out of the bottom, arms floating up.
    { t: off.top - 0.087 - 0.08, sq: 1, dip: 0 },
    { t: off.top - 0.087, e: 'io', h: S, sq: 0.9, dip: 3, hz: [0, 0] },
    { t: off.top, e: 'o2', h: S + off.X, sq: 1.06, dip: -1, flare: 0.2 },
    { t: off.top + 0.2, e: 'o2', h0: [-0.64, -0.76], h1: [0.5, -0.92], open: [true, true], flare: 0.4 },
    { t: off.end, e: 'i2', h: -k - 160, sq: 1.1 },
  ];
  // (the hop's own height: up in 0.2 s to most of it, drifting up to the middle of the top and a little down, down in 0.2 s)
  keys.push({ t: t0, h: S }, { t: hit, e: 'o2', h: S + HOP * 0.88 }, { t: hit + HOP_TOP / 2, e: 'io', h: A }, { t: down, e: 'io', h: S + HOP * 0.9 }, { t: land, e: 'i2', h: S });
  if (TURNS) keys.push(...hop5Turns(c0, t0, hit, down, land, off.top));
  return keys.sort((a, b) => a.t - b.t);
}
/** The hop's turns (owner 2026-12-24, "the moments using the angles"), only where a real jumper turns: he winds up a
 *  little towards the punching side in the crouch and unwinds into the punch (a turn into the jump), comes down turning
 *  three-quarters and lands that way, then turns to you to share it, and turns away as he hops off. Facing you through
 *  the arrival (eyes on the 5) and the top (laughing at you). */
let TURNS = true;
export const setHopTurns = (on: boolean) => { TURNS = on; charts.clear(); };
function hop5Turns(c0: number, t0: number, hit: number, down: number, land: number, offTop: number): Key[] {
  return [
    { t: c0, yaw: 0 }, { t: t0, e: 'io', yaw: 24 }, { t: hit, e: 'o2', yaw: 0 },
    { t: down, yaw: 0 }, { t: land, e: 'io', yaw: -40 }, { t: land + 0.1, yaw: -40 }, { t: land + 0.24, e: 'o3', yaw: 0 },
    { t: offTop - 0.17, yaw: 0 }, { t: offTop + 0.16, e: 'io', yaw: 40 },
  ];
}
function hop5Chart(k: number, A: number): Chart {
  const key = `p|${Math.round(k)}|${Math.round(A)}`;
  let c = charts.get(key);
  if (!c) {
    const keys = hop5Keys(k, A);
    c = { keys, d: Math.max(HOP5_MS / 1000, Math.max(...keys.map((x) => x.t))) };
    charts.set(key, c); if (charts.size > 8) charts.delete(charts.keys().next().value!);
  }
  return c;
}
/** The move as the player asks for it (stageMoves.ts MOVES row5h): `t` s in. Its ground is where his feet stand
 *  (hopStand), so his shadow is on it while he stands and shrinks while he is up. Version 1 is the mirror. */
export function hop5(t: number, k: number, o: { v?: number; a?: number }): Want {
  const K = k > 1 ? k : 560, A = o.a ?? 150, w = sample(hop5Chart(K, A), t, (o.v ?? 0) % 2 === 1);
  w.ty -= hopStand(A);
  return w;
}

/** Five in a row, one jump (rough, 2026-12-24; owner: "I'd love that jump that comes in and out smoothly", "no freezing
 *  in air", after the hop's "too much and chewy and cheesy and too long"). One honest flight under G (flightOf): he
 *  shoots up from under the screen already smiling, arms at rest; just before the top he gathers (a small squash) and one
 *  fist sweeps out to his side and up, "yes!" (never past his cheek), the body stretching after it (a drawn pose with a firm elbow, not a
 *  rubber arm); a small nod, and he falls straight out of the bottom with the fist still up. Nothing is held: the top is only the parabola slowing. No wide
 *  eyes, no pumps, no landing, no second hop; the 5 is the show. */
export const CALM5_MS = 1300;
function calmTimes(k: number, A: number) {
  const { up: T, end } = flightOf(k, A);
  // The fist arrives at the top of the flight, not after it (owner review 2026-12-24: it opened a hair after the apex):
  // the arm leaves 0.08 s sooner, as the spring takes that long to bring the fist up.
  return { T, end, f0: Math.max(0.05, T - 0.34), f1: T - 0.21, hit: T - 0.07 };
}
function calm5Keys(k: number, A: number, both = false): Key[] {
  const { T, end, hit } = calmTimes(k, A);
  const keys: Key[] = [
    // Shooting up from below, stretched by the speed, smiling, eyes up where he is going.
    { t: 0, h: -k, sq: 1.1, flare: -0.12, face: 'happy', open: [false, false], look: [0, -1.4], snap: 1.4, arm: 1.6, wob: 1.4 },
    // The stretch eases off as the rise slows; eyes come to you just before the top.
    { t: T - 0.16, e: 'o2', sq: 1.03, flare: 0 },
    { t: T - 0.16, look: [0, -1.4] },
    { t: T - 0.1, e: 'o3', look: [0, 0] },
    // The gather just before the top (a little squashed), then "yes!": the punch up, the body stretching after it and
    // leaning in, then one small nod as the flight turns over.
    { t: hit - 0.26, e: 'io', sq: 1.03, tilt: 0, dip: 0 },
    // (ten, both fists: straight up, no lean)
    { t: hit - 0.14, e: 'io', sq: 0.96, tilt: both ? 0 : -2, dip: 2 },
    { t: hit, e: 'o2', sq: 1.07, tilt: both ? 0 : 4, dip: -2 },
    { t: hit + 0.1, e: 'io', dip: 3.5, sq: 1.02 },
    { t: hit + 0.2, e: 'io', dip: 0, tilt: both ? 0 : 2, sq: 1.06 },
    // The flight itself: up to the top, then out of the bottom, stretched again by the fall.
    { t: T, e: 'o2', h: A },
    { t: end, e: 'i2', h: -k - 160, sq: 1.1, flare: 0.2 },
  ];
  return keys.sort((a, b) => a.t - b.t);
}
type CalmChart = Chart & ReturnType<typeof calmTimes>;
function calm5Chart(k: number, A: number, both = false): CalmChart {
  const key = `c|${Math.round(k)}|${Math.round(A)}|${both ? 2 : 1}`;
  let c = charts.get(key) as CalmChart | undefined;
  if (!c) {
    const keys = calm5Keys(k, A, both);
    c = { keys, d: Math.max(CALM5_MS / 1000, Math.max(...keys.map((x) => x.t))), ...calmTimes(k, A) };
    charts.set(key, c); if (charts.size > 8) charts.delete(charts.keys().next().value!);
  }
  return c;
}
/** The move as the player asks for it (stageMoves.ts MOVES row5c), placed like joy5 (its ground AIR_TOP above the top
 *  of the flight). Version 1 is the mirror. The arms are the drawn ones at rest except for the fist: punched up from
 *  f0, kept as he falls (an arm let go on the way out swaps back to its drawing in plain sight). */
export function calm5(t: number, k: number, o: { v?: number; a?: number }): Want { return calmMove(t, k, o, false); }
/** Ten in a row (owner 2026-12-24: "the same jump with both arms"): the five's one jump, both fists up together, no lean.
 *  Version 1 is the same (it is symmetric); kept so the player's versions line up with the five's. */
export function calm10(t: number, k: number, o: { v?: number; a?: number }): Want { return calmMove(t, k, o, true); }
function calmMove(t: number, k: number, o: { v?: number; a?: number }, both: boolean): Want {
  const K = k > 1 ? k : 560, A = o.a ?? 150, m = (o.v ?? 0) % 2 === 1, c = calm5Chart(K, A, both), w = sample(c, t, m && !both);
  w.ty -= A + AIR_TOP;
  w.hands = [null, null];
  // (the arm leaves before the hit, out to the side first, then up: the spring brings the fist up as the flight turns over)
  if (t >= c.f1) w.pose = [both ? 'fists' : m ? 'fistL' : 'fist', 1, 1];
  else if (t >= c.f0) w.pose = [both ? 'fistsOut' : m ? 'fistOutL' : 'fistOut', 1, 1];
  return w;
}
/** The one-jump five's beats for the scene (rowScene.ts), in the shape of joy5Beats. */
export function calmBeats(k: number, A: number, bottom: number, head: number, both = false) {
  const c = calm5Chart(k, A, both), h = (t: number) => heightAt(c, t), d = c.d;
  const vis = (t: number) => h(t) + head * 1.12 > -bottom;
  return { h, in: when(0, d, vis), out: when(c.T, d, (t) => !vis(t)), hit: c.hit, fall: c.T + 0.1, look: c.T - 0.1, lands: [] as number[] };
}

/** Ten in a row, the hop for two (the high five; contact only between two of the same kind, rulebook section 3). Both
 *  jump up onto their spots from under the screen, apart; the friend notices the user first and grins, the user catches
 *  the look a beat later and grins back. They crouch together, near hands cocked, and hop in towards each other: up in
 *  0.2 s, the hands meet high between them (the impact pose four frames). At the top they spring a little apart: the
 *  friend shakes the stinging hand every 0.1 s, laughing, while the user pumps both fists; down in 0.2 s, a two-frame
 *  squash, both turn to you (the user both arms up), and they hop off and fall out of the bottom. Version: bit 0 = the
 *  side (0 on the left), bit 1 = who (0 the user, 1 the friend). */
export const HOP10_MS = 2950;
function hop10Keys(k: number, A: number, friend: boolean): Key[] {
  const X0 = -HI5_APART, X = -HI5_MEET, S = hopStand(A), on = jumpOn(k, S), L = on.land;
  const nt = L + (friend ? 0.06 : 0.14), c0 = L + 0.26, t0 = c0 + 0.13, hit = t0 + HOP_UP, down = hit + HOP_TOP, land = down + HOP_DOWN;
  const off = jumpOff(land + 0.38, k, S);
  const keys: Key[] = [
    // Up from under the screen, apart, stretched by the speed, arms trailing, eyes on the 10.
    { t: 0, h: -k, tx: X0, sq: 1.12, flare: -0.16, h0: [-0.2, 0.96], h1: [0.36, 0.88], open: [false, false], look: [0, -2.2], snap: 1.5, arm: 1.6, wob: 1 },
    { t: on.top * 0.45, open: [true, true] },
    { t: on.top, e: 'o2', h: S + on.over },
    { t: on.top + 0.02, e: 'o3', sq: 1.02, flare: 0.1, h0: [-0.7, 0.28], h1: [0.72, 0.24] },
    { t: L, e: 'i2', h: S, sq: 1.04 },
    { t: L + 0.01, sq: 0.86, dip: 3, flare: 0.28, h0: [-0.74, 0.36], h1: [0.76, 0.32], snap: 1.6, wob: 1.3 },
    { t: L + 0.077, sq: 0.86, dip: 3 },
    { t: L + 0.17, e: 'o3', sq: 1, dip: 0, flare: 0.05 },
    // Notice: eyes to the other one first (the eyes lead by four frames), then the grin and a lean in.
    { t: nt - 0.06, look: [0, -2.2] },
    { t: nt, e: 'o3', look: [1.9, -0.4], face: friend ? 'wow' : 'happy', tilt: 3 },
    { t: nt + 0.08, face: 'excited' },
    // The crouch together (0.13 s): squashed, leaning away, the near hand cocked high and back, a set grin.
    { t: c0, face: 'excited', tilt: 0, h0: [-0.6, 0.3], h1: [0.6, 0.26] },
    { t: t0, e: 'io', sq: 0.85, dip: 4, tilt: -5, bend: -3, flare: -0.08, h0: [-0.34, 0.5], h1: [0.08, -0.88], look: [1.5, -1.5] },
    // Up in 0.2 s and in towards each other, the swing at the top: up and in, stretched, the hand flat out to meet the
    // other's (the impact pose, four frames).
    { t: t0, tx: X0 },
    { t: t0 + 0.1, e: 'o2', sq: 1.1, tilt: 3, bend: 2, flare: -0.1, h0: [-0.56, 0.1], h1: [0.5, -0.96] },
    { t: hit, e: 'o2', tx: X, sq: 1.12, dip: -3, tilt: 10, bend: 8, flare: 0.22, h0: [-0.74, 0.02], h1: [0.9, -0.84], hz: [0, 0.3], snap: 2.2, arm: 2.4, wob: 1.6 },
    { t: hit + 0.067, tx: X, sq: 1.12, dip: -3, tilt: 10, bend: 8, h0: [-0.74, 0.02], h1: [0.9, -0.84] },
    { t: hit + 0.02, face: 'laugh' },
    // Springing a little apart, still up.
    { t: hit + 0.24, e: 'o3', tx: X - 10, hz: [0, 0], snap: 1.9, arm: 2.4 },
  ];
  if (friend) keys.push(
    // The joke: the friend shakes the stinging hand every 0.1 s, laughing, eyes on it, then to you, the other arm up.
    { t: hit + 0.1, look: [1.2, -1.2], tilt: 4, bend: 3, sq: 1.04, flare: 0.18 },
    ...[0, 1, 2, 3, 4].map((i) => ({ t: hit + 0.14 + i * 0.1, e: 'io' as const, h1: i % 2 ? [0.42, -0.42] : [0.52, -0.3], h0: [-0.6, 0.16], sq: i % 2 ? 0.99 : 1.03, hip: i % 2 ? -1.5 : 1.5, flare: i % 2 ? 0.14 : 0.28, dip: i % 2 ? 0.8 : -0.4 })),
    { t: hit + 0.36, look: [0, 0] },
    { t: down - 0.02, e: 'io', h0: [-0.5, -0.92], face: 'excited', tilt: 0, hip: 0, bend: 0 },
  );
  else keys.push(
    // The user pumps both fists every 0.1 s, eyes on the friend, then on you.
    { t: hit + 0.1, look: [1.6, -0.6] },
    ...pumps(hit + 0.14, down - 0.06, 1),
    { t: hit + 0.34, e: 'o3', look: [0, 0], face: 'excited' },
  );
  keys.push(
    // Down in 0.2 s, arms out to land, drifting a little further apart.
    { t: down, e: 'io', h0: [-0.56, -0.9], h1: [0.56, -0.9], tilt: 0, hip: 0, bend: 0, sq: 1.04, flare: 0.2, dip: 0 },
    { t: down + 0.14, e: 'o3', h0: [-0.8, 0.08], h1: [0.8, 0.06], sq: 1.06, flare: 0.3 },
    { t: land, e: 'io', tx: X - 14, sq: 1.06 },
    { t: land + 0.01, sq: 0.84, dip: 4, flare: 0.34, h0: [-0.76, 0.34], h1: [0.78, 0.3], snap: 1.6, wob: 1.4 },
    { t: land + 0.077, sq: 0.84, dip: 4 },
    { t: land + 0.18, e: 'o3', sq: 1, dip: 0, flare: 0.05 },
    // Both turn to you: the user throws both arms up, the friend laughs, one arm up.
    { t: land + 0.06, look: [0, 0], face: friend ? 'laugh' : 'happy' },
    { t: land + 0.22, e: 'o3', h0: friend ? [-0.5, -0.92] : [-0.52, -0.94], h1: friend ? [0.6, 0.32] : [0.5, -0.92], open: [true, true] },
    { t: land + 0.26, e: 'io', dip: 2.5 },
    { t: land + 0.34, e: 'io', dip: -0.5 },
    // Off: a quick crouch, a small hop and the fall out of the bottom, drifting apart, arms floating up.
    { t: off.top - 0.087 - 0.08, sq: 1, dip: 0 },
    { t: off.top - 0.087, e: 'io', h: S, sq: 0.9, dip: 3, tx: X - 14 },
    { t: off.top, e: 'o2', h: S + off.X, sq: 1.06, dip: -1, flare: 0.2 },
    { t: off.top + 0.2, e: 'o2', h0: [-0.62, -0.76], h1: [0.6, -0.8], flare: 0.4 },
    { t: off.end, e: 'i2', h: -k - 160, tx: X - 34, sq: 1.1 },
    // (the hop's own height, as the five's)
    { t: t0, h: S }, { t: hit, e: 'o2', h: S + HOP * 0.88 }, { t: hit + HOP_TOP / 2, e: 'io', h: A }, { t: down, e: 'io', h: S + HOP * 0.9 }, { t: land, e: 'i2', h: S },
  );
  return keys.sort((a, b) => a.t - b.t);
}
function hop10Chart(k: number, A: number, friend: boolean): Chart {
  const key = `q|${Math.round(k)}|${Math.round(A)}|${friend ? 1 : 0}`;
  let c = charts.get(key);
  if (!c) {
    const keys = hop10Keys(k, A, friend);
    c = { keys, d: Math.max(HOP10_MS / 1000, Math.max(...keys.map((x) => x.t))) };
    charts.set(key, c); if (charts.size > 8) charts.delete(charts.keys().next().value!);
  }
  return c;
}
/** The move as the player asks for it (stageMoves.ts MOVES hi5h). `v` bit 0: on the right (the mirror); bit 1: the
 *  friend's part. */
export function hop10(t: number, k: number, o: { v?: number; a?: number }): Want {
  const v = o.v ?? 0, K = k > 1 ? k : 560, A = o.a ?? 150, w = sample(hop10Chart(K, A, (v & 2) !== 0), t, (v & 1) === 1);
  w.ty -= hopStand(A);
  return w;
}
/** The scene's beats for the hop (rowScene.ts), as joy5Beats, plus when the feet land (a haptic tick each). */
export function hopBeats(pair: boolean, k: number, A: number, bottom: number, head: number) {
  const c = pair ? hop10Chart(k, A, false) : hop5Chart(k, A), h = (t: number) => heightAt(c, t), d = c.d;
  const vis = (t: number) => h(t) + head * 1.12 > -bottom;
  const S = hopStand(A), L = jumpOn(k, S).land, t0 = L + (pair ? 0.39 : 0.3), hit = t0 + HOP_UP, down = hit + HOP_TOP;
  return {
    h, in: when(0, d, vis), out: when(down + HOP_DOWN + 0.3, d, (t) => !vis(t)), hit, fall: down, look: pair ? L + 0.14 : L - 0.12,
    lands: [L, down + HOP_DOWN], below: (y: number) => when(down, d, (t) => h(t) < y),
  };
}
