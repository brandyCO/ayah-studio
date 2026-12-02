// Native characters on every screen (owner 2026-12-02, "Do that": step 2 of going native): actor.ts hands any
// character that is not in a full-screen moment to the native stage (stageActor.ts) and this file keeps it in its
// place. The phone's layer sits over the whole page, so it may only draw a character whose place is settled and
// clear: while the place moves (the page scrolls, a step rises, a card slides) or something fixed lies over it (a
// sheet, a dialog, a sticky bar), the page shows the character's still picture there instead, and the phone takes
// over again with a short cross-fade once it has stood still for a few frames. Where its scrolling box or the tab bar
// cut it, the phone cuts it the same way (`clip`). Nothing is asked of the phone while nothing changes.
import { stageActor, type StageActor } from './stageActor';
import type { Rect } from './stage';
import { onCover, skipped } from '../ui/stageHost';

interface W {
  a: StageActor; el: HTMLElement; ph: Element;
  io: boolean; was: boolean; ready: boolean; shown: boolean; on: boolean;
  last: Rect | null; still: number; slow: number; check: number; boxes: Element[] | null; clip: Rect | null; sent: string;
}
const byEl = new Map<Element, W>();
let seen: IntersectionObserver | null = null, raf = 0, hooked = false;

/** A character drawn by the phone on an ordinary screen, or null without a character code. */
export function autoActor(cls: string, code: string | null): StageActor | null {
  const a = stageActor(`${cls} fg-auto`, code);
  if (!a) return null;
  const w: W = { a, el: a.el, ph: a.el.querySelector('.fg-ph')!, io: false, was: false, ready: false, shown: false, on: false, last: null, still: 0, slow: 0, check: 0, boxes: null, clip: null, sent: '' };
  byEl.set(a.el, w);
  void a.ready.then(() => { w.ready = true; kick(); });
  seen ??= new IntersectionObserver((es) => {
    for (const e of es) { const x = byEl.get(e.target); if (x) x.io = e.isIntersecting; }
    kick();
  });
  seen.observe(a.el);
  if (!hooked) {
    hooked = true;
    onCover(recheck);
    document.addEventListener('visibilitychange', recheck);
    // A sheet or dialog opening, a layer added to the page: looked at again at once (not a frame late).
    const mo = new MutationObserver(recheck);
    mo.observe(document.documentElement, { subtree: true, attributes: true, attributeFilter: ['open'] });
    mo.observe(document.body, { childList: true });
  }
  kick();
  return a;
}

function kick() { if (!raf && byEl.size) raf = requestAnimationFrame(frame); }
function recheck() { byEl.forEach((w) => { w.check = 0; }); kick(); }

/** Tells the phone its place, only when it or its clip changed since last told. */
function place(w: W, r: Rect, c: Rect | null) {
  const k = [r.x, r.y, r.w, c?.x, c?.y, c?.w, c?.h].map((v) => (v === undefined ? '' : Math.round(v * 2))).join();
  w.clip = c;
  if (k === w.sent) return;
  w.sent = k;
  w.a.clip(c);
  w.a.follow();
}
function turn(w: W, on: boolean) {
  if (on === w.on) return;
  w.on = on;
  w.el.classList.toggle('nat-on', on);
  if (on && !w.shown) { w.shown = true; w.a.clip(w.clip); w.a.show(); w.sent = ''; return; }
  if (on && w.last) place(w, w.last, w.clip);
  w.a.see(on);
}

const moved = (a: Rect, b: Rect) => Math.abs(a.x - b.x) > 0.4 || Math.abs(a.y - b.y) > 0.4 || Math.abs(a.w - b.w) > 0.4;

function frame() {
  raf = 0;
  let any = false;
  const now = performance.now();
  for (const w of [...byEl.values()]) {
    if (!w.el.isConnected) {
      // Made but not placed yet: wait; placed once and gone: forgotten by the phone.
      if (w.was) { byEl.delete(w.el); seen!.unobserve(w.el); w.a.hide(0, 0); }
      continue;
    }
    w.was = true;
    if (!w.io || !w.ready || document.hidden || skipped(w.el)) { turn(w, false); w.last = null; continue; }
    any = true;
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

/** The boxes that cut what is inside them (scrolling or clipping), from the character up. */
function boxesOf(w: W): Element[] {
  if (w.boxes) return w.boxes;
  const out: Element[] = [];
  for (let e = w.el.parentElement; e && e !== document.body; e = e.parentElement) {
    const s = getComputedStyle(e);
    if (s.overflowX !== 'visible' || s.overflowY !== 'visible' || s.contain.includes('paint')) out.push(e);
    if (s.position === 'fixed') break;
  }
  return (w.boxes = out);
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
