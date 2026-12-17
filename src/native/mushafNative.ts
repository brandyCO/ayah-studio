// Native mushaf page turning (going native, owner 2026-12-02: "MUSHAF … native too"; 60 fps, production level).
// The phone turns the pages itself (Android MushafView.java, iPhone MushafView in MushafPlugin.swift): it watches the
// finger before the page does, and once a swipe is clearly sideways it takes it over, moves the sheets on its own
// animation clock, settles on the next page or springs back, and tells the page which page it landed on. The page's own
// reader (mushaf.ts) stays exactly as it was underneath: every word, tap, long-press selection, the selection bar, the
// recited ayah and word, marks, page counting and languages are still the page's. At rest the phone keeps drawing the
// page (`rest`) once it holds that page's current picture, leaving out whatever the page lays over it (`holes`), so a
// turn lands with no hand-over; anything it cannot draw yet (a pulsing mark, the "you stopped here" glow) leaves the
// page to the web view.
//
// What the phone draws are pictures the page makes of its own laid-out pages (ink layer + paper), drawn by the web
// view's own text engine from the same QCF V2 page fonts and the same glyph codes (the Quran text is never re-typed or
// laid out again: every word is drawn where the page put it). Why pictures and not the fonts on the phone: Android and
// iOS cannot read the woff2 files, and TTF copies at build time would roughly double the 95 MB set of 604 page fonts in
// the apps; pictures also come out the same as the page by construction (bench/nmushaf.html checks it pixel by pixel).
// The recited ayah's tint, the recited word's colour and the selection are drawn by the phone from each word's place,
// so a page's picture is made once and never again while listening.
//
// Off with Device check's native switch (`nativeAnim`), in a phone on its side (pages scroll there), while anything
// lies over the page (the title bar, a sheet, the selection bar over the page, a dialog), and wherever the phone
// reports a problem (then the page's own swiping, as before, for the rest of the visit).
import { registerPlugin, type PluginListenerHandle } from '@capacitor/core';
import { hasPlugin } from '../native';
import { feature } from '../features';

export interface MushafPlugin {
  /** Where the pages are and what the phone may do now (CSS px of the web view). `turn`: the last turn by the phone
   *  the page has taken; `ready`: the page shows `page` at rest. Colours as #aarrggbb. */
  arm(o: Arm): Promise<void>;
  /** The paper of every page (background, inner edge and the sheet's outer shadow), `m` CSS px around it. The grain
   *  (light mode's fine paper texture) is a tile the phone repeats over each sheet: `gsig` names it ('' none), `grain`
   *  is the tile when the phone does not hold it yet; `need`: the phone wants it sent. */
  paper(o: { sig: string; png: string; w: number; h: number; m: number; dpr: number; back: string; gsig: string; grain?: string }): Promise<{ need?: boolean } | void>;
  /** One page's ink (its words, surah frames, Bismillah and margin marks, in the ink and frame colours) and each word's
   *  place: words = [s, a, p, x, y, w, h, lineTop, lineHeight]…, bas = [s, x, y, w, h]… (CSS px inside the page). */
  page(o: { page: number; sig: string; png: string; w: number; h: number; dpr: number; words: number[]; bas: number[] }): Promise<void>;
  /** A page laid out and drawn by the phone itself (MushafPage, from the bundled page file and its TTF page font: the
   *  spec is ./mushafLayout.ts), in place of `page`'s picture. Rejects "no font" until the TTF is on the phone. `lh`:
   *  the line height the reader fitted the page with. Colours as #aarrggbb. */
  draw(o: { page: number; sig: string; w: number; h: number; dpr: number; lh: number; colors: { ink: string; frameLine: string; frameOutline: string; frameFill: string } }): Promise<{ f: number; lh: number; words: number }>;
  /** The phone lets go of everything (another screen). */
  off(o: Record<string, never>): Promise<void>;
  /** Frames drawn while sheets moved since the last call (the smoothness meter). */
  stat(): Promise<{ frames: number; slow: number; worst: number; ms: number }>;
  addListener(e: 'turn', f: (e: { page: number; turn: number }) => void): Promise<PluginListenerHandle>;
  addListener(e: 'moving', f: (e: { on: boolean }) => void): Promise<PluginListenerHandle>;
  addListener(e: 'fail', f: (e: { error: string }) => void): Promise<PluginListenerHandle>;
  /** Recite mode (MushafRecite.java; src/ui/recite.ts): the whole state each time it changes; `on: false` ends it. */
  recite(o: ReciteState): Promise<void>;
  addListener(e: 'reciteTap', f: (e: { key: number }) => void): Promise<PluginListenerHandle>;
}

/** Recite mode on the phone. Area (`x, y, w, h`) and the glow's line (`glowY`, the top of the Recite bar) in CSS px of
 *  the web view; pages `from`..`to` are the ones in rows; words as keys s * 1e6 + a * 1000 + glyph position
 *  (src/data/recite.ts wkey). `big`: the words are out of the page in big rows (the voice found its place). */
export interface ReciteState {
  on: boolean; big?: boolean; hide?: boolean; listen?: boolean;
  x?: number; y?: number; w?: number; h?: number; glowY?: number;
  from?: number; to?: number; lens?: number;
  said?: number[]; bad?: number[]; dots?: number[]; gold?: number[]; green?: number[];
  /** tajweed slips: [key, x0, x1, …], the letter's share of the word's width from its right edge */
  orange?: number[];
  colors?: { ink: string; back?: string; orange?: string; said: string; bad: string; gold: string; green: string; lens: string; glowA: string; glowB: string; glowC: string };
}

export interface Arm {
  on: boolean; page: number; turn: number; ready: boolean;
  x: number; y: number; w: number; h: number; gap: number; dpr: number; count: number;
  /** Pictures the phone may keep (others it forgets). */
  keep: number[];
  play: number[] | null; // [s, a, w] (w 0: the whole ayah; a 0: the Bismillah)
  sel: number[] | null; // [s, lo, hi]
  colors: { play: string; word: string; sel: string; back: string; skel: string };
  reduce: boolean;
  /** The reader at rest (step 3): nothing moves on the page and the phone holds this very version of its picture, so
   *  the phone draws the page itself and stays up, and a turn lands with no hand-over. */
  rest: boolean;
  /** What the page lays over the pages (pills, hints, toasts…): x, y, w, h… in CSS px; left out of the phone's
   *  drawing so the page's own pixels show there, and swipes starting there are the page's. */
  holes: number[];
}

export const Mushaf = registerPlugin<MushafPlugin>('Mushaf');

type Mock = (k: string, o: unknown) => unknown;
const mock = () => (globalThis as { __mushaf?: Mock }).__mushaf;

/** Whether the phone turns the pages here. */
export function nativePagesOn(): boolean {
  if (!feature('nativeAnim')) return false;
  if (import.meta.env.DEV && mock()) return true;
  return hasPlugin('Mushaf');
}

function send<K extends 'arm' | 'paper' | 'page' | 'draw' | 'off' | 'recite'>(k: K, o: Parameters<MushafPlugin[K]>[0]): Promise<unknown> {
  const m = mock();
  if (m) return Promise.resolve(m(k, o));
  return (Mushaf[k] as (x: unknown) => Promise<unknown>)(o);
}
function on(e: 'turn' | 'moving' | 'fail' | 'reciteTap', f: (e: never) => void): () => void {
  const g = globalThis as { __mushaf?: unknown; __mushafOn?: Record<string, (e: unknown) => void> };
  if (g.__mushaf) { (g.__mushafOn ??= {})[e] = f as (e: unknown) => void; return () => { delete g.__mushafOn?.[e]; }; }
  let h: PluginListenerHandle | null = null, gone = false;
  void (Mushaf.addListener as (e: string, f: unknown) => Promise<PluginListenerHandle>)(e, f).then((x) => { if (gone) void x.remove(); else h = x; }).catch(() => {});
  return () => { gone = true; void h?.remove(); };
}

/** Recite mode's state to the phone (and to the benches' stand-in). */
export const sendRecite = (o: ReciteState) => send('recite', o);
/** A word tapped in Recite mode (0: no word). */
export const onReciteTap = (f: (e: { key: number }) => void) => on('reciteTap', f as (e: never) => void);

// ---------- colours

let cctx: CanvasRenderingContext2D | null = null;
/** Any CSS colour as #aarrggbb. */
export function argb(c: string, alpha = 1): string {
  if (!cctx) { const cv = document.createElement('canvas'); cv.width = cv.height = 1; cctx = cv.getContext('2d', { willReadFrequently: true })!; }
  cctx.fillStyle = '#000'; cctx.fillStyle = c.trim() || '#000';
  const v = String(cctx.fillStyle);
  let r = 0, g = 0, b = 0, a = 1;
  if (v.startsWith('#')) { r = parseInt(v.slice(1, 3), 16); g = parseInt(v.slice(3, 5), 16); b = parseInt(v.slice(5, 7), 16); }
  else if (/^rgba?\(/.test(v)) { const m = v.match(/[\d.]+/g)?.map(Number) ?? []; [r, g, b] = m; a = m[3] ?? 1; }
  else {
    // CSS Color 4 values ("color(srgb 0.98 0.96 0.91)", oklab(…)): what color-mix() computes to on web views ≥ 111. Read
    // as rgb() they were 0-1 numbers, so nearly black: a hard black stripe between the phone's sheets in light mode on
    // WebView 124 (QA run 267). The canvas turns them into sRGB itself.
    cctx.clearRect(0, 0, 1, 1); cctx.fillRect(0, 0, 1, 1);
    const d = cctx.getImageData(0, 0, 1, 1).data;
    [r, g, b] = [d[0], d[1], d[2]]; a = d[3] / 255;
  }
  const hx = (n: number) => Math.round(Math.max(0, Math.min(255, n))).toString(16).padStart(2, '0');
  return `#${hx(a * alpha * 255)}${hx(r)}${hx(g)}${hx(b)}`;
}

// ---------- pictures

const breathe = () => new Promise<void>((r) => ('requestIdleCallback' in window ? requestIdleCallback(() => r(), { timeout: 400 }) : setTimeout(r, 30)));

function base64(c: HTMLCanvasElement): Promise<string> {
  // toBlob encodes away from the page's main thread (Chromium); the data URL only wraps the bytes.
  return new Promise((ok, no) => c.toBlob((b) => {
    if (!b) { no(new Error('no picture')); return; }
    const fr = new FileReader();
    fr.onload = () => ok(String(fr.result).split(',')[1] ?? '');
    fr.onerror = () => no(fr.error);
    fr.readAsDataURL(b);
  }, 'image/png'));
}

interface Shadow { color: string; x: number; y: number; blur: number; spread: number; inset: boolean }
/** A box-shadow list, computed ("rgba(…) 0px 0px 28px 0px inset, …") or as written ("inset 0 0 28px rgba(…)"). */
export function shadows(v: string): Shadow[] {
  if (!v || v === 'none') return [];
  const out: Shadow[] = [];
  for (const part of v.split(/,(?![^(]*\))/)) {
    const color = part.match(/(rgba?|hsla?|color)\([^)]*\)|#[0-9a-f]+/i)?.[0] ?? 'rgba(0,0,0,0)';
    const nums = part.replace(color, '').match(/-?(?:\d+\.?\d*|\.\d+)(?:px)?/g)?.map(parseFloat) ?? []; // "0" too, as written
    out.push({ color, x: nums[0] ?? 0, y: nums[1] ?? 0, blur: nums[2] ?? 0, spread: nums[3] ?? 0, inset: /\binset\b/.test(part) });
  }
  return out;
}

const imgs = new Map<string, Promise<HTMLImageElement>>();
function image(src: string): Promise<HTMLImageElement> {
  let p = imgs.get(src);
  if (!p) {
    p = new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => no(new Error('image')); i.src = src; });
    imgs.set(src, p);
    if (imgs.size > 8) imgs.delete(imgs.keys().next().value!);
  }
  return p;
}

/** The grain tile a page paints (light mode's paper texture), or '' (dark mode, old-phone mode). Read from the page's
 *  own value: while the phone draws the pages, the page leaves the grain and the shadows out (styles.css `.np`). */
export const grainUrl = (pg: HTMLElement) => /url\("?(.*?)"?\)$/.exec(getComputedStyle(pg).getPropertyValue('--paper-grain').trim())?.[1] ?? '';
/** The sheet's shadows as the page would draw them (`.mushaf-strip .mushaf-page` in styles.css): none when the edge is
 *  none (dark, old-phone mode: the whole list is then invalid, so the sheet's own shadow goes too). */
export function paperShadow(pg: HTMLElement): string {
  const cs = getComputedStyle(pg), edge = cs.getPropertyValue('--paper-edge').trim(), sheet = cs.getPropertyValue('--paper-sheet').trim();
  return !edge || edge === 'none' ? 'none' : sheet ? `${edge}, ${sheet}` : edge;
}
const grains = new Map<string, Promise<string>>();
/** The grain tile at the screen's scale as PNG base64, made once a session per scale (noise does not compress: it is
 *  1.4 MB at 2.75×, so it goes to the phone once, never inside the paper, which it made 3.4 MB a send). */
function grainTile(url: string, dpr: number): Promise<string> {
  const k = `${dpr}|${url}`;
  let p = grains.get(k);
  if (!p) {
    p = image(url).then((t) => {
      const [c, x] = cpuCanvas((t.naturalWidth || 280) * dpr, (t.naturalHeight || 280) * dpr);
      x.drawImage(t, 0, 0, c.width, c.height);
      return base64(c);
    });
    p.catch(() => grains.delete(k));
    grains.set(k, p);
  }
  return p;
}

/** A canvas drawn and read on the CPU. A GPU canvas waits on the GPU process to be made and read back; on a phone
 *  whose GPU is slow or busy (the emulator's software GPU while light mode's first screen rasterises) that held the
 *  page's main thread for seconds in light mode only (QA gate run 235: 36 s at 6x in the paper's canvas, the opening
 *  left on screen 9 s). The paper, the grain tile and the ink are drawn once and sent as PNG: the CPU's work. */
function cpuCanvas(w: number, h: number): [HTMLCanvasElement, CanvasRenderingContext2D] {
  const c = document.createElement('canvas');
  c.width = Math.max(1, Math.round(w)); c.height = Math.max(1, Math.round(h));
  return [c, c.getContext('2d', { willReadFrequently: true })!];
}

/** One shadow of the sheet on its own canvas, the size of the paper's canvas (`m` CSS px round the sheet), drawn at
 *  `k` canvas px a CSS px: a wide blur is smooth, so it is drawn small and stretched (no visible difference) and costs
 *  a few percent of drawing it at the screen's scale. The shape lies far off the canvas and only its shadow is
 *  brought back (`shadowOffset`), so nothing sharp is stretched. Inset: the shadow of a frame round the sheet. */
function shadowLayer(w: number, h: number, m: number, s: Shadow, dpr: number): HTMLCanvasElement {
  const k = Math.min(dpr, Math.max(0.5, 8 / Math.max(s.blur, 1)));
  const [c, x] = cpuCanvas((w + 2 * m) * k, (h + 2 * m) * k);
  x.setTransform(k, 0, 0, k, m * k, m * k);
  const away = w + h + 4 * m + 400 + 4 * s.blur;
  x.shadowColor = s.color; x.shadowBlur = s.blur * k; x.shadowOffsetX = (s.x + away) * k; x.shadowOffsetY = s.y * k;
  x.fillStyle = '#000';
  if (s.inset) {
    const big = s.blur * 1.5 + Math.abs(s.x) + Math.abs(s.y) + 8;
    x.beginPath();
    x.rect(-big - away, -big, w + 2 * big, h + 2 * big);
    x.rect(s.spread - away, s.spread, w - 2 * s.spread, h - 2 * s.spread);
    x.fill('evenodd');
  } else x.fillRect(-s.spread - away, -s.spread, w + 2 * s.spread, h + 2 * s.spread);
  return c;
}

/** The page's paper as a solid colour, so the phone's sheet never lets the web page under it show through. QA 14 Dec: on
 *  a web view without color-mix (WebView 109) the page's own background was see-through, and its words showed twice
 *  while a sheet moved over them. */
export function solidPaper(el: Element): string {
  const cs = getComputedStyle(el);
  for (const c of [cs.backgroundColor, cs.getPropertyValue('--paper'), getComputedStyle(document.body).backgroundColor]) {
    if (c && c.trim() && argb(c).startsWith('#ff')) return c.trim();
  }
  return matchMedia('(prefers-color-scheme: dark)').matches ? '#12110e' : '#fbf6e8';
}

/** The paper as the page paints it: the outer shadow, the paper colour, the grain tile from the page's top left
 *  (unless `grain` is false: the phone repeats it itself) and the inner edge, on a canvas `m` CSS px larger on every side. */
export async function paintPaper(pg: HTMLElement, dpr: number, m: number, grain = true): Promise<HTMLCanvasElement> {
  const cs = getComputedStyle(pg);
  const w = pg.offsetWidth, h = pg.offsetHeight;
  const [c, x] = cpuCanvas((w + 2 * m) * dpr, (h + 2 * m) * dpr);
  x.setTransform(dpr, 0, 0, dpr, m * dpr, m * dpr);
  const sh = shadows(paperShadow(pg));
  // Outer shadows under the sheet (blur → canvas shadowBlur: both a Gaussian of half the value).
  for (const s of sh.filter((s) => !s.inset)) x.drawImage(shadowLayer(w, h, m, s, dpr), -m, -m, w + 2 * m, h + 2 * m);
  x.clearRect(0, 0, w, h);
  x.fillStyle = solidPaper(pg);
  x.fillRect(0, 0, w, h);
  x.fillStyle = cs.backgroundColor;
  x.fillRect(0, 0, w, h);
  const url = grain ? grainUrl(pg) : '';
  if (url) {
    // The tile drawn at the screen's own scale, as the page rasterises it.
    const t = await image(url);
    const tw = t.naturalWidth || 280, th = t.naturalHeight || 280;
    const [tile, tx] = cpuCanvas(tw * dpr, th * dpr);
    tx.drawImage(t, 0, 0, tile.width, tile.height);
    const pat = x.createPattern(tile, 'repeat')!;
    pat.setTransform(new DOMMatrix([1 / dpr, 0, 0, 1 / dpr, 0, 0]));
    x.fillStyle = pat;
    x.fillRect(0, 0, w, h);
  }
  // Inner edges, seen only inside the sheet.
  const ins = sh.filter((s) => s.inset);
  if (ins.length) {
    x.save();
    x.beginPath(); x.rect(0, 0, w, h); x.clip();
    for (const s of ins) x.drawImage(shadowLayer(w, h, m, s, dpr), -m, -m, w + 2 * m, h + 2 * m);
    x.restore();
  }
  return c;
}

/** Where the page puts the baseline inside an element's box (CSS px from its top): a zero-size probe on the
 *  baseline, measured, taken out again (the engine rounds the line box's metrics its own way). */
function baseline(el: Element): number {
  const pr = document.createElement('i');
  pr.style.cssText = 'display:inline-block;width:0;height:0;vertical-align:baseline';
  el.append(pr);
  const v = pr.getBoundingClientRect().bottom - el.getBoundingClientRect().top;
  pr.remove();
  return v;
}
let snapDpr = 1;
/** Text sits on whole device pixels up and down, as the page's own text does. */
const SNAP = (v: number) => Math.round(v * snapDpr) / snapDpr;

/** Text of an element drawn where the page draws it: right-aligned in its box (the page is right to left), on the
 *  baseline its line box puts it (half the leading above the ascent). */
function text(x: CanvasRenderingContext2D, el: Element, at: DOMRect, r: DOMRect, font: string, align: CanvasTextAlign, lead: number) {
  x.font = font;
  x.textAlign = align;
  const base = SNAP(r.top - at.top + lead);
  const px = align === 'center' ? r.left - at.left + r.width / 2 : r.right - at.left;
  x.fillText(el.textContent ?? '', px, base);
}

function roundRect(x: CanvasRenderingContext2D, l: number, t: number, w: number, h: number, r: number) {
  r = Math.max(0, Math.min(r, w / 2, h / 2));
  x.beginPath();
  x.roundRect(l, t, w, h, r);
}

/** One page's ink as the page draws it (its own font, the same glyph codes), with each word's place. */
export async function paintInk(pg: HTMLElement, dpr: number): Promise<{ canvas: HTMLCanvasElement; words: number[]; bas: number[] }> {
  const at = pg.getBoundingClientRect();
  const w = pg.offsetWidth, h = pg.offsetHeight;
  const sx = at.width / w || 1; // a page caught mid-transform (never scaled, but stay exact)
  snapDpr = dpr;
  const [c, x] = cpuCanvas(w * dpr, h * dpr);
  x.setTransform(dpr / sx, 0, 0, dpr / sx, 0, 0);
  x.direction = 'rtl';
  const cs = getComputedStyle(pg);
  const ink = cs.color;
  const words: number[] = [], bas: number[] = [];
  let wordFont = '', lead = 0;
  for (const line of pg.querySelectorAll<HTMLElement>('.mp-line')) {
    const lr = line.getBoundingClientRect();
    if (line.classList.contains('mp-surah')) {
      const fr = line.querySelector<HTMLElement>('.surah-frame');
      if (fr) {
        const f = getComputedStyle(fr), r = fr.getBoundingClientRect();
        const l = r.left - at.left, t = r.top - at.top, rad = parseFloat(f.borderTopLeftRadius) || 0;
        const bw = parseFloat(f.borderTopWidth) || 0, ow = parseFloat(f.outlineWidth) || 0, off = parseFloat(f.outlineOffset) || 0;
        if (ow && f.outlineStyle !== 'none') {
          x.strokeStyle = f.outlineColor; x.lineWidth = ow;
          const e = off + ow / 2;
          roundRect(x, l - e, t - e, r.width + 2 * e, r.height + 2 * e, rad + e); x.stroke();
        }
        x.fillStyle = f.backgroundColor;
        roundRect(x, l, t, r.width, r.height, rad); x.fill();
        if (bw && f.borderTopStyle !== 'none') {
          x.strokeStyle = f.borderTopColor; x.lineWidth = bw;
          roundRect(x, l + bw / 2, t + bw / 2, r.width - bw, r.height - bw, rad - bw / 2); x.stroke();
        }
        const nm = fr.querySelector<HTMLElement>('.surah-name');
        if (nm) {
          const n = getComputedStyle(nm);
          x.fillStyle = n.color;
          text(x, nm, at, nm.getBoundingClientRect(), `${n.fontSize} ${n.fontFamily}`, 'center', baseline(nm));
        }
      }
      continue;
    }
    if (line.classList.contains('mp-basmala')) {
      bas.push(Number(line.dataset.s) || 0, lr.left - at.left, lr.top - at.top, lr.width, lr.height);
      const svg = line.querySelector('svg');
      if (svg) {
        const r = svg.getBoundingClientRect();
        const copy = svg.cloneNode(true) as SVGElement;
        copy.setAttribute('width', String(r.width)); copy.setAttribute('height', String(r.height));
        copy.style.color = getComputedStyle(svg).color;
        if (!copy.getAttribute('xmlns')) copy.setAttribute('xmlns', 'http://www.w3.org/2000/svg');
        // Drawn at the screen's scale from the vector, not stretched from a small picture.
        const src = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(new XMLSerializer().serializeToString(copy))}`;
        try { const i = await image(src); x.drawImage(i, r.left - at.left, r.top - at.top, r.width, r.height); } catch { /* left out: the phone then shows the page's own */ throw new Error('basmala'); }
      }
      continue;
    }
    for (const wd of line.querySelectorAll<HTMLElement>('.w')) {
      if (!wordFont) { const s = getComputedStyle(wd); wordFont = `${s.fontWeight} ${s.fontSize} ${s.fontFamily}`; lead = baseline(wd); }
      const r = wd.getBoundingClientRect();
      x.fillStyle = ink;
      text(x, wd, at, r, wordFont, 'right', lead);
      words.push(Number(wd.dataset.s), Number(wd.dataset.a), Number(wd.dataset.p), r.left - at.left, r.top - at.top, r.width, r.height, lr.top - at.top, lr.height);
    }
  }
  for (const mk of pg.querySelectorAll<HTMLElement>('.mp-mark')) {
    const s = getComputedStyle(mk), r = mk.getBoundingClientRect();
    x.save();
    x.globalAlpha = Number(s.opacity) || 1;
    x.fillStyle = s.backgroundColor;
    roundRect(x, r.left - at.left, r.top - at.top, r.width, r.height, parseFloat(s.borderTopLeftRadius) || 0); x.fill();
    x.restore();
  }
  return { canvas: c, words, bas };
}

// ---------- the reader's side

export interface Reader {
  /** The pages' window (.mushaf-view) and the whole reader (main.mushaf). */
  view: HTMLElement; area: HTMLElement;
  page(): number;
  /** A page laid out and fitted in the strip (not a placeholder), if there is one. */
  pageEl(p: number): HTMLElement | null;
  /** The page shows `page` at rest (no slide under way, its sheet in place). */
  atRest(): boolean;
  /** The phone landed on `p`. */
  turned(p: number): void;
  /** The phone moves sheets now (the reader holds back its own work). */
  moving(on: boolean): void;
  playing(): { s: number; a: number; w: number | null } | null;
  selection(): { surah: number; lo: number; hi: number } | null;
  count: number;
}

const GAP = 16; // mushaf.ts W(): a page width plus a small gap between the sheets
const M = 24; // room around the paper for the sheet's shadow (14 px blur)

export function startNativePages(r: Reader) {
  let turn = 0, dead = false, failed = 0, last = '', busy = false, queued = false;
  let paperSig = '', grainSig = ''; // grainSig: the grain tile the phone holds (it says when it lost it)
  // The grain tile may go now (a quiet moment after the first screen). Making it (an SVG noise drawn and encoded as a
  // 1.4 MB PNG) and passing it over the bridge held up the first screen in light mode only (QA run 203: the opening
  // stayed while dark was already on Read, and a first tap landed late). The phone keeps it from then on, also
  // between starts, so usually it never goes again; until it is there the paper shows without its faint grain.
  let grainOk = '', grainAsked = '';
  // The grain going over once it may: the phone keeps drawing the page on the plain paper meanwhile (the paper's
  // version is not cleared, which handed the page back to the web's own plain paper for the seconds the tile took to
  // make and pass over: QA gate run 248, light, a flat page right after the first tap, the grain ~8 s later).
  let regrain = false, restSeen = false;
  const have = new Map<number, string>(); // page → the picture's version the phone holds

  const dprNow = () => window.devicePixelRatio || 1;
  const wide = () => document.body.classList.contains('mushaf-wide');
  /** Nothing lies over the pages: the middle and the edges of the window are the page's own. */
  function clear(v: DOMRect) {
    for (const fx of [0.06, 0.5, 0.94]) for (const fy of [0.03, 0.5, 0.97]) {
      const el = document.elementFromPoint(v.left + v.width * fx, v.top + v.height * fy);
      if (!el || !r.view.contains(el)) return false;
    }
    return true;
  }
  function inkSig(pg: HTMLElement, p: number) {
    const cs = getComputedStyle(pg);
    return [p, pg.offsetWidth, pg.offsetHeight, dprNow(), pg.style.getPropertyValue('--f'), pg.style.getPropertyValue('--lh'), cs.color, cs.fontFamily,
      getComputedStyle(document.documentElement).getPropertyValue('--accent'), pg.querySelectorAll('.mp-mark').length,
      [...pg.querySelectorAll('.mp-mark')].map((m) => (m as HTMLElement).style.top).join(), document.fonts.status].join('|');
  }
  function paperSigOf(pg: HTMLElement) {
    const cs = getComputedStyle(pg);
    return [pg.offsetWidth, pg.offsetHeight, dprNow(), cs.backgroundColor, paperShadow(pg), grainUrl(pg).length].join('|');
  }

  function armNow(): Arm {
    const v = r.view.getBoundingClientRect();
    const p = r.page();
    const pg = r.pageEl(p);
    // A bar the phone draws (./readerBars.ts) lies over the pages as the page's own did.
    // Under a full kit page (the rival page, the shop… opened from Read) the page is the web's again, out of sight under
    // it: the phone's drawing lay over that page (QA 8 Dec: the Quran text showed through the rival page).
    const ok = !dead && !wide() && !!pg && r.atRest() && clear(v) && paperSig !== '' && !document.documentElement.classList.contains('kit-full');
    const pl = r.playing(), sl = r.selection();
    const rest = ok && !!pg && have.get(p) === inkSig(pg, p) && paperSig === paperSigOf(pg) && !pg.querySelector('.pulse, .stop-here');
    return {
      on: ok, page: p, turn, ready: !!pg && r.atRest(),
      x: v.left, y: v.top, w: v.width, h: v.height, gap: GAP, dpr: dprNow(), count: r.count,
      keep: [p - 2, p - 1, p, p + 1, p + 2].filter((q) => q >= 1 && q <= r.count),
      play: pl ? [pl.s, pl.a, pl.w ?? 0] : null,
      sel: sl ? [sl.surah, sl.lo, sl.hi] : null,
      colors: colorsOf(pg ?? r.view),
      reduce: reduce.matches,
      rest, holes: rest ? holesOver(v) : [],
    };
  }

  // The colours change only with the theme, light / dark or the page's own classes: read again only then (each look
  // used to read four computed styles; QA run 146: the reader's looks took 300-470 ms a second at 6x while it opened).
  let colorKey = '', colors: Arm['colors'] | null = null;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)'), darkQ = matchMedia('(prefers-color-scheme: dark)');
  function colorsOf(root: HTMLElement): Arm['colors'] {
    // light / dark is in the key: Settings → Appearance in place changes no class, and the old paper stayed (QA run 271)
    const d = document.documentElement, k = `${darkQ.matches}|${d.className}|${d.dataset.theme ?? ''}|${root.className}|${r.area.className}`;
    if (colors && k === colorKey) return colors;
    const cs = getComputedStyle(root), acc = cs.getPropertyValue('--accent');
    colors = {
      play: argb(acc, 0.13), word: argb(acc), sel: argb(cs.getPropertyValue('--sel') || 'rgba(0,0,0,.1)'),
      back: argb(solidPaper(r.area)), skel: argb(cs.color, 0.08),
    };
    colorKey = k;
    return colors;
  }

  /** Everything the page shows over the pages' window: the siblings along the reader's way up to the body (where
   *  pills, hints, bars, toasts and sheets live), visible and overlapping, each with a margin for a short slide. */
  function holesOver(v: DOMRect): number[] {
    const out: number[] = [];
    const seen = new Set<Element>();
    const look = (el: Element) => {
      if (seen.has(el) || el.contains(r.view) || el.hasAttribute('data-mushaf-mock') || /^(SCRIPT|STYLE|LINK|TEMPLATE)$/.test(el.tagName)) return;
      seen.add(el);
      const b = el.getBoundingClientRect();
      if (!b.width || !b.height || b.right <= v.left || b.left >= v.right || b.bottom <= v.top || b.top >= v.bottom) return;
      const cs = getComputedStyle(el);
      if (cs.display === 'none' || cs.visibility === 'hidden' || cs.contentVisibility === 'hidden' || Number(cs.opacity) === 0) return;
      const P = 24;
      out.push(round(b.left - P), round(b.top - P), round(b.width + 2 * P), round(b.height + 2 * P));
    };
    for (let n: Element | null = r.view; n && n !== document.documentElement; n = n.parentElement) for (const c of n.parentElement?.children ?? []) look(c);
    return out;
  }

  async function paintOne(): Promise<boolean> {
    const p = r.page();
    const cur = r.pageEl(p);
    if (!cur || wide()) return false;
    const dpr = dprNow();
    const ps = paperSigOf(cur);
    if (ps !== paperSig || regrain) {
      const again = regrain && ps === paperSig;
      regrain = false;
      const t0 = performance.now();
      const c = await paintPaper(cur, dpr, M, false);
      if (import.meta.env.DEV) ((globalThis as { __mushafPaper?: number[] }).__mushafPaper ??= []).push(performance.now() - t0);
      const url = grainUrl(cur), gsig = url ? `${dpr}|${url.length}` : '';
      const o = { sig: ps, png: await base64(c), w: cur.offsetWidth, h: cur.offsetHeight, m: M, dpr, back: argb(solidPaper(r.area)), gsig };
      const ok = !!gsig && gsig === grainOk;
      const got = await send('paper', ok && gsig !== grainSig ? { ...o, grain: await grainTile(url, dpr) } : o) as { need?: boolean } | undefined;
      if (got?.need && gsig) {
        if (ok) await send('paper', { ...o, grain: await grainTile(url, dpr) });
        else if (grainAsked !== gsig) {
          grainAsked = gsig;
          void import('../quiet').then((q) => q.whenQuiet(() => { if (dead) return; grainOk = gsig; regrain = true; soon(); }, 2500, 15000));
        }
      }
      paperSig = ps; grainSig = got?.need && !ok ? '' : gsig;
      // when the phone's page first shows, and when its grain does (the QA rig keeps these lines)
      if (again && grainSig) console.info(`[mnat] grain on the phone at ${Math.round(performance.now())} ms`);
      return true;
    }
    // The page, the next one (the one a reader swipes to), the previous, then two away.
    for (const q of [p, p + 1, p - 1, p + 2, p - 2]) {
      const pg = r.pageEl(q);
      if (!pg) continue;
      const sig = inkSig(pg, q);
      if (have.get(q) === sig) continue;
      if (await drawNative(pg, q, sig, dpr)) {
        have.set(q, sig);
        for (const k of have.keys()) if (Math.abs(k - p) > 2) have.delete(k);
        return true;
      }
      if (document.fonts.status !== 'loaded') await document.fonts.ready;
      const t0 = performance.now();
      const ink = await paintInk(pg, dpr);
      if (import.meta.env.DEV) ((globalThis as { __mushafCost?: number[] }).__mushafCost ??= []).push(performance.now() - t0);
      if (inkSig(pg, q) !== sig) return true; // changed while drawing: again
      await send('page', { page: q, sig, png: await base64(ink.canvas), w: pg.offsetWidth, h: pg.offsetHeight, dpr, words: ink.words.map(round), bas: ink.bas.map(round) });
      have.set(q, sig);
      for (const k of have.keys()) if (Math.abs(k - p) > 2) have.delete(k);
      return true;
    }
    return false;
  }
  const round = (n: number) => Math.round(n * 100) / 100;

  // The phone draws the page itself when it has the page's font (step 2 of the native reader): no picture made here.
  // A page with margin marks still goes as a picture (the phone draws marks with the reader screen, step 3).
  let drawOff = mock() !== undefined;
  async function drawNative(pg: HTMLElement, q: number, sig: string, dpr: number): Promise<boolean> {
    if (drawOff || pg.classList.contains('fallback') || pg.querySelector('.mp-mark')) return false;
    try {
      const { ensurePageTtf } = await import('./qcfTtf');
      if (!fontsDone.has(q)) { await ensurePageTtf(q); fontsDone.add(q); }
      if (inkSig(pg, q) !== sig) return false;
      const cs = getComputedStyle(pg);
      const acc = cs.getPropertyValue('--accent');
      await send('draw', { page: q, sig, w: pg.offsetWidth, h: pg.offsetHeight, dpr, lh: parseFloat(cs.getPropertyValue('--lh')) || 0,
        colors: { ink: argb(cs.color), frameLine: argb(acc, 0.7), frameOutline: argb(acc, 0.4), frameFill: argb(acc, 0.07) } });
      return true;
    } catch (e) {
      if (!/no font/.test(String(e))) {
        drawOff = true; // a problem on the phone's side: pictures for the rest of the visit
        void import('../errors').then((m) => m.sentry()).then((S) => S?.captureMessage(`native mushaf draw: ${String(e)}`)).catch(() => {});
      }
      return false;
    }
  }

  async function sync() {
    if (dead) return;
    const a = armNow();
    const s = JSON.stringify(a);
    if (s !== last) {
      last = s;
      // Ready only once the page shown has been painted (two frames: laid out, then on the screen).
      if (a.ready) await new Promise((ok) => requestAnimationFrame(() => requestAnimationFrame(ok)));
      if (dead) return;
      const b = a.ready ? { ...armNow(), turn: a.turn } : a;
      if (b.rest && !restSeen) { restSeen = true; console.info(`[mnat] phone page ${b.page} at ${Math.round(performance.now())} ms, grain ${grainSig ? 'on' : 'none'}`); }
      send('arm', b).catch(problem);
    }
    if (busy) return;
    busy = true;
    try {
      while (!dead) {
        await breathe();
        if (!(await paintOne())) break;
      }
      // The page's picture is on the phone now: it may draw the page at rest (rest flips on).
      if (!dead && JSON.stringify(armNow()) !== last) queue();
      if (!dead) void warmFonts(r.page());
    } catch (e) { problem(e); } finally { busy = false; }
  }
  // The native reader's fonts (src/native/qcfTtf.ts): the pages round this one, unpacked while the phone is idle, so
  // the reader finds them on the phone. A failure here never touches page turning.
  const fontsDone = new Set<number>();
  async function warmFonts(p: number) {
    try {
      const { ensurePageTtf } = await import('./qcfTtf');
      for (const q of [p, p + 1, p - 1, p + 2, p - 2]) {
        if (dead || q < 1 || q > r.count || fontsDone.has(q)) continue;
        await breathe();
        await ensurePageTtf(q);
        fontsDone.add(q);
      }
    } catch { /* tried again at the next page */ }
  }
  function queue() { if (queued || dead) return; queued = true; requestAnimationFrame(() => { queued = false; lastSync = performance.now(); void sync(); }); }
  // What only might have changed (a mutation round the reader, the tick) is looked at no more than every 250 ms, after the
  // frame: while the reader opens, the page's own work mutates the tree all the time and every look forced a layout (nine
  // hit tests). A turn, a recitation step, a selection or a resize still look at once (queue).
  let lastSync = 0, soonT = 0, active = 0, ticks = 0;
  function soon() {
    if (queued || soonT || dead) return;
    const wait = Math.max(0, lastSync + 250 - performance.now());
    soonT = window.setTimeout(() => { soonT = 0; queue(); }, wait);
  }
  const stir = () => { active = performance.now(); };

  function problem(e: unknown) {
    failed++;
    paperSig = ''; grainSig = ''; regrain = false; have.clear(); last = '';
    if (failed > 2) stop(String(e));
    else queue();
  }
  function stop(why?: string, until?: Promise<unknown>) {
    if (dead) return;
    dead = true;
    r.area.classList.remove('np'); // the page draws its own paper again (styles.css)
    offs.forEach((f) => f());
    clearInterval(tick); clearTimeout(soonT);
    watch.disconnect();
    removeEventListener('resize', queue);
    removeEventListener('pointerdown', stir, true);
    const off = () => void send('off', {}).catch(() => {});
    if (until) void until.then(off, off); else off();
    if (why) void import('../errors').then((m) => m.sentry()).then((S) => S?.captureMessage(`native mushaf off: ${why}`)).catch(() => {});
  }

  const offs = [
    on('turn', (e: { page: number; turn: number }) => {
      if (dead) return;
      turn = Math.max(turn, e.turn);
      r.turned(e.page);
      last = ''; queue();
    }),
    on('moving', (e: { on: boolean }) => r.moving(e.on)),
    on('fail', (e: { error: string }) => stop(`phone: ${e.error}`)),
  ];
  // Back from another app: the phone may have let its pictures go and the web view may not have repainted yet, which
  // left a blank page until a tap. Everything is sent again and the page armed afresh.
  const back = () => { if (document.visibilityState !== 'visible' || dead) return; paperSig = ''; have.clear(); last = ''; queue(); };
  document.addEventListener('visibilitychange', back);
  offs.push(() => document.removeEventListener('visibilitychange', back));
  // A sheet sliding over the pages moves without changing the reader: look twice a second as well for a while after a
  // touch or a change, every 2 s otherwise, never while the app is out of sight.
  addEventListener('pointerdown', stir, { capture: true, passive: true });
  const tick = window.setInterval(() => {
    if (document.hidden || (performance.now() - active > 4000 && ++ticks % 4)) return;
    soon();
  }, 500);
  // Something laid over the pages (a pill, a hint, a toast) is left to the page within a quarter second.
  const watch = new MutationObserver(() => { stir(); soon(); });
  for (let n: Element | null = r.view.parentElement; n && n !== document.documentElement; n = n.parentElement) watch.observe(n, { childList: true, attributes: true, subtree: false, attributeFilter: ['hidden', 'class', 'open'] });
  for (const c of r.area.parentElement?.children ?? []) if (!c.contains(r.view)) watch.observe(c, { attributes: true, attributeFilter: ['hidden', 'class', 'open'] });
  addEventListener('resize', queue);
  addEventListener('kit-full', queue);
  offs.push(() => removeEventListener('kit-full', queue));
  stir();
  queue();

  return {
    /** Something on the reader changed (a page laid out, the recitation, the selection, a mark). */
    changed: () => { stir(); queue(); },
    /** `until`: leaving for a screen the phone draws, the page stays drawn (nothing more sent) until that screen is up,
     *  never a blank frame between the two (QA 12 Dec: Read → Ranks went blank for ~0.4 s at 6x). */
    stop: (until?: Promise<unknown>) => stop(undefined, until),
  };
}
