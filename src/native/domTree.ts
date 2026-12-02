// A screen the page has laid out, handed to the phone as a native tree (nativeUi.ts; owner 2026-12-02: "the Duolingo
// way", "any screen"). Each element becomes a native box (its fill, gradient, border, rounded corners, chunky bottom
// edge, shadow, opacity, clip) at the place the page gave it; each run of text a native text in the app's own fonts;
// icons and drawings art sent once. The phone draws, scrolls and presses them itself; what a tap does stays the page's
// own (the tapped element is clicked). Characters and living pictures are the stage's (`skip`).
import { art, artOf, hasArt, hex, sendArt, type N } from './nativeUi';
import { needsPaint, paintBg } from './bgPaint';

export interface MirrorOpts {
  /** Left out (drawn by the stage, or a surface of its own). */
  skip?: string;
  /** The tree's origin in page px (document coordinates). */
  x: number; y: number;
  /** Its size. */
  w: number; h: number;
}
export interface Mirror { n: N; taps: Element[]; art: number }

const TAPPABLE = 'button, a[href], [role="button"], [role="tab"], [role="switch"], [role="checkbox"], summary, label, input, select, textarea, [onclick]';
/** Fonts the phone has (nativeUi uiFont, or its own system font): anything else (a surah-name or mushaf page font) is art. */
const KNOWN = /nunito|arabicui|noto|system-ui|-apple-system|blinkmacsystemfont|roboto|segoe|helvetica|arial|sans-serif|uthmanic|hafs|kfgqpc|amiri|quranmarks|serif|georgia|inherit|emoji/i;
const QURAN = /uthmanic|hafs|kfgqpc|amiri/i;

function hash(s: string) { let x = 2166136261; for (let i = 0; i < s.length; i++) x = Math.imul(x ^ s.charCodeAt(i), 16777619); return (x >>> 0).toString(36); }
const px = (v: string) => parseFloat(v) || 0;
const clear = (c: string) => !c || c === 'transparent' || /rgba\([^)]*,\s*0\)$/.test(c);

/** "rgb(0, 0, 0) 0px 6px 0px 0px, …" → the first chunky edge and the first soft shadow. */
type Shadows = { edge?: [number, string]; sh?: [number, number, string]; ring?: [number, string]; outRing?: [number, string] };
function shadows(v: string): Shadows {
  if (!v || v === 'none') return {};
  const out: Shadows = {};
  for (const part of v.split(/,(?![^(]*\))/)) {
    const inset = /inset/.test(part);
    const col = /((?:rgba?|color|hsla?|oklch|oklab|lab|lch)\([^)]*\)|#[0-9a-f]{3,8})/i.exec(part)?.[1] ?? 'rgb(0,0,0)';
    const nums = part.replace(col, '').replace('inset', '').trim().split(/\s+/).map(px);
    const [x = 0, y = 0, blur = 0, spread = 0] = nums;
    if (clear(col)) continue;
    // a ring drawn with a spread shadow (no offset, no blur): inside the box, or round it
    if (!x && !y && !blur && spread > 0) { if (inset) out.ring ??= [spread, hex(col)]; else out.outRing ??= [spread, hex(col)]; continue; }
    if (inset) continue;
    if (!blur && !x && y > 0 && !out.edge) out.edge = [y, hex(col)];
    else if (blur > 0 && !out.sh) out.sh = [y, blur, hex(col)];
  }
  return out;
}

/** A plain linear-gradient (CSS angle, colour stops) of the background, else its first colour. */
function gradient(v: string): { g?: N['g']; bg?: string } {
  const m = /linear-gradient\((.*)\)\s*$/.exec(v);
  if (!m) { const c = /(rgba?\([^)]*\))/.exec(v); return c ? { bg: hex(c[1]) } : {}; }
  const parts = m[1].split(/,(?![^(]*\))/).map((s) => s.trim());
  let a = 180;
  if (/deg$/.test(parts[0])) a = px(parts.shift()!);
  else if (/^to /.test(parts[0])) { const t = parts.shift()!; a = /right/.test(t) ? 90 : /left/.test(t) ? 270 : /top/.test(t) ? 0 : 180; }
  const stops = parts.map((p, i) => {
    const c = /((?:rgba?|color|hsla?|oklch|oklab|lab|lch)\([^)]*\)|#[0-9a-f]{3,8})/i.exec(p)?.[1] ?? 'rgba(0,0,0,0)';
    const rest = p.replace(c, ''), at = /(-?[\d.]+)%/.exec(rest), atPx = /(-?[\d.]+)px/.exec(rest);
    return [at ? px(at[1]) / 100 : atPx && !px(atPx[1]) ? 0 : parts.length > 1 ? i / (parts.length - 1) : 0, hex(c)] as [number, string];
  });
  return stops.length >= 2 ? { g: { a, s: stops } } : {};
}

/** An <svg> styled by the stylesheet keeps its look as a picture: fills, strokes and opacities written on a copy. */
function svgCopy(svg: SVGSVGElement): SVGSVGElement {
  const copy = svg.cloneNode(true) as SVGSVGElement;
  const live = [svg, ...svg.querySelectorAll<SVGElement>('*')], dead = [copy, ...copy.querySelectorAll<SVGElement>('*')];
  live.forEach((e, i) => {
    const cs = getComputedStyle(e), d = dead[i] as SVGElement;
    for (const k of ['fill', 'stroke', 'stroke-width', 'opacity', 'fill-opacity', 'stroke-opacity', 'stop-color', 'stop-opacity', 'stroke-linecap', 'stroke-linejoin']) {
      const v = cs.getPropertyValue(k);
      if (v) d.style.setProperty(k, v);
    }
    d.style.removeProperty('animation'); d.style.removeProperty('transition');
  });
  return copy;
}

const keys = new WeakMap<Element, { sig: string; key: string }>();
const flying = new Map<string, Promise<boolean>>();

export async function mirror(root: HTMLElement, o: MirrorOpts): Promise<Mirror> {
  const taps: Element[] = [];
  const styles = new Map<Element, CSSStyleDeclaration>();
  const style = (e: Element) => { let c = styles.get(e); if (!c) { c = getComputedStyle(e); styles.set(e, c); } return c; };
  const jobs: Promise<void>[] = [];
  let artN = 0;
  const top = { left: o.x, top: o.y - scrollY }; // the origin in today's viewport

  /** Art for an element (an icon, a drawing, an image, text in a font only the page has). */
  const artNode = (el: Element, r: DOMRect, base: { left: number; top: number }): N | null => {
    const w = Math.round(r.width), h = Math.round(r.height);
    if (w < 1 || h < 1) return null;
    const color = style(el).color;
    if (el instanceof HTMLCanvasElement) { // a canvas: keyed by its pixels (they change without the markup changing)
      let png = '';
      try { png = el.toDataURL('image/png').split(',')[1] ?? ''; } catch { return null; }
      if (!png) return null;
      const key = `c:${hash(png)}:${w}x${h}`;
      const n: N = { t: 'i', img: key, w: r.width, h: r.height, abs: [r.top - base.top, null, null, r.left - base.left] };
      if (!hasArt(key)) { artN++; jobs.push(sendArt(key, png, r.width, r.height).then(() => {}, () => { n.img = undefined; })); }
      return n;
    }
    // the key: what the drawing is (its markup, read again only when its class, size or children changed)
    const sig = `${el.getAttribute('class')}|${el.childElementCount}|${w}x${h}|${color}|${(el as HTMLImageElement).src ?? ''}`;
    let k0 = keys.get(el);
    if (!k0 || k0.sig !== sig) {
      const html = el.outerHTML;
      k0 = { sig, key: `m:${hash(html.length > 20000 ? html.slice(0, 20000) + html.length : html)}:${w}x${h}:${color}` };
      keys.set(el, k0);
    }
    const key = k0.key;
    const n: N = { t: 'i', img: key, w: r.width, h: r.height, abs: [r.top - base.top, null, null, r.left - base.left] };
    if (hasArt(key)) return n;
    artN++;
    const same = flying.get(key);
    if (same) { jobs.push(same.then((ok) => { if (!ok) n.img = undefined; })); return n; }
    let done!: (ok: boolean) => void;
    flying.set(key, new Promise<boolean>((r) => { done = r; }));
    jobs.push((async () => {
      const k = el instanceof SVGSVGElement ? await art(key, svgCopy(el), w, h, color)
        : el instanceof HTMLImageElement ? await art(key, el, w, h)
          : el instanceof HTMLCanvasElement ? await artOf(key, el as unknown as HTMLElement)
            : await artOf(key, el as HTMLElement);
      if (!k) n.img = undefined;
      done(!!k);
    })().catch(() => { n.img = undefined; done(false); }).finally(() => flying.delete(key)));
    return n;
  };

  const textNode = (t: Text, cs: CSSStyleDeclaration, base: { left: number; top: number }): N | null => {
    let s = (t.data ?? '').replace(/\s+/g, ' ');
    if (!s.trim()) return null;
    const range = document.createRange(); range.selectNodeContents(t);
    const r = range.getBoundingClientRect();
    if (r.width < 0.5 || r.height < 0.5) return null;
    const lines = Math.max(1, range.getClientRects().length);
    s = s.trim();
    const tt = cs.textTransform;
    if (tt === 'uppercase') s = s.toUpperCase(); else if (tt === 'lowercase') s = s.toLowerCase();
    const fs = px(cs.fontSize), ta = cs.textAlign;
    const rtl = cs.direction === 'rtl';
    const lh = cs.lineHeight === 'normal' ? r.height / lines : px(cs.lineHeight);
    const align: 's' | 'c' | 'e' = ta === 'center' ? 'c' : ta === 'right' ? (rtl ? 's' : 'e') : ta === 'left' ? (rtl ? 'e' : 's') : ta === 'end' ? 'e' : 's';
    return {
      t: 'x', s, z: fs, wt: Number(cs.fontWeight) || 400, c: hex(cs.color), lh, ta: lines > 1 ? align : 's', rtl,
      ...(QURAN.test(cs.fontFamily) ? { f: 'q' as const } : {}),
      ...(px(cs.letterSpacing) ? { ls: px(cs.letterSpacing) } : {}),
      w: r.width + 1, h: r.height, abs: [r.top - base.top, null, null, r.left - base.left - (lines > 1 || align === 's' ? 0 : 0.5)],
    };
  };

  /** A background of several layers, radial gradients or photos: a picture of it alone, under the element's content. */
  const bgNode = (cs: CSSStyleDeclaration, r: DOMRect): N | null => {
    const w = Math.round(r.width), h = Math.round(r.height);
    if (w < 1 || h < 1) return null;
    const key = `b:${hash(`${cs.backgroundImage}|${cs.backgroundColor}|${cs.backgroundSize}|${cs.backgroundPosition}`)}:${w}x${h}`;
    const n: N = { t: 'i', img: key, w: r.width, h: r.height, abs: [0, null, null, 0] };
    if (hasArt(key)) return n;
    artN++;
    const same = flying.get(key);
    if (same) { jobs.push(same.then((ok) => { if (!ok) n.img = undefined; })); return n; }
    let done!: (ok: boolean) => void;
    flying.set(key, new Promise<boolean>((ok) => { done = ok; }));
    const snap = { backgroundColor: cs.backgroundColor, backgroundImage: cs.backgroundImage, backgroundSize: cs.backgroundSize, backgroundPosition: cs.backgroundPosition } as CSSStyleDeclaration;
    jobs.push(paintBg(snap, w, h, Math.min(2, devicePixelRatio || 1))
      .then((png) => (png ? sendArt(key, png, w, h) : ''))
      .then((k) => { if (!k) n.img = undefined; done(!!k); }, () => { n.img = undefined; done(false); })
      .finally(() => flying.delete(key)));
    return n;
  };
  /** A ring round a box (a spread shadow): a bordered box `sp` larger on every side, under it. */
  const ringNode = (rg: [number, string], w: number, h: number, rad?: N['r']): N => {
    const [sp, c] = rg;
    const rr = Array.isArray(rad) ? rad.map((v) => v + sp) : rad != null ? (rad as number) + sp : undefined;
    return { t: 'b', w: w + 2 * sp, h: h + 2 * sp, abs: [-sp, null, null, -sp], bd: [sp, c], ...(rr != null ? { r: rr } : {}) } as N;
  };
  /** A ::before / ::after drawn as a box (a pill, a glow, a decoration): placed from its own px insets in the element. */
  const pseudo = (el: Element, which: '::before' | '::after', r: DOMRect): N | null => {
    const ps = getComputedStyle(el, which);
    const c = ps.content;
    if (!c || c === 'none' || c === 'normal' || ps.display === 'none') return null;
    const blur = /blur\(\s*([\d.]+)px/.exec(ps.filter);
    if (blur && parseFloat(blur[1]) > 3) return null; // (a soft glow: drawn sharp it would be a hard disc)
    const txt = /^["'](.*)["']$/.exec(c)?.[1] ?? '';
    const pos = ps.position;
    const w = px(ps.width), h = px(ps.height);
    if (pos !== 'absolute' && pos !== 'fixed') return null; // (one in the flow moves its siblings: already in their places)
    if (!w || !h) return null;
    const L = ps.left !== 'auto' ? px(ps.left) : ps.right !== 'auto' ? r.width - px(ps.right) - w : 0;
    let T = ps.top !== 'auto' ? px(ps.top) : ps.bottom !== 'auto' ? r.height - px(ps.bottom) - h : 0;
    // moved by `translate` / a transform's translation (a pool centred with translate: -50% -50%)
    let X = L;
    if (ps.translate && ps.translate !== 'none') { const v = ps.translate.split(/\s+/); X += /%$/.test(v[0]) ? (px(v[0]) / 100) * w : px(v[0]); T += v[1] ? (/%$/.test(v[1]) ? (px(v[1]) / 100) * h : px(v[1])) : 0; }
    const mt = /^matrix\(([^)]*)\)/.exec(ps.transform);
    if (mt) { const q = mt[1].split(',').map(Number); X += q[4] || 0; T += q[5] || 0; }
    const n: N = { t: 'b', kids: [], w, h, abs: [T, null, null, X] };
    const op = px(ps.opacity === '' ? '1' : ps.opacity); if (op < 0.01) return null; if (op < 1) n.op = op;
    if (!clear(ps.backgroundColor)) n.bg = hex(ps.backgroundColor);
    if (ps.backgroundImage && ps.backgroundImage !== 'none') {
      if (needsPaint(ps.backgroundImage)) { const b = bgNode(ps, { width: w, height: h } as DOMRect); if (b) { n.kids!.push(b); n.clip = true; delete n.bg; } }
      else Object.assign(n, gradient(ps.backgroundImage));
    }
    const rad = [ps.borderTopLeftRadius, ps.borderTopRightRadius, ps.borderBottomRightRadius, ps.borderBottomLeftRadius].map((v) => (/%/.test(v) ? (px(v) / 100) * Math.min(w, h) : px(v)));
    if (rad.some((v) => v > 0)) n.r = rad;
    const bw = px(ps.borderTopWidth);
    if (bw > 0 && ps.borderTopStyle !== 'none' && !clear(ps.borderTopColor)) n.bd = [bw, hex(ps.borderTopColor)];
    const sh = shadows(ps.boxShadow); if (sh.sh) n.sh = sh.sh; if (sh.edge) n.edge = sh.edge;
    if (txt.trim()) n.kids!.push({ t: 'x', s: txt, z: px(ps.fontSize), wt: Number(ps.fontWeight) || 400, c: hex(ps.color), w, h, abs: [0, null, null, 0] } as N);
    if (!n.kids!.length && !n.bg && !n.g && !n.bd && !n.sh) return null;
    return n;
  };

  const walk = (el: Element, base: { left: number; top: number }, out: N[]) => {
    if (o.skip && el.matches(o.skip)) return;
    const cs = style(el);
    if (cs.display === 'none' || cs.visibility === 'hidden' || cs.visibility === 'collapse') return;
    const op = px(cs.opacity === '' ? '1' : cs.opacity);
    if (op < 0.01) return;
    // A soft glow made by blurring a box: left out (drawn sharp it would be a hard disc).
    if (cs.filter && cs.filter !== 'none' && /blur\(\s*([\d.]+)px/.exec(cs.filter) && parseFloat(/blur\(\s*([\d.]+)px/.exec(cs.filter)![1]) > 3) return;
    if (el instanceof SVGSVGElement || el instanceof HTMLImageElement || el instanceof HTMLCanvasElement || el instanceof HTMLVideoElement) {
      const r = el.getBoundingClientRect();
      const a = el instanceof HTMLVideoElement ? null : artNode(el, r, base);
      if (a) { if (op < 1) a.op = op; out.push(a); }
      return;
    }
    if (!(el instanceof HTMLElement)) return;
    const r = el.getBoundingClientRect();
    if (cs.display === 'contents' || (r.width < 0.5 && r.height < 0.5)) {
      for (const c of el.childNodes) { if (c instanceof Element) walk(c, base, out); else if (c instanceof Text) { const t = textNode(c, cs, base); if (t) out.push(t); } }
      return;
    }
    // Text in a font only the page has (surah names, a mushaf page's own glyphs): a picture of the element.
    const fam = cs.fontFamily.split(',')[0].replace(/["']/g, '').trim();
    if (fam && !KNOWN.test(fam) && el.textContent?.trim() && ![...el.children].some((c) => c.textContent?.trim())) {
      const a = artNode(el, r, base);
      if (a) out.push(a);
      return;
    }
    const n: N = { t: 'b', kids: [], w: r.width, h: r.height, abs: [r.top - base.top, null, null, r.left - base.left] };
    if (op < 1) n.op = op;
    if (!clear(cs.backgroundColor)) n.bg = hex(cs.backgroundColor);
    let back: N | null = null;
    if (needsPaint(cs.backgroundImage)) back = bgNode(cs, r);
    else if (cs.backgroundImage && cs.backgroundImage !== 'none') Object.assign(n, gradient(cs.backgroundImage));
    if (back) { delete n.bg; n.clip = true; }
    const rad = [cs.borderTopLeftRadius, cs.borderTopRightRadius, cs.borderBottomRightRadius, cs.borderBottomLeftRadius].map((v) => (/%/.test(v) ? (px(v) / 100) * Math.min(r.width, r.height) : px(v)));
    if (rad.some((v) => v > 0)) n.r = rad;
    const bw = px(cs.borderTopWidth);
    if (bw > 0 && cs.borderTopStyle !== 'none' && !clear(cs.borderTopColor) && bw === px(cs.borderLeftWidth)) n.bd = [bw, hex(cs.borderTopColor)];
    else if (px(cs.borderBottomWidth) > 0 && !bw && !clear(cs.borderBottomColor) && cs.borderBottomStyle !== 'none') {
      // A chunky bottom edge made with a border: the same edge.
      n.edge = [px(cs.borderBottomWidth), hex(cs.borderBottomColor)];
      n.h = r.height - px(cs.borderBottomWidth);
    }
    const sh = shadows(cs.boxShadow);
    if (sh.edge && !n.edge) n.edge = sh.edge;
    if (sh.sh) n.sh = sh.sh;
    if (sh.ring && !n.bd) n.bd = sh.ring;
    const ring = sh.outRing ? ringNode(sh.outRing, r.width, r.height, n.r) : null;
    if (cs.overflow !== 'visible' && cs.overflow !== '') n.clip = true;
    if (el.matches(TAPPABLE) && !(el as HTMLButtonElement).disabled) { n.tap = `t:${taps.length}`; taps.push(el); }
    const label = el.getAttribute('aria-label'); if (label) n.label = label;
    const me = { left: r.left, top: r.top };
    const kids: { z: number; n: N }[] = [];
    let i = 0;
    if (back) kids.push({ z: -1e9, n: back });
    if (ring) kids.push({ z: -2e9, n: ring });
    const before = pseudo(el, '::before', r);
    if (before) kids.push({ z: (parseInt(style(el).zIndex, 10) || 0) - 1e7, n: before });
    for (const c of el.childNodes) {
      const got: N[] = [];
      if (c instanceof Element) walk(c, me, got);
      else if (c instanceof Text) { const t = textNode(c, cs, me); if (t) got.push(t); }
      const z = c instanceof Element && got.length ? (parseInt(style(c).zIndex, 10) || 0) : 0;
      for (const g of got) kids.push({ z: z * 1e6 + i++, n: g });
    }
    const after = pseudo(el, '::after', r);
    if (after) kids.push({ z: i++, n: after });
    kids.sort((a, b) => a.z - b.z);
    n.kids = kids.map((k) => k.n);
    // An empty, invisible wrapper adds nothing.
    if (!n.kids.length && !n.bg && !n.g && !n.bd && !n.edge && !n.sh && !n.tap) return;
    if (ring) delete n.clip; // (the ring lies outside the box)
    out.push(n);
  };

  const kids: N[] = [];
  for (const c of root.children) walk(c, top, kids);
  await Promise.all(jobs);
  return { n: { t: 'b', w: o.w, h: o.h, kids }, taps, art: artN };
}
