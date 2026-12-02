// Whole screens scrolled by the phone (going native, owner 2026-12-02: "everything should be native man except the
// things we agreed on"; phase 4). A tab screen at rest is handed to the phone as pictures of its own blocks (each card
// drawn exactly as the page draws it, every language and font: domPicture.ts) stacked in a native scroll view
// (Android ScreenPlugin.java, iPhone ScreenPlugin.swift) with the sticky top bar pinned above it, so scrolling, flings
// and the edge stretch run on the phone's own clock and nothing on the screen can lag behind its scrolling. Taps come
// back as the element tapped and are clicked on the page itself, so every handler, sheet and moment stays the page's.
// Text that ticks (a countdown) is its own small picture, drawn again alone. The page shows itself again (at the same
// scroll place) whenever it has something to do that a picture cannot: a tap answered, an animation running, a
// dialog or a moment over it, a change of screen; once it is quiet again the blocks that changed are drawn again and
// the phone takes over. Anything that fails: the page simply stays, as on the website.
import { registerPlugin } from '@capacitor/core';
import { hasPlugin } from '../native';
import { feature } from '../features';
import { argb, dpr } from './stage';
import { sheet, cutOut } from './domPicture';

/** A picture placed on the screen (content px; `pin`: in the bar pinned at the top, `live`: over the blocks). */
interface Part { id: number; x: number; y: number; w: number; h: number; img?: string; pin?: boolean; live?: boolean; z?: number; st?: number[]; hx?: number[]; fix?: boolean }
/** `hold`: it answers a long press too (`data-nhold`; the page hears `nscr-hold` on it). */
interface Tap { i: number; x: number; y: number; w: number; h: number; r: number; pin: boolean; hold?: boolean; fix?: boolean }
/** The panes beside this one (`s` -1 on the left, 1 on the right; `img` null: none there) and where they stand. */
interface Side { s: -1 | 1; img?: string | null }
interface PagerOut { on: boolean; top: number; bar: number }
interface ScreenPlugin {
  show(o: { bg: string; grad?: Grad; w: number; h: number; y: number; top: number; dpr: number; rtl: boolean; parts: Part[]; taps: Tap[]; pager?: PagerOut; sides?: Side[] }): Promise<void>;
  update(o: { h?: number; top?: number; parts: Part[]; gone: number[]; taps?: Tap[]; pager?: PagerOut; sides?: Side[] }): Promise<void>;
  /** Stops taking touches and says where it is scrolled; its pictures stay until `gone`. */
  release(o: Record<string, never>): Promise<{ y: number; hx?: Record<string, number> }>;
  /** Takes its view away; its pictures are kept for the next `show` of the same screen unless `forget`. */
  gone(o: { forget: boolean }): Promise<void>;
  addListener(ev: 'tap' | 'scroll' | 'page' | 'hold', f: (e: { i: number; y: number; s: -1 | 1 }) => void): Promise<{ remove: () => void }>;
}
/** The screen's own vertical gradient (Learn's sky): stops [offset 0–1, #aarrggbb] from y0 to y1 (content px). */
interface Grad { y0: number; y1: number; stops: [number, string][] }
const Screen = registerPlugin<ScreenPlugin>('Screen');

/** A piece of a screen drawn on its own (a screen's plan, pathScreen.ts): its picture's box in page px (`x, y, w, h`,
 *  with room for what reaches out of it), its own box (`box`), drawn at `scale` px per CSS px (the phone's when left
 *  out; a gradient drawn tiny is stretched by the phone); `shallow`: the box alone, without what is in it. */
export interface Piece { el: HTMLElement; x: number; y: number; w: number; h: number; box: { x: number; y: number; w: number; h: number }; scale?: number; shallow?: boolean; z?: number }
/** How a screen is drawn when strips of its blocks do not fit it (pieces reaching past each other, scenery placed
 *  absolutely): its pieces; `own`: what in it the phone draws itself (left out of the pictures, their signatures and
 *  taps, and their changes no reason to show the page); `fixed`: what stays put on the screen (a dock above the tab
 *  bar), drawn where it stands, touches passing through it elsewhere. */
export interface Plan { pieces(s: HTMLElement): Piece[]; own?: string; fixed?: string }
type Mock = { send: (k: string, o: unknown) => Promise<unknown>; on: (ev: string, f: (e: { i: number; y: number; s: -1 | 1 }) => void) => void };
const mock = () => (globalThis as { __screen?: Mock }).__screen; // bench/nscreen.ts

let can: boolean | null = null, fails = 0;
/** Whether the phone scrolls screens here: the app with the Screen plugin, native motion on in Device check. */
export function screenOn(): boolean {
  if (can === null) can = feature('nativeAnim') && (hasPlugin('Screen') || !!mock());
  return can;
}
function send<T = unknown>(k: string, o: unknown): Promise<T> {
  const m = mock();
  if (m) return m.send(k, o) as Promise<T>;
  return (Screen as unknown as Record<string, (x: unknown) => Promise<T>>)[k](o);
}
const told = new Set<string>();
function failed(e: unknown) {
  if (++fails >= 3) can = false;
  if (import.meta.env.DEV) console.warn('screenNative', e);
  // Sent once a session per kind of failure, so a phone that falls back to the web screens says why.
  const m = String((e as Error)?.message ?? e).slice(0, 120);
  if (told.has(m) || told.size > 4) return;
  told.add(m);
  void import('../errors').then(({ sentry }) => sentry()).then((S) => S?.captureException(e instanceof Error ? e : new Error(m),
    { tags: { native: 'screen', off: String(fails >= 3) } })).catch(() => undefined);
}

const TAPPABLE = 'button, a[href], [role="button"], [role="tab"], [role="switch"], [role="checkbox"], summary, label, input, select, textarea, [tabindex]:not([tabindex="-1"]), [onclick]';
/** Text that changes by itself while the screen rests (the goals' reset countdown): drawn on its own. */
const LIVE = '.goal-reset, [data-nlive]';
const PAD = 12; // CSS px around a card for its shadow
const painted = () => new Promise<void>((r) => requestAnimationFrame(() => requestAnimationFrame(() => r())));
const idle = (ms: number) => new Promise<void>((r) => ('requestIdleCallback' in window ? requestIdleCallback(() => r(), { timeout: ms }) : setTimeout(r, 60)));
function hash(s: string) { let x = 2166136261; for (let i = 0; i < s.length; i++) x = Math.imul(x ^ s.charCodeAt(i), 16777619); return x >>> 0; }

/** Panes side by side on a screen (Ranks): the phone moves this one and a picture of the one beside it with the finger
 *  and says which one it slid to; the page then shows that one, its top `y` px down the screen. Set on the screen as
 *  `nscrPager`. */
export interface Pager {
  /** The pane on the left (-1) or right (1) of this one, or null. */
  side(s: -1 | 1): HTMLElement | null;
  /** Where the panes start (page px) and the bar over them (screen px). */
  top(): number; bar(): number;
  go(s: -1 | 1, y: number): void;
}
const pagerOf = (s: HTMLElement) => (s as HTMLElement & { nscrPager?: Pager }).nscrPager;

interface Kept { sig: string; y: number }
interface Run { screen: HTMLElement; ids: WeakMap<Element, number>; next: number; kept: Map<number, Kept>; taps: Element[]; lives: HTMLElement[]; h?: number; sides: Map<number, string>; strips: Map<number, HTMLElement>; plan?: Plan; dead?: boolean; under?: Run | null }
let run: Run | null = null, paged = false, shown = false, dirty = true, liveDirty = false, timer = 0, quietSince = 0, working = false;

/** Something the phone's pictures cannot show is happening: the page shows itself. */
function busy(s: HTMLElement) {
  if (document.hidden || document.querySelector('.cel, .rw, .ul, .gd, .tb, .moment')) return true;
  for (const d of document.querySelectorAll('dialog[open]')) if (d !== s) return true; // (the screen itself may be one)
  if (s.classList.contains('screen-kept') || s.classList.contains('screen-warm') || !s.isConnected) return true;
  // A finite animation or transition running on the screen (an endless loop is drawn as it stands).
  for (const a of s.getAnimations({ subtree: true })) {
    const t = a.effect?.getTiming();
    // (One run by scrolling, not by time — a fade at a scrolling row's edge — is drawn as it stands.)
    if (a.timeline && !(a.timeline instanceof DocumentTimeline)) continue;
    if (a.playState === 'running' && t && t.iterations !== Infinity) return true;
  }
  return false;
}

/** `st`: sticky inside the screen (your own row on a board): [top or -1, bottom or -1, its box's top, its box's bottom]
 *  in page px; the phone keeps it where CSS would as it scrolls, `y` being where it stands unstuck. */
interface B { el: HTMLElement; pin: boolean; x: number; y: number; w: number; h: number; back?: boolean; st?: number[] }
/** The screen's blocks: its children in the flow (a sticky bar pinned; the fixed tab bar is the phone's own). A box
 *  taller than the screen holding several blocks (a whole profile page) is split: its own box drawn alone as a
 *  backdrop, what is in it as blocks over it, so a change redraws one card, not the page. */
/** Rows that scroll sideways (chips) found by the last `blocksOf`: each drawn whole, scrolled by the phone. */
let found: HTMLElement[] = [];
let more = false; // blocks left for the next round (`build`)
/** A screen that scrolls itself (a full-screen dialog: the shop) rather than the window. */
const boxOf = (s?: HTMLElement | null) => (s instanceof HTMLDialogElement ? s : null);
const sY = () => { const b = boxOf(run?.screen); return b ? b.scrollTop : scrollY; };
const sTo = (y: number) => { const b = boxOf(run?.screen); if (b) b.scrollTop = y; else scrollTo(0, y); };
const sH = () => boxOf(run?.screen)?.scrollHeight ?? document.documentElement.scrollHeight;
const hOf = (s: HTMLElement) => (boxOf(s) ? s.scrollHeight : s.offsetHeight);
function blocksOf(s: HTMLElement): B[] {
  const out: B[] = [];
  // Boxes holding a block that is sticky inside the screen (your own row on a board): opened down to it, so the phone
  // can keep it stuck as it scrolls.
  const holds = new Set<Element>();
  found = [];
  for (const el of s.querySelectorAll<HTMLElement>('*')) {
    if (el.scrollWidth > el.clientWidth + 2 && el.clientHeight > 0 && /auto|scroll/.test(getComputedStyle(el).overflowX)) found.push(el);
    if (el.parentElement === s || getComputedStyle(el).position !== 'sticky') continue;
    for (let e = el.parentElement; e && e !== s && !holds.has(e); e = e.parentElement) holds.add(e);
  }
  const walk = (parent: HTMLElement, depth: number) => {
    for (const el of parent.children as HTMLCollectionOf<HTMLElement>) {
      const cs = getComputedStyle(el);
      if (cs.position === 'fixed' || cs.position === 'absolute' || cs.display === 'none' || cs.display === 'contents') continue;
      const r = el.getBoundingClientRect();
      if (r.height < 1) continue;
      // (A sticky bar lower down at first — the shop's categories under its stall — rides the page until it sticks.)
      const pin = cs.position === 'sticky' && depth === 0 && (!boxOf(s) || r.top <= (parseFloat(cs.top) || 0) + 1);
      const b: B = { el, pin, x: r.left, y: pin ? r.top : r.top + sY(), w: r.width, h: Math.ceil(r.height) };
      if (cs.position === 'sticky' && !pin) {
        // Unstuck: under the block before it (or at the top of its box); its box bounds how far it travels.
        const pr = parent.getBoundingClientRect(), pc = getComputedStyle(parent);
        const top = parent === s && boxOf(s) ? 0 : pr.top + sY(), bot = parent === s && boxOf(s) ? s.scrollHeight : pr.bottom + sY();
        const c0 = top + parseFloat(pc.paddingTop) + parseFloat(pc.borderTopWidth);
        const c1 = bot - parseFloat(pc.paddingBottom) - parseFloat(pc.borderBottomWidth);
        const prev = el.previousElementSibling;
        const mt = parseFloat(cs.marginTop) || 0;
        b.y = prev ? prev.getBoundingClientRect().bottom + sY() + Math.max(mt, parseFloat(getComputedStyle(prev).marginBottom) || 0) : c0 + mt;
        const px = (v: string) => (v === 'auto' ? -1 : parseFloat(v));
        b.st = [px(cs.top), px(cs.bottom), c0, c1];
      }
      const inner = [...el.children].filter((c) => { const k = getComputedStyle(c); return k.position !== 'absolute' && k.position !== 'fixed' && k.display !== 'none'; });
      if (!pin && !b.st && depth < 7 && inner.length >= 1 && (holds.has(el) || r.height > innerHeight * 1.2)) {
        if (paints(el, cs)) out.push({ ...b, back: true }); // (a box that draws nothing of its own needs no picture)
        walk(el, depth + 1); continue;
      }
      out.push(b);
    }
  };
  walk(s, 0);
  return out;
}
/** Whether a box draws anything of its own (a background, border, shadow, outline or a ::before / ::after). */
function paints(el: Element, cs: CSSStyleDeclaration) {
  const clear = (c: string) => c === 'transparent' || /rgba\(.*,\s*0\)$/.test(c);
  if (!clear(cs.backgroundColor) || cs.backgroundImage !== 'none' || cs.boxShadow !== 'none') return true;
  if (parseFloat(cs.borderTopWidth) || parseFloat(cs.borderBottomWidth) || parseFloat(cs.borderLeftWidth) || parseFloat(cs.borderRightWidth)) return true;
  if (cs.outlineStyle !== 'none' && parseFloat(cs.outlineWidth)) return true;
  for (const ps of ['::before', '::after']) { const c = getComputedStyle(el, ps).content; if (c && c !== 'none' && c !== 'normal') return true; }
  return false;
}
const look = () => { const d = document.documentElement; return `${d.lang}|${d.dir}|${d.dataset.theme}|${d.className}|${innerWidth}|${dpr()}|${matchMedia('(prefers-color-scheme: dark)').matches}`; };
/** Stacking: a backdrop under what is in it (deeper boxes higher). */
const zOf = (b: B) => { let d = 0; for (let e = b.el.parentElement; e && !e.classList.contains('screen'); e = e.parentElement) d++; return b.back ? d : b.st ? d + 0.9 : d + 0.5; };
/** A sticky block's limits for the phone, in the picture's own box (its padding around it). */
/** Where a box inside block `b` stands unstuck, in page px (a stuck block's own place is `b.y`, not where it shows). */
const natY = (b: B, er: DOMRect) => (b.pin ? er.top : b.st ? b.y + er.top - b.el.getBoundingClientRect().top : er.top + sY());
/** A piece inside a sticky block (its sideways row): stuck with it, `dy` below the block's top, `h` tall. */
const stIn = (b: B, dy: number, h: number) => (b.st ? [b.st[0] < 0 ? -1 : b.st[0] + dy, b.st[1] < 0 ? -1 : b.st[1] + b.h - dy - h, b.st[2] + dy, b.st[3] - (b.h - dy - h)] : undefined);
const stOf = (b: B, pad: number) => (b.st ? [b.st[0] < 0 ? -1 : b.st[0] - pad, b.st[1] < 0 ? -1 : b.st[1] - pad, b.st[2] - pad, b.st[3] + pad] : undefined);
const idOf = (r: Run, el: Element) => { let id = r.ids.get(el); if (id === undefined) { id = r.next++; r.ids.set(el, id); } return id; };

/** The ticking pieces as their own pictures (only those that changed, unless `all`). */
async function liveParts(r: Run, blocks: B[], all: boolean): Promise<Part[]> {
  const sc = dpr(), lk = look();
  const todo: { el: HTMLElement; p: Part; sig: string }[] = [];
  r.lives = [];
  for (const b of blocks) {
    if (b.back) continue;
    for (const el of b.el.querySelectorAll<HTMLElement>(LIVE)) {
      const er = el.getBoundingClientRect();
      if (er.width < 1 || er.height < 1) continue;
      r.lives.push(el);
      const id = idOf(r, el);
      const p: Part = { id, x: er.left, y: b.pin ? er.top : er.top + sY(), w: Math.ceil(er.width), h: Math.ceil(er.height), pin: b.pin, live: true };
      const sig = `${el.textContent}|${el.className}|${p.x}|${p.y}|${p.w}|${p.h}|${lk}`;
      if (!all && r.kept.get(id)?.sig === sig) continue;
      todo.push({ el, p, sig });
    }
  }
  if (!todo.length) return [];
  const sh = await sheet(todo.map((t) => ({ el: t.el, w: t.p.w, h: t.p.h })), sc);
  return todo.map((t, j) => {
    r.kept.set(t.p.id, { sig: t.sig, y: t.p.y });
    return { ...t.p, img: cutOut(sh, sh.at[j], t.p.w, t.p.h, sc, 'image/png').split(',')[1] };
  });
}

/** Draws the blocks that changed (all of them in one picture) and what the phone needs to place them. */
async function build(first: boolean) {
  const r = run!;
  if (r.plan) return buildPlan(r, first);
  const s = r.screen, sc = dpr();
  const list = blocksOf(s);
  r.h = hOf(s);
  const lk = look();
  let todo: B[] = [];
  const parts: Part[] = [];
  const live = new Set<number>();
  const sigOf = (b: B) => `${hash(b.back ? (b.el.cloneNode(false) as Element).outerHTML : b.el.outerHTML)}|${b.x}|${b.w}|${b.h}|${lk}`;
  const sigs = new Map(list.map((b) => [b, sigOf(b)]));
  for (const b of list) {
    const id = idOf(r, b.el);
    live.add(id);
    const k = r.kept.get(id);
    if (k && k.sig === sigs.get(b)) { if (k.y !== b.y || first) { const pad = b.pin ? 0 : PAD; parts.push({ id, x: 0, y: b.y - pad, w: innerWidth, h: b.h + pad * 2, pin: b.pin, z: zOf(b), st: stOf(b, pad) }); } k.y = b.y; continue; }
    todo.push(b);
  }
  // A long screen with much to draw (the whole shop): what is in view and a screen round it first, the phone shows it,
  // the rest follows in the next round under the phone's view.
  more = false;
  if (todo.length > 8) {
    const y = sY(), a = y - innerHeight, z = y + innerHeight * 2;
    const near = todo.filter((b) => b.pin || (b.y + b.h > a && b.y < z));
    if (near.length < todo.length) { todo = near; more = true; }
  }
  if (todo.length) {
    const lives = [...s.querySelectorAll<HTMLElement>(LIVE), ...found];
    lives.forEach((el) => el.classList.add('nscr-live')); // left out of the blocks: drawn on their own
    try {
      // Room above and below each card for its shadow and chunky bottom edge (drawn see-through around it).
      // Each drawn across the whole width at its own place in it: what reaches out of its box sideways (a profile's
      // full-bleed page inside a padded column) is drawn too.
      const W = innerWidth;
      const sh = await sheet(todo.map((b) => ({ el: b.el, w: W, h: b.h + PAD * 2, top: PAD, keep: true, shallow: b.back,
        root: { marginLeft: `${b.x}px`, ...(b.pin || b.st ? { position: 'static', top: 'auto', bottom: 'auto' } : {}) } as Partial<CSSStyleDeclaration> })), sc);
      if (run !== r) return null;
      todo.forEach((b, j) => {
        const id = idOf(r, b.el);
        r.kept.set(id, { sig: sigs.get(b)!, y: b.y });
        const pad = b.pin ? 0 : PAD;
        parts.push({ id, x: 0, y: b.y - pad, w: W, h: b.h + pad * 2, pin: b.pin, z: zOf(b), st: stOf(b, pad), img: cutOut(sh, sh.at[j] + PAD - pad, W, b.h + pad * 2, sc, 'image/webp').split(',')[1] });
      });
    } finally { lives.forEach((el) => el.classList.remove('nscr-live')); }
  }
  parts.push(...await liveParts(r, list, first));
  for (const el of r.lives) live.add(idOf(r, el));
  parts.push(...await stripParts(r, list, first, live));
  const gone = [...r.kept.keys()].filter((id) => !live.has(id));
  gone.forEach((id) => r.kept.delete(id));
  // Where taps land: every tappable element (the phone takes the smallest one holding the point).
  r.taps = [];
  const taps: Tap[] = [];
  for (const b of list) {
    if (b.back) continue;
    for (const el of [...(b.el.matches(TAPPABLE) ? [b.el] : []), ...b.el.querySelectorAll(TAPPABLE)]) {
      const er = el.getBoundingClientRect();
      if (er.width < 4 || er.height < 4 || (el as HTMLElement).inert) continue;
      taps.push({ i: r.taps.length, x: er.left, y: natY(b, er), w: er.width, h: er.height, r: parseFloat(getComputedStyle(el).borderTopLeftRadius) || 0, pin: b.pin, ...(el.hasAttribute('data-nhold') ? { hold: true } : {}) });
      r.taps.push(el);
    }
  }
  const { pager, sides } = await sidesOf(r, first);
  return { h: sH(), parts, gone, taps, top: list.find((b) => b.pin)?.h ?? 0, pager, sides };
}

/** Rows that scroll sideways, each a picture of all of it in a sideways scroll of its own on the phone
 *  (`hx`: [its whole width, how far the phone scrolls it in, left to right]); only those that changed, unless `all`. */
async function stripParts(r: Run, blocks: B[], all: boolean, live: Set<number>): Promise<Part[]> {
  const sc = dpr(), lk = look(), rtl = document.documentElement.dir === 'rtl';
  const out: Part[] = [], todo: { el: HTMLElement; p: Part; sig: string }[] = [];
  r.strips.clear();
  for (const el of found) {
    const b = blocks.find((x) => !x.back && x.el.contains(el));
    if (!b || r.lives.some((l) => el.contains(l))) continue;
    const er = el.getBoundingClientRect();
    const id = idOf(r, el);
    live.add(id); r.strips.set(id, el);
    const sw = el.scrollWidth, cw = el.clientWidth;
    const off = rtl ? sw - cw + el.scrollLeft : el.scrollLeft;
    const y = natY(b, er), h = Math.ceil(er.height);
    const p: Part = { id, x: er.left, y, w: er.width, h, pin: b.pin, z: zOf(b) + 0.05, hx: [sw, off], st: stIn(b, y - b.y, h) };
    const sig = `${hash(el.outerHTML)}|${p.x}|${p.y}|${p.w}|${p.h}|${sw}|${lk}`;
    const k = r.kept.get(id);
    if (!all && k?.sig === sig) { out.push(p); continue; }
    r.kept.set(id, { sig, y: p.y });
    todo.push({ el, p, sig });
  }
  if (todo.length) {
    const sh = await sheet(todo.map((t) => ({ el: t.el, w: t.p.hx![0], h: t.p.h, keep: true,
      root: { width: `${t.p.hx![0]}px`, maxWidth: 'none', overflow: 'visible', position: 'static' } as Partial<CSSStyleDeclaration> })), sc);
    todo.forEach((t, j) => out.push({ ...t.p, img: cutOut(sh, sh.at[j], t.p.hx![0], t.p.h, sc, 'image/webp').split(',')[1] }));
  }
  return out;
}

/** A planned screen's pictures: each piece drawn tight at its own scale (only those that changed), its sticky bar and
 *  fixed parts where they stand, the taps inside them. */
async function buildPlan(r: Run, first: boolean) {
  const s = r.screen, sc = dpr(), lk = look(), plan = r.plan!, own = plan.own;
  r.h = hOf(s);
  const html = (el: Element, shallow?: boolean) => {
    if (shallow) return (el.cloneNode(false) as Element).outerHTML;
    if (!own || !el.querySelector(own)) return el.outerHTML;
    const c = el.cloneNode(true) as Element;
    c.querySelectorAll(own).forEach((e) => e.replaceChildren());
    return c.outerHTML;
  };
  type Q = { el: HTMLElement; p: Part; sig: string; scale: number; shot: { top: number; left: number; box: { w: number; h: number }; shallow?: boolean; pin?: boolean } };
  const all: Q[] = [];
  for (const b of blocksOf(s).filter((x) => x.pin)) {
    all.push({ el: b.el, scale: sc, sig: `${hash(html(b.el))}|${b.x}|${b.w}|${b.h}|${lk}`, p: { id: idOf(r, b.el), x: 0, y: b.y, w: innerWidth, h: b.h, pin: true, z: 1 },
      shot: { top: 0, left: b.x, box: { w: b.w, h: b.h }, pin: true } });
  }
  for (const p of plan.pieces(s)) {
    const sig = `${hash(html(p.el, p.shallow))}|${p.x}|${p.w}|${p.h}|${p.box.x - p.x}|${p.box.y - p.y}|${p.box.w}|${p.box.h}|${p.scale ?? ''}|${lk}`;
    all.push({ el: p.el, scale: p.scale ?? sc, sig, p: { id: idOf(r, p.el), x: p.x, y: p.y, w: p.w, h: p.h, z: p.z ?? 1 },
      shot: { top: p.box.y - p.y, left: p.box.x - p.x, box: p.box, shallow: p.shallow } });
  }
  const fixed = plan.fixed ? [...s.querySelectorAll<HTMLElement>(plan.fixed)].filter((el) => !el.hidden && getComputedStyle(el).display !== 'none') : [];
  for (const el of fixed) {
    const q = el.getBoundingClientRect();
    if (q.width < 1 || q.height < 1) continue;
    const x = Math.max(0, q.left - PAD), w = Math.min(innerWidth, q.right + PAD) - x;
    all.push({ el, scale: sc, sig: `${hash(html(el))}|${q.left}|${q.top}|${q.width}|${q.height}|${lk}`, p: { id: idOf(r, el), x, y: q.top - PAD, w, h: q.height + PAD * 2, fix: true, z: 6 },
      shot: { top: PAD, left: q.left - x, box: { w: q.width, h: q.height } } });
  }
  const parts: Part[] = [], live = new Set<number>(), todo: Q[] = [];
  for (const q of all) {
    live.add(q.p.id);
    const k = r.kept.get(q.p.id);
    if (k && k.sig === q.sig) { if (k.y !== q.p.y || first) parts.push(q.p); k.y = q.p.y; continue; }
    todo.push(q);
  }
  // Nearest the view first: a long path (a whole Quran ahead, ~1,000 pieces) drawn in one go took a minute and the
  // page stayed web meanwhile. The pieces round the view go now, the rest a batch a look later (`more`).
  const vy = sY() + innerHeight / 2, far = (q: Q) => q.p.pin || q.p.fix ? 0 : Math.abs(q.p.y + q.p.h / 2 - vy);
  todo.sort((a, b) => far(a) - far(b));
  const near = innerHeight * 2.5;
  let cut = todo.findIndex((q, i) => far(q) > near && i >= 24);
  if (cut >= 0 && cut < todo.length) cut = Math.min(todo.length, cut + 24); else cut = todo.length;
  if (todo.length > cut) more = true;
  todo.length = cut;
  // One sheet a scale (the stretched backdrop, the soft scenery, the sharp pieces).
  const groups = new Map<number, Q[]>();
  for (const q of todo) groups.set(q.scale, [...(groups.get(q.scale) ?? []), q]);
  const hide = own ? [...s.querySelectorAll<HTMLElement>(own)] : [];
  hide.forEach((e) => e.classList.add('nscr-live')); // (visibility hidden while drawn: the phone draws them)
  try {
    for (const [k, g] of groups) {
      const sh = await sheet(g.map((q) => ({ el: q.el, w: q.p.w, h: q.p.h, top: q.shot.top, keep: true, shallow: q.shot.shallow,
        root: { marginLeft: `${q.shot.left}px`, position: q.shot.pin ? 'static' : 'relative', inset: 'auto', translate: 'none', transform: 'none',
          width: `${q.shot.box.w}px`, height: `${q.shot.box.h}px`, minHeight: '0', maxWidth: 'none' } as Partial<CSSStyleDeclaration> })), k);
      if (run !== r) return null;
      g.forEach((q, j) => {
        r.kept.set(q.p.id, { sig: q.sig, y: q.p.y });
        parts.push({ ...q.p, img: cutOut(sh, sh.at[j], q.p.w, q.p.h, k, q.shot.shallow ? 'image/png' : 'image/webp').split(',')[1] });
      });
    }
  } finally { hide.forEach((e) => e.classList.remove('nscr-live')); }
  const gone = [...r.kept.keys()].filter((id) => !live.has(id));
  gone.forEach((id) => r.kept.delete(id));
  r.taps = [];
  const taps: Tap[] = [];
  for (const q of all) {
    if (q.shot.shallow) continue;
    for (const el of [...(q.el.matches(TAPPABLE) ? [q.el] : []), ...q.el.querySelectorAll(TAPPABLE)]) {
      if (own && el.closest(own)) continue;
      const er = el.getBoundingClientRect();
      if (er.width < 4 || er.height < 4 || (el as HTMLElement).inert || getComputedStyle(el).pointerEvents === 'none') continue;
      taps.push({ i: r.taps.length, x: er.left, y: q.p.pin || q.p.fix ? er.top : er.top + sY(), w: er.width, h: er.height, r: parseFloat(getComputedStyle(el).borderTopLeftRadius) || 0, pin: !!q.p.pin, fix: q.p.fix });
      r.taps.push(el);
    }
  }
  return { h: sH(), parts, gone, taps, top: all.find((q) => q.p.pin)?.p.h ?? 0, pager: undefined as PagerOut | undefined, sides: undefined as Side[] | undefined };
}

/** Pictures of the panes beside this one (only those that changed), each from its top, a screen tall. */
async function sidesOf(r: Run, first: boolean): Promise<{ pager?: PagerOut; sides?: Side[] }> {
  const pg = pagerOf(r.screen);
  if (!pg) return {};
  if (first) r.sides.clear(); // a new view on the phone: its side pictures sent again
  const pager = { on: true, top: pg.top(), bar: pg.bar() };
  const sides: Side[] = [], todo: { s: -1 | 1; el: HTMLElement; sig: string }[] = [];
  const lk = look();
  for (const s of [-1, 1] as const) {
    const el = pg.side(s);
    const sig = el ? `${hash(el.outerHTML)}|${lk}|${innerHeight}` : '';
    if (r.sides.get(s) === sig) continue;
    r.sides.set(s, sig);
    if (el) todo.push({ s, el, sig }); else sides.push({ s, img: null });
  }
  if (todo.length) {
    const W = innerWidth, H = innerHeight, sc = dpr();
    const flat = (c: HTMLElement) => { c.style.translate = 'none'; for (const k of c.children as HTMLCollectionOf<HTMLElement>) k.style.translate = 'none'; };
    const sh = await sheet(todo.map((t) => ({ el: t.el, w: W, h: H, fix: flat,
      root: { position: 'relative', inset: 'auto', height: `${H}px` } as Partial<CSSStyleDeclaration> })), sc);
    todo.forEach((t, j) => sides.push({ s: t.s, img: cutOut(sh, sh.at[j], W, H, sc, 'image/webp').split(',')[1] }));
  }
  return { pager, sides };
}

/** Looks again once the screen has been quiet for half a second: draws what changed, hands the screen to the phone. */
async function settle() {
  timer = 0;
  if (!run || working) { if (run) later(300); return; }
  const r = run, s = r.screen;
  if (busy(s)) { quietSince = 0; if (shown) await giveBack(); later(400); return; }
  if (!quietSince) { quietSince = performance.now(); later(500); return; }
  const q = performance.now() - quietSince;
  if (q < 500) { later(500 - q); return; }
  if (shown && !dirty) return;
  working = true;
  try {
    await idle(600);
    if (run !== r || busy(s)) { quietSince = 0; later(400); return; }
    const first = !shown;
    s.classList.add('nscr-cap');
    dispatchEvent(new Event('stage-cover')); // the characters show their still pictures (stageHost `skipped`)
    await painted();
    dirty = false;
    const d = await build(first);
    if (!first && !shown) { dirty = true; quietSince = 0; later(400); return; } // the page took the screen back meanwhile
    if (!d || run !== r || busy(s)) { dirty = true; if (!shown) s.classList.remove('nscr-cap'); quietSince = 0; later(400); return; }
    if (first) {
      const bg = argb(getComputedStyle(boxOf(s) ?? document.body).backgroundColor);
      const grad = gradOf(s);
      await send('show', { bg, grad, w: innerWidth, h: d.h, y: sY(), top: d.top, dpr: dpr(), rtl: document.documentElement.dir === 'rtl', parts: d.parts, taps: d.taps, pager: d.pager, sides: d.sides });
      shown = true;
      document.documentElement.classList.add('nscr');
    } else await send('update', { h: d.h, top: d.top, parts: d.parts, gone: d.gone, taps: d.taps, pager: d.pager, sides: d.sides });
    fails = 0;
    if (more) { more = false; dirty = true; later(60); }
  } catch (e) { failed(e); await giveBack(); } finally { working = false; }
}
/** A screen painted with a top-to-bottom linear gradient (rgb stops, % or none): what the phone paints behind the
 *  blocks, so the space between cards matches. Anything else (angles, images): none, the body colour stays. */
function gradOf(s: HTMLElement): Grad | undefined {
  const img = getComputedStyle(s).backgroundImage;
  const m = /^linear-gradient\((.*)\)$/.exec(img);
  if (!m || /url\(|gradient\(.*gradient\(/.test(img)) return undefined;
  const parts = m[1].split(/,(?![^(]*\))/).map((x) => x.trim());
  if (parts[0] && !/^rgba?\(/.test(parts[0])) { if (parts[0] !== 'to bottom' && parts[0] !== '180deg') return undefined; parts.shift(); }
  const stops: [number, string][] = [];
  parts.forEach((x, i) => {
    const c = /^(rgba?\([^)]*\))\s*([\d.]+%)?$/.exec(x);
    if (!c) return;
    stops.push([c[2] ? parseFloat(c[2]) / 100 : parts.length > 1 ? i / (parts.length - 1) : 0, argb(c[1])]);
  });
  if (stops.length < 2 || stops.length !== parts.length) return undefined;
  const y0 = s.getBoundingClientRect().top + sY();
  return { y0, y1: y0 + s.offsetHeight, stops };
}
function later(ms: number) { if (!timer) timer = window.setTimeout(() => void settle(), ms); }

/** A ticking piece changed while the phone shows the screen: only its own small picture again. */
async function liveUpdate() {
  liveDirty = false;
  if (!run || !shown || working) return;
  const r = run;
  working = true;
  try {
    const parts = await liveParts(r, blocksOf(r.screen), false);
    if (parts.length && run === r && shown) await send('update', { parts, gone: [] });
  } catch (e) { failed(e); } finally { working = false; }
}

/** The page shows itself again, scrolled where the phone was. */
async function giveBack(forget = false) {
  const s = run?.screen;
  if (!shown) { s?.classList.remove('nscr-cap'); if (forget) void send('gone', { forget }).catch(() => {}); return; }
  shown = false;
  try {
    const { y, hx } = await send<{ y: number; hx?: Record<string, number> }>('release', {});
    if (!paged && Math.abs(sY() - y) > 0.5) sTo(y);
    // The sideways rows where the phone left them.
    const rtl = document.documentElement.dir === 'rtl';
    for (const [id, off] of Object.entries(hx ?? {})) {
      const el = run?.strips.get(Number(id));
      if (el) el.scrollLeft = rtl ? off - (el.scrollWidth - el.clientWidth) : off;
    }
  } catch (e) { failed(e); }
  s?.classList.remove('nscr-cap');
  document.documentElement.classList.remove('nscr');
  dispatchEvent(new Event('stage-cover'));
  await painted();
  try { await send('gone', { forget }); } catch (e) { failed(e); }
}

// Classes that come and go by themselves (the characters' native hand-over, off-screen pauses, this file's own).
const OWN = new Set(['scrolled', 'nscr-cap', 'nscr-live', 'nat-on', 'fg-doc', 'anim-off', 'fg-off', 'hop', 'rigging', 'posing', 'cel-off', 'off']);
function meaningful(m: MutationRecord) {
  // Set again to what it was (a badge's count written each poll): nothing changed.
  if (m.type === 'childList') {
    const txt = (l: NodeList) => { let t = ''; for (const n of l) { if (n.nodeType !== 3) return null; t += n.textContent; } return t; };
    const a = txt(m.removedNodes), b = txt(m.addedNodes);
    return a === null || b === null || a !== b;
  }
  if (m.type === 'attributes' && m.attributeName && m.oldValue === (m.target as Element).getAttribute(m.attributeName)) return false;
  if (m.type !== 'attributes' || m.attributeName !== 'class') return true;
  const a = new Set((m.oldValue ?? '').split(/\s+/).filter(Boolean)), b = new Set((m.target as Element).classList);
  for (const c of a) if (!b.has(c) && !OWN.has(c)) return true;
  for (const c of b) if (!a.has(c) && !OWN.has(c)) return true;
  return false;
}
const inLive = (n: Node) => !!(n instanceof Element ? n : n.parentElement)?.closest(LIVE);

/** Only new pieces put in (nothing taken out or changed). */
const grows = (m: MutationRecord) => m.type === 'childList' && !m.removedNodes.length && m.addedNodes.length > 0;
function poke() {
  if (!run) return;
  dirty = true; quietSince = 0;
  // Its loops rest under the phone's pictures, so any change is the page's to show first (the phone again once quiet).
  if (shown) void giveBack();
  later(400);
}
/** A change drawn again under the phone's view, which keeps the screen: a planned screen's pieces are drawn one by
 *  one, so the path built on as it scrolls or a picture coming in never takes the screen back mid-fling (anything the
 *  pictures cannot show, `busy`, still gives the page back when it settles). */
function soft() { dirty = true; later(300); }
let hooked = false;
function hook() {
  if (hooked) return;
  hooked = true;
  const onTap = (e: { i: number }) => {
    const el = run?.taps[e.i] as HTMLElement | undefined;
    if (!el) return;
    // The page answers the tap itself (its press, sheet or moment); the phone takes over again once all is quiet.
    void giveBack().then(() => { if (el.isConnected) el.click(); poke(); });
  };
  const onScroll = (e: { y: number }) => { if (shown && Math.abs(sY() - e.y) > 0.5) sTo(e.y); };
  // A long press: the page hears it on the element (its own press-and-hold answer), then shows itself.
  const onHold = (e: { i: number }) => {
    const el = run?.taps[e.i] as HTMLElement | undefined;
    if (!el) return;
    void giveBack().then(() => { if (el.isConnected) el.dispatchEvent(new CustomEvent('nscr-hold', { bubbles: true })); poke(); });
  };
  // Slid to the pane beside it by the phone: the page shows that one where the phone left it, then takes over again.
  const onPage = (e: { s: -1 | 1 }) => {
    const pg = run && pagerOf(run.screen);
    if (!shown || !pg) return;
    paged = true;
    try { pg.go(e.s, Math.max(pg.top() - sY(), pg.bar())); } catch (x) { failed(x); }
    void giveBack().finally(() => { paged = false; poke(); });
  };
  const m = mock();
  if (m) { m.on('tap', onTap); m.on('scroll', onScroll); m.on('page', onPage); m.on('hold', onHold); } else {
    void Screen.addListener('tap', onTap).catch(failed);
    void Screen.addListener('scroll', onScroll).catch(failed);
    void Screen.addListener('page', onPage).catch(failed);
    void Screen.addListener('hold', onHold).catch(failed);
  }
  // Anything laid over the screen (a sheet, a moment, a dialog), a theme or language change: the page first.
  // (A dialog built ahead and kept shut, a script or style: nothing shows; a dialog opening is heard by `open` below.)
  const quiet = (n: Node) => n instanceof HTMLDialogElement || n instanceof HTMLScriptElement || n instanceof HTMLStyleElement || n instanceof HTMLLinkElement || n.nodeType !== 1;
  new MutationObserver((ms) => { if (ms.some((m) => [...m.addedNodes, ...m.removedNodes].some((n) => !quiet(n)))) poke(); }).observe(document.body, { childList: true });
  new MutationObserver(poke).observe(document.documentElement, { subtree: true, attributes: true, attributeFilter: ['open'] });
  new MutationObserver(poke).observe(document.documentElement, { attributes: true, attributeFilter: ['lang', 'dir', 'data-theme'] });
  document.addEventListener('visibilitychange', poke);
  addEventListener('resize', poke);
}

/** Lets the phone scroll `screen` while it is shown and at rest; the cleanup gives the page back. */
export function nativeScreen(screen: HTMLElement, plan?: Plan): () => void {
  if (!screenOn()) return () => {};
  hook();
  // A screen laid over the one shown (the shop over Me): that one is the phone's again once this one goes.
  const under = run && run.screen !== screen && boxOf(screen) ? run : null;
  if (run && run.screen !== screen) void giveBack(true);
  const r: Run = { screen, ids: new WeakMap(), next: 1, kept: new Map(), taps: [], lives: [], sides: new Map(), strips: new Map(), plan, under };
  run = r; dirty = true; quietSince = 0;
  const mo = new MutationObserver((recs) => {
    if (run !== r) return;
    // What the phone draws itself (a plan's `own`): its changes are no reason to show the page.
    const mine = (n: Node) => !!plan?.own && !!(n instanceof Element ? n : n.parentElement)?.closest(plan.own);
    const real = recs.filter((m) => meaningful(m) && !(mine(m.target) || (m.type === 'childList' && [...m.addedNodes, ...m.removedNodes].every(mine) && m.addedNodes.length + m.removedNodes.length > 0)));
    if (!real.length) return;
    // Only a ticking piece's text: its picture again, the phone keeps the screen.
    if (shown && real.every((m) => inLive(m.target))) { if (!liveDirty) { liveDirty = true; requestAnimationFrame(() => void liveUpdate()); } return; }
    if ((plan || boxOf(screen)) && shown) { soft(); return; } // (the shop's art landing as it is drawn)
    // A planned screen still growing (the path builds a long journey a piece a task, for many seconds): pieces only added
    // are no reason to wait, or a long path never settles and stays on the page. Drawn now, the rest added once shown.
    if (plan && !shown && real.every(grows)) { dirty = true; later(400); return; }
    poke();
  });
  mo.observe(screen, { subtree: true, childList: true, characterData: true, attributes: true, attributeOldValue: true, attributeFilter: ['class', 'style', 'src', 'hidden', 'aria-checked', 'aria-pressed', 'value'] });
  // Layout that moves without a change in the page's markup (a picture or a font coming in): looked at again.
  const ro = new ResizeObserver(() => { if (run === r && !working && r.h !== undefined && hOf(screen) !== r.h) { if ((plan || boxOf(screen)) && shown) soft(); else poke(); } });
  ro.observe(screen);
  if (boxOf(screen)) for (const c of screen.children) ro.observe(c); // (its content grows inside it)
  // A picture coming in: drawn again under the phone's view, which keeps the screen (a lazy chest drawn while
  // scrolling never takes the screen back mid-fling).
  // Only a picture coming in for the first time (or with a new source): Chromium fires `load` again and again for an SVG
  // <image> in a part laid out afresh (the path's chests in units skipped off screen), which kept a long path from ever
  // settling, so it never went to the phone.
  const loaded = new WeakMap<EventTarget, string>();
  const onLoad = (ev: Event) => {
    if (run !== r || !ev.target) return;
    const t = ev.target as Element, src = t.getAttribute?.('href') ?? t.getAttribute?.('src') ?? (t as HTMLImageElement).currentSrc ?? '';
    if (loaded.get(t) === src) return;
    loaded.set(t, src);
    // (Drawings from data URLs, and flattened ones whose bitmap is a blob, are drawn from their markup in the page's copy:
    // nothing to wait for on a planned screen.)
    if (shown) soft(); else if (plan && /^(data|blob):/.test(src)) later(400); else poke();
  };
  screen.addEventListener('load', onLoad, true);
  later(1200);
  return () => {
    mo.disconnect(); ro.disconnect(); screen.removeEventListener('load', onLoad, true);
    r.dead = true;
    if (run !== r) return;
    void giveBack(true);
    let u = r.under;
    while (u && (u.dead || !u.screen.isConnected)) u = u.under;
    run = u ?? null;
    clearTimeout(timer); timer = 0;
    if (u) { u.kept.clear(); u.sides.clear(); dirty = true; quietSince = 0; later(600); }
  };
}
