// Monaya Class (docs/class.md; server: supabase/migrations/20261224400000_class.sql): a teacher's halaqah on their phone, and
// the class a student of 13 and up studies in. Behind a launch switch (`classOn()`).
//
// A lesson works with no internet: every tap (heard, next portion, a new child…) is an `Op` that changes the roster kept on
// this phone at once and waits in a queue; the queue goes to class_apply() a moment later, in order, and the server's roster
// takes the kept one's place. Ids are made here, so an op sent twice counts once. The queue is kept per account until the
// server has it: signing out or closing the app loses nothing.
import { account, onAccount } from '../cloud/auth';
import { supabase } from '../cloud/supabase';
import { Offline, isOffline } from './outbox';
import { applyOp, localKey, thisWeek, type AppNote, type ClassInfo, type ClassKind, type ClassPlanState, type Hearing, type Op, type Person, type Portion, type Roster } from '../data/classPlan';
import { shareableLink } from '../native';
import { surahText } from '../data/quran';

/** The launch switch: on in builds made with VITE_CLASS=1, or on one phone with localStorage `flag:class` = on. */
export function classOn(): boolean {
  if (import.meta.env.VITE_CLASS === '1') return true;
  try { return localStorage.getItem('flag:class') === 'on'; } catch { return false; }
}

export type AgeBand = '13-15' | '16-17' | '18+';
export interface StudyRec { id: number; s: number; a: number; b: number; secs: number; at: string; path: string }
export interface Study {
  class: string; name: string; teacher: string; who: string; me: string; share: boolean; record: boolean;
  portions: Portion[]; heard: (Hearing & { seen: boolean })[]; cheers: { id: string; line: number; at: string; seen: boolean }[]; recordings: StudyRec[];
}
export interface ClassState { teach: ClassInfo[]; plan: ClassPlanState | null; study: Study | null; /** The server's clock, ms (not kept). */ now?: number }

/** The fixed lines (the server keeps an index, never free text): `cl.g0`… after Good, `cl.a0`… after Again, `cl.ch0`… cheers. */
export const GOOD_LINES = 5, AGAIN_LINES = 8, CHEER_LINES = 6;

// ---------------------------------------------------------------- the server

export class ClassError extends Error {}
async function rpc<T>(fn: string, args: Record<string, unknown> = {}): Promise<T> {
  if (!account()) throw new ClassError('Sign in first');
  if (navigator.onLine === false) throw new Offline('offline');
  const sb = await supabase();
  const { data, error, status } = await sb.rpc(fn, args);
  if (error) throw status === 0 || status >= 500 ? new Offline(error.message) : new ClassError(error.message);
  return data as T;
}
const ERRORS: [RegExp, string][] = [
  [/three classes/i, 'three'], [/bad name/i, 'name'], [/no such class|not in a class/i, 'gone'], [/recordings are off/i, 'rec'], [/sign in first/i, 'signIn'], [/another account/i, 'other'],
];
/** The string key (`cl.e.*`) for a failure, in words the user can act on. */
export function classErrorKey(e: unknown): string {
  if (isOffline(e)) return 'cl.e.net';
  const m = (e as Error)?.message ?? '';
  for (const [re, k] of ERRORS) if (re.test(m)) return `cl.e.${k}`;
  return 'cl.e.other';
}

// ---------------------------------------------------------------- kept on this phone, per account

interface Kept { at: number; st: ClassState | null; rosters: Record<string, Roster>; cur?: string }
type Queue = Record<string, Op[]>;
const id = () => account()?.id ?? '';
function read<T>(key: string, fallback: T): T { try { return (JSON.parse(localStorage.getItem(key) ?? 'null') as T | null) ?? fallback; } catch { return fallback; } }
function write(key: string, v: unknown): boolean { try { localStorage.setItem(key, JSON.stringify(v)); return true; } catch { return false; } }

let mem: { who: string; k: Kept; q: Queue } | null = null;
const shown = new Map<string, Roster>(); // each class's roster with the waiting ops on it
function store() {
  const who = id();
  if (!mem || mem.who !== who) {
    mem = { who, k: who ? read<Kept>(`clsKept:${who}`, { at: 0, st: null, rosters: {} }) : { at: 0, st: null, rosters: {} }, q: who ? read<Queue>(`clsQ:${who}`, {}) : {} };
    shown.clear();
  }
  return mem;
}
let toldDay = '';
/** Kept, and the screens told; `same`: the server said what this phone already had, so nothing is drawn again (unless the
 *  day turned since: "today" is another one). */
function changed(what: { kept?: boolean; queue?: boolean; same?: boolean }) {
  const m = store();
  if (!m.who) return;
  if (what.queue && !write(`clsQ:${m.who}`, m.q)) dispatchEvent(new Event('class-full'));
  if (what.kept) write(`clsKept:${m.who}`, m.k);
  shown.clear();
  const day = localKey(Date.now());
  if (what.same && day === toldDay) return;
  toldDay = day;
  dispatchEvent(new Event('class-changed'));
}

/** The classes someone teaches and the one they study in, as this phone last saw them (undefined: never asked). */
export const classKept = (): ClassState | null | undefined => { const m = store(); return m.k.at ? m.k.st : undefined; };
export const classKeptAt = () => store().k.at;
export const openClasses = () => (classKept()?.teach ?? []).filter((c) => !c.closed_at);
/** The class shown on the teacher's screens (the last one opened). */
export function curClass(): ClassInfo | null { const l = openClasses(), c = store().k.cur; return l.find((x) => x.id === c) ?? l[0] ?? null; }
export function setCurClass(cid: string) { store().k.cur = cid; changed({ kept: true }); }
/** A class's roster as the screens show it: the server's last answer with this phone's waiting taps on it. */
export function roster(cid: string): Roster | null {
  const m = store(), base = m.k.rosters[cid];
  if (!base) return null;
  let r = shown.get(cid);
  if (!r) { r = (m.q[cid] ?? []).reduce((x, op) => applyOp(x, op), thisWeek(base)); shown.set(cid, r); }
  return r;
}
export const person = (cid: string, who: string): Person | null => roster(cid)?.people.find((p) => p.who === who) ?? null;
/** Taps that have not reached the server yet. */
export const waiting = (cid?: string) => { const q = store().q; return cid ? (q[cid]?.length ?? 0) : Object.values(q).reduce((n, l) => n + l.length, 0); };

let asked = 0;
/** The server's clock when it last said how this account's class stands (0: not since the app started). */
export const classAsked = () => asked;
function take(state: ClassState | null) {
  const { now, ...rest } = state ?? {}, st = state && (rest as ClassState);
  if (now) { asked = now; dispatchEvent(new Event('class-asked')); }
  const m = store(), sig = () => JSON.stringify([m.k.st, Object.keys(m.k.rosters)]), was = m.k.at ? sig() : '';
  m.k.st = st?.study ? { ...st, study: withOut(st.study) } : st; m.k.at = Date.now();
  // A class closed for good takes its roster along; one still in the list keeps it.
  for (const c of Object.keys(m.k.rosters)) if (!st?.teach.some((x) => x.id === c)) { delete m.k.rosters[c]; }
  changed({ kept: true, same: sig() === was });
  return st;
}
function takeRoster(r: Roster) {
  const m = store(), sig = () => JSON.stringify([m.k.st, { ...m.k.rosters[r.class.id], at: '' }]), was = m.k.rosters[r.class.id] ? sig() : '';
  m.k.rosters[r.class.id] = r;
  if (m.k.st) m.k.st = { ...m.k.st, plan: r.plan, teach: m.k.st.teach.map((c) => (c.id === r.class.id ? r.class : c)) };
  changed({ kept: true, same: sig() === was });
  return r;
}

let asking: Promise<ClassState | null> | null = null;
/** Asks for the classes; what a student's phone still has to say goes first, so the answer has it. */
export function refreshClass(): Promise<ClassState | null> {
  const who = id();
  asking ??= (read(`clsOut:${who}`, null) ? sendStudy() : Promise.resolve()).then(() => rpc<ClassState | null>('class_state')).then((st) => (id() === who ? take(st) : st)).finally(() => { asking = null; });
  return asking;
}
const rostering = new Map<string, Promise<Roster>>();
/** Asks for a class's roster; the waiting taps go first, so the answer has them. */
export function refreshRoster(cid: string): Promise<Roster> {
  let p = rostering.get(cid);
  if (!p) {
    const who = id();
    p = flush().then(() => rpc<Roster>('class_roster', { p_class: cid })).then((r) => (id() === who ? takeRoster(r) : r)).finally(() => rostering.delete(cid));
    rostering.set(cid, p);
  }
  return p;
}

// ---------------------------------------------------------------- the lesson: ops, at once here, then to the server

const LET = 'abcdefghijklmnopqrstuvwxyz0123456789';
const rand = (n: number) => { let s = ''; while (s.length < n) for (const b of crypto.getRandomValues(new Uint8Array(24))) { if (b < 252 && s.length < n) s += LET[b % 36]; } return s; };
export const newId = () => rand(12);
export const newKept = () => `k${rand(10)}`;

let flight = '', sent = 0, timer = 0, tries = 0;
/** Taps at a lesson: on the screen now, to the server in a moment. */
export function act(cid: string, ...ops: Op[]) {
  const m = store();
  m.q[cid] = [...(m.q[cid] ?? []), ...ops];
  changed({ queue: true });
  soon(900);
}
/** Undoes a hearing (and the next portion set right after it): taken out of the queue when it has not gone yet. */
export function undoHeard(cid: string, heardId: string, portionId?: string) {
  const m = store(), q = m.q[cid] ?? [], from = flight === cid ? sent : 0;
  const gone = (t: Op['t'], x: string) => { const i = q.findIndex((o, n) => n >= from && o.t === t && (o as { id?: string }).id === x); if (i >= 0) q.splice(i, 1); return i >= 0; };
  if (portionId && !gone('portion', portionId)) q.push({ t: 'unportion', id: portionId });
  if (!gone('heard', heardId)) q.push({ t: 'unheard', id: heardId });
  m.q[cid] = q;
  changed({ queue: true });
  soon(900);
}
function soon(ms: number) { clearTimeout(timer); timer = window.setTimeout(() => void flush(), ms); }

let flushing: Promise<void> | null = null;
/** Sends what waits, class by class, in order. A refused tap is announced (`class-refused`) and leaves the queue. */
export function flush(): Promise<void> {
  flushing ??= (async () => {
    const who = id();
    for (const cid of Object.keys(store().q)) {
      for (;;) {
        const m = store();
        if (!who || m.who !== who) return;
        const q = m.q[cid] ?? [];
        if (!q.length) { if (cid in m.q) { delete m.q[cid]; changed({ queue: true }); } break; }
        const batch = q.slice(0, 100);
        flight = cid; sent = batch.length;
        try {
          const res = await rpc<{ refused: { i: number; why: string }[]; roster: Roster }>('class_apply', { p_class: cid, p_ops: batch });
          if (store().who !== who) return;
          m.q[cid] = (m.q[cid] ?? []).slice(batch.length);
          flight = ''; sent = 0; tries = 0;
          m.k.rosters[cid] = res.roster;
          changed({ queue: true, kept: true });
          if (res.refused.length) dispatchEvent(new CustomEvent('class-refused', { detail: { cid, list: res.refused.map((x) => ({ why: x.why, op: batch[x.i] })) } }));
        } catch (e) {
          flight = ''; sent = 0;
          if (e instanceof ClassError && /no such class/i.test(e.message)) { delete m.q[cid]; delete m.k.rosters[cid]; changed({ queue: true, kept: true }); break; }
          soon(Math.min(5 * 60_000, 15_000 * 2 ** Math.min(5, tries++)));
          return;
        }
      }
    }
  })().finally(() => { flushing = null; });
  return flushing;
}

// ---------------------------------------------------------------- the teacher: the class itself (needs internet)

export async function classCreate(name: string, by: string): Promise<ClassInfo | null> {
  const before = new Set(openClasses().map((c) => c.id));
  const st = take(await rpc<ClassState>('class_create', { p_name: name.trim().slice(0, 40), p_by: by.trim().slice(0, 40), p_adult: true }));
  const c = st?.teach.find((x) => !x.closed_at && !before.has(x.id)) ?? null;
  if (c) {
    // the empty roster is known: children can be added before the first answer, with no internet too
    const m = store();
    m.k.cur = c.id;
    m.k.rosters[c.id] ??= { class: c, plan: st!.plan!, at: new Date().toISOString(), gone: [], people: [] };
    changed({ kept: true });
  }
  return c;
}
/** The state the billing function answers a purchase with (cloud/billing.ts buyClass). */
export const planBought = (st: unknown) => { if (st && typeof st === 'object' && 'teach' in st) take(st as ClassState); };
export const classInvite = (cid: string, fresh = false) => rpc<ClassState>('class_invite', { p_class: cid, p_new: fresh }).then(take);
export const classRename = (cid: string, name: string, by: string) => rpc<ClassState>('class_rename', { p_class: cid, p_name: name.trim().slice(0, 40), p_by: by.trim().slice(0, 40) }).then(take);
export const classClose = (cid: string) => flush().then(() => rpc<ClassState>('class_close', { p_class: cid })).then(take);
export const classReopen = (cid: string) => rpc<ClassState>('class_reopen', { p_class: cid }).then((st) => { take(st); store().k.cur = cid; return st; });
export const classHistory = (cid: string, who: string, before?: string) => rpc<Hearing[] | null>('class_history', { p_class: cid, p_who: who, p_before: before ?? null }).then((l) => l ?? []);
export const classLink = (cid: string, keptWho: string, who: string) => flush().then(() => rpc<Roster>('class_link', { p_class: cid, p_kept: keptWho, p_who: who })).then(takeRoster);
export const classLinkUrl = (c: ClassInfo) => shareableLink(`#/cj/${c.token}`);

// ---------------------------------------------------------------- the student (13 and up)

export interface ClassPreview { name: string; teacher: string; mine: boolean; full: boolean; error?: 'code' | 'tries' }
export const classPreview = (p: string) => rpc<ClassPreview>('class_preview', { p });
/** Joins; a refusal comes back as the reason. */
export async function classJoin(p: string, name: string, age: AgeBand, eu: boolean, share: boolean): Promise<string | null> {
  const r = await rpc<{ state?: ClassState; error?: string }>('class_join', { p, p_name: name.trim().slice(0, 24), p_age: age, p_eu: eu, p_share: share });
  if (r.error) return r.error;
  take(r.state ?? null);
  studySoon();
  return null;
}
export const classLeave = () => rpc<ClassState>('class_leave').then(take);
export const classReport = (reason: 'name' | 'person' | 'other') => rpc('class_report', { p_reason: reason });
// The recordings' own calls (clsRec.ts sends, plays and clears them).
export const recAdd = (path: string, r: { s: number; a: number; b: number; secs: number; por: string | null }) =>
  rpc<ClassState>('class_recording_add', { p_path: path, p_surah: r.s, p_from: r.a, p_to: r.b, p_secs: Math.min(1800, Math.max(1, Math.round(r.secs))), p_portion: r.por }).then(take);
export const recDrop = (rid: number) => rpc<ClassState>('class_recording_drop', { p_id: rid }).then(take);
export const recsGone = () => rpc<string[] | null>('class_recordings_gone').then((l) => l ?? []);
export const recsPurged = (paths: string[]) => rpc<number>('class_recordings_purged', { p_paths: paths });
/** Every recording this phone may hear now: one's own and one's students'. */
export const recIds = (): number[] => { const m = store(); return [...(m.k.st?.study?.recordings ?? []).map((r) => r.id), ...Object.values(m.k.rosters).flatMap((r) => r.people.flatMap((p) => p.recs.map((x) => x.id)))]; };

/** What the student's phone tells the class, kept until it has gone: ayat learned, "I'm ready", what was seen. */
interface Out { prog?: Record<string, { n: number; ready?: boolean }>; seen?: string[]; share?: boolean }
function patchStudy(f: (s: Study) => Study) {
  const m = store();
  if (m.k.st?.study) { m.k.st = { ...m.k.st, study: f(m.k.st.study) }; changed({ kept: true }); }
}
/** What has not gone out yet stays on top of an answer that was asked for before it. */
function withOut(s: Study): Study {
  const out = read<Out>(`clsOut:${id()}`, {}), saw = <T extends { id: string; seen: boolean }>(l: T[]) => l.map((x) => (out.seen?.includes(x.id) ? { ...x, seen: true } : x));
  return { ...s, share: out.share ?? s.share, record: s.record && (out.share ?? true), heard: saw(s.heard), cheers: saw(s.cheers),
    portions: s.portions.map((x) => { const o = out.prog?.[x.id]; return o ? { ...x, prog: Math.max(x.prog, Math.min(o.n, x.b - x.a + 1)), ready: o.ready ?? x.ready } : x; }) };
}
function tell(p: Out) {
  const key = `clsOut:${id()}`, was = read<Out>(key, {}), prog = { ...was.prog };
  for (const [k, v] of Object.entries(p.prog ?? {})) prog[k] = { n: Math.max(v.n, prog[k]?.n ?? 0), ready: v.ready ?? prog[k]?.ready };
  write(key, { ...was, ...p, prog, seen: [...new Set([...(was.seen ?? []), ...(p.seen ?? [])])] });
  studySoon();
}
/** Ayat of a portion learned in the app: from the surah's own path (ayah 1 on) and from lessons on exactly these ayat. */
export function noteLearned(s: number, a: number, b: number) {
  const st = classKept()?.study;
  for (const p of st?.portions ?? []) {
    if (p.s !== s || a > p.a + p.prog || b < p.a + p.prog) continue;
    const n = Math.min(b, p.b) - p.a + 1;
    if (n <= p.prog) continue;
    patchStudy((x) => ({ ...x, portions: x.portions.map((y) => (y.id === p.id ? { ...y, prog: n } : y)) }));
    tell({ prog: { [p.id]: { n } } });
  }
}
/** Opens the lesson for a portion: the next few ayat not learned yet, or all of it from memory once it is learned (and
 *  for a review). The lesson's back and its end lead to the class again. */
export async function startPortion(p: Portion) {
  let from = p.a, to = p.b, recite = true;
  if (p.kind === 'new' && p.prog < p.b - p.a + 1) {
    recite = false;
    from = to = p.a + p.prog;
    const w = (await surahText(p.s)).map((x) => x.split(' ').length - 1);
    for (let n = w[from - 1]; to < p.b && to - from < 4 && n + w[to] <= 40; to++) n += w[to];
  }
  try { sessionStorage.setItem('lessonHome', '#/class/study'); } catch { /* private window */ }
  location.hash = `#/learn/${p.s}/${recite ? 'r' : 'm'}${from}-${to}`;
}
export function sayReady(p: Portion, ready: boolean) {
  patchStudy((x) => ({ ...x, portions: x.portions.map((y) => (y.id === p.id ? { ...y, ready } : y)) }));
  tell({ prog: { [p.id]: { n: p.prog, ready } } });
}
export function studySeen(ids: string[]) {
  if (!ids.length) return;
  patchStudy((x) => ({ ...x, heard: x.heard.map((y) => (ids.includes(y.id) ? { ...y, seen: true } : y)), cheers: x.cheers.map((y) => (ids.includes(y.id) ? { ...y, seen: true } : y)) }));
  tell({ seen: ids });
}
export function studyShare(share: boolean) { patchStudy((x) => ({ ...x, share, record: x.record && share })); tell({ share }); }

/** The surahs memorised in the app (Hifz badges), for the teacher's page of this student. */
function appNote(): AppNote {
  const g = read<{ trees?: Record<string, { full?: number | boolean; hz?: number }> }>('garden', {});
  return { kept: Object.entries(g.trees ?? {}).filter(([, t]) => !!t.full || (t.hz ?? -1) >= 0).map(([s]) => +s).filter((s) => s >= 1 && s <= 114).slice(0, 114) };
}
let studyTimer = 0;
function studySoon(ms = 1500) { clearTimeout(studyTimer); studyTimer = window.setTimeout(() => void sendStudy(), ms); }
async function sendStudy() {
  const who = id(), key = `clsOut:${who}`, st = classKept()?.study;
  if (!who || !st) return;
  const out = read<Out>(key, {}), note = JSON.stringify(appNote()), noted = st.share && read<string>(`clsNote:${who}`, '') !== `${st.class}${note}`;
  if (!out.prog && !out.seen?.length && out.share === undefined && !noted) return;
  const p = { ...(out.share !== undefined ? { share: out.share } : {}), ...(noted ? { note: JSON.parse(note) } : {}), seen: out.seen ?? [],
    prog: Object.entries(out.prog ?? {}).slice(-4).map(([k, v]) => ({ id: k, n: v.n, ready: v.ready ?? null })) };
  try {
    const now = await rpc<ClassState>('class_study', { p });
    if (id() !== who) return;
    if (JSON.stringify(read<Out>(key, {})) === JSON.stringify(out)) { try { localStorage.removeItem(key); } catch { /* storage blocked */ } take(now); } else studySoon();
    if (noted) write(`clsNote:${who}`, `${st.class}${note}`);
  } catch (e) { if (isOffline(e)) studySoon(60_000); else try { localStorage.removeItem(key); } catch { /* storage blocked */ } }
}

// ---------------------------------------------------------------- how long an ayah is (words), for amounts

let text: string[][] | null = null;
/** True when they came with this call: what was drawn without them is drawn again. */
export async function loadLens(): Promise<boolean> { if (text) return false; text = await Promise.all(Array.from({ length: 114 }, (_, i) => surahText(i + 1))); return true; }
const lens = new Map<number, number>();
export function wordsOf(s: number, a: number): number {
  const k = s * 1000 + a;
  let n = lens.get(k);
  if (n === undefined) { const x = text?.[s - 1]?.[a - 1]; n = x ? x.split(' ').length - 1 : 12; if (x) lens.set(k, n); }
  return n;
}

// ---------------------------------------------------------------- watching

export type { ClassInfo, ClassKind, ClassPlanState, Hearing, Op, Person, Portion, Roster };
/** Whether this account has anything to do with a class (or was never asked). */
const mine = () => { const st = classKept(); return st === undefined || !!st?.teach.length || !!st?.study; };
/** After sign-in, on return and when the connection is back: what waits goes, and the class is asked again quietly. */
export function watchClass() {
  if (!classOn()) return;
  const quiet = () => {
    if (!account()) return;
    if (waiting()) void flush();
    if (!mine()) return;
    void refreshClass().then((st) => { if (st?.study) studySoon(); for (const c of openClasses()) void refreshRoster(c.id).catch(() => {}); }).catch(() => {});
  };
  onAccount((a) => {
    mem = null; shown.clear(); dispatchEvent(new Event('class-changed')); setTimeout(quiet, 4500);
    // Signed in from a class's page (the web leaves the page for it): back to where it was asked.
    if (a) try { const h = sessionStorage.getItem('classAfter'); if (h) { sessionStorage.removeItem('classAfter'); if (location.hash !== h) location.hash = h; } } catch { /* private window */ }
  });
  addEventListener('online', () => { if (waiting()) soon(800); studySoon(); });
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) { if (waiting()) void flush(); return; }
    if (waiting()) soon(600);
    if (Date.now() - classKeptAt() > 5 * 60_000) quiet();
  });
  addEventListener('ayat-by-heart', (e) => { const d = (e as CustomEvent<{ s: number; a: number; b: number }>).detail; if (d) noteLearned(d.s, d.a, d.b); studySoon(4000); });
}
