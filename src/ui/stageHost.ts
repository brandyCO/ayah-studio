// The character player's host (shared by the path's people, pathFolk.ts, and the bendy characters, actor.ts
// `bendyActor()`): one player for the whole app, in a worker where a canvas can be handed to one (its parts drawn in a
// second worker, folkBuild.ts), else on the page with its parts drawn there, one at a time in idle moments. The page
// only hands over canvases and says what each character should do and whether it is on screen.
import { key, type Msg, type Out, type Piece, type Req, type Stat } from './folkPlay';
import type { Xp } from './figure';

let post: ((m: Msg, tr?: Transferable[]) => void) | null = null;
let onStat: ((s: Stat) => void) | null = null;
const ins = new Map<number, () => void>();
let ids = 0;
/** A new id for a character on the player. */
export const nextId = () => ++ids;
/** Called once when the character `id`'s first picture is on its canvas. */
export function onIn(id: number, f: () => void) { ins.set(id, f); }
export function forget(id: number) { ins.delete(id); }
/** Whether the player runs in a worker (canvases are handed to it) or on the page. */
export let inWorker = false;
/** Whether a canvas can be handed to a worker here (the bendy characters need it; without it they stay as drawn). */
export const canWorker = () => typeof HTMLCanvasElement !== 'undefined' && 'transferControlToOffscreen' in HTMLCanvasElement.prototype
  && typeof Worker !== 'undefined' && typeof OffscreenCanvas !== 'undefined' && typeof MessageChannel !== 'undefined'
  && !appleWebKit();
// Safari and the iPhone app (and every iPhone browser: all are WebKit) keep the player on the page, the characters as
// drawn: the WebKit we can test (Playwright's, 2026-12-01) crashed or froze in about a third of the loads of a screen
// with several canvases drawn by a worker (Ranks' podium), mostly as the page reloaded, never with them off
// (scripts/webkit-probe.mjs, webkit-check.yml). `localStorage.bendy = on` hands them to the worker anyway (to try it on
// a phone).
let wk: boolean | undefined;
function appleWebKit(): boolean {
  if (wk !== undefined) return wk;
  const ua = typeof navigator === 'undefined' ? '' : navigator.userAgent;
  wk = (/AppleWebKit/.test(ua) && !/Chrome|Chromium|Edg|Android/.test(ua)) || /CriOS|EdgiOS|FxiOS/.test(ua);
  try { if (wk && localStorage.getItem('bendy') === 'on') wk = false; } catch { /* ignore */ }
  return wk;
}

/** The player's frame times since the last call (benches, the smoothness meter); null before anything was shown. */
export function stageStat(): Promise<Stat | null> {
  if (!post) return Promise.resolve(null);
  return new Promise((r) => { onStat = (s) => { onStat = null; r(s); }; post!({ t: 'stat' }); });
}
const told = (o: Out) => {
  if (o.t === 'stat') onStat?.(o.s);
  else { const f = ins.get(o.id); if (f) { ins.delete(o.id); requestAnimationFrame(f); } }
};

export function host(): (m: Msg, tr?: Transferable[]) => void {
  if (post) return post;
  if (canWorker()) {
    try {
      const w = new Worker(new URL('./folkWorker.ts', import.meta.url), { type: 'module' });
      const b = new Worker(new URL('./folkBuild.ts', import.meta.url), { type: 'module' });
      const ch = new MessageChannel();
      w.postMessage({ t: 'port', port: ch.port1 }, [ch.port1]);
      b.postMessage({ port: ch.port2 }, [ch.port2]);
      w.onmessage = (e: MessageEvent<Out>) => told(e.data);
      post = (m, tr = []) => w.postMessage(m, tr);
      inWorker = true;
    } catch { /* below */ }
  }
  if (!post) {
    let handle: ((m: Msg) => void) | null = null;
    const queue: Msg[] = [];
    let chain: Promise<unknown> = Promise.resolve();
    const idle = () => new Promise<void>((r) => ('requestIdleCallback' in window ? requestIdleCallback(() => r(), { timeout: 600 }) : setTimeout(r, 40)));
    const build = (r: Req) => {
      chain = chain.then(async () => {
        const { pieces } = await import('./folkDraw');
        await idle();
        const ps = await pieces(r.code, r.pose as never, (r.face || null) as Xp | null, r.want, r.px).catch(() => ({}) as Record<string, Piece>);
        handle?.({ t: 'pieces', list: [...r.want].map((k) => ({ key: key(r.code, k, r.pose, r.face, r.px), p: ps[k] ? ps[k].p : null })) });
      });
    };
    void import('./folkPlay').then(({ player }) => { handle = player((f) => requestAnimationFrame(f), told, build); queue.splice(0).forEach((m) => handle!(m)); });
    post = (m) => (handle ? handle(m) : queue.push(m));
  }
  const html = document.documentElement;
  // Still while a recitation plays (listening); the path's people stop under a moment; nothing runs while hidden.
  const sync = () => {
    post!({ t: 'quiet', on: html.classList.contains('reciting') });
    post!({ t: 'run', on: !document.hidden && !html.classList.contains('cel-cover') });
    post!({ t: 'vis', on: !document.hidden });
  };
  new MutationObserver(sync).observe(html, { attributes: true, attributeFilter: ['class'] });
  document.addEventListener('visibilitychange', sync);
  sync();
  return post;
}

// What is skipped is never drawn: the page under a moment (juice.ts `cel-off`) or a full-page sheet (coverPage.ts
// `page-off`), a tab screen kept or built ahead unseen (main.ts). An intersection observer is not told when content is
// skipped, so these are said with events (`stage-cover`, `screen-hidden` / `screen-shown`, which do not bubble: heard
// on the way down) and each character's state looked at again, once a frame at most.
const covers = new Set<() => void>();
let coverQ = 0;
const coverRun = () => { if (!coverQ) coverQ = requestAnimationFrame(() => { coverQ = 0; covers.forEach((f) => f()); }); };
/** `f` runs whenever what is skipped may have changed. */
export function onCover(f: () => void) {
  if (!covers.size) {
    addEventListener('stage-cover', coverRun);
    document.addEventListener('screen-hidden', coverRun, true);
    document.addEventListener('screen-shown', coverRun, true);
  }
  covers.add(f);
}
/** Whether `el` is in skipped content. */
export const skipped = (el: Element) => !!el.closest('.cel-off, .page-off, .screen-kept, .screen-warm');

// Benches (dev server only): the player's frame times, and a heavier load to stand in for a slower phone.
if (import.meta.env.DEV && typeof window !== 'undefined') Object.assign(window, { __folk: { stat: stageStat, load: (n: number) => host()({ t: 'load', n }) } });
