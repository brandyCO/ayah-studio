// A laid-out piece of the page as a picture (going native, owner 2026-12-02): every computed style inlined into an SVG
// foreignObject, the app's fonts embedded, drawn on a canvas. Used for the streak card widget (streakCard.ts) and for the
// native shell's pictures (shellBar.ts), so the phone shows exactly what the page would, drawn and moved natively.

const SKIP = /^(animation|transition|will-change|cursor|pointer-events|user-select|-webkit-user|caret|outline|content-visibility|contain|view-transition|offset)/;
const SVG_PROPS = ['fill', 'fill-opacity', 'stop-color', 'stop-opacity', 'stroke', 'stroke-width', 'stroke-linecap', 'stroke-linejoin', 'stroke-dasharray', 'stroke-dashoffset', 'opacity', 'color', 'display', 'width', 'height', 'transform', 'transform-origin', 'overflow'];

const SVG_BOX = [...SVG_PROPS, 'background-color', 'padding', 'border-radius', 'box-sizing', 'margin'];

function styleText(cs: CSSStyleDeclaration, props?: string[]) {
  let s = '';
  if (props) { for (const p of props) s += `${p}:${cs.getPropertyValue(p)};`; return s; }
  for (let i = 0; i < cs.length; i++) {
    const p = cs[i];
    if (!SKIP.test(p)) s += `${p}:${cs.getPropertyValue(p)};`;
  }
  return s;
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
  const sk = src.children, dk = dst.children;
  const pairs: [Element, Element][] = [];
  for (let i = 0; i < sk.length; i++) pairs.push([sk[i], dk[i]]);
  for (const [a, b] of pairs) if (b) inline(a, b, svg);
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
async function fontFaces(text: string) {
  const base = import.meta.env.BASE_URL;
  const list: [string, string, string][] = [
    ['Nunito', `${base}fonts/Nunito-latin.woff2`, '200 1000'],
    ['Nunito', `${base}fonts/Nunito-latin-ext.woff2`, '200 1000'],
  ];
  if (/[؀-ۿ]/.test(text)) {
    list.push(['ArabicUI', `${base}fonts/NotoSansArabic-Regular.woff2`, '100 600'], ['ArabicUI', `${base}fonts/NotoSansArabic-Bold.woff2`, '601 1000']);
  }
  const faces = await Promise.all(list.map(async ([fam, url, wt]) => {
    const d = await font(url);
    return d ? `@font-face{font-family:'${fam}';src:url(${d}) format('woff2');font-weight:${wt};}` : '';
  }));
  return faces.join('');
}

/** The laid-out element as a data URL (WebP, or `o.type`), `scale` px per CSS px; `o.top`: room above it (CSS px)
 *  for what reaches out of its box, `o.root`: styles set on its copy. */
export async function picture(card: HTMLElement, w: number, hgt: number, scale: number, o: { type?: string; top?: number; root?: Partial<CSSStyleDeclaration> } = {}): Promise<string> {
  const clone = card.cloneNode(true) as HTMLElement;
  inline(card, clone, false);
  clone.style.margin = '0';
  clone.style.borderRadius = '0';
  clone.style.boxShadow = 'none';
  if (o.top) clone.style.marginTop = `${o.top}px`;
  if (o.root) Object.assign(clone.style, o.root);
  // Images inside an SVG picture must be loaded already: every <img> here is a data URL.
  const css = await fontFaces(card.textContent ?? '');
  const html = new XMLSerializer().serializeToString(clone);
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${Math.round(w * scale)}" height="${Math.round(hgt * scale)}" viewBox="0 0 ${w} ${hgt}">`
    + `<foreignObject x="0" y="0" width="${w}" height="${hgt}"><div xmlns="http://www.w3.org/1999/xhtml" style="width:${w}px;height:${hgt}px;overflow:hidden">`
    + `<style>${css}</style>${html}</div></foreignObject></svg>`;
  const img = new Image();
  img.src = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
  await img.decode();
  const c = document.createElement('canvas');
  c.width = Math.round(w * scale);
  c.height = Math.round(hgt * scale);
  const ctx = c.getContext('2d')!;
  // Safari can miss the nested pictures on the first draw: draw twice.
  ctx.drawImage(img, 0, 0, c.width, c.height);
  await new Promise((r) => setTimeout(r, 30));
  ctx.clearRect(0, 0, c.width, c.height);
  ctx.drawImage(img, 0, 0, c.width, c.height);
  return c.toDataURL(o.type ?? 'image/webp', 0.9);
}

