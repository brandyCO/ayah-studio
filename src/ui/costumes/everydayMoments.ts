// Every moment as a small story the person acts, each its own (docs/moments.md). A moment is one move of 0.5 to 1.5 s:
// strong poses joined by short changes, the face changing with the pose, what hangs following late. Nothing waits on it.
import type { DayFace, DayRig, HandShape } from './everydayRig';
import { DayMover, restPose, type Flight, type Lamp, type Moment, type Pose } from './everydayAct';
import { bigSeven, floorBurst, floorRing, groundRing, stamp, sweat, warmth } from './dayProps';
import { View } from '../dayCostume3d';
import type { Pic } from '../dayRig/mesh';
import type { Beat, Feel } from '../dayRig/act';
import type { Xp } from './dayCommon';
import type { V3 } from '../dayRig/skeleton';

type Ch = keyof Pose;
const b = (at: number, len: number, to: Pose, feel: Feel = 'soft', lag?: Partial<Record<Ch, number>>): Beat<Ch> => ({ at, in: len, feel, to: to as Beat<Ch>['to'], lag: lag as Beat<Ch>['lag'] });

/** Which way is out for each arm (its own side), which way the body faces, and angles turned to that side. */
function sides(R: DayRig) {
  const cx = R.rest.pelvis[0], out = [0, 1].map((i) => (R.rest.arms[i][0][0] > cx ? -1 : 1)), face = Math.sign(R.view.s) || 1;
  /** An arm's direction `th` degrees up from hanging straight down, on its own side (past 180 it crosses over the head). */
  const arm = (i: number, th: number) => 90 + out[i] * th;
  return { out, face, arm, near: R.near, far: (R.near ? 0 : 1) as 0 | 1 };
}

/** Real gravity at their size (280 units ≈ 1.6 m), a little heavier for snap: a body thrown up from `from` (units below where
 *  it stands) to `peak` (units above) in a parabola, drifting `dx` sideways, leaning from `lean0` to `lean1` degrees. */
export function jump(from: number, peak: number, dx: number, lean0: number, lean1: number, g = 1970): { flight: (t: number) => Flight; up: number; len: number } {
  const v = Math.sqrt(2 * g * (from + peak)), up = v / g, len = 2 * up;
  const flight = (t: number): Flight => {
    const y = from - v * t + 0.5 * g * t * t, u = t / len, vy = -v + g * t;
    // (stretched along its way while it flies fast, round at the top)
    return { x: dx * (u - 0.5) * 2, y, spin: lean0 + (lean1 - lean0) * u, press: -Math.min(0.07, Math.abs(vy) / v * 0.07) };
  };
  return { flight, up, len };
}

const F = (head: 0 | 1, xp: Xp, o: Partial<DayFace> = {}): DayFace => ({ head, xp, ...o });

/** Standing as drawn, breathing. */
function rest(R: DayRig): Moment {
  return { len: 4, beats: [], faces: [F(0, 'happy')], mood: [[0, 0]], hands: [[[0, 'loose']], [[0, 'loose']]] };
}

/** One arm's channels by name: `i` the arm, upper arm and forearm `th` degrees up from hanging on its own side. */
const armTo = (S: ReturnType<typeof sides>, i: 0 | 1, a: number, bb: number, o: { w?: number; s?: number; u?: number; f?: number } = {}): Pose => ({
  [`a${i}`]: S.arm(i, a), [`b${i}`]: S.arm(i, bb), ...(o.w !== undefined ? { [`w${i}`]: o.w * S.out[i] } : {}), ...(o.s !== undefined ? { [`s${i}`]: o.s } : {}), ...(o.u !== undefined ? { [`u${i}`]: o.u } : {}), ...(o.f !== undefined ? { [`f${i}`]: o.f } : {}),
} as Pose);
/** An arm as it rests (upper arm, forearm), in `armTo`'s degrees: moments move it a little from there. */
const restArm = (R: DayRig, S: ReturnType<typeof sides>, i: 0 | 1): [number, number] => {
  const [A, E, W] = R.rest.arms[i], th = (p: V3, q: V3) => (Math.atan2(q[1] - p[1], q[0] - p[0]) * 180 / Math.PI - 90) * S.out[i];
  const away = R.who === 'woman' && i === R.near ? 20 : 0; // (restPose's own: her near hand out at her side)
  return [th(A, E) + away, th(E, W) + away * 1.6];
};
/** The weight on one leg (`dir` +1 = the leg on the picture's right, `a` how much): the hips push out over it and rise on that
 *  side, the back curves back over it and the shoulders tilt the other way, the head a touch against them: one S, never a post. */
const onHip = (R: DayRig, S: ReturnType<typeof sides>, dir: number, a = 1): Pose => ({
  px: 11 * dir * a * R.k, roll: -7 * dir * a, bend: 3.5 * dir * a, bend2: 9 * dir * a, hr: -4 * dir * a,
  s0: (S.out[0] === -dir ? 4 : -4) * a, s1: (S.out[1] === -dir ? 4 : -4) * a,
} as Pose);
/** The arm that puts the wrist at `T` (picture units, as the rest pose stands), the elbow to the outside (`out` true) or down in
 *  front of the body; in `armTo`'s degrees, so the hands land where they are meant to (two palms that really meet). */
const reach = (R: DayRig, S: ReturnType<typeof sides>, i: 0 | 1, T: [number, number], outside = false, round = false): [number, number] => {
  const [A, E, W] = R.rest.arms[i], l1 = Math.hypot(E[0] - A[0], E[1] - A[1]), l2 = Math.hypot(W[0] - E[0], W[1] - E[1]);
  const dx = T[0] - A[0], dy = T[1] - A[1], d = Math.min(Math.hypot(dx, dy), l1 + l2 - 0.01), base = Math.atan2(dy, dx), al = Math.acos(Math.max(-1, Math.min(1, (l1 * l1 + d * d - l2 * l2) / (2 * l1 * d))));
  const el = (a: number): V3 => [A[0] + l1 * Math.cos(a), A[1] + l1 * Math.sin(a), 0], c = [base + al, base - al], e = c.map(el);
  // (outside = the answer further from the middle (out[i] is +1 for the arm on the picture's left); else the lower one, down in front)
  const score = (q: V3) => (outside ? -q[0] * S.out[i] : q[1]), j = score(e[0]) >= score(e[1]) ? 0 : 1, E2 = e[j], th = (r: number) => ((((r * 180) / Math.PI - 90) * S.out[i] + 540) % 360) - 180;
  // (the forearm's angle taken on the elbow's own side of the upper arm: a clap folds in through the front, never round the back)
  // (`round`: the forearm comes up the outside instead, the hands rising wide of the body: never past the lap or crossed)
  const a = th(c[j]), lo = round ? a - 20 : a - 200; let f = th(Math.atan2(T[1] - E2[1], T[0] - E2[0])); while (f > lo + 360) f -= 360; while (f <= lo) f += 360;
  return [a, f];
};
/** The middle between the shoulders as they rest, and half their spread. */
const chestMid = (R: DayRig): [number, number, number] => { const [a, b] = [R.rest.arms[0][0], R.rest.arms[1][0]]; return [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, Math.abs(a[0] - b[0]) / 2]; };
/** Both feet: up by `y` (units), forward by `x` along the way they face, the toes pointed down by `toe` degrees. */
/** The feet, given as for a figure facing right (0 the leg at the back, on the picture's left; 1 the leg in front): a figure facing
 *  left is its mirror, so its legs swap as well as the sideways moves (its leg 0 is still the one on the picture's left). */
const feet = (R: DayRig, S: ReturnType<typeof sides>, y0: number, y1: number, x0 = 0, x1 = 0, toe0 = 30, toe1 = 30): Pose =>
  S.face > 0 ? { y0: -y0 * R.k, y1: -y1 * R.k, x0: x0 * R.k, x1: x1 * R.k, toe0, toe1 } : { y0: -y1 * R.k, y1: -y0 * R.k, x0: -x1 * R.k, x1: -x0 * R.k, toe0: toe1, toe1: toe0 };

/** 5 in a row: up through the bottom edge and straight back out, one real jump (about 0.7 s in view). The whole body carries
 *  it: stretched and chest first on the way up, gathered at the top where the move happens, long again as it drops, the hem
 *  and the hijab blown up late. Each person has a move of their own inside the same timing:
 *  the man punches one fist high (the sleeve stretches for those frames, as the camel's head does in its throw);
 *  the woman tucks both knees up neatly with a small contained fist pump at her shoulder;
 *  the boy throws himself into a wild star, arms and legs wide;
 *  the girl twists in the air holding her glasses on, the other fist up. */
function five(R: DayRig): Moment {
  const S = sides(R), n = S.near, f = S.far, fc = S.face, T0 = jump(330 * R.k, 8 * R.k, 0, 0, 0).up;
  const who = R.who, hs = Math.sign(R.dh) || 1; // (the head turns round the way its second drawing is turned)
  // (each one leans and drifts their own way through the air)
  const lean = { man: [-6, 8], woman: [-3, 4], boy: [-8, 10], girl: [-4, 22] }[who], drift = { man: 18, woman: 10, boy: 24, girl: 14 }[who];
  const J = jump(330 * R.k, 8 * R.k, drift * fc, lean[0] * fc, lean[1] * fc), T = J.up, end = J.len; void T0;
  // the line of action, the same for everyone: long and chest first rising, gathered at the top, long again falling
  const rising: Pose = { bend: -10 * fc, bend2: -7 * fc, hp: -14, tall: 1.07, ...feet(R, S, -4, -4, -2, -2, 36, 36) };
  const gathered: Pose = { bend: 6 * fc, bend2: 4 * fc, hp: 2, tall: 0.95, press: 0.04 };
  const falling: Pose = { bend: -3 * fc, bend2: -3 * fc, hp: -8, tall: 1.05, press: 0, ...feet(R, S, -2, -2, 0, 0, 38, 40) };
  // the face opens before the grin lands: the mouth widens and the jaw drops on the old drawing, then lets go on the new
  const grin = (t: number): Beat<Ch>[] => [b(t - 0.08, 0.07, { wide: 0.45, chin: 0.35, cheek: 0.3 }, 'pop'), b(t + 0.02, 0.16, { wide: 0, chin: 0, cheek: 0 }, 'soft')];
  const beats: Beat<Ch>[] = [b(0, 0.18, rising, 'pop'), b(T - 0.24, 0.2, gathered, 'soft'), b(T + 0.1, 0.32, falling, 'soft')];
  let hands: Moment['hands'], faces: DayFace[], mood: [number, number][], top: [number, 0 | 1][] = [[0, 0]], tick = T - 0.05;
  const both = (near: [number, HandShape][], far: [number, HandShape][]): Moment['hands'] => (n === 0 ? [near, far] : [far, near]);
  if (who === 'man') {
    // cocked low on the way up, the other hand pulled back; the punch goes up and out beside the head, stretched for a
    // moment; the other arm drives down the other way, so the body is one line from the low fist to the high one
    beats.push(
      b(0, 0.16, { ...armTo(S, n, 12, 70, { w: 6 }), ...armTo(S, f, 30, 60) }, 'pop'),
      b(0.16, 0.16, { ...armTo(S, n, 2, 42, { s: 4, w: 12 }), ...armTo(S, f, 44, 92), roll: 5 * fc, hr: -4 * S.out[n], ...feet(R, S, 14, 10, 6, 3, 24, 28) } as Pose, 'soft'),
      b(T - 0.13, 0.1, { ...armTo(S, n, 150, 170, { s: -16, u: 1.3, f: 1.36, w: -4 }), ...armTo(S, f, 22, 18, { s: 5 }), roll: -14 * fc, bend: -8 * fc, hr: 12 * S.out[n], hp: -12, ...feet(R, S, 22, 16, 9, 5, 18, 26) } as Pose, 'snap', { [`u${n}`]: 0, [`f${n}`]: 0.01 }),
      b(T + 0.02, 0.18, { [`a${n}`]: S.arm(n, 146), [`b${n}`]: S.arm(n, 160), [`u${n}`]: 1.1, [`f${n}`]: 1.1, [`s${n}`]: -12 } as Pose, 'soft'),
      // (the arm stays long and out while he hangs at the top, his head tipped away from it; it only comes down as he falls)
      b(T + 0.2, 0.36, { ...armTo(S, n, 128, 140, { s: -5, u: 1.03, f: 1.03 }), ...armTo(S, f, 60, 96), roll: -4 * fc, hr: 7 * S.out[n] } as Pose, 'drift'),
      ...grin(T - 0.1),
    );
    hands = both([[0, 'loose'], [0.04, 'fist'], [T + 0.3, 'fist']], [[0, 'loose'], [0.2, 'fist'], [T + 0.15, 'half']]);
    faces = [F(0, 'excited'), F(0, 'laugh'), F(0, 'happy')]; mood = [[0, 0], [T - 0.1, 1], [T + 0.28, 2]]; top = [[0, 0], [T - 0.13, 1]];
  } else if (who === 'woman') {
    // both knees come up together under the abaya (never apart: it stays one shape), a neat fist pumps once at her
    // shoulder, the other hand stays soft at her side; her head tips to one side, pleased
    beats.push(
      b(0, 0.16, { ...armTo(S, n, 30, 40), ...armTo(S, f, 22, 40) }, 'pop'),
      b(T - 0.22, 0.16, { ...armTo(S, n, 34, 150, { s: -2, w: 4 }), ...armTo(S, f, 20, 62, { w: -4 }), ...feet(R, S, 30, 30, 8, 8, 20, 20) } as Pose, 'soft'),
      b(T - 0.06, 0.07, { ...armTo(S, n, 22, 128, { s: 2 }) } as Pose, 'snap'),
      b(T + 0.02, 0.1, { ...armTo(S, n, 38, 158, { s: -4 }), hr: 8 * S.out[n] } as Pose, 'pop'),
      b(T + 0.16, 0.38, { ...armTo(S, n, 50, 120), ...armTo(S, f, 40, 80), hr: 3 * S.out[n] } as Pose, 'drift'),
      ...grin(T - 0.08),
    );
    hands = both([[0, 'loose'], [T - 0.26, 'fist'], [T + 0.24, 'half']], [[0, 'loose'], [T - 0.1, 'loose']]);
    faces = [F(0, 'excited'), F(0, 'laugh'), F(0, 'happy')]; mood = [[0, 0], [T - 0.08, 1], [T + 0.3, 2]]; tick = T - 0.06;
  } else if (who === 'boy') {
    // a wild star: everything flung out at once at the top, held only for a breath, then he folds and drops
    beats.push(
      b(0, 0.16, { ...armTo(S, n, 40, 60), ...armTo(S, f, 30, 40) }, 'pop'),
      b(T - 0.26, 0.14, { ...armTo(S, n, 18, 10), ...armTo(S, f, 16, 8), ...feet(R, S, 18, 18, 3, 3, 24, 24) } as Pose, 'soft'),
      b(T - 0.11, 0.09, { ...armTo(S, n, 128, 140, { s: -8, u: 1.1, f: 1.12, w: -10 }), ...armTo(S, f, 124, 136, { s: -6, u: 1.08, f: 1.1 }), y0: -4 * R.k, y1: -4 * R.k, x0: -20 * R.k * fc, x1: 20 * R.k * fc, toe0: 10, toe1: 10, tall: 1.06, press: 0, bend: -2 * fc, hp: -9 } as Pose, 'snap'),
      b(T + 0.08, 0.3, { ...armTo(S, n, 100, 120, { s: -3, u: 1, f: 1 }), ...armTo(S, f, 96, 116, { s: -2, u: 1, f: 1 }), x0: -4 * R.k * fc, x1: 4 * R.k * fc } as Pose, 'soft'),
      ...grin(T - 0.1),
    );
    hands = both([[0, 'loose'], [T - 0.14, 'open'], [T + 0.3, 'half']], [[0, 'loose'], [T - 0.14, 'open'], [T + 0.3, 'half']]);
    faces = [F(0, 'wow'), F(0, 'laugh'), F(0, 'happy')]; mood = [[0, 0], [T - 0.1, 1], [T + 0.3, 2]]; top = [[0, 0], [T - 0.11, 1]];
  } else {
    // she turns in the air (the flight turns her, her shoulders go further), one hand up to keep her glasses on, the other
    // fist up behind, and comes out of the turn as she drops
    beats.push(
      b(0, 0.16, { ...armTo(S, n, 40, 70), ...armTo(S, f, 30, 40) }, 'pop'),
      b(T - 0.24, 0.16, { ...armTo(S, n, 122, 194, { s: -6, u: 1.06, f: 1.1, w: 14 }), ...armTo(S, f, 120, 150, { s: -8 }), twist: 16 * hs, bend2: 3 * fc, hr: -6 * S.out[n], hy: 24 * hs, ...feet(R, S, 16, 22, 4, 6, 22, 26) } as Pose, 'soft', { [`a${n}`]: 0, [`b${n}`]: 0.02 }),
      b(T - 0.05, 0.1, { [`a${f}`]: S.arm(f, 146), [`b${f}`]: S.arm(f, 176), [`s${f}`]: -11, [`b${n}`]: S.arm(n, 214), twist: 22 * hs, hy: 28 * hs } as Pose, 'pop'),
      b(T + 0.12, 0.34, { ...armTo(S, n, 112, 190, { s: -3, u: 1, f: 1 }), ...armTo(S, f, 110, 140, { s: -4 }), twist: 4 * hs, hy: 0 } as Pose, 'soft'),
      ...grin(T - 0.07),
    );
    hands = both([[0, 'loose'], [T - 0.24, 'on'], [T + 0.32, 'half']], [[0, 'loose'], [T - 0.2, 'fist']]);
    faces = [F(0, 'excited'), F(0, 'laugh'), F(0, 'happy')]; mood = [[0, 0], [T - 0.07, 1], [T + 0.3, 2]]; top = [[0, 0], [T - 0.26, 1]];
  }
  return { len: end + 0.05, beats, flight: J.flight, ground: [[0, 0]], ticks: [tick], faces, mood, hands, top };
}

/** Legs by side: the near one (forward `x`, up `y`, toes down `toe`) and the far one. */
const legs = (R: DayRig, S: ReturnType<typeof sides>, nr: [number, number, number], fr: [number, number, number]): Pose => {
  const [l0, l1] = S.near === 0 ? [nr, fr] : [fr, nr];
  return feet(R, S, l0[0], l1[0], l0[1], l1[1], l0[2], l1[2]);
};

/** 10 in a row, the bigger brother (about 0.9 s in view): a higher arc that comes in turned and opens to face you at the top,
 *  with both arms; still one smooth throw in and out, nothing held. Each person again their own:
 *  the man opens into a V of fists with a leap of the legs, head thrown back, laughing;
 *  the woman rises with her hands together under her chin, puts them to her cheeks at the top, then throws one arm up;
 *  the boy cartwheels through the air in his star, a whole turn;
 *  the girl kicks her feet up behind her with both fists up, then pushes her glasses up as she drops, proud of it. */
function ten(R: DayRig): Moment {
  const S = sides(R), n = S.near, f = S.far, fc = S.face, hs = Math.sign(R.dh) || 1, who = R.who;
  const lean = { man: [-8, 6], woman: [-4, 3], boy: [0, 0], girl: [6, -10] }[who], drift = { man: 22, woman: 12, boy: 0, girl: 16 }[who];
  const J0 = jump(380 * R.k, (who === 'boy' ? 220 : 112) * R.k, drift * fc, lean[0] * fc, lean[1] * fc), T = J0.up, end = J0.len;
  // the boy's whole turn, about his chest (his head stays near the middle), higher than the others and all of it while every
  // part of him is in view: it starts once his feet are clear of the bottom edge and ends before they reach it again
  let tIn = 0; while (tIn < T && J0.flight(tIn).y > -16 * R.k) tIn += 0.005;
  const J = who === 'boy' ? { ...J0, flight: (t: number): Flight => { const q = J0.flight(t), u = Math.max(0, Math.min(1, (t - tIn) / (end - 2 * tIn))); return { ...q, spin: -360 * fc * u * u * (3 - 2 * u), about: 'chest' }; } } : J0;
  const grin = (t: number): Beat<Ch>[] => [b(t - 0.08, 0.07, { wide: 0.5, chin: 0.4, cheek: 0.3 }, 'pop'), b(t + 0.02, 0.18, { wide: 0, chin: 0, cheek: 0 }, 'soft')];
  const turnIn = who === 'boy' ? {} : { twist: 22 * hs, hy: 26 * hs };
  const beats: Beat<Ch>[] = [
    b(0, 0.2, { bend: -10 * fc, bend2: -7 * fc, hp: -14, tall: 1.08, ...turnIn, ...feet(R, S, -4, -4, -2, -2, 38, 38) } as Pose, 'pop'),
    // (the turn to face you: the head leads, the shoulders follow, the hips last)
    ...(who === 'boy' ? [] : [b(T - 0.3, 0.2, { twist: 0, hy: 0 } as Pose, 'soft', { hy: 0, twist: 0.04 })]),
    b(T + 0.16, 0.2, { bend: 5 * fc, bend2: 3 * fc, hp: 0, tall: 0.96, press: 0.03 }, 'soft'),
    b(T + 0.34, 0.3, { bend: -3 * fc, bend2: -3 * fc, hp: -8, tall: 1.05, press: 0, ...feet(R, S, -2, -2, 0, 0, 38, 40) } as Pose, 'soft'),
  ];
  let hands: Moment['hands'], faces: DayFace[], mood: [number, number][], top: [number, 0 | 1][] = [[0, 0]], farTop: [number, 0 | 1][] | undefined, tick = T - 0.1;
  const both = (near: [number, HandShape][], far: [number, HandShape][]): Moment['hands'] => (n === 0 ? [near, far] : [far, near]);
  if (who === 'man') {
    beats.push(
      b(0, 0.18, { ...armTo(S, n, 30, 70), ...armTo(S, f, 26, 64) }, 'pop'),
      // (gathered low as he turns in, fists at his hips: the counter-move before both go up)
      b(0.2, 0.2, { ...armTo(S, n, 8, 52, { s: 4 }), ...armTo(S, f, 10, 56, { s: 4 }), ...legs(R, S, [16, 4, 26], [16, -2, 26]) } as Pose, 'soft'),
      b(T - 0.14, 0.11, { ...armTo(S, n, 132, 140, { s: -14, u: 1.08, f: 1.1 }), ...armTo(S, f, 128, 136, { s: -14, u: 1.06, f: 1.08 }), hp: -16, bend: -6 * fc, tall: 1.06, ...legs(R, S, [22, 24, 14], [6, -26, 52]) } as Pose, 'snap', { [`a${f}`]: 0.02, [`b${f}`]: 0.04 }),
      b(T + 0.02, 0.16, { [`u${n}`]: 1.04, [`f${n}`]: 1.05, [`u${f}`]: 1.03, [`f${f}`]: 1.04 } as Pose, 'soft'),
      b(T + 0.2, 0.4, { ...armTo(S, n, 122, 126, { s: -6 }), ...armTo(S, f, 118, 122, { s: -6 }), hp: -10, ...legs(R, S, [8, 6, 34], [4, -6, 40]) } as Pose, 'drift'),
      ...grin(T - 0.12),
    );
    hands = both([[0, 'loose'], [0.2, 'fist'], [T + 0.3, 'half']], [[0, 'loose'], [0.22, 'fist'], [T + 0.32, 'half']]);
    faces = [F(0, 'excited'), F(0, 'laugh'), F(0, 'happy')]; mood = [[0, 0], [T - 0.12, 1], [T + 0.34, 2]]; top = [[0, 0], [T - 0.14, 1]];
  } else if (who === 'woman') {
    // fists together under her chin as she rises (both over the hijab, never low in front of her), then at the top both to
    // (the forearm angles stay on the inner side of hanging, below -180 for up, so no hand ever swings down past her lap)
    // her cheeks ("oh!"), then the near arm thrown up while the far hand stays at her cheek; the arm stays up as she falls
    beats.push(
      // (two fists together under her chin, shoulders up round her ears: holding in a squeal)
      b(0, 0.2, { ...armTo(S, n, -14, -148, { s: -6, w: 6 }), ...armTo(S, f, -14, -148, { s: -6, w: 6 }) }, 'pop'),
      b(0.24, 0.2, { ...armTo(S, n, -12, -152, { s: -10, w: 8 }), ...armTo(S, f, -12, -152, { s: -10, w: 8 }), hp: 5, tall: 0.97, ...legs(R, S, [26, 6, 22], [26, 6, 22]) } as Pose, 'soft'),
      b(T - 0.22, 0.12, { ...armTo(S, n, 55, -170, { s: -8, w: 8 }), ...armTo(S, f, 55, -170, { s: -8, w: 8 }), hp: -6, ...legs(R, S, [30, 8, 20], [28, 6, 22]) } as Pose, 'pop'),
      b(T + 0.0, 0.12, { ...armTo(S, n, 158, -190, { s: -12, u: 1.04, f: 1.04 }), hp: -12, hr: 6 * S.out[n] } as Pose, 'snap'),
      b(T + 0.22, 0.32, { ...armTo(S, n, 142, -202, { s: -7, u: 1, f: 1 }), ...armTo(S, f, 52, -168, { s: -6, w: 8 }), hp: -6, hr: 3 * S.out[n], ...legs(R, S, [6, 2, 36], [4, 0, 36]) } as Pose, 'drift'),
      ...grin(T + 0.0),
    );
    hands = both([[0, 'loose'], [0.1, 'fist'], [T - 0.22, 'flat'], [T, 'open']], [[0, 'loose'], [0.1, 'fist'], [T - 0.2, 'flat']]);
    faces = [F(0, 'excited'), F(0, 'excited'), F(0, 'laugh'), F(0, 'happy')]; mood = [[0, 0], [T - 0.2, 1], [T + 0.02, 2], [T + 0.4, 3]];
    top = [[0, 1]]; farTop = [[0, 1]];
  } else if (who === 'boy') {
    beats.push(
      b(0, 0.14, { ...armTo(S, n, 96, 104, { s: -4 }), ...armTo(S, f, 94, 100, { s: -4 }), y0: -6 * R.k, y1: -6 * R.k, x0: -22 * R.k * fc, x1: 22 * R.k * fc, toe0: 12, toe1: 12, bend: 0, bend2: 0, hp: -6 } as Pose, 'pop'),
      b(T - 0.2, 0.16, { ...armTo(S, n, 112, 120, { s: -6, u: 1.06, f: 1.06 }), ...armTo(S, f, 110, 118, { s: -6, u: 1.05, f: 1.05 }), x0: -28 * R.k * fc, x1: 28 * R.k * fc, tall: 1.06 } as Pose, 'soft'),
      b(T + 0.24, 0.3, { ...armTo(S, n, 70, 90, { s: -2, u: 1, f: 1 }), ...armTo(S, f, 66, 86, { s: -2, u: 1, f: 1 }), x0: -6 * R.k * fc, x1: 6 * R.k * fc } as Pose, 'soft'),
      ...grin(T - 0.24),
    );
    hands = both([[0, 'open'], [T + 0.36, 'half']], [[0, 'open'], [T + 0.36, 'half']]);
    faces = [F(0, 'wow'), F(0, 'laugh'), F(0, 'happy')]; mood = [[0, 0], [T - 0.24, 1], [T + 0.4, 2]];
  } else {
    beats.push(
      b(0, 0.18, { ...armTo(S, n, 34, 70), ...armTo(S, f, 30, 60) }, 'pop'),
      b(0.2, 0.2, { ...armTo(S, n, 12, 60, { s: 3 }), ...armTo(S, f, 12, 56, { s: 3 }), ...legs(R, S, [14, 2, 26], [14, 2, 26]) } as Pose, 'soft'),
      // both fists up and wide (clear of her face), her feet kicked up behind her
      b(T - 0.14, 0.12, { ...armTo(S, n, 128, 136, { s: -10 }), ...armTo(S, f, 124, 134, { s: -10 }), hp: -12, ...legs(R, S, [26, -10, 46], [24, -8, 46]), bend: -6 * fc } as Pose, 'snap'),
      // as she drops: her near hand comes up and pushes her glasses up at the side (proud of it), the other arm floats out
      b(T + 0.16, 0.16, { ...armTo(S, n, 118, 208, { s: -6, w: 18 }), ...armTo(S, f, 90, 104, { s: -3 }), hp: -4, hr: -5 * S.out[n], ...legs(R, S, [6, 2, 36], [6, 0, 38]) } as Pose, 'soft'),
      b(T + 0.42, 0.24, { ...armTo(S, n, 70, 120, { s: -2, w: 4 }), ...armTo(S, f, 70, 90) } as Pose, 'drift'),
      ...grin(T - 0.12),
    );
    hands = both([[0, 'loose'], [0.2, 'fist'], [T + 0.14, 'point'], [T + 0.44, 'half']], [[0, 'loose'], [0.22, 'fist'], [T + 0.2, 'open']]);
    faces = [F(0, 'excited'), F(0, 'laugh'), F(0, 'proud')]; mood = [[0, 0], [T - 0.12, 1], [T + 0.3, 2]]; top = [[0, 0], [T - 0.14, 1]];
  }
  return { len: end + 0.05, beats, flight: J.flight, ground: [[0, 0]], ticks: [tick], faces, mood, hands, top, farTop };
}

/** Right (0.5 s): the whole body says yes. The knees give a little as the eyes come up to you (half a blink), then the body
 *  pops up through the hips, the shoulders and the cloth following late, one quick nod at the top, and it settles into a
 *  line of its own while the smile widens from the cheeks: the man lifts his chest with a small fist at his side; the woman
 *  sways onto one hip and tilts her head into it; the boy hops right off the ground, arms out; the girl scrunches her
 *  shoulders up and tilts, her eyes squeezed shut with the smile. */
function rightV2(R: DayRig): Moment {
  const S = sides(R), n = S.near, f = S.far, who = R.who, fc = S.face, k = R.k, o = S.out[n], down: [number, number] = [0, 0.4];
  const [na, nb] = restArm(R, S, n), [fa, fb] = restArm(R, S, f), nod = { man: 12, woman: 9, boy: 9, girl: 9 }[who];
  const swing = (d: number, e: number): Pose => ({ ...armTo(S, n, na + d, nb + e), ...armTo(S, f, fa + d, fb + e) });
  const beats: Beat<Ch>[] = [
    // (the dip: knees give, shoulders drop, the head down a touch)
    b(0, 0.07, { py: 6 * k, press: 0.03, s0: 2, s1: 2, hp: 5, bend: 2 * fc, ...swing(-3, -2) }, 'soft'),
    // (the pop: up through the hips, the shoulders and arms following a moment late)
    b(0.07, 0.08, { py: -3 * k, press: -0.02, tall: 1.03, s0: -3, s1: -3, hp: -5, bend: -3 * fc, ...swing(9, 14) }, 'snap', { s0: 0.03, s1: 0.03, [`a${n}`]: 0.03, [`a${f}`]: 0.04 } as Partial<Record<Ch, number>>),
    b(0.15, 0.07, { hp: nod }, 'snap'),
    b(0.1, 0.14, { cheek: 0.7, wide: 0.3, faceY: -0.25 }, 'soft'),
  ];
  let hands: Moment['hands'] = [[[0, 'loose']], [[0, 'loose']]], top: [number, 0 | 1 | 2][] = [[0, 0]], farTop: [number, 0 | 1 | 2][] | undefined;
  const both = (near: [number, HandShape][], far: [number, HandShape][]): Moment['hands'] => (n === 0 ? [near, far] : [far, near]);
  if (who === 'man') {
    // chest up, weight onto his far leg, a small firm fist at his near side
    beats.push(b(0.22, 0.22, { py: 0, press: 0, tall: 1.01, s0: 0, s1: 0, hp: 1, bend: -4 * fc, px: -3 * o * k, roll: -1.5 * o, [`s${n}`]: -1, [`s${f}`]: 1, ...armTo(S, n, na + 10, nb + 64), ...armTo(S, f, fa + 2, fb + 4) } as Pose, 'soft', { [`b${n}`]: 0.03 } as Partial<Record<Ch, number>>));
    hands = both([[0, 'loose'], [0.16, 'fist']], [[0, 'loose']]);
  } else if (who === 'woman') {
    // onto her near hip, the shoulders tilting the other way, her head tilted into the smile
    beats.push(b(0.22, 0.24, { py: 1 * k, press: 0, tall: 1, s0: 0, s1: 0, hp: 2, hr: 8 * o, px: 5 * o * k, roll: 2.5 * o, bend: -4.5 * o, [`s${n}`]: 1.5, [`s${f}`]: -1.5, ...armTo(S, n, na + 6, nb + 10), ...armTo(S, f, fa + 4, fb + 6) } as Pose, 'soft'));
  } else if (who === 'boy') {
    // right off the ground, arms out, then a soft landing with a squash
    beats.push(
      b(0.12, 0.08, { py: -14 * k, tall: 1.04, ...feet(R, S, 7, 9, 0, 0, 28, 32), ...swing(34, 44) } as Pose, 'pop'),
      b(0.26, 0.08, { py: 4 * k, press: 0.04, tall: 1, ...feet(R, S, 0, 0, 0, 0, 0, 0), hp: 6 } as Pose, 'snap'),
      b(0.34, 0.16, { py: 0, press: 0, s0: 0, s1: 0, hp: 0, bend: -2 * fc, ...swing(14, 20) }, 'soft'),
    );
    hands = [[[0, 'loose'], [0.12, 'open'], [0.36, 'half']], [[0, 'loose'], [0.12, 'open'], [0.36, 'half']]];
  } else {
    // shoulders scrunched up round her smile, a tilt, a little sway onto one side
    beats.push(b(0.22, 0.22, { py: 1 * k, press: 0, tall: 0.99, s0: -6, s1: -6, hp: 3, hr: -7 * o, px: -3 * o * k, roll: -1.5 * o, bend: 2.5 * o, ...swing(4, 10) } as Pose, 'soft'));
  }
  beats.push(b(0.42, 0.08, { tall: 1, press: 0, py: who === 'boy' ? 0 : (who === 'woman' || who === 'girl' ? 1 * k : 0) }, 'soft'));
  const faces = [F(0, 'happy', { gaze: down }), F(0, who === 'girl' ? 'laugh' : 'happy', who === 'girl' ? {} : { smile: true })];
  return { len: 0.5, beats, faces, mood: [[0, 0], [0.06, 1]], hands, top, farTop, ground: [[0, 1]], ticks: [0.1] };
}

/** Right v3 (0.5 s, the same length): yes, with the weight in it. The knees give and one foot comes off the floor as the eyes
 *  come up to you, then the body pops up and over onto that foot as it is set down a step out (the hips travel about 7 % of
 *  their height, the shoulders and arms a moment late, one quick nod at the top), and each settles on the new foot in a line
 *  of their own: the man lifts his chest with a small firm fist at his side; the woman steps onto her near foot, her head
 *  tilting into the smile and her near hand opening a little low at her side (a step, never a sway; the hijab held firm);
 *  the boy hops right off the ground and lands a step over, laughing; the girl springs a little step onto her toes, her
 *  shoulders scrunched up round her laugh. */
function right(R: DayRig): Moment {
  const S = sides(R), n = S.near, f = S.far, who = R.who, fc = S.face, k = R.k, o = S.out[n], down: [number, number] = [0, 0.4];
  const [na, nb] = restArm(R, S, n), [fa, fb] = restArm(R, S, f), nod = { man: 11, woman: 8, boy: 9, girl: 8 }[who];
  const swing = (d: number, e: number): Pose => ({ ...armTo(S, n, na + d, nb + e), ...armTo(S, f, fa + d, fb + e) });
  // (which way each steps, the foot on that side, how far the hips and the foot go)
  const sx = (i: 0 | 1) => -S.out[i], sd = who === 'girl' ? sx(f) : sx(n);
  const sF = ((R.rest.ankle[0][0] - R.rest.ankle[1][0]) * sd > 0 ? 0 : 1) as 0 | 1;
  const HB = { man: 22, woman: 18, boy: 12, girl: 18 }[who] * k, ST = { man: 26, woman: 21, boy: 16, girl: 20 }[who] * k;
  const ft = (x: number, up: number, toe: number): Pose => ({ [`x${sF}`]: x, [`y${sF}`]: -up * k, [`toe${sF}`]: toe } as Pose);
  const lag = { s0: 0.03, s1: 0.03, [`a${n}`]: 0.03, [`a${f}`]: 0.04 } as Partial<Record<Ch, number>>;
  const beats: Beat<Ch>[] = [];
  let hands: Moment['hands'] = [[[0, 'loose']], [[0, 'loose']]];
  const both = (near: [number, HandShape][], far: [number, HandShape][]): Moment['hands'] => (n === 0 ? [near, far] : [far, near]);
  if (who !== 'boy') {
    const dip = { man: 7, woman: 6, girl: 5 }[who] * k, up = { man: 4, woman: 3, girl: 5 }[who] * k;
    beats.push(
      // (the dip: knees give, the stepping foot comes off the floor, the hips already starting over)
      b(0, 0.07, { py: dip, press: 0.03, s0: 2, s1: 2, hp: 5, bend: 2 * fc, px: sd * HB * 0.15, ...ft(sd * ST * 0.3, 6, 16), ...swing(-3, -2) } as Pose, 'soft'),
      // (the pop: up and over onto the foot as it is set down a step out, the shoulders and arms following late)
      b(0.06, 0.1, { py: -up, press: -0.02, tall: who === 'girl' ? 1.02 : 1.025, s0: -3, s1: -3, hp: -5, bend: -3 * fc, px: sd * HB, ...ft(sd * ST, 0, 0), ...swing(9, 14), ...(who === 'girl' ? { [`toe${1 - sF}`]: 22 } : {}) } as Pose, 'snap', lag),
      b(0.15, 0.07, { hp: nod }, 'snap'),
    );
  }
  beats.push(b(0.1, 0.14, { cheek: 0.7, wide: 0.3, faceY: -0.25 }, 'soft'));
  if (who === 'man') {
    // settles on the new foot, chest up, a small firm fist at his near side
    beats.push(b(0.22, 0.22, { py: 0, press: 0, tall: 1.01, s0: 0, s1: 0, hp: 1, bend: -4 * fc, px: sd * HB * 0.8, [`s${n}`]: -1, [`s${f}`]: 1, ...armTo(S, n, na + 10, nb + 64), ...armTo(S, f, fa + 2, fb + 4) } as Pose, 'soft', { [`b${n}`]: 0.03 } as Partial<Record<Ch, number>>));
    hands = both([[0, 'loose'], [0.16, 'fist']], [[0, 'loose']]);
  } else if (who === 'woman') {
    // on her near foot, shoulders level, her head tilted into the smile, the near hand opening a little low at her side
    beats.push(b(0.22, 0.24, { py: 1 * k, press: 0, tall: 1, s0: 0, s1: 0, hp: 2, hr: 7 * o, px: sd * HB * 0.8, bend: -3 * fc, ...armTo(S, n, na + 14, nb + 16), ...armTo(S, f, fa + 3, fb + 5) } as Pose, 'soft'));
    hands = both([[0, 'loose'], [0.2, 'half']], [[0, 'loose']]);
  } else if (who === 'boy') {
    // right off the ground and over, arms out, the feet hanging under him in the air (the shoes below the hem), landing a step
    // across with a squash, laughing
    beats.push(
      b(0, 0.07, { py: 6 * k, press: 0.03, s0: 2, s1: 2, hp: 5, bend: 2 * fc, ...swing(-4, -3) }, 'soft'),
      b(0.07, 0.08, { py: -14 * k, tall: 1.03, press: -0.02, s0: -3, s1: -3, hp: -5, px: sd * HB * 0.6, ...feet(R, S, 12, 14, 0, 0, 8, 14), ...swing(34, 44) } as Pose, 'pop', lag),
      b(0.24, 0.08, { py: 4 * k, press: 0.03, tall: 1, px: sd * HB, ...feet(R, S, 0, 0, 0, 0, 0, 0), ...ft(sd * ST, 0, 0), hp: 6 } as Pose, 'snap'),
      b(0.33, 0.16, { py: 0, press: 0, s0: 0, s1: 0, hp: 0, bend: -2 * fc, px: sd * HB * 0.85, ...swing(14, 20) }, 'soft'),
    );
    hands = [[[0, 'loose'], [0.12, 'open'], [0.36, 'half']], [[0, 'loose'], [0.12, 'open'], [0.36, 'half']]];
  } else {
    // up on her toes after the little step, shoulders scrunched up round her laugh, a tilt of the head
    beats.push(b(0.22, 0.22, { py: 1 * k, press: 0, tall: 0.99, s0: -6, s1: -6, hp: 3, hr: -7 * o, px: sd * HB * 0.8, [`toe${1 - sF}`]: 0, ...swing(4, 10) } as Pose, 'soft'));
  }
  beats.push(b(0.42, 0.08, { tall: 1, press: 0 }, 'soft'));
  const faces = who === 'boy'
    ? [F(0, 'happy', { gaze: down }), F(0, 'happy', { snap: true, act: { mouth: 'laugh' } })]
    : [F(0, 'happy', { gaze: down }), F(0, who === 'girl' ? 'laugh' : 'happy', who === 'girl' ? {} : { smile: true })];
  return { len: 0.5, beats, faces, mood: [[0, 0], [0.06, 1]], hands, top: [[0, 0]], ground: [[0, 1]], ticks: [0.1], firm: who === 'woman' ? 2.2 : who === 'girl' ? 1.8 : 1,
    // (the robe lies on the legs for a quick step: the hem trails less and falls from the knees, so the shoes stay in sight)
    hem: who === 'boy' ? 0.12 : 0.35, drape: who === 'boy' ? 0.2 : 0.45 };
}

/** Wrong (0.6 s): kind, never sad or mocking, and over quickly: the head tilts a touch, one slow small nod with the eyes
 *  closed in a warm smile ("it's alright"), then the eyes back on you, smiling. Each their own gesture: the man puts his
 *  hand on his heart, the woman's open hand comes up a little at her side, the boy gives himself a small "next time" fist,
 *  the girl gives a small shrug with a smile (her glasses push stays special to 10 in a row). */
/** Wrong v3 (0.6 s): "ah, let me look again". A calm half step back, each in their own way: the back foot lifts and is set
 *  down a little behind, the hips follow it back (about 7 % of their height), the eyes go back to the answer with a small
 *  "ah", then a kind smile up at you. No slump and no shame; the eyes stay open. The man rocks onto that foot, breathes out
 *  and takes his beard in his hand to think; the woman's open hand lifts as she steps and settles again with a tilt of the
 *  head; the boy's shoulders drop and his front toe scuffs the floor before a small "next time" fist; the girl steps back
 *  and pushes her glasses up to look again (her hand leaving them out past the scarf). */
function wrong(R: DayRig): Moment { return aimed(R, (aim) => wrongWith(R, aim)); }
function wrongWith(R: DayRig, aim: Aim): Moment {
  const S = sides(R), n = S.near, f = S.far, who = R.who, k = R.k, fc = S.face, o = S.out[n], kid = who === 'boy' || who === 'girl';
  const back = ((R.rest.ankle[0][0] - R.rest.ankle[1][0]) * fc < 0 ? 0 : 1) as 0 | 1, front = (1 - back) as 0 | 1;
  const sx = (i: 0 | 1) => -S.out[i];
  const foot = (i: 0 | 1, x: number, up: number, toe: number): Pose => ({ [`x${i}`]: x * fc * k, [`y${i}`]: -up * k, [`toe${i}`]: toe } as Pose);
  const lo = (i: 0 | 1, da: number, db: number, w = 0): Pose => { const [a, bb] = restArm(R, S, i); return armTo(S, i, a + da, bb + db, { w }); };
  const rn = restArm(R, S, n), wrapTo = (v: number, near: number) => v + 360 * Math.round((near - v) / 360);
  // (the hips: still while the foot goes, back once it is down, settling a little forward of that)
  const fem = who === 'woman' || who === 'girl', HB = (fem ? 14 : kid ? 22 : 20) * k, HS = (kid ? 16 : 14) * k;
  const beats: Beat<Ch>[] = [
    b(0, 0.08, { py: -1.5 * k, hp: 3, hy: 4 * fc }, 'soft'),
    b(0.06, 0.08, { ...foot(back, -6, 8, 18) }, 'soft'),
    b(0.14, 0.08, { ...foot(back, fem ? -20 : -18, 0, 0) }, 'snap'),
    ...(fem
      // (under a hijab the weight goes back in one slow glide: a quick stop flicked the hijab's point out past her)
      ? [b(0.1, 0.34, { px: -HB * fc, py: 2 * k, press: 0.015 }, 'drift'), b(0.44, 0.16, { py: 1 * k, press: 0 }, 'drift')]
      : [b(0.16, 0.12, { px: -HB * fc, py: 3 * k, press: 0.02 }, 'soft', { px: 0.02 } as Partial<Record<Ch, number>>), b(0.3, 0.22, { px: -HS * fc, py: 1 * k, press: 0 }, 'soft')]),
  ];
  let hands: Moment['hands'] = [[[0, 'loose']], [[0, 'loose']]], top: [number, 0 | 1 | 2][] = [[0, 0]], farTop: [number, 0 | 1 | 2][] | undefined;
  const both = (near: [number, HandShape][], far: [number, HandShape][]): Moment['hands'] => (n === 0 ? [near, far] : [far, near]);
  if (who === 'man') {
    // rocks back onto it with a breath in, then out; his far hand opens, palm up, toward the answer: "let's see"
    const [fa, fb] = restArm(R, S, f);
    beats.push(
      b(0.16, 0.14, { bend: -4 * fc, tall: 1.012, s0: -2, s1: -2 }, 'soft'),
      b(0.12, 0.18, { ...armTo(S, f, fa + 22, fb + 78, { w: 12 }) }, 'soft', { [`b${f}`]: 0.03 } as Partial<Record<Ch, number>>),
      b(0.36, 0.2, { bend: -1.5 * fc, tall: 0.998, s0: 2, s1: 2, hp: 6, ...armTo(S, f, fa + 18, fb + 72, { w: 10 }) }, 'soft'),
      b(0.5, 0.1, { ...armTo(S, f, fa + 14, fb + 62, { w: 6 }) }, 'soft'),
    );
    hands = both([[0, 'loose']], [[0, 'loose'], [0.14, 'half'], [0.24, 'flat']]);
  } else if (who === 'woman') {
    // her near hand lifts open as she steps, then settles with a tilt of her head into the smile
    beats.push(
      b(0.08, 0.14, { ...armTo(S, n, rn[0] + 16, rn[1] + 44, { w: -30 }) }, 'soft'),
      b(0.34, 0.24, { ...armTo(S, n, rn[0] + 6, rn[1] + 14, { w: -10 }), hr: 7 * o, hp: 4 }, 'soft'),
    );
    hands = both([[0, 'loose'], [0.1, 'open'], [0.44, 'loose']], [[0, 'loose']]);
  } else if (who === 'boy') {
    // shoulders drop, eyes down, his front toe scuffs the floor, then chin up, brows up, a small fist down at his side: "again!"
    beats.push(
      b(0.24, 0.1, { s0: 4, s1: 4, hp: 9, ...lo(n, -2, 2), ...lo(f, -2, 2) }, 'soft'),
      b(0.3, 0.06, { ...foot(front, 6, 3, -36) }, 'soft'), b(0.37, 0.06, { ...foot(front, 0, 0, 8) }, 'soft'), b(0.44, 0.06, { ...foot(front, 0, 0, 0) }, 'soft'),
      b(0.42, 0.1, { s0: 0, s1: 0, hp: 1, ...lo(n, 2, 14, -10) }, 'pop'),
    );
    hands = both([[0, 'loose'], [0.44, 'fist']], [[0, 'loose']]);
  } else {
    // steps back and pushes her glasses up to look again; the hand leaves them out past the scarf's edge and drops
    const hd = R.rest.seat, at = (dy: number, x: number): [number, number] => [hd[0] + x * fc + sx(n) * 44 * k, hd[1] - dy * k];
    const ag = reach(R, S, n, aim('wg', 0.22, n, at(16, -HB * 0.4)), false, true), ag2 = reach(R, S, n, aim('wg2', 0.3, n, at(20, -HB * 0.65)), false, true).map((v, j) => v + 360 * Math.round((ag[j] - v) / 360)) as [number, number];
    beats.push(
      b(0.06, 0.16, { ...armTo(S, n, ag[0], ag[1], { w: -10 }) }, 'soft'),
      b(0.24, 0.07, { ...armTo(S, n, ag2[0], ag2[1], { w: -6 }), hp: -2 }, 'soft'),
      b(0.34, 0.07, { ...armTo(S, n, wrapTo(52, ag2[0] - 90), wrapTo(40, ag2[1] - 90), { w: -12 }) }, 'soft'),
      b(0.41, 0.1, { ...armTo(S, n, wrapTo(rn[0] + 3, ag2[0] - 150), wrapTo(rn[1] + 8, ag2[1] - 150)) }, 'soft'),
      b(0.36, 0.16, { hp: 5, hr: -4 * o }, 'soft'),
    );
    hands = both([[0, 'loose'], [0.14, 'pinch'], [0.36, 'loose']], [[0, 'loose']]);
    if (n === f) farTop = [[0, 0], [0.06, 2], [0.52, 0]]; else top = [[0, 0], [0.06, 2], [0.52, 0]];
  }
  const end = F(0, 'happy', { gaze: [0.05 * fc, who === 'boy' ? 0.05 : 0.1], smile: true, snap: true });
  const faces: DayFace[] = [
    F(0, 'happy', { gaze: [0.2 * fc, 0.35] }),
    F(0, 'think', { gaze: [0.35 * fc, 0.7], snap: true, act: { mouth: 'part' } }),
    F(0, 'think', { gaze: [0.3 * fc, 0.8], snap: true }),
    end,
  ];
  return { len: 0.6, beats, faces, mood: [[0, 0], [0.08, 1], [0.28, 2], [0.46, 3]], hands, top, farTop, ground: [[0, 1]], ticks: [0.22], firm: fem ? 2.6 : 1 };
}

/** Wrong v2 (passed 24 Dec, kept beside v3): a tilt and a slow nod in place. */
function wrongV2(R: DayRig): Moment {
  const S = sides(R), n = S.near, who = R.who, tilt = 6 * S.out[n];
  const beats: Beat<Ch>[] = [
    b(0, 0.16, { hr: tilt, hp: 2 }, 'soft'),
    b(0.18, 0.2, { hp: 8, press: 0.01 }, 'soft', { hr: 0 }),
    b(0.4, 0.2, { hp: 1, hr: tilt * 0.6, press: 0 }, 'soft'),
  ];
  let hand: [number, HandShape][] = [[0, 'loose']], farHand: [number, HandShape][] = [[0, 'loose']], face: Xp = 'happy', top: [number, 0 | 1 | 2][] = [[0, 0]];
  // (his hand to his heart up along his side, the forearm turning out and over (228 = -132 + 360), never low across the front)
  if (who === 'man') { beats.push(b(0.06, 0.2, { ...armTo(S, n, -8, 228, { w: 6 }) }, 'soft', { [`a${n}`]: 0, [`b${n}`]: 0.03, [`w${n}`]: 0.06 } as Partial<Record<Ch, number>>), b(0.46, 0.14, { ...armTo(S, n, -4, 240, { w: 4 }) }, 'soft')); hand = [[0, 'loose'], [0.22, 'flat']]; }
  if (who === 'woman') { beats.push(b(0.1, 0.2, { ...armTo(S, n, 14, 76, { w: -30 }) }, 'soft'), b(0.42, 0.18, { ...armTo(S, n, 12, 60, { w: -20 }) }, 'soft')); hand = [[0, 'loose'], [0.12, 'open']]; }
  if (who === 'boy') { beats.push(b(0.08, 0.14, { ...armTo(S, n, 14, 118, { s: -2 }) }, 'pop'), b(0.26, 0.08, { ...armTo(S, n, 10, 96, { s: 2 }), hp: 9 }, 'snap'), b(0.36, 0.2, { ...armTo(S, n, 12, 104) }, 'soft')); hand = [[0, 'loose'], [0.1, 'fist']]; }
  if (who === 'girl') {
    // a small shrug with a smile: shoulders up, palms turning out at her sides (outside the hijab), and down again
    const [na, nb] = restArm(R, S, n), [fa, fb] = restArm(R, S, S.far);
    beats.push(b(0.08, 0.14, { s0: -7, s1: -7, hr: -5 * S.out[n], ...armTo(S, n, na + 14, nb + 40, { w: -20 }), ...armTo(S, S.far, fa + 14, fb + 40, { w: -20 }) }, 'pop'), b(0.32, 0.24, { s0: 0, s1: 0, ...armTo(S, n, na + 3, nb + 6), ...armTo(S, S.far, fa + 3, fb + 6) }, 'soft'));
    farHand = [[0, 'loose'], [0.1, 'open'], [0.38, 'loose']]; hand = [[0, 'loose'], [0.1, 'open'], [0.38, 'loose']];
  }
  const hands: Moment['hands'] = n === 0 ? [hand, farHand] : [farHand, hand];
  // (eyes shut warmly only for the nod, about a fifth of a second, then open and on you)
  return { len: 0.6, beats, faces: [F(0, 'happy'), F(0, 'thanks'), F(0, face, face === 'happy' ? { smile: true } : {})], mood: [[0, 0], [0.16, 1], [0.38, 2]], hands, top, ground: [[0, 1]], ticks: [0.22] };
}

/** Lesson complete v4 (1 s): as v3, now stepped into: the foot on the weight's side comes off the floor at the top of the
 *  breath in and the release puts it down a step out, the hips travelling over onto it (about a tenth of their height), so
 *  the pose lands with its weight in it; each settles on that foot. The boy lands a step across, laughing. The hem trails
 *  less so the shoes stay in sight. (v3 below as completeV3.)
 *  Lesson complete (1 s): the end of a lesson, so it builds. Turned a little away, they turn to face you (eyes and head
 *  first, the hips last) while drawing a breath in and holding it (taller, shoulders up, the hands gathering); then the release,
 *  thrown into a pose of their own with the weight on one hip and the body in one curve; then the settle, a breath out:
 *  - the man: a quiet "yes", his near fist coming up the outside to stop beside his shoulder, the chest up and the weight on
 *    one hip, eyes closed in a smile, one slow nod (calm and sure of it, never a shrug);
 *  - the woman: her hand to her heart, her weight onto one hip, her other hand open at her side, then a small bow (thankful);
 *  - the boy: crouches with his arms back, then springs up with both arms up and out ("done!"), lands and bounces;
 *  - the girl: shoulders up with her hands ready, then claps twice low at her belly, opens her hands apart (never held together) and winks. */
function complete(R: DayRig): Moment {
  const S = sides(R), n = S.near, f = S.far, who = R.who, hs = Math.sign(R.dh) || 1, k = R.k, o = S.out[n], fc = S.face;
  const [na, nb] = restArm(R, S, n), [fa, fb] = restArm(R, S, f), [mx, my] = chestMid(R);
  // (the girl's palms: wrists 18 units apart at her belly, fingers up, so the hands really meet; 30 apart between claps. Low, under
  //  her hijab's lifted hem: it keeps covering her chest and her cuffs come out with her hands)
  const LOW = 18, TURN = -50;
  const clap = (gap: number, up: number, w = 22 + TURN): Pose => { const L = S.out[0] > 0 ? 0 : 1, Rt = (1 - L) as 0 | 1, a0 = reach(R, S, L, [mx - 3 - gap / 2, my + 7 + LOW - up], false, true), a1 = reach(R, S, Rt, [mx - 3 + gap / 2, my + 7 + LOW - up], false, true); return { ...armTo(S, L, a0[0], a0[1], { w }), ...armTo(S, Rt, a1[0], a1[1], { w }) }; };
  // (the man's quiet "yes": a fist in front of his near shoulder, the forearm upright, the elbow down by his side; a short pull)
  const A = R.rest.arms[n][0], yes = reach(R, S, n, [A[0] - S.out[n] * 3, A[1] + 21], false, true);
  // (the weight goes onto the leg on the near hand's side, so the body curves away from what the near hand does)
  const dir = -o, hip = (a: number) => onHip(R, S, dir, a), plus = (p: Pose, q: Pose): Pose => { const r: Pose = { ...p }; for (const c in q) r[c as Ch] = (r[c as Ch] ?? 0) + (q[c as Ch] as number); return r; };
  const lag = { [`b${n}`]: 0.05, [`b${f}`]: 0.07, bend2: 0.03, hr: 0.04 } as Partial<Record<Ch, number>>;
  // ---- the step: which way (the girl's weight goes onto the other leg), which foot, how far it and the hips go
  const sd = who === 'girl' ? -dir : dir, sF = ((R.rest.ankle[0][0] - R.rest.ankle[1][0]) * sd > 0 ? 0 : 1) as 0 | 1;
  const HB = { man: 21, woman: 19, boy: 11, girl: 21 }[who] * k, ST = { man: 28, woman: 24, boy: 16, girl: 24 }[who] * k;
  const ft = (x: number, up: number, toe: number): Pose => ({ [`x${sF}`]: x, [`y${sF}`]: -up * k, [`toe${sF}`]: toe } as Pose);
  // ---- the breath in: what each gathers while they turn
  const inhale: Pose = { tall: 1.024, s0: -4, s1: -4, hp: -4, press: -0.012 };
  const gather: Pose = {
    man: { ...armTo(S, n, na + 8, nb + 10), ...armTo(S, f, fa + 2, fb + 4) },
    woman: { ...armTo(S, n, na + 6, nb + 22), ...armTo(S, f, fa + 6, fb + 22) },
    boy: { ...armTo(S, n, na - 6, nb - 16), ...armTo(S, f, fa - 6, fb - 16), py: 11 * k, press: 0.035, tall: 0.99, hp: 8, bend: 3 * fc },
    girl: { ...clap(34, -2, 8 + TURN), s0: -6, s1: -6 },
  }[who];
  // ---- the release: the pose, on one hip
  // (her hand comes to rest just under her chest, so the hijab's hem, which never rises past her ribs, clears her cuff)
  const HEART = 240;
  const pose: Pose = {
    man: plus({ ...armTo(S, f, fa + 5, fb + 8), tall: 1.018, hp: -4, px: sd * HB, ...ft(sd * ST, 0, 0) }, hip(0.9)),
    // (her hand to her heart the long way round: the forearm turns out and up along her side and over (228 = -132 + 360),
    // never sweeping low across the front of her skirt)
    woman: plus({ ...armTo(S, n, -8, HEART, { w: 6 }), ...armTo(S, f, 22, 56, { w: -26 }), tall: 1.01, hp: 2, px: sd * HB, ...ft(sd * ST, 0, 0) }, hip(1.1)),
    boy: plus({ ...armTo(S, n, 124, 142, { s: -7 }), ...armTo(S, f, 118, 136, { s: -7 }), py: -13 * k, tall: 1.03, hp: -6, px: sd * HB * 0.6, ...feet(R, S, 11, 12, 0, 0, 8, 14) }, hip(0.7)),
    girl: plus({ ...clap(18, 2), tall: 1.012, hr: 6 * o, hp: 5, px: sd * HB, ...ft(sd * ST, 0, 0) }, hip(-0.9)),
  }[who];
  const beats: Beat<Ch>[] = [
    b(0, 0.3, { hy: 0, twist: 0 }, 'soft', { twist: 0.07 }),
    b(0.02, 0.24, { ...inhale, ...gather }, 'soft', undefined),
    // (at the top of the breath the stepping foot comes off the floor, the hips already leaning over it)
    ...(who === 'boy' ? [] : [b(0.2, 0.1, { ...ft(sd * ST * 0.25, 7, 16), px: sd * HB * 0.12 } as Pose, 'soft')]),
    b(0.3, 0.16, pose, 'pop', lag),
    b(0.34, 0.2, { cheek: 0.6, wide: 0.25 }, 'soft'),
  ];
  // ---- the accent, then the breath out (the hip and the curve stay, softer)
  // (the hips stay where the step put them: only the chest and arms breathe out, so nothing drifts once she has landed)
  const still = who === 'boy' ? sd * HB : sd * HB + 11 * dir * { man: 0.9, woman: 1.1, girl: -0.9 }[who as 'man'] * k;
  const out = (a: number, more: Pose = {}): Beat<Ch> => b(0.66, 0.32, { ...plus({ tall: 0.996, press: 0, ...more }, hip(a)), px: still }, 'soft');
  // (his fist comes up the outside and stops beside his shoulder: firm, no swing across the chest; the shoulder drops with it)
  if (who === 'man') beats.push(b(0.28, 0.15, { ...armTo(S, n, yes[0], yes[1], { w: 0 }) }, 'soft', { [`a${n}`]: 0, [`b${n}`]: 0.02 } as Partial<Record<Ch, number>>), b(0.44, 0.08, { [`s${n}`]: 2 } as Pose, 'snap'), b(0.5, 0.2, { hp: 9 }, 'soft'), b(0.72, 0.26, { hp: -1 }, 'soft'), out(0.8, { hp: -1 }));
  if (who === 'woman') beats.push(b(0.48, 0.24, { hp: 11, bend2: 4 * fc }, 'soft'), out(1, { hp: 3, bend2: 3.4 * dir, ...armTo(S, f, 18, 44, { w: -20 }) }));
  if (who === 'boy') beats.push(b(0.46, 0.1, { py: 4 * k, press: 0.035, tall: 1, px: sd * HB, ...feet(R, S, 0, 0, 0, 0, 0, 0), ...ft(sd * ST, 0, 0), hp: 4 } as Pose, 'snap'), b(0.56, 0.12, { py: -5 * k, press: 0, hp: -2 }, 'pop'), b(0.68, 0.14, { py: 0, hp: 0 }, 'soft'), out(0.6, { ...armTo(S, n, 108, 126, { s: -4 }), ...armTo(S, f, 104, 122, { s: -4 }) }));
  if (who === 'girl') {
    // (two claps low at her belly, under the hijab's edge: the palms really meet, part a little, meet again)
    const shut = clap(18, 2), part = clap(36, 1, 10 + TURN);
    // (both hands on one clock: with the far forearm a beat late the palms passed each other and never met)
    const one = { a0: 0.015, a1: 0.015, b0: 0.02, b1: 0.02, w0: 0.03, w1: 0.03 } as Partial<Record<Ch, number>>;
    // (then the hands open apart and stay so, fingers up and out: never palms held together, which reads as a prayer)
    const open = clap(46, 3, 18 + TURN);
    beats.push(b(0.42, 0.06, part, 'soft', one), b(0.48, 0.05, shut, 'pop', one), b(0.56, 0.06, part, 'soft', one), b(0.62, 0.07, shut, 'soft', one), b(0.72, 0.18, open, 'soft', one), out(-0.8, { hr: 7 * o }));
  }
  const shape: HandShape = { man: 'fist', woman: 'flat', boy: 'open', girl: 'flat' }[who] as HandShape;
  const end = { man: F(0, 'thanks'), woman: F(0, 'thanks'), boy: F(0, 'happy', { snap: true, act: { mouth: 'laugh' } }), girl: F(0, 'wink') }[who];
  const held = F(0, 'happy', { gaze: [0, -0.3] });
  const both = (near: [number, HandShape][], far: [number, HandShape][]): Moment['hands'] => (n === 0 ? [near, far] : [far, near]);
  return {
    len: 1, start: { hy: 22 * hs, twist: 14 * hs }, beats, faces: [F(1, 'happy'), held, end], mood: [[0, 0], [0.1, 1], [who === 'girl' ? 0.66 : 0.32, 2]],
    hands: {
      man: both([[0, 'loose'], [0.2, 'half'], [0.32, 'fist']], [[0, 'loose']]),
      woman: both([[0, 'loose'], [0.3, 'flat']], [[0, 'loose'], [0.3, 'open']]),
      boy: both([[0, 'loose'], [0.04, 'fist'], [0.3, 'open']], [[0, 'loose'], [0.04, 'fist'], [0.3, 'open']]),
      girl: both([[0, 'loose'], [0.1, shape]], [[0, 'loose'], [0.12, shape]]),
    }[who],
    // (the forearms that come up to the chest come out from under the hijab while they move, the upper arms stay under it)
    top: who === 'woman' ? [[0, 0], [0.32, 2]] : who === 'girl' ? [[0, 0], [0.17, 2]] : [[0, 0]], farTop: who === 'girl' ? [[0, 0], [0.17, 2], [0.7, 3]] : undefined,
    ground: [[0, 1]], ticks: [0.3],
    // (the robe lies on the legs for the step and the hop: the hem trails less, so the shoes stay in sight)
    hem: who === 'boy' ? 0.12 : 0.4, drape: who === 'boy' ? 0.2 : 0.4, firm: who === 'woman' ? 2.2 : who === 'girl' ? 1.8 : 1,
  };
}

/** Lesson complete (1 s): the end of a lesson, so it builds. Turned a little away, they turn to face you (eyes and head
 *  first, the hips last) while drawing a breath in and holding it (taller, shoulders up, the hands gathering); then the release,
 *  thrown into a pose of their own with the weight on one hip and the body in one curve; then the settle, a breath out:
 *  - the man: a quiet "yes", his near fist coming up the outside to stop beside his shoulder, the chest up and the weight on
 *    one hip, eyes closed in a smile, one slow nod (calm and sure of it, never a shrug);
 *  - the woman: her hand to her heart, her weight onto one hip, her other hand open at her side, then a small bow (thankful);
 *  - the boy: crouches with his arms back, then springs up with both arms up and out ("done!"), lands and bounces;
 *  - the girl: shoulders up with her hands ready, then claps twice high at her chest, palms meeting under her chin, and winks. */
function completeV3(R: DayRig): Moment {
  const S = sides(R), n = S.near, f = S.far, who = R.who, hs = Math.sign(R.dh) || 1, k = R.k, o = S.out[n], fc = S.face;
  const [na, nb] = restArm(R, S, n), [fa, fb] = restArm(R, S, f), [mx, my] = chestMid(R);
  // (the girl's palms: wrists 12 units apart just under her shoulders, fingers up, so the hands really meet; 24 apart between claps)
  const clap = (gap: number, up: number, w = 22): Pose => { const L = S.out[0] > 0 ? 0 : 1, Rt = (1 - L) as 0 | 1, a0 = reach(R, S, L, [mx - 3 - gap / 2, my + 7 - up], false, true), a1 = reach(R, S, Rt, [mx - 3 + gap / 2, my + 7 - up], false, true); return { ...armTo(S, L, a0[0], a0[1], { w }), ...armTo(S, Rt, a1[0], a1[1], { w }) }; };
  // (the man's quiet "yes": a fist in front of his near shoulder, the forearm upright, the elbow down by his side; a short pull)
  const A = R.rest.arms[n][0], yes = reach(R, S, n, [A[0] - S.out[n] * 3, A[1] + 21], false, true);
  // (the weight goes onto the leg on the near hand's side, so the body curves away from what the near hand does)
  const dir = -o, hip = (a: number) => onHip(R, S, dir, a), plus = (p: Pose, q: Pose): Pose => { const r: Pose = { ...p }; for (const c in q) r[c as Ch] = (r[c as Ch] ?? 0) + (q[c as Ch] as number); return r; };
  const lag = { [`b${n}`]: 0.05, [`b${f}`]: 0.07, bend2: 0.03, hr: 0.04 } as Partial<Record<Ch, number>>;
  // ---- the breath in: what each gathers while they turn
  const inhale: Pose = { tall: 1.024, s0: -4, s1: -4, hp: -4, press: -0.012 };
  const gather: Pose = {
    man: { ...armTo(S, n, na + 8, nb + 10), ...armTo(S, f, fa + 2, fb + 4) },
    woman: { ...armTo(S, n, na + 6, nb + 22), ...armTo(S, f, fa + 6, fb + 22) },
    boy: { ...armTo(S, n, na - 6, nb - 16), ...armTo(S, f, fa - 6, fb - 16), py: 11 * k, press: 0.05, tall: 0.99, hp: 8, bend: 3 * fc },
    girl: { ...clap(34, -2, 8), s0: -6, s1: -6 },
  }[who];
  // ---- the release: the pose, on one hip
  const pose: Pose = {
    man: plus({ ...armTo(S, f, fa + 5, fb + 8), tall: 1.018, hp: -4 }, hip(0.9)),
    // (her hand to her heart the long way round: the forearm turns out and up along her side and over (228 = -132 + 360),
    // never sweeping low across the front of her skirt)
    woman: plus({ ...armTo(S, n, -8, 228, { w: 6 }), ...armTo(S, f, 22, 56, { w: -26 }), tall: 1.01, hp: 2 }, hip(1.1)),
    boy: plus({ ...armTo(S, n, 124, 142, { s: -7 }), ...armTo(S, f, 118, 136, { s: -7 }), py: -13 * k, tall: 1.04, hp: -6, ...feet(R, S, 6, 8, 0, 0, 30, 34) }, hip(0.7)),
    girl: plus({ ...clap(18, 2), tall: 1.012, hr: 6 * o, hp: 5 }, hip(-0.9)),
  }[who];
  const beats: Beat<Ch>[] = [
    b(0, 0.3, { hy: 0, twist: 0 }, 'soft', { twist: 0.07 }),
    b(0.02, 0.24, { ...inhale, ...gather }, 'soft', undefined),
    b(0.3, 0.16, pose, 'pop', lag),
    b(0.34, 0.2, { cheek: 0.6, wide: 0.25 }, 'soft'),
  ];
  // ---- the accent, then the breath out (the hip and the curve stay, softer)
  const out = (a: number, more: Pose = {}): Beat<Ch> => b(0.66, 0.32, plus({ tall: 0.996, press: 0, ...more }, hip(a)), 'soft');
  // (his fist comes up the outside and stops beside his shoulder: firm, no swing across the chest; the shoulder drops with it)
  if (who === 'man') beats.push(b(0.28, 0.15, { ...armTo(S, n, yes[0], yes[1], { w: 0 }) }, 'soft', { [`a${n}`]: 0, [`b${n}`]: 0.02 } as Partial<Record<Ch, number>>), b(0.44, 0.08, { [`s${n}`]: 2 } as Pose, 'snap'), b(0.5, 0.2, { hp: 9 }, 'soft'), b(0.72, 0.26, { hp: -1 }, 'soft'), out(0.8, { hp: -1 }));
  if (who === 'woman') beats.push(b(0.48, 0.24, { hp: 11, bend2: 4 * fc }, 'soft'), out(1, { hp: 3, bend2: 3.4 * dir, ...armTo(S, f, 18, 44, { w: -20 }) }));
  if (who === 'boy') beats.push(b(0.46, 0.1, { py: 4 * k, press: 0.04, tall: 1, ...feet(R, S, 0, 0, 0, 0, 0, 0), hp: 4 }, 'snap'), b(0.56, 0.12, { py: -5 * k, press: 0, hp: -2 }, 'pop'), b(0.68, 0.14, { py: 0, hp: 0 }, 'soft'), out(0.6, { ...armTo(S, n, 108, 126, { s: -4 }), ...armTo(S, f, 104, 122, { s: -4 }) }));
  if (who === 'girl') {
    // (two claps up by her cheek: the palms really meet, part a little, meet again)
    const shut = clap(18, 2), part = clap(30, 1, 10);
    // (both hands on one clock: with the far forearm a beat late the palms passed each other and never met)
    const one = { a0: 0.015, a1: 0.015, b0: 0.02, b1: 0.02, w0: 0.03, w1: 0.03 } as Partial<Record<Ch, number>>;
    beats.push(b(0.42, 0.06, part, 'soft', one), b(0.48, 0.05, shut, 'pop', one), b(0.56, 0.06, part, 'soft', one), b(0.62, 0.07, shut, 'soft', one), out(-0.8, { hr: 7 * o }));
  }
  const shape: HandShape = { man: 'fist', woman: 'flat', boy: 'open', girl: 'flat' }[who] as HandShape;
  const end = { man: F(0, 'thanks'), woman: F(0, 'thanks'), boy: F(0, 'laugh'), girl: F(0, 'wink') }[who];
  const held = F(0, 'happy', { gaze: [0, -0.3] });
  const both = (near: [number, HandShape][], far: [number, HandShape][]): Moment['hands'] => (n === 0 ? [near, far] : [far, near]);
  return {
    len: 1, start: { hy: 22 * hs, twist: 14 * hs }, beats, faces: [F(1, 'happy'), held, end], mood: [[0, 0], [0.1, 1], [who === 'girl' ? 0.66 : 0.32, 2]],
    hands: {
      man: both([[0, 'loose'], [0.2, 'half'], [0.32, 'fist']], [[0, 'loose']]),
      woman: both([[0, 'loose'], [0.3, 'flat']], [[0, 'loose'], [0.3, 'open']]),
      boy: both([[0, 'loose'], [0.04, 'fist'], [0.3, 'open']], [[0, 'loose'], [0.04, 'fist'], [0.3, 'open']]),
      girl: both([[0, 'loose'], [0.1, shape]], [[0, 'loose'], [0.12, shape]]),
    }[who],
    // (the forearms that come up to the chest come out from under the hijab while they move, the upper arms stay under it)
    top: who === 'woman' ? [[0, 0], [0.32, 2]] : who === 'girl' ? [[0, 0], [0.17, 2]] : [[0, 0]], farTop: who === 'girl' ? [[0, 0], [0.17, 2], [0.7, 3]] : undefined,
    ground: [[0, 1]], ticks: [0.3],
  };
}

/** A smooth way through values at times (monotone: it never overshoots between two keys, so a lantern never dips). */
function track(keys: [number, number][]): (t: number) => number {
  const n = keys.length, d = keys.slice(1).map(([t, v], i) => (v - keys[i][1]) / (t - keys[i][0])), m = keys.map((_, i) => (i === 0 ? d[0] : i === n - 1 ? d[n - 2] : d[i - 1] * d[i] <= 0 ? 0 : (d[i - 1] + d[i]) / 2));
  for (let i = 0; i < n - 1; i++) { if (!d[i]) { m[i] = m[i + 1] = 0; continue; } const a = m[i] / d[i], c = m[i + 1] / d[i], h = Math.hypot(a, c); if (h > 3) { m[i] = (3 * a * d[i]) / h; m[i + 1] = (3 * c * d[i]) / h; } }
  return (t) => {
    if (t <= keys[0][0]) return keys[0][1] + m[0] * (t - keys[0][0]); if (t >= keys[n - 1][0]) return keys[n - 1][1] + m[n - 1] * (t - keys[n - 1][0]);
    let i = 0; while (t > keys[i + 1][0]) i++;
    const [t0, v0] = keys[i], [t1, v1] = keys[i + 1], h = t1 - t0, u = (t - t0) / h, u2 = u * u, u3 = u2 * u;
    return (2 * u3 - 3 * u2 + 1) * v0 + (u3 - 2 * u2 + u) * h * m[i] + (3 * u2 - 2 * u3) * v1 + (u3 - u2) * h * m[i + 1];
  };
}
/** A lantern popping into being: 0 to 1 with one soft overshoot. */
const popIn = (u: number) => { if (u <= 0) return 0; if (u >= 1) return 1; const c = 1.7; return 1 + (c + 1) * (u - 1) ** 3 + c * (u - 1) ** 2; };

/** Flawless v4 (1.6 s): as v3, now stepped into, every face open to the light and to you. In the gather the foot on the light's
 *  side comes off the floor and with the cheer it lands a step out, the hips travelling over onto it (a tenth of their height);
 *  in the settle the other foot comes in beside it. The laugh keeps the eyes open (never shut beside the light). The man cheers
 *  and settles looking at you (no nod, no long look after it); the woman's arms open at her shoulders' height, a "ta-da" to
 *  you; the boy's jump carries him across, his squash and stretch kept small; the girl steps onto her toes to touch it. They
 *  look at the light only while it rises past them. The lantern stands a step further out, so they step towards it. (v3 below
 *  as flawlessV3.) */
function flawless(R: DayRig): Moment {
  const S = sides(R), n = S.near, f = S.far, who = R.who, k = R.k, o = S.out[n], fc = S.face;
  const [na, nb] = restArm(R, S, n), [fa, fb] = restArm(R, S, f);
  const hip = (a: number) => onHip(R, S, -o, a), plus = (p: Pose, q: Pose): Pose => { const r: Pose = { ...p }; for (const c in q) r[c as Ch] = (r[c as Ch] ?? 0) + (q[c as Ch] as number); return r; };
  const arms = (a: number, bb: number, a2 = a, b2 = bb, o2: { w?: number; s?: number } = {}): Pose => ({ ...armTo(S, n, a, bb, o2), ...armTo(S, f, a2, b2, o2) });
  const both = (near: [number, HandShape][], far: [number, HandShape][]): Moment['hands'] => (n === 0 ? [near, far] : [far, near]);
  const toes = (y: number, t0 = 26): Pose => feet(R, S, y, y, 0, 0, t0, t0);
  // ---- the step towards the light: the foot on its side comes off the floor in the gather and lands a step out with the cheer,
  // the hips travelling over onto it (a tenth of their height); in the settle the other foot comes in beside it
  const side = -o, sF = ((R.rest.ankle[0][0] - R.rest.ankle[1][0]) * side > 0 ? 0 : 1) as 0 | 1, oF = (1 - sF) as 0 | 1;
  const HB = { man: 25, woman: 24, boy: 24, girl: 25 }[who] * k, ST = { man: 28, woman: 24, boy: 18, girl: 24 }[who] * k;
  const adult = who === 'man' || who === 'woman', GO = who === 'woman' ? 0.5 : adult ? 0.7 : 1;
  const ft = (i: 0 | 1, x: number, up: number, toe: number): Pose => ({ [`x${i}`]: x, [`y${i}`]: -up * k, [`toe${i}`]: toe } as Pose);
  // (the laugh with the eyes open, and the faces change without a blink while the light is still near: never shut beside it)
  const LAUGH = F(0, 'happy', { snap: true, act: { mouth: 'laugh' } });
  const beats: Beat<Ch>[] = [
    // (the notice: the eyes go down to the first light at their feet, the head follows, a small lean towards it)
    b(0, 0.12, { hp: 8, hr: 4 * o, bend: 1.5 * o, ...arms(na + 4, nb + 8, fa + 2, fb + 4) }, 'soft'),
    // (following it up: the head rises, the body with it onto the toes, the arms lifting open)
    b(0.13, 0.24, { hp: -12, hr: -3 * o, bend: 0, tall: 1.03, py: -2 * k, ...toes(3), ...arms(na + 26, nb + 40, fa + 22, fb + 34) }, 'soft', { hp: 0.02 }),
    // (the gather: a quick dip, arms drawn in; the boy's is deeper, he is about to jump)
    b(0.37, 0.07, { py: (who === 'boy' ? 9 : who === 'woman' ? 8 : 6) * k, press: who === 'boy' ? 0.04 : 0.03, tall: 1, ...toes(0, 0), ...(who === 'boy' ? {} : { ...ft(sF, side * ST * 0.3, 7, 16), px: side * HB * (adult ? -0.25 : 0.15) }), hp: -4, ...arms(na + 6, nb + 10, fa + 6, fb + 10) }, 'soft'),
  ];
  // (in the settle the trailing foot comes in beside the stepping one, a little lift on the way; the hips end between the two)
  // (the grown-ups wind up first: their weight goes back as the front foot lifts, then they step through, so they travel
  //  the whole step and still end near the middle, arms and all inside the box)
  const close = (at: number): Beat<Ch>[] => [b(at, 0.1, { ...ft(oF, side * ST * 0.25, 6, 14) }, 'soft'), b(at + 0.1, 0.14, { ...ft(oF, side * ST * (adult ? 0.3 : 0.55), 0, 0) }, 'soft')];
  const still = (a: number) => side * HB * (adult ? 0.4 : 0.85) + 11 * side * a * k;
  let hands: Moment['hands'], faces: DayFace[], mood: [number, number][], top: [number, 0 | 1 | 2 | 3][] = [[0, 0]], farTop: [number, 0 | 1 | 2 | 3][] | undefined, flight: Moment['flight'];
  const open: [number, HandShape][] = [[0, 'loose'], [0.16, 'open']];
  // (the eyes lead: down to it at their feet, along with it as it rises, up as it passes the face)
  // (wonder with the eyes wide and the lips just parted: no round 'o' near a light, and no blink while they watch it rise)
  const sd = -o, W = (gaze: [number, number]) => F(0, 'excited', { gaze, snap: true, act: { mouth: 'part' } });
  const lead = [F(0, 'happy'), W([0.9 * sd, 0.8]), W([1 * sd, 0.05]), W([0.75 * sd, -0.9])], leadAt: [number, number][] = [[0, 0], [0.02, 1], [0.24, 2], [0.38, 3]];
  // (the big lantern: its glass's height at each moment, from its seat on the ground past their face; and how far out beside them)
  const G = R.rest.ground, cx = R.rest.pelvis[0], U = 1.43 * 1.25 * k, gy = 33 * U, Gs = G - 23 * U, fy = R.rests.head[1] - 60 * k;
  let starX = 100, starY: [number, number][] = [[0, Gs], [0.15, Gs - 15 * k], [0.32, fy + 70 * k], [0.47, fy], [0.62, fy - 36 * k], [0.8, fy - 58 * k], [1.0, fy - 72 * k], [1.35, fy - 82 * k]], touch = -1, goFrom = 0.7;
  if (who === 'man') {
    beats.push(
      b(0.44, 0.13, { ...arms(150, 166, 146, 162, { s: -8 }), py: -4 * k, press: -0.02, tall: 1.028, hp: -4, ...toes(4), ...ft(sF, side * ST, 0, 0), px: side * HB * GO }, 'pop', { [`a${f}`]: 0.03, [`b${f}`]: 0.05 } as Partial<Record<Ch, number>>),
      b(0.62, 0.2, { ...arms(142, 156, 138, 152, { s: -6 }), py: -2 * k, press: 0 }, 'soft'),
      // (he settles looking at you: no nod and no long look after the light)
      b(0.94, 0.28, { ...plus({ py: 0, tall: 1.005, hp: -2, ...toes(0, 0) }, hip(0.6)), ...ft(sF, side * ST, 0, 0), px: still(0.6) }, 'soft'),
      // (his fists come down with the elbows tucked in, a little "yes!", then open at his sides: swung down straight from
      //  up high they would sweep out past the box)
      b(0.88, 0.16, { ...arms(na + 4, 150, fa + 4, 146) }, 'soft'), b(1.02, 0.2, { ...arms(na + 6, nb + 10, fa + 4, fb + 6) }, 'soft'),
      ...close(0.9),
    );
    hands = both([[0, 'loose'], [0.16, 'open'], [0.4, 'fist'], [1.0, 'loose']], [[0, 'loose'], [0.16, 'open'], [0.42, 'fist'], [1.0, 'loose']]);
    faces = [...lead, LAUGH, F(0, 'happy', { smile: true, snap: true })]; mood = [...leadAt, [0.45, 4], [1.08, 5]];
    starX = 104;
  } else if (who === 'woman') {
    beats.push(
      // (a "ta-da" to you: both arms open at her shoulders' height, palms out, as she steps over; her eyes on you, not on the light)
      // (in the gather her near forearm is already drawn up, so the arm then rises bent and its hand never sweeps out past the box)
      b(0.37, 0.07, { ...armTo(S, n, na + 12, 112) }, 'soft'),
      b(0.44, 0.15, { ...arms(54, 204, 66, 126, { w: -22 }), py: -3 * k, tall: 1.03, hp: -4, roll: -3 * o, bend: -3 * fc, ...toes(3), ...ft(sF, side * ST, 0, 0), px: side * HB * GO }, 'pop', { [`a${f}`]: 0.03, [`b${f}`]: 0.05, [`a${n}`]: 0.07, [`b${n}`]: 0 } as Partial<Record<Ch, number>>),
      b(0.66, 0.24, { ...arms(60, 184, 62, 118, { w: -16 }), hp: -5 }, 'soft'),
      b(0.98, 0.32, { ...plus({ ...armTo(S, f, fa + 4, fb + 6), py: 0, tall: 1, hp: -4, roll: 0, bend: 0, ...toes(0, 0) }, hip(-0.6)), ...ft(sF, side * ST, 0, 0), px: still(-0.6) }, 'soft'),
      // (the raised hand comes down by her shoulder first, then to her side: swung straight down it would sweep out past the box)
      b(0.98, 0.18, { ...armTo(S, n, na + 2, 150) }, 'soft'), b(1.14, 0.26, { ...armTo(S, n, na - 2, nb - 10) }, 'soft'),
      ...close(0.92),
      b(1.36, 0.22, { hp: 2, hr: 6 * o }, 'soft'),
    );
    hands = [open, open];
    // (eyes open at the peak, looking up at the light in wonder: the man keeps his laugh, so the two are not the same)
    faces = [...lead, F(0, 'excited', { snap: true }), F(0, 'happy', { smile: true, snap: true })]; mood = [...leadAt, [0.44, 4], [1.04, 5]];
    top = [[0, 0], [0.3, 2], [1.4, 0]]; farTop = [[0, 0], [0.3, 2], [1.4, 0]];
    starX = 100;
  } else if (who === 'boy') {
    // (he jumps for it: off both feet at 0.44, one hand stretched up, the lantern rising just out of reach; lands and laughs, his open hand still up after it)
    // (and it carries him over towards it, a tenth of his height: the hips travel across while he flies, feet together)
    const J = jump(0, 40 * k, 0, 0, 0), T0 = 0.44, still0: Flight = { x: 0, y: 0, spin: 0, press: 0 };
    flight = (t) => { if (t < T0 || t > T0 + J.len) return still0; const q = J.flight(t - T0); return { ...q, press: q.press * 0.4 }; };
    const land = T0 + J.len, over = (x: number): Pose => ({ px: x, x0: x, x1: x } as Pose);
    beats.push(
      b(0.43, 0.08, { ...armTo(S, n, 132, 142, { s: -12, w: -8 }), ...armTo(S, f, fa + 30, fb + 18), py: -2 * k, press: -0.01, tall: 1.02, hp: -16, roll: 7 * -o, hr: 4 * -o, ...feet(R, S, 16, 24, 2, -6, 48, 56) }, 'pop', { [`a${f}`]: 0.03 } as Partial<Record<Ch, number>>),
      b(0.45, J.len - 0.02, over(side * HB), 'soft'),
      b(land - 0.03, 0.05, { py: 7 * k, press: 0.035, tall: 1, hp: -6, roll: 0, hr: 0, ...armTo(S, n, 150, 160, { s: -6 }), ...armTo(S, f, fa + 30, fb + 40), ...feet(R, S, 0, 0, 0, 0, 0, 0), ...over(side * HB) }, 'snap'),
      b(land + 0.1, 0.16, { py: 0, press: 0, tall: 1.01, hp: -12, bend: -3 * fc, ...armTo(S, n, 136, 146, { s: -4 }), ...armTo(S, f, fa + 10, fb + 14) }, 'soft'),
      // (then the laugh, a little step back under himself as he points after it)
      b(1.12, 0.3, { ...plus({ ...arms(na + 8, nb + 14, fa + 6, fb + 10), hp: -6, bend: 0 }, hip(0.6)), px: still(0.6) }, 'soft'),
      b(1.0, 0.1, { ...ft(oF, side * HB * 0.7, 5, 12) }, 'soft'), b(1.1, 0.14, { ...ft(oF, side * HB * 0.75, 0, 0) }, 'soft'),
    );
    hands = both([[0, 'loose'], [0.16, 'open'], [1.14, 'loose']], [[0, 'loose'], [0.16, 'open'], [1.14, 'loose']]);
    faces = [...lead, F(0, 'excited', { gaze: [0.8 * sd, -0.95], snap: true }), LAUGH, F(0, 'happy', { smile: true, snap: true })]; mood = [...leadAt, [0.42, 4], [0.82, 5], [1.24, 6]];
    // (its bead just beyond his fingertips at the top of the jump, on the line of his arm, and rising on as he comes down)
    starX = 96; starY = [[0, Gs], [0.15, Gs - 15 * k], [0.35, 24], [0.5, -38], [0.62, -77], [0.8, -96], [1.0, -106], [1.35, -112]]; goFrom = 0.66;
  } else {
    beats.push(
      b(0.44, 0.15, { ...plus({ ...armTo(S, n, 118, 132, { s: -10, w: -10 }), ...armTo(S, f, fa + 62, fb + 78, { w: -20 }), py: -6 * k, tall: 1.04, hp: -14 }, hip(0.5)), ...ft(sF, side * ST, 4, 40), ...ft(oF, side * ST * 0.2 - 12 * S.face * k, 18, 60), px: side * HB }, 'pop', { [`a${f}`]: 0.04 } as Partial<Record<Ch, number>>),
      b(0.66, 0.22, { ...armTo(S, n, 114, 126, { s: -8 }), ...armTo(S, f, fa + 56, fb + 70) }, 'soft'),
      b(0.98, 0.32, { ...plus({ ...arms(na + 4, nb + 8, fa + 4, fb + 6), py: 0, tall: 1, hp: -4, ...toes(0, 0) }, hip(-0.7)), ...ft(sF, side * ST, 0, 0), px: still(-0.7) }, 'soft'),
      ...close(0.86),
    );
    hands = both([[0, 'loose'], [0.16, 'open'], [1.04, 'loose']], [[0, 'loose'], [0.16, 'open'], [1.04, 'loose']]);
    // (a quick wink at you, then both eyes open again: held, it read as stuck)
    faces = [...lead, F(0, 'excited', { gaze: [0.95 * sd, -0.45], snap: true }), LAUGH, F(0, 'wink'), F(0, 'happy', { smile: true })]; mood = [...leadAt, [0.46, 4], [0.7, 5], [1.12, 6], [1.34, 7]];
    top = [[0, 0], [0.3, 2], [1.4, 0]]; farTop = [[0, 0], [0.3, 2], [1.4, 0]];
    // (her fingertips meet its finial as they stretch up: it flares, swings away and floats up a little faster)
    touch = 0.6; starX = 91;
    starY = [[0, Gs], [0.15, Gs - 15 * k], [0.36, 80], [0.6, 18], [0.8, -22], [1.0, -40], [1.35, -52]];
  }
  // ---- the lanterns: the big one beside them (behind the body, so a hand that reaches it is in front), three small far ones
  const smooth = (x: number) => { const c = Math.min(1, Math.max(0, x)); return c * c * (3 - 2 * c); }, big = track(starY), wave = (t: number, ph: number) => Math.sin(2 * Math.PI * 0.9 * t + ph);
  const lamps: Moment['lamps'] = [{
    size: 1.25, front: 0, reach: 165, glowR: 0.8,
    at: (t) => {
      const u = touch < 0 ? -1 : t - touch, hit = u > 0 ? Math.exp(-u * 3.2) : 0;
      const turn = 3 * wave(t, 0.6) - (u > 0 ? 22 * side * hit * Math.sin(2 * Math.PI * 1.7 * u) : 0), lift = u > 0 ? -20 * k * (1 - Math.exp(-u / 0.16)) : 0;
      const flare = u > 0 ? (u < 0.06 ? u / 0.06 : Math.exp(-(u - 0.06) / 0.2)) * 1.05 : 0;
      // (its light swells as it passes their face; then it drifts on up and away, getting smaller as it goes into the
      // distance, and fades out well before the top of the moment's box: nothing of it ever rises a head above the head)
      const go = smooth((t - goFrom) / (1.3 - goFrom)), fade = 1 - smooth((t - 0.95) / 0.37);
      const glow = (Math.min(1, t / 0.2) * (0.85 + 0.35 * Math.exp(-(((t - 0.62) / 0.2) ** 2))) + (u > 0 ? 0.55 * Math.exp(-u / 0.35) : 0)) * (1 - 0.5 * go) * fade;
      // (it grows out of its own light, so the ring is placed above the glass by its size as it comes)
      const grow = popIn(t / 0.2) * (1 - 0.85 * go);
      // (for the girl it drifts over with her step, so her touch still lands; the grown-ups' stays put, its glow whole inside the box)
      return { x: cx + side * starX * (who === 'boy' || who === 'girl' ? 1 : k) + (who === 'girl' ? side * HB * smooth((t - 0.36) / 0.2) : 0) + 3 * k * wave(t, 2.1), y: big(t) - gy * grow + lift, turn, grow, glow, flare, fade };
    },
  }];
  // (far ones: smaller, paler, slower, starting higher up as if further back; well out to the sides, never behind the head,
  //  and each far enough in that its whole glow fades out inside the box)
  for (const [dx, at0, size, speed] of [[-118, 0.06, 0.62, 150], [128, 0.24, 0.52, 128], [-132, 0.44, 0.46, 110]] as const) {
    const u0 = 1.43 * size * k;
    lamps.push({ size, front: 0, far: true, reach: 60, at: (t) => {
      // (and at the end they go on up into the dark, getting smaller and dimmer, so the moment closes on an empty sky)
      const u = Math.max(0, t - at0), e = Math.min(1, Math.max(0, (t - 1.22) / 0.38)), end = 1 - e * e * (3 - 2 * e), grow = popIn(u / 0.2) * (0.25 + 0.75 * end);
      return { x: cx + side * dx * k + 2.5 * k * wave(t, dx), y: G - 30 * k - 25 * u0 - 33 * u0 * grow - speed * k * u - 60 * k * e * e, turn: 4 * wave(t * 0.8, dx * 0.1), grow: e >= 1 ? 0.001 : grow, glow: 0.6 * Math.min(1, u / 0.2) * end, flare: 0, fade: end };
    } });
  }
  // (the robe lies on the legs for the step and the jump: the hem trails less, so the shoes stay in sight)
  return { len: 1.6, beats, faces, mood, hands, top, farTop, ground: [[0, 1]], ticks: [0.44], lamps, flight, hem: who === 'boy' ? 0.12 : 0.4, drape: who === 'boy' ? 0.2 : 0.4, firm: who === 'woman' ? 2.2 : who === 'girl' ? 1.8 : 1 };
}

/** A lesson with no mistake (1.6 s): rarer than lesson complete and its own idea. Lanterns rise round them out of the ground:
 *  one large one close beside them, the star of it, and three small far ones behind for depth. Their eyes catch the big one at
 *  their feet, follow it up, the body rising with it onto the toes; a quick gather, then the one cheer as it passes their face,
 *  its warm light on their face, cloth and hands (param `glow{i}`, laid by the player: ../lanternArt `lightAt`); then they
 *  watch it go and look back at you. The lanterns are pieces of the rig (bones `lamp{i}`, `halo{i}`, `bloom{i}`), never in
 *  front of the face, never behind the head like a halo; nothing is held. Each their own:
 *  - the man: both fists up, chest up, a laugh; then one slow nod, his eyes on it;
 *  - the woman: her arms open wide and up to the light, her eyes open in wonder looking up at it; then her hands come to rest;
 *  - the boy: jumps for it, both feet off the ground, one hand stretched up, and just misses; lands, laughs and points at it;
 *  - the girl: up on her toes, one foot kicked back, she touches it as it passes: it flares, swings and floats up a little. */
function flawlessV3(R: DayRig): Moment {
  const S = sides(R), n = S.near, f = S.far, who = R.who, k = R.k, o = S.out[n], fc = S.face;
  const [na, nb] = restArm(R, S, n), [fa, fb] = restArm(R, S, f);
  const hip = (a: number) => onHip(R, S, -o, a), plus = (p: Pose, q: Pose): Pose => { const r: Pose = { ...p }; for (const c in q) r[c as Ch] = (r[c as Ch] ?? 0) + (q[c as Ch] as number); return r; };
  const arms = (a: number, bb: number, a2 = a, b2 = bb, o2: { w?: number; s?: number } = {}): Pose => ({ ...armTo(S, n, a, bb, o2), ...armTo(S, f, a2, b2, o2) });
  const both = (near: [number, HandShape][], far: [number, HandShape][]): Moment['hands'] => (n === 0 ? [near, far] : [far, near]);
  const toes = (y: number, t0 = 26): Pose => feet(R, S, y, y, 0, 0, t0, t0);
  const beats: Beat<Ch>[] = [
    // (the notice: the eyes go down to the first light at their feet, the head follows, a small lean towards it)
    b(0, 0.12, { hp: 8, hr: 4 * o, bend: 1.5 * o, ...arms(na + 4, nb + 8, fa + 2, fb + 4) }, 'soft'),
    // (following it up: the head rises, the body with it onto the toes, the arms lifting open)
    b(0.13, 0.24, { hp: -12, hr: -3 * o, bend: 0, tall: 1.03, py: -2 * k, ...toes(3), ...arms(na + 26, nb + 40, fa + 22, fb + 34) }, 'soft', { hp: 0.02 }),
    // (the gather: a quick dip, arms drawn in; the boy's is deeper, he is about to jump)
    b(0.37, 0.07, { py: (who === 'boy' ? 11 : 6) * k, press: who === 'boy' ? 0.07 : 0.04, tall: 1, ...toes(0, 0), hp: -4, ...arms(na + 6, nb + 10, fa + 6, fb + 10) }, 'soft'),
  ];
  let hands: Moment['hands'], faces: DayFace[], mood: [number, number][], top: [number, 0 | 1 | 2 | 3][] = [[0, 0]], farTop: [number, 0 | 1 | 2 | 3][] | undefined, flight: Moment['flight'];
  const open: [number, HandShape][] = [[0, 'loose'], [0.16, 'open']];
  // (the eyes lead: down to it at their feet, along with it as it rises, up as it passes the face)
  const sd = -o, lead = [F(0, 'happy'), F(0, 'wow', { gaze: [0.9 * sd, 0.8] }), F(0, 'wow', { gaze: [1 * sd, 0.05] }), F(0, 'wow', { gaze: [0.75 * sd, -0.9] })], leadAt: [number, number][] = [[0, 0], [0.02, 1], [0.24, 2], [0.38, 3]];
  // (the big lantern: its glass's height at each moment, from its seat on the ground past their face; and how far out beside them)
  const G = R.rest.ground, cx = R.rest.pelvis[0], side = -o, U = 1.43 * 1.25 * k, gy = 33 * U, Gs = G - 23 * U, fy = R.rests.head[1] - 60 * k;
  let starX = 100, starY: [number, number][] = [[0, Gs], [0.15, Gs - 15 * k], [0.32, fy + 70 * k], [0.47, fy], [0.62, fy - 36 * k], [0.8, fy - 58 * k], [1.0, fy - 72 * k], [1.35, fy - 82 * k]], touch = -1, goFrom = 0.7;
  if (who === 'man') {
    beats.push(
      b(0.44, 0.13, { ...arms(150, 166, 146, 162, { s: -8 }), py: -4 * k, press: -0.02, tall: 1.045, hp: -10, ...toes(4) }, 'pop', { [`a${f}`]: 0.03, [`b${f}`]: 0.05 } as Partial<Record<Ch, number>>),
      b(0.62, 0.2, { ...arms(142, 156, 138, 152, { s: -6 }), py: -2 * k, press: 0 }, 'soft'),
      b(0.96, 0.32, plus({ ...arms(na + 6, nb + 10, fa + 4, fb + 6), py: 0, tall: 1.005, hp: -6, ...toes(0, 0) }, hip(0.6)), 'soft'),
      b(1.22, 0.2, { hp: 4 }, 'soft'), b(1.42, 0.18, { hp: -1 }, 'soft'),
    );
    hands = both([[0, 'loose'], [0.16, 'open'], [0.4, 'fist'], [1.0, 'loose']], [[0, 'loose'], [0.16, 'open'], [0.42, 'fist'], [1.0, 'loose']]);
    faces = [...lead, F(0, 'laugh'), F(0, 'happy', { gaze: [0.65 * sd, -0.85], smile: true }), F(0, 'happy', { smile: true })]; mood = [...leadAt, [0.45, 4], [1.0, 5], [1.4, 6]];
    starX = 125;
  } else if (who === 'woman') {
    beats.push(
      b(0.44, 0.15, plus({ ...arms(118, 138, 112, 132, { w: -20 }), py: -3 * k, tall: 1.04, hp: -16, roll: -3 * o, bend: -4 * fc, ...toes(3) }, hip(-0.5)), 'pop', { [`a${f}`]: 0.03, [`b${f}`]: 0.05 } as Partial<Record<Ch, number>>),
      b(0.66, 0.24, { ...arms(110, 128, 104, 122, { w: -14 }), hp: -18 }, 'soft'),
      b(0.98, 0.32, plus({ ...arms(na + 4, nb + 8, fa + 4, fb + 6), py: 0, tall: 1, hp: -6, roll: 0, bend: 0, ...toes(0, 0) }, hip(0.8)), 'soft'),
      b(1.36, 0.22, { hp: 2, hr: 6 * o }, 'soft'),
    );
    hands = [open, open];
    // (eyes open at the peak, looking up at the light in wonder: the man keeps his laugh, so the two are not the same)
    faces = [...lead, F(0, 'excited', { gaze: [0.6 * sd, -0.95] }), F(0, 'happy', { gaze: [0.6 * sd, -0.85], smile: true }), F(0, 'happy', { smile: true })]; mood = [...leadAt, [0.46, 4], [1.02, 5], [1.4, 6]];
    top = [[0, 0], [0.3, 1], [1.08, 0]]; farTop = [[0, 0], [0.3, 1], [1.08, 0]];
    starX = 122;
  } else if (who === 'boy') {
    // (he jumps for it: off both feet at 0.44, one hand stretched up, the lantern rising just out of reach; lands and laughs, his open hand still up after it)
    const J = jump(0, 40 * k, 0, 0, 0), T0 = 0.44, still: Flight = { x: 0, y: 0, spin: 0, press: 0 };
    flight = (t) => (t < T0 || t > T0 + J.len ? still : J.flight(t - T0));
    const land = T0 + J.len;
    beats.push(
      b(0.43, 0.08, { ...armTo(S, n, 132, 142, { s: -12, w: -8 }), ...armTo(S, f, fa + 30, fb + 18), py: -2 * k, press: -0.03, tall: 1.05, hp: -16, roll: 7 * -o, hr: 4 * -o, ...feet(R, S, 16, 24, 2, -6, 48, 56) }, 'pop', { [`a${f}`]: 0.03 } as Partial<Record<Ch, number>>),
      b(land - 0.03, 0.05, { py: 9 * k, press: 0.07, tall: 0.98, hp: -6, roll: 0, hr: 0, ...armTo(S, n, 150, 160, { s: -6 }), ...armTo(S, f, fa + 30, fb + 40), ...feet(R, S, 0, 0, 0, 0, 0, 0) }, 'snap'),
      b(land + 0.1, 0.16, { py: 0, press: 0, tall: 1.01, hp: -12, bend: -3 * fc, ...armTo(S, n, 136, 146, { s: -4 }), ...armTo(S, f, fa + 10, fb + 14) }, 'soft'),
      b(1.12, 0.3, plus({ ...arms(na + 8, nb + 14, fa + 6, fb + 10), hp: -6, bend: 0 }, hip(0.6)), 'soft'),
    );
    hands = both([[0, 'loose'], [0.16, 'open'], [1.14, 'loose']], [[0, 'loose'], [0.16, 'open'], [1.14, 'loose']]);
    faces = [...lead, F(0, 'excited', { gaze: [0.8 * sd, -0.95] }), F(0, 'laugh'), F(0, 'happy', { smile: true })]; mood = [...leadAt, [0.42, 4], [0.82, 5], [1.24, 6]];
    // (its bead just beyond his fingertips at the top of the jump, on the line of his arm, and rising on as he comes down)
    starX = 96; starY = [[0, Gs], [0.15, Gs - 15 * k], [0.35, 24], [0.5, -38], [0.62, -77], [0.8, -96], [1.0, -106], [1.35, -112]]; goFrom = 0.66;
  } else {
    beats.push(
      b(0.44, 0.15, plus({ ...armTo(S, n, 118, 132, { s: -10, w: -10 }), ...armTo(S, f, fa + 62, fb + 78, { w: -20 }), py: -6 * k, tall: 1.05, hp: -14, ...feet(R, S, 4, 18, 0, -12, 40, 60) }, hip(0.5)), 'pop', { [`a${f}`]: 0.04 } as Partial<Record<Ch, number>>),
      b(0.66, 0.22, { ...armTo(S, n, 114, 126, { s: -8 }), ...armTo(S, f, fa + 56, fb + 70) }, 'soft'),
      b(0.98, 0.32, plus({ ...arms(na + 4, nb + 8, fa + 4, fb + 6), py: 0, tall: 1, hp: -4, ...toes(0, 0) }, hip(-0.7)), 'soft'),
    );
    hands = both([[0, 'loose'], [0.16, 'open'], [1.04, 'loose']], [[0, 'loose'], [0.16, 'open'], [1.04, 'loose']]);
    // (a quick wink at you, then both eyes open again: held, it read as stuck)
    faces = [...lead, F(0, 'excited', { gaze: [0.95 * sd, -0.45] }), F(0, 'laugh'), F(0, 'wink'), F(0, 'happy', { smile: true })]; mood = [...leadAt, [0.46, 4], [0.7, 5], [1.12, 6], [1.34, 7]];
    top = [[0, 0], [0.3, 1], [1.08, 0]];
    // (her fingertips meet its finial as they stretch up: it flares, swings away and floats up a little faster)
    touch = 0.6; starX = 91;
    starY = [[0, Gs], [0.15, Gs - 15 * k], [0.36, 80], [0.6, 18], [0.8, -22], [1.0, -40], [1.35, -52]];
  }
  // ---- the lanterns: the big one beside them (behind the body, so a hand that reaches it is in front), three small far ones
  const smooth = (x: number) => { const c = Math.min(1, Math.max(0, x)); return c * c * (3 - 2 * c); }, big = track(starY), wave = (t: number, ph: number) => Math.sin(2 * Math.PI * 0.9 * t + ph);
  const lamps: Moment['lamps'] = [{
    size: 1.25, front: 0, reach: 165,
    at: (t) => {
      const u = touch < 0 ? -1 : t - touch, hit = u > 0 ? Math.exp(-u * 3.2) : 0;
      const turn = 3 * wave(t, 0.6) - (u > 0 ? 22 * side * hit * Math.sin(2 * Math.PI * 1.7 * u) : 0), lift = u > 0 ? -20 * k * (1 - Math.exp(-u / 0.16)) : 0;
      const flare = u > 0 ? (u < 0.06 ? u / 0.06 : Math.exp(-(u - 0.06) / 0.2)) * 1.05 : 0;
      // (its light swells as it passes their face; then it drifts on up and away, getting smaller as it goes into the
      // distance, and fades out well before the top of the moment's box: nothing of it ever rises a head above the head)
      const go = smooth((t - goFrom) / (1.3 - goFrom)), fade = 1 - smooth((t - 0.95) / 0.37);
      const glow = (Math.min(1, t / 0.2) * (0.85 + 0.35 * Math.exp(-(((t - 0.62) / 0.2) ** 2))) + (u > 0 ? 0.55 * Math.exp(-u / 0.35) : 0)) * (1 - 0.5 * go) * fade;
      // (it grows out of its own light, so the ring is placed above the glass by its size as it comes)
      const grow = popIn(t / 0.2) * (1 - 0.85 * go);
      return { x: cx + side * starX * (who === 'boy' || who === 'girl' ? 1 : k) + 3 * k * wave(t, 2.1), y: big(t) - gy * grow + lift, turn, grow, glow, flare, fade };
    },
  }];
  // (far ones: smaller, paler, slower, starting higher up as if further back; well out to the sides, never behind the head)
  for (const [dx, at0, size, speed] of [[-118, 0.06, 0.62, 150], [142, 0.24, 0.52, 128], [-150, 0.44, 0.46, 110]] as const) {
    const u0 = 1.43 * size * k;
    lamps.push({ size, front: 0, far: true, reach: 60, at: (t) => {
      // (and at the end they go on up into the dark, getting smaller and dimmer, so the moment closes on an empty sky)
      const u = Math.max(0, t - at0), e = Math.min(1, Math.max(0, (t - 1.22) / 0.38)), end = 1 - e * e * (3 - 2 * e), grow = popIn(u / 0.2) * (0.25 + 0.75 * end);
      return { x: cx + side * dx * k + 2.5 * k * wave(t, dx), y: G - 30 * k - 25 * u0 - 33 * u0 * grow - speed * k * u - 60 * k * e * e, turn: 4 * wave(t * 0.8, dx * 0.1), grow: e >= 1 ? 0.001 : grow, glow: 0.6 * Math.min(1, u / 0.2) * end, flare: 0, fade: end };
    } });
  }
  return { len: 1.6, beats, faces, mood, hands, top, farTop, ground: [[0, 1]], ticks: [0.44], lamps, flight };
}

/** Where a hand must land (picture units, as the rest pose stands) for a moment that holds something: `key` names it, `t` is
 *  when to look (once its beat has settled). */
type Aim = (key: string, t: number, arm: 0 | 1, want: [number, number]) => [number, number];
/** A moment whose hands must land on places (round something they hold). The targets are worked out from the shoulders as
 *  they rest, but a lean, a crouch or a turn moves the shoulders: so it is built, played, and built again with each hand's miss
 *  taken off its target (twice), until the hands land where they were meant to. */
function aimed(R: DayRig, build: (aim: Aim) => Moment, rounds = 2): Moment {
  const fix: Record<string, [number, number]> = {}, hand = [R.bones.indexOf('hand0'), R.bones.indexOf('hand1')];
  for (let r = 0; ; r++) {
    const aims: { key: string; t: number; arm: 0 | 1; want: [number, number] }[] = [];
    const m = build((key, t, arm, want) => { aims.push({ key, t, arm, want }); const d = fix[key] ?? [0, 0]; return [want[0] + d[0], want[1] + d[1]]; });
    if (r === rounds || !aims.length || hand.some((i) => i < 0)) return m;
    const mv = new DayMover(R, m);
    for (const a of [...aims].sort((p, q) => p.t - q.t)) {
      const b = mv.to(a.t).bones[hand[a.arm]], d = fix[a.key] ?? [0, 0];
      fix[a.key] = [d[0] + a.want[0] - b[9], d[1] + a.want[1] - b[10]];
    }
  }
}

/** Streak kept (1.5 s): "phew, I kept it safe", like saving a candle from the wind; never devotion to a fire (no eyes shut
 *  towards it, no hand on the heart, no bow or nod to it, nothing offered). The streak flame comes in small; a palm goes under
 *  it. A gust bends it over and tugs the cloth: they turn a shoulder into the wind and the other hand comes up as a wall
 *  beside it (one hand holds, one shields; never blowing on it, no round mouth over it). Behind the wall it steadies, then
 *  catches and swells up bright, its light on their face, and they look up at you, each their own way:
 *  - the man: it rests on his palm at shoulder height, out to his side, his weight over on that leg, a relaxed wave;
 *  - the woman: her hand still round it, out to her side; she straightens, leans back on one hip, laughs at you;
 *  - the boy: hunched over it, worried; it flares, he leans back, holds it up beside his head, laughs, a fist pump, a bounce;
 *  - the girl: up high on her palm, on her toes, the other arm out for balance, chin up, proud.
 *  The flame is carried by the holding hand (`hold`), so it stays on the palm whatever the body does. */
function kept(R: DayRig): Moment { return aimed(R, (aim) => keptWith(R, aim)); }
/** Streak kept v5b (passed 25 Dec, kept beside v5c: its laugh shut the woman's and boy's eyes beside the flame). */
function keptV5b(R: DayRig): Moment { return aimed(R, (aim) => keptWith(R, aim, true)); }
function keptWith(R: DayRig, aim: Aim, v5b = false): Moment {
  const S = sides(R), n = S.near, f = S.far, who = R.who, k = R.k, o = S.out[n], fc = S.face, kid = who === 'boy' || who === 'girl', fem = who === 'woman' || who === 'girl';
  const [mx] = chestMid(R), chest = R.rest.chest[1];
  // ---- one hand holds it (the palm up under it), the other stands as a wall against the wind, which comes from its side
  const hh = (who === 'man' ? f : n) as 0 | 1, sh = (1 - hh) as 0 | 1;
  // (sx: which way across the picture an arm's own side is; the wind pushes towards the holding hand's side)
  const sx = (i: 0 | 1) => -S.out[i], away = sx(hh);
  const ss = (u: number) => { const v = Math.min(1, Math.max(0, u)); return v * v * (3 - 2 * v); };
  // the gust: in fast, held a moment, gone again (0..1)
  const gust = (t: number) => ss((t - 0.1) / 0.08) * (1 - ss((t - 0.32) / 0.3));
  const shielded = (t: number) => ss((t - 0.25) / 0.11);
  // ---- the flame: where its base is (picture units, as the rest pose stands) and how big it is, through the moment
  const size = kid ? 1.15 : 1.2, U = 1.43 * size * k, fr = 11 * U;
  // (held on the holding hand's side: the wall hand then comes across to it at a comfortable reach, short arms as they are)
  const y0 = { man: chest + 5 * k, woman: chest + 9 * k, boy: chest + 9 * k, girl: chest + 2 * k }[who], X0 = mx + (away * 12 + 2 * fc) * k, Y0 = y0;
  const sh0 = R.rest.arms[hh][0];
  const show = ({
    man: [sh0[0] + away * 19 * k, sh0[1] - 3 * k], // (on his palm at shoulder height, out to his side)
    woman: [mx + away * 52 * k, chest + 12 * k], // (well out to her side, clear of her face, still in her shelter)
    boy: [mx + sx(n) * 64 * k, R.rest.neck[1] + 2 * k], // (up in his near hand, beside his head)
    girl: [sh0[0] + away * 28 * k, sh0[1] - 46 * k], // (held up high on her palm, out beside her head: the arm all the way up)
  } as Record<DayRig['who'], [number, number]>)[who];
  // (it starts lit on the open palm out at the holding side, as in day 7; when the gust comes it is pulled in to the chest)
  const [A0, E0, W0] = R.rest.arms[hh], AL = Math.hypot(E0[0] - A0[0], E0[1] - A0[1]) + Math.hypot(W0[0] - E0[0], W0[1] - E0[1]);
  const sideDeg = { man: 58, woman: 54, boy: 60, girl: 56 }[who], SW: [number, number] = [A0[0] + away * Math.sin(sideDeg * Math.PI / 180) * AL * 0.84, A0[1] + Math.cos(sideDeg * Math.PI / 180) * AL * 0.84];
  const SPHI = 84, sOff: [number, number] = [away * 15 * k * Math.sin(SPHI * Math.PI / 180), -15 * k * Math.cos(SPHI * Math.PI / 180) - 6 * k * Math.sin(SPHI * Math.PI / 180)];
  const SIDE: [number, number] = [SW[0] + sOff[0], SW[1] + sOff[1]];
  const path: [number, number, number][] = [[0, SIDE[0], SIDE[1]], [0.11, SIDE[0], SIDE[1] - 1 * k], [0.19, (SIDE[0] + X0) / 2 + away * 3 * k, Math.min(SIDE[1], Y0) - 3 * k], [0.26, X0 + away * 5 * k, Y0 + 2 * k], [0.44, X0 + away * 2 * k, Y0], [0.64, X0, Y0 - 2 * k], [0.95, ...show], [1.5, ...show]];
  const fxT = track(path.map(([t, x]) => [t, x])), fyT = track(path.map(([t, , y]) => [t, y]));
  const HB = { man: 48, woman: 44, boy: 46, girl: 42 }[who] * k, ST = { man: 40, woman: 36, boy: 38, girl: 34 }[who] * k;
  // (the body's brace, as the beats below move the hips: the flame goes with the hands that hold it, so it rides along)
  const bxT = track([[0, 0], [0.1, 0], [fem ? 0.19 : 0.17, 0.45], [fem ? 0.31 : 0.25, 1], [0.52, 0.5], [0.64, 0.5], [0.74, 0.25], [0.8, 0.25], [0.95, 0]]);
  const byT = track([[0, 0], [0.1, 0], [0.25, 3 * k], [0.52, 2 * k], [0.74, 0]]);
  const BX = (t: number) => away * HB * bxT(t), BY = (t: number) => byT(t);
  const P = (t: number): [number, number] => [fxT(t) + BX(t), fyT(t)]; // (not down with the hips: held up out of the lap as they sink)
  const steady = (t: number) => ss((t - 0.32) / 0.22);
  const popAt = (t: number) => { const u = (t - 0.54) / 0.18; return u <= 0 ? 0 : u >= 1 ? 1 + 0.06 * Math.exp(-(t - 0.72) / 0.12) * Math.cos(2 * Math.PI * 3 * (t - 0.72)) : popIn(u); };
  const appear = (t: number) => popIn(Math.min(1, Math.max(0, (t - 0.04) / 0.14))), blown = (t: number) => gust(t) * (1 - 0.8 * shielded(t));
  // (in the gust it nearly goes out: down to a third of itself, guttering, until the wall is up)
  const grow = (t: number) => { const bl = blown(t); return ss((t - 0.03) / 0.04) * (0.35 + 0.65 * appear(t)) * (0.78 + 0.04 * steady(t) + 0.26 * popAt(t)) * (1 - 0.56 * bl) * (1 + 0.14 * bl * Math.sin(2 * Math.PI * 17 * t)); };
  // ---- the hands, put where the flame will be: `armTo`'s angles (180 straight up, more towards the middle); a wrist bends
  //      from its forearm by what it takes for the hand to point `lean` degrees from straight up
  const bendTo = (fa: number, lean: number) => { let w = 180 + lean - fa; while (w > 180) w -= 360; while (w <= -180) w += 360; return w; };
  const PALM: [number, number] = [15 * k, 6 * k]; // (the flame's base from the holding wrist: in the middle of the palm, standing on it)
  const under = (t: number, tm: number): Pose => { const [x, y] = P(t), q = aim(`u${t}`, tm, hh, [x + away * PALM[0], y + PALM[1]]), a = reach(R, S, hh, [q[0] - BX(tm), q[1] - BY(tm)], false, true); return armTo(S, hh, a[0], a[1], { w: bendTo(a[1], 90) }); };
  const wall = (t: number, tm: number, gap = 0, lean = 20, dy = 0): Pose => { const [x, y] = P(t), r = fr * grow(t), q = aim(`w${t}`, tm, sh, [x + sx(sh) * (r + 8 * k + gap), y - 0.1 * r + dy]), a = reach(R, S, sh, [q[0] - BX(tm), q[1] - BY(tm)], false, true); return armTo(S, sh, a[0], a[1], { w: bendTo(a[1], lean) }); };
  const plus = (p: Pose, q: Pose): Pose => { const r: Pose = { ...p }; for (const c in q) r[c as Ch] = (r[c as Ch] ?? 0) + (q[c as Ch] as number); return r; };
  const lag = { [`b${n}`]: 0.03, [`b${f}`]: 0.04, hp: 0.03, bend2: 0.03 } as Partial<Record<Ch, number>>;
  // (a shoulder turned into the wind: the chest turns so the shield's side comes forward, and leans into it a little)
  const into = sx(sh) * fc;
  // ---- the brace: the gust shoves them downwind; the downwind foot steps out to take it, then they lean back into the wind
  //      from that wider stance; once it is safe the foot comes home (a real step, with weight, both ways)
  const dF = ((R.rest.ankle[0][0] - R.rest.ankle[1][0]) * away > 0 ? 0 : 1) as 0 | 1;
  const fts = (x: number, up: number, toe: number): Pose => ({ [`x${dF}`]: x, [`y${dF}`]: -up * k, [`toe${dF}`]: toe } as Pose);
  // ---- the poses
  const look: Pose = { man: { hp: 8 }, woman: { hp: 9, hr: 3 * o }, boy: { hp: 10, bend: 3 * fc }, girl: { hp: 7 } }[who];
  // (out at the side the hand opens with its fingers out, as in day 7: a small turn from hanging, so it is there as it lights)
  const palm: Pose = (() => { const q = aim('ps', 0.1, hh, SW), a = reach(R, S, hh, [q[0] - BX(0.1), q[1] - BY(0.1)], false, true); return armTo(S, hh, a[0], a[1], { w: bendTo(a[1], -SPHI) }); })();
  const shield: Pose = ({
    man: () => ({ ...under(0.3, 0.34), twist: 10 * into, roll: 3 * into, bend: 4 * fc, bend2: 2 * fc, s0: -3, s1: -3, hp: 12, hr: 4 * into }),
    woman: () => ({ ...under(0.3, 0.34), ...wall(0.3, 0.34, -1), twist: 14 * into, roll: 4 * into, bend: 8 * fc, bend2: 5 * fc, s0: -5, s1: -5, hp: 14, hr: 6 * into }),
    boy: () => ({ ...under(0.3, 0.34), ...wall(0.3, 0.34, 1), twist: 10 * into, py: 9 * k, press: 0.05, tall: 0.97, bend: 10 * fc, bend2: 5 * fc, s0: -4, s1: -4, hp: 16, hr: 4 * into }),
    girl: () => ({ ...under(0.3, 0.34), ...wall(0.3, 0.34, -1), twist: 10 * into, roll: 3 * into, bend: 3 * fc, s0: -7, s1: -7, hp: 9, hr: 5 * into, ...feet(R, S, 0, 0, -3 * into, 3 * into, 0, 0) }),
  } as Record<DayRig['who'], () => Pose>)[who]();
  const caught: Pose = ({
    man: () => ({ ...under(0.64, 0.7), ...wall(0.64, 0.7, 10, -6, 24 * k), twist: 3 * into, roll: 0, bend: -2 * fc, bend2: -1 * fc, s0: 0, s1: 0, hp: -2, hr: 0, tall: 1.02 }),
    woman: () => ({ ...under(0.64, 0.7), ...wall(0.64, 0.7, 7, 2, 14 * k), twist: 5 * into, roll: 1 * into, bend: 1 * fc, bend2: 0, s0: -1, s1: -1, hp: 3, hr: 2 * into }),
    boy: () => ({ ...under(0.64, 0.7), ...wall(0.64, 0.7, 8, 0), twist: 0, py: -2 * k, press: -0.02, tall: 1.03, bend: -7 * fc, bend2: -4 * fc, s0: 0, s1: 0, hp: -10, hr: 0 }),
    girl: () => ({ ...under(0.64, 0.7), ...wall(0.64, 0.7, 5, 6), twist: 2 * into, roll: 0, bend: -2 * fc, s0: -9, s1: -9, hp: -4, hr: 0, tall: 1.03, ...feet(R, S, 4, 4, 0, 0, 20, 20) }),
  } as Record<DayRig['who'], () => Pose>)[who]();
  // the end: each their own, all looking at you (never at the flame)
  const wave = (a: number, b2: number, w: number) => armTo(S, sh, a, b2, { w });
  const shown: Pose = ({
    // the man: it rests on his palm at shoulder height, out to his side; his weight goes over, his other hand up in a wave
    man: () => ({ ...under(0.95, 1.1), ...wave(62, 168, -4), ...onHip(R, S, away, 0.55), twist: 0, tall: 1.015, hp: -3, hr: 3 * away * fc }),
    // the woman: her hand still round it; she straightens, leans back on one hip and laughs at you
    woman: () => ({ ...under(0.95, 1.1), ...wall(0.95, 1.1, 2, 14), ...onHip(R, S, sx(sh), 0.7), twist: 0, tall: 1.01, hp: -4, hr: 9 * o }),
    // the boy: up in his near hand beside his head, his far fist pumped at his side
    boy: () => ({ ...under(0.95, 1.1), ...armTo(S, f, 14, 150, { w: 0 }), twist: 0, py: 0, press: 0, tall: 1.03, bend: -3 * fc, bend2: -2 * fc, s0: 0, s1: 0, hp: -5, hr: 6 * S.out[f], ...feet(R, S, 0, 0, 0, 0, 0, 0) }),
    // the girl: up high on her palm, on her toes, the other arm out for balance; chin up, proud
    girl: () => ({ ...under(0.95, 1.1), [`u${hh}`]: 1.04, [`f${hh}`]: 1.04, ...armTo(S, sh, 78, 104, { w: 12 }), twist: 0, roll: 2 * away * fc, bend: -3 * fc, py: -5 * k, tall: 1.035, s0: 0, s1: 0, hp: -6, hr: -5 * away * fc, ...feet(R, S, 7, 7, 0, 0, 40, 40) }),
  } as Record<DayRig['who'], () => Pose>)[who]();
  const beats: Beat<Ch>[] = [
    b(0, 0.12, look, 'soft'),
    b(0, 0.11, palm, 'soft', lag),
    // shoved: the hips go with the gust and the downwind foot lifts...
    b(0.1, fem ? 0.09 : 0.07, { px: away * HB * 0.45, ...fts(away * ST * 0.4, 8, 18) }, 'soft'),
    // (the gust: the hand pulls it in close, lifting it a little on the way, before the other hand comes up)
    b(0.11, 0.09, under(0.19, 0.2), 'soft'),
    b(0.17, 0.14, shield, 'pop', lag),
    ...(who === 'man' ? [b(0.17, 0.17, wall(0.3, 0.36, 9, -8, 24 * k), 'soft')] : []),
    // ...and lands out wide, taking the weight; then they lean back into the wind over it
    // (women and girls glide onto it, so the hijab and skirt follow the weight instead of swinging)
    b(0.17, fem ? 0.14 : 0.08, { px: away * HB, py: 3 * k, ...fts(away * ST, 0, 0) }, fem ? 'drift' : 'snap'),
    b(0.3, 0.22, { px: away * HB * 0.5, py: 2 * k }, 'soft'),
    b(0.34, 0.18, { press: (shield.press ?? 0) + 0.012, tall: (shield.tall ?? 1) - 0.004 }, 'drift'),
    b(0.55, 0.12, who === 'girl' ? { ...caught, ...fts(away * ST, 4, 20) } : caught, 'pop', lag),
    // safe: the foot lifts and comes home under them
    b(0.64, 0.1, { ...fts(away * ST * 0.5, 7, 14), px: away * HB * 0.25, py: 0 }, 'soft'),
    b(0.8, 0.22, { px: 0, ...fts(0, 0, 0), ...shown }, 'soft', lag),
  ];
  // the settle: each their own body move
  if (who === 'man') beats.push(b(1.02, 0.12, { ...wave(70, 184, -16), tall: 1.02 }, 'soft'), b(1.14, 0.12, { ...wave(58, 158, 12) }, 'soft'), b(1.26, 0.14, { ...wave(66, 176, -8), tall: 1.015 }, 'soft'), b(1.4, 0.1, { ...wave(62, 168, -4) }, 'drift'));
  if (who === 'woman') beats.push(b(1.04, 0.1, plus(shown, { s0: -4, s1: -4, roll: 2 * o, hp: -2 }), 'soft'), b(1.14, 0.1, plus(shown, { s0: 1, s1: 1, roll: -1 * o }), 'soft'), b(1.25, 0.1, plus(shown, { s0: -2, s1: -2, roll: 1 * o }), 'soft'), b(1.36, 0.14, shown, 'soft'));
  if (who === 'boy') beats.push(b(1.02, 0.08, { py: 5 * k, press: 0.04 }, 'snap'), b(1.1, 0.12, { py: -6 * k, press: -0.02, ...feet(R, S, 6, 6, 0, 0, 30, 30) }, 'pop'), b(1.24, 0.14, { py: 0, press: 0, ...feet(R, S, 0, 0, 0, 0, 0, 0) }, 'soft'));
  if (who === 'girl') beats.push(b(1.04, 0.12, plus(shown, { py: -2 * k, tall: 0.006, roll: -2 * away * fc }), 'soft'), b(1.18, 0.14, plus(shown, { roll: 1 * away * fc }), 'soft'), b(1.34, 0.16, shown, 'soft'));
  // ---- the faces: eyes down on it (lids lowered: open, the pupils alone move too little), worried in the gust, wide as it
  //      catches, then up to you; mouths never round over the flame (that reads as blowing on it)
  // (first the eyes go down to it as it lights; when the gust takes it they open wide, the lids high at the nose and lower at
  //  the outer corners (worried), the pupils on it, with no blink (a startle); wide as it catches, again with no blink (a blink
  //  there, with the head still bent over the flame, read as eyes closed to it), then up to you (no blink
  //  there either while the flame is still under the chin; the next one comes once it is out to the side). A laugh shuts the
  //  eyes, so it starts only once the flame is out at the side: on the way out they look up at you, eyes open)
  const down: Partial<DayFace> = { gaze: [0.4 * away, 0.8] }, worried = (o2 = 0.18): Partial<DayFace> => ({ snap: true, gaze: [0.45 * away, 0.9], act: { mouth: 'worry', lids: { l: [0, o2], r: [0, o2] } } });
  // (v5c: the flame stays beside them to the end, so the eyes never shut near it: the laugh is the open-eyed one, and every face
  //  after it is lit comes without a blink; v5b's laugh closed the eyes into arcs beside it for a third of a second)
  const laugh = v5b ? F(0, 'laugh', { snap: true }) : F(0, 'happy', { snap: true, act: { mouth: 'laugh' } }), last = (fc: DayFace) => (v5b ? fc : { ...fc, snap: true });
  const before: Record<string, DayFace[]> = {
    man: [F(0, 'calm'), F(0, 'calm', down), F(0, 'think', worried()), F(0, 'wow', { gaze: [0, 0.6], snap: true }), F(0, 'happy', { smile: true, snap: true }), F(0, 'happy')],
    woman: [F(0, 'calm'), F(0, 'calm', down), F(0, 'think', worried()), F(0, 'excited', { gaze: [0, 0.6], snap: true }), F(0, 'excited', { gaze: [0, 0] }), F(0, 'laugh', { snap: true }), F(0, 'happy', { smile: true })],
    boy: [F(0, 'calm'), F(0, 'calm', down), F(0, 'think', worried(0.14)), F(0, 'excited', { gaze: [0, 0.5], snap: true }), F(0, 'excited', { gaze: [0, 0] }), F(0, 'laugh', { snap: true }), F(0, 'happy', { smile: true })],
    girl: [F(0, 'calm'), F(0, 'calm', down), F(0, 'think', worried(0.15)), F(0, 'excited', { gaze: [0, 0.6], snap: true }), F(0, 'proud', { snap: true }), F(0, 'happy', { smile: true })],
  };
  const now: Record<string, DayFace[]> = {
    man: [F(0, 'calm'), F(0, 'calm', down), F(0, 'think', worried()), F(0, 'wow', { gaze: [0, 0.6], snap: true }), F(0, 'happy', { smile: true, snap: true }), last(F(0, 'happy'))],
    woman: [F(0, 'calm'), F(0, 'calm', down), F(0, 'think', worried()), F(0, 'excited', { gaze: [0, 0.6], snap: true }), F(0, 'excited', { gaze: [0, 0], snap: true }), laugh, last(F(0, 'happy', { smile: true }))],
    boy: [F(0, 'calm'), F(0, 'calm', down), F(0, 'think', worried(0.14)), F(0, 'excited', { gaze: [0, 0.5], snap: true }), F(0, 'excited', { gaze: [0, 0], snap: true }), laugh, last(F(0, 'happy', { smile: true }))],
    // (the girl's proud face lowers the lids half way: beside the flame that read as eyes going shut over it, so she stays wide)
    girl: [F(0, 'calm'), F(0, 'calm', down), F(0, 'think', worried(0.15)), F(0, 'excited', { gaze: [0, 0.6], snap: true }), F(0, 'excited', { gaze: [0, 0], snap: true }), last(F(0, 'happy', { smile: true }))],
  };
  const faces = (v5b ? before : now)[who];
  const mood: [number, number][] = { man: [[0, 0], [0.03, 1], [0.11, 2], [0.58, 3], [0.84, 4], [1.3, 5]], woman: [[0, 0], [0.03, 1], [0.11, 2], [0.58, 3], [0.84, 4], [1.03, 5], [1.36, 6]], boy: [[0, 0], [0.03, 1], [0.11, 2], [0.57, 3], [0.82, 4], [1.0, 5], [1.36, 6]], girl: [[0, 0], [0.03, 1], [0.11, 2], [0.58, 3], [0.88, 4], [1.3, 5]] }[who] as [number, number][];
  const hold2 = (h: [number, HandShape][], s: [number, HandShape][]): Moment['hands'] => (hh === 0 ? [h, s] : [s, h]);
  // (the holding hand rises half curled and opens flat only once it is under the flame: flat on the way up it read as 'stop')
  const hands: Moment['hands'] = {
    man: hold2([[0, 'loose'], [0.05, 'half'], [0.1, 'flat']], [[0, 'loose'], [0.16, 'flat'], [0.84, 'open']]),
    woman: hold2([[0, 'loose'], [0.05, 'half'], [0.1, 'flat']], [[0, 'loose'], [0.16, 'flat']]),
    boy: hold2([[0, 'loose'], [0.05, 'half'], [0.1, 'flat'], [0.56, 'open']], [[0, 'loose'], [0.16, 'flat'], [0.56, 'open'], [0.84, 'fist']]),
    girl: hold2([[0, 'loose'], [0.05, 'half'], [0.1, 'flat']], [[0, 'loose'], [0.16, 'flat'], [0.84, 'open']]),
  }[who];
  // ---- the flame: carried on the palm once it is under it (the body moves the hand off the places worked out above);
  //      bent away and shrunk by the gust until the wall is up, steadied, caught (one overshoot and a flash), bright
  const handW: [number, number] = hh === 0 ? [1, 0] : [0, 1];
  const held = (t: number) => {
    const own = who === 'boy' ? { dx: 0, dy: -3 * k } : who === 'girl' ? { dx: -away * 6 * k, dy: -9 * k } : { dx: -away * PALM[0], dy: -PALM[1] }, u = kid ? ss((t - 0.8) / 0.2) : 0;
    const tn = ss((t - 0.11) / 0.12), bx = sOff[0] + (-away * PALM[0] - sOff[0]) * tn, by = sOff[1] + (-PALM[1] - sOff[1]) * tn;
    return { hands: handW, dx: bx + (own.dx - bx) * u, dy: by + (own.dy - by) * u };
  };
  const lamps: Moment['lamps'] = [{
    kind: 'flame', size, front: 1, reach: 100, hold: (t) => ({ ...held(t), w: 1 }), // (on the palm from the first frame)
    at: (t) => {
      const [x, y] = P(t), sd = steady(t), wild = 1 - 0.75 * sd, pop = popAt(t), bl = blown(t);
      const flick = Math.sin(2 * Math.PI * 7.3 * t) * 0.6 + Math.sin(2 * Math.PI * 11.1 * t + 1.3) * 0.4, sway = Math.sin(2 * Math.PI * 1.6 * t + 0.4);
      const flare = t > 0.54 ? (t < 0.6 ? (t - 0.54) / 0.06 : Math.exp(-(t - 0.6) / 0.16)) * 0.9 : 0;
      const glow = (0.22 + 0.16 * sd + 0.36 * pop + 0.36 * flare) * appear(t) * (1 - 0.6 * bl);
      // (the gust lays it nearly flat, away from the wind; always solid: see-through it was lost on a dark hijab by day)
      return { x, y, turn: away * 78 * bl + wild * (9 + 6 * bl) * flick + 3 * sway, grow: grow(t), sx: 1 + 0.06 * wild * flick + 0.08 * bl, sy: 1 - 0.08 * wild * flick + 0.05 * Math.sin(2 * Math.PI * 2.3 * t) - 0.24 * bl, glow, flare, fade: 1 };
    },
  }];
  // ---- the gust made visible: three thin lines of air and a leaf go by behind the person, from the wall's side to the
  //      holding side, just as it hits the flame (each fades in and out; mirrored by `sx` when the wind goes left)
  const by = (from: number, len: number, t: number) => Math.min(1, Math.max(0, (t - from) / len));
  const fadeBy = (u: number) => (u <= 0 || u >= 1 ? 0 : ss(u / 0.16) * (1 - ss((u - 0.7) / 0.3)));
  const line = (y: number, from: number, len: number, curl: boolean, wave: number): NonNullable<Moment['lamps']>[number] => ({
    kind: 'wind', curl, size: 0.72, front: 0, reach: 0,
    at: (t) => { const u = by(from, len, t); return { x: mx + away * (-200 + 400 * u) * k, y: y + wave * Math.sin(Math.PI * 2 * u) * k, turn: 0, grow: 1, sx: away * (1 + 0.25 * Math.sin(Math.PI * u)), sy: 1, glow: 0, flare: 0, fade: fadeBy(u) }; },
  });
  const neckY = R.rest.neck[1], hipY = R.rest.pelvis[1];
  lamps.push(line(neckY - 6 * k, 0.05, 0.28, true, -3), line(chest + 14 * k, 0.08, 0.26, false, 2.5), line(hipY + 16 * k, 0.13, 0.3, true, -2));
  lamps.push({
    kind: 'leaf', size: 2.1, front: 0, reach: 0,
    at: (t) => {
      const u = by(0.07, 0.46, t), lift = Math.sin(Math.PI * u), spin = 2 * Math.PI * 2.4 * u;
      return { x: mx + away * (-180 + 370 * u) * k, y: chest - 18 * k + 16 * k * lift - 46 * k * u * u, turn: away * 360 * 2.2 * u, grow: 1, sx: away, sy: 0.3 + 0.7 * Math.abs(Math.cos(spin)), glow: 0, flare: 0, fade: fadeBy(u) };
    },
  });
  // (the girl's arm held high comes out from under the hijab whole)
  const up: [number, 0 | 1 | 2 | 3][] = who === 'girl' ? [[0, 0], [0.12, 2], [0.86, 1]] : [[0, 0], [0.12, 2]];
  // (every beat's arm angles taken to the turn nearest the one before: the IK can answer 190 for -170, and the arm then went
  //  the long way round, both hands spinning a whole turn while they carried the flame out)
  const was: Partial<Record<Ch, number>> = {};
  for (const bt of beats) for (const c in bt.to) { const v = bt.to[c as Ch] as number; if (/^[abw][01]$/.test(c) && was[c as Ch] !== undefined) (bt.to as Record<string, number>)[c] = v - 360 * Math.round((v - (was[c as Ch] as number)) / 360); was[c as Ch] = bt.to[c as Ch] as number; }
  return { len: 1.5, beats, faces, mood, hands, top: hh === n ? up : [[0, 0], [0.12, 2]], farTop: hh === f ? up : [[0, 0], [0.12, 2]], ground: [[0, 1]], ticks: [0.18, 0.56], lamps, wind: (t) => away * 10 * gust(t), firm: who === 'woman' || who === 'girl' ? 1.8 : 1 };
}

/** Streak kept v4 (passed 25 Dec, kept beside v5). */
function keptV4(R: DayRig): Moment { return aimed(R, (aim) => keptV4With(R, aim)); }
function keptV4With(R: DayRig, aim: Aim): Moment {
  const S = sides(R), n = S.near, f = S.far, who = R.who, k = R.k, o = S.out[n], fc = S.face, kid = who === 'boy' || who === 'girl';
  const [mx] = chestMid(R), chest = R.rest.chest[1];
  // ---- one hand holds it (the palm up under it), the other stands as a wall against the wind, which comes from its side
  const hh = (who === 'man' ? f : n) as 0 | 1, sh = (1 - hh) as 0 | 1;
  // (sx: which way across the picture an arm's own side is; the wind pushes towards the holding hand's side)
  const sx = (i: 0 | 1) => -S.out[i], away = sx(hh);
  const ss = (u: number) => { const v = Math.min(1, Math.max(0, u)); return v * v * (3 - 2 * v); };
  // the gust: in fast, held a moment, gone again (0..1)
  const gust = (t: number) => ss((t - 0.1) / 0.08) * (1 - ss((t - 0.32) / 0.3));
  const shielded = (t: number) => ss((t - 0.25) / 0.11);
  // ---- the flame: where its base is (picture units, as the rest pose stands) and how big it is, through the moment
  const size = kid ? 1.15 : 1.2, U = 1.43 * size * k, fr = 11 * U;
  // (held on the holding hand's side: the wall hand then comes across to it at a comfortable reach, short arms as they are)
  const y0 = { man: chest + 5 * k, woman: chest + 13 * k, boy: chest + 9 * k, girl: chest + 2 * k }[who], X0 = mx + (away * 12 + 2 * fc) * k, Y0 = y0;
  const sh0 = R.rest.arms[hh][0];
  const show = ({
    man: [sh0[0] + away * 19 * k, sh0[1] - 3 * k], // (on his palm at shoulder height, out to his side)
    woman: [mx + away * 52 * k, chest + 12 * k], // (well out to her side, clear of her face, still in her shelter)
    boy: [mx + sx(n) * 64 * k, R.rest.neck[1] + 2 * k], // (up in his near hand, beside his head)
    girl: [sh0[0] + away * 28 * k, sh0[1] - 46 * k], // (held up high on her palm, out beside her head: the arm all the way up)
  } as Record<DayRig['who'], [number, number]>)[who];
  const path: [number, number, number][] = [[0, X0, Y0 + 3 * k], [0.12, X0 + away * 1 * k, Y0 + 4 * k], [0.26, X0 + away * 5 * k, Y0 + 6 * k], [0.44, X0 + away * 2 * k, Y0 + 2 * k], [0.64, X0, Y0 - 2 * k], [0.95, ...show], [1.5, ...show]];
  const fxT = track(path.map(([t, x]) => [t, x])), fyT = track(path.map(([t, , y]) => [t, y]));
  const P = (t: number): [number, number] => [fxT(t), fyT(t)];
  const steady = (t: number) => ss((t - 0.32) / 0.22);
  const popAt = (t: number) => { const u = (t - 0.54) / 0.18; return u <= 0 ? 0 : u >= 1 ? 1 + 0.06 * Math.exp(-(t - 0.72) / 0.12) * Math.cos(2 * Math.PI * 3 * (t - 0.72)) : popIn(u); };
  const appear = (t: number) => popIn(Math.min(1, t / 0.16)), blown = (t: number) => gust(t) * (1 - 0.8 * shielded(t));
  // (in the gust it nearly goes out: down to a third of itself, guttering, until the wall is up)
  const grow = (t: number) => { const bl = blown(t); return (0.35 + 0.65 * appear(t)) * (0.78 + 0.04 * steady(t) + 0.26 * popAt(t)) * (1 - 0.56 * bl) * (1 + 0.14 * bl * Math.sin(2 * Math.PI * 17 * t)); };
  // ---- the hands, put where the flame will be: `armTo`'s angles (180 straight up, more towards the middle); a wrist bends
  //      from its forearm by what it takes for the hand to point `lean` degrees from straight up
  const bendTo = (fa: number, lean: number) => { let w = 180 + lean - fa; while (w > 180) w -= 360; while (w <= -180) w += 360; return w; };
  const PALM: [number, number] = [15 * k, 6 * k]; // (the flame's base from the holding wrist: in the middle of the palm, standing on it)
  const under = (t: number, tm: number): Pose => { const [x, y] = P(t), a = reach(R, S, hh, aim(`u${t}`, tm, hh, [x + away * PALM[0], y + PALM[1]]), false, true); return armTo(S, hh, a[0], a[1], { w: bendTo(a[1], 90) }); };
  const wall = (t: number, tm: number, gap = 0, lean = 20): Pose => { const [x, y] = P(t), r = fr * grow(t), a = reach(R, S, sh, aim(`w${t}`, tm, sh, [x + sx(sh) * (r + 8 * k + gap), y - 0.1 * r]), false, true); return armTo(S, sh, a[0], a[1], { w: bendTo(a[1], lean) }); };
  const plus = (p: Pose, q: Pose): Pose => { const r: Pose = { ...p }; for (const c in q) r[c as Ch] = (r[c as Ch] ?? 0) + (q[c as Ch] as number); return r; };
  const lag = { [`b${n}`]: 0.03, [`b${f}`]: 0.04, hp: 0.03, bend2: 0.03 } as Partial<Record<Ch, number>>;
  // (a shoulder turned into the wind: the chest turns so the shield's side comes forward, and leans into it a little)
  const into = sx(sh) * fc;
  // ---- the poses
  const look: Pose = { man: { hp: 8 }, woman: { hp: 9, hr: 3 * o }, boy: { hp: 10, bend: 3 * fc }, girl: { hp: 7 } }[who];
  const palm: Pose = (() => ({ ...under(0.2, 0.2) }))();
  const shield: Pose = ({
    man: () => ({ ...under(0.3, 0.34), ...wall(0.3, 0.34), twist: 10 * into, roll: 3 * into, bend: 4 * fc, bend2: 2 * fc, s0: -3, s1: -3, hp: 12, hr: 4 * into }),
    woman: () => ({ ...under(0.3, 0.34), ...wall(0.3, 0.34, -1), twist: 14 * into, roll: 4 * into, bend: 8 * fc, bend2: 5 * fc, s0: -5, s1: -5, hp: 14, hr: 6 * into }),
    boy: () => ({ ...under(0.3, 0.34), ...wall(0.3, 0.34, 1), twist: 10 * into, py: 9 * k, press: 0.05, tall: 0.97, bend: 10 * fc, bend2: 5 * fc, s0: -4, s1: -4, hp: 16, hr: 4 * into }),
    girl: () => ({ ...under(0.3, 0.34), ...wall(0.3, 0.34, -1), twist: 10 * into, roll: 3 * into, bend: 3 * fc, s0: -7, s1: -7, hp: 9, hr: 5 * into, ...feet(R, S, 0, 0, -3 * into, 3 * into, 0, 0) }),
  } as Record<DayRig['who'], () => Pose>)[who]();
  const caught: Pose = ({
    man: () => ({ ...under(0.64, 0.7), ...wall(0.64, 0.7, 4, 8), twist: 3 * into, roll: 0, bend: -2 * fc, bend2: -1 * fc, s0: 0, s1: 0, hp: -2, hr: 0, tall: 1.02 }),
    woman: () => ({ ...under(0.64, 0.7), ...wall(0.64, 0.7, 4, 10), twist: 5 * into, roll: 1 * into, bend: 1 * fc, bend2: 0, s0: -1, s1: -1, hp: 3, hr: 2 * into }),
    boy: () => ({ ...under(0.64, 0.7), ...wall(0.64, 0.7, 8, 0), twist: 0, py: -2 * k, press: -0.02, tall: 1.03, bend: -7 * fc, bend2: -4 * fc, s0: 0, s1: 0, hp: -10, hr: 0 }),
    girl: () => ({ ...under(0.64, 0.7), ...wall(0.64, 0.7, 5, 6), twist: 2 * into, roll: 0, bend: -2 * fc, s0: -9, s1: -9, hp: -4, hr: 0, tall: 1.03, ...feet(R, S, 4, 4, 0, 0, 20, 20) }),
  } as Record<DayRig['who'], () => Pose>)[who]();
  // the end: each their own, all looking at you (never at the flame)
  const wave = (a: number, b2: number, w: number) => armTo(S, sh, a, b2, { w });
  const shown: Pose = ({
    // the man: it rests on his palm at shoulder height, out to his side; his weight goes over, his other hand up in a wave
    man: () => ({ ...under(0.95, 1.1), ...wave(62, 168, -4), ...onHip(R, S, away, 0.55), twist: 0, tall: 1.015, hp: -3, hr: 3 * away * fc }),
    // the woman: her hand still round it; she straightens, leans back on one hip and laughs at you
    woman: () => ({ ...under(0.95, 1.1), ...wall(0.95, 1.1, 2, 14), ...onHip(R, S, sx(sh), 0.7), twist: 0, tall: 1.01, hp: -4, hr: 9 * o }),
    // the boy: up in his near hand beside his head, his far fist pumped at his side
    boy: () => ({ ...under(0.95, 1.1), ...armTo(S, f, 14, 150, { w: 0 }), twist: 0, py: 0, press: 0, tall: 1.03, bend: -3 * fc, bend2: -2 * fc, s0: 0, s1: 0, hp: -5, hr: 6 * S.out[f], ...feet(R, S, 0, 0, 0, 0, 0, 0) }),
    // the girl: up high on her palm, on her toes, the other arm out for balance; chin up, proud
    girl: () => ({ ...under(0.95, 1.1), [`u${hh}`]: 1.04, [`f${hh}`]: 1.04, ...armTo(S, sh, 78, 104, { w: 12 }), twist: 0, roll: 2 * away * fc, bend: -3 * fc, py: -5 * k, tall: 1.035, s0: 0, s1: 0, hp: -6, hr: -5 * away * fc, ...feet(R, S, 7, 7, 0, 0, 40, 40) }),
  } as Record<DayRig['who'], () => Pose>)[who]();
  const beats: Beat<Ch>[] = [
    b(0, 0.12, look, 'soft'),
    b(0.06, 0.14, palm, 'soft', lag),
    b(0.17, 0.14, shield, 'pop', lag),
    b(0.34, 0.18, { press: (shield.press ?? 0) + 0.012, tall: (shield.tall ?? 1) - 0.004 }, 'drift'),
    b(0.55, 0.12, caught, 'pop', lag),
    b(0.8, 0.22, shown, 'soft', lag),
  ];
  // the settle: each their own body move
  if (who === 'man') beats.push(b(1.02, 0.12, { ...wave(70, 184, -16), tall: 1.02 }, 'soft'), b(1.14, 0.12, { ...wave(58, 158, 12) }, 'soft'), b(1.26, 0.14, { ...wave(66, 176, -8), tall: 1.015 }, 'soft'), b(1.4, 0.1, { ...wave(62, 168, -4) }, 'drift'));
  if (who === 'woman') beats.push(b(1.04, 0.1, plus(shown, { s0: -4, s1: -4, roll: 2 * o, hp: -2 }), 'soft'), b(1.14, 0.1, plus(shown, { s0: 1, s1: 1, roll: -1 * o }), 'soft'), b(1.25, 0.1, plus(shown, { s0: -2, s1: -2, roll: 1 * o }), 'soft'), b(1.36, 0.14, shown, 'soft'));
  if (who === 'boy') beats.push(b(1.02, 0.08, { py: 5 * k, press: 0.04 }, 'snap'), b(1.1, 0.12, { py: -6 * k, press: -0.02, ...feet(R, S, 6, 6, 0, 0, 30, 30) }, 'pop'), b(1.24, 0.14, { py: 0, press: 0, ...feet(R, S, 0, 0, 0, 0, 0, 0) }, 'soft'));
  if (who === 'girl') beats.push(b(1.04, 0.12, plus(shown, { py: -2 * k, tall: 0.006, roll: -2 * away * fc }), 'soft'), b(1.18, 0.14, plus(shown, { roll: 1 * away * fc }), 'soft'), b(1.34, 0.16, shown, 'soft'));
  // ---- the faces: eyes down on it (lids lowered: open, the pupils alone move too little), worried in the gust, wide as it
  //      catches, then up to you; mouths never round over the flame (that reads as blowing on it)
  // (first the eyes go down to it as it lights; when the gust takes it they open wide, the lids high at the nose and lower at
  //  the outer corners (worried), the pupils on it, with no blink (a startle); wide as it catches, again with no blink (a blink
  //  there, with the head still bent over the flame, read as eyes closed to it), then up to you (no blink
  //  there either while the flame is still under the chin; the next one comes once it is out to the side). A laugh shuts the
  //  eyes, so it starts only once the flame is out at the side: on the way out they look up at you, eyes open)
  const down: Partial<DayFace> = { gaze: [0.4 * away, 0.8] }, worried = (o2 = 0.18): Partial<DayFace> => ({ snap: true, gaze: [0.45 * away, 0.9], act: { mouth: 'worry', lids: { l: [0, o2], r: [0, o2] } } });
  const faces: DayFace[] = {
    man: [F(0, 'calm'), F(0, 'calm', down), F(0, 'think', worried()), F(0, 'wow', { gaze: [0, 0.6], snap: true }), F(0, 'happy', { smile: true, snap: true }), F(0, 'happy')],
    woman: [F(0, 'calm'), F(0, 'calm', down), F(0, 'think', worried()), F(0, 'excited', { gaze: [0, 0.6], snap: true }), F(0, 'excited', { gaze: [0, 0] }), F(0, 'laugh', { snap: true }), F(0, 'happy', { smile: true })],
    boy: [F(0, 'calm'), F(0, 'calm', down), F(0, 'think', worried(0.14)), F(0, 'excited', { gaze: [0, 0.5], snap: true }), F(0, 'excited', { gaze: [0, 0] }), F(0, 'laugh', { snap: true }), F(0, 'happy', { smile: true })],
    girl: [F(0, 'calm'), F(0, 'calm', down), F(0, 'think', worried(0.15)), F(0, 'excited', { gaze: [0, 0.6], snap: true }), F(0, 'proud', { snap: true }), F(0, 'happy', { smile: true })],
  }[who];
  const mood: [number, number][] = { man: [[0, 0], [0.03, 1], [0.11, 2], [0.58, 3], [0.84, 4], [1.3, 5]], woman: [[0, 0], [0.03, 1], [0.11, 2], [0.58, 3], [0.84, 4], [1.03, 5], [1.36, 6]], boy: [[0, 0], [0.03, 1], [0.11, 2], [0.57, 3], [0.82, 4], [1.0, 5], [1.36, 6]], girl: [[0, 0], [0.03, 1], [0.11, 2], [0.58, 3], [0.88, 4], [1.3, 5]] }[who] as [number, number][];
  const hold2 = (h: [number, HandShape][], s: [number, HandShape][]): Moment['hands'] => (hh === 0 ? [h, s] : [s, h]);
  // (the holding hand rises half curled and opens flat only once it is under the flame: flat on the way up it read as 'stop')
  const hands: Moment['hands'] = {
    man: hold2([[0, 'loose'], [0.19, 'flat']], [[0, 'loose'], [0.16, 'flat'], [0.84, 'open']]),
    woman: hold2([[0, 'loose'], [0.19, 'flat']], [[0, 'loose'], [0.16, 'flat']]),
    boy: hold2([[0, 'loose'], [0.19, 'flat'], [0.56, 'open']], [[0, 'loose'], [0.16, 'flat'], [0.56, 'open'], [0.84, 'fist']]),
    girl: hold2([[0, 'loose'], [0.19, 'flat']], [[0, 'loose'], [0.16, 'flat'], [0.84, 'open']]),
  }[who];
  // ---- the flame: carried on the palm once it is under it (the body moves the hand off the places worked out above);
  //      bent away and shrunk by the gust until the wall is up, steadied, caught (one overshoot and a flash), bright
  const handW: [number, number] = hh === 0 ? [1, 0] : [0, 1];
  const held = (t: number) => {
    const own = who === 'boy' ? { dx: 0, dy: -3 * k } : who === 'girl' ? { dx: -away * 6 * k, dy: -9 * k } : { dx: -away * PALM[0], dy: -PALM[1] }, u = kid ? ss((t - 0.8) / 0.2) : 0;
    return { hands: handW, dx: -away * PALM[0] + (own.dx + away * PALM[0]) * u, dy: -PALM[1] + (own.dy + PALM[1]) * u };
  };
  const lamps: Moment['lamps'] = [{
    kind: 'flame', size, front: 1, reach: 100, hold: (t) => ({ ...held(t), w: ss((t - 0.1) / 0.14) }),
    at: (t) => {
      const [x, y] = P(t), sd = steady(t), wild = 1 - 0.75 * sd, pop = popAt(t), bl = blown(t);
      const flick = Math.sin(2 * Math.PI * 7.3 * t) * 0.6 + Math.sin(2 * Math.PI * 11.1 * t + 1.3) * 0.4, sway = Math.sin(2 * Math.PI * 1.6 * t + 0.4);
      const flare = t > 0.54 ? (t < 0.6 ? (t - 0.54) / 0.06 : Math.exp(-(t - 0.6) / 0.16)) * 0.9 : 0;
      const glow = (0.22 + 0.16 * sd + 0.36 * pop + 0.36 * flare) * appear(t) * (1 - 0.6 * bl);
      // (the gust lays it nearly flat, away from the wind; always solid: see-through it was lost on a dark hijab by day)
      return { x, y, turn: away * 78 * bl + wild * (9 + 6 * bl) * flick + 3 * sway, grow: grow(t), sx: 1 + 0.06 * wild * flick + 0.08 * bl, sy: 1 - 0.08 * wild * flick + 0.05 * Math.sin(2 * Math.PI * 2.3 * t) - 0.24 * bl, glow, flare, fade: 1 };
    },
  }];
  // ---- the gust made visible: three thin lines of air and a leaf go by behind the person, from the wall's side to the
  //      holding side, just as it hits the flame (each fades in and out; mirrored by `sx` when the wind goes left)
  const by = (from: number, len: number, t: number) => Math.min(1, Math.max(0, (t - from) / len));
  const fadeBy = (u: number) => (u <= 0 || u >= 1 ? 0 : ss(u / 0.16) * (1 - ss((u - 0.7) / 0.3)));
  const line = (y: number, from: number, len: number, curl: boolean, wave: number): NonNullable<Moment['lamps']>[number] => ({
    kind: 'wind', curl, size: 0.72, front: 0, reach: 0,
    at: (t) => { const u = by(from, len, t); return { x: mx + away * (-200 + 400 * u) * k, y: y + wave * Math.sin(Math.PI * 2 * u) * k, turn: 0, grow: 1, sx: away * (1 + 0.25 * Math.sin(Math.PI * u)), sy: 1, glow: 0, flare: 0, fade: fadeBy(u) }; },
  });
  const neckY = R.rest.neck[1], hipY = R.rest.pelvis[1];
  lamps.push(line(neckY - 6 * k, 0.05, 0.28, true, -3), line(chest + 14 * k, 0.08, 0.26, false, 2.5), line(hipY + 16 * k, 0.13, 0.3, true, -2));
  lamps.push({
    kind: 'leaf', size: 2.1, front: 0, reach: 0,
    at: (t) => {
      const u = by(0.07, 0.46, t), lift = Math.sin(Math.PI * u), spin = 2 * Math.PI * 2.4 * u;
      return { x: mx + away * (-180 + 370 * u) * k, y: chest - 18 * k + 16 * k * lift - 46 * k * u * u, turn: away * 360 * 2.2 * u, grow: 1, sx: away, sy: 0.3 + 0.7 * Math.abs(Math.cos(spin)), glow: 0, flare: 0, fade: fadeBy(u) };
    },
  });
  // (the girl's arm held high comes out from under the hijab whole)
  const up: [number, 0 | 1 | 2 | 3][] = who === 'girl' ? [[0, 0], [0.12, 2], [0.86, 1]] : [[0, 0], [0.12, 2]];
  // (every beat's arm angles taken to the turn nearest the one before: the IK can answer 190 for -170, and the arm then went
  //  the long way round, both hands spinning a whole turn while they carried the flame out)
  const was: Partial<Record<Ch, number>> = {};
  for (const bt of beats) for (const c in bt.to) { const v = bt.to[c as Ch] as number; if (/^[abw][01]$/.test(c) && was[c as Ch] !== undefined) (bt.to as Record<string, number>)[c] = v - 360 * Math.round((v - (was[c as Ch] as number)) / 360); was[c as Ch] = bt.to[c as Ch] as number; }
  return { len: 1.5, beats, faces, mood, hands, top: hh === n ? up : [[0, 0], [0.12, 2]], farTop: hh === f ? up : [[0, 0], [0.12, 2]], ground: [[0, 1]], ticks: [0.18, 0.56], lamps, wind: (t) => away * 10 * gust(t) };
}

/** Day 7, the streak on fire (about 1.9 s): bigger than streak kept and its own shape, a toss. The streak flame pops onto the palm;
 *  they weigh it (it squashes as the palm dips) and look up at you, "watch this"; a crouch, and they toss it high, up and out
 *  beside them (never over the head). At the top it bursts: it swells up bigger and throws off seven sparks, one for each day;
 *  they lean back with their arms wide and hop off the ground. It falls under real gravity, they reach up and catch it on one
 *  palm, the knees giving under its new weight, and show it out at the shoulder, each their own way:
 *  - the man: weight on one leg, his other hand opens low and easy on his own side, head tilted, smiling at you;
 *  - the woman: her other hand opens wide on her own side (ta-da), a warm smile at you;
 *  - the boy: it is heavier now, he staggers sideways a step, then holds it out, his other fist up in the air, and bounces;
 *  - the girl: it bounces once on her palm; up on her toes, her other arm up in a yay, then a wink.
 *  Fire is a prize here, never something faced in devotion: eyes open on it, never hands together before it, nothing offered,
 *  the end looks at you. Fingers point out along the palm (an underhand toss), so the flame stays clear of the face. */
function fire7(R: DayRig): Moment { return aimed(R, (aim) => fire7With(R, aim)); }
function fire7With(R: DayRig, aim: Aim): Moment {
  const S = sides(R), n = S.near, f = S.far, who = R.who, k = R.k, fc = S.face, kid = who === 'boy' || who === 'girl';
  const hh = n, sh = f, sx = (i: 0 | 1) => -S.out[i], away = sx(hh), HIPX = 78, HIPY = 0, HIPW = -30;
  const ss = (u: number) => { const v = Math.min(1, Math.max(0, u)); return v * v * (3 - 2 * v); };
  const [A, E, W] = R.rest.arms[hh], L = Math.hypot(E[0] - A[0], E[1] - A[1]) + Math.hypot(W[0] - E[0], W[1] - E[1]), D = Math.PI / 180;
  // a wrist place `deg` up from hanging on the throwing arm's own side, at `fr` of the arm's reach (picture units, at rest)
  const from = (deg: number, fr: number): [number, number] => [A[0] + away * Math.sin(deg * D) * L * fr, A[1] + Math.cos(deg * D) * L * fr];
  // the flame's base from the wrist, the palm up and the fingers `phi` degrees out from straight up: in the palm, past the wrist
  const off = (phi: number): [number, number] => [away * 15 * k * Math.sin(phi * D), -15 * k * Math.cos(phi * D) - 6 * k * Math.sin(phi * D)];
  const bendTo = (fa: number, lean: number) => { let w = 180 + lean - fa; while (w > 180) w -= 360; while (w <= -180) w += 360; return w; };
  // the throwing arm with its wrist at `T` (landing there at `tm`), the fingers `phi` out from straight up
  const arm = (key: string, tm: number, T: [number, number], phi: number, bd: [number, number] = [0, 0]): Pose => { const q = aim(key, tm, hh, T), a = reach(R, S, hh, [q[0] - bd[0], q[1] - bd[1]], false, true); return armTo(S, hh, a[0], a[1], { w: bendTo(a[1], -phi) }); };
  const plus = (p: Pose, q: Pose): Pose => { const r: Pose = { ...p }; for (const c in q) r[c as Ch] = (r[c as Ch] ?? 0) + (q[c as Ch] as number); return r; };
  // ---- where the wrist goes
  const W0 = from(68, 0.86);
  const WIND = from(28, 0.93), REL = from(who === 'man' ? 100 : 108, who === 'man' ? 0.99 : 0.98), FOLLOW = from(138, 0.93), TRO = from(100, 0.96);
  // ---- the flight, under real gravity at their size: thrown from the release, up to its top, down to where it is caught
  const g = 1970 * k, tr = 0.58, P0: [number, number] = [REL[0] + off(55)[0], REL[1] + off(55)[1]];
  const top = A[1] - (kid ? 106 : who === 'man' ? 114 : 124) * k, yc = A[1] - 8 * k, h0 = P0[1] - top, vy = -Math.sqrt(2 * g * h0), vx = away * { man: 64, woman: 50, boy: 58, girl: 50 }[who] * k;
  const tup = -vy / g, tp = tr + tup, tc = tp + Math.sqrt((2 * (yc - top)) / g), PC: [number, number] = [P0[0] + vx * (tc - tr), yc];
  const fly = (t: number): [number, number] => { const s = t - tr; return [P0[0] + vx * s, P0[1] + vy * s + 0.5 * g * s * s]; };
  const CATCH: [number, number] = [PC[0] - off(82)[0], PC[1] - off(82)[1]], DROP = from(who === 'boy' ? 24 : 30, 0.97);
  const drop = { man: { py: 8, px: 5, roll: 4 }, woman: { py: 7, px: 4, roll: 3.5 }, boy: { py: 13, px: 9, roll: 6 }, girl: { py: 10, px: 6, roll: 4.5 } }[who];
  const len = tc + 0.74, e = tc + 0.22;
  // ---- the step to the catch: the outer foot (on the throwing side) goes out, the hips follow it down into the knee
  const oF = ((R.rest.ankle[0][0] - R.rest.ankle[1][0]) * away > 0 ? 0 : 1) as 0 | 1;
  const ft = (x: number, up: number, toe: number): Pose => ({ [`x${oF}`]: x, [`y${oF}`]: -up * k, [`toe${oF}`]: toe } as Pose);
  const STEP = { man: 58, woman: 34, boy: 52, girl: 40 }[who] * k, LUNGE = { man: 20, woman: 10, boy: 20, girl: 14 }[who] * k, PX = away * STEP * 0.6;
  // ---- each their own: how deep the crouch, how high the hop
  const crouch = { man: 6, woman: 5, boy: 10, girl: 8 }[who] * k, hop = { man: 6, woman: 5, boy: 15, girl: 10 }[who];
  const lag = { [`b${hh}`]: 0.03, [`w${hh}`]: 0.05, [`b${sh}`]: 0.04, hp: 0.03, bend2: 0.03 } as Partial<Record<Ch, number>>;
  const whip = { [`b${hh}`]: 0.025, [`w${hh}`]: 0.045, hp: 0.04, bend2: 0.03 } as Partial<Record<Ch, number>>;
  const beats: Beat<Ch>[] = [
    // the palm comes up under it as it lights; eyes down on it
    b(0, 0.16, { ...arm('p', 0.18, W0, 88), hp: 6, ...armTo(S, sh, 6, 14) }, 'soft', lag),
    // held: only the head comes up to you ("watch this")
    b(0.25, 0.1, { hp: -1, hr: 4 * S.out[n] }, 'soft'),
    // the wind-up: down into the knees, the hand swings down and back out at the side, the other arm out for balance
    b(0.36, 0.12, { ...arm('wd', 0.48, WIND, 84), py: crouch, press: 0.05, tall: 0.98, bend: 5 * fc, bend2: 2 * fc, hp: 10, hr: 0, ...armTo(S, sh, 30, 42) }, 'soft', lag),
    // the toss: up out of the knees onto the toes, the arm sweeping up and out; it leaves the hand at `tr`, moving
    b(0.46, 0.12, { ...arm('rel', tr, REL, 55), py: -3 * k, press: -0.02, tall: 1.03, bend: -2 * fc, bend2: -1 * fc, hp: -10, ...feet(R, S, 2, 2, 0, 0, 22, 22), ...armTo(S, sh, 52, 70) }, 'pop', whip),
    // the arm carries on up (follow-through), the head following it up
    b(tr, 0.14, { ...arm('fo', tr + 0.14, FOLLOW, 30), hp: -14 }, 'soft'),
    // it bursts: they watch it up there, rising a touch, the other arm easing out (no hop: the step to the catch is the move)
    b(tp - 0.05, 0.16, { py: -1 * k, press: 0, tall: 1.015, ...feet(R, S, 0, 0, 0, 0, 0, 0), bend: -2 * fc, bend2: -1 * fc, hp: -16, ...armTo(S, sh, 40, 58, { w: 6 }) }, 'soft'),
    // the weight onto the inner foot and the outer one lifts, the eyes on it as it comes down out at the side
    b(tc - 0.3, 0.12, { ...ft(away * STEP * 0.3, 9, 20), px: -away * 3 * k, py: -1 * k, tall: 1, bend: 0, bend2: 0, hp: -8, ...armTo(S, sh, 30, 44) }, 'soft', lag),
    // the step: the foot lands out at the side, the hips go out over it and down into the knee; the palm goes up to meet it
    b(tc - 0.17, 0.11, { ...ft(away * STEP, 0, 0), px: PX, py: LUNGE * 0.6, press: 0.02, roll: -3 * away, bend2: 3 * away, hp: -4, ...armTo(S, sh, 44, 60) }, 'snap'),
    b(tc - 0.17, 0.15, { ...arm('c', tc - 0.02, CATCH, 82, [PX, LUNGE * 0.6]) }, 'soft', lag),
    // caught: heavier than it looked: the hand gives with it and the hips sink a little more into the knee
    b(tc, 0.1, { ...arm('ab', tc + 0.1, [CATCH[0], CATCH[1] + 18 * k], 86, [PX, LUNGE]), py: LUNGE, press: LUNGE * 0.0014, roll: -drop.roll * away, bend2: drop.roll * away, bend: 1.5 * fc, hp: 3, hr: -3 * away }, 'soft'),
    // and back: the foot lifts and comes home, the hips up and over it
    b(tc + 0.15, 0.1, { ...ft(away * STEP * 0.45, 9, 16), px: away * STEP * 0.28, py: -1.5 * k, press: 0, roll: 0, bend2: 0 }, 'soft'),
  ];
  // ---- the end: up and out at the shoulder, looking at you; each their own
  const show = (key: string): Pose => ({ ...arm(key, e + 0.28, TRO, 85), ...ft(0, 0, 0), py: 0, press: 0, tall: 1.02, bend: -1 * fc, bend2: 0, hp: -3, px: 0, roll: 0 });
  if (who === 'man') {
    // (sure of it: his other fist goes to his hip, the elbow out, the weight over on one leg, the head tilted; the chin lifts once)
    const hip = reach(R, S, sh, aim('hip', e + 0.28, sh, [R.rest.pelvis[0] + sx(sh) * HIPX * k, R.rest.pelvis[1] - HIPY * k]), true, true);
    beats.push(b(e + 0.12, 0.16, { ...show('t'), ...armTo(S, sh, HIPX, HIPY, { w: HIPW }), ...onHip(R, S, away, 0.55), hr: 5 * away * fc }, 'pop', lag), b(e + 0.32, 0.12, { hp: -6, [`s${sh}`]: 2 } as Pose, 'soft'));
  }
  if (who === 'woman') {
    // (she brings it in close at her chest, the elbow bent, and shrugs, happy, her head tilted to you: "look what I caught")
    const open = armTo(S, sh, 52, 74, { w: -20 }), s0 = { ...show('t'), ...arm('tw', e + 0.28, [A[0] + away * 30 * k, A[1] + 24 * k], 88), s0: -2, s1: -2, hr: 7 * S.out[n], hp: -1 };
    beats.push(b(e + 0.12, 0.16, { ...s0, ...open }, 'pop', lag), b(e + 0.3, 0.1, plus(s0, { s0: -7, s1: -7, hp: -2 }), 'soft'), b(e + 0.4, 0.12, plus(s0, { s0: -1, s1: -1 }), 'soft'));
  }
  if (who === 'boy') {
    // (the weight staggers him most: see the catch; then he rights himself and holds it out)
    // (his fist goes up in the air on his own side, pumps down with the bounce and back up)
    beats.push(b(e + 0.13, 0.14, { ...show('t'), ...armTo(S, sh, 118, 150, { w: 0 }), hr: 6 * S.out[f] }, 'pop', lag), b(e + 0.3, 0.07, { py: 4 * k, press: 0.035, ...armTo(S, sh, 100, 132, { w: 0 }) }, 'snap'), b(e + 0.37, 0.1, { py: 0, press: 0, ...armTo(S, sh, 122, 154, { w: 0 }) }, 'pop'));
  }
  if (who === 'girl') {
    const yay = armTo(S, sh, 132, 150, { w: 6 }), s0 = show('t');
    beats.push(b(e + 0.12, 0.16, { ...s0, ...yay, py: -4 * k, tall: 1.03, ...feet(R, S, 6, 6, 0, 0, 36, 36), hr: -4 * away * fc }, 'pop', lag), b(e + 0.34, 0.1, { py: 0, tall: 1.02, ...feet(R, S, 0, 0, 0, 0, 0, 0) }, 'soft'));
  }
  // ---- the faces (eyes open all through: no laugh with shut eyes beside the flame): on it, up at you ("watch this"), on it again; up with it, wide at the burst (never a round mouth near the
  //      flame: that reads as blowing), on it as it falls, then to you. Changes near the flame come with no blink.
  const on = (y: number): Partial<DayFace> => ({ gaze: [0.5 * away, y] });
  const lead: DayFace[] = [F(0, 'happy'), F(0, 'happy', on(0.6)), F(0, 'happy', { smile: true, gaze: [0, 0], snap: true }), F(0, 'happy', { ...on(0.75), snap: true }), F(0, 'excited', { gaze: [0.6 * away, -0.7], snap: true }), F(0, 'excited', { gaze: [0.7 * away, -0.95], snap: true }), F(0, 'excited', { gaze: [0.6 * away, -0.15], snap: true })];
  lead.push(F(0, 'excited', { gaze: [0.6 * away, 0.55], snap: true }));
  // (the boy laughs from the burst until his fist goes up)
  if (who === 'boy') for (const j of [5, 6, 7]) lead[j] = F(0, 'happy', { gaze: lead[j].gaze, snap: true, act: { mouth: 'laugh' } });
  const leadAt: [number, number][] = [[0, 0], [0.06, 1], [0.27, 2], [0.37, 3], [0.5, 4], [tp - 0.03, 5], [tc - 0.16, 6], [tc + 0.01, 7]];
  const ends: Record<DayRig['who'], [DayFace[], number[]]> = {
    man: [[F(0, 'happy', { smile: true, snap: true, gaze: [0, 0] }), F(0, 'happy', { smile: true, snap: true })], [e + 0.14, e + 0.36]],
    woman: [[F(0, 'excited', { gaze: [0, 0], snap: true }), F(0, 'happy', { smile: true, snap: true }), F(0, 'happy', { gaze: [0, 0], snap: true })], [e + 0.14, e + 0.28, e + 0.42]],
    boy: [[F(0, 'happy', { gaze: [0.4 * away, 0.2], snap: true, act: { mouth: 'laugh' } }), F(0, 'happy', { gaze: [0, 0], snap: true, act: { mouth: 'laugh' } }), F(0, 'happy', { smile: true, snap: true })], [e + 0.1, e + 0.26, e + 0.42]],
    girl: [[F(0, 'excited', { gaze: [0, 0], snap: true }), F(0, 'wink', { snap: true }), F(0, 'happy', { smile: true, snap: true })], [e + 0.14, e + 0.32, e + 0.44]],
  };
  const faces = [...lead, ...ends[who][0]], mood: [number, number][] = [...leadAt, ...ends[who][1].map((t, j): [number, number] => [t, lead.length + j])];
  const two = (h: [number, HandShape][], s: [number, HandShape][]): Moment['hands'] => (hh === 0 ? [h, s] : [s, h]);
  const hold: [number, HandShape][] = [[0, 'loose'], [0.12, 'flat'], [tr - 0.01, 'open'], [tc - 0.12, 'flat']];
  const hands = two(hold, { man: [[0, 'loose'], [tp - 0.04, 'open'], [e + 0.18, 'fist']], woman: [[0, 'loose'], [tp - 0.04, 'open']], boy: [[0, 'loose'], [tp - 0.04, 'open'], [e + 0.15, 'fist']], girl: [[0, 'loose'], [tp - 0.04, 'open']] }[who] as [number, HandShape][]);
  // ---- the flame: on the palm, thrown, burst at the top, caught
  const size = kid ? 1.15 : 1.2, U = 1.43 * size * k;
  const phiT = track([[0, 88], [0.44, 85], [tr, 55], [tr + 0.2, 70], [tc - 0.05, 82], [tc + 0.08, 88], [e + 0.4, 85]]);
  const handW: [number, number] = hh === 0 ? [1, 0] : [0, 1];
  // (the girl's: it bounces once on her palm after the catch)
  const bounce = (t: number) => { if (who !== 'girl') return 0; const u = (t - e - 0.3) / 0.2; return u <= 0 || u >= 1 ? 0 : -13 * k * 4 * u * (1 - u); };
  // (on the palm until it leaves it, in the air on its own, on the palm again from the catch)
  const carried = (t: number) => (t < (tr + tc) / 2 ? 1 - ss((t - tr + 0.025) / 0.04) : ss((t - tc + 0.025) / 0.035));
  const appear = (t: number) => popIn(Math.min(1, Math.max(0, (t - 0.04) / 0.16)));
  const burst = (t: number) => { const u = t - tp; return u <= 0 ? 0 : u < 0.03 ? u / 0.03 : u < 0.08 ? 1 : Math.exp(-(u - 0.08) / 0.09); };
  const gather = (t: number) => { const u = (t - tp + 0.07) / 0.07; return u <= 0 || u >= 1 ? 0 : u * u; };
  const bigger = (t: number) => 1 + 0.28 * ss((t - tp) / 0.18) + 0.72 * Math.min(1, burst(t)) - 0.1 * gather(t);
  const land = (t: number) => { const u = t - tc; return u <= 0 ? 0 : Math.exp(-u / 0.07) * Math.cos(2 * Math.PI * 5 * u); };
  const lamps: NonNullable<Moment['lamps']> = [{
    kind: 'flame', size, front: 1, reach: 110,
    hold: (t) => { const [dx, dy] = off(phiT(t)); return { hands: handW, dx, dy: dy + bounce(t), w: carried(t) }; },
    at: (t) => {
      const [x, y] = fly(Math.min(Math.max(t, tr - 0.1), tc + 0.1)), s = t - tr, vyy = t > tr && t < tc ? vy + g * s : 0;
      const flick = Math.sin(2 * Math.PI * 7.3 * t) * 0.6 + Math.sin(2 * Math.PI * 11.1 * t + 1.3) * 0.4, sway = Math.sin(2 * Math.PI * 1.6 * t + 0.4);
      // (weighed: squashed as the palm dips, stretched as it rises; in the air it trails its way: squashed going up, long falling)
      const weigh = 0, air = Math.max(-1, Math.min(1, vyy / 700));
      const bs = Math.min(1, burst(t)), sq = 0.16 * weigh - 0.12 * air * (1 - gather(t)) + 0.22 * land(t) + 0.34 * gather(t) - 0.2 * bs, flare = bs + 0.6 * Math.max(0, land(t));
      return { x, y, turn: (7 + 4 * burst(t)) * flick + 3 * sway - away * 6 * air, grow: (0.3 + 0.7 * appear(t)) * bigger(t), sx: 1 + 0.06 * flick + 0.7 * sq, sy: 1 - 0.07 * flick - sq, glow: (0.3 + 0.45 * ss((t - tp) / 0.14) + 0.7 * Math.min(1, burst(t))) * appear(t) * (1 - 0.5 * ss((t - tc + 0.06) / 0.06) * (1 - ss((t - e - 0.22) / 0.12))), flare, fade: 1 };
    },
  }];
  // ---- the seven sparks: out of it at once, wide and even over the free side (up, out, down and out: never over the head or
  //      round it), each its own size; they hang a moment, fall on the outside, come in along the floor and land one after the
  //      other as seven small lights in a gentle curve in front of the feet, the nearest first, the seventh last and bigger
  const G = R.rest.ground, cx = R.rest.pelvis[0], sp = (kid ? 31 : 37) * k, B = fly(tp), C: [number, number] = [B[0], B[1] - 30 * U * 0.42 * 1.9];
  const SP: [number, number, number, number][] = [[150, 66, 1.3, 0.15], [127, 46, 0.85, 0.11], [104, 70, 1.45, 0.18], [82, 50, 1.0, 0.13], [60, 76, 1.35, 0.19], [38, 50, 0.9, 0.12], [16, 64, 1.15, 0.17]];
  SP.forEach(([deg, dist, fs, fan], j) => {
    const al = deg * D, dir: [number, number] = [away * Math.sin(al), -Math.cos(al)], r0 = (26 + [8, 0, 15, 4, 19, 1, 11][j]) * k, edge = 31 * k, sg = j % 2 ? 1 : -1, last = j === 6;
    const F: [number, number] = [C[0] + dir[0] * (r0 + 0.78 * dist * k), C[1] + dir[1] * (r0 + 0.78 * dist * k)];
    const P: [number, number] = [cx + away * ((3 - j) * sp - (last ? 7 * k : 0)), G + 14 * k + 6 * k * (1 - ((j - 3) / 3) ** 2)];
    const B1: [number, number] = [F[0] + away * 6 * k, F[1] + 70 * k], B2: [number, number] = [cx + away * (3 * sp + 34 * k), P[1] - 16 * k];
    const t1 = tp + fan, tl = tc + 0.03 + 0.045 * j;
    lamps.push({
      kind: 'spark', size: last ? 2.9 : 1.9, front: 1, reach: 0,
      at: (t) => {
        if (t <= tp) return { x: C[0], y: C[1], turn: 0, grow: 0, glow: 0, flare: 0, fade: 0 };
        if (t < t1) {
          const u = (t - tp) / fan, ee = 1 - (1 - u) ** (j % 2 ? 2.4 : 3.6), d = r0 + 0.78 * dist * k * ee;
          return { x: C[0] + dir[0] * d, y: C[1] + dir[1] * d, turn: sg * 120 * ee, grow: fs * ss((d - edge) / (6 * k)), glow: 0, flare: 0, fade: 1 };
        }
        if (t < tl) {
          const v = (t - t1) / (tl - t1), q = ss(v), m = 1 - q, c0 = m * m * m, c1 = 3 * m * m * q, c2 = 3 * m * q * q, c3 = q * q * q;
          return { x: c0 * F[0] + c1 * B1[0] + c2 * B2[0] + c3 * P[0], y: c0 * F[1] + c1 * B1[1] + c2 * B2[1] + c3 * P[1], turn: sg * (120 + 240 * q), grow: fs + (1 - fs) * ss((v - 0.55) / 0.45), glow: 0, flare: 0, fade: 1 };
        }
        // landed: it pops on (squashed as it lands, a touch past its size, settling) and then twinkles softly
        const w = t - tl, on = ss(w / 0.3), sq = 0.35 * Math.exp(-w / 0.03);
        return { x: P[0], y: P[1], turn: sg * 360 + 6 * on * Math.sin(2 * Math.PI * (0.7 * t + j / 7)), grow: 1 + (last ? 0.62 : 0.42) * Math.sin((2 * Math.PI * w) / 0.16) * Math.exp(-w / 0.09) + 0.05 * on * Math.sin(2 * Math.PI * (1.3 * t + j * 0.37)), sx: 1 + sq, sy: 1 - sq, glow: 0, flare: 0, fade: 1 };
      },
    });
  });
  const hij = who === 'woman' || who === 'girl';
  const was: Partial<Record<Ch, number>> = {};
  for (const bt of beats) for (const c in bt.to) { const v = bt.to[c as Ch] as number; if (/^[abw][01]$/.test(c) && was[c as Ch] !== undefined) (bt.to as Record<string, number>)[c] = v - 360 * Math.round((v - (was[c as Ch] as number)) / 360); was[c as Ch] = bt.to[c as Ch] as number; }
  return {
    len, beats, faces, mood, hands, lamps, ground: [[0, 1]], ticks: [tr, tc - 0.06, tc], drape: hij ? 0.8 : 0.3, firm: hij ? 1.8 : 1,
    // (rising out of the crouch the hem trails less, so it never drops over the shoes)
    hem: 0.4,
    top: hij ? [[0, 0], [0.12, 2], [0.44, 1]] : [[0, 0], [0.12, 2]],
    farTop: [[0, 0], [tp - 0.06, 2]],
  };
}

/** Day 7 v2 (passed 25 Dec, kept beside v3). */
function fire7V2(R: DayRig): Moment { return aimed(R, (aim) => fire7V2With(R, aim)); }
function fire7V2With(R: DayRig, aim: Aim): Moment {
  const S = sides(R), n = S.near, f = S.far, who = R.who, k = R.k, fc = S.face, kid = who === 'boy' || who === 'girl';
  const hh = n, sh = f, sx = (i: 0 | 1) => -S.out[i], away = sx(hh), HIPX = 78, HIPY = 0, HIPW = -30;
  const ss = (u: number) => { const v = Math.min(1, Math.max(0, u)); return v * v * (3 - 2 * v); };
  const [A, E, W] = R.rest.arms[hh], L = Math.hypot(E[0] - A[0], E[1] - A[1]) + Math.hypot(W[0] - E[0], W[1] - E[1]), D = Math.PI / 180;
  // a wrist place `deg` up from hanging on the throwing arm's own side, at `fr` of the arm's reach (picture units, at rest)
  const from = (deg: number, fr: number): [number, number] => [A[0] + away * Math.sin(deg * D) * L * fr, A[1] + Math.cos(deg * D) * L * fr];
  // the flame's base from the wrist, the palm up and the fingers `phi` degrees out from straight up: in the palm, past the wrist
  const off = (phi: number): [number, number] => [away * 15 * k * Math.sin(phi * D), -15 * k * Math.cos(phi * D) - 6 * k * Math.sin(phi * D)];
  const bendTo = (fa: number, lean: number) => { let w = 180 + lean - fa; while (w > 180) w -= 360; while (w <= -180) w += 360; return w; };
  // the throwing arm with its wrist at `T` (landing there at `tm`), the fingers `phi` out from straight up
  const arm = (key: string, tm: number, T: [number, number], phi: number): Pose => { const a = reach(R, S, hh, aim(key, tm, hh, T), false, true); return armTo(S, hh, a[0], a[1], { w: bendTo(a[1], -phi) }); };
  const plus = (p: Pose, q: Pose): Pose => { const r: Pose = { ...p }; for (const c in q) r[c as Ch] = (r[c as Ch] ?? 0) + (q[c as Ch] as number); return r; };
  // ---- where the wrist goes
  const W0 = from(68, 0.86), WDIP: [number, number] = [W0[0], W0[1] + 6 * k], WUP: [number, number] = [W0[0], W0[1] - 4 * k];
  const WIND = from(28, 0.93), REL = from(who === 'man' ? 100 : 108, who === 'man' ? 0.99 : 0.98), FOLLOW = from(138, 0.93), TRO = from(100, 0.96);
  // ---- the flight, under real gravity at their size: thrown from the release, up to its top, down to where it is caught
  const g = 1970 * k, tr = 0.58, P0: [number, number] = [REL[0] + off(55)[0], REL[1] + off(55)[1]];
  const top = A[1] - (kid ? 106 : who === 'man' ? 114 : 124) * k, yc = A[1] - 8 * k, h0 = P0[1] - top, vy = -Math.sqrt(2 * g * h0), vx = away * (who === 'man' ? 34 : 22) * k;
  const tup = -vy / g, tp = tr + tup, tc = tp + Math.sqrt((2 * (yc - top)) / g), PC: [number, number] = [P0[0] + vx * (tc - tr), yc];
  const fly = (t: number): [number, number] => { const s = t - tr; return [P0[0] + vx * s, P0[1] + vy * s + 0.5 * g * s * s]; };
  const CATCH: [number, number] = [PC[0] - off(82)[0], PC[1] - off(82)[1]], DROP = from(who === 'boy' ? 24 : 30, 0.97);
  const drop = { man: { py: 8, px: 5, roll: 4 }, woman: { py: 7, px: 4, roll: 3.5 }, boy: { py: 13, px: 9, roll: 6 }, girl: { py: 10, px: 6, roll: 4.5 } }[who];
  const len = tc + 0.74, e = tc + 0.05;
  // ---- each their own: how deep the crouch, how high the hop
  const crouch = { man: 6, woman: 5, boy: 10, girl: 8 }[who] * k, hop = { man: 6, woman: 5, boy: 15, girl: 10 }[who];
  const lag = { [`b${hh}`]: 0.03, [`w${hh}`]: 0.05, [`b${sh}`]: 0.04, hp: 0.03, bend2: 0.03 } as Partial<Record<Ch, number>>;
  const whip = { [`b${hh}`]: 0.025, [`w${hh}`]: 0.045, hp: 0.04, bend2: 0.03 } as Partial<Record<Ch, number>>;
  const beats: Beat<Ch>[] = [
    // the palm comes up under it as it lights; eyes down on it
    b(0, 0.16, { ...arm('p', 0.18, W0, 88), hp: 6, ...armTo(S, sh, 6, 14) }, 'soft', lag),
    // they weigh it: the palm dips and comes back (the flame squashes and stretches on it); the head comes up to you
    b(0.18, 0.07, { ...arm('d', 0.25, WDIP, 88), hp: 7 }, 'soft'),
    b(0.25, 0.09, { ...arm('u', 0.34, WUP, 86), hp: -1, hr: 4 * S.out[n] }, 'pop'),
    // the wind-up: down into the knees, the hand swings down and back out at the side, the other arm out for balance
    b(0.36, 0.12, { ...arm('wd', 0.48, WIND, 84), py: crouch, press: 0.05, tall: 0.98, bend: 5 * fc, bend2: 2 * fc, hp: 10, hr: 0, ...armTo(S, sh, 30, 42) }, 'soft', lag),
    // the toss: up out of the knees onto the toes, the arm sweeping up and out; it leaves the hand at `tr`, moving
    b(0.46, 0.12, { ...arm('rel', tr, REL, 55), py: -3 * k, press: -0.02, tall: 1.03, bend: -2 * fc, bend2: -1 * fc, hp: -10, ...feet(R, S, 2, 2, 0, 0, 22, 22), ...armTo(S, sh, 52, 70) }, 'pop', whip),
    // the arm carries on up (follow-through), the head following it up
    b(tr, 0.14, { ...arm('fo', tr + 0.14, FOLLOW, 30), hp: -14 }, 'soft'),
    // just before it bursts: a dip into the knees
    b(tp - 0.06, 0.06, { py: 4 * k, press: 0.04, tall: 1, ...feet(R, S, 0, 0, 0, 0, 0, 0) }, 'soft'),
    // the burst: back and up, both arms wide, a hop
    b(tp, 0.09, { py: -hop * k, press: -0.02, tall: 1.02, ...feet(R, S, hop, hop, 0, 0, 24, 24), px: -away * 7 * k, bend: -3 * fc, bend2: -3 * fc, hp: -16, ...armTo(S, sh, 82, 104, { w: 8 }), ...armTo(S, hh, 118, 132, { w: 10 }) }, 'pop'),
    b(tp + 0.09, 0.09, { py: 0, press: 0, tall: 1, ...feet(R, S, 0, 0, 0, 0, 0, 0) }, 'soft'),
    b(tp + 0.18, 0.06, { py: 3 * k, press: 0.03 }, 'snap'),
    // the reach: the palm goes up to meet it as it falls, the eyes on it
    b(tc - 0.2, 0.18, { ...arm('c', tc - 0.02, CATCH, 82), py: 0, press: 0, px: 0, bend: 1 * fc, bend2: 0, hp: -6, ...armTo(S, sh, 40, 54) }, 'soft', lag),
    // caught: it is heavier now; it takes the hand down below the waist and the body over to that side for a moment
    b(tc, 0.1, { ...arm('ab', tc + 0.1, DROP, 88), py: drop.py * k, press: drop.py * 0.0075, tall: 0.97, px: away * drop.px * k, roll: -drop.roll * away, bend2: drop.roll * away, bend: 2 * fc, hp: 3, hr: -3 * away }, 'soft'),
  ];
  // ---- the end: up and out at the shoulder, looking at you; each their own
  const show = (key: string): Pose => ({ ...arm(key, e + 0.3, TRO, 85), py: 0, press: 0, tall: 1.02, bend: -1 * fc, bend2: 0, hp: -3, px: 0, roll: 0 });
  if (who === 'man') {
    // (sure of it: his other fist goes to his hip, the elbow out, the weight over on one leg, the head tilted; the chin lifts once)
    const hip = reach(R, S, sh, aim('hip', e + 0.28, sh, [R.rest.pelvis[0] + sx(sh) * HIPX * k, R.rest.pelvis[1] - HIPY * k]), true, true);
    beats.push(b(e + 0.12, 0.16, { ...show('t'), ...armTo(S, sh, HIPX, HIPY, { w: HIPW }), ...onHip(R, S, away, 0.55), hr: 5 * away * fc }, 'pop', lag), b(e + 0.4, 0.1, { hp: -7, [`s${sh}`]: 3 } as Pose, 'soft'), b(e + 0.5, 0.14, { hp: -3, [`s${sh}`]: 0 } as Pose, 'soft'));
  }
  if (who === 'woman') {
    const open = armTo(S, sh, 58, 78, { w: -20 }), s0 = show('t');
    beats.push(b(e + 0.12, 0.16, { ...s0, ...open, hr: 5 * S.out[n] }, 'pop', lag), b(e + 0.38, 0.1, plus(s0, { s0: -4, s1: -4, hp: -2 }), 'soft'), b(e + 0.48, 0.1, plus(s0, { s0: 1, s1: 1 }), 'soft'), b(e + 0.58, 0.08, s0, 'soft'));
  }
  if (who === 'boy') {
    // (the weight staggers him most: see the catch; then he rights himself and holds it out)
    // (his fist goes up in the air on his own side, pumps down with the bounce and back up)
    beats.push(b(e + 0.13, 0.14, { ...show('t'), ...armTo(S, sh, 118, 150, { w: 0 }), hr: 6 * S.out[f] }, 'pop', lag), b(e + 0.36, 0.07, { py: 5 * k, press: 0.04, ...armTo(S, sh, 96, 128, { w: 0 }) }, 'snap'), b(e + 0.43, 0.1, { py: -7 * k, press: -0.02, ...feet(R, S, 7, 7, 0, 0, 30, 30), ...armTo(S, sh, 124, 156, { w: 0 }) }, 'pop'), b(e + 0.55, 0.1, { py: 0, press: 0, ...feet(R, S, 0, 0, 0, 0, 0, 0) }, 'soft'));
  }
  if (who === 'girl') {
    const yay = armTo(S, sh, 132, 150, { w: 6 }), s0 = show('t');
    beats.push(b(e + 0.12, 0.16, { ...s0, ...yay, py: -4 * k, tall: 1.03, ...feet(R, S, 6, 6, 0, 0, 36, 36), hr: -4 * away * fc }, 'pop', lag), b(e + 0.38, 0.08, { py: 0, ...feet(R, S, 3, 3, 0, 0, 20, 20) }, 'soft'), b(e + 0.46, 0.1, { py: -4 * k, ...feet(R, S, 6, 6, 0, 0, 36, 36) }, 'pop'));
  }
  // ---- the faces (eyes open all through: no laugh with shut eyes beside the flame): on it, up at you ("watch this"), on it again; up with it, wide at the burst (never a round mouth near the
  //      flame: that reads as blowing), on it as it falls, then to you. Changes near the flame come with no blink.
  const on = (y: number): Partial<DayFace> => ({ gaze: [0.5 * away, y] });
  const lead: DayFace[] = [F(0, 'happy'), F(0, 'happy', on(0.6)), F(0, 'happy', { smile: true, gaze: [0, 0], snap: true }), F(0, 'happy', { ...on(0.75), snap: true }), F(0, 'excited', { gaze: [0.6 * away, -0.7], snap: true }), F(0, 'excited', { gaze: [0.7 * away, -0.95], snap: true }), F(0, 'excited', { gaze: [0.6 * away, -0.15], snap: true })];
  lead.push(F(0, 'excited', { gaze: [0.6 * away, 0.55], snap: true }));
  const leadAt: [number, number][] = [[0, 0], [0.06, 1], [0.27, 2], [0.37, 3], [0.5, 4], [tp - 0.03, 5], [tc - 0.16, 6], [tc + 0.01, 7]];
  const ends: Record<DayRig['who'], [DayFace[], number[]]> = {
    man: [[F(0, 'happy', { smile: true, snap: true, gaze: [0, 0] }), F(0, 'happy', { smile: true, snap: true })], [e + 0.14, e + 0.5]],
    woman: [[F(0, 'excited', { gaze: [0, 0], snap: true }), F(0, 'happy', { smile: true, snap: true }), F(0, 'excited', { gaze: [0, 0], snap: true })], [e + 0.14, e + 0.3, e + 0.56]],
    boy: [[F(0, 'excited', { gaze: [0.4 * away, 0.2], snap: true }), F(0, 'excited', { gaze: [0, 0], snap: true }), F(0, 'happy', { smile: true, snap: true })], [e + 0.1, e + 0.3, e + 0.58]],
    girl: [[F(0, 'excited', { gaze: [0, 0], snap: true }), F(0, 'wink', { snap: true }), F(0, 'happy', { smile: true, snap: true })], [e + 0.14, e + 0.46, e + 0.6]],
  };
  const faces = [...lead, ...ends[who][0]], mood: [number, number][] = [...leadAt, ...ends[who][1].map((t, j): [number, number] => [t, lead.length + j])];
  const two = (h: [number, HandShape][], s: [number, HandShape][]): Moment['hands'] => (hh === 0 ? [h, s] : [s, h]);
  const hold: [number, HandShape][] = [[0, 'loose'], [0.12, 'flat'], [tr - 0.01, 'open'], [tc - 0.12, 'flat']];
  const hands = two(hold, { man: [[0, 'loose'], [tp - 0.04, 'open'], [e + 0.18, 'fist']], woman: [[0, 'loose'], [tp - 0.04, 'open']], boy: [[0, 'loose'], [tp - 0.04, 'open'], [e + 0.15, 'fist']], girl: [[0, 'loose'], [tp - 0.04, 'open']] }[who] as [number, HandShape][]);
  // ---- the flame: on the palm, thrown, burst at the top, caught
  const size = kid ? 1.15 : 1.2, U = 1.43 * size * k;
  const phiT = track([[0, 88], [0.44, 85], [tr, 55], [tr + 0.2, 70], [tc - 0.05, 82], [tc + 0.08, 88], [e + 0.4, 85]]);
  const handW: [number, number] = hh === 0 ? [1, 0] : [0, 1];
  // (the girl's: it bounces once on her palm after the catch)
  const bounce = (t: number) => { if (who !== 'girl') return 0; const u = (t - e - 0.36) / 0.24; return u <= 0 || u >= 1 ? 0 : -13 * k * 4 * u * (1 - u); };
  // (on the palm until it leaves it, in the air on its own, on the palm again from the catch)
  const carried = (t: number) => (t < (tr + tc) / 2 ? 1 - ss((t - tr + 0.025) / 0.04) : ss((t - tc + 0.025) / 0.035));
  const appear = (t: number) => popIn(Math.min(1, Math.max(0, (t - 0.04) / 0.16)));
  const burst = (t: number) => { const u = t - tp; return u <= 0 ? 0 : u < 0.03 ? u / 0.03 : u < 0.08 ? 1 : Math.exp(-(u - 0.08) / 0.09); };
  const gather = (t: number) => { const u = (t - tp + 0.07) / 0.07; return u <= 0 || u >= 1 ? 0 : u * u; };
  const bigger = (t: number) => 1 + 0.28 * ss((t - tp) / 0.18) + 0.72 * Math.min(1, burst(t)) - 0.1 * gather(t);
  const land = (t: number) => { const u = t - tc; return u <= 0 ? 0 : Math.exp(-u / 0.07) * Math.cos(2 * Math.PI * 5 * u); };
  const lamps: NonNullable<Moment['lamps']> = [{
    kind: 'flame', size, front: 1, reach: 110,
    hold: (t) => { const [dx, dy] = off(phiT(t)); return { hands: handW, dx, dy: dy + bounce(t), w: carried(t) }; },
    at: (t) => {
      const [x, y] = fly(Math.min(Math.max(t, tr - 0.1), tc + 0.1)), s = t - tr, vyy = t > tr && t < tc ? vy + g * s : 0;
      const flick = Math.sin(2 * Math.PI * 7.3 * t) * 0.6 + Math.sin(2 * Math.PI * 11.1 * t + 1.3) * 0.4, sway = Math.sin(2 * Math.PI * 1.6 * t + 0.4);
      // (weighed: squashed as the palm dips, stretched as it rises; in the air it trails its way: squashed going up, long falling)
      const weigh = t > 0.17 && t < 0.4 ? Math.sin(Math.PI * Math.min(1, (t - 0.17) / 0.2)) * (t < 0.27 ? 1 : -0.7) : 0, air = Math.max(-1, Math.min(1, vyy / 700));
      const bs = Math.min(1, burst(t)), sq = 0.16 * weigh - 0.12 * air * (1 - gather(t)) + 0.22 * land(t) + 0.34 * gather(t) - 0.2 * bs, flare = bs + 0.6 * Math.max(0, land(t));
      return { x, y, turn: (7 + 4 * burst(t)) * flick + 3 * sway - away * 6 * air, grow: (0.3 + 0.7 * appear(t)) * bigger(t), sx: 1 + 0.06 * flick + 0.7 * sq, sy: 1 - 0.07 * flick - sq, glow: (0.3 + 0.45 * ss((t - tp) / 0.14) + 0.7 * Math.min(1, burst(t))) * appear(t) * (1 - 0.5 * ss((t - tc + 0.06) / 0.06) * (1 - ss((t - e - 0.22) / 0.12))), flare, fade: 1 };
    },
  }];
  // ---- the seven sparks: out of it at once, wide and even over the free side (up, out, down and out: never over the head or
  //      round it), each its own size; they hang a moment, fall on the outside, come in along the floor and land one after the
  //      other as seven small lights in a gentle curve in front of the feet, the nearest first, the seventh last and bigger
  const G = R.rest.ground, cx = R.rest.pelvis[0], sp = (kid ? 31 : 37) * k, B = fly(tp), C: [number, number] = [B[0], B[1] - 30 * U * 0.42 * 1.9];
  const SP: [number, number, number, number][] = [[150, 66, 1.3, 0.15], [127, 46, 0.85, 0.11], [104, 70, 1.45, 0.18], [82, 50, 1.0, 0.13], [60, 76, 1.35, 0.19], [38, 50, 0.9, 0.12], [16, 64, 1.15, 0.17]];
  SP.forEach(([deg, dist, fs, fan], j) => {
    const al = deg * D, dir: [number, number] = [away * Math.sin(al), -Math.cos(al)], r0 = (26 + [8, 0, 15, 4, 19, 1, 11][j]) * k, edge = 31 * k, sg = j % 2 ? 1 : -1, last = j === 6;
    const F: [number, number] = [C[0] + dir[0] * (r0 + dist * k), C[1] + dir[1] * (r0 + dist * k)];
    const P: [number, number] = [cx + away * ((3 - j) * sp - (last ? 7 * k : 0)), G + 14 * k + 6 * k * (1 - ((j - 3) / 3) ** 2)];
    const B1: [number, number] = [F[0] + away * 6 * k, F[1] + 70 * k], B2: [number, number] = [cx + away * (3 * sp + 34 * k), P[1] - 16 * k];
    const t1 = tp + fan, tl = tc + 0.03 + 0.045 * j;
    lamps.push({
      kind: 'spark', size: last ? 2.9 : 1.9, front: 1, reach: 0,
      at: (t) => {
        if (t <= tp) return { x: C[0], y: C[1], turn: 0, grow: 0, glow: 0, flare: 0, fade: 0 };
        if (t < t1) {
          const u = (t - tp) / fan, ee = 1 - (1 - u) ** (j % 2 ? 2.4 : 3.6), d = r0 + dist * k * ee;
          return { x: C[0] + dir[0] * d, y: C[1] + dir[1] * d, turn: sg * 120 * ee, grow: fs * ss((d - edge) / (6 * k)), glow: 0, flare: 0, fade: 1 };
        }
        if (t < tl) {
          const v = (t - t1) / (tl - t1), q = ss(v), m = 1 - q, c0 = m * m * m, c1 = 3 * m * m * q, c2 = 3 * m * q * q, c3 = q * q * q;
          return { x: c0 * F[0] + c1 * B1[0] + c2 * B2[0] + c3 * P[0], y: c0 * F[1] + c1 * B1[1] + c2 * B2[1] + c3 * P[1], turn: sg * (120 + 240 * q), grow: fs + (1 - fs) * ss((v - 0.55) / 0.45), glow: 0, flare: 0, fade: 1 };
        }
        // landed: it pops on (squashed as it lands, a touch past its size, settling) and then twinkles softly
        const w = t - tl, on = ss(w / 0.3), sq = 0.35 * Math.exp(-w / 0.03);
        return { x: P[0], y: P[1], turn: sg * 360 + 6 * on * Math.sin(2 * Math.PI * (0.7 * t + j / 7)), grow: 1 + (last ? 0.62 : 0.42) * Math.sin((2 * Math.PI * w) / 0.16) * Math.exp(-w / 0.09) + 0.05 * on * Math.sin(2 * Math.PI * (1.3 * t + j * 0.37)), sx: 1 + sq, sy: 1 - sq, glow: 0, flare: 0, fade: 1 };
      },
    });
  });
  const hij = who === 'woman' || who === 'girl';
  const was: Partial<Record<Ch, number>> = {};
  for (const bt of beats) for (const c in bt.to) { const v = bt.to[c as Ch] as number; if (/^[abw][01]$/.test(c) && was[c as Ch] !== undefined) (bt.to as Record<string, number>)[c] = v - 360 * Math.round((v - (was[c as Ch] as number)) / 360); was[c as Ch] = bt.to[c as Ch] as number; }
  return {
    len, beats, faces, mood, hands, lamps, ground: [[0, 1]], ticks: [tr, tp, tc],
    top: hij ? [[0, 0], [0.12, 2], [0.44, 1]] : [[0, 0], [0.12, 2]],
    farTop: [[0, 0], [tp - 0.06, 2]],
  };
}

/** The 7-day promise kept: quiet, the opposite of day 7. Seven small lights wake one by one at their feet (the days); a slow
 *  wave of light runs along them and their eyes follow it to the seventh, which answers a little brighter; they look up at
 *  you, breathe in (the seven swell with the breath) and out with a content smile, eyes softly shut, then open to you; each
 *  their own small sign. No flame; nothing raised, nothing joined: no pose of prayer or of an oath. */
/** The 7-day promise, made (about 2.3 s, no flame): a beginning, not a prize. Seven EMPTY stars appear in a path going off
 *  to one side, day 1 nearest; the eyes run along it to the far end, a small "oh, that's long" (brows up, a swallow); then to
 *  you, and the decision: a firm small nod and a set smile. ONE real step, with weight, onto the first star: it lights under the
 *  foot with a bounce, a soft light runs once along the outlines to the seventh, which blinks back. They end standing on day 1,
 *  turned to the path, looking back at you: "coming?". Each their own: the man pushes up a sleeve, the woman beckons, the boy
 *  bounces ready to run, the girl settles her glasses and points ahead. Eyes open but for blinks; nothing raised or joined. */
function promise(R: DayRig): Moment { return aimed(R, (aim) => promiseWith(R, aim)); }
function promiseWith(R: DayRig, aim: Aim): Moment {
  const S = sides(R), n = S.near, f = S.far, who = R.who, k = R.k, fc = S.face;
  const ss = (u: number) => { const v = Math.min(1, Math.max(0, u)); return v * v * (3 - 2 * v); };
  const bump = (t: number, at: number, w: number) => { const u = (t - at) / w; return u <= -1 || u >= 1 ? 0 : 0.5 + 0.5 * Math.cos(Math.PI * u); };
  const sx = (i: 0 | 1) => -S.out[i], pa: 0 | 1 = sx(0) === fc ? 0 : 1, po: 0 | 1 = pa ? 0 : 1; // (the arm on the path's side, the other)
  const A0 = R.rest.ankle, L: 0 | 1 = A0[0][0] * fc > A0[1][0] * fc ? 0 : 1, T: 0 | 1 = L ? 0 : 1; // (the foot nearer the path leads: legs that crossed would fold the robe's mesh over itself)
  // ---- four people, one step, each their own (coordinator 2026-12-25): the man firm and wide, the woman light on her toes,
  // the boy a hop that nearly carries him past, the girl careful, trying the star with her toes before she trusts it
  const G = R.rest.ground, kind = ({ man: 'firm', woman: 'light', boy: 'hop', girl: 'careful' } as const)[who];
  const STEP = { firm: 86, light: 70, hop: 80, careful: 70 }[kind] * k, land = { firm: 1.4, light: 1.34, hop: 1.42, careful: 1.64 }[kind];
  const tap = 1.32, turn = land + (kind === 'hop' ? 0.62 : 0.56), e = (t: number) => t - 1.96 + turn, len = turn + (who === 'girl' ? 0.86 : 0.7);
  // ---- the path: day 1 a full stride away on the floor, then off along it and curving up behind into the empty sky, each star
  // smaller than the one before and a clear gap between every two (spaced along one arc by their sizes)
  const x1 = (A0[0][0] + A0[1][0]) / 2 + STEP * fc, y1 = G + 2 * k, ARC = 162, ALONG = [0, 80, 150, 212, 267, 316, 360];
  const P = (j: number): [number, number] => { const ph = ALONG[j] / ARC; return [x1 + fc * k * ARC * Math.sin(ph), y1 - k * ARC * (1 - Math.cos(ph))]; };
  const sz = (j: number) => [1, 0.88, 0.78, 0.7, 0.63, 0.57, 0.52][j], flat = (j: number) => [0.62, 0.72, 0.84, 0.94, 1, 1, 1][j]; // (day 1 lies on the floor; up the curve they face us)
  const appear = (j: number) => 0.05 + 0.05 * j, run = (j: number) => land + 0.1 + 0.055 * j, blink = run(6) + 0.09; // (`land`: the weight arrives; a beat starts at its time and arrives `len` later)
  const foot = (i: 0 | 1, x: number, up: number, toe: number): Pose => ({ [`x${i}`]: x * fc, [`y${i}`]: -up * k, [`toe${i}`]: toe } as Pose);
  const lo = (i: 0 | 1, da: number, db: number, w = 0): Pose => { const [a, bb] = restArm(R, S, i); return armTo(S, i, a + da, bb + db, { w }); };
  // (the arms against the legs, `g` how far: + the path-side arm forward and the other back, - the other way round; the
  // forearm coming toward us shortens a little, never below 0.86 of its length)
  const swing = (g: number): Pose => g >= 0
    ? { ...lo(pa, 16 * g, 26 * g), ...lo(po, 13 * g, 6 * g), [`f${pa}`]: 1 - 0.05 * g, [`u${po}`]: 1 - 0.04 * g } as Pose
    : { ...lo(po, 6 * g, 4 * g), ...lo(pa, 8 * g, 12 * g), [`f${po}`]: 1 + 0.14 * g, [`u${pa}`]: 1 + 0.07 * g } as Pose;
  const beats: Beat<Ch>[] = [
    // the stars come out: eyes down at the first, then along the path
    b(0, 0.2, { hp: 9, hy: 4 * fc, ...lo(n, 2, 8), ...lo(f, 2, 8) }, 'drift'),
    b(0.16, 0.18, { hp: 2, hy: 10 * fc }, 'drift'),
    // to the far end, up the curve: the head up and round to it, a little "oh": shoulders up a hair, taller
    b(0.32, 0.16, { hp: -9, hy: 15 * fc, hr: -2 * S.out[pa], s0: 3, s1: 3, tall: 1.012 }, 'soft'),
    // the swallow: a small dip of the chin and back
    b(0.6, 0.06, { hp: -4, py: 1 * k, press: 0.015 }, 'soft'), b(0.66, 0.1, { hp: -8, py: 0, press: 0 }, 'soft'),
    // to you; the decision: one firm nod
    b(0.74, 0.16, { hy: 0, hp: 0, hr: 0, s0: 0, s1: 0, tall: 1 }, 'soft'),
    b(0.9, 0.06, { hp: 10, py: 1 * k }, 'snap'), b(0.96, 0.1, { hp: -1, py: 0 }, 'soft'),
  ];
  if (kind === 'firm') beats.push(
    // weight back and down into the back leg, leaning away from the way, a turn towards it
    b(1.0, 0.14, { px: -8 * k * fc, py: 8 * k, press: 0.06, tall: 0.95, bend: -5 * fc, twist: 8 * fc, hp: 6, hy: 6 * fc, ...swing(-0.4), ...foot(T, 0, 0, 0) }, 'soft'),
    // the knee comes up high, the body rises after it and the chest starts to lead
    b(1.14, 0.14, { ...foot(L, STEP * 0.42, 30, 38), ...foot(T, STEP * 0.03, 2, 18), px: STEP * 0.25 * fc, py: -5 * k, press: 0, tall: 1.03, bend: 9 * fc, twist: 14 * fc, hp: 6, hy: 7 * fc, ...swing(-1) }, 'soft'),
    // the heel strikes day 1, toes up; the chest out over the front foot, the back heel already up and pushing
    b(land - 0.1, 0.1, { ...foot(L, STEP, 1, -14), px: STEP * 0.6 * fc, py: 1 * k, tall: 1.01, bend: 13 * fc, bend2: 3 * fc, hp: 9, ...foot(T, STEP * 0.22, 3, 36), ...swing(-0.85) }, 'soft'),
    // the weight lands in it, deep: hips well down, eyes hard on the star under his foot
    b(land, 0.08, { ...foot(L, STEP, 0, 0), px: STEP * 0.86 * fc, py: 11 * k, press: 0.08, tall: 0.93, bend: 7 * fc, bend2: 0, hp: 15, ...foot(T, STEP * 0.5, 4, 30), ...swing(-0.6) }, 'soft'),
    // up out of it, the back foot swinging through, the arms passing the other way
    b(land + 0.08, 0.09, { ...foot(T, STEP * 0.84, 6, 20), px: STEP * 0.98 * fc, py: -3 * k, press: 0, tall: 1.025, bend: 2 * fc, hp: 4, hy: 12 * fc, ...swing(1.2) }, 'soft'),
    // planted: the back foot down a little behind, feet apart (wide, firm)
    b(land + 0.17, 0.08, { ...foot(T, STEP - 10 * k, 0, 0), px: STEP * fc, py: 3 * k, press: 0.03, tall: 0.985, ...swing(0.3) }, 'soft'),
    b(land + 0.25, 0.14, { py: 0, press: 0, tall: 1, bend: 0, hp: -6, hy: 13 * fc, ...lo(n, 2, 6), ...lo(f, 2, 6) }, 'soft'),
  );
  else if (kind === 'light') beats.push(
    // up onto her toes, a little taller, the arms lifting a hair from the sides
    b(1.0, 0.14, { py: -7 * k, tall: 1.045, bend: 3 * fc, twist: 6 * fc, hp: 3, hy: 6 * fc, hr: 4 * S.out[pa], ...foot(L, 0, 4, 24), ...foot(T, 0, 4, 24), ...lo(pa, 8, 14), ...lo(po, 8, 14) }, 'soft'),
    // a quick light step: the knee up, the body after it, still on the toes of the back foot
    b(1.14, 0.12, { ...foot(L, STEP * 0.45, 16, 28), ...foot(T, STEP * 0.05, 5, 30), px: STEP * 0.3 * fc, py: -8 * k, tall: 1.04, bend: 7 * fc, twist: 12 * fc, hp: 6, hy: 7 * fc, hr: 0, ...swing(-0.7) }, 'soft'),
    // the toes reach day 1 first, the chest leading over them
    b(land - 0.08, 0.08, { ...foot(L, STEP, 2, 18), px: STEP * 0.7 * fc, py: -3 * k, tall: 1.02, bend: 9 * fc, hp: 8, ...foot(T, STEP * 0.3, 5, 34), ...swing(-0.6) }, 'soft'),
    // down onto it lightly: a small give, the heel settling, the back foot already off the floor
    b(land, 0.07, { ...foot(L, STEP, 0.5, 6), px: STEP * 0.9 * fc, py: 2.5 * k, press: 0.025, tall: 0.985, bend: 4 * fc, hp: 13, ...foot(T, STEP * 0.6, 6, 26), ...swing(-0.3) }, 'soft'),
    // the back foot through, and up again (she rises, the step has a spring in it)
    b(land + 0.07, 0.08, { ...foot(L, STEP, 0, 0), ...foot(T, STEP * 0.92, 5, 18), px: STEP * fc, py: -6 * k, press: 0, tall: 1.035, bend: 0, hp: 3, hy: 12 * fc, ...foot(L, STEP, 2.5, 16), ...swing(0.7) }, 'soft'),
    b(land + 0.15, 0.1, { ...foot(T, STEP, 2.5, 16), py: -4 * k, tall: 1.02, ...swing(0.2) }, 'soft'),
    b(land + 0.25, 0.12, { ...foot(L, STEP, 0, 0), ...foot(T, STEP, 0, 0), py: 0, tall: 1, hp: -6, hy: 13 * fc, ...lo(n, 2, 6), ...lo(f, 2, 6) }, 'soft'),
  );
  else if (kind === 'hop') beats.push(
    // down into a crouch, leaning in, both arms back
    b(1.0, 0.14, { px: -2 * k * fc, py: 13 * k, press: 0.09, tall: 0.92, bend: 11 * fc, twist: 8 * fc, hp: 6, hy: 6 * fc, ...lo(pa, -12, -6), ...lo(po, 22, 12) }, 'soft'),
    // off both feet, stretched, the arms flung forward and up
    b(1.14, 0.1, { ...foot(L, STEP * 0.12, 3, 30), ...foot(T, STEP * 0.08, 3, 30), px: STEP * 0.15 * fc, py: -5 * k, press: -0.03, tall: 1.05, bend: 6 * fc, hp: 4, ...lo(pa, 64, 30), ...lo(po, 40, 24) }, 'soft'),
    // in the air: knees up under him, eyes on the star he is coming down on
    b(1.24, 0.12, { ...foot(L, STEP * 0.62, 26, 32), ...foot(T, STEP * 0.48, 22, 36), px: STEP * 0.58 * fc, py: -27 * k, press: 0, tall: 1.02, bend: 5 * fc, hp: 10, ...lo(pa, 56, 26), ...lo(po, 34, 20) }, 'soft'),
    // both feet down on day 1, the body still going
    b(land - 0.06, 0.06, { ...foot(L, STEP, 0, 0), ...foot(T, STEP, 0, 0), px: STEP * 0.96 * fc, py: 1 * k, tall: 1 }, 'soft'),
    // too far: he pitches forward onto his toes past the star, arms thrown out to save it
    b(land, 0.08, { ...foot(L, STEP, 1, 16), ...foot(T, STEP, 1, 16), px: (STEP + 12 * k) * fc, py: 8 * k, press: 0.07, tall: 0.94, bend: 17 * fc, hp: 12, ...lo(pa, 84, 20), ...lo(po, 58, 30) }, 'soft'),
    b(land + 0.08, 0.1, { px: (STEP + 14 * k) * fc, py: 4 * k, press: 0.03, tall: 0.98, bend: 19 * fc, hp: 7, ...lo(pa, 104, 36), ...lo(po, 78, 44) }, 'soft'),
    // caught: back onto his heels, a lean back, the arms come down
    b(land + 0.18, 0.1, { ...foot(L, STEP, 0, 0), ...foot(T, STEP, 0, 0), px: (STEP - 2 * k) * fc, py: 2 * k, press: 0.01, tall: 0.99, bend: -5 * fc, hp: -2, ...lo(pa, 20, 16), ...lo(po, 18, 16) }, 'soft'),
    b(land + 0.3, 0.12, { px: STEP * fc, py: 0, press: 0, tall: 1, bend: 0, hp: -6, hy: 13 * fc, ...lo(n, 2, 6), ...lo(f, 2, 6) }, 'soft'),
  );
  else beats.push(
    // a small step back into herself, eyes down on day 1, weighing it up
    b(1.0, 0.14, { px: -3 * k * fc, py: 3 * k, press: 0.02, bend: -2 * fc, twist: 6 * fc, hp: 12, hy: 8 * fc, ...lo(pa, 6, 10), ...lo(po, 6, 10) }, 'soft'),
    // the foot goes out over the star and hovers, the weight held back, the arms a little out for balance
    b(1.14, 0.18, { ...foot(L, STEP * 0.82, 14, 20), ...foot(T, 0, 0, 0), px: STEP * 0.1 * fc, py: 1 * k, press: 0, bend: -6 * fc, twist: 10 * fc, hp: 19, ...lo(pa, 18, 22), ...lo(po, 18, 22) }, 'soft'),
    // her toes try it (it glimmers), lift a hair; a little weight on it, testing
    b(tap, 0.06, { ...foot(L, STEP, 1, 22), hp: 21 }, 'soft'),
    b(tap + 0.06, 0.08, { ...foot(L, STEP * 0.92, 7, 18), hp: 18 }, 'soft'),
    b(tap + 0.14, 0.1, { ...foot(L, STEP, 0, 4), px: STEP * 0.3 * fc, py: 3 * k, press: 0.02, hp: 16 }, 'soft'),
    // it holds: she commits, the chest going over the front foot now
    b(land - 0.12, 0.12, { px: STEP * 0.68 * fc, py: 0, press: 0, tall: 1.01, bend: 8 * fc, hp: 10, ...foot(L, STEP, 0, 0), ...foot(T, STEP * 0.2, 2, 30), ...swing(-0.5) }, 'soft'),
    b(land, 0.08, { px: STEP * 0.88 * fc, py: 4 * k, press: 0.035, tall: 0.98, bend: 3 * fc, hp: 13, ...foot(T, STEP * 0.5, 4, 28), ...swing(-0.3) }, 'soft'),
    b(land + 0.08, 0.09, { ...foot(T, STEP * 0.9, 4, 18), px: STEP * fc, py: -2 * k, press: 0, tall: 1.015, bend: 0, hp: 3, hy: 12 * fc, ...swing(0.6) }, 'soft'),
    b(land + 0.17, 0.08, { ...foot(T, STEP, 0, 0), py: 1.5 * k, press: 0.015, tall: 0.995, ...swing(0.15) }, 'soft'),
    b(land + 0.25, 0.14, { py: 0, press: 0, tall: 1, hp: -6, hy: 13 * fc, ...lo(n, 2, 6), ...lo(f, 2, 6) }, 'soft'),
  );
  beats.push(
    // following the light up the path to the seventh
    b(land + 0.4, 0.12, { hp: -12, hy: 14 * fc }, 'soft'), // (under SWAP: the head's first drawing, both eyes whole; the eyes do the rest)
    // turned to the path, the head back to you over the shoulder
    b(turn, 0.24, { twist: 30 * fc, bend2: 3 * fc, hy: -24 * fc, hp: 0, hr: 3 * S.out[pa] }, 'soft'),
  );
  const hands: Moment['hands'] = [[[0, 'loose']], [[0, 'loose']]];
  let top: [number, 0 | 1 | 2 | 3][] = [[0, 0]], farTop: [number, 0 | 1 | 2 | 3][] = [[0, 0]];
  const setHand = (i: 0 | 1, at: number, h: HandShape) => { hands[i].push([at, h]); };
  // ---- each their own "coming?", then each settles in their own way (coordinator 2026-12-25: never stand and point)
  const settle: number[] = []; // (when the star under the foot is pressed: the boy's bounces)
  if (who === 'man') {
    // "this way": an open hand out ahead along the path with a nod that way; then sure of it: he squares up to you, both fists
    // go to his hips, elbows out, and the weight settles over one leg; the chin lifts once
    // (fists on the hips as day 7's man has one: the upper arm out wide, the forearm down to the hip, the wrist turned in)
    const sh = STEP * fc + onHip(R, S, -fc, 0.35).px!;
    beats.push(
      b(e(2.02), 0.16, { ...armTo(S, pa, 52, 86, { w: 4, f: 0.94 }), ...lo(po, 3, 8) }, 'soft'),
      b(e(2.16), 0.08, { hy: -14 * fc, hp: 8 }, 'soft'),
      b(e(2.3), 0.18, { ...armTo(S, 0, 70, -26, { w: -24 }), ...armTo(S, 1, 70, -26, { w: -24 }), ...onHip(R, S, -fc, 0.35), px: sh, twist: 6 * fc, hy: -10 * fc, hp: 1 }, 'soft'),
      b(e(2.5), 0.07, { hp: -5 }, 'soft'), b(e(2.57), 0.09, { hp: -2 }, 'soft'),
    );
    setHand(pa, e(2.06), 'flat'); setHand(0, e(2.38), 'fist'); setHand(1, e(2.38), 'fist');
  } else if (who === 'woman') {
    // "come": the near hand out at the waist, open and up, and the fingers curl back toward herself twice, the weight easing back
    // onto her heel with each, the head tilting to it
    beats.push(
      b(e(2.0), 0.18, { ...armTo(S, n, 28, 98, { w: 30, f: 0.9 }) }, 'soft'),
      b(e(2.22), 0.1, { ...armTo(S, n, 27, 104, { w: 58, f: 0.9 }), px: (STEP - 4 * k) * fc, hp: 3, hr: 3 * S.out[n] }, 'soft'),
      b(e(2.34), 0.08, { ...armTo(S, n, 28, 100, { w: 32, f: 0.9 }), px: (STEP - 1 * k) * fc, hp: 1 }, 'soft'),
      b(e(2.44), 0.1, { ...armTo(S, n, 27, 105, { w: 60, f: 0.9 }), px: (STEP - 5 * k) * fc, hp: 4, hr: 5 * S.out[n] }, 'soft'),
      b(e(2.56), 0.12, { hp: 1 }, 'soft'),
    );
    setHand(n, e(2.06), 'flat'); setHand(n, e(2.24), 'half'); setHand(n, e(2.35), 'flat'); setHand(n, e(2.46), 'half');
  } else if (who === 'boy') {
    // he tests it: eyes down at the star under his feet, hands out a little for balance, two bounces on it (it gives under each
    // one and glows), then up at you with a grin and a small fist down at his side: it holds
    settle.push(e(2.18), e(2.38));
    beats.push(
      b(e(1.98), 0.1, { ...lo(pa, 16, 22), ...lo(po, 16, 22), py: 5.5 * k, press: 0.045, tall: 0.96, hp: 16, hy: -10 * fc }, 'soft'),
      b(e(2.08), 0.1, { py: -5.5 * k, press: -0.012, tall: 1.03, ...foot(L, STEP, 4, 26), ...foot(T, STEP, 4, 26), ...lo(pa, 22, 26), ...lo(po, 22, 26) }, 'soft'),
      b(e(2.18), 0.08, { py: 6.7 * k, press: 0.06, tall: 0.955, ...foot(L, STEP, 0, 0), ...foot(T, STEP, 0, 0), ...lo(pa, 14, 20), ...lo(po, 14, 20) }, 'soft'),
      b(e(2.28), 0.09, { py: -4 * k, press: -0.008, tall: 1.02, ...foot(L, STEP, 3, 20), ...foot(T, STEP, 3, 20) }, 'soft'),
      b(e(2.38), 0.08, { py: 4 * k, press: 0.04, tall: 0.975, ...foot(L, STEP, 0, 0), ...foot(T, STEP, 0, 0) }, 'soft'),
      b(e(2.46), 0.12, { py: 0, press: 0, tall: 1, hp: -3, hy: -22 * fc, ...lo(pa, 4, 8), ...armTo(S, po, 20, 66, { w: 4 }) }, 'soft'),
    );
    setHand(po, e(2.5), 'fist');
  } else {
    // her glasses settled at the frame with the near hand; then she looks down at her own foot on the star, the toes lift once
    // and set down again, a small smile at it; last, the eyes come up to you, smiling
    const hd = R.rest.seat, at = (dy: number): [number, number] => [hd[0] + STEP * fc + sx(n) * 44 * k, hd[1] - dy * k];
    // (the push is unwrapped to the first reach: the two can come back a turn apart, and the arm would spin between them)
    const rn = restArm(R, S, n), wrapTo = (v: number, near: number) => v + 360 * Math.round((near - v) / 360);
    const ag = reach(R, S, n, aim('gl', e(2.14), n, at(16)), false, true), ag2 = reach(R, S, n, aim('gl2', e(2.3), n, at(20)), false, true).map((v, j) => v + 360 * Math.round((ag[j] - v) / 360)) as [number, number];
    beats.push(
      b(e(1.98), 0.16, { ...armTo(S, n, ag[0], ag[1], { w: -10 }) }, 'soft'),
      b(e(2.18), 0.1, { ...armTo(S, n, ag2[0], ag2[1], { w: -6 }), hp: -2 }, 'soft'),
      // (the hand leaves the glasses out to her side, past the scarf's edge, before it drops: across the scarf it read as a loose hand)
      // (both turns taken the same way round as the push: out past 90 degrees, never back across her front)
      b(e(2.27), 0.08, { ...armTo(S, n, wrapTo(52, ag2[0] - 90), wrapTo(40, ag2[1] - 90), { w: -12 }) }, 'soft'),
      b(e(2.35), 0.1, { ...armTo(S, n, wrapTo(rn[0] + 3, ag2[0] - 150), wrapTo(rn[1] + 8, ag2[1] - 150)), ...(n === po ? {} : lo(po, 3, 6)) }, 'soft'), b(e(2.36), 0.14, { hp: 11, hy: -12 * fc }, 'soft'),
      b(e(2.46), 0.08, { ...foot(L, STEP, 2.5, -22) }, 'soft'), b(e(2.56), 0.08, { ...foot(L, STEP, 0, 0) }, 'soft'),
      b(e(2.68), 0.12, { hp: 4, hy: -22 * fc }, 'soft'),
    );
    setHand(n, e(2.04), 'pinch'); setHand(n, e(2.29), 'loose');
    if (n === f) farTop = [[0, 0], [e(1.98), 2], [e(2.46), 0]]; else top = [[0, 0], [e(1.98), 2], [e(2.46), 0]];
  }
  // ---- faces: along the path; brows up at the far end; to you, set; down at the star (each their own); up the path with
  // the light; back to you
  const down = ({ firm: F(0, 'set', { gaze: [0.3 * fc, 0.85], snap: true }), light: F(0, 'happy', { gaze: [0.3 * fc, 0.85], snap: true }), hop: F(0, 'excited', { gaze: [0.3 * fc, 0.85], snap: true }), careful: F(0, 'think', { gaze: [0.3 * fc, 0.9], snap: true }) })[kind];
  const faces: DayFace[] = [
    F(0, 'happy', { gaze: [0.35 * fc, 0.8] }), F(0, 'happy', { gaze: [0.6 * fc, 0.4] }),
    F(0, 'think', { gaze: [0.85 * fc, -0.6], snap: true, act: { mouth: 'part', lids: { l: [0, 0], r: [0, 0], arch: 1 } } }),
    F(0, kind === 'firm' ? 'set' : 'happy', { gaze: [0, 0], smile: true }), down, F(0, 'excited', { gaze: [0.8 * fc, -0.4], snap: true }),
    F(0, 'happy', { gaze: [-0.3 * fc, 0], smile: true, snap: true }),
    F(0, 'wow', { gaze: [0.45 * fc, 0.9], snap: true }), F(0, 'happy', { gaze: [0.15 * fc, 0.25], snap: true, act: { mouth: 'part' } }), F(0, 'set', { gaze: [0.3 * fc, 0.9], snap: true }),
    F(0, 'happy', { gaze: [0.15 * fc, 0.95], smile: true, snap: true }), F(0, 'happy', { gaze: [0.2 * fc, 0.9], smile: true, snap: true }),
    F(0, 'happy', { gaze: [0.15 * fc, 0.6], snap: true, act: { mouth: 'laugh' } }),
  ];
  const mood: [number, number][] = kind === 'hop' ? [[0, 0], [0.18, 1], [0.38, 2], [0.78, 3], [1.02, 4], [land + 0.02, 7], [land + 0.2, 8], [land + 0.34, 5], [e(1.98), 10], [e(2.1), 12], [e(2.18), 10], [e(2.29), 12], [e(2.38), 10], [e(2.47), 6]]
    : kind === 'careful' ? [[0, 0], [0.18, 1], [0.38, 2], [0.78, 3], [1.02, 4], [land - 0.12, 9], [land + 0.12, 5], [turn + 0.04, 6], [e(2.36), 11], [e(2.7), 6]]
    : [[0, 0], [0.18, 1], [0.38, 2], [0.78, 3], [1.02, 4], [land + 0.12, 5], [turn + 0.04, 6]];
  // ---- the stars: outlines (0-6) and what lights them (7-13)
  const lamps: NonNullable<Moment['lamps']> = [];
  const SIZE = 4.1;
  for (let j = 0; j < 7; j++) {
    const [x, y] = P(j), g = sz(j);
    lamps.push({ kind: 'outline', size: SIZE, front: 0, reach: 0, at: (t) => {
      const w = t - appear(j); if (w <= 0) return { x, y, turn: 0, grow: 0, glow: 0, flare: 0, fade: 0 };
      const pop = w < 0.12 ? popIn(w / 0.12) : 1, lit = bump(t, run(j), 0.1) + (j === 6 ? bump(t, blink, 0.08) : 0) + (j === 0 && kind === 'careful' ? 0.7 * bump(t, tap + 0.02, 0.06) : 0);
      return { x, y, turn: 0, grow: g * pop * (1 + 0.16 * lit), sx: 1, sy: flat(j), glow: 0, flare: 0, fade: Math.min(1, w / 0.08) };
    } });
  }
  for (let j = 0; j < 7; j++) {
    const [x, y] = P(j), g = sz(j);
    lamps.push({ kind: 'spark', size: SIZE, front: 0, reach: j === 0 ? 200 : 0, at: (t) => {
      if (j === 0) {
        // one real pop under the foot: up past its size, a quick squash, settled; its warm light falls on the shoes, the hem and,
        // faintly, the chin from below (a flare as the weight lands, then a steady glow; a little more with each press)
        const w = t - land, gl = kind === 'careful' ? bump(t, tap + 0.02, 0.07) : 0;
        if (w <= 0) return { x, y, turn: 0, grow: gl ? 0.9 : 0, sx: 1, sy: flat(0), glow: 0.3 * gl, flare: 0, fade: 0.45 * gl };
        const pop = w < 0.08 ? 1.5 * ss(w / 0.08) : 1 + 0.5 * Math.exp(-(w - 0.08) / 0.05) * Math.cos((2 * Math.PI * (w - 0.08)) / 0.22);
        const pr = settle.reduce((q, at) => q + bump(t, at + 0.03, 0.07), 0);
        const sq = 0.2 * Math.sin((2 * Math.PI * w) / 0.18) * Math.exp(-w / 0.1) + 0.2 * pr;
        const glow = 0.6 * ss(w / 0.06) + 0.45 * bump(t, land + 0.07, 0.1) + 0.12 * bump(t, run(0), 0.1) + 0.3 * pr;
        return { x, y, turn: 0, grow: pop * (1 + 0.1 * bump(t, run(0), 0.1)), sx: 1 + sq, sy: flat(0) * (1 - sq), glow, flare: 0, fade: Math.min(1, w / 0.03) };
      }
      const lit = bump(t, run(j), 0.1) + (j === 6 ? bump(t, blink, 0.08) : 0);
      return { x, y, turn: 0, grow: g * (0.9 + 0.22 * lit), sx: 1, sy: flat(j), glow: 0, flare: 0, fade: Math.min(1, lit) };
    } });
  }
  return { len, beats, faces, mood, hands, lamps, top, farTop, ground: [[0, 1]], ticks: kind === 'careful' ? [0.9, tap, land, blink] : [0.9, land, blink], hem: 0.45, drape: 0.85 };
}

// ---------------------------------------------------------------------------------------------------------------------------
// Lesson complete as a little film (Marwan 2026-12-26: the Kurdish man's acting and finish on our own man; about 2 s): he
// jumps onto the lesson stamp, lands on its knob with a THUMP (gritted, eyes squeezed, the stamp squashed flat, dust), the
// stamp springs him off laughing and tumbles aside, and he lands by the gold seal it printed, a hand open towards it, grinning
// at you. The stamp, the seal, the dust and the lines are props on bones of their own (`pic`), so a phone plays them too.

/** A body thrown from (x0, y0) to (x1, y1) in `T` seconds under gravity (picture units, y down): where it is `u` s after. */
const arc = (x0: number, y0: number, x1: number, y1: number, T: number, g = 2600) => {
  const vy = (y1 - y0 - 0.5 * g * T * T) / T;
  return (u: number) => ({ x: x0 + ((x1 - x0) * u) / T, y: y0 + vy * u + 0.5 * g * u * u, vy: vy + g * u });
};
/** `track` held at its first and last keys (no running on past them). */
const held = (keys: [number, number][]) => { const f = track(keys), a = keys[0][0], z = keys[keys.length - 1][0]; return (t: number) => f(Math.max(a, Math.min(z, t))); };
const clamp01 = (u: number) => Math.max(0, Math.min(1, u)), ease = (u: number) => { const q = clamp01(u); return q * q * (3 - 2 * q); };
/** The gold seal the stamp prints, lying on the floor (a wavy rim, a ring, the white check), about its middle. */
function sealArt(r: number): Pic {
  const ry = r * 0.42, n = 18, rim = Array.from({ length: n * 2 }, (_, i) => { const a = (i / (n * 2)) * Math.PI * 2, q = i % 2 ? 0.9 : 1; return `${(Math.cos(a) * r * q).toFixed(1)},${(Math.sin(a) * ry * q).toFixed(1)}`; }).join(' ');
  const tick = `M${-r * 0.42},${0}L${-r * 0.1},${ry * 0.38}L${r * 0.46},${-ry * 0.42}`;
  return { svg: `<ellipse cx="0" cy="${ry * 0.28}" rx="${r * 1.02}" ry="${ry * 1.05}" fill="#16243F" fill-opacity=".12"/><polygon points="${rim}" fill="#FFC83D" stroke="#6A3410" stroke-width="2.4" stroke-linejoin="round"/><ellipse cx="0" cy="0" rx="${r * 0.74}" ry="${ry * 0.74}" fill="#FFD966" stroke="#E29A30" stroke-width="2"/><ellipse cx="${-r * 0.22}" cy="${-ry * 0.3}" rx="${r * 0.32}" ry="${ry * 0.22}" fill="#FFF1A8" fill-opacity=".8"/><path d="${tick}" fill="none" stroke="#FFFFFF" stroke-width="${r * 0.17}" stroke-linecap="round" stroke-linejoin="round"/><path d="${tick}" fill="none" stroke="#B0601A" stroke-opacity=".35" stroke-width="1.4" transform="translate(0 1.6)"/>`, box: [-r - 4, -ry - 4, r * 2 + 8, ry * 2 + 10] };
}
/** A soft dust puff (three round clouds on a flat base), about the middle of its base. */
function puffArt(r: number): Pic {
  const c = [[-0.6, -0.35, 0.55], [0, -0.62, 0.72], [0.6, -0.35, 0.55]].map(([a, b, q]) => `<circle cx="${a * r}" cy="${b * r}" r="${q * r}"/>`).join('');
  return { svg: `<g fill="#FBFCFF" stroke="#B9C2D8" stroke-width="2.2">${c}</g><g fill="#FBFCFF">${c}</g><path d="M${-r * 1.05},${-r * 0.05}H${r * 1.05}" stroke="#FBFCFF" stroke-width="${r * 0.5}" stroke-linecap="round"/><path d="M${-r * 0.2},${-r * 0.9}a${r * 0.3},${r * 0.22} 0 0 1 ${r * 0.42},${-r * 0.04}" fill="none" stroke="#FFFFFF" stroke-width="2" stroke-linecap="round"/>`, box: [-r * 1.4, -r * 1.45, r * 2.8, r * 1.75] };
}
/** An impact line: a short tapered stroke pointing up from its foot (turned to point out). */
function lineArt(l: number, w: number): Pic {
  return { svg: `<path d="M${-w / 2},0L0,${-l}L${w / 2},0Z" fill="#8A93AE" stroke="#8A93AE" stroke-width="2" stroke-linejoin="round"/>`, box: [-w - 2, -l - 3, w * 2 + 4, l + 5] };
}
/** A small four-pointed glint (white core, gold rim). */
function glintArt(s: number): Pic {
  const p = `M0,${-s}Q${s * 0.16},${-s * 0.16} ${s},0Q${s * 0.16},${s * 0.16} 0,${s}Q${-s * 0.16},${s * 0.16} ${-s},0Q${-s * 0.16},${-s * 0.16} 0,${-s}Z`;
  return { svg: `<path d="${p}" fill="#FFF6C8" stroke="#E2A325" stroke-width="2" stroke-linejoin="round"/>`, box: [-s - 3, -s - 3, s * 2 + 6, s * 2 + 6] };
}
/** A soft round shadow on the floor. */
const shadeArt = (rx: number, ry: number, op: number): Pic => ({ svg: `<ellipse cx="0" cy="0" rx="${rx}" ry="${ry}" fill="#16243F" fill-opacity="${op}"/>`, box: [-rx - 1, -ry - 1, rx * 2 + 2, ry * 2 + 2] });

export function completeFilm(R: DayRig): Moment {
  const S = sides(R), fc = S.face, k = R.k, G = R.rest.ground, cx = R.rest.pelvis[0];
  const both = (a: number, bb: number, o: { w?: number; s?: number; u?: number; f?: number } = {}): Pose => ({ ...armTo(S, 0, a, bb, o), ...armTo(S, 1, a, bb, o) });
  // ---- the stage: the stamp a little ahead of him (a third of his height), where he lands at the end
  const KS = 0.32 * k, SH = 250 * KS, PAD = 85 * KS, SX = cx + 140 * fc, LX = 30 * fc, feetMid = (R.rest.ankle[0][0] + R.rest.ankle[1][0]) / 2;
  const ON = SX - feetMid; // (how far the body goes to stand with both feet on the knob)
  // ---- the clock (seconds)
  const T1 = 0.17, T2 = 0.56, T3 = 0.74, T4 = 1.24, LEN = 2.8;
  // the stamp's squash under him and its spring back (its height ×sy; its width the other way, keeping its bulk)
  const sy = held([[0, 1], [T2 - 0.005, 1], [T2 + 0.05, 0.68], [T2 + 0.12, 0.72], [T3 - 0.01, 0.8], [T3 + 0.05, 1.2], [T3 + 0.12, 0.94], [T3 + 0.2, 1.02], [T3 + 0.3, 1]]);
  const top = (t: number) => -SH * sy(t); // (the knob's top, from the floor)
  const hop1 = arc(0, 0, ON, -SH, T2 - T1), hop2 = arc(ON, top(T3), LX, 0, T4 - T3);
  const flight = (t: number): Flight => {
    if (t < T1) return { x: 0, y: 0, spin: 0, press: 0 };
    if (t < T2) { const p = hop1(t - T1), u = (t - T1) / (T2 - T1); return { x: p.x, y: p.y, spin: 7 * fc * Math.sin(Math.PI * u), press: -Math.min(0.06, (Math.abs(p.vy) / 900) * 0.06) }; }
    if (t < T3) return { x: ON, y: top(t), spin: 0, press: 0 };
    if (t < T4) { const p = hop2(t - T3), u = (t - T3) / (T4 - T3); return { x: p.x, y: p.y, spin: -15 * fc * Math.sin(Math.PI * Math.min(1, u * 1.15)), press: -Math.min(0.06, (Math.abs(p.vy) / 900) * 0.06) }; }
    return { x: LX, y: 0, spin: 0, press: 0 };
  };
  // ---- his poses
  // (the first picture already wants it: leaning in at the stamp, fists balled at his chest, eyes on it)
  const ready: Pose = { py: 5 * k, bend: 9 * fc, bend2: 4 * fc, hp: 9, ...armTo(S, 0, 22, -96), ...armTo(S, 1, -14, 112), s0: -2, s1: -2 };
  const crouch: Pose = { py: 23 * k, bend: 16 * fc, bend2: 6 * fc, hp: 13, ...armTo(S, 0, 52, 40), ...armTo(S, 1, -80, -66), s0: -4, s1: -4 };
  const launch: Pose = { py: -7 * k, tall: 1.06, bend: -3 * fc, bend2: -4 * fc, hp: -6, ...both(132, 166, { s: -10 }), ...armTo(S, 0, 116, 140), ...feet(R, S, -3, -3, 0, 0, 34, 34) };
  const tuck: Pose = { py: 0, tall: 1, bend: 5 * fc, hp: 4, ...both(124, 160, { s: -8 }), ...armTo(S, 0, 112, 150), ...feet(R, S, 34, 30, 4, 2, 40, 40) };
  const reachDown: Pose = { bend: 2 * fc, hp: 10, ...both(112, 150, { s: -4 }), ...feet(R, S, -2, -2, 12, -12, 18, 18) };
  const thump: Pose = { py: 21 * k, tall: 0.97, bend: 7 * fc, bend2: 2 * fc, hp: 6, ...both(98, 84, { s: -7 }), ...feet(R, S, 0, 0, 12, -12, 0, 0) };
  const recoil: Pose = { py: 18 * k, ...both(92, 70, { s: -4 }) };
  // (arms flung up and out in a wide V, the hands well clear of his face)
  const spring: Pose = { py: -9 * k, tall: 1.08, bend: -13 * fc, bend2: -8 * fc, hp: -15, ...both(140, 132, { s: -12, u: 1.04, f: 1.04 }), ...armTo(S, 0, 124, 112, { s: -12 }), ...feet(R, S, -4, -4, 8, -8, 36, 36) };
  const sail: Pose = { py: 0, tall: 1.02, bend: -10 * fc, bend2: -6 * fc, hp: -12, ...both(128, 124, { s: -9 }), ...armTo(S, 0, 116, 108, { s: -9 }), ...feet(R, S, 22, 14, 2, -6, 36, 30) };
  const brace: Pose = { bend: 3 * fc, bend2: 0, hp: 4, ...both(96, 110, { s: -3 }), ...feet(R, S, -2, -2, 0, 0, 16, 16) };
  const landed: Pose = { py: 17 * k, tall: 0.98, bend: 7 * fc, bend2: 2 * fc, hp: 5, ...both(78, 64, { s: -6 }), ...feet(R, S, 0, 0, 0, 0, 0, 0) };
  // (the weight onto the leg on the seal's side, the far hand on his hip, the near hand open towards the seal)
  const hipHand = reach(R, S, 0, [R.rest.pelvis[0] - 47, R.rest.pelvis[1] - 27], true), showHand = reach(R, S, 1, [R.rest.pelvis[0] + 74, R.rest.pelvis[1] - 8]);
  const present: Pose = { py: 0, tall: 1.012, bend: -2 * fc, hp: -3, hr: 5 * fc, ...onHip(R, S, fc, 0.8), ...armTo(S, 0, 80, 172, { w: 0 }), ...armTo(S, 1, showHand[0], showHand[1], { w: 16 }) };
  const beats: Beat<Ch>[] = [
    b(0, T1, crouch, 'soft'),
    b(T1, 0.08, launch, 'snap'),
    b(T1 + 0.1, 0.16, tuck, 'soft'),
    b(T2 - 0.12, 0.1, reachDown, 'soft'),
    b(T2, 0.05, thump, 'snap', { b0: 0.02, b1: 0.03, hp: 0.02 }),
    b(T2 + 0.07, 0.08, recoil, 'soft'),
    b(T3 - 0.02, 0.07, spring, 'snap'),
    b(T3 + 0.12, 0.18, sail, 'soft'),
    b(T4 - 0.13, 0.11, brace, 'soft'),
    b(T4, 0.06, landed, 'snap', { b0: 0.02, b1: 0.03, hp: 0.02 }),
    b(T4 + 0.1, 0.16, { py: 0, tall: 1, bend: 0, bend2: 0, hp: 0, ...both(56, 46) }, 'soft'),
    b(T4 + 0.24, 0.22, present, 'pop', { [`b1`]: 0.04, w1: 0.06 } as Partial<Record<Ch, number>>),
    // (and one more little pump of the fist: yes!)
    b(T4 + 0.64, 0.1, { ...armTo(S, 0, 68, 148), py: 3 * k }, 'soft'), b(T4 + 0.74, 0.16, { ...armTo(S, 0, 82, 174), py: 0 }, 'pop'),
    // (and he stays alive: a nod down at the seal, the fist easing, the weight settling, then back up to us)
    b(T4 + 0.98, 0.26, { hp: 6, hr: 2 * fc, py: 2 * k, ...armTo(S, 0, 76, 160) }, 'soft'), b(T4 + 1.3, 0.3, { hp: -2, hr: 5 * fc, py: 0, ...armTo(S, 0, 80, 168) }, 'soft'),
    // (the face opens wide as he leaves the stamp, then settles to a grin)
    b(T3 - 0.04, 0.08, { wide: 0.4, chin: 0.3, cheek: 0.35 }, 'pop'), b(T3 + 0.1, 0.2, { wide: 0, chin: 0, cheek: 0 }, 'soft'),
    b(T4 + 0.3, 0.2, { cheek: 0.45, wide: 0.2 }, 'soft'), b(T4 + 0.74, 0.12, { cheek: 0.6 }, 'pop'), b(T4 + 0.9, 0.2, { cheek: 0.45 }, 'soft'),
  ];
  const squeeze = shutEyes(R.f);
  const faces: DayFace[] = [
    F(0, 'excited', { gaze: [0.85 * fc, 0.8], act: { mouth: 'grin' } }),
    F(0, 'excited', { snap: true, gaze: [0.5 * fc, 0.95], act: { mouth: 'grin' } }),
    F(0, 'excited', { snap: true, act: { mouth: 'grit', lids: squeeze, low: [0.7, 0.7] } }),
    F(0, 'excited', { snap: true, gaze: [0.1 * fc, -0.6], act: { mouth: 'cheer', low: [0.35, 0.35] } }),
    F(0, 'happy', { gaze: [0, 0.05], act: { mouth: 'grin', low: [0.3, 0.3] } }),
    F(0, 'happy', { gaze: [0.75 * fc, 0.75], act: { mouth: 'grin', low: [0.3, 0.3] } }),
    F(0, 'happy', { gaze: [0, 0], act: { mouth: 'grin', low: [0.4, 0.4] } }),
  ];
  const mood: [number, number][] = [[0, 0], [T1 + 0.06, 1], [T2, 2], [T3 + 0.01, 3], [T4 + 0.22, 4], [T4 + 0.96, 5], [T4 + 1.32, 6]];
  const hands: Moment['hands'] = [
    [[0, 'fist'], [T2, 'open'], [T4 + 0.06, 'half'], [T4 + 0.26, 'fist']],
    [[0, 'fist'], [T2, 'open'], [T4 + 0.06, 'half'], [T4 + 0.26, 'open']],
  ];
  // ---- the props
  const V = new View(R.view.deg), still = { turn: 0, grow: 1, glow: 0, flare: 0 };
  const stampArt = (): Pic => ({ svg: stamp(V, [0, 0, 0], KS), box: [-PAD - 8, -SH - 10, PAD * 2 + 16, SH + 14] });
  // the stamp's fall: kicked by the spring, it tips over its far edge onto its side, a little hop as it goes, one bounce
  const tip = held([[0, 0], [T3 + 0.04, 0], [T3 + 0.2, 34], [T3 + 0.34, 92], [T3 + 0.42, 82], [T3 + 0.52, 90]]), lift = held([[0, 0], [T3 + 0.04, 0], [T3 + 0.16, 16], [T3 + 0.32, 0]]), slide = held([[0, 0], [T3 + 0.04, 0], [T3 + 0.34, 26], [T3 + 0.6, 30]]);
  const stampAt = (t: number) => {
    const th = tip(t) * fc, r = th * (Math.PI / 180), cxp = SX + fc * (PAD + slide(t)), dx = -fc * PAD;
    // (turned about its far bottom corner)
    return { ...still, x: cxp + dx * Math.cos(r), y: G + dx * Math.sin(r) - lift(t), turn: th, sx: 1 + (1 - sy(t)) * 0.75, sy: sy(t) };
  };
  const hx = (t: number) => cx + flight(t).x, hh = (t: number) => -flight(t).y;
  const lamps: Lamp[] = [
    // his own shadow on the floor (the floor's own stays where he stood): smaller and paler the higher he is
    { size: 1, front: 0, reach: 0, kind: 'pic', art: () => shadeArt(70 * k, 9 * k, 0.13), at: (t) => ({ ...still, x: hx(t), y: G, grow: 1 - Math.min(0.45, hh(t) / 360), fade: 1 - Math.min(0.55, hh(t) / 300) }) },
    // the stamp's shadow, staying on the floor
    { size: 1, front: 0, reach: 0, kind: 'pic', art: () => shadeArt(PAD * 1.25, 7 * k, 0.16), at: (t) => { const s = stampAt(t); return { ...still, x: s.x + fc * 0.5 * PAD * Math.sin((tip(t) * Math.PI) / 180), y: G, sx: s.sx * (1 + 0.5 * Math.sin((tip(t) * Math.PI) / 180)), fade: 1 - Math.min(0.6, lift(t) / 30) }; } },
    // the seal it printed, shown as the stamp lifts off it: it pops up out of the floor
    { size: 1, front: 0, reach: 0, kind: 'pic', art: () => sealArt(31 * k), at: (t) => { const u = (t - T3 - 0.1) / 0.24; return { ...still, x: SX, y: G, grow: u <= 0 ? 0.001 : popIn(Math.min(1, u)), fade: clamp01(u * 3) }; } },
    { size: 1, front: 0, reach: 0, kind: 'pic', art: stampArt, at: stampAt },
    // dust at the THUMP: left, right and in front, puffing out and fading
    ...([[-1, 0.9, 0], [1, 0.9, 0.02], [0, 0.75, 0.04]] as [number, number, number][]).map(([d, s, dl]): Lamp => ({ size: 1, front: 1, reach: 0, kind: 'pic', art: () => puffArt(23 * k * s), at: (t) => { const u = (t - T2 - dl) / 0.42; return { ...still, x: SX + d * (PAD + 10 + 34 * ease(u)), y: G + 3 + (d ? 0 : 6) - 6 * ease(u), grow: u <= 0 ? 0.001 : 0.35 + 0.8 * (1 - (1 - clamp01(u)) ** 3), fade: u <= 0 ? 0 : u < 0.55 ? 1 : 1 - (u - 0.55) / 0.45 }; } })),
    // impact lines at the stamp's base, out and up on both sides
    ...([[-1, -52], [-1, -76], [1, 52], [1, 76]] as [number, number][]).map(([d, a], j): Lamp => ({ size: 1, front: 1, reach: 0, kind: 'pic', art: () => lineArt(28 * k, 8 * k), at: (t) => { const u = (t - T2) / 0.2; const r = (a * Math.PI) / 180, o = PAD + 16 + 22 * ease(u); return { ...still, x: SX + d * 0 + Math.sin(r) * o, y: G - 10 - Math.cos(r) * o * 0.55 - (j % 2) * 6, turn: a, grow: u <= 0 ? 0.001 : 0.6 + 0.5 * ease(u), fade: u <= 0 || u >= 1 ? 0 : 1 - u * u }; } })),
    // glints on the seal: as it pops up, and again as he shows it
    ...([[T3 + 0.3, -0.55, -6, 7], [T4 + 0.42, 0.5, -10, 9]] as [number, number, number, number][]).map(([t0, dx, dy, s]): Lamp => ({ size: 1, front: 1, reach: 0, kind: 'pic', art: () => glintArt(s * k), at: (t) => { const u = (t - t0) / 0.36; return { ...still, x: SX + dx * 31 * k, y: G + dy * k, turn: 40 * u, grow: u <= 0 || u >= 1 ? 0.001 : Math.sin(Math.PI * u), fade: u <= 0 || u >= 1 ? 0 : 1 }; } })),
  ];
  return { len: LEN, beats, flight, faces, mood, hands, top: [[0, 0], [T1, 1], [T2 - 0.08, 0], [T3, 1], [T4 - 0.1, 0]], ground: [[0, 0]], ticks: [T1, T2, T4], lamps, hem: 0.7, drape: 0.75, start: ready };
}

// ---------------------------------------------------------------------------------------------------------------------------
// Day 7 as a little film (Marwan 2026-12-26: the rare one, bigger than lesson complete; about 4 s, the original man). He charges
// in a wide low stance, fists at his hips, and the seven day tiles light round him one by one in the air his effort lifts; at
// the seventh it gives out (the tiles go grey from the top down, the air ring fizzles, a drop of sweat flies) and he teeters on
// one foot, arms windmilling; he plants it, sinks deeper than before and bursts: a star jump in sweeps of gold wind and light
// from himself, the tiles flashing gold, his kufi popping up; the tiles fly together into the big 7, which slams down beside
// him, and he gives you a thumbs up, his other hand on his hip, his kufi landed crooked. Energy and wind from him: no flame
// on him, no halo, his eyes on you (never raised to a light). Every prop is on a bone of its own (`pic`).
/** Eyes squeezed shut for joy: the man's lid line low over the eye, pushed up by the cheeks (his beard below it); on the others and
 *  behind glasses it closes in the middle of the eye (low, beside the nose, it read as a moustache). */
const shutEyes = (f: DayRig['f']) => (f.glasses || f.body !== 0 ? { l: [0.56, 0.56] as [number, number], r: [0.56, 0.56] as [number, number], arch: 0.25, shut: true } : { l: [1, 1] as [number, number], r: [1, 1] as [number, number], arch: 0.5, shut: true });
const T7 = { c: '#FFC83D', d: '#E29A30', ink: '#6A3410', hi: '#FFF1A8' }, T7G = { c: '#D7DDE7', d: '#AEB6C4', ink: '#5D6676', hi: '#EEF1F6' };
/** The strokes of a chunky digit in a 10 × 14 box (round caps), so it never needs a font. */
const DIGIT: Record<number, string> = {
  1: 'M3,3.6L5.6,1.4V12.6', 2: 'M2.2,4.2Q2.4,1.3 5.2,1.3Q8.2,1.3 8.2,4.2Q8.2,6.2 5.4,8.8L2.2,12.6H8.6', 3: 'M2.4,2.4Q5,0.6 7.4,2Q8.8,4.6 5.2,6.6Q9,7.6 8.2,10.8Q6.4,13.8 2.2,12.2',
  4: 'M6.6,12.6V1.4L1.8,9.4H9', 5: 'M8.2,1.4H3.4L2.8,6.6Q5.2,5.2 7.2,6.2Q9,7.8 8.2,10.8Q6.4,13.8 2.2,12.2', 6: 'M7.6,1.6Q3,2.2 2.2,8.2Q2.2,12.8 5.3,12.8Q8.6,12.8 8.6,9.6Q8.6,6.2 5.3,6.2Q2.6,6.2 2.2,8.6',
  7: 'M2,1.6H8.6L4.4,12.6',
};
/** One day tile: a rounded tile with its darker edge below and its number, gold (lit) or grey (waiting); about its middle. */
function dayTileArt(day: number, lit: boolean, s: number): Pic {
  const T = lit ? T7 : T7G, w = 30 * s, h = 32 * s, r = 9 * s, e = 4 * s, num = lit ? '#FFFFFF' : '#8F97A6';
  const tile = (dy: number, fill: string) => `<rect x="${-w / 2}" y="${-h / 2 + dy}" width="${w}" height="${h}" rx="${r}" fill="${fill}" stroke="${T.ink}" stroke-width="${2.2 * s}"/>`;
  const dg = `<g transform="translate(${-5.3 * s * 1.45} ${-7 * s * 1.45}) scale(${s * 1.45})"><path d="${DIGIT[day]}" fill="none" stroke="${num}" stroke-width="2.7" stroke-linecap="round" stroke-linejoin="round"/></g>`;
  return { svg: tile(e, T.d) + tile(0, T.c) + `<rect x="${-w / 2 + 5 * s}" y="${-h / 2 + 4 * s}" width="${w * 0.36}" height="${4 * s}" rx="${2 * s}" fill="${T.hi}" fill-opacity=".9"/>` + dg, box: [-w / 2 - 3 * s, -h / 2 - 3 * s, w + 6 * s, h + e + 6 * s] };
}
/** The big 7 standing on the floor: about the middle of its foot. */
const sevenArt = (h: number): Pic => ({ svg: bigSeven(0, -h / 2 - 7 * h / 100, h), box: [-0.42 * h, -h - 0.16 * h, 0.84 * h, 1.2 * h] });
/** A soft round gold glow (its middle at 0, 0). */
const glowArt = (r: number, op: number): Pic => ({ svg: warmth('d7glow', 0, 0, r, op), box: [-r - 1, -r - 1, r * 2 + 2, r * 2 + 2] });
/** A sweep of gold wind and light up from the floor, its foot at 0, 0 (the burst). */
/** A streak of wind: a tapered white crescent with a pale sky edge, lying along x about its middle (the burst's whirl). */

/** A thin line of rising air, its foot at 0, 0. */
const airArt = (l: number, k: number): Pic => ({ svg: `<path d="M0,0V${-l}" stroke="#B8C6DE" stroke-width="${3.4 * k}" stroke-linecap="round"/><path d="M0,${-l * 0.2}V${-l * 0.8}" stroke="#FFFFFF" stroke-width="${1.6 * k}" stroke-linecap="round"/>`, box: [-4 * k, -l - 4 * k, 8 * k, l + 8 * k] });
const ringArt = (rx: number, ry: number): Pic => ({ svg: floorRing(0, 0, rx, ry), box: [-rx - 6, -ry - 6, rx * 2 + 12, ry * 2 + 12] });
const shockArt = (rx: number, ry: number, w: number): Pic => ({ svg: groundRing(0, 0, rx, ry, w), box: [-rx - w - 2, -ry - w - 2, (rx + w) * 2 + 4, (ry + w) * 2 + 4] });
const burstDustArt = (rx: number, ry: number): Pic => ({ svg: floorBurst(0, 0, rx, ry), box: [-rx - 2, -ry - 2, rx * 2 + 4, ry * 2 + 4] });
const sweatArt = (s: number): Pic => ({ svg: sweat(0, 0, s), box: [-7 * s, -10 * s, 14 * s, 17 * s] });

export function day7Film(R: DayRig): Moment {
  const S = sides(R), fc = S.face, k = R.k, G = R.rest.ground, cx = R.rest.pelvis[0], pel = R.rest.pelvis;
  const both = (a: number, bb: number, o: { w?: number; s?: number; u?: number; f?: number } = {}): Pose => ({ ...armTo(S, 0, a, bb, o), ...armTo(S, 1, a, bb, o) });
  const to = (i: 0 | 1, x: number, y: number, outside = true): Pose => { const q = reach(R, S, i, [pel[0] + x, pel[1] + y], outside); return armTo(S, i, q[0], q[1]); };
  const L0 = S.out[0] > 0 ? 0 : 1, R0 = (1 - L0) as 0 | 1; // (the arm on the picture's left, and on its right)
  // (under a long dress the legs stay under the cloth: smaller lifts and spreads, the dress hanging as one bell; nothing of the
  // legs' shape shows through it)
  const robed = R.f.body % 2 === 1, lg = (v: number, r: number) => (robed ? v * r : v);
  // (the arm and the leg on the 7's side, and the other ones: the 7 stands on the side the figure faces)
  const T7 = (fc > 0 ? R0 : L0) as 0 | 1, A7 = (1 - T7) as 0 | 1;
  const LR = R.rtl ? -1 : 1; // (the tiles count left to right, or right to left in Arabic: the body is mirrored, never the count)
  const ft = (yA: number, yT: number, xA: number, xT: number, toeA: number, toeT: number): Pose => feet(R, S, yA, yT, xA, xT, toeA, toeT); // (feet() mirrors them)
  // ---- the clock (seconds)
  const LEANR = -20, GRABT = 0, GRABA = -70, GRABB = -88;
  const LIT = [0.12, 0.27, 0.42, 0.57, 0.72, 0.87], TRY = 0.98, GIVE = 1.06, PLANT = 1.7, SINK = 1.82, UP = 2.22, PEAK = 2.52, DOWN = 2.84, SLAM = 3.06, HOP = 0.34, END = 4.66, LEN = 5.2;
  // (the joke after the slam: he walks over, leans on his 7, it tips, he catches it and stands it up again)
  const WALK = 3.5, STEP = 0.17, STRIDE = 36 * k, LEAN = WALK + 2 * STEP + 0.02, TIP = LEAN + 0.24, GRAB = TIP + 0.14, BACK = GRAB + 0.07, LET = BACK + 0.2;
  // ---- his poses
  const wide = (g: number, x0 = -16, x1 = 18) => feet(R, S, 0, 0, x0 * g, x1 * g, 0, 0);
  // (the first picture already pushes: low and wide, both fists up beside his head, elbows out: he pulls the power in; then he
  // drives both fists down and out into the strain)
  // (pose 1, the charge: leaning back, chest open, fists clenched out low at his sides; he pulls the power in)
  const gather: Pose = { py: 9 * k, px: 5 * fc * k, tall: 1.03, bend: -9 * fc, bend2: -7 * fc, hp: -12, hh: -2 * k, ...wide(1.25), ...both(62, 34), s0: 3, s1: 3 };
  // (pose 2, the strain: hunched over it, the head sunk between raised shoulders, knees pushing the robe out wide, fists clenched
  // out at his sides)
  const strain: Pose = { py: 24 * k, px: -3 * fc * k, tall: 0.88, bend: 9 * fc, bend2: 7 * fc, hp: 18, hh: 10 * k, ...wide(lg(2.75, 0.6)), ...both(50, 74), s0: -12, s1: -12 };
  const give: Pose = { py: 2 * k, tall: 1.02, bend: -5 * fc, bend2: -4 * fc, hp: -8, ...wide(0.6), ...armTo(S, A7, 100, 150), ...armTo(S, T7, 110, 160), s0: -3, s1: -3 };
  // (onto the foot on the picture's left, the other knee up, tipping over it; the arms windmilling round)
  const lift = (y: number, x: number): Pose => ({ ...feet(R, S, 0, 0, -10, 0, 0, 0), [`y${T7}`]: -lg(y, 0.15) * k, [`x${T7}`]: lg(x, 0.2) * fc * k, [`toe${T7}`]: lg(34, 0.4) } as Pose);
  const tipL = (a: number, px: number): Pose => ({ px: -px * k * fc, roll: a * fc, bend: 0.4 * a * fc, bend2: 0.5 * a * fc, hr: -0.5 * a * fc }); // (back, away from the side the figure faces)
  const teeter: Pose[] = [
    { py: 6 * k, ...tipL(9, 10), ...lift(24, 34), ...armTo(S, A7, 62, 44), ...armTo(S, T7, 118, 126) },
    { py: 8 * k, ...tipL(20, 20), ...lift(38, 56), ...armTo(S, A7, 150, 168), ...armTo(S, T7, 100, 108) },
    { py: 7 * k, ...tipL(12, 13), ...lift(30, 46), ...armTo(S, A7, 74, 52), ...armTo(S, T7, 122, 130) },
    { py: 6 * k, ...tipL(5, 6), ...lift(16, 30), ...armTo(S, A7, 120, 142), ...armTo(S, T7, 100, 104) },
  ];
  const plant: Pose = { py: 12 * k, px: 0, roll: 0, bend: 4 * fc, bend2: 2 * fc, hr: 0, hp: 4, ...wide(1.1), ...armTo(S, 0, 50, 30), ...armTo(S, 1, 50, 30) };
  // (the wind-up: low and wide, one fist cocked up beside his head, the other driven down at his side, leaning over it)
  // (pose 5, the wind-up: twisted to one side, all his weight on the foot on the picture's left, the other leg out light on its
  // toe, the spine curved over it, one fist cocked high, the other arm pulled down and back: a spring)
  const oneLeg = (y: number, x: number, toe: number): Pose => ({ ...feet(R, S, 0, 0, -6, 0, 0, 0), [`y${T7}`]: -y * k, [`x${T7}`]: lg(x, 0.4) * fc * k, [`toe${T7}`]: toe } as Pose);
  const sink: Pose = { py: lg(18, 0.6) * k, px: -10 * fc * k, twist: -30, roll: -10, bend: 9 * fc, bend2: 6 * fc, hp: 8, hr: 9, ...oneLeg(4, 46, 26), ...armTo(S, A7, 92, 164), ...armTo(S, T7, 34, 26), [`s${A7}`]: -6, [`s${T7}`]: 2 } as Pose;;
  const coil: Pose = { py: lg(22, 0.6) * k, px: -13 * fc * k, twist: -34, roll: -13, bend: 11 * fc, bend2: 8 * fc, hp: 10, hr: 11, ...oneLeg(6, 50, 30), ...armTo(S, A7, 100, 170), ...armTo(S, T7, 30, 20), [`s${A7}`]: -8, [`s${T7}`]: 3 } as Pose;;
  // (the burst: up out of the knees into a star, arms and legs flung wide, chest open, laughing at you)
  const star: Pose = { py: -4 * k, px: 0, twist: 0, roll: 0, hr: 0, tall: 1.06, bend: -5 * fc, bend2: -4 * fc, hp: -7, ...both(128, 138, { s: -9, u: 1.03, f: 1.03 }), ...(robed ? feet(R, S, 12, 12, -12, 14, 18, 18) : feet(R, S, 26, 26, -60, 62, 42, 42)) };
  const starTop: Pose = { py: -2 * k, tall: 1.04, ...both(132, 142, { s: -9 }), ...(robed ? feet(R, S, 14, 14, -14, 16, 20, 20) : feet(R, S, 32, 32, -68, 70, 48, 48)) };
  const brace: Pose = { py: 0, tall: 1, bend: 2 * fc, bend2: 0, hp: 3, ...both(112, 124, { s: -4 }), ...feet(R, S, 4, 4, -10, 12, 14, 14) };
  const landed: Pose = { py: 21 * k, tall: 0.98, bend: 7 * fc, bend2: 3 * fc, hp: 6, ...both(66, 44, { s: -5 }), ...wide(1) };
  const look7: Pose = { py: 3 * k, tall: 1, bend: -2 * fc, bend2: -1 * fc, hp: -5, hr: 4 * fc, ...both(40, 28), ...wide(0.8) };
  // (the 7 slams down and the floor bounces him: both feet off it, tucked, arms flung up, his face turned to the 7)
  const bounce: Pose = { py: -3 * k, tall: 1.04, roll: -4 * fc, bend: -6 * fc, bend2: -5 * fc, hp: -8, hr: 12 * fc, ...both(134, 126, { s: -7 }), ...armTo(S, T7, 140, 128, { s: -7 }), ...(robed ? feet(R, S, 10, 10, -10, 12, 16, 16) : feet(R, S, 18, 18, -18, 20, 34, 34)) };
  const touch: Pose = { py: 13 * k, tall: 0.98, roll: 0, bend: 3 * fc, bend2: 1 * fc, hp: 4, hr: 3 * fc, ...both(84, 70, { s: -3, w: 40 }), ...wide(0.85) };
  // (the weight onto the hip on the picture's right, that hand on it, the near hand's thumb up at you)
  const thumbUp: Pose = { py: 0, tall: 1.01, ...onHip(R, S, S.out[T7] < 0 ? 1 : -1, 0.85), hp: -2, ...to(T7, 56 * fc, -30), [`w${T7}`]: 0, ...armTo(S, A7, 72, 152), [`w${A7}`]: 80 * S.out[A7], ...wide(0.7, -12, 12) };
  // (each tile that lights lands on him: he sinks a little lower, the head further down between the shoulders, and shakes
  // harder from then on, so the failure is earned)
  const hits: Beat<Ch>[] = [1, 2, 3, 4, 5].flatMap((n) => {
    const T = LIT[n] + 0.03, lv = { py: (24 + 1.2 * n) * k, tall: 0.88 - 0.008 * n, hh: (10 + 1.4 * n) * k, s0: -12 - 1.6 * n, s1: -12 - 1.6 * n };
    return [b(T, 0.05, { ...lv, py: lv.py + (3 + 0.5 * n) * k, hh: lv.hh + 2.5 * k }, 'snap'), b(T + 0.06, 0.1, lv, 'soft')];
  });
  const tremble: Beat<Ch>[] = [];
  for (let t = 0.32, i = 0; t < TRY - 0.08; t += 0.05, i++) { const n = LIT.filter((l, j) => j >= 1 && l + 0.03 <= t).length, a = 0.35 + 0.5 * n; tremble.push(b(t, 0.05, { px: (i % 2 ? -a : a) * k, hr: (i % 2 ? -1 : 1) * (0.25 + 0.3 * n) }, 'soft')); }
  // (the joke: two side steps over to the 7, a cool lean on it with one elbow, the other hand on his hip)
  const walkArms: Pose = { py: 4 * k, tall: 1, roll: 0, bend: 1 * fc, bend2: 0, hp: -2, hr: 2 * fc, ...both(24, 14, { s: 0, w: 0 }) };
  const lean: Pose = { py: 3 * k, px: 9 * fc * k, roll: LEANR, bend: 5 * fc, bend2: 3 * fc, hp: -3, hr: 7 * fc, ...armTo(S, T7, 84, 160, { s: -6 }), ...to(A7, -56 * fc, -30), [`w${A7}`]: 0, ...ft(3, 0, -2, 16, 44, 0) };
  // (it tips away: his elbow goes with it, he falls in after it)
  const tipping: Pose = { px: 22 * fc * k, roll: LEANR * 1.8, bend: 9 * fc, bend2: 6 * fc, hr: 12 * fc, ...armTo(S, T7, 104, 150, { s: -9 }), ...armTo(S, A7, 40, 60), ...ft(6, 0, 4, 18, 30, 0) };
  // (both hands on it, a foot in, then leaning back to push it upright)
  const grab: Pose = { py: 8 * k, px: 26 * fc * k, roll: LEANR, twist: GRABT, bend: 7 * fc, bend2: 4 * fc, hp: -4, hr: 6 * fc, ...armTo(S, T7, 98, 104, { s: -6 }), ...armTo(S, A7, GRABA, GRABB, { s: -4 }), ...ft(0, 0, -6, 30, 0, 0) };
  const push: Pose = { py: 14 * k, px: 10 * fc * k, roll: -LEANR * 0.6, twist: GRABT, bend: -4 * fc, bend2: -3 * fc, hp: 2, hr: -2 * fc, ...armTo(S, T7, 94, 96, { s: -4 }), ...armTo(S, A7, GRABA - 6, GRABB - 6, { s: -3 }), ...ft(0, 0, -18, 26, 0, 0) };
  // (he lets go and holds his hands just off it: will it stay?)
  const hover: Pose = { py: 6 * k, px: 6 * fc * k, roll: 0, twist: 0, bend: -2 * fc, bend2: -1 * fc, hp: -2, hr: 3 * fc, ...armTo(S, T7, 80, 92, { s: -3 }), ...armTo(S, A7, -50, -78, { s: -2 }), ...wide(0.8) };
  const beats: Beat<Ch>[] = [
    b(0, 0.2, { ...gather, py: 19 * k }, 'soft'),
    b(0.2, 0.26, strain, 'soft'),
    ...hits,
    ...tremble,
    // (it tries for the seventh: he pushes once more, up on the effort)
    b(TRY - 0.06, 0.06, { py: 21 * k, px: 0, hr: 0, s0: -7, s1: -7, hh: 10 * k, tall: 0.88 }, 'soft'),
    // (it gives: the push goes out of him and he pops up off balance)
    b(GIVE, 0.09, give, 'snap'),
    b(GIVE + 0.1, 0.12, teeter[0], 'soft'), b(GIVE + 0.24, 0.16, teeter[1], 'soft'), b(GIVE + 0.42, 0.13, teeter[2], 'soft'), b(GIVE + 0.56, 0.1, teeter[3], 'soft'),
    b(PLANT, 0.07, plant, 'snap', { b0: 0.02, b1: 0.03 }),
    b(SINK, 0.24, sink, 'soft'), b(UP - 0.12, 0.1, coil, 'soft'),
    b(UP, 0.08, star, 'snap', { b0: 0.02, b1: 0.03, hp: 0.02 }),
    b(PEAK - 0.12, 0.2, starTop, 'soft'),
    b(DOWN - 0.13, 0.11, brace, 'soft'),
    b(DOWN, 0.06, landed, 'snap', { b0: 0.02, b1: 0.03, hp: 0.02 }),
    b(DOWN + 0.1, 0.12, look7, 'soft'),
    // (the 7 slams down: the floor jolts him up into a little hop, and he lands)
    b(SLAM, 0.03, { py: 9 * k }, 'snap'), b(SLAM + 0.03, 0.07, bounce, 'snap', { b0: 0.02, b1: 0.03 }),
    b(SLAM + HOP - 0.14, 0.13, { ...feet(R, S, 6, 6, -14, 16, 18, 18), ...both(120, 136, { s: -4 }), ...armTo(S, T7, 70, 52, { s: -2 }) }, 'soft'),
    b(SLAM + HOP, 0.05, touch, 'snap', { b0: 0.02, b1: 0.03, hp: 0.02 }),
    // (the walk: side step, close, side step, close; a little dip as each foot lands)
    b(WALK, 0.12, walkArms, 'soft'),
    ...[0, 1].flatMap((i) => { const s0 = WALK + i * STEP; return [
      b(s0, 0.07, { [`x${T7}`]: 46 * fc * k, [`y${T7}`]: -9 * k, [`x${A7}`]: -42 * fc * k, [`toe${T7}`]: 24 } as Pose, 'soft'), b(s0 + 0.06, 0.04, { [`y${T7}`]: 0, [`toe${T7}`]: 0 } as Pose, 'soft'), b(s0 + 0.07, 0.05, { py: 7 * k }, 'soft'),
      b(s0 + 0.085, 0.07, { [`x${A7}`]: -14 * fc * k, [`y${A7}`]: -9 * k, [`x${T7}`]: 16 * fc * k, [`toe${A7}`]: 24 } as Pose, 'soft'), b(s0 + 0.14, 0.035, { [`y${A7}`]: 0, [`toe${A7}`]: 0 } as Pose, 'soft'), b(s0 + 0.15, 0.05, { py: 4 * k }, 'soft'),
    ]; }),
    b(LEAN, 0.12, lean, 'pop'),
    b(TIP, 0.16, tipping, 'drift'),
    b(GRAB, 0.06, grab, 'snap', { b0: 0.02, b1: 0.02 }),
    b(BACK, 0.2, push, 'soft'),
    b(LET, 0.08, hover, 'pop'),
    b(LET + 0.1, 0.08, { py: 10 * k, s0: 4, s1: 4 }, 'soft'), // (and breathes out)
    b(END, 0.24, thumbUp, 'pop', { [`b${A7}`]: 0.04, [`w${A7}`]: 0.06 } as Partial<Record<Ch, number>>),
    // (his kufi: popped up by the burst, turning; it lands crooked and stays so, giving a little wobble when the 7 lands)
    b(UP + 0.02, 0.12, { capY: 20 * k, cap: -18 }, 'pop'), b(PEAK, 0.18, { capY: 12 * k, cap: 22 }, 'soft'), b(DOWN, 0.07, { capY: 0, cap: 16, capX: 4 * k }, 'snap'),
    b(SLAM + 0.04, 0.08, { cap: 24, capY: 9 * k }, 'pop'), b(SLAM + HOP, 0.06, { cap: 18, capY: 0, capX: 5 * k }, 'snap'),
    // (the catch knocks it further askew, and so it stays)
    b(GRAB, 0.07, { cap: 36, capX: 9 * k, capY: 6 * k }, 'pop'), b(GRAB + 0.09, 0.1, { capY: 3 * k }, 'snap'),
    // (the face: the jaw and cheeks with each push, opening wide in the burst)
    b(UP - 0.02, 0.08, { wide: 0.4, chin: 0.35, cheek: 0.35 }, 'pop'), b(PEAK + 0.1, 0.2, { wide: 0.15, chin: 0.1 }, 'soft'), b(END, 0.2, { cheek: 0.45, wide: 0.2, chin: 0 }, 'soft'),
  ];
  const squeeze = shutEyes(R.f);
  const faces: DayFace[] = [
    F(0, 'excited', { gaze: [-0.3 * fc, -0.55], act: { mouth: 'grit', low: [0.45, 0.45] } }),
    F(0, 'excited', { snap: true, act: { mouth: 'grit', lids: squeeze, low: [0.7, 0.7] } }),
    F(0, 'excited', { snap: true, gaze: [0.65 * fc, -0.85], act: { mouth: 'grit', low: [0.3, 0.3] } }),
    F(0, 'wow', { snap: true, gaze: [0.45 * fc, -0.75], act: { mouth: 'gasp' } }),
    F(0, 'wow', { gaze: [-0.35 * fc, 0.55], act: { mouth: 'gasp' } }),
    F(0, 'excited', { snap: true, gaze: [0, 0.05], act: { mouth: 'grit', low: [0.55, 0.55] } }),
    F(0, 'excited', { snap: true, act: { mouth: 'grit', lids: squeeze, low: [0.75, 0.75] } }),
    F(0, 'excited', { snap: true, gaze: [0, 0.05], act: { mouth: 'cheer', low: [0.3, 0.3] } }),
    F(0, 'happy', { gaze: [0.8 * fc, -0.75], act: { mouth: 'grin', low: [0.3, 0.3] } }),
    F(0, 'happy', { gaze: [0, 0.3], act: { mouth: 'grin', low: [0.35, 0.35] } }),
    F(0, 'happy', { gaze: [0.7 * fc, -0.8], act: { mouth: 'grin', low: [0.3, 0.3] } }),
    F(0, 'happy', { gaze: [0, 0.3], act: { mouth: 'grin', low: [0.4, 0.4] } }),
    F(0, 'wow', { snap: true, gaze: [0.85 * fc, -0.45], act: { mouth: 'cheer' } }),
    // (13-17: the eyes pop open at each tile as it lights, up round him)
    ...[202, 236, 270, 304, 338].map((a) => F(0, 'excited', { snap: true, gaze: [0.8 * Math.cos((a * Math.PI) / 180) * LR, 0.8 * Math.sin((a * Math.PI) / 180)] as [number, number], act: { mouth: 'grit', low: [0.5, 0.5] } })),
    // (18 the cool lean, 19 it tips, 20 the push, 21 phew)
    F(0, 'happy', { gaze: [0, 0.3], act: { mouth: 'grin', lids: { l: [0.42, 0.5], r: [0.42, 0.5], arch: 0.1 }, low: [0.35, 0.35] } }),
    F(0, 'wow', { snap: true, gaze: [0.85 * fc, -0.25], act: { mouth: 'gasp' } }),
    F(0, 'excited', { snap: true, gaze: [0.8 * fc, -0.4], act: { mouth: 'grit', low: [0.6, 0.6] } }),
    F(0, 'happy', { act: { mouth: 'grin', lids: squeeze, low: [0.4, 0.4] } }),
  ];
  const mood: [number, number][] = [[0, 0], [0.22, 1], ...[1, 2, 3, 4, 5].flatMap((n): [number, number][] => [[LIT[n], 12 + n], [LIT[n] + 0.09, n < 4 ? 1 : 6]]), [TRY - 0.04, 2], [GIVE, 3], [GIVE + 0.3, 4], [PLANT + 0.06, 5], [SINK + 0.18, 6], [UP, 7], [DOWN + 0.1, 8], [SLAM + 0.02, 12], [SLAM + HOP + 0.04, 9], [LEAN + 0.04, 18], [TIP + 0.04, 19], [GRAB + 0.02, 20], [LET + 0.02, 21], [END + 0.02, 9], [END + 0.22, 11]];
  const handL: [number, HandShape][] = [[0, 'fist'], [GIVE, 'open'], [PLANT + 0.1, 'fist'], [UP, 'open'], [DOWN + 0.04, 'half'], [SLAM + 0.02, 'open'], [WALK + 0.04, 'half'], [LEAN + 0.03, 'hip'], [TIP + 0.04, 'open'], [END + 0.02, 'fist'], [END + 0.15, 'thumb']];
  const handR: [number, HandShape][] = [[0, 'fist'], [GIVE, 'open'], [PLANT + 0.1, 'fist'], [UP, 'open'], [DOWN + 0.04, 'half'], [SLAM + 0.02, 'open'], [WALK + 0.04, 'half'], [LEAN + 0.03, 'fist'], [TIP + 0.04, 'open'], [END + 0.06, 'hip']];
  const hands = (A7 === 0 ? [handL, handR] : [handR, handL]) as Moment['hands']; // (handL: the hand away from the 7)
  // ---- the flight: the burst throws him straight up (real gravity), he comes down where he stood
  const hop = arc(0, 0, 0, 0, DOWN - UP, 2400), hop2 = arc(0, 0, 0, 0, HOP - 0.03, 2600);
  const AWAY = 34 * k;
  const flight = (t: number): Flight => {
    // (the slam's hop carries him a step away from the 7, and he stays there: his open hands land clear of it)
    const sm = (v: number) => { v = Math.min(1, Math.max(0, v)); return v * v * (3 - 2 * v); };
    const away = (t: number) => -AWAY * fc * sm((t - SLAM - 0.03) / (HOP - 0.03)) + STRIDE * fc * (sm((t - WALK) / STEP) + sm((t - WALK - STEP) / STEP));
    if (t >= SLAM + 0.03 && t < SLAM + HOP) { const p = hop2(t - SLAM - 0.03); return { x: away(t), y: p.y, spin: 0, press: -Math.min(0.03, (Math.abs(p.vy) / 900) * 0.03) }; }
    if (t < UP || t >= DOWN) return { x: away(t), y: 0, spin: 0, press: 0 };
    const p = hop(t - UP); return { x: 0, y: p.y, spin: 0, press: -Math.min(0.05, (Math.abs(p.vy) / 900) * 0.05) };
  };
  // ---- the props
  // (a child's head is big for its body: its arc stands higher, so the top tile clears the head at the top of the jump; a long
  // sleeve's hand reaches further out at the top of the jump: the arc is wider round her)
  const still = { turn: 0, grow: 1, glow: 0, flare: 0 }, CX = cx + 4 * fc, CY = 42 - (R.kid ? 26 * k : 0), RX = (robed ? 176 : 158) * k, RY = (R.kid ? 186 : 160) * k, TS = 1.4 * k;
  const home = (j: number): [number, number] => { const a = ((LR > 0 ? 168 + j * 34 : 12 - j * 34) * Math.PI) / 180; // (1 to 7 the way the user reads, whichever way the figure faces)
    return [CX + Math.cos(a) * RX, CY + Math.sin(a) * RY]; };
  const S7 = 250 * k, X7 = cx + 206 * k * fc, top7 = G - 1.07 * S7; // (the big 7: where it stands, how tall)
  // (how far the 7 leans away under his elbow (degrees): slowly, then faster; held as he grabs it; pushed back up, rocking once)
  const tilt7 = (t: number) => {
    if (t < TIP) return 0; if (t < GRAB + 0.03) { const u = (t - TIP) / (GRAB + 0.03 - TIP); return 15 * fc * u * u; }
    if (t < BACK) return 15 * fc + 1.5 * fc * ease((t - GRAB - 0.03) / (BACK - GRAB - 0.03));
    if (t < LET) return 16.5 * fc * (1 - ease((t - BACK) / (LET - BACK)));
    const w = t - LET; return -3.2 * fc * Math.exp(-w / 0.09) * Math.sin((2 * Math.PI * w) / 0.22);
  };
  const fall7 = (t: number) => { const u = (t - (SLAM - 0.16)) / 0.16; return u <= 0 ? G - 520 * k : u < 1 ? G - 520 * k * (1 - u * u) : G; }; // (its foot as it falls)
  const bump = (t: number, at: number, w: number) => { const u = (t - at) / w; return u <= -1 || u >= 1 ? 0 : 0.5 + 0.5 * Math.cos(Math.PI * u); };
  // how lit each tile is: one by one, the seventh flickers and fails, they go grey from the top down (1 and 2 hold), back on
  // one by one as he sinks, all of them at the burst
  const litOf = (j: number, t: number) => {
    if (j === 6) return t >= UP ? 1 : 0.75 * bump(t, TRY + 0.02, 0.07) + 0.45 * bump(t, UP - 0.1, 0.08);
    const on = t >= LIT[j] ? ease((t - LIT[j]) / 0.05) : 0, out = j >= 2 ? ease((t - (GIVE + 0.02 + (5 - j) * 0.05)) / 0.05) : 0, back = j >= 2 ? ease((t - (SINK + 0.12 + (j - 2) * 0.06)) / 0.05) : 0;
    return t >= UP ? 1 : Math.max(0, on - out) + back;
  };
  // where each tile is: in its place round him (a slow bob), sagging while it is out, thrown outwards at the burst, then flying into the 7
  const tileAt = (j: number, t: number) => {
    const [hx, hy] = home(j), sag = j >= 2 && t > GIVE && t < SINK + 0.2 ? 10 * k * ease((t - GIVE - (5 - j) * 0.05) / 0.12) * (1 - ease((t - SINK - (j - 2) * 0.06) / 0.12)) : 0;
    const out = t > UP ? ease((t - UP) / 0.14) * (1 - ease((t - DOWN) / 0.1)) : 0, bob = 3 * k * Math.sin(2 * Math.PI * (0.9 * t + j / 7)), up = t > UP && t < DOWN ? 0.7 * flight(t).y : 0;
    let x = hx + (hx - CX) * 0.24 * out, y = hy + (hy - CY) * 0.3 * out + sag + bob + up, grow = 1;
    // (into the 7: all seven rush at it as it falls, faster and faster, and vanish into it, the last as it lands)
    const g0 = DOWN + 0.04 + j * 0.008, g1 = SLAM - 0.05 + j * (0.05 / 6), go = (t - g0) / (g1 - g0);
    if (go > 0) { const q = Math.min(1, go) ** 2.2, tc = Math.min(t, g1), tx = X7 + (j - 3) * 0.04 * S7, ty = fall7(tc) - (0.3 + 0.05 * j) * S7; x += (tx - x) * q; y += (ty - y) * q; grow = 1 - 0.55 * q; }
    const pop = j === 6 ? 0.25 * bump(t, TRY + 0.02, 0.07) : LIT[j] !== undefined ? 0.22 * bump(t, LIT[j] + 0.04, 0.06) + (j >= 2 ? 0.18 * bump(t, SINK + 0.16 + (j - 2) * 0.06, 0.06) : 0) : 0;
    return { x, y, grow: grow * (1 + pop + 0.3 * bump(t, UP + 0.04, 0.08)), turn: (j - 3) * 4 * LR + (sag ? (j % 2 ? 6 : -6) * (sag / (10 * k)) : 0), fade: go >= 1 ? 0 : 1 };
  };
  const tileLamps = (lit: boolean): Lamp[] => Array.from({ length: 7 }, (_, j): Lamp => ({ size: 1, front: 0, reach: 0, kind: 'pic', art: () => dayTileArt(j + 1, lit, TS),
    at: (t) => { const p = tileAt(j, t), w = (t - 0.02 * j) / 0.08; return { ...still, x: p.x, y: p.y, turn: p.turn, grow: p.grow * (w <= 0 ? 0.001 : Math.min(1, popIn(Math.min(1, w)))), fade: p.fade * (lit ? Math.min(1, litOf(j, t)) : litOf(j, t) >= 0.999 ? 0 : 1) }; } }));
  const power = (t: number) => t < GIVE ? Math.min(1, ease(t / 0.9)) * 0.75 + 0.25 * bump(t, TRY + 0.02, 0.07) - ease((t - GIVE + 0.03) / 0.06) : t < SINK ? 0 : Math.min(1, ease((t - SINK) / (UP - SINK)));
  const air = (t: number) => (t < GIVE ? ease(t / 0.15) : t < SINK ? 1 - ease((t - GIVE) / 0.12) : t < UP ? ease((t - SINK) / 0.15) : 1 - ease((t - UP) / 0.1));
  const lamps: Lamp[] = [
    // his shadow on the floor: smaller and paler the higher he is
    { size: 1, front: 0, reach: 0, kind: 'pic', art: () => shadeArt(74 * k, 10 * k, 0.13), at: (t) => { const hh = -flight(t).y; return { ...still, x: cx + flight(t).x, y: G, grow: 1 - Math.min(0.45, hh / 360), fade: 1 - Math.min(0.55, hh / 300) }; } },
    // the gold glow of the burst, behind him (under the 7): it blooms from his chest and stays as a soft warmth
    { size: 1, front: 0, reach: 0, kind: 'pic', art: () => glowArt(150 * k, 1), at: (t) => { const u = (t - UP) / 0.14, f = u > 0 ? 1 - 0.75 * ease((t - UP - 0.3) / 0.4) - 0.25 * ease((t - SLAM) / 0.5) : 0.35 * power(t);
      return { ...still, x: cx, y: 84 + flight(t).y, grow: u > 0 ? 0.45 + 0.7 * popIn(Math.min(1, u)) : 0.35 + 0.3 * power(t), fade: Math.max(0, f) }; } },
    // the big 7: falls from above, slams down beside him (squashed, springing back) and stands there
    { size: 1, front: 0, reach: 0, kind: 'pic', art: () => sevenArt(S7), at: (t) => {
      const u = (t - (SLAM - 0.16)) / 0.16; if (u <= 0) return { ...still, x: X7, y: G - 600, fade: 0 };
      const y = fall7(t), w = t - SLAM, sq = w > 0 ? 0.26 * Math.exp(-w / 0.07) * Math.cos((2 * Math.PI * w) / 0.24) : -0.12;
      const a = tilt7(t), r = (a * Math.PI) / 180, d = 0.085 * S7 * fc; // (about the far corner of its foot)
      return { ...still, x: X7 + d - d * Math.cos(r), y: y - d * Math.sin(r), turn: a, sx: 1 + sq * 0.6, sy: 1 - sq, fade: 1 };
    } },
    ...tileLamps(false), ...tileLamps(true),
    // the air his effort lifts: a flat ring at his feet and lines of rising air, both going out with the power and back
    { size: 1, front: 0, reach: 0, kind: 'pic', art: () => ringArt(70 * k, 13 * k), at: (t) => ({ ...still, x: cx, y: G - 2, grow: (0.8 + 0.2 * air(t)) * (1 + 0.04 * Math.sin(2 * Math.PI * 4 * t)), fade: air(t) }) },
    ...[-0.95, 0.95, -1.4, 1.45].map((d, j): Lamp => ({ size: 1, front: j < 2 ? 0 : 1, reach: 0, kind: 'pic', art: () => airArt(46 * k, k), at: (t) => {
      const ph = (t * 1.9 + j * 0.27) % 1; return { ...still, x: cx + d * 62 * k, y: G - 8 * k - ph * 170 * k, grow: 1, fade: air(t) * Math.sin(Math.PI * ph) * 0.9 };
    } })),
    // the fizzle: a gold wisp wilting into a grey puff at each side of the ring
    ...([-1, 1] as const).map((d): Lamp => ({ size: 1, front: 1, reach: 0, kind: 'pic', art: () => puffArt(30 * k), at: (t) => { const u = (t - GIVE - 0.02) / 0.5; return { ...still, x: cx + d * 66 * k, y: G - 4 - 18 * k * ease(u), grow: u <= 0 ? 0.001 : 0.7 + 0.4 * ease(u * 2), fade: u <= 0 || u >= 1 ? 0 : 1 - ease((u - 0.45) / 0.55) }; } })),
    // a drop of sweat flying off his brow as it gives
    { size: 1, front: 1, reach: 0, kind: 'pic', art: () => sweatArt(1.6 * k), at: (t) => { const u = t - GIVE - 0.04, a = arc(cx + 30 * fc * k, -30 * k, cx + 92 * fc * k, 40 * k, 0.5, 900)(Math.max(0, u)); return { ...still, x: a.x, y: a.y, turn: 30 * fc + 60 * fc * Math.min(1, u / 0.5), fade: u <= 0 || u > 0.5 ? 0 : 1 - ease((u - 0.3) / 0.2) }; } },
    // the burst: a shock racing out along the floor, dust thrown flat, sweeps of gold wind and light up round him
    { size: 1, front: 0, reach: 0, kind: 'pic', art: () => shockArt(80 * k, 16 * k, 10 * k), at: (t) => { const u = (t - UP) / 0.5; return { ...still, x: cx, y: G - 2, grow: u <= 0 ? 0.001 : 0.6 + 2.2 * ease(u), fade: u <= 0 || u >= 1 ? 0 : 1 - ease((u - 0.4) / 0.6) }; } },
    { size: 1, front: 1, reach: 0, kind: 'pic', art: () => burstDustArt(120 * k, 24 * k), at: (t) => { const u = (t - UP) / 0.4; return { ...still, x: cx, y: G, grow: u <= 0 ? 0.001 : 0.5 + 0.7 * ease(u), fade: u <= 0 || u >= 1 ? 0 : 1 - ease((u - 0.3) / 0.7) }; } },
    // sparkles: round him in the burst, then on the 7 as it lands
    ...([[UP + 0.06, -118, -40, 10], [UP + 0.1, 126, -10, 9], [UP + 0.16, -82, 120, 8], [UP + 0.2, 100, 140, 8], [UP + 0.26, 150, -120, 9], [SLAM + 0.04, 0, 0, 12], [SLAM + 0.2, 0, 0, 9], [LET + 0.12, 0, 0, 10]] as number[][]).map(([t0, dx, dy, s], j): Lamp => ({ size: 1, front: 1, reach: 0, kind: 'pic', art: () => glintArt(s * k), at: (t) => {
      const u = (t - t0) / 0.42, on7 = j >= 5, x = on7 ? X7 + [0.28, -0.2, 0.22][j - 5] * S7 : cx + dx * k, y = on7 ? top7 + [0.05, 0.45, 0.12][j - 5] * S7 : 96 + dy * k + flight(t0).y;
      return { ...still, x, y, turn: 50 * u, grow: u <= 0 || u >= 1 ? 0.001 : popIn(Math.min(1, u * 3)) * (1 - ease((u - 0.6) / 0.4)), fade: u <= 0 || u >= 1 ? 0 : 1 };
    } })),
    // the 7's landing: dust at its foot and shake lines at its sides
    ...([[-1, 0.9, 0], [1, 0.9, 0.02]] as [number, number, number][]).map(([d, s, dl]): Lamp => ({ size: 1, front: 0, reach: 0, kind: 'pic', art: () => puffArt(24 * k * s), at: (t) => { const u = (t - SLAM - dl) / 0.45; return { ...still, x: X7 + d * (0.36 * S7 + 34 * ease(u)), y: G + 2 - 6 * ease(u), grow: u <= 0 ? 0.001 : 0.6 + 0.5 * ease(u), fade: u <= 0 || u >= 1 ? 0 : 1 - ease((u - 0.4) / 0.6) }; } })),
    ...([[-1, -60], [-1, -84], [1, 60], [1, 84]] as [number, number][]).map(([d, a]): Lamp => ({ size: 1, front: 0, reach: 0, kind: 'pic', art: () => lineArt(30 * k, 8 * k), at: (t) => { const u = (t - SLAM) / 0.22, r = (a * Math.PI) / 180, o = 0.4 * S7 + 20 * ease(u); return { ...still, x: X7 + Math.sin(r) * o, y: top7 + 0.55 * S7 - Math.cos(r) * o * 0.4, turn: a, grow: u <= 0 ? 0.001 : 0.6 + 0.5 * ease(u), fade: u <= 0 || u >= 1 ? 0 : 1 - ease((u - 0.5) / 0.5) }; } })),
  ];
  // (the robe: one bell all through, flaring with the legs only in the air, back to a bell before he lands)
  // (open over the knees as he strains, a bell as he teeters and winds up, wide open in the star, back to a bell as he lands)
  const DR: [number, number][] = [[0, 0.6], [0.2, 0.6], [0.4, 0.55], [GIVE, 0.55], [GIVE + 0.08, 0.5], [GIVE + 0.16, 0.35], [PLANT - 0.04, 0.35], [PLANT + 0.06, 0.5], [SINK + 0.16, 0.45], [UP - 0.04, 0.45], [UP + 0.06, 0.05], [DOWN - 0.16, 0.05], [DOWN - 0.04, 0.75], [SLAM + 0.06, 0.75], [SLAM + 0.1, 0.55], [SLAM + HOP - 0.06, 0.55], [SLAM + HOP + 0.02, 0.75]];
  const drape = (t: number) => { let i = 0; while (i < DR.length - 1 && DR[i + 1][0] <= t) i++; if (i >= DR.length - 1) return DR[i][1]; const [a, va] = DR[i], [b2, vb] = DR[i + 1]; return va + (vb - va) * ease((t - a) / (b2 - a)); };
  // (the warm light from behind: it grows on his outline with the charge, dies when it gives, comes back, and at the burst it
  // rims him in gold, then goes, so he lands in his own colours)
  const rim = (t: number) => (t < UP ? 0 : Math.min(1, (t - UP) / 0.05) * (1 - ease((t - PEAK - 0.06) / 0.3)));
  const wind = (t: number) => (t < GIVE ? 3 * air(t) * Math.sin(2 * Math.PI * 6 * t) : t < UP ? 2 * air(t) * Math.sin(2 * Math.PI * 6 * t) : 0);
  return { len: LEN, beats, flight, faces, mood, hands, lamps, wind, top: [[0, 0], [GIVE, 1], [PLANT, 0], [UP, 1], [DOWN - 0.1, 0]], farTop: [[0, 0], [GIVE, 1], [PLANT, 0], [UP, 1], [DOWN - 0.1, 0]], ground: [[0, 0]], ticks: [LIT[1], LIT[3], LIT[5], GIVE, UP, DOWN, SLAM, SLAM + HOP, GRAB, LET], hem: robed ? 0.4 : 0.7, drape: robed ? (t: number) => Math.max(0.85, drape(t)) : drape, rim, start: gather };
}

export const MOMENTS: Record<string, (R: DayRig) => Moment> = { rest, complete4: completeFilm, day7orig: day7Film, five, ten, right, right2: rightV2, wrong, wrong2: wrongV2, complete, complete3: completeV3, flawless, flawless3: flawlessV3, kept, kept5: keptV5b, kept4: keptV4, fire7, fire7v2: fire7V2, promise };
