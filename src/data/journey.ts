// Your journey (Me tab): the daily streak, the weekly streak, the free weekly streak freeze and the
// stats (pages, ayat, minutes listened, surahs finished, reels made). Kept on the device (localStorage
// `journey`) and, when signed in, synced: each device's own record, read combined (see the bottom);
// pages per day come from the reading log (readLog.ts).
//
// Honest counting: a page counts only after it has been open on screen for the reading time the
// user picked (default 1½ min, timer paused while the app is hidden); swiping past does not count.
// A surah is finished when every one of its pages has been read (counted) since its last finish,
// all within 60 days. Minutes listened = recitation actually played in the player.
//
// Streak: a day is lit when one of the day's goals is met (a counted page always counts; with no
// goals set, opening the app is enough; see rewards.ts). A missed day is covered by the week's free freeze
// (one per week, Saturday first, used by itself), and one extra freeze every 30 days covers a
// second missed day in a week (owner decision 2026-10-31). When the missed days cannot all be
// covered, the flame goes out; `lost` keeps what was lost for a friend to relight it (later).
import { noteFlameTime } from './usualTime';
import { dayKey, readLog, readLogAll, setOtherLogs } from './readLog';
import type { Mushaf } from './mushaf';
import { touchPref } from '../ui/prefs';
import { mark } from '../usage';

const KEY = 'journey';
const KEEP_DAYS = 400;
const DAY = 86_400_000;
const FINISH_WINDOW = 60 * DAY;
/** Days between two extra freezes. */
export const EXTRA_EVERY = 30;

interface DayRec {
  /** Opened the app. */
  o?: 1;
  /** The flame was lit (a goal met). */
  f?: 1;
  /** Ayat read (ayat starting on the pages counted). */
  ay?: number;
  /** Seconds of recitation listened to. */
  l?: number;
  /** Reels exported. */
  r?: number;
  /** Surahs finished. */
  s?: number[];
  /** Juz finished. */
  j?: number[];
  /** Dhikr counted, by id (tasbih counter). */
  dk?: Record<string, number>;
  /** Ayat memorised (marked by the user). */
  m?: number;
  /** Learn: lessons and tasmi' passed (a new chunk, a link, a whole surah, watering, a page). */
  ls?: number;
  /** Learn: new lessons passed without a wrong answer or a slip (extra XP in Ranks). */
  lf?: number;
  /** combo bonus XP from lessons (≤ 5 a lesson, rank_combo) */
  lc?: number;
  /** Morning adhkar all said in the app's adhkar session. */
  ad?: 1;
  /** Evening adhkar all said. */
  am?: 1;
  /** Du'a moments said in full (session keys: 'wake', 'salah:fajr', …, 'sleep', 'adhan:asr'). */
  dm?: string[];
  /** Every daily goal was met. */
  g?: 1;
  /** Rewards claimed that day: goal ids, and 'all' for every goal met. */
  cl?: string[];
  /** The user's own goals: id → times done that day. */
  cu?: Record<string, number>;
  /** Light earned by each reward claimed that day (goal id, 'all', or 'b:' + badge id). */
  n?: Record<string, number>;
  /** Ayat shared (copied as text, or a reel shared). */
  sh?: number;
  /** Boost hours (prayerClock.ts): the base Ranks XP of what was done inside a boost — pages 10, surahs 30, reels 15,
   *  lessons 15 — and the seconds listened inside one. Ranks doubles them (rank_boost). */
  bo?: number;
  bl?: number;
}
export interface Totals { pages: number; ayat: number; listen: number; surahs: number; reels: number; dhikr: number; juz: number; memorised: number; shares: number }
interface State {
  days: Record<string, DayRec>;
  frozen: string[];
  /** The frozen days the 30-day extra freeze covered (also in `frozen`). */
  extra?: string[];
  revived: string[];
  totals: Totals;
  /** Page → when it was last counted (ms). */
  pageLast: Record<number, number>;
  /** Surah → when it was last finished (ms). */
  finished: Record<number, number>;
  /** Juz → when it was last finished (ms). */
  juzDone: Record<number, number>;
  /** Badge id → the day it was earned. */
  badges: Record<string, string>;
  /** The flame that went out: its length and the days missed. */
  lost?: { n: number; days: string[]; at: string };
  best: number;
  /** The day the missed days before it were last settled. */
  settled?: string;
  /** Badges whose reward was claimed (the animation played). */
  claimed: Record<string, 1>;
  /** Lifetime counts of the days dropped after KEEP_DAYS (dayCounts()), so badges keep counting them. */
  past?: Record<string, number>;
}

const empty = (): State => ({
  days: {}, frozen: [], revived: [], pageLast: {}, finished: {}, juzDone: {}, badges: {}, claimed: {}, best: 0,
  totals: { pages: 0, ayat: 0, listen: 0, surahs: 0, reels: 0, dhikr: 0, juz: 0, memorised: 0, shares: 0 },
});

let cache: State | null = null;
function load(): State {
  if (cache) return cache;
  const s = empty();
  try {
    const v = JSON.parse(localStorage.getItem(KEY) ?? 'null');
    if (v && typeof v === 'object') {
      const isDay = (k: unknown): k is string => typeof k === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(k);
      if (v.days && typeof v.days === 'object') for (const [k, d] of Object.entries(v.days)) if (isDay(k) && d && typeof d === 'object') s.days[k] = d as DayRec;
      if (Array.isArray(v.frozen)) s.frozen = v.frozen.filter(isDay);
      if (Array.isArray(v.revived)) s.revived = v.revived.filter(isDay);
      if (Array.isArray(v.extra)) s.extra = v.extra.filter(isDay);
      if (v.totals && typeof v.totals === 'object') for (const k of Object.keys(s.totals) as (keyof Totals)[]) {
        const n = Number(v.totals[k]);
        if (Number.isFinite(n) && n >= 0) s.totals[k] = n;
      }
      if (v.pageLast && typeof v.pageLast === 'object') s.pageLast = v.pageLast;
      if (v.finished && typeof v.finished === 'object') s.finished = v.finished;
      if (v.juzDone && typeof v.juzDone === 'object') s.juzDone = v.juzDone;
      if (v.badges && typeof v.badges === 'object') s.badges = renameBadges(v.badges);
      if (v.lost && Array.isArray(v.lost.days)) s.lost = v.lost;
      if (Number.isFinite(v.best)) s.best = v.best;
      if (typeof v.settled === 'string') s.settled = v.settled;
      if (v.claimed && typeof v.claimed === 'object') s.claimed = renameBadges(v.claimed);
      if (v.past && typeof v.past === 'object') s.past = v.past;
    }
  } catch {
    /* ignore */
  }
  return (cache = s);
}
/** Bumped on every change: lets streak() and stats('all') reuse their last answer. */
let ver = 0;
// Writing the whole journey (a year is ~40 KB) on every tasbih tap made fast counting heavy on a cheap
// phone: the copy in memory is the truth, and the phone's storage gets it at most once a second and
// whenever the app is hidden or closed.
let writeTimer = 0;
function write() {
  clearTimeout(writeTimer);
  writeTimer = 0;
  if (!cache) return;
  try {
    localStorage.setItem(KEY, JSON.stringify(cache));
  } catch {
    /* ignore */
  }
}
/** Puts a waiting change into storage now (sync reads the stored copy; also on hide / close). */
export function flushJourney() { if (writeTimer) write(); }
if (typeof document !== 'undefined') {
  document.addEventListener('visibilitychange', () => { if (document.hidden) flushJourney(); });
  window.addEventListener('pagehide', flushJourney);
}
function save() {
  ver++;
  load();
  if (!writeTimer) writeTimer = window.setTimeout(write, 1000);
  window.dispatchEvent(new Event('journey-changed'));
}
const today = (now = new Date()) => load().days[dayKey(now)] ??= {};
/** Today's record (read only). */
export const todayRec = (now = new Date()): Readonly<DayRec> => view().days[dayKey(now)] ?? {};
export const totals = (): Readonly<Totals> => view().totals;
/** Distinct pages ever counted (on all the user's devices). */
export const pagesEver = () => Object.keys(view().pageLast).length;
export const pageLast = (): Readonly<Record<number, number>> => view().pageLast;
/** The page was counted as read at or after `ms`. */
export const pageReadSince = (page: number, ms: number) => (view().pageLast[page] ?? 0) >= ms;
export const earnedBadges = (): Readonly<Record<string, string>> => view().badges;
/** Records newly earned badges; returns their ids. */
export function earnBadges(ids: string[], now = new Date()): string[] {
  const s = load();
  const got = view().badges;
  const fresh = ids.filter((id) => !got[id]);
  if (!fresh.length) return [];
  for (const id of fresh) s.badges[id] = dayKey(now);
  save();
  return fresh;
}
/** Rewards: a goal met today (or 'all'), or an earned badge, once claimed on the Me screen. */
export const goalClaimed = (id: string, now = new Date()) => !!todayRec(now).cl?.includes(id);
export const badgeClaimed = (id: string) => !!view().claimed[id];
export function claimGoal(id: string, light = 0, now = new Date()) {
  const d = today(now);
  if (d.cl?.includes(id)) return;
  mark('ev:claim');
  d.cl = [...(d.cl ?? []), id];
  if (light > 0) d.n = { ...d.n, [id]: Math.round(light) };
  save();
}
export function claimBadge(id: string, light = 0, now = new Date()) {
  const s = load();
  if (s.claimed[id]) return;
  s.claimed[id] = 1;
  if (light > 0) { const d = today(now); d.n = { ...d.n, [`b:${id}`]: Math.round(light) }; }
  save();
}
const dayLight = (d: Readonly<DayRec> | undefined) => Object.values(d?.n ?? {}).reduce((a, b) => a + b, 0);
/** Light earned on one day (all the user's devices). */
export const lightOn = (k: string) => dayLight(view().days[k]);
/** All days (read only), for summaries. */
export const allDays = (): Readonly<Record<string, Readonly<DayRec>>> => view().days;

// --- days and weeks ---
const parse = (k: string) => { const [y, m, d] = k.split('-').map(Number); return new Date(y, m - 1, d); };
export const addDays = (k: string, n: number) => { const d = parse(k); d.setDate(d.getDate() + n); return dayKey(d); };
/** The Saturday of the week holding day `k`: one week everywhere, Saturday → Friday like Ranks (owner decision 2026-11-13). */
export const weekOf = (k: string) => { const d = parse(k); return addDays(k, -((d.getDay() + 1) % 7)); };

function covered(s = view()): Set<string> {
  const out = new Set(s.frozen.concat(s.revived));
  for (const [k, d] of Object.entries(s.days)) if (d.f) out.add(k);
  return out;
}

/** Settles the unlit days before day `k` once: the weekly freeze covers them, or the flame goes out. */
function settle(s: State, k: string) {
  if (s.settled === k) return;
  s.settled = k;
  if (s.lost?.at === k) delete s.lost; // worked out again below (another device's days may cover it now)
  const v = view();
  const cov = covered(v);
  let last = '';
  for (const d of cov) if (d < k && d > last) last = d;
  if (last) {
    const gap: string[] = [];
    for (let d = addDays(last, 1); d < k && gap.length < 400; d = addDays(d, 1)) gap.push(d);
    if (gap.length) {
      const extra = v.extra ?? [];
      const frozenWeeks = new Set(v.frozen.filter((d) => !extra.includes(d)).map(weekOf));
      let lastExtra = extra.reduce((a, d) => (d > a ? d : a), '');
      const used: string[] = [];
      const ok = gap.every((d) => {
        const w = weekOf(d);
        if (!frozenWeeks.has(w)) { frozenWeeks.add(w); return true; }
        if (lastExtra && d < addDays(lastExtra, EXTRA_EVERY)) return false;
        lastExtra = d;
        used.push(d);
        return true;
      });
      if (ok) { s.frozen.push(...gap); if (used.length) s.extra = [...(s.extra ?? []), ...used]; }
      else {
        const n = streakOn(last, cov);
        if (n >= 2) s.lost = { n, days: gap, at: k };
      }
    }
  }
}

/** Marks today as opened and settles any missed days before it. */
export function recordOpen(now = new Date()) {
  const s = load();
  const k = dayKey(now);
  if (s.days[k]?.o && s.settled === k) return;
  settle(s, k);
  today(now).o = 1;
  const cutoff = addDays(k, -KEEP_DAYS);
  for (const d of Object.keys(s.days)) if (d < cutoff) {
    for (const [f, n] of Object.entries(dayCounts(d, s.days[d]))) if (n) (s.past ??= {})[f] = (s.past[f] ?? 0) + n;
    delete s.days[d];
  }
  s.frozen = s.frozen.filter((d) => d >= cutoff);
  s.revived = s.revived.filter((d) => d >= cutoff);
  if (s.extra) s.extra = s.extra.filter((d) => d >= cutoff);
  if (s.lost && s.lost.at < addDays(k, -2)) delete s.lost; // a friend can relight it for 2 days
  ver++;
  s.best = Math.max(s.best, streakOn(k, covered()));
  save();
}

/** Lights today's flame (a goal was met); false when it was already lit. */
export function lightFlame(now = new Date()): boolean {
  const s = load();
  const k = dayKey(now);
  if (s.days[k]?.f) return false;
  settle(s, k);
  today(now).f = 1;
  noteFlameTime(now);
  ver++;
  s.best = Math.max(s.best, streakOn(k, covered()));
  save();
  nightDeed();
  return true;
}
/** A lesson passed or the flame lit: after Isha this finds the Fajr chest (ui/fajrChest.ts listens). */
const nightDeed = () => { try { window.dispatchEvent(new Event('night-deed')); } catch { /* no window */ } };

/** Consecutive covered days ending on day `k` (0 when `k` is not covered). */
function streakOn(k: string, cov: Set<string>): number {
  let n = 0;
  for (let d = k; cov.has(d) && n < 5000; d = addDays(d, -1)) n++;
  return n;
}

export interface Streak {
  /** Days in a row, today included when lit (else up to yesterday). */
  days: number;
  litToday: boolean;
  /** Weeks in a row with at least WEEK_DAYS lit days (this week counts once it has them). */
  weeks: number;
  best: number;
  /** This week's freeze: still free, or the day it covered. */
  freeze: { free: boolean; day?: string };
  /** The extra freeze (one every 30 days): ready, or the day it is ready again. */
  extra: { free: boolean; next?: string };
  /** Saturday → Friday of this week: lit, frozen, revived, today (not yet), or missed / to come. */
  week: { day: string; state: 'lit' | 'frozen' | 'revived' | 'today' | 'missed' | 'future' }[];
  lost?: { n: number; days: string[] };
}
export const WEEK_DAYS = 3;

let streakMemo: { ver: number; k: string; v: Streak } | null = null;
export function streak(now = new Date()): Streak {
  const k = dayKey(now);
  if (streakMemo && streakMemo.ver === ver && streakMemo.k === k) return streakMemo.v;
  const v = computeStreak(k);
  streakMemo = { ver, k, v };
  return v;
}
function computeStreak(k: string): Streak {
  const s = view();
  const cov = covered(s);
  const litToday = cov.has(k);
  const days = streakOn(litToday ? k : addDays(k, -1), cov);
  const wk = weekOf(k);
  const litIn = (w: string) => { let n = 0; for (let i = 0; i < 7; i++) if (cov.has(addDays(w, i))) n++; return n; };
  let weeks = litIn(wk) >= WEEK_DAYS ? 1 : 0;
  for (let w = addDays(wk, -7); litIn(w) >= WEEK_DAYS && weeks < 1000; w = addDays(w, -7)) weeks++;
  const extra = s.extra ?? [];
  const frozenHere = s.frozen.find((d) => weekOf(d) === wk && !extra.includes(d));
  const lastExtra = extra.reduce((a, d) => (d > a ? d : a), '');
  const extraNext = lastExtra ? addDays(lastExtra, EXTRA_EVERY) : '';
  const week = Array.from({ length: 7 }, (_, i) => {
    const day = addDays(wk, i);
    const state = s.frozen.includes(day) ? 'frozen' as const
      : s.revived.includes(day) ? 'revived' as const
        : cov.has(day) ? 'lit' as const
          : day === k ? 'today' as const : day < k ? 'missed' as const : 'future' as const;
    return { day, state };
  });
  return {
    days, litToday, weeks, best: Math.max(s.best, days),
    freeze: { free: !frozenHere, day: frozenHere }, week,
    extra: extraNext > k ? { free: false, next: extraNext } : { free: true },
    lost: s.lost && days < s.lost.n ? { n: s.lost.n, days: s.lost.days } : undefined,
  };
}

/** The longest run of lit days still kept, with its last day: the date of the longest-streak record. */
export function bestRun(): { n: number; end: string } | null {
  const cov = covered();
  let best: { n: number; end: string } | null = null;
  for (const k of [...cov].sort()) {
    if (cov.has(addDays(k, 1))) continue;
    const n = streakOn(k, cov);
    if (!best || n >= best.n) best = { n, end: k };
  }
  return best;
}

export type DayState = Streak['week'][number]['state'];
/** Each day from `from` to `to` (day keys, inclusive) as the streak shows it: the streak screen's month (≤ 62 days). */
export function dayStates(from: string, to: string, now = new Date()): { day: string; state: DayState }[] {
  const s = view();
  const cov = covered(s);
  const k = dayKey(now);
  const out: { day: string; state: DayState }[] = [];
  for (let day = from; day <= to && out.length < 62; day = addDays(day, 1)) {
    out.push({ day, state: s.frozen.includes(day) ? 'frozen' : s.revived.includes(day) ? 'revived' : cov.has(day) ? 'lit'
      : day === k ? 'today' : day < k ? 'missed' : 'future' });
  }
  return out;
}

// --- counting ---
const surahPagesCache = new WeakMap<Mushaf, { pages: Map<number, number[]>; onPage: Map<number, number[]>; juz: Map<number, number[]> }>();
function surahPages(m: Mushaf) {
  let c = surahPagesCache.get(m);
  if (c) return c;
  const pages = new Map<number, number[]>(); // surah → its pages
  const onPage = new Map<number, number[]>(); // page → ayat starting on it (count) · surahs on it
  const juz = new Map<number, number[]>(); // juz → its pages
  const ayat = new Map<number, number>();
  m.pages.forEach((pg, i) => {
    const p = i + 1;
    juz.set(pg.juz, [...(juz.get(pg.juz) ?? []), p]);
    const here = new Set<number>();
    for (const line of pg.lines) {
      if (line[0] === 'h' || line[0] === 'b') continue;
      for (const seg of line as [number, number, string][]) {
        here.add(seg[0]);
        if (m.segStart.get(seg) === 1) ayat.set(p, (ayat.get(p) ?? 0) + 1);
      }
    }
    for (const su of here) pages.set(su, [...(pages.get(su) ?? []), p]);
    onPage.set(p, [ayat.get(p) ?? 0, ...here]);
  });
  c = { pages, onPage, juz };
  surahPagesCache.set(m, c);
  return c;
}

type BoostClock = (now: number, lesson?: boolean, started?: number) => unknown;
let clock: BoostClock | null = null;
/** The prayer clock (prayerClock.ts) hands itself over when it loads — soon after start, with Ranks — so it stays out of
 *  the first load. */
export const setBoostClock = (c: BoostClock) => { clock = c; };
/** Keeps `pts` of base XP (or `sec` listened) done at `now` on the day when a boost hour held it: Ranks doubles it. */
function boostIf(now: Date, pts: number, sec = 0, lesson?: boolean, started?: number) {
  if (!clock?.(now.getTime(), lesson, started)) return;
  const d = today(now);
  if (pts) d.bo = (d.bo ?? 0) + pts;
  if (sec) d.bl = Math.round(((d.bl ?? 0) + sec) * 10) / 10;
}

/** A page was read (open for the reading time). Call after logging it in the reading log. */
export function countPage(m: Mushaf, page: number, now = new Date()) {
  mark('ev:page');
  const s = load();
  const { pages, onPage, juz } = surahPages(m);
  const [ay, ...surahs] = onPage.get(page) ?? [0];
  const t = now.getTime();
  const d = today(now);
  let boostPts = 10;
  d.ay = (d.ay ?? 0) + ay;
  s.totals.pages++;
  s.totals.ayat += ay;
  s.pageLast[page] = t;
  for (const su of surahs) {
    const since = Math.max(s.finished[su] ?? 0, t - FINISH_WINDOW);
    if ((pages.get(su) ?? []).every((p) => (s.pageLast[p] ?? 0) > since)) {
      s.finished[su] = t;
      d.s = [...(d.s ?? []), su];
      s.totals.surahs++;
      boostPts += 30;
    }
  }
  const jz = m.pages[page - 1]?.juz;
  if (jz) {
    const since = Math.max(s.juzDone[jz] ?? 0, t - FINISH_WINDOW);
    if ((juz.get(jz) ?? []).every((p) => (s.pageLast[p] ?? 0) > since)) {
      s.juzDone[jz] = t;
      d.j = [...(d.j ?? []), jz];
      s.totals.juz++;
    }
  }
  boostIf(now, boostPts);
  save();
}

/** Dhikr counted on the tasbih counter (`n` more of `id`). */
export function addDhikr(id: string, n = 1, now = new Date()) {
  const d = today(now);
  d.dk = { ...(d.dk ?? {}), [id]: Math.max(0, (d.dk?.[id] ?? 0) + n) };
  load().totals.dhikr = Math.max(0, load().totals.dhikr + n);
  save();
}

/** Ayat memorised today (marked by the user; `n` may be negative to correct). */
export function addMemorised(n: number, now = new Date()) {
  const d = today(now);
  const next = Math.max(0, (d.m ?? 0) + n);
  load().totals.memorised = Math.max(0, load().totals.memorised + next - (d.m ?? 0));
  d.m = next;
  save();
}

/** A Learn lesson or tasmi' was passed today (counted for goals, quests and Ranks). `started`: when it began (a lesson
 *  started inside a boost hour counts in full; else the last lesson screen opened). */
export function addLesson(now = new Date(), started?: number) {
  mark('ev:lesson');
  const d = today(now);
  d.ls = (d.ls ?? 0) + 1;
  boostIf(now, 15, 0, true, started);
  save();
  nightDeed();
  // A reminder shown in the last 2 hours worked (src/data/reminderBank.ts; loaded only where reminders were set).
  try { if (localStorage.getItem('remind:pend') || localStorage.getItem('remind:shown')) void import('./reminderBank').then((m) => m.noteLesson()); } catch { /* no storage */ }
}
/** A new lesson passed without a wrong answer or a slip (Ranks gives it extra XP). */
export function addFlawless(now = new Date()) {
  const d = today(now);
  d.lf = (d.lf ?? 0) + 1;
  save();
}

/** A lesson's combo bonus XP (1–5): kept for the day, sent with rank_combo. */
export function addCombo(xp: number, now = new Date()) {
  if (!(xp > 0)) return;
  const d = today(now);
  d.lc = (d.lc ?? 0) + Math.min(5, Math.round(xp));
  save();
}

/** One of the user's own goals: `n` more (or fewer) times today. */
export function addCustom(id: string, n: number, max: number, now = new Date()) {
  const d = today(now);
  const v = Math.max(0, Math.min(max, (d.cu?.[id] ?? 0) + n));
  d.cu = { ...(d.cu ?? {}), [id]: v };
  save();
}

/** The morning ('s') or evening ('m') adhkar all said today (set by the adhkar session). */
export function setAdhkar(done: boolean, period: 's' | 'm' = 's', now = new Date()) {
  const d = today(now);
  const f = period === 'm' ? 'am' : 'ad';
  if (done) d[f] = 1; else delete d[f];
  save();
}

/** A du'a moment was said in full today (its session key). */
export function markMoment(key: string, now = new Date()) {
  const d = today(now);
  if (d.dm?.includes(key)) return;
  d.dm = [...(d.dm ?? []), key];
  save();
}

/** Marks today as a day every goal was met (set once, never taken back). */
export function markGoalsMet(now = new Date()) {
  const d = today(now);
  if (d.g) return;
  d.g = 1;
  save();
}

/** Seconds of recitation listened to. */
export function addListen(sec: number, now = new Date()) {
  if (sec > 0) mark('ev:listen');
  if (!(sec > 0)) return;
  const d = today(now);
  d.l = Math.round(((d.l ?? 0) + sec) * 10) / 10;
  boostIf(now, 0, sec);
  load().totals.listen = Math.round((load().totals.listen + sec) * 10) / 10;
  save();
}

/** Ayat shared (copied as text or a reel shared). */
export function addShare(n = 1, now = new Date()) {
  if (!(n > 0)) return;
  const d = today(now);
  d.sh = (d.sh ?? 0) + n;
  load().totals.shares += n;
  save();
}

/** The badges of the first set (2026-10-28) → the family tier each became (src/data/badges.ts). */
const OLD_BADGES: Record<string, string> = {
  streak7: 'streak-0', streak30: 'streak-1', streak100: 'streak-2', streak180: 'streak-3', streak365: 'streak-4',
  page1: 'pages-0', pages100: 'pages-1', surah1: 'surahs-0', surahs10: 'surahs-1', juz1: 'juz-0', khatm: 'pages-2',
  memo10: 'memo-0', memo100: 'memo-1', dhikr1k: 'dhikr-0', dhikr10k: 'dhikr-1', listen10h: 'listen-1',
  reel1: 'reels-0', reels10: 'reels-1', goals7: 'goals-0', goals30: 'goals-1', nights7: 'nights-0', nights30: 'nights-1',
  lanterns7: 'fullday-0', lanterns100: 'lanterns-1',
};
/** Badges and claims under their new ids (nothing earned or claimed is lost). */
function renameBadges<T>(o: Record<string, T>): Record<string, T> {
  const out: Record<string, T> = {};
  for (const [id, v] of Object.entries(o)) { const n = OLD_BADGES[id] ?? id; if (!(n in out) || (typeof v === 'string' && v < (out[n] as string))) out[n] = v; }
  return out;
}

const LANTERN_KEYS = ['wake', 'salah:fajr', 'salah:dhuhr', 'salah:asr', 'salah:maghrib', 'salah:isha', 'sleep'];
/** What one day adds to the lifetime badge counts: lessons, adhkar sessions, du'a lanterns, peaceful nights,
 *  days with all seven lanterns, days with every goal met, weeks with every weekly goal met, Al-Kahf Fridays. */
export function dayCounts(k: string, d: Readonly<DayRec>): Record<string, number> {
  const lit = (d.dm ?? []).filter((x) => LANTERN_KEYS.includes(x)).length;
  return {
    ls: d.ls ?? 0, lf: d.lf ?? 0, ad: (d.ad ? 1 : 0) + (d.am ? 1 : 0), lt: lit, nt: d.dm?.includes('sleep') ? 1 : 0, fd: lit >= 7 ? 1 : 0,
    gd: d.g ? 1 : 0, gw: (d.cl ?? []).filter((x) => /^w:.*:all$/.test(x)).length,
    kf: parse(k).getDay() === 5 && d.s?.includes(18) ? 1 : 0, wa: (d.cl ?? []).filter((x) => x.startsWith('gl:wa:')).length,
  };
}
/** Lifetime badge counts (dayCounts) on every device: the days kept plus the ones already dropped. */
let lifeMemo: { ver: number; v: Record<string, number> } | null = null;
export function lifetime(): Readonly<Record<string, number>> {
  if (lifeMemo?.ver === ver) return lifeMemo.v;
  const s = view();
  const v: Record<string, number> = { ...(s.past ?? {}) };
  for (const [k, d] of Object.entries(s.days)) for (const [f, n] of Object.entries(dayCounts(k, d))) v[f] = (v[f] ?? 0) + n;
  lifeMemo = { ver, v };
  return v;
}

/** A reel was exported. */
export function reelMade(now = new Date()) {
  mark('ev:export');
  const d = today(now);
  d.r = (d.r ?? 0) + 1;
  boostIf(now, 15);
  load().totals.reels++;
  save();
}

export type Period = 'week' | 'month' | 'all';
export interface Stats extends Totals { surahList: number[]; goalDays: number; litDays: number; light: number }

/** Stats for this week (from Saturday), this month, or all time on this device. */
let allMemo: { ver: number; v: Stats } | null = null;
export function stats(period: Period, now = new Date()): Stats {
  const s = view();
  const k = dayKey(now);
  if (period === 'all') {
    if (allMemo?.ver === ver) return allMemo.v;
    const surahList = [...new Set(Object.values(s.days).flatMap((d) => d.s ?? []))];
    const vals = Object.values(s.days);
    const v = { ...s.totals, surahList, goalDays: vals.filter((d) => d.g).length, litDays: vals.filter((d) => d.f).length, light: vals.reduce((a, d) => a + dayLight(d), 0) };
    allMemo = { ver, v };
    return v;
  }
  const from = period === 'week' ? weekOf(k) : `${k.slice(0, 8)}01`;
  const out: Stats = { pages: 0, ayat: 0, listen: 0, surahs: 0, reels: 0, dhikr: 0, juz: 0, memorised: 0, shares: 0, surahList: [], goalDays: 0, litDays: 0, light: 0 };
  for (const [d, pages] of Object.entries(readLogAll())) if (d >= from && d <= k) out.pages += pages.length;
  for (const [d, r] of Object.entries(s.days)) {
    if (d < from || d > k) continue;
    out.ayat += r.ay ?? 0;
    out.listen += r.l ?? 0;
    out.reels += r.r ?? 0;
    out.juz += r.j?.length ?? 0;
    out.memorised += r.m ?? 0;
    out.shares += r.sh ?? 0;
    out.light += dayLight(r);
    for (const n of Object.values(r.dk ?? {})) out.dhikr += n;
    if (r.g) out.goalDays++;
    if (r.f) out.litDays++;
    for (const su of r.s ?? []) { out.surahs++; if (!out.surahList.includes(su)) out.surahList.push(su); }
  }
  return out;
}

// --- the reading time a page needs to count ---
export const PAGE_TIMES = [60, 90, 120, 180, 240] as const;
export function pageSeconds(): number {
  try {
    const v = Number(localStorage.getItem('pageSeconds'));
    return (PAGE_TIMES as readonly number[]).includes(v) ? v : 90;
  } catch {
    return 90;
  }
}
export function setPageSeconds(sec: number) {
  try {
    localStorage.setItem('pageSeconds', String(sec));
  } catch {
    /* ignore */
  }
  touchPref('pageSeconds'); // follows the account (cloud/sync.ts)
}

/** A friend relit the flame: the missed days count as covered again. */
export function revive(days: string[]) {
  const s = load();
  for (const d of days) if (/^\d{4}-\d{2}-\d{2}$/.test(d) && !s.revived.includes(d)) s.revived.push(d);
  delete s.lost;
  ver++;
  s.best = Math.max(s.best, streakOn(dayKey(), covered()));
  save();
}

/** For tests: forget the cached state. */
export const _reset = () => { cache = null; };

// --- the user's other devices (cloud/sync.ts: each device keeps its own user_docs row
// 'state' / 'journey:{device}') ---
// Each device only ever writes its own journey; the others' are kept as they arrived
// (localStorage `journeyOthers`) and every reader sees them combined by view(): a day's flags and
// lists joined, its counts added (each device counted its own taps, pages and minutes), totals
// added, a badge from the day it was first earned. So nothing is lost or counted twice by a merge.

/** This device's journey and reading log, for the cloud. */
export function journeyRecord(): { j: Omit<State, 'settled'>; log: Record<string, number[]> } {
  const { settled: _s, ...j } = load();
  return { j, log: readLog() };
}

type Other = Omit<State, 'settled' | 'lost'> & { log: Record<string, number[]> };
const OTHERS = 'journeyOthers';
let others: Record<string, Other> | null = null;
const isDay = (k: unknown): k is string => typeof k === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(k);
const num = (x: unknown) => (typeof x === 'number' && Number.isFinite(x) && x >= 0 ? x : 0);
const nums = (o: unknown): Record<string, number> => {
  const out: Record<string, number> = {};
  if (o && typeof o === 'object') for (const [k, v] of Object.entries(o)) if (num(v)) out[k] = num(v);
  return out;
};
const ints = (a: unknown) => (Array.isArray(a) ? a.filter((x): x is number => Number.isInteger(x)) : []);
const strs = (a: unknown) => (Array.isArray(a) ? a.filter((x): x is string => typeof x === 'string') : []);

/** Another device's journey as stored (only known fields, checked). */
function cleanOther(v: unknown): Other | null {
  if (!v || typeof v !== 'object') return null;
  const r = v as { j?: Record<string, unknown>; log?: unknown };
  const j = r.j;
  if (!j || typeof j !== 'object') return null;
  const days: Record<string, DayRec> = {};
  if (j.days && typeof j.days === 'object') for (const [k, d0] of Object.entries(j.days)) {
    if (!isDay(k) || !d0 || typeof d0 !== 'object') continue;
    const d = d0 as Record<string, unknown>;
    const o: DayRec = {};
    for (const f of ['o', 'f', 'g', 'ad', 'am'] as const) if (d[f]) o[f] = 1;
    for (const f of ['ay', 'l', 'r', 'm', 'ls', 'lf', 'lc', 'sh', 'bo', 'bl'] as const) if (num(d[f])) o[f] = num(d[f]);
    if (Array.isArray(d.s)) o.s = ints(d.s);
    if (Array.isArray(d.j)) o.j = ints(d.j);
    if (Array.isArray(d.cl)) o.cl = strs(d.cl);
    if (Array.isArray(d.dm)) o.dm = strs(d.dm).slice(0, 20);
    if (d.dk) o.dk = nums(d.dk);
    if (d.cu) o.cu = nums(d.cu);
    if (d.n) o.n = nums(d.n);
    days[k] = o;
  }
  const log: Record<string, number[]> = {};
  if (r.log && typeof r.log === 'object') for (const [k, pages] of Object.entries(r.log)) if (isDay(k)) log[k] = ints(pages).filter((p) => p >= 1 && p <= 604);
  const totals = { ...empty().totals };
  for (const k of Object.keys(totals) as (keyof Totals)[]) totals[k] = num((j.totals as Record<string, unknown> | undefined)?.[k]);
  const badges: Record<string, string> = {};
  if (j.badges && typeof j.badges === 'object') for (const [id, d] of Object.entries(j.badges)) if (isDay(d)) badges[id] = d;
  const claimed: Record<string, 1> = {};
  if (j.claimed && typeof j.claimed === 'object') for (const id of Object.keys(j.claimed)) claimed[id] = 1;
  return {
    days, log, totals, badges: renameBadges(badges), claimed: renameBadges(claimed), past: nums(j.past),
    frozen: strs(j.frozen).filter(isDay), revived: strs(j.revived).filter(isDay), extra: strs(j.extra).filter(isDay),
    pageLast: nums(j.pageLast), finished: nums(j.finished), juzDone: nums(j.juzDone), best: num(j.best),
  };
}
function loadOthers(): Record<string, Other> {
  if (others) return others;
  others = {};
  try {
    const v = JSON.parse(localStorage.getItem(OTHERS) ?? '{}');
    if (v && typeof v === 'object') for (const [dev, o] of Object.entries(v)) {
      const c = cleanOther({ j: o, log: (o as Other)?.log });
      if (c) others[dev] = c;
    }
  } catch {
    /* ignore */
  }
  setOtherLogs(Object.values(others).map((o) => o.log));
  return others;
}

// Journeys only ever grow (data/journeyMerge.ts, loaded with the sync): the hooks it needs.
/** The first day still kept (older days were folded into `past`). */
export const keptFrom = () => addDays(dayKey(), -KEEP_DAYS);
export const journeyHooks = {
  clean: (v: unknown) => cleanOther(v),
  others: () => loadOthers(),
  putOther: (device: string, o: Other) => putOther(device, o),
  own: (): State => load(),
  /** The own journey was joined with what the cloud held: counted again, settled again, saved. */
  ownChanged: () => { ver++; if (batching) { ownDirty = true; return; } ownFlush(); },
};
export type { DayRec, State, Other };

/** Another device's journey as kept here (cloud/syncDocs.ts adds a part to it). */
export const otherJourney = (device: string): Other | undefined => loadOthers()[device];

// A sync round's pull merges many parts at once (14 a device a year, every install the account ever had):
// saving, settling and announcing after each made the first sync of a big account freeze the page for seconds
// (owner report 2026-12-01: 8 devices, 11 s at 6x CPU, the back button dead). Inside `batchOthers()` the parts
// are joined in memory and saved, settled and announced once at the end.
let batching = 0, batchDirty = false, ownDirty = false;
function ownFlush() { const s = load(); resettle(); if (!s.settled) save(); }
export async function batchOthers<T>(fn: () => Promise<T>): Promise<T> {
  batching++;
  try { return await fn(); } finally {
    if (--batching === 0) {
      if (ownDirty) { ownDirty = false; ownFlush(); }
      if (batchDirty) { batchDirty = false; flushOthers(); }
    }
  }
}

function putOther(device: string, o: Other): boolean {
  const all = loadOthers();
  if (JSON.stringify(all[device]) === JSON.stringify(o)) return false;
  all[device] = o;
  if (batching) { batchDirty = true; ver++; return true; }
  flushOthers();
  return true;
}

function flushOthers() {
  const all = loadOthers();
  try {
    localStorage.setItem(OTHERS, JSON.stringify(all));
  } catch {
    /* ignore */
  }
  setOtherLogs(Object.values(all).map((x) => x.log));
  ver++;
  resettle();
  window.dispatchEvent(new Event('journey-changed'));
  window.dispatchEvent(new Event('readlog-changed'));
}

/** Today's missed days were settled before the other devices' days arrived (the app opens before the
 *  sync's pull): settle them again with what is known now, so a day lit elsewhere is not frozen and
 *  missed days the other devices left are covered. */
function resettle() {
  const s = load();
  const k = s.settled; // the day the app was last opened (today, or the next open settles anyway)
  if (!k) return;
  delete s.settled;
  settle(s, k);
  ver++;
  s.best = Math.max(s.best, streakOn(k, covered()));
  save();
}

/** Signed in with another account: the previous account's devices are not this one's. */
export function clearOtherJourneys() {
  others = {};
  try {
    localStorage.removeItem(OTHERS);
  } catch {
    /* ignore */
  }
  setOtherLogs([]);
  ver++;
  window.dispatchEvent(new Event('journey-changed'));
  window.dispatchEvent(new Event('readlog-changed'));
}

const union = <T,>(a: T[] = [], b: T[] = []) => [...new Set([...a, ...b])];
const addNums = (a: Record<string, number> = {}, b: Record<string, number> = {}) => {
  const out = { ...a };
  for (const [k, v] of Object.entries(b)) out[k] = (out[k] ?? 0) + v;
  return out;
};
const maxNums = (a: Record<string, number>, b: Record<string, number>) => {
  const out = { ...a };
  for (const [k, v] of Object.entries(b)) out[k] = Math.max(out[k] ?? 0, v);
  return out;
};

let viewMemo: { ver: number; v: State } | null = null;
/** This device's journey with the user's other devices added in (read only). */
function view(): State {
  const mine = load();
  const devs = Object.values(loadOthers());
  if (!devs.length) return mine;
  if (viewMemo?.ver === ver) return viewMemo.v;
  const v: State = {
    ...mine, days: {}, totals: { ...mine.totals }, frozen: [...mine.frozen], revived: [...mine.revived], extra: [...(mine.extra ?? [])],
    pageLast: { ...mine.pageLast }, finished: { ...mine.finished }, juzDone: { ...mine.juzDone },
    badges: { ...mine.badges }, claimed: { ...mine.claimed }, past: { ...(mine.past ?? {}) },
  };
  for (const [k, d] of Object.entries(mine.days)) v.days[k] = { ...d };
  for (const o of devs) {
    for (const [k, b] of Object.entries(o.days)) {
      const a = (v.days[k] ??= {});
      for (const f of ['o', 'f', 'g', 'ad', 'am'] as const) if (b[f]) a[f] = 1;
      for (const f of ['ay', 'l', 'r', 'm', 'ls', 'lf', 'lc', 'sh', 'bo', 'bl'] as const) if (b[f]) a[f] = (a[f] ?? 0) + b[f]!;
      if (b.s) a.s = union(a.s, b.s);
      if (b.j) a.j = union(a.j, b.j);
      if (b.cl) a.cl = union(a.cl, b.cl);
      if (b.dm) a.dm = union(a.dm, b.dm);
      if (b.dk) a.dk = addNums(a.dk, b.dk);
      if (b.cu) a.cu = addNums(a.cu, b.cu);
      // The same reward claimed on two devices counts once.
      if (b.n) a.n = maxNums(a.n ?? {}, b.n);
    }
    for (const k of Object.keys(v.totals) as (keyof Totals)[]) v.totals[k] += o.totals[k];
    v.frozen = union(v.frozen, o.frozen);
    v.revived = union(v.revived, o.revived);
    v.extra = union(v.extra ?? [], o.extra ?? []);
    v.pageLast = maxNums(v.pageLast, o.pageLast);
    v.finished = maxNums(v.finished, o.finished);
    v.juzDone = maxNums(v.juzDone, o.juzDone);
    for (const [id, d] of Object.entries(o.badges)) if (!v.badges[id] || d < v.badges[id]) v.badges[id] = d;
    Object.assign(v.claimed, o.claimed);
    v.best = Math.max(v.best, o.best);
    for (const [f, n] of Object.entries(o.past ?? {})) v.past![f] = (v.past![f] ?? 0) + n;
  }
  // A day lit on any device needs no freeze; a flame kept alive elsewhere was not lost.
  v.frozen = v.frozen.filter((d) => !v.days[d]?.f);
  v.revived = v.revived.filter((d) => !v.days[d]?.f);
  // An extra freeze is used only where a day still needed one.
  v.extra = (v.extra ?? []).filter((d) => v.frozen.includes(d));
  if (v.lost && v.lost.days.every((d) => v.days[d]?.f || v.frozen.includes(d) || v.revived.includes(d))) delete v.lost;
  viewMemo = { ver, v };
  return v;
}

// The other devices' reading logs join readLogAll() from the start.
loadOthers();
