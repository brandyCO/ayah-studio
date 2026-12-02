// The Learn path scrolled by the phone (going native, owner 2026-12-02: "and path?"). The path is handed to the Screen
// plugin (screenNative.ts) as pictures of its own pieces, each drawn tight round what it shows: a unit's banner, each
// step with its ring, START bubble, trail and caption, a chest, a Hifz badge, a fold, a gate. A row strip would cut a
// ring or a bubble reaching past its row, and the screen's dawn gradient, drawn whole, would be a picture as tall as
// the path: it is drawn tiny and stretched (a gradient stretched is the same gradient). The people, the living
// pictures and the user's character beside a step are the phone's own (StageView, which follows the Screen's scroll):
// what the page changes in them is no reason to take the screen back.
import type { Piece, Plan } from './screenNative';
import { dpr } from './stage';

/** Room round a piece's own box for its shadow and chunky bottom edge. */
const EDGE = 12;
/** Pieces the path holds inside these: looked into, not drawn whole. */
const INTO = '.lp-list, .lp-unit, .lp-steps';
/** Drawn by the phone itself (StageView): not in the pictures, their changes not a reason to show the page. */
const OWN = '.lp-deco:not(.lp-scene.locked), .fg-actor, .lp-buddy';

/** The box a piece and everything in it covers (a ring or bubble reaching out of it), in page px. */
function extent(el: HTMLElement): { x: number; y: number; w: number; h: number } {
  const r = el.getBoundingClientRect();
  let x0 = r.left, y0 = r.top, x1 = r.right, y1 = r.bottom;
  for (const d of el.querySelectorAll<HTMLElement | SVGElement>('*')) {
    if (d.closest(OWN)) continue;
    const q = d.getBoundingClientRect();
    if (q.width < 0.5 || q.height < 0.5) continue;
    x0 = Math.min(x0, q.left); y0 = Math.min(y0, q.top); x1 = Math.max(x1, q.right); y1 = Math.max(y1, q.bottom);
  }
  x0 = Math.max(0, x0 - EDGE); x1 = Math.min(innerWidth, x1 + EDGE);
  return { x: x0, y: y0 - EDGE + scrollY, w: x1 - x0, h: y1 - y0 + EDGE * 2 };
}

function pieces(s: HTMLElement): Piece[] {
  const out: Piece[] = [];
  const sr = s.getBoundingClientRect();
  // The screen's own dawn gradient, alone and tiny (stretched by the phone).
  out.push({ el: s, x: sr.left, y: sr.top + scrollY, w: sr.width, h: sr.height, box: { x: sr.left, y: sr.top + scrollY, w: sr.width, h: sr.height }, shallow: true, scale: 0.06, z: 0 });
  // The sun and hills behind the top of the path: soft shapes, half the phone's pixels are plenty.
  const sky = s.querySelector<HTMLElement>(':scope > .lp-scenery');
  if (sky) { const q = sky.getBoundingClientRect(); const b = { x: q.left, y: q.top + scrollY, w: q.width, h: q.height }; out.push({ el: sky, ...b, box: b, scale: Math.max(1, dpr() / 2), z: 0.5 }); }
  const walk = (parent: Element) => {
    for (const el of parent.children as HTMLCollectionOf<HTMLElement>) {
      if (el.matches(INTO)) { walk(el); continue; }
      const cs = getComputedStyle(el);
      if (cs.display === 'none' || el.matches(OWN)) continue;
      const q = el.getBoundingClientRect();
      if (q.height < 1) continue;
      out.push({ el, ...extent(el), box: { x: q.left, y: q.top + scrollY, w: q.width, h: q.height }, z: 1 });
    }
  };
  const list = s.querySelector(':scope > .lp-list');
  if (list) walk(list);
  return out;
}

/** The dock above the tab bar (Continue, today's lessons ring): stays put while the path scrolls. */
export const pathPlan: Plan = { pieces, own: OWN, fixed: ':scope > .lp-dock' };
