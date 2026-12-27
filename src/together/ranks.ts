// Ranks (owner request 2026-11-09; supabase/migrations/20261110000000_ranks.sql): the app reports
// each day's totals of what it measures itself (pages counted after their reading time, seconds of
// recitation played, surahs finished, reels exported — all the user's devices combined), and reads
// the boards. The server caps the numbers, keeps them from going down or growing faster than time
// allows, and works out the score. Signed in with Google only; nothing is sent signed out.
import { account, onAccount } from '../cloud/auth';
import { supabase } from '../cloud/supabase';
import { localMsg } from '../i18n';
import '../i18n/late'; // the English strings outside the first page
import { addDays, allDays, badgeClaimed, claimBadge, claimGoal, earnedBadges, streak, todayRec } from '../data/journey';
import { dayKey, readLogAll } from '../data/readLog';
import { isNative, shareableLink } from '../native';
import { setMyXp } from '../data/xp';
import { EDGE, installId, remoteConfig, timedFetch } from '../net';
import { isFireDay, isFriendFireDay } from '../data/fireDays';
import { dayTotals, islamicTotals, rankDay, utcOff, watchMaghrib, weekEndAt } from '../data/rankDay';
import { Offline, isOffline, sendLater, watchOutbox } from './outbox';
import { shopAdd } from '../data/garden';
import { notePersonas } from '../data/persona';
import { scheduleInexact } from '../inexactNotes';

async function rpc<T>(fn: string, args: Record<string, unknown> = {}): Promise<T> {
  if (navigator.onLine === false) throw new Offline('offline');
  const sb = await supabase();
  const { data, error, status } = await sb.rpc(fn, args);
  // status 0 = no answer at all (no connection, or it gave up): the caller may keep the action for later (outbox.ts).
  if (error) throw status === 0 ? new Offline(localMsg(error.message)) : new Error(localMsg(error.message));
  notePersonas(data);
  return data as T;
}
/** Sends now, or with no connection keeps it to send later (outbox.ts) and resolves as if it went. */
async function rpcOrLater(key: string, fn: string, args: Record<string, unknown>, cancels?: (old: { fn: string }) => boolean): Promise<boolean> {
  try { await rpc(fn, args); return true; } catch (e) {
    if (!isOffline(e)) throw e;
    sendLater(key, fn, args, cancels);
    return false;
  }
}

export const TIERS = ['lantern', 'star', 'moon', 'dawn', 'sun'] as const;
export type Tier = (typeof TIERS)[number];
export const tierOf = (n: number): Tier => TIERS[Math.max(0, Math.min(4, n | 0))];
/** League size and how many move up / down at the week's end (server: rank_join_league). */
export const LEAGUE = { size: 15, up: 3, down: 3, downFrom: 8 };
/** Points, as the server counts them (rank_score). */
export const POINTS = { page: 10, minute: 2, surah: 30, reel: 15, lesson: 15, flawless: 10, day: 20 };

/** A player on a board. A private player shows no name or avatar (name null). */
export interface Row { name: string | null; score: number; me: boolean; lamp?: number; pid?: string | null; xp?: number | null; tier?: number; move?: number; avatar?: number | null; frame?: number; private?: boolean; blocked?: boolean; figure?: string | null; room?: string | null; flag?: string | null; fx?: number; persona?: string; dv?: boolean; dvm?: number;
  /** The flame streak, when the player shows it (rank_board_look). */ flame?: number | null; /** Changed their look in the last 7 days. */ fresh?: boolean; /** Bought Support Monaya (claude/devoted-critical, rank_face.sp). */ sp?: boolean }
export type Metric = 'all' | 'pages' | 'listen' | 'surahs' | 'reels';
export const METRICS: Metric[] = ['all', 'pages', 'listen', 'surahs', 'reels'];
/** This week's quest, the same for everyone (server: rank_quest). */
export interface Quest { kind: 'pages' | 'listen' | 'days' | 'surahs' | 'lessons'; target: number; done: number; bonus: number; complete: boolean | null }
export interface Status {
  name: string; tier: number; avatar: number; frame: number; figure?: string | null; bestTier: number; bestPlace: number | null; wins: number; prizes: number; private: boolean; total: number; week: number; weekPlace: number | null; weekPlayers: number;
  allPlace: number; allPlayers: number; quest: Quest; rival: (Row & { gap: number; act?: Act | null }) | null;
  /** This phone's week is over, the league's is not: last week's place as it stands, until the last member's Maghrib. */
  waiting?: { until: string; score: number; size: number; tier: number; place: number } | null;
  weekLast?: string;
  /** Last week's league result, if the player played. */
  last: { score: number; tier: number; size: number; place: number } | null; weekStart: string;
}
/** What a player did today: pages, minutes listened, lessons, and when they last reported. */
export interface Act { pages: number; listen: number; lessons: number; at: string }
export interface Board { id: string; name: string; code: string; mine: boolean; members: number }

const firstName = () => (account()?.name ?? '').trim().split(/\s+/)[0]?.slice(0, 24) || 'Reader';
/** The name others see: the user's own choice, else the first name of the account. */
export const rankName = () => { try { return localStorage.getItem('rankName') || firstName(); } catch { return firstName(); } };

// --- reporting: today (and yesterday, until it is settled), a few seconds after a change ---
// The server takes one report per 5 s (rank_report); a report sent sooner would be ignored, so the app
// waits out the gap itself instead of sending it and wrongly marking the numbers as sent.
const GAP = 5_200;
let lastAt = 0;
const totals = dayTotals;
let timer = 0;
let busy = false;
export function reportSoon(delay = 2_500) {
  if (!account() || timer) return;
  timer = window.setTimeout(() => { timer = 0; void report(); }, delay);
}
const LISTEN_GAP = 60_000;
let listenAt = 0;
/** Two report signatures (id:pages:listen:…:boost) that differ only in the minutes listened (and so the boost). */
const sameButListen = (a: string | undefined, b: string) => {
  if (!a) return false;
  const x = a.split(':'), y = b.split(':');
  x[2] = y[2] = '';
  x[9] = y[9] = '';
  return x.join(':') === y.join(':');
};
/** `now`: send everything at once (the app is being left). */
export async function report(now = false): Promise<void> {
  if (!account() || busy) return;
  busy = true;
  try {
    const wait = lastAt + GAP - Date.now();
    if (wait > 0) await new Promise((r) => setTimeout(r, wait));
    if (!account()) return;
    let sent: Record<string, string> = {};
    try { sent = JSON.parse(localStorage.getItem('rankSent') ?? '{}'); } catch { /* ignore */ }
    // By the Islamic day (from Maghrib the next day has begun; the week ends at this phone's own Friday Maghrib).
    const today = rankDay();
    for (const k of [addDays(today, -1), today]) {
      const v = islamicTotals(k, totals) as ReturnType<typeof totals>;
      // Boost hours: the base XP of what was done inside one (minutes listened like the score, 2 a whole minute).
      const boost = v.bo + Math.floor(v.bl / 60) * 2;
      const sig = `${account()!.id}:${v.pages}:${v.listen}:${v.surahs}:${v.reels}:${v.lessons}:${v.flawless}:${(v as { combo?: number }).combo ?? 0}:${v.adhkar}:${v.dhikr}:${boost}`;
      if (sent[k] === sig || (k !== today && !v.pages && !v.listen && !v.surahs && !v.reels && !v.lessons && !v.adhkar && !v.dhikr)) continue;
      // Only the minutes listened moved: sent at most once a minute (the player adds them every 15 s), unless the
      // app is being left. Pages, lessons and the rest still go within seconds (round 3: ~4× fewer writes).
      if (!now && k === today && sameButListen(sent[k], sig) && Date.now() - listenAt < LISTEN_GAP) {
        reportSoon(LISTEN_GAP - (Date.now() - listenAt) + 200);
        continue;
      }
      if (k === today) listenAt = Date.now();
      lastAt = Date.now();
      await rpc('rank_report', { d: k, pages: v.pages, listen: v.listen, surahs: v.surahs, reels: v.reels, my_name: rankName(), lessons: v.lessons, adhkar: v.adhkar, dhikr: v.dhikr, week_end: weekEndAt().toISOString(), utc_off: utcOff() });
      // Flawless lessons: 10 extra XP each (rank_flawless; an older server without it is skipped).
      if (v.flawless) await rpc('rank_flawless', { d: k, n: v.flawless }).catch(() => undefined);
      // Boost hours: that much again (rank_boost; none on a day already doubled; an older server is skipped).
      if (boost) await rpc('rank_boost', { d: k, n: boost }).catch(() => undefined);
      // Combo bonus: up to 5 XP a lesson for answers in a row (rank_combo; skipped on an older server).
      const cb = (v as { combo?: number }).combo ?? 0;
      if (cb) await rpc('rank_combo', { d: k, n: cb }).catch(() => undefined);
      sent[k] = sig;
      ownPulse = null; // my own part of the league fingerprint has changed: ask again
      ownSocial = null;
      if (k === today) setTimeout(() => void friendMoments(), 1500);
    }
    // The lamp of Light by the name (sent when it changes).
    const lamp = (await import('../data/shop')).lampOf();
    if (String(lamp) !== (localStorage.getItem('rankLamp') ?? '0')) {
      await rpc('rank_set_lamp', { n: lamp });
      try { localStorage.setItem('rankLamp', String(lamp)); } catch { /* ignore */ }
    }
    for (const k of Object.keys(sent)) if (k < addDays(today, -3)) delete sent[k];
    try { localStorage.setItem('rankSent', JSON.stringify(sent)); } catch { /* ignore */ }
  } catch {
    /* offline or signed out: the next change tries again */
  } finally {
    busy = false;
  }
}
/** Keeps the server's numbers in step (main.ts). */
export function watchRanks() {
  // Family, 13 and up (fam.ts), behind its launch switch: asked again quietly, and what waited offline is sent.
  setTimeout(() => void import('./fam').then((m) => m.watchFamily()).catch(() => {}), 2500);
  watchMaghrib(totals);
  watchOutbox((fn, args) => rpc(fn, args).then((v) => { dropCache(); return v; }));
  // An action kept offline that the server then refused (e.g. the player went private): say so once.
  // A gift kept offline and now sent: its held Light becomes a purchase, as when it goes at once (lightGifts.ts).
  addEventListener('outbox-done', (e) => {
    const p = (e as CustomEvent<{ fn: string; hold?: number; result?: unknown }>).detail;
    if (p.fn === 'rank_gift_send' && typeof p.result === 'string') shopAdd(`gf:${p.result}`, p.hold ?? 0);
    const k = (p as { key?: string }).key;
    if (p.fn === 'rank_friend_answer' && k?.startsWith('ask:')) madeFriend(k.slice(4));
  });
  addEventListener('outbox-refused', (e) => { const m = (e as CustomEvent<{ message?: string }>).detail?.message; if (m) void import('../ui/dom').then((d) => d.toast(m)); });
  const soon = () => reportSoon();
  window.addEventListener('journey-changed', soon);
  window.addEventListener('journey-changed', () => featsSoon());
  // Reading now: every 2 minutes while the mushaf is open or a recitation plays (friends see the dot for 4), and at
  // once when it changes between reading and listening. Checked every 30 s, sent only when needed (round 3).
  let liveK: string | null = null;
  let liveAt = 0;
  setInterval(() => {
    if (!account() || document.hidden) return;
    const b = document.body.classList;
    const k = b.contains('listening') || b.contains('listening-away') ? 'listen' : b.contains('mushaf-mode') ? 'read' : null;
    if (!k) { liveK = null; return; }
    if (k === liveK && Date.now() - liveAt < 120_000) return;
    liveK = k; liveAt = Date.now();
    void rpc('rank_live', { k }).catch(() => {});
  }, 30_000);
  window.addEventListener('readlog-changed', soon);
  document.addEventListener('visibilitychange', () => {
    if (document.hidden && timer) { clearTimeout(timer); timer = 0; void report(true); }
    if (!document.hidden) { setTimeout(() => void friendMoments(), 2500); setTimeout(() => void cheersSoon(), 6000); }
  });
  onAccount((a) => {
    kept = null;
    cache.clear();
    profs.clear();
    profsLoaded = false;
    if (!a) return;
    reportSoon(3000);
    setTimeout(() => void friendMoments(), 4000);
    setTimeout(() => void cheersSoon(), 7000);
    featsSoon();
    // A board invite opened before signing in: Ranks joins it.
    try { if ((sessionStorage.getItem('pendingBoard') || sessionStorage.getItem('pendingChallenge')) && location.hash !== '#/ranks') location.hash = '#/ranks'; } catch { /* ignore */ }
    void scheduleLeagueNote();
  });
}

// --- reading the boards (kept a minute, so switching tabs is instant) ---
// Answers are kept a minute in memory, and the last of each on this device too, so Ranks can open
// at once with what it showed last time (`staleFirst`) while the fresh answers load. While Ranks is
// open, `refreshCached()` asks again for what it shows and tells whether anything changed.
const cache = new Map<string, { at: number; got: number; v: unknown; json: string; load: () => Promise<unknown> }>();
const STORE = 'rankCache';
let kept: Record<string, unknown> | null = null;
// When each kept answer came from the server (ms), for "updated 5 min ago" while offline (thread "Make the whole app fast").
let keptTimes: Record<string, number> = {};
const keptAll = () => {
  if (kept) return kept;
  // Not memoised before the account is known (a cold start reads it a moment later): an empty copy remembered then
  // made Ranks wait for the network on every start (Marwan 2026-12-07, "3 seconds of skeleton every build").
  if (!account()?.id) { keptTimes = {}; return {}; }
  try {
    const v = JSON.parse(localStorage.getItem(STORE) ?? 'null');
    // A cleared copy (`v: null`, written after an account change) counts as empty: `typeof null` is 'object'.
    const ok = v && v.who === account()?.id && v.v && typeof v.v === 'object';
    kept = ok ? v.v : {};
    keptTimes = ok && v.t && typeof v.t === 'object' ? v.t : {};
  } catch { kept = {}; keptTimes = {}; }
  return kept!;
};
/** When the answer for `key` last came from the server (ms since 1970), or null when it never did on this device. */
export const keptAt = (key: string): number | null => {
  const c = cache.get(key);
  if (c?.got) return c.got;
  keptAll();
  return keptTimes[key] ?? null;
};
/** The oldest of several answers' times (a screen built from them is as old as its oldest part). */
export const keptSince = (...keys: string[]): number | null => {
  const ts = keys.map(keptAt);
  return ts.some((t) => t === null) ? null : Math.min(...(ts as number[]));
};
/** Whether this device kept an answer for `key` (Ranks draws at once from it; with none, the first league shows a reveal). */
export const isKept = (key: string) => key in keptAll();
let keepTimer = 0;
const keep = (key: string, v: unknown) => {
  keptAll()[key] = v;
  keptTimes[key] = Date.now();
  clearTimeout(keepTimer);
  keepTimer = window.setTimeout(() => {
    // Read back first: an answer kept before the account was known, or just before it changed (`kept` emptied), used to
    // write an empty copy over the phone's whole league and status, so the next Ranks open drew grey rows until the
    // network answered (QA gate runs 221/222 with the bench: only challenges, duel, cheers and feats were left).
    const all = keptAll(), who = account()?.id;
    if (!who) return;
    try { localStorage.setItem(STORE, JSON.stringify({ who, v: all, t: keptTimes })); } catch { /* full */ }
    // The inbox bell counts prizes and challenge chests from these (src/ui/inbox.ts).
    window.dispatchEvent(new Event('rank-cache'));
  }, 400);
};
/** Thrown while painting from the kept answers when one is missing: the fresh paint follows. */
export class StaleMiss extends Error {}
let stale = false;
/** Runs `paint` with the answers kept on this device (no network); a missing one throws StaleMiss. */
export async function staleFirst<T>(paint: () => Promise<T>): Promise<T> {
  stale = true;
  try { return await paint(); } finally { stale = false; }
}
async function cached<T>(key: string, load: () => Promise<T>, fresh = false): Promise<T> {
  const c = cache.get(key);
  if (!fresh && c && Date.now() - c.at < 60_000) return c.v as T;
  if (stale && !fresh) {
    if (c) return c.v as T;
    const k = keptAll();
    if (key in k) return k[key] as T;
    throw new StaleMiss();
  }
  // The same answer asked for twice at once (the league by the list and by the moments) goes to the server once.
  const running = loading.get(key);
  if (running) return running as Promise<T>;
  const p = load().then((v) => {
    cache.set(key, { at: Date.now(), got: Date.now(), v, json: JSON.stringify(v) ?? '', load });
    keep(key, v);
    return v;
  }).finally(() => loading.delete(key));
  loading.set(key, p);
  return p;
}
const loading = new Map<string, Promise<unknown>>();
export const dropCache = () => { for (const c of cache.values()) c.at = 0; ownSocial = null; };
/** Asks again for the kept answers `live` picks (what is on screen now); true when any of them changed. */
export async function refreshCached(live: (key: string) => boolean): Promise<boolean> {
  let changed = false;
  await Promise.all([...cache.entries()].filter(([key]) => live(key)).map(async ([key, c]) => {
    try {
      const v = await c.load();
      const json = JSON.stringify(v) ?? '';
      if (json !== c.json) changed = true;
      cache.set(key, { at: Date.now(), got: Date.now(), v, json, load: c.load });
      keep(key, v);
    } catch { /* offline: keep what there is */ }
  }));
  return changed;
}

/** One short fingerprint of everything the league screen shows (null on an older server: then everything is asked). */
const fullPulse = () => rpc<string | null>('rank_pulse', { d: rankDay() }).catch(() => null);
// Round 5: the fingerprint in two parts. My own part (and which league) from the database about once a minute and
// after each report; the league's part through the edge proxy, which answers a whole league from one read every 8 s.
// Any failure (no proxy, switched off, offline, an older server) falls back to the full pulse, so nothing is missed.
let ownPulse: { p: string; l: string | null; d: string; u?: string; at: number } | null = null;
export async function rankPulse(): Promise<string | null> {
  const d = rankDay();
  if (!EDGE || !(await remoteConfig()).leaguePulse) return fullPulse();
  if (!ownPulse || ownPulse.d !== d || ownPulse.u !== account()?.id || Date.now() - ownPulse.at > 60_000) {
    const m = await rpc<{ p: string; l: string | null } | null>('rank_my_pulse', { d }).catch(() => undefined);
    if (m === undefined) return fullPulse();
    if (m === null) return null;
    ownPulse = { ...m, d, u: account()?.id, at: Date.now() };
  }
  if (!ownPulse.l) return ownPulse.p;
  try {
    const r = await timedFetch(`${EDGE}/lp?l=${encodeURIComponent(ownPulse.l)}&d=${d}&i=${encodeURIComponent(installId())}`);
    const lp = r.ok ? ((await r.json()) as { p?: string | null }).p : undefined;
    if (typeof lp === 'string') return `${ownPulse.p}:${lp}`;
  } catch { /* the proxy did not answer: ask the database */ }
  return fullPulse();
}
// Round 6: the friends' and rival's fingerprint the same way. My own part (my row, my friend list, asks, MashaAllahs on my
// news, my duel, and private friends / a private rival) from the database about once a minute and after each report or
// friend action; each public friend's and the rival's own part through the edge proxy (GET /pp), which keeps every
// player's answer 8 s, so a player watched by many friends costs about one read every 8 s. null = ask in full.
let ownSocial: { p: string; f: string[]; r: string | null; d: string; u?: string; at: number } | null = null;
export const forgetSocial = () => { ownSocial = null; };
export async function socialPulse(only: 'all' | 'own' | 'rival' = 'all'): Promise<string | null> {
  const d = rankDay();
  if (!EDGE || !account() || !(await remoteConfig()).friendPulse) return null;
  if (!ownSocial || ownSocial.d !== d || ownSocial.u !== account()?.id || Date.now() - ownSocial.at > 60_000) {
    const m = await rpc<{ p: string; f: string[] | null; r: string | null } | null>('rank_my_social', { d }).catch(() => undefined);
    if (!m) return null;
    ownSocial = { p: m.p, f: (m.f ?? []).filter((x) => /^[0-9a-f]{10}$/.test(x)), r: m.r && /^[0-9a-f]{10}$/.test(m.r) ? m.r : null, d, u: account()?.id, at: Date.now() };
  }
  const pids = only === 'own' ? [] : only === 'rival' ? (ownSocial.r ? [ownSocial.r] : []) : [...new Set([...ownSocial.f, ...(ownSocial.r ? [ownSocial.r] : [])])].sort();
  if (!pids.length) return ownSocial.p;
  try {
    const parts: string[] = [];
    for (let i = 0; i < pids.length; i += 50) {
      const r = await timedFetch(`${EDGE}/pp?p=${pids.slice(i, i + 50).join(',')}&d=${d}&i=${encodeURIComponent(installId())}`);
      if (!r.ok) return null;
      const m = ((await r.json()) as { p?: Record<string, string> }).p;
      if (!m || typeof m !== 'object') return null;
      for (const k of pids.slice(i, i + 50)) parts.push(`${k}=${m[k] ?? ''}`);
    }
    return `${ownSocial.p}:${parts.join(',')}`;
  } catch { return null; }
}
// What each check last saw: unchanged since then = nothing new to fetch (memory only, so a fresh start asks in full).
const socialSeen = new Map<string, string>();
/** The fingerprint `tag` should compare with, or null when it must ask in full (no proxy, failure, or a change). */
export async function socialUnchanged(tag: string, only: 'all' | 'own' | 'rival' = 'all'): Promise<{ same: boolean; p: string | null }> {
  const p = await socialPulse(only).catch(() => null);
  return { same: p !== null && socialSeen.get(tag) === p, p };
}
export const markSocialSeen = (tag: string, p: string | null) => { if (p) socialSeen.set(tag, p); };
export const rankStatus = (fresh = false) => cached('status', async () => {
  const s = await rpc<Status | null>('rank_status', { d: rankDay() });
  if (s) { setMyXp(s.total); s.figure = await myFigure(); await sendLocalFigure(); void sendRoom(); void sendProfile(); void sendPersona(); void pullDevotedPieces(); }
  return s;
}, fresh);
// The character from the builder (src/ui/figure.ts): kept on this device too, so the status needs no change on the server.
const FIG = 'rankFigure';
export async function myFigure(): Promise<string | null> {
  try { const v = localStorage.getItem(FIG); if (v !== null) return v || null; } catch { /* ignore */ }
  const v = await rpc<string | null>('rank_my_figure').catch(() => null);
  try { localStorage.setItem(FIG, v ?? ''); } catch { /* ignore */ }
  return v;
}
/** Wears a character on the boards (null = back to the avatar disc). The prize outfit is checked by the server. */
// The character is the default avatar (owner decision 2026-11-10), so it can be made signed out too: kept on this
// device and sent to the boards once signed in (`rankFigureSent` = the code the server has).
const SENT = 'rankFigureSent';
export async function setFigure(code: string | null) {
  if (account() && await rpcOrLater('set:figure', 'rank_set_figure', { code })) {
    try { localStorage.setItem(SENT, code ?? ''); } catch { /* ignore */ }
  }
  try { localStorage.setItem(FIG, code ?? ''); } catch { /* ignore */ }
  dropCache();
  window.dispatchEvent(new Event('my-look'));
}
/** Your room as friends see it on a visit (round 5): sent when it changed, once signed in and playing. */
const ROOM_SENT = 'rankRoomSent';
export async function sendRoom() {
  if (!account()) return;
  try {
    const code = (await import('../data/roomItems')).myRoomCode();
    if (localStorage.getItem(ROOM_SENT) === code) return;
    await rpc('rank_set_room', { code });
    localStorage.setItem(ROOM_SENT, code);
  } catch { /* not playing yet, or offline: try again next time */ }
}
/** The personality friends see (Devoted ones checked by the server): sent when it changed, once playing. */
const PERSONA_SENT = 'rankPersonaSent';
if (typeof window !== 'undefined') window.addEventListener('persona-set', () => { void sendPersona(); });
export async function sendPersona() {
  if (!account()) return;
  try {
    const p = (await import('../data/persona')).persona();
    if (localStorage.getItem(PERSONA_SENT) === p) return;
    await rpc('rank_set_persona', { p });
    localStorage.setItem(PERSONA_SENT, p);
  } catch { /* not playing yet, or offline: try again next time */ }
}
/** Claims a Devoted month's set on the account (kept after Devoted ends), and brings back the pieces the account keeps
 *  (another phone, a reinstall). */
export async function claimDevotedSet(month: number) {
  if (!account()) return;
  try { await rpc('devoted_claim_set', { p_month: month }); } catch { /* offline: the pieces stay on this phone, retried next time */ }
}
export async function pullDevotedPieces() {
  if (!account()) return;
  try {
    const got = await rpc<string[] | null>('devoted_my_pieces', {});
    for (const id of got ?? []) shopAdd(`fg:${id}`, 0);
  } catch { /* try again next time */ }
}
/** A character made before signing in goes up the first time the boards are read. */
async function sendLocalFigure() {
  try {
    const v = localStorage.getItem(FIG);
    if (!v || localStorage.getItem(SENT) === v) return;
    await rpc('rank_set_figure', { code: v });
    localStorage.setItem(SENT, v);
  } catch { /* try again next time */ }
}
export interface League { tier: number; players: Row[]; waiting?: boolean; until?: string | null }
export const rankLeague = (fresh = false) => cached('league', () => rpc<League | null>('rank_league', { d: rankDay() }), fresh);
export const rankGlobal = (allTime: boolean, metric: Metric = 'all', fresh = false) =>
  cached(`global:${allTime}:${metric}`, () => rpc<Row[]>('rank_global', { d: rankDay(), all_time: allTime, metric }), fresh);
/** The user's own row from a board this phone kept (league first), else the league asked once: opens their own profile
 *  from anywhere (Me's character, owner 2026-11-26). Null when signed out or not in the ranks yet. */
/** Where a lesson's XP leaves you in this week's league, from the league this phone holds (no call): the place before
 *  and after, and who is next above with the XP it takes to pass them. Null without a kept league. */
export function leagueAfter(xp: number): { from: number; to: number; next: { name: string; n: number } | null; near: { n: number; name: string; score: number; me: boolean }[] } | null {
  const l = (cache.get('league')?.v ?? keptAll().league) as League | null | undefined;
  const ps = l?.players, me = ps?.find((r) => r?.me);
  if (!ps || !me || l?.waiting) return null;
  const after = me.score + xp, others = ps.filter((r) => r !== me);
  const from = others.filter((r) => r.score > me.score).length + 1, to = others.filter((r) => r.score > after).length + 1;
  const above = others.filter((r) => r.score >= after).sort((a, b) => a.score - b.score)[0];
  // the league as it stands with this lesson's XP: the row above, mine, the one below (the lesson end shows them)
  const table = [...others.map((r) => ({ name: r.name || '…', score: r.score, me: false })), { name: me.name || '…', score: after, me: true }]
    .sort((a, b) => b.score - a.score || (a.me ? -1 : b.me ? 1 : 0)).map((r, i) => ({ ...r, n: i + 1 }));
  const at = table.findIndex((r) => r.me), lo = Math.max(0, Math.min(at - 1, table.length - 3));
  return { from, to, next: above ? { name: above.name || '…', n: above.score - after + 1 } : null, near: table.slice(lo, lo + 3) };
}
/** This week's quest when it is about Learn lessons and not complete, with this lesson counted (kept status, no call). */
export function lessonQuestAfter(): { done: number; target: number } | null {
  const q = ((cache.get('status')?.v ?? keptAll().status) as Status | null | undefined)?.quest;
  return q && q.kind === 'lessons' && !q.complete ? { done: Math.min(q.target, q.done + 1), target: q.target } : null;
}
export async function myRankRow(): Promise<Row | null> {
  const find = (v: unknown): Row | null => {
    const rows = Array.isArray(v) ? v as Row[] : (v as League | null)?.players;
    return rows?.find((r) => r && r.me && r.pid) ?? null;
  };
  const vals = (key: string) => [cache.get(key)?.v, keptAll()[key]];
  for (const v of vals('league')) { const r = find(v); if (r) return r; }
  for (const key of new Set([...cache.keys(), ...Object.keys(keptAll())])) {
    if (!key.startsWith('global:') && !key.startsWith('board:')) continue;
    for (const v of vals(key)) { const r = find(v); if (r) return r; }
  }
  if (!account()) return null;
  try { return find(await rankLeague()); } catch { return null; }
}
/** Weekly #1s, newest first, and the most weeks won (server: rank_hall). */
export interface Hall { recent: (Row & { week: string; tier: number })[]; most: (Row & { wins: number })[] }
/** What this phone already holds for a list (no call): shown at once while the fresh answer comes. */
export function peekKept<T>(key: string): T | null { const c = cache.get(key); if (c) return c.v as T; const k = keptAll(); return key in k ? k[key] as T : null; }
export const rankHall = (fresh = false) => cached('hall', () => rpc<Hall>('rank_hall'), fresh);
export const myBoards = (fresh = false) => cached('boards', () => rpc<Board[]>('rank_my_boards'), fresh);
export const boardRanks = (id: string, metric: Metric = 'all', fresh = false) =>
  cached(`board:${id}:${metric}`, () => rpc<Row[]>('rank_board', { board: id, d: rankDay(), metric }), fresh);
export const boardGoal = (id: string, fresh = false) => cached(`goal:${id}`, () => rpc<{ goal: number | null; pages: number }>('rank_board_goal', { board: id, d: rankDay() }), fresh);
export async function setBoardGoal(id: string, pages: number | null) {
  await rpcOrLater(`board-goal:${id}`, 'rank_set_board_goal', { board: id, pages });
  dropCache();
}
/** The profile effect worn (src/ui/deco/effects.ts; 0 = none), shown to others on the profile page. */
export async function setEffect(fx: number) {
  await rpcOrLater('set:effect', 'rank_set_effect', { e: fx });
  try { localStorage.setItem('myFx', JSON.stringify({ who: account()?.id, fx })); } catch { /* ignore */ }
  dropCache();
  window.dispatchEvent(new Event('my-look'));
}
/** The effect this device last set for the signed-in player (the profile and the shop show it before the server answers). */
export function myEffect(): number {
  try { const v = JSON.parse(localStorage.getItem('myFx') ?? 'null'); return v && v.who === account()?.id ? Number(v.fx) || 0 : 0; } catch { return 0; }
}
/** Avatar (0–23, drawn in the app; no photos) and private mode. */
export async function setLook(avatar: number, priv: boolean, frame = 0) {
  await rpcOrLater('set:look', 'rank_set_look', { my_avatar: avatar, is_private: priv, my_frame: frame });
  // The Me tab shows the new look at once (src/ui/meTabAv.ts), before the status comes back.
  try { localStorage.setItem('myLookNow', JSON.stringify({ who: account()?.id, avatar, frame })); } catch { /* ignore */ }
  dropCache();
  window.dispatchEvent(new Event('my-look'));
}

export async function setRankName(name: string) {
  await rpcOrLater('set:name', 'rank_set_name', { my_name: name });
  try { localStorage.setItem('rankName', name); } catch { /* ignore */ }
  dropCache();
}
export async function createBoard(name: string): Promise<{ id: string; code: string }> {
  await report();
  const r = await rpc<{ id: string; code: string }>('rank_create_board', { board_name: name });
  dropCache();
  return r;
}
export async function joinBoard(code: string): Promise<string> {
  await report();
  const id = await rpc<string>('rank_join_board', { board_code: code.trim().toLowerCase() });
  dropCache();
  return id;
}
export async function leaveBoard(id: string) {
  await rpc('rank_leave_board', { board: id });
  dropCache();
}
export const boardPreview = (code: string) => rpc<{ name: string; members: number; joined: boolean } | null>('rank_board_preview', { board_code: code.toLowerCase() });
export const boardLink = (code: string) => shareableLink(`#/rb/${code}`);

// --- friend challenge: one friend, the 7 days from the day they accept, in one kind of good deed ---
/** read = pages 10 + minutes 2 (the first kind); the others count their own unit. */
export type ChallengeKind = 'read' | 'pages' | 'listen' | 'lessons' | 'adhkar' | 'dhikr';
export const CHALLENGE_KINDS: ChallengeKind[] = ['pages', 'dhikr', 'adhkar', 'listen', 'lessons', 'read'];
export interface Challenge {
  id: string; code: string | null; start: string | null; end: string | null; waiting: boolean; expired: boolean;
  day: number | null; over: boolean; claimed: boolean; me: number | null; them: number | null; friend: Row | null;
  kind?: ChallengeKind; asked?: boolean; incoming?: boolean;
  /** A team quest: both work towards this shared goal instead of racing. */
  goal?: number | null;
}
export type ChallengeResult = { result: 'won' | 'tie' | 'lost' | 'reached' | 'short'; light: number };
export const myChallenges = (fresh = false) => cached('challenges', () => rpc<Challenge[]>('rank_my_challenges', { d: rankDay() }), fresh);
export async function createChallenge(kind: ChallengeKind = 'read'): Promise<{ id: string; code: string }> {
  await report();
  const r = await rpc<{ id: string; code: string }>('rank_challenge_create', { k: kind });
  dropCache();
  return r;
}
export async function acceptChallenge(code: string): Promise<string> {
  await report();
  const id = await rpc<string>('rank_challenge_accept', { ch_code: code.trim().toLowerCase(), d: rankDay() });
  dropCache();
  return id;
}
/** Challenges a friend straight away (no link); it waits for their yes. */
export async function challengeFriend(pid: string, kind: ChallengeKind): Promise<string> {
  void report().catch(() => {}); // never holds the challenge up (it can wait ~5 s between reports)
  const id = await rpc<string>('rank_challenge_friend', { who: pid, k: kind });
  dropCache();
  return id;
}
/** A team quest with a friend: one shared goal for the 7 days; it waits for their yes. */
export async function teamWithFriend(pid: string, kind: ChallengeKind, goal: number): Promise<string> {
  void report().catch(() => {}); // never holds the challenge up (it can wait ~5 s between reports)
  const id = await rpc<string>('rank_challenge_team', { who: pid, k: kind, g: goal });
  dropCache();
  return id;
}
/** The one challenge of mine still waiting for an answer (a link nobody took, or one sent to a friend), if any:
 *  only one waits at a time, for 3 days (the server holds to it too, 20261207110000_one_challenge_waiting.sql). */
export const waitingChallenge = (list: Challenge[] | null | undefined) =>
  (list ?? []).find((c) => !c.start && !c.incoming && !c.expired && (c.asked || c.waiting)) ?? null;
/** Sends an unanswered challenge again: a new one, same kind (and team goal); the server clears the old one. */
export async function sendAgain(x: Challenge): Promise<string> {
  const pid = x.friend?.pid;
  if (!pid) throw new Error('This challenge has ended');
  return x.goal ? teamWithFriend(pid, x.kind ?? 'read', x.goal) : challengeFriend(pid, x.kind ?? 'read');
}
/** The friend's answer: yes starts the 7 days today, no removes it. */
export async function answerChallenge(id: string, yes: boolean) {
  if (yes) await report();
  await rpc('rank_challenge_answer', { ch: id, yes, d: rankDay() });
  dropCache();
}
export async function cancelChallenge(id: string) {
  await rpc('rank_challenge_cancel', { ch: id });
  dropCache();
}
export const challengePreview = (code: string) =>
  rpc<{ from: Row; taken: boolean; expired: boolean; mine: boolean; joined: boolean } | null>('rank_challenge_preview', { ch_code: code.toLowerCase() });
export const challengeLink = (code: string) => shareableLink(`#/rc/${code}`);
/** Nudges (2026-12-24): received in the last two days (who, when) and the friends nudged since yesterday. */
export interface Nudges { got: (Omit<Row, 'score'> & { at: string })[]; sent: { pid: string; d: string }[] }
export const myNudges = (fresh = false) => cached('nudges', () => rpc<Nudges>('rank_my_nudges'), fresh);
/** Whether I nudged this friend today (the kept answer, plus nudges sent on this device). */
export function nudgedToday(pid: string): boolean {
  const v = (cache.get('nudges')?.v ?? keptAll().nudges) as Nudges | undefined;
  return !!v?.sent?.some((x) => x.pid === pid && x.d === rankDay());
}
/** Nudge a friend who has not earned XP today (once a day). Shown as sent at once; refused offline. */
export async function sendNudge(pid: string): Promise<boolean> {
  const d = rankDay();
  const ok = await rpc<boolean>('rank_friend_nudge', { who: pid, d });
  const v = ((cache.get('nudges')?.v ?? keptAll().nudges) as Nudges | undefined) ?? { got: [], sent: [] };
  if (!v.sent.some((x) => x.pid === pid && x.d === d)) v.sent = [...v.sent, { pid, d }];
  keep('nudges', v);
  const c = cache.get('nudges'); if (c) c.v = v;
  return ok;
}
/** A gesture between the two players of a running challenge (0 wave, 1 MashaAllah, 2 keep going, 3 du'a, 4 race). */
export interface Cheer { ch: string; kind: number; at: string; mine: boolean }
export const myCheers = (fresh = false) => cached('cheers', () => rpc<Cheer[]>('rank_challenge_cheers'), fresh);
/** Sends a gesture; returns how many are left today (5 a day). */
export async function sendCheer(ch: string, kind: number): Promise<number> {
  try {
    const n = await rpc<number>('rank_challenge_cheer', { ch, kind });
    cache.delete('cheers');
    return n;
  } catch (e) {
    if (!isOffline(e)) throw e;
    // No connection: sent when it is back; today's count left is a guess until then.
    sendLater(`cheer:${ch}:${Date.now()}`, 'rank_challenge_cheer', { ch, kind });
    const mine = ((keptAll().cheers as Cheer[] | undefined) ?? []).filter((c) => c.mine && c.at.slice(0, 10) === new Date().toISOString().slice(0, 10)).length;
    return Math.max(0, 4 - mine);
  }
}
/** Claims a finished challenge's Light once (winner 100, tie 60, otherwise 30). */
export async function claimChallenge(c: Challenge): Promise<ChallengeResult | null> {
  const r = await rpc<ChallengeResult | null>('rank_challenge_claim', { ch: c.id });
  dropCache();
  if (r) claimGoal(`ch:${c.id}`, r.light);
  return r;
}

// --- weekly duel (everyone, no way out: owner 2026-11-12): this week's closest rival (league, then pace), the week's XP + dhikr / adhkar points + quests ---
/** `n` / `t`: today's count for me and for my rival (`t` null while the rival is private; both missing from an older server). */
export interface DuelQuest { kind: 'pages' | 'listen' | 'lessons' | 'adhkar' | 'dhikr'; target: number; done: boolean; n?: number; t?: number | null }
export interface Duel { id: string; week: string; end: string; day: number; me: number; them: number; rival: Row }
export interface DuelState { on: boolean; duel: Duel | null; quests: DuelQuest[] | null; last: { id: string; week: string; me: number; them: number; rival: Row } | null }
export const myDuel = (fresh = false) => cached('duel', () => rpc<DuelState>('rank_my_duel', { d: rankDay() }), fresh);
/** Opens last week's duel chest once (won 100, tie 60, otherwise 30). */
export async function claimDuel(id: string): Promise<{ result: 'won' | 'tie' | 'lost'; light: number; me: number; them: number } | null> {
  const r = await rpc<{ result: 'won' | 'tie' | 'lost'; light: number; me: number; them: number } | null>('rank_duel_claim', { duel: id });
  dropCache();
  if (r) claimGoal(`du:${id}`, r.light);
  return r;
}

// --- prizes: the top 3 of a league win a trophy and Light (#1 also a streak freeze) ---
export interface Prize { week: string; place: number | null; tier: number; promoted: boolean; light: number; freeze: boolean; item?: string | null; piece?: string | null; claimed: boolean }
export const myPrizes = (fresh = false) => cached('prizes', () => rpc<Prize[]>('rank_my_prizes'), fresh);
/** Claims a prize once: its Light joins the journey and a freeze is kept for later. */
export async function claimPrize(p: Prize): Promise<boolean> {
  const r = await rpc<{ light: number; freeze: boolean } | null>('rank_claim_prize', { wk: p.week });
  dropCache();
  if (!r) return false;
  const { keepFreeze } = await import('../data/shop');
  claimGoal(`rk:${p.week}`, r.light);
  if (r.freeze) keepFreeze(`prize:${p.week}`);
  // A prize-only garden decoration for the top 3 (waits on the garden's decorations shelf).
  if (p.place && p.place <= 3) { const { grantPrizeDeco } = await import('../data/garden'); grantPrizeDeco(p.week, p.place); }
  return true;
}

// --- the league group goal (2026-12-22): the whole league works toward one XP total; once reached, every member who earned
// XP that week opens 50 Light once (server: rank_league_goal) ---
export const LEAGUE_GOAL = { perMember: 200, minMembers: 5, light: 50 };
/** The week's target for a league of `n` players. */
export const leagueTarget = (n: number) => LEAGUE_GOAL.perMember * Math.max(LEAGUE_GOAL.minMembers, n);
export const leagueGoalId = (week: string) => `lgg:${week}`;
/** Opens the league goal's Light for `week`: the amount (0 when it was already opened, on another phone too), or -1 when
 *  the league has not reached it (or this player earned no XP that week). */
export async function claimLeagueGoal(week: string): Promise<number> {
  const n = await rpc<number>('rank_league_goal', { d: rankDay(), wk: week });
  if (n >= 0 && !badgeClaimed(leagueGoalId(week))) claimBadge(leagueGoalId(week), Math.max(0, n));
  return n;
}

// --- moments: last week's result (once a week) and the players you passed since you last looked ---
// The Ranks screen shows them as cards; a full-screen moment can take them with takeRankMoments().
export interface RankMoments { week: (NonNullable<Status['last']> & { tierNow: number; weekStart: string }) | null; passed: string[] }
const ls = {
  get<T>(k: string, d: T): T { try { const v = localStorage.getItem(k); return v ? JSON.parse(v) as T : d; } catch { return d; } },
  set(k: string, v: unknown) { try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* ignore */ } },
};
/** What is waiting to be shown (nothing is cleared). */
export function rankMoments(s: Status | null, league: { players: Row[] } | null): RankMoments {
  const out: RankMoments = { week: null, passed: [] };
  if (s?.last && ls.get('rankWeekSeen', '') !== s.weekStart) out.week = { ...s.last, tierNow: s.tier, weekStart: s.weekStart };
  if (league && s) {
    const seen = ls.get<{ w: string; above: string[] } | null>('rankAbove', null);
    const me = league.players.findIndex((r) => r.me);
    const above = league.players.slice(0, Math.max(0, me)).map((r) => r.name).filter((n): n is string => !!n);
    if (seen && seen.w === s.weekStart) out.passed = seen.above.filter((n) => !above.includes(n) && league.players.some((r) => r.name === n));
    else ls.set('rankAbove', { w: s.weekStart, above });
  }
  return out;
}
/** Marks the moments as seen. */
export function takeRankMoments(s: Status | null, league: { players: Row[] } | null) {
  if (s?.last) ls.set('rankWeekSeen', s.weekStart);
  if (league && s) {
    const me = league.players.findIndex((r) => r.me);
    ls.set('rankAbove', { w: s.weekStart, above: league.players.slice(0, Math.max(0, me)).map((r) => r.name).filter(Boolean) });
  }
}

/** When this week's league ends for this phone: its own Friday Maghrib (owner decision 2026-11-12). */
export const weekEnds = (now = new Date()): Date => weekEndAt(now);

// --- the league's last hours: where you stand, and (Android) a note on Sunday evening ---
export type Stand = { kind: 'up'; n: number } | { kind: 'hold'; n: number; place: number } | { kind: 'safe'; n: number } | { kind: 'top' } | { kind: 'join' };
/** What this week's league needs from you: points to the top 3, your lead over #4, or out of the bottom 3. */
export function standing(players: Row[]): Stand {
  const i = players.findIndex((r) => r.me);
  if (i < 0) return { kind: 'join' };
  const n = players.length, me = players[i].score;
  if (i < LEAGUE.up) {
    if (n <= LEAGUE.up || me === 0) return me === 0 ? { kind: 'up', n: 1 } : { kind: 'top' };
    return { kind: 'hold', n: me - players[LEAGUE.up].score, place: i + 1 };
  }
  if (n >= LEAGUE.downFrom && i >= n - LEAGUE.down) return { kind: 'safe', n: players[n - LEAGUE.down - 1].score - me + 1 };
  return { kind: 'up', n: players[LEAGUE.up - 1].score - me + 1 };
}
/** The last 3 hours before this phone's Friday Maghrib. */
export const lastHours = (now = new Date()) => { const left = weekEnds(now).getTime() - now.getTime(); return left > 0 && left <= 3 * 36e5; };
/** The last 3 days of the week (Wednesday → Friday, Islamic days): danger shows in red. */
export const lastDays = (now = new Date()) => weekEnds(now).getTime() - now.getTime() <= 3 * 864e5;
const NOTE_ID = 3300;
export const leagueNoteOn = () => { try { return localStorage.getItem('rankNote') !== '0'; } catch { return true; } };
export function setLeagueNote(on: boolean) {
  try { localStorage.setItem('rankNote', on ? '1' : '0'); } catch { /* ignore */ }
  void scheduleLeagueNote();
}
/** Android: one note 3 hours before this phone's Friday Maghrib with where you stand (rescheduled whenever the league is read). */
export async function scheduleLeagueNote(players?: Row[]) {
  if (!isNative()) return;
  try {
    const { LocalNotifications } = await import('@capacitor/local-notifications');
    await LocalNotifications.cancel({ notifications: [{ id: NOTE_ID }] });
    if (!leagueNoteOn() || !account()) return;
    if ((await LocalNotifications.checkPermissions()).display !== 'granted') return;
    const at = new Date(weekEnds().getTime() - 3 * 36e5);
    if (at.getTime() < Date.now() + 60_000) return;
    const { rt } = await import('../i18n/ranks');
    const st = players ? standing(players) : { kind: 'join' as const };
    const body = st.kind === 'up' ? rt('rk.noteUp', { n: st.n, pages: Math.ceil(st.n / POINTS.page) })
      : st.kind === 'hold' ? rt('rk.noteHold', { place: st.place, n: st.n })
        : st.kind === 'safe' ? rt('rk.noteSafe', { n: st.n, pages: Math.ceil(st.n / POINTS.page) })
          : st.kind === 'top' ? rt('rk.noteTop') : rt('rk.noteJoin');
    await scheduleInexact(LocalNotifications, { notifications: [{
      id: NOTE_ID, smallIcon: 'ic_stat_crescent', title: rt('rk.noteTitle', { h: 3 }), body,
      schedule: { at, allowWhileIdle: true }, extra: { hash: '#/ranks', sk: 'rankView', sv: 'league' },
    }] });
  } catch { /* an older build or notifications off */ }
}

/** Last week from this device's own log: pages read and minutes of recitation (the 7 days before this week). */
export function lastWeekLocal(weekStart: string) {
  const days = allDays(), log = readLogAll();
  let pages = 0, listen = 0, active = 0;
  for (let i = -7; i < 0; i++) {
    const k = addDays(weekStart, i);
    const p = log[k]?.length ?? 0, l = Math.floor((days[k]?.l ?? 0) / 60);
    pages += p; listen += l; if (p || l) active++;
  }
  return { pages, listen, active };
}

// --- friends (owner request 2026-11-11; supabase/migrations/20261111400000_rank_friends.sql) ---
/** What a profile shows (bits, as on the server): this week's points, the flame streak, trophies, pages, listening. */
export const SHOW = { week: 1, streak: 2, trophies: 4, pages: 8, listen: 16, badges: 32 } as const;
export type ShowKey = keyof typeof SHOW;
/** Two friends' streak: the days in a row both earned points, and whether each has today. */
export interface FriendStreak { streak: number; meToday: boolean; themToday: boolean }
export interface Profile extends Omit<Row, 'score'> {
  relation: 'me' | 'friend' | 'sent' | 'asked' | 'none'; show: number; bestTier: number;
  week?: number; streak?: number; trophies?: number; pages?: number; listen?: number; friend?: FriendStreak;
  /** Following (2026-11-18): you follow them (`on`), they follow you (`back`), and their counts. */
  follow?: FollowState; badges?: { top: string[]; n: number }; cups?: number[];
}
export interface FollowState { on: boolean; back: boolean; followers: number; following: number }
export interface Friend extends Omit<Row, 'score'>, FriendStreak { since: string; week: number; live?: 'read' | 'listen' | null }
export interface Friends { friends: Friend[]; asks: Omit<Row, 'score'>[]; sent: string[] }

/** A friend streak that reached a milestone and was not shown on this device yet (`frMs:{pid}:{n}`). */
export function friendMilestoneDue(list: Friend[]): Friend | null {
  for (const f of list) {
    if (!f.pid || !isFriendFireDay(f.streak)) continue;
    try { if (localStorage.getItem(`frMs:${f.pid}:${f.streak}`)) continue; } catch { continue; }
    return f;
  }
  return null;
}
let momentAt = 0;
/** Checks the friend streaks (app open, return, after today's points went out, Ranks) and plays a milestone reached:
 *  both characters on fire together. Not over the studio, the Kids space or another moment; at most every 20 s. */
export async function friendMoments(): Promise<void> {
  if (!account() || document.hidden || Date.now() - momentAt < 20_000) return;
  try { if (!localStorage.getItem('rankFigure')) return; } catch { return; }
  momentAt = Date.now();
  // Nothing changed among my friends since the last look that had nothing left to show: no need to ask (round 6).
  const pulse = await socialUnchanged('moments');
  if (pulse.same) return;
  let data: Friends;
  try { data = await myFriends(true); } catch { return; }
  const due = friendMilestoneDue(data.friends);
  const today = dayKey();
  const kept = due ? [] : data.friends.filter((f) => {
    if (!f.pid || !f.meToday || !f.themToday || f.streak < 1) return false;
    try { return !localStorage.getItem(`frUp:${today}:${f.pid}`); } catch { return false; }
  });
  if (!due && !kept.length) { markSocialSeen('moments', pulse.p); return; }
  // Never on top of a tap or a page being turned (QA gate 2026-12-07): it waits until the screen was left alone.
  const { whenStill } = await import('../quiet');
  if (!(await whenStill()) || !account()) { momentAt = 0; return; }
  const m = await import('../ui/friends');
  // looked at again a beat later: a page that changed without a touch (a lesson's end page and its film) plays first
  // (QA runs 505/506: the friend streak covered the lesson's end film 2 s in)
  if (!(await whenStill(1200, 30_000)) || !account()) { momentAt = 0; return; }
  if (due) { await m.friendMilestone(data.friends); return; }
  // Every other day the streak goes on: one small card for all the friends kept today (owner 2026-11-12).
  await m.friendDayMoment(kept);
}
// Profiles open at once (owner, 2026-11-11: "no loading, ever"): each one is kept on this device (per account, newest 60)
// and the league's players are fetched ahead while Ranks is open, the top 3 first. A profile shown from the kept copy is
// refreshed quietly and updated in place.
const PROF_STORE = 'rankProfiles';
const profs = new Map<string, { at: number; v: Profile | null }>();
let profsLoaded = false;
const loadProfs = () => {
  if (profsLoaded) return;
  profsLoaded = true;
  try {
    const v = JSON.parse(localStorage.getItem(PROF_STORE) ?? 'null');
    if (v && v.who === account()?.id && v.p && typeof v.p === 'object') for (const [k, p] of Object.entries(v.p)) profs.set(k, { at: 0, v: p as Profile });
  } catch { /* ignore */ }
};
let profTimer = 0;
const keepProfs = () => {
  clearTimeout(profTimer);
  profTimer = window.setTimeout(() => {
    const p: Record<string, Profile | null> = {};
    for (const [k, e] of [...profs.entries()].slice(-60)) p[k] = e.v;
    try { localStorage.setItem(PROF_STORE, JSON.stringify({ who: account()?.id, p })); } catch { /* full */ }
  }, 600);
};
/** The profile kept on this device (undefined when never seen). */
export function peekProfile(pid: string): Profile | null | undefined {
  loadProfs();
  return profs.get(pid)?.v;
}
/** When the kept profile of `pid` came (ms), or null when none is kept. */
export function profileAt(pid: string): number | null {
  loadProfs();
  return profs.get(pid)?.at ?? null;
}
/** Sets the kept profile (after an action, so a reopened profile shows the new state at once). */
export function putProfile(pid: string, v: Profile | null) {
  loadProfs();
  profs.delete(pid);
  profs.set(pid, { at: Date.now(), v });
  keepProfs();
}
const inflight = new Map<string, Promise<Profile | null>>();
/** A player's profile: kept for 2 minutes unless `fresh`. */
export function rankProfile(pid: string, fresh = false): Promise<Profile | null> {
  loadProfs();
  const c = profs.get(pid);
  if (!fresh && c && Date.now() - c.at < 120_000) return Promise.resolve(c.v);
  const running = inflight.get(pid);
  if (running) return running;
  const p = rpc<Profile | null>('rank_profile', { who: pid, d: rankDay() }).then((v) => { putProfile(pid, v); return v; }).finally(() => inflight.delete(pid));
  inflight.set(pid, p);
  return p;
}
/** Fetches ahead the profiles a tap may open (top 3 first): in one call (`rank_profiles`), kept 10 minutes. A tap
 *  shows the kept one at once and asks again (`rankProfile`). */
let batchOk = true;
export async function preloadProfiles(pids: (string | null | undefined)[]) {
  if (!account()) return;
  loadProfs();
  const todo = [...new Set(pids.filter((x): x is string => !!x))].filter((pid) => { const c = profs.get(pid); return !c || Date.now() - c.at > 600_000; });
  if (!todo.length) return;
  if (batchOk) {
    try {
      for (let i = 0; i < todo.length; i += 40) {
        const part = todo.slice(i, i + 40);
        const got = await rpc<Record<string, Profile | null>>('rank_profiles', { whos: part, d: rankDay() });
        for (const pid of part) putProfile(pid, got?.[pid] ?? null);
      }
      return;
    } catch (e) {
      // A server without it yet: one by one, as before.
      if (!navigator.onLine) return;
      if (/rank_profiles|PGRST202|function/i.test(String((e as Error)?.message ?? e))) batchOk = false;
    }
  }
  const next = async (): Promise<void> => {
    const pid = todo.shift();
    if (!pid) return;
    try { await rankProfile(pid); } catch { /* offline: tried again next time */ }
    return next();
  };
  await Promise.all([next(), next()]);
}
/** Always a whole Friends (AYAH-STUDIO-22/23: the answer can be null, e.g. no rank row yet, and callers read .friends). */
export const friendsOf = (v: Partial<Friends> | null | undefined): Friends => ({
  friends: Array.isArray(v?.friends) ? v.friends : [], asks: Array.isArray(v?.asks) ? v.asks : [], sent: Array.isArray(v?.sent) ? v.sent : [] });
export const myFriends = (fresh = false) => cached('friends', async () => {
  const before = friendCount();
  const v = friendsOf(await rpc<Friends>('rank_my_friends', { d: rankDay() }));
  // The asker's side: they never answer or join, so their first friend shows here, the first list holding one after a
  // kept list holding none (never on a first look with nothing kept, which would greet old friendships as new).
  const f = v.friends[0];
  if (before === 0 && f?.pid && !pendingMade.has(f.pid) && !announced.has(f.pid)) {
    pendingMade.set(f.pid, { pid: f.pid, name: f.name, figure: f.figure ?? null, first: true });
    madeFriend(f.pid);
  }
  return v;
}, fresh).then(friendsOf);
/** Friends on the Learn path (path idea 9, migration 20261213200000_rank_course_places.sql): how far this player reached
 *  in each course (a unit's place on it), sent when it changes; and the friends who reached a place in a course (never a
 *  private or blocked one), kept like the other answers so the path shows them at once. */
export interface CourseFriend extends Omit<Row, 'score'> { u: number }
export const courseFriends = (c: string, fresh = false) => cached(`cf:${c}`, () => rpc<CourseFriend[]>('rank_friend_courses', { c }), fresh);
let placesT = 0;
export function sendCoursePlace(c: string, u: number) {
  const id = account()?.id;
  if (!id || !/^[a-z0-9-]{1,24}$/.test(c) || !(u >= 0)) return;
  let kept: { id: string; p: Record<string, number>; sent: string } = { id, p: {}, sent: '' };
  try { const k = JSON.parse(localStorage.getItem('cpPlaces') ?? 'null'); if (k?.id === id) kept = k; } catch { /* fresh */ }
  kept.p[c] = Math.round(u);
  const sig = JSON.stringify(kept.p);
  try { localStorage.setItem('cpPlaces', JSON.stringify(kept)); } catch { /* full */ }
  if (sig === kept.sent || placesT) return;
  placesT = window.setTimeout(() => {
    placesT = 0;
    // a server without the function yet (before its migration) or no connection: tried again on the next change
    void rpc('rank_set_courses', { j: kept.p }).then(() => {
      try { const k = JSON.parse(localStorage.getItem('cpPlaces') ?? 'null'); if (k?.id === id) localStorage.setItem('cpPlaces', JSON.stringify({ ...k, sent: sig })); } catch { /* ignore */ }
    }).catch(() => {});
  }, 4000);
}
export async function askFriend(pid: string): Promise<'sent' | 'friend'> {
  const r = await rpc<'sent' | 'friend'>('rank_friend_ask', { who: pid });
  dropCache();
  return r;
}
export async function answerFriend(pid: string, ok: boolean) {
  const before = friendCount(), who = ok ? (keptAll().friends as Friends | undefined)?.asks?.find((a) => a.pid === pid) : undefined;
  const sent = await rpcOrLater(`ask:${pid}`, 'rank_friend_answer', { who: pid, ok });
  if (sent) dropCache();
  // Said yes: a friend now (once the server has it; kept offline, when the outbox sends it, see initRanks).
  if (ok) { pendingMade.set(pid, { pid, name: who?.name ?? null, figure: who?.figure ?? null, first: before === 0 }); if (sent) madeFriend(pid); }
}
/** 'friend-made' { pid, name, figure, first }: a friendship just began on this phone's side (answered yes, joined by an
 *  invite link, or an ask this player sent was accepted, seen in the friends list). `first` = no friend before it (the
 *  first-friend reward, ui/firstFriend.ts). */
export interface FriendMade { pid: string; name: string | null; figure: string | null; first: boolean }
const pendingMade = new Map<string, FriendMade>(), announced = new Set<string>();
const friendCount = (): number => { const f = keptAll().friends as Friends | undefined; return f ? f.friends.length : -1; };
function madeFriend(pid: string) {
  const m = pendingMade.get(pid);
  if (!m) return;
  pendingMade.delete(pid);
  if (announced.has(pid)) return;
  announced.add(pid);
  dispatchEvent(new CustomEvent<FriendMade>('friend-made', { detail: m }));
}
export async function removeFriend(pid: string) { await rpcOrLater(`friend-rm:${pid}`, 'rank_friend_remove', { who: pid }); dropCache(); }
// --- report and block (App Store guideline 1.2, owner 2026-11-18): a blocked player shows to you only as "Blocked player",
// their friendship ends and nothing passes between you; reports go to a table only the owner reads ---
export type ReportWhy = 'name' | 'character' | 'spam' | 'other';
// Blocking and unblocking the same player offline cancel out (as follow / unfollow).
export async function blockPlayer(pid: string) { await rpcOrLater(`block:${pid}`, 'rank_block', { who: pid }, (o) => o.fn === 'rank_unblock'); dropCache(); }
export async function unblockPlayer(pid: string) { await rpcOrLater(`block:${pid}`, 'rank_unblock', { who: pid }, (o) => o.fn === 'rank_block'); dropCache(); }
export const myBlocks = () => rpc<{ pid: string; name: string | null; at: string }[]>('rank_my_blocks');
export const reportPlayer = async (pid: string, why: ReportWhy, note: string) => { await rpcOrLater(`report:${pid}`, 'rank_report_player', { who: pid, why, note: note.trim() || null }); };
// --- following and flags (owner 2026-11-18, supabase/migrations/20261118100000_rank_follow_flag.sql): one tap, no request;
// friends (asked and accepted) still keep streaks, challenges and gifts. The flag is a country the player picks. ---
export interface Follower extends Omit<Row, 'score'> { at: string; on: boolean }
export interface Followed extends Omit<Row, 'score'> { week: number; live?: 'read' | 'listen' | null; friend: boolean }
export interface Follows { following: Followed[]; followers: Follower[]; nFollowers: number; nFollowing: number }
export const myFollows = (fresh = false) => cached('follows', () => rpc<Follows>('rank_my_follows', { d: rankDay() }), fresh);
// Follow / unfollow with no connection wait in the outbox; one undoing the other offline means nothing to send.
const undoes = (fn: string) => (old: { fn: string }) => old.fn !== fn;
export async function followPlayer(pid: string) { if (await rpcOrLater(`follow:${pid}`, 'rank_follow', { who: pid }, undoes('rank_follow'))) dropCache(); }
export async function unfollowPlayer(pid: string) { if (await rpcOrLater(`follow:${pid}`, 'rank_unfollow', { who: pid }, undoes('rank_unfollow'))) dropCache(); }
export async function dropFollower(pid: string) { await rpcOrLater(`drop:${pid}`, 'rank_drop_follower', { who: pid }); dropCache(); }
export const followList = (pid: string, kind: 'followers' | 'following') => rpc<Follower[]>('rank_follow_list', { who: pid, kind });
const FLAG = 'rankFlag';
/** The flag this player picked ('' = none), kept on this device too. */
export const myFlag = (): string => { try { return localStorage.getItem(FLAG) ?? ''; } catch { return ''; } };
export async function setFlag(code: string) {
  await rpcOrLater('set:flag', 'rank_set_flag', { code: code || null });
  try { localStorage.setItem(FLAG, code); } catch { /* ignore */ }
  dropCache();
}
/** New followers not seen yet (for the bell): those who followed after the last look at the Friends tab. */
const FSEEN = 'followSeen';
export const newFollowers = (f: Follows | null | undefined): Follower[] => {
  let seen = '';
  try { seen = localStorage.getItem(FSEEN) ?? ''; } catch { /* ignore */ }
  return (f?.followers ?? []).filter((x) => !x.on && x.at > seen);
};
export const markFollowersSeen = (f: Follows | null | undefined) => {
  const top = f?.followers?.[0]?.at;
  if (top) try { localStorage.setItem(FSEEN, top); } catch { /* ignore */ }
};
export const friendInvite = () => rpc<string>('rank_friend_invite');
export const friendInviteLink = (code: string) => shareableLink(`#/rf/${code}`);
export const friendInvitePreview = (code: string) =>
  rpc<{ name: string; avatar: number; frame: number; figure: string | null; tier: number; mine: boolean; friend: boolean } | null>('rank_friend_invite_preview', { code: code.toLowerCase() });
// --- invite rewards (marketing plan 2026-11-13): a new player joining with your link; after their 3rd day with points you both claim 50 Light once ---
export interface InviteRow { name: string | null; days: number; claimed: boolean }
export interface Invites { light: number; days: number; cap: number; rewarded: number; invitedBy: InviteRow | null; friends: (InviteRow & { pid: string })[] }
export const myInvites = (fresh = false) => cached('invites', () => rpc<Invites>('rank_my_invites'), fresh);
/** Claims once: pid = the friend you invited, null = your own reward for being invited. */
export async function claimInvite(pid: string | null): Promise<number> {
  const r = await rpc<{ light: number; id: string } | null>('rank_claim_invite', { who: pid });
  dropCache();
  if (!r) return 0;
  claimGoal(`iv:${r.id}`, r.light);
  return r.light;
}
export async function joinFriend(code: string) {
  const before = friendCount();
  const r = await rpc<Row>('rank_friend_join', { code: code.toLowerCase() });
  dropCache();
  if (r?.pid) { pendingMade.set(r.pid, { pid: r.pid, name: r.name, figure: r.figure ?? null, first: before === 0 }); madeFriend(r.pid); }
  return r;
}
/** What your profile shows (kept on this device too) and your flame streak, sent when either changed. */
const SHOWN = 'rankShow';
export const myShow = (): number => { try { const v = Number(localStorage.getItem(SHOWN)); return Number.isInteger(v) && v >= 0 && v <= 63 && localStorage.getItem(SHOWN) !== null ? v : 39; } catch { return 39; } };
export async function sendProfile(show = myShow(), force = false) {
  if (!account()) return;
  try {
    const days = streak().days;
    const sig = `${show}:${days}`;
    if (!force && localStorage.getItem('rankShowSent') === sig) return;
    await rpc('rank_set_profile', { show_bits: show, my_streak: days });
    localStorage.setItem(SHOWN, String(show));
    localStorage.setItem('rankShowSent', sig);
  } catch { /* not playing yet, or offline: next time */ }
  void sendBadges();
}
/** The best badges earned (at most 6, rarest first) and how many in all, for the profile others see. */
async function sendBadges() {
  try {
    const { badgeStates } = await import('../data/badges');
    const order: Record<string, number> = { diamond: 0, platinum: 1, emerald: 2, gold: 2, silver: 3, bronze: 4 };
    const got = badgeStates().filter((b) => b.earned);
    // Room for the Hifz badges (the best two and how many surahs are held) when there are some.
    const [{ hifzAll }, { hifzIds }] = await Promise.all([import('../data/garden'), import('../ui/hifzBadge')]);
    const hz = hifzIds(hifzAll());
    const top = [...got.sort((a, b) => (order[a.def.tier] ?? 9) - (order[b.def.tier] ?? 9) || String(b.earned).localeCompare(String(a.earned)))
      .slice(0, 6 - hz.length).map((b) => b.def.id), ...hz].filter((id) => /^[a-z][a-z0-9]{1,15}-[0-4]$/.test(id));
    const sig = `${top.join(',')}:${got.length}`;
    if (localStorage.getItem('rankBadgesSent') === sig) return;
    await rpc('rank_set_badges', { top, n: Math.min(500, Math.max(got.length, top.length)) });
    localStorage.setItem('rankBadgesSent', sig);
  } catch { /* next time */ }
}

// --- friends' milestones (supabase/migrations/20261114200000_friend_feats.sql) ---
// A streak fire day, a new level, a surah or juz finished, a Khatm: shared with friends the day it happens, so they
// can say MashaAllah with one tap. Each is sent once (localStorage `featSent`, the day's keys); offline it waits.
export type FeatKind = 'streak' | 'level' | 'surah' | 'juz' | 'khatm' | 'unit' | 'month';
/** The milestone kinds this app can draw. The server may add kinds later (unit and month came on 22 Dec); a feed
 *  item of a kind this build does not know is left out, so News never breaks on it (Sentry AYAH-STUDIO-1W). */
export const FEAT_KINDS: readonly FeatKind[] = ['streak', 'level', 'surah', 'juz', 'khatm', 'unit', 'month'];
export const knownFeats = <F extends { kind: string }>(xs: F[] | null | undefined): F[] =>
  (Array.isArray(xs) ? xs : []).filter((f) => (FEAT_KINDS as readonly string[]).includes(f?.kind));
/** Courses in the order their unit milestones are numbered (n = (index + 1) × 1000 + unit), never reordered. */
export const FEAT_COURSES = ['understand', 'arabic', 'arbain', 'adhkar', 'adab', 'heart', 'virtues', 'dawah', 'aqidah', 'taharah', 'salah', 'siyam',
  'zakah', 'family', 'muamalat', 'seerah'] as const;
/** A course unit finished, as a milestone number (null for a course not in the list or a unit without a number). */
export function unitFeat(course: string, unit: string): number | null {
  const i = (FEAT_COURSES as readonly string[]).indexOf(course), u = Number(unit.replace(/^\D+/, ''));
  return i < 0 || !(u >= 1 && u <= 999) ? null : (i + 1) * 1000 + u;
}
// —— XP farming signs (2026-12-22; flag only: the owner looks, nothing is ever taken away or lowered) ——
const PLAYS = 'rankPlays';
/** A course lesson just ended (courseRun.ts). Answers under 1.2 s each over 8 or more (the whole lesson, feedback and
 *  all), or the same lesson finished a 5th, 10th… time today, are noted for the owner (rank_farm_flag → rank_farm_v). */
export function notePace(ref: string, ms: number, answers: number, resumed = false) {
  if (!account()) return;
  const d = rankDay();
  let p: { d: string; n: Record<string, number> } = { d, n: {} };
  try { const v = JSON.parse(localStorage.getItem(PLAYS) ?? 'null'); if (v?.d === d && v.n) p = v; } catch { /* ignore */ }
  const n = (p.n[ref] = (p.n[ref] ?? 0) + 1);
  try { localStorage.setItem(PLAYS, JSON.stringify(p)); } catch { /* ignore */ }
  const each = answers >= 8 && !resumed ? Math.round(ms / answers) : 0;
  if (each && each < 1200) void rpc('rank_farm_flag', { d, k: 'fast', n: each, ref }).catch(() => undefined);
  if (n >= 5 && n % 5 === 0) void rpc('rank_farm_flag', { d, k: 'repeat', n, ref }).catch(() => undefined);
}
export interface Feat { id: number; kind: FeatKind; n: number; at: string; cheers?: number; cheered?: boolean; by?: string[] }
export type FriendFeat = Feat & Row;
export interface Feats { friends: FriendFeat[]; mine: Feat[] }
const FEAT_SENT = 'featSent';
const sentKeys = (): { day: string; k: string[] } => {
  try { const v = JSON.parse(localStorage.getItem(FEAT_SENT) ?? 'null'); if (v?.day === dayKey() && Array.isArray(v.k)) return v; } catch { /* ignore */ }
  return { day: dayKey(), k: [] };
};
let featTimer = 0;
const featsSoon = () => { if (!account() || featTimer) return; featTimer = window.setTimeout(() => { featTimer = 0; void sendFeats(); }, 4000); };
let featBusy = false;
/** The milestones reached today, from the journey (all devices) and this device's level. */
function todaysFeats(): [FeatKind, number][] {
  const out: [FeatKind, number][] = [];
  const st = streak();
  if (st.litToday && st.days >= 3 && isFireDay(st.days)) out.push(['streak', st.days]);
  const r = todayRec();
  for (const n of r.s ?? []) out.push(['surah', n]);
  for (const n of r.j ?? []) out.push(['juz', n]);
  if (earnedBadges()['pages-2'] === dayKey()) out.push(['khatm', 1]);
  return out;
}
/** Shares one milestone now (a level up, levelUp.ts) or the day's from the journey. */
export async function sendFeats(extra?: [FeatKind, number]) {
  if (!account() || featBusy) return;
  featBusy = true;
  try {
    const sent = sentKeys();
    for (const [kind, n] of [...todaysFeats(), ...(extra ? [extra] : [])]) {
      const k = `${kind}:${n}`;
      if (sent.k.includes(k)) continue;
      try { await rpc('rank_feat', { kind, n }); } catch { break; } // offline / not in the ranks yet: next change tries again
      sent.k.push(k);
      try { localStorage.setItem(FEAT_SENT, JSON.stringify(sent)); } catch { /* ignore */ }
    }
  } finally { featBusy = false; }
}
export const featsFeed = (fresh = false) => cached('feats', () => rpc<Feats>('rank_feats_feed'), fresh)
  .then((v) => ({ ...v, friends: knownFeats(v?.friends), mine: knownFeats(v?.mine) }));
/** News page (owner request 2026-11-23): milestones of readers you follow and readers near you (same flag, or clock). */
export type NearFeat = FriendFeat & { scope: 'follow' | 'near' };
/** When the newest news on the News page happened (ms), from what this device kept: Ranks' News button shows a dot
 *  while it is newer than the last visit (`newsSeen`). */
export function newestNews(): number {
  const k = keptAll() as Record<string, unknown>;
  const at = (xs: unknown) => (Array.isArray(xs) ? xs : []).reduce((m: number, x) => Math.max(m, Date.parse((x as { at?: string })?.at ?? '') || 0), 0);
  return Math.max(at((k.feats as Feats | undefined)?.friends), at(k.near));
}
export const featsNear = (fresh = false) => cached('near', () => rpc<NearFeat[]>('rank_feats_near'), fresh).then(knownFeats);
export async function cheerFeat(id: number): Promise<number> {
  let n: number;
  try { n = await rpc<number>('rank_feat_cheer', { id }); } catch (e) {
    if (!isOffline(e)) throw e;
    // No connection: the MashaAllah is sent when it is back (once per news item, so sending it twice is harmless).
    sendLater(`feat:${id}`, 'rank_feat_cheer', { id });
    const f = ((cache.get('feats')?.v ?? keptAll().feats) as Feats | undefined)?.friends.find((x) => x.id === id);
    n = (f?.cheers ?? 0) + (f?.cheered ? 0 : 1);
  }
  const c = cache.get('feats');
  if (c) { const f = (c.v as Feats).friends.find((x) => x.id === id); if (f) { f.cheered = true; f.cheers = n; } }
  const nr = cache.get('near');
  if (nr) { const f = (nr.v as NearFeat[]).find((x) => x.id === id); if (f) { f.cheered = true; f.cheers = n; } }
  return n;
}
let cheersAt = 0;
/** Friends who said MashaAllah to my milestones since last time (one toast; at most every 2 min). */
async function cheersSoon() {
  if (!account() || document.hidden || Date.now() - cheersAt < 120_000) return;
  cheersAt = Date.now();
  // Gestures from friends in a challenge: kept with the Ranks answers, so the bell can list the new ones (src/ui/inbox.ts).
  void myCheers(true).then(() => myChallenges(true)).catch(() => {});
  void import('../ui/nudgeFriend').then((m) => m.nudgesArrived()).catch(() => {});
  await (await import('../ui/friends')).cheersArrived();
}
