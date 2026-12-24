// A character piece as a picture for a tile: an animal alone and large, a background as the disc behind the bust,
// anything worn shown on the given character (cropped to the head or the glasses where it is small; a held thing in the
// whole character's hands). Shared by the wardrobe's collection and the look on a player's profile.
import type { Fig } from '../../ui/figure';

type Art = (f: Fig, id: string, A: number, o?: { locked?: boolean; dark?: boolean }) => HTMLElement;
let made: Promise<Art> | null = null;
/** The drawing function, once its modules are in (a picture's maker must draw at once).
 *  `locked`: the same picture in grey, every detail still there (like a locked award), so it reads at 48 px. */
export const pieceArts = (): Promise<Art> => (made ??= Promise.all([import('../../ui/figure'), import('../../ui/animals'), import('../../ui/pieceView')])
  .then(([{ figureSvg, bustMarkup, wearing }, { ANIMALS }, { pieceView }]) => (f, id, A, o = {}) => {
  const [slot, v] = id.split(':');
  const box = document.createElement('span');
  const shade = o.locked ? `filter:grayscale(1)${o.dark ? ' brightness(.8)' : ' contrast(.8)'};opacity:${o.dark ? 0.55 : 0.62};` : '';
  box.style.cssText = `display:block;width:${A}px;height:${A}px;${shade}`;
  if (slot === 'pet') {
    const ns = 'http://www.w3.org/2000/svg';
    const svg = document.createElementNS(ns, 'svg');
    svg.setAttribute('width', String(A)); svg.setAttribute('height', String(A));
    svg.innerHTML = `<g>${ANIMALS[Number(v)]?.art() ?? ''}</g>`;
    // Measured in the page once, so every animal fills its tile whatever its own units.
    const host = document.createElement('div');
    host.style.cssText = 'position:fixed;left:-9999px;top:0;visibility:hidden';
    host.append(svg); document.body.append(host);
    let bb = { x: -50, y: -100, width: 100, height: 100 };
    try { const r = (svg.firstElementChild as SVGGElement).getBBox(); if (r.width && r.height) bb = r; } catch { /* keep the guess */ }
    host.remove();
    const s = Math.max(bb.width, bb.height) * 1.12, cx = bb.x + bb.width / 2, foot = bb.y + bb.height;
    svg.setAttribute('viewBox', `${cx - s / 2} ${foot - s * 0.95} ${s} ${s}`);
    svg.insertAdjacentHTML('afterbegin', `<ellipse cx="${cx}" cy="${foot}" rx="${bb.width * 0.42}" ry="${s * 0.035}" fill="#000" opacity=".14"/>`);
    svg.style.cssText = 'display:block;width:100%;height:100%';
    box.append(svg);
    return box;
  }
  const g = wearing(f, id);
  if (slot === 'bg') { box.innerHTML = `<svg viewBox="2 2 36 36" width="${A}" height="${A}" style="display:block">${bustMarkup(g, 18)}</svg>`; return box; }
  // A held thing shows in the whole character's hands (the hand crops sat off centre on the new character).
  const crop = slot === 'hold' ? undefined : pieceView(g, slot, false);
  const svg = figureSvg(g, { still: true });
  box.innerHTML = crop ? svg.replace('viewBox="0 0 200 262"', `viewBox="${crop}"`) : svg;
  const el = box.firstElementChild as SVGElement | null;
  el?.setAttribute('style', 'display:block;width:100%;height:100%');
  el?.setAttribute('preserveAspectRatio', 'xMidYMax meet');
  return box;
}));
