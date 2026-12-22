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
/** The end of a leap: the landing squash, a small bounce, then a cheer with both arms up, swaying a little. */
function landing(w: Want, t: number, land: number, d: number, big: boolean) {
  const sqT = big ? 0.64 : 0.7, hold = big ? 0.09 : 0.075, bounce = big ? 20 : 13, cheer = land + (big ? 0.27 : 0.24);
  if (t < land + hold) {
    w.sq = sqT; w.bulge = big ? 0.24 : 0.19; w.snap = 2.8; hands(w, LOW, true, 2.6); w.face = 'laugh';
    w.dip = 3; return;
  }
  if (t < cheer) {
    const q = (t - land - hold) / (cheer - land - hold);
    w.ty = bounce * Math.sin(Math.PI * q); w.sq = 1.07 - 0.07 * q; w.snap = 1.8; w.wob = 0.6;
    hands(w, V_UP, true, 2.2); w.face = 'laugh'; return;
  }
  const c = t - cheer, s = Math.sin(c * Math.PI * 2 / 0.6);
  w.sq = 1 + 0.03 * s; w.bulge = 0.025 * Math.max(0, -s); w.bend = 4 * Math.sin(c * Math.PI * 2 / 0.8); w.tilt = -3 * Math.sin(c * Math.PI * 2 / 0.8);
  // The arms wave a little up there (not held still like a sign).
  const g = 0.07 * Math.sin(c * Math.PI * 2 / 0.4);
  hands(w, [[V_UP[0][0] - g, V_UP[0][1] + g], [V_UP[1][0] + g, V_UP[1][1] + g]], true, 1.6);
  w.face = 'laugh';
  void d;
}

/** Five in a row: shoots up from below the screen (`k` units below its ground, 440 if not given), arms flung up; turns
 *  round once at the top with the arms tucked in; falls with the arms out, lands with a squash, bounces and cheers.
 *  1.45 s (a celebration is never longer than 1.5 s: docs/style.md). */
export function leap5(t: number, d: number, _R: BendyRig, _T: number, k: number): Want {
  const w = W0(), D = k > 1 ? k : 440, top = 150, rise = 0.3, spinEnd = 0.62, land = 0.8;
  if (t < rise) {
    const p = t / rise;
    w.ty = -D + (D + top) * outQ(p);
    w.sq = 1.26 - 0.34 * smooth(p); w.snap = 1.8; hands(w, V_UP, true, 2.6); w.face = 'wow';
  } else if (t < spinEnd) {
    const q = (t - rise) / (spinEnd - rise);
    w.ty = top + 12 * Math.sin(Math.PI * q);
    w.yaw = 360 * smooth(q); w.sq = 0.9; w.bulge = 0.06; w.snap = 1.6; hands(w, TUCK, false, 3.2); w.face = 'laugh';
  } else if (t < land) {
    const q = (t - spinEnd) / (land - spinEnd);
    w.ty = top * (1 - q * q); w.sq = 1 + 0.15 * q; w.snap = 1.6; hands(w, WIDE, true, 2.4); w.face = 'laugh';
  } else landing(w, t, land, d, false);
  return w;
}

/** Ten in a row, bigger: shoots up higher, a somersault with the body tucked, then a turn round on the way down with the
 *  arms flung out, a harder landing, a higher bounce and the cheer. 1.5 s. */
export function leap10(t: number, d: number, _R: BendyRig, _T: number, k: number): Want {
  const w = W0(), D = k > 1 ? k : 470, top = 215, rise = 0.3, flipEnd = 0.62, land = 0.88;
  if (t < rise) {
    const p = t / rise;
    w.ty = -D + (D + top) * outQ(p);
    w.sq = 1.3 - 0.42 * smooth(p / 0.85); w.bulge = 0.2 * smooth((p - 0.7) / 0.3); w.snap = 1.9;
    hands(w, p < 0.7 ? V_UP : KNEES, p < 0.7, 3); w.face = 'wow';
  } else if (t < flipEnd) {
    // Tucked tight (a ball), turned once head over heels.
    const q = (t - rise) / (flipEnd - rise);
    w.ty = top + 16 * Math.sin(Math.PI * q);
    w.rot = -360 * smooth(q); w.sq = 0.78; w.bulge = 0.2; w.snap = 1.8; hands(w, KNEES, false, 3.4); w.face = 'laugh';
  } else if (t < land) {
    // Unfolds, arms flung out, and turns round once as it falls.
    const q = (t - flipEnd) / (land - flipEnd);
    w.ty = top * (1 - q * q); w.yaw = 360 * smooth(q * 1.15); w.sq = 1.02 + 0.14 * q; w.snap = 1.7;
    hands(w, q < 0.75 ? WIDE : V_UP, true, 2.6); w.face = 'laugh';
  } else landing(w, t, land, d, true);
  return w;
}

// ---------- the streak's fire day (powerUp.ts on the web, moments/powerScene.ts on the phone)

/** The fire day's beats (ms from its start): stands, crouches, leaps, catches fire at the top, falls and lands, then the
 *  number slams in and flips over to today's. */
export const POWER_B = { crouch: 320, leap: 900, ignite: 1180, fall: 1520, land: 1760, slam: 1960, flip: 2480, done: 2900 };
/** The top of the leap, a share of the moment's stage height (negative is up). */
export const POWER_APEX = -0.24;
/** Box units in one stage height: the character stands 0.54 of the stage tall, 262 units. */
const POWER_U = 262 / 0.54;
const outCubic = (x: number) => 1 - (1 - clamp(x)) ** 3;
const inQuad = (x: number) => clamp(x) ** 2;
const wobble = (s: number, f = 3, k = 7) => (s < 0 ? 0 : Math.exp(-k * s) * Math.cos(Math.PI * 2 * f * s));

/** The character's jump at `t` ms, which the flame round it rides too: height (a share of the stage, negative is up),
 *  squash and stretch, and how hard it trembles. After the landing it stands in its flames, breathing (every 2.6 s). */
export function powerPose(t: number) {
  const B = POWER_B;
  let y = 0, sx = 1, sy = 1, tr = 0;
  if (t < B.crouch) {
    // Standing: breathing a little.
    sy = 1 + 0.012 * Math.sin(t / 140);
  } else if (t < B.leap) {
    // Crouch: squashes down, trembling harder as it gathers.
    const e = outCubic((t - B.crouch) / 260);
    sy = 1 - 0.2 * e; sx = 1 + 0.13 * e; y = 0.015 * e;
    tr = clamp((t - B.crouch) / (B.leap - B.crouch)) * 3;
  } else if (t < B.ignite) {
    // Leap: shoots up stretched thin, rounding out on the way.
    const p = (t - B.leap) / (B.ignite - B.leap);
    y = POWER_APEX * outCubic(p);
    sy = 1.24 - 0.24 * outCubic(p); sx = 0.84 + 0.16 * outCubic(p);
  } else if (t < B.fall) {
    // Hangs at the top as the fire catches, a little jolt from the blast.
    const s = (t - B.ignite) / 1000;
    y = POWER_APEX - 0.02 * Math.sin(Math.min(1, s * 3) * Math.PI);
    sy = 1 + 0.1 * wobble(s, 4); sx = 1 - 0.07 * wobble(s, 4);
  } else if (t < B.land) {
    // Falls back down, speeding up, stretched a little.
    const p = (t - B.fall) / (B.land - B.fall);
    y = POWER_APEX * (1 - inQuad(p));
    sy = 1 + 0.08 * inQuad(p); sx = 1 - 0.05 * inQuad(p);
  } else if (t < B.done) {
    // Lands with a heavy squash that springs back.
    const s = (t - B.land) / 1000;
    sy = 1 - 0.22 * wobble(s, 3, 6); sx = 1 + 0.15 * wobble(s, 3, 6);
  } else {
    // Stands in its flames, breathing (no more bouncing: calm once the moment has made its point).
    const b = Math.sin(((t - B.done) / 2600) * Math.PI * 2);
    sy = 1 + 0.018 * b; sx = 1 - 0.011 * b;
  }
  return { y, sx, sy, tr };
}

/** Hands for the fire day: cupped low in front (gathering light), fists drawn in to the chest (charging), flung wide and
 *  up as the fire catches. */
const CUP: number[][] = [[0.42, 0.64], [-0.42, 0.64]];
const CHEST: number[][] = [[0.52, 0.28], [-0.52, 0.28]];
const BURST: number[][] = [[-0.96, -0.5], [0.96, -0.5]];

/** The streak's fire day: the character sinks into a crouch with its eyes closed, gathering light in cupped hands that
 *  close into fists at its chest as it trembles harder; bursts up stretched thin with the arms flung up; throws them
 *  wide as the fire catches at the top and hangs there, laughing; falls, lands heavily and cheers in its flames; then
 *  lowers its arms and stands burning, breathing. `k` the aura level (1–5): higher levels gather deeper and burst
 *  wider. Its height and squash are powerPose()'s, as the flame's, so it never comes away from its fire. 6.2 s, held
 *  after its 1.5 s arc (the moment's words come in meanwhile). */
export function power(t: number, d: number, _R: BendyRig, _T: number, k: number): Want {
  const w = W0(), B = POWER_B, ms = t * 1000, p = powerPose(ms), g = (Math.max(1, Math.min(5, k || 1)) - 1) / 4;
  w.ty = -p.y * POWER_U;
  w.sq = p.sy; w.bulge = Math.max(0, 1 - p.sy) * 0.9;
  if (p.tr) { w.tx = p.tr * 0.9 * Math.sin(t * Math.PI * 2 * 17); w.tilt = p.tr * 0.5 * Math.sin(t * Math.PI * 2 * 13 + 1); }
  if (ms < B.crouch) return w;
  if (ms < B.leap) {
    const e = (ms - B.crouch) / (B.leap - B.crouch);
    if (e < 0.45) { hands(w, CUP, true, 2); w.face = 'calm'; w.dip = 2 * smooth(e / 0.45); }
    else { hands(w, CHEST, false, 2.6 + 0.6 * g); w.face = 'dua'; w.dip = 2 + 3 * smooth((e - 0.45) / 0.3) + 2 * g; }
    w.sq -= 0.04 * g * smooth(e); w.snap = 2.2;
    return w;
  }
  if (ms < B.ignite) { hands(w, V_UP, true, 2.8); w.snap = 2; w.face = 'wow'; return w; }
  if (ms < B.fall) {
    const s = (ms - B.ignite) / 1000, wv = 0.06 * Math.sin(s * Math.PI * 2 / 0.42);
    const b = BURST.map(([x, y], i) => [x * (1 + 0.08 * g) + (i ? wv : -wv), y - 0.06 * g + Math.abs(wv)]);
    hands(w, b, true, s < 0.12 ? 2.8 : 1.8); w.snap = s < 0.12 ? 2.4 : 1.5; w.face = 'laugh';
    w.bend = 3 * Math.sin(s * Math.PI * 2 / 0.7);
    return w;
  }
  if (ms < B.land) { hands(w, V_UP, true, 2.2); w.face = 'laugh'; w.snap = 1.6; return w; }
  const s = (ms - B.land) / 1000, down = B.done - B.land + 1400;
  if (s < 0.09) { hands(w, LOW, true, 2.6); w.snap = 2.6; w.face = 'laugh'; w.dip = 3; return w; }
  if (s * 1000 < down) {
    // Cheers in its flames: arms up, waving a little, swaying.
    const c = s - 0.09, sw = Math.sin(c * Math.PI * 2 / 0.8), wv = 0.07 * Math.sin(c * Math.PI * 2 / 0.4);
    hands(w, [[V_UP[0][0] - wv, V_UP[0][1] + wv], [V_UP[1][0] + wv, V_UP[1][1] + wv]], true, c < 0.2 ? 2.2 : 1.6);
    w.bend = 4 * sw; w.tilt = -3 * sw; w.face = 'laugh';
    return w;
  }
  // Lowers its arms and stands burning, smiling, breathing (the idle takes over when the move ends).
  w.face = s * 1000 < down + 900 ? 'happy' : '';
  void d;
  return w;
}

/** The big moves by name, as Cmd.g (bendyStage.ts). */
export const MOVES: Record<string, (t: number, d: number, R: BendyRig, T: number, k: number) => Want> = { leap5, leap10, power };
export const MOVE_MS: Record<string, number> = { leap5: 1450, leap10: 1500, power: 6200 };
