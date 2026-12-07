// The lesson cast (owner 2026-12-05, "5–7 characters like Duolingo's", our own): the Ramadan four and two more, in the
// v5 style, dressed modestly; never a prophet, a Companion or anyone from the unseen. One of them keeps the learner
// company through a lesson (picked by the unit, so the same friend comes back to the same unit), beside the learner's
// own character.
import { DEFAULT, normalize, type Fig } from './figure';
import { ct, type CourseKey } from '../i18n/course';

export const CAST_IDS = ['musaharati', 'noura', 'huda', 'yusuf', 'karim', 'layla'] as const;
export type CastId = (typeof CAST_IDS)[number];
const MAN = 0, WOMAN = 1, BOY = 2, GIRL = 3;
export const CAST_FIG: Record<CastId, Fig> = {
  musaharati: normalize({ ...DEFAULT, body: MAN, skin: 3, hair: 1, hairC: 5, beard: 2, age: 1, head: 1, headC: 0, outfit: 12, outC: 2, hold: 10, bg: 6 }),
  noura: normalize({ ...DEFAULT, body: GIRL, skin: 1, hair: 10, hairC: 1, beard: 0, head: 0, outfit: 16, outC: 8, hold: 9, bg: 3 }),
  huda: normalize({ ...DEFAULT, body: WOMAN, skin: 2, hair: 0, beard: 0, head: 4, headC: 3, age: 1, outfit: 3, outC: 1, hold: 11, bg: 4 }),
  yusuf: normalize({ ...DEFAULT, body: BOY, skin: 4, hair: 6, hairC: 0, beard: 0, head: 7, headC: 1, outfit: 14, outC: 0, hold: 4, bg: 12 }),
  // a student who writes down what he learns
  karim: normalize({ ...DEFAULT, body: MAN, skin: 1, hair: 2, hairC: 1, beard: 1, age: 0, head: 1, headC: 2, outfit: 1, outC: 3, glasses: 1, hold: 3, bg: 2 }),
  // reads slowly, with the mushaf open
  layla: normalize({ ...DEFAULT, body: WOMAN, skin: 3, hair: 0, beard: 0, head: 4, headC: 6, age: 0, outfit: 3, outC: 5, hold: 2, bg: 5 }),
};
export function castFor(unit: string): CastId {
  let n = 7;
  for (const ch of unit) n = (n * 31 + ch.charCodeAt(0)) >>> 0;
  return CAST_IDS[n % CAST_IDS.length];
}
export const castName = (id: CastId) => ct(`c.cast.${id}` as CourseKey);
export const castHi = (id: CastId) => ct(`c.castHi.${id}` as CourseKey);
