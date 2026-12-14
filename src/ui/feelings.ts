// The feelings' scripts (rig.ts plays them on the drawn character's layers; bendyActor.ts on the bendy one): how long
// each lasts, the drawn pose its arms reach (figure.ts POSES), and the body's channels key by key. Data only, so the bendy
// player's worker can read it without the drawing code.
import type { PoseName } from './figure';

/** Body channels: squash (−0.1 = 10 % shorter), lift (view-box units up), head tilt (degrees, + towards the
 *  character's right = screen left) and dip (units down). */
export type Ch = 'sq' | 'lift' | 'tilt' | 'dip';
export type Keys = [number, number][];
export type Gesture = 'wave' | 'hello' | 'cheer' | 'happy' | 'encourage' | 'proud' | 'think' | 'surprised' | 'salam' | 'dua'
  | 'heart' | 'pump' | 'point' | 'thumb' | 'greet'
  | 'grateful' | 'shy' | 'determined' | 'excited' | 'relief' | 'welcome' | 'listen' | 'sleepy'
  | 'clap' | 'laugh' | 'peek' | 'amazed' | 'hug' | 'chin' | 'offer';

// Spring stiffness and damping: the body soft with a little overshoot, the head lagging behind it.
export const K: Record<Ch, [number, number]> = { sq: [420, 17], lift: [300, 20], tilt: [140, 12], dip: [200, 15] };

export interface Script { dur: number; keys: Partial<Record<Ch, Keys>>; pose?: PoseName; wave?: boolean }

export const SCRIPTS: Record<Gesture, Script> = {
  // One hand up, the forearm waving from the elbow (the drawn wave, `.fg-wa`); the head tips towards it.
  wave: { dur: 2.3, wave: true, keys: { tilt: [[0, 0], [0.12, -5], [1.8, 0]], sq: [[0, 0], [0.04, -0.035], [0.16, 0.015], [0.3, 0]] } },
  hello: { dur: 2.3, wave: true, keys: { tilt: [[0, 0], [0.12, -5], [1.8, 0]], sq: [[0, 0], [0.04, -0.035], [0.16, 0.015], [0.3, 0]] } },
  // A right answer: arms open, a quick bounce.
  happy: { dur: 1.4, pose: 'happy', keys: { sq: [[0, -0.05], [0.08, 0.04], [0.3, 0]], lift: [[0, 0], [0.08, 3], [0.5, 0]], tilt: [[0.06, -4], [1.0, 0]] } },
  // Lesson finished, a new league: hands on the hips, chest up, chin up.
  proud: { dur: 2.2, pose: 'proud', keys: { sq: [[0, -0.04], [0.1, 0.03], [1.6, 0]], lift: [[0.1, 1.5], [1.6, 0]], dip: [[0.1, -2], [1.6, 0]], tilt: [[0.3, -2], [1.6, 0]] } },
  // Promotion, a khatm: both arms up, a small lift (no jump).
  cheer: { dur: 2.1, pose: 'cheer', keys: { sq: [[0, -0.07], [0.12, 0.05], [0.4, 0], [1.5, -0.03], [1.7, 0]], lift: [[0.12, 6], [0.6, 0]], dip: [[0.12, -2], [0.6, 0]] } },
  // A mistake: never sad. An open hand ("it's all right"), the head tilted kindly, a soft nod.
  encourage: { dur: 1.9, pose: 'encourage', keys: { tilt: [[0.12, 7], [1.4, 0]], dip: [[0.5, 2.5], [0.8, 0], [1.0, 2], [1.2, 0]], sq: [[0.1, -0.025], [0.4, 0]] } },
  // A hint, loading: hand at the chin, the head tilted.
  think: { dur: 2.2, pose: 'think', keys: { tilt: [[0.15, 6], [1.8, 0]], dip: [[0.15, 1], [1.8, 0]] } },
  // A rare prize: hands up beside the face, a little jump back.
  surprised: { dur: 1.6, pose: 'surprised', keys: { sq: [[0, -0.06], [0.08, 0.06], [0.35, 0]], lift: [[0.06, 5], [0.45, 0]], dip: [[0.06, -2], [0.5, 0]] } },
  // Opening the app, a friend: hand on the heart and a slow bow.
  salam: { dur: 2.2, pose: 'salam', keys: { dip: [[0.2, 4], [1.4, 0]], tilt: [[0.2, -3], [1.4, 0]], sq: [[0.1, 0.015], [1.4, 0]] } },
  // After the adhan: both hands raised, cupped, the head bowed.
  dua: { dur: 2.6, pose: 'dua', keys: { dip: [[0.3, 3], [2.2, 0]] } },
  // The launch screen (scripts/opening-v5.mjs): the salam, quicker, the head back up while the hand stays on the heart.
  greet: { dur: 1.6, pose: 'salam', keys: { dip: [[0.12, 4], [0.7, 0]], tilt: [[0.12, -3], [0.7, 0]], sq: [[0.06, 0.015], [0.7, 0]] } },
  // The personalities' own ways of being happy.
  heart: { dur: 2.0, pose: 'heart', keys: { dip: [[0.25, 3.5], [0.9, 0], [1.1, 2], [1.5, 0]] } },
  pump: { dur: 1.5, pose: 'pump', keys: { sq: [[0, -0.06], [0.08, 0.05], [0.3, 0]], lift: [[0.08, 6], [0.5, 0]], tilt: [[0.1, 4], [1.0, 0]] } },
  point: { dur: 1.7, pose: 'point', keys: { dip: [[0.2, 2.5], [0.45, 0]], tilt: [[0.1, 3], [1.2, 0]] } },
  thumb: { dur: 1.6, pose: 'thumb', keys: { tilt: [[0.1, -5], [1.3, 0]], sq: [[0, -0.03], [0.1, 0.02], [0.35, 0]] } },
  // Phase 2 (owner go 2026-12-01). A gift from a friend: both hands on the heart, a small bow.
  grateful: { dur: 2.2, pose: 'grateful', keys: { dip: [[0.2, 3.5], [1.5, 0]], tilt: [[0.2, -2], [1.5, 0]], sq: [[0.1, 0.015], [1.4, 0]] } },
  // A compliment, a new outfit: hands together low, the head tipped down and to one side.
  shy: { dur: 2.0, pose: 'shy', keys: { tilt: [[0.15, 6], [1.5, 0]], dip: [[0.15, 2], [1.5, 0]], sq: [[0.1, -0.02], [0.5, 0]] } },
  // A lesson starts, a streak at risk: a fist up, a hand on the hip, chest up.
  determined: { dur: 1.9, pose: 'determined', keys: { sq: [[0, -0.04], [0.1, 0.03], [0.4, 0]], lift: [[0.1, 2], [0.5, 0]], dip: [[0.1, -1.5], [1.4, 0]], tilt: [[0.1, -2], [1.3, 0]] } },
  // Before a chest opens: fists by the cheeks, two small bounces on the toes.
  excited: { dur: 1.8, pose: 'excited', keys: { sq: [[0, -0.05], [0.08, 0.04], [0.3, -0.02], [0.45, 0.02], [0.6, 0]], lift: [[0.08, 3], [0.3, 0], [0.45, 2], [0.7, 0]] } },
  // A streak saved at the last minute: a hand wipes the forehead, a long breath out.
  relief: { dur: 2.2, pose: 'relief', keys: { dip: [[0.2, 2], [1.0, 3], [1.7, 0]], sq: [[0.15, 0.02], [0.9, -0.03], [1.6, 0]], tilt: [[0.2, -3], [1.5, 0]] } },
  // Back after days away: arms open wide.
  welcome: { dur: 2.0, pose: 'welcome', keys: { sq: [[0, -0.04], [0.1, 0.03], [0.4, 0]], lift: [[0.1, 3], [0.6, 0]], tilt: [[0.1, -3], [1.4, 0]] } },
  // A listening exercise, a recital: a hand behind the ear, the head tilted to hear.
  listen: { dur: 2.4, pose: 'listen', keys: { tilt: [[0.15, 8], [1.9, 0]], dip: [[0.15, 1], [1.9, 0]] } },
  // Late at night: a big stretch with a yawn.
  // Devoted personalities (owner approval 2026-12-13). Joyful: two quick claps in front of the chest, a small hop.
  clap: { dur: 1.6, pose: 'clap', keys: { sq: [[0, -0.04], [0.1, 0.03], [0.3, 0], [0.5, -0.02], [0.65, 0]], lift: [[0.1, 3], [0.4, 0]], dip: [[0.3, 1.5], [0.45, 0], [0.6, 1.5], [0.8, 0]] } },
  // A big laugh: a hand on the belly, the head back, the body shaking a little.
  laugh: { dur: 1.9, pose: 'laugh', keys: { tilt: [[0.1, -5], [1.5, 0]], dip: [[0.1, -2], [0.3, 0], [0.45, -2], [0.6, 0], [0.75, -1.5], [1.0, 0]], sq: [[0.1, 0.03], [0.3, -0.02], [0.5, 0.02], [0.8, 0]] } },
  // Curious: a hand over the eyes like a visor, leaning in to look.
  peek: { dur: 2.0, pose: 'peek', keys: { tilt: [[0.15, -6], [1.5, 0]], dip: [[0.15, 2], [1.5, 0]], sq: [[0.1, -0.02], [0.4, 0]] } },
  // Amazed: leaning back, both hands out low and open.
  amazed: { dur: 1.8, pose: 'amazed', keys: { sq: [[0, -0.05], [0.08, 0.05], [0.4, 0]], lift: [[0.08, 3], [0.5, 0]], dip: [[0.08, -3], [1.3, 0]] } },
  // Grateful: both arms crossed over the heart, eyes closed, a slow bow.
  hug: { dur: 2.3, pose: 'hug', keys: { dip: [[0.25, 3.5], [1.7, 0]], sq: [[0.1, 0.02], [0.4, -0.015], [1.6, 0]], tilt: [[0.25, -3], [1.6, 0]] } },
  // Wise: a hand at the chin, a slow nod.
  chin: { dur: 2.2, pose: 'chin', keys: { tilt: [[0.15, 4], [1.8, 0]], dip: [[0.6, 2.5], [0.9, 0], [1.2, 2.5], [1.5, 0]] } },
  // Generous: both hands forward and open, offering.
  offer: { dur: 2.0, pose: 'offer', keys: { dip: [[0.2, 2.5], [1.5, 0]], sq: [[0.1, -0.02], [0.4, 0]], tilt: [[0.2, -2], [1.5, 0]] } },
  sleepy: { dur: 2.6, pose: 'sleepy', keys: { sq: [[0, 0.03], [0.6, 0.05], [1.9, 0]], lift: [[0.2, 2], [1.9, 0]], tilt: [[0.4, -4], [2.0, 0]] } },
};

