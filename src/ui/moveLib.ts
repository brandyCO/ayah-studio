// The move library (owner 2026-12-23: "come up with specific actions, creative actions, creative moves", "use them
// anywhere and everywhere", "you have to be creative. I really mean it"). Each move is a short piece of acting for the
// user's own character, played by the bendy player (bendy.ts `Want`, frame by frame) and by the phone from the same
// numbers (stageActor.ts trackOf). Every move keeps the one gravity (physics.ts): a body in the air cannot start or stop
// turning by itself, so every spin starts at the push and changes speed only as the arms and knees go in or out.
//
// Air moves: the character comes up from below the edge of the screen already flying, does one thing in the air at the
// top of its arc and falls straight back out of the bottom: never a landing, never a fade (owner 2026-12-23: "he comes
// up without fading in from outside of the screen view, does the move in the air, and comes down"). Ten in a row plays
// the bigger version of the same move. Each move tells the scene its beats (airBeats) so the number, the sparks and the
// light answer what the body does: the uppercut punches the number in, the toss throws it up, the claps spark.
import { W0, type Want } from './bendy';
import { G, fly, hands, hemIn, inertia, smooth, speedFor, spinMemo, spinOf, stretch } from './physics';

/** The air moves, in the order their versions count (a version past the list's length is the same move mirrored). */
export const AIR = ['salto', 'pirouette', 'star', 'cartwheel', 'dive', 'clap', 'uppercut', 'oops', 'toss', 'hug'] as const;
export type AirName = (typeof AIR)[number];
export const AIR_VERSIONS = AIR.length * 2;
/** The move and its side for a version. */
export const airOf = (v: number) => ({ name: AIR[((v % AIR.length) + AIR.length) % AIR.length], dir: v >= AIR.length ? -1 : 1 });

/** One flight under the one gravity: it leaves `k` units below its ground (all of it under the screen's edge) already
 *  at the speed that takes it to `a` above its ground, and falls back the same way. `top` the moment it stops rising,
 *  `T` the moment it is back where it left (s). */
export interface AirArc { y0: number; v0: number; top: number; T: number; apex: number }
export function airArc(k: number, a: number): AirArc {
  const y0 = -Math.max(1, k), v0 = speedFor(a - y0), top = v0 / G;
  return { y0, v0, top, T: 2 * top, apex: a };
}
/** Its height (units above its ground, the figure's feet) `s` s in. */
export const airY = (A: AirArc, s: number) => A.y0 + fly(A.v0, s);

// Hands, in arm lengths from each shoulder (screen left, screen right; y − is up).
const V_UP = [[-0.55, -0.86], [0.55, -0.86]];
const WIDE = [[-0.9, -0.28], [0.9, -0.28]];
const KNEES = [[0.3, 0.86], [-0.3, 0.86]];
const CROSS = [[0.5, 0.26], [-0.5, 0.26]];
const TADA = [[-0.98, -0.36], [0.98, -0.36]];
const PENCIL = [[-0.1, -1.03], [0.1, -1.03]];
const STAR = [[-0.96, -0.54], [0.96, -0.54]];
const SIDES = [[-0.16, 1], [0.16, 1]];
const OVER = [[0.05, -1.05], [-0.05, -1.05]];
const ORB = [[0.3, 0.36], [-0.3, 0.36]];
const lerp = (a: number[][], b: number[][], q: number) => a.map((h, i) => [h[0] + (b[i][0] - h[0]) * q, h[1] + (b[i][1] - h[1]) * q]);
/** A bump 0 → 1 → 0 over `w` s centred on `c`. */
const bump = (s: number, c: number, w: number) => { const x = (s - c) / w; return Math.abs(x) >= 1 ? 0 : 0.5 + 0.5 * Math.cos(Math.PI * x); };
/** Rising, then falling, on the arc: stretched by its speed, the hem pressed in going up and lifted coming down. */
function flight(w: Want, A: AirArc, s: number) {
  const vy = A.v0 - G * s;
  w.ty = airY(A, s); w.sq = stretch(vy); w.flare = hemIn(vy); w.snap = 1.9;
  return vy;
}

type Air = (w: Want, s: number, A: AirArc, dir: number, big: boolean) => void;

/** Side somersault: it turns side-on as it rises, arms flung up; tucks its knees in with its hands and whips over once
 *  (ten: twice), the tuck making it turn fast; opens out with its arms up, which slows the turn so it comes upright as it
 *  falls, and turns back to you, laughing, on its way out. Seen from the side, so the flip is a true one. */
const salto: Air = (w, s, A, dir, big) => {
  const T = A.T, vy = flight(w, A, s);
  const t0 = (big ? 0.26 : 0.3) * T, t1 = (big ? 0.74 : 0.68) * T;
  const tuck = smooth((s - t0) / 0.05) * (1 - smooth((s - t1) / 0.06));
  // (the turn starts at the push, under the screen: slow while it is stretched out, three times faster tucked, slow
  // again as it opens; all of it one spin, its momentum kept)
  const sp = spinMemo(`salto|${T.toFixed(4)}|${big}`, () => spinOf((x) => (x < t0 ? 3.2 : x < t1 ? 1 : 3.6), 0.02, T, big ? 720 : 360, 0.06));
  w.rot = sp(s).yaw * dir;
  w.yaw = 90 * dir * smooth((s - 0.13 * T) / (0.13 * T)) * (1 - smooth((s - t1) / (0.16 * T)));
  w.sq -= 0.2 * tuck; w.bulge = -0.04 * (1 - tuck) + 0.2 * tuck; w.flare -= 0.14 * tuck;
  if (tuck > 0.5) { hands(w, KNEES, false, 3.4); w.face = 'laugh'; w.look = [0, 0]; }
  else { hands(w, V_UP, true, s < t0 ? 3 : 2.6); w.face = 'laugh'; w.look = [0, s < t0 ? -2 : -1]; }
  void vy;
};

/** Pirouette: comes up spinning with its arms crossed tight at its chest (small, so it whips round), flings them out
 *  wide at the top as it comes round to you: the open arms slow the spin right down (its momentum kept, as a skater's),
 *  a "ta-da" facing you with the robe flared from the spin; then arms up, drifting on round as it drops. Twice round
 *  before the ta-da (ten: three times). */
// (after the ta-da the arms go up and in again, so the turn speeds up and drills out of the bottom: inertia, not a push)
const pirouette: Air = (w, s, A, dir, big) => {
  const T = A.T, vy = flight(w, A, s), out = 0.45 * T, ref = 0.53 * T;
  const sp = spinMemo(`pir|${T.toFixed(4)}|${big}`, () => spinOf((x) => (x < out ? inertia(0.15, 1) : x < 0.68 * T ? 6 : 1.7), 0.02, T, big ? 1080 : 720, 0.05, ref));
  const r = sp(s);
  w.yaw = r.yaw * dir; w.flare = hemIn(vy, r.w);
  const tada = bump(s, ref + 0.02 * T, 0.12 * T);
  w.sc = 1 + 0.05 * tada;
  if (s < out) { hands(w, CROSS, false, 3.2); w.bulge = -0.03; w.face = 'laugh'; w.look = [0, -1]; }
  else if (s < 0.68 * T) { hands(w, TADA, true, 3.6); w.snap = 2.2; w.face = 'laugh'; w.look = [0, 0]; w.dip = -2 * tada; }
  else { hands(w, V_UP, true, 2.4); w.face = 'happy'; w.look = [0, -2]; }
};

/** Starburst: rises thin as a pencil, arms straight up together; bursts open at the top into a star, arms and feet flung
 *  wide (the robe flared out), eyes wide for a blink and then laughing, while a ring of light bursts out round it; snaps
 *  back into the pencil and drops straight out. Ten: the whole jump turns once round in the picture (a wheel), slower
 *  while it is a star. */
const star: Air = (w, s, A, dir, big) => {
  const T = A.T, vy = flight(w, A, s);
  const a = (big ? 0.38 : 0.42) * T, b = (big ? 0.64 : 0.6) * T;
  const op = (x: number) => smooth((x - a) / 0.035) * (1 - smooth((x - b) / 0.05));
  const o = op(s);
  hands(w, o > 0.5 ? STAR : PENCIL, true, 3.6); w.snap = 2.2;
  w.sq = stretch(vy) * (1 - o) + 0.94 * o; w.bulge = 0.05 * o; w.flare = hemIn(vy) * (1 - o) - 0.18 * (1 - o) * (s < a ? 1 : 0) + 0.5 * o;
  w.sc = 1 + 0.1 * o; if (o < 0.5) { w.sq = Math.max(w.sq, 1.08); w.bulge = -0.06; }
  w.face = o > 0.5 ? (s < a + 0.06 ? 'wow' : 'laugh') : 'laugh'; w.look = o > 0.5 ? [0, 0] : [0, -2];
  if (big) w.rot = dir * spinMemo(`star|${T.toFixed(4)}`, () => spinOf((x) => (op(x) > 0.5 ? 2.6 : 1.4), 0.03, T, 360, 0.05))(s).yaw;
};

/** Rainbow: comes in low from one side and flies across the screen in an arc doing an aerial cartwheel, arms and feet
 *  wide like the spokes of a wheel (upside down at the top), out at the other side. Ten: twice round, higher. */
const cartwheel: Air = (w, s, A, dir, big) => {
  const T = A.T, p = s / T;
  flight(w, A, s);
  w.tx = dir * (big ? 165 : 145) * (2 * p - 1);
  w.rot = dir * (big ? 720 : 360) * p;
  hands(w, STAR, true, 2.8); w.flare = 0.34; w.sq = 0.97; w.bulge = 0.03; w.face = 'laugh'; w.look = [0, 0];
};

/** Dive: shoots up straight as a pencil, arms by its sides and looking up, already leaning a little into its dive; at
 *  the top it folds sideways at the waist (it turns over faster folded), stretches out head first with its arms past
 *  its head and plunges out of the bottom of the screen drifting across, the scene splashing light where it goes in.
 *  Ten: a full twist on the way down. Facing you all the way (the arms show). */
const dive: Air = (w, s, A, dir, big) => {
  const T = A.T, vy = flight(w, A, s), pk = 0.4 * T, pe = pk + 0.14 * T;
  const sp = spinMemo(`dive|${T.toFixed(4)}`, () => spinOf((x) => (x < pk ? 4 : x < pe ? 1 : 3.2), 0.02, T, 196, 0.05));
  w.rot = dir * sp(s).yaw;
  w.tx = dir * 46 * (s / T - 0.3);
  if (big) w.yaw = 360 * dir * smooth((s - 0.6 * T) / (0.28 * T));
  if (s < 0.34 * T) { hands(w, SIDES, false, 2.6); w.face = 'happy'; w.look = [0, -2.5]; w.flare -= 0.12; }
  else if (s < pk) { hands(w, V_UP, true, 3); w.face = 'laugh'; w.look = [dir * 2, -1]; }
  else if (s < pe) { hands(w, [[0.3, 0.9], [-0.3, 0.9]], true, 3.6); w.bend = 9 * dir; w.sq = 0.88; w.bulge = 0.1; w.face = 'wow'; w.look = [0, 2]; }
  else { hands(w, V_UP, true, 3); w.sq = stretch(vy); w.face = 'laugh'; w.look = [0, -2.5]; w.flare = -0.2; }
};

/** The claps' moments (shares of the flight). */
export const CLAPS = (big: boolean) => (big ? [0.4, 0.48, 0.56] : [0.44, 0.54]);
/** Clap-clap: rises with its arms flung up and at the top claps in front of its chest, twice (ten: three times): the
 *  hands slam together and bounce apart, the body giving a little with each, a spark of light and a tick you feel at
 *  every clap; then it throws its arms wide to you and drops out. */
const clap: Air = (w, s, A, dir, big) => {
  const T = A.T, cs = CLAPS(big), p = s / T;
  flight(w, A, s);
  const k = cs.reduce((m, c) => Math.max(m, bump(p, c, 0.035)), 0);
  if (p < cs[0] - 0.08) { hands(w, V_UP, true, 2.8); w.face = 'laugh'; w.look = [0, -2]; }
  else if (p < cs[cs.length - 1] + 0.04) {
    // (together on each beat, apart between: the drawn clap pose, then the open hands)
    if (cs.some((c) => p > c - 0.022 && p < c + 0.014)) w.pose = ['clap', 1, 1];
    else hands(w, [[-0.5, -0.3], [0.5, -0.3]], true, 4);
    w.snap = 2.6; w.face = 'laugh'; w.look = [0, 0]; w.sq -= 0.05 * k; w.dip = 2 * k;
  } else { hands(w, TADA, true, 2.6); w.face = 'happy'; w.look = [0, 0]; }
  w.tilt = 3 * dir * Math.sin(p * Math.PI * 2);
};

/** Uppercut: comes up with one fist pulled back low, the other guarding, and punches straight up at the top of the
 *  arc: the number bursts in where the fist hits it; holds the fist up for a beat, then both arms up, looking up at what
 *  it did. Ten: a corkscrew uppercut, the whole body turning once into the punch. */
export const PUNCH = 0.47;
const uppercut: Air = (w, s, A, dir, big) => {
  const T = A.T, vy = flight(w, A, s), hit = PUNCH * T, go = hit - 0.12 * T;
  const fist = dir > 0 ? 1 : 0, other = 1 - fist, sx = dir;
  const h: number[][] = [[0, 0], [0, 0]];
  if (s < go) { h[fist] = [0.24 * sx, 0.5]; h[other] = [0.2 * sx, 0.16]; w.bend = -5 * dir; w.tilt = -4 * dir; w.face = 'laugh'; w.look = [0, -2.5]; }
  else if (s < hit + 0.16 * T) { h[fist] = [0.08 * sx, -1.3]; h[other] = [-0.5 * sx, 0.42]; w.bend = 7 * dir; w.tilt = 6 * dir; w.face = 'laugh'; w.look = [0, -3]; w.sq = Math.max(w.sq, 1.12); w.arm = 4.2; }
  else { h[0] = V_UP[0]; h[1] = V_UP[1]; w.face = 'laugh'; w.look = [0, -2.5]; }
  w.hands = h; w.open = s < hit + 0.16 * T ? [false, false] : [true, true]; if (s >= go) w.snap = 2.4;
  if (big) {
    const sp = spinMemo(`upc|${T.toFixed(4)}`, () => spinOf((x) => (x < hit + 0.02 * T ? 0.9 : 3), 0.03, T, 360, 0.05, hit));
    const r = sp(s); w.yaw = dir * r.yaw; w.flare = hemIn(vy, r.w);
  }
};

/** Oops, too high: shoots up happily, arms up, then at the top realises how high it is: eyes wide, it looks straight
 *  down and windmills its arms (which does nothing at all in the air: one gravity), wobbling; catches itself, grins at
 *  you a little sheepishly and gives you a thumbs up all the way down. Ten: it goes higher and windmills harder. */
const oops: Air = (w, s, A, dir, big) => {
  const T = A.T, p = s / T;
  flight(w, A, s);
  if (p < 0.4) { hands(w, V_UP, true, 2.8); w.face = 'laugh'; w.look = [0, -2]; return; }
  if (p < 0.47) { hands(w, WIDE, true, 3.4); w.face = 'wow'; w.look = [0, 3.5]; w.sq = 0.95; w.tilt = 3 * dir; return; }
  if (p < 0.66) {
    const th = ((p - 0.47) * T) * Math.PI * 2 * (big ? 6.5 : 5.2), r = 0.7;
    w.hands = [[-0.35 - r * Math.cos(th), -0.2 - r * Math.sin(th)], [0.35 + r * Math.cos(th), -0.2 - r * Math.sin(th)]];
    w.open = [true, true]; w.arm = 4.4; w.snap = 1.6;
    w.tilt = 7 * dir * Math.sin(th * 0.5); w.bend = 4 * Math.sin(th); w.face = 'wow'; w.look = [0, 3.5];
    return;
  }
  w.pose = ['thumb', 1, p > 0.7 ? 1 : 0]; w.face = 'laugh'; w.look = [0, 0]; w.tilt = -4 * dir; w.snap = 1.6;
};

/** Toss: comes up holding a ball of light cupped in front of it (the scene draws the light in its hands), and at the
 *  top throws it straight up with both arms: the light flies on up, slows and bursts into the number. It watches it go,
 *  arms up, and drops out laughing. */
export const TOSS = 0.42;
/** Where the ball leaves its hands, above its feet (units). */
export const TOSS_UP = 286;
const toss: Air = (w, s, A, _dir, big) => {
  const T = A.T, rel = TOSS * T;
  flight(w, A, s);
  if (s < rel - 0.08 * T) { hands(w, ORB, true, 2.6); w.face = 'happy'; w.look = [0, -1]; }
  else if (s < rel - 0.03 * T) { hands(w, [[0.26, 0.6], [-0.26, 0.6]], true, 3.4); w.sq -= 0.05; w.bulge = 0.05; w.face = 'happy'; w.look = [0, -2]; }
  else { hands(w, V_UP, true, 4); w.snap = 2.4; w.face = s < rel + 0.12 * T ? 'laugh' : 'wow'; w.look = [0, -3.5]; w.dip = -3; }
  void big;
};

/** When the hug comes (share of the flight). */
export const HUG = [0.4, 0.62];
/** Big hug: comes up with its arms flung wide open and at the top wraps them round itself in a big warm hug, eyes
 *  closed, rocking side to side as if it could not hold in how happy it is; lets go, arms wide to you again, and drops
 *  out smiling. Ten: it rocks three times and squeezes tighter. */
const hug: Air = (w, s, A, dir, big) => {
  const T = A.T, p = s / T, [a, b] = HUG;
  flight(w, A, s);
  if (p < a) { hands(w, TADA, true, 2.8); w.face = 'laugh'; w.look = [0, -1]; w.flare += 0.1; return; }
  if (p < b) {
    const q = (p - a) / (b - a), rock = Math.sin(q * Math.PI * (big ? 3 : 2)) * (1 - 0.3 * q);
    w.pose = ['hug', 1, 1]; w.face = 'peace'; w.look = [0, 0];
    w.tilt = (big ? 9 : 7) * dir * rock; w.bend = 4 * dir * rock;
    // (the squeeze: shorter and rounder as it holds on)
    const sq = Math.sin(Math.min(1, q * 3) * Math.PI * 0.5);
    w.sq = Math.min(w.sq, 1) - (big ? 0.07 : 0.05) * sq; w.bulge = (big ? 0.08 : 0.06) * sq; w.dip = 2 * sq; w.snap = 1.8;
    return;
  }
  hands(w, WIDE, true, 3); w.face = 'happy'; w.look = [0, 0];
};

const MOVES_AIR: Record<AirName, Air> = { salto, pirouette, star, cartwheel, dive, clap, uppercut, oops, toss, hug };

/** The player places a flying character with its ground this far above the top of the flight (units), so its feet
 *  never come back to that ground: no shadow is ever drawn under a body in the air. */
export const AIR_TOP = 6;
/** An air move as the player asks for it: `t` s in, `k` how far below its ground it starts (all of it under the screen's
 *  edge), `o.a` the top of its arc, `o.v` which move (airOf). After the flight it keeps falling, out of sight. Heights
 *  are measured from the top of the flight (AIR_TOP above it), always below that ground. */
export function air(n: 5 | 10, t: number, k: number, o: { v?: number; a?: number }): Want {
  const w = W0(), A = airArc(k > 1 ? k : 560, o.a ?? (n === 10 ? 260 : 150)), { name, dir } = airOf(o.v ?? 0);
  MOVES_AIR[name](w, Math.min(t, A.T + 0.3), A, dir, n === 10);
  if (t > A.T + 0.3) w.ty = airY(A, t);
  w.ty -= A.apex + AIR_TOP;
  return w;
}

// ---------- what the scene answers with (rowScene.ts): heights in units above the figure's ground, x right of its middle
export interface AirBurst { t: number; x: number; y: number; n: number; p: number; ring?: boolean }
export interface AirBeats {
  /** When the number arrives (s), and whether a hit brings it (a flash, a harder burst). */
  num: number; hit: boolean;
  /** Sparks (and a ring of light) the body throws off. */
  bursts: AirBurst[];
  /** Speed lines under it on the way up (not for a move that crosses the screen). */
  lines: boolean;
  /** The ball of light it tosses: from its hands at `from` to the number at `to` (s), `at(s)` where it is (x, y). */
  orb: { from: number; to: number; at: (s: number) => number[] } | null;
  /** When it dives out of the bottom of the screen (s): the splash. */
  splash: number;
}
/** The beats of version `v` for a flight `A`, the number's middle `numUp` units above the figure's ground and the
 *  screen's bottom edge `bottom` units below it. */
export function airBeats(v: number, big: boolean, A: AirArc, numUp: number, bottom: number): AirBeats {
  const { name, dir } = airOf(v), T = A.T, y = (s: number) => airY(A, s);
  const out: AirBeats = { num: A.top, hit: false, bursts: [], lines: name !== 'cartwheel', orb: null, splash: -1 };
  if (name === 'star') { const a = (big ? 0.38 : 0.42) * T; out.bursts.push({ t: a, x: 0, y: y(a) + 130, n: big ? 40 : 26, p: big ? 1 : 0.8, ring: true }); }
  if (name === 'clap') for (const c of CLAPS(big)) out.bursts.push({ t: c * T, x: 0, y: y(c * T) + 140, n: 12, p: 0.55 });
  // (the hug: a soft glow of hearts' light round it as it lets go)
  if (name === 'hug') { const b = HUG[1] * T; out.bursts.push({ t: b, x: 0, y: y(b) + 130, n: big ? 22 : 14, p: 0.6 }); }
  if (name === 'uppercut') { const h = PUNCH * T; out.num = h; out.hit = true; out.bursts.push({ t: h, x: 10 * dir, y: y(h) + 300, n: big ? 30 : 20, p: 0.9 }); }
  if (name === 'toss') {
    // Let go at the top of the throw from its raised hands, with just the speed that brings it to rest at the number.
    const r = TOSS * T, y0 = y(r) + TOSS_UP, vr = speedFor(Math.max(60, numUp - y0)), arrive = r + vr / G;
    out.num = arrive; out.hit = true;
    out.orb = { from: r, to: arrive, at: (s) => [0, y0 + fly(vr, Math.max(0, s - r))] };
  }
  if (name === 'dive') {
    // Head first, the top of its head (and the hands beside it) ~60 under its feet' height reaches the edge.
    for (let s = A.top; s < T + 0.4; s += 1 / 120) if (y(s) - 60 < -bottom) { out.splash = s; break; }
  }
  return out;
}
