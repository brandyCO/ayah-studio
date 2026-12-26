// The everyday person's two moments (Day 7: `day7orig`, Lesson complete: `complete4`) for the user's own look, as phone
// files (with "Design living character moments", 2026-12-26): made ahead in a quiet moment by ./momentSuit (in a worker),
// kept in the app's cache folder and played by the phone (./suit, StageSuit.java). A moment whose file is not there yet plays
// what played before: nothing ever waits for one. Android only (the iPhone has no costume player yet).
import { Capacitor } from '@capacitor/core';
import { Directory, Filesystem } from '@capacitor/filesystem';
import { dir } from '../i18n';
import { parse } from '../ui/figure';
import { showSuit, type SuitShown } from './suit';
import type { MomentKey } from './momentSuit';

export type { MomentKey };

/** Each moment's frame in figure units (the maker's `VIEW`, the same for every look): its box keeps this shape. */
export const MOMENT_VIEW: Record<MomentKey, [number, number]> = { complete4: [475, 464], day7orig: [670, 560] };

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
 *  Null when its file is not there yet (made now for next time) or the phone could not read it (made again). */
export async function readyMoment(key: MomentKey, w: number, h: number): Promise<SuitShown | null> {
  const path = momentFile(key);
  if (!path) return null;
  const s = await showSuit(path, { x: 0, y: 0, w, h }, { on: false });
  if (!s) known.delete(key);
  last = s;
  return s;
}
let last: SuitShown | null = null;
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
