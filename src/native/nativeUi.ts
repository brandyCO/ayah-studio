// Screens built by the phone itself (owner 2026-12-02: "we are heading in the Duolingo direction", "even scrolling
// screens, any screen"; the one kit for every native screen): a screen is described as a tree of boxes in rows and
// columns, text, art and character slots, with its own sizes and colours, which the phone lays out (`lay()` below is
// the spec both phones port line for line), draws and scrolls with its own views (Android NativeUi.java, iPhone
// NativeUi.swift); `mockDraw()` draws the same tree on a canvas for the benches. Text is set by the phone in the app's own font (Nunito, unpacked
// once on the device), sizes and places are worked out there; only art (icons, chests, badges, the calligraphed surah
// names) comes as pictures, the way an app ships its artwork. A tap comes back as the number a node carries and the
// screen answers it (its own logic stays in TypeScript). Where the phone placed a node with an `id` is told back
// (`laid`), so characters and living pictures (Stage) stand exactly where the phone put their place.
import { registerPlugin } from '@capacitor/core';
import { hasPlugin, isIOS } from '../native';
import { dpr } from './stage';
import { woff2ToTtf } from './qcfTtf';
import { resetTokens } from './tokens';
import { forceScheme } from '../schemeForce';
import { dir } from '../i18n';
import '../i18n/late'; // the English strings outside the first page

export interface Grad { a: number; s: [number, string][] }
export interface N {
  t: 'b' | 'x' | 'i' | 'a';
  /** Key among its siblings: a changed tree replaces only the children whose key or content changed. */
  k?: string;
  // Box
  d?: 'r' | 'c'; gap?: number; p?: number[]; al?: 's' | 'c' | 'e' | 'x'; jc?: 's' | 'c' | 'e' | 'b'; self?: 's' | 'c' | 'e';
  w?: number; h?: number; minH?: number; grow?: number; fit?: boolean; abs?: (number | null)[];
  /** corner radii; a negative radius draws an ellipse filling the box (the path's coins, Duolingo's oval buttons) */
  bg?: string; g?: Grad; r?: number | number[]; bd?: [number, string]; edge?: [number, string]; sh?: [number, number, string]; op?: number; clip?: boolean;
  kids?: N[];
  tap?: string; hold?: string; label?: string;
  // Text
  /** the line height for Arabic text where the CSS says 'normal' (the Arabic face is taller; tokens.ts) */
  lhA?: number;
  s?: string; z?: number; wt?: number; c?: string; f?: 'ui' | 'q' | 'a' | 's' | 'r'; lh?: number; ta?: 's' | 'c' | 'e'; ln?: number; ls?: number;
  // Art (`img`: key of a picture sent in `imgs`) / character slot (`code`)
  img?: string; code?: string;
  /** moved sideways after layout (the path's sway; mirrored right to left) */
  dx?: number;
  /** width as a share (0–1) of the room it is given (a progress bar's fill) */
  pw?: number;
  /** a gentle loop of its own: `bob` up and down, `pulse` breathing in size, `wiggle` a short wobble every 2.6 s (a ready
   *  chest). Once per key `k` (the first time it is drawn, after `ad` seconds): `in` springs into view from half its size,
   *  `out` swells a little and fades away (gone afterwards), `tip` / `tipu` a card springing out of its tail at the top /
   *  bottom (Duolingo's lesson popover). */
  anim?: 'bob' | 'pulse' | 'fill' | 'pop' | 'tryon' | 'star' | 'drop' | 'up' | 'shake' | 'fling' | 'sheen' | 'xf' | 'in' | 'out' | 'tip' | 'tipu' | 'wiggle' | 'wash' | 'slide' | 'fade' | 'up_in' | 'up_out' | 'dn_in' | 'dn_out';
  /** seconds before a once-per-key `anim` (or a `ring`'s sweep) starts */
  ad?: number;
  /** A progress ring drawn in the box (an ellipse inset by half the stroke, starting at the top, clockwise; mirrored right
   *  to left): [share 0–1, stroke width, track colour, arc colour, share it sweeps from (once per key `k`, after `ad`)]. */
  ring?: [number, number, string, string, number?];
  /** A living picture (livingKit.ts): its parts and loops as StageLiving reads them; part `i` is drawn from art `lvi[i]`. */
  lv?: string; lvi?: string[];
  /** right to left for this box's children / this text, whatever the interface language (Arabic words in a row) */
  rtl?: boolean;
  /** a row whose children flow onto more lines (word tiles), each line placed by `jc` */
  wrap?: boolean;
  /** a row that scrolls sideways (the web's overflow-x: auto): children at their own width, the rest dragged into view (needs an `id` to keep its place) */
  hs?: boolean;
  /** a column at most this tall (CSS px; or its own `h`), whose children scroll up and down inside it (the web's
   *  max-height + overflow-y: auto); give it an `id` (its place is kept by id: a new id starts at the top) */
  vs?: number;
  /** its place is told back (`laid`): a character or a living picture is put there */
  id?: string;
  /** A pad written on with a finger (its id; lessonParts.ts `tracePad`): each stroke is drawn in ink (`c`, `z` thick) and
   *  sent back as `trace` ({sid, tr, pts: x, y, … 0–1 of the pad}). The ink stays until a tree brings a pad with another id. */
  tr?: string;
  /** the tap's action gives its own feel (an answer's confirm / reject): no tap tick, so one tap is felt once */
  hx?: boolean;
}
/** The benches' stand-in keeps each pad's strokes here (the phones keep their own). */
export const mockInk = new Map<string, number[][]>();

// —— Builders (the screens read like layout code) ——
export const colN = (o: Partial<N>, ...kids: (N | null | false | undefined)[]): N => ({ t: 'b', d: 'c', ...o, kids: kids.filter(Boolean) as N[] });
export const row = (o: Partial<N>, ...kids: (N | null | false | undefined)[]): N => ({ t: 'b', d: 'r', al: 'c', ...o, kids: kids.filter(Boolean) as N[] });
// The web's body text is the phone's own font (system-ui); headings, buttons, chips and tabs are Nunito, bold. Text
// whose font is not named takes the system font below weight 700 and Nunito from 700 (cssText names it when it knows).
export const txt = (s: string, o: Partial<N> = {}): N => ({ t: 'x', s, z: 15, wt: 700, c: '#ff1f2a37', ...o, f: o.f ?? ((o.wt ?? 700) < 700 ? 's' : undefined),
  ...(o.lhA && /[\u0600-\u06ff]/.test(s) ? { lh: o.lhA } : {}) });
export const artN = (img: string, w: number, h: number, o: Partial<N> = {}): N => ({ t: 'i', img, w, h, ...o });
export const slot = (code: string, w: number, h: number, o: Partial<N> = {}): N => ({ t: 'a', code, w, h, ...o });
export const gap = (h: number): N => ({ t: 'b', h, kids: [] });
export const grow = (): N => ({ t: 'b', grow: 1, kids: [] });

// —— Layout (ported to Java / Swift) ——
export type Measure = (n: N, maxW: number) => { w: number; h: number };
export interface Box { x: number; y: number; w: number; h: number; kids?: Box[]; /** how far an `hs` row can scroll */ hsMax?: number; /** how far a `vs` column can scroll */ vsMax?: number }
const P = (n: N) => n.p ?? [0, 0, 0, 0];

/** Lays `n` out in `maxW` (its width when it fills); returns its frame and its children's, each from its parent's top left. */
/** Kit rule (Marwan 2026-12-02): an icon or a word alone in a sized button, pill or circle sits in its middle, both ways,
 *  on both phones. Applied to every tree before it is laid out or sent; a box that says where its kid goes keeps that. */
// The phone reads colours only as #aarrggbb. Anything else (an hsl() or a name from the stylesheet) made a whole screen
// see-through and its text invisible (Marwan 2026-12-04): every colour of every tree is checked here, once per node.
const AARRGGBB = /^#[0-9a-f]{8}$/i;
const fixed = new Map<string, string>();
export function okColour(c: string): string {
  if (AARRGGBB.test(c)) return c;
  let v = fixed.get(c);
  if (v == null) {
    v = /^#[0-9a-f]{6}$/i.test(c) ? `#ff${c.slice(1)}` : '';
    if (!v && typeof document !== 'undefined') {
      const p = document.createElement('i');
      p.style.color = c;
      document.documentElement.append(p);
      v = hex(getComputedStyle(p).color);
      p.remove();
    }
    if (import.meta.env.DEV && c) console.warn('kit colour not #aarrggbb:', c, '→', v);
    fixed.set(c, v ||= '#00000000');
  }
  return v;
}
function okColours(n: N) {
  if (n.bg != null) n.bg = okColour(n.bg);
  if (n.c != null) n.c = okColour(n.c);
  if (n.bd) n.bd = [n.bd[0], okColour(n.bd[1])];
  if (n.edge) n.edge = [n.edge[0], okColour(n.edge[1])];
  if (n.sh) n.sh = [n.sh[0], n.sh[1], okColour(n.sh[2])];
  if (n.g) n.g = { a: n.g.a, s: n.g.s.map(([f, c]) => [f, okColour(c)] as [number, string]) };
}
export function centreIcons(n: N | undefined): N | undefined {
  if (!n || (n as { _c?: 1 })._c) return n;
  (n as { _c?: 1 })._c = 1;
  okColours(n);
  const kids = n.kids ?? [];
  if (n.t === 'b' && n.w != null && n.h != null && n.jc == null && n.al == null) {
    const flow = kids.filter((k) => !k.abs);
    if (flow.length === 1 && (flow[0].t === 'i' || flow[0].t === 'x')) {
      n.jc = 'c'; n.al = 'c';
      if (flow[0].t === 'x' && flow[0].ta == null) flow[0].ta = 'c';
    }
  }
  for (const k of kids) centreIcons(k);
  return n;
}

export function lay(n: N, maxW: number, m: Measure, rtl: boolean): Box {
  centreIcons(n);
  if (n.t === 'x') { const s = m(n, n.w ?? maxW); return { x: 0, y: 0, w: n.w ?? s.w, h: n.h ?? s.h }; }
  if (n.t !== 'b') { const w = n.w ?? maxW; return { x: 0, y: 0, w, h: n.h ?? w }; }
  const p = P(n), g = n.gap ?? 0;
  const W = n.w ?? (n.pw != null ? maxW * n.pw : maxW), inner = Math.max(0, W - p[1] - p[3]);
  const flow = (n.kids ?? []).filter((k) => !k.abs);
  const boxes: Box[] = [];
  let cw = 0, ch = 0, hsMax = 0;
  if (n.rtl != null) rtl = n.rtl;
  if (n.d === 'r' && n.wrap) {
    // Lines of children at their own size, each line placed by `jc`, items in a line by `al`.
    const all = flow.map((k) => lay(k, inner, m, rtl));
    let y = 0, i = 0;
    while (i < all.length) {
      let j = i, lw = 0, lh = 0;
      while (j < all.length && (j === i || lw + g + all[j].w <= inner + 0.5)) { lw += (j > i ? g : 0) + all[j].w; lh = Math.max(lh, all[j].h); j++; }
      let x = n.jc === 'c' ? (inner - lw) / 2 : n.jc === 'e' ? inner - lw : 0;
      for (let q = i; q < j; q++) {
        const al = flow[q].self ?? n.al ?? 'c';
        all[q].x = x; all[q].y = y + (al === 's' ? 0 : al === 'e' ? lh - all[q].h : (lh - all[q].h) / 2);
        x += all[q].w + g;
      }
      cw = Math.max(cw, lw); y += lh + (j < all.length ? g : 0); i = j;
    }
    ch = y;
    // A row that fits its content places its lines against its widest line, not the room it was given.
    if (n.fit && n.w == null && n.pw == null) { const sh = n.jc === 'c' ? (inner - cw) / 2 : n.jc === 'e' ? inner - cw : 0; if (sh) for (const b of all) b.x -= sh; }
    if (!n.fit) cw = inner;
    boxes.push(...all);
  } else if (n.d === 'r') {
    // Fixed children at their own width, growing ones share what is left.
    const sizes = flow.map((k) => (k.grow ? null : lay(k, inner, m, rtl)));
    const used = sizes.reduce((a, s) => a + (s ? s.w : 0), 0) + g * Math.max(0, flow.length - 1);
    const gs = flow.reduce((a, k) => a + (k.grow ?? 0), 0);
    const left = Math.max(0, inner - used);
    flow.forEach((k, i) => { if (!sizes[i]) sizes[i] = lay({ ...k, w: k.w ?? (gs ? (left * (k.grow ?? 0)) / gs : 0) }, inner, m, rtl); });
    const all = sizes as Box[];
    ch = all.reduce((a, s) => Math.max(a, s.h), 0);
    const total = all.reduce((a, s) => a + s.w, 0) + g * Math.max(0, all.length - 1);
    let x = 0, step = g;
    const free = gs || (n.fit && n.w == null && n.pw == null) ? 0 : Math.max(0, inner - total); // (a row that fits its content has no room to spread)
    if (n.jc === 'c') x = free / 2; else if (n.jc === 'e') x = free; else if (n.jc === 'b' && all.length > 1) step = g + free / (all.length - 1);
    all.forEach((s, i) => {
      const k = flow[i];
      const al = k.self ?? n.al ?? 'c';
      let hh = s.h;
      if (al === 'x' && !k.h) { const r2 = lay({ ...k, h: ch, w: s.w }, inner, m, rtl); r2.h = ch; all[i] = r2; hh = ch; }
      const y = al === 's' || al === 'x' ? 0 : al === 'e' ? ch - hh : (ch - hh) / 2;
      all[i].x = x; all[i].y = y;
      x += all[i].w + step;
    });
    cw = n.fit ? total : inner;
    if (n.hs) hsMax = Math.max(0, total - inner);
    boxes.push(...all);
  } else {
    let y = 0;
    flow.forEach((k, i) => {
      const al = k.self ?? n.al ?? 'x';
      const fitKid = al !== 'x' || k.fit || !!n.fit; // (a box that fits its content stretches nothing)
      const s = lay(fitKid && k.t === 'b' ? { ...k, fit: true } : k, inner, m, rtl);
      if (!fitKid && k.t === 'b' && !k.w) s.w = inner;
      if (!fitKid && k.t === 'x' && !k.w) s.w = inner; // (text fills: its alignment places it)
      s.x = al === 'c' ? (inner - s.w) / 2 : al === 'e' ? inner - s.w : 0;
      s.y = y;
      y += s.h + (i < flow.length - 1 ? g : 0);
      cw = Math.max(cw, s.w);
      boxes.push(s);
    });
    ch = y;
    if (!n.fit) cw = inner;
    // A column that fits its content centres / ends its children against its own width, not the room it was given.
    else { const ref = n.w != null || n.pw != null ? inner : cw; flow.forEach((k, i) => { const al = k.self ?? n.al ?? 'x'; boxes[i].x = al === 'c' ? (ref - boxes[i].w) / 2 : al === 'e' ? ref - boxes[i].w : 0; }); }
  }
  const w = n.w ?? (n.fit ? cw + p[1] + p[3] : W);
  let h = Math.max(n.h ?? ch + p[0] + p[2], n.minH ?? 0);
  let vsMax = 0;
  if (n.vs && n.d !== 'r') { const full = ch + p[0] + p[2]; if (n.h == null) h = Math.max(Math.min(full, n.vs), n.minH ?? 0); vsMax = Math.max(0, full - h); }
  // Room a minimum height adds: a column places its children by `jc`, a row by its children's `al` (centred by default).
  const extra = h - (ch + p[0] + p[2]); // (a fixed height too: an icon in a round button sits in its middle)
  if (extra > 0.5) boxes.forEach((b, i) => {
    const c = n.d === 'r' ? (flow[i].self ?? n.al ?? 'c') : n.jc;
    b.y += c === 'c' ? extra / 2 : c === 'e' ? extra : c === 'b' && boxes.length > 1 ? (extra * i) / (boxes.length - 1) : 0;
  });
  // Column children: grown ones take what is left of a fixed height.
  for (const b of boxes) { b.x += p[3]; b.y += p[0]; }
  // Right to left: rows (and what sits in them) mirrored inside the box.
  if (rtl) for (const b of boxes) b.x = w - b.x - b.w;
  // Laid over the box (badges, glows): its insets [top, right, bottom, left], null = free.
  const over = (n.kids ?? []).filter((k) => k.abs).map((k) => {
    const a = k.abs!;
    const L = rtl ? a[1] : a[3], R = rtl ? a[3] : a[1];
    const kw = k.w ?? (L != null && R != null ? w - L - R : undefined);
    const s = lay(kw != null ? { ...k, w: kw } : { ...k, fit: true }, w, m, rtl);
    const kh = k.h ?? (a[0] != null && a[2] != null ? h - a[0] - a[2] : s.h);
    s.h = kh;
    s.x = L != null ? L : R != null ? w - R - s.w : (w - s.w) / 2;
    s.y = a[0] != null ? a[0] : a[2] != null ? h - a[2] - kh : (h - kh) / 2;
    return s;
  });
  // Children in tree order (flow and laid-over ones as they come).
  const out: Box[] = [];
  let fi = 0, oi = 0;
  for (const k of n.kids ?? []) out.push(k.abs ? over[oi++] : boxes[fi++]);
  return { x: 0, y: 0, w, h, kids: out, ...(hsMax ? { hsMax } : {}), ...(vsMax ? { vsMax } : {}) };
}
// Note on lay(): a child's own `kids` frames come from its own lay() call (kept in the returned Box).

// —— Text size: kit text follows the phone's own text size (Android fontScale, iPhone Dynamic Type) and Easy mode ——
/** The phone's text size as last told (1 = default), kept so the first screens of a start lay out with it. */
let phoneScale = (() => { try { return Number(localStorage.getItem('phoneTextScale')) || 1; } catch { return 1; } })();
const easyOn = () => { try { return localStorage.getItem('easyMode') === 'on' || document.documentElement.classList.contains('easy'); } catch { return false; } };
/** 1–1.3× in steps of .05: the phone's text size, at least 1.15× in Easy mode. */
const wantTS = () => Math.round(Math.min(1.3, Math.max(1, phoneScale, easyOn() ? 1.15 : 1)) * 20) / 20;
let TS = hasPlugin('NativeUi') ? wantTS() : 1;
/** The factor the phone applies to every kit text node it parses (NativeUi.TS / UiN.ts); JS measures (canvasMeasure,
 *  quickMeasure, the mock) use the same, so heights laid out here match the phone's. */
export const textScale = () => TS;
/** A text node's line height at the kit's text size, as the phones compute it. */
export const kitLineH = (n: N) => (n.lh != null ? n.lh * TS : Math.round((n.z ?? 15) * TS * 1.3));
/** After Easy mode changes (or the phone's text size was found different): screens sent from now on use the new size. */
export function refreshTextScale() {
  const t = wantTS();
  if (t === TS || !hasPlugin('NativeUi')) return;
  TS = t; void rawUi.appearance?.({ ts: TS }).catch(() => {});
}

// —— Mock (benches): the same tree drawn on a canvas, text measured by the canvas ——
const FONT = (n: N) => `${n.wt ?? 700} ${(n.z ?? 15) * TS}px ${n.f === 'q' ? 'UthmanicHafs' : n.f === 'a' ? 'AmiriQuran' : n.f === 's' ? 'system-ui, ArabicUI, sans-serif' : n.f === 'r' ? "'Noto Serif', Georgia, serif" : 'Nunito, ArabicUI, sans-serif'}`;
export function canvasMeasure(cx: CanvasRenderingContext2D): Measure {
  return (n, maxW) => {
    cx.font = FONT(n);
    const lines = wrap(cx, n.s ?? '', maxW, n.ln ?? 0);
    const lh = kitLineH(n);
    return { w: Math.min(maxW, Math.ceil(Math.max(0, ...lines.map((l) => cx.measureText(l).width)))), h: lines.length * lh };
  };
}
function wrap(cx: CanvasRenderingContext2D, s: string, maxW: number, ln: number): string[] {
  const words = s.split(/([ \t\n\u2002]+)/); // a no-break space joins, as the phones' line breakers keep it
  const out: string[] = [];
  let cur = '';
  for (const w of words) {
    const t = cur + w;
    if (cur && cx.measureText(t.trimEnd()).width > maxW + 0.5) { out.push(cur.trimEnd()); cur = w.trimStart(); } else cur = t;
  }
  if (cur.trim() || !out.length) out.push(cur.trimEnd());
  if (ln && out.length > ln) { out.length = ln; out[ln - 1] += '…'; }
  return out;
}
const rr = (n: N) => (typeof n.r === 'number' ? [n.r, n.r, n.r, n.r] : n.r ?? [0, 0, 0, 0]);
const cssCol = (c: string) => `rgba(${parseInt(c.slice(3, 5), 16)},${parseInt(c.slice(5, 7), 16)},${parseInt(c.slice(7, 9), 16)},${parseInt(c.slice(1, 3), 16) / 255})`;
function path(cx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number[]) {
  if (r[0] < 0) { cx.beginPath(); cx.ellipse(x + w / 2, y + h / 2, Math.max(0, w / 2), Math.max(0, h / 2), 0, 0, Math.PI * 2); return; }
  cx.beginPath(); cx.roundRect(x, y, w, h, r.map((v) => Math.max(0, Math.min(v, w / 2, h / 2))));
}
/** Benches: a living picture at rest (its parts where they stand before any loop moves them). */
function mockLiving(cx: CanvasRenderingContext2D, n: N, b: Box, x: number, y: number, imgs: Map<string, CanvasImageSource>) {
  try {
    const parts = (JSON.parse(n.lv!) as { parts: { i: number; b: number[]; op?: number; p?: number; rd?: number[] }[] }).parts, s = b.w / 200;
    const depth: number[] = [], al: number[] = [];
    let open = 0;
    parts.forEach((q, k) => {
      const d = q.p != null && q.p >= 0 ? depth[q.p] + 1 : 0;
      while (open > d) { cx.restore(); open--; }
      depth[k] = d; al[k] = (q.op ?? 1) * (q.p != null && q.p >= 0 ? al[q.p] : 1);
      const im = q.i >= 0 ? imgs.get(n.lvi![q.i]) : undefined;
      if (im) { cx.save(); cx.globalAlpha *= al[k]; cx.drawImage(im, x + q.b[0] * s, y + q.b[1] * s, q.b[2] * s, q.b[3] * s); cx.restore(); }
      if (parts.some((c) => c.p === k)) { cx.save(); open++; if (q.rd) { cx.beginPath(); cx.arc(x + q.rd[0] * s, y + q.rd[1] * s, q.rd[2] * s, 0, 7); cx.clip(); } }
    });
    while (open > 0) { cx.restore(); open--; }
  } catch { /* a bad picture: skipped */ }
}
/** The kit's own motion, the spec both phones follow line for line (NativeUi.java `kitAnim`, NativeUiPlugin.swift):
 *  a damped spring from `s0` to 1 at p (0–1 of its run), `k` how fast it settles, `w` half-turns of the wobble. */
export const springAt = (p: number, s0: number, k: number, w: number) => 1 + (s0 - 1) * Math.exp(-k * p) * Math.cos(w * Math.PI * p);
/** Seconds each once-per-key motion runs. */
export const ANIM_S: Record<string, number> = { in: 0.55, out: 0.28, tip: 0.34, tipu: 0.34, pop: 0.25, drop: 0.26, shake: 0.35, ring: 0.7, wash: 1.1, slide: 0.42, fade: 0.3, up_in: 0.25, up_out: 0.25, dn_in: 0.25, dn_out: 0.25 };
/** The ring's sweep at p: ease out (cubic). */
export const sweepAt = (p: number) => 1 - Math.pow(1 - Math.min(1, Math.max(0, p)), 3);
/** Benches: the time the stand-in draws at (seconds; null = still pictures, every motion at its end). */
export const mockClock: { t: number | null } = { t: null };
const mockPops = new Map<string, number>();
const mockFirst = (k: string, t: number) => { let v = mockPops.get(k); if (v == null) { v = t; mockPops.set(k, v); } return v; };
/** Benches: forget which keys were seen, so every once-per-key motion plays again from the clock's next time. */
export function mockReplay() { mockPops.clear(); }
/** A node's motion at the stand-in's clock: moves the canvas, returns the alpha to draw it at. */
function mockAnim(cx: CanvasRenderingContext2D, n: N, b: Box, x: number, y: number): number {
  const T = mockClock.t, a = n.anim!;
  if (T == null) return a === 'out' || a === 'wash' || a.endsWith('_out') ? 0 : 1;
  const cxm = x + b.w / 2, cym = y + b.h / 2;
  const sc = (s: number, ox = cxm, oy = cym) => { cx.translate(ox, oy); cx.scale(s, s); cx.translate(-ox, -oy); };
  if (a === 'bob') { cx.translate(0, -2.5 + 2.5 * Math.cos((T * Math.PI * 2) / 1.8)); return 1; }
  if (a === 'pulse') { sc(1 + 0.04 * Math.sin((T * Math.PI * 2) / 2.2)); return 1; }
  if (a === 'wiggle') {
    const q = (T % 2.6) / 0.7;
    if (q < 1) { const ox = cxm, oy = y + b.h; cx.translate(ox, oy); cx.rotate((9 * Math.sin(4 * Math.PI * q) * (1 - q) * Math.PI) / 180); const s = 1 + 0.05 * Math.sin(Math.PI * q); cx.scale(s, s); cx.translate(-ox, -oy); }
    return 1;
  }
  if (!n.k || !ANIM_S[a]) return 1;
  const p = (T - mockFirst(n.k, T) - (n.ad ?? 0)) / ANIM_S[a];
  if (a === 'out') { if (p <= 0) return 1; if (p >= 1) return 0; sc(1 + 0.18 * p); return 1 - p; }
  if (a === 'fade' || a.startsWith('up_') || a.startsWith('dn_')) {
    // a pinned card changing: "fade" comes in; "up_in" / "dn_in" rise / drop into place, "up_out" / "dn_out" leave (14 px)
    const out = a.endsWith('_out');
    if (p <= 0) return out ? 1 : 0;
    if (p >= 1) return out ? 0 : 1;
    const e = out ? p * p : 1 - Math.pow(1 - p, 3);
    if (a === 'fade') return e;
    const dd = a.startsWith('up_') ? -1 : 1;
    cx.translate(0, out ? dd * 14 * e : -dd * 14 * (1 - e));
    return out ? 1 - e : e;
  }
  if (a === 'wash' || a === 'slide') {
    // "wash": grows down from its top edge over .6 s, fades over .5 s, then stays away; "slide": down into place, fading in
    const tt = p * ANIM_S[a];
    if (tt <= 0) return 0;
    if (a === 'slide') { if (tt >= 0.42) return 1; const e = 1 - Math.pow(1 - tt / 0.42, 3); cx.translate(0, -Math.min(b.h * 0.6, 48) * (1 - e)); return Math.min(1, tt / 0.42 / 0.4); }
    if (tt >= 1.1) return 0;
    if (tt < 0.6) { const e = 1 - Math.pow(1 - tt / 0.6, 3); cx.translate(x, y); cx.scale(1, Math.max(0.001, e)); cx.translate(-x, -y); return 1; }
    return 1 - (tt - 0.6) / 0.5;
  }
  if (p >= 1) return 1;
  if (a === 'in') { if (p <= 0) return 0; sc(springAt(p, 0.5, 5, 3)); return Math.min(1, p / 0.2); }
  if (a === 'tip' || a === 'tipu') { if (p <= 0) return 0; sc(springAt(p, 0.7, 5, 2.5), cxm, a === 'tip' ? y : y + b.h); return Math.min(1, p / 0.25); }
  if (p <= 0) return 1;
  if (a === 'pop') sc(1 + Math.min(0.08, 8 / Math.max(1, b.w, b.h)) * Math.sin(Math.PI * p));
  else if (a === 'drop') { const e = 1 - Math.pow(1 - p, 3); cx.translate(0, -12 * (1 - e)); return e; }
  else if (a === 'shake') cx.translate(8 * (1 - p) * Math.sin(p * Math.PI * 4), 0);
  return 1;
}
/** A ring's share at the stand-in's clock (its sweep from `ring[4]`, once per key, after `ad`). */
function mockRing(n: N): number {
  const [to, , , , from] = n.ring!, T = mockClock.t;
  if (from == null || !n.k || T == null) return to;
  const p = (T - mockFirst(`ring:${n.k}`, T) - (n.ad ?? 0)) / ANIM_S.ring;
  return from + (to - from) * sweepAt(p);
}
export function mockDraw(cx: CanvasRenderingContext2D, n: N, b: Box, x: number, y: number, imgs: Map<string, CanvasImageSource>, rtl: boolean) {
  if (n.rtl != null) rtl = n.rtl;
  x += b.x + (rtl ? -(n.dx ?? 0) : (n.dx ?? 0)); y += b.y;
  cx.save();
  if (n.op != null) cx.globalAlpha *= n.op;
  if (n.anim) { cx.globalAlpha *= mockAnim(cx, n, b, x, y); if (cx.globalAlpha < 0.01) { cx.restore(); return; } }
  if (n.t === 'b') {
    const r = rr(n);
    if (n.sh) { cx.save(); cx.shadowColor = cssCol(n.sh[2]); cx.shadowBlur = n.sh[1]; cx.shadowOffsetY = n.sh[0]; cx.shadowOffsetX = 10000; path(cx, x - 10000, y, b.w, b.h, r); cx.fillStyle = '#000'; cx.fill(); cx.restore(); } // (only the shadow)
    if (n.edge) { cx.save(); path(cx, x, y, b.w, b.h, r); cx.rect(x - 99, y - 99, b.w + 198, b.h + 198); cx.clip('evenodd'); path(cx, x, y + n.edge[0], b.w, b.h, r); cx.fillStyle = cssCol(n.edge[1]); cx.fill(); cx.restore(); } // only below the box, like a CSS shadow (a see-through fill never shows it)
    if (n.bg || n.g) {
      path(cx, x, y, b.w, b.h, r);
      if (n.g) {
        const a = (n.g.a * Math.PI) / 180, vx = Math.sin(a), vy = -Math.cos(a), L = Math.abs(b.w * vx) + Math.abs(b.h * vy);
        const gr = cx.createLinearGradient(x + b.w / 2 - (vx * L) / 2, y + b.h / 2 - (vy * L) / 2, x + b.w / 2 + (vx * L) / 2, y + b.h / 2 + (vy * L) / 2);
        for (const [o, c] of n.g.s) gr.addColorStop(o, cssCol(c));
        cx.fillStyle = gr;
      } else cx.fillStyle = cssCol(n.bg!);
      cx.fill();
    }
    if (n.ring) {
      const [, sw, tc, ac] = n.ring, f = mockRing(n), rx = (b.w - sw) / 2, ry = (b.h - sw) / 2, s0 = -Math.PI / 2;
      cx.lineWidth = sw; cx.lineCap = 'round';
      cx.beginPath(); cx.ellipse(x + b.w / 2, y + b.h / 2, rx, ry, 0, 0, Math.PI * 2); cx.strokeStyle = cssCol(tc); cx.stroke();
      if (f > 0.001) { cx.beginPath(); cx.ellipse(x + b.w / 2, y + b.h / 2, rx, ry, 0, s0, s0 + (rtl ? -1 : 1) * Math.PI * 2 * Math.min(1, f), rtl); cx.strokeStyle = cssCol(ac); cx.stroke(); }
    }
    if (n.bd) { path(cx, x + n.bd[0] / 2, y + n.bd[0] / 2, b.w - n.bd[0], b.h - n.bd[0], r); cx.strokeStyle = cssCol(n.bd[1]); cx.lineWidth = n.bd[0]; cx.stroke(); }
    if (n.clip) { path(cx, x, y, b.w, b.h, r); cx.clip(); }
    if (n.hs) { cx.beginPath(); cx.rect(x, y - 8, b.w, b.h + 16); cx.clip(); }
    if (n.vs) { cx.beginPath(); cx.rect(x, y, b.w, b.h); cx.clip(); } // (the mock shows its top)
    if (n.lv) mockLiving(cx, n, b, x, y, imgs);
    (n.kids ?? []).forEach((k, i) => mockDraw(cx, k, b.kids![i], x, y, imgs, rtl));
    if (n.tr) for (const st of mockInk.get(n.tr) ?? []) {
      cx.beginPath(); cx.lineCap = 'round'; cx.lineJoin = 'round'; cx.lineWidth = n.z ?? 15; cx.strokeStyle = cssCol(n.c ?? '#ff000000');
      for (let i = 0; i + 1 < st.length; i += 2) cx[i ? 'lineTo' : 'moveTo'](x + st[i] * b.w, y + st[i + 1] * b.h);
      if (st.length === 2) cx.lineTo(x + st[0] * b.w + 0.01, y + st[1] * b.h);
      cx.stroke();
    }
  } else if (n.t === 'x') {
    cx.font = FONT(n);
    cx.fillStyle = cssCol(n.c ?? '#ff000000');
    const lines = wrap(cx, n.s ?? '', b.w, n.ln ?? 0);
    const lh = kitLineH(n);
    const ar = /[؀-ۿ]/.test(n.s ?? '');
    cx.direction = rtl || ar ? 'rtl' : 'ltr';
    lines.forEach((l, i) => {
      const lw = cx.measureText(l).width;
      const ta = n.ta ?? 's';
      const start = rtl ? b.w - lw : 0, end = rtl ? 0 : b.w - lw;
      const lx = ta === 'c' ? (b.w - lw) / 2 : ta === 'e' ? end : start;
      cx.textAlign = 'left';
      // As the phones do: Arabic text keeps a right-to-left base even when a line starts with a Latin word ("Monaya …");
      // otherwise the first letter with a direction decides, the screen's own where there is none.
      cx.direction = ar || (/[A-Za-z\u00C0-\u024F\u0370-\u052F\u0590-\u08FF\uFB1D-\uFDFF\uFE70-\uFEFC]/.exec(l)?.[0] ?? (rtl ? '\u0627' : 'a')) >= '\u0590' ? 'rtl' : 'ltr';
      cx.textBaseline = 'middle';
      if (n.sh) { // a text halo, as the phones draw it: twice with a soft shadow, then the text
        cx.save(); cx.shadowColor = cssCol(n.sh[2]); cx.shadowBlur = n.sh[1]; cx.shadowOffsetY = n.sh[0];
        cx.fillText(l, x + lx, y + i * lh + lh / 2); cx.fillText(l, x + lx, y + i * lh + lh / 2); cx.restore();
      }
      cx.fillText(l, x + lx, y + i * lh + lh / 2);
    });
  } else if (n.t === 'i') {
    const im = imgs.get(n.img!);
    if (im) cx.drawImage(im, x, y, b.w, b.h);
  }
  cx.restore();
}

/** A surface: a tree shown by the phone over the page, at a place of the window (CSS px; `h` 0: down to the bottom).
 *  `scroll`: its body scrolls (a whole screen), with `top` pinned above and `dock` fixed `dockB` px from the bottom;
 *  else it is a bar or a card that stays where it is put (moved with `move`). Several at once, by `sid`. */
export interface Surface {
  sid: string; x: number; y: number; w: number; h: number; z?: number;
  scroll?: boolean; bg?: string; grad?: SkyGrad;
  top?: N; body: N; dock?: N; dockB?: number;
  /** opacity on a first show (0: it fades in with a move) */
  op?: number;
  /** where the body starts scrolled (CSS px) on a first show */
  at?: number;
  /** a scrolling surface over the document (the stage's characters follow its scroll); false for one inside a dialog */
  doc?: boolean;
}
/** A top-to-bottom gradient behind a scrolling body, from y0 to y1 (CSS px of the body), or a box's own fill
 *  (`deg` as in CSS, stops over the box). */
export interface SkyGrad { y0: number; y1: number; stops: [number, string][] }
type Laid = { laid: Record<string, [number, number, number, number]>; h: number };
interface Plugin {
  font(o: { name: string; data: string }): Promise<void>;
  art(o: { key: string; png: string; w: number; h: number }): Promise<void>;
  /** Pictures let go of (memory only; an app from before it has none). */
  drop?(o: { keys: string[] }): Promise<void>;
  /** `ts`: the kit's text scale (textScale()); answers with the phone's own text size (`fontScale`, 1 = default). */
  appearance?(o: { mode?: string; hash?: string; ts?: number }): Promise<{ mode: string; fontScale?: number; ts?: number; /** Android: the scheme the app is in (or about to be in) */ night?: boolean }>;
  /** A shared-element move: node `from.id` of one surface springs to node `to.id` of another (path coin → lesson →
   *  reward). Call it right before showing / updating the surface holding `to`. An app from before it has none. */
  hero?(o: { from: { sid: string; id: string }; to: { sid: string; id: string }; ms?: number }): Promise<void>;
  /** The pictures the phone kept from earlier runs (same build, language and pixel ratio: `tag`), loaded back; their keys. */
  kept?(o: { tag: string }): Promise<{ keys: string[] }>;
  /** A screen put away with `hide` back as the phone still holds it (nothing sent again); refused when it holds none. */
  show(o: { sid: string; keep: true }): Promise<Laid>;
  show(o: Surface & { dpr: number; rtl: boolean }): Promise<Laid>;
  /** The same surface with a new tree: its scroll place and what is pressed are kept. */
  /** The same surface with a new tree: its scroll place and what is pressed are kept; `slide` 1 / -1: the new body comes
   *  in from the end / start side while the old one leaves (a lesson's next card). */
  update(o: Surface & { slide?: 1 | -1; depth?: boolean }): Promise<Laid>;
  /** Slides / fades it (CSS px, ms; spring-like ease). */
  /** `sy`: the scrolling body glides to that place (CSS px, decelerating over `ms`); a finger on it stops the glide. */
  move(o: { sid: string; x?: number; y?: number; op?: number; ms?: number; ease?: 'css'; sy?: number }): Promise<void>;
  /** Hidden and passes touches through (the page shows itself), kept for `show` again; says where it was scrolled. */
  hide(o: { sid: string }): Promise<{ y: number }>;
  gone(o: { sid: string }): Promise<void>;
  /** A real text field over a box of a surface (CSS px of its body, as `laid` tells them); it scrolls with it. */
  /** A picture from the gallery, shrunk to `max` px as JPEG (base64); `{}` when cancelled. */
  pickImage(o?: { max?: number }): Promise<{ b64?: string; w?: number; h?: number }>;
  field(o: FieldSpec & { sid: string; fid: string; x: number; y: number; w: number; h: number }): Promise<void>;
  fieldGone(o: { sid: string; fid: string }): Promise<void>;
  addListener(ev: 'tap' | 'hold' | 'scroll', f: (e: { sid: string; a: string; tap: string; y: number }) => void): Promise<{ remove: () => void }>;
  /** Each edit of a field, and Enter (`submit`). */
  addListener(ev: 'field', f: (e: { sid: string; fid: string; value: string; submit: boolean }) => void): Promise<{ remove: () => void }>;
  /** A stroke written on a pad (`tr`). */
  addListener(ev: 'trace', f: (e: { sid: string; tr: string; pts: number[] }) => void): Promise<{ remove: () => void }>;
  /** The phone wants memory back (Android onTrimMemory level: 10 running low, 15 critical, 20 left, 40+ in the background). */
  addListener(ev: 'trim', f: (e: { level: number }) => void): Promise<{ remove: () => void }>;
  /** Android: the app's night mode changed while it runs (Settings → Appearance, or the phone's own with "system"). */
  addListener(ev: 'night', f: (e: { night: boolean }) => void): Promise<{ remove: () => void }>;
}
/** A text field: its text, the grey hint, digits only (`num`), the Enter key's look, focus (keyboard up), size, colours. */
export interface FieldSpec { value?: string; hint?: string; num?: boolean; /** several lines (a message box) */ lines?: number; email?: boolean; enter?: 'search' | 'go' | 'done'; focus?: boolean; z?: number; c?: string; hc?: string; rtl?: boolean }
const rawUi = registerPlugin<Plugin>('NativeUi');
if (hasPlugin('NativeUi')) {
  // Sent before any screen (calls reach the phone in order); the answer says the phone's current text size.
  void rawUi.appearance?.({ ts: TS }).then((r) => {
    // The web view keeps the scheme it was made with: a page loaded again after an in-place switch is told the app's.
    if (typeof r?.night === 'boolean') forceScheme(r.night);
    const fs = Number(r?.fontScale);
    if (!(fs > 0) || Math.abs(fs - phoneScale) < 0.01) return;
    phoneScale = fs;
    try { localStorage.setItem('phoneTextScale', String(fs)); } catch { /* storage blocked */ }
    // The iPhone's web view does not follow Dynamic Type (Android's does): large text there turns on Easy mode
    // until the user picks it themselves (main.ts reads the same at start).
    if (fs >= 1.15 && isIOS() && localStorage.getItem('easyMode') == null) document.documentElement.classList.add('easy');
    refreshTextScale();
  }).catch(() => {});
  void rawUi.addListener?.('night', (e) => forceScheme(!!e.night)).catch(() => {});
}
const centred = <T extends { top?: N; body?: N; dock?: N; bg?: string; grad?: { stops: [number, string][] } }>(o: T): T => {
  centreIcons(o.top); centreIcons(o.body); centreIcons(o.dock);
  if (o.bg != null) o.bg = okColour(o.bg);
  if (o.grad) o.grad = { ...o.grad, stops: o.grad.stops.map(([f, c]) => [f, okColour(c)] as [number, string]) };
  return o;
};
/** The emulator sweep (src/appCheck.ts, debug builds with localStorage appCheck = 1 only): the tree each surface last
 *  sent, whether it is on screen, and every tap listener, so a check can find a button by its words and tap it the way
 *  the phone's own tap event does. Nothing is kept otherwise. */
export const kitSeen = { on: (() => { try { return localStorage.getItem('appCheck') === '1'; } catch { return false; } })(),
  trees: new Map<string, { o: Record<string, unknown>; at: number; off: boolean }>(), taps: new Set<(e: { sid: string; a: string; tap: string; y: number }) => void>() };
function seen(o: { sid: string; x?: number; y?: number }, how: 'show' | 'update' | 'move' | 'hide') {
  const was = kitSeen.trees.get(o.sid);
  if (how === 'hide') { if (was) was.off = true; return; }
  if ((o as { keep?: boolean }).keep) { if (was) { was.off = false; was.at = performance.now(); } return; } // back as it was
  // out of sight: past the bottom, or (a bar put away above the top) wholly above it
  const hh = Number((o as { h?: number }).h ?? was?.o.h ?? 0);
  const far = (o.x != null && Math.abs(o.x) >= innerWidth * 1.5) || (o.y != null && (o.y >= innerHeight || (o.y < 0 && o.y + hh <= 0)));
  if (how === 'move') { if (was && (o.x != null || o.y != null)) { was.off = far; was.at = performance.now(); } return; }
  kitSeen.trees.set(o.sid, { o: how === 'update' && was ? { ...was.o, ...o } : { ...o }, at: performance.now(), off: far });
}
/** The phone's kit; every tree it is sent goes through `centreIcons` first. */
export const Ui: Plugin = new Proxy(rawUi, {
  get(t, k) {
    if (k === 'show') return (o: Parameters<Plugin['show']>[0]) => { if (kitSeen.on) seen(o, 'show'); return t.show(centred(o)); };
    if (k === 'update') return (o: Parameters<Plugin['update']>[0]) => { if (kitSeen.on) seen(o, 'update'); return t.update(centred(o)); };
    if (kitSeen.on && (k === 'move' || k === 'hide')) return (o: { sid: string }) => { seen(o, k); return (t as unknown as Record<string, (o: unknown) => unknown>)[k](o); };
    if (kitSeen.on && k === 'addListener') return (ev: string, f: (e: never) => void) => {
      const p = (t.addListener as (ev: string, f: unknown) => Promise<{ remove: () => void }>)(ev, f);
      if (ev !== 'tap') return p;
      kitSeen.taps.add(f as never);
      return p.then((h) => ({ remove: () => { kitSeen.taps.delete(f as never); return h.remove(); } }));
    };
    return (t as unknown as Record<string | symbol, unknown>)[k];
  },
});
export const uiOn = () => hasPlugin('NativeUi') && !(globalThis as { __noNativeUi?: boolean }).__noNativeUi;
/** Calls `f` when the phone asks for memory back (Sentry AYAH-STUDIO-P), with Android's trim level. */
export function onMemoryTrim(f: (level: number) => void) {
  if (hasPlugin('NativeUi')) void rawUi.addListener('trim', (e) => f(Number(e?.level) || 0)).catch(() => {});
}

/** #rrggbb / rgb() / rgba() → #aarrggbb (transparent for none). */
export function hex(c: string | null | undefined): string {
  if (!c) return '#00000000';
  if (/^#[0-9a-f]{8}$/i.test(c)) return c;
  if (/^#[0-9a-f]{6}$/i.test(c)) return `#ff${c.slice(1)}`;
  if (/^#[0-9a-f]{3}$/i.test(c)) return `#ff${c.slice(1).replace(/./g, (x) => x + x)}`;
  const hx = (n: number) => Math.max(0, Math.min(255, Math.round(n))).toString(16).padStart(2, '0');
  // color-mix() as Chrome computes it: color(srgb r g b / a), 0–1
  const cm = /color\(srgb\s+([^)]+)\)/.exec(c);
  if (cm) {
    const q = cm[1].split(/[\s/]+/).filter(Boolean).map(Number);
    return `#${hx((q.length > 3 ? q[3] : 1) * 255)}${hx(q[0] * 255)}${hx(q[1] * 255)}${hx(q[2] * 255)}`;
  }
  const m = /rgba?\(([^)]+)\)/.exec(c);
  if (!m) return '#00000000';
  const p = m[1].split(/[\s,/]+/).filter(Boolean).map(Number);
  const a = p.length > 3 ? Math.round(Math.min(1, p[3]) * 255) : 255;
  return `#${hx(a)}${hx(p[0])}${hx(p[1])}${hx(p[2])}`;
}
/** The colours of a laid-out element: its fill, text, and the chunky edge of a `0 Npx 0 colour` shadow. */
export function lookOf(el: Element) {
  const cs = getComputedStyle(el);
  const sh = /(rgba?\([^)]+\)|#[0-9a-f]+)\s+0(?:px)?\s+(\d+(?:\.\d+)?)px\s+0(?:px)?(?!\s*\d)/i.exec(cs.boxShadow) ?? /0(?:px)?\s+(\d+(?:\.\d+)?)px\s+0(?:px)?\s+(rgba?\([^)]+\)|#[0-9a-f]+)/i.exec(cs.boxShadow);
  let edge: string | undefined, ed: number | undefined;
  if (sh) { const isC = /^(rgba?|#)/.test(sh[1]); edge = hex(isC ? sh[1] : sh[2]); ed = parseFloat(isC ? sh[2] : sh[1]); }
  return { bg: hex(cs.backgroundColor), c: hex(cs.color), edge, ed, line: parseFloat(cs.borderTopWidth) ? hex(cs.borderTopColor) : undefined, lw: parseFloat(cs.borderTopWidth) || undefined, r: parseFloat(cs.borderTopLeftRadius) || 0 };
}

// --- art: pictures sent once, by key ---
const sent = new Set<string>();
// Pictures are kept by the phone across app starts (Marwan 2026-12-07: "like Duolingo, everything from the phone's
// memory"): the keys it still holds count as sent, so a screen after a fresh start is laid out at once, not drawn again.
let keptP: Promise<void> | null = null;
export function loadKept(): Promise<void> {
  if (keptP) return keptP;
  const k = (ui() as Plugin).kept;
  if (!k) return (keptP = Promise.resolve());
  const tag = `${typeof __BUILD__ === 'string' ? __BUILD__ : ''}|${document.documentElement.lang}|${dpr()}|${document.documentElement.dataset.theme ?? ''}|${matchMedia('(prefers-color-scheme: dark)').matches ? 'd' : 'l'}`;
  keptP = Promise.race([
    k.call(ui(), { tag }).then((r) => { for (const key of r?.keys ?? []) sent.add(key); }).catch(() => {}),
    new Promise<void>((r) => setTimeout(r, 1500)),
  ]);
  return keptP;
}
let fontP: Promise<void> | null = null;
const fontWait = new Map<string, { p: Promise<void>; ok: () => void }>();
const fontOf = (name: string) => {
  let w = fontWait.get(name);
  if (!w) { let ok = () => {}; const p = new Promise<void>((r) => { ok = r; }); w = { p, ok }; fontWait.set(name, w); }
  return w;
};
/** Only the named fonts of uiFont() (they go over first: a bar needs Nunito, not the Quran faces), or uiFont()'s failure. */
export function uiFontFor(names: string[]): Promise<void> {
  const all = uiFont();
  return Promise.race([Promise.all(names.map((n) => fontOf(n).p)).then(() => {}), all]);
}
/** The app's fonts on the phone, unpacked once: Nunito (its weights by variation), Baloo Bhaijaan 2 for Arabic
 *  interface text, KFGQPC Uthmanic Hafs for Quran text (`f: 'q'`), Amiri Quran for dhikr (`f: 'a'`, the web's .tb-ar). Other scripts fall back to the phone's own. */
export function uiFont(): Promise<void> {
  return fontP ??= (async () => {
    // The page's own Arabic interface face too: line heights the screens read from CSS ('normal' = the font's) are
    // only right once it is in, so what was measured before is measured again (tokens.ts)
    if (dir() === 'rtl') await Promise.all(['400 16px ArabicUI', '700 16px ArabicUI'].map((f) => document.fonts.load(f, 'ب'))).then(() => resetTokens()).catch(() => {});
    for (const [name, url] of [['Nunito', 'fonts/Nunito-latin.woff2'], ['ArabicUI', 'fonts/BalooBhaijaan2-Arabic-500.woff2'],
      ['ArabicUI-b', 'fonts/BalooBhaijaan2-Arabic-700.woff2'], ['UthmanicHafs', 'fonts/UthmanicHafs.woff2'], ['AmiriQuran', 'fonts/AmiriQuran.woff2']]) {
      const ttf = await woff2ToTtf(await (await fetch(url)).arrayBuffer());
      await Ui.font({ name, data: b64(new Uint8Array(ttf)) });
      fontOf(name).ok();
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
  await loadKept();
  if (sent.has(key)) return key;
  const sc = dpr(), cw = Math.max(1, Math.round(w * sc)), ch = Math.max(1, Math.round(h * sc));
  const c = document.createElement('canvas');
  c.width = cw; c.height = ch;
  const g = c.getContext('2d', { willReadFrequently: true })!;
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
  const pb = (globalThis as { __csProbe?: { art: unknown[] } }).__csProbe, a0 = performance.now();
  try { await img.decode(); } catch { return ''; }
  const a1 = performance.now();
  g.drawImage(img, 0, 0, cw, ch);
  const png = c.toDataURL('image/png').split(',')[1];
  const a2 = performance.now();
  await ui().art({ key, png, w, h });
  pb?.art.push([key.slice(0, 40), Math.round(a0), Math.round(a1 - a0), Math.round(a2 - a1), Math.round(performance.now() - a2), png.length]);
  sent.add(key);
  return key;
}
/** The phone, or a bench's stand-in for it (bench/nui-mock.ts). */
const ui = () => (globalThis as { __nui?: Plugin }).__nui ?? Ui;
/** Art for a piece that is itself a picture of laid-out art (the calligraphed name in its arch): its own picture. */
export async function artOf(key: string, el: HTMLElement): Promise<string> {
  await loadKept();
  if (sent.has(key)) return key;
  const { picture } = await import('./domPicture');
  const w = el.offsetWidth, h = el.offsetHeight;
  if (!w || !h) return '';
  const png = await picture(el, w, h, dpr(), { type: 'image/png' });
  await ui().art({ key, png: png.split(',')[1], w, h });
  sent.add(key);
  return key;
}
/** Art from a picture already made (a canvas's pixels): sent once under its key. */
export async function sendArt(key: string, png: string, w: number, h: number): Promise<string> {
  await loadKept();
  if (sent.has(key)) return key;
  await ui().art({ key, png, w, h });
  sent.add(key);
  return key;
}
export const forgetArt = () => sent.clear();
/** Pictures no longer wanted let go of on the phone (they are drawn again if asked for later). */
export function dropArt(keys: string[]) {
  const p = ui() as Plugin;
  if (!keys.length || !p.drop) return;
  for (const k of keys) sent.delete(k);
  void p.drop({ keys }).catch(() => {});
}
/** Art already on the phone under this key. */
export const hasArt = (key: string) => sent.has(key);
/** A picture already made as PNG (base64) sent as art under `key` (the living pictures' parts). */
export async function pngArt(key: string, png: string, w: number, h: number): Promise<string> {
  await loadKept();
  if (sent.has(key)) return key;
  await ui().art({ key, png, w, h });
  sent.add(key);
  return key;
}

/** The phone's safe-area insets (status bar, home indicator) in CSS px: shared by every native screen. */
let safeAt: { t: number; b: number } | null = null;
if (typeof window !== 'undefined') addEventListener('resize', () => { safeAt = null; });
export function safe(): { t: number; b: number } {
  if (safeAt) return safeAt;
  const p = document.createElement('div');
  p.style.cssText = 'position:fixed;visibility:hidden;padding-top:env(safe-area-inset-top);padding-bottom:env(safe-area-inset-bottom)';
  document.body.append(p);
  const cs = getComputedStyle(p);
  const got = { t: parseFloat(cs.paddingTop) || 0, b: parseFloat(cs.paddingBottom) || 0 };
  p.remove();
  // The iPhone's web view reports its insets only once it is laid out: a 0 read at start stayed for good and every
  // native top bar sat under the status bar / Dynamic Island (Marwan 2026-12-04). Only a real inset is kept.
  if (got.t || got.b) safeAt = got;
  return got;
}

/**
 * Real text fields over boxes of a surface: each box is a node with that `id` (drawn as the field's background), and
 * after a show / update its place (`laid`) puts the phone's own field there, padded inside. Fields no longer given are
 * removed. Edits come back through `Ui.addListener('field', …)`.
 */
const fieldsOf = new Map<string, Set<string>>();
export function placeFields(sid: string, laid: Record<string, [number, number, number, number]>, specs: (FieldSpec & { id: string; pad?: number })[]) {
  const ui = ((globalThis as { __nui?: typeof Ui }).__nui ?? Ui) as typeof Ui;
  const had = fieldsOf.get(sid) ?? new Set<string>(), now = new Set<string>();
  for (const f of specs) {
    const at = laid[f.id];
    if (!at) continue;
    const pad = f.pad ?? 12;
    now.add(f.id);
    void Promise.resolve().then(() => ui.field({ ...f, sid, fid: f.id, x: at[0] + pad, y: at[1], w: Math.max(10, at[2] - 2 * pad), h: at[3] })).catch(() => {});
  }
  for (const id of had) if (!now.has(id)) void Promise.resolve().then(() => ui.fieldGone({ sid, fid: id })).catch(() => {});
  fieldsOf.set(sid, now);
}
