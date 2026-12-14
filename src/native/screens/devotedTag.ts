// The one Devoted mark (owner decision 2026-12-13: "everything in Devoted is locked for Devoted and tagged Devoted"):
// every Devoted perk, outfit and personality is shown in full colour wherever it lives, with the violet Devoted tag and,
// for someone without Devoted, a lock. A tap on a locked one opens askDevoted(): the thing itself, one line, and a way to
// the Devoted page. That sheet is opened only by the user's own tap, so it is not an offer and does not count against the
// offer rules (data/offers.ts).
import { colN, row, type N } from '../nativeUi';
import { iconArt, img, lightStarK, svgArt, tx } from './base';
import { devotedCrest, dvTierOf, type DvTier } from '../../ui/devotedCrest';
import { nativeSheet } from '../kit';
import { bigBtn } from './dialogs';
import { dvt } from '../../i18n/devoted';
import { devoted, isDevoted } from '../../data/devoted';
import { feel } from '../../haptics';

export const DV_VIOLET = '#ff7c4dff', DV_EDGE = '#ff5b34d6', DV_GOLD = '#ffffc83d';
const WHITE = '#ffffffff';

/** The pictures the tag and lock need, made once (a screen awaits this before it lays out). */
export interface DevotedArt { star: string; lock: string }
let art: Promise<DevotedArt> | null = null;
export const devotedArt = (): Promise<DevotedArt> =>
  (art ??= Promise.all([lightStarK(14), iconArt('lock', 12, WHITE)]).then(([star, lock]) => ({ star, lock })));

/** Devoted's badge as art (ui/devotedCrest.ts): the member badge beside a name, the page's hero, the top bar. Drawn at
 *  its exact pixel size (14 / 16 / 20 / 22 / 28 …); 18 px and under is the plain small version, without the shine. */
export const crestArt = (size: number, tier: DvTier = myTier()) =>
  svgArt(`dvcrest${size}t${tier}`, devotedCrest(size <= 18, `dvc${size}t${tier}`, tier), size, size, '#ffffffff', '0 0 100 100');
/** How long this account has been Devoted, as the moon shows it (3 / 6 / 12 months; my_devoted().months). */
export const myTier = (): DvTier => dvTierOf(devoted().months ?? 0);
/** A soft light passes over a badge every 7 s (kit `sheen`: Android NativeUi, iPhone NativeUiPlugin; none with animations
 *  off / Reduce Motion, and only while it is on screen). The key is this app run's, so the first pass comes a second
 *  after the badge first shows. No flip or spin (Marwan 2026-12-14). */
export const SHEEN_KEY = `dvsheen:${Date.now().toString(36)}`;

/** The member badge others see beside a name (rank_face.dv, dvm months): the badge and, where there is room, the words
 *  "Devoted member". */
export async function memberBadge(L: { text: string }, small: boolean, months?: number): Promise<N> {
  const tier = months === undefined ? myTier() : dvTierOf(months);
  const k = await crestArt(small ? 16 : 22, tier);
  if (small) return img(k, 16, 16, { label: dvt('dv.member') })!;
  return row({ p: [3, 10, 3, 5], r: 99, gap: 5, al: 'c', fit: true, bg: alpha(DV_VIOLET, 0.24), bd: [1.5, alpha(DV_GOLD, 0.7)], label: dvt('dv.member') },
    img(k, 22, 22, { anim: 'sheen', k: `${SHEEN_KEY}:badge` }), tx(dvt('dv.member'), 12, L.text, { wt: 900 }));
}
const alpha = (c: string, a: number) => `#${Math.round(a * 255).toString(16).padStart(2, '0')}${c.slice(3)}`;

/** The tag: the Light star on violet and the word Devoted. Small sits on tiles, otherwise beside a title. */
export function devotedTag(a: DevotedArt, small = false): N {
  const z = small ? 10 : 12;
  return row({ p: small ? [2, 7, 2, 6] : [3, 9, 3, 8], r: 99, fit: true, gap: 4, al: 'c', bg: DV_VIOLET, edge: [2, DV_EDGE] },
    img(a.star, small ? 10 : 12), tx(dvt('dv.tag'), z, WHITE, { wt: 900, ln: 1 }));
}

/** The lock, a round violet badge for the corner of a tile (only while Devoted is off). */
export function devotedLock(a: DevotedArt, size = 24, pos: [number | null, number | null, number | null, number | null] = [null, -2, 0, null]): N | null {
  if (isDevoted()) return null;
  return colN({ abs: pos, w: size, h: size, r: size / 2, bg: DV_VIOLET, edge: [2, DV_EDGE], al: 'c', jc: 'c' }, img(a.lock, Math.round(size * 0.5)));
}

let asking = false;
/** What a tap on something locked opens: its picture, "Part of Devoted", one line and Try Devoted free / Not now. */
export function askDevoted(name: string, pic?: { k: string; w: number; h: number }, onClose?: () => void) {
  if (asking) return;
  asking = true;
  feel('tap');
  void devotedArt().then((a) => {
    nativeSheet((tp, L, close) => colN({ p: [22, 20, 18, 20], gap: 12, al: 'c' },
      pic?.k ? img(pic.k, pic.w, pic.h) : img(a.star, 40),
      devotedTag(a),
      tx(dvt('dv.lockHead'), 22, L.text, { wt: 900, ta: 'c' }),
      tx(dvt('dv.lockSub', { name }), 15, L.muted, { wt: 500, ta: 'c', lh: 21 }),
      colN({ gap: 10, pw: 1 },
        row({ bg: DV_VIOLET, edge: [4, DV_EDGE], r: 16, minH: 54, jc: 'c', al: 'c', p: [12, 16, 12, 16], label: dvt('dv.lockTry'),
          tap: tp.on(() => { feel('confirm'); close(); location.hash = '#/me/devoted'; }) },
          tx(dvt('dv.lockTry'), 17, WHITE, { wt: 900, ta: 'c' })),
        bigBtn(L, dvt('dv.notNow'), tp.on(() => close()), { on: false }))),
    () => { asking = false; onClose?.(); });
  });
}

/** A Devoted perk where it is used (unlimited lanterns in the lantern sheet, streak care on the streak page…): a card
 *  with the tag, what it gives and, while locked, the lock; a tap asks for Devoted. A member sees it ticked, no tap. */
export function devotedPerkRow(a: DevotedArt, tapOn: (f: () => void) => string, title: string, sub: string, L: { card: string; text: string; muted: string }): N {
  const on = isDevoted();
  return row({ k: `dvp:${title}`, p: [12, 14, 12, 14], r: 16, gap: 10, al: 'c', bg: L.card, bd: [2, DV_VIOLET], edge: [4, DV_EDGE],
    tap: on ? undefined : tapOn(() => askDevoted(title)), label: `${title} · ${dvt(on ? 'dv.lockMember' : 'dv.tag')}` },
    colN({ grow: 1, gap: 4 }, devotedTag(a, true), tx(title, 15, L.text, { wt: 900 }), sub ? tx(sub, 13, L.muted, { wt: 600 }) : null),
    on ? tx('✓', 18, DV_VIOLET, { wt: 900 }) : colN({ w: 28, h: 28, r: 14, bg: DV_VIOLET, edge: [2, DV_EDGE], al: 'c', jc: 'c' }, img(a.lock, 14)));
}
