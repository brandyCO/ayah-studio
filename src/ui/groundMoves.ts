// Ground moves (owner 2026-12-23: "it could be ground moves, it could be anywhere or anything … there are no limits";
// most moments still only had the character's small wave, hop and cheer). Each is a short piece of whole-body acting that
// starts and ends standing still on its own spot, so any moment can play one where its character stands: a chest, a gift,
// the end of a lesson, a friend, a mistake, a quiet moment on the path. All of it under the one gravity (physics.ts):
// every hop rises and falls at G, every landing squashes as deep as the fall was fast, a turn in the air keeps its
// momentum (it only speeds up or slows down as the arms and knees go in or out), and the hem and arms trail the body.
// Turns are drawn from real turned pictures (Want.yaw), never a flat picture squeezed. Faces stay calm after a mistake,
// never sad; no star eyes or blush (men).
import { W0, type Want } from './bendy';
import { G, fly, hands, hemIn, inertia, smooth, speedFor, spinMemo, spinOf, squashFor, stretch } from './physics';

/** The moves, in the order their versions count (a version past the list's length is the same move mirrored). */
export const GROUND = ['twirl', 'backflip', 'boing', 'shakeoff', 'stretch', 'closer', 'drumroll', 'joy', 'wobble', 'trophy'] as const;
export type GroundName = (typeof GROUND)[number];
/** How long each lasts (ms): it stands still again by then. */
export const GROUND_MS: Record<GroundName, number> = { twirl: 1500, backflip: 1750, boing: 1700, shakeoff: 1500, stretch: 2300, closer: 2000, drumroll: 1750, joy: 1500, wobble: 1800, trophy: 1850 };

// Hands, in arm lengths from each shoulder (screen left, screen right; y − is up).
const V_UP = [[-0.55, -0.86], [0.55, -0.86]];
const WIDE = [[-0.9, -0.28], [0.9, -0.28]];
const KNEES = [[0.3, 0.86], [-0.3, 0.86]];
const CROSS = [[0.5, 0.26], [-0.5, 0.26]];
const TADA = [[-0.98, -0.36], [0.98, -0.36]];
const STAR = [[-0.96, -0.54], [0.96, -0.54]];
const SIDES = [[-0.16, 1], [0.16, 1]];
const OVER = [[0.12, -1.02], [-0.12, -1.02]];
const BACK = [[-0.42, 0.9], [0.42, 0.9]];
const mirror = (h: number[][], dir: number) => (dir < 0 ? [[-h[1][0], h[1][1]], [-h[0][0], h[0][1]]] : h);
/** A bump 0 → 1 → 0 over `w` s centred on `c`. */
const bump = (s: number, c: number, w: number) => { const x = (s - c) / w; return Math.abs(x) >= 1 ? 0 : 0.5 + 0.5 * Math.cos(Math.PI * x); };
/** A spring let go at 0: 1, then swinging past and settling (`k` how fast it dies, `f` its swings a second). */
const ring = (x: number, k = 9, f = 2.3) => (x < 0 ? 0 : Math.exp(-k * x) * Math.cos(Math.PI * 2 * f * x));
/** Eases out of a held pose into standing still over the last `w` s. */
const tail = (s: number, d: number, w = 0.28) => 1 - smooth((s - (d - w)) / w);

/** A hop from the ground at `a` s, `h` units high: while in the air its height, stretched by its speed, the hem pressed in
 *  going up and lifted coming down. `T` its time in the air, `v` its speed when it lands. */
function hop(w: Want, s: number, a: number, h: number) {
  const v0 = speedFor(h), T = (2 * v0) / G, f = s - a;
  if (f < 0 || f > T) return { air: false, T, v: v0, f };
  const vy = v0 - G * f;
  w.ty = fly(v0, f); w.sq = stretch(vy); w.flare = hemIn(vy); w.snap = 1.9;
  return { air: true, T, v: v0, f };
}
/** After landing at `L` at speed `v`: the knees give in a squash as deep as the fall was fast, then spring back past and
 *  settle; the hem, still falling, swings in and out (the player's own inertia carries it too). */
function land(w: Want, s: number, L: number, v: number, k = 11) {
  const x = s - L;
  if (x < 0) return 0;
  const r = ring(x, k, 2.4), d = 1 - squashFor(v);
  w.sq = Math.min(w.sq, 1 - d * r); w.bulge = Math.max(w.bulge, d * 0.62 * r); w.snap = Math.max(w.snap, 2.6);
  return r;
}
/** Leans the whole body `deg` clockwise about its feet (turned about the middle of the body, then moved back so the feet
 *  stay planted where they were). */
function lean(w: Want, deg: number) {
  const r = (deg * Math.PI) / 180;
  w.rot += deg; w.tx += 90 * Math.sin(r); w.ty -= 90 * (1 - Math.cos(r));
}
/** Gathering for a jump: knees bent, the body short and round, the head down a little. */
function crouch(w: Want, q: number) { w.sq = 1 - 0.15 * q; w.bulge = 0.11 * q; w.dip = 2 * q; w.snap = 2.2; }

type Ground = (w: Want, s: number, dir: number) => void;

/** Spin and ta-da: winds up with its arms crossed to one side, springs into a small hop and whips round once in the air
 *  (arms tight, so it turns fast), and lands facing you with its arms flung wide, the robe swinging out from the spin and
 *  back; a laugh, then it lets the arms down. */
const twirl: Ground = (w, s, dir) => {
  const a = 0.22, H = 115, h = hop(w, s, a, H), L = a + h.T;
  // (one turn, pushed off as it leaves the ground and stopped by the feet: in the air it spins at the speed its crossed
  // arms allow)
  const sp = spinMemo(`twirl|${L.toFixed(4)}`, () => spinOf(() => inertia(0.15, 0.4), a, L, 360, 0.06));
  const r = sp(s);
  w.yaw = r.yaw * dir;
  if (s < a) {
    const q = smooth(s / a);
    crouch(w, q); hands(w, mirror([[0.2, 0.3], [-0.65, 0.18]], dir), false, 2.6);
    w.tilt = -4 * dir * q; w.bend = -3 * dir * q; w.face = 'happy'; w.look = [2 * dir, 0];
  } else if (h.air) {
    hands(w, CROSS, false, 3.4); w.bulge = -0.03; w.face = 'laugh'; w.look = [0, -0.5];
    w.flare = hemIn(h.v - G * h.f, r.w);
  } else {
    const k = land(w, s, L, h.v);
    hands(w, TADA, true, 3.6); w.snap = Math.max(w.snap, 2.4); w.face = 'laugh'; w.look = [0, 0];
    w.sc = 1 + 0.05 * Math.max(0, k);
    // (the hem, still turning when the feet stopped, swings on round and back)
    w.flare = 0.32 * ring(s - L, 5, 1.6);
    // (the arms let down for the last beat: the springs carry them home)
    if (s > 1.28) w.hands = [null, null];
  }
};

/** Backflip: turns side-on, swings its arms up and then down behind it as it sinks deep into its knees, throws them up
 *  and launches; tucks its knees in to its hands and goes over backwards (the tuck spins it fast), opens out to land with
 *  its arms out for balance, the knees soaking it up; turns back to you, hands on its hips, proud. */
const backflip: Ground = (w, s, dir) => {
  const a = 0.36, H = 175, h = hop(w, s, a, H), L = a + h.T, D = 1.75;
  const t0 = a + 0.07, t1 = L - 0.09;
  const sp = spinMemo(`bflip|${L.toFixed(4)}`, () => spinOf((x) => (x < t0 ? 3.2 : x < t1 ? 1 : 3.4), a, L, 360, 0.06));
  const side = smooth(s / 0.28) * (1 - smooth((s - L - 0.12) / 0.3));
  w.yaw = 90 * dir * side;
  if (s < a) {
    // (arms up first, then down and behind as the knees go: the swing that throws it up)
    const up = bump(s, 0.1, 0.11), q = smooth((s - 0.12) / (a - 0.12));
    crouch(w, q * 1.3); hands(w, up > 0.4 ? V_UP : BACK, true, 3);
    w.face = 'happy'; w.look = [0, -1];
  } else if (h.air) {
    // (backwards: the face side leads up and over)
    w.rot = -sp(s).yaw * dir;
    const tuck = smooth((s - t0) / 0.05) * (1 - smooth((s - t1) / 0.05));
    w.sq -= 0.2 * tuck; w.bulge = 0.2 * tuck; w.flare -= 0.14 * tuck;
    if (tuck > 0.5) { hands(w, KNEES, false, 3.6); w.face = 'laugh'; }
    else { hands(w, s < t0 ? V_UP : WIDE, true, 3); w.face = 'laugh'; }
    w.look = [0, 0];
  } else {
    w.rot = -360 * dir;
    const k = land(w, s, L, h.v, 9);
    const steady = smooth((s - L - 0.32) / 0.2);
    if (steady < 0.5) { hands(w, WIDE, true, 3); w.tilt = 6 * dir * ring(s - L, 6, 1.8); w.face = 'wow'; w.look = [0, 1]; }
    else { w.pose = ['proud', tail(s, D, 0.3), 1]; w.face = 'proud'; w.look = [0, 0]; }
    w.dip = 2 * Math.max(0, k);
  }
};

/** Boing: squeezes itself down like a spring, shivering with the load, and lets go: three bounces, each lower than the
 *  last (it keeps 60 % of its speed at each one), stretched going up and squashed at each touch, arms flung up, then
 *  wide, then onto its hips with its chin up. */
const boing: Ground = (w, s) => {
  const a = 0.3, e = 0.6, gap = 0.06, D = 1.7;
  const h0 = 150, hs = [h0, h0 * e * e, h0 * e ** 4];
  let t = a;
  const legs = hs.map((hh) => { const v0 = speedFor(hh), T = (2 * v0) / G, leg = { at: t, T, v: v0, h: hh }; t += T + gap; return leg; });
  if (s < a) {
    const q = smooth(s / (a - 0.04));
    w.sq = 1 - 0.27 * q + 0.012 * Math.sin(s * 95) * q; w.bulge = 0.2 * q; w.dip = 2.5 * q; w.snap = 2.4;
    hands(w, [[0.28, 0.72], [-0.28, 0.72]], false, 2.4); w.face = 'happy'; w.look = [0, -2];
    return;
  }
  const i = legs.findIndex((l, j) => s < l.at + l.T + (j < legs.length - 1 ? gap : 9));
  const l = legs[Math.max(0, i)];
  const hh = hop(w, s, l.at, l.h);
  const arms = [V_UP, WIDE, TADA][Math.max(0, i)];
  if (hh.air) { hands(w, arms, true, 3.2); w.face = 'laugh'; w.look = [0, i === 0 ? -2 : -1]; return; }
  const L = l.at + l.T;
  land(w, s, L, l.v, i === legs.length - 1 ? 9 : 20);
  if (i < legs.length - 1) { hands(w, arms, true, 3.2); w.face = 'laugh'; w.look = [0, 0]; return; }
  w.pose = ['proud', tail(s, D, 0.3), s > L + 0.08 ? 1 : 0]; w.face = 'proud'; w.look = [0, 0];
};

/** Shake it off (after a mistake: calm, never sad): a breath in, shoulders up, eyes closed; then it shakes its whole body
 *  side to side like a cat shaking off rain, the head and the hem a beat behind, dying away; a breath out, a small smile
 *  and a nod: ready again. */
const shakeoff: Ground = (w, s, dir) => {
  const D = 1.5, a = 0.24, b = 0.98;
  if (s < a) {
    const q = smooth(s / a);
    w.sq = 1 + 0.06 * q; w.bulge = -0.02 * q; hands(w, SIDES, false, 2); w.face = 'calm'; w.look = [0, 0]; w.lift = 3 * q;
    return;
  }
  if (s < b) {
    const x = s - a, env = Math.min(1, x / 0.08) * Math.exp(-2.4 * x), th = Math.PI * 2 * 4.8 * x * dir;
    // (the body leads, the head and the hem a beat behind: the springs give the rest)
    lean(w, 11 * env * Math.sin(th));
    w.tilt = 14 * env * Math.sin(th - 0.5); w.bend = 30 * env * Math.sin(th - 0.7); w.hip = -8 * env * Math.sin(th + 0.4);
    w.flare = 0.34 * env * Math.abs(Math.sin(th - 1.1)); w.wob = 0.7; w.sq = 1 - 0.03 * env;
    w.hands = [[-0.35 - 0.45 * env * Math.sin(th - 0.9), 0.85], [0.35 - 0.45 * env * Math.sin(th - 0.9), 0.85]];
    w.open = [true, true]; w.arm = 4.6; w.snap = 1.6; w.face = 'peace'; w.look = [0, 0];
    return;
  }
  const x = s - b, out = smooth(x / 0.2);
  w.sq = 1 - 0.04 * bump(x, 0.12, 0.12); w.lift = 3 * (1 - out); w.face = 'happy'; w.look = [0, 0];
  w.dip = 3.5 * bump(x, 0.32, 0.14); w.tilt = 2 * dir * bump(x, 0.32, 0.18);
  void D;
};

/** Stretch and yawn (a quiet moment): arms rise slowly over its head as it stretches up onto its toes and leans back,
 *  eyes closed, a little tremble at the top of the stretch; then it lets go all at once, arms flopping down, and gives
 *  itself a small shake awake with a fresh smile. */
const stretchy: Ground = (w, s, dir) => {
  const up = 0.95, hold = 1.35, D = 2.3;
  if (s < hold) {
    const q = smooth(s / up), tr = s > up ? 0.012 * Math.sin((s - up) * 70) * smooth((s - up) / 0.1) : 0;
    w.sq = 1 + 0.12 * q + tr; w.bulge = -0.05 * q; w.ty = 7 * q; w.bend = -10 * dir * q; w.tilt = -5 * dir * q; lean(w, -3 * dir * q);
    hands(w, [[-0.2, -1.02], [0.2, -1.02]].map((h, i) => [h[0] + (SIDES[i][0] - h[0]) * (1 - q), h[1] + (SIDES[i][1] - h[1]) * (1 - q)]), true, 2.4);
    w.face = q > 0.35 ? 'sleepy' : 'calm'; w.look = [0, -2]; w.snap = 0.9;
    return;
  }
  const x = s - hold;
  w.sq = 1 - 0.07 * ring(x, 7, 2.2); w.bulge = 0.05 * Math.max(0, ring(x, 7, 2.2)); w.snap = 2;
  hands(w, SIDES, true, 0.9); w.arm = 0.9;
  const sh = x > 0.3 ? Math.exp(-5 * (x - 0.3)) * Math.sin((x - 0.3) * 38) : 0;
  w.tilt = 3 * sh; w.bend = 2 * sh;
  w.face = x > 0.28 ? 'happy' : 'calm'; w.look = [0, 0];
  void D;
};

/** Look closer: something catches its eye; it leans in towards you, coming closer, hand on its chin, squinting; a beat,
 *  then a jump back in surprise (hands up, eyes wide, the robe flying) and a laugh. */
const closer: Ground = (w, s, dir) => {
  const a = 0.22, b = 0.95, c = 1.12, D = 2.0;
  if (s < a) { const q = smooth(s / a); w.sc = 1 - 0.02 * q; w.bend = 2 * dir * q; w.face = 'wow'; w.look = [0, 0]; return; }
  if (s < c) {
    const q = smooth((s - a) / (b - a - 0.15));
    w.sc = 0.98 + 0.21 * q; w.dip = 4 * q; w.bend = -2 * dir * q; w.tilt = -3 * dir * q;
    w.pose = ['chin', q, q > 0.8 ? 1 : 0]; w.face = 'think'; w.look = [0.5 * dir, 0.5];
    if (s > b) { const k = smooth((s - b) / (c - b)); w.sc += 0.02 * k; w.sq = 1 - 0.06 * k; w.bulge = 0.05 * k; }
    return;
  }
  const h = hop(w, s, c, 40), L = c + h.T;
  const back = ring(s - c, 7, 1.6);
  w.sc = 1 + 0.12 * back;
  if (h.air) { hands(w, [[-0.75, -0.75], [0.75, -0.75]], true, 4.4); w.face = 'wow'; w.look = [0, 0]; w.flare = 0.3; return; }
  land(w, s, L, h.v, 12);
  if (s < L + 0.15) { hands(w, [[-0.75, -0.6], [0.75, -0.6]], true, 3); w.face = 'wow'; }
  else { w.pose = ['laugh', tail(s, D, 0.3), 1]; w.face = 'laugh'; }
  w.look = [0, 0];
};

/** Drumroll: feet planted, its hands drum fast in front of it, faster and faster, the body buzzing with it and the eyes
 *  getting wider; a sudden stop, hands up, a held breath; then ta-da with a hop. For a reveal. */
const drumroll: Ground = (w, s, dir) => {
  const a = 1.02, b = 1.14, D = 1.75;
  if (s < a) {
    const q = smooth(s / 0.12), f = 7 + 5 * (s / a), ph = Math.PI * 2 * (7 * s + 2.5 * s * s / a);
    void f;
    w.sq = 1 - 0.06 * q + 0.01 * Math.sin(ph * 2); w.bulge = 0.05 * q; w.dip = 1.5 * q;
    w.hands = [[-0.32, -0.02 + 0.34 * Math.sin(ph) * q], [0.32, -0.02 - 0.34 * Math.sin(ph) * q]];
    w.open = [false, false]; w.arm = 9; w.snap = 2;
    w.tilt = 1.4 * Math.sin(ph * 2) * (s / a); w.face = s > 0.62 ? 'wow' : 'happy'; w.look = [0.6 * dir, 0];
    return;
  }
  if (s < b) { hands(w, [[-0.5, -0.62], [0.5, -0.62]], true, 4); w.sq = 0.92; w.bulge = 0.06; w.face = 'wow'; w.look = [0, -1]; return; }
  const h = hop(w, s, b, 70), L = b + h.T;
  hands(w, TADA, true, 3.6); w.face = 'laugh'; w.look = [0, 0];
  if (!h.air) {
    land(w, s, L, h.v);
    w.flare = 0.2 * ring(s - L, 5, 1.6);
    if (s > D - 0.24) w.hands = [null, null];
  } else w.flare = Math.max(w.flare, 0.28);
};

/** Jump for joy: two star jumps, the second higher, flinging its arms and the robe wide at the top of each and snapping
 *  back in before it lands. */
const joy: Ground = (w, s) => {
  const a = 0.16, H1 = 105, H2 = 170, D = 1.5;
  if (s < a) { crouch(w, smooth(s / a)); hands(w, SIDES, false, 2.4); w.face = 'happy'; w.look = [0, -1]; return; }
  const v1 = speedFor(H1), T1 = (2 * v1) / G, b = a + T1 + 0.08;
  const first = s < b;
  const st = first ? a : b, H = first ? H1 : H2;
  const h = hop(w, s, st, H), top = st + h.T / 2;
  if (h.air) {
    const o = bump(s, top, h.T * 0.42);
    hands(w, o > 0.35 ? STAR : V_UP, true, 4); w.flare = Math.max(w.flare, 0.5 * o); w.sq = w.sq * (1 - o) + 0.95 * o; w.bulge = 0.05 * o;
    w.face = 'laugh'; w.look = [0, -1]; return;
  }
  const L = st + h.T;
  land(w, s, L, h.v, first ? 18 : 10);
  if (first) { crouch(w, bump(s, L + 0.04, 0.05)); hands(w, SIDES, false, 2.6); w.face = 'laugh'; return; }
  w.pose = ['excited', tail(s, D, 0.3), 1]; w.face = 'laugh'; w.look = [0, 0];
};

/** Wobble: a little hop that lands off balance on one side; it tips over, windmilling both arms to save itself, rocks back
 *  past upright and settles, then laughs at itself with a hand on its chest. */
const wobble: Ground = (w, s, dir) => {
  const a = 0.14, D = 1.8;
  if (s < a) { crouch(w, smooth(s / a)); hands(w, SIDES, false, 2.4); w.face = 'happy'; return; }
  const h = hop(w, s, a, 85), L = a + h.T;
  if (h.air) { hands(w, V_UP, true, 3); w.face = 'happy'; w.look = [0, 0]; w.tilt = 6 * dir * smooth((s - a) / h.T); return; }
  land(w, s, L, h.v, 12);
  const x = s - L, rock = Math.exp(-2.9 * x) * Math.cos(Math.PI * 2 * 1.15 * x);
  lean(w, 16 * dir * rock); w.tilt = 8 * dir * rock; w.bend = 18 * dir * rock; w.hip = -6 * dir * rock; w.wob = 0.75;
  if (x < 0.85) {
    const th = Math.PI * 2 * 3.4 * x, r = 0.62 * Math.min(1, 1.4 - x);
    w.hands = [[-0.4 - r * Math.cos(th), -0.25 - r * Math.sin(th)], [0.4 + r * Math.cos(th + 0.6), -0.25 - r * Math.sin(th + 0.6)]];
    w.open = [true, true]; w.arm = 4.6; w.face = 'wow'; w.look = [1.5 * dir, 2];
    return;
  }
  w.pose = ['relief', tail(s, D, 0.3), 1]; w.face = 'laugh'; w.look = [0, 0];
};

/** Trophy: bends down and gets a grip, lifts it high over its head with both fists (heavy: the arms slower, the body
 *  stretching up), shakes it in triumph with the knees bouncing in time, then lowers it into hands on its hips. */
const trophy: Ground = (w, s, dir) => {
  const a = 0.26, b = 0.56, c = 1.32, D = 1.85;
  if (s < a) { const q = smooth(s / a); crouch(w, q * 1.2); hands(w, [[0.32, 0.8], [-0.32, 0.8]], false, 2.4); w.face = 'happy'; w.look = [0, 2]; return; }
  if (s < b) {
    const q = smooth((s - a) / (b - a));
    w.sq = 0.85 + 0.21 * q; w.bulge = 0.1 * (1 - q); w.ty = 8 * bump(s, b - 0.05, 0.12);
    hands(w, OVER, false, 1.8); w.face = 'laugh'; w.look = [0, -2]; w.snap = 1.6;
    return;
  }
  if (s < c) {
    const x = s - b, ph = Math.PI * 2 * 3.6 * x;
    w.hands = OVER.map((h) => [h[0] + 0.14 * Math.sin(ph), h[1] + 0.05 * Math.abs(Math.sin(ph))]);
    w.open = [false, false]; w.arm = 4;
    w.sq = 1 + 0.03 - 0.06 * Math.abs(Math.sin(ph)); w.bulge = 0.04 * Math.abs(Math.sin(ph)); w.tilt = 3 * dir * Math.sin(ph);
    w.face = 'laugh'; w.look = [0, -1.5];
    return;
  }
  w.pose = ['proud', tail(s, D, 0.3), s > c + 0.1 ? 1 : 0]; w.face = 'proud'; w.look = [0, 0];
};

const MOVES_GROUND: Record<GroundName, Ground> = { twirl, backflip, boing, shakeoff, stretch: stretchy, closer, drumroll, joy, wobble, trophy };

/** A ground move by name, `t` seconds in; `dir` −1 mirrors it. Standing still on its spot before 0 and after its end. */
export function ground(name: GroundName, t: number, dir = 1): Want {
  const w = W0(), d = GROUND_MS[name] / 1000;
  if (t <= 0 || t >= d) return w;
  MOVES_GROUND[name](w, t, dir);
  return w;
}
