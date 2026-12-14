// The app's style, read from its own stylesheet (src/styles.css and the screens' CSS), never typed by hand: native
// screens take every colour, size, spacing, radius, edge and gradient from here, so the phone draws exactly what the web
// look says, in the theme and light / dark mode in use.
//   tok()          the :root custom properties (colours, --sp-*, --r-*, --fs-*, --tap) as the kit's numbers / #aarrggbb
//   cssBox(cls)    a component's box (background or gradient, radius, padding, border, 3D bottom edge, shadow)
//   cssText(cls)   a component's text (size, weight, colour, letter spacing, line height)
// A component is named by its web classes ('goal k-read', 'btn primary', 'lp-step'); the stylesheet's rules for those
// classes are resolved on a detached, unseen probe (never a screen's own elements, rule: native screens are built from
// state). Results are kept until the theme or the colour scheme changes.
import type { N, Grad } from './nativeUi';

type Box = Pick<N, 'bg' | 'g' | 'r' | 'p' | 'bd' | 'edge' | 'sh' | 'op' | 'gap' | 'minH'> & { /** the shadow's spread (px; moments draw it) */ shs?: number };
type Txt = Pick<N, 'z' | 'wt' | 'c' | 'ls' | 'lh' | 'lhA' | 'f'>;

/** css colour → #aarrggbb ('' when transparent) */
export function argb(v: string): string {
  // color-mix() and other modern colours compute to color(srgb r g b / a), channels 0–1
  const k = v.match(/color\(srgb\s+([\d.e-]+)\s+([\d.e-]+)\s+([\d.e-]+)(?:\s*\/\s*([\d.]+%?))?\s*\)/);
  if (k) return argb(`rgba(${+k[1] * 255}, ${+k[2] * 255}, ${+k[3] * 255}, ${k[4] ?? 1})`);
  const m = v.match(/rgba?\(\s*([\d.]+)[,\s]+([\d.]+)[,\s]+([\d.]+)(?:[,/\s]+([\d.]+%?))?\s*\)/);
  if (!m) {
    const h = v.trim().match(/^#([0-9a-f]{3,8})$/i);
    if (!h) return resolved(v);
    let s = h[1];
    if (s.length <= 4) s = [...s].map((c) => c + c).join('');
    return s.length === 8 ? `#${s.slice(6)}${s.slice(0, 6)}` : `#ff${s}`;
  }
  const a = m[4] == null ? 1 : m[4].endsWith('%') ? parseFloat(m[4]) / 100 : parseFloat(m[4]);
  if (a === 0) return '';
  const x = (n: string) => Math.round(Math.min(255, parseFloat(n))).toString(16).padStart(2, '0');
  return `#${Math.round(a * 255).toString(16).padStart(2, '0')}${x(m[1])}${x(m[2])}${x(m[3])}`;
}
const px = (v: string) => parseFloat(v) || 0;
// Any other colour the page can paint (hsl(), named colours, var() chains): the browser's own computed rgb(), so the
// phone never gets a colour it cannot read (a dark theme's hsl() night came through as nothing: see-through screens).
let cprobe: HTMLElement | null = null;
const seen = new Map<string, string>();
function resolved(v: string): string {
  const s = v.trim();
  if (!s || /^(none|transparent|initial|inherit|currentcolor)$/i.test(s) || typeof document === 'undefined') return '';
  const hit = seen.get(s);
  if (hit !== undefined) return hit;
  cprobe ??= Object.assign(document.createElement('i'), { hidden: true });
  if (!cprobe.isConnected) document.documentElement.append(cprobe);
  cprobe.style.color = '';
  cprobe.style.color = s;
  const c = cprobe.style.color ? getComputedStyle(cprobe).color : '';
  const out = c && /^(rgb|color)/.test(c) ? argb(c) : '';
  seen.set(s, out);
  return out;
}

let host: HTMLElement | null = null;
const boxes = new Map<string, Box>(), texts = new Map<string, Txt>();
let root: Record<string, string> | null = null;
function reset() { boxes.clear(); texts.clear(); sizes.clear(); cols.clear(); root = null; }
/** Forget what was read (after a :root variable the screens set themselves changed, e.g. --reader-scale). */
export const resetTokens = reset;
addEventListener('theme-changed', reset);
try { matchMedia('(prefers-color-scheme: dark)').addEventListener('change', reset); } catch { /* old engines */ }

/** An element for one probe item: `classes`, or `tag:classes` (an svg, a button…). */
function make(item: string): Element {
  const m = item.match(/^([a-z0-9]+):(.*)$/i);
  // Also a leading tag in CSS form ('h1', 'b', 'a.chip' → <a class="chip">): rules such as `.brand h1` need it.
  const tg = m ? null : /^(h[1-6]|p|b|a|span|small|strong|button|label)(?=$|[.\s])/.exec(item)?.[1];
  const tag = m ? m[1] : tg ?? (/\b(btn|primary|chip)\b/.test(item) ? 'button' : 'div');
  const cls = (m ? m[2] : tg ? item.slice(tg.length).replace(/\./g, ' ') : item).trim();
  const el = tag === 'svg' ? document.createElementNS('http://www.w3.org/2000/svg', 'svg') : document.createElement(tag);
  if (cls) el.setAttribute('class', cls);
  return el;
}
/** A probe holding `cls` inside its usual parents (`within`, outermost first), out of sight and out of the page's flow.
 *  `cls` may name siblings before it with ` ~ ` ('lp-node done ~ lp-range': a range pill beside a done step), so rules
 *  written with `:has()` or sibling selectors resolve as on the page. */
function probe<T>(cls: string, within: string[], read: (cs: CSSStyleDeclaration, el: Element) => T): T {
  if (!host) {
    host = document.createElement('div');
    host.setAttribute('aria-hidden', 'true');
    host.style.cssText = 'position:fixed;left:-10000px;top:0;width:360px;visibility:hidden;pointer-events:none;contain:strict;height:0;overflow:hidden';
    document.body.append(host);
  }
  let at: Element = host;
  for (const w of within) { const e = make(w); at.append(e); at = e; }
  // Short forms: '<h1> brand' = h1:brand; '~ muted' = not the first child (a plain span before it)
  cls = cls.replace(/^~\s*/, 'span ~ ').replace(/(^|~ )<(\w+)>\s*/g, '$1$2:');
  const parts = cls.split(' ~ ');
  for (const sib of parts.slice(0, -1)) at.append(make(sib));
  const el = make(parts[parts.length - 1]);
  if (!(el instanceof SVGElement)) el.textContent = 'Ag';
  at.append(el);
  try { return read(getComputedStyle(el), el); } finally { host.replaceChildren(); }
}

/** The layers of a background-image, split at its top-level commas. */
function layers(img: string): string[] {
  const out: string[] = []; let d = 0, at = 0;
  for (let i = 0; i < img.length; i++) { const ch = img[i]; if (ch === '(') d++; else if (ch === ')') d--; else if (ch === ',' && !d) { out.push(img.slice(at, i).trim()); at = i + 1; } }
  out.push(img.slice(at).trim());
  return out;
}
/** A colour with alpha 0 as #00rrggbb (argb() gives '' for it). */
function clear(c: string): string {
  const m = c.match(/rgba?\(\s*([\d.]+)[,\s]+([\d.]+)[,\s]+([\d.]+)/), h = c.match(/^#([0-9a-f]{6})[0-9a-f]{2}$/i);
  const x = (n: string) => Math.round(Math.min(255, parseFloat(n))).toString(16).padStart(2, '0');
  return m ? `#00${x(m[1])}${x(m[2])}${x(m[3])}` : h ? `#00${h[1]}` : '';
}
function grad(img0: string): Grad | undefined {
  // A background of several layers (pictures, glows over a gradient): its lowest linear gradient is the card's colour.
  const img = layers(img0).filter((l) => l.startsWith('linear-gradient(')).pop() ?? '';
  const m = img.match(/linear-gradient\((.*)\)\s*$/);
  if (!m) return;
  const parts = m[1].split(/,(?![^()]*\))/).map((s) => s.trim());
  let a = 180;
  if (/deg$/.test(parts[0])) a = parseFloat(parts.shift()!);
  else if (parts[0].startsWith('to ')) {
    const d = parts.shift()!;
    a = { 'to top': 0, 'to right': 90, 'to bottom': 180, 'to left': 270, 'to bottom right': 135, 'to top right': 45, 'to bottom left': 225, 'to top left': 315 }[d] ?? 180;
  }
  const s: [number, string][] = parts.map((p, i): [number, string] => {
    const c = p.match(/color\(srgb[^)]*\)|rgba?\([^)]*\)|#[0-9a-f]+/i)?.[0] ?? '';
    const at = p.match(/([\d.]+)%\s*$/);
    // a see-through stop (#14213a00, rgba(…, 0)) stays a stop with alpha 0: dropping it left a one-stop gradient,
    // which Android's LinearGradient refuses, and the whole bar it sat on was not drawn (Guidebook header, 5 Dec)
    const t = argb(c) || clear(c);
    return [at ? parseFloat(at[1]) / 100 : parts.length > 1 ? i / (parts.length - 1) : 0, t];
  }).filter((x) => x[1]);
  if (s.length === 1) s.push([1, s[0][1]]);
  return s.length ? { a, s } : undefined;
}

/** A component's box as its CSS draws it. */
export function cssBox(cls: string, within: string[] = []): Box {
  const key = within.join('>') + '|' + cls;
  const hit = boxes.get(key);
  if (hit) return hit;
  const b = probe(cls, within, (cs) => {
    const o: Box = {};
    const bg = argb(cs.backgroundColor); if (bg) o.bg = bg;
    const g = grad(cs.backgroundImage); if (g) o.g = g;
    const rs = [cs.borderTopLeftRadius, cs.borderTopRightRadius, cs.borderBottomRightRadius, cs.borderBottomLeftRadius].map(px);
    if (rs.some(Boolean)) o.r = rs.every((r) => r === rs[0]) ? Math.min(rs[0], 999) : rs.map((r) => Math.min(r, 999));
    const p = [cs.paddingTop, cs.paddingRight, cs.paddingBottom, cs.paddingLeft].map(px);
    if (p.some(Boolean)) o.p = p;
    const bw = px(cs.borderTopWidth), bc = argb(cs.borderTopColor);
    if (bw && bc && cs.borderTopStyle !== 'none') o.bd = [bw, bc];
    // box-shadow: a solid offset with no blur under the box is the chunky 3D edge; a blurred one is a shadow.
    for (const s of cs.boxShadow === 'none' ? [] : cs.boxShadow.split(/,(?![^()]*\))/)) {
      const c = argb(s.match(/color\(srgb[^)]*\)|rgba?\([^)]*\)|#[0-9a-f]+/i)?.[0] ?? '');
      const n = (s.replace(/color\(srgb[^)]*\)|rgba?\([^)]*\)|#[0-9a-f]+/ig, '').match(/-?[\d.]+px|\b0\b/g) ?? []).map(px);
      if (!c) continue;
      // An inset ring (inset 0 0 0 2px) is drawn as the box's border.
      if (/inset/.test(s)) { if (!n[2] && n[3] > 0 && !o.bd) o.bd = [n[3], c]; continue; }
      const [, y = 0, blur = 0] = n;
      if (!blur && y > 0 && !o.edge) o.edge = [y, c];
      else if (blur && !o.sh) { o.sh = [y, blur, c]; if (n[3]) o.shs = n[3]; }
    }
    // A brand button's soft coloured glow smears into a blurry halo on the phone (Read a page, 5 Dec): the
    // kit draws it as a chunky button instead, a solid darker edge under it like every other button.
    if (/\bbrand-btn\b/.test(cls) && o.sh) {
      delete o.sh; delete o.shs;
      const base = o.g?.s[o.g.s.length - 1][1] ?? o.bg;
      if (!o.edge && base) o.edge = [4, '#ff' + base.slice(3).match(/../g)!.map((h) => Math.round(parseInt(h, 16) * 0.62).toString(16).padStart(2, '0')).join('')];
    }
    // A bottom border thicker than the others (border-bottom-width: 5px) is the same chunky 3D edge.
    const bb = px(cs.borderBottomWidth);
    if (!o.edge && bb > bw && cs.borderBottomStyle !== 'none') { const c = argb(cs.borderBottomColor); if (c) o.edge = [bb - bw, c]; }
    // an entrance animation's first frame is not the resting opacity
    const op = parseFloat(cs.opacity); if (op < 1 && cs.animationName === 'none') o.op = op;
    const gp = px(cs.columnGap) || px(cs.rowGap); if (gp) o.gap = gp;
    const mh = px(cs.minHeight); if (mh) o.minH = mh;
    return o;
  });
  boxes.set(key, b);
  return b;
}

// The WebView enlarges text with the phone's text size (Android: its text zoom follows the system font scale, through
// Blink's text autosizer, and getComputedStyle answers the enlarged size), while the kit enlarges its text itself
// (nativeUi.ts textScale()). So a size read here is first taken back to what the CSS says, or it is enlarged twice
// (QA run 175 at 130 %: Goals' badge and hifz titles cut, body text set from CSS as large as 16 px titles). Measured once:
// sizes set inline in the probe's own box, what the WebView makes of them; nothing to undo when they come back the same.
const ZOOM_AT = [8, 10, 11, 12, 13, 14, 15, 16, 18, 20, 22, 24, 28, 32, 40, 48, 64, 96];
let zoomed: [number, number][] | null | undefined;
function unzoomPx(c: number): number {
  if (zoomed === undefined) {
    zoomed = probe('span', [], (_cs, el) => {
      const at = el.parentElement ?? el;
      const els = ZOOM_AT.map((z) => { const e = document.createElement('span'); e.style.fontSize = `${z}px`; e.textContent = 'Ag'; at.append(e); return e; });
      const got = ZOOM_AT.map((z, i) => [px(getComputedStyle(els[i]).fontSize), z] as [number, number]);
      return got.every(([g, z]) => Math.abs(g - z) < 0.05) ? null : got;
    });
    // said once in the logs, so a phone run shows whether this phone's WebView enlarged them (16 px came back as …)
    if (zoomed) console.info(`[kit] WebView text zoom undone: 16px came back ${zoomed[7][0]}px`);
  }
  const m = zoomed;
  if (!m || !(c > 0)) return c;
  if (c <= m[0][0]) return c * (m[0][1] / m[0][0]);
  for (let i = 1; i < m.length; i++) {
    const [g1, z1] = m[i], [g0, z0] = m[i - 1];
    if (c <= g1) return g1 > g0 ? z0 + ((c - g0) * (z1 - z0)) / (g1 - g0) : z1;
  }
  const [g, z] = m[m.length - 1];
  return c - (g - z);
}
/** A component's text as its CSS sets it. */
export function cssText(cls: string, within: string[] = []): Txt {
  const key = within.join('>') + '|' + cls;
  const hit = texts.get(key);
  if (hit) return hit;
  const t = probe(cls, within, (cs, el) => {
    const zc = px(cs.fontSize), z = Math.round(unzoomPx(zc) * 100) / 100, k = zc > 0 ? z / zc : 1; // k: the WebView's enlargement undone
    const o: Txt = { z, wt: parseInt(cs.fontWeight) || 400, c: argb(cs.color) || undefined };
    const ff = cs.fontFamily.trim().toLowerCase();
    if (/^(system-ui|-apple-system|blinkmacsystemfont)/.test(ff)) o.f = 's'; else if (ff.startsWith('nunito')) o.f = 'ui'; else if (/^["']?(noto serif|georgia|times|serif\b)/.test(ff)) o.f = 'r';
    const ls = px(cs.letterSpacing) * k; if (ls) o.ls = ls;
    const lh = px(cs.lineHeight) * k; if (lh) o.lh = lh;
    else if (cs.lineHeight === 'normal' && el instanceof HTMLElement) {
      // 'normal' (a `font:` shorthand resets it) is the font's own height: Nunito ~1.36, Noto Sans Arabic far taller.
      // Measured on the script the interface writes in, as the web's line box takes it.
      // Measured on Latin and on Arabic: the line box takes the fonts its text uses (txt() picks by the text)
      // a block inside it holds one line box (the element's own padding and border left out)
      const line = document.createElement('div'); line.style.cssText = 'display:block;padding:0;border:0;margin:0';
      el.replaceChildren(line);
      const at = (t: string) => { line.textContent = t; return Math.round(line.getBoundingClientRect().height * k * 10) / 10; };
      const h = at('Ag'), ha = at('بجـهٍ');
      if (h > 0) o.lh = h;
      if (ha > h + 0.5) o.lhA = ha;
    }
    return o;
  });
  texts.set(key, t);
  return t;
}

function vars(): Record<string, string> {
  if (root) return root;
  const cs = getComputedStyle(document.documentElement), o: Record<string, string> = {};
  for (const sheet of Array.from(document.styleSheets)) {
    let rules: CSSRuleList; try { rules = sheet.cssRules; } catch { continue; }
    const walk = (rs: CSSRuleList) => { for (const r of Array.from(rs)) {
      if ('cssRules' in r && !(r instanceof CSSStyleRule)) walk((r as CSSGroupingRule).cssRules);
      else if (r instanceof CSSStyleRule && /:root|html/.test(r.selectorText)) for (const p of Array.from(r.style)) if (p.startsWith('--')) o[p] = '';
    } };
    walk(rules);
  }
  for (const k in o) o[k] = cs.getPropertyValue(k).trim();
  return (root = o);
}
/** A :root custom property: a colour as #aarrggbb, a length as a number, else the raw value. */
export function tok(name: string): string;
export function tok(name: string, as: 'n'): number;
export function tok(name: string, as?: 'n'): string | number {
  const v = vars()['--' + name] ?? getComputedStyle(document.documentElement).getPropertyValue('--' + name).trim();
  if (as === 'n') return px(v);
  return argb(v) || colour(v) || v;
}
/** Any other css colour (hsl(), oklch(), color-mix(), a named one) as the browser computes it, as #aarrggbb; '' when
 *  it is not a colour. Custom properties keep the text they were written with (the theme's night surfaces are hsl()),
 *  and the phone reads only #aarrggbb: an unread one drew as transparent (sheets, letters, pages without a background). */
const cols = new Map<string, string>();
function colour(v: string): string {
  if (!v || /^-?[\d.]+(px|%|em|rem|s|ms)?$/.test(v) || !CSS.supports('color', v)) return '';
  const hit = cols.get(v);
  if (hit != null) return hit;
  const el = document.createElement('i');
  el.style.cssText = `position:fixed;visibility:hidden;color:${v}`;
  document.body.append(el);
  const c = argb(getComputedStyle(el).color);
  el.remove();
  cols.set(v, c);
  return c;
}
/** The spacing / radius / type scale (--sp-1…6, --r-xs…pill, --fs-2xs…h1) as numbers. */
export const sp = (n: 1 | 2 | 3 | 4 | 5 | 6) => tok(`sp-${n}`, 'n');
export const rad = (n: 'xs' | 's' | 'm' | 'l' | 'pill') => tok(`r-${n}`, 'n');
export const fs = (n: '2xs' | 'xs' | 's' | 'm' | 'base' | 'l' | 'xl' | 'h3' | 'h2' | 'h1') => tok(`fs-${n}`, 'n');

type Size = { w: number; h: number; gap: number; minH: number; mt: number };
const sizes = new Map<string, Size>();
/** A component's set size, gap and top margin as its CSS gives them (0 where the CSS leaves them to the content). */
export function cssSize(cls: string, within: string[] = []): Size {
  const key = within.join('>') + '|' + cls;
  const hit = sizes.get(key);
  if (hit) return hit;
  const z = probe(cls, within, (cs) => ({ w: /px$/.test(cs.width) && cs.width !== 'auto' ? px(cs.width) : 0, h: px(cs.height), gap: px(cs.rowGap) || px(cs.columnGap),
    minH: px(cs.minHeight), mt: px(cs.marginTop) }));
  sizes.set(key, z);
  return z;
}
/** The colour an svg (an icon) takes inside a component: `fill` / `color` of `svg` there. */
export function cssIcon(within: string[]): string {
  return probe('svg:', within, (cs) => argb(cs.color)) || tok('text');
}
/** One computed property of a component, raw ('stroke', 'fill', 'text-transform'…); a colour comes back as #aarrggbb. */
export function cssVal(cls: string, within: string[], prop: string): string {
  const v = probe(cls, within, (cs) => cs.getPropertyValue(prop).trim());
  return argb(v) || v;
}
/** A component's set width and height as a pair (0 where its CSS leaves them to the content). */
export const cssWH = (cls: string, within: string[] = []): [number, number] => { const z = cssSize(cls, within); return [z.w, z.h]; };
