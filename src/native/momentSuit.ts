// The everyday person's two moments as phone files (.suit v2), made on the phone for the user's own look, then played by the
// phone with showSuit (./suit). Everything heavy is loaded only when one is made (../ui/costumes/daySuit), and it is made in a
// worker (../ui/costumes/daySuitWorker), so the page does no work for it: the pictures are drawn by our own drawing
// (../ui/costumes/dayDraw) on canvases kept in memory (no graphics chip), and it waits while the app is hidden.
// Where a worker cannot be had (no Worker or OffscreenCanvas, or it failed to start), it is made on the page in steps of
// at most 8 ms. `localStorage.momentWorker = off` makes it on the page anyway.
// Calm first: nothing starts in the first 30 s after the app opens, the 15 s after it comes back, during a sign-in or the
// 30 s after the account changes, or while the person is touching the screen or a moment plays; a sign-in that begins
// halfway pauses it until it is over.
// Crash guard: a worker drawing canvases once took the WebView down on a phone at sign-in. While the worker draws, a mark
// is kept on the phone (IndexedDB, written through to the disk before it starts) and taken off when it ends, is stopped, or
// pauses with the app hidden. A mark found when the app opens again means the app died while the worker drew: that phone
// never uses the worker again, and the file is made on the page in small steps instead.
import type { Fig } from '../ui/dayFigure';
import type { MomentKey, MomentSuitOptions } from '../ui/costumes/daySuit';
import { busyNow, momentNow } from '../quiet';
import { lastSignIn, onAccount, signingIn } from '../cloud/auth';

export type { MomentKey, MomentSuitOptions };

/** The bytes of a `.suit` v2 file of the moment `key` (Day 7: `day7orig`, Lesson complete: `complete4`) acted by `fig` (the
 *  figure code, or its slots). `rtl`: the interface reads right to left. `signal`: stops it (when the look changes, make it
 *  again with a new one). It waits for a calm moment before it starts (above), so start it early; until it is there, play
 *  what plays today. */
export async function momentSuit(key: MomentKey, fig: string | Partial<Fig>, o: MomentSuitOptions = {}): Promise<Uint8Array> {
  o.signal?.throwIfAborted();
  const safe = await workerSafe();
  await calm(o.signal);
  if (safe && canWork()) {
    try { return await inWorker(key, fig, o); } catch (e) { if (o.signal?.aborted || !(e instanceof Started)) throw e; }
  }
  const [{ momentSuit: make }, { hold }] = await Promise.all([import('../ui/costumes/daySuit'), import('../ui/costumes/dayRest')]);
  const wait = () => hold(document.hidden || signingIn() || busyNow() || momentNow());
  document.addEventListener('visibilitychange', wait); addEventListener('signing-in', wait); wait();
  const look = window.setInterval(wait, 250); // made on the page: never while a screen opens or a finger is on the phone
  try { return await make(key, fig, o); } finally { clearInterval(look); document.removeEventListener('visibilitychange', wait); removeEventListener('signing-in', wait); hold(false); }
}

// ── Calm ───────────────────────────────────────────────────────────────────────────────────────────────────────────────
const OPENED = 30_000, BACK = 15_000, ACCOUNT = 30_000;
let shownAt = 0, accountAt = -Infinity, seen = false;
document.addEventListener('visibilitychange', () => { if (!document.hidden) shownAt = performance.now(); });
onAccount(() => { if (seen) accountAt = performance.now(); seen = true; });
const isCalm = () => {
  const now = performance.now();
  return !document.hidden && now > OPENED && now - shownAt > BACK && now - Math.max(accountAt, lastSignIn()) > ACCOUNT && !signingIn() && !busyNow()
    && !momentNow() && !(globalThis as { __momentBusy?: () => boolean }).__momentBusy?.();
};
/** Resolves at the first calm moment (looked at once a second). */
function calm(signal?: AbortSignal): Promise<void> {
  if (isCalm()) return Promise.resolve();
  return new Promise((ok, no) => {
    const t = setInterval(() => { if (isCalm()) { done(); ok(); } }, 1000);
    const stop = () => { done(); no(signal!.reason ?? new DOMException('stopped', 'AbortError')); };
    const done = () => { clearInterval(t); signal?.removeEventListener('abort', stop); };
    signal?.addEventListener('abort', stop, { once: true });
  });
}

// ── Crash guard ──────────────────────────────────────────────────────────────────────────────────────────────────────
let guard: Promise<IDBDatabase | null> | null = null;
/** The guard's store, read once when the app first asks for a moment: null when this phone must not use the worker (a mark
 *  left by an app that died while it drew, now or before, or no store to keep a mark in). */
function guardDb(): Promise<IDBDatabase | null> {
  return (guard ??= new Promise((ok) => {
    let r: IDBOpenDBRequest;
    try { r = indexedDB.open('momentGuard', 1); } catch { ok(null); return; }
    r.onupgradeneeded = () => r.result.createObjectStore('m');
    r.onerror = () => ok(null);
    r.onsuccess = () => {
      const db = r.result;
      try {
        const t = db.transaction('m', 'readonly'), s = t.objectStore('m'), run = s.get('run'), dead = s.get('dead');
        t.oncomplete = () => {
          if (dead.result !== undefined) { ok(null); return; }
          if (run.result === undefined) { ok(db); return; }
          void keep(db, 'dead', Date.now()); died(); ok(null);
        };
        t.onerror = () => ok(null);
      } catch { ok(null); }
    };
  }));
}
const workerSafe = async () => !!(await guardDb());
/** Puts `v` under `k` (none: takes it off). `strict`: resolves only once it is on the disk. False when it could not. */
function keep(db: IDBDatabase, k: string, v?: number, strict = false): Promise<boolean> {
  return new Promise((ok) => {
    try {
      const t = db.transaction('m', 'readwrite', { durability: strict ? 'strict' : 'relaxed' }), s = t.objectStore('m');
      if (v === undefined) s.delete(k); else s.put(v, k);
      t.oncomplete = () => ok(true); t.onerror = t.onabort = () => ok(false);
    } catch { ok(false); }
  });
}
/** Says once that the worker was given up on this phone (Sentry, when crash reports are on). */
function died() {
  void import('../errors').then(({ sentry }) => sentry()).then((s) => s?.captureMessage('moment worker: the app died while it drew; this phone makes the moments on the page', 'warning')).catch(() => {});
}

// ── The worker ───────────────────────────────────────────────────────────────────────────────────────────────────────
/** Thrown when the worker could not start (made on the page then); any other failure is the moment's own. */
class Started extends Error {}
function canWork() {
  try { if (localStorage.getItem('momentWorker') === 'off') return false; } catch { /* */ }
  return typeof Worker !== 'undefined' && typeof OffscreenCanvas !== 'undefined' && typeof DOMMatrix !== 'undefined'
    && !!new OffscreenCanvas(1, 1).getContext('2d');
}
/** One worker for the moments (made one after another; it keeps what it has learnt about the code between them), let go a
 *  minute after its last one, or at once when one is stopped. */
let worker: Worker | null = null, idle = 0, queue: Promise<unknown> = Promise.resolve();
function inWorker(key: MomentKey, fig: string | Partial<Fig>, o: MomentSuitOptions): Promise<Uint8Array> {
  const job = queue.then(() => one(key, fig, o));
  queue = job.catch(() => {});
  return job;
}
async function one(key: MomentKey, fig: string | Partial<Fig>, o: MomentSuitOptions): Promise<Uint8Array> {
  const { progress, signal, ...rest } = o;
  signal?.throwIfAborted();
  const db = await guardDb();
  // The mark first, on the disk: if the app dies while the worker draws, the next start finds it.
  if (!db || !(await keep(db, 'run', Date.now(), true))) throw new Started('no mark');
  if (signal?.aborted) { void keep(db, 'run'); signal.throwIfAborted(); }
  return new Promise((ok, no) => {
    clearTimeout(idle);
    if (!worker) {
      try { worker = new Worker(new URL('../ui/costumes/daySuitWorker.ts', import.meta.url), { type: 'module' }); } catch (e) { void keep(db, 'run'); no(new Started(String(e))); return; }
    }
    const w = worker; let heard = false, held = false, paused = false;
    // Hidden or signing in: the worker pauses, and as it no longer draws, the mark comes off (an app closed from the
    // background is not one that died drawing); it goes back on, on the disk, before the worker goes on.
    const wait = () => {
      const h = document.hidden || signingIn(); if (h === held) { busy(); return; } held = h;
      if (h) { w.postMessage({ hold: true }); paused = true; void keep(db, 'run'); }
      else void keep(db, 'run', Date.now(), true).then((on) => {
        if (held) return;
        if (on) { paused = busyNow() || momentNow(); if (!paused) w.postMessage({ hold: false }); } else { end(true); no(new Started('no mark')); } // no mark, no worker: made on the page
      });
    };
    // A screen opening, a sheet, a moment or a touch in the last 1.5 s: the worker rests too (the mark stays on, it is
    // only waiting), so the page and the phone's one or two cores are the person's (QA run 515, 2026-12-27: the
    // costume stage, tapped while Lesson complete was being made, opened 4.5 s late at 6x).
    const busy = () => {
      const b = !held && (busyNow() || momentNow()); if (held || b === paused) return; paused = b;
      w.postMessage({ hold: b });
    };
    const look = window.setInterval(busy, 250);
    const drop = () => { w.terminate(); if (worker === w) worker = null; };
    const end = (bad: boolean) => {
      signal?.removeEventListener('abort', stop); document.removeEventListener('visibilitychange', wait); removeEventListener('signing-in', wait);
      clearInterval(look); w.onmessage = w.onerror = null; void keep(db, 'run');
      if (bad) drop(); else { if (paused) w.postMessage({ hold: false }); idle = window.setTimeout(drop, 60_000); }
    };
    const stop = () => { end(true); no(signal?.reason ?? new DOMException('stopped', 'AbortError')); };
    signal?.addEventListener('abort', stop, { once: true });
    document.addEventListener('visibilitychange', wait); addEventListener('signing-in', wait);
    w.onmessage = (e: MessageEvent<{ done?: number; bytes?: Uint8Array; err?: string }>) => {
      heard = true; const m = e.data;
      if (m.done !== undefined) progress?.(m.done);
      else if (m.bytes) { end(false); ok(m.bytes); }
      else { end(true); no(new Error(m.err)); }
    };
    // (a worker that never loaded says so here before it has said anything: then it is made on the page)
    w.onerror = (e) => { e.preventDefault(); end(true); no(heard ? new Error(e.message) : new Started(e.message)); };
    w.postMessage({ key, fig, o: rest }); wait();
  });
}
