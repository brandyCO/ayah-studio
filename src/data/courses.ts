// Levelled courses (owner request 2026-12-02; plan: Claude Doc "Levelled Quran, Hadith, Arabic and Deen courses").
// Five courses on Learn's switcher: Memorise is the hifz path as it always was (learnPath.ts); the other four are built
// by scripts/make-courses.mjs from sources the app already holds and played by courseLesson.ts:
//   understand  ayat with their meanings (the bundled text, translation and Quran.com word meanings)
//   arabic      the letters, then the Quran's most frequent words
//   topics      one course per topic (owner 2026-12-02): Arba'in, adhkar, manners… (Hadith) and creed, purification,
//               prayer, fasting… (Deen), from HadeethEnc's categories; listed in data/courses/index/{lang}.json
// A unit has COINS coins; each coin is played ROUNDS times with fresh questions (Duolingo's levels inside a node).
// Progress is one localStorage object `courseDone` {"course:unit": rounds done}, synced and merged by taking the larger
// number (cloud/kv.ts UNION), so nothing earned is lost. Unit files (hadith-based courses) download when reached, the
// next two quietly with them, and are kept for offline use (Cache Storage `courses`).
import { Capacitor } from '@capacitor/core';
import { PUBLIC_URL } from '../cloud/config';
import { FILES, timedFetch } from '../net';
import { lang } from '../i18n';
import '../i18n/late'; // the English strings outside the first page

/** memorise / understand / arabic, or a topic course's id from data/courses/index (Salah, Arba'in…). */
export type CourseId = string;
export const QURAN_COURSES = ['memorise', 'understand', 'arabic'];
/** A topic course as the index lists it, in the reader's language. */
export interface Topic { id: string; fam: 'hadith' | 'deen'; name: string; sub: string; units: number }
export const COINS = 7;
export const ROUNDS = 4;
export const UNIT_ROUNDS = COINS * ROUNDS;

/** One unit on a course map. Hadith courses: `t` the topic, `p` its part, `ids` its hadiths. Understand: `r` the
 *  ranges [surah, from, to]. Arabic: `l` letters, or `w` words [form, surah, ayah, wordIndex, count]. */
export interface Unit {
  id: string;
  t?: string;
  p?: number;
  ids?: number[];
  /** each hadith's title in this language (the encyclopedia's; An-Nawawi's Forty) */
  ti?: string[];
  r?: [number, number, number][];
  l?: string[];
  w?: [string, number, number, number, number][];
}
export interface CourseMap { levels: { units: Unit[] }[] }

/** A hadith as one language holds it (scripts/make-courses.mjs). */
export interface CHadith {
  t: string; s: string; ti: string; n: string; e?: string; h?: string[]; w?: [string, string][]; g?: string;
  /** a dhikr (the adhkar's own units): times said, when (s morning, m evening, sm both), the Quran range it is */
  d?: { c: number; w: string; q?: [number, number, number] };
  /** the encyclopedia's hadith about this dhikr, where it has one */
  v?: { t: string; s: string; ti: string; g?: string };
  /** the opening scene (our own words, English and Arabic only; scripts/courses/hooks) */
  k?: string;
}
/** A hadith ready for a lesson: the reader's language (else English, marked `f`), and its Arabic. */
export interface Hadith extends CHadith { id: number; a: string; an: string; /** the Arabic title (a verbatim part) */ ati?: string; aw?: [string, string][]; f?: boolean; ref?: string; play?: () => void; /** Voice A clips exist (courseVoice.ts) */ say?: boolean; /** per line of hadithLines(): has a voice */ sayL?: boolean[] }

/** Test phase (Marwan 2026-12-22): Learn shows only the units being perfected, no other course, topic or unit.
 *  Set to null to bring every course back. */
export const FOCUS: { course: CourseId; units: string[] } | null = { course: 'arbain', units: ['h1', 'h2', 'h3'] };

const KEY = 'courseDone';
const PICK = 'courseNow';

export const currentCourse = (): CourseId => {
  if (FOCUS) return FOCUS.course;
  try { const v = localStorage.getItem(PICK) ?? ''; return /^[a-z]{2,20}$/.test(v) ? v : 'memorise'; } catch { return 'memorise'; }
};
/** Hadith-based: every course but the Quran ones. */
export const isTopic = (c: CourseId) => !QURAN_COURSES.includes(c);
export function setCourse(c: CourseId) {
  try { localStorage.setItem(PICK, c); } catch { /* ignore */ }
  window.dispatchEvent(new Event('course-changed'));
}

function readDone(): Record<string, number> {
  try { return JSON.parse(localStorage.getItem(KEY) || '{}') as Record<string, number>; } catch { return {}; }
}
/** Rounds done in a unit (0 … UNIT_ROUNDS; one more = its unit review passed). */
export const roundsDone = (c: CourseId, u: string): number => readDone()[`${c}:${u}`] ?? 0;
export function addRound(c: CourseId, u: string, to?: number) {
  const d = readDone();
  const k = `${c}:${u}`;
  d[k] = Math.max(d[k] ?? 0, to ?? (d[k] ?? 0) + 1);
  try { localStorage.setItem(KEY, JSON.stringify(d)); } catch { /* ignore */ }
}
/** Units finished (review passed) in a course: for the course sheet and Goals. */
export const unitsDone = (c: CourseId) => Object.entries(readDone()).filter(([k, v]) => k.startsWith(`${c}:`) && v > UNIT_ROUNDS).length;
export const anyCourseStarted = () => Object.keys(readDone()).length > 0;

// ---------- files ----------
const CACHE = 'courses';
const BUNDLED = ['understand', 'arabic'];
let topicsKept: Topic[] | null = null;
/** The topic courses (cached once loaded, so names can be shown at once afterwards). */
export async function topics(): Promise<Topic[]> {
  if (topicsKept) return topicsKept;
  const l = langOf();
  const d = await file<{ courses: Topic[] }>(`data/courses/index/${l}.json`).catch(() => file<{ courses: Topic[] }>('data/courses/index/en.json'));
  topicsKept = FOCUS ? d.courses.filter((x) => x.id === FOCUS!.course).map((x) => ({ ...x, units: FOCUS!.units.length })) : d.courses;
  return topicsKept;
}
export const topicNow = (c: CourseId) => topicsKept?.find((x) => x.id === c);
const langOf = () => (lang() as string);

/** A course file: in the app from the device's cache, then the bundled copy, then Cloudflare, then the site. */
export async function file<T>(path: string): Promise<T> {
  if (!Capacitor.isNativePlatform()) {
    const r = await fetch(`./${path}`);
    if (!r.ok) throw new Error(`HTTP ${r.status}`);
    return r.json() as Promise<T>;
  }
  const url = PUBLIC_URL + path;
  const cache = await caches.open(CACHE).catch(() => null);
  const hit = await cache?.match(url);
  if (hit) return hit.json() as Promise<T>;
  const local = await fetch(`./${path}`).catch(() => null);
  if (local?.ok) return local.json() as Promise<T>;
  const viaFiles = FILES ? await timedFetch(`${FILES}/${path}`, {}, 10000).catch(() => null) : null;
  const res = viaFiles?.ok ? viaFiles : await timedFetch(url, {}, 15000);
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  await cache?.put(url, res.clone()).catch(() => {});
  return res.json() as Promise<T>;
}

const maps = new Map<string, Promise<CourseMap>>();
export function courseMap(c: CourseId): Promise<CourseMap> {
  const path = BUNDLED.includes(c) ? `data/courses/${c}/map.json` : `data/courses/${c}/${langOf()}.json`;
  if (!maps.has(path)) {
    const p = file<CourseMap>(path).catch(async (e) => {
      if (BUNDLED.includes(c) || langOf() === 'en') throw e;
      return file<CourseMap>(`data/courses/${c}/en.json`);
    });
    p.catch(() => maps.delete(path));
    maps.set(path, FOCUS ? p.then((m) => focused(c, m)) : p);
  }
  return maps.get(path)!;
}

/** The map trimmed to the focus units (one level), or nothing of a course outside the focus. */
function focused(c: CourseId, m: CourseMap): CourseMap {
  if (!FOCUS) return m;
  if (c !== FOCUS.course) return { levels: [] };
  const keep = m.levels.flatMap((l) => l.units).filter((u) => FOCUS!.units.includes(u.id));
  return { levels: [{ units: keep }] };
}

const units = new Map<string, Promise<Record<string, CHadith>>>();
function unitFile(c: string, l: string, u: string): Promise<Record<string, CHadith>> {
  const path = `data/courses/${c}/${l}/${u}.json`;
  if (!units.has(path)) {
    // A language with none of this unit's hadiths translated has no file: nothing to show from it.
    const p = file<{ items: Record<string, CHadith> }>(path).then((d) => d.items, () => {
      units.delete(path); // a failed download is asked again next time, never kept as empty
      return {};
    });
    units.set(path, p);
  }
  return units.get(path)!;
}

/** A hadith unit's items: the reader's language, else English, with the Arabic always. Null offline before a first look. */
export async function hadithUnit(c: CourseId, u: Unit): Promise<Hadith[] | null> {
  const l = langOf();
  const [arF, enF, myF] = await Promise.all([unitFile(c, 'ar', u.id), l === 'en' || l === 'ar' ? null : unitFile(c, 'en', u.id), l === 'ar' ? null : unitFile(c, l, u.id)]);
  if (!Object.keys(arF).length) return null;
  const out: Hadith[] = [];
  for (const id of u.ids ?? []) {
    const a = arF[id];
    if (!a) continue;
    const mine = l === 'ar' ? a : myF?.[id];
    const base = mine ?? enF?.[id] ?? a;
    out.push({ ...base, id, a: a.t, an: a.n, aw: a.w, ati: a.ti, f: !mine && l !== 'ar' ? true : undefined });
  }
  return out;
}

/** The unit after `u` in its course, and the one after that: fetched quietly so the next lessons work offline. */
export function prefetchAfter(c: CourseId, map: CourseMap, u: string) {
  const all = map.levels.flatMap((lv) => lv.units);
  const k = all.findIndex((x) => x.id === u);
  for (const x of all.slice(k, k + 3)) void hadithUnit(c, x).catch(() => {});
}

/** Every unit of a level kept on the phone (the "Download this level" switch). Resolves with how many came. */
export async function keepLevel(c: CourseId, map: CourseMap, level: number): Promise<number> {
  let n = 0;
  for (const u of map.levels[level]?.units ?? []) { if (await hadithUnit(c, u).catch(() => null)) n++; }
  return n;
}
