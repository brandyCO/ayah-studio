// The user's own character (else the default one) wearing a Hijri month's Devoted set, standing before that set's
// background disc: the Devoted page's hero (web and phone) and the joining moment. Shown only, never saved.
import { BG, DEFAULT, DEVOTED_SETS, bgDeco, figureSvg, parse, type Fig } from './figure';
import { h } from './dom';

const n = (x?: string) => Number((x ?? '').split(':')[1]);
export function devotedFig(month: number): Fig {
  const set = DEVOTED_SETS[month];
  const own = (() => { try { return localStorage.getItem('rankFigure'); } catch { return null; } })();
  const base = parse(own) ?? DEFAULT;
  return set ? { ...base, outfit: n(set[0]), hold: n(set[1]), bg: n(set[2]) } : base;
}

/** A w × h picture: the set's background disc behind, the character standing in front, holding the set's piece. */
export function devotedLookEl(f: Fig, w: number, hgt: number): HTMLElement {
  const box = h('div', { style: `position:relative;width:${w}px;height:${hgt}px` });
  const d = Math.min(w, hgt) * 0.92, [a, b] = BG[f.bg] ?? BG[0];
  box.innerHTML = `<svg viewBox="0 0 40 40" width="${d}" height="${d}" style="position:absolute;left:${(w - d) / 2}px;top:${hgt * 0.04}px">`
    + `<defs><linearGradient id="dvl${f.bg}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient>`
    + `<clipPath id="dvlc${f.bg}"><circle cx="20" cy="20" r="19"/></clipPath></defs>`
    + `<circle cx="20" cy="20" r="20" fill="#ffc83d"/><circle cx="20" cy="20" r="19" fill="url(#dvl${f.bg})"/><g clip-path="url(#dvlc${f.bg})">${bgDeco(f.bg, 20, 20, 19)}</g></svg>`
    + `<div style="position:absolute;inset:0">${figureSvg(f, { still: true })}</div>`;
  const s = box.querySelector('div svg'); s?.setAttribute('width', String(w)); s?.setAttribute('height', String(hgt));
  return box;
}

/** A month's background disc alone (gold rim), d × d: behind the Devoted page's live character and in its calendar.
 *  `dim` greys a month still to come. */
export function devotedDiscEl(bg: number, d: number, dim = false): SVGElement {
  const [a, b] = BG[bg] ?? BG[0];
  const box = h('div', {});
  box.innerHTML = `<svg viewBox="0 0 40 40" width="${d}" height="${d}">`
    + `<defs><linearGradient id="dvd${bg}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient>`
    + `<clipPath id="dvdc${bg}"><circle cx="20" cy="20" r="19"/></clipPath></defs>`
    + `<circle cx="20" cy="20" r="20" fill="${dim ? '#8a80a8' : '#ffc83d'}"/><circle cx="20" cy="20" r="19" fill="url(#dvd${bg})"/><g clip-path="url(#dvdc${bg})">${bgDeco(bg, 20, 20, 19)}</g>`
    + `${dim ? '<circle cx="20" cy="20" r="19" fill="#1c1240" fill-opacity=".62"/>' : ''}</svg>`;
  return box.firstElementChild as SVGElement;
}
