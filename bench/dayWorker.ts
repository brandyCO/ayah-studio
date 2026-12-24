// Draws everyday stills off the page: the SVG text (dayLook) read and painted by our own canvas renderer (folkDraw), then
// handed back as a bitmap and a WebP for the cache. The page does no drawing.
import { folkKit } from '../src/ui/folkDraw';
import { daySvg } from './dayLook';
const later: (() => Promise<void>)[] = [];
let open = 0;
self.onmessage = async (e: MessageEvent<{ id: number; i: number; px: number; rest: boolean; text?: boolean; webp?: boolean }>) => {
  const { id, i, px, rest } = e.data, t0 = performance.now();
  // the on-page fallback: only the SVG text from here (no canvas in the worker), the page paints it in slices
  if (e.data.text) { (self as any).postMessage({ id, svg: daySvg(i, rest), ms: [performance.now() - t0] }); return; }
  open++;
  const svg = daySvg(i, rest), t1 = performance.now();
  const d = folkKit.read(svg), root = d.root.k[0];
  const part = await (folkKit.shot as any)(d, root.k, px);
  const t2 = performance.now();
  const bm: OffscreenCanvas = part.bm instanceof OffscreenCanvas ? part.bm : (() => { const c = new OffscreenCanvas(part.bm.width, part.bm.height); c.getContext('2d')!.drawImage(part.bm, 0, 0); return c; })();
  // the picture first (the page shows it at once), the WebP for the cache once every picture asked for has gone out
  const img = await createImageBitmap(bm), box = [part.x, part.y, part.w, part.h];
  (self as any).postMessage({ id, img, box, ms: [t1 - t0, t2 - t1], kb: svg.length / 1024 }, [img]);
  if (e.data.webp === false) { open--; return; }
  later.push(async () => (self as any).postMessage({ id, webp: await bm.convertToBlob({ type: 'image/webp', quality: 0.9 }), box }));
  if (!--open) while (later.length) await later.shift()!();
};
