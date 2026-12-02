// Screens built by the phone itself (owner 2026-12-02: "we are heading in the Duolingo direction", "even scrolling
// screens, any screen"): a screen is described as a tree of plain views — columns, rows, layers, text, pictures,
// rounded boxes with a chunky bottom edge — which the phone lays out, draws and scrolls with its own views
// (Android NativeUi.java, iPhone NativeUi.swift). Text is set by the phone in the app's own font (Nunito, unpacked
// once on the device), sizes and places are worked out there; only art (icons, chests, badges, the calligraphed surah
// names) comes as pictures, the way an app ships its artwork. A tap comes back as the number a node carries and the
// screen answers it (its own logic stays in TypeScript). Where the phone placed a node with an `id` is told back
// (`laid`), so characters and living pictures (Stage) stand exactly where the phone put their place.
import { registerPlugin } from '@capacitor/core';
import { hasPlugin } from '../native';
import { dpr } from './stage';
import { woff2ToTtf } from './qcfTtf';

/** A view. Containers: `col` (top to bottom), `row` (side by side), `layer` (children over each other, the first
 *  sets the size; others centred or at `at`). Leaves: `text`, `img` (art by key), `ring` (a circle's outline),
 *  `bar` (a track and its fill, `f` 0–1), `gap` (empty room). Sizes in CSS px. Colours #aarrggbb. */
export interface N {
  k: 'col' | 'row' | 'layer' | 'text' | 'img' | 'ring' | 'bar' | 'gap';
  kids?: N[];
  // box
  bg?: string; edge?: string; ed?: number; line?: string; lw?: number; r?: number; glow?: string;
  w?: number; h?: number; minH?: number; maxW?: number; grow?: number;
  pad?: [number, number, number, number]; gap?: number;
  /** cross-axis alignment of children (col: horizontal, row: vertical) */
  al?: 's' | 'c' | 'e' | 'x';
  /** this node's own alignment inside its column / row (overrides the parent's) */
  self?: 's' | 'c' | 'e' | 'x';
  /** moved after layout (the path's sway) */
  dx?: number; dy?: number;
  /** in a `layer`: its place from the layer's top left (negative: from the right / bottom edge) */
  at?: [number, number];
  op?: number;
  tap?: number; press?: boolean; hold?: number;
  anim?: 'bob' | 'pulse' | 'breathe';
  id?: string;
  // text
  t?: string; fs?: number; fw?: number; c?: string; ls?: number; lh?: number; ta?: 's' | 'c' | 'e'; lines?: number; up?: boolean;
  // img
  src?: string;
  // bar
  f?: number; fc?: string;
  // ring
  rw?: number;
}
export interface Screen { bg: string; grad?: { y0: number; y1: number; stops: [number, string][] }; top?: N; body: N; dock?: N; topH?: number; y?: number }
interface Plugin {
  font(o: { name: string; data: string }): Promise<void>;
  art(o: { key: string; png: string; w: number; h: number }): Promise<void>;
  has(o: { keys: string[] }): Promise<{ missing: string[] }>;
  show(o: Screen & { dpr: number; rtl: boolean; w: number }): Promise<{ laid: Record<string, [number, number, number, number]>; h: number }>;
  update(o: Screen & { keep: true }): Promise<{ laid: Record<string, [number, number, number, number]>; h: number }>;
  release(o: Record<string, never>): Promise<{ y: number }>;
  gone(o: Record<string, never>): Promise<void>;
  addListener(ev: 'tap' | 'hold' | 'scroll', f: (e: { i: number; y: number }) => void): Promise<{ remove: () => void }>;
}
export const Ui = registerPlugin<Plugin>('NativeUi');
export const uiOn = () => hasPlugin('NativeUi') && !(globalThis as { __noNativeUi?: boolean }).__noNativeUi;

/** #rrggbb / rgb() / rgba() → #aarrggbb (transparent for none). */
export function col(c: string | null | undefined): string {
  if (!c) return '#00000000';
  if (/^#[0-9a-f]{8}$/i.test(c)) return c;
  if (/^#[0-9a-f]{6}$/i.test(c)) return `#ff${c.slice(1)}`;
  if (/^#[0-9a-f]{3}$/i.test(c)) return `#ff${c.slice(1).replace(/./g, (x) => x + x)}`;
  const m = /rgba?\(([^)]+)\)/.exec(c);
  if (!m) return '#00000000';
  const p = m[1].split(/[\s,/]+/).filter(Boolean).map(Number);
  const a = p.length > 3 ? Math.round(Math.min(1, p[3]) * 255) : 255;
  const hx = (n: number) => Math.max(0, Math.min(255, Math.round(n))).toString(16).padStart(2, '0');
  return `#${hx(a)}${hx(p[0])}${hx(p[1])}${hx(p[2])}`;
}
/** The colours of a laid-out element: its fill, text, and the chunky edge of a `0 Npx 0 colour` shadow. */
export function look(el: Element) {
  const cs = getComputedStyle(el);
  const sh = /(rgba?\([^)]+\)|#[0-9a-f]+)\s+0(?:px)?\s+(\d+(?:\.\d+)?)px\s+0(?:px)?(?!\s*\d)/i.exec(cs.boxShadow) ?? /0(?:px)?\s+(\d+(?:\.\d+)?)px\s+0(?:px)?\s+(rgba?\([^)]+\)|#[0-9a-f]+)/i.exec(cs.boxShadow);
  let edge: string | undefined, ed: number | undefined;
  if (sh) { const isC = /^(rgba?|#)/.test(sh[1]); edge = col(isC ? sh[1] : sh[2]); ed = parseFloat(isC ? sh[2] : sh[1]); }
  return { bg: col(cs.backgroundColor), c: col(cs.color), edge, ed, line: parseFloat(cs.borderTopWidth) ? col(cs.borderTopColor) : undefined, lw: parseFloat(cs.borderTopWidth) || undefined, r: parseFloat(cs.borderTopLeftRadius) || 0 };
}

// --- art: pictures sent once, by key ---
const sent = new Set<string>();
let fontP: Promise<void> | null = null;
/** The app's font on the phone (Nunito, latin + latin-ext; Arabic and other scripts fall back to the phone's own). */
export function uiFont(): Promise<void> {
  return fontP ??= (async () => {
    for (const [name, url] of [['nunito', 'fonts/Nunito-latin.woff2'], ['nunito-ext', 'fonts/Nunito-latin-ext.woff2']]) {
      const ttf = await woff2ToTtf(await (await fetch(url)).arrayBuffer());
      await Ui.font({ name, data: b64(new Uint8Array(ttf)) });
    }
  })().catch((e) => { fontP = null; throw e; });
}
function b64(u: Uint8Array): string {
  let s = '';
  for (let i = 0; i < u.length; i += 0x8000) s += String.fromCharCode(...u.subarray(i, i + 0x8000));
  return btoa(s);
}
/** A drawing as art: its picture at the phone's pixels (an <svg> as it stands, colours from the page; an <img>). */
export async function art(key: string, el: Element, w: number, h: number, color?: string): Promise<string> {
  if (sent.has(key)) return key;
  const sc = dpr(), cw = Math.max(1, Math.round(w * sc)), ch = Math.max(1, Math.round(h * sc));
  const c = document.createElement('canvas');
  c.width = cw; c.height = ch;
  const g = c.getContext('2d')!;
  let img: HTMLImageElement | null = null;
  if (el instanceof HTMLImageElement) img = el;
  else {
    const svg = (el instanceof SVGSVGElement ? el : el.querySelector('svg'))?.cloneNode(true) as SVGSVGElement | undefined;
    if (!svg) return '';
    svg.setAttribute('xmlns', 'http://www.w3.org/2000/svg');
    svg.setAttribute('width', String(w)); svg.setAttribute('height', String(h));
    svg.style.color = color ?? getComputedStyle(el).color;
    for (const im of svg.querySelectorAll<SVGImageElement>('image[data-src]')) im.setAttribute('href', im.dataset.src!);
    img = new Image();
    img.src = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(new XMLSerializer().serializeToString(svg))}`;
  }
  try { await img.decode(); } catch { return ''; }
  g.drawImage(img, 0, 0, cw, ch);
  await Ui.art({ key, png: c.toDataURL('image/png').split(',')[1], w, h });
  sent.add(key);
  return key;
}
/** Art for a piece that is itself a picture of laid-out art (the calligraphed name in its arch): its own picture. */
export async function artOf(key: string, el: HTMLElement): Promise<string> {
  if (sent.has(key)) return key;
  const { picture } = await import('./domPicture');
  const w = el.offsetWidth, h = el.offsetHeight;
  if (!w || !h) return '';
  const png = await picture(el, w, h, dpr(), { type: 'image/png' });
  await Ui.art({ key, png: png.split(',')[1], w, h });
  sent.add(key);
  return key;
}
export const forgetArt = () => sent.clear();
