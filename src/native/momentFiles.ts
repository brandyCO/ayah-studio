// The everyday person's two moments (Day 7: `day7orig`, Lesson complete: `complete4`) for the user's own look, as phone
// files (with "Design living character moments", 2026-12-26): made ahead in a quiet moment by ./momentSuit (in a worker),
// kept in the app's cache folder and played by the phone (./suit, StageSuit.java). A moment whose file is not there yet plays
// what played before: nothing ever waits for one. Android only (the iPhone has no costume player yet).
import { Capacitor } from '@capacitor/core';
import { Directory, Filesystem } from '@capacitor/filesystem';
import { dir } from '../i18n';
import { busyNow, momentNow } from '../quiet';
import { parse } from '../ui/figure';
import { showSuit, type SuitShown } from './suit';
import type { MomentKey } from './momentSuit';

export type { MomentKey };

/** Each moment's frame in figure units (the maker's `VIEW`, the same for every look): its box keeps this shape. */
export const MOMENT_VIEW: Record<MomentKey, [number, number]> = { complete4: [475, 464], day7orig: [670, 560] };
/** How long each film's opening plays (ms) before its loop. */
export const MOMENT_OPEN: Record<MomentKey, number> = { complete4: 2800, day7orig: 5200 };

/** The width each moment is played at (CSS px): Lesson complete inside the end page's 20 px margins, Day 7 the screen's. */
export const momentWidth = (key: MomentKey) => Math.min(innerWidth, 640) - (key === 'complete4' ? 40 : 0);

const DIR = 'moments';
const known = new Map<MomentKey, { sig: string; path: string }>();
const jobs = new Map<MomentKey, { sig: string; stop: AbortController; p: Promise<string | null> }>();

/** The user's character code; none made yet → no moment file (the screens show what they show today). */
function code(): string | null {
  try { const c = localStorage.getItem('rankFigure'); return parse(c) ? c : null; } catch { return null; }
}
/** What the file is made for: the moment, the look, the reading direction, its sharpness and this build (a new maker). */
function wanted(key: MomentKey): { sig: string; name: string; fig: string; rtl: boolean; px: number } | null {
  if (Capacitor.getPlatform() !== 'android') return null;
  const fig = code();
  if (!fig) return null;
  const rtl = dir() === 'rtl';
  // pixels a unit as sharp as the screen for the box it plays in, in quarter steps (a pixel more or less is not a new file)
  const px = Math.min(3, Math.max(1, Math.round((momentWidth(key) * (devicePixelRatio || 1)) / MOMENT_VIEW[key][0] * 4) / 4));
  let h = 0x811c9dc5;
  for (const ch of `${key}|${fig}|${rtl ? 1 : 0}|${px}|${__BUILD__}`) h = Math.imul(h ^ ch.charCodeAt(0), 16777619);
  const sig = (h >>> 0).toString(36);
  return { sig, name: `${DIR}/${key}-${sig}.suit`, fig, rtl, px };
}

/** The phone path of `key`'s file for this look; null until it is there (it is made then: ask again later). */
export function momentFile(key: MomentKey): string | null {
  const w = wanted(key);
  if (!w) return null;
  const k = known.get(key);
  if (k?.sig === w.sig) return k.path;
  void warmMoment(key);
  return null;
}

/** Makes `key`'s file for this look ahead (nothing when it is there or on its way). A look changed since stops the build
 *  for the old one. Resolves with its path, or null. */
export function warmMoment(key: MomentKey): Promise<string | null> {
  const w = wanted(key);
  if (!w) return Promise.resolve(null);
  const k = known.get(key);
  if (k?.sig === w.sig) return Promise.resolve(k.path);
  const job = jobs.get(key);
  if (job?.sig === w.sig) return job.p;
  job?.stop.abort();
  const stop = new AbortController();
  const p = (async (): Promise<string | null> => {
    try {
      let uri = await Filesystem.stat({ directory: Directory.Cache, path: w.name }).then((s) => (s.size > 0 ? s.uri : ''), () => '');
      if (!uri) {
        const { momentSuit } = await import('./momentSuit');
        const bytes = await momentSuit(key, w.fig, { rtl: w.rtl, px: w.px, signal: stop.signal });
        // the save (base64 + the bridge) runs on the page: not while a screen opens or a finger is on the phone
        await quietFor(stop.signal);
        if (stop.signal.aborted) return null;
        uri = (await Filesystem.writeFile({ directory: Directory.Cache, path: w.name, data: base64(bytes), recursive: true })).uri;
        void tidy(key, w.name);
      }
      const path = decodeURIComponent(uri.replace(/^file:\/\//, ''));
      if (!stop.signal.aborted) known.set(key, { sig: w.sig, path });
      return path;
    } catch { return null; } finally { if (jobs.get(key)?.stop === stop) jobs.delete(key); }
  })();
  jobs.set(key, { sig: w.sig, stop, p });
  return p;
}

/** `key`'s player made ready unseen in a box `w` x `h` (CSS px): `start()` it once its place is laid (`move` there first).
 *  Null when its file is not there yet (made now for next time) or the phone could not read it (made again), and, with
 *  `ms`, when it is not ready by then (put away as it arrives; the file stays for next time). A moment that plays the
 *  moment it is earned never waits on a busy phone: the loading took 24-36 s on the test emulator right after a start
 *  (QA runs 499 / 503, 2026-12-26) and 1 s later on. */
export async function readyMoment(key: MomentKey, w: number, h: number, ms = 0): Promise<SuitShown | null> {
  const path = momentFile(key);
  if (!path) return null;
  const t0 = performance.now();
  // one made ready ahead for this width is taken (its pictures are sized by the width: the films are wider than tall);
  // one made for another width is put away
  const k = kept.get(key);
  if (k) { kept.delete(key); clearTimeout(k.t); if (Math.abs(k.w - w) >= 2) void k.p.then((x) => x?.hide()); }
  const load = k && Math.abs(k.w - w) < 2 ? k.p.then((s) => {
    loads.push({ key, wall: Math.round(performance.now() - t0), phone: 0, steps: 'kept', pics: s ? 1 : 0 }); if (loads.length > 6) loads.shift();
    return s;
  }) : showSuit(path, { x: 0, y: 0, w, h }, { on: false }).then((s) => {
    const wall = Math.round(performance.now() - t0);
    loads.push({ key, wall, phone: s?.info.ms ?? -1, steps: s?.info.steps ?? '', pics: s?.info.pics ?? 0 }); if (loads.length > 6) loads.shift();
    console.info(`[suit] ${key} ready in ${wall} ms (phone ${s?.info.ms ?? '-'} ms: read/head/trial/pictures ${s?.info.steps ?? '-'}, ${s?.info.pics ?? '-'} pictures)`);
    if (!s) known.delete(key);
    return s;
  });
  let late = false;
  const s = ms > 0 ? await Promise.race([load, new Promise<null>((r) => setTimeout(() => { late = true; r(null); }, ms))]) : await load;
  if (late) { void load.then((x) => x?.hide()); return null; }
  last = s;
  return s;
}
/** Players made ready ahead of their moment (`readyAhead`), each for the width it was made for. */
const kept = new Map<MomentKey, { w: number; p: Promise<SuitShown | null>; t: number }>();
/** `key`'s player made ready now for a moment that is likely soon (Day 7 while the lesson that would light the 7th flame
 *  runs, or while today's streak moment waits for a still screen): the next `readyMoment` of the same width takes it and
 *  plays at once. Put away unused after 3 minutes. Loading a film's pictures took 10 s on the test emulator's busy
 *  screens (QA run 505), too long to load as the moment comes. */
export function readyAhead(key: MomentKey, w: number, h: number) {
  if (kept.has(key) || !momentFile(key)) return;
  const p = readyMoment(key, w, h);
  const t = window.setTimeout(() => { if (kept.get(key)?.p === p) { kept.delete(key); void p.then((s) => s?.hide()); } }, 180_000);
  kept.set(key, { w, p, t });
}
/** Day 7's player made ready ahead, at the width its scene gives it (day7Scene.ts: the screen's width). */
export function day7Ahead() {
  const w = innerWidth;
  readyAhead('day7orig', w, Math.round(w * MOMENT_VIEW.day7orig[1] / MOMENT_VIEW.day7orig[0]) + 40);
}
let last: SuitShown | null = null;
/** The last few players made ready: how long each took, all told and on the phone's own thread (the app check reads it). */
export const loads: { key: MomentKey; wall: number; phone: number; steps: string; pics: number }[] = [];
/** The last moment's own work per frame since the last ask (the app check reads it). */
export const momentStat = () => last?.stat() ?? Promise.resolve({});

/** The files of `key` for looks no longer worn go (one kept per moment). */
async function tidy(key: MomentKey, keep: string) {
  try {
    const { files } = await Filesystem.readdir({ directory: Directory.Cache, path: DIR });
    for (const f of files) {
      if (f.name.startsWith(`${key}-`) && `${DIR}/${f.name}` !== keep) await Filesystem.deleteFile({ directory: Directory.Cache, path: `${DIR}/${f.name}` }).catch(() => {});
    }
  } catch { /* nothing to tidy */ }
}

/** Resolves once nothing is opening, moving or touched (quiet.ts `busyNow`, `momentNow`), or after 20 s, or when stopped. */
function quietFor(signal: AbortSignal): Promise<void> {
  const t0 = performance.now();
  return new Promise((ok) => {
    const tick = () => (!signal.aborted && performance.now() - t0 < 20_000 && (busyNow() || momentNow()) ? setTimeout(tick, 300) : ok());
    tick();
  });
}

function base64(b: Uint8Array): string {
  let s = '';
  for (let i = 0; i < b.length; i += 0x8000) s += String.fromCharCode(...b.subarray(i, i + 0x8000));
  return btoa(s);
}

/** Day 7's file made days ahead (from a streak's 4th day), so it is there the day the 7th is lit. */
export function warmDay7() {
  if (!wanted('day7orig')) return;
  void import('../data/journey').then(({ streak }) => { const d = streak().days; if (d >= 4 && d <= 7) void warmMoment('day7orig'); }).catch(() => {});
}
