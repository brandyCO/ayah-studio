// The native mushaf reader's layout and drawing, written once here as the spec that Android (MushafPage.java) and the
// iPhone (MushafPage.swift) follow line for line, and checked against the web reader in Chromium
// (scripts/mushaf-layout-check.mjs: every word's box and the drawn ink against the page the web reader lays out).
// Nothing here touches the text: each word is the page's own glyph codes in its own QCF V2 page font, placed as the
// web reader's CSS places them (src/ui/mushaf.ts fit(), styles.css .mushaf-page / .mp-line / .surah-frame).

import type { MushafLine } from '../data/mushaf';

/** A page file as the build writes it (vite.config.ts mushafPages: data/mushaf/p{N}.json). */
export interface PageFile { juz: number; lines: MushafLine[]; st: number[] }
/** Path ops (scripts/make-mushaf-shapes.py): 0 move x y, 1 line x y, 2 quad x1 y1 x y, 3 cubic x1 y1 x2 y2 x y, 4 close. */
export interface Shape { d: number[] }
/** `mx` / `my`: the middle of the name's ink in font units (y up): the name is centred by its ink, not its advance. */
export interface NameShape extends Shape { upm: number; asc: number; desc: number; adv: number; mx?: number; my?: number }
export interface BasmalaShape extends Shape { w: number; h: number }

/** The page font: its advance widths (shaped as the platform shapes them) and its hhea ascent / descent. */
export interface PageFont { measure(text: string, px: number): number; upm: number; asc: number; desc: number }

/** `lh`: the web reader's line height when it was fitted at another height (a check against it; the phone leaves it out). */
/** `wordBase` / `nameBase`: the web reader's baseline inside a word's / a name's box, for that check too (Chromium
 *  snaps it to its own rounded font metrics; the phone uses the exact one, under a pixel away). */
export interface Box { page: number; w: number; h: number; wide?: boolean; lh?: number; wordBase?: number; nameBase?: number }

export interface Word { s: number; a: number; p: number; text: string; line: number; x: number; y: number; w: number; h: number; base: number; lineTop: number; lineH: number }
export interface Frame { s: number; x: number; y: number; w: number; h: number; r: number; nameX: number; nameBase: number; namePx: number }
export interface Basmala { s: number; lineX: number; lineY: number; lineW: number; lineH: number; x: number; y: number; w: number; h: number }
/** `rows`: each line's top (CSS px; headers and the Bismillah are lines too), all `rowH` tall. */
export interface Layout { f: number; lh: number; words: Word[]; frames: Frame[]; bas: Basmala[]; height: number; rows: number[]; rowH: number }

// styles.css .mushaf-page: padding 5px 8px; line-height 1. fit(): base 30, f ≤ 0.72 lh, quarter pixels.
const PAD_Y = 5, PAD_X = 8, BASE = 30;

const textLines = (pg: PageFile) => pg.lines.filter((l) => l[0] !== 'h' && l[0] !== 'b') as [number, number, string][][];

/** Each line's words in order (right to left on the page), with their ayah and word position (as the reader's data-p). */
function wordsOf(pg: PageFile): { s: number; a: number; p: number; text: string }[][] {
  let k = 0;
  return textLines(pg).map((l) => {
    const out: { s: number; a: number; p: number; text: string }[] = [];
    for (const seg of l) {
      let pos = pg.st[k++] ?? 1;
      for (const g of seg[2].split(' ')) out.push({ s: seg[0], a: seg[1], p: pos++, text: g });
    }
    return out;
  });
}

/** Where a box of height `box` puts the baseline of text at `px` with line-height 1: half the leading above the
 *  ascent (CSS inline layout). */
export function baselineIn(box: number, px: number, upm: number, asc: number, desc: number): number {
  const A = (asc * px) / upm, D = (desc * px) / upm;
  return (box - px) / 2 + (px - (A + D)) / 2 + A;
}

export function layoutPage(pg: PageFile, font: PageFont, box: Box, names: (s: number) => NameShape | null, basmala: BasmalaShape): Layout {
  const opening = box.page <= 2;
  const lh = box.lh ?? (box.wide ? Math.floor((box.w * 1.45) / 15) : Math.floor((box.h - 2 * PAD_Y) / 15));
  const inner = box.w - 2 * PAD_X;
  const lines = wordsOf(pg);
  // fit(): the widest line at 30 px, its words side by side (pages 1–2 with their .25em gaps).
  let widest = 1;
  for (const l of lines) {
    let w = 0;
    for (const wd of l) w += font.measure(wd.text, BASE);
    if (opening) w += 0.25 * BASE * (l.length - 1);
    widest = Math.max(widest, Math.round(w)); // the reader measures with scrollWidth, a whole number
  }
  const width = inner * (opening ? 0.8 : 1);
  const f = Math.floor(Math.min((BASE * width) / widest, lh * 0.72) * 4) / 4;
  const n = pg.lines.length;
  // Lines are flex items lh tall; more than fit share the height (flex-shrink), fewer are centred.
  const room = box.h - 2 * PAD_Y;
  const LH = !box.wide && n * lh > room ? room / n : lh;
  const height = box.wide ? 2 * PAD_Y + n * lh + 19 : box.h; // wide: padding-bottom 24px
  let top = box.wide ? PAD_Y : PAD_Y + (room - n * LH) / 2;
  const left = PAD_X, right = box.w - PAD_X;
  const words: Word[] = [], frames: Frame[] = [], bas: Basmala[] = [], rows: number[] = [];
  const base = box.wordBase ?? baselineIn(f, f, font.upm, font.asc, font.desc);
  let ti = 0, lineSurah = 0;
  for (const l of pg.lines) {
    rows.push(top);
    if (l[0] === 'h') {
      // .surah-frame: width 100% − 12px, height 0.8 lh, centred; the name at 0.62 lh, centred in it.
      lineSurah = Number(l[1]);
      const fw = inner - 12, fh = lh * 0.8, fx = left + 6, fy = top + (LH - fh) / 2;
      const nm = names(lineSurah), px = lh * 0.62;
      // The ink's middle on the frame's middle (the web nudges its span the same way: suraNudge.ts).
      const k = nm ? px / nm.upm : 0, inked = nm?.mx !== undefined && nm.my !== undefined;
      frames.push({ s: lineSurah, x: fx, y: fy, w: fw, h: fh, r: fh / 2, nameX: fx + fw / 2 + (inked ? (nm!.adv / 2 - nm!.mx!) * k : 0), namePx: px,
        nameBase: fy + (inked ? fh / 2 + nm!.my! * k : box.nameBase !== undefined ? (fh - px) / 2 + box.nameBase : nm ? baselineIn(fh, px, nm.upm, nm.asc, nm.desc) : fh / 2) });
    } else if (l[0] === 'b') {
      // .mp-basmala svg: height 0.8 lh, its own width, centred.
      const bh = lh * 0.8, bw = (bh * basmala.w) / basmala.h;
      bas.push({ s: lineSurah || Number(l[1]) || 0, lineX: left, lineY: top, lineW: inner, lineH: LH, x: left + (inner - bw) / 2, y: top + (LH - bh) / 2, w: bw, h: bh });
    } else {
      const ws = lines[ti++];
      const wd = ws.map((w) => font.measure(w.text, f));
      const sum = wd.reduce((x, y) => x + y, 0);
      let gap: number, x: number; // x: the right edge of the next word (right to left)
      if (opening) { gap = 0.25 * f; const total = sum + gap * (ws.length - 1); x = right - (inner - total) / 2; }
      else if (ws.length > 1 && sum < inner) { gap = (inner - sum) / (ws.length - 1); x = right; }
      else { gap = 0; x = right; } // one word, or a line wider than the page: from the right edge (flex-start)
      const y = top + (LH - f) / 2;
      ws.forEach((w, i) => {
        x -= wd[i];
        words.push({ ...w, line: rows.length - 1, x, y, w: wd[i], h: f, base: y + base, lineTop: top, lineH: LH });
        x -= gap;
      });
    }
    top += LH;
  }
  return { f, lh, words, frames, bas, height, rows, rowH: LH };
}

// ---------- drawing (the ink layer: what MushafView turns)

export interface Ink { ink: string; frameLine: string; frameOutline: string; frameFill: string }

/** Path ops into a canvas path: `sx, sy` scale, `ox, oy` the origin; `flip` for font units (y up). */
export function tracePath(x: CanvasRenderingContext2D, d: number[], ox: number, oy: number, sx: number, sy: number) {
  x.beginPath();
  for (let i = 0; i < d.length;) {
    const op = d[i++];
    const X = (v: number) => ox + v * sx, Y = (v: number) => oy + v * sy;
    if (op === 0) { x.moveTo(X(d[i]), Y(d[i + 1])); i += 2; }
    else if (op === 1) { x.lineTo(X(d[i]), Y(d[i + 1])); i += 2; }
    else if (op === 2) { x.quadraticCurveTo(X(d[i]), Y(d[i + 1]), X(d[i + 2]), Y(d[i + 3])); i += 4; }
    else if (op === 3) { x.bezierCurveTo(X(d[i]), Y(d[i + 1]), X(d[i + 2]), Y(d[i + 3]), X(d[i + 4]), Y(d[i + 5])); i += 6; }
    else x.closePath();
  }
}

/** The page's ink in CSS px (the caller sets the scale): frames, names, Bismillah, words. `family` is the page font
 *  as the platform names it. Text sits on whole device pixels up and down, as the web reader's does. */
export function drawPage(x: CanvasRenderingContext2D, L: Layout, family: string, c: Ink, dpr: number, names: (s: number) => NameShape | null, basmala: BasmalaShape) {
  const snap = (v: number) => Math.round(v * dpr) / dpr;
  for (const fr of L.frames) {
    // outline 1px, 2.5px outside; fill; border 1.5px inside the box (styles.css .surah-frame).
    const e = 2.5 + 0.5;
    x.strokeStyle = c.frameOutline; x.lineWidth = 1;
    x.beginPath(); x.roundRect(fr.x - e, fr.y - e, fr.w + 2 * e, fr.h + 2 * e, Math.min(fr.r + e, (fr.h + 2 * e) / 2)); x.stroke();
    x.fillStyle = c.frameFill;
    x.beginPath(); x.roundRect(fr.x, fr.y, fr.w, fr.h, fr.r); x.fill();
    x.strokeStyle = c.frameLine; x.lineWidth = 1.5;
    x.beginPath(); x.roundRect(fr.x + 0.75, fr.y + 0.75, fr.w - 1.5, fr.h - 1.5, fr.r - 0.75); x.stroke();
    const nm = names(fr.s);
    if (nm) {
      const k = fr.namePx / nm.upm;
      x.fillStyle = c.ink;
      tracePath(x, nm.d, fr.nameX - (nm.adv * k) / 2, snap(fr.nameBase), k, -k);
      x.fill('nonzero');
    }
  }
  for (const b of L.bas) {
    x.fillStyle = c.ink;
    tracePath(x, basmala.d, b.x, b.y, b.w / basmala.w, b.h / basmala.h);
    x.fill('nonzero');
  }
  x.fillStyle = c.ink;
  x.direction = 'rtl';
  x.textAlign = 'right';
  x.font = `${L.f}px ${family}`;
  for (const w of L.words) x.fillText(w.text, w.x + w.w, snap(w.base));
}

/** The words as MushafView takes them: [s, a, p, x, y, w, h, lineTop, lineHeight]…; Bismillah lines [s, x, y, w, h]…. */
export function flat(L: Layout): { words: number[]; bas: number[] } {
  const words: number[] = [], bas: number[] = [];
  for (const w of L.words) words.push(w.s, w.a, w.p, w.x, w.y, w.w, w.h, w.lineTop, w.lineH);
  for (const b of L.bas) bas.push(b.s, b.lineX, b.lineY, b.lineW, b.lineH);
  return { words, bas };
}

/** A TrueType font's units per em and hhea ascent / descent (descent positive), read from its tables — the metrics the
 *  web reader's Chromium uses for these fonts (none sets USE_TYPO_METRICS). */
export function fontMetrics(ttf: ArrayBuffer): { upm: number; asc: number; desc: number } {
  const v = new DataView(ttf);
  const n = v.getUint16(4);
  let head = -1, hhea = -1;
  for (let i = 0; i < n; i++) {
    const o = 12 + 16 * i;
    const tag = String.fromCharCode(v.getUint8(o), v.getUint8(o + 1), v.getUint8(o + 2), v.getUint8(o + 3));
    if (tag === 'head') head = v.getUint32(o + 8);
    if (tag === 'hhea') hhea = v.getUint32(o + 8);
  }
  if (head < 0 || hhea < 0) throw new Error('font tables');
  return { upm: v.getUint16(head + 18), asc: v.getInt16(hhea + 4), desc: -v.getInt16(hhea + 6) };
}
