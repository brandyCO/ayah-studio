// The first Devoted screen speaks to the person from their own progress (Marwan 2026-12-14, "more optimised and
// premium"; no fake social proof): their streak, else the pages they are memorising. Only true numbers from this phone's
// journey; null sends the page back to its usual headline.
import { streak } from './journey';
import { pagesHeld } from './pageMemory';

export type PitchKey = 'dv.meStreak' | 'dv.meHifz';
export function pitch(): { k: PitchKey; n: number } | null {
  const s = streak().days;
  if (s >= 2) return { k: 'dv.meStreak', n: s };
  const p = pagesHeld().length;
  if (p >= 2) return { k: 'dv.meHifz', n: p };
  return null;
}
