// What a learner met in their last lessons, per course (lesson rulebook rule 7, Marwan 22 Dec: "the same exercises in
// lesson 1, 2 and 3"). A question or screen met in the last WINDOW lessons is not asked again, unless it is a planned
// review or a missed question coming back in the same lesson; no format opens two lessons in a row; the speaking card,
// "A moment" and the reflection come by their own turns. Kept in localStorage (synced with the rest).
import type { Card } from '../ui/courseCards';

const KEY = 'courseSeen';
export const WINDOW = 5;
interface Log { /** lessons finished in this course */ n: number; /** question → the lesson it was last met in */ s: Record<string, number>; /** the format that opened the last lesson */ f?: string; /** the lesson the speaking card last came in */ sp?: number }
const load = (): Record<string, Log> => { try { return JSON.parse(localStorage.getItem(KEY) || '{}'); } catch { return {}; } };
const of = (c: string): Log => load()[c] ?? { n: 0, s: {} };

/** A question's identity across lessons: what it asks about (unit, item, line), how (its format and prompt) and, for a
 *  pick-one, its answer. A memorising card on a line is the same question whatever words it hides. */
export function cardSig(u: string, x: Card): string | null {
  if (x.k === 'read' || x.item < 0) return null;
  const prompt = 'prompt' in x ? x.prompt : '';
  const ans = x.k === 'choice' && !x.reflect ? x.opts[x.right]?.label ?? '' : '';
  return `${u}|${x.key}|${x.fmt ?? x.k}|${prompt}|${x.ln ?? ''}|${ans}`;
}
/** Met in the last WINDOW lessons of this course. */
export function seenRecently(c: string, sig: string | null): boolean {
  if (!sig) return false;
  const l = of(c), at = l.s[sig];
  return at !== undefined && l.n - at < WINDOW;
}
/** How many lessons of this course were finished (the next lesson's number). */
export const lessonNo = (c: string): number => of(c).n;
/** The format that opened the last lesson (the next one opens with another). */
export const lastFirst = (c: string): string | undefined => of(c).f;
/** The speaking card is due: at most once every 3 lessons. */
export const speakDue = (c: string): boolean => { const l = of(c); return l.sp === undefined || l.n - l.sp >= 3; };

/** A lesson finished: what it asked, the format it opened with, whether it asked to speak. */
export function noteLesson(c: string, sigs: (string | null)[], first: string | undefined, spoke: boolean) {
  try {
    const all = load(), l = all[c] ?? { n: 0, s: {} };
    for (const s of sigs) if (s) l.s[s] = l.n;
    l.f = first;
    if (spoke) l.sp = l.n;
    l.n++;
    // what is older than twice the window is forgotten (the log stays small)
    for (const [k, v] of Object.entries(l.s)) if (l.n - v > WINDOW * 2) delete l.s[k];
    all[c] = l;
    localStorage.setItem(KEY, JSON.stringify(all));
  } catch { /* the lesson still ends */ }
}
