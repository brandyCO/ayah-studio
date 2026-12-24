// A badge in a row or on a shelf (Goals claim rows, Stats, profiles): the family's shaped award with its cast
// (ui/awardSet.ts) fitted in a square slot so rows keep their height, else the family's medal. A tier not won yet is the
// family's shape in grey with its goal on the foot.
import type { BadgeDef } from '../../data/badges';
import { locale } from '../../i18n';
import { drawn, drawnLater, look } from './base';

/** The picture's key, `size` px square; `later`: drawn in a quiet moment (rows below the fold). */
export async function awardPic(def: BadgeDef, earned: boolean, size: number, later = false): Promise<string> {
  const [m, a] = await Promise.all([import('../../ui/badge'), import('../../ui/awardSet')]);
  const draw = a.AWARDS[def.fam], dark = look().dark, put = later ? drawnLater : drawn;
  // The award is drawn when its turn comes (lazy), so a screen full of them opens at once on its first visit too.
  if (!draw) return put(`bdg:${def.tier}:${def.icon}:${earned}:${size}`, () => m.badgeArt(def.tier, def.icon, earned, size, true), size, size);
  const w = Math.round((size * a.AWARD_BOX.w) / a.AWARD_BOX.h);
  return put(`awd:${a.AWARD_VERSION}:${def.id}:${earned}:${size}:${dark ? 1 : 0}`, () => {
    const box = document.createElement('div');
    box.style.cssText = `width:${size}px;height:${size}px;display:flex;align-items:center;justify-content:center`;
    const el = draw({ step: def.step, earned, num: new Intl.NumberFormat(locale()).format(def.need), w, h: size, dark });
    el.setAttribute('width', String(w)); el.setAttribute('height', String(size));
    box.append(el);
    return box;
  }, size, size, false, true);
}
