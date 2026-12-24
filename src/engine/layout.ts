// Frame geometry (logical units: 1080×1920 for 9:16, 1080×1080 square, 1920×1080 wide) and text layout
// for the four text modes.
// Quran text is only ever split at word boundaries; lines and pages joined back with single spaces
// are verified to equal the original words, so nothing can be dropped or altered.

/** Video formats: 9:16 (Reels / TikTok / Shorts, the default), square, and 16:9 (YouTube). */
export type Format = '9:16' | '1:1' | '16:9';
export const FORMATS: Record<Format, [number, number]> = { '9:16': [1080, 1920], '1:1': [1080, 1080], '16:9': [1920, 1080] };
export const isFormat = (v: unknown): v is Format => typeof v === 'string' && v in FORMATS;

// The current frame. Live bindings: frameLayout() and render() set it from the style / project they
// are given, so everything drawn or laid out for a reel uses that reel's format.
export let W = 1080;
export let H = 1920;
export let SAFE = { x0: W * 0.05, x1: W * 0.95, y0: H * 0.05, y1: H * 0.95 };
/** Text line width; capped on the wide frame so lines stay readable. */
export let TEXT_W = SAFE.x1 - SAFE.x0 - 40;
export function setFrame(f: Format = '9:16') {
  const [w, h] = FORMATS[f] ?? FORMATS['9:16'];
  if (w === W && h === H) return;
  W = w;
  H = h;
  SAFE = { x0: W * 0.05, x1: W * 0.95, y0: H * 0.05, y1: H * 0.95 };
  TEXT_W = Math.min(SAFE.x1 - SAFE.x0 - 40, 1400);
}

export const FONT_AR = '"UthmanicHafs", "AmiriQuran", serif';
// Surah names come from a different source/encoding than the Quran text, so use Amiri for them.
export const FONT_NAME = '"AmiriQuran", serif';
export const FONT_EN = '"Noto Serif", Georgia, "Times New Roman", serif';
export const FONT_EN_SANS = 'system-ui, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif';
export const FONT_UI = 'system-ui, "Segoe UI", Roboto, sans-serif';
/** Rounder translation font (kid-friendly moods); English only, never the Arabic (rule 5). */
/** Cormorant Garamond 600 (OFL, Latin subset made from Google Fonts' variable TTF). */
export const FONT_EN_ELEGANT = '"Cormorant Garamond", "Noto Serif", Georgia, serif';
export const FONT_EN_ROUND = 'Nunito, "Varela Round", system-ui, sans-serif';

export const AR_LINE = 1.8;
export const EN_LINE = 1.4;
const EN_SIZES = [44, 40, 36];
/** Arabic sizes per text mode at Medium, largest first; 64 px is the minimum long text shrinks to. */
export const AR_SIZES = {
  ayah: [80, 72, 64],
  line: [80, 72, 64],
  half: [88, 80, 72, 64],
  words: [96, 88, 80, 72, 64],
} as const;
const AR_MIN = 64;
export const EN_MIN = 32;
/** The Arabic size slider (px of a whole ayah on the 1080 px frame; Medium = 80). Owner decision
 *  2026-10-13: 52 px is the smallest still readable on a phone (~19 px on screen). The largest was 92;
 *  160 since 2026-12-24 so a short ayah can fill the frame like the best reels (long ones still shrink to fit). */
export const AR_SIZE_MIN = 52;
export const AR_SIZE_MAX = 160;
export const AR_SIZE_MEDIUM = 80;
export const clampArSize = (v: number) => Math.min(AR_SIZE_MAX, Math.max(AR_SIZE_MIN, Math.round(v)));
/** The S / M / L closest to a slider size (kept for gifts, which only know those three). */
export const nearestTextSize = (v: number): TextSize => (v < 75 ? 's' : v > 86 ? 'l' : 'm');

export type TextSize = 's' | 'm' | 'l';
export type EnFont = 'serif' | 'sans' | 'round' | 'elegant';
const SIZE_SCALE: Record<TextSize, number> = { s: 0.88, m: 1, l: 1.14 };

/**
 * Sizes scaled for the chosen text size, largest first, never below the legible minimum (long text
 * wraps instead); the minimum stays the last resort so whatever fits at Medium still fits.
 */
function scaled(sizes: readonly number[], k: number, min: number): number[] {
  const top = Math.max(min, 2 * Math.round((sizes[0] * k) / 2));
  // Medium's own steps (up to the top size) stay in the ladder, so a bigger setting never lands on a
  // smaller size than Medium would for the same long ayah.
  const out = [...sizes.map((x) => Math.max(min, 2 * Math.round((x * k) / 2))), ...(k > 1 ? sizes.filter((x) => x <= top) : []), min];
  return out.filter((x, i) => out.indexOf(x) === i).sort((x, y) => y - x);
}

/** The canvas calls layout needs (a stub with the same shape is used by the node checks). */
export type TextCtx = Pick<CanvasRenderingContext2D, 'font' | 'direction' | 'measureText'>;

export interface Box {
  top: number;
  bottom: number;
}

export type TitlePos = 'top' | 'below' | 'bottom';
export type TitleSize = 's' | 'm' | 'l';

/** The choices that move things on the frame. */
export interface FrameStyle {
  translation: boolean;
  titlePos: TitlePos; // surah name + reference: top, right below the ayah (and its translation), or bottom
  titleSize: TitleSize;
  surahName?: boolean; // the Arabic surah name above the reference (default on); the reference always shows (rule 2)
  credit: boolean; // "Recited by …" line (optional)
  watermark: boolean;
  mark?: { h: number; top: boolean } | null; // the user's own watermark strip (src/engine/mark.ts)
  textSize?: TextSize; // default 'm'
  arSize?: number; // the size slider (AR_SIZE_MIN–AR_SIZE_MAX px); wins over textSize when set
  format?: Format; // default '9:16'
  learn?: boolean; // learning reel: word meanings large, the text area shared evenly
  enFont?: EnFont; // default 'serif'
}

export const TITLE_SIZES: Record<TitleSize, { name: number; ref: number }> = {
  s: { name: 44, ref: 30 },
  m: { name: 56, ref: 36 },
  l: { name: 72, ref: 46 },
};
/** Height of the surah name + reference block (only the reference when the name is hidden). */
export const titleBlock = (z: TitleSize, name = true) => Math.round(((name ? TITLE_SIZES[z].name : 0) + TITLE_SIZES[z].ref) * 1.4);

export interface FrameLayout {
  ar: Box; // Arabic fits here
  en: Box; // translation fits here (empty when off)
  text: Box; // the whole text area: Arabic + translation together are centred in it
  title: number; // top of the surah name + reference block ("below": its lowest place; it follows the text)
  credit: number | null; // centre line of the reciter credit
  watermark: number | null;
  mark: { y: number; h: number } | null; // the user's own watermark: top of its strip and its height
  arSizes: Record<keyof typeof AR_SIZES, number[]>;
  enSizes: number[];
  enFont: string;
}

/** Everything stays inside the 5% title-safe area and nothing overlaps (rule 6). */
export function frameLayout(st: FrameStyle): FrameLayout {
  setFrame(st.format);
  let bottom = SAFE.y1;
  let watermark: number | null = null, credit: number | null = null, mark: { y: number; h: number } | null = null;
  let top = SAFE.y0 + 24;
  if (st.mark?.top) {
    mark = { y: SAFE.y0, h: st.mark.h };
    top = SAFE.y0 + st.mark.h + 24;
  } else if (st.mark) {
    mark = { y: bottom - st.mark.h, h: st.mark.h };
    bottom -= st.mark.h + 16;
  }
  if (st.watermark) {
    watermark = bottom - 22;
    bottom -= 50;
  }
  if (st.credit) {
    credit = bottom - 22;
    bottom -= 52;
  }
  const T = titleBlock(st.titleSize, st.surahName ?? true);
  let title: number;
  if (st.titlePos === 'top') {
    title = top;
    top += T + 60;
  } else if (st.titlePos === 'bottom') {
    title = bottom - 20 - T;
    bottom = title - 50;
  } else {
    top += 40;
    bottom -= 30;
    title = 0;
  }
  const below = st.titlePos === 'below';
  // "Below": the title sits right under the text (Arabic, then translation), so the text area
  // ends above it. Arabic gets ~62% of the text area when a translation shares it.
  if (below) {
    title = bottom - T;
    bottom = title - 30;
  }
  const split = st.translation ? Math.round(top + (st.learn ? 0.5 : 0.62) * (bottom - top - 30)) : bottom;
  const ar = { top, bottom: split };
  const en = st.translation ? { top: split + 30, bottom } : { top: bottom, bottom };
  // The slider scales every mode's sizes from Medium; long text still shrinks to 64 px (or to the
  // slider's own size when the user picked smaller), never below AR_SIZE_MIN.
  const v = st.arSize != null ? clampArSize(st.arSize) : null;
  const k = v != null ? v / AR_SIZE_MEDIUM : SIZE_SCALE[st.textSize ?? 'm'];
  const arMin = v != null ? Math.min(AR_MIN, v) : AR_MIN;
  const arSizes = {
    ayah: scaled(AR_SIZES.ayah, k, arMin),
    line: scaled(AR_SIZES.line, k, arMin),
    half: scaled(AR_SIZES.half, k, arMin),
    words: scaled(AR_SIZES.words, k, arMin),
  };
  const enFont = st.enFont === 'sans' ? FONT_EN_SANS : st.enFont === 'round' ? FONT_EN_ROUND : st.enFont === 'elegant' ? FONT_EN_ELEGANT : FONT_EN;
  return { ar, en, text: { top, bottom }, title, credit, watermark, mark, arSizes, enSizes: st.learn ? [72, 64, 56, 48, 40, EN_MIN] : scaled(EN_SIZES, k, EN_MIN), enFont };
}

export interface Fit {
  size: number;
  lines: string[];
  /** Words on each line (Arabic): where the word being recited sits, for the word highlight. */
  counts?: number[];
}

/** Greedy line wrap: the number of words on each line (a single over-long word gets its own line). */
function wrapCounts(ctx: TextCtx, words: string[], maxW: number): number[] {
  const counts: number[] = [];
  let line = '', n = 0;
  for (const w of words) {
    const next = line ? `${line} ${w}` : w;
    if (line && ctx.measureText(next).width > maxW) {
      counts.push(n);
      line = w;
      n = 1;
    } else {
      line = next;
      n++;
    }
  }
  if (n) counts.push(n);
  return counts;
}

function chunk<T>(items: T[], n: number): T[][] {
  return Array.from({ length: n }, (_, i) =>
    items.slice(Math.round((i * items.length) / n), Math.round(((i + 1) * items.length) / n)),
  );
}

/** Largest size at which every page wraps inside the box, or null. Long text wraps, never shrinks below the minimum. */
function fitAll(ctx: TextCtx, pages: string[][], sizes: readonly number[], font: string, lh: number, box: Box): Fit[] | null {
  for (const size of sizes) {
    ctx.font = `${size}px ${font}`;
    const counts = pages.map((p) => wrapCounts(ctx, p, TEXT_W));
    const wrapped = pages.map((p, k) => {
      let at = 0;
      return counts[k].map((c) => p.slice(at, (at += c)).join(' '));
    });
    const ok = wrapped.every((lines) => lines.every((l) => ctx.measureText(l).width <= TEXT_W + 1)
      && lines.length * size * lh <= box.bottom - box.top);
    if (ok) return wrapped.map((lines, k) => ({ size, lines, counts: counts[k] }));
  }
  return null;
}

export function fitArabic(ctx: TextCtx, words: string[], sizes: readonly number[], box: Box): Fit | null {
  ctx.direction = 'rtl';
  const f = fitAll(ctx, [words], sizes, FONT_AR, AR_LINE, box);
  // Rule 1 guard: the lines must reproduce the words exactly.
  if (f && f[0].lines.join(' ') !== words.join(' ')) throw new Error('Line wrapping altered the ayah text');
  return f ? f[0] : null;
}

export type Range = [number, number]; // first..last word index, inclusive

const ranges = (counts: number[]): Range[] => {
  let at = 0;
  return counts.map((c) => [at, (at += c) - 1] as Range);
};

/** English text in its box at the largest size that fits, or null. */
export function fitEnglish(ctx: TextCtx, text: string, box: Box, sizes: readonly number[] = EN_SIZES, font = FONT_EN): Fit | null {
  ctx.direction = 'ltr';
  const f = fitAll(ctx, [text.split(/\s+/).filter(Boolean)], sizes, font, EN_LINE, box);
  return f ? f[0] : null;
}

/**
 * Ayah mode: the whole ayah, or — when it cannot fit even at the minimum size — the fewest pages that
 * do (split at word boundaries). The translation goes with each page: the word meanings of that
 * page's words (`meanings`, synced), or the ayah translation split into as many pages (`english`).
 */
export function ayahPages(ctx: TextCtx, words: string[], lay: FrameLayout, english: string | null, meanings: string[] | null) {
  const enWords = english ? english.split(/\s+/).filter(Boolean) : [];
  for (let n = 1; n <= words.length; n++) {
    const arChunks = chunk(words, n);
    ctx.direction = 'rtl';
    const ar = fitAll(ctx, arChunks, lay.arSizes.ayah, FONT_AR, AR_LINE, lay.ar);
    if (!ar) continue;
    let en: Fit[] | null = null;
    if (meanings || english) {
      const enPages = meanings
        ? ranges(arChunks.map((c) => c.length)).map(([f, l]) => meanings.slice(f, l + 1).join(' ').split(/\s+/).filter(Boolean))
        : chunk(enWords, n);
      ctx.direction = 'ltr';
      en = fitAll(ctx, enPages, lay.enSizes, lay.enFont, EN_LINE, lay.en);
      if (!en) continue;
    }
    if (ar.flatMap((p) => p.lines).join(' ') !== words.join(' ')) throw new Error('Pagination altered the ayah text');
    return { units: ranges(arChunks.map((c) => c.length)), ar, en };
  }
  throw new Error('Ayah could not be laid out');
}

/** Line mode: the ayah wrapped at the Ayah-mode size, one screen line per unit. */
export function lineUnits(ctx: TextCtx, words: string[], size: number = AR_SIZES.line[0]): Range[] {
  ctx.direction = 'rtl';
  ctx.font = `${size}px ${FONT_AR}`;
  return ranges(wrapCounts(ctx, words, TEXT_W));
}

/** Half-line mode: each screen line split at the word boundary nearest its middle. */
export function halfUnits(ctx: TextCtx, words: string[], size: number = AR_SIZES.line[0]): Range[] {
  const out: Range[] = [];
  for (const [f, l] of lineUnits(ctx, words, size)) {
    if (l === f) {
      out.push([f, l]);
      continue;
    }
    const total = ctx.measureText(words.slice(f, l + 1).join(' ')).width;
    let best = f, bestD = Infinity;
    for (let k = f; k < l; k++) {
      const d = Math.abs(ctx.measureText(words.slice(f, k + 1).join(' ')).width - total / 2);
      if (d < bestD) [best, bestD] = [k, d];
    }
    out.push([f, best], [best + 1, l]);
  }
  return out;
}

/** Words mode: n words per step. */
export function wordUnits(count: number, n: number): Range[] {
  const out: Range[] = [];
  for (let f = 0; f < count; f += n) out.push([f, Math.min(count, f + n) - 1]);
  return out;
}

/** Translation of one ayah in the fewest pages that fit its box. */
export function translationPages(ctx: TextCtx, english: string, box: Box, sizes: readonly number[] = EN_SIZES, font = FONT_EN): Fit[] {
  const words = english.split(/\s+/).filter(Boolean);
  ctx.direction = 'ltr';
  for (let n = 1; n <= Math.max(1, words.length); n++) {
    const f = fitAll(ctx, chunk(words, n), sizes, font, EN_LINE, box);
    if (f) return f;
  }
  throw new Error('Translation could not be laid out');
}
