// Whole-body moves for the big moments (owner 2026-12-22, "utmost creativity"): the character leaps up from below the
// screen, turns round in the air and lands. Each move is a gesture of the bendy player (bendy.ts `Gesture`): the body's
// springs get their targets frame by frame and the whole character moves along the move's own path (`tx`, `ty`, `rot`,
// `yaw`, `sc`). A turn round (`yaw`) is drawn from pictures of the character at that angle (figure.ts `turn`), the
// rubber arms carried round with it, never a flat cut-out squeezed like paper. An in-plane flip (`rot`) happens only with
// the body tucked. Every number here is in the figure's box units (200 wide, the ground at 250) and seconds.
import { W0, type BendyRig, type Want } from './bendy';

const clamp = (x: number) => Math.max(0, Math.min(1, x));
const smooth = (x: number) => { const q = clamp(x); return q * q * (3 - 2 * q); };
/** Out of a launch (fast, then slowing to the top). */
const outQ = (x: number) => { const q = clamp(x); return 1 - (1 - q) * (1 - q); };

/** Hands, in arm lengths from each shoulder (x out from the body is −, in towards the middle +, for the left arm). */
const V_UP: number[][] = [[-0.55, -0.86], [0.55, -0.86]];
const TUCK: number[][] = [[0.36, 0.48], [-0.36, 0.48]];
const KNEES: number[][] = [[0.3, 0.86], [-0.3, 0.86]];
const WIDE: number[][] = [[-0.9, -0.28], [0.9, -0.28]];
const LOW: number[][] = [[-0.52, 0.62], [0.52, 0.62]];

function hands(w: Want, h: number[][], open: boolean, arm = 2.4) {
  w.hands = [h[0].slice(), h[1].slice()]; w.open = [open, open]; w.arm = arm;
}
/** A big move's version and ending: `v` 0–2 (never the same one twice in a row: the caller turns it), `p` the drawn
 *  pose of the personality's own move it ends with ('' for both arms up). */
export interface MoveOpts { v?: number; p?: string }
type Move = (t: number, d: number, R: BendyRig, T: number, k: number, o?: MoveOpts) => Want;

/** Leaving: a quick dip (anticipation), then it drops back down below the screen, arms trailing up, looking up at the
 *  number as it goes; the hem lifts as it falls. `a` when it starts, `D` how far below the ground the edge is. */
function exitDown(w: Want, t: number, a: number, b: number, D: number) {
  const q = (t - a) / (b - a);
  if (q < 0.22) { w.sq = 0.86; w.bulge = 0.12; w.snap = 2.2; hands(w, LOW, false, 2.2); w.face = 'happy'; w.look = [0, -2]; return; }
  const f = (q - 0.22) / 0.78;
  w.ty = 10 * Math.sin(Math.PI * Math.min(1, f * 3)) * (f < 0.33 ? 1 : 0) - (D + 40) * Math.max(0, (f - 0.12) / 0.88) ** 2;
  w.sq = 1.14; w.bulge = -0.04; w.snap = 1.8; hands(w, V_UP, true, 2.2); w.face = 'happy'; w.look = [0, -2.5]; w.flare = 0.28;
}
/** The landing: knees bend in a squash, the hem swings out past the body and settles after it; a small bounce. */
function touchDown(w: Want, t: number, land: number, big: boolean) {
  w.sq = big ? 0.64 : 0.7; w.bulge = big ? 0.24 : 0.19; w.snap = 2.8; hands(w, LOW, true, 2.6); w.face = 'laugh';
  w.dip = 3; w.flare = big ? 0.42 : 0.36; w.look = [0, 0];
  void t; void land;
}

/** The 5-in-a-row beats (seconds), shared with its scene (moments/rowScene.ts). */
export const ROW5 = { peek: 0.18, duck: 0.28, top: 0.56, fall: 0.64, land: 0.8, up: 0.87, cheer: 0.98, exit: 1.34, end: 1.52 };
/** Five in a row: its eyes peek up over the bottom of the screen at the number; it ducks out of sight; shoots up
 *  stretched long, turning round once on the way up (the hem pulled in by the speed); hangs at the top as the hem floats
 *  out; looks down where it will land and drops; lands with bent knees, the hem swinging past and settling after it;
 *  bounces into its personality's own move (`o.p`) looking straight at you; then dips and drops back down below the
 *  screen. `k` how far below its ground the bottom of the screen is (440 if not given). 1.52 s. Versions: which way it
 *  turns and looks (0 right, 1 left), and how the arms go up (2: one fist up, one trailing). */
export function leap5(t: number, d: number, _R: BendyRig, _T: number, k: number, o: MoveOpts = {}): Want {
  const w = W0(), B = ROW5, D = k > 1 ? k : 440, top = 150, v = o.v ?? 0, dir = v === 1 ? -1 : 1;
  const PEEK = 88, low = -D + PEEK - 48;
  if (t < B.peek) {
    // Up to the eyes over the edge, a little past and back, looking up at the number (to one side first).
    const q = t / B.peek;
    w.ty = -D + PEEK * (1 - (1 - q) ** 3) + 6 * Math.sin(Math.PI * q);
    w.sq = 1.04; w.tilt = -3 * dir * smooth(q); w.face = 'wow'; w.look = q < 0.55 ? [3 * dir, -2] : [1 * dir, -2.5];
    hands(w, LOW, false, 1.6);
  } else if (t < B.duck) {
    // Ducks back down to gather itself: squashed, still looking up.
    const q = (t - B.peek) / (B.duck - B.peek);
    w.ty = -D + PEEK + (low + D - PEEK) * smooth(q);
    w.sq = 0.8; w.bulge = 0.16; w.snap = 2.2; w.face = 'happy'; w.look = [0, -2.5];
    hands(w, LOW, false, 2.4); w.flare = 0.06;
  } else if (t < B.top) {
    // Launch: stretched along the way it goes, turning round once (fastest half way), arms swept down by the speed and
    // flung up near the top.
    const q = (t - B.duck) / (B.top - B.duck);
    w.ty = low + (top - low) * outQ(q);
    w.sq = 1.3 - 0.34 * smooth(q); w.bulge = -0.05; w.snap = 1.9; w.yaw = dir * 360 * smooth(q);
    w.flare = q < 0.6 ? -0.12 : 0.18;
    if (q < 0.4) hands(w, [[-0.34, 0.95], [0.34, 0.95]], true, 3);
    else if (v === 2) hands(w, dir > 0 ? [[-0.4, 0.9], [0.5, -0.92]] : [[-0.5, -0.92], [0.4, 0.9]], false, 3);
    else hands(w, V_UP, true, 2.8);
    w.face = 'laugh'; w.look = [0, -1];
  } else if (t < B.fall) {
    // Hangs at the top, floating; the hem floats out.
    const q = (t - B.top) / (B.fall - B.top);
    w.ty = top + 8 * Math.sin(Math.PI * q); w.sq = 1; w.snap = 1.6; hands(w, V_UP, true, 2.2); w.face = 'laugh'; w.flare = 0.22; w.look = [0, 0];
  } else if (t < B.land) {
    // Drops, speeding up, arms out for balance; the eyes go to where it will land first; air lifts the hem.
    const q = (t - B.fall) / (B.land - B.fall);
    w.ty = top * (1 - q * q); w.sq = 1 + 0.12 * q; w.snap = 1.6; hands(w, WIDE, true, 2.4); w.face = 'happy'; w.flare = 0.3; w.look = [0, 2];
  } else if (t < B.up) touchDown(w, t, B.land, false);
  else if (t < B.cheer) {
    // The bounce, the arms already on their way.
    const q = (t - B.up) / (B.cheer - B.up);
    w.ty = 11 * Math.sin(Math.PI * q); w.sq = 1.06 - 0.06 * q; w.snap = 1.8; w.wob = 0.6; w.face = 'laugh'; w.look = [0, 0];
    hands(w, [[-0.5, -0.3], [0.5, -0.3]], true, 2.2); w.flare = -0.04;
  } else if (t < B.exit) {
    // Its personality's own move, looking straight at you; a small bounce under it.
    const c = t - B.cheer, s = Math.sin((c * Math.PI * 2) / 0.36);
    w.lift = 3 * Math.max(0, s); w.sq = 1 + 0.025 * s; w.tilt = -3 * dir * Math.sin((c * Math.PI * 2) / 0.72); w.look = [0, 0];
    if (o.p) { w.pose = [o.p, 1, c > 0.08 ? 1 : 0]; w.snap = 1.4; }
    else { const g = 0.07 * Math.sin((c * Math.PI * 2) / 0.4); hands(w, [[V_UP[0][0] - g, V_UP[0][1] + g], [V_UP[1][0] + g, V_UP[1][1] + g]], true, 1.6); w.face = 'laugh'; }
  } else exitDown(w, t, B.exit, B.end, D);
  void d;
  return w;
}

/** How far round a 10-in-a-row spin has gone by `t` s (0–1), from how fast it turns: slow with the arms out, fast
 *  tucked in (as a skater's spin: pulled in, it whips round), slowing again as the arms open, still at the landing. */
const SPIN10 = (() => {
  const N = 240, T1 = 0.88, om = (t: number) => {
    const tuck = smooth((t - 0.28) / 0.08) * (1 - smooth((t - 0.6) / 0.08));
    return smooth(t / 0.1) * (1 - smooth((t - 0.7) / 0.18)) * (1 + 1.7 * tuck);
  };
  const acc = [0];
  for (let i = 1; i <= N; i++) acc.push(acc[i - 1] + om(((i - 0.5) / N) * T1));
  return (t: number) => { const x = Math.max(0, Math.min(N, (t / T1) * N)), i = Math.floor(x), f = x - i; return (acc[i] + (acc[Math.min(N, i + 1)] - acc[i]) * f) / acc[N]; };
})();
/** The 10-in-a-row beats (seconds), shared with its scene. */
export const ROW10 = { top: 0.3, open: 0.62, fall: 0.7, land: 0.88, hold: 1.06, cheer: 1.18, exit: 1.46, end: 1.66 };
/** Ten in a row, bigger: shoots up much higher turning slowly with the arms out; tucks the knees and arms in and whips
 *  round twice as fast; opens out to slow down; looks down and drops; lands hard on both feet and holds the pose for a
 *  breath; springs up and throws both arms up with the head tipped back, bouncing; then drops back down. Two turns.
 *  1.66 s. Versions: the way it turns (1 the other way), and how it lands (2: fists forward first). */
export function leap10(t: number, d: number, _R: BendyRig, _T: number, k: number, o: MoveOpts = {}): Want {
  const w = W0(), B = ROW10, D = k > 1 ? k : 470, top = 235, v = o.v ?? 0, dir = v === 1 ? -1 : 1;
  if (t < B.land) w.yaw = dir * 720 * SPIN10(t);
  const tuck = smooth((t - 0.28) / 0.06) * (1 - smooth((t - 0.6) / 0.06));
  if (t < B.top) {
    const q = t / B.top;
    w.ty = -D + (D + top) * outQ(q);
    w.sq = 1.32 - 0.36 * smooth(q) - 0.14 * tuck; w.bulge = -0.05 + 0.2 * tuck; w.snap = 1.9; w.flare = -0.12 + 0.3 * smooth(q);
    hands(w, q < 0.3 ? [[-0.34, 0.95], [0.34, 0.95]] : WIDE, true, 3); w.face = 'laugh'; w.look = [0, -2];
  } else if (t < B.fall) {
    // The whip: tucked into a ball while turning fast, floating at the top; then opening out.
    const q = (t - B.top) / (B.fall - B.top);
    w.ty = top + 16 * Math.sin(Math.PI * q);
    w.sq = 1 - 0.2 * tuck; w.bulge = 0.2 * tuck; w.snap = 1.9; w.flare = 0.3 - 0.2 * tuck;
    if (tuck > 0.5) hands(w, KNEES, false, 3.4); else hands(w, WIDE, true, 2.8);
    w.face = 'laugh'; w.look = [0, 0];
  } else if (t < B.land) {
    const q = (t - B.fall) / (B.land - B.fall);
    w.ty = top * (1 - q * q); w.sq = 1.02 + 0.14 * q; w.snap = 1.7; hands(w, WIDE, true, 2.6); w.face = 'happy'; w.flare = 0.32; w.look = [0, 2];
  } else if (t < B.land + 0.07) touchDown(w, t, B.land, true);
  else if (t < B.hold) {
    // Holds the landing for a breath, low and strong, then the eyes come up to you.
    const q = (t - B.land - 0.07) / (B.hold - B.land - 0.07);
    w.sq = 0.84 + 0.015 * Math.sin(q * Math.PI); w.bulge = 0.12; w.snap = 1.6; w.dip = 2 * (1 - q); w.face = 'laugh';
    hands(w, v === 2 ? [[0.42, 0.2], [-0.42, 0.2]] : [[-0.78, 0.5], [0.78, 0.5]], v !== 2, 2.4); w.look = q < 0.5 ? [0, 1.5] : [0, 0];
  } else if (t < B.cheer) {
    const q = (t - B.hold) / (B.cheer - B.hold);
    w.ty = 18 * Math.sin(Math.PI * q); w.sq = 1.12 - 0.1 * q; w.snap = 2.2; hands(w, V_UP, true, 2.6); w.face = 'laugh'; w.flare = 0.2; w.look = [0, -1];
  } else if (t < B.exit) {
    // Both arms up high, the head tipped back, bouncing.
    const c = t - B.cheer, s = Math.abs(Math.sin((c * Math.PI * 2) / 0.56));
    w.ty = 6 * s; w.sq = 1 + 0.03 * s; w.dip = -3.5; w.tilt = -2 * dir * Math.sin((c * Math.PI * 2) / 0.56); w.face = 'laugh'; w.look = [0, -2.5];
    const g = 0.06 * Math.sin((c * Math.PI * 2) / 0.28);
    hands(w, [[-0.5 - g, -0.98 + g], [0.5 + g, -0.98 + g]], true, 1.8); w.flare = -0.03;
  } else exitDown(w, t, B.exit, B.end, D);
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
const wobble = (s: number, f = 3, k = 7) => (s < 0 ? 0 : Math.exp(-k * s) * Math.cos(Math.PI * 2 * f * s));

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
    // Springs up stretched thin, rounding out as it rises into the fire.
    const p = (t - B.leap) / (B.apex - B.leap);
    y = POWER_APEX * outCubic(p);
    sy = 1.24 - 0.24 * outCubic(p); sx = 0.84 + 0.16 * outCubic(p);
  } else if (t < B.fall) {
    // Floats inside the flame, bobbing a little: the blast's jolt first, then a slow rise and fall.
    const s = (t - B.apex) / 1000;
    y = POWER_APEX - 0.018 * Math.sin(Math.min(1, s / ((B.fall - B.apex) / 1000)) * Math.PI);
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
    // Springs up: arms flung up, the hem pulled in by the speed, then blown out by the blast.
    hands(w, V_UP, true, 2.8); w.snap = 2; w.face = 'wow'; w.flare = ms < B.ignite ? -0.12 : 0.42; w.look = [0, -2];
    return w;
  }
  if (ms < B.fall) {
    // Floats in the flame, arms wide and waving, laughing, turning round once slowly (the face kept through the turn).
    const s = (ms - B.ignite) / 1000, wv = 0.06 * Math.sin(s * Math.PI * 2 / 0.42);
    let b = BURST.map(([x, y], i) => [x * (1 + 0.08 * g) + (i ? wv : -wv), y - 0.06 * g + Math.abs(wv)]);
    if (v === 2) b = dir > 0 ? [b[0], [0.5, -0.95]] : [[-0.5, -0.95], b[1]];
    hands(w, b, true, s < 0.12 ? 2.8 : 1.8); w.snap = s < 0.12 ? 2.4 : 1.5; w.face = 'laugh';
    w.bend = 3 * Math.sin(s * Math.PI * 2 / 0.7);
    w.yaw = dir * 360 * smooth((ms - B.apex + 60) / (B.fall - B.apex - 80));
    w.flare = 0.34 + 0.06 * Math.sin(s * Math.PI * 2 / 0.9); w.look = [0, 0];
    return w;
  }
  if (ms < B.land) { hands(w, WIDE, true, 2); w.face = 'happy'; w.snap = 1.5; w.flare = 0.24; w.look = [0, 1.5]; return w; }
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
