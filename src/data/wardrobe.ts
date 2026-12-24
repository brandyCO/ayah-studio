// The wardrobe's earned pieces (owner request 2026-11-10): streak pieces once a streak reaches 7 / 30 / 100 / 365
// days (the best streak counts, so a flame that went out keeps what it earned), seasonal pieces while their season
// is on (Ramadan, Eid al-Fitr 1–3 Shawwal, Dhul Hijjah 1–9, Eid al-Adha 10–13; Umm al-Qura calendar), kept for good
// once given. Weekly prize pieces come from Ranks (`grantPiece` on the prize's claim). Owned = `fg:{slot}:{value}`
// in the shop's owned list (synced with the garden), never bought.
import { WARDROBE, type How } from '../ui/figure';
import { pieceReached } from './monthPass';
import { shopAdd, shopHas } from './garden';
import { earnedBadges, streak } from './journey';
import { nightsKept, QADR_NIGHTS } from './season';
import { hijriDate } from './hijri';

const STREAK: Partial<Record<How, number>> = { s7: 7, s30: 30, s100: 100, s365: 365 };
/** Rare looks: animals that come with a badge earned (synced with the journey, so never lost). The first ones have a
 *  name of their own; the rest name the badge (`b:{badge id}`). */
const NAMED: Partial<Record<How, string>> = { lessons25: 'lessons-1', nights30: 'nights-1', juz5: 'juz-1', juz30: 'juz-4' };
const badgeOf = (how: How): string | null => NAMED[how] ?? (how.startsWith('b:') ? how.slice(2) : null);

export function hijri(d: Date): { month: number; day: number } | null {
  const v = hijriDate(d);
  return v && { month: v.month, day: v.day };
}
/** The night of Ramadan it is (an Islamic night begins at Maghrib, here from 18:00), or 0 outside Ramadan. */
export function ramadanNight(d = new Date()): number {
  const h = hijri(d);
  if (h?.month !== 9) return 0;
  const hr = d.getHours();
  return hr >= 18 ? h.day + 1 : h.day;
}
/** The season on now, if any. */
export function seasonNow(d = new Date()): How | null {
  const h = hijri(d);
  if (!h) return null;
  if (h.month === 9) return 'ramadan';
  if (h.month === 10 && h.day <= 3) return 'fitr';
  if (h.month === 12 && h.day <= 9) return 'hajj';
  if (h.month === 12 && h.day <= 13) return 'adha';
  return null;
}

export const ownsPiece = (id: string) => shopHas(`fg:${id}`);
/** Pieces earned by now and not given yet (streaks reached, the season on). */
export function earnedPieces(now = new Date()): string[] {
  const best = Math.max(streak(now).best, streak(now).days);
  const season = seasonNow(now);
  // The Night of Qadr piece: keep 5 of the last ten nights' quests (checked on Eid too, for a fifth kept on the 29th/30th).
  const qadr = (season === 'ramadan' || season === 'fitr') && WARDROBE['bg:12'] && !ownsPiece('bg:12') && nightsKept(now) >= QADR_NIGHTS;
  const badges = earnedBadges();
  return Object.entries(WARDROBE).filter(([id, p]) => {
    if (ownsPiece(id)) return false;
    const b = badgeOf(p.how);
    if (b) return !!badges[b];
    // The month's set (data/monthPass.ts): earned by lit days in its own Hijri month; the outfit with Devoted. A missed
    // month comes back a year later.
    if (p.how === 'devoted' || p.how === 'month') return pieceReached(id, now);
    const n = STREAK[p.how];
    return n ? best >= n : p.how === season || (p.how === 'qadr' && qadr) || (p.how === 'ten' && ramadanNight(now) >= 21) || (p.how === 'jumuah' && now.getDay() === 5);
  }).map(([id]) => id);
}
/** Gives a piece (a claim, a prize); false when it was already there. A season's piece keeps the Hijri year it came in
 *  (`pieceYears`, synced), shown as its stamp: "Ramadan 1448". */
export function grantPiece(id: string): boolean {
  const added = shopAdd(`fg:${id}`, 0);
  // A Devoted look is kept on the account too, so the boards let it be worn and it follows to another phone.
  if (WARDROBE[id]?.how === 'devoted' || WARDROBE[id]?.how === 'month') void import('../together/ranks').then((m) => m.claimMonthPiece(id)).catch(() => {});
  const p = WARDROBE[id];
  if (p && !STREAK[p.how] && !badgeOf(p.how) && p.how !== 'week') {
    try {
      const y = hijriDate(new Date())?.year;
      const all = pieceYears();
      if (y && !all[id]) { all[id] = y; localStorage.setItem('pieceYears', JSON.stringify(all)); }
    } catch { /* storage blocked */ }
  }
  return added;
}
/** The Hijri year each season piece came in. */
export function pieceYears(): Record<string, number> {
  try { const v = JSON.parse(localStorage.getItem('pieceYears') ?? '{}'); return v && typeof v === 'object' && !Array.isArray(v) ? v : {}; } catch { return {}; }
}
/** How far a streak piece is (days so far / days needed), for the builder's locked tiles. */
export function streakNeed(how: How): number | null { return STREAK[how] ?? null; }
/** The badge a companion comes with (rare looks), for the shop's progress bar. */
export const badgeFor = badgeOf;
