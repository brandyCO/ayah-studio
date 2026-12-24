// People's attitudes (coordinator for Marwan 2026-12-24: "characters all have the same attitude or the same angle"): one
// shared set of still attitudes for the class, Family and the Support page, so a list of people never reads as one
// figure copied. Each attitude is a pose of today's character, never a redesign: the same face, proportions and clothes,
// turned a little or three-quarters, the head tilted, the eyes looking somewhere, the weight shifted, the arms in one calm
// gesture and a face to match. Nothing bounces, nothing is exaggerated; men never wear the proud face.
//
// Each person keeps one attitude of their own, picked from their id (`attitudeOf`), changed only for a reason (just
// heard, late, sent a cheer); in a list no two neighbours match (`attitudesFor`). Drawn once as a still SVG, so a slow
// phone pays only to rasterise it, like any other picture.
import { bustMarkup, capeHead, figureSvg, type ArmS, type Fig, type Xp } from './figure';

export type Attitude = 'calm' | 'curious' | 'proud' | 'modest' | 'thinking' | 'cheerful' | 'listening' | 'kind' | 'eager' | 'thankful'
  /** Only for a reason, never a person's own: greeting with the salam, focused before reciting. */
  | 'salam' | 'focused';
/** What can change a person's attitude for a while. */
export type Reason = 'heard' | 'late' | 'cheered' | 'new' | 'waiting' | 'joined' | 'recording' | 'good' | 'again';

interface Def {
  /** Degrees round the body's upright axis: + faces screen-right, a slight turn about 10, three-quarters about 30. */
  turn: number;
  /** Head tilt (degrees, + towards screen-right) and the whole body's lean about the feet. */
  tilt: number; lean: number;
  /** Where the eyes look, −1..1 (x: + screen-right, y: + down); null leaves the face's own. */
  gaze: [number, number] | null;
  face: Xp;
  /** The face a man wears instead, where the attitude's own would not suit him. */
  faceMan?: Xp;
  /** Pose units like figure.ts POSES: [screen-left = the character's right arm, screen-right]; null = at rest. */
  arms: [ArmS | null, ArmS | null];
  /** The arms under a hijab or shemagh's cape, where the attitude's own would hide in it. */
  armsCape?: [ArmS | null, ArmS | null];
}

const REST: [null, null] = [null, null];
export const ATTITUDES: Record<Attitude, Def> = {
  // Quiet and settled: a slight turn, the head eased to one side, eyes half lowered.
  calm: { turn: 10, tilt: -3, lean: 0, gaze: null, face: 'happy', arms: REST },
  // Turned three-quarters away and looking back at you, the head tilted: what's this?
  curious: { turn: 30, tilt: 8, lean: 2, gaze: [-0.7, -0.2], face: 'aside', arms: REST },
  // Hands on the hips, chin up a little, a glad face (never the smug one on a man).
  proud: { turn: -12, tilt: -4, lean: 0, gaze: [0.2, 0], face: 'happy', arms: [{ x: -64, y: 150, elbow: [-98, 116], front: true }, { x: 64, y: 150, elbow: [98, 116], front: true }] },
  // Hands together low, the head bowed a little, eyes down and aside.
  modest: { turn: -20, tilt: 6, lean: 0, gaze: [0.4, 0.6], face: 'shy', arms: [{ x: -8, y: 168, elbow: [-60, 130], front: true }, { x: 12, y: 172, elbow: [62, 132], front: true }] },
  // A hand at the chin, eyes up and away: working it out.
  thinking: { turn: 22, tilt: -5, lean: 0, gaze: [0.7, -0.7], face: 'think', arms: [null, { x: 20, y: 64, elbow: [82, 116], front: true }] },
  // A small open hand raised before the shoulder, laughing: hello!
  cheerful: { turn: 24, tilt: -5, lean: 2, gaze: null, face: 'laugh', arms: [{ x: -94, y: 28, hand: 'raise', elbow: [-104, 106], front: true }, null] },
  // Eyes closed, a hand on the heart, the head eased down: listening to the recitation.
  listening: { turn: 8, tilt: -6, lean: 0, gaze: null, face: 'peace', arms: [{ x: 16, y: 114, elbow: [-84, 136], front: true }, null] },
  // Hands resting together at the waist, leaning in a little and looking at you: a good host.
  kind: { turn: -24, tilt: 5, lean: 2, gaze: [0.3, 0.1], face: 'kind', arms: [{ x: -34, y: 150, elbow: [-80, 124], back: true }, { x: 34, y: 150, elbow: [80, 124], back: true }],
    armsCape: [{ x: -4, y: 140, elbow: [-74, 132], front: true }, { x: 8, y: 144, elbow: [76, 136], front: true }] },
  // Hands together at the chest, ready to go.
  eager: { turn: -16, tilt: 3, lean: -1, gaze: [0.3, -0.2], face: 'excited', arms: [{ x: -6, y: 92, elbow: [-84, 128], front: true }, { x: 6, y: 92, elbow: [84, 128], front: true }] },
  // Both hands on the heart, a small bow, eyes closed in thanks.
  thankful: { turn: -14, tilt: 6, lean: -1, gaze: null, face: 'thanks', arms: [{ x: 4, y: 116, elbow: [-90, 140], front: true }, { x: 26, y: 122, elbow: [92, 146], front: true }] },
  // (for a reason only) the right hand on the heart, a small bow, eyes open to the one greeted
  salam: { turn: -10, tilt: 7, lean: 2, gaze: [0.2, 0.15], face: 'kind', arms: [{ x: 20, y: 112, elbow: [-82, 136], front: true }, null] },
  // (for a reason only) eyes lowered to the page, hands together, ready to recite
  focused: { turn: 12, tilt: 3, lean: 0, gaze: null, face: 'read', arms: [{ x: -6, y: 150, elbow: [-66, 130], front: true }, { x: 8, y: 152, elbow: [68, 132], front: true }] },
};
/** The ten a person can have as their own (salam and focused come only with a reason). */
export const ATTITUDE_NAMES: Attitude[] = ['calm', 'curious', 'proud', 'modest', 'thinking', 'cheerful', 'listening', 'kind', 'eager', 'thankful'];

/** A reason's attitude: heard → cheerful, late → calm (never sad or scolded), a cheer sent → eager, new → curious,
 *  waiting to be heard → listening. */
const BECAUSE: Record<Reason, Attitude> = { heard: 'cheerful', late: 'calm', cheered: 'eager', new: 'curious', waiting: 'listening',
  joined: 'salam', recording: 'focused', good: 'proud', again: 'calm' };

/** A steady number from an id (FNV-1a). */
function hash(id: string, salt = 0): number {
  let h = 2166136261 ^ salt;
  for (let i = 0; i < id.length; i++) { h ^= id.charCodeAt(i); h = Math.imul(h, 16777619); }
  return h >>> 0;
}
/** The person's own attitude, the same every time for the same id; a reason changes it while the reason lasts. */
export function attitudeOf(id: string, reason?: Reason | null): Attitude {
  return reason ? BECAUSE[reason] : ATTITUDE_NAMES[hash(id) % ATTITUDE_NAMES.length];
}
/** The person's own order of attitudes after their first (steady too), for when a neighbour already has one. */
function orderOf(id: string): Attitude[] {
  const first = attitudeOf(id), rest = ATTITUDE_NAMES.filter((a) => a !== first);
  return [first, ...rest.map((a, i) => ({ a, k: hash(id + a, 7 + i) })).sort((x, y) => x.k - y.k).map((x) => x.a)];
}
/** Attitudes for a list in its order: each person their own, unless one of the four before has the same, then their
 *  next choice (a reason always wins, so a just-heard student shows it even next to another). */
export function attitudesFor(people: { id: string; reason?: Reason | null }[]): Attitude[] {
  const out: Attitude[] = [];
  people.forEach((p, i) => {
    const near = out.slice(Math.max(0, i - 4), i);
    out.push(p.reason ? BECAUSE[p.reason] : orderOf(p.id).find((a) => !near.includes(a))!);
  });
  return out;
}

/** figureSvg's options for an attitude on this figure (a hand holding something keeps holding it). */
export function attitudeOpts(f: Fig, a: Attitude): NonNullable<Parameters<typeof figureSvg>[1]> {
  const d = ATTITUDES[a], man = f.body === 0;
  const face = man && (d.faceMan || d.face === 'proud') ? d.faceMan ?? 'happy' : d.face;
  // (a hijab's cape tilts with the head, so it leans half as far: the whole cape swung like a bell)
  const cape = capeHead(f);
  // Under a cape the upper arms stay inside it: elbows and hands drawn in, or the sleeves stick out like wings.
  const own = cape && d.armsCape ? d.armsCape : d.arms;
  const arms = cape ? own.map((m) => m && { ...m, x: m.x * .9, elbow: m.elbow && [m.elbow[0] * .78, m.elbow[1]] }) as typeof own : own;
  return { still: true, xp: face, turn: d.turn, tilt: cape ? d.tilt / 2 : d.tilt, lean: d.lean, gaze: d.gaze ?? undefined, arms };
}
/** The whole person standing in their attitude (the same 200 × 262 box as figureSvg). */
export function personSvg(f: Fig, a: Attitude, o: { size?: number; label?: string; toward?: 'left' | 'right' } = {}): string {
  const at = attitudeOpts(f, a), { toward, ...rest } = o;
  // Facing somewhere on the page (visitors walking to a door): at least a clear quarter turn that way.
  if (toward) at.turn = (toward === 'right' ? 1 : -1) * Math.max(25, Math.abs(at.turn ?? 0));
  return kept(`s${JSON.stringify(f)}|${a}|${o.size ?? ''}|${o.label ?? ''}|${toward ?? ''}`, () => figureSvg(f, { ...at, ...rest }));
}
/** The person's round portrait in their attitude: the same markup as bustMarkup (a 40 × 40 box, radius r). */
export function personBust(f: Fig, a: Attitude, r = 17): string {
  return kept(`b${JSON.stringify(f)}|${a}|${r}`, () => bustMarkup(f, r, false, attitudeOpts(f, a)));
}
// A turned still costs about 6 ms to draw on a fast phone (about 45 ms at 6x CPU) against 0.1 ms for the front one, so
// each person's picture is drawn once and kept (the last 300).
const KEPT = new Map<string, string>();
function kept(k: string, draw: () => string): string {
  let v = KEPT.get(k);
  if (v === undefined) { v = draw(); if (KEPT.size >= 300) KEPT.delete(KEPT.keys().next().value!); }
  else KEPT.delete(k);
  KEPT.set(k, v);
  return v;
}
