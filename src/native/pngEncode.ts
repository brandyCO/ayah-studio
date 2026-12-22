// Pictures for the phone encoded as PNG off the page's thread: a small worker with an OffscreenCanvas takes the bitmap and
// hands back the base64. On the emulator a character's spin pictures and the fire day's flame base spent 0.5–8.8 s of the
// page's own time in convertToBlob / toDataURL (charrec run 4, 2026-12-22); the drawing stays on the page (workers that
// draw crashed Android's WebView renderer), only the encoding moves. Without a worker the page encodes.
// Two workers: one for what a moment shows now (its pictures, the fire day's flame base), one for the character's
// pictures built in bulk (a spin's angles, a new size's pieces), so a moment's picture never waits behind them (run 6:
// the fire day's flame base waited 1.3 s at 1×, 4.3 s in old-phone mode, behind the pieces of a new size).
const SRC = `onmessage = async (e) => { const { n, bm } = e.data; try { const c = new OffscreenCanvas(bm.width, bm.height);
  c.getContext('2d').drawImage(bm, 0, 0); bm.close(); const b = await c.convertToBlob({ type: 'image/png' });
  const u = new FileReaderSync().readAsDataURL(b); postMessage({ n, d: u.slice(u.indexOf(',') + 1) }); } catch { postMessage({ n, d: null }); } };`;
let url: string | null | undefined;
const encs: (Worker | null | undefined)[] = [undefined, undefined];
let encN = 0;
const encWait = new Map<number, (d: string | null) => void>();

function encoder(k: 0 | 1): Worker | null {
  if (encs[k] !== undefined) return encs[k]!;
  encs[k] = null;
  try {
    if (typeof document !== 'undefined' && typeof Worker === 'function' && typeof OffscreenCanvas === 'function' && typeof createImageBitmap === 'function') {
      url ??= URL.createObjectURL(new Blob([SRC], { type: 'text/javascript' }));
      const w = new Worker(url);
      w.onmessage = (e: MessageEvent<{ n: number; d: string | null }>) => { encWait.get(e.data.n)?.(e.data.d); encWait.delete(e.data.n); };
      w.onerror = () => { for (const f of encWait.values()) f(null); encWait.clear(); encs[k] = null; };
      encs[k] = w;
    }
  } catch { encs[k] = null; }
  return encs[k]!;
}

async function here(src: ImageBitmap | HTMLCanvasElement | OffscreenCanvas): Promise<string> {
  let blob: Blob | null;
  if (typeof OffscreenCanvas !== 'function' && typeof HTMLCanvasElement !== 'undefined' && src instanceof HTMLCanvasElement) {
    blob = await new Promise<Blob | null>((r) => src.toBlob(r, 'image/png'));
    if (!blob) throw new Error('no picture');
  } else {
    const c = new OffscreenCanvas(src.width, src.height);
    (c.getContext('2d') as OffscreenCanvasRenderingContext2D).drawImage(src, 0, 0);
    blob = await c.convertToBlob({ type: 'image/png' });
  }
  const bytes = new Uint8Array(await blob.arrayBuffer());
  let s = '';
  for (let i = 0; i < bytes.length; i += 0x8000) s += String.fromCharCode(...bytes.subarray(i, i + 0x8000));
  return btoa(s);
}

/** The picture as base64 PNG. An ImageBitmap given is handed to the worker (closed after). `bulk`: one of many built
 *  ahead (the character's pieces), encoded beside what a moment needs now. */
export async function pngBase64(src: ImageBitmap | HTMLCanvasElement | OffscreenCanvas, bulk = false): Promise<string> {
  const w = encoder(bulk ? 1 : 0);
  if (w) {
    try {
      const bm = src instanceof ImageBitmap ? src : await createImageBitmap(src);
      const n = ++encN;
      const d = await new Promise<string | null>((r) => { encWait.set(n, r); w.postMessage({ n, bm }, [bm]); });
      if (d) return d;
      if (src instanceof ImageBitmap) throw new Error('picture lost');
    } catch (e) { if (src instanceof ImageBitmap) throw e; }
  }
  const s = await here(src);
  if (src instanceof ImageBitmap) src.close();
  return s;
}
