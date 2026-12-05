// Spaced comebacks for course items (owner 2026-12-05): an item met in a lesson comes back in Practice 1, 3 and 7 days
// later (each right answer there moves it on). Plus the day's "Try it today" quest (a lesson of a hadith met today,
// in the source's own words) and the "When will you use this?" reminder. This device's localStorage, synced by kv.ts.
import { isNative } from '../native';

const SEEN = 'courseSeen', QUEST = 'courseQuest';
const GAPS = [1, 3, 7];
export const dayNo = (t = Date.now()) => Math.floor((t - new Date(t).getTimezoneOffset() * 60000) / 864e5);
type Seen = Record<string, [number, number]>; // "c|u|i" → [day met, comebacks done]
const read = <T,>(k: string, d: T): T => { try { return (JSON.parse(localStorage.getItem(k) || 'null') as T) ?? d; } catch { return d; } };
const write = (k: string, v: unknown) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* ignore */ } };

/** An item met for the first time (kept once). */
export function noteMet(c: string, u: string, i: number) {
  const s = read<Seen>(SEEN, {}), k = `${c}|${u}|${i}`;
  if (s[k]) return;
  s[k] = [dayNo(), 0];
  const keys = Object.keys(s);
  if (keys.length > 600) for (const x of keys.slice(0, keys.length - 600)) delete s[x];
  write(SEEN, s);
}
/** The items of a unit due back today. */
export function dueOf(c: string, u: string): number[] {
  const s = read<Seen>(SEEN, {}), now = dayNo(), out: number[] = [];
  for (const [k, [d, n]] of Object.entries(s)) {
    const [cc, uu, i] = k.split('|');
    if (cc === c && uu === u && n < GAPS.length && now - d >= GAPS[n]) out.push(Number(i));
  }
  return out;
}
/** Units with items due today, most first. */
export function dueUnits(c: string): { u: string; n: number }[] {
  const s = read<Seen>(SEEN, {}), now = dayNo(), by = new Map<string, number>();
  for (const [k, [d, n]] of Object.entries(s)) {
    const [cc, uu] = k.split('|');
    if (cc === c && n < GAPS.length && now - d >= GAPS[n]) by.set(uu, (by.get(uu) ?? 0) + 1);
  }
  return [...by].map(([u, n]) => ({ u, n })).sort((a, b) => b.n - a.n);
}
/** Answered right when due: on to the next comeback. */
export function cameBack(c: string, u: string, i: number) {
  const s = read<Seen>(SEEN, {}), k = `${c}|${u}|${i}`, e = s[k];
  if (!e || e[1] >= GAPS.length || dayNo() - e[0] < GAPS[e[1]]) return;
  e[1]++; write(SEEN, s);
}

// ---------- Try it today ----------
export interface Quest { day: number; text: string; c: string; u: string }
export function setQuest(q: Omit<Quest, 'day'>) { write(QUEST, { ...q, day: dayNo() }); }
export function questToday(): Quest | null { const q = read<Quest | null>(QUEST, null); return q && q.day === dayNo() ? q : null; }

// ---------- When will you use this? ----------
const USE_ID = 7700;
/** A gentle reminder at the time picked (0 morning, 1 evening, 2 before sleep): the next one of those hours. */
export async function remindUse(when: number, title: string, body: string, hash: string) {
  if (!isNative()) return;
  const H = [[7, 30], [18, 30], [22, 0]][when];
  if (!H) return;
  const at = new Date(); at.setHours(H[0], H[1], 0, 0);
  if (at.getTime() < Date.now() + 10 * 60000) at.setDate(at.getDate() + 1);
  try {
    const { LocalNotifications } = await import('@capacitor/local-notifications');
    await LocalNotifications.cancel({ notifications: [{ id: USE_ID + when }] });
    await LocalNotifications.schedule({ notifications: [{ id: USE_ID + when, title, body: body.slice(0, 240), schedule: { at, allowWhileIdle: true }, extra: { hash }, smallIcon: 'ic_stat_crescent' }] });
  } catch (e) { console.warn('Course reminder could not be scheduled', e); }
}
