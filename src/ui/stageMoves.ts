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

/** The big moves by name, as Cmd.g (bendyStage.ts). */
export const MOVES: Record<string, (t: number, d: number, R: BendyRig, T: number, k: number) => Want> = { leap5, leap10 };
export const MOVE_MS: Record<string, number> = { leap5: 1450, leap10: 1500 };
