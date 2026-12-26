// The everyday person's two moments as phone files (.suit v2), made on the phone for the user's own look, then played by the
// phone with showSuit (./suit). Everything heavy is loaded only when one is made (../ui/costumes/daySuit), and it is made in a
// worker (../ui/costumes/daySuitWorker), so the page does no work for it: the pictures are drawn by our own drawing
// (../ui/costumes/dayDraw) on canvases kept in memory (no graphics chip), and it waits while the app is hidden.
// Where a worker cannot be had (no Worker or OffscreenCanvas, or it failed to start), it is made on the page in steps of
// at most 8 ms. `localStorage.momentWorker = off` makes it on the page anyway.
import type { Fig } from '../ui/dayFigure';
import type { MomentKey, MomentSuitOptions } from '../ui/costumes/daySuit';

export type { MomentKey, MomentSuitOptions };

/** The bytes of a `.suit` v2 file of the moment `key` (Day 7: `day7orig`, Lesson complete: `complete4`) acted by `fig` (the
 *  figure code, or its slots). `rtl`: the interface reads right to left. `signal`: stops it (when the look changes, make it
 *  again with a new one). Until it is there, show the moment's last pose as a still, or what plays today. */
export async function momentSuit(key: MomentKey, fig: string | Partial<Fig>, o: MomentSuitOptions = {}): Promise<Uint8Array> {
  o.signal?.throwIfAborted();
  if (canWork()) {
    try { return await inWorker(key, fig, o); } catch (e) { if (o.signal?.aborted || !(e instanceof Started)) throw e; }
  }
  const [{ momentSuit: make }, { hold }] = await Promise.all([import('../ui/costumes/daySuit'), import('../ui/costumes/dayRest')]);
  const hidden = () => hold(document.hidden);
  document.addEventListener('visibilitychange', hidden); hidden();
  try { return await make(key, fig, o); } finally { document.removeEventListener('visibilitychange', hidden); hold(false); }
}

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
const hidden = () => worker?.postMessage({ hold: document.hidden });
function inWorker(key: MomentKey, fig: string | Partial<Fig>, o: MomentSuitOptions): Promise<Uint8Array> {
  const job = queue.then(() => one(key, fig, o));
  queue = job.catch(() => {});
  return job;
}
function one(key: MomentKey, fig: string | Partial<Fig>, o: MomentSuitOptions): Promise<Uint8Array> {
  const { progress, signal, ...rest } = o;
  signal?.throwIfAborted();
  return new Promise((ok, no) => {
    clearTimeout(idle);
    if (!worker) {
      try { worker = new Worker(new URL('../ui/costumes/daySuitWorker.ts', import.meta.url), { type: 'module' }); } catch (e) { no(new Started(String(e))); return; }
      document.addEventListener('visibilitychange', hidden);
    }
    const w = worker; let heard = false;
    const drop = () => { w.terminate(); if (worker === w) { worker = null; document.removeEventListener('visibilitychange', hidden); } };
    const end = (bad: boolean) => { signal?.removeEventListener('abort', stop); w.onmessage = w.onerror = null; if (bad) drop(); else idle = window.setTimeout(drop, 60_000); };
    const stop = () => { end(true); no(signal?.reason ?? new DOMException('stopped', 'AbortError')); };
    signal?.addEventListener('abort', stop, { once: true });
    w.onmessage = (e: MessageEvent<{ done?: number; bytes?: Uint8Array; err?: string }>) => {
      heard = true; const m = e.data;
      if (m.done !== undefined) progress?.(m.done);
      else if (m.bytes) { end(false); ok(m.bytes); }
      else { end(true); no(new Error(m.err)); }
    };
    // (a worker that never loaded says so here before it has said anything: then it is made on the page)
    w.onerror = (e) => { e.preventDefault(); end(true); no(heard ? new Error(e.message) : new Started(e.message)); };
    w.postMessage({ key, fig, o: rest }); hidden();
  });
}
