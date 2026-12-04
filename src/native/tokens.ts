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

type Box = Pick<N, 'bg' | 'g' | 'r' | 'p' | 'bd' | 'edge' | 'sh' | 'op' | 'gap' | 'minH'>;
type Txt = Pick<N, 'z' | 'wt' | 'c' | 'ls' | 'lh'>;

/** css colour → #aarrggbb ('' when transparent) */
export function argb(v: string): string {
  // color-mix() computes to color(srgb r g b / a) in Chromium (0–1 channels)
  const k = v.match(/color\(srgb\s+([\d.e-]+)\s+([\d.e-]+)\s+([\d.e-]+)(?:\s*\/\s*([\d.]+%?))?\s*\)/);
  if (k) v = `rgba(${+k[1] * 255}, ${+k[2] * 255}, ${+k[3] * 255}, ${k[4] ?? 1})`;
  const m = v.match(/rgba?\(\s*([\d.]+)[,\s]+([\d.]+)[,\s]+([\d.]+)(?:[,/\s]+([\d.]+%?))?\s*\)/);
  if (!m) {
    const h = v.trim().match(/^#([0-9a-f]{3,8})$/i);
    if (!h) return '';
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

let host: HTMLElement | null = null;
const boxes = new Map<string, Box>(), texts = new Map<string, Txt>();
let root: Record<string, string> | null = null;
function reset() { boxes.clear(); texts.clear(); root = null; }
/** Forget what was read (after a :root variable the screens set themselves changed, e.g. --reader-scale). */
export const resetTokens = reset;
addEventListener('theme-changed', reset);
try { matchMedia('(prefers-color-scheme: dark)').addEventListener('change', reset); } catch { /* old engines */ }

/** A probe holding `cls` inside its usual parents (`within`, outermost first), out of sight and out of the page's flow. */
function probe<T>(cls: string, within: string[], read: (cs: CSSStyleDeclaration, el: HTMLElement) => T): T {
  if (!host) {
    host = document.createElement('div');
    host.setAttribute('aria-hidden', 'true');
    host.style.cssText = 'position:fixed;left:-10000px;top:0;width:360px;visibility:hidden;pointer-events:none;contain:strict;height:0;overflow:hidden';
    document.body.append(host);
  }
  let at: HTMLElement = host;
  for (const w of within) { const e = document.createElement('div'); e.className = w; at.append(e); at = e; }
  // '<h1> brand-title': the element is an h1 (for rules written on a tag, `.brand h1`)
  // '~ muted': not the first child (a plain sibling before it), for rules on :first-child
  if (cls.startsWith('~')) { cls = cls.slice(1).trim(); at.append(document.createElement('span')); }
  const tag = cls.match(/^<(\w+)>\s*/);
  if (tag) cls = cls.slice(tag[0].length);
  const el = document.createElement(tag ? tag[1] : cls.split(' ').includes('btn') || cls.includes('button') ? 'button' : 'div');
  el.className = cls; el.textContent = 'Ag';
  at.append(el);
  try { return read(getComputedStyle(el), el); } finally { host.replaceChildren(); }
}

function grad(img: string): Grad | undefined {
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
    const c = p.match(/color\([^)]*\)|rgba?\([^)]*\)|#[0-9a-f]+/i)?.[0] ?? '';
    const at = p.match(/([\d.]+)%\s*$/);
    return [at ? parseFloat(at[1]) / 100 : parts.length > 1 ? i / (parts.length - 1) : 0, argb(c)];
  }).filter((x) => x[1]);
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
      if (/inset/.test(s)) continue;
      const c = argb(s.match(/color\([^)]*\)|rgba?\([^)]*\)|#[0-9a-f]+/i)?.[0] ?? '');
      const n = (s.replace(/color\([^)]*\)|rgba?\([^)]*\)|#[0-9a-f]+/ig, '').match(/-?[\d.]+px|\b0\b/g) ?? []).map(px);
      if (!c) continue;
      const [, y = 0, blur = 0] = n;
      if (!blur && y > 0 && !o.edge) o.edge = [y, c];
      else if (blur && !o.sh) o.sh = [y, blur, c];
    }
    const op = parseFloat(cs.opacity); if (op < 1 && cs.animationName === 'none') o.op = op; // an entrance animation's first frame is no look
    const gap = px(cs.columnGap); if (gap) o.gap = gap;
    const mh = px(cs.minHeight); if (mh) o.minH = mh;
    return o;
  });
  boxes.set(key, b);
  return b;
}

/** A component's text as its CSS sets it. */
export function cssText(cls: string, within: string[] = []): Txt {
  const key = within.join('>') + '|' + cls;
  const hit = texts.get(key);
  if (hit) return hit;
  const t = probe(cls, within, (cs) => {
    const o: Txt = { z: px(cs.fontSize), wt: parseInt(cs.fontWeight) || 400, c: argb(cs.color) || undefined };
    const ls = px(cs.letterSpacing); if (ls) o.ls = ls;
    const lh = px(cs.lineHeight); if (lh) o.lh = lh;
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
  return argb(v) || v;
}
/** The spacing / radius / type scale (--sp-1…6, --r-xs…pill, --fs-2xs…h1) as numbers. */
export const sp = (n: 1 | 2 | 3 | 4 | 5 | 6) => tok(`sp-${n}`, 'n');
export const rad = (n: 'xs' | 's' | 'm' | 'l' | 'pill') => tok(`r-${n}`, 'n');
export const fs = (n: '2xs' | 'xs' | 's' | 'm' | 'base' | 'l' | 'xl' | 'h3' | 'h2' | 'h1') => tok(`fs-${n}`, 'n');
/** A component's own width and height where its CSS sets them (round buttons, badges), as numbers. */
export function cssSize(cls: string, within: string[] = []): [number, number] {
  return probe(cls, within, (cs) => [px(cs.width), px(cs.height)]);
}
