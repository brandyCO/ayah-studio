// Every moment as a small story the person acts, each its own (docs/moments.md). A moment is one move of 0.5 to 1.5 s:
// strong poses joined by short changes, the face changing with the pose, what hangs following late. Nothing waits on it.
import type { DayFace, DayRig, HandShape } from './everydayRig';
import { restPose, type Flight, type Moment, type Pose } from './everydayAct';
import type { Beat, Feel } from '../rig/act';
import type { Xp } from './common';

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
/** Both feet: up by `y` (units), forward by `x` along the way they face, the toes pointed down by `toe` degrees. */
const feet = (R: DayRig, S: ReturnType<typeof sides>, y0: number, y1: number, x0 = 0, x1 = 0, toe0 = 30, toe1 = 30): Pose => ({ y0: -y0 * R.k, y1: -y1 * R.k, x0: x0 * S.face * R.k, x1: x1 * S.face * R.k, toe0, toe1 });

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
 *  the woman rises with her hands together at her chest and opens them wide at the top, palms up ("there it is"), knees neat;
 *  the boy cartwheels through the air in his star, a whole turn;
 *  the girl kicks her feet up behind her with both fists up, then pushes her glasses up as she drops, proud of it. */
function ten(R: DayRig): Moment {
  const S = sides(R), n = S.near, f = S.far, fc = S.face, hs = Math.sign(R.dh) || 1, who = R.who;
  const lean = { man: [-8, 6], woman: [-4, 3], boy: [0, 0], girl: [6, -10] }[who], drift = { man: 22, woman: 12, boy: 30, girl: 16 }[who];
  const J0 = jump(380 * R.k, 112 * R.k, drift * fc, lean[0] * fc, lean[1] * fc), T = J0.up, end = J0.len;
  // the boy's whole turn, all of it while he is in view: upright as he comes in and as he goes, fastest at the top
  const J = who === 'boy' ? { ...J0, flight: (t: number): Flight => { const q = J0.flight(t), u = Math.max(0, Math.min(1, (t - 0.22) / (end - 0.46))); return { ...q, spin: -360 * fc * u * u * (3 - 2 * u) }; } } : J0;
  const grin = (t: number): Beat<Ch>[] => [b(t - 0.08, 0.07, { wide: 0.5, chin: 0.4, cheek: 0.3 }, 'pop'), b(t + 0.02, 0.18, { wide: 0, chin: 0, cheek: 0 }, 'soft')];
  const turnIn = who === 'boy' ? {} : { twist: 22 * hs, hy: 26 * hs };
  const beats: Beat<Ch>[] = [
    b(0, 0.2, { bend: -10 * fc, bend2: -7 * fc, hp: -14, tall: 1.08, ...turnIn, ...feet(R, S, -4, -4, -2, -2, 38, 38) } as Pose, 'pop'),
    // (the turn to face you: the head leads, the shoulders follow, the hips last)
    ...(who === 'boy' ? [] : [b(T - 0.3, 0.2, { twist: 0, hy: 0 } as Pose, 'soft', { hy: 0, twist: 0.04 })]),
    b(T + 0.16, 0.2, { bend: 5 * fc, bend2: 3 * fc, hp: 0, tall: 0.96, press: 0.03 }, 'soft'),
    b(T + 0.34, 0.3, { bend: -3 * fc, bend2: -3 * fc, hp: -8, tall: 1.05, press: 0, ...feet(R, S, -2, -2, 0, 0, 38, 40) } as Pose, 'soft'),
  ];
  let hands: Moment['hands'], faces: DayFace[], mood: [number, number][], top: [number, 0 | 1][] = [[0, 0]], tick = T - 0.1;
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
    beats.push(
      // hands together at her chest as she rises, then opened wide at the top, palms up
      b(0, 0.2, { ...armTo(S, n, 14, -58, { w: 10 }), ...armTo(S, f, 14, -54) }, 'pop'),
      b(0.24, 0.2, { ...armTo(S, n, 18, -70, { s: 3, w: 14 }), ...armTo(S, f, 18, -66, { s: 3 }), ...legs(R, S, [26, 6, 22], [26, 6, 22]) } as Pose, 'soft'),
      b(T - 0.12, 0.12, { ...armTo(S, n, 98, 112, { s: -6, w: -18 }), ...armTo(S, f, 96, 110, { s: -6 }), hp: -12, hr: 6 * S.out[n], ...legs(R, S, [30, 10, 18], [24, 4, 24]) } as Pose, 'pop'),
      b(T + 0.18, 0.4, { ...armTo(S, n, 70, 96, { s: -2, w: 0 }), ...armTo(S, f, 66, 92), hr: 3 * S.out[n], ...legs(R, S, [6, 2, 36], [4, 0, 36]) } as Pose, 'drift'),
      ...grin(T - 0.1),
    );
    hands = both([[0, 'loose'], [0.12, 'half'], [T - 0.12, 'open'], [T + 0.3, 'loose']], [[0, 'loose'], [0.12, 'half'], [T - 0.1, 'open'], [T + 0.32, 'loose']]);
    faces = [F(0, 'wow'), F(0, 'laugh'), F(0, 'happy')]; mood = [[0, 0], [T - 0.1, 1], [T + 0.34, 2]];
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
  return { len: end + 0.05, beats, flight: J.flight, ground: [[0, 0]], ticks: [tick], faces, mood, hands, top };
}

export const MOMENTS: Record<string, (R: DayRig) => Moment> = { rest, five, ten };
