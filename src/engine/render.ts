// The one pure render function: draws the frame at time t. Used by the live preview and the
// exporter alike, so preview = export. All coordinates are in logical 1080×1920 units; the caller
// sets the canvas transform for the output size.
import { bloom, bokeh, caustics, leak, mist, motes, rain, ripple, snow, touchLevel, type Touch } from './touches';
import { gpuFinish, type Finish, type FinishLayer } from './gpu';
import { put, roundK, sprite } from './textCache';
import type { BackgroundMedia } from './backgrounds';
import { drawText, pxScale, setTextShadow, type Highlight } from './effects';
import { drawScenes, sceneSpans } from './scenes';
import { tajweedLines } from './tajweed';
import { breathAt, darken, drift, shade, soften } from './cinema';
import { AR_LINE, AR_SIZE_MIN, EN_LINE, EN_MIN, FONT_AR, FONT_EN, FONT_NAME, FONT_UI, H, SAFE, setFrame, TITLE_SIZES, titleBlock, W, type Fit } from './layout';
import { knockedLogo, logoImage, markFx, markPose, markShown, MARK_FONT, type Mark } from './mark';
import { drawOverlays, type OverlayInfo } from './overlays';
import { drawAdjust, hasAdjust } from './adjust';
import { fitBgPose, fitFreePose, fitTextPose, IDENTITY, poseAt, posedRect, type Pose, type Rect } from './motion';
import { darkK, GRADES, GRAIN_DEFAULT, SCRIM_STRENGTH, VIGNETTE_DEFAULT } from './moods';
import type { Project } from './project';
import { reference } from '../data/quran';
import { reciterCredit } from '../data/reciters';
import type { TimedNote } from './segments';
import type { Timeline, TimedAyah, TimedEvent } from './timeline';

const clamp01 = (x: number) => Math.min(1, Math.max(0, x));
const easeOut = (x: number) => 1 - (1 - x) ** 3;
const smooth = (x: number) => x * x * (3 - 2 * x);
/** Where the text block sits in its free space (0 top … 1 bottom). */
const TEXT_POS = { upper: 0.2, center: 0.5, lower: 0.8 } as const;

function drawGrade(ctx: CanvasRenderingContext2D, grade: Project['grade'], amount = 1) {
  if (amount <= 0.001) return;
  ctx.globalAlpha = amount;
  for (const [op, color] of GRADES[grade]?.layers ?? []) {
    ctx.globalCompositeOperation = op;
    ctx.fillStyle = color;
    ctx.fillRect(0, 0, W, H);
  }
  ctx.globalCompositeOperation = 'source-over';
  ctx.globalAlpha = 1;
}

function drawScrim(ctx: CanvasRenderingContext2D, k: number) {
  // Legibility scrim (always on, rule 6): overall darken plus deeper bands behind header, text and footer.
  const a = (x: number) => `rgba(0,0,0,${Math.min(0.9, x * k).toFixed(3)})`;
  ctx.fillStyle = a(0.22);
  ctx.fillRect(0, 0, W, H);
  const g = ctx.createLinearGradient(0, 0, 0, H);
  g.addColorStop(0, a(0.45));
  g.addColorStop(0.16, a(0.05));
  g.addColorStop(0.3, a(0.25));
  g.addColorStop(0.7, a(0.25));
  g.addColorStop(0.86, a(0.05));
  g.addColorStop(1, a(0.5));
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, W, H);
}

/** Vignette: the frame's edges darken softly (over the background, under the text). */
function drawVignette(ctx: CanvasRenderingContext2D, amount = VIGNETTE_DEFAULT) {
  const g = ctx.createRadialGradient(W / 2, H / 2, Math.min(W, H) * (0.45 - amount * 0.2), W / 2, H / 2, Math.hypot(W, H) / 2);
  g.addColorStop(0, 'rgba(0,0,0,0)');
  g.addColorStop(1, `rgba(0,0,0,${Math.min(0.95, amount * 1.1).toFixed(3)})`);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, W, H);
}

/** Film grain: a fixed noise tile moved to a new place 12 times a second (pure in t, so preview = export). */
let grainTile: HTMLCanvasElement | null = null;
const grainOffset = (t: number) => { const step = Math.floor(t * 12); return [-((step * 97) % 256), -((step * 57) % 256)] as const; };
function grain(): HTMLCanvasElement {
  if (!grainTile) {
    grainTile = document.createElement('canvas');
    grainTile.width = grainTile.height = 256;
    const g = grainTile.getContext('2d')!;
    const img = g.createImageData(256, 256);
    let seed = 7;
    const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
    for (let i = 0; i < img.data.length; i += 4) {
      const v = rnd() * 255;
      img.data[i] = img.data[i + 1] = img.data[i + 2] = v;
      img.data[i + 3] = 255;
    }
    g.putImageData(img, 0, 0);
  }
  return grainTile;
}
function drawGrain(ctx: CanvasRenderingContext2D, t: number, amount = GRAIN_DEFAULT) {
  const grainTile = grain();
  const [ox, oy] = grainOffset(t);
  ctx.save();
  ctx.globalCompositeOperation = 'overlay';
  ctx.globalAlpha = 0.14 * amount;
  const pat = ctx.createPattern(grainTile, 'repeat')!;
  ctx.translate(ox, oy);
  ctx.fillStyle = pat;
  ctx.fillRect(-ox, -oy, W, H);
  ctx.restore();
}

/** Collects consecutive finishing layers and draws them in one GPU pass when that saves work, else
 *  each in Canvas 2D exactly as before (same order, same formulas: preview = export either way). */
const rgba = (c: string): [number, number, number, number] => {
  const m = /rgba?\(([^)]+)\)/.exec(c);
  const v = m ? m[1].split(',').map(Number) : [0, 0, 0, 1];
  return [v[0] / 255, v[1] / 255, v[2] / 255, v[3] ?? 1];
};
const MODES: Partial<Record<GlobalCompositeOperation, 1 | 2 | 3>> = { 'source-over': 1, 'soft-light': 2, saturation: 3 };
class Finisher {
  private f: Finish = {};
  private steps: (() => void)[] = []; // the same layers in Canvas 2D
  private passes = 0; // full-screen 2D passes they would take
  private heavy = false; // a costly 2D layer (water, bloom, grain)
  constructor(private ctx: CanvasRenderingContext2D, private t: number) {}
  ripple() { this.f.ripple = { t: this.t, amp: 6 }; this.steps.push(() => ripple(this.ctx, this.t)); this.heavy = true; }
  grade(g: Project['grade'], amount: number) {
    const layers = amount > 0.001 ? GRADES[g]?.layers ?? [] : [];
    if (!layers.length) return;
    const fl: FinishLayer[] = [];
    for (const [op, color] of layers) {
      const mode = MODES[op];
      const [r, gg, b, a] = rgba(color);
      if (!mode || fl.length >= 2) { this.flush(); drawGrade(this.ctx, g, amount); return; }
      fl.push({ mode, rgb: [r, gg, b], a: a * amount });
    }
    this.f.grade = fl;
    this.steps.push(() => drawGrade(this.ctx, g, amount));
    this.passes += fl.length;
  }
  bloom() { this.f.bloom = true; this.steps.push(() => bloom(this.ctx)); this.heavy = true; }
  vignette(amount = VIGNETTE_DEFAULT) {
    this.f.vignette = { a: Math.min(0.95, amount * 1.1), r0: Math.min(W, H) * (0.45 - amount * 0.2), r1: Math.hypot(W, H) / 2 };
    this.steps.push(() => drawVignette(this.ctx, amount));
    this.passes++;
  }
  grain(amount = GRAIN_DEFAULT) {
    const [ox, oy] = grainOffset(this.t);
    this.f.grain = { a: 0.14 * amount, ox, oy, tile: grain() };
    this.steps.push(() => drawGrain(this.ctx, this.t, amount));
    this.heavy = true;
  }
  scrim(k: number) { this.f.scrim = k; this.steps.push(() => drawScrim(this.ctx, k)); this.passes += 2; }
  dark(k: number) {
    if (k < 0.004) return;
    this.f.dark = k;
    this.steps.push(() => darken(this.ctx, k));
    this.passes++;
  }
  flush() {
    if (!this.steps.length) return;
    // Uploading the picture to the graphics chip and back costs about three plain passes.
    const gpu = (this.heavy || this.passes >= 4) && gpuFinish(this.ctx, this.f, W, H);
    if (!gpu) for (const s of this.steps) s();
    this.f = {};
    this.steps = [];
    this.passes = 0;
    this.heavy = false;
  }
}

/** The word being recited at t inside event ev, placed on its line (null between words or without timings: rule 8). */
function highlightAt(a: TimedAyah, ev: TimedEvent, t: number, color: string): Highlight | null {
  if (!a.seq || !ev.ar.counts) return null;
  let cur: [number, number, number] | null = null;
  for (const r of a.seq) {
    if (r[1] > t) break;
    cur = r;
  }
  // A word stays lit through a short breath after it, then goes out until the next word.
  if (!cur || cur[0] < ev.first || cur[0] > ev.last || (cur[2] > cur[1] && t > cur[2] + 0.35)) return null;
  let at = ev.first;
  for (let line = 0; line < ev.ar.counts.length; line++) {
    const n = ev.ar.counts[line];
    if (cur[0] < at + n) {
      return { line, before: a.words.slice(at, cur[0]).join(' '), word: a.words[cur[0]], color, alpha: Math.min(1, (t - cur[1]) / 0.12) };
    }
    at += n;
  }
  return null;
}

/** When each token of the event's lines starts being recited (reading order), for the 'recite'
 *  effect. Only real word timings (rule 8): without them, null (the words then come in one by one). */
export function wordStarts(a: TimedAyah, ev: TimedEvent): number[] | null {
  if (!a.seq || !ev.ar.counts) return null;
  const first = new Map<number, number>();
  for (const r of a.seq) if (r[1] >= ev.start - 0.05 && !first.has(r[0])) first.set(r[0], r[1]);
  const out: number[] = [];
  let idx = ev.first, last = ev.start;
  ev.ar.lines.forEach((line, li) => {
    const n = line.split(' ').filter(Boolean).length;
    for (let k = 0; k < n; k++) {
      if (k < ev.ar.counts![li]) { last = Math.max(last, first.get(idx) ?? last); idx++; }
      out.push(last);
    }
  });
  return out;
}

/** 'recite': the translation is uncovered at the pace of the recitation (its words spread evenly from
 *  the first recited word to the last), never ahead of the reciter. Pacing only: a translation's words
 *  do not match the Arabic one to one, so this is never shown as word sync. */
export function enPacing(lines: string[], ar: number[] | null, start: number, end: number): number[] | null {
  if (!ar || !ar.length) return null;
  const a = Math.max(start, ar[0]), z = Math.min(end - 0.6, ar[ar.length - 1]);
  if (z <= a) return null;
  const n = lines.reduce((s, l) => s + l.split(' ').filter(Boolean).length, 0);
  return Array.from({ length: n }, (_, i) => a + ((z - a) * i) / Math.max(1, n - 1));
}

function ayahAt(tl: Timeline, t: number): TimedAyah | null {
  return tl.ayat.find((a) => t >= a.start && t < a.end) ?? null;
}

const itemAt = <T extends { start: number; end: number }>(items: T[], t: number) => items.find((g) => t >= g.start && t < g.end) ?? null;

/** The text shown last before t (or the first text, before any), with its translation. */
function nearestText(tl: Timeline, t: number): { ar: Fit; en: Fit | null } {
  let best: { ar: Fit; en: Fit | null } | null = null;
  for (const a of tl.ayat) {
    for (const e of a.events) {
      if (best && e.start > t) return best;
      best = { ar: e.ar, en: e.en ?? itemAt(a.enPages, e.start) ?? a.enPages[0] ?? null };
    }
  }
  return best!;
}

/** Ayah whose surah name + reference the header shows: the current one, or the nearest during lead-in/gaps/tail. */
function headerAyah(tl: Timeline, t: number): TimedAyah {
  let cur = tl.ayat[0];
  for (const a of tl.ayat) if (t >= a.start - 0.15) cur = a;
  return cur;
}

/** Multi-segment reels: the note card at t (a guest's name and dua) with its opacity. */
function noteAt(tl: Timeline, t: number): { note: TimedNote; alpha: number } | null {
  const n = tl.notes.find((x) => t >= x.start && t < x.end);
  return n ? { note: n, alpha: smooth(clamp01(Math.min((t - n.start) / 0.6, (n.end - t) / 0.6))) } : null;
}

/** A note card: the guest's name, the ayah they chose, and their dua as their own words — UI fonts,
 *  quoted and attributed, never like the ayah. */
function drawNote(ctx: CanvasRenderingContext2D, n: TimedNote, alpha: number, project: Project) {
  const c = project.colors.title;
  setTextShadow(ctx, c);
  ctx.fillStyle = c;
  ctx.direction = 'ltr';
  const max = W * 0.8;
  ctx.font = `italic 46px ${FONT_EN}`;
  const dua = n.dua ? wrap(ctx, `“${n.dua}”`.split(' '), max) : [];
  const h = 70 + 56 + (dua.length ? 60 + dua.length * 64 + 60 : 0);
  let y = H * 0.47 - h / 2 + (1 - alpha) * 12;
  ctx.globalAlpha = alpha;
  ctx.font = `600 64px ${FONT_UI}`;
  ctx.fillText(n.name, W / 2, y + 35, max);
  ctx.globalAlpha = alpha * 0.85;
  ctx.font = `500 34px ${FONT_UI}`;
  ctx.fillText(`chose ${n.ref}`, W / 2, y + 70 + 28, max);
  y += 126;
  if (dua.length) {
    ctx.save();
    ctx.shadowColor = 'transparent';
    ctx.globalAlpha = alpha * 0.5;
    ctx.fillRect(W / 2 - 80, y + 29, 160, 2);
    ctx.restore();
    y += 60;
    ctx.globalAlpha = alpha;
    ctx.font = `italic 46px ${FONT_EN}`;
    for (const l of dua) { ctx.fillText(l, W / 2, y + 32); y += 64; }
    ctx.globalAlpha = alpha * 0.75;
    ctx.font = `500 28px ${FONT_UI}`;
    ctx.fillText(`a dua in ${n.name}’s own words`, W / 2, y + 40, max);
  }
  ctx.globalAlpha = 1;
}

/** Opacity of the ending: its lines fade in once the ayah has left (the quiet time after the last word). */
function cardAt(tl: Timeline, t: number): { kind: 'outro'; alpha: number } | null {
  const s = tl.duration - tl.outro;
  if (tl.outro > 0 && t >= s) return { kind: 'outro', alpha: easeOut(clamp01((t - s) / 0.9)) };
  return null;
}

/** The ending's lines, centred over the background; the surah name + reference stay in their place
 *  (rule 2). Several surahs (a segmented reel): the reel's title (and date) instead. */
function drawCard(ctx: CanvasRenderingContext2D, alpha: number, project: Project, tl: Timeline) {
  const c = project.colors.title;
  if (tl.segmented) {
    setTextShadow(ctx, c);
    ctx.fillStyle = c;
    ctx.direction = 'ltr';
    const cl = project.closing;
    if (cl) {
      ctx.font = `italic 68px ${FONT_EN}`;
      const title = wrap(ctx, cl.title.split(' '), W * 0.8);
      const lh = 88;
      let y = H * 0.46 - ((title.length + cl.names.length * 0.7) * lh) / 2 + (1 - alpha) * 16;
      ctx.globalAlpha = alpha;
      for (const l of title) { ctx.fillText(l, W / 2, y + lh / 2); y += lh; }
      ctx.save();
      ctx.shadowColor = 'transparent';
      ctx.globalAlpha = alpha * 0.55;
      ctx.fillRect(W / 2 - 90, y + 14, 180, 2);
      ctx.restore();
      y += 30;
      ctx.globalAlpha = alpha * 0.85;
      ctx.font = `500 38px ${FONT_UI}`;
      for (const n of cl.names) { ctx.fillText(n, W / 2, y + 30, W * 0.84); y += lh * 0.7; }
    }
    ctx.globalAlpha = 1;
    return;
  }
  const top = H * 0.4 + (1 - alpha) * 16;
  setTextShadow(ctx, c);
  ctx.fillStyle = c;
  ctx.direction = 'ltr';
  const notes: string[] = [];
  if (project.series) notes.push(`Part ${project.series.part} of ${project.series.of}`);
  if (project.showTranslation) notes.push(project.translationMode === 'words' ? 'Word meanings: Quran.com' : `Translation: ${tl.translation.credit}`);
  ctx.globalAlpha = alpha * 0.85;
  ctx.font = `500 32px ${FONT_UI}`;
  notes.forEach((x, i) => ctx.fillText(x, W / 2, top + i * 54));
  const closing = project.closing ?? (project.dedication ? { title: project.dedication, names: [] } : null);
  if (closing) drawClosing(ctx, closing, top + notes.length * 54 + 20, alpha);
  ctx.globalAlpha = 1;
}

/** Words → lines no wider than `max` (a single over-long word gets its own line). */
function wrap(ctx: CanvasRenderingContext2D, words: string[], max: number, sep = ' '): string[] {
  const lines: string[] = [];
  let line = '';
  for (const w of words) {
    const next = line ? `${line}${sep}${w}` : w;
    if (line && ctx.measureText(next).width > max) {
      lines.push(line);
      line = w;
    } else line = next;
  }
  if (line) lines.push(line);
  return lines;
}

/** The closing card's extra lines (Khatm reel): a title and the members' names, inside the title-safe
 *  area (rule 6), getting smaller as needed but never below a legible 24 px. User text, UI font. */
function drawClosing(ctx: CanvasRenderingContext2D, c: NonNullable<Project['closing']>, top: number, alpha: number) {
  const max = W * 0.84;
  const bottom = H * 0.95 - 20;
  for (let size = 38; size >= 24; size -= 2) {
    ctx.font = `italic ${size + 4}px ${FONT_EN}`;
    const title = c.title ? wrap(ctx, c.title.split(' '), max) : [];
    ctx.font = `500 ${size}px ${FONT_UI}`;
    const lh = size * 1.45;
    const fits = (names: string[]) => top + (title.length + names.length) * lh + (title.length && names.length ? lh * 0.5 : 0) <= bottom;
    let names = wrap(ctx, c.names, max, '  ·  ');
    if (!fits(names) && size > 24) continue;
    // Still too many at the smallest size: as many names as fit, then "and N more".
    for (let n = c.names.length - 1; !fits(names) && n > 0; n--) names = wrap(ctx, [...c.names.slice(0, n), `and ${c.names.length - n} more`], max, '  ·  ');
    let y = top + lh / 2;
    ctx.globalAlpha = alpha;
    ctx.font = `italic ${size + 4}px ${FONT_EN}`;
    for (const l of title) { ctx.fillText(l, W / 2, y); y += lh; }
    if (title.length) y += lh * 0.5;
    ctx.globalAlpha = alpha * 0.9;
    ctx.font = `500 ${size}px ${FONT_UI}`;
    for (const l of names) { ctx.fillText(l, W / 2, y); y += lh; }
    return;
  }
}

/** What the preview needs to know about a drawn frame (for moving things by touch). */
export interface RenderInfo {
  text: Rect | null; // the text block as drawn (after its pose), frame units
  textPose: Pose;
  bgPose: Pose;
  /** The pose that would be drawn for a requested one (kept legible and inside the frame). */
  fitText: (p: Pose) => Pose;
  fitBg: (p: Pose) => Pose;
  /** The Arabic and the translation as drawn (frame units), and the translation's own move. */
  ar?: Rect | null;
  en?: Rect | null;
  enPose?: Pose;
  fitEn?: (p: Pose) => Pose;
  /** Each overlay as drawn (for touch), by id. */
  overlays?: Map<string, OverlayInfo>;
  /** The surah name + reference as drawn, its own move and the pose that would be drawn for one. */
  title?: Rect | null;
  titlePose?: Pose;
  fitTitle?: (p: Pose) => Pose;
  /** The user's own mark as drawn (frame units), or null. */
  mark?: Rect | null;
  /** The small Monaya mark as drawn (frame units), or null. */
  wm?: Rect | null;
}

/** The user's own watermark in its strip (the layout keeps it clear of the text: rule 6). Placed at a
 *  corner / the centre, or where it was dragged (`x`), always inside the title-safe width. Returns
 *  the drawn rectangle (for touch). */
function drawMark(ctx: CanvasRenderingContext2D, m: Mark, box: { y: number; h: number }, t: number, end: number): Rect | null {
  const fx = markFx(m, t, end);
  const pose = markPose(m, t);
  const k = pose?.s ?? 1; // keyframed size (≤ 1: the strip is sized for the largest)
  let w = 0, hh = box.h * k;
  let img: CanvasImageSource | null = null;
  const fontPx = Math.round(MARK_FONT * m.size * k);
  if (m.kind === 'logo') {
    const raw = logoImage(m.logo);
    if (!raw || !raw.width || !raw.height) return null;
    img = (m.knock && m.logo && knockedLogo(m.logo)) || raw;
    w = Math.min((hh * raw.width) / raw.height, W * 0.4);
    hh = (w * raw.height) / raw.width;
  } else {
    ctx.save();
    ctx.font = `600 ${fontPx}px ${FONT_UI}`;
    w = Math.min(ctx.measureText(m.text).width, W * 0.6);
    hh = fontPx * 1.3;
    ctx.restore();
  }
  const left = m.pos === 'tl' || m.pos === 'bl', mid = m.pos === 'bc';
  const cxAt = pose ? pose.x : m.x;
  let x0 = cxAt !== undefined ? SAFE.x0 + cxAt * (SAFE.x1 - SAFE.x0) - w / 2 : left ? SAFE.x0 + 8 : mid ? W / 2 - w / 2 : SAFE.x1 - 8 - w;
  x0 = Math.min(Math.max(x0, SAFE.x0), SAFE.x1 - w);
  const rect = { x0, y0: box.y + (box.h - hh) / 2, x1: x0 + w, y1: box.y + (box.h + hh) / 2 };
  if (fx.a <= 0.001) return rect;
  ctx.save();
  // Effects stay inside the mark's own strip and the safe width (rule 6).
  ctx.beginPath();
  ctx.rect(SAFE.x0, box.y - 4, SAFE.x1 - SAFE.x0, box.h + 8);
  ctx.clip();
  ctx.globalAlpha = m.opacity * fx.a;
  // Grows / shrinks from the side it sits against, so a larger moment still fits the safe width.
  const ox = rect.x0 <= SAFE.x0 + 12 ? rect.x0 : rect.x1 >= SAFE.x1 - 12 ? rect.x1 : (rect.x0 + rect.x1) / 2;
  const cy = (rect.y0 + rect.y1) / 2;
  ctx.translate(ox + fx.dx, cy);
  ctx.scale(fx.s, fx.s);
  ctx.translate(-ox, -cy);
  if (img) {
    ctx.shadowColor = 'rgba(0,0,0,0.35)';
    ctx.shadowBlur = 8 * Math.hypot(ctx.getTransform().a, ctx.getTransform().b);
    ctx.drawImage(img, rect.x0, rect.y0, w, hh);
  } else {
    setTextShadow(ctx, '#ffffff');
    ctx.fillStyle = '#ffffff';
    ctx.direction = 'ltr';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.font = `600 ${fontPx}px ${FONT_UI}`;
    ctx.fillText(m.text, x0, cy, W * 0.6);
  }
  ctx.restore();
  return rect;
}

/** `media[i]` is the decoded background of `project.scenes[i]` (missing while loading: black). */
/** What text shows at t and where (before any move by the user): the ayah's event, the translation (its
 *  own or a whole-ayah page) and the top of the Arabic, the translation and the name + reference. Pure;
 *  shared by render() and the phone's own renderer (src/native/studio/reelSpec.ts), so both place text alike. */
export function textPlaces(t: number, project: Project, tl: Timeline) {
  const k = TEXT_POS[project.textPos] ?? 0.5;
  const lay = tl.layout;
  const ayah = ayahAt(tl, t);
  const ev = ayah ? itemAt(ayah.events, t) : null;
  const page = ayah && !ev?.en ? itemAt(ayah.enPages, t) : null;
  const en: (Fit & { start: number; end: number }) | null = ev?.en ? { ...ev.en, start: ev.start, end: ev.end } : page;
  const arH = (x: Fit) => x.lines.length * x.size * AR_LINE;
  const enH = (x: Fit) => x.lines.length * x.size * EN_LINE;
  const place = (top: number, bottom: number, h: number) => top + (bottom - top - h) * k;

  // Where the text goes. "Below": Arabic, translation and surah name are one block, the name last;
  // between ayat it keeps the place of the text last (or next) shown, so it never jumps. Otherwise
  // text that belongs together (Arabic + its own translation) is placed as one block.
  let arTop = 0, enTop = 0, titleTop = lay.title;
  if (project.titlePos === 'below') {
    const ref = ev ? { ar: ev.ar, en } : nearestText(tl, t);
    const T = titleBlock(project.titleSize, project.surahName !== false);
    const hA = arH(ref.ar), hE = ref.en ? enH(ref.en) + 30 : 0;
    arTop = place(lay.text.top, lay.title + T, hA + hE + 30 + T);
    enTop = arTop + hA + 30;
    titleTop = arTop + hA + hE + 30;
  } else if (ev && ev.en) {
    arTop = place(lay.ar.top, lay.en.bottom, arH(ev.ar) + 30 + enH(ev.en));
    enTop = arTop + arH(ev.ar) + 30;
  } else {
    if (ev) arTop = place(lay.ar.top, lay.ar.bottom, arH(ev.ar));
    if (en) enTop = place(lay.en.top, lay.en.bottom, enH(en));
  }
  return { ayah, ev, en, page, arTop, enTop, titleTop };
}

/** Where the text block, the translation and the name + reference are drawn at t, after the user's moves
 *  (render() and the phone's engine, which takes these poses frame by frame). */
export function textLayout(ctx: CanvasRenderingContext2D, t: number, project: Project, tl: Timeline) {
  setFrame(project.format);
  const lay = tl.layout;
  const { ayah, ev, en, arTop, enTop, titleTop } = textPlaces(t, project, tl);
  const arH = (x: Fit) => x.lines.length * x.size * AR_LINE;
  const enH = (x: Fit) => x.lines.length * x.size * EN_LINE;

  // Moved / scaled by the user: the block (Arabic, translation, and the surah name when it sits below)
  // keeps inside the text area and never gets smaller than the legible minimum (rule 6).
  const T0 = titleBlock(project.titleSize, project.surahName !== false);
  let textPose = IDENTITY;
  let fitText = (p: Pose) => p, fitEn0 = (p: Pose) => p;
  let box: Rect | null = null;
  let arBox: Rect | null = null, enBox: Rect | null = null; // each as laid out, before any move
  let region: Rect = { x0: SAFE.x0, x1: SAFE.x1, y0: lay.text.top, y1: lay.text.bottom };
  if (ev || en) {
    const below = project.titlePos === 'below';
    let y0 = ev ? arTop : enTop, y1 = en ? enTop + enH(en) : arTop + (ev ? arH(ev.ar) : 0);
    if (below) y1 = titleTop + T0;
    let wA = 0, wE = 0;
    if (ev) {
      ctx.font = `${ev.ar.size}px ${FONT_AR}`;
      for (const l of ev.ar.lines) wA = Math.max(wA, ctx.measureText(l).width);
      arBox = { x0: W / 2 - wA / 2 - 8, x1: W / 2 + wA / 2 + 8, y0: arTop, y1: arTop + arH(ev.ar) };
    }
    if (en) {
      ctx.font = `${en.size}px ${lay.enFont}`;
      for (const l of en.lines) wE = Math.max(wE, ctx.measureText(l).width);
      enBox = { x0: W / 2 - wE / 2 - 8, x1: W / 2 + wE / 2 + 8, y0: enTop, y1: enTop + enH(en) };
    }
    const w = Math.max(wA, wE);
    if (!ev) y0 = enTop;
    box = { x0: W / 2 - w / 2 - 8, x1: W / 2 + w / 2 + 8, y0, y1 };
    const tr = project.motion?.text;
    region = { x0: SAFE.x0, x1: SAFE.x1, y0: lay.text.top, y1: below ? lay.title + T0 : lay.text.bottom };
    const minS = Math.max(ev ? Math.min(1, AR_SIZE_MIN / ev.ar.size) : 0, en ? Math.min(1, EN_MIN / en.size) : 0, 0.01);
    const b = box, rg = region;
    if (tr) textPose = fitTextPose(poseAt(tr, t), b, rg, minS);
    fitText = (p) => fitTextPose(p, b, rg, minS);
  }
  const tcx = W / 2, tcy = box ? (box.y0 + box.y1) / 2 : H / 2;
  // A box after the block's move (about the block's centre).
  const viaBlock = (r: Rect): Rect => ({
    x0: tcx + textPose.x + (r.x0 - tcx) * textPose.s, x1: tcx + textPose.x + (r.x1 - tcx) * textPose.s,
    y0: tcy + textPose.y + (r.y0 - tcy) * textPose.s, y1: tcy + textPose.y + (r.y1 - tcy) * textPose.s,
  });
  // The translation moved on its own, on top of the block's move: inside the text area, legible, never
  // over the Arabic (rule 6).
  const arShown = arBox && viaBlock(arBox);
  const enAt = enBox && viaBlock(enBox);
  let enPose = IDENTITY;
  let enShown = enAt;
  if (enAt && en) {
    const minE = Math.min(1, EN_MIN / Math.max(1, en.size * textPose.s));
    const avoid = arShown ? [arShown] : [];
    const rg = region;
    const fitEn = (p: Pose) => fitFreePose('en', p, enAt, rg, minE, avoid);
    const tr = project.motion?.en;
    if (tr) { enPose = fitEn(poseAt(tr, t)); enShown = posedRect(enAt, enPose); }
    fitEn0 = fitEn;
  }
  const head = headerAyah(tl, t);
  const z = TITLE_SIZES[project.titleSize];
  const nameH = project.surahName !== false ? z.name * 1.4 : 0;
  let tW = 0;
  if (nameH) { ctx.font = `${z.name}px ${FONT_NAME}`; tW = ctx.measureText(head.surah.ar).width; }
  ctx.font = `500 ${z.ref}px ${FONT_UI}`;
  tW = Math.max(tW, ctx.measureText(head.ref).width);
  const tBase: Rect = { x0: W / 2 - tW / 2 - 8, x1: W / 2 + tW / 2 + 8, y0: titleTop, y1: titleTop + nameH + z.ref * 1.4 };
  const inBlock = project.titlePos === 'below' && !!box;
  const tAt = inBlock ? viaBlock(tBase) : tBase;
  const topMark = lay.mark && lay.mark.y <= SAFE.y0 + 1;
  const foot = Math.min(SAFE.y1, lay.credit !== null ? lay.credit - 26 : Infinity, lay.watermark !== null ? lay.watermark - 22 : Infinity,
    lay.mark && !topMark ? lay.mark.y - 8 : Infinity);
  const tRegion: Rect = { x0: SAFE.x0, x1: SAFE.x1, y0: topMark && lay.mark ? lay.mark.y + lay.mark.h + 8 : SAFE.y0, y1: foot };
  const tAvoid = [arShown, enShown].filter((r): r is Rect => !!r);
  const minT = Math.min(1, 24 / Math.max(1, z.ref * ((tAt.x1 - tAt.x0) / Math.max(1, tBase.x1 - tBase.x0))));
  const fitTitle = (p: Pose) => fitFreePose('title', p, tAt, tRegion, minT, tAvoid);
  const tTrack = project.motion?.title;
  const titlePose = tTrack ? fitTitle(poseAt(tTrack, t)) : IDENTITY;
  const tShown = titlePose === IDENTITY ? tAt : posedRect(tAt, titlePose);

  return { lay, ayah, ev, en, arTop, enTop, titleTop, arH, enH, textPose, box, arBox, enBox, tcx, tcy, arShown, enAt, enPose, enShown, head, z, nameH, inBlock, tBase, tShown, titlePose, tRegion, tAvoid, fitText, fitEn: fitEn0, fitTitle, viaBlock };
}

export function render(ctx: CanvasRenderingContext2D, t: number, project: Project, tl: Timeline, media: (BackgroundMedia | undefined)[], info?: RenderInfo) {
  setFrame(project.format);
  ctx.save();
  const cine = !!project.cinema;
  const spans = sceneSpans(tl.scenes, project.transition);
  // Moved / scaled by the user (always still covering the frame).
  const bgPose = project.motion?.bg ? fitBgPose(poseAt(project.motion.bg, t), W, H) : IDENTITY;
  const posed = bgPose !== IDENTITY;
  if (posed) {
    ctx.save();
    ctx.translate(W / 2 + bgPose.x, H / 2 + bgPose.y);
    ctx.scale(bgPose.s, bgPose.s);
    ctx.translate(-W / 2, -H / 2);
  }
  if (cine) {
    // The background drifts slowly closer over the whole reel.
    const z = drift(t, tl.duration);
    ctx.save();
    ctx.translate(W / 2, H / 2);
    ctx.scale(z, z);
    ctx.translate(-W / 2, -H / 2);
    drawScenes(ctx, t, spans, project.transition, media, project.clips, project.kb !== false);
    ctx.restore();
    // Depth: the background softens while an ayah is on screen.
    const a = ayahAt(tl, t);
    if (a) soften(ctx, Math.min(smooth(clamp01((t - a.start) / 0.8)), smooth(clamp01((a.end - t) / 0.8))));
  } else drawScenes(ctx, t, spans, project.transition, media, project.clips, project.kb !== false);
  if (posed) ctx.restore();
  const lvl = (x: Touch) => touchLevel(project.touches, project.touchSpans, x, t);
  const has = (x: Touch) => lvl(x) > 0.002;
  const am = project.amounts;
  // The finishing layers in their order. Runs of them that the graphics chip can do are gathered and
  // drawn in one shader pass (gpuFinish); the rest, and every layer without WebGL2, in Canvas 2D.
  const fin = new Finisher(ctx, t);
  if (has('ripple')) fin.ripple();
  // The filter of the scene on screen (its own, else the reel's); it changes at the scene's middle of a transition.
  const sc = spans.find((x) => t < x.to - x.tOut / 2) ?? spans[spans.length - 1];
  const own = sc ? project.clips[sc.entry] : null;
  // Adjust: the scene's own contrast / saturation / warmth where set, else the reel's (background only).
  const adj = own && (own.c !== undefined || own.s !== undefined || own.w !== undefined) ? own : project.adjust;
  if (hasAdjust(adj)) { fin.flush(); drawAdjust(ctx, adj); }
  if (own?.grade) fin.grade(own.grade as Project['grade'], own.ga ?? 1);
  else fin.grade(project.grade, am?.grade ?? 1);
  if (has('bloom')) fin.bloom();
  const between = (['leak', 'bokeh', 'mist', 'rain'] as const).filter(has);
  if (between.length) {
    fin.flush();
    for (const x of between) ({ leak, bokeh, mist, rain })[x](ctx, t, lvl(x));
  }
  if (project.vignette) fin.vignette(am?.vignette);
  if (project.grain) fin.grain(am?.grain);
  fin.scrim(am?.dark !== undefined ? darkK(am.dark) : SCRIM_STRENGTH[project.scrim] ?? 1);
  // Small lights in front of the background, behind the text.
  if (has('motes') || has('snow')) {
    fin.flush();
    if (has('motes')) motes(ctx, t, lvl('motes'));
    if (has('snow')) snow(ctx, t, lvl('snow'));
  }
  // Open from black, settle back into it; the text and the reference are drawn after, unchanged.
  if (cine) fin.dark(shade(t, tl.duration));
  fin.flush();

  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  const colors = project.colors;
  const fx = project.textEffect;
  const k = TEXT_POS[project.textPos] ?? 0.5;

  const { lay, ayah, ev, en, arTop, enTop, titleTop, arH, enH, textPose, box, arBox, enBox, tcx, tcy, arShown, enAt, enPose, enShown, head, z, nameH, inBlock, tBase, tShown, titlePose, tRegion, tAvoid, fitText, fitEn, fitTitle } = textLayout(ctx, t, project, tl);
  void arBox;
  const posedText = (draw: () => void) => {
    if (textPose === IDENTITY) return draw();
    ctx.save();
    ctx.translate(tcx + textPose.x, tcy + textPose.y);
    ctx.scale(textPose.s, textPose.s);
    ctx.translate(-tcx, -tcy);
    draw();
    ctx.restore();
  };
  /** Draw what was laid out in `from` so that it lands on `to` (same shape, uniform scale). */
  const mapped = (from: Rect, to: Rect, draw: () => void) => {
    const k = (to.x1 - to.x0) / Math.max(1, from.x1 - from.x0);
    ctx.save();
    ctx.translate((to.x0 + to.x1) / 2, (to.y0 + to.y1) / 2);
    ctx.scale(k, k);
    ctx.translate(-(from.x0 + from.x1) / 2, -(from.y0 + from.y1) / 2);
    draw();
    ctx.restore();
  };
  if (info) {
    info.title = tShown; info.titlePose = titlePose; info.fitTitle = fitTitle;
    info.ar = arShown;
    info.en = enShown;
    info.enPose = enPose;
    info.fitEn = fitEn;
    info.textPose = textPose;
    info.bgPose = bgPose;
    const fw = W, fh = H;
    info.fitBg = (p) => fitBgPose(p, fw, fh);
    info.fitText = fitText;
    info.text = box && {
      x0: tcx + textPose.x + (box.x0 - tcx) * textPose.s, x1: tcx + textPose.x + (box.x1 - tcx) * textPose.s,
      y0: tcy + textPose.y + (box.y0 - tcy) * textPose.s, y1: tcy + textPose.y + (box.y1 - tcy) * textPose.s,
    };
  }
  // The user's overlays: under every Quran text (rule 6).
  if (info) info.overlays = project.overlays?.length ? new Map() : undefined;
  if (project.overlays?.length) {
    drawOverlays(ctx, t, project.overlays, [...tAvoid, tShown], tRegion, info?.overlays);
  }

  let arWords: number[] | null = null;
  posedText(() => {
  // Ayah text: each event shows from its first recited word until the next (word-timed).
  if (ev) {
    setTextShadow(ctx, colors.ar);
    const hl = project.highlight && ayah ? highlightAt(ayah, ev, t, colors.hl ?? '#f2c46b') : null;
    const tajweed = project.tajweed && ayah ? tajweedLines(ayah.words, ev.first, ev.ar.counts, ayah.tajweed) : null;
    arWords = fx === 'recite' && ayah ? wordStarts(ayah, ev) : null;
    drawText(ctx, fx, ev, t, { lines: ev.ar.lines, size: ev.ar.size, lh: AR_LINE, top: arTop, font: FONT_AR, dir: 'rtl', color: colors.ar, opacity: 1, hl, tajweed, words: arWords, breath: cine ? breathAt(tl.breath, t) : 0 });
  }
  });
  if (en) {
    // Synced meanings move with their words; a whole-ayah translation turns pages on its own timing.
    setTextShadow(ctx, colors.en);
    // Synced meanings are English; a whole-ayah translation runs in its own direction (e.g. Urdu).
    const dir = project.translationMode === 'words' ? 'ltr' : tl.translation.dir;
    const drawEn = () => drawText(ctx, fx, en, t, { lines: en.lines, size: en.size, lh: EN_LINE, top: enTop, font: lay.enFont, dir, color: colors.en, opacity: 0.92, words: enPacing(en.lines, arWords, en.start, en.end) });
    // Moved on its own: drawn straight onto its own place (the block's move is already in it).
    if (enPose !== IDENTITY && enBox && enShown) mapped(enBox, enShown, drawEn);
    else posedText(drawEn);
  }

  // Water light passes over everything, adding light only (it never moves the text).
  if (has('caustics')) caustics(ctx, t, lvl('caustics'));

  // The ending's lines (after the last word); the surah name + reference stay (rule 2), except under a
  // segmented reel's title, which names its surahs itself.
  const card = cardAt(tl, t);
  if (card) drawCard(ctx, card.alpha, project, tl);
  const note = noteAt(tl, t);
  if (note) drawNote(ctx, note.note, note.alpha, project);
  const under = 1 - Math.max(tl.segmented ? card?.alpha ?? 0 : 0, note?.alpha ?? 0);

  // Surah name (optional) + reference (always visible, rule 2) at the chosen place and size.
  const drawTitle = () => {
    // One picture per name + reference (textCache.ts): no shaping or shadow blur per frame.
    const K = roundK(pxScale(ctx));
    const sp = sprite(`title|${W}|${nameH}|${z.name}|${z.ref}|${colors.title}|${head.surah.ar}|${head.ref}`, K, W, -40, nameH + z.ref * 1.4 + 40, (g) => {
      setTextShadow(g, colors.title);
      g.shadowBlur = 14 * K;
      g.fillStyle = colors.title;
      g.textAlign = 'center';
      g.textBaseline = 'middle';
      if (nameH) {
        g.direction = 'rtl';
        g.font = `${z.name}px ${FONT_NAME}`;
        g.fillText(head.surah.ar, W / 2, z.name * 0.7);
      }
      g.direction = 'ltr';
      g.font = `500 ${z.ref}px ${FONT_UI}`;
      g.globalAlpha = 0.9;
      g.fillText(head.ref, W / 2, nameH + z.ref * 0.7);
    });
    ctx.save();
    ctx.shadowColor = 'transparent';
    ctx.globalAlpha = under;
    put(ctx, sp, 0, titleTop);
    ctx.restore();
  };
  // The name + reference can be moved on their own: anywhere inside the title-safe area clear of the
  // footer marks, the reference never smaller than legible and never over the ayah or the translation
  // (rules 2 and 6). "Below": they belong to the text block and move with it first.
  if (titlePose !== IDENTITY) mapped(tBase, tShown, drawTitle);
  else if (inBlock) posedText(drawTitle);
  else drawTitle();

  // Footer: optional reciter credit and watermark.
  if (lay.credit !== null) {
    ctx.font = `500 32px ${FONT_UI}`;
    ctx.globalAlpha = 0.92 * under;
    ctx.fillText(`Recited by ${reciterCredit(tl.reciter)}`, W / 2, lay.credit);
  }
  let wmRect: Rect | null = null;
  if (lay.watermark !== null) {
    const K = roundK(pxScale(ctx));
    const sp = sprite(`wm|${W}`, K, W, -40, 40, (g, meta) => {
      setTextShadow(g, '#ffffff');
      g.shadowBlur = 14 * K;
      g.fillStyle = '#ffffff';
      g.font = `500 26px ${FONT_UI}`;
      g.textAlign = 'center';
      g.textBaseline = 'middle';
      g.fillText('Monaya', W / 2, 0);
      meta.push(g.measureText('Monaya').width / 2);
    });
    // Centred, or where it was dragged along its line (always inside the title-safe width).
    const hw = sp.meta[0];
    const cx = project.wmX === undefined ? W / 2
      : Math.min(SAFE.x1 - hw, Math.max(SAFE.x0 + hw, SAFE.x0 + project.wmX * (SAFE.x1 - SAFE.x0)));
    ctx.save();
    ctx.shadowColor = 'transparent';
    ctx.globalAlpha = 0.6;
    put(ctx, sp, cx - W / 2, lay.watermark);
    ctx.restore();
    wmRect = { x0: cx - hw, y0: lay.watermark - 20, x1: cx + hw, y1: lay.watermark + 20 };
  }
  if (info) info.wm = wmRect;
  const markRect = lay.mark && markShown(project.mark) ? drawMark(ctx, project.mark, lay.mark, t, tl.duration) : null;
  if (info) info.mark = markRect;
  ctx.restore();
}
