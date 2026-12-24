// The seven animal suits, by name: each one's still, its skeleton and its opening.
import type { Kit, KitPose } from './kit';
import type { KitRigSpec } from './kitRig';
import type { Act } from './kitAct';
import { FENNEC, FENNEC_RIG, FENNEC_STANCE, fennecAct } from './fennec';

export interface Animal { kit: Kit; stance: { deg: number; pose: KitPose }; rig: KitRigSpec; act: (rest: Record<string, number>) => Act }
export const ANIMALS: Record<string, Animal> = {
  fennec: { kit: FENNEC, stance: FENNEC_STANCE, rig: FENNEC_RIG, act: fennecAct },
};
