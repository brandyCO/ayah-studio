// Drawing helpers shared by the moments built from their data: words, number strips and pictures made here, from
// strings (docs/native.md: never from the page).
import { drawCanvas, want } from '../moment';

export const FONT = "Nunito, 'ArabicUI', system-ui, sans-serif";
export interface Txt { key: string; w: number; h: number; draw(sc: number): HTMLCanvasElement }
export const measure = document.createElement('canvas').getContext('2d')!;
/** A centred block of words, wrapped at spaces to `max` px. */
export function text(s: string, font: string, color: string, max: number, spacing: number, rtl: boolean): Txt {
  measure.font = font;
  const px = parseFloat(/(\d+(?:\.\d+)?)px/.exec(font)?.[1] ?? '14');
  const ls = spacing * px;
  const ctx = measure as CanvasRenderingContext2D & { letterSpacing?: string };
  if ('letterSpacing' in ctx) ctx.letterSpacing = `${ls}px`;
  const lines: string[] = [];
  let cur = '';
  for (const w of s.split(/\s+/).filter(Boolean)) {
    const tryL = cur ? `${cur} ${w}` : w;
    if (cur && measure.measureText(tryL).width > max) { lines.push(cur); cur = w; } else cur = tryL;
  }
  if (cur) lines.push(cur);
  const lh = Math.round(px * 1.3);
  const w = Math.min(max, Math.ceil(Math.max(1, ...lines.map((l) => measure.measureText(l).width))) + 4);
  if ('letterSpacing' in ctx) ctx.letterSpacing = '0px';
  const h = Math.max(lh, lines.length * lh);
  return {
    key: `txt|${font}|${color}|${spacing}|${rtl ? 1 : 0}|${max}|${s}`, w, h,
    draw: (sc) => drawCanvas(w, h, sc, (g) => {
      g.font = font; g.fillStyle = color; g.textAlign = 'center'; g.textBaseline = 'middle';
      g.direction = rtl ? 'rtl' : 'ltr';
      const gg = g as CanvasRenderingContext2D & { letterSpacing?: string };
      if ('letterSpacing' in gg) gg.letterSpacing = `${ls}px`;
      lines.forEach((l, i) => g.fillText(l, w / 2, lh * i + lh / 2 + 1));
    }),
  };
}
/** The glyph strip of a counted number (0–9 and +), as moment.ts kind 2 reads it. */
export function glyphs(font: string, color: string, h: number, sc: number) {
  measure.font = font;
  const gw = measure.measureText('0').width;
  const i = want(`glyphs|${font}|${color}|${sc}|${h}`, () => drawCanvas(gw * 11, h, sc, (g) => {
    g.font = font; g.fillStyle = color; g.textAlign = 'center'; g.textBaseline = 'middle';
    '0123456789+'.split('').forEach((ch, j) => g.fillText(ch, gw * j + gw / 2, h / 2 + 1));
  }));
  return { i, gw };
}
export function round(g: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) {
  g.beginPath();
  g.roundRect(x, y, w, h, r);
}
export function load(url: string): Promise<HTMLImageElement> {
  const im = new Image();
  im.decoding = 'async';
  im.src = url;
  return im.decode().then(() => im);
}
export async function svgCanvas(w: number, h: number, vb: string, inner: string, sc: number): Promise<HTMLCanvasElement> {
  const url = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="${vb}" width="${Math.max(1, Math.round(w * sc))}" height="${Math.max(1, Math.round(h * sc))}" overflow="visible">${inner}</svg>`)}`;
  const im = await load(url);
  return drawCanvas(w, h, sc, (g) => g.drawImage(im, 0, 0, w, h));
}
export async function urlCanvas(url: string, w: number, h: number, sc: number): Promise<HTMLCanvasElement> {
  const im = await load(url);
  return drawCanvas(w, h, sc, (g) => g.drawImage(im, 0, 0, w, h));
}
export function mixHex(a: string, b: string, t: number): string {
  const p = (x: string) => { const n = parseInt(x.slice(1), 16); return [(n >> 16) & 255, (n >> 8) & 255, n & 255]; };
  if (!/^#[0-9a-f]{6}$/i.test(a) || !/^#[0-9a-f]{6}$/i.test(b)) return b;
  const A = p(a), Bc = p(b);
  return `rgb(${A.map((v, i) => Math.round(v * (1 - t) + Bc[i] * t)).join(',')})`;
}
/** An avatar in its frame (deco.ts: the frame's pieces in a 240 box, 1.5 × the avatar), drawn from data at `size` px
 *  (the whole box, frame included). */
export async function framedAvatar(i: number | null, figure: string | null, frame: number, tier: number, size: number, sc: number): Promise<HTMLCanvasElement> {
  const [{ framePieces, pieceSvg }, { avatarSvg }] = await Promise.all([import('../../ui/deco/frames'), import('../../ui/rankAvatars')]);
  const pieces = framePieces(frame, tier);
  const url = (svg: string) => `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
  const k = size / 240;
  const ims = await Promise.all(pieces.map((p) => load(url(pieceSvg(p)))));
  const av = await load(url(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="3 3 34 34" width="160" height="160"><defs><clipPath id="c"><circle cx="20" cy="20" r="17"/></clipPath></defs><circle cx="20" cy="20" r="17" fill="#24123a"/><g clip-path="url(#c)">${avatarSvg(i, figure)}</g></svg>`));
  return drawCanvas(size, size, sc, (g) => {
    const put = (z: 'back' | 'front') => pieces.forEach((p, j) => {
      if (p.z !== z) return;
      const [x, y, w, h] = p.box ?? [0, 0, 240, 240];
      g.drawImage(ims[j], x * k, y * k, w * k, h * k);
    });
    put('back');
    g.drawImage(av, size / 6, size / 6, size * 2 / 3, size * 2 / 3);
    put('front');
  });
}
