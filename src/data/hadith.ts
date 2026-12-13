// Hadiths for the prayer notifications, the hadith page and "Hadith of the day" (owner request 2026-11-28).
// Source: HadeethEnc, the Encyclopedia of Translated Prophetic Hadiths (hadeethenc.com): graded by scholars, translated
// by people; only hadiths it grades authentic (صحيح), never reworded or cut. scripts/make-hadith.mjs writes
//   public/data/hadith/index.json        { langs: { code: count } }
//   public/data/hadith/{code}.json       { n: [[id, text, source], …] } the hadiths short enough to show whole in a
//                                        notification, in that language (Arabic: the original)
//   public/data/hadith/{code}/d{k}.json  { id: Detail } k = id % 32: the full record for the hadith page
// Files are named by the app's language codes (Kurdish = ckb). The notification files ship with the app; the detail files come from Cloudflare (else the site) on first open in the
// apps, kept in Cache Storage, like the word times.
// Order: each person walks their own shuffle of the list (seed made once, kept in localStorage `hadithOrder` and synced),
// one hadith per prayer: day d, prayer k → order[(d × 5 + k) mod N], so every user, day and prayer differs and a
// hadith comes back only after the whole list (N / 5 days). Hadith of the day walks the same order from the other end.
import { Capacitor } from '@capacitor/core';
import { PUBLIC_URL } from '../cloud/config';
import { FILES, timedFetch } from '../net';
import { LATE_FILES, fetchLate } from './lateFiles';
import { lang } from '../i18n';
import '../i18n/late'; // the English strings outside the first page

export type NoteHadith = [id: number, text: string, source: string];
export interface HadithDetail {
  /** The hadith in this language (Arabic: the original). */
  t: string;
  /** The Arabic original. */
  a: string;
  /** Who reported it / where: "Narrated by Muslim". */
  s: string;
  /** The grade as written by the source ("Authentic"). */
  g: string;
  /** Explanation. */
  e?: string;
  /** Lessons drawn from it. */
  h?: string[];
  /** Short title. */
  ti?: string;
}

const CHUNKS = 32;
const PRAYERS_A_DAY = 5;

let index: Promise<Record<string, number>> | null = null;
/** Our language code → the encyclopedia's (for links to its pages), from index.json's `src`. */
let theirs: Record<string, string> = {};
function langs(): Promise<Record<string, number>> {
  return (index ??= fetch('./data/hadith/index.json').then((r) => r.json())
    .then((d) => { theirs = d.src ?? {}; return d.langs ?? {}; }).catch(() => { index = null; return {}; }));
}

/** Fewer short hadiths than this in a language and they would come round again within weeks: English instead. */
const MIN_LIST = 100;

/** The language the hadiths are shown in: the interface's when the encyclopedia has enough of them, else English. */
export async function hadithLang(): Promise<string> {
  const have = await langs();
  const l = lang();
  if ((have[l] ?? 0) >= MIN_LIST) return l;
  return have.en ? 'en' : 'ar';
}

/** Hadith lists inside the apps (the rest come after the install; android.yml / ios.yml / release.yml keep these). */
export const BUNDLED_HADITH = ['en', 'ar'];
const lists = new Map<string, Promise<NoteHadith[]>>();
export function noteHadiths(code: string): Promise<NoteHadith[]> {
  if (!lists.has(code)) {
    // The apps carry English and Arabic; the other languages' lists download after the install (lateFiles.ts).
    const get = LATE_FILES && !BUNDLED_HADITH.includes(code) ? fetchLate(`data/hadith/${code}.json`) : fetch(`./data/hadith/${code}.json`);
    const p = get.then((r) => r.json()).then((d) => (d.n ?? []) as NoteHadith[]);
    p.catch(() => lists.delete(code));
    lists.set(code, p);
  }
  return lists.get(code)!.catch(() => []);
}

interface Order { seed: number; start: number }
function order(): Order {
  try {
    const v = JSON.parse(localStorage.getItem('hadithOrder') ?? 'null');
    if (v && Number.isInteger(v.seed) && Number.isInteger(v.start)) return v;
  } catch { /* ignore */ }
  const o = { seed: Math.floor(Math.random() * 2 ** 31), start: dayNo(new Date()) };
  try { localStorage.setItem('hadithOrder', JSON.stringify(o)); } catch { /* ignore */ }
  return o;
}
const dayNo = (d: Date) => Math.floor(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 86_400_000);

/** A shuffle of 0..n-1 by the seed (mulberry32 + Fisher–Yates), the same on every device with the same seed. */
const perms = new Map<string, number[]>();
function perm(n: number, seed: number): number[] {
  const key = `${n}:${seed}`;
  let p = perms.get(key);
  if (p) return p;
  let s = seed >>> 0;
  const rnd = () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let x = s;
    x = Math.imul(x ^ (x >>> 15), x | 1);
    x ^= x + Math.imul(x ^ (x >>> 7), x | 61);
    return ((x ^ (x >>> 14)) >>> 0) / 4294967296;
  };
  p = Array.from({ length: n }, (_, i) => i);
  for (let i = n - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [p[i], p[j]] = [p[j], p[i]]; }
  perms.set(key, p);
  return p;
}

const pos = (i: number, n: number) => ((i % n) + n) % n;

/** The hadith for prayer `k` (0 = Fajr … 4 = Isha) on `date`, from `list`. */
export function hadithFor(list: NoteHadith[], date: Date, k: number): NoteHadith | null {
  if (!list.length) return null;
  const o = order();
  return list[perm(list.length, o.seed)[pos((dayNo(date) - o.start) * PRAYERS_A_DAY + k, list.length)]];
}

/** Hadith of the day: the same order walked from its end, so it rarely meets the day's prayer hadiths. */
export async function hadithOfDay(date = new Date()): Promise<{ code: string; h: NoteHadith } | null> {
  let code = await hadithLang();
  let list = await noteHadiths(code);
  if (!list.length && code !== 'en') list = await noteHadiths((code = 'en')); // not downloaded yet, offline
  if (!list.length) return null;
  const o = order();
  return { code, h: list[perm(list.length, o.seed)[pos(-1 - (dayNo(date) - o.start), list.length)]] };
}

const CACHE = 'hadith';
async function detailFile(path: string): Promise<Response> {
  if (!Capacitor.isNativePlatform()) return fetch(path);
  const url = PUBLIC_URL + path.replace(/^\.\//, '');
  const cache = await caches.open(CACHE);
  const hit = await cache.match(url);
  if (hit) return hit;
  // The bundled copy first (test builds keep them), then Cloudflare, then the site; kept under the site's address.
  const local = await fetch(path).catch(() => null);
  if (local?.ok) return local;
  const viaFiles = FILES ? await timedFetch(`${FILES}/${path.replace(/^\.\//, '')}`, {}, 10000).catch(() => null) : null;
  const res = viaFiles?.ok ? viaFiles : await fetch(url);
  if (res.ok) await cache.put(url, res.clone());
  return res;
}

const chunks = new Map<string, Promise<Record<string, HadithDetail>>>();
/** The full record of a hadith in `code` (null when it cannot be had, e.g. offline the first time). */
export async function hadithDetail(id: number, code: string): Promise<HadithDetail | null> {
  const path = `./data/hadith/${code}/d${id % CHUNKS}.json`;
  if (!chunks.has(path)) {
    const p = detailFile(path).then((r) => { if (!r.ok) throw new Error(`HTTP ${r.status}`); return r.json(); });
    p.catch(() => chunks.delete(path));
    chunks.set(path, p);
  }
  try { return (await chunks.get(path)!)[id] ?? null; } catch { return null; }
}

/** The encyclopedia's own page for the hadith (credit + "read more"). */
export const sourceUrl = (id: number, code: string) => `https://hadeethenc.com/${theirs[code] ?? code}/browse/hadith/${id}`;

// My hadiths: saved from the hadith page (localStorage `myHadiths`, synced: newest first).
export interface Saved { id: number; at: number }
export function savedHadiths(): Saved[] {
  try {
    const v = JSON.parse(localStorage.getItem('myHadiths') ?? '[]');
    return Array.isArray(v) ? v.filter((x) => Number.isInteger(x?.id) && typeof x.at === 'number') : [];
  } catch {
    return [];
  }
}
export const isSaved = (id: number) => savedHadiths().some((x) => x.id === id);
export function toggleSaved(id: number): boolean {
  const cur = savedHadiths();
  const on = !cur.some((x) => x.id === id);
  const next = on ? [{ id, at: Date.now() }, ...cur].slice(0, 500) : cur.filter((x) => x.id !== id);
  try { localStorage.setItem('myHadiths', JSON.stringify(next)); } catch { /* ignore */ }
  return on;
}
