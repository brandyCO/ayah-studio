// The native player's parts (Android and iPhone, owner 2026-12-01 "make the animations and characters native"): draws a
// character's parts once, from its vector shapes, at the phone's exact pixel size (folkDraw.ts, the same drawing the
// bendy player uses) and hands each one over as a PNG for the phone to keep as a bitmap: body (with the arms and the
// armless one the rubber arms join), head per face, eyes in layers, what is held in front. Runs in a worker on Android,
// on the page on the iPhone (WebKit workers that draw are not trusted).
import { pieces, type Pose } from '../ui/folkDraw';
import type { Xp } from '../ui/figure';
import type { EyesPart, Part, Piece } from '../ui/folkPlay';

/** A part as Android takes it: a PNG and where it sits, in the drawing's units (200 × 262, the ground at 250). */
export interface NPart { png: string; x: number; y: number; w: number; h: number }
export interface NEyes { whole?: NPart; white?: NPart; pupil?: NPart; lid?: NPart; blink: boolean; c: [number, number]; s: [number, number] }
export type NPiece = { k: 'b' | 'f' | 'u' | 'h' | 'o'; p: NPart | null } | { k: 'a'; p: (NPart & { o: [number, number] }) | null } | { k: 'e'; p: NEyes | null };

/** `turn`: the pieces drawn turned round that many degrees (a spin's pictures, bendy.ts TURN_N). */
export type BuildReq = { id: number; t: 'pieces'; code: string; pose: Pose; face: string; want: string; px: number; turn?: number };
export type BuildRes = { id: number; pieces?: Record<string, NPiece>; err?: string };

async function png(p: Part | null | undefined): Promise<NPart | null> {
  if (!p) return null;
  const bm = p.bm as ImageBitmap | OffscreenCanvas;
  const c = new OffscreenCanvas(bm.width, bm.height);
  (c.getContext('2d') as OffscreenCanvasRenderingContext2D).drawImage(bm, 0, 0);
  if ('close' in bm && typeof bm.close === 'function') bm.close();
  const blob = await c.convertToBlob({ type: 'image/png' });
  const bytes = new Uint8Array(await blob.arrayBuffer());
  let s = '';
  for (let i = 0; i < bytes.length; i += 0x8000) s += String.fromCharCode(...bytes.subarray(i, i + 0x8000));
  return { png: btoa(s), x: p.x, y: p.y, w: p.w, h: p.h };
}

async function eyes(e: EyesPart): Promise<NEyes> {
  const [whole, white, pupil, lid] = await Promise.all([png(e.whole), png(e.white), png(e.pupil), png(e.lid)]);
  return { whole: whole ?? undefined, white: white ?? undefined, pupil: pupil ?? undefined, lid: lid ?? undefined, blink: e.blink, c: e.c, s: e.s };
}

/** Draws the parts one request asks for (in the worker, or on the page where workers cannot draw: the iPhone). */
export async function run(r: BuildReq): Promise<BuildRes> {
  const ps = await pieces(r.code, r.pose, (r.face || null) as Xp | null, r.want, r.px, r.turn ?? 0);
  const out: Record<string, NPiece> = {};
  for (const [k, v] of Object.entries(ps) as [string, Piece][]) {
    if (v.k === 'r' || v.k === 'm') continue; // a ridden mount / a second arm piece: not drawn natively yet
    if (v.k === 'e') out[k] = { k: 'e', p: await eyes(v.p) };
    else if (v.k === 'a') { const p = await png(v.p); out[k] = { k: 'a', p: p && v.p ? { ...p, o: v.p.o } : null }; }
    else out[k] = { k: v.k, p: await png(v.p) } as NPiece;
  }
  return { id: r.id, pieces: out };
}

if (typeof document === 'undefined') self.onmessage = (e: MessageEvent<BuildReq>) => {
  run(e.data).then((res) => self.postMessage(res), (err: unknown) => self.postMessage({ id: e.data.id, err: String(err) }));
};
