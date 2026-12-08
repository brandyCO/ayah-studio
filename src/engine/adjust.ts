// Adjust (CapCut's Adjust): contrast, saturation and warmth of the background, for the whole reel
// (`project.adjust`) or one scene (its Clip's c / s / w win where set). Drawn over the background
// only, before the scrim, so the Quran text is never changed (rules 6, 7). Pure: preview = export.
export interface Adjust {
  c?: number; // contrast −1 … +1
  s?: number; // saturation −1 … +1
  w?: number; // warmth −1 (cool) … +1 (warm)
}
export const ADJUST_KEYS = ['c', 's', 'w'] as const;
const on = (x: number | undefined) => Math.abs(x ?? 0) >= 0.005;
export const hasAdjust = (a: Adjust | null | undefined) => !!a && ADJUST_KEYS.some((k) => on(a[k]));

export function validAdjust(v: unknown): Adjust | undefined {
  if (!v || typeof v !== 'object') return undefined;
  const out: Adjust = {};
  for (const k of ADJUST_KEYS) {
    const x = (v as Record<string, unknown>)[k];
    if (typeof x === 'number' && Number.isFinite(x) && on(x)) out[k] = Math.min(1, Math.max(-1, Math.round(x * 100) / 100));
  }
  return hasAdjust(out) ? out : undefined;
}

let copy: HTMLCanvasElement | null = null;
const filters = (ctx: CanvasRenderingContext2D) => typeof (ctx as { filter?: unknown }).filter === 'string';

export function drawAdjust(ctx: CanvasRenderingContext2D, a: Adjust | null | undefined) {
  if (!hasAdjust(a)) return;
  const c = a!.c ?? 0, s = a!.s ?? 0, w = a!.w ?? 0;
  const cw = ctx.canvas.width, ch = ctx.canvas.height;
  ctx.save();
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  if ((on(c) || on(s)) && filters(ctx)) {
    // The browser's own colour filters, drawn from a copy of the frame (one pass).
    copy ??= document.createElement('canvas');
    if (copy.width !== cw || copy.height !== ch) { copy.width = cw; copy.height = ch; }
    const g = copy.getContext('2d')!;
    g.globalCompositeOperation = 'copy';
    g.drawImage(ctx.canvas as CanvasImageSource, 0, 0);
    ctx.filter = `contrast(${(1 + c * 0.5).toFixed(3)}) saturate(${(1 + s).toFixed(3)})`;
    ctx.globalCompositeOperation = 'copy';
    ctx.drawImage(copy, 0, 0);
    ctx.filter = 'none';
    ctx.globalCompositeOperation = 'source-over';
  } else {
    // Without canvas filters (older Safari): the same direction with blend modes.
    if (c > 0.005) { ctx.globalCompositeOperation = 'overlay'; ctx.globalAlpha = c * 0.5; ctx.drawImage(ctx.canvas as CanvasImageSource, 0, 0); }
    else if (c < -0.005) { ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = -c * 0.4; ctx.fillStyle = '#808080'; ctx.fillRect(0, 0, cw, ch); }
    if (s < -0.005) { ctx.globalCompositeOperation = 'saturation'; ctx.globalAlpha = -s; ctx.fillStyle = '#808080'; ctx.fillRect(0, 0, cw, ch); }
    else if (s > 0.005) { ctx.globalCompositeOperation = 'soft-light'; ctx.globalAlpha = s * 0.4; ctx.drawImage(ctx.canvas as CanvasImageSource, 0, 0); }
    ctx.globalAlpha = 1;
  }
  if (on(w)) {
    ctx.globalCompositeOperation = 'soft-light';
    ctx.globalAlpha = Math.abs(w) * 0.55;
    ctx.fillStyle = w > 0 ? '#ff9a3c' : '#3c8cff';
    ctx.fillRect(0, 0, cw, ch);
  }
  ctx.restore();
}
