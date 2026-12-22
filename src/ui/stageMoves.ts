// Whole-body moves for the big moments (owner 2026-12-22, "utmost creativity"): the character leaps up from below the
// screen, turns round in the air and lands. Each move is a gesture of the bendy player (bendy.ts `Gesture`): the body's
// springs get their targets frame by frame and the whole character moves along the move's own path (`tx`, `ty`, `rot`,
// `yaw`, `sc`). A turn round (`yaw`) is drawn from pictures of the character at that angle (figure.ts `turn`), the
// rubber arms carried round with it, never a flat cut-out squeezed like paper. An in-plane flip (`rot`) happens only with
// the body tucked. Every number here is in the figure's box units (200 wide, the ground at 250) and seconds.
import { W0, type BendyRig, type Want } from './bendy';

const clamp = (x: number) => Math.max(0, Math.min(1, x));
const smooth = (x: number) => { const q = clamp(x); return q * q * (3 - 2 * q); };

/** Hands, in arm lengths from each shoulder (x out from the body is −, in towards the middle +, for the left arm). */
const V_UP: number[][] = [[-0.55, -0.86], [0.55, -0.86]];
const KNEES: number[][] = [[0.3, 0.86], [-0.3, 0.86]];
const WIDE: number[][] = [[-0.9, -0.28], [0.9, -0.28]];
const LOW: number[][] = [[-0.52, 0.62], [0.52, 0.62]];

function hands(w: Want, h: number[][], open: boolean, arm = 2.4) {
  w.hands = [h[0].slice(), h[1].slice()]; w.open = [open, open]; w.arm = arm;
}
/** A big move's version and ending: `v` 0–2 (never the same one twice in a row: the caller turns it), `p` the drawn
 *  pose of the personality's own move it ends with ('' for both arms up). */
export interface MoveOpts { v?: number; p?: string; a?: number }
type Move = (t: number, d: number, R: BendyRig, T: number, k: number, o?: MoveOpts) => Want;

// ---------- physics (owner 2026-12-22, "all feel realistic with realistic physics?"): one gravity for every leap, hop
// and drop; spins that keep their angular momentum; stretch from speed; the loose parts' inertia is the player's own
// (bendy.ts feels the body's rise and fall in the hands, head and hem).

/** Gravity, in box units a second squared (the character is 262 tall): one pull for every leap, hop and drop, so up and
 *  down mirror each other, the top of an arc is slow by itself, and a higher jump takes longer in true proportion
 *  (height ∝ time²). About six times Earth's for the character's size: animation's heavy, snappy pull, the same in every
 *  moment. */
export const G = 9000;
const speedFor = (h: number) => Math.sqrt(2 * G * Math.max(0, h));
/** How long a fall from `h` units takes (s). */
export const fallTime = (h: number) => Math.sqrt((2 * Math.max(0, h)) / G);
/** Height after `s` s of a throw at `v` units/s up. */
const fly = (v: number, s: number) => v * s - (G / 2) * s * s;
/** Drawn out along the way it goes by its speed (`v` units/s), round at the top of an arc where it stops. */
const stretch = (v: number) => 1 + Math.min(0.3, Math.abs(v) * 0.000105);
/** The landing squash, from how fast it hits the ground (`v` units/s). */
const squashFor = (v: number) => 1 - Math.min(0.38, Math.abs(v) * 0.0002);
/** The robe's hem in flight (its weightlessness is the player's own, from the fall): the air it moves through presses it
 *  in going up and lifts it coming down (`v` units/s, up +), and a spin flings it out (`w` degrees a second). */
const hemIn = (v: number, w = 0) => Math.max(-0.22, Math.min(0.5, -0.00007 * v + 0.28 * Math.min(1.2, (w / 1400) ** 2)));
/** Small hops on the spot, `h` units high, one every `p` s, the rest of each on the ground with the knees giving:
 *  height and squash `c` s in. */
function hops(c: number, p: number, h: number) {
  const f = ((c % p) + p) % p, air = 2 * fallTime(h);
  return f < air ? { y: fly(speedFor(h), f), sq: 1 + 0.03 * Math.sin((Math.PI * f) / air) } : { y: 0, sq: 1 - 0.045 * Math.sin((Math.PI * (f - air)) / (p - air)) };
}
/** Moment of inertia about the up axis with the hands `x` arm lengths out from it and the knees drawn in by `kn` (0–1),
 *  the body alone 1. */
const inertia = (x: number, kn = 0) => 1 - 0.15 * kn + 2.2 * x * x;
/** A spin in the air keeps its angular momentum: its speed is that momentum over the body's moment of inertia `I(t)`
 *  (arms and knees in, small: it whips round; arms out, large: it slows, as a skater's), the arms taking ~70 ms to get
 *  where they are sent. It starts as the feet push off (the `push` s before `t0`) and stops as they land at `t1`, by then
 *  `deg` round. Gives how far round at `t` (degrees) and how fast (degrees a second). */
function spinOf(I: (t: number) => number, t0: number, t1: number, deg: number, push = 0.05) {
  const N = 240, a = t0 - push, dt = (t1 - a) / N, acc = [0], rate = [0];
  let lag = I(a);
  for (let i = 1; i <= N; i++) {
    const t = a + (i - 0.5) * dt;
    lag += (I(t) - lag) * Math.min(1, dt / 0.07);
    const r = clamp((t - a) / push) / lag;
    rate.push(r); acc.push(acc[i - 1] + r * dt);
  }
  const k = deg / acc[N];
  return (t: number) => {
    if (t <= a) return { yaw: 0, w: 0 };
    if (t >= t1) return { yaw: deg, w: 0 };
    const x = (t - a) / dt, i = Math.floor(x), f = x - i;
    return { yaw: k * (acc[i] + (acc[i + 1] - acc[i]) * f), w: k * rate[Math.min(N, i + 1)] };
  };
}
const spins = new Map<string, ReturnType<typeof spinOf>>();
function spinMemo(key: string, make: () => ReturnType<typeof spinOf>) {
  let s = spins.get(key);
  if (!s) { if (spins.size > 24) spins.clear(); s = make(); spins.set(key, s); }
  return s;
}

/** Leaving: arms swing down as it crouches, then it hops off and drops away under the one gravity, the arms flung up as
 *  it leaves (and lifted further by the fall), looking up at the number; the scene fades it out as it falls. */
function exitDown(w: Want, t: number, a: number) {
  const s = t - a, dip = 0.05;
  if (s < dip) { w.sq = 0.86; w.bulge = 0.12; w.snap = 2.2; hands(w, LOW, false, 2.2); w.face = 'happy'; w.look = [0, -2]; return; }
  const f = s - dip, v0 = speedFor(16), v = v0 - G * f;
  w.ty = fly(v0, f); w.sq = stretch(v); w.bulge = -0.04; w.snap = 1.8; hands(w, V_UP, true, 2.2); w.face = 'happy'; w.look = [0, -2.5]; w.flare = hemIn(v);
}
/** The landing: the knees bend in a squash as deep as the fall was fast; the hem, carried on down by its own weight, swings
 *  in past the body and settles (the player's inertia); a small bounce. */
function touchDown(w: Want, vLand: number) {
  w.sq = squashFor(vLand); w.bulge = (1 - w.sq) * 0.62; w.snap = 2.8; hands(w, LOW, true, 2.6); w.face = 'laugh';
  w.dip = 3; w.look = [0, 0];
}

const PEEK5 = 88;
/** A row leap's arc under the one gravity: it leaves at `t0` s from `y0` at `v0` units/s up, tops out at `apex` at
 *  `top`, lands on its ground (0) at `land` at `vLand` down. Five rises from a crouch just under the screen's edge; ten
 *  shoots up from below the screen already at full speed. `k` how far below its ground the screen's bottom is, `a` the
 *  top of the leap (box units). Its scene times the number and the landing from it. */
export interface Arc { t0: number; y0: number; v0: number; top: number; apex: number; land: number; vLand: number }
export function leapArc(n: 5 | 10, k?: number, a?: number): Arc {
  const D = k && k > 1 ? k : n === 10 ? 470 : 440, apex = a ?? (n === 10 ? 300 : 150);
  const t0 = n === 10 ? 0 : ROW5.duck, y0 = n === 10 ? -D : -D + PEEK5 - 48;
  const v0 = speedFor(apex - y0), top = t0 + v0 / G;
  return { t0, y0, v0, top, apex, land: top + fallTime(apex), vLand: speedFor(apex) };
}

/** The 5-in-a-row beats (seconds) before and after its flight (the flight itself is leapArc's), shared with its scene. */
export const ROW5 = { peek: 0.18, duck: 0.28, exit: 1.28, end: 1.52 };
/** Five in a row: its eyes peek up over the bottom of the screen at the number; it ducks down to gather itself, arms
 *  swinging down; shoots up, the arms flung up as it leaves, stretched by its speed and turning round once (fast with the
 *  arms in, slower as they open: its angular momentum kept), the hem pressed in by the rush of air; rounds out at the slow
 *  top of its arc, weightless; looks down where it will land and drops, arms out for balance, the air lifting the hem;
 *  lands with the knees bent as deep as it fell fast, the turn stopped by its feet; a small hop into its personality's
 *  own move (`o.p`) looking straight at you; then crouches and drops away below. `k` how far below its ground the bottom
 *  of the screen is (440 if not given), `o.a` the top of the leap. 1.52 s. Versions: which way it turns and looks
 *  (0 right, 1 left), and how the arms go up (2: one fist up, one trailing). */
export function leap5(t: number, d: number, _R: BendyRig, _T: number, k: number, o: MoveOpts = {}): Want {
  const w = W0(), B = ROW5, A = leapArc(5, k, o.a), bot = A.y0 + 48 - PEEK5, v = o.v ?? 0, dir = v === 1 ? -1 : 1;
  const rise = A.top - A.t0, open = A.t0 + 0.4 * rise, up = A.land + 0.07, cheer = up + 2 * fallTime(11);
  const fist = v === 2 ? (dir > 0 ? [[-0.4, 0.9], [0.5, -0.92]] : [[-0.5, -0.92], [0.4, 0.9]]) : null;
  const spin = spinMemo(`5|${A.t0}|${A.land.toFixed(4)}|${v}`, () => spinOf((x) => (x < open ? inertia(0.34) : x < A.top + 0.03 ? (fist ? inertia(Math.sqrt(0.205)) : inertia(0.55)) : inertia(0.9)), A.t0, A.land, 360 * dir));
  if (t < B.peek) {
    // Up to the eyes over the edge, a little past and back, looking up at the number (to one side first).
    const q = t / B.peek;
    w.ty = bot + PEEK5 * (1 - (1 - q) ** 3) + 6 * Math.sin(Math.PI * q);
    w.sq = 1.04; w.tilt = -3 * dir * smooth(q); w.face = 'wow'; w.look = q < 0.55 ? [3 * dir, -2] : [1 * dir, -2.5];
    hands(w, LOW, false, 1.6);
  } else if (t < A.t0) {
    // Ducks back down to gather itself: squashed, the arms swinging down and back for the push, still looking up.
    const q = (t - B.peek) / (A.t0 - B.peek);
    w.ty = bot + PEEK5 + (A.y0 - bot - PEEK5) * smooth(q);
    w.sq = 0.8; w.bulge = 0.16; w.snap = 2.2; w.face = 'happy'; w.look = [0, -2.5];
    hands(w, [[-0.34, 0.95], [0.34, 0.95]], false, 2.4); w.flare = 0.04;
  } else if (t < A.land) {
    // In flight: one arc under the one gravity.
    const s = t - A.t0, vy = A.v0 - G * s, sp = spin(t);
    w.ty = A.y0 + fly(A.v0, s); w.yaw = sp.yaw; w.sq = stretch(vy); w.flare = hemIn(vy, sp.w);
    if (t < A.top + 0.03) {
      // Rising: the arms swept down by the push, flung up as it leaves the screen's edge; laughing, looking up.
      w.bulge = -0.05; w.snap = 1.9; w.face = 'laugh'; w.look = t < A.top - 0.05 ? [0, -1] : [0, 0];
      if (t < open) hands(w, [[-0.34, 0.95], [0.34, 0.95]], true, 3);
      else if (fist) hands(w, fist, false, 3);
      else hands(w, V_UP, true, 2.8);
    } else {
      // Falling, faster and faster: arms out for balance, the eyes on where it will land.
      w.snap = 1.6; hands(w, WIDE, true, 2.4); w.face = 'happy'; w.look = [0, 2];
    }
  } else if (t < up) touchDown(w, A.vLand);
  else if (t < cheer) {
    // The bounce, the arms already on their way.
    w.ty = fly(speedFor(11), t - up); w.sq = 1.04; w.snap = 1.8; w.wob = 0.6; w.face = 'laugh'; w.look = [0, 0];
    hands(w, [[-0.5, -0.3], [0.5, -0.3]], true, 2.2);
  } else if (t < B.exit) {
    // Its personality's own move, looking straight at you; small hops under it.
    const c = t - cheer, hp = hops(c, 0.3, 5);
    w.ty = hp.y; w.sq = hp.sq; w.tilt = -3 * dir * Math.sin((c * Math.PI * 2) / 0.72); w.look = [0, 0];
    if (o.p) { w.pose = [o.p, 1, c > 0.08 ? 1 : 0]; w.snap = 1.4; }
    else { const g = 0.07 * Math.sin((c * Math.PI * 2) / 0.4); hands(w, [[V_UP[0][0] - g, V_UP[0][1] + g], [V_UP[1][0] + g, V_UP[1][1] + g]], true, 1.6); w.face = 'laugh'; }
  } else exitDown(w, t, B.exit);
  void d;
  return w;
}

/** The 10-in-a-row beats (seconds) after its flight (the flight is leapArc's), shared with its scene. */
export const ROW10 = { exit: 1.42, end: 1.66 };
/** Ten in a row, bigger: shoots up from below the screen much higher, past where the number will be, arms out so it
 *  turns slowly; tucks its knees and arms in near the top of the arc and whips round (its momentum kept: a smaller body
 *  turns faster), opens out to slow down; the number bursts in as it falls back past it; looks down and drops; lands hard
 *  on both feet and holds the pose for a breath; hops up and throws both arms up with the head tipped back, bouncing;
 *  then drops away below. Two turns. 1.66 s. Versions: the way it turns (1 the other way), and how it lands (2: fists
 *  forward first). */
export function leap10(t: number, d: number, _R: BendyRig, _T: number, k: number, o: MoveOpts = {}): Want {
  const w = W0(), B = ROW10, A = leapArc(10, k, o.a), v = o.v ?? 0, dir = v === 1 ? -1 : 1;
  const out = 0.3 * A.top, tk0 = A.top - 0.13, tk1 = A.top + 0.08, hit = A.land + 0.07, hold = A.land + 0.25, cheer = hold + 2 * fallTime(18);
  const tuck = smooth((t - tk0) / 0.05) * (1 - smooth((t - tk1) / 0.05));
  const spin = spinMemo(`10|${A.top.toFixed(4)}|${A.land.toFixed(4)}|${v}`, () => spinOf((x) => (x < out ? inertia(0.34) : x < tk0 || x > tk1 ? inertia(0.9) : inertia(0.3, 1)), 0.05, A.land, 720 * dir));
  if (t < A.land) {
    const vy = A.v0 - G * t, sp = spin(t);
    w.ty = A.y0 + fly(A.v0, t); w.yaw = sp.yaw; w.flare = hemIn(vy, sp.w) - 0.12 * tuck;
    w.sq = stretch(vy) - 0.18 * tuck; w.bulge = -0.05 * (1 - tuck) + 0.2 * tuck;
    if (tuck > 0.5) { hands(w, KNEES, false, 3.4); w.snap = 1.9; w.face = 'laugh'; w.look = [0, 0]; }
    else if (t < A.top) { hands(w, t < out ? [[-0.34, 0.95], [0.34, 0.95]] : WIDE, true, 3); w.snap = 1.9; w.face = 'laugh'; w.look = [0, -2]; }
    else { hands(w, WIDE, true, 2.6); w.snap = 1.7; w.face = 'happy'; w.look = [0, 2]; }
  } else if (t < hit) touchDown(w, A.vLand);
  else if (t < hold) {
    // Holds the landing for a breath, low and strong, then the eyes come up to you.
    const q = (t - hit) / (hold - hit);
    w.sq = 0.84 + 0.015 * Math.sin(q * Math.PI); w.bulge = 0.12; w.snap = 1.6; w.dip = 2 * (1 - q); w.face = 'laugh';
    hands(w, v === 2 ? [[0.42, 0.2], [-0.42, 0.2]] : [[-0.78, 0.5], [0.78, 0.5]], v !== 2, 2.4); w.look = q < 0.5 ? [0, 1.5] : [0, 0];
  } else if (t < cheer) {
    // Springs up out of the hold, arms going up.
    const vy = speedFor(18) - G * (t - hold);
    w.ty = fly(speedFor(18), t - hold); w.sq = stretch(vy); w.snap = 2.2; hands(w, V_UP, true, 2.6); w.face = 'laugh'; w.flare = hemIn(vy); w.look = [0, -1];
  } else if (t < B.exit) {
    // Both arms up high, the head tipped back, bouncing on the spot.
    const c = t - cheer, hp = hops(c, 0.28, 9);
    w.ty = hp.y; w.sq = hp.sq; w.dip = -3.5; w.tilt = -2 * dir * Math.sin((c * Math.PI * 2) / 0.56); w.face = 'laugh'; w.look = [0, -2.5];
    const g = 0.06 * Math.sin((c * Math.PI * 2) / 0.28);
    hands(w, [[-0.5 - g, -0.98 + g], [0.5 + g, -0.98 + g]], true, 1.8);
  } else exitDown(w, t, B.exit);
  void d;
  return w;
}

// ---------- the streak's fire day (powerUp.ts on the web, moments/powerScene.ts on the phone)

/** The fire day's beats (ms from its start). The count comes first: the old number slams in and flips over to today's
 *  while the character watches it, blinks and realises; then it crouches and gathers light, springs up as the fire
 *  bursts from its feet, floats up inside the flame turning round once, lands softly and makes its own proud move. */
export const POWER_B = { slam: 120, flip: 560, blink: 800, crouch: 1000, leap: 1700, ignite: 1760, apex: 2020, fall: 2760, land: 3080, done: 3560 };
/** The top of the leap, a share of the moment's stage height (negative is up). */
export const POWER_APEX = -0.24;
/** Box units in one stage height: the character stands 0.54 of the stage tall, 262 units. */
const POWER_U = 262 / 0.54;
const outCubic = (x: number) => 1 - (1 - clamp(x)) ** 3;
/** The fire day's rise (`s` s after it leaves the ground): under the one gravity until the blast, then carried up by the
 *  fire's heat with only a fraction of its weight left, to stop at the top exactly at the beat. Height (box units, up +)
 *  and speed (units/s). */
function riseAt(s: number) {
  const B = POWER_B, T1 = (B.ignite - B.leap) / 1000, T2 = (B.apex - B.ignite) / 1000, Hh = -POWER_APEX * POWER_U;
  const v1 = (Hh - (G * T1 * T1) / 2) / (T1 + T2 / 2), v0 = v1 + G * T1, g1 = v1 / T2;
  if (s < T1) return { h: fly(v0, s), v: v0 - G * s };
  const f = Math.min(T2, s - T1);
  return { h: fly(v0, T1) + v1 * f - (g1 / 2) * f * f, v: v1 - g1 * f };
}
const wobble = (s: number, f = 3, k = 7) => (s < 0 ? 0 : Math.exp(-k * s) * Math.cos(Math.PI * 2 * f * s));

/** The fire day's turn: the blast sets it turning at once and the air slows it (its speed falling away by e every
 *  0.7 s, arms wide), round once by the landing, where its feet stop it. Degrees and degrees a second, `ms` in. */
function fireSpin(ms: number) {
  const B = POWER_B, T = (B.land - B.ignite) / 1000, tau = 0.7, k = 360 / (tau * (1 - Math.exp(-T / tau)));
  const s = (ms - B.ignite) / 1000;
  if (s <= 0) return { yaw: 0, w: 0 };
  if (s >= T) return { yaw: 360, w: 0 };
  return { yaw: k * tau * (1 - Math.exp(-s / tau)), w: k * Math.exp(-s / tau) };
}

/** The character's jump at `t` ms, which the flame round it rides too: height (a share of the stage, negative is up),
 *  squash and stretch, and how hard it trembles. After the landing it stands in its flames, breathing (every 2.6 s). */
export function powerPose(t: number) {
  const B = POWER_B;
  let y = 0, sx = 1, sy = 1, tr = 0;
  if (t < B.crouch) {
    // Standing, watching the number: breathing a little; a small start of surprise just after the blink.
    sy = 1 + 0.012 * Math.sin(t / 140);
    if (t > B.blink + 80) { const s = (t - B.blink - 80) / 1000; y = -0.012 * Math.sin(Math.min(1, s / 0.12) * Math.PI); sy += 0.04 * wobble(s, 4, 9); }
  } else if (t < B.leap) {
    // Crouch: squashes down, trembling harder as it gathers.
    const e = outCubic((t - B.crouch) / 300);
    sy = 1 - 0.2 * e; sx = 1 + 0.13 * e; y = 0.015 * e;
    tr = clamp((t - B.crouch) / (B.leap - B.crouch)) ** 1.6 * 3.4;
  } else if (t < B.apex) {
    // Springs up under the one gravity, stretched by its speed; at the blast the fire's rising heat takes most of its
    // weight and carries it on up, slowing gently to the top (a lighter pull, as a balloon's).
    const r = riseAt((t - B.leap) / 1000);
    y = -r.h / POWER_U; sy = stretch(r.v); sx = 1 / Math.sqrt(sy);
  } else if (t < B.fall) {
    // Floats inside the flame, bobbing a little: the blast's jolt first, then a slow rise and fall.
    const s = (t - B.apex) / 1000;
    // (the bob starts and ends still, so the rise flows into it and it flows into the descent)
    y = POWER_APEX - 0.009 * (1 - Math.cos(Math.min(1, s / ((B.fall - B.apex) / 1000)) * Math.PI * 2));
    sy = 1 + 0.06 * wobble(s, 3, 6); sx = 1 - 0.04 * wobble(s, 3, 6);
  } else if (t < B.land) {
    // Comes down softly, slowing before the ground (a float down, not a drop).
    const p = clamp((t - B.fall) / (B.land - B.fall)), e = 0.55 * p * p * (3 - 2 * p) + 0.45 * p * p;
    y = POWER_APEX * (1 - e);
    sy = 1 + 0.05 * Math.sin(Math.PI * p); sx = 1 - 0.03 * Math.sin(Math.PI * p);
  } else if (t < B.done + 400) {
    // A soft landing: a small squash that springs back.
    const s = (t - B.land) / 1000;
    sy = 1 - 0.12 * wobble(s, 2.6, 6); sx = 1 + 0.08 * wobble(s, 2.6, 6);
  } else {
    // Stands in its flames, breathing (calm once the moment has made its point).
    const b = Math.sin(((t - B.done - 400) / 2600) * Math.PI * 2);
    sy = 1 + 0.018 * b; sx = 1 - 0.011 * b;
  }
  return { y, sx, sy, tr };
}

/** Hands for the fire day: cupped low in front (gathering light), fists drawn in to the chest (charging), flung wide and
 *  up as the fire catches. */
const CUP: number[][] = [[0.42, 0.64], [-0.42, 0.64]];
const CHEST: number[][] = [[0.52, 0.28], [-0.52, 0.28]];
const BURST: number[][] = [[-0.96, -0.5], [0.96, -0.5]];

/** The streak's fire day. It looks down at the count under it as the old number slams in, its eyes following it as it
 *  flips over to today's; blinks, and gives a small start, wide-eyed, looking at you. Then it sinks into a crouch with its
 *  eyes closed, gathering light in cupped hands that close into fists at its chest as it trembles harder, the robe
 *  lifting as if warm air rose under it; springs up stretched thin as the fire bursts up from its feet; floats inside the
 *  flame with its arms flung wide, turning round once slowly, the robe flared; comes down softly; looks at you and makes
 *  its personality's own proud move (`o.p`); then lowers its arms and stands burning, breathing. `k` the aura level
 *  (1–5): higher levels gather deeper and burst wider. Its height and squash are powerPose()'s, as the flame's, so it
 *  never comes away from its fire. 6.2 s, held after its arc (the moment's words come in meanwhile). Versions: which way
 *  it turns (1 the other way), 2: one fist raised in the float. */
export function power(t: number, d: number, _R: BendyRig, _T: number, k: number, o: MoveOpts = {}): Want {
  const w = W0(), B = POWER_B, ms = t * 1000, p = powerPose(ms), g = (Math.max(1, Math.min(5, k || 1)) - 1) / 4;
  const v = o.v ?? 0, dir = v === 1 ? -1 : 1;
  w.ty = -p.y * POWER_U;
  w.sq = p.sy; w.bulge = Math.max(0, 1 - p.sy) * 0.9;
  if (p.tr) { w.tx = p.tr * 0.9 * Math.sin(t * Math.PI * 2 * 17); w.tilt = p.tr * 0.5 * Math.sin(t * Math.PI * 2 * 13 + 1); }
  if (ms < B.crouch) {
    // Watching the count under the stage: the eyes go down first, the head follows a beat later; the eyes bob with the
    // flip; a blink; then the small start, eyes wide, looking straight at you.
    if (ms < B.slam + 30) { w.face = 'happy'; w.look = [0, 0]; return w; }
    if (ms < B.blink) {
      const flip = ms > B.flip && ms < B.flip + 130 ? 1 : 0;
      w.look = [0, flip > 0.35 ? 1 : 2]; w.face = 'happy';
      w.dip = 2.2 * smooth((ms - B.slam - 90) / 200); w.tilt = -2 * dir * smooth((ms - B.slam - 90) / 260);
      hands(w, LOW, false, 1.4);
      return w;
    }
    if (ms < B.blink + 80) { w.face = 'calm'; w.dip = 2; w.look = [0, 2]; return w; }
    w.face = 'wow'; w.look = [0, 0]; w.dip = -1.5; hands(w, [[-0.55, 0.42], [0.55, 0.42]], true, 2.2); w.snap = 2;
    return w;
  }
  if (ms < B.leap) {
    // Gathering: eyes closed, cupped hands then fists at the chest; the robe lifts as warm air rises under it, fluttering.
    const e = (ms - B.crouch) / (B.leap - B.crouch);
    if (e < 0.42) { hands(w, CUP, true, 2); w.face = 'calm'; w.dip = 2 * smooth(e / 0.42); }
    else { hands(w, CHEST, false, 2.6 + 0.6 * g); w.face = 'dua'; w.dip = 2 + 3 * smooth((e - 0.42) / 0.3) + 2 * g; }
    w.sq -= 0.04 * g * smooth(e); w.snap = 2.2;
    w.flare = 0.26 * smooth(e) * (1 + 0.25 * Math.sin(ms / 1000 * Math.PI * 2 * 7));
    return w;
  }
  if (ms < B.ignite + 120) {
    // Springs up: arms flung up, the hem pressed in by the rush of air, then blown out by the blast, which sets it turning.
    const sp = fireSpin(ms);
    hands(w, V_UP, true, 2.8); w.snap = 2; w.face = 'wow'; w.yaw = dir * sp.yaw; w.look = [0, -2];
    w.flare = ms < B.ignite ? hemIn(riseAt((ms - B.leap) / 1000).v) : 0.42;
    return w;
  }
  if (ms < B.fall) {
    // Floats in the flame, arms wide and waving, laughing, turning round once slowly (the face kept through the turn).
    const s = (ms - B.ignite) / 1000, wv = 0.06 * Math.sin(s * Math.PI * 2 / 0.42);
    let b = BURST.map(([x, y], i) => [x * (1 + 0.08 * g) + (i ? wv : -wv), y - 0.06 * g + Math.abs(wv)]);
    if (v === 2) b = dir > 0 ? [b[0], [0.5, -0.95]] : [[-0.5, -0.95], b[1]];
    hands(w, b, true, s < 0.12 ? 2.8 : 1.8); w.snap = s < 0.12 ? 2.4 : 1.5; w.face = 'laugh';
    w.bend = 3 * Math.sin(s * Math.PI * 2 / 0.7);
    const sp = fireSpin(ms);
    w.yaw = dir * sp.yaw; w.flare = 0.3 + 0.04 * Math.sin(s * Math.PI * 2 / 0.9) + hemIn(0, sp.w); w.look = [0, 0];
    return w;
  }
  if (ms < B.land) { const sp = fireSpin(ms); hands(w, WIDE, true, 2); w.face = 'happy'; w.snap = 1.5; w.yaw = dir * sp.yaw; w.flare = 0.24 + hemIn(0, sp.w); w.look = [0, 1.5]; return w; }
  const s = (ms - B.land) / 1000, pz = 780;
  if (s < 0.1) { hands(w, LOW, true, 2.2); w.snap = 2; w.face = 'happy'; w.dip = 2; w.flare = 0.18; w.look = [0, 0]; return w; }
  if (s * 1000 < 100 + pz) {
    // Looks at you and makes its own proud move (its personality's), a small sway under it.
    const c = s - 0.1, sw = Math.sin(c * Math.PI * 2 / 1.4);
    w.look = [0, 0]; w.tilt = -2 * dir * sw;
    if (o.p) { w.pose = [o.p, 1, c > 0.08 ? 1 : 0]; w.snap = 1.4; }
    else { const wv = 0.07 * Math.sin(c * Math.PI * 2 / 0.4); hands(w, [[V_UP[0][0] - wv, V_UP[0][1] + wv], [V_UP[1][0] + wv, V_UP[1][1] + wv]], true, c < 0.2 ? 2.2 : 1.6); w.face = 'laugh'; }
    return w;
  }
  // Lowers its arms and stands burning, smiling, breathing; blinks now and then (the idle takes over when the move ends).
  const after = s * 1000 - 100 - pz;
  w.face = after < 1200 ? 'happy' : (after % 2400 > 2280 ? 'calm' : '');
  void d;
  return w;
}

/** The big moves by name, as Cmd.g (bendyStage.ts). */
export const MOVES: Record<string, Move> = { leap5, leap10, power };
export const MOVE_MS: Record<string, number> = { leap5: 1520, leap10: 1660, power: 6200 };
