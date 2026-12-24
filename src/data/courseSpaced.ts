// Spaced comebacks for course items (owner 2026-12-05): an item met in a lesson comes back in Practice 1, 3, 7, 16 and 30 days
// later (each right answer there moves it on). Plus the day's "Try it today" quest (a lesson of a hadith met today,
// in the source's own words) and the "When will you use this?" reminder. This device's localStorage, synced by kv.ts.
import { isNative } from '../native';
import { itemRecall } from './courseModel';
import { scheduleInexact } from '../inexactNotes';

const SEEN = 'courseSeen', QUEST = 'courseQuest';
const GAPS = [1, 3, 7, 16, 30];
// Personal (Marwan 13 Dec): an item also comes back as soon as this learner's memory of it falls under half (the model's
// half-lives), however far along its fixed gaps it is.
const fading = (c: string, u: string, i: number) => { const r = itemRecall(c, u, i); return r !== null && r < 0.5; };
export const dayNo = (t = Date.now()) => Math.floor((t - new Date(t).getTimezoneOffset() * 60000) / 864e5);
type Seen = Record<string, [number, number]>; // "c|u|i" → [day met, comebacks done]
const read = <T,>(k: string, d: T): T => { try { return (JSON.parse(localStorage.getItem(k) || 'null') as T) ?? d; } catch { return d; } };
/** Only well-formed "c|u|i" → [day, n] entries (anything else under the key is skipped, never iterated). */
const entries = (s: Seen): [string, [number, number]][] =>
  Object.entries(s).filter((e): e is [string, [number, number]] => Array.isArray(e[1]) && e[1].length >= 2 && e[0].split('|').length === 3);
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
  for (const [k, [d, n]] of entries(s)) {
    const [cc, uu, i] = k.split('|');
    if (cc === c && uu === u && ((n < GAPS.length && now - d >= GAPS[n]) || fading(c, u, Number(i)))) out.push(Number(i));
  }
  return out;
}
/** Units with items due today, most first. */
export function dueUnits(c: string): { u: string; n: number }[] {
  const s = read<Seen>(SEEN, {}), now = dayNo(), by = new Map<string, number>();
  for (const [k, [d, n]] of entries(s)) {
    const [cc, uu, i] = k.split('|');
    if (cc === c && ((n < GAPS.length && now - d >= GAPS[n]) || fading(c, uu, Number(i)))) by.set(uu, (by.get(uu) ?? 0) + 1);
  }
  return [...by].map(([u, n]) => ({ u, n })).sort((a, b) => b.n - a.n);
}
/** Answered right when due: on to the next comeback. */
export function cameBack(c: string, u: string, i: number) {
  const s = read<Seen>(SEEN, {}), k = `${c}|${u}|${i}`, e = s[k];
  if (!Array.isArray(e) || e[1] >= GAPS.length || dayNo() - e[0] < GAPS[e[1]]) return; // (a fading item is renewed by the model's half-life)
  e[1]++; write(SEEN, s);
}

// ---------- Try it today ----------
export interface Quest { day: number; text: string; c: string; u: string }
export function setQuest(q: Omit<Quest, 'day'>) { write(QUEST, { ...q, day: dayNo() }); }
export function questToday(): Quest | null { const q = read<Quest | null>(QUEST, null); return q && q.day === dayNo() ? q : null; }

// ---------- When will you use this? ----------
const USE_ID = 7700;
/** A gentle reminder at the time picked (0 morning, 1 evening, 2 before sleep): the next one of those hours. */
/** `title` is the bank's line (src/data/reminderBank.ts) when `rb` is given. */
export async function remindUse(when: number, title: string, body: string, hash: string, rb?: string) {
  if (!isNative()) return;
  const H = [[7, 30], [18, 30], [22, 0]][when];
  if (!H) return;
  const at = new Date(); at.setHours(H[0], H[1], 0, 0);
  if (at.getTime() < Date.now() + 10 * 60000) at.setDate(at.getDate() + 1);
  try {
    const { LocalNotifications } = await import('@capacitor/local-notifications');
    await LocalNotifications.cancel({ notifications: [{ id: USE_ID + when }] });
    await scheduleInexact(LocalNotifications, { notifications: [{ id: USE_ID + when, title, body: body.slice(0, 240), schedule: { at, allowWhileIdle: true }, extra: { hash, rb }, smallIcon: 'ic_stat_crescent' }] });
    if (rb) noteBank(rb, at.getTime(), String(when));
  } catch (e) { console.warn('Course reminder could not be scheduled', e); }
}

// --- the lesson at your usual time (Duolingo's reminder): the time of day lessons are finished, kept 30 days
// (localStorage `courseTimes`, day → minutes after midnight); from 4 days on, tomorrow's note comes at the median
// of the last 3 weeks (07:00–22:00), until then none.
const TIMES = 'courseTimes';
const TIME_ID = 7703;
export function usualLessonAt(now = new Date()): { h: number; m: number } | null {
  let t: Record<string, number> = {};
  try { t = JSON.parse(localStorage.getItem(TIMES) ?? '{}') ?? {}; } catch { /* none */ }
  const today = now.toISOString().slice(0, 10);
  t[today] = now.getHours() * 60 + now.getMinutes();
  const keys = Object.keys(t).sort().slice(-30), out: Record<string, number> = {};
  for (const k of keys) if (typeof t[k] === 'number') out[k] = t[k];
  try { localStorage.setItem(TIMES, JSON.stringify(out)); } catch { /* full or private */ }
  const from = new Date(now.getTime() - 21 * 864e5).toISOString().slice(0, 10);
  const v = Object.entries(out).filter(([k]) => k >= from).map(([, m]) => m).sort((a, b) => a - b);
  if (v.length < 4) return null;
  const mid = v.length >> 1, m = Math.round(v.length % 2 ? v[mid] : (v[mid - 1] + v[mid]) / 2);
  const at = Math.min(22 * 60, Math.max(7 * 60, Math.round(m / 15) * 15));
  return { h: Math.floor(at / 60), m: at % 60 };
}
/** After a lesson: tomorrow's note at the usual lesson time (replaces the one before; a lesson tomorrow moves it on). */
export async function remindUsual(title: string, body: string, hash: string, rb?: string) {
  const u = usualLessonAt();
  if (!u || !isNative()) return;
  const at = new Date(); at.setDate(at.getDate() + 1); at.setHours(u.h, u.m, 0, 0);
  try {
    const { LocalNotifications } = await import('@capacitor/local-notifications');
    await LocalNotifications.cancel({ notifications: [{ id: TIME_ID }] });
    await scheduleInexact(LocalNotifications, { notifications: [{ id: TIME_ID, title, body, schedule: { at, allowWhileIdle: true }, extra: { hash, rb }, smallIcon: 'ic_stat_crescent' }] });
    if (rb) noteBank(rb, at.getTime());
  } catch (e) { console.warn('Course reminder could not be scheduled', e); }
}

/** A course reminder scheduled with a line from a bank replaces that notification's earlier one (`d` has one per time
 *  of day: three different notifications). */
function noteBank(id: string, at: number, slot = '') {
  void import('./reminderBank').then((m) => m.noteScheduled(id[0] as 'n' | 'd', [{ id, at }], slot));
}
