// A badge in a row or on a shelf (Goals claim rows, Stats, profiles): the family's shaped award with its cast
// (ui/awardSet.ts) fitted in a square slot so rows keep their height, else the family's medal. A tier not won yet is the
// family's shape in grey with its goal on the foot.
import type { BadgeDef } from '../../data/badges';
import { locale } from '../../i18n';
import { colN, hasArt, type N } from '../nativeUi';
import { drawn, drawnLater, img, look } from './base';

/** The picture's key, `size` px square; `later`: drawn in a quiet moment (rows below the fold); `bare`: without the number
 *  on its foot (badges overlapping in one strip, where the numbers ran together). */
export async function awardPic(def: BadgeDef, earned: boolean, size: number, later = false, bare = false): Promise<string> {
  const [m, a] = await Promise.all([import('../../ui/badge'), import('../../ui/awardSet')]);
  const draw = a.AWARDS[def.fam], dark = look().dark, put = later ? drawnLater : drawn;
  // The award is drawn when its turn comes (lazy), so a screen full of them opens at once on its first visit too.
  if (!draw) return put(`bdg:${def.tier}:${def.icon}:${earned}:${size}`, () => m.badgeArt(def.tier, def.icon, earned, size, true), size, size);
  const w = Math.round((size * a.AWARD_BOX.w) / a.AWARD_BOX.h);
  return put(`awd:${a.AWARD_VERSION}:${def.id}:${earned}:${size}:${dark ? 1 : 0}${bare ? ':b' : ''}`, () => {
    const box = document.createElement('div');
    box.style.cssText = `width:${size}px;height:${size}px;display:flex;align-items:center;justify-content:center`;
    const el = draw({ step: def.step, earned, num: bare && earned ? null : new Intl.NumberFormat(locale()).format(def.need), w, h: size, dark });
    el.setAttribute('width', String(w)); el.setAttribute('height', String(size));
    box.append(el);
    return box;
  }, size, size, false, true, true);
}

/** The drawing over its family's plain shape (ui/awardArt.ts AWARD_SHAPES): the shape is drawn first and in a moment,
 *  so a screen never shows empty badge slots while the drawings fill in (coordinator 24 Dec); once the phone keeps the
 *  drawing, the drawing alone. */
export function overShape(artKey: string, shapeKey: string, w: number, h: number, o: Partial<N> = {}): N | null {
  if (!shapeKey || hasArt(artKey)) return img(artKey, w, h, o);
  return colN({ w, h, ...o }, img(shapeKey, w, h, { abs: [0, null, null, 0] }), img(artKey, w, h, { abs: [0, null, null, 0] }));
}
/** A family's plain shape as a picture key (`size` px square like awardPic, or `w` x `h` for an Achievements tile), '' when
 *  the family keeps its medal; `first` (default): to the front of the queue. */
export async function shapePic(def: BadgeDef, earned: boolean, w: number, h: number, square = false, first = true): Promise<string> {
  const a = await import('../../ui/awardSet');
  const draw = a.AWARD_SHAPES_OF[def.fam], dark = look().dark;
  if (!draw) return '';
  const bw = square ? Math.round((h * a.AWARD_BOX.w) / a.AWARD_BOX.h) : w;
  return drawn(`aws:${a.AWARD_VERSION}:${def.fam}:${earned ? def.step : 'l'}:${w}x${h}:${dark ? 1 : 0}`, () => {
    const box = document.createElement('div');
    box.style.cssText = `width:${w}px;height:${h}px;display:flex;align-items:center;justify-content:center`;
    const el = draw({ step: def.step, earned, num: null, w: bw, h, dark });
    el.setAttribute('width', String(bw)); el.setAttribute('height', String(h));
    box.append(el);
    return box;
  }, w, h, first, false, true);
}
/** awardPic over its plain shape, as a node `size` px square. */
export async function awardImg(def: BadgeDef, earned: boolean, size: number, later = false, bare = false, o: Partial<N> = {}): Promise<N | null> {
  const [k, sk] = await Promise.all([awardPic(def, earned, size, later, bare), shapePic(def, earned, size, size, true)]);
  return overShape(k, sk, size, size, o);
}
