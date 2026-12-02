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
/** Whether the player runs in a worker here (a canvas can be handed to one). Elsewhere it plays on the page. */
export const canWorker = () => typeof HTMLCanvasElement !== 'undefined' && 'transferControlToOffscreen' in HTMLCanvasElement.prototype
  && typeof Worker !== 'undefined' && typeof OffscreenCanvas !== 'undefined' && typeof MessageChannel !== 'undefined'
  && where() !== 'page';
// Safari and the iPhone app (and every iPhone browser: all are WebKit) play on the page: the WebKit we can test
// (Playwright's, 2026-12-01) crashed or froze in about a third of the loads of a screen with several canvases drawn by
// a worker (Ranks' podium), mostly as the page reloaded, never with them on the page (scripts/webkit-probe.mjs,
// webkit-check.yml). Android too (2026-12-02): the only WebView renderer crashes in Sentry came with the worker's
// canvases, on Marwan's Tecno as Google sign-in sent the app to the background and back (the same page-lifecycle moment
// that broke WebKit), so phones play them on the page until the native player takes them over.
// `localStorage.bendy`: `worker` hands them to the worker anyway (to try it on a phone), `page` keeps them on the page
// anywhere (benches).
let at: 'worker' | 'page' | '' | undefined;
function where(): 'worker' | 'page' | '' {
  if (at !== undefined) return at;
  const ua = typeof navigator === 'undefined' ? '' : navigator.userAgent;
  const wk = (/AppleWebKit/.test(ua) && !/Chrome|Chromium|Edg|Android/.test(ua)) || /CriOS|EdgiOS|FxiOS|Android/.test(ua);
  let set = '';
  try { set = localStorage.getItem('bendy') ?? ''; } catch { /* ignore */ }
  at = set === 'worker' ? 'worker' : set === 'page' || wk ? 'page' : '';
  return at;
}

// On the page (Safari, the iPhone app, Android) the player's frames are the page's own work, so it draws fewer pixels: at most 2
// per CSS pixel, and when its frames come slowly (a third of 90 frames late, twice running) one step down — 1.5, then
// 1.15, then 30 frames a second — remembered on this phone for two weeks (`bendyPage`). Old-phone mode starts at 1.5.
const STEPS = [2, 1.5, 1.15, 1.15];
let step = -1;
function stepNow(): number {
  if (step >= 0) return step;
  step = 0;
  try {
    const v = JSON.parse(localStorage.getItem('bendyPage') || 'null') as { s: number; at: number } | null;
    if (v && Date.now() - v.at < 14 * 864e5) step = Math.max(0, Math.min(STEPS.length - 1, v.s | 0));
  } catch { /* ignore */ }
  if (document.documentElement.classList.contains('lite')) step = Math.max(step, 1);
  return step;
}
/** Canvas pixels per CSS pixel for a character played on the page (the worker draws at the screen's own). */
export const pageDpr = () => STEPS[stepNow()];
/** This phone has shown it is slow: the page player stepped down past old-phone mode's own start. */
export const pageSlow = () => stepNow() >= 2;
function stepDown() {
  if (stepNow() >= STEPS.length - 1) return;
  step++;
  try { localStorage.setItem('bendyPage', JSON.stringify({ s: step, at: Date.now() })); } catch { /* ignore */ }
  dispatchEvent(new Event('stage-dpr'));
}
/** The page player's frame clock: every other frame at the last step; slow runs step it down. */
function pageClock() {
  let lastT = 0, n = 0, slow = 0, bad = 0, skip = false;
  return (f: (t: number) => void) => {
    const tick = (t: number) => {
      const cap = stepNow() === STEPS.length - 1;
      if (cap && (skip = !skip)) { requestAnimationFrame(tick); return; }
      const d = t - lastT;
      lastT = t;
      if (d < 250 && !document.hidden) {
        n++;
        if (d > (cap ? 42 : 24)) slow++;
        if (n >= 90) {
          bad = slow > n / 3 ? bad + 1 : 0;
          n = slow = 0;
          if (bad >= 2) { bad = 0; stepDown(); }
        }
      }
      f(t);
    };
    requestAnimationFrame(tick);
  };
}

/** The player's frame times since the last call (benches, the smoothness meter); null before anything was shown. */
export function stageStat(): Promise<Stat | null> {
  if (!post) return Promise.resolve(null);
  return new Promise((r) => { onStat = (s) => { onStat = null; r(s); }; post!({ t: 'stat' }); });
}
/** Where the frames of people the phone plays go (src/native/remoteFolk.ts). */
let remote: ((o: Out) => void) | null = null;
export function onRemote(f: (o: Out) => void) { remote = f; }
const told = (o: Out) => {
  if (o.t === 'stat') onStat?.(o.s);
  else if (o.t === 'rec' || o.t === 'img') remote?.(o);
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
    void import('./folkPlay').then(({ player }) => { handle = player(pageClock(), told, build); queue.splice(0).forEach((m) => handle!(m)); });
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
export const skipped = (el: Element) => !!el.closest('.cel-off, .page-off, .screen-kept, .screen-warm, .nscr-cap');
/** Skipped for what the phone draws itself (native characters pinned to the page, the path's people): a screen the
 *  phone scrolls (`.nscr-cap`, screenNative.ts) is not, as the phone moves them with its own scroll over its pictures. */
export const skippedNative = (el: Element) => !!el.closest('.cel-off, .page-off, .screen-kept, .screen-warm');

// Benches (dev server only): the player's frame times, and a heavier load to stand in for a slower phone.
if (import.meta.env.DEV && typeof window !== 'undefined') Object.assign(window, { __folk: { stat: stageStat, load: (n: number) => host()({ t: 'load', n }) } });
