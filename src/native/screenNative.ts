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
interface Part { id: number; x: number; y: number; w: number; h: number; img?: string; pin?: boolean; live?: boolean; z?: number }
interface Tap { i: number; x: number; y: number; w: number; h: number; r: number; pin: boolean }
interface ScreenPlugin {
  show(o: { bg: string; grad?: Grad; w: number; h: number; y: number; top: number; dpr: number; rtl: boolean; parts: Part[]; taps: Tap[] }): Promise<void>;
  update(o: { h?: number; top?: number; parts: Part[]; gone: number[]; taps?: Tap[] }): Promise<void>;
  /** Stops taking touches and says where it is scrolled; its pictures stay until `gone`. */
  release(o: Record<string, never>): Promise<{ y: number }>;
  /** Takes its view away; its pictures are kept for the next `show` of the same screen unless `forget`. */
  gone(o: { forget: boolean }): Promise<void>;
  addListener(ev: 'tap' | 'scroll', f: (e: { i: number; y: number }) => void): Promise<{ remove: () => void }>;
}
/** The screen's own vertical gradient (Learn's sky): stops [offset 0–1, #aarrggbb] from y0 to y1 (content px). */
interface Grad { y0: number; y1: number; stops: [number, string][] }
const Screen = registerPlugin<ScreenPlugin>('Screen');
type Mock = { send: (k: string, o: unknown) => Promise<unknown>; on: (ev: string, f: (e: { i: number; y: number }) => void) => void };
const mock = () => (globalThis as { __screen?: Mock }).__screen; // bench/nscreen.ts

const reduced = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
let can: boolean | null = null, fails = 0;
/** Whether the phone scrolls screens here: the app with the Screen plugin, native motion on in Device check. */
export function screenOn(): boolean {
  if (can === null) can = feature('nativeAnim') && (hasPlugin('Screen') || !!mock());
  return can && !reduced();
}
function send<T = unknown>(k: string, o: unknown): Promise<T> {
  const m = mock();
  if (m) return m.send(k, o) as Promise<T>;
  return (Screen as unknown as Record<string, (x: unknown) => Promise<T>>)[k](o);
}
function failed(e: unknown) {
  if (++fails >= 3) can = false;
  if (import.meta.env.DEV) console.warn('screenNative', e);
}

const TAPPABLE = 'button, a[href], [role="button"], [role="tab"], [role="switch"], [role="checkbox"], summary, label, input, select, textarea, [tabindex]:not([tabindex="-1"]), [onclick]';
/** Text that changes by itself while the screen rests (the goals' reset countdown): drawn on its own. */
const LIVE = '.goal-reset, [data-nlive]';
const PAD = 12; // CSS px around a card for its shadow
const painted = () => new Promise<void>((r) => requestAnimationFrame(() => requestAnimationFrame(() => r())));
const idle = (ms: number) => new Promise<void>((r) => ('requestIdleCallback' in window ? requestIdleCallback(() => r(), { timeout: ms }) : setTimeout(r, 60)));
function hash(s: string) { let x = 2166136261; for (let i = 0; i < s.length; i++) x = Math.imul(x ^ s.charCodeAt(i), 16777619); return x >>> 0; }

interface Kept { sig: string; y: number }
interface Run { screen: HTMLElement; ids: WeakMap<Element, number>; next: number; kept: Map<number, Kept>; taps: Element[]; lives: HTMLElement[]; h?: number }
let run: Run | null = null, shown = false, dirty = true, liveDirty = false, timer = 0, quietSince = 0, working = false;

/** Something the phone's pictures cannot show is happening: the page shows itself. */
function busy(s: HTMLElement) {
  if (document.hidden || document.querySelector('dialog[open], .cel, .rw, .ul, .gd, .tb, .moment')) return true;
  if (s.classList.contains('screen-kept') || s.classList.contains('screen-warm') || !s.isConnected) return true;
  // A finite animation or transition running on the screen (an endless loop is drawn as it stands).
  for (const a of s.getAnimations({ subtree: true })) {
    const t = a.effect?.getTiming();
    if (a.playState === 'running' && t && t.iterations !== Infinity) return true;
  }
  return false;
}

interface B { el: HTMLElement; pin: boolean; x: number; y: number; w: number; h: number; back?: boolean }
/** The screen's blocks: its children in the flow (a sticky bar pinned; the fixed tab bar is the phone's own). A box
 *  taller than the screen holding several blocks (a whole profile page) is split: its own box drawn alone as a
 *  backdrop, what is in it as blocks over it, so a change redraws one card, not the page. */
function blocksOf(s: HTMLElement): B[] {
  const out: B[] = [];
  const walk = (parent: HTMLElement, depth: number) => {
    for (const el of parent.children as HTMLCollectionOf<HTMLElement>) {
      const cs = getComputedStyle(el);
      if (cs.position === 'fixed' || cs.position === 'absolute' || cs.display === 'none' || cs.display === 'contents') continue;
      const r = el.getBoundingClientRect();
      if (r.height < 1) continue;
      const pin = cs.position === 'sticky';
      const b: B = { el, pin, x: r.left, y: pin ? r.top : r.top + scrollY, w: r.width, h: Math.ceil(r.height) };
      const inner = [...el.children].filter((c) => { const k = getComputedStyle(c); return k.position !== 'absolute' && k.position !== 'fixed' && k.display !== 'none'; });
      if (!pin && depth < 3 && r.height > innerHeight * 1.2 && inner.length >= 2) { out.push({ ...b, back: true }); walk(el, depth + 1); continue; }
      out.push(b);
    }
  };
  walk(s, 0);
  return out;
}
const look = () => { const d = document.documentElement; return `${d.lang}|${d.dir}|${d.dataset.theme}|${d.className}|${innerWidth}|${dpr()}|${matchMedia('(prefers-color-scheme: dark)').matches}`; };
/** Stacking: a backdrop under what is in it (deeper boxes higher). */
const zOf = (b: B) => { let d = 0; for (let e = b.el.parentElement; e && !e.classList.contains('screen'); e = e.parentElement) d++; return b.back ? d : d + 0.5; };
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
      const p: Part = { id, x: er.left, y: b.pin ? er.top : er.top + scrollY, w: Math.ceil(er.width), h: Math.ceil(er.height), pin: b.pin, live: true };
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
  const s = r.screen, sc = dpr();
  const list = blocksOf(s);
  r.h = s.offsetHeight;
  const lk = look();
  const todo: B[] = [];
  const parts: Part[] = [];
  const live = new Set<number>();
  const sigOf = (b: B) => `${hash(b.back ? (b.el.cloneNode(false) as Element).outerHTML : b.el.outerHTML)}|${b.x}|${b.w}|${b.h}|${lk}`;
  for (const b of list) {
    const id = idOf(r, b.el);
    live.add(id);
    const k = r.kept.get(id);
    if (k && k.sig === sigOf(b)) { if (k.y !== b.y || first) { const pad = b.pin ? 0 : PAD; parts.push({ id, x: 0, y: b.y - pad, w: innerWidth, h: b.h + pad * 2, pin: b.pin, z: zOf(b) }); } k.y = b.y; continue; }
    todo.push(b);
  }
  if (todo.length) {
    const lives = [...s.querySelectorAll<HTMLElement>(LIVE)];
    lives.forEach((el) => el.classList.add('nscr-live')); // left out of the blocks: drawn on their own
    try {
      // Room above and below each card for its shadow and chunky bottom edge (drawn see-through around it).
      // Each drawn across the whole width at its own place in it: what reaches out of its box sideways (a profile's
      // full-bleed page inside a padded column) is drawn too.
      const W = innerWidth;
      const sh = await sheet(todo.map((b) => ({ el: b.el, w: W, h: b.h + PAD * 2, top: PAD, keep: true, shallow: b.back,
        root: { marginLeft: `${b.x}px`, ...(b.pin ? { position: 'static', top: 'auto' } : {}) } as Partial<CSSStyleDeclaration> })), sc);
      if (run !== r) return null;
      todo.forEach((b, j) => {
        const id = idOf(r, b.el);
        r.kept.set(id, { sig: sigOf(b), y: b.y });
        const pad = b.pin ? 0 : PAD;
        parts.push({ id, x: 0, y: b.y - pad, w: W, h: b.h + pad * 2, pin: b.pin, z: zOf(b), img: cutOut(sh, sh.at[j] + PAD - pad, W, b.h + pad * 2, sc, 'image/webp').split(',')[1] });
      });
    } finally { lives.forEach((el) => el.classList.remove('nscr-live')); }
  }
  parts.push(...await liveParts(r, list, first));
  for (const el of r.lives) live.add(idOf(r, el));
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
      taps.push({ i: r.taps.length, x: er.left, y: b.pin ? er.top : er.top + scrollY, w: er.width, h: er.height, r: parseFloat(getComputedStyle(el).borderTopLeftRadius) || 0, pin: b.pin });
      r.taps.push(el);
    }
  }
  return { h: document.documentElement.scrollHeight, parts, gone, taps, top: list.find((b) => b.pin)?.h ?? 0 };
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
    if (!d || run !== r || busy(s)) { dirty = true; if (!shown) s.classList.remove('nscr-cap'); quietSince = 0; later(400); return; }
    if (first) {
      const bg = argb(getComputedStyle(document.body).backgroundColor);
      const grad = gradOf(s);
      await send('show', { bg, grad, w: innerWidth, h: d.h, y: scrollY, top: d.top, dpr: dpr(), rtl: document.documentElement.dir === 'rtl', parts: d.parts, taps: d.taps });
      shown = true;
      document.documentElement.classList.add('nscr');
    } else await send('update', { h: d.h, top: d.top, parts: d.parts, gone: d.gone, taps: d.taps });
    fails = 0;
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
  const y0 = s.getBoundingClientRect().top + scrollY;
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
    const { y } = await send<{ y: number }>('release', {});
    if (Math.abs(scrollY - y) > 0.5) scrollTo(0, y);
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
  if (m.type !== 'attributes' || m.attributeName !== 'class') return true;
  const a = new Set((m.oldValue ?? '').split(/\s+/).filter(Boolean)), b = new Set((m.target as Element).classList);
  for (const c of a) if (!b.has(c) && !OWN.has(c)) return true;
  for (const c of b) if (!a.has(c) && !OWN.has(c)) return true;
  return false;
}
const inLive = (n: Node) => !!(n instanceof Element ? n : n.parentElement)?.closest(LIVE);

function poke() {
  if (!run) return;
  dirty = true; quietSince = 0;
  // Its loops rest under the phone's pictures, so any change is the page's to show first (the phone again once quiet).
  if (shown) void giveBack();
  later(400);
}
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
  const onScroll = (e: { y: number }) => { if (shown && Math.abs(scrollY - e.y) > 0.5) scrollTo(0, e.y); };
  const m = mock();
  if (m) { m.on('tap', onTap); m.on('scroll', onScroll); } else {
    void Screen.addListener('tap', onTap).catch(failed);
    void Screen.addListener('scroll', onScroll).catch(failed);
  }
  // Anything laid over the screen (a sheet, a moment, a dialog), a theme or language change: the page first.
  new MutationObserver(poke).observe(document.body, { childList: true });
  new MutationObserver(poke).observe(document.documentElement, { subtree: true, attributes: true, attributeFilter: ['open'] });
  new MutationObserver(poke).observe(document.documentElement, { attributes: true, attributeFilter: ['lang', 'dir', 'data-theme'] });
  document.addEventListener('visibilitychange', poke);
  addEventListener('resize', poke);
}

/** Lets the phone scroll `screen` while it is shown and at rest; the cleanup gives the page back. */
export function nativeScreen(screen: HTMLElement): () => void {
  if (!screenOn()) return () => {};
  hook();
  if (run && run.screen !== screen) void giveBack(true);
  const r: Run = { screen, ids: new WeakMap(), next: 1, kept: new Map(), taps: [], lives: [] };
  run = r; dirty = true; quietSince = 0;
  const mo = new MutationObserver((recs) => {
    if (run !== r) return;
    const real = recs.filter(meaningful);
    if (!real.length) return;
    // Only a ticking piece's text: its picture again, the phone keeps the screen.
    if (shown && real.every((m) => inLive(m.target))) { if (!liveDirty) { liveDirty = true; requestAnimationFrame(() => void liveUpdate()); } return; }
    poke();
  });
  mo.observe(screen, { subtree: true, childList: true, characterData: true, attributes: true, attributeOldValue: true, attributeFilter: ['class', 'style', 'src', 'hidden', 'aria-checked', 'aria-pressed', 'value'] });
  // Layout that moves without a change in the page's markup (a picture or a font coming in): looked at again.
  const ro = new ResizeObserver(() => { if (run === r && !working && r.h !== undefined && screen.offsetHeight !== r.h) poke(); });
  ro.observe(screen);
  const onLoad = () => { if (run === r) poke(); };
  screen.addEventListener('load', onLoad, true);
  later(1200);
  return () => {
    mo.disconnect(); ro.disconnect(); screen.removeEventListener('load', onLoad, true);
    if (run !== r) return;
    void giveBack(true);
    run = null;
    clearTimeout(timer); timer = 0;
  };
}
