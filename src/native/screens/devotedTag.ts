// The one Devoted mark (owner decision 2026-12-13: "everything in Devoted is locked for Devoted and tagged Devoted"):
// every Devoted perk, outfit and personality is shown in full colour wherever it lives, with the violet Devoted tag and,
// for someone without Devoted, a lock. A tap on a locked one opens askDevoted(): the thing itself, one line, and a way to
// the Devoted page. That sheet is opened only by the user's own tap, so it is not an offer and does not count against the
// offer rules (data/offers.ts).
import { colN, row, type N } from '../nativeUi';
import { iconArt, img, lightStarK, svgArt, tx } from './base';
import { devotedCrest, devotedWordmark, dvTierOf, type DvTier } from '../../ui/devotedCrest';
import { lang } from '../../i18n';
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

/** Devoted's crest as art (ui/devotedCrest.ts): the member badge beside a name, the page's hero, the members' chip. */
export const crestArt = (size: number, tier: DvTier = myTier()) =>
  svgArt(`dvcrest${size > 20 ? 's' : ''}${tier}`, devotedCrest(size > 20, `dvc${tier}`, tier), size, size, '#ffffffff', '0 0 100 100');
/** How long this account has been Devoted, as a crest tier (3 / 6 / 12 months; my_devoted().months). */
export const myTier = (): DvTier => dvTierOf(devoted().months ?? 0);
/** A ring colour and width for a member's avatar on the boards, by tier: lilac silver, then gold growing thicker. */
export const tierRing = (t: DvTier): [number, string] => (t === 0 ? [2, '#ffcbbcf6'] : t === 1 ? [2.5, DV_GOLD] : t === 2 ? [3, DV_GOLD] : [3, '#ffffd75e']);
/** The DEVOTED wordmark (المُخلِص in Arabic) as art `h` high: gold letters with a violet edge. */
export async function wordmarkArt(h: number): Promise<{ k: string; w: number; h: number }> {
  const ar = lang() === 'ar', m = devotedWordmark(ar, ar ? 'dvwa' : 'dvwl');
  if (ar) h = Math.round(h * 1.6); // the Arabic box holds the harakat and the tall letters: drawn larger to read as large
  const w = Math.round((h * m.w) / m.h);
  return { k: await svgArt(`dvword${ar ? 'a' : 'l'}${h}`, m.svg, w, h, '#ffffffff', `0 0 ${m.w} ${m.h}`), w, h };
}
/** One flip of the crest per app start (the key stays for this run, so the top bar flips once when the app opens). */
export const OPEN_KEY = `dvflip:${Date.now().toString(36)}`;

/** The member badge others see beside a name (rank_face.dv, dvm months): the crest and, where there is room, the DEVOTED
 *  wordmark. The large one passes its light every few seconds and flips once per app start. */
export async function memberBadge(_L: { text: string }, small: boolean, months?: number): Promise<N> {
  const tier = months === undefined ? myTier() : dvTierOf(months);
  const k = await crestArt(small ? 16 : 22, tier);
  if (small) return img(k, 16, 16, { label: dvt('dv.member') })!;
  const wm = await wordmarkArt(13);
  return row({ p: [4, 12, 4, 6], r: 99, gap: 6, al: 'c', fit: true, bg: alpha(DV_VIOLET, 0.24), bd: [1.5, alpha(DV_GOLD, 0.7)], label: dvt('dv.member') },
    img(k, 22, 22, { anim: 'sheen', k: `${OPEN_KEY}:badge` }), img(wm.k, wm.w, wm.h));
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
