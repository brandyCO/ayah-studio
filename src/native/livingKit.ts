// The Learn path's living pictures inside kit screens (Marwan 2026-12-07: "make it exactly like Duolingo's": the
// pictures beside the path move). Each part of a picture (livingPics.ts) is drawn once at the phone's pixel size and
// sent as kit art; the node carries the parts and their loops (`lv`, the same JSON StageLiving reads) and the art keys
// (`lvi`), and the phone plays the loops on its own clock (NativeUi.java draws them with StageLiving, the iPhone runs them
// as Core Animation). Nothing here runs per frame. A picture already made at this size is reused from the phone's memory:
// its parts' places are kept here (`lvKit:`) and its pictures by the phone, so a second start makes nothing again.
import { hasArt, loadKept, pngArt } from './nativeUi';
import { dpr } from './stage';
import { flat, loopOut, raster } from './livingNative';
import { LIVING } from '../ui/livingPics';

export interface LivingKit { lv: string; lvi: string[] }
const made = new Map<string, Promise<LivingKit | null>>();
const ready = new Map<string, LivingKit>();
const idle = () => new Promise<void>((ok) => ('requestIdleCallback' in window ? requestIdleCallback(() => ok(), { timeout: 600 }) : setTimeout(ok, 30)));
const V = 1; // bump when the pictures change (livingPics.ts): the kept parts are made again

/** The picture `id` at `w` CSS px, when it is ready (its parts on the phone); null until then (the still shows). */
export function livingNow(id: string, w: number): LivingKit | null {
  const px = size(w), key = `${id}|${px}`;
  const got = ready.get(key);
  if (got) return got;
  return kept(key);
}
/** Makes the picture `id` at `w` CSS px (one part a quiet moment); `done` hears when it is ready. */
export function livingMake(id: string, w: number, done: () => void): void {
  const px = size(w), key = `${id}|${px}`;
  if (ready.has(key) || kept(key)) return;
  let p = made.get(key);
  if (!p) { p = build(id, px).then((k) => { if (k) ready.set(key, k); return k; }).catch(() => null); made.set(key, p); }
  void p.then((k) => { if (k) done(); });
}

const size = (w: number) => Math.min(1200, Math.round(w * Math.min(3, dpr())));

function kept(key: string): LivingKit | null {
  try {
    const raw = localStorage.getItem(`lvKit:${V}:${key}`);
    if (!raw) return null;
    const k = JSON.parse(raw) as LivingKit;
    if (!k.lvi.every((x) => !x || hasArt(x))) return null; // the phone no longer holds its pictures: made again
    ready.set(key, k);
    return k;
  } catch { return null; }
}

async function build(id: string, px: number): Promise<LivingKit | null> {
  const pic = LIVING[id];
  if (!pic) return null;
  await loadKept();
  const scale = px / 200, parts: Record<string, unknown>[] = [], lvi: string[] = [];
  let n = 0;
  for (const { p: part, up } of flat(pic.parts)) {
    await idle(); // one part a quiet moment: the path keeps scrolling smoothly while pictures are made
    const r = part.svg ? await raster(part.svg, scale).catch(() => null) : null;
    let i = -1;
    if (r) {
      const key = `lvk:${id}:${px}:${n++}`;
      const sent = await pngArt(key, r.png, Math.max(1, r.b[2] * px / 200 / Math.min(3, dpr())), Math.max(1, r.b[3] * px / 200 / Math.min(3, dpr()))).catch(() => '');
      if (!sent) return null;
      i = lvi.length; lvi.push(key);
    }
    const o: Record<string, unknown> = { i, b: r?.b ?? [0, 0, 0, 0] };
    if (part.o) o.o = part.o;
    if (part.op !== undefined) o.op = part.op;
    if (up >= 0) o.p = up;
    if (part.round) o.rd = part.round;
    if (part.a?.length) o.a = part.a.map(loopOut);
    parts.push(o);
  }
  const k: LivingKit = { lv: JSON.stringify({ parts }), lvi };
  try { localStorage.setItem(`lvKit:${V}:${id}|${px}`, JSON.stringify(k)); } catch { /* full: made again next start */ }
  return k;
}
