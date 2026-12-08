// Touch the preview to move and scale (CapCut-style): a finger on the Arabic moves the text block, on the
// translation or the surah name + reference just that one, elsewhere the background; two fingers (or the mouse wheel) scale. When the layer has
// keyframes, each move sets the keyframe at the playhead. The renderer keeps the text legible and
// inside the frame's text area (rule 6), so a drag can never push it out or under the reference.
import { H, SAFE, W } from '../engine/layout';
import { placed, type Layer, type Pose } from '../engine/motion';
import type { Project } from '../engine/project';
import type { RenderInfo } from '../engine/render';

/** A layer moved by touch: the text layers, the background, or an overlay (`ov:{id}`). */
export type TouchLayer = Layer | `ov:${string}`;
const ovId = (l: TouchLayer) => (l.startsWith('ov:') ? l.slice(3) : null);

export interface TouchOptions {
  canvas: HTMLCanvasElement;
  project: () => Project;
  time: () => number;
  info: () => RenderInfo;
  /** Touch editing is possible now (a reel is loaded; not exporting, watching or picking a colour). */
  enabled: () => boolean;
  layer: () => TouchLayer | null;
  select: (l: TouchLayer | null) => void;
  /** An overlay placed (moved / scaled) at the playhead. */
  overlayPlaced: (id: string, p: Pose) => void;
  onStart: () => void; // pause playback
  live: () => void; // redraw while moving
  done: () => void; // a move finished: record it
  hint: (what: 'bg-zoom') => void; // the background fills the frame: zoom in before it can move
  /** The user's own mark dragged: centre across the safe width (0–1) and top or bottom strip. */
  markMove: (x: number, top: boolean, live: boolean) => void;
  /** The small Monaya mark dragged along its line: centre across the safe width (0–1). */
  wmMove: (x: number, live: boolean) => void;
}

export function attachTouch(o: TouchOptions) {
  const c = o.canvas;
  const pts = new Map<number, { x: number; y: number }>();
  // corner: resizing by a corner handle (distance from the box's centre); move: one finger or a pinch.
  let g: { layer: TouchLayer; pose: Pose; x: number; y: number; d: number; moved: boolean; corner?: { cx: number; cy: number; d0: number } } | null = null;
  let centred = false; // the text sits on the frame's vertical centre line (snapped)
  // Dragging the user's own mark: where the finger took hold of it (offset from its centre).
  let mk: { id: number; dx: number; moved: boolean; x0: number; y0: number; wm: boolean } | null = null;
  const hit = (r: { x0: number; y0: number; x1: number; y1: number } | null | undefined, x: number, y: number, pad: number) =>
    r && x >= r.x0 - pad && x <= r.x1 + pad && y >= r.y0 - pad && y <= r.y1 + pad ? r : null;
  // The mark under the finger: one it is right on first, else the nearest within a thumb's reach.
  const markAt = (x: number, y: number) => {
    const all = [{ r: o.info().mark, wm: false }, { r: o.info().wm, wm: true }];
    for (const pad of [0, 16 * unit()]) {
      const found = all.filter((c) => hit(c.r, x, y, pad))
        .sort((a, b) => Math.hypot(x - (a.r!.x0 + a.r!.x1) / 2, y - (a.r!.y0 + a.r!.y1) / 2) - Math.hypot(x - (b.r!.x0 + b.r!.x1) / 2, y - (b.r!.y0 + b.r!.y1) / 2));
      if (found.length) return { r: found[0].r!, wm: found[0].wm };
    }
    return null;
  };
  const markPlace = (x: number, y: number, live: boolean) => {
    const nx = Math.min(1, Math.max(0, (x - SAFE.x0) / (SAFE.x1 - SAFE.x0)));
    const snapped = Math.abs(nx - 0.5) < 0.02 ? 0.5 : nx;
    if (mk?.wm) o.wmMove(snapped, live);
    else o.markMove(snapped, y < H / 2, live);
  };
  /** Frame units per CSS pixel (handles and snaps are sized for a thumb, not for the frame). */
  const unit = () => W / Math.max(1, c.getBoundingClientRect().width);
  const boxOf = (l: TouchLayer) => layerBox(l, o.info());
  /** A corner handle of the selected layer under the finger. */
  const cornerAt = (x: number, y: number) => {
    const l = o.layer();
    const b = l && boxOf(l);
    if (!l || !b) return null;
    const tol = 26 * unit();
    for (const [cx, cy] of [[b.x0, b.y0], [b.x1, b.y0], [b.x0, b.y1], [b.x1, b.y1]]) {
      if (Math.hypot(x - cx, y - cy) <= tol) {
        const mx = (b.x0 + b.x1) / 2, my = (b.y0 + b.y1) / 2;
        return { layer: l, cx: mx, cy: my, d0: Math.max(1, Math.hypot(x - mx, y - my)) };
      }
    }
    return null;
  };

  const frameXY = (e: PointerEvent | WheelEvent) => {
    const r = c.getBoundingClientRect();
    return { x: ((e.clientX - r.left) / r.width) * W, y: ((e.clientY - r.top) / r.height) * H };
  };
  // The finger's layer: the surah name + reference, the translation, the Arabic (the whole block),
  // else the background. Exact hits first, then within a thumb's reach.
  const layerAt = (x: number, y: number): TouchLayer => {
    const inf = o.info();
    const order: [TouchLayer, typeof inf.text | undefined][] = [['title', inf.title], ['en', inf.en], ['text', inf.ar ?? inf.text]];
    // Overlays on screen now, the top-most first (under the Quran text, so after it).
    const tm = o.time();
    for (const ov of [...(o.project().overlays ?? [])].reverse()) if (tm >= ov.from && tm <= ov.to) order.push([`ov:${ov.id}`, inf.overlays?.get(ov.id)?.rect]);
    for (const pad of [0, 24]) for (const [l, r] of order) if (hit(r, x, y, pad)) return l;
    return hit(inf.text, x, y, 24) ? 'text' : 'bg';
  };
  const shown = (l: TouchLayer) => {
    const inf = o.info();
    const id = ovId(l);
    return (id ? inf.overlays?.get(id)?.pose : l === 'text' ? inf.textPose : l === 'en' ? inf.enPose : l === 'title' ? inf.titlePose : inf.bgPose) ?? { x: 0, y: 0, s: 1 };
  };
  const centre = () => {
    const [a, b] = [...pts.values()];
    return b ? { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2, d: Math.hypot(a.x - b.x, a.y - b.y) } : { ...a, d: 0 };
  };
  /** Start (or restart, when a finger is added or lifted) from the pose on screen now. */
  const begin = (layer: TouchLayer, moved: boolean) => {
    const m = centre();
    g = { layer, pose: { ...shown(layer) }, x: m.x, y: m.y, d: m.d, moved };
  };
  let bgHint = false;
  const apply = (layer: TouchLayer, raw: Pose) => {
    // Keep what is drawn: the text legible and inside its area, the background covering the frame.
    // The text snaps to the frame's centre line (a light tick on phones that vibrate).
    const near = layer !== 'bg' && Math.abs(raw.x) < 14 * unit();
    if (near !== centred) { centred = near; if (near) navigator.vibrate?.(8); }
    const q = near ? { ...raw, x: 0 } : raw;
    const inf = o.info();
    const id = ovId(layer);
    if (id) {
      const ov = inf.overlays?.get(id);
      if (ov) o.overlayPlaced(id, ov.fit(q));
      o.live();
      return;
    }
    const p = layer === 'text' ? inf.fitText(q) : layer === 'en' ? (inf.fitEn ?? ((v: Pose) => v))(q)
      : layer === 'title' ? (inf.fitTitle ?? ((v: Pose) => v))(q) : inf.fitBg(raw);
    if (layer === 'bg' && p.s < 1.001 && Math.hypot(raw.x, raw.y) > 40 && !bgHint) {
      bgHint = true;
      o.hint('bg-zoom');
    }
    const pr = o.project();
    const l = layer as Layer;
    pr.motion = { ...pr.motion, [l]: placed(pr.motion?.[l], o.time(), p) };
    o.live();
  };

  c.addEventListener('pointerdown', (e) => {
    if (!o.enabled()) return;
    const at = frameXY(e);
    if (pts.size === 0 && !mk) {
      const hitMark = markAt(at.x, at.y);
      if (hitMark) {
        const r = hitMark.r;
        mk = { id: e.pointerId, dx: at.x - (r.x0 + r.x1) / 2, moved: false, x0: at.x, y0: at.y, wm: hitMark.wm };
        c.setPointerCapture(e.pointerId);
        return;
      }
    }
    if (mk) return;
    pts.set(e.pointerId, at);
    c.setPointerCapture(e.pointerId);
    if (pts.size === 1) {
      const k = cornerAt(at.x, at.y);
      if (k) {
        begin(k.layer, false);
        g!.corner = { cx: k.cx, cy: k.cy, d0: k.d0 };
        return;
      }
      // A finger on the selected layer keeps it; otherwise the layer under the finger.
      const sel = o.layer();
      const under = layerAt(at.x, at.y);
      const onSel = sel && sel !== 'bg' && (!ovId(sel) || (o.time() >= (o.project().overlays?.find((x) => x.id === ovId(sel))?.from ?? 1e9) && o.time() <= (o.project().overlays?.find((x) => x.id === ovId(sel))?.to ?? -1)))
        && hit(layerBox(sel, o.info()), at.x, at.y, 24);
      begin(onSel ? sel : sel === 'bg' && under === 'bg' ? 'bg' : under, false);
    } else if (g) begin(g.layer, g.moved);
  });
  c.addEventListener('pointermove', (e) => {
    if (mk && e.pointerId === mk.id) {
      const at = frameXY(e);
      if (!mk.moved && Math.hypot(at.x - mk.x0, at.y - mk.y0) < 12 * unit()) return;
      if (!mk.moved) { mk.moved = true; o.onStart(); }
      markPlace(at.x - mk.dx, at.y, true);
      return;
    }
    if (!g || !pts.has(e.pointerId)) return;
    pts.set(e.pointerId, frameXY(e));
    const m = centre();
    const dx = m.x - g.x, dy = m.y - g.y;
    if (!g.moved) {
      if (Math.hypot(dx, dy) < 12 && pts.size < 2) return;
      g.moved = true;
      o.onStart();
      if (o.layer() !== g.layer) o.select(g.layer);
    }
    if (g.corner && pts.size === 1) {
      // Corner handle: scale about the box's centre by how far the finger is from it.
      const k = Math.hypot(m.x - g.corner.cx, m.y - g.corner.cy) / g.corner.d0;
      return apply(g.layer, { ...g.pose, s: g.pose.s * k });
    }
    const s = pts.size > 1 && g.d > 0 ? g.pose.s * (m.d / g.d) : g.pose.s;
    apply(g.layer, { x: g.pose.x + dx, y: g.pose.y + dy, s });
  });
  const end = (e: PointerEvent) => {
    if (mk && e.pointerId === mk.id) {
      const was = mk;
      if (was.moved) { const at = frameXY(e); markPlace(at.x - was.dx, at.y, false); }
      mk = null;
      return;
    }
    if (!pts.delete(e.pointerId) || !g) return;
    if (pts.size) return begin(g.layer, g.moved); // one finger left: carry on moving with it
    const was = g;
    g = null;
    centred = false;
    if (was.moved) o.done();
    else o.select(o.layer() === was.layer ? null : was.layer); // a tap selects (or lets go of) a layer
  };
  c.addEventListener('pointerup', end);
  c.addEventListener('pointercancel', end);

  // Desktop: the wheel scales the selected layer (or the one under the pointer).
  let wheelTimer = 0;
  c.addEventListener('wheel', (e) => {
    if (!o.enabled()) return;
    e.preventDefault();
    const at = frameXY(e);
    const layer = o.layer() ?? layerAt(at.x, at.y);
    if (o.layer() !== layer) o.select(layer);
    o.onStart();
    const p = shown(layer);
    apply(layer, { ...p, s: p.s * (e.deltaY < 0 ? 1.04 : 1 / 1.04) });
    clearTimeout(wheelTimer);
    wheelTimer = window.setTimeout(() => o.done(), 300);
  }, { passive: false });

  return {
    /** While something is being moved: show the guides (safe area, centre line). */
    guides: () => (g?.moved ? { layer: g.layer, centred } : mk?.moved ? { layer: 'mark' as const, centred: false } : null),
  };
}

/** Guides while moving (preview only): the title-safe area the text keeps to, and the centre line. */
export function drawGuides(ctx: CanvasRenderingContext2D, centred: boolean) {
  const px = (devicePixelRatio || 1) / (Math.hypot(ctx.getTransform().a, ctx.getTransform().b) || 1);
  ctx.save();
  ctx.lineWidth = 1 * px;
  ctx.setLineDash([6 * px, 6 * px]);
  ctx.strokeStyle = 'rgba(255,255,255,0.35)';
  ctx.strokeRect(SAFE.x0, SAFE.y0, SAFE.x1 - SAFE.x0, SAFE.y1 - SAFE.y0);
  ctx.setLineDash([]);
  ctx.strokeStyle = centred ? 'rgba(242,196,107,0.95)' : 'rgba(255,255,255,0.25)';
  ctx.lineWidth = (centred ? 2 : 1) * px;
  ctx.beginPath();
  ctx.moveTo(W / 2, 0);
  ctx.lineTo(W / 2, H);
  ctx.stroke();
  ctx.restore();
}

/** A layer's box as drawn (frame units). */
function layerBox(l: TouchLayer, info: RenderInfo) {
  const id = ovId(l);
  if (id) return info.overlays?.get(id)?.rect ?? null;
  return l === 'text' ? info.text : l === 'en' ? info.en ?? null : l === 'title' ? info.title ?? null : { x0: 0, y0: 0, x1: W, y1: H };
}

/** The selection frame drawn over the preview only (never exported). */
export function drawSelection(ctx: CanvasRenderingContext2D, layer: TouchLayer, info: RenderInfo) {
  const px = (devicePixelRatio || 1) / (Math.hypot(ctx.getTransform().a, ctx.getTransform().b) || 1); // one CSS pixel
  const r = layerBox(layer, info);
  if (!r) return;
  const inset = layer === 'bg' ? 3 * px : 0;
  ctx.save();
  ctx.lineWidth = 2 * px;
  ctx.strokeStyle = 'rgba(255,255,255,0.95)';
  ctx.shadowColor = 'rgba(0,0,0,0.5)';
  ctx.shadowBlur = 4;
  ctx.setLineDash([6 * px, 4 * px]);
  ctx.strokeRect(r.x0 + inset, r.y0 + inset, r.x1 - r.x0 - 2 * inset, r.y1 - r.y0 - 2 * inset);
  ctx.setLineDash([]);
  // Corner handles (drag one to resize), a thumb's reach around each.
  ctx.fillStyle = '#fff';
  const k = 6 * px, pad = layer === 'bg' ? k + 3 * px : 0;
  for (const [x, y] of [[r.x0, r.y0], [r.x1, r.y0], [r.x0, r.y1], [r.x1, r.y1]]) {
    ctx.beginPath();
    ctx.arc(x + (x === r.x0 ? pad : -pad), y + (y === r.y0 ? pad : -pad), k, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}
