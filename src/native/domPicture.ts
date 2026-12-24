// A laid-out piece of the page as a picture (going native, owner 2026-12-02): every computed style inlined into an SVG
// foreignObject, the app's fonts embedded, drawn on a canvas. Used for the streak card widget (streakCard.ts) and for the
// native shell's pictures (shellBar.ts), so the phone shows exactly what the page would, drawn and moved natively.

const SKIP = /^(animation|transition|will-change|cursor|pointer-events|user-select|-webkit-user|caret|outline|content-visibility|contain|view-transition|offset)/;
const SVG_PROPS = ['fill', 'fill-opacity', 'stop-color', 'stop-opacity', 'stroke', 'stroke-width', 'stroke-linecap', 'stroke-linejoin', 'stroke-dasharray', 'stroke-dashoffset', 'opacity', 'color', 'display', 'width', 'height', 'transform', 'transform-origin', 'overflow'];

const SVG_BOX = [...SVG_PROPS, 'background-color', 'padding', 'border-radius', 'box-sizing', 'margin', 'position', 'top', 'left', 'right', 'bottom', 'z-index', 'vertical-align', 'flex-shrink'];

function styleText(cs: CSSStyleDeclaration, props?: string[]) {
  let s = '';
  if (props) { for (const p of props) s += `${p}:${cs.getPropertyValue(p)};`; return s; }
  for (let i = 0; i < cs.length; i++) {
    const p = cs[i];
    if (!SKIP.test(p)) s += `${p}:${cs.getPropertyValue(p)};`;
  }
  return s;
}

function collapses(cs: CSSStyleDeclaration, c: Element | null, side: 'Top' | 'Bottom') {
  if (!c || parseFloat(cs[`padding${side}`]) || parseFloat(cs[`border${side}Width`]) || cs.overflow !== 'visible') return false;
  return parseFloat(getComputedStyle(c)[`margin${side}`]) > 0;
}

function inline(src: Element, dst: Element, inSvg: boolean) {
  const svg = inSvg || src instanceof SVGElement;
  if (src instanceof HTMLCanvasElement) {
    const img = document.createElement('img');
    try { img.src = src.toDataURL('image/png'); } catch { /* empty */ }
    img.setAttribute('style', styleText(getComputedStyle(src)));
    dst.replaceWith(img);
    return;
  }
  const cs = getComputedStyle(src);
  // An <svg> placed in the page keeps its box styles (a tab's tinted pill is its background); its shapes, the SVG ones.
  dst.setAttribute('style', svg ? styleText(cs, inSvg ? SVG_PROPS : SVG_BOX) : styleText(cs));
  // Text the page sets on one line stays on one line: the picture can shape it a hair wider (Arabic) and wrap it.
  if (!svg && src.firstChild && !src.children.length && cs.whiteSpace === 'normal') {
    const r = document.createRange();
    r.selectNodeContents(src);
    const tops = new Set([...r.getClientRects()].map((x) => Math.round(x.top)));
    if (tops.size === 1) (dst as HTMLElement).style.whiteSpace = 'nowrap';
  }
  // A child's margin that passes through this box in the page (margins collapsing) is kept only while its height is
  // free: a fixed height keeps the margin inside and the boxes below come up.
  if (!svg && cs.display === 'block' && (collapses(cs, src.firstElementChild, 'Top') || collapses(cs, src.lastElementChild, 'Bottom'))) (dst as HTMLElement).style.height = 'auto';
  const sk = src.children, dk = dst.children;
  const pairs: [Element, Element][] = [];
  for (let i = 0; i < sk.length; i++) pairs.push([sk[i], dk[i]]);
  for (const [a, b] of pairs) if (b) inline(a, b, svg);
  // A scrolled row (the juz chips) keeps its place: its children are moved by the scroll.
  const sl = src.scrollLeft, st = src.scrollTop;
  if (!svg && (sl || st)) for (const [, b] of pairs) if (b instanceof HTMLElement) b.style.translate = `${-sl}px ${-st}px`;
  if (svg) return;
  for (const ps of ['::before', '::after'] as const) {
    const pc = getComputedStyle(src, ps);
    const c = pc.content;
    if (!c || c === 'none' || c === 'normal') continue;
    const sp = document.createElement('span');
    sp.setAttribute('style', styleText(pc));
    const txt = /^["'](.*)["']$/.exec(c)?.[1];
    if (txt) sp.textContent = txt;
    if (ps === '::before') dst.prepend(sp); else dst.append(sp);
  }
}

const fontData = new Map<string, Promise<string>>();
const warmFaces = new Set<string>();
function font(url: string): Promise<string> {
  let p = fontData.get(url);
  if (!p) {
    p = fetch(url).then((r) => r.blob()).then((b) => new Promise<string>((ok) => {
      const fr = new FileReader();
      fr.onload = () => ok(String(fr.result));
      fr.onerror = () => ok('');
      fr.readAsDataURL(b);
    })).catch(() => '');
    fontData.set(url, p);
  }
  return p;
}
export async function fontFaces(text: string, suras: Set<number>) {
  const base = import.meta.env.BASE_URL;
  // Only the faces the text needs (each one is parsed again with every picture).
  const list: [string, string, string][] = [];
  if (/[A-Za-z0-9\u00C0-\u00FF]/.test(text)) list.push(['Nunito', `${base}fonts/Nunito-latin.woff2`, '200 1000']);
  if (/[\u0100-\u024F\u1E00-\u1EFF]/.test(text)) list.push(['Nunito', `${base}fonts/Nunito-latin-ext.woff2`, '200 1000']);
  if (/[؀-ۿ]/.test(text)) {
    list.push(['ArabicUI', `${base}fonts/BalooBhaijaan2-Arabic-500.woff2`, '100 600'], ['ArabicUI', `${base}fonts/BalooBhaijaan2-Arabic-700.woff2`, '601 1000']);
  }
  // A surah's calligraphed name (suraName.ts): its own tiny font.
  for (const n of suras) list.push([`sn${n}`, `${base}fonts/suras/s${String(n).padStart(3, '0')}.woff2`, '100 1000']);
  const faces = await Promise.all(list.map(async ([fam, url, wt]) => {
    const d = await font(url);
    return d ? `@font-face{font-family:'${fam}';src:url(${d}) format('woff2');font-weight:${wt};}` : '';
  }));
  return faces.join('');
}

export interface Shot { el: HTMLElement; w: number; h: number; top?: number; root?: Partial<CSSStyleDeclaration>; before?: () => void; keep?: boolean; shallow?: boolean; fix?: (clone: HTMLElement) => void }
// Safari and the iPhone app's web view (no "Safari" in its name).
const isSafari = typeof navigator !== 'undefined' && /AppleWebKit/.test(navigator.userAgent) && !/Chrome|Chromium|Android/.test(navigator.userAgent);
const breathe = () => new Promise<void>((r) => ('requestIdleCallback' in window ? requestIdleCallback(() => r(), { timeout: 300 }) : setTimeout(r, 16)));

/** Several laid-out elements drawn in one go (one SVG, one decode of the fonts, one draw), stacked top to bottom on one
 *  canvas at `scale` px per CSS px; `top`: room above an element for what reaches out of its box, `root`: styles set on
 *  its copy. Each element's styles are read in its own quiet moment. Returns the canvas and each one's top (CSS px). */
export interface Sheet { canvas: HTMLCanvasElement; at: number[]; parts: { y: number; canvas: HTMLCanvasElement }[] }
// One canvas (and the SVG picture decoded for it) is kept under these, or a phone's web view runs out of room for it
// and the drawing fails (a whole Learn path on one canvas was ~60,000 px tall): longer lists are drawn in parts.
const PART_H = 4096, PART_AREA = 4_500_000;
export async function sheet(list: Shot[], scale: number): Promise<Sheet> {
  const groups: Shot[][] = [];
  let g: Shot[] = [], gh = 0, gw = 0;
  for (const x of list) {
    const h = x.h * scale, w = Math.max(gw, x.w * scale);
    if (g.length && ((gh + h) > PART_H || (gh + h) * w > PART_AREA)) { groups.push(g); g = []; gh = 0; gw = 0; }
    g.push(x); gh += h; gw = Math.max(gw, x.w * scale);
  }
  if (g.length) groups.push(g);
  const at: number[] = [], parts: Sheet['parts'] = [];
  let base = 0;
  for (const grp of groups) {
    const one = await drawSheet(grp, scale);
    parts.push({ y: base, canvas: one.canvas });
    for (const a of one.at) at.push(base + a);
    base += one.h;
  }
  return { canvas: parts[0].canvas, at, parts };
}

/** The part of a sheet holding CSS y `y`, and y within it. */
export function partAt(s: { canvas: HTMLCanvasElement; parts?: Sheet['parts'] }, y: number): { canvas: HTMLCanvasElement; y: number } {
  let p = { y: 0, canvas: s.canvas };
  for (const q of s.parts ?? []) if (q.y <= y + 0.01) p = q;
  return { canvas: p.canvas, y: y - p.y };
}

async function drawSheet(list: Shot[], scale: number): Promise<{ canvas: HTMLCanvasElement; at: number[]; h: number }> {
  const w = Math.max(...list.map((x) => x.w));
  let y = 0, body = '', text = '';
  const suras = new Set<number>();
  const at: number[] = [];
  for (const x of list) {
    await breathe();
    x.before?.();
    // `shallow`: the box alone, without what is in it (a backdrop under parts drawn on their own).
    const clone = x.el.cloneNode(!x.shallow) as HTMLElement;
    inline(x.el, clone, false);
    clone.style.margin = '0';
    // `keep`: its own rounded corners and shadow (a card drawn whole, screenNative.ts); else a plain rectangle.
    if (!x.keep) { clone.style.borderRadius = '0'; clone.style.boxShadow = 'none'; }
    if (x.top) clone.style.marginTop = `${x.top}px`;
    if (x.root) Object.assign(clone.style, x.root);
    x.fix?.(clone);
    // Flattened drawings (svgPicture.ts) point at a blob bitmap a foreignObject cannot load: their drawing instead.
    for (const im of clone.querySelectorAll<SVGImageElement>('image[data-src]')) im.setAttribute('href', im.dataset.src!);
    body += `<div style="position:absolute;left:0;top:${y}px;width:${x.w}px;height:${x.h}px;overflow:hidden">${new XMLSerializer().serializeToString(clone)}</div>`;
    text += x.el.textContent ?? '';
    for (const e of [x.el, ...x.el.querySelectorAll<HTMLElement>('.surah-name')]) { const m = /^sn(\d+)$/.exec(e.style.fontFamily ?? ''); if (m) suras.add(+m[1]); }
    at.push(y);
    y += x.h;
  }
  // Images inside an SVG picture must be loaded already: every <img> here is a data URL.
  const css = await fontFaces(text, suras);
  // A face an SVG picture has not used before can still be loading when the picture is first drawn (its text then
  // comes out blank, seen with the Arabic faces): such a picture is decoded once to load the faces, then again.
  const fresh = css.split('}').some((f) => f && !warmFaces.has(f));
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${Math.round(w * scale)}" height="${Math.round(y * scale)}" viewBox="0 0 ${w} ${y}">`
    + `<foreignObject x="0" y="0" width="${w}" height="${y}"><div xmlns="http://www.w3.org/1999/xhtml" style="position:relative;width:${w}px;height:${y}px;overflow:hidden">`
    + `<style>${css}</style>${body}</div></foreignObject></svg>`;
  await breathe();
  const c = document.createElement('canvas');
  {
    const img = new Image();
    // A data URL (a blob one can leave the canvas unreadable in Safari with a foreignObject inside).
    const src = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
    if (fresh) {
      // Every face is used once (fonts load only when text needs them), each with the text it will draw.
      const sample = text.replace(/[<&>]/g, ' ').slice(0, 300);
      const spans = css.split('}').filter(Boolean).map((f) => {
        const fam = /font-family:'([^']+)'/.exec(f)?.[1] ?? '';
        const wt = /font-weight:(\d+)/.exec(f)?.[1] ?? '400';
        return `<span style="font-family:'${fam}';font-weight:${wt}">${sample}</span>`;
      }).join('');
      const warm = new Image();
      warm.src = `data:image/svg+xml;charset=utf-8,${encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="8" height="8"><foreignObject width="8" height="8"><div xmlns="http://www.w3.org/1999/xhtml">'
        + `<style>${css}</style>${spans}</div></foreignObject></svg>`)}`;
      await warm.decode().catch(() => undefined);
      await new Promise((r) => setTimeout(r, 60));
      for (const f of css.split('}')) if (f) warmFaces.add(f);
    }
    img.src = src;
    await img.decode();
    c.width = Math.round(w * scale);
    c.height = Math.round(y * scale);
    // A CPU canvas: the picture is read back at once, and on a GPU canvas the page waited for a busy GPU to draw the
    // page's copy and hand it back (QA gate run 251, light mode's first Goals tap: 14-19 s in toDataURL at 6x).
    const ctx = c.getContext('2d', { willReadFrequently: true })!;
    ctx.drawImage(img, 0, 0, c.width, c.height);
    // The picture's own fonts (data URLs, parsed again by every picture) can still be loading when it first draws, and
    // text waiting for its font draws as nothing (seen with Arabic in Chromium); Safari can also miss the nested
    // pictures on the first draw. Drawn again a moment later, and once more for a slow phone.
    if (isSafari || css) {
      for (const ms of [40, 160]) {
        await new Promise((r) => setTimeout(r, ms));
        ctx.clearRect(0, 0, c.width, c.height);
        ctx.drawImage(img, 0, 0, c.width, c.height);
      }
    }
  }
  return { canvas: c, at, h: y };
}

/** A part of a drawn sheet as a data URL (CSS px). */
export function cutOut(s: { canvas: HTMLCanvasElement; parts?: Sheet['parts'] }, y: number, w: number, h: number, scale: number, type = 'image/png'): string {
  const c = document.createElement('canvas');
  c.width = Math.round(w * scale); c.height = Math.round(h * scale);
  const p = partAt(s, y);
  c.getContext('2d', { willReadFrequently: true })!.drawImage(p.canvas, 0, Math.round(p.y * scale), c.width, c.height, 0, 0, c.width, c.height);
  return c.toDataURL(type, 0.9);
}

/** The laid-out element as a data URL (WebP, or `o.type`), `scale` px per CSS px; `o.top`: room above it (CSS px)
 *  for what reaches out of its box, `o.root`: styles set on its copy. */
export async function picture(card: HTMLElement, w: number, hgt: number, scale: number, o: { type?: string; top?: number; root?: Partial<CSSStyleDeclaration> } = {}): Promise<string> {
  const s = await sheet([{ el: card, w, h: hgt, top: o.top, root: o.root }], scale);
  return s.canvas.toDataURL(o.type ?? 'image/webp', 0.9);
}
