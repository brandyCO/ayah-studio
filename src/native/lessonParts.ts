// Lesson pieces on the phone's kit for every course: the exercise kinds the kit had no piece for (docs/style.md).
//
//   tracePad      a letter or word to write over with a finger (the phone draws the ink, `tr` in nativeUi.ts) +
//                 traceGuide (its pale picture and the mask a stroke is scored on) + traceScore + onTrace
//   arabicKeys    the app's own Arabic letter keys (a phone may have no Arabic keyboard) + typedLine to show what is typed
//   pictureTiles  2 × 2 picture choices (Duolingo's "which one is …")
//   tapWords      a line of words, each one tappable (find the word, tap what you hear)
//   chat          a chat between two people, the answer as the last bubble
//
// The pieces only lay out; the lesson keeps the state and paints again (pick → Check → panel, as the other kinds).
// Text goes over as it is (never cut, no `ln`); the Quran in its own font (`f: 'q'`). Rule 7: nothing on the Arabic
// shakes. Taps feel like every kit tap: the phone's own touch feedback, nothing more.
import { Ui, artN, colN, pngArt, row, txt, type N } from './nativeUi';
import type { Look } from './screens/base';
import { t } from '../i18n';
import '../i18n/late'; // the English strings outside the first page

/** Anything that hands out tap ids (screens/base.ts or courseUi.ts `Taps`). */
interface TapIds { on(fn: () => void): string }
export type PickState = '' | 'sel' | 'right' | 'wrong' | 'done';

const BLUE = '#ff1cb0f6', BLUE_E = '#ff1899d6', BLUE_BG = '#ffddf4ff', BLUE_BG_D = '#ff1a3340';
const GREEN = '#ff58cc02', GREEN_E = '#ff58a700', GREEN_BG = '#ffd7ffb8', GREEN_BG_D = '#ff1f3a12';
const RED = '#ffff4b4b', RED_E = '#ffea2b2b', RED_BG = '#ffffdfe0', RED_BG_D = '#ff3d1b1d';
const plug = () => ((globalThis as { __nui?: typeof Ui }).__nui ?? Ui) as typeof Ui;

/** A choice's colours in each state, as the lesson options (learn.css .lk-opt): fill, border, edge, text. */
export function pickColours(st: PickState, L: Look): { bg: string; bd: string; edge: string; c: string } {
  if (st === 'sel') return { bg: L.dark ? BLUE_BG_D : BLUE_BG, bd: BLUE, edge: BLUE_E, c: BLUE };
  if (st === 'right') return { bg: L.dark ? GREEN_BG_D : GREEN_BG, bd: GREEN, edge: GREEN_E, c: L.dark ? '#ff79d634' : GREEN_E };
  if (st === 'wrong') return { bg: L.dark ? RED_BG_D : RED_BG, bd: RED, edge: RED_E, c: RED_E };
  return { bg: L.card, bd: L.line, edge: L.line, c: L.text };
}

// ---------- tracing ----------

const G = 64; // the mask's grid: a stroke is scored on G × G cells of the pad
/** `art` the phone's picture key ('' on the web), `png` the same picture as a data URL (the web pad's background). */
export interface TraceGuide { art: string; png: string; size: number; mask: Uint8Array }
let padN = 0;
/** A fresh pad id: a new attempt (Try again) gets a clean pad, the phone keeps ink per id. */
export const newPad = () => `tr${Date.now().toString(36)}${padN++}`;

/** The letter (or word) drawn pale on a square of `size` CSS px, sent to the phone as art, and its mask for scoring.
 *  `font` is a CSS font without the size (default: the interface's Arabic face, bold). */
export async function traceGuide(text: string, size: number, o: { font?: string; colour?: string; key?: string } = {}): Promise<TraceGuide> {
  const font = (px: number) => `${o.font ?? '700'} ${px}px ArabicUI, "Noto Sans Arabic", "Noto Naskh Arabic", sans-serif`;
  const fit = (cx: CanvasRenderingContext2D, side: number) => {
    let px = side * 0.62;
    cx.font = font(px);
    const w = cx.measureText(text).width;
    if (w > side * 0.84) { px *= (side * 0.84) / w; cx.font = font(px); }
    cx.textAlign = 'center'; cx.textBaseline = 'middle'; cx.direction = 'rtl';
  };
  try { await document.fonts.load(font(40), text); } catch { /* the system's face then */ }
  const d = 2, cv = document.createElement('canvas');
  cv.width = cv.height = Math.round(size * d);
  const cx = cv.getContext('2d')!;
  fit(cx, cv.width);
  cx.fillStyle = o.colour ?? 'rgba(120,130,150,0.28)';
  cx.fillText(text, cv.width / 2, cv.height * 0.54);
  const mc = document.createElement('canvas');
  mc.width = mc.height = G;
  const mx = mc.getContext('2d', { willReadFrequently: true })!;
  fit(mx, G);
  mx.fillStyle = '#000';
  mx.fillText(text, G / 2, G * 0.54);
  const px = mx.getImageData(0, 0, G, G).data, mask = new Uint8Array(G * G);
  for (let i = 0; i < G * G; i++) mask[i] = px[i * 4 + 3] > 90 ? 1 : 0;
  const key = o.key ?? `trace:${text}:${size}`;
  const png = cv.toDataURL('image/png');
  const art = await pngArt(key, png.split(',')[1], size, size).catch(() => ''); // (the web: no phone to send it to)
  return { art, png, size, mask };
}

/** How well the strokes (each x, y, … 0–1 of the pad) went over the letter: `on` the share of the ink on it, `cover`
 *  the share of the letter the ink passed near. `ok` when both are good enough for a learner's finger. */
export function traceScore(g: Pick<TraceGuide, 'mask'>, strokes: number[][]): { on: number; cover: number; ok: boolean } {
  const R = 4; // cells: how far the ink may stray from the letter (≈ 6 % of the pad)
  const near = new Uint8Array(G * G); // cells within R of the letter
  const inked = new Uint8Array(G * G); // cells within R of the ink
  const stamp = (to: Uint8Array, cx: number, cy: number) => {
    for (let y = Math.max(0, cy - R); y <= Math.min(G - 1, cy + R); y++)
      for (let x = Math.max(0, cx - R); x <= Math.min(G - 1, cx + R); x++) if ((x - cx) ** 2 + (y - cy) ** 2 <= R * R) to[y * G + x] = 1;
  };
  for (let i = 0; i < G * G; i++) if (g.mask[i]) stamp(near, i % G, Math.floor(i / G));
  let pts = 0, onIt = 0;
  for (const s of strokes) {
    for (let i = 0; i + 1 < s.length; i += 2) {
      const x0 = s[i], y0 = s[i + 1], x1 = i + 3 < s.length ? s[i + 2] : x0, y1 = i + 3 < s.length ? s[i + 3] : y0;
      const n = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0) * G)); // a sample per cell along the stroke
      for (let k = 0; k < n; k++) {
        const cx = Math.min(G - 1, Math.max(0, Math.round((x0 + ((x1 - x0) * k) / n) * (G - 1))));
        const cy = Math.min(G - 1, Math.max(0, Math.round((y0 + ((y1 - y0) * k) / n) * (G - 1))));
        pts++; if (near[cy * G + cx]) onIt++;
        stamp(inked, cx, cy);
      }
    }
  }
  let cells = 0, got = 0;
  for (let i = 0; i < G * G; i++) if (g.mask[i]) { cells++; if (inked[i]) got++; }
  const on = pts ? onIt / pts : 0, cover = cells ? got / cells : 0;
  return { on, cover, ok: on >= 0.72 && cover >= 0.6 };
}

/** The pad: the guide under the ink. `id` from newPad(); the ink in `ink` (default the lesson blue), `width` px thick. */
export function tracePad(id: string, g: TraceGuide, L: Look, o: { ink?: string; width?: number } = {}): N {
  return colN({ w: g.size, h: g.size, r: 24, bg: L.card, bd: [2, L.line], edge: [4, L.line], clip: true, tr: id, c: o.ink ?? BLUE, z: o.width ?? Math.max(8, Math.round(g.size * 0.055)) },
    artN(g.art, g.size, g.size));
}

const pads = new Map<string, (pts: number[]) => void>();
let hooked = false;
/** Each stroke written on the pad `id` (x, y, … 0–1 of the pad); returns the stop. */
export function onTrace(id: string, f: (pts: number[]) => void): () => void {
  if (!hooked) {
    hooked = true;
    void plug().addListener('trace', (e) => pads.get(e.tr)?.(e.pts)).catch(() => { hooked = false; });
  }
  pads.set(id, f);
  return () => { pads.delete(id); };
}

/** The web's pad (PWA / web lessons): a canvas over the guide picture, strokes sent the same way. */
export function tracePadEl(g: { size: number; png: string }, onStroke: (pts: number[]) => void, ink = '#1cb0f6'): HTMLElement {
  const d = devicePixelRatio || 1, cv = document.createElement('canvas');
  cv.width = cv.height = Math.round(g.size * d);
  cv.className = 'lk-trace';
  cv.style.cssText = `width:${g.size}px;height:${g.size}px;touch-action:none;background:url(${g.png}) center/contain no-repeat`;
  const cx = cv.getContext('2d')!;
  cx.scale(d, d); cx.lineCap = 'round'; cx.lineJoin = 'round'; cx.lineWidth = Math.max(8, Math.round(g.size * 0.055)); cx.strokeStyle = ink;
  let pts: number[] | null = null;
  const at = (e: PointerEvent): [number, number] => { const r = cv.getBoundingClientRect(); return [(e.clientX - r.left) / r.width, (e.clientY - r.top) / r.height]; };
  cv.addEventListener('pointerdown', (e) => { cv.setPointerCapture(e.pointerId); pts = at(e); cx.beginPath(); cx.moveTo(pts[0] * g.size, pts[1] * g.size); });
  cv.addEventListener('pointermove', (e) => { if (!pts) return; const [x, y] = at(e); pts.push(x, y); cx.lineTo(x * g.size, y * g.size); cx.stroke(); cx.beginPath(); cx.moveTo(x * g.size, y * g.size); });
  const end = () => { if (pts && pts.length >= 2) onStroke(pts.map((v) => Math.round(Math.min(1, Math.max(0, v)) * 1000) / 1000)); pts = null; };
  cv.addEventListener('pointerup', end); cv.addEventListener('pointercancel', () => { pts = null; });
  return cv;
}

// ---------- Arabic letter keys ----------

/** The letters as on the usual Arabic keyboard (right to left); the last row's letters sit beside the space bar. */
export const AR_ROWS = ['ضصثقفغعهخحجد', 'شسيبلاتنمكط', 'ئءؤرىةوزظ', 'ذأإآ'];
export const AR_MARKS = ['َ', 'ِ', 'ُ', 'ْ', 'ّ', 'ً', 'ٍ', 'ٌ']; // fatha kasra damma sukun shadda tanwin ×3

/** The app's own Arabic keys, `w` CSS px wide: a tap gives `key(ch)`; ⌫ `back()`; the space bar `space()` when given. */
export function arabicKeys(tp: TapIds, L: Look, w: number, o: { key: (ch: string) => void; back: () => void; space?: () => void; marks?: boolean }): N {
  const gap = 5, perRow = 12;
  const kw = Math.floor((w - gap * (perRow - 1)) / perRow);
  const key = (ch: string, show = ch, wide = 1) => colN({ w: kw * wide + gap * (wide - 1), h: 46, r: 10, bg: L.card, edge: [3, L.line], bd: [1.5, L.line], jc: 'c', al: 'c', tap: tp.on(() => o.key(ch)), label: ch },
    txt(show, { z: 21, c: L.text, wt: 700, f: 's', ta: 'c', lh: 30, rtl: true }));
  const rows: N[] = AR_ROWS.slice(0, 3).map((r) => row({ gap, jc: 'c', rtl: true }, ...[...r].map((c) => key(c))));
  if (o.marks) rows.push(row({ gap, jc: 'c', rtl: true }, ...AR_MARKS.map((m) => key(m, `◌${m}`))));
  rows.push(row({ gap, jc: 'c', rtl: true },
    ...[...AR_ROWS[3]].map((c) => key(c)),
    o.space ? colN({ w: kw * 4 + gap * 3, h: 46, r: 10, bg: L.card, edge: [3, L.line], bd: [1.5, L.line], tap: tp.on(o.space), label: ' ' }) : null,
    colN({ w: kw * 2 + gap, h: 46, r: 10, bg: L.soft, edge: [3, L.line], jc: 'c', al: 'c', tap: tp.on(o.back), label: t('rf.delete') }, txt('⌫', { z: 20, c: L.text, ta: 'c' }))));
  return colN({ gap: 7, p: [10, 0, 6, 0], al: 'c' }, ...rows);
}

/** What has been typed, on a line with a caret, in a box like the lesson's answer area (the hint when empty). */
export function typedLine(s: string, L: Look, o: { hint?: string; st?: PickState; quran?: boolean } = {}): N {
  const k = pickColours(o.st ?? '', L);
  return row({ minH: 64, p: [10, 16, 10, 16], r: 16, bg: o.st ? k.bg : L.card, bd: [2, o.st ? k.bd : L.line], jc: 'c', al: 'c', rtl: true, gap: 2 },
    s ? txt(s, { z: o.quran ? 28 : 26, c: o.st ? k.c : L.text, wt: o.quran ? 400 : 700, f: o.quran ? 'q' : 's', lh: o.quran ? 52 : 42, ta: 'c', rtl: true })
      : txt(o.hint ?? '', { z: 16, c: L.muted, wt: 600, ta: 'c' }),
    o.st ? null : colN({ w: 2, h: 30, r: 1, bg: BLUE, anim: 'pulse' }));
}

// ---------- picture tiles ----------

export interface PicOpt { art: string; label: string; st?: PickState; tap?: string; /** words under the picture in Arabic */ ar?: boolean }
/** Pictures to choose from, two a row (`w` CSS px for the whole grid). */
export function pictureTiles(opts: PicOpt[], L: Look, w: number): N {
  const gap = 12, tw = Math.floor((w - gap) / 2), pic = tw - 40;
  const tile = (o: PicOpt) => {
    const k = pickColours(o.st ?? '', L);
    return colN({ w: tw, p: [14, 10, 12, 10], r: 18, bg: k.bg, bd: [2, k.bd], edge: [4, k.edge], gap: 8, al: 'c', op: o.st === 'done' ? 0.4 : undefined, tap: o.tap, label: o.label },
      artN(o.art, pic, pic),
      txt(o.label, { z: o.ar ? 20 : 16, c: k.c, wt: o.ar ? 700 : 800, f: o.ar ? 's' : undefined, ta: 'c', rtl: o.ar || undefined, lh: o.ar ? 32 : 22 }));
  };
  const rows: N[] = [];
  for (let i = 0; i < opts.length; i += 2) rows.push(row({ gap, jc: 'c', al: 's' }, ...opts.slice(i, i + 2).map(tile)));
  return colN({ gap, al: 'c' }, ...rows);
}

// ---------- a line of tappable words ----------

export interface TapWord { s: string; tap?: string; st?: PickState | 'hint' }
/** Words in their line (wrapping, right to left for Arabic), each one tappable; `hint` words carry a dotted underline. */
export function tapWords(words: TapWord[], L: Look, o: { rtl?: boolean; quran?: boolean; z?: number } = {}): N {
  const z = o.z ?? (o.quran ? 28 : 20), ar = o.rtl ?? true;
  const word = (x: TapWord, i: number) => {
    const k = x.st && x.st !== 'hint' ? pickColours(x.st, L) : null;
    return colN({ k: `w${i}`, fit: true, p: [2, 6, 4, 6], r: 10, bg: k?.bg, bd: k ? [2, k.bd] : undefined, al: 'c', gap: 2, tap: x.tap, label: x.s },
      txt(x.s, { z, c: k?.c ?? L.text, wt: o.quran ? 400 : 700, f: o.quran ? 'q' : ar ? 's' : undefined, lh: Math.round(z * (o.quran ? 1.9 : 1.5)), rtl: ar || undefined, ta: 'c' }),
      x.st === 'hint' ? row({ gap: 3, jc: 'c' }, ...Array.from({ length: Math.max(3, Math.round(x.s.length * 0.9)) }, () => colN({ w: 3, h: 3, r: 2, bg: L.muted }))) : null);
  };
  return row({ wrap: true, rtl: ar, gap: 4, jc: 'c', al: 'e' }, ...words.map(word));
}

// ---------- a chat ----------

export interface ChatLine {
  side: 'l' | 'r';
  /** the words (a string, or a node: Arabic, a blank to fill) */
  say: string | N;
  /** who says it: a character slot or an avatar, 44 px */
  who?: N;
  /** the bubble waiting for the learner's answer */
  answer?: boolean;
  st?: PickState;
}
/** A short chat, `w` CSS px wide: the other person on the left, the learner on the right; the answer bubble last. */
export function chat(lines: ChatLine[], L: Look, w: number): N {
  const max = Math.round(w * 0.74);
  const bubble = (c: ChatLine, i: number) => {
    const me = c.side === 'r';
    const k = c.st ? pickColours(c.st, L) : null;
    const bg = k?.bg ?? (c.answer ? L.bg : me ? (L.dark ? BLUE_BG_D : BLUE_BG) : L.card);
    const bd: [number, string] = [2, k?.bd ?? (c.answer ? BLUE : me ? BLUE : L.line)];
    const r = me ? [18, 18, 4, 18] : [18, 18, 18, 4]; // the corner nearest the speaker stays sharp
    const say = typeof c.say === 'string' ? txt(c.say, { z: 17, c: k?.c ?? L.text, wt: 700, lh: 24 }) : c.say;
    const b = colN({ k: `c${i}`, p: [12, 14, 12, 14], r, bg, bd, minH: c.answer ? 52 : undefined, fit: true, anim: c.answer ? undefined : 'drop' }, say);
    const holder = colN({ w: max, al: me ? 'e' : 's' }, b);
    // the other person's face before their bubble, the learner's after (the kit mirrors the row in a right-to-left app)
    return row({ gap: 8, al: 'e', jc: me ? 'e' : 's' }, ...(me ? [holder, c.who ?? null] : [c.who ?? null, holder]));
  };
  return colN({ gap: 12, w }, ...lines.map(bubble));
}
