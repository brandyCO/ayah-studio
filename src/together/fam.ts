// Family for 13 and up (owner decision 2026-12-24; server: supabase/migrations/20261224100000_family.sql, docs/family-server.md).
// Up to 6 people aged 13 and up learn side by side: cheers and du'a from fixed lists, one small goal at a time, recitations
// for each other, and a weekly report on Friday after Maghrib. Behind a launch switch (`familyOn()`), so the app can launch
// without it. `fam_state()` is kept on the phone (localStorage `famKept`, per account): screens paint from it at once and a
// fresh answer comes in quietly; cheers sent with no connection wait in the outbox (outbox.ts) and go when it is back.
import { account, onAccount } from '../cloud/auth';
import { supabase } from '../cloud/supabase';
import { Offline, isOffline, sendLater, watchOutbox } from './outbox';
import { dayKey } from '../data/readLog';
import { utcOff, weekEndAt } from '../data/rankDay';
import { tx } from '../data/db';
import { markRead } from '../data/notifs';

/** The launch switch: on in builds made with VITE_FAMILY=1, or on one phone with localStorage `flag:family` = on. */
export function familyOn(): boolean {
  if (import.meta.env.VITE_FAMILY === '1') return true;
  try { return localStorage.getItem('flag:family') === 'on'; } catch { return false; }
}

export type AgeBand = '13-15' | '16-17' | '18+';
export interface FamMember { mid: string; role: 'organiser' | 'member'; share: boolean; joined_at: string; name: string; figure: string | null; streak: number | null; me: boolean;
  /** The Islamic days of this week learned (bit 0 Saturday … bit 6 Friday) and whether today is one, on their own clock; null while they don't share. */
  days?: number | null; today?: boolean | null }
export interface FamGoal { id: number; member: string; set_by: string; kind: 'surah' | 'days' | 'unit' | 'pages'; target: number; ref: string | null; promise: string | null; due: string; state: 'offered' | 'accepted' | 'done'; done_at: string | null }
export interface FamCheer { id: number; kind: 'cheer' | 'dua'; line: number; at: string; from: string; seen: boolean; back: boolean }
export interface FamSent { id: number; kind: 'cheer' | 'dua'; line: number; at: string; to: string; back: boolean }
export interface FamState {
  family: { id?: string; name: string; created_at: string; code: string | null; code_until: string | null; token: string | null; token_until: string | null };
  me: { mid: string; role: 'organiser' | 'member'; share: boolean; report_push: 0 | 1 | 2; may_record: boolean; age_band: AgeBand };
  members: FamMember[]; goals: FamGoal[]; cheers: FamCheer[]; sent: FamSent[];
}
export interface FamPreview { name: string; organiser: string; members: number; full: boolean }
export interface FamRecording { id: number; mid: string; surah: number; from: number; to: number; path: string; secs: number; first: boolean; expires_at: string | null; at: string; fav: boolean; favs: number }
export interface FamReportMember {
  mid: string; name: string; figure: string | null; streak: number | null; days: number; lessons: number; pages: number; minutes: number; surahs_read: number;
  note: WeekNote | null; recording: { id: number; surah: number; from: number; to: number; at: string; new: boolean } | null;
  goal: { kind: FamGoal['kind']; target: number; state: string; due: string } | null; state: 'first' | 'stopped' | 'quiet' | 'good';
}
export interface FamReport { week: string; at?: string; read?: boolean; body: { week: string; last: string; hidden: number; members: FamReportMember[] } }
export interface WeekNote { kept?: number; new?: number[]; juzAmma?: number; hadith?: { title: string; lessons: number } | null; nudged?: number }

/** The fixed cheers (an index is all the server keeps, never free text): strings `fy.c0`…`fy.c7`. */
export const CHEERS = 8;
/** Du'a from the Quran, each a whole ayah that is a du'a: the text comes from the bundled Quran, never typed here (rule 1). */
export const DUAS: [number, number][] = [[2, 201], [3, 8], [14, 40], [14, 41], [25, 74], [23, 118], [17, 24], [3, 193]];

// --- the server ---
const KEPT = 'famKept';
type Kept = { who: string; at: number; st: FamState | null; reports?: FamReport[]; repsAt?: number; recs?: FamRecording[]; recsAt?: number };

/** A refusal by the server, with the reason in its own words (mapped to the screen's strings by `famErrorKey`). */
export class FamError extends Error {}
async function rpc<T>(fn: string, args: Record<string, unknown> = {}): Promise<T> {
  if (!account()) throw new FamError('Sign in first');
  if (navigator.onLine === false) throw new Offline('offline');
  const sb = await supabase();
  const { data, error, status } = await sb.rpc(fn, args);
  if (error) throw status === 0 ? new Offline(error.message) : new FamError(error.message);
  return data as T;
}
const ERRORS: [RegExp, string][] = [
  [/already in a family/i, 'already'], [/too many tries/i, 'tries'], [/not valid any more|bad code|no such family/i, 'code'],
  [/family is full/i, 'full'], [/only the organiser/i, 'org'], [/no such member/i, 'gone'], [/enough for today/i, 'enough'],
  [/already have a goal/i, 'hasGoal'], [/recordings are off/i, 'recOff'], [/try again tomorrow/i, 'tomorrow'], [/sign in first/i, 'signIn'],
  [/not in a family/i, 'notIn'], [/blocked/i, 'code'],
];
/** The string key (`fy.e.*`) for a failure: what went wrong, in words the user can act on. */
export function famErrorKey(e: unknown): string {
  if (isOffline(e)) return 'fy.e.net';
  const m = (e as Error)?.message ?? '';
  for (const [re, k] of ERRORS) if (re.test(m)) return `fy.e.${k}`;
  return 'fy.e.other';
}

function readKept(): Kept | null {
  try { const v = JSON.parse(localStorage.getItem(KEPT) ?? 'null') as Kept | null; return v && v.who === account()?.id ? v : null; } catch { return null; }
}
function writeKept(patch: Partial<Kept>) {
  const who = account()?.id;
  if (!who) return;
  const was = readKept();
  const v: Kept = { who, at: Date.now(), st: null, ...(was ?? {}), ...patch };
  try { localStorage.setItem(KEPT, JSON.stringify(v)); } catch { /* full */ }
  dispatchEvent(new Event('fam-changed'));
}

/** The family as this phone last saw it (null: not in a family, undefined: never asked). */
export function famKept(): FamState | null | undefined { const k = readKept(); return k ? k.st : undefined; }
/** When it was last fetched (ms). */
export const famKeptAt = () => readKept()?.at ?? 0;

let asking: Promise<FamState | null> | null = null;
/** Asks the server for the family now (one at a time); keeps and announces the answer. */
export function refreshFam(): Promise<FamState | null> {
  if (!asking) asking = rpc<FamState | null>('fam_state').then((st) => { note(st); writeKept({ st, at: Date.now() }); return st; }).finally(() => { asking = null; });
  return asking;
}
/** The family, from memory when fresh enough, else asked. */
export async function famState(maxAge = 60_000): Promise<FamState | null> {
  const k = readKept();
  if (k && Date.now() - k.at < maxAge) return k.st;
  try { return await refreshFam(); } catch (e) { if (k) return k.st; throw e; }
}
const take = (st: FamState | null) => {
  note(st); writeKept({ st, at: Date.now(), ...(st ? {} : { recs: [], reports: [] }) });
  if (!st) void dropAudio([]);
  return st;
};

// Members who came or went since the last look, for the bell (data/notifs.ts reads `famSeen`).
function note(st: FamState | null) {
  const was = readKept()?.st;
  if (!was || !st) return;
  const before = new Map(was.members.map((m) => [m.mid, m.name])), now = new Set(st.members.map((m) => m.mid));
  const ev: { k: string; mid: string; name: string; at: string }[] = [];
  const at = new Date().toISOString();
  for (const m of st.members) if (!before.has(m.mid) && !m.me) ev.push({ k: 'join', mid: m.mid, name: m.name, at: m.joined_at || at });
  for (const [mid, name] of before) if (!now.has(mid)) ev.push({ k: 'left', mid, name, at });
  if (!ev.length) return;
  try {
    const old = JSON.parse(localStorage.getItem('famSeen') ?? '[]') as typeof ev;
    localStorage.setItem('famSeen', JSON.stringify([...old, ...ev].slice(-30)));
  } catch { /* full */ }
}

/** The character this account already has (made on another phone), asked before anyone is offered a new one. */
export const accountLook = () => rpc<string | null>('rank_my_figure', {});
/** Your name, character and streak reach the family through Ranks, which hears of a new account only at its first report:
 *  told now (an account made a minute ago would stand there as "Member", with no character), then the family asked again. */
export async function introduceMe() {
  const here = () => { try { const c = localStorage.getItem('rankFigure'); return !c || c === localStorage.getItem('rankFigureSent'); } catch { return true; } };
  try {
    const r = await import('./ranks');
    for (let i = 0; i < 3; i++) {
      await r.report(true);
      await r.rankStatus(true).catch(() => null);
      if (here()) break;
      await new Promise((ok) => { setTimeout(ok, 6000); }); // a report was on its way already
    }
    await refreshFam();
  } catch { /* no connection: Ranks tells it with its next report */ }
}
export const famCreate = (name: string, age: AgeBand, eu: boolean) => rpc<FamState>('fam_create', { p_name: name.trim().slice(0, 40), p_age: age, p_eu: eu, p_kept: keptNow() }).then(take);
export const famPreview = (p: string) => rpc<FamPreview | null>('fam_preview', { p });
export const famJoin = (p: string, age: AgeBand, eu: boolean) => rpc<FamState | { error: string }>('fam_join', { p, p_age: age, p_eu: eu, p_kept: keptNow() })
  // A wrong or expired code is an answer, not an error (so the server can count the try).
  .then((r) => { if ('error' in r) throw new FamError('bad code'); return take(r); });
export const famSetShare = (on: boolean) => rpc<FamState>('fam_set_share', { p_on: on }).then(take);
export async function famSetPush(v: 0 | 1 | 2) {
  await rpc('fam_set_push', { p: v });
  const st = famKept();
  if (st) writeKept({ st: { ...st, me: { ...st.me, report_push: v } } });
  void import('./famNotes').then((m) => m.scheduleReport());
}
export const famRenew = () => rpc<FamState>('fam_renew_invite').then(take);
export const famRename = (name: string) => rpc<FamState>('fam_rename', { p_name: name.trim().slice(0, 40) }).then(take);
export const famRemove = (mid: string) => rpc<FamState>('fam_remove', { p_mid: mid }).then(take);
export const famClose = () => rpc<null>('fam_close').then(() => take(null));
export const famLeave = (next?: string) => rpc<null>('fam_leave', next ? { p_next: next } : {}).then(() => take(null));

/** Sends a cheer or a du'a; with no connection it waits in the outbox (true = sent now). */
export async function famCheer(to: string, kind: 'cheer' | 'dua', line: number): Promise<boolean> {
  const args = { p_to: to, p_kind: kind, p_line: line };
  const mark = (id: number) => {
    const st = famKept();
    if (st) writeKept({ st: { ...st, sent: [{ id, kind, line, at: new Date().toISOString(), to, back: false }, ...st.sent] } });
  };
  try { mark(await rpc<number>('fam_cheer', args)); return true; } catch (e) {
    if (!isOffline(e)) throw e;
    watchOutbox((fn, a) => rpc(fn, a));
    sendLater(`fam:${kind}:${to}:${Date.now()}`, 'fam_cheer', args);
    mark(-Date.now());
    return false;
  }
}
/** Cheers shown: marked seen (quietly, it can wait for a connection). */
export function famSeen(ids: number[]) {
  if (!ids.length) return;
  const st = famKept();
  if (st) writeKept({ st: { ...st, cheers: st.cheers.map((c) => (ids.includes(c.id) ? { ...c, seen: true } : c)) } });
  markRead(ids.map((id) => `fmc:${id}`)); // seen here = read in the bell too
  void rpc('fam_cheers_seen', { p_ids: ids }).catch((e) => { if (isOffline(e)) { watchOutbox((fn, a) => rpc(fn, a)); sendLater(`fam:seen:${ids.join(',')}`, 'fam_cheers_seen', { p_ids: ids }); } });
}
/** The heart back (cheer) or Ameen (du'a), once. */
export async function famBack(id: number) {
  const st = famKept();
  if (st) writeKept({ st: { ...st, cheers: st.cheers.map((c) => (c.id === id ? { ...c, seen: true, back: true } : c)) } });
  try { await rpc('fam_back', { p_id: id }); } catch (e) {
    if (!isOffline(e)) throw e;
    watchOutbox((fn, a) => rpc(fn, a));
    sendLater(`fam:back:${id}`, 'fam_back', { p_id: id });
  }
}
export const famGoalOffer = (to: string, kind: FamGoal['kind'], target: number, due: string, promise: string, ref?: string) =>
  rpc<number>('fam_goal_offer', { p_to: to, p_kind: kind, p_target: target, p_due: due, p_ref: ref ?? null, p_promise: promise.trim().slice(0, 80) || null }).then(async (id) => { await refreshFam().catch(() => {}); return id; });
export const famGoalSet = (id: number, state: 'accepted' | 'declined' | 'done' | 'gone') =>
  rpc<boolean>('fam_goal_set', { p_id: id, p_state: state }).then(async (ok) => { await refreshFam().catch(() => {}); return ok; });

// --- the weekly report ---
export async function famReports(maxAge = 10 * 60_000): Promise<FamReport[]> {
  const k = readKept();
  if (k?.reports && Date.now() - (k.repsAt ?? 0) < maxAge) return k.reports;
  try {
    const r = (await rpc<FamReport[] | null>('fam_reports')) ?? [];
    // Read here while there was no connection: it stays read, and the server is told again.
    const mine = new Set((famKeptReports() ?? []).filter((x) => x.read).map((x) => x.week));
    for (const x of r) if (!x.read && mine.has(x.week)) { x.read = true; void rpc('fam_report_read', { p_week: x.week }).catch(() => {}); }
    writeKept({ reports: r, repsAt: Date.now() });
    return r;
  } catch (e) { if (k?.reports) return k.reports; throw e; }
}
export const famKeptReports = () => readKept()?.reports ?? null;
export function famReportRead(week: string) {
  const reports = famKeptReports();
  if (reports?.some((r) => r.week === week && !r.read)) writeKept({ reports: reports.map((r) => (r.week === week ? { ...r, read: true } : r)) });
  markRead([`fmw:${week}`]);
  void rpc('fam_report_read', { p_week: week }).catch(() => {});
}

// --- recordings ---
export const REC_BUCKET = 'family-recordings';
export async function famRecordings(maxAge = 60_000): Promise<FamRecording[]> {
  const k = readKept();
  if (k?.recs && Date.now() - (k.recsAt ?? 0) < maxAge) return k.recs;
  try { const r = (await rpc<FamRecording[] | null>('fam_recordings')) ?? []; writeKept({ recs: r, recsAt: Date.now() }); if (r.length) void dropAudio(r.map((x) => x.id)); return r; } catch (e) { if (k?.recs) return k.recs; throw e; }
}
export const famKeptRecordings = () => readKept()?.recs ?? null;
export async function famFav(id: number, on: boolean) {
  const recs = famKeptRecordings();
  if (recs) writeKept({ recs: recs.map((r) => (r.id === id ? { ...r, fav: on, favs: Math.max(0, r.favs + (on ? 1 : -1)) } : r)) });
  await rpc('fam_fav', { p_id: id, p_on: on });
}
export async function famDeleteRecording(id: number) {
  const path = await rpc<string | null>('fam_recording_delete', { p_id: id });
  if (path) { const sb = await supabase(); await sb.storage.from(REC_BUCKET).remove([path]).catch(() => {}); }
  const recs = famKeptRecordings();
  if (recs) writeKept({ recs: recs.filter((r) => r.id !== id) });
}
/** A 10-minute link to play a recording (only the family's current members get one). */
async function famPlayUrl(path: string): Promise<string | null> {
  const sb = await supabase();
  const { data } = await sb.storage.from(REC_BUCKET).createSignedUrl(path, 600);
  return data?.signedUrl ?? null;
}
// A recitation played once stays on the phone (Cache Storage), so it plays again at once, offline too, and is fetched once.
// Gone from the album (deleted, past its days, the family left) = gone from the phone.
const AUDIO = 'fam-rec', audioKey = (id: number) => `${location.origin}/__fam/${id}`;
async function dropAudio(keep: number[]) {
  try {
    if (!('caches' in globalThis) || !(await caches.has(AUDIO))) return;
    if (!keep.length) { await caches.delete(AUDIO); return; }
    const c = await caches.open(AUDIO), ok = new Set(keep.map(audioKey));
    for (const r of await c.keys()) if (!ok.has(r.url)) await c.delete(r);
  } catch { /* blocked */ }
}
const keepAudio = async (id: number, b: Blob) => { try { await (await caches.open(AUDIO)).put(audioKey(id), new Response(b, { headers: { 'content-type': b.type || 'audio/webm' } })); } catch { /* full or blocked */ } };
/** The sound of a recitation: the phone's copy, else fetched. */
export async function famAudio(r: Pick<FamRecording, 'id' | 'path'>): Promise<Blob> {
  try { const hit = await (await caches.open(AUDIO)).match(audioKey(r.id)); if (hit) return await hit.blob(); } catch { /* blocked */ }
  if (navigator.onLine === false) throw new Offline('offline');
  const url = await famPlayUrl(r.path);
  if (!url) throw new FamError('No such recording');
  const res = await fetch(url).catch(() => { throw new Offline('offline'); });
  if (!res.ok) throw new FamError('No such recording');
  const b = await res.blob();
  void keepAudio(r.id, b);
  return b;
}

/** A recitation to send: its sound and what was recited. */
export interface RecUpload { blob: Blob; surah: number; from: number; to: number; secs: number }
/** Uploads a recitation and adds it to the album; throws `Offline` when the connection gives out. Safe to repeat: the
 *  connection may have dropped after the file went up, or after the album had it, so a file already there is not sent
 *  again (nor may it be replaced: the bucket has no update policy) and a recitation already added counts as sent. */
async function upload(r: RecUpload, path: string): Promise<{ id: number; first: boolean }> {
  if (navigator.onLine === false) throw new Offline('offline');
  const sb = await supabase();
  const { error } = await sb.storage.from(REC_BUCKET).upload(path, r.blob, { contentType: /^audio\/(ogg|webm|mp4)/.exec(r.blob.type)?.[0] ?? 'application/octet-stream', upsert: false });
  if (error && /fetch|network|timeout|load failed/i.test(error.message)) throw new Offline(error.message);
  let res: { id: number; first: boolean };
  try {
    res = await rpc('fam_recording_add', { p_path: path, p_surah: r.surah, p_from: r.from, p_to: r.to, p_secs: Math.max(1, Math.round(r.secs)) });
  } catch (e) {
    const m = (e as Error).message;
    if (error && /no such file/i.test(m)) throw new FamError(error.message); // it never went up: say why
    const had = /duplicate key/i.test(m) ? (await rpc<FamRecording[] | null>('fam_recordings'))?.find((x) => x.path === path) : null;
    if (!had) throw e;
    res = { id: had.id, first: had.first };
  }
  void keepAudio(res.id, r.blob);
  return res;
}
// Waiting to go: kept in IndexedDB (`recordings`, ids `famq:…`) before the first try, so a recitation is never lost to a
// closed app or a bad connection. Tied to the family it was made for: never sent to another one.
interface Queued { id: string; ref: string; blob: Blob; type: string; at: number }
interface QueuedMeta { who: string; fam: string; path: string; surah: number; from: number; to: number; secs: number }
const queued = async () => { try { return ((await tx<Queued[]>('recordings', 'readonly', (st) => st.getAll() as IDBRequest<Queued[]>)) ?? []).filter((q) => q.id.startsWith('famq:')); } catch { return []; } };
const dropQueued = (id: string) => tx('recordings', 'readwrite', (st) => st.delete(id) as IDBRequest<undefined>).catch(() => {});
export const famWaiting = async () => (await queued()).length;
/** Sends a recitation: the album's row when it went, false when it waits for a connection (it goes by itself later). */
export async function famSendRecording(r: RecUpload): Promise<{ id: number; first: boolean } | false> {
  const st = famKept(), me = account()?.id;
  if (!st?.family.id || !me) throw new FamError('You are not in a family');
  const ext = /ogg/.test(r.blob.type) ? 'ogg' : /mp4|aac|m4a/.test(r.blob.type) ? 'm4a' : 'webm';
  const name = crypto.randomUUID().replace(/-/g, ''), path = `${me}/${st.family.id}/${name}.${ext}`, id = `famq:${name}`;
  const meta: QueuedMeta = { who: me, fam: st.family.id, path, surah: r.surah, from: r.from, to: r.to, secs: r.secs };
  await tx('recordings', 'readwrite', (s) => s.put({ id, ref: JSON.stringify(meta), blob: r.blob, type: r.blob.type, at: Date.now() } satisfies Queued)).catch(() => {});
  try {
    const res = await upload(r, path);
    await dropQueued(id);
    writeKept({ recsAt: 0 });
    void famRecordings().catch(() => {});
    return res;
  } catch (e) {
    if (isOffline(e)) return false;
    await dropQueued(id); // refused: the person is told why, and still has it on screen to try again
    throw e;
  }
}
let sending = false;
/** The recitations that waited for a connection, now that there is one. */
export async function famSendWaiting() {
  if (sending || navigator.onLine === false) return;
  sending = true;
  try {
    for (const q of await queued()) {
      const m = JSON.parse(q.ref) as QueuedMeta;
      if (m.who !== account()?.id) continue;
      if (m.fam !== famKept()?.family.id) { await dropQueued(q.id); continue; }
      try { await upload({ blob: q.blob, surah: m.surah, from: m.from, to: m.to, secs: m.secs }, m.path); await dropQueued(q.id); writeKept({ recsAt: 0 }); void famRecordings().catch(() => {}); } catch (e) {
        if (isOffline(e)) return;
        // Refused for good after a day (no longer allowed to record, too many today is tried again tomorrow).
        if (Date.now() - q.at > 2 * 864e5) await dropQueued(q.id);
      }
    }
  } finally { sending = false; }
}

/** Files of this account past their 14 days (or of a closed family): deleted from Storage, then confirmed. */
export async function famPurge() {
  try {
    const paths = (await rpc<string[] | null>('fam_recordings_gone')) ?? [];
    if (!paths.length) return;
    const sb = await supabase();
    const { error } = await sb.storage.from(REC_BUCKET).remove(paths);
    if (!error) await rpc('fam_recordings_purged', { p_paths: paths });
  } catch { /* later */ }
}
/** Every family recording of this account (before the account is deleted). */
export async function removeMyFamilyFiles() {
  const sb = await supabase();
  const me = (await sb.auth.getSession()).data.session?.user.id;
  if (!me) return;
  const bucket = sb.storage.from(REC_BUCKET);
  const { data: dirs } = await bucket.list(me, { limit: 100 });
  for (const d of dirs ?? []) {
    for (let round = 0; round < 20; round++) {
      const { data } = await bucket.list(`${me}/${d.name}`, { limit: 1000 });
      if (!data?.length) break;
      const { error } = await bucket.remove(data.map((f) => `${me}/${d.name}/${f.name}`));
      if (error) break;
    }
  }
}

// --- the week note: what the server can't see (surahs memorised now, new this week, Juz 'Amma) ---
function keptList(): number[] {
  try {
    const g = JSON.parse(localStorage.getItem('garden') ?? 'null') as { trees?: Record<string, { full?: number | boolean; hz?: number }> } | null;
    return Object.entries(g?.trees ?? {}).filter(([, t]) => !!t.full || (t.hz ?? -1) >= 0).map(([s]) => +s).filter((s) => s >= 1 && s <= 114);
  } catch { return []; }
}
const keptNow = () => keptList().length;
const weekKey = (d = new Date()) => { const k = dayKey(d); const x = new Date(`${k}T12:00:00`); x.setDate(x.getDate() - ((x.getDay() + 1) % 7)); return dayKey(x); };
let noteTimer = 0;
/** Sends the week note (during the week at most every 2 hours, and on Friday evening). */
export function famWeekNoteSoon(force = false) {
  clearTimeout(noteTimer);
  noteTimer = window.setTimeout(async () => {
    const st = famKept();
    if (!st?.me.share) return;
    const week = weekKey();
    let base: { w: string; list: number[]; at: number } | null = null;
    try { base = JSON.parse(localStorage.getItem('famNoteBase') ?? 'null'); } catch { /* ignore */ }
    const list = keptList();
    if (!base || base.w !== week) base = { w: week, list, at: 0 };
    if (!force && Date.now() - base.at < 2 * 36e5) return;
    const fresh = list.filter((s) => !base!.list.includes(s));
    const body: WeekNote = { kept: list.length, new: fresh.slice(0, 40), juzAmma: list.filter((s) => s >= 78).length };
    try { await rpc('fam_week_note', { p_week: week, p_body: body }); base.at = Date.now(); localStorage.setItem('famNoteBase', JSON.stringify(base)); } catch { /* later */ }
  }, force ? 500 : 20_000);
}

/** This phone's clock and its next Friday Maghrib (worked out here; no location is sent), for the report's time. */
export function famClock() {
  const key = `${utcOff()}|${dayKey(weekEndAt())}`;
  if (localStorage.getItem('famClock') === key) return;
  void rpc('fam_set_clock', { p_off: utcOff(), p_week_end: weekEndAt().toISOString() }).then(() => { try { localStorage.setItem('famClock', key); } catch { /* full */ } }).catch(() => {});
}

/** After sign-in and on return: the family is asked again quietly, old files swept, the week note sent. */
export function watchFamily() {
  if (!familyOn()) return;
  const notes = () => import('./famNotes');
  void notes().then((m) => m.watchFamNotes());
  const quiet = () => { if (!account()) return; void refreshFam().then((st) => {
    if (st) { void famPurge(); void famSendWaiting(); famWeekNoteSoon(); famClock(); void famRecordings(10 * 60_000).catch(() => {}); void famReports().catch(() => {}); }
    void notes().then((m) => m.scheduleReport());
  }).catch(() => {}); };
  onAccount(() => setTimeout(quiet, 4000));
  document.addEventListener('visibilitychange', () => { if (!document.hidden && Date.now() - famKeptAt() > 5 * 60_000) quiet(); });
  addEventListener('online', () => setTimeout(quiet, 1500));
  addEventListener('journey-changed', () => famWeekNoteSoon());
}
