// How each costume stands when it is shown (Marwan 2026-12-24: "Right direction. Continue"): one attitude of its own for
// every body, never the same on both sides. The weight is on one leg, the hips and the shoulders slant against each other,
// the head turns and tilts, and each hand has something to do that belongs to the costume.
import type { CamelPose } from './camel';
import type { KurdPose } from './kurdish';

export interface Stance<P> { deg: number; pose: P }
export const KURD_STANCE: Record<'man' | 'woman' | 'boy' | 'girl', Stance<KurdPose>> = {
  // Pleased with himself: a hand down his beard, the other on the hip, his weight back on one leg.
  man: { deg: 24, pose: {
    still: true, xp: 'happy', post: { hip: 10, chest: -3, hips: -0.13, shoulders: 0.11 },
    arms: [{ s: [-42, 85, 0], e: [-86, 108, 22], h: [-52, 70, 62], hand: 'rest', ang: -0.55, over: true }, { s: [42, 85, 0], e: [90, 104, -10], h: [51, 121, 24], hand: 'hip' }],
    feet: [[-13, 0, 12], [-3, 0, -2]], toes: [30, 4], head: { turn: -14, tilt: -6, y: -1, look: { smile: true } }, sway: 4, fringe: 0.25,
  } },
  // The gold on her sleeves is made to be seen: one arm out so it falls, the other on the hip, looking along it.
  woman: { deg: -20, pose: {
    still: true, xp: 'happy', post: { hip: -15, chest: 5, hips: 0.17, shoulders: -0.15 },
    arms: [{ s: [-39, 84, 0], e: [-79, 104, -8], h: [-46, 116, 30], hand: 'hip' }, { s: [39, 84, 0], e: [80, 102, 10], h: [118, 76, 30], hand: 'rest', ang: -0.5 }],
    head: { turn: 26, tilt: 10, look: { smile: true }, gaze: [0.35, 0] }, sway: 15, fringe: 0.2,
  } },
  // His father's turban, far too big: one hand holds it up, the other swings out to keep the balance.
  boy: { deg: 18, pose: {
    still: true, xp: 'happy', post: { hip: -7, chest: 5, hips: 0.12, shoulders: -0.12 },
    arms: [{ s: [-42, 85, 0], e: [-88, 46, 14], h: [-66, -30, 44], hand: 'rest', ang: -1.2, over: true }, { s: [42, 85, 0], e: [80, 100, 0], h: [112, 78, 16], hand: 'wave', ang: -0.2 }],
    feet: [[4, 0, 0], [12, -3, 6]], toes: [6, 24], head: { turn: 6, tilt: 7, gaze: [-0.35, -0.1] }, hat: { x: 4, y: -5, r: 13, k: 1.14 }, sway: -4, fringe: 0.6,
  } },
  // Swinging her skirt from side to side, giggling behind her hand.
  girl: { deg: 24, pose: {
    still: true, xp: 'laugh', post: { hip: 9, chest: -4, hips: -0.13, shoulders: 0.13 },
    arms: [{ s: [-39, 84, 0], e: [-82, 100, 0], h: [-104, 128, 40], hand: 'rest' }, { s: [39, 84, 0], e: [84, 102, 18], h: [44, 66, 62], hand: 'rest', ang: -2.5, over: true }],
    feet: [[-2, 0, 4], [6, -5, -8]], head: { turn: -20, tilt: -9 }, puff: 0.45, sway: -33, fringe: -0.5,
  } },
};
// He holds out a leafy branch to his own hood and looks up at it, hopeful; the camel looks the other way.
export const CAMEL_STANCE: Stance<CamelPose> = { deg: -44, pose: {
  still: true, xp: 'happy', post: { hip: 8, chest: -3, hips: -0.1, shoulders: 0.12 },
  arms: [{ s: [-44, 88, 0], e: [-92, 64, 26], h: [-98, 6, 62], over: true }, { s: [44, 88, 0], e: [92, 112, -30], h: [62, 137, 14], hand: 'hip' }], branch: -50,
  feet: [[-8, 0, 8], [0, 0, -4]], toes: [24, 6], head: { turn: 27, tilt: 5, gaze: [-0.4, -0.5] }, lid: 0.52, look: 1, tail: 0.4,
} };
