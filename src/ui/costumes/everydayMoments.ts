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
  const h: HandShape = R.who === 'man' || R.who === 'boy' ? 'fist' : 'rest';
  return { len: 4, beats: [], faces: [F(0, 'happy')], mood: [[0, 0]], hands: [[[0, h]], [[0, h]]] };
}

/** 5 in a row: up from under the screen in one breath, the arm sweeps out wide, the fist goes up at the top, and down out of
 *  sight again. No landing, no hang: the jump itself is the joy. */
function five(R: DayRig): Moment {
  const S = sides(R), n = S.near, f = S.far, base = restPose(R), fall = 330 * R.k, J = jump(fall, 8 * R.k, 22 * S.face, -5 * S.face, 7 * S.face);
  const T = J.up, end = J.len;
  const h0: HandShape = R.who === 'man' || R.who === 'boy' ? 'fist' : 'rest';
  // the body in the air: stretched up out of the push, tucked a little at the top, long again as it drops
  const toes = 34, knee = 18 * R.k;
  // the other arm swings out a little for balance, its hand softly curled (a woman's or a girl's: never splayed like a claw)
  const holds = R.who === 'woman' || R.who === 'girl', fa = (th: number, _hold: number) => S.arm(f, th);
  const beats: Beat<Ch>[] = [
    // rising: reaching up, the near arm already swinging out, the far arm trailing low behind
    b(0, 0.2, { bend: -4 * S.face, bend2: -3 * S.face, hp: -8, hr: -3 * S.face, toe0: toes, toe1: toes, y0: 6, y1: 6, [`a${n}`]: S.arm(n, 55), [`b${n}`]: S.arm(n, 80), [`a${f}`]: fa(25, 8), [`b${f}`]: fa(15, -4) } as Pose, 'pop'),
    // the sweep: out wide and open, the knees coming up under the robe
    b(0.14, 0.22, { [`a${n}`]: S.arm(n, 112), [`b${n}`]: S.arm(n, 135), [`w${n}`]: -10 * S.out[n], [`a${f}`]: fa(32, 10), [`b${f}`]: fa(50, -2), y0: -knee, y1: -knee * 0.7, x0: 8 * S.face, x1: 5 * S.face, toe0: 18, toe1: 22, bend: 2 * S.face, hp: -2, hy: 0 } as Pose, 'soft'),
    // the fist: it closes as the forearm folds straight up beside the head (never over the face), the body bunching under it
    b(T - 0.17, 0.12, { [`a${n}`]: S.arm(n, 96), [`b${n}`]: S.arm(n, 182), [`w${n}`]: 4 * S.out[n], [`s${n}`]: -5, bend: 4 * S.face, bend2: 3 * S.face, hr: 5 * S.out[n], hp: 2, [`a${f}`]: fa(30, 10), [`b${f}`]: fa(55, -2) } as Pose, 'snap', { [`b${n}`]: 0.035 }),
    b(T - 0.2, 0.2, { press: 0.025 }, 'soft'),
    // one pump at the very top: the fist rises a little more, the shoulder with it
    b(T - 0.03, 0.1, { [`a${n}`]: S.arm(n, 112), [`b${n}`]: S.arm(n, 176), [`s${n}`]: -9 } as Pose, 'pop'),
    // holding it high as it drops: the other arm floats up a little, the legs go long, the body stretches out of sight
    b(T + 0.1, 0.3, { [`a${n}`]: S.arm(n, 106), [`b${n}`]: S.arm(n, 172), [`s${n}`]: -4, press: 0, bend: 1 * S.face, bend2: 0, [`a${f}`]: fa(58, 12), [`b${f}`]: fa(88, 2), y0: 2, y1: 0, x0: 0, x1: 0, toe0: 28, toe1: 32, hp: -4, hr: 2 * S.out[n] } as Pose, 'soft'),
    // and on the way out the arm opens up into the air above him, the face settling into a smile: still moving as he goes
    b(T + 0.36, 0.42, { [`a${n}`]: S.arm(n, 128), [`b${n}`]: S.arm(n, 160), [`s${n}`]: -2, bend: -2 * S.face, bend2: -2 * S.face, [`a${f}`]: fa(70, 14), [`b${f}`]: fa(100, 6), hp: -7, toe0: 36, toe1: 38 } as Pose, 'drift'),
  ];
  void base;
  return {
    len: end + 0.05, beats, flight: J.flight, ground: [[0, 0]], ticks: [T - 0.04],
    faces: [F(0, 'excited'), F(0, 'laugh'), F(0, 'happy')],
    mood: [[0, 0], [T - 0.12, 1], [T + 0.25, 2]],
    hands: ((): Moment['hands'] => { const up: [number, HandShape][] = [[0, h0], [0.1, 'loose'], [0.15, 'open'], [T - 0.17, 'loose'], [T - 0.13, 'fist']], other: [number, HandShape][] = holds ? [[0, h0], [0.08, 'cup']] : [[0, h0]]; return n === 0 ? [up, other] : [other, up]; })(),
    top: [[0, 0], [T - 0.13, 1]],
  };
}

export const MOMENTS: Record<string, (R: DayRig) => Moment> = { rest, five };
