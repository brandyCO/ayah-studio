// What a learner met in their last lessons, per course (lesson rulebook rule 7, Marwan 22 Dec: "the same exercises in
// lesson 1, 2 and 3"). A question or screen met in the last WINDOW lessons is not asked again, unless it is a planned
// review or a missed question coming back in the same lesson; no format opens two lessons in a row; the speaking card,
// "A moment" and the reflection come by their own turns. Kept in localStorage (synced with the rest).
import type { Card } from '../ui/courseCards';

// Its own key: 'courseSeen' belongs to courseSpaced.ts ("c|u|i" → [day met, comebacks]); sharing it broke the course path
// (AYAH-STUDIO-20). Logs written there before are moved over once.
const KEY = 'courseLessonLog', OLD = 'courseSeen';
export const WINDOW = 5;
interface Log { /** lessons finished in this course */ n: number; /** question → the lesson it was last met in */ s: Record<string, number>; /** the format that opened the last lesson */ f?: string; /** the lesson the speaking card last came in, and what it asked to say */ sp?: number; st?: string }
const isLog = (v: unknown): v is Log => !!v && typeof v === 'object' && !Array.isArray(v) && typeof (v as Log).n === 'number';
function load(): Record<string, Log> {
  try {
    const all = JSON.parse(localStorage.getItem(KEY) || '{}') as Record<string, Log>;
    const old = JSON.parse(localStorage.getItem(OLD) || 'null') as Record<string, unknown> | null;
    if (old && typeof old === 'object') {
      let moved = false;
      for (const [k, v] of Object.entries(old)) if (isLog(v)) { if (!isLog(all[k]) || all[k].n < v.n) all[k] = v; delete old[k]; moved = true; }
      if (moved) { localStorage.setItem(KEY, JSON.stringify(all)); localStorage.setItem(OLD, JSON.stringify(old)); }
    }
    return all;
  } catch { return {}; }
}
const of = (c: string): Log => load()[c] ?? { n: 0, s: {} };

/** A question's identity across lessons: what it asks about (unit, item, line), how (its format and prompt) and, for a
 *  pick-one, its answer. A memorising card on a line is the same question whatever words it hides. */
export function cardSig(u: string, x: Card): string | null {
  if (x.k === 'read' || x.item < 0) return null;
  const prompt = 'prompt' in x ? x.prompt : '';
  // the answer (a pick-one's, a typed word) and, for a memorising card, how much it hides: the same line asked harder
  // later is a new step up, the same line asked the same way is a repeat
  const ans = x.k === 'choice' && !x.reflect ? x.opts[x.right]?.label ?? '' : x.k === 'type' ? x.answers[0] ?? '' : x.k === 'order' ? `#${x.pieces.length}` : '';
  return `${u}|${x.key}|${x.fmt ?? x.k}|${prompt}|${x.ln ?? ''}${x.lv != null ? `/${x.lv}` : ''}|${ans}`;
}
/** Met in the last WINDOW lessons of this course. */
export function seenRecently(c: string, sig: string | null): boolean {
  if (!sig) return false;
  const l = of(c), at = l.s[sig];
  return at !== undefined && l.n - at <= WINDOW;
}
/** How many lessons of this course were finished (the next lesson's number). */
export const lessonNo = (c: string): number => of(c).n;
/** The format that opened the last lesson (the next one opens with another). */
export const lastFirst = (c: string): string | undefined => of(c).f;
/** The speaking card is due: at most once every 3 lessons. */
export const speakDue = (c: string): boolean => { const l = of(c); return l.sp === undefined || l.n - l.sp >= 3; };

/** What the speaking card asked to say last time (the next one asks for other words). */
export const lastSpoken = (c: string): string | undefined => of(c).st;
/** A lesson finished: what it asked, the format it opened with, what it asked to say aloud (if it did). */
export function noteLesson(c: string, sigs: (string | null)[], first: string | undefined, spoke: string | null) {
  try {
    const all = load(), l = all[c] ?? { n: 0, s: {} };
    for (const s of sigs) if (s) l.s[s] = l.n;
    l.f = first;
    if (spoke) { l.sp = l.n; l.st = spoke; }
    l.n++;
    // what is older than twice the window is forgotten (the log stays small)
    for (const [k, v] of Object.entries(l.s)) if (l.n - v > WINDOW * 2) delete l.s[k];
    all[c] = l;
    localStorage.setItem(KEY, JSON.stringify(all));
  } catch { /* the lesson still ends */ }
}
