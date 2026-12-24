// The bendy player (owner 2026-12-01: "like Duolingo, where the character becomes so bendy in a unique way, instead of
// just moving a stiff character"). The character is drawn on a canvas from its pieces (folkDraw: the body with its arms
// taken off, the head, the eyes, what lies over them) and moved like rubber, not like a puppet:
// - the body bends along a curve (its feet stay planted), squashes and stretches keeping its volume, and bulges in
//   the middle when it squashes;
// - the head rides the top of that curve, turned with it, and lags behind on a spring (it jiggles when the body stops);
// - the arms are soft hoses from the shoulders to the hands: each hand chases its target on a spring and the arm bows
//   behind it as it moves (drag), bending more when the hand comes near the shoulder;
// - every channel is a spring, so anticipation, overshoot and follow-through come out of the motion itself.
// Pure canvas 2D, so it can run in the folk player's worker. One clock: `step(dt)` moves the springs, `draw()` draws.
import type { EyesPart, Img, Part } from './folkPlay';
import { FIST_CREASES, handCanvas, openHandSpec, pointSpec, thumbSpec } from './hands';


export interface BendyRig {
  kid: boolean; sh: number[][]; rest: number[][]; len: number; sleeve: string; shade: string; skin: string;
  w: number; ws: number; r: number; u2b: [number, number, number, number, number, number]; cape: string | null; mount: 'horse' | 'camel' | null;
  /** The face (the head's capsule, whatever is worn on it): its middle and half its size, in box units. */
  face: number[];
  /** The skin a shade darker (a thumbs up's creases, the anime hand's underside). */
  skinD?: string;
  /** The anime finish (figure.ts `setAnime`): the sleeve's cel colour, its lit cloth laid towards the light over it,
   *  and the hand at rest drawn as figure.ts `animeHand`. None: the flat look. */
  cel?: string | null;
}
/** The pictures: `body` the body without the arms that act (both, or the free left one when the right holds something);
 *  `rest` the body as drawn at rest, arms and what they hold on it, and `fore` what lies over a cape then (forearms, an
 *  item). With a `rest`, the drawn arms are shown until a gesture moves the arms; they hand over to the rubber ones in a
 *  blink and come back once the hands are home. */
export interface BendyLook {
  body: Part | null; rest?: Part | null; fore?: Part | null;
  head: (face: string) => Part | null; eyes: (face: string) => EyesPart | null; over: (face: string) => Part | null;
  /** The character turned round (a spin, a turn to look): the body (without the arms that act) and the head (its face
   *  drawn on, slid round it) drawn at turn `i` of TURN_N (figure.ts `turn`), or null where they are not drawn yet. */
  turned?: (i: number, face: string) => { body: Part | null; head: Part | null } | null;
}
/** How many angles a turn is drawn at (TURN_N pictures round, 22.5° apart). */
export const TURN_N = 16;
/** Which of the TURN_N pictures shows a turn of `yaw` degrees (0 = facing the viewer). */
export const turnIndex = (yaw: number) => ((Math.round(yaw / (360 / TURN_N)) % TURN_N) + TURN_N) % TURN_N;
/** How far in front of the body a hand is carried while the character is turned (box units). */
const HAND_Z = 10;
/** What the player may move: which arms are free (a held item keeps its hand), and where the drawing's rest arms are. */
export interface BendyOpts { free?: boolean[]; phase?: number }
/** How a personality moves (owner's four): softer or snappier springs, bigger or smaller bends. */
export interface Feel { k: number; damp: number; bend: number; arms: number; head: number }
export const FEELS: Record<string, Feel> = {
  calm: { k: 0.8, damp: 1.25, bend: 0.75, arms: 0.85, head: 0.8 },
  cheerful: { k: 1.1, damp: 0.8, bend: 1.15, arms: 1.15, head: 1.2 },
  thoughtful: { k: 0.9, damp: 1.1, bend: 0.9, arms: 0.9, head: 1 },
  playful: { k: 1.2, damp: 0.7, bend: 1.3, arms: 1.25, head: 1.3 },
  // Devoted (2026-12-13).
  gentle: { k: 0.75, damp: 1.3, bend: 0.7, arms: 0.8, head: 0.8 },
  brave: { k: 1.05, damp: 0.95, bend: 1, arms: 1.1, head: 1 },
  wise: { k: 0.75, damp: 1.25, bend: 0.75, arms: 0.85, head: 0.9 },
  joyful: { k: 1.25, damp: 0.7, bend: 1.3, arms: 1.25, head: 1.25 },
  curious: { k: 1, damp: 0.95, bend: 1.05, arms: 1, head: 1.25 },
  determined: { k: 1.15, damp: 0.95, bend: 1, arms: 1.15, head: 0.95 },
  generous: { k: 0.95, damp: 1, bend: 1, arms: 1.05, head: 1 },
  grateful: { k: 0.8, damp: 1.2, bend: 0.8, arms: 0.85, head: 0.85 },
};

class Spring {
  v = 0;
  constructor(public x: number, public k: number, public c: number) {}
  step(target: number, dt: number) { this.v += (this.k * (target - this.x) - this.c * this.v) * dt; this.x += this.v * dt; }
}

/** What a gesture asks of the body at a moment: targets for the springs (relative to rest), the face, how the hands go. */
export interface Want {
  lift: number; sq: number; bulge: number; bend: number; hip: number; tilt: number; face: string;
  /** Each hand's target from its shoulder, in arm lengths (1 = the arm straight), or null for its rest. */
  hands: (number[] | null)[];
  /** A hand's shape: a fist, or open with its fingers spread (a wave). */
  open: boolean[];
  /** Snappy springs this moment (a launch, a landing): the body's stiffness times this; `arm` the hands'. */
  snap: number; arm: number;
  /** A drawn pose's hands and elbows where the drawing puts them (box units of the body at rest, carried by its curve),
   *  in place of `hands`; and each hand's shape (fist, open, cup, point, thumb, raise, palm). */
  at: (number[] | null)[] | null; el: (number[] | null)[] | null; shape: (string | null)[] | null;
  /** The head bowed down (units). */
  dip: number;
  /** Looser springs this moment (a landing that wobbles out like jelly): the body's damping times this. */
  wob: number;
  /** The whole character moved as one, the gesture's own path (no spring): `tx` right and `ty` up (box units, so a leap
   *  can start below the screen), `rot` turned clockwise in the picture's plane (degrees: a somersault, the body tucked),
   *  `yaw` turned round on the spot (degrees, 0 facing the viewer, 90 facing right: drawn from pictures of the character
   *  at that angle, never a flat cut-out squeezed) and `sc` scaled, all about the middle of the body (PIVOT). Its
   *  shadow stays on the ground. */
  tx: number; ty: number; rot: number; yaw: number; sc: number;
  /** Where the pupils look this moment (the figure's units, as its darting eyes: x right, y down), or null for the
   *  player's own choice. The eyes lead: a move looks at what it reacts to before the body goes. */
  look: number[] | null;
  /** The robe's hem flared out (+, the lower robe wider: air under it, a spin) or pulled in (−). A spring with little
   *  damping chases it, so the hem trails the body and swings past before it settles. */
  flare: number;
  /** A drawn pose of the character's own (a personality's move: feelings.ts SCRIPTS pose), `q` how far there and `sh`
   *  1 once the hand takes its shape; the stage turns it into `at`, `el`, `shape` and its face. */
  pose: [string, number, number] | null;
  /** How far each hand is in front of the body (+, towards the viewer in the front view) or behind it (−), in arm
   *  lengths, or null for the usual small step forward. A turned character carries it round, so side-on a hand reaching
   *  ahead or raised in front shows past the chest instead of on the body's middle line. */
  hz?: (number | null)[] | null;
  /** A hand drawn over the head and let onto the face (at the chin, shielding the eyes, wiping the brow, peeking);
   *  otherwise hands go round the face and under the head. */
  front?: boolean[] | null;
}
/** How much further a raised hand reaches than the arm's resting length (the head is big against the arm): none below
 *  0.4 arm lengths up, up to 45 % more at full height, so raised hands come up beside the head, above the eyes. A
 *  child's raised hand reaches 40 % further at any height. */
export const reachUp = (y: number, kid: boolean) => (y >= 0 ? 1 : kid ? 1.4 : 1 + 0.45 * Math.min(1, Math.max(0, (-y - 0.4) / 0.5)));
/** How much of a hem flare a height of the body takes (0 = the feet on the ground, 1 = the neck): all of it at the hem
 *  (0.12), easing in from the feet and gone by the waist. */
export const hemK = (v: number) => {
  if (v <= 0 || v >= 0.7) return 0;
  const f = Math.max(0, (v - 0.12) / 0.58);
  return Math.sin((Math.PI / 2) * Math.min(1, v / 0.12)) * (1 - f) * (1 - f);
};
/** Where the whole character turns and scales about (box units: the middle of the body, the head and feet included). */
export const PIVOT = [100, 160];
/** `t` seconds into a gesture lasting `d`; `T` the clock (a rider's gestures keep time with the gait). */
export type Gesture = (t: number, d: number, rig: BendyRig, T: number) => Want;

export const W0 = (): Want => ({ lift: 0, sq: 1, bulge: 0, bend: 0, hip: 0, tilt: 0, face: '', hands: [null, null], open: [false, false], snap: 1, arm: 1, wob: 1, at: null, el: null, shape: null, dip: 0, tx: 0, ty: 0, rot: 0, yaw: 0, sc: 1, look: null, flare: 0, pose: null, hz: null, front: null });
const ss = (x: number) => (x <= 0 ? 0 : x >= 1 ? 1 : x * x * (3 - 2 * x));
const seg = (t: number, a: number, b: number) => ss((t - a) / (b - a));

/** The gestures, `t` seconds into one lasting `d` seconds. */
export const GESTURES: Record<string, Gesture> = {
  idle: (t) => { const w = W0(); w.sq = 1 + 0.018 * Math.sin(t * Math.PI * 2 / 3.2); w.bulge = 0.025 * Math.sin(t * Math.PI * 2 / 3.2); w.bend = 2.4 * Math.sin(t * Math.PI * 2 / 4.6); return w; },
  // A hop of joy: down into a squash, a stretch up and away, arms flung up, a squash on landing that wobbles out.
  hop: (t, _d, R) => {
    const w = W0(); w.face = 'laugh';
    const up = 0.3, top = 0.5, land = 0.68;
    if (t < up) { w.sq = 0.8; w.bulge = 0.16; w.tilt = 6; w.hands = R.sh.map((_, i) => [(i ? 1 : -1) * 0.6, 0.82]); w.face = 'happy'; }
    else if (t < land) {
      const a = (t - up) / (top - up), b = (t - top) / (land - top);
      w.lift = t < top ? 34 * (1 - (1 - a) * (1 - a)) : 34 * (1 - b * b);
      w.sq = t < top ? 1.24 : 1.06; w.bulge = -0.06; w.snap = 2.2; w.tilt = -4; w.arm = 2.4;
      w.hands = R.sh.map((_, i) => [(i ? 1 : -1) * 0.78, -0.68]); w.open = [true, true];
    } else { w.sq = t < land + 0.09 ? 0.76 : 1; w.bulge = t < land + 0.09 ? 0.18 : 0; w.snap = 2.4; }
    return w;
  },
  // A wave: the body leans into it in a curve, the arm a whip, the head tipped towards the hand.
  wave: (t, d) => {
    const w = W0(); w.face = 'happy';
    const on = seg(t, 0, 0.25) * (1 - seg(t, d - 0.3, d));
    const s = Math.sin((t - 0.25) * Math.PI * 2 * 2.3) * (t > 0.25 && t < d - 0.3 ? 1 : 0);
    w.bend = -9 * on + 3 * s * on; w.tilt = 9 * on; w.sq = 1 + 0.05 * on;
    w.hands = [null, on > 0.02 ? [0.55 + 0.24 * s, -0.95 * on + 0.1] : null]; w.open = [false, true];
    return w;
  },
  // A cheer: a crouch, then up tall with both arms shooting up, wiggling, the body shimmying under them.
  cheer: (t, d) => {
    const w = W0(); w.face = 'laugh';
    if (t < 0.18) { w.sq = 0.84; w.bulge = 0.12; w.hands = [[-0.55, 0.85], [0.55, 0.85]]; w.face = 'happy'; return w; }
    const on = 1 - seg(t, d - 0.35, d), s = Math.sin((t - 0.18) * Math.PI * 2 * 2.6);
    w.sq = 1 + 0.16 * on; w.snap = t < 0.3 ? 2 : 1; w.arm = t < 0.45 ? 2.6 : 1.3; w.lift = 10 * Math.max(0, Math.sin(Math.min(1, (t - 0.18) / 0.32) * Math.PI)) * on;
    w.bend = 6 * s * on; w.tilt = -5 * s * on;
    w.hands = on > 0.05 ? [[-0.6 - 0.14 * s, -0.86 * on], [0.6 - 0.14 * s, -0.86 * on]] : [null, null]; w.open = [true, true];
    return w;
  },
  // A happy wiggle: big C-curves side to side, the hands swinging the other way, the head counter-turning.
  wiggle: (t, d) => {
    const w = W0(); w.face = 'happy';
    const on = seg(t, 0, 0.2) * (1 - seg(t, d - 0.3, d)), s = Math.sin(t * Math.PI * 2 * 1.7);
    w.bend = 28 * s * on; w.hip = -7 * Math.sin(t * Math.PI * 2 * 1.7 - 0.6) * on; w.tilt = -12 * s * on; w.sq = 1 + 0.04 * Math.abs(s) * on; w.bulge = 0.05 * on;
    w.hands = [[-0.7 + 0.22 * s, 0.74], [0.7 + 0.22 * s, 0.74]].map((h) => (on > 0.05 ? [h[0], h[1] + (1 - on) * 0.15] : null));
    return w;
  },
  // In the saddle: the body whips with each stride of the canter (back as the hooves land, forward as they push off),
  // squashes a little on each landing; both hands low on the reins. A camel's slow sway rocks it side to side instead.
  ride: (t, d, R, T) => riding(T, R.mount === 'camel'),
  // Riding, one hand off the reins to wave, the body leaning into it.
  ridewave: (t, d, R, T) => {
    const w = riding(T, R.mount === 'camel'), on = seg(t, 0, 0.3) * (1 - seg(t, d - 0.35, d)), s = Math.sin((t - 0.3) * Math.PI * 2 * 2.3) * (t > 0.3 && t < d - 0.35 ? 1 : 0);
    w.face = 'happy'; w.bend += -7 * on + 2.5 * s * on; w.tilt += 8 * on;
    if (on > 0.02) { w.hands[1] = [0.5 + 0.22 * s, -0.95 * on + 0.15]; w.open = [false, true]; }
    return w;
  },
  // Riding, both arms up for a moment, stretching tall out of the saddle.
  ridecheer: (t, d, R, T) => {
    const w = riding(T, R.mount === 'camel'), on = seg(t, 0.12, 0.3) * (1 - seg(t, d - 0.4, d)), s = Math.sin(t * Math.PI * 2 * 2.6);
    w.face = 'laugh';
    if (t < 0.15) { w.sq = 0.88; w.bulge = 0.1; return w; }
    w.sq += 0.12 * on; w.arm = t < 0.4 ? 2.4 : 1.2; w.bend += 4 * s * on;
    if (on > 0.05) { w.hands = [[-0.8 - 0.1 * s, -0.62 * on], [0.8 - 0.1 * s, -0.62 * on]]; w.open = [true, true]; }
    return w;
  },
};
// Test 2 (owner: "like Duolingo exactly"): the same gestures posed by hand, as an animator would key them: a wind-up
// held for a beat, an extreme pose reached fast (the arms smear), an overshoot, a hold, and a jelly settle.
const sgn = (i: number) => (i ? 1 : -1);
export const POSED: Record<string, Gesture> = {
  // The hop: down into a deep squash and held (a little tremble), then a stretched launch with the arms rocketing up and
  // the eyes popping, round at the top with the fingers spread, stretched again on the way down, a splat, a wobble.
  hop: (t) => {
    const w = W0();
    const L0 = 0.3, AP = 0.55, LAND = 0.8;
    if (t < L0) {
      w.sq = 0.7 + (t > 0.1 ? 0.012 * Math.sin(t * 70) : 0); w.bulge = 0.2; w.snap = 1.7; w.face = 'happy'; w.tilt = 3;
      w.hands = [0, 1].map((i) => [sgn(i) * 0.75, 0.5]); w.arm = 1.6;
    } else if (t < LAND) {
      const a = (t - L0) / (AP - L0), b = (t - AP) / (LAND - AP);
      w.lift = t < AP ? 48 * (1 - (1 - a) * (1 - a)) : 48 * (1 - b * b);
      w.face = t < L0 + 0.11 ? 'wow' : 'laugh'; w.open = [true, true];
      if (t < L0 + 0.12) { w.sq = 1.38; w.bulge = -0.08; w.snap = 3.2; w.arm = 4; w.hands = [0, 1].map((i) => [sgn(i) * 0.5, -1.08]); }
      else if (t < AP + 0.07) { w.sq = 0.94; w.bulge = 0.06; w.snap = 1.6; w.arm = 3; w.tilt = -5; w.hands = [0, 1].map((i) => [sgn(i) * 0.86, -0.82]); }
      else { w.sq = 1.16; w.snap = 2.2; w.arm = 2.4; w.hands = [0, 1].map((i) => [sgn(i) * 0.92, -0.55]); }
    } else if (t < LAND + 0.12) {
      w.sq = 0.66; w.bulge = 0.16; w.snap = 3.6; w.face = 'happy'; w.arm = 2.4; w.hands = [0, 1].map((i) => [sgn(i) * 0.85, 0.62]);
    } else { w.face = 'happy'; w.wob = 0.6; }
    return w;
  },
  // The cheer: fists tucked in a crouch, held; then an explosion upward, arms rocketing into a V (smeared), eyes popping;
  // a hold pumping the fists with a shimmy; the arms come down and the body settles like jelly.
  cheer: (t, d) => {
    const w = W0();
    const GO = 0.26, DOWN = d - 0.6;
    if (t < GO) { w.sq = 0.74 + (t > 0.08 ? 0.01 * Math.sin(t * 80) : 0); w.bulge = 0.18; w.snap = 1.7; w.tilt = 4; w.face = 'happy'; w.hands = [0, 1].map((i) => [-sgn(i) * 0.3, 0.6]); w.arm = 1.8; return w; }
    w.open = [true, true];
    if (t < GO + 0.12) { w.sq = 1.36; w.bulge = -0.08; w.snap = 3.2; w.arm = 4; w.face = 'wow'; w.lift = 16 * Math.sin(((t - GO) / 0.3) * Math.PI); w.hands = [0, 1].map((i) => [sgn(i) * 0.4, -1.15]); return w; }
    if (t < DOWN) {
      const u = t - GO - 0.12, s = Math.sin(u * Math.PI * 2 * 2.2), pump = Math.abs(Math.sin(u * Math.PI * 2 * 2.2));
      w.face = 'laugh'; w.lift = t < GO + 0.3 ? 16 * Math.sin(((t - GO) / 0.3) * Math.PI) : 0;
      w.sq = 1.1 + 0.06 * pump; w.bend = 9 * s; w.hip = -4 * s; w.tilt = -7 * s; w.arm = u < 0.15 ? 2 : 1.6;
      w.hands = [0, 1].map((i) => [sgn(i) * 0.72 - 0.08 * s, -0.98 + 0.16 * pump]);
      return w;
    }
    if (t < DOWN + 0.2) { w.sq = 0.86; w.bulge = 0.1; w.snap = 2.2; w.face = 'happy'; w.arm = 2; w.hands = [0, 1].map((i) => [sgn(i) * 0.7, 0.75]); w.open = [false, false]; return w; }
    w.face = 'happy'; w.wob = 0.6; w.open = [false, false];
    return w;
  },
};

function riding(T: number, camel: boolean): Want {
  const w = W0();
  if (camel) {
    const s = Math.sin(2 * Math.PI * (T / 1.8 - 0.2));
    w.bend = 7 * s; w.hip = -2.5 * s; w.tilt = -4 * s; w.sq = 1 - 0.025 * Math.abs(Math.cos(2 * Math.PI * T / 1.8));
  } else {
    const tt = T % 6.4, e = tt < 4 ? Math.min(1, tt / 0.5) : Math.max(0, 1 - (tt - 4) / 0.5);
    const s = Math.sin(2 * Math.PI * (T / 0.8 - 0.3)), land = Math.max(0, Math.cos(2 * Math.PI * (T / 0.8 - 0.05)));
    w.bend = 5 + 9 * e * s; w.tilt = -5 * e * s; w.sq = 1 - 0.07 * e * land * land; w.bulge = 0.06 * e * land;
  }
  // Both hands low in front of the belly on the reins (the left hand in from the left shoulder, the right from the right).
  w.hands = [[0.1, 0.6], [-0.1, 0.6]];
  return w;
}

/** One bendy character. */
/** Half the anime hand picture's side, hand units (the palm runs -15..25 across, the thumb to 26 up or down). */
const HAND_B = 30;
/** A hand drawn once at `s` device pixels a hand unit (a little over, for a clean edge once turned), or null where no
 *  canvas can be made (then it is drawn in place each frame). */
function handPicture(s: number, draw: (c: OffscreenCanvasRenderingContext2D | CanvasRenderingContext2D) => void): OffscreenCanvas | HTMLCanvasElement | null {
  const n = Math.max(8, Math.ceil(2 * HAND_B * s * 1.5));
  const cv: OffscreenCanvas | HTMLCanvasElement | null = typeof OffscreenCanvas !== 'undefined' ? new OffscreenCanvas(n, n)
    : typeof document !== 'undefined' ? Object.assign(document.createElement('canvas'), { width: n, height: n }) : null;
  const c = cv?.getContext('2d') as OffscreenCanvasRenderingContext2D | CanvasRenderingContext2D | null;
  if (!cv || !c) return null;
  c.scale(n / (2 * HAND_B), n / (2 * HAND_B)); c.translate(HAND_B, HAND_B); draw(c);
  return cv;
}
export class Bendy {
  private lift: Spring; private sq: Spring; private bulge: Spring; private bend: Spring; private hip: Spring; private tilt: Spring;
  private hx: Spring; private hy: Spring; private hs: Spring; private dip: Spring; private flare: Spring;
  private hands: { x: Spring; y: Spring }[];
  /** Each arm's pull towards a drawn elbow (0 none, 1 the curve runs through it) and that elbow. */
  private elw: Spring[]; private elT: (number[] | null)[] = [null, null];
  /** The drawn elbow the curve is pulled through, easing to a new pose's (a pose that follows another moved it in one
   *  frame, and the bend jumped past the hand). */
  private elE: (number[] | null)[] = [null, null];
  private shape: (string | null)[] = [null, null];
  /** How far the rubber arms have taken over from the drawn ones (0 the drawing, 1 the rubber arms). */
  private ao = 0;
  private free: boolean[];
  /** Where the pupils look (the figure's own units, as its darting eyes), set by the caller each frame. */
  look = [0, 0];
  /** The whole character's move this frame (Want tx, ty, rot, yaw, sc). */
  private g = [0, 0, 0, 0, 1];
  /** While turned: cos and sin of the turn drawn (the arms are carried round with it), else null. */
  private yp: number[] | null = null;
  /** Where each hand was last drawn while turned, and the time step since (its smear comes from how fast it went). */
  private ph: (number[] | null)[] = [null, null];
  /** The turned picture drawn last (its index), so a step to the next one is not taken for the hands' speed. */
  private pti = -1;
  /** Each hand's depth (Want hz, arm lengths) and whether it goes over the head (Want front), this frame. */
  private hzv: number[] = [0, 0]; private fr: boolean[] = [false, false];
  private dt = 1 / 60;
  /** The whole body's height (Want ty) last frame and its speed then, for the loose parts' inertia. */
  private py: number | null = null; private vy = 0;
  private neck = [100, 125];
  private t = 0;
  face = '';
  private open = [false, false];
  private eyeCache = new Map<string, { c: Img; x: number; y: number; w: number; h: number }>();
  private capePath: Path2D | null;
  private headC: number[] | null;
  /** The head's turn and squash as last drawn (to find the face where it really is). */
  private hL = [1, 0, 0, 1];
  /** `base`: where the body's curve starts (the feet, 250; a rider's seat). */
  constructor(private R: BendyRig, private L: BendyLook, private px: number, private feel: Feel = FEELS.calm, private base = 250, private v2 = false, o: BendyOpts = {}) {
    const k = feel.k, c = feel.damp;
    this.free = o.free ?? [true, true];
    this.t = o.phase ?? 0;
    this.ao = L.rest ? 0 : 1;
    this.dip = new Spring(0, 200 * k, 15 * c);
    // The hem: soft and lightly damped, so it trails and swings past (follow-through).
    this.flare = new Spring(0, 260, 9);
    this.elw = [0, 1].map(() => new Spring(0, 220, 26));
    this.lift = new Spring(0, 900 * k, 40 * c); this.sq = new Spring(1, 520 * k, 15 * c); this.bulge = new Spring(0, 420 * k, 14 * c);
    this.bend = new Spring(0, 160 * k, 11 * c); this.hip = new Spring(0, 200 * k, 12 * c); this.tilt = new Spring(0, 140 * k, 10 * c);
    this.neck = [100, R.kid ? 147.2 : 125];
    this.hx = new Spring(this.neck[0], 380 * k, 15 * c); this.hy = new Spring(this.neck[1], 380 * k, 15 * c); this.hs = new Spring(1, 300 * k, 9 * c);
    this.hands = R.rest.map((p) => ({ x: new Spring(p[0], 150 * k, 10.5 * c), y: new Spring(p[1], 150 * k, 10.5 * c) }));
    // The face's middle (from the neck) and its radius, for keeping raised hands off it.
    this.headC = [R.face[0] - this.neck[0], R.face[1] - this.neck[1], R.face[2]];
    this.capePath = R.cape ? (() => { const p = new Path2D(), [a, b, c2, d, e, f] = R.u2b; p.addPath(new Path2D(R.cape!), { a, b, c: c2, d, e, f }); return p; })() : null;
  }
  // ---------- the body's curve: a point at height v (0 = the feet, 1 = the neck) and its width there
  private get H() { return this.base - this.neck[1]; }
  private bx(v: number) { return (this.bend.x * v * v + this.hip.x * Math.sin(Math.PI * Math.min(1, Math.max(0, v)))) * this.feel.bend; }
  private wx(v: number) { const sy = Math.max(0.5, this.sq.x); return (1 / Math.sqrt(sy)) * (1 + this.bulge.x * Math.sin(Math.PI * Math.min(1, Math.max(0, v))) + this.flare.x * hemK(v)); }
  private Y(v: number) { return this.base - this.lift.x - v * this.H * this.sq.x; }
  /** Where a point of the resting body (box units) is now. */
  private at(x: number, y: number) { const v = (this.base - y) / this.H; return [100 + (x - 100) * this.wx(v) + this.bx(v), this.Y(v)]; }

  /** Moves the springs on by `dt` seconds towards what the gesture wants. */
  step(dt: number, w: Want) {
    const n = Math.max(1, Math.ceil(dt / (1 / 480))), h = dt / n;
    for (let i = 0; i < 2; i++) this.elT[i] = w.el?.[i] && this.free[i] ? w.el[i] : null;
    // Inertia (owner 2026-12-22, "realistic physics"): the hands, the head and the hem feel the whole body's rise and fall
    // (a big move's ty) as a passenger feels a lift: pressed down as it shoots up, light in the air (everything falls
    // together, so nothing weighs), carried on down when the feet stop it, then springing back. Each frame the change in
    // the body's speed kicks them the other way. A step of more than 6000 units a second is a cut (a move starting below
    // the screen), not a motion.
    const ty = w.ty ?? 0;
    if (this.py !== null && dt > 0) {
      const vy = (ty - this.py) / dt;
      if (Math.abs(vy) < 6000) {
        const dv = vy - this.vy;
        if (dv) { for (const H of this.hands) H.y.v += dv * 0.08; this.hy.v += dv * 0.05; this.flare.v -= dv * 0.0035; }
        this.vy = vy;
      } else this.vy = 0;
    }
    this.py = ty;
    for (let i = 0; i < n; i++) this.tick(h, w);
    this.t += dt; this.face = w.face; this.open = w.open;
    this.g[0] = w.tx ?? 0; this.g[1] = w.ty ?? 0; this.g[2] = w.rot ?? 0; this.g[3] = w.yaw ?? 0; this.g[4] = w.sc ?? 1; this.dt = dt;
    this.shape = [0, 1].map((i) => w.shape?.[i] ?? (w.open[i] ? 'open' : null));
    // The rubber arms take over the moment a free hand is asked to move (the hands are still home then, where the two
    // lie in the same place) and hand back to the drawn ones only once both hands are home again and still, fading out
    // over the resting picture. The resting picture is never drawn over a rubber arm: that made the arm look as if it
    // rose from behind the back and slipped behind it again (owner, 2026-12-02).
    // (Until the armless body is drawn, the drawn arms stay: nothing to hand over to.)
    if (this.L.rest) {
      let busy = false, home = true;
      if (!this.L.body && this.free.some(Boolean)) { this.ao = 0; return; }
      for (let i = 0; i < 2; i++) {
        if (!this.free[i]) continue;
        if (w.at?.[i] || w.hands[i]) { busy = true; break; }
        const r = this.at(this.R.rest[i][0], this.R.rest[i][1]), H = this.hands[i];
        const d = Math.hypot(H.x.x - r[0], H.y.x - r[1]), sp = Math.hypot(H.x.v, H.y.v);
        if (d > this.R.r * 0.22 || sp > 40) busy = true;
        if (d > this.R.r * 0.05 || sp > 10) home = false;
      }
      if (busy) this.ao = 1; else if (home) this.ao = Math.max(0, this.ao - dt / 0.18);
    }
  }
  /** Whether everything has come to rest (the caller may draw less often). */
  settled() {
    const sp = [this.sq, this.bulge, this.bend, this.hip, this.tilt, this.hs, this.dip, this.flare];
    return this.ao === 0 && sp.every((s) => Math.abs(s.v) < 0.02) && this.hands.every((h) => Math.abs(h.x.v) + Math.abs(h.y.v) < 0.5);
  }
  private tick(dt: number, w: Want) {
    const snap = w.snap;
    this.lift.x = w.lift; // the lift is the gesture's own path (a parabola), springs would round it off
    const loose = [this.sq, this.bulge, this.bend, this.hip, this.tilt], c0 = w.wob !== 1 ? loose.map((sp) => sp.c) : null;
    if (c0) loose.forEach((sp) => { sp.c *= w.wob; });
    // (Test 2: a snappier spring is damped to match, so it snaps without ringing.)
    const k0 = this.sq.k, cq = this.sq.c; this.sq.k = k0 * snap; if (this.v2) this.sq.c = cq * Math.sqrt(snap);
    this.sq.step(w.sq, dt); this.sq.k = k0; this.sq.c = cq;
    this.bulge.step(w.bulge, dt); this.bend.step(w.bend, dt); this.hip.step(w.hip, dt); this.tilt.step(w.tilt, dt); this.dip.step(w.dip, dt);
    this.flare.step(w.flare ?? 0, dt);
    for (let i = 0; i < 2; i++) {
      this.elw[i].step(this.elT[i] ? 1 : 0, dt);
      const T = this.elT[i], E = this.elE[i];
      if (T && (!E || this.elw[i].x < 0.02)) this.elE[i] = [T[0], T[1]];
      else if (T && E) { const a = 1 - Math.exp(-dt * 16); E[0] += (T[0] - E[0]) * a; E[1] += (T[1] - E[1]) * a; }
    }
    if (c0) loose.forEach((sp, j) => { sp.c = c0[j]; });
    // The head chases the top of the body's curve, and squashes after the body does.
    const nk = this.at(100, this.neck[1]);
    this.hx.step(nk[0], dt); this.hy.step(nk[1], dt); this.hs.step(this.sq.x, dt);
    // It stays on its neck: a lag of a few units, never a gap.
    const ox = this.hx.x - nk[0], oy = this.hy.x - nk[1], od = Math.hypot(ox, oy), M = (this.v2 ? 5 : 3.5) * this.feel.head;
    if (od > M) { this.hx.x = nk[0] + (ox / od) * M; this.hy.x = nk[1] + (oy / od) * M; this.hx.v *= 0.6; this.hy.v *= 0.6; }
    for (let i = 0; i < 2; i++) {
      // An arm that holds something stays as drawn (its hand follows its rest place, unseen).
      const ab = this.free[i] ? w.at?.[i] ?? null : null;
      const S = this.at(this.R.sh[i][0], this.R.sh[i][1]), hw = this.free[i] && !ab ? w.hands[i] : null;
      // A raised hand reaches further (the head is big against the arm): up beside the head, the arm stretching.
      const up = hw ? reachUp(hw[1], this.R.kid) : 1, fr = !!hw && !!w.front?.[i];
      this.fr[i] = fr; this.hzv[i] = hw ? w.hz?.[i] ?? 0 : 0;
      const T = ab ? this.at(ab[0], ab[1]) : hw ? [S[0] + hw[0] * this.R.len, S[1] + hw[1] * up * this.R.len] : this.at(this.R.rest[i][0], this.R.rest[i][1]);
      // A raised hand goes beside the head, never over the face (unless it is meant to be on it: Want front).
      if (hw && this.headC && !fr) {
        const c = this.faceAt(), ex = T[0] - c[0], ey = T[1] - c[1], ed = Math.hypot(ex, ey) || 1, m = c[2] + this.R.r * (w.open[i] ? 1.55 : 1.15);
        if (ed < m) { const sd = i ? 1 : -1, ux = ex * sd > 0 ? ex / ed : sd * 0.7, uy = ex * sd > 0 ? ey / ed : -0.7; T[0] = c[0] + ux * m; T[1] = c[1] + uy * m; }
      }
      const hx = this.hands[i].x, hy = this.hands[i].y, k0 = hx.k;
      const c1 = hx.c; hx.k = hy.k = k0 * w.arm; hx.c = hy.c = c1 * Math.sqrt(w.arm) * (this.v2 ? 1.15 : 1);
      hx.step(T[0], dt); hy.step(T[1], dt); hx.k = hy.k = k0; hx.c = hy.c = c1;
      // On its way too (a hand chasing its target, the body swaying under it): it slides round the face, never over it.
      // (A drawn pose's hand is placed beside the face by the drawing itself: at the chin, behind the ear.)
      if (this.headC && !ab && !fr) {
        const c = this.faceAt(), ex = hx.x - c[0], ey = hy.x - c[1], ed = Math.hypot(ex, ey) || 1;
        const m = c[2] + this.R.r * (w.open[i] ? 1.45 : 1.05);
        if (ed < m && ey < c[2] * 1.1) {
          const ux = ex / ed, uy = ey / ed, vin = hx.v * ux + hy.v * uy;
          hx.x = c[0] + ux * m; hy.x = c[1] + uy * m;
          if (vin < 0) { hx.v -= vin * ux; hy.v -= vin * uy; }
        }
      }
      // Hands never go through the floor.
      const floor = 250 - this.lift.x - this.R.r;
      if (this.base === 250) {
      if (hy.x > floor) { hy.x = floor; if (hy.v > 0) hy.v *= -0.2; }
      }
    }
  }

  /** The face as a circle where it is now: its place on the head turned, squashed and stretched as last drawn. */
  private faceAt() {
    const C = this.headC!, L = this.hL, sc = Math.max(Math.hypot(L[0], L[1]), Math.hypot(L[2], L[3]));
    return [this.hx.x + L[0] * C[0] + L[2] * C[1], this.hy.x + this.dip.x + L[1] * C[0] + L[3] * C[1], C[2] * sc];
  }
  /** Where the hands are now (to lay reins from them). */
  handsAt() { return this.hands.map((h) => [h.x.x, h.y.x]); }
  /** Draws the moment (box units: the canvas transform maps the figure's 290 × 308 box). */
  draw(ctx: CanvasRenderingContext2D | OffscreenCanvasRenderingContext2D, only?: 'arms') {
    const R = this.R;
    if (only) {
      // Only the arms and hands (a rider's, again over the saddle cloth, under a clip the caller sets).
      const arms = [0, 1].map((i) => this.arm(i));
      for (const a of arms) this.hose(ctx, a, this.capePath ? 'fore' : 'all');
      for (let i = 0; i < 2; i++) this.hand(ctx, arms[i], i);
      return;
    }
    // The shadow on the ground, smaller while up (and none while the character is still below its ground: a leap
    // coming up from under the screen).
    const [gx, gy, gr, gyaw, gsc] = this.g, up = Math.max(0, this.lift.x + gy), sk = Math.max(0, 1 - up / 130);
    if (this.base === 250 && gy > -4 && sk > 0) {
    ctx.save(); ctx.translate(100 + gx, 247.8); ctx.scale(sk * this.wx(0) * gsc, sk * gsc);
    ctx.beginPath(); ctx.ellipse(0, 0, R.kid ? 46 : 56, 5.2, 0, 0, Math.PI * 2); ctx.fillStyle = `rgba(0,0,0,${0.16 * Math.max(0, 1 - up / 100)})`; ctx.fill(); ctx.restore();
    }
    const moved = gx !== 0 || gy !== 0 || gr !== 0 || gsc !== 1;
    if (moved) {
      ctx.save();
      ctx.translate(gx + PIVOT[0], -gy + PIVOT[1]);
      if (gr) ctx.rotate((gr * Math.PI) / 180);
      if (gsc !== 1) ctx.scale(gsc || 0.001, gsc || 0.001);
      ctx.translate(-PIVOT[0], -PIVOT[1]);
    }
    const ti = turnIndex(gyaw), T = ti ? this.L.turned?.(ti, this.face) ?? this.L.turned?.(ti, '') : null;
    if (T?.body && T.head) this.turnedFigure(ctx, T.body, T.head, (ti * 2 * Math.PI) / TURN_N);
    else { this.yp = null; this.ph = [null, null]; this.pti = -1; this.figure(ctx); }
    if (moved) ctx.restore();
  }
  /** The character turned round: the pictures drawn at that angle, the rubber arms carried round with it (shoulders and
   *  hands where the turn puts them), the far arm behind the body, the near one in front; a hand going fast smears. */
  private turnedFigure(ctx: CanvasRenderingContext2D | OffscreenCanvasRenderingContext2D, body: Part, head: Part, psi: number) {
    const c = Math.cos(psi), s = Math.sin(psi), cape = !!this.capePath;
    // The hands are carried round with the picture, 22.5 degrees at a time: the frame it steps to the next picture they
    // jump with it, which is not the hand moving fast (a slow turntable spin smeared on every step). No smear then.
    const ti = Math.round((psi * TURN_N) / (2 * Math.PI)), stepped = ti !== this.pti;
    this.pti = ti;
    this.yp = [c, s];
    const arms = [0, 1].filter((i) => this.free[i]).map((i) => {
      const A = this.arm(i), z = -(this.R.sh[i][0] - 100) * s + 4 * c, p = stepped ? null : this.ph[i];
      const v = p ? [(A.H[0] - p[0]) / this.dt, (A.H[1] - p[1]) / this.dt] : [0, 0];
      this.ph[i] = [A.H[0], A.H[1]];
      return { i, A, z, m: this.v2 ? this.smearAt(A.H, v[0], v[1]) : null };
    });
    for (const { i, A, z } of arms) if (z < 0) { this.hose(ctx, A, 'all'); this.hand(ctx, A, i); }
    this.warp(ctx, body);
    // A near hand raised above the shoulder is beside the head, nearer the viewer than the head: its arm goes over it
    // (seen from the side or from behind; at three quarters from the front it would cover the face).
    const above = (i: number, A: { S: number[]; H: number[] }) => this.fr[i] || (Math.abs(s) > (c < 0 ? 0.5 : 0.8) && A.H[1] < A.S[1] - 0.3 * this.R.len);
    const near = (pass: boolean, over: boolean, part: 'all' | 'fore' = 'all', hand = true) => {
      for (const { i, A, z, m } of arms) if (z >= 0 && pass && above(i, A) === over) {
        this.hose(ctx, A, part); if (!hand) continue;
        if (m) this.streak(ctx, A.H, m); this.hand(ctx, A, i);
      }
    };
    // A cape (a hijab's drape, a shemagh) lies over the shoulders from every side, as it does facing the front (figure):
    // the whole arm under it, then the forearm and hand over it. (The whole arm over it read as a sleeve on the cloth.)
    near(true, false, 'all', !cape);
    this.head(ctx, head);
    near(cape, false, 'fore');
    near(true, true);
  }
  private figure(ctx: CanvasRenderingContext2D | OffscreenCanvasRenderingContext2D) {
    // Arms behind a hijab's cape are drawn in two: the upper arm under the head (the cape), the forearm over it.
    // At rest the drawn arms (and what they hold) are part of the body; while the rubber arms act they are drawn instead,
    // the drawn ones fading over them for a blink as they hand over.
    const cape = !!this.capePath, ao = this.ao, rest = this.L.rest;
    const live = ao > 0 || !rest, fi = [0, 1].filter((i) => this.free[i]);
    const arms = live ? fi.map((i) => ({ i, A: this.arm(i) })) : [];
    // Handing back (the hands home and still): the resting picture whole, the rubber arms fading out over it.
    const fading = !!rest && ao < 1, aa = fading ? ao : 1;
    const smear = live && !fading && this.v2 ? arms.map(({ i }) => this.smearOf(i)) : null;
    // A sleeve lies behind the body while its hand is near home (as the drawn arms do at rest) and swings in front of
    // it as the hand moves away, so taking over and handing back never show an arm jumping in front of or behind the
    // body (owner, 2026-12-02).
    ctx.globalAlpha = aa;
    if (cape) for (const { A } of arms) this.hose(ctx, A, 'upper');
    else for (const { A } of arms) this.hose(ctx, A, 'all');
    ctx.globalAlpha = 1;
    this.warp(ctx, fading || !live ? rest : this.L.body);
    if (!cape) for (const { i, A } of arms) {
      const f = this.front(i);
      if (f > 0.01) { ctx.globalAlpha = aa * f; this.hose(ctx, A, 'all'); }
    }
    ctx.globalAlpha = aa;
    if (!cape) arms.forEach(({ i, A }) => { if (!this.fr[i]) this.hand(ctx, A, i); });
    ctx.globalAlpha = 1;
    this.head(ctx);
    const fore = this.L.fore;
    if (fore) { const fa = this.free[1] ? 1 - ao : 1; if (fa > 0.01) { ctx.globalAlpha = fa; this.warp(ctx, fore); ctx.globalAlpha = 1; } }
    ctx.globalAlpha = aa;
    if (cape) for (const { A } of arms) this.hose(ctx, A, 'fore');
    if (smear) smear.forEach((m, j) => { if (m) this.streak(ctx, arms[j].A.H, m); });
    if (cape) arms.forEach(({ i, A }) => this.hand(ctx, A, i));
    // A hand on the face (Want front): its sleeve and hand over the head.
    if (!cape) for (const { i, A } of arms) if (this.fr[i]) { this.hose(ctx, A, 'all'); this.hand(ctx, A, i); }
    ctx.globalAlpha = 1;
  }
  private body(ctx: CanvasRenderingContext2D | OffscreenCanvasRenderingContext2D) { this.warp(ctx, this.L.body); }
  /** How far in front of the body a sleeve lies: 0 while its hand is near home (behind, like the drawn arms at rest),
   *  1 once the hand has moved a good way off. */
  front(i: number) {
    const r = this.at(this.R.rest[i][0], this.R.rest[i][1]), H = this.hands[i];
    const q = Math.min(1, Math.max(0, (Math.hypot(H.x.x - r[0], H.y.x - r[1]) / this.R.len - 0.08) / 0.37));
    return q * q * (3 - 2 * q);
  }
  /** A picture of the body (box units at rest) drawn along the body's curve. */
  private warp(ctx: CanvasRenderingContext2D | OffscreenCanvasRenderingContext2D, p: Part | null | undefined) {
    if (!p) return;
    // Slices from the feet up, each with its own width and shear, so the outline follows the curve.
    // As many slices as the curve needs: a step in width between two slices stays under 0.35 units at the widest part.
    const bm = p.bm, sw = (bm as { width: number }).width, sh = (bm as { height: number }).height, hw = p.w / 2;
    let vr = 0;
    for (let j = 0, v0 = (this.base - p.y - p.h) / this.H, dv = p.h / this.H / 8, w0 = this.wx(v0); j < 8; j++) { const w1 = this.wx(v0 + dv * (j + 1)); vr += Math.abs(w1 - w0); w0 = w1; }
    const N = Math.min(72, Math.max(10, Math.ceil((hw * vr) / 0.35)));
    for (let i = 0; i < N; i++) {
      const y1 = p.y + p.h * (1 - i / N), y0 = p.y + p.h * (1 - (i + 1) / N); // y1 lower (bigger), y0 upper
      const v1 = (this.base - y1) / this.H, v0 = (this.base - y0) / this.H, vm = (v0 + v1) / 2;
      const [xb, Yb] = [100 + this.bx(v1), this.Y(v1)], [xt, Yt] = [100 + this.bx(v0), this.Y(v0)];
      const a = this.wx(vm), c = (xt - xb) / (y0 - y1), d = (Yt - Yb) / (y0 - y1);
      const ov = i < N - 1 ? 1.2 : 0; // (enough to cover the soft edge of the slice above, squashed or not)
      ctx.save();
      ctx.transform(a, 0, c, d, xb - a * 100 - c * y1, Yb - d * y1);
      const sy0 = ((y0 - ov - p.y) / p.h) * sh, sy1 = ((y1 - p.y) / p.h) * sh;
      ctx.drawImage(bm, 0, sy0, sw, sy1 - sy0, p.x, y0 - ov, p.w, y1 - y0 + ov);
      ctx.restore();
    }
  }
  /** `turned`: the head drawn turned round, its face already on it. */
  private head(ctx: CanvasRenderingContext2D | OffscreenCanvasRenderingContext2D, turned?: Part) {
    const L = this.L, f = this.face, n = this.neck;
    const h = turned ?? L.head(f) ?? L.head(''), e = turned ? null : L.eyes(f) ?? L.eyes(''), o = turned ? null : L.head(f) ? L.over(f) : L.over('');
    // Turned with the curve at the top of the body, plus its own tilt; squashed a beat after the body.
    const slope = (2 * this.bend.x * this.feel.bend) / (this.H * this.sq.x);
    const ang = Math.atan(slope) * 0.9 + (this.tilt.x * this.feel.head * Math.PI) / 180;
    // (a head in a hijab or shemagh squashes and stretches less: its cloth runs on down to the shoulders, and a head pulled far
    // from the body would pull the cloth between them into a bell)
    const cl = this.capePath ? 0.6 : 1;
    const hs = Math.max(0.6, this.hs.x), k0 = 1 + (hs - 1) * (this.v2 ? 0.6 * cl : 0.45) * this.feel.head, k = this.v2 ? Math.min(1.18, Math.max(0.82, k0)) : k0;
    // The head's own transform, as numbers (a cape below the chin blends from it to the body's).
    const ca = Math.cos(ang), sa = Math.sin(ang), qx = 1 / Math.sqrt(k), M = [ca * qx, sa * qx, -sa * k, ca * k, 0, 0];
    if (this.v2) {
      // Test 2: the whole head stretches along a fast move (about the neck) and is thinner across it.
      const vx = this.hx.v, vy = this.hy.v, sp = Math.hypot(vx, vy), st = 1 + Math.min(0.22 * cl, Math.max(0, sp - 80) * 0.0009 * cl * this.feel.head);
      if (st > 1.002) {
        const ux = vx / sp, uy = vy / sp, q = 1 / Math.sqrt(st), S0 = q + (st - q) * ux * ux, S1 = (st - q) * ux * uy, S3 = q + (st - q) * uy * uy;
        const a = S0 * M[0] + S1 * M[1], b = S1 * M[0] + S3 * M[1], c = S0 * M[2] + S1 * M[3], d = S1 * M[2] + S3 * M[3];
        M[0] = a; M[1] = b; M[2] = c; M[3] = d;
      }
    }
    M[4] = this.hx.x - M[0] * n[0] - M[2] * n[1]; M[5] = this.hy.x + this.dip.x - M[1] * n[0] - M[3] * n[1];
    this.hL[0] = M[0]; this.hL[1] = M[1]; this.hL[2] = M[2]; this.hL[3] = M[3];
    if (h && this.capePath) this.cape(ctx, h, M);
    ctx.save();
    ctx.transform(M[0], M[1], M[2], M[3], M[4], M[5]);
    if (h && !this.capePath) ctx.drawImage(h.bm, h.x, h.y, h.w, h.h);
    if (e) {
      const blink = this.face === '' ? this.blink() : 1;
      ctx.save();
      // Test 2: the eyes act more than the head: squashed flat on a landing, tall on a stretch, popped wide in surprise.
      const fe = this.v2 ? Math.min(1.15, Math.max(0.8, 1 + (hs - 1) * 0.4)) * (this.face === 'wow' ? 1.14 : 1) : 1;
      const fx = this.v2 ? (this.face === 'wow' ? 1.12 : 1) / Math.sqrt(fe / (this.face === 'wow' ? 1.14 : 1)) : 1;
      if (blink !== 1 || fe !== 1) { ctx.translate(e.c[0], e.c[1]); ctx.scale(fx, blink * fe); ctx.translate(-e.c[0], -e.c[1]); }
      if (e.whole) ctx.drawImage(e.whole.bm, e.whole.x, e.whole.y, e.whole.w, e.whole.h);
      else { const m = this.eyesAt(e, f, this.look[0], this.look[1]); if (m) ctx.drawImage(m.c, m.x, m.y, m.w, m.h); }
      ctx.restore();
    }
    if (o) ctx.drawImage(o.bm, o.x, o.y, o.w, o.h);
    ctx.restore();
  }
  /** A head with a cape (a hijab, a shemagh): above the chin it turns with the head; below, the cloth is pulled from the
   *  head's place to the body's, slice by slice, so it always lies on the shoulders however the body bends. */
  private cape(ctx: CanvasRenderingContext2D | OffscreenCanvasRenderingContext2D, h: Part, M: number[]) {
    const n = this.neck, ys = Math.max(h.y, n[1] - 8), ye = Math.min(h.y + h.h, this.R.sh[0][1] + 4), yb = h.y + h.h;
    const bm = h.bm, sw = (bm as { width: number }).width, sh = (bm as { height: number }).height, sy = (y: number) => ((y - h.y) / h.h) * sh;
    // Above the chin: the head's own transform.
    if (ys > h.y) {
      ctx.save(); ctx.transform(M[0], M[1], M[2], M[3], M[4], M[5]);
      ctx.drawImage(bm, 0, 0, sw, sy(ys), h.x, h.y, h.w, ys - h.y); ctx.restore();
    }
    // A point of the cloth: from where the head carries it (w 0) to where the body does (w 1), eased.
    const map = (x: number, y: number) => {
      const u = Math.min(1, Math.max(0, (y - ys) / Math.max(1, ye - ys))), w = u * u * (3 - 2 * u);
      // (the cloth spreads with the body's squash a little less than the body, so it never flares into a tent)
      const v = (this.base - y) / this.H, bw = 1 + (this.wx(v) - 1) * 0.4, b = [100 + (x - 100) * bw + this.bx(v), this.Y(v)];
      const hx = M[0] * x + M[2] * y + M[4], hy = M[1] * x + M[3] * y + M[5];
      return [hx + (b[0] - hx) * w, hy + (b[1] - hy) * w];
    };
    const x0 = h.x, x1 = h.x + h.w, xc = (x0 + x1) / 2;
    // As many slices as the spread needs (a step at the edges under 0.35 units).
    let vr = 0;
    for (let j = 0, w0 = map(x1, ys)[0] - map(x0, ys)[0]; j < 8; j++) { const y = ys + ((yb - ys) * (j + 1)) / 8, w1 = map(x1, y)[0] - map(x0, y)[0]; vr += Math.abs(w1 - w0) / 2; w0 = w1; }
    const N = Math.min(64, Math.max(12, Math.ceil(vr / 0.35)));
    for (let i = 0; i < N; i++) {
      // Each slice: its row as the middle of the slice lies, its upright from the middle of its top to the middle of its
      // bottom (so the error at the edges is shared both ways and the slices overlap by a unit).
      const yt = ys + ((yb - ys) * i) / N - (i || ys > h.y + 1.5 ? 1.2 : 0), y2 = ys + ((yb - ys) * (i + 1)) / N, ym = (yt + y2) / 2;
      const A = map(xc, yt), C = map(xc, y2), Rl = map(x0, ym), Rr = map(x1, ym);
      const ax = (Rr[0] - Rl[0]) / (x1 - x0), ay = (Rr[1] - Rl[1]) / (x1 - x0), cx = (C[0] - A[0]) / (y2 - yt), cy = (C[1] - A[1]) / (y2 - yt);
      ctx.save();
      ctx.transform(ax, ay, cx, cy, A[0] - ax * xc - cx * yt, A[1] - ay * xc - cy * yt);
      ctx.drawImage(bm, 0, sy(yt), sw, sy(y2) - sy(yt), x0, yt, h.w, y2 - yt);
      ctx.restore();
    }
  }
  private blink() { const q = (this.t % 4.2) / 4.2; return q > 0.6 && q < 0.64 ? 0.12 + 0.88 * Math.abs(q - 0.62) / 0.02 : 1; }
  private eyesAt(e: EyesPart, face: string, dx = 0, dy = 0) {
    const id = dx || dy ? `${face}|${dx.toFixed(1)}|${dy.toFixed(1)}` : face;
    let c = this.eyeCache.get(id);
    if (!c && e.white && e.pupil) {
      const W = e.white, Ld = e.lid, x = Math.min(W.x, Ld?.x ?? W.x), y = Math.min(W.y, Ld?.y ?? W.y);
      const w = Math.max(W.x + W.w, Ld ? Ld.x + Ld.w : 0) - x, h = Math.max(W.y + W.h, Ld ? Ld.y + Ld.h : 0) - y, k = this.px;
      const cv = typeof OffscreenCanvas !== 'undefined' ? new OffscreenCanvas(Math.round(w * k), Math.round(h * k)) : Object.assign(document.createElement('canvas'), { width: Math.round(w * k), height: Math.round(h * k) });
      const g = cv.getContext('2d') as OffscreenCanvasRenderingContext2D;
      const put = (p: Part, ox = 0, oy = 0) => g.drawImage(p.bm, (p.x + ox - x) * k, (p.y + oy - y) * k, p.w * k, p.h * k);
      put(e.pupil, dx * e.s[0], dy * e.s[1]); g.globalCompositeOperation = 'destination-in'; put(W); g.globalCompositeOperation = 'destination-over'; put(W);
      g.globalCompositeOperation = 'source-over'; if (Ld) put(Ld);
      c = { c: cv, x, y, w, h };
      if (this.eyeCache.size > 40) this.eyeCache.clear();
      this.eyeCache.set(id, c);
    }
    return c;
  }
  // ---------- the arms: a soft hose from the shoulder (on the curve) to the hand, bowed outward and dragged behind
  /** A hand moving fast: how far back along its path it smears (P) and how strongly (a, 0–1). Never into the face. */
  private smearOf(i: number) { const h = this.hands[i]; return this.smearAt([h.x.x, h.y.x], h.x.v, h.y.v); }
  /** A hand at `H` moving at (vx, vy) units a second: its smear, or null. */
  private smearAt(H: number[], vx: number, vy: number) {
    const sp = Math.hypot(vx, vy), a = Math.min(1, Math.max(0, (sp - 520) / 480));
    if (a <= 0) return null;
    const r = this.R.r, ux = vx / sp, uy = vy / sp;
    let L = Math.min(sp * 0.03, r * 1.7) * a;
    if (this.headC) {
      // Shortened where the path back would cross the face (a smear is the hand, and a hand never covers the face).
      const c = this.faceAt(), m = c[2] + r * 1.05;
      for (let k = 1; k <= 8; k++) {
        const d = (L * k) / 8, q = [H[0] - ux * d, H[1] - uy * d];
        if (Math.hypot(q[0] - c[0], q[1] - c[1]) < m) { L = (L * (k - 1)) / 8; break; }
      }
    }
    if (L < r * 0.25) return null;
    return { a, P: [H[0] - ux * L, H[1] - uy * L], u: [ux, uy] };
  }
  /** The hand's smear: the hand itself drawn out back along its path, narrowing to a round end (a frame of rubber). */
  private streak(ctx: CanvasRenderingContext2D | OffscreenCanvasRenderingContext2D, H: number[], m: { a: number; P: number[]; u: number[] }) {
    const r = this.R.r, nx = -m.u[1], ny = m.u[0], t = r * (1 - 0.32 * m.a), an = Math.atan2(ny, nx);
    ctx.fillStyle = this.R.skin;
    ctx.beginPath(); ctx.moveTo(H[0] + nx * r, H[1] + ny * r); ctx.lineTo(m.P[0] + nx * t, m.P[1] + ny * t);
    ctx.arc(m.P[0], m.P[1], t, an, an + Math.PI, false);
    ctx.lineTo(H[0] - nx * r, H[1] - ny * r); ctx.closePath(); ctx.fill();
  }
  private arm(i: number, at?: number[]) {
    const R = this.R, Hs = this.hands[i], S = this.at(R.sh[i][0], R.sh[i][1]), H = at ? [at[0], at[1]] : [Hs.x.x, Hs.y.x];
    let sd = i ? 1 : -1;
    const yp = this.yp;
    if (yp) {
      // Turned round: the shoulder and the hand carried round the body (the hand a little in front of it), and the
      // elbow bowing out from the side the shoulder now shows on (seen from the side: backwards).
      S[0] = 100 + (S[0] - 100) * yp[0]; H[0] = 100 + (H[0] - 100) * yp[0] + (HAND_Z + this.hzv[i] * R.len) * yp[1];
      const q = (R.sh[i][0] - 100) * yp[0];
      sd = Math.abs(q) > 8 ? Math.sign(q) : yp[1] > 0 ? -1 : 1;
    }
    const dx = H[0] - S[0], dy = H[1] - S[1], d = Math.hypot(dx, dy) || 1;
    // Its length: an arm can stretch like rubber, never shrink; a shorter reach bows it (the elbow, soft).
    const L = R.len, a = d < L ? d * Math.sqrt(((L / d) - 1) * 3 / 8) : 0;
    let nx = -dy / d, ny = dx / d;
    if (nx * sd + ny * 0.25 < 0) { nx = -nx; ny = -ny; } // the bow points out, away from the body
    // Drag: the hand's speed across the arm bows it the other way, like a hose swung.
    const vp = (Hs.x.v * nx + Hs.y.v * ny) * -0.03 * this.feel.arms;
    const bow = Math.max(-26, Math.min(30, 2 * a + 3 + vp));
    const C = [S[0] + dx / 2 + nx * bow, S[1] + dy / 2 + ny * bow];
    // A drawn pose's elbow (hands on the hips, a hand at the chin): the curve is pulled through it, still rubbery.
    const ew = this.elw[i].x, eT = this.elE[i] ?? this.elT[i];
    if (ew > 0.001 && eT) {
      const E = this.at(eT[0], eT[1]), Ce = [2 * E[0] - (S[0] + H[0]) / 2, 2 * E[1] - (S[1] + H[1]) / 2], k = Math.min(1, ew);
      C[0] += (Ce[0] - C[0]) * k + nx * vp * 0.5 * k; C[1] += (Ce[1] - C[1]) * k + ny * vp * 0.5 * k;
    }
    // The sleeve ends inside the hand.
    // Its direction is the curve's at the hand, unless the bend's pull brings the curve's control point close to the hand
    // (a punch swinging from out to up): there that direction swings wildly, the cuff landed on the fist and the hand
    // turned across the arm (a white ball for two frames, owner 2026-12-24), so it leans to the shoulder-to-hand line.
    let cx = H[0] - C[0], cy = H[1] - C[1], cd = Math.hypot(cx, cy) || 1;
    const sx = H[0] - S[0], sy = H[1] - S[1], sdd = Math.hypot(sx, sy) || 1, dot = (cx * sx + cy * sy) / (cd * sdd);
    // (and never pointing back towards the shoulder: the hand lagging under a bend that has already swung above it)
    const lw = Math.min(1, Math.max(0, (R.r * 1.6 - cd) / (R.r * 1.2), (0.25 - dot) / 0.5));
    if (lw > 0) {
      cx = (cx / cd) * (1 - lw) + (sx / sdd) * lw; cy = (cy / cd) * (1 - lw) + (sy / sdd) * lw; cd = Math.hypot(cx, cy) || 1;
    }
    const Wr = [H[0] - (cx / cd) * R.r * 0.55, H[1] - (cy / cd) * R.r * 0.55];
    return { S, C, W: Wr, H, ang: Math.atan2(cy, cx), sd };
  }
  private hose(ctx: CanvasRenderingContext2D | OffscreenCanvasRenderingContext2D, A: ReturnType<Bendy['arm']>, part: 'all' | 'upper' | 'fore') {
    let [P0, P1, P2] = [A.S, A.C, A.W];
    if (part !== 'all') {
      const M = [(P0[0] + 2 * P1[0] + P2[0]) / 4, (P0[1] + 2 * P1[1] + P2[1]) / 4];
      if (part === 'upper') [P0, P1, P2] = [P0, [(P0[0] + P1[0]) / 2, (P0[1] + P1[1]) / 2], M];
      else [P0, P1, P2] = [M, [(P1[0] + P2[0]) / 2, (P1[1] + P2[1]) / 2], P2];
    }
    const path = () => { ctx.beginPath(); ctx.moveTo(P0[0], P0[1]); ctx.quadraticCurveTo(P1[0], P1[1], P2[0], P2[1]); };
    ctx.lineCap = part === 'fore' ? 'butt' : 'round'; ctx.lineJoin = 'round';
    // A forearm over a cape is square at the elbow (no hook where the upper arm goes under) but round at the wrist, as the
    // hand is cut where a round sleeve end lies over it (animeHand): a square end there left a hole in the hand.
    const end = (c: string, w: number, ox = 0, oy = 0) => { if (part !== 'fore') return; ctx.fillStyle = c; ctx.beginPath(); ctx.arc(P2[0] + ox, P2[1] + oy, w / 2, 0, Math.PI * 2); ctx.fill(); };
    path(); ctx.strokeStyle = this.R.shade; ctx.lineWidth = this.R.ws; ctx.stroke(); end(this.R.shade, this.R.ws);
    const R = this.R;
    if (!R.cel) { path(); ctx.strokeStyle = R.sleeve; ctx.lineWidth = R.w; ctx.stroke(); end(R.sleeve, R.w); return; }
    // Anime (figure.ts arm5): the sleeve in its cel colour, the lit cloth narrower and laid 3.5 units towards the light
    // over it, so the underside shows as a hard step. A forearm's square end over a cape stays where it is.
    path(); ctx.strokeStyle = R.cel; ctx.lineWidth = R.w; ctx.stroke(); end(R.cel, R.w);
    const o = -3.5 * (R.r / 25), q0 = part === 'fore' ? 0 : o;
    ctx.beginPath(); ctx.moveTo(P0[0] + q0, P0[1] + q0); ctx.quadraticCurveTo(P1[0] + o, P1[1] + o, P2[0] + o, P2[1] + o);
    ctx.strokeStyle = R.sleeve; ctx.lineWidth = R.w * (31 / 38); ctx.stroke(); end(R.sleeve, R.w * (31 / 38), o, o);
  }
  private hand(ctx: CanvasRenderingContext2D | OffscreenCanvasRenderingContext2D, A: ReturnType<Bendy['arm']>, i: number) {
    const R = this.R, [x, y] = A.H, sh = this.shape[i];
    ctx.fillStyle = R.skin;
    if (sh && sh !== 'open' && sh !== 'fist' && sh !== 'wave') { this.drawnHand(ctx, x, y, A.ang, A.sd, sh); return; }
    if (sh === 'open' || sh === 'wave' || (!sh && this.open[i])) this.openHand(ctx, x, y, A.ang, A.sd, sh === 'wave' ? 1.15 : 1);
    else if (R.cel) this.animeHand(ctx, x, y, A.ang, A.sd);
    else { ctx.beginPath(); ctx.arc(x, y, R.r, 0, Math.PI * 2); ctx.fill(); }
  }
  /** An open hand (a wave, a cheer, a high five): a palm, four fingers fanned a little (`spread`) and a thumb set lower on
   *  the side towards the body (OPEN_HAND, figure.ts). Two tones: the whole hand once in the skin's shade, then again in
   *  the skin a little towards the thumb and the wrist, so a hard darker edge parts the fingers and lies under the hand. */
  private openHand(ctx: CanvasRenderingContext2D | OffscreenCanvasRenderingContext2D, x: number, y: number, ang: number, sd: number, spread: number) {
    const R = this.R, k = R.r / 25;
    ctx.save(); ctx.translate(x, y); ctx.rotate(ang); ctx.scale(k, k);
    handCanvas(ctx, openHandSpec(sd < 0 ? -1 : 1, spread), R.skin, R.skinD ?? 'rgba(0,0,0,.18)');
    ctx.restore();
  }
  /** figure.ts `animeHand`: the palm along the forearm with the fingers together (two creases part them), the thumb on
   *  the side towards the body (or the head, raised), its underside a hard step darker. Hand units (25 across, `k` to
   *  the box), x out along the forearm. Drawn over the sleeve, so the sleeve's end (its shade's width, round) is left
   *  out of it: the hand comes out of the cuff as in the drawing, where the sleeve lies over it. */
  private animeHand(ctx: CanvasRenderingContext2D | OffscreenCanvasRenderingContext2D, x: number, y: number, ang: number, sd: number) {
    const R = this.R, k = R.r / 25, sn = Math.sin(ang);
    const t = Math.abs(sn) > 0.3 ? Math.sign(sd * sn) || 1 : Math.sign(-Math.cos(ang)) || 1;
    // Drawn once per side and size into a picture, then only turned into place each frame: its clips, creases and thumb
    // drawn every frame cost ~0.5 ms a character at 12x CPU (owner 2026-12-24: the finish everywhere, as smooth).
    // Sizes in steps of ~12 % (the body's squash changes the scale every frame), drawn at the step's top.
    const m = ctx.getTransform(), q = Math.ceil(Math.log2(Math.hypot(m.a, m.b) * k) * 6), s = 2 ** (q / 6), key = `${t}:${q}`;
    let pic = this.handPics.get(key);
    if (pic === undefined) {
      pic = handPicture(s, (c) => this.animeHandIn(c, t)) ;
      if (this.handPics.size > 6) this.handPics.clear();
      this.handPics.set(key, pic);
    }
    ctx.save(); ctx.translate(x, y); ctx.rotate(ang); ctx.scale(k, k);
    if (pic) ctx.drawImage(pic, -HAND_B, -HAND_B, 2 * HAND_B, 2 * HAND_B); else this.animeHandIn(ctx, t);
    ctx.restore();
  }
  private handPics = new Map<string, OffscreenCanvas | HTMLCanvasElement | null>();
  /** The anime hand in hand units (25 across, x out along the forearm), at the origin. */
  private animeHandIn(ctx: CanvasRenderingContext2D | OffscreenCanvasRenderingContext2D, t: number) {
    const R = this.R, k = R.r / 25, Sd = R.skinD ?? 'rgba(0,0,0,.18)';
    const wx = -0.55 * 25, hw = R.ws / 2 / k;
    ctx.save();
    ctx.beginPath(); ctx.rect(-60, -60, 120, 120);
    ctx.moveTo(-40, -hw); ctx.lineTo(wx, -hw); ctx.arc(wx, 0, hw, -Math.PI / 2, Math.PI / 2); ctx.lineTo(-40, hw); ctx.closePath();
    ctx.clip('evenodd');
    const palm = () => {
      ctx.beginPath(); ctx.moveTo(-15, -15); ctx.quadraticCurveTo(-15, -19, -7, -19.5); ctx.lineTo(7, -20); ctx.quadraticCurveTo(25, -20, 25, 0);
      ctx.quadraticCurveTo(25, 20, 7, 20); ctx.lineTo(-7, 19.5); ctx.quadraticCurveTo(-15, 19, -15, 15); ctx.closePath();
    };
    ctx.fillStyle = R.skin; palm(); ctx.fill();
    ctx.save(); palm(); ctx.clip();
    ctx.beginPath(); ctx.moveTo(-30, t * 10); ctx.quadraticCurveTo(6, t * 15, 40, t * 7); ctx.lineTo(40, t * 40); ctx.lineTo(-30, t * 40); ctx.closePath();
    ctx.fillStyle = Sd; ctx.fill(); ctx.restore();
    ctx.strokeStyle = Sd; ctx.lineWidth = 2.6; ctx.lineCap = 'round';
    for (const [yy, x0] of FIST_CREASES(t)) { ctx.beginPath(); ctx.moveTo(x0, yy); ctx.lineTo(22, yy); ctx.stroke(); }
    ctx.beginPath(); ctx.moveTo(-9, -t * 13); ctx.quadraticCurveTo(-2, -t * 26, 9, -t * 24); ctx.quadraticCurveTo(15, -t * 22.5, 12, -t * 17);
    ctx.quadraticCurveTo(6, -t * 13, 1, -t * 9); ctx.closePath(); ctx.fillStyle = R.skin; ctx.fill();
    ctx.beginPath(); ctx.moveTo(-1, -t * 11); ctx.quadraticCurveTo(5, -t * 15.5, 10, -t * 16.5); ctx.stroke();
    ctx.restore();
  }
  /** The drawing's own hands (figure.ts `hand5`, the sheet he approved): a cupped palm, a point, a thumbs up, a raised
   *  open hand, a flat palm. Its units are the figure's, a hand 25 across; `k` makes them box units. */
  private drawnHand(ctx: CanvasRenderingContext2D | OffscreenCanvasRenderingContext2D, x: number, y: number, ang: number, sd: number, sh: string) {
    const R = this.R, k = R.r / 25, ux = Math.cos(ang), uy = Math.sin(ang);
    const cap = (ax: number, ay: number, bx: number, by: number, w: number) => {
      ctx.lineCap = 'round'; ctx.strokeStyle = R.skin; ctx.lineWidth = w * k;
      ctx.beginPath(); ctx.moveTo(ax, ay); ctx.lineTo(bx, by); ctx.stroke();
    };
    const rr = (X: number, Y: number, W: number, H: number, r: number) => {
      ctx.beginPath();
      if ((ctx as CanvasRenderingContext2D).roundRect) (ctx as CanvasRenderingContext2D).roundRect(X, Y, W, H, r);
      else ctx.rect(X, Y, W, H);
      ctx.fill();
    };
    ctx.save();
    if (sh === 'cup') {
      ctx.translate(x, y); ctx.rotate((sd * 8 * Math.PI) / 180); ctx.scale(k, k);
      ctx.beginPath(); ctx.moveTo(-23, -9); ctx.quadraticCurveTo(-23, -13, -19, -13); ctx.lineTo(19, -13); ctx.quadraticCurveTo(23, -13, 23, -9);
      ctx.quadraticCurveTo(23, 15, 0, 15); ctx.quadraticCurveTo(-23, 15, -23, -9); ctx.closePath(); ctx.fill();
    } else if (sh === 'palm') {
      ctx.translate(x, y - 6 * k); ctx.rotate((-sd * 10 * Math.PI) / 180); ctx.scale(k, k); rr(-31, -10, 62, 20, 10);
    } else if (sh === 'thumb') {
      ctx.translate(x, y); ctx.scale(k, k); handCanvas(ctx, thumbSpec(sd < 0 ? 1 : -1), R.skin, R.skinD ?? 'rgba(0,0,0,.18)');
    } else if (sh === 'point') {
      // The index on the side that is up (its old place: the side of the forearm facing up).
      const top = ux * sd < 0 ? 1 : -1;
      ctx.translate(x, y); ctx.rotate(ang); ctx.scale(k, k); handCanvas(ctx, pointSpec(sd * top < 0 ? -1 : 1), R.skin, R.skinD ?? 'rgba(0,0,0,.18)');
    } else if (sh === 'raise') {
      const tx = -sd * 0.94, ty = -0.34;
      cap(x - ux * 6 * k, y - uy * 6 * k, x + ux * 20 * k, y + uy * 20 * k, 31);
      cap(x - ux * 4 * k, y - uy * 4 * k, x - ux * 4 * k + tx * 17 * k, y - uy * 4 * k + ty * 17 * k, 13);
    } else { ctx.beginPath(); ctx.arc(x, y, R.r, 0, Math.PI * 2); ctx.fill(); }
    ctx.restore();
  }
}
