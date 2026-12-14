// A CSS background the kit cannot hold in one node (several layers, radial gradients, photos) painted onto a canvas at the
// phone's pixels: what the page shows behind the element, without its content. Layers in CSS order, the colour under all.
const split = (v: string) => { const out: string[] = []; let d = 0, s = 0; for (let i = 0; i < v.length; i++) { const c = v[i]; if (c === '(') d++; else if (c === ')') d--; else if (c === ',' && !d) { out.push(v.slice(s, i).trim()); s = i + 1; } } out.push(v.slice(s).trim()); return out; };
const num = (v: string, of: number) => (/%$/.test(v) ? (parseFloat(v) / 100) * of : parseFloat(v) || 0);
import { hex } from './nativeUi';
/** A colour the canvas reads (color(srgb …) as rgba). */
const canvasColor = (c: string) => { if (!/^color\(/.test(c)) return c; const h = hex(c); return `rgba(${parseInt(h.slice(3, 5), 16)},${parseInt(h.slice(5, 7), 16)},${parseInt(h.slice(7, 9), 16)},${parseInt(h.slice(1, 3), 16) / 255})`; };
const COLOR = /^(rgba?\(|hsla?\(|#|color\(|oklch\(|transparent|[a-z]+$)/i;

function stops(g: CanvasGradient, parts: string[], len: number) {
  const list = parts.map((p) => {
    const m = /^(.*?\)|#[0-9a-f]+|[a-z]+)\s*(.*)$/i.exec(p.trim());
    const c = m ? m[1] : p, at = m && m[2] ? m[2].split(/\s+/)[0] : '';
    return { c, at: at ? num(at, len) / len : NaN };
  });
  if (isNaN(list[0]?.at)) list[0].at = 0;
  if (list.length && isNaN(list[list.length - 1].at)) list[list.length - 1].at = 1;
  for (let i = 1; i < list.length; i++) if (isNaN(list[i].at)) { // spread unplaced stops evenly
    let j = i; while (isNaN(list[j].at)) j++;
    for (let k = i; k < j; k++) list[k].at = list[i - 1].at + ((list[j].at - list[i - 1].at) * (k - i + 1)) / (j - i + 1);
  }
  let last = 0;
  for (const s of list) { last = Math.min(1, Math.max(last, s.at)); try { g.addColorStop(last, canvasColor(s.c)); } catch { /* a colour the canvas does not read */ } }
}

function linear(cx: CanvasRenderingContext2D, body: string, w: number, h: number) {
  const parts = split(body);
  let a = 180;
  if (/deg$|turn$/.test(parts[0])) { const v = parts.shift()!; a = /turn$/.test(v) ? parseFloat(v) * 360 : parseFloat(v); }
  else if (/^to /.test(parts[0])) { const t = parts.shift()!; const x = /right/.test(t) ? 1 : /left/.test(t) ? -1 : 0, y = /bottom/.test(t) ? 1 : /top/.test(t) ? -1 : 0; a = (Math.atan2(x * h, -y * w) * 180) / Math.PI; }
  const r = (a * Math.PI) / 180, dx = Math.sin(r), dy = -Math.cos(r);
  const len = Math.abs(w * dx) + Math.abs(h * dy);
  const g = cx.createLinearGradient(w / 2 - (dx * len) / 2, h / 2 - (dy * len) / 2, w / 2 + (dx * len) / 2, h / 2 + (dy * len) / 2);
  stops(g, parts, len || 1);
  cx.fillStyle = g; cx.fillRect(0, 0, w, h);
}

function radial(cx: CanvasRenderingContext2D, body: string, w: number, h: number) {
  const parts = split(body);
  let shape = 'ellipse', size = 'farthest-corner', px = w / 2, py = h / 2, rx = 0, ry = 0;
  if (/^(circle|ellipse|closest|farthest|at\s|[\d.]+(px|%|em))/.test(parts[0]) || !COLOR.test(parts[0])) {
    const head = parts.shift()!;
    const [what, where] = head.split(/\s+at\s+|^at\s+/);
    if (/circle/.test(what ?? '')) shape = 'circle';
    const sz = (what ?? '').replace(/circle|ellipse/g, '').trim();
    if (/closest-side|closest-corner|farthest-side|farthest-corner/.test(sz)) size = sz;
    else if (sz) { const v = sz.split(/\s+/); rx = num(v[0], w); ry = v[1] ? num(v[1], h) : rx; size = ''; }
    if (where) {
      const v = where.trim().split(/\s+/).map((s) => s.replace('center', '50%').replace('left', '0%').replace('right', '100%').replace('top', '0%').replace('bottom', '100%'));
      if (v.length === 1) v.push('50%');
      px = num(v[0], w); py = num(v[1], h);
    }
  }
  if (size) {
    const sx = [px, w - px], sy = [py, h - py];
    const far = /farthest/.test(size), side = /side/.test(size);
    const X = far ? Math.max(...sx) : Math.min(...sx), Y = far ? Math.max(...sy) : Math.min(...sy);
    if (shape === 'circle') rx = ry = side ? (far ? Math.max(X, Y) : Math.min(X, Y)) : Math.hypot(X, Y);
    else if (side) { rx = X; ry = Y; } else { rx = X * Math.SQRT2; ry = Y * Math.SQRT2; }
  }
  if (rx < 0.5 || ry < 0.5) return;
  cx.save();
  cx.translate(px, py); cx.scale(1, ry / rx);
  const g = cx.createRadialGradient(0, 0, 0, 0, 0, rx);
  stops(g, parts, rx);
  cx.fillStyle = g; cx.fillRect(-px, -py * (rx / ry), w, h * (rx / ry));
  cx.restore();
}

const images = new Map<string, Promise<HTMLImageElement | null>>();
function load(url: string) {
  let p = images.get(url);
  if (!p) { p = new Promise((ok) => { const im = new Image(); im.crossOrigin = 'anonymous'; im.onload = () => ok(im); im.onerror = () => ok(null); im.src = url; }); images.set(url, p); }
  return p;
}
async function photo(cx: CanvasRenderingContext2D, url: string, size: string, pos: string, w: number, h: number) {
  const im = await load(url);
  if (!im || !im.naturalWidth) return;
  const iw = im.naturalWidth, ih = im.naturalHeight;
  let dw = iw, dh = ih;
  if (size === 'cover' || size === 'contain') { const k = (size === 'cover' ? Math.max : Math.min)(w / iw, h / ih); dw = iw * k; dh = ih * k; }
  else if (size && size !== 'auto') { const v = size.split(/\s+/); dw = v[0] === 'auto' ? NaN : num(v[0], w); dh = !v[1] || v[1] === 'auto' ? NaN : num(v[1], h); if (isNaN(dw)) dw = (dh / ih) * iw; if (isNaN(dh)) dh = (dw / iw) * ih; }
  const v = (pos || '50% 50%').split(/\s+/);
  const x = /%$/.test(v[0]) ? (w - dw) * (parseFloat(v[0]) / 100) : parseFloat(v[0]) || 0;
  const y = /%$/.test(v[1] ?? '50%') ? (h - dh) * (parseFloat(v[1] ?? '50') / 100) : parseFloat(v[1]) || 0;
  cx.drawImage(im, x, y, dw, dh);
}

/** True when the background needs a picture (more than one layer, or a layer the kit has no node for). */
export const needsPaint = (bi: string) => !!bi && bi !== 'none' && (split(bi).length > 1 || !/^linear-gradient\(/.test(bi.trim()));

/** The element's background as a PNG (base64) at `scale`, or '' when nothing drew. */
export async function paintBg(cs: CSSStyleDeclaration, w: number, h: number, scale: number): Promise<string> {
  const c = document.createElement('canvas');
  c.width = Math.max(1, Math.round(w * scale)); c.height = Math.max(1, Math.round(h * scale));
  const cx = c.getContext('2d', { willReadFrequently: true })!;
  cx.scale(scale, scale);
  if (cs.backgroundColor) { cx.fillStyle = canvasColor(cs.backgroundColor); cx.fillRect(0, 0, w, h); }
  const layers = split(cs.backgroundImage).reverse();
  const sizes = split(cs.backgroundSize).reverse(), poss = split(cs.backgroundPosition).reverse();
  for (let i = 0; i < layers.length; i++) {
    const l = layers[i];
    const m = /^(repeating-)?(linear|radial)-gradient\((.*)\)$/s.exec(l);
    if (m && !m[1]) (m[2] === 'linear' ? linear : radial)(cx, m[3], w, h);
    else { const u = /^url\(["']?(.*?)["']?\)$/.exec(l); if (u) await photo(cx, u[1], sizes[i % sizes.length], poss[i % poss.length], w, h); }
  }
  try { return c.toDataURL('image/png').split(',')[1] ?? ''; } catch { return ''; }
}
