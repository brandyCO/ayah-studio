// Drawing helpers shared by the moments built from their data: words, number strips and pictures made here, from
// strings (docs/native.md: never from the page).
import { drawCanvas, want } from '../moment';
import { cssBox, cssText, tok } from '../tokens';

export const FONT = "Nunito, 'ArabicUI', system-ui, sans-serif";
export interface Txt { key: string; w: number; h: number; draw(sc: number): HTMLCanvasElement }
export const measure = document.createElement('canvas').getContext('2d')!;
/** A centred block of words, wrapped at spaces and hyphens to `max` px; `lhK` its line height (× the size). */
export function text(s: string, font: string, color: string, max: number, spacing: number, rtl: boolean, lhK = 1.3): Txt {
  measure.font = font;
  const px = parseFloat(/(\d+(?:\.\d+)?)px/.exec(font)?.[1] ?? '14');
  const ls = spacing * px;
  const ctx = measure as CanvasRenderingContext2D & { letterSpacing?: string };
  if ('letterSpacing' in ctx) ctx.letterSpacing = `${ls}px`;
  const lines: string[] = [];
  let cur = '';
  // Break where the browser does: at spaces and after a hyphen inside a word ("Al-|Khandaq").
  const segs = s.trim().replace(/\s+/g, ' ').match(/[^ -]*-(?=[^ -])|[^ ]+ ?/g) ?? [];
  for (const seg of segs) {
    const tryL = cur + seg;
    if (cur.trim() && measure.measureText(tryL.trimEnd()).width > max) { lines.push(cur.trimEnd()); cur = seg; } else cur = tryL;
  }
  if (cur.trim()) lines.push(cur.trimEnd());
  const lh = Math.round(px * lhK);
  const w = Math.min(max, Math.ceil(Math.max(1, ...lines.map((l) => measure.measureText(l).width))) + 4);
  if ('letterSpacing' in ctx) ctx.letterSpacing = '0px';
  const h = Math.max(lh, lines.length * lh);
  return {
    key: `txt|${font}|${color}|${spacing}|${rtl ? 1 : 0}|${max}|${lhK}|${s}`, w, h,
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
  return { i, gw, pw: measure.measureText('+').width };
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

// ---- style from the stylesheet (src/native/tokens.ts): moments take colours, sizes, radii and edges from the web CSS,
// never typed by hand. These turn tokens.ts's #aarrggbb and boxes into what a canvas draws.
export type CBox = ReturnType<typeof cssBox>;
export type CTxt = ReturnType<typeof cssText>;
export { cssBox, cssText, tok };
/** #aarrggbb (moment / tokens format) → a canvas colour */
export function cssCol(c: string | undefined, fb = 'rgba(0,0,0,0)'): string {
  if (!c || !/^#[0-9a-f]{8}$/i.test(c)) return c && c.startsWith('#') && c.length === 7 ? c : fb;
  const n = (i: number) => parseInt(c.slice(i, i + 2), 16);
  return `rgba(${n(3)},${n(5)},${n(7)},${+(n(1) / 255).toFixed(3)})`;
}
/** A css text as a canvas font, its letter spacing in em and its colour. */
export const tFont = (t: CTxt, size = t.z) => `${t.wt} ${size}px ${FONT}`;
export const tEm = (t: CTxt) => (t.ls && t.z ? t.ls / t.z : 0);
export const tCol = (t: CTxt, fb: string) => cssCol(t.c, fb);
/** css text → the words drawn (wrapped at spaces to max). */
export const cText = (s: string, t: CTxt, fb: string, max: number, rtl: boolean, size?: number) => text(s, tFont(t, size), tCol(t, fb), max, tEm(t), rtl);
/** A box as its CSS paints it: 3D bottom edge, then gradient or colour, then border. */
export function paintBox(g: CanvasRenderingContext2D, b: CBox, x: number, y: number, w: number, h: number, fb?: string) {
  const r = b.r ?? 0;
  const path = (yy: number) => { g.beginPath(); g.roundRect(x, yy, w, h, r as number | number[]); };
  if (b.edge) { path(y + b.edge[0]); g.fillStyle = cssCol(b.edge[1]); g.fill(); }
  path(y);
  if (b.g) {
    const a = (b.g.a * Math.PI) / 180, vx = Math.sin(a), vy = -Math.cos(a);
    const len = Math.abs(w * vx) + Math.abs(h * vy), cx = x + w / 2, cy = y + h / 2;
    const gr = g.createLinearGradient(cx - (vx * len) / 2, cy - (vy * len) / 2, cx + (vx * len) / 2, cy + (vy * len) / 2);
    for (const [o, c] of b.g.s) gr.addColorStop(Math.max(0, Math.min(1, o)), cssCol(c));
    g.fillStyle = gr; g.fill();
  } else if (b.bg || fb) { g.fillStyle = b.bg ? cssCol(b.bg) : fb!; g.fill(); }
  if (b.bd) { g.lineWidth = b.bd[0]; g.strokeStyle = cssCol(b.bd[1]); path(y); g.stroke(); }
}
/** A box with its CSS shadow (drawn `pad` px inside a canvas so the glow fits). */
export function shadowBox(g: CanvasRenderingContext2D, b: CBox, x: number, y: number, w: number, h: number, sc: number, fb?: string) {
  if (b.sh && b.shs) {
    // A spread (box-shadow: 0 8px 22px -10px): the shadow of the box grown / shrunk by it, cast from off the canvas.
    const sp = b.shs, far = 10000;
    g.save();
    g.shadowColor = cssCol(b.sh[2]); g.shadowBlur = b.sh[1] * sc; g.shadowOffsetY = b.sh[0] * sc; g.shadowOffsetX = far * sc;
    const r = typeof b.r === 'number' ? Math.max(0, b.r + sp) : 0;
    g.fillStyle = '#000';
    g.beginPath(); g.roundRect(x - sp - far, y - sp, w + 2 * sp, h + 2 * sp, r); g.fill();
    g.restore();
    paintBox(g, { ...b, sh: undefined }, x, y, w, h, fb);
    return;
  }
  g.save();
  if (b.sh) { g.shadowColor = cssCol(b.sh[2]); g.shadowBlur = b.sh[1] * sc; g.shadowOffsetY = b.sh[0] * sc; }
  paintBox(g, b, x, y, w, h, fb);
  g.restore();
}
/** cel.css .cel-ok inside its moment (`within`, outermost first): its words, size and a picture of it with its glow
 *  (the picture is `w + 40` × `h + 40`, the button 20 px in). */
export function celOk(label: string, within: string[], max: number, rtl: boolean, width?: number, cls = 'cel-ok') {
  const b = cssBox(cls, within), t = cssText(cls, within);
  const p = b.p ?? [12, 22, 12, 22];
  const T = text(label, tFont(t), cssCol(t.c, '#ffffff'), max - p[1] - p[3], tEm(t), rtl);
  const h = T.h + p[0] + p[2], w = width ?? Math.max(180, T.w + p[1] + p[3]);
  const r = typeof b.r === 'number' ? Math.min(b.r, h / 2) : b.r;
  return { T, w, h, key: `cel-ok|${Math.round(w)}|${Math.round(h)}|${JSON.stringify(b)}`,
    draw: (sc: number) => drawCanvas(w + 40, h + 40, sc, (g) => shadowBox(g, { ...b, r }, 20, 20, w, h, sc, '#333333')) };
}

/** A move worked out frame by frame (falls, bounces, throws under the one gravity) as keyframes: `f(t)` the layer's
 *  offset (CSS px), rotation (degrees), scale and opacity at `t` s, sampled 60 times a second from `t0` to `t1`; the
 *  phone eases straight between the samples. Spread into Scene.anim with `d` and `dl`. */
export function sampled(f: (t: number) => { x?: number; y?: number; r?: number; sx?: number; sy?: number; op?: number }, t0: number, t1: number, fps = 60) {
  const n = Math.max(1, Math.ceil((t1 - t0) * fps)), kfs: Keyframe[] = [];
  for (let i = 0; i <= n; i++) {
    const v = f(t0 + ((t1 - t0) * i) / n);
    const k: Keyframe = { offset: i / n, transform: `translate(${(v.x ?? 0).toFixed(2)}px, ${(v.y ?? 0).toFixed(2)}px) rotate(${(v.r ?? 0).toFixed(2)}deg) scale(${(v.sx ?? 1).toFixed(4)}, ${(v.sy ?? 1).toFixed(4)})` };
    if (v.op !== undefined) k.opacity = Math.max(0, Math.min(1, v.op));
    kfs.push(k);
  }
  return { kfs, d: Math.round((t1 - t0) * 1000), dl: Math.round(t0 * 1000) };
}
