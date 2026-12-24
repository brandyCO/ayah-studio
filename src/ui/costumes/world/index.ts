// The seven world outfits, each in its own file: who wears it, the angle and pose of its picture, how it is drawn.
import type { Fig } from '../common';
import { kashmiri, type KashPose } from './kashmiri';
export interface WorldOutfit { who: Partial<Fig>; deg: number; pose: Record<string, unknown>; draw: (f: Fig, deg: number, o: any) => string }
const MAN: Partial<Fig> = { body: 0, skin: 2, hair: 1, beard: 1, head: 0, headC: 0, outfit: 0, outC: 2, hold: 0 };
export const WORLD: Record<string, WorldOutfit> = {
  // Warm and sleepy-happy: arms gone inside round the kangri, the sleeves hanging empty, the kangri's warmth rising out of
  // his collar, his weight back on one leg.
  kashmiri: { who: MAN, deg: 22, draw: kashmiri, pose: {
    still: true, xp: 'relief', post: { hip: 14, chest: -9, hips: -0.13, shoulders: 0.12 }, belly: 1, sleeves: [15, 17], flap: [0.35, -0.25],
    feet: [[-6, 0, 6], [4, 0, -2]], toes: [22, 6], head: { turn: 16, tilt: 9, gaze: [0.4, 0.5], look: { smile: true } }, steam: 0, chai: { at: [40, 96], tilt: -4 }, warm: 1,
  } satisfies KashPose },
};
