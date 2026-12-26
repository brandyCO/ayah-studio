// What the pearl diver feels, moment by moment (celFace.ts takes him from one feeling to the next, celHead.ts draws it).
import type { Mood } from '../kit/celFace';
import { CROUCH, DOWN, FREE, GIVE, KNOCK, OFF, ON, STOP } from './pearldiver5';

const brows = (a: number, m: number, e: number, knit = 0): Mood => ({ in0: a, mid0: m, out0: e, in1: a, mid1: m, out1: e, knit }), eyes = (o: number, ir = 1): Mood => ({ eye0: o, eye1: o, ir });
const CLENCHED: Mood = { ms: 1, lo: 1, gaps: 1 };
export const MOODS: Record<string, Mood> = {
  // (it is his: glad and proud, never sly)
  proud: { in0: 2, mid0: 6, out0: 3, in1: 4, mid1: 9, out1: 5, gx: -0.08, gy: 0.05, low: 0.4, ...eyes(1.04), mw: 27, mc: 2.5, mu: 3.5, ml: 23, mk: 3, mx: 2, tongue: 0.85, jaw: 2.2 },
  look: { ...brows(3, 7, 3), gx: -0.9, gy: 0.2, low: 0.4, mw: 25, mc: 6, mu: 3, ml: 13, tongue: 0.4, jaw: 0.9 },
  plan: { ...brows(1, 7, 6), in1: 4, mid1: 12, out1: 9, gx: 0.8, low: 0.45, ...eyes(0.98), mw: 23, mc: 6, mu: 5, ml: 7, mk: 1.5, mx: 1 },
  try: { ...brows(-5, 0, 3, 2), slant: 0.35, gx: 0.6, gy: 0.1, low: 0.2, ...eyes(0.9), mw: 15, mc: -1, mu: 0.5, ml: 2.5, my: -1 },
  huh: { in0: 6, mid0: 14, out0: 9, in1: -7, mid1: -3, out1: 0, knit: 3, gx: -0.9, gy: 0.35, eye0: 1.12, eye1: 0.82, low: 0.1, mw: 11, mc: -2, mu: -0.5, ml: 3.5, mx: -3.5, mk: -2.5 },
  set: { ...brows(-10, -4, 4, 5), slant: 0.95, gx: 0.35, gy: 0.2, low: 0.3, ...eyes(0.98), mw: 18, mc: -4, mu: -1.5, ml: 0.5, jaw: 0.5 },
  push: { ...brows(-9, -2, 5, 5), ...eyes(0), tight: 1, low: 1, mw: 27, mc: 0, mu: -11, ml: 13, ...CLENCHED },
  whoa: { ...brows(11, 15, 9, -2), gx: 0.5, gy: -0.3, ...eyes(1.22, 0.62), mw: 14, mc: 0, mu: -6, ml: 26, mr: 1, up: 0.35, tongue: 0.35, jaw: 5.9, cu: 2.5 },
  oof: { ...brows(-8, -3, 3, 5), ...eyes(0), tight: 1, low: 0.9, mw: 21, mc: -7, mu: -7, ml: 11, ms: 0.6, lo: 0.9, gaps: 0.6, jaw: 1.4 },
  pant: { ...brows(9, 3, -3, 1), slant: -0.8, ...eyes(0.72), gy: -0.2, mw: 19, mc: -1, mu: 1, ml: 27, tongue: 1, up: 0.5, jaw: 5 },
  rest: { ...brows(6, 5, 0), ...eyes(0), mw: 17, mc: 3, mu: 3, ml: 9, tongue: 0.6, jaw: 1.4 },
  hear: { ...brows(3, 10, 7), ...eyes(1.06), gx: -0.2, gy: -1, mw: 8, mc: 0, mu: -1, ml: 6, mr: 0.6 },
  sees: { ...brows(13, 15, 7, -2), gy: -1, ...eyes(1.25, 0.55), mw: 22, mc: -9, mu: -6, ml: 22, ms: 0.5, tongue: 0.4, up: 0.8, jaw: 5.4, cu: 2.5 },
  alarm: { ...brows(12, 14, 7, -1), gx: -0.8, gy: 0.3, ...eyes(1.24, 0.58), mw: 17, mc: -3, mu: -5, ml: 18, mr: 0.6, ms: 0.4, tongue: 0.4, up: 0.7, jaw: 3.4, cu: 2 },
  go: { ...brows(-6, 1, 6, 4), slant: 0.5, gx: 0.2, gy: -0.4, ...eyes(1.06, 0.85), low: 0.3, mw: 25, mc: 1, mu: -9, ml: 10, ...CLENCHED },
  down: { ...brows(9, 13, 7), gx: -0.2, gy: 1, ...eyes(1.16, 0.8), mw: 13, mc: 0, mu: -4, ml: 20, mr: 0.9, up: 0.4, tongue: 0.3, jaw: 4, cu: 2 },
  run: { ...brows(12, 8, -1, 1), slant: -0.35, gx: -0.4, gy: 0.8, ...eyes(1.2, 0.68), mw: 24, mc: -7, mu: -9, ml: 9, ms: 0.9, lo: 1, gaps: 1, jaw: 1.4 },
  can: { ...brows(9, 13, 8), gx: -0.5, gy: 0.2, ...eyes(1.12), low: 0.3, mw: 27, mc: 5, mu: 3, ml: 27, tongue: 0.8, jaw: 4 },
  joy: { ...brows(7, 9, 5, -1), ...eyes(0), laugh: 1, low: 0.9, mw: 27, mc: 3.4, mu: 1.7, ml: 32, tongue: 0.75, jaw: 5.9, cu: 2 },
  sway: { ...brows(13, 7, -3, 2), slant: -0.45, gx: -0.4, gy: 0.7, ...eyes(1.12, 0.72), mw: 15, mc: -6, mu: -5, ml: 6, ms: 0.8, lo: 1, gaps: 0.8, jaw: 0.9 },
  bliss: { ...brows(7, 9, 4, -1), ...eyes(0), laugh: 1, low: 0.8, mw: 25, mc: 8, mu: 5, ml: 12, tongue: 0.5, jaw: 0.9 },
};
export const MOOD: [number, string, number?][] = [[0, 'proud'], [0.12, 'look'], [0.5, 'proud'], [0.66, 'plan'], [1.62, 'try'], [1.98, 'huh'], [2.5, 'set'], [2.9, 'push', 1.6], [GIVE + 0.04, 'whoa'], [GIVE + 0.38, 'oof'], [GIVE + 0.76, 'pant', 2], [GIVE + 1.1, 'rest', 2.4], [KNOCK + 0.05, 'hear'], [KNOCK + 0.18, 'sees'], [KNOCK + 0.4, 'try'], [KNOCK + 0.78, 'alarm'], [CROUCH + 0.02, 'go'], [OFF + 0.3, 'down'], [ON + 0.08, 'run'], [ON + 0.94, 'can', 1.4], [ON + 1.26, 'joy', 1.3], [STOP - 0.07, 'sway'], [STOP + 0.55, 'oof'], [FREE + 0.22, 'bliss', 2.2], [DOWN - 0.08, 'plan', 1.4], [DOWN + 0.2, 'proud', 1.4]];
/** His lids fall as he looks elsewhere, and now and then by themselves. */
export const BLINKS = [0.1, 0.47, 1.12, 1.93, 2.44, KNOCK + 0.72, DOWN + 0.12, DOWN + 0.95];
