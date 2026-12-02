// The native player's picture worker (Android, owner 2026-12-01 "make the animations and characters native"): draws a
// character's parts once, from its vector shapes, at the phone's exact pixel size (folkDraw.ts, the same drawing the
// path people use) and hands each one over as a PNG for Android to keep as a bitmap. Nothing here touches the page.
// Besides the parts folkDraw cuts (body, head, eyes, held in front, the raised and the waving arm) it draws a body with
// its arms taken off (a feeling's jointed arms replace them) and the small drawings of the feelings' arms (hands,
// wrists, the arms that stay at rest, the cloth a sleeve's shade lies on).
import { folkKit, pieces, type Pose } from '../ui/folkDraw';
import { figureSvg, parse, type Xp } from '../ui/figure';
import type { EyesPart, Part, Piece } from '../ui/folkPlay';

/** A part as Android takes it: a PNG and where it sits, in the drawing's units (200 × 262, the ground at 250). */
export interface NPart { png: string; x: number; y: number; w: number; h: number }
export interface NEyes { whole?: NPart; white?: NPart; pupil?: NPart; lid?: NPart; blink: boolean; c: [number, number]; s: [number, number] }
export type NPiece = { k: 'b' | 'f' | 'u' | 'h' | 'o'; p: NPart | null } | { k: 'a'; p: (NPart & { o: [number, number] }) | null } | { k: 'e'; p: NEyes | null };

export type BuildReq =
  | { id: number; t: 'pieces'; code: string; pose: Pose; face: string; want: string; px: number }
  | { id: number; t: 'bare'; code: string; one: boolean; px: number }
  | { id: number; t: 'svg'; svg: string; px: number };
export type BuildRes = { id: number; pieces?: Record<string, NPiece>; part?: NPart | null; err?: string };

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

async function run(r: BuildReq): Promise<BuildRes> {
  const { read, shot, all, first, has, cut } = folkKit;
  if (r.t === 'pieces') {
    const ps = await pieces(r.code, r.pose, (r.face || null) as Xp | null, r.want, r.px);
    const out: Record<string, NPiece> = {};
    for (const [k, v] of Object.entries(ps) as [string, Piece][]) {
      if (v.k === 'r' || v.k === 'm') continue; // a ridden mount / a second arm piece: not drawn natively yet
      if (v.k === 'e') out[k] = { k: 'e', p: await eyes(v.p) };
      else if (v.k === 'a') { const p = await png(v.p); out[k] = { k: 'a', p: p && v.p ? { ...p, o: v.p.o } : null }; }
      else out[k] = { k: v.k, p: await png(v.p) } as NPiece;
    }
    return { id: r.id, pieces: out };
  }
  if (r.t === 'bare') {
    // The body as a feeling plays it (figure.css `.fg-lay.posing` / `.posing1`): the drawn arms off (one arm when
    // something is held in the other hand) and the long hair behind the shoulders (rig.ts draws its own copy).
    const f = parse(r.code);
    if (!f) return { id: r.id, part: null };
    const d = read(figureSvg(f, { still: true }));
    for (const n of all(d.root, (n) => (r.one ? has(n, 'fg-ab') : has(n, 'fg-arms') && !has(n, 'fg-fore')) || has(n, 'fg-nape'))) cut(n);
    const bob = first(d.root, (n) => has(n, 'fg-bob'));
    const body = bob ? bob.k.filter((n) => !['fg-head', 'fg-fore', 'fg-up', 'fg-wv'].some((c) => has(n, c))) : [];
    return { id: r.id, part: await png(await shot(d, body, r.px)) };
  }
  // A small drawing in the box's units (its view-box is a region of the 200 × 262 box).
  const d = read(r.svg);
  return { id: r.id, part: await png(await shot(d, d.root.k, r.px)) };
}

self.onmessage = (e: MessageEvent<BuildReq>) => {
  run(e.data).then((res) => self.postMessage(res), (err: unknown) => self.postMessage({ id: e.data.id, err: String(err) }));
};
