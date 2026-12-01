// When each season icon may be worn (cute redesign phase 4, owner go 2026-12-01). Every season icon belongs to a day or
// a season of the Umm al-Qura calendar (with the user's ±1 day moon-sighting shift from Ramadan mode), and is worn only
// while it lasts: wearing one stores `seasonIcon` = {id, until} (src/data/iconTiers.ts), so the own icon comes back by
// itself the first time the app opens after it ends. Me offers each season's icon once per season (Wear it / Not now);
// Jumu'ah and the White Days come round often, so they are offered once ever, as "every Friday" / "every month", and then
// switch by themselves (`seasonIconAuto`). Worship days stay calm: only the two Eids are celebrations in the art.
import { hijriDate } from './hijri';
import { ramadanSettings } from './ramadan';
import { SEASON_ICONS, seasonWorn, type SeasonIcon } from './iconTiers';

const DAY = 86_400_000;
/** Seasons that come round every week or month: offered once, then worn by themselves when chosen. */
export const OFTEN: readonly SeasonIcon[] = ['jumuah', 'white'];

const midnight = (d: Date) => new Date(d.getFullYear(), d.getMonth(), d.getDate());
const addDays = (d: Date, n: number) => new Date(d.getFullYear(), d.getMonth(), d.getDate() + n);
const dayKey = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;

/** The season icon a local day carries, the most special first: the last ten nights over Ramadan, Arafah and the Eid
 *  over Dhul Hijjah, any season over the White Days, and those over an ordinary Friday. */
export function seasonOf(d: Date): SeasonIcon | null {
  let shift = 0;
  try { shift = ramadanSettings().shift; } catch { /* default */ }
  const noon = new Date(d.getFullYear(), d.getMonth(), d.getDate(), 12);
  const h = hijriDate(new Date(noon.getTime() - shift * DAY));
  const friday = d.getDay() === 5 ? 'jumuah' : null;
  if (!h) return friday;
  const { month: m, day } = h;
  if (m === 9) return day >= 21 ? 'qadr' : 'ramadan';
  if (m === 10) return day <= 3 ? 'fitr' : 'shawwal';
  if (m === 12 && day <= 8) return 'hijjah';
  if (m === 12 && day === 9) return 'arafah';
  if (m === 12 && day <= 13) return 'adha';
  if (m === 1 && day <= 3) return 'newyear';
  if (m === 1 && (day === 9 || day === 10)) return 'ashura';
  if (day >= 13 && day <= 15) return 'white';
  return friday;
}

/** The season on now: its icon, the day it began (one occurrence's key) and the local midnight it ends. */
export function seasonSpan(now = new Date()): { id: SeasonIcon; from: string; until: number } | null {
  const id = seasonOf(now);
  if (!id) return null;
  let a = midnight(now), b = addDays(now, 1);
  for (let i = 0; i < 31 && seasonOf(addDays(a, -1)) === id; i++) a = addDays(a, -1);
  for (let i = 0; i < 31 && seasonOf(b) === id; i++) b = addDays(b, 1);
  return { id, from: dayKey(a), until: b.getTime() };
}

/** Days until each season icon's next day (0 = today), looked up to a little over a year ahead. */
export function nextDays(now = new Date()): Record<SeasonIcon, number | null> {
  const out = Object.fromEntries(SEASON_ICONS.map((id) => [id, null])) as Record<SeasonIcon, number | null>;
  let left = SEASON_ICONS.length;
  for (let i = 0; i < 390 && left; i++) {
    const id = seasonOf(addDays(now, i));
    if (id && out[id] === null) { out[id] = i; left--; }
  }
  return out;
}

const list = (k: string): string[] => { try { const v = JSON.parse(localStorage.getItem(k) ?? '[]'); return Array.isArray(v) ? v : []; } catch { return []; } };
const save = (k: string, v: string[]) => { try { localStorage.setItem(k, JSON.stringify(v.slice(-40))); } catch { /* storage blocked */ } };

/** Seasons worn by themselves each time they come (Jumu'ah, the White Days, or any the user chose). */
export const autoIds = (): SeasonIcon[] => list('seasonIconAuto').filter((x): x is SeasonIcon => (SEASON_ICONS as readonly string[]).includes(x));
export function setAuto(id: SeasonIcon, on: boolean) {
  save('seasonIconAuto', on ? [...new Set([...autoIds(), id])] : autoIds().filter((x) => x !== id));
}

/** Wears the season's icon until it ends (true), or takes it off (false). The caller refreshes the icon. */
export function wearSeason(id: SeasonIcon | null, now = new Date()): boolean {
  try {
    if (!id) { localStorage.removeItem('seasonIcon'); return true; }
    const s = seasonSpan(now);
    if (!s || s.id !== id) return false;
    localStorage.setItem('seasonIcon', JSON.stringify({ id, until: s.until }));
    return true;
  } catch { return false; }
}

const skipKey = (s: { id: SeasonIcon; from: string }) => (OFTEN.includes(s.id) ? s.id : `${s.id}:${s.from}`);
/** The season icon to offer on Me now, if any: on today, not worn, not worn by itself, not turned down this time. */
export function seasonOffer(now = new Date()): { id: SeasonIcon; until: number } | null {
  const s = seasonSpan(now);
  if (!s || seasonWorn(now.getTime()) === s.id || autoIds().includes(s.id) || list('seasonIconSkip').includes(skipKey(s))) return null;
  return { id: s.id, until: s.until };
}
/** "Not now": this season's icon is not offered again until it next comes (Jumu'ah and the White Days: never again). */
export function skipOffer(now = new Date()) {
  const s = seasonSpan(now);
  if (s) save('seasonIconSkip', [...list('seasonIconSkip').filter((k) => k !== skipKey(s)), skipKey(s)]);
}

/** On start and on return: a season worn by itself is put on when its day begins. True when the worn icon changed. */
export function autoSeasonIcon(now = new Date()): boolean {
  const s = seasonSpan(now);
  if (!s || !autoIds().includes(s.id) || seasonWorn(now.getTime()) === s.id) return false;
  return wearSeason(s.id, now);
}
