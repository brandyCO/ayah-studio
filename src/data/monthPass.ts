// The month's set (owner 24 Dec 2026, plan doc "Monaya: how it earns money without voice checking"): Devoted works like a
// small season pass. Each Hijri month has a set (DEVOTED_SETS: a scene, a piece to hold, an outfit). It is EARNED by doing:
// days the flame was lit in this Hijri month open four stops, best last (rulebook sec 18: gifts on days 1 / 3 / 5 / 7,
// separate days, never in a row). Three stops are free for everyone; the last, the month's hero outfit, is Devoted's.
// Joining late in the month opens everything already reached. Nothing is random, nothing counts down, and a missed set
// comes back the same month next year. Pieces reach the user through the wardrobe's own claim (earnedPieces in
// wardrobe.ts), so the reveal moment is the one every earned piece has; the Light stop is claimed from the card.
import { allDays, addDays, badgeClaimed, claimBadge } from './journey';
import { hijriDate } from './hijri';
import { dayKey } from './readLog';
import { isDevoted } from './devoted';
import { DEVOTED_SETS, PASS_READY } from '../ui/figure';
export { PASS_READY };

export type Stop = { day: number; kind: 'bg' | 'light' | 'hold' | 'outfit'; paid: boolean; piece?: string; light?: number };
export const PASS_LIGHT = 25;

// A month whose set has not passed the art bar (PASS_READY in figure.ts) still has its pass, with Light in place of the
// pieces and no paid stop, so nothing below the bar is ever earned or sold.

/** This month's stops, best last. */
export function stops(month: number): Stop[] {
  const set = DEVOTED_SETS[month];
  if (!set || !PASS_READY.has(month)) return [
    { day: 1, kind: 'light', paid: false, light: 15 }, { day: 3, kind: 'light', paid: false, light: PASS_LIGHT },
    { day: 5, kind: 'light', paid: false, light: 35 }];
  const [outfit, hold, bg] = set;
  return [
    { day: 1, kind: 'bg', paid: false, piece: bg },
    { day: 3, kind: 'light', paid: false, light: PASS_LIGHT },
    { day: 5, kind: 'hold', paid: false, piece: hold },
    { day: 7, kind: 'outfit', paid: true, piece: outfit },
  ];
}

/** The Hijri month now, with its first day (local) and the days the flame was lit in it so far. */
export function passNow(now = new Date()): { year: number; month: number; lit: number; from: string } | null {
  const h = hijriDate(now);
  if (!h) return null;
  const days = allDays();
  let k = dayKey(now), lit = 0, from = k;
  for (let i = 0; i < 31; i++) {
    const d = new Date(`${k}T12:00:00`), hh = hijriDate(d);
    if (!hh || hh.month !== h.month || hh.year !== h.year) break;
    if (days[k]?.f) lit++;
    from = k;
    k = addDays(k, -1);
  }
  return { year: h.year, month: h.month, lit, from };
}

const lightId = (year: number, month: number, day: number) => `mp:${year}-${month}:${day}`;

/** Where a stop stands now: still ahead, reached (waiting to be taken), or taken. A paid stop reached without Devoted is
 *  'devoted': shown in full colour with its Devoted tag, never hidden. */
export function stopState(s: Stop, p = passNow(), owns: (id: string) => boolean = () => false): 'ahead' | 'devoted' | 'ready' | 'taken' {
  if (!p) return 'ahead';
  const taken = s.piece ? owns(s.piece) : badgeClaimed(lightId(p.year, p.month, s.day));
  if (taken) return 'taken';
  if (p.lit < s.day) return 'ahead';
  if (s.paid && !isDevoted()) return 'devoted';
  return 'ready';
}

/** A piece of this month's set the user has reached (the wardrobe's earned list asks this). */
export function pieceReached(id: string, now = new Date()): boolean {
  const p = passNow(now);
  if (!p) return false;
  const s = stops(p.month).find((x) => x.piece === id);
  return !!s && p.lit >= s.day && (!s.paid || isDevoted());
}

/** Takes a reached Light stop. False when it is not ready. */
export function takeLight(day: number, now = new Date()): number {
  const p = passNow(now);
  if (!p) return 0;
  const s = stops(p.month).find((x) => x.day === day && x.kind === 'light');
  if (!s || p.lit < s.day || badgeClaimed(lightId(p.year, p.month, day))) return 0;
  claimBadge(lightId(p.year, p.month, day), s.light ?? 0, now);
  return s.light ?? 0;
}

/** Days of lit flame until the next stop, or null when every stop is reached. */
export function toNext(p = passNow()): { days: number; stop: Stop } | null {
  if (!p) return null;
  const s = stops(p.month).find((x) => x.day > p.lit);
  return s ? { days: s.day - p.lit, stop: s } : null;
}
