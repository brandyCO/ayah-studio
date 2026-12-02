// The QCF V2 page fonts for the phones' own mushaf reader (going native, owner 2026-12-02: "everything should be
// native"). Android and iOS cannot read woff2, so each page's font, already on the device as woff2 (in the app, the
// Play asset pack or downloaded later), is unpacked here into the TTF it was made from (Google's woff2 decoder as
// WebAssembly, public/vendor/woff2: the glyphs come out exactly as the font's makers drew them, nothing re-drawn or
// re-encoded) and handed to the phone, which keeps the last pages read (`KEEP`, about 9 MB; Android cacheDir/qcf-ttf,
// iPhone Caches/qcf-ttf) and draws the page's own glyph codes with them. About 5 ms a page off the main thread; a TTF is
// ~1.6× its woff2, which is why the whole set is never kept twice (604 pages: 95 MB → +150 MB).
import { Mushaf } from './mushafNative';
import { pageFontBytes } from '../data/mushaf';

/** How many pages' TTFs the phone keeps (the reader asks for the pages around the one being read). */
export const KEEP = 60;

interface FontsPlugin {
  /** Keep this page's TTF (base64); the oldest beyond `keep` go. */
  font(o: { page: number; ttf: string; keep: number }): Promise<void>;
  /** The pages whose TTF the phone has now. */
  fonts(): Promise<{ pages: number[] }>;
}
const Fonts = Mushaf as unknown as FontsPlugin;

let worker: Worker | null = null;
let seq = 0;
const waiting = new Map<number, { ok: (b: ArrayBuffer) => void; no: (e: Error) => void }>();

function unpackWorker(): Worker {
  if (worker) return worker;
  worker = new Worker(`${import.meta.env.BASE_URL}vendor/woff2/ttf-worker.js`);
  worker.onmessage = (e: MessageEvent<{ id: number; ttf?: ArrayBuffer; err?: string }>) => {
    const w = waiting.get(e.data.id);
    if (!w) return;
    waiting.delete(e.data.id);
    if (e.data.ttf) w.ok(e.data.ttf); else w.no(new Error(e.data.err ?? 'woff2'));
  };
  worker.onerror = (e) => { for (const w of waiting.values()) w.no(new Error(e.message || 'woff2 worker')); waiting.clear(); worker = null; };
  return worker;
}

/** A WOFF2 font as the TTF inside it. */
export function woff2ToTtf(woff2: ArrayBuffer): Promise<ArrayBuffer> {
  return new Promise((ok, no) => {
    const id = ++seq;
    waiting.set(id, { ok, no });
    unpackWorker().postMessage({ id, buf: woff2 }, [woff2]);
  });
}

const base64 = (b: ArrayBuffer) => new Promise<string>((ok, no) => {
  const r = new FileReader();
  r.onload = () => ok(String(r.result).slice(String(r.result).indexOf(',') + 1));
  r.onerror = () => no(r.error);
  r.readAsDataURL(new Blob([b]));
});

let kept: Promise<Set<number>> | null = null;
const busy = new Map<number, Promise<void>>();

/** Make sure the phone has this page's TTF (once per page while it keeps it). */
export function ensurePageTtf(page: number): Promise<void> {
  kept ??= Fonts.fonts().then((r) => new Set(r.pages)).catch(() => new Set<number>());
  let p = busy.get(page);
  if (p) return p;
  p = (async () => {
    const have = await kept!;
    if (have.has(page)) return;
    const ttf = await woff2ToTtf(await pageFontBytes(page));
    await Fonts.font({ page, ttf: await base64(ttf), keep: KEEP });
    have.add(page);
    if (have.size > KEEP) kept = null; // the phone let the oldest go: ask again next time
  })().finally(() => busy.delete(page));
  busy.set(page, p);
  return p;
}
