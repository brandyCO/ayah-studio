// The hadith level on your profile (hadith method doc, "What Duolingo's language test adds", 22 Dec 2026): of the
// Forty, how many hadiths you met, understood, keep by heart and live by. Read from what the phone keeps (synced):
// met = its unit's first lesson done; understood = both meeting coins of its unit played through (the meaning, asked
// four times); by heart = its card won (the unit's Boss) and not fading; lived = "I'll try" on its Try it today.
// The courses thread owns the stages: when its Meaning lesson and "Did you do it?" land they replace these readings.
import { ROUNDS, roundsDone, type Unit } from './courses';
import { CARD_COURSE, TOTAL, cardStates, numbersOf } from './hadithCards';

export interface HadithLevel { met: number; understood: number; kept: number; lived: number; total: number }

export function hadithLevel(units: Unit[]): HadithLevel {
  let met = 0, understood = 0;
  for (const u of units) {
    const n = numbersOf(u).filter((no) => no > 0 && no <= TOTAL).length, done = roundsDone(CARD_COURSE, u.id);
    if (done >= 1) met += n;
    if (done >= 2 * ROUNDS) understood += n;
  }
  const cards = cardStates(units);
  const kept = cards.filter((c) => c.earned && !c.faded).length, lived = cards.filter((c) => c.shine).length;
  // a card won by a placement test still counts as met and understood
  return { met: Math.max(met, kept), understood: Math.max(understood, kept), kept, lived, total: TOTAL };
}
