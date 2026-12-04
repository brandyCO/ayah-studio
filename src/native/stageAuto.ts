// Native characters on every screen (owner 2026-12-02, "Do that": step 2 of going native): actor.ts hands any
// character that is not in a full-screen moment to the native stage (stageActor.ts) and this file keeps it in its
// place. The phone's layer sits over the whole page, so it may only draw a character whose place is settled and
// clear.
//
// A character in the page's own flow (the page itself scrolls it, nothing fixed or scrolling round it) is pinned to
// the page (`doc`): the phone reads the page's scroll every frame and moves it with the page, a fling included, so
// scrolling never swaps it for its still picture (Marwan 2026-12-02: "characters jump when scrolling"). It may draw
// only between the bars fixed at the window's top and bottom. A jump of its place in the page (the page above it
// changed size) is followed at once; only a place that keeps moving (a card sliding, a step rising) shows the still
// picture until it settles.
//
// Anywhere else (a sheet, a box that scrolls on its own) it is placed in window coordinates: while the place moves
// or something fixed lies over it, the page shows the character's still picture there instead, and the phone takes
// over again with a short cross-fade once it has stood still for a few frames. Where its scrolling box or the tab bar
// cut it, the phone cuts it the same way (`clip`). Nothing is asked of the phone while nothing changes.
import { stageActor, type StageActor } from './stageActor';
import type { Rect } from './stage';
import { onCover, skipped, skippedNative } from '../ui/stageHost';
import { kitTop } from './kitTop';

interface W {
  a: StageActor; el: HTMLElement; ph: Element;
  io: boolean; was: boolean; ready: boolean; shown: boolean; on: boolean;
  last: Rect | null; still: number; slow: number; check: number; boxes: Element[] | null; clip: Rect | null; sent: string;
  /** Pinned to the page (null: not looked at yet), and how many frames in a row its place in the page moved. */
  doc: boolean | null; run: number;
}
const byEl = new Map<Element, W>();
let seen: IntersectionObserver | null = null, raf = 0, hooked = false;
/** The part of the window between the bars fixed at its top and bottom, looked at once a frame when needed. */
let view: Rect | null = null, viewAt = -1, frameNo = 0;

/** A character drawn by the phone on an ordinary screen, or null without a character code. */
export function autoActor(cls: string, code: string | null): StageActor | null {
  const a = stageActor(`${cls} fg-auto`, code);
  if (!a) return null;
  const w: W = { a, el: a.el, ph: a.el.querySelector('.fg-ph')!, io: false, was: false, ready: false, shown: false, on: false, last: null, still: 0, slow: 0, check: 0, boxes: null, clip: null, sent: '', doc: null, run: 0 };
  byEl.set(a.el, w);
  void a.ready.then(() => { w.ready = true; kick(); });
  // Taken over a screen's height before it scrolls into view, so the hand-over happens off screen.
  seen ??= new IntersectionObserver((es) => {
    for (const e of es) { const x = byEl.get(e.target); if (x) x.io = e.isIntersecting; }
    kick();
  }, { rootMargin: '100% 0px' });
  seen.observe(a.el);
  if (!hooked) {
    hooked = true;
    onCover(recheck);
    document.addEventListener('visibilitychange', recheck);
    addEventListener('kit-top', recheck);
    // A sheet or dialog opening, a layer added to the page: looked at again at once (not a frame late).
    const mo = new MutationObserver(recheck);
    mo.observe(document.documentElement, { subtree: true, attributes: true, attributeFilter: ['open'] });
    mo.observe(document.body, { childList: true });
  }
  kick();
  return a;
}

function kick() { if (!raf && byEl.size) raf = requestAnimationFrame(frame); }
function recheck() { byEl.forEach((w) => { w.check = 0; }); viewAt = -1; kick(); }

/** Tells the phone its place, only when it or its clip changed since last told. */
function place(w: W, r: Rect, c: Rect | null, v: Rect | null = null) {
  const k = [r.x, r.y, r.w, c?.x, c?.y, c?.w, c?.h, v?.y, v?.h].map((x) => (x === undefined ? '' : Math.round(x * 2))).join();
  w.clip = c;
  if (k === w.sent) return;
  w.sent = k;
  w.a.clip(c);
  if (w.doc) w.a.pin(true, v);
  w.a.follow();
}
function turn(w: W, on: boolean) {
  if (on === w.on) return;
  w.on = on;
  w.el.classList.toggle('nat-on', on);
  if (on && !w.shown) { w.shown = true; w.a.clip(w.clip); if (w.doc) w.a.pin(true, view); w.a.show(); w.sent = ''; return; }
  if (on && w.last) place(w, w.last, w.clip, view);
  w.a.see(on);
}

function frame() {
  raf = 0;
  frameNo++;
  let any = false;
  const now = performance.now();
  for (const w of [...byEl.values()]) {
    if (!w.el.isConnected) {
      // Made but not placed yet: wait; placed once and gone: forgotten by the phone.
      if (w.was) { byEl.delete(w.el); seen!.unobserve(w.el); w.a.hide(0, 0); }
      continue;
    }
    w.was = true;
    if (w.doc === null) { boxesOf(w); w.a.pin(!!w.doc, null); }
    if (!w.io || !w.ready || document.hidden || hidden(w)) { turn(w, false); w.last = null; continue; }
    any = true;
    if (w.doc) { docFrame(w); continue; }
    const r = w.ph.getBoundingClientRect(), rc = { x: r.left, y: r.top, w: r.width, h: r.height };
    const d = w.last ? Math.max(Math.abs(rc.x - w.last.x), Math.abs(rc.y - w.last.y), Math.abs(rc.w - w.last.w)) : Infinity;
    w.last = rc;
    if (d > 0.4) {
      w.still = 0;
      // A big move (a scroll, a slide): the still picture until it settles. A slow drift that goes on (a card that
      // floats, a sway): the phone follows it, a frame behind, which shows at a few pixels a frame at most.
      if (d > 3) { w.slow = 0; w.check = 0; turn(w, false); continue; }
      w.slow ||= now;
      if (now - w.slow < 1200) { w.check = 0; turn(w, false); continue; }
    } else if (++w.still < 5) { if (!w.slow) continue; } else w.slow = 0;
    // Where may it draw, and is anything fixed over it? Looked at again a few times a second.
    if (w.check-- > 0) { if (w.on && d > 0.4) place(w, rc, w.clip); continue; }
    w.check = 15;
    const clip = clipOf(w, rc);
    const free = !!clip && clear(w, rc, clip);
    if (free && w.on) place(w, rc, clip); else w.clip = clip;
    turn(w, free);
  }
  if (any) raf = requestAnimationFrame(frame);
}

/** Not drawn: under a moment or a full-page sheet, on a kept screen. A screen the phone scrolls (screenNative.ts
 *  `.nscr-cap`) keeps its characters pinned to the page: the phone moves them with its own scroll (StageView reads
 *  ScreenPlugin's), so the pictures of the screen leave their place empty and they go on living over them. */
function hidden(w: W): boolean {
  const top = kitTop(); // a screen the phone draws lies over the page: only its own page's characters
  if (top && !top.contains(w.el)) return true;
  return w.doc ? skippedNative(w.el) : skipped(w.el);
}

/** A character pinned to the page: its place in the page (window place + scroll), which a scroll does not change. */
function docFrame(w: W) {
  const r = w.ph.getBoundingClientRect(), rc = { x: r.left, y: r.top, w: r.width, h: r.height };
  const dc = { x: rc.x + scrollX, y: rc.y + scrollY, w: rc.w, h: rc.h };
  const d = w.last ? Math.max(Math.abs(dc.x - w.last.x), Math.abs(dc.y - w.last.y), Math.abs(dc.w - w.last.w)) : Infinity;
  w.last = dc;
  if (d > 0.4) {
    w.still = 0;
    w.run++;
    // One jump (the page above it changed size, a unit came into being): the phone jumps with it. A place that goes
    // on moving (a slide, a rising step): the still picture until it settles; a slow sway is followed.
    if (d !== Infinity && w.run === 1 && w.on) { place(w, dc, w.clip, view); return; }
    if (d > 3 || d === Infinity) { w.slow = 0; w.check = 0; turn(w, false); return; }
    w.slow ||= performance.now();
    if (performance.now() - w.slow < 1200) { w.check = 0; turn(w, false); return; }
  } else {
    w.run = 0;
    if (++w.still < 2) { if (!w.slow) return; } else w.slow = 0;
  }
  if (w.check-- > 0) { if (w.on && d > 0.4) place(w, dc, w.clip, view); return; }
  w.check = 8;
  const v = viewNow();
  const clip = docClipOf(w);
  const free = !!v && clip !== undefined && clearAt(w, rc, v);
  w.clip = clip ?? null;
  if (free && w.on) place(w, dc, w.clip, v);
  turn(w, free);
}

/** Pinned to the page when nothing between it and the page fixes it, makes it stick or scrolls it on its own. */
function boxesOf(w: W): Element[] {
  if (w.boxes) return w.boxes;
  const out: Element[] = [];
  let doc = true;
  for (let e = w.el.parentElement; e && e !== document.body; e = e.parentElement) {
    const s = getComputedStyle(e);
    if (s.overflowX !== 'visible' || s.overflowY !== 'visible' || s.contain.includes('paint')) out.push(e);
    if (/auto|scroll/.test(s.overflowX + s.overflowY) || s.position === 'sticky') doc = false;
    if (s.position === 'fixed' || e.tagName === 'DIALOG') { doc = false; break; }
  }
  w.doc = doc;
  w.el.classList.toggle('fg-doc', doc);
  return (w.boxes = out);
}

/** Where a pinned character may draw in the page: inside the boxes that cut it (they move with the page), null for
 *  anywhere, undefined when none of it would show. */
function docClipOf(w: W): Rect | null | undefined {
  let x0 = -1e6, y0 = -1e6, x1 = 1e6, y1 = 1e6;
  const bs = boxesOf(w);
  if (!bs.length) return null;
  for (const b of bs) {
    const q = b.getBoundingClientRect();
    x0 = Math.max(x0, q.left + scrollX); y0 = Math.max(y0, q.top + scrollY); x1 = Math.min(x1, q.right + scrollX); y1 = Math.min(y1, q.bottom + scrollY);
  }
  if (x1 - x0 < 1 || y1 - y0 < 1) return undefined;
  return { x: x0, y: y0, w: x1 - x0, h: y1 - y0 };
}

/** The window less the bars fixed at its top (a screen's top bar) and bottom (the tab bar, a dock, a Continue). */
function viewNow(): Rect | null {
  if (viewAt === frameNo) return view;
  viewAt = frameNo;
  let top = 0, bot = innerHeight;
  const bar = (x: number, y: number) => {
    for (let e = document.elementFromPoint(x, y); e && e !== document.body; e = e.parentElement) {
      const p = getComputedStyle(e).position;
      if (p === 'fixed' || p === 'sticky') return e.getBoundingClientRect();
    }
    return null;
  };
  for (const fx of [0.12, 0.5, 0.88]) {
    const t = bar(innerWidth * fx, 2);
    if (t && t.top <= 4 && t.bottom < innerHeight / 2) top = Math.max(top, t.bottom);
    const b = bar(innerWidth * fx, innerHeight - 2);
    if (b && b.bottom >= innerHeight - 4 && b.top > innerHeight / 2) bot = Math.min(bot, b.top);
  }
  const tab = document.querySelector('nav.tabbar');
  if (tab) { const q = tab.getBoundingClientRect(); if (q.height > 0 && q.top > innerHeight / 2) bot = Math.min(bot, q.top); }
  view = bot - top < 1 ? null : { x: 0, y: top, w: innerWidth, h: bot - top };
  return view;
}

/** Nothing over a pinned character where it shows now (off screen it is not looked at: the phone cuts it there). */
function clearAt(w: W, r: Rect, v: Rect): boolean {
  if (r.y > v.y + v.h || r.y + r.h < v.y) return !document.querySelector('dialog[open]') || ownDialog(w);
  return clear(w, r, v);
}
function ownDialog(w: W): boolean {
  for (const d of document.querySelectorAll('dialog[open]')) if (!d.contains(w.el)) return false;
  return true;
}

/** Where the phone may draw it: the window, its clipping boxes, above the tab bar (null when none of it shows). */
function clipOf(w: W, r: Rect): Rect | null {
  let x0 = 0, y0 = 0, x1 = innerWidth, y1 = innerHeight;
  for (const b of boxesOf(w)) {
    const q = b.getBoundingClientRect();
    x0 = Math.max(x0, q.left); y0 = Math.max(y0, q.top); x1 = Math.min(x1, q.right); y1 = Math.min(y1, q.bottom);
  }
  const tab = document.querySelector('nav.tabbar');
  if (tab && !tab.contains(w.el)) {
    const q = tab.getBoundingClientRect();
    if (q.height > 0 && q.top < y1 && q.top > y0) y1 = q.top;
  }
  if (x1 - x0 < 1 || y1 - y0 < 1) return null;
  if (r.x + r.w < x0 || r.x > x1 || r.y + r.h < y0 || r.y > y1) return null;
  return { x: x0, y: y0, w: x1 - x0, h: y1 - y0 };
}

/** Whether nothing lies over it: no dialog it is not in, nothing fixed or sticky over its head, middle or feet. */
function clear(w: W, r: Rect, c: Rect): boolean {
  const own = w.el.closest('dialog');
  for (const d of document.querySelectorAll('dialog[open]')) {
    if (d.contains(w.el)) continue;
    if (!own || own.compareDocumentPosition(d) & Node.DOCUMENT_POSITION_FOLLOWING) return false;
  }
  const cx = Math.min(c.x + c.w - 1, Math.max(c.x + 1, r.x + r.w / 2));
  for (const fy of [0.2, 0.55, 0.9]) {
    const y = r.y + r.h * fy;
    if (y < c.y || y > c.y + c.h) continue;
    const hit = document.elementFromPoint(cx, y);
    if (!hit || hit === w.el || w.el.contains(hit) || hit.contains(w.el)) continue;
    for (let e: Element | null = hit; e && !e.contains(w.el); e = e.parentElement) {
      const p = getComputedStyle(e).position;
      if (p === 'fixed' || p === 'sticky') return false;
      if (e.tagName === 'DIALOG') return false;
    }
  }
  return true;
}
