// The user's own character cheering, as a picture for the kit (Duolingo's end screens: the character celebrates with you).
import { drawn } from './base';
import { figureSvg, parse as parseFig } from '../../ui/figure';

/** The character this device last saved (as actor.ts myFigureCode, without loading the actor). */
export function myCode(): string | null {
  try { return localStorage.getItem('rankFigure'); } catch { return null; }
}

/** Key of a w×h picture of the user's character cheering, or '' when they have none (`first`: ahead of the pictures
 *  waiting to be drawn, for a sheet opening now). */
export async function cheerArt(w: number, h: number, code = myCode(), first = false): Promise<string> {
  const f = code ? parseFig(code) : null;
  if (!f) return '';
  return drawn(`cheer:${code}:${w}x${h}`, () => {
    const d = document.createElement('div'); d.style.cssText = `width:${w}px;height:${h}px`;
    d.innerHTML = figureSvg(f, { still: true, cheer: true });
    const g = d.firstElementChild as SVGElement | null; g?.setAttribute('width', String(w)); g?.setAttribute('height', String(h));
    return d;
  }, w, h, first);
}
