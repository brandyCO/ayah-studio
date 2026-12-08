// Overlays (CapCut's "Overlay" and "Text" tracks): the user's own pictures, videos and words laid
// over the background, each on the timeline from `from` to `to`, moved and scaled by touch (with
// keyframes, like the text layers). Rules kept here:
//   - Overlays are drawn under the Quran text, the translation and the reference, so nothing ever
//     covers them (rule 6); the user's words also slide clear of the ayah and the translation.
//   - The user's words are drawn in the interface font, never the Quran font, so they can never be
//     taken for Quran text (rule 1).
//   - Videos play without their sound (rule 3).
// Pure in t (the video frame is prepared beforehand, as for the scenes), so preview = export.
import { backgroundById, loadBackground, type BackgroundMedia } from './backgrounds';
import { FONT_UI, H, SAFE, W } from './layout';
import { fitFreePose, poseAt, posedRect, validMotion, type Pose, type Rect, type Track } from './motion';

export type OverlayKind = 'media' | 'text';
export interface Overlay {
  id: string;
  kind: OverlayKind;
  media?: string; // a library / preset background id (picture or video)
  text?: string; // the user's own words (≤ TEXT_MAX)
  color?: string; // text colour
  box?: boolean; // text on a soft rounded plate
  from: number; // reel seconds
  to: number;
  track?: Track; // where it sits (offset from the frame's centre, frame units) and its size
  op?: number; // opacity 0.1–1 (default 1)
  fade?: number; // fade in and out, seconds (default none: nothing the user did not ask for)
  in?: number; // video: start this far into the clip
}

export const MAX_OVERLAYS = 12;
export const TEXT_MAX = 80;
export const MIN_OVERLAY = 0.3; // seconds
/** Scale limits: media is 1 at half the frame's width; text is 1 at TEXT_PX. */
export const OV_SCALE: Record<OverlayKind, [number, number]> = { media: [0.15, 2.2], text: [0.35, 3] };
const TEXT_PX = 56;

const finite = (x: unknown): x is number => typeof x === 'number' && Number.isFinite(x);
const COLOR = /^#[0-9a-f]{6}$/i;

/** Stored overlays (drafts may be old or damaged): only valid ones, times in order and inside the reel. */
export function validOverlays(v: unknown): Overlay[] | undefined {
  if (!Array.isArray(v)) return undefined;
  const out: Overlay[] = [];
  for (const x of v.slice(0, MAX_OVERLAYS)) {
    if (!x || typeof x !== 'object') continue;
    const o = x as Partial<Overlay>;
    if (typeof o.id !== 'string' || !o.id || o.id.length > 40) continue;
    if (o.kind !== 'media' && o.kind !== 'text') continue;
    if (!finite(o.from) || !finite(o.to) || o.from < 0 || o.to - o.from < MIN_OVERLAY - 1e-6) continue;
    const ov: Overlay = { id: o.id, kind: o.kind, from: Math.min(o.from, 3600), to: Math.min(o.to, 3600) };
    if (o.kind === 'media') {
      if (typeof o.media !== 'string' || !o.media) continue;
      ov.media = o.media;
      if (finite(o.in) && o.in > 0) ov.in = Math.min(o.in, 3600);
    } else {
      const text = typeof o.text === 'string' ? o.text.replace(/\s+/g, ' ').trim().slice(0, TEXT_MAX) : '';
      if (!text) continue;
      ov.text = text;
      if (typeof o.color === 'string' && COLOR.test(o.color)) ov.color = o.color;
      if (o.box === true) ov.box = true;
    }
    const m = validMotion({ text: o.track });
    if (m?.text) ov.track = { anim: m.text.anim, keys: m.text.keys.map((k) => ({ ...k, s: clampS(ov.kind, k.s) })) };
    if (finite(o.op)) ov.op = Math.min(1, Math.max(0.1, o.op));
    if (finite(o.fade)) ov.fade = Math.min(2, Math.max(0, o.fade));
    out.push(ov);
  }
  return out.length ? out : undefined;
}
const clampS = (k: OverlayKind, s: number) => Math.min(OV_SCALE[k][1], Math.max(OV_SCALE[k][0], s));

/** How visible an overlay is at t (0 outside its time, fading in and out). */
export function overlayAlpha(o: Overlay, t: number): number {
  if (t < o.from || t > o.to) return 0;
  const f = Math.min(o.fade ?? 0, (o.to - o.from) / 2);
  const k = f > 0 ? Math.min(1, (t - o.from) / f, (o.to - t) / f) : 1;
  return Math.max(0, k) * (o.op ?? 1);
}

// --- decoded pictures and videos, shared by the preview and the export ---
const loaded = new Map<string, BackgroundMedia>();
const loading = new Map<string, Promise<void>>();
/** Decode what the overlays need (and let go of what they no longer use). Resolves when all are in. */
export function loadOverlayMedia(list: Overlay[] | undefined): Promise<void> {
  const want = new Set((list ?? []).filter((o) => o.kind === 'media' && o.media).map((o) => o.media!));
  for (const [id, m] of loaded) if (!want.has(id)) { m.video?.dispose(); loaded.delete(id); }
  const jobs: Promise<void>[] = [];
  for (const id of want) {
    if (loaded.has(id)) continue;
    let p = loading.get(id);
    if (!p) {
      p = loadBackground(backgroundById(id)).then((m) => { loaded.set(id, m); }, () => {}).finally(() => loading.delete(id));
      loading.set(id, p);
    }
    jobs.push(p);
  }
  return Promise.all(jobs).then(() => {});
}
export const overlayMediaReady = (list: Overlay[] | undefined) => (list ?? []).every((o) => o.kind !== 'media' || loaded.has(o.media!) || !loading.has(o.media!));

const clipTime = (o: Overlay, t: number) => (o.in ?? 0) + Math.max(0, t - o.from);
/** Bring each video overlay on screen at t to its frame (resolves true when a picture changed). */
export function prepareOverlays(list: Overlay[] | undefined, t: number, skipBusy = false): Promise<boolean> | null {
  const jobs: Promise<boolean>[] = [];
  for (const o of list ?? []) {
    if (o.kind !== 'media' || t < o.from - 0.05 || t > o.to) continue;
    const v = loaded.get(o.media!)?.video;
    if (v && !(skipBusy && v.isBusy)) jobs.push(v.prepare(clipTime(o, t)));
  }
  return jobs.length ? Promise.all(jobs).then((r) => r.some(Boolean)) : null;
}

/** The picture an overlay shows and its natural size, or null while it loads. */
function source(o: Overlay): { src: CanvasImageSource; w: number; h: number } | null {
  const m = loaded.get(o.media!);
  if (m?.video) return { src: m.video.canvas, w: m.video.canvas.width, h: m.video.canvas.height };
  if (m?.image) return { src: m.image, w: m.image.width, h: m.image.height };
  return null;
}

/** An overlay's box at its default place and size (centred, scale 1), frame units. */
function baseBox(ctx: CanvasRenderingContext2D, o: Overlay): Rect | null {
  if (o.kind === 'media') {
    const s = source(o);
    const bg = backgroundById(o.media!);
    const w0 = s?.w ?? (bg.kind === 'color' ? 1 : 9), h0 = s?.h ?? (bg.kind === 'color' ? 1 : 16);
    const k = Math.min((W * 0.5) / w0, (H * 0.5) / h0);
    const w = w0 * k, h = h0 * k;
    return { x0: (W - w) / 2, x1: (W + w) / 2, y0: (H - h) / 2, y1: (H + h) / 2 };
  }
  ctx.font = textFont();
  const w = ctx.measureText(o.text ?? '').width + (o.box ? TEXT_PX * 0.9 : 8);
  const h = TEXT_PX * (o.box ? 1.7 : 1.35);
  return { x0: (W - w) / 2, x1: (W + w) / 2, y0: (H - h) / 2, y1: (H + h) / 2 };
}
const textFont = () => `800 ${TEXT_PX}px ${FONT_UI}`;

/** The pose drawn for a requested one: scaled within limits and kept inside the frame's safe area
 *  (the user's words also slide clear of the Quran text). */
export function fitOverlayPose(o: Overlay, p: Pose, box: Rect, avoid: Rect[], region: Rect = SAFE): Pose {
  const s = clampS(o.kind, p.s);
  if (o.kind === 'text') return fitFreePose('text', { ...p, s }, box, region, OV_SCALE.text[0], avoid, 28); // a clear gap from the ayah
  // Pictures may reach past the safe area, but half of them always stays in the frame.
  const r = posedRect(box, { ...p, s });
  const cx = (r.x0 + r.x1) / 2, cy = (r.y0 + r.y1) / 2;
  const nx = Math.min(W, Math.max(0, cx)), ny = Math.min(H, Math.max(0, cy));
  return { x: p.x + nx - cx, y: p.y + ny - cy, s };
}

export interface OverlayInfo {
  rect: Rect;
  pose: Pose;
  fit: (p: Pose) => Pose;
}

/** Draw the overlays visible at t, in their order (later ones on top). `avoid`: the Quran text as
 *  drawn, the name + reference; `region`: the safe area clear of the footer marks (the user's words never
 *  cover them either). Returns where each one is (for touch). */
export function drawOverlays(ctx: CanvasRenderingContext2D, t: number, list: Overlay[] | undefined, avoid: Rect[], region: Rect, info?: Map<string, OverlayInfo>) {
  for (const o of list ?? []) {
    const box = baseBox(ctx, o);
    if (!box) continue;
    const fit = (p: Pose) => (o.kind === 'text' ? fitOverlayPose(o, p, box, avoid, region) : fitOverlayPose(o, p, box, []));
    const pose = fit(poseAt(o.track, Math.min(o.to, Math.max(o.from, t))));
    const rect = posedRect(box, pose);
    info?.set(o.id, { rect, pose, fit });
    const a = overlayAlpha(o, t);
    if (a <= 0.002) continue;
    ctx.save();
    ctx.globalAlpha = a;
    if (o.kind === 'media') {
      const s = source(o);
      const bg = backgroundById(o.media!);
      if (bg.kind === 'color') { // a plain colour block
        ctx.fillStyle = bg.color;
        ctx.fillRect(rect.x0, rect.y0, rect.x1 - rect.x0, rect.y1 - rect.y0);
      } else if (s) {
        ctx.shadowColor = 'rgba(0,0,0,0.35)';
        ctx.shadowBlur = 24;
        ctx.drawImage(s.src, rect.x0, rect.y0, rect.x1 - rect.x0, rect.y1 - rect.y0);
      }
    } else {
      const cx = (rect.x0 + rect.x1) / 2, cy = (rect.y0 + rect.y1) / 2;
      ctx.translate(cx, cy);
      ctx.scale(pose.s, pose.s);
      if (o.box) {
        const w = box.x1 - box.x0, hh = box.y1 - box.y0;
        ctx.fillStyle = 'rgba(0,0,0,0.45)';
        ctx.beginPath();
        ctx.roundRect(-w / 2, -hh / 2, w, hh, hh / 2);
        ctx.fill();
      }
      ctx.font = textFont();
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.direction = /[\u0590-\u08ff]/.test(o.text ?? '') ? 'rtl' : 'ltr';
      ctx.fillStyle = o.color ?? '#ffffff';
      ctx.shadowColor = 'rgba(0,0,0,0.55)';
      ctx.shadowBlur = 12;
      ctx.fillText(o.text ?? '', 0, 2);
    }
    ctx.restore();
  }
}

/** A new overlay id. */
export const overlayId = () => `o${Date.now().toString(36)}${Math.floor(Math.random() * 1e4).toString(36)}`;
