// A class's recordings (docs/class.md; 13 and up): what a student recites and chooses to send goes to their teacher only,
// and is deleted after 14 days. Kept on the phone before the first try and sent by itself once there is internet; played
// once, it plays again at once, offline too, until it is deleted.
import { account } from '../cloud/auth';
import { supabase } from '../cloud/supabase';
import { tx } from '../data/db';
import { quietPlayer } from '../ui/playerHub';
import { ClassError, classKept, recAdd, recDrop, recIds, recsGone, recsPurged } from './cls';
import { Offline, isOffline } from './outbox';

const BUCKET = 'class-recordings';
export const REC_MAX_SECS = 15 * 60, REC_BITS = 24_000, REC_MAX_BYTES = 4_000_000;

// ---------------------------------------------------------------- sending

export interface ToSend { blob: Blob; s: number; a: number; b: number; secs: number; por: string | null }
interface Row { id: string; ref: string; blob: Blob; type: string; at: number }
interface Meta { who: string; cls: string; path: string; s: number; a: number; b: number; secs: number; por: string | null }
/** A recording waiting for a connection, as the student's list shows it. */
export interface Waiting extends Omit<Meta, 'who' | 'cls' | 'path'> { id: string; blob: Blob; at: number }

const rows = async (): Promise<{ q: Row; m: Meta }[]> => {
  try { return ((await tx<Row[]>('recordings', 'readonly', (st) => st.getAll() as IDBRequest<Row[]>)) ?? []).filter((q) => q.id.startsWith('clsq:')).map((q) => ({ q, m: JSON.parse(q.ref) as Meta })); } catch { return []; }
};
const forget = (id: string) => tx('recordings', 'readwrite', (st) => st.delete(id) as IDBRequest<undefined>).catch(() => {});
let wait: Waiting[] = [];
let readFor: string | null = null;
export const recsWaiting = () => wait;
/** Whether what waits has been read for the account that is in now (the app just started: not yet). */
export const waitingRead = () => !!account() && readFor === account()!.id;
/** Reads what waits for this account's class (recordings made for a class that was left go). */
export async function loadWaiting() {
  const me = account()?.id, cls = classKept()?.study?.class, out: Waiting[] = [];
  for (const { q, m } of await rows()) {
    if (m.who !== me) continue;
    if (classKept() !== undefined && m.cls !== cls) { await forget(q.id); continue; }
    out.push({ id: q.id, blob: q.blob, at: q.at, s: m.s, a: m.a, b: m.b, secs: m.secs, por: m.por });
  }
  readFor = me ?? null;
  if (JSON.stringify(out.map((x) => x.id)) !== JSON.stringify(wait.map((x) => x.id))) { wait = out; dispatchEvent(new Event('class-changed')); }
}
export async function dropWaiting(id: string) { await forget(id); await loadWaiting(); }

async function upload(m: Meta, blob: Blob) {
  if (navigator.onLine === false) throw new Offline('offline');
  const sb = await supabase(), had = new Set(recIds());
  const { error } = await sb.storage.from(BUCKET).upload(m.path, blob, { contentType: /^audio\/(ogg|webm|mp4)/.exec(blob.type)?.[0] ?? 'application/octet-stream' });
  // There already: an earlier try sent the file and lost the connection before the class heard of it.
  if (error && !/exist|duplicate/i.test(error.message)) throw /fetch|network|timeout|load failed/i.test(error.message) ? new Offline(error.message) : new ClassError(error.message);
  const st = await recAdd(m.path, m), mine = st?.study?.recordings.find((r) => !had.has(r.id) && r.path === m.path);
  if (mine) void keep(mine.id, blob);
}
/** Sends a recording: true when the teacher has it, false when it waits for a connection. Throws when it was refused. */
export async function sendRec(r: ToSend): Promise<boolean> {
  const st = classKept()?.study, me = account()?.id;
  if (!st || !me) throw new ClassError('not in a class');
  const ext = /ogg/.test(r.blob.type) ? 'ogg' : /mp4|aac|m4a/.test(r.blob.type) ? 'm4a' : 'webm', name = crypto.randomUUID().replace(/-/g, '');
  const m: Meta = { who: me, cls: st.class, path: `${me}/${st.class}/${name}.${ext}`, s: r.s, a: r.a, b: r.b, secs: r.secs, por: r.por }, id = `clsq:${name}`;
  await tx('recordings', 'readwrite', (s) => s.put({ id, ref: JSON.stringify(m), blob: r.blob, type: r.blob.type, at: Date.now() } satisfies Row)).catch(() => {});
  try { await upload(m, r.blob); await forget(id); return true; } catch (e) {
    if (isOffline(e)) { await loadWaiting(); return false; }
    await forget(id); // refused: said on the page, where the recording still is
    throw e;
  }
}
let sending = false;
/** Refused ones rest an hour before the next try. */
const rest = new Map<string, number>();
/** What waited for a connection goes, now that there is one. */
export async function sendWaiting() {
  if (sending || !classKept()?.study) return;
  if (navigator.onLine === false) { await loadWaiting(); return; } // started without internet: the pages still say what waits
  sending = true;
  try {
    await loadWaiting();
    for (const { q, m } of await rows()) {
      if (m.who !== account()?.id || m.cls !== classKept()?.study?.class || (rest.get(q.id) ?? 0) > Date.now()) continue;
      try { await upload(m, q.blob); await forget(q.id); } catch (e) {
        if (isOffline(e)) break;
        // Too many in a day is tried again tomorrow; refused for two days (sharing turned off, taken off the class) it goes.
        rest.set(q.id, Date.now() + 3600_000);
        if (Date.now() - q.at > 2 * 864e5) await forget(q.id);
      }
    }
    await loadWaiting();
  } finally { sending = false; }
}

// ---------------------------------------------------------------- the sound on this phone

const CACHE = 'class-rec', keyOf = (id: number) => `${location.origin}/__class/${id}`;
const keep = async (id: number, b: Blob) => { try { await (await caches.open(CACHE)).put(keyOf(id), new Response(b, { headers: { 'content-type': b.type || 'audio/webm' } })); } catch { /* full or blocked */ } };
/** The phone's copies of recordings that are deleted, past their days or another account's go. */
async function dropCopies() {
  try {
    if (!('caches' in globalThis) || !(await caches.has(CACHE))) return;
    const ok = new Set(account() ? recIds().map(keyOf) : []);
    if (!ok.size) { await caches.delete(CACHE); return; }
    const c = await caches.open(CACHE);
    for (const r of await c.keys()) if (!ok.has(r.url)) await c.delete(r);
  } catch { /* blocked */ }
}
export async function recAudio(r: { id: number; path: string }): Promise<Blob> {
  try { const hit = await (await caches.open(CACHE)).match(keyOf(r.id)); if (hit) return await hit.blob(); } catch { /* blocked */ }
  if (navigator.onLine === false) throw new Offline('offline');
  const sb = await supabase(), { data, error } = await sb.storage.from(BUCKET).createSignedUrl(r.path, 600);
  if (!data?.signedUrl) throw /fetch|network|timeout|load failed/i.test(error?.message ?? '') ? new Offline('offline') : new ClassError('no such recording');
  const res = await fetch(data.signedUrl).catch(() => { throw new Offline('offline'); });
  if (!res.ok) throw new ClassError('no such recording');
  const b = await res.blob();
  void keep(r.id, b);
  return b;
}
export const deleteRec = async (r: { id: number; path: string }) => {
  if (now.id === r.id) stopPlay();
  await recDrop(r.id);
  void clearGone();
};
let had = '', cleared = 0;
/** After every change of the class: copies of what is gone leave the phone; what waits is sent; once in a while the files
 *  whose time is over are deleted. */
export function tidyRecs(all = false) {
  const ids = `${account()?.id}:${recIds().join()}`;
  if (ids !== had) { had = ids; void dropCopies(); }
  void sendWaiting();
  if (all || Date.now() - cleared > 6 * 3600_000) { cleared = Date.now(); void clearGone(); }
}
/** Files past their 14 days, deleted by the student or of a class that was left: removed, then said so. */
export async function clearGone() {
  try {
    if (!account() || navigator.onLine === false) return;
    const paths = await recsGone();
    if (!paths.length) return;
    const sb = await supabase(), { error } = await sb.storage.from(BUCKET).remove(paths);
    if (!error) await recsPurged(paths);
  } catch { /* next time */ }
}

// ---------------------------------------------------------------- playing, one at a time

type At = { id: number; st: 'off' | 'load' | 'play' | 'pause'; /** how far, 0–1 */ k: number };
let now: At = { id: 0, st: 'off', k: 0 }, au: HTMLAudioElement | null = null, url = '', len = 0;
const say = () => dispatchEvent(new Event('class-play'));
const far = (a: HTMLAudioElement) => Math.min(1, a.currentTime / (Number.isFinite(a.duration) && a.duration > 0 ? a.duration : len || 1));
export const playing = (id: number): At | null => (now.st !== 'off' && now.id === id ? now : null);
export function stopPlay() {
  au?.pause(); au = null;
  if (url) URL.revokeObjectURL(url);
  url = '';
  if (now.st !== 'off') { now = { id: 0, st: 'off', k: 0 }; say(); }
}
/** Plays it, or pauses and goes on when it is the one playing. `secs`: its length (a recorded WebM says none of its own). */
export async function playRec(id: number, secs: number, get: () => Promise<Blob>, failed: (e: unknown) => void) {
  if (now.id === id && au && now.st !== 'load') { if (au.paused) { now.st = 'play'; void au.play().catch(() => {}); } else { now.st = 'pause'; au.pause(); } say(); return; }
  if (now.id === id && now.st === 'load') { stopPlay(); return; }
  stopPlay();
  quietPlayer();
  const my: At = now = { id, st: 'load', k: 0 };
  len = secs;
  say();
  try {
    const b = await get();
    if (now !== my) return;
    url = URL.createObjectURL(b);
    const a = au = new Audio(url);
    a.ontimeupdate = () => { if (now !== my) return; const k = far(a); if (Math.abs(k - my.k) > 0.02) { my.k = k; say(); } };
    a.onended = () => { if (now === my) stopPlay(); };
    a.onerror = () => { if (now === my) { stopPlay(); failed(new ClassError('cannot play')); } };
    await a.play();
    if (now === my) { my.st = 'play'; say(); }
  } catch (e) { if (now === my) { stopPlay(); failed(e); } }
}
/** Hears the last seconds again. */
export function backRec(id: number, by = 5) {
  if (now.id !== id || !au) return;
  au.currentTime = Math.max(0, au.currentTime - by);
  now.k = far(au);
  if (au.paused) { now.st = 'play'; void au.play().catch(() => {}); }
  say();
}

/** Every file of this account (before the account is deleted: files are not in the database). */
export async function removeMyClassFiles() {
  const sb = await supabase(), me = (await sb.auth.getSession()).data.session?.user.id;
  if (!me) return;
  const files = sb.storage.from(BUCKET), { data: dirs } = await files.list(me, { limit: 100 });
  for (const d of dirs ?? []) for (let i = 0; i < 20; i++) {
    const { data } = await files.list(`${me}/${d.name}`, { limit: 1000 });
    if (!data?.length || (await files.remove(data.map((f) => `${me}/${d.name}/${f.name}`))).error) break;
  }
}
