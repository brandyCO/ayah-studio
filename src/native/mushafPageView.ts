// A native mushaf page view for Learn's lessons and page memory (going native, owner 2026-12-02; asked by the Learn
// thread): one or more real Madinah pages, laid out and drawn by the phone exactly as the reader draws them
// (./mushafLayout.ts, Android MushafPageView.java, iPhone MushafPageView in MushafPlugin.swift), stacked top to bottom
// in a rectangle over the page and scrolled by the phone. Each word and each line can carry a state (hidden, hint, lit,
// missed …); taps come back with the word's key and the line. The Quran text is never touched: a state only changes
// colours, a box behind a word or a line under it; a hidden word is simply not inked.
//
// States are named by the caller and turned into plain drawing styles here (STYLES, from the app's own colours), so the
// phone needs no change for a new state: `words({set: {'2:255:3': 'hidden'}})`, several at once as 'hidden lit'.
// In the browser (development) `?pageview=mock` plays the same on a canvas over the page (drawView below is the spec
// the phone follows).
import type { PluginListenerHandle } from '@capacitor/core';
import { Mushaf, argb, type MushafPlugin } from './mushafNative';
import { hasPlugin } from '../native';
import { layoutPage, drawPage, fontMetrics, type Layout, type NameShape, type BasmalaShape, type PageFile } from './mushafLayout';

/** A drawing style (colours #aarrggbb). Words: `bg` a box behind the word, `ring` 2 px round that box, `ink` the word's
 *  colour (#00000000: not inked), `alpha` the whole word, `bar` 3 px along the box's bottom inside it, `under` a line
 *  under the word ('wavy' | 'dotted') in `underColor`, `underWidth` px. Lines: the same over the line's whole box. */
export interface Style { bg?: string; ring?: string; ink?: string; alpha?: number; bar?: string; under?: 'wavy' | 'dotted'; underColor?: string; underWidth?: number }

export interface ViewOpts {
  id: string; pages: number[];
  /** CSS px of the web view; `pageH` each page's height (default h); `scroll` the first scroll position. */
  x: number; y: number; w: number; h: number; pageH?: number; scroll?: number;
  /** Not on screen for now (kept, with its states). */
  hidden?: boolean;
  dpr: number;
  colors: { paper: string; ink: string; frameLine: string; frameOutline: string; frameFill: string };
  styles: Record<string, Style>;
}

export interface PageViewPlugin {
  /** Shows (or moves / updates) a view; rejects "no font" when a page's TTF is not on the phone. */
  view(o: ViewOpts): Promise<{ pageH: number; height: number }>;
  viewOff(o: { id: string }): Promise<void>;
  /** States of words by key "s:a:p" (the word's position in its ayah, as the reader's data-p). '' or 'normal' clears one. */
  words(o: { id: string; set: Record<string, string>; clear?: boolean }): Promise<void>;
  /** States of lines by key "page:line" (line 1–15 of the page, headers and the Bismillah counted). */
  lines(o: { id: string; set: Record<string, string>; clear?: boolean }): Promise<void>;
  scrollTo(o: { id: string; y: number; smooth?: boolean }): Promise<void>;
  addListener(e: 'viewTap', f: (e: { id: string; key: string | null; page: number; line: number }) => void): Promise<PluginListenerHandle>;
  addListener(e: 'viewScroll', f: (e: { id: string; y: number }) => void): Promise<PluginListenerHandle>;
  addListener(e: 'viewFail', f: (e: { id: string; error: string }) => void): Promise<PluginListenerHandle>;
}

const P = Mushaf as unknown as MushafPlugin & PageViewPlugin;

/** The app's colours for the states the lessons and page memory use (learn.css .lw / .mp-line). */
export function lessonStyles(root: Element = document.documentElement): Record<string, Style> {
  const cs = getComputedStyle(root);
  const v = (k: string, d: string) => cs.getPropertyValue(k).trim() || d;
  const ink = v('--ink', '') || cs.color, acc = v('--accent', '#0a6e55'), sel = v('--sel', 'rgba(10,110,85,.18)');
  const red = '#d4383d', amber = '#e08a00', gold = '#f59f00', violet = '#6c5ce7';
  const good = v('--good', '#2e9e4f'), bad = v('--bad', red);
  const clear = '#00000000';
  return {
    dim: { alpha: 0.3 },
    hidden: { bg: argb(ink, 0.12), ink: clear },
    hint: { bg: argb(ink, 0.12), ink: argb(ink, 0.22) },
    lit: { bg: argb(sel), ring: argb(sel), ink: argb(acc) },
    'hidden lit': { bg: argb(sel), ring: argb(sel), ink: argb(acc) },
    heard: { ink: argb(acc) },
    missed: { bg: argb(red, 0.14), bar: argb(red), ink: argb(red) },
    skipped: { bar: argb(red), ink: argb(red) },
    wrong: { ink: argb(red), under: 'wavy', underColor: argb(red), underWidth: 1.5 },
    unclear: { under: 'dotted', underColor: argb(ink, 0.45), underWidth: 2 },
    harakah: { under: 'wavy', underColor: argb(amber), underWidth: 2 },
    helped: { bar: argb(gold) },
    slot: { bg: argb(violet, 0.32), ink: clear },
    start: { ink: argb(violet) },
    fill: { ink: argb(good) },
    // lines
    mark: { bg: argb(violet, 0.12), ring: argb(violet, 0.38) },
    right: { bg: v('--good-bg', '') ? argb(v('--good-bg', '')) : argb(good, 0.14), ring: argb(good) },
    'wrong-line': { bg: v('--bad-bg', '') ? argb(v('--bad-bg', '')) : argb(bad, 0.14), ring: argb(bad) },
  };
}

/** Whether the phone can show page views (an app build with the native reader). */
export function pageViewAvailable(): boolean {
  if (import.meta.env.DEV && new URLSearchParams(location.search).get('pageview') === 'mock') return true;
  return hasPlugin('Mushaf');
}

export interface PageView {
  words(set: Record<string, string>, clear?: boolean): Promise<void>;
  lines(set: Record<string, string>, clear?: boolean): Promise<void>;
  /** A new place / size, or hidden while something lies over it. */
  move(r: { x: number; y: number; w: number; h: number; pageH?: number; hidden?: boolean }): Promise<void>;
  scrollTo(y: number, smooth?: boolean): Promise<void>;
  onTap(f: (e: { key: string | null; page: number; line: number }) => void): void;
  onScroll(f: (y: number) => void): void;
  /** The phone could not draw the view (it hides itself): show the page's own words again. Reported to Sentry. */
  onFail(f: (why: string) => void): void;
  close(): Promise<void>;
  pageH: number; height: number;
}

let seq = 0;
/** Opens a page view: the pages' fonts first (./qcfTtf.ts), then the phone draws them. Throws when the phone cannot
 *  (an older app, a font that will not unpack): the caller keeps its own page then. */
export async function openPageView(o: Omit<ViewOpts, 'id' | 'colors' | 'styles' | 'dpr'> & { styles?: Record<string, Style>; root?: Element }): Promise<PageView> {
  const mockOn = import.meta.env.DEV && new URLSearchParams(location.search).get('pageview') === 'mock';
  const id = `pv${++seq}`;
  const root = o.root ?? document.querySelector('.mushaf-page') ?? document.documentElement;
  const cs = getComputedStyle(root);
  const acc = cs.getPropertyValue('--accent');
  const opts: ViewOpts = {
    ...o, id, dpr: window.devicePixelRatio || 1,
    colors: { paper: argb(cs.getPropertyValue('--paper') || '#fff'), ink: argb(cs.getPropertyValue('--ink') || cs.color), frameLine: argb(acc, 0.7), frameOutline: argb(acc, 0.4), frameFill: argb(acc, 0.07) },
    styles: o.styles ?? lessonStyles(root),
  };
  const api: PageViewPlugin = mockOn ? await mockPlugin() : P;
  if (!mockOn) {
    const { ensurePageTtf } = await import('./qcfTtf');
    for (const p of o.pages) await ensurePageTtf(p);
  }
  let state = { ...opts };
  const r = await api.view(state);
  const taps: ((e: { key: string | null; page: number; line: number }) => void)[] = [];
  const scrolls: ((y: number) => void)[] = [];
  const fails: ((why: string) => void)[] = [];
  const hs = [
    api.addListener('viewFail', (e) => {
      if (e.id !== id) return;
      void import('../errors').then((m) => m.sentry()).then((S) => S?.captureMessage(`native page view: ${e.error}`)).catch(() => {});
      fails.forEach((f) => f(e.error));
    }),
    api.addListener('viewTap', (e) => { if (e.id === id) taps.forEach((f) => f(e)); }),
    api.addListener('viewScroll', (e) => { if (e.id === id) scrolls.forEach((f) => f(e.y)); }),
  ];
  const view: PageView = {
    pageH: r.pageH, height: r.height,
    words: (set, clear) => api.words({ id, set, clear }),
    lines: (set, clear) => api.lines({ id, set, clear }),
    move: async (m) => { state = { ...state, ...m, scroll: undefined }; const x = await api.view(state); view.pageH = x.pageH; view.height = x.height; },
    scrollTo: (y, smooth) => api.scrollTo({ id, y, smooth }),
    onTap: (f) => { taps.push(f); },
    onScroll: (f) => { scrolls.push(f); },
    onFail: (f) => { fails.push(f); },
    close: async () => { for (const h of hs) void h.then((x) => x.remove()).catch(() => {}); await api.viewOff({ id }); },
  };
  return view;
}

// ---------- the spec the phone follows: one view's frame

export interface ViewState { pages: { page: number; L: Layout; top: number }[]; words: Map<string, string>; lines: Map<string, string> }

const css = (c: string | undefined) => {
  if (!c || c.length < 9) return c ?? '#000';
  const a = parseInt(c.slice(1, 3), 16) / 255;
  return `rgba(${parseInt(c.slice(3, 5), 16)},${parseInt(c.slice(5, 7), 16)},${parseInt(c.slice(7, 9), 16)},${a})`;
};
const clearInk = (c?: string) => !!c && c.length === 9 && c.startsWith('#00');

/** A wavy line from x0 to x1 at y (period 6 px, height ±1.5 px) or a dotted one (dots `t` wide, `t` apart). */
export function underline(x: CanvasRenderingContext2D, kind: 'wavy' | 'dotted', x0: number, x1: number, y: number, t: number, color: string) {
  x.save();
  x.strokeStyle = color; x.fillStyle = color; x.lineWidth = t;
  if (kind === 'wavy') {
    x.beginPath(); x.moveTo(x0, y);
    for (let a = x0, up = true; a < x1; a += 3, up = !up) x.quadraticCurveTo(a + 1.5, y + (up ? -3 : 3), Math.min(x1, a + 3), y);
    x.stroke();
  } else {
    for (let a = x0 + t / 2; a <= x1 - t / 2; a += 2 * t) { x.beginPath(); x.arc(a, y, t / 2, 0, Math.PI * 2); x.fill(); }
  }
  x.restore();
}

/** One frame of a view, in CSS px (the caller scales by dpr and translates by −scroll): paper, line states, then each
 *  page's frames / names / Bismillah (drawPage with its words left out), then each word in its style. */
export function drawView(x: CanvasRenderingContext2D, o: ViewOpts, s: ViewState, dpr: number, family: (p: number) => string,
  names: (s: number) => NameShape | null, basmala: BasmalaShape, y0: number, y1: number) {
  const snap = (v: number) => Math.round(v * dpr) / dpr;
  for (const pg of s.pages) {
    if (pg.top + pg.L.height < y0 || pg.top > y1) continue;
    x.save();
    x.translate(0, pg.top);
    x.fillStyle = css(o.colors.paper); x.fillRect(0, 0, o.w, pg.L.height);
    // line states: the line's box (8 px corners, the page's inner width) — dim is applied to its words below
    pg.L.rows.forEach((top, i) => {
      const y = o.styles[s.lines.get(`${pg.page}:${i + 1}`) ?? ''];
      if (!y) return;
      const bx = 8, bw = o.w - 16, bh = pg.L.rowH;
      if (y.ring) { x.fillStyle = css(y.ring); x.beginPath(); x.roundRect(bx - 2, top - 2, bw + 4, bh + 4, 10); x.fill(); x.fillStyle = css(o.colors.paper); x.beginPath(); x.roundRect(bx, top, bw, bh, 8); x.fill(); }
      if (y.bg) { x.fillStyle = css(y.bg); x.beginPath(); x.roundRect(bx, top, bw, bh, 8); x.fill(); }
    });
    drawPage(x, { ...pg.L, words: [] }, family(pg.page), { ink: css(o.colors.ink), frameLine: css(o.colors.frameLine), frameOutline: css(o.colors.frameOutline), frameFill: css(o.colors.frameFill) }, dpr, names, basmala);
    x.direction = 'rtl'; x.textAlign = 'right'; x.font = `${pg.L.f}px ${family(pg.page)}`;
    for (const w of pg.L.words) {
      const lineSt = o.styles[s.lines.get(`${pg.page}:${w.line + 1}`) ?? ''];
      const st = o.styles[s.words.get(`${w.s}:${w.a}:${w.p}`) ?? ''];
      const alpha = (st?.alpha ?? 1) * (lineSt?.alpha ?? 1);
      x.save();
      x.globalAlpha = alpha;
      if (st?.ring) { x.fillStyle = css(st.ring); x.beginPath(); x.roundRect(w.x - 2, w.y - 2, w.w + 4, w.h + 4, 6); x.fill(); }
      if (st?.bg) { x.fillStyle = css(st.bg); x.beginPath(); x.roundRect(w.x, w.y, w.w, w.h, 4); x.fill(); }
      if (st?.bar) { x.fillStyle = css(st.bar); x.save(); x.beginPath(); x.roundRect(w.x, w.y, w.w, w.h, 4); x.clip(); x.fillRect(w.x, w.y + w.h - 3, w.w, 3); x.restore(); }
      if (!clearInk(st?.ink)) { x.fillStyle = css(st?.ink ?? o.colors.ink); x.fillText(w.text, w.x + w.w, snap(w.base)); }
      if (st?.under) underline(x, st.under, w.x, w.x + w.w, w.base + 0.1 * pg.L.f + 6, st.underWidth ?? 1.5, css(st.underColor ?? st.ink ?? o.colors.ink));
      x.restore();
    }
    x.restore();
  }
}

/** The word or line under a point (CSS px inside the view, scroll included): a word's box reaches up and down its whole
 *  line and 2 px to each side. */
export function hit(s: ViewState, x: number, y: number): { key: string | null; page: number; line: number } | null {
  for (const pg of s.pages) {
    if (y < pg.top || y >= pg.top + pg.L.height) continue;
    const py = y - pg.top, L = pg.L;
    const li = L.rows.findIndex((t) => py >= t && py < t + L.rowH);
    if (li < 0) return { key: null, page: pg.page, line: 0 };
    const w = L.words.find((q) => q.line === li && x >= q.x - 2 && x <= q.x + q.w + 2);
    return { key: w ? `${w.s}:${w.a}:${w.p}` : null, page: pg.page, line: li + 1 };
  }
  return null;
}

// ---------- the browser stand-in (development): the same views on canvases over the page

async function mockPlugin(): Promise<PageViewPlugin> {
  const g = globalThis as { __pageViewMock?: PageViewPlugin };
  if (g.__pageViewMock) return g.__pageViewMock;
  const M = await import('../data/mushaf');
  const d = await M.loadMushaf();
  const listeners: Record<string, ((e: never) => void)[]> = { viewTap: [], viewScroll: [], viewFail: [] };
  const views = new Map<string, { o: ViewOpts; s: ViewState; c: HTMLCanvasElement; scroll: number }>();
  const shapes = new Map<number, NameShape>();
  const bas: BasmalaShape = await (await fetch(`${import.meta.env.BASE_URL}data/shapes/bismillah.json`)).json();
  const name = (s: number) => shapes.get(s) ?? null;
  const fileOf = (p: number): PageFile => {
    const count = new Map<string, number>(); let st: number[] = [];
    for (let i = 0; i < p; i++) {
      st = [];
      for (const l of d.pages[i].lines) {
        if (l[0] === 'h' || l[0] === 'b') continue;
        for (const seg of l as [number, number, string][]) { const k = `${seg[0]}:${seg[1]}`; const s0 = (count.get(k) ?? 0) + 1; st.push(s0); count.set(k, s0 - 1 + seg[2].split(' ').length); }
      }
    }
    return { juz: 0, lines: d.pages[p - 1].lines, st };
  };
  const paint = (id: string) => {
    const v = views.get(id); if (!v) return;
    const { o, s, c } = v;
    const dpr = o.dpr;
    c.style.cssText = `position:fixed;left:${o.x}px;top:${o.y}px;width:${o.w}px;height:${o.h}px;z-index:50;touch-action:none;${o.hidden ? 'display:none' : ''}`;
    c.width = Math.round(o.w * dpr); c.height = Math.round(o.h * dpr);
    const x = c.getContext('2d')!;
    x.setTransform(dpr, 0, 0, dpr, 0, -v.scroll * dpr);
    drawView(x, o, s, dpr, (p) => `qcf-p${p}`, name, bas, v.scroll, v.scroll + o.h);
  };
  const api: PageViewPlugin = {
    async view(o) {
      let v = views.get(o.id);
      const pageH = o.pageH ?? o.h;
      const pages: ViewState['pages'] = [];
      for (const [i, p] of o.pages.entries()) {
        await M.loadPageFont(p);
        const file = fileOf(p);
        for (const l of file.lines) if (l[0] === 'h' && !shapes.has(l[1] as number)) shapes.set(l[1] as number, await (await fetch(`${import.meta.env.BASE_URL}data/shapes/s${String(l[1]).padStart(3, '0')}.json`)).json());
        const met = fontMetrics(await (await import('./qcfTtf')).woff2ToTtf(await M.pageFontBytes(p)));
        const mc = document.createElement('canvas').getContext('2d')!;
        const font = { ...met, measure: (t: string, px: number) => { mc.font = `${px}px qcf-p${p}`; return mc.measureText(t).width; } };
        pages.push({ page: p, L: layoutPage(file, font, { page: p, w: o.w, h: pageH }, name, bas), top: i * pageH });
      }
      if (!v) {
        const c = document.createElement('canvas');
        document.body.append(c);
        v = { o, s: { pages, words: new Map(), lines: new Map() }, c, scroll: o.scroll ?? 0 };
        views.set(o.id, v);
        c.addEventListener('wheel', (e) => { const w = views.get(o.id)!; w.scroll = Math.max(0, Math.min(w.s.pages.length * (w.o.pageH ?? w.o.h) - w.o.h, w.scroll + e.deltaY)); paint(o.id); listeners.viewScroll.forEach((f) => f({ id: o.id, y: w.scroll } as never)); e.preventDefault(); }, { passive: false });
        c.addEventListener('click', (e) => { const w = views.get(o.id)!; const r = c.getBoundingClientRect(); const h = hit(w.s, e.clientX - r.left, e.clientY - r.top + w.scroll); if (h) listeners.viewTap.forEach((f) => f({ id: o.id, ...h } as never)); });
      } else { v.o = o; v.s.pages = pages; if (o.scroll !== undefined) v.scroll = o.scroll; }
      paint(o.id);
      return { pageH, height: pages.length * pageH };
    },
    async viewOff({ id }) { views.get(id)?.c.remove(); views.delete(id); },
    async words({ id, set, clear }) { const v = views.get(id); if (!v) return; if (clear) v.s.words.clear(); for (const [k, st] of Object.entries(set)) { if (!st || st === 'normal') v.s.words.delete(k); else v.s.words.set(k, st); } paint(id); },
    async lines({ id, set, clear }) { const v = views.get(id); if (!v) return; if (clear) v.s.lines.clear(); for (const [k, st] of Object.entries(set)) { if (!st || st === 'normal') v.s.lines.delete(k); else v.s.lines.set(k, st); } paint(id); },
    async scrollTo({ id, y }) { const v = views.get(id); if (!v) return; v.scroll = y; paint(id); },
    addListener(e: string, f: (e: never) => void) { listeners[e].push(f); return Promise.resolve({ remove: async () => { listeners[e] = listeners[e].filter((x) => x !== f); } }); },
  } as PageViewPlugin;
  g.__pageViewMock = api;
  return api;
}
