// The one top bar every main tab shares (Goals, Ranks, Me, the Learn path), Duolingo's way (Marwan 2026-12-07): no
// title; streak flame, Light, lanterns as flat icon + number, each centred in an equal share; then News and the bell,
// plain icons; 56 high with a thin line under it.
// `lead` pills (the path's course and Topics) sit first. Every picture comes from the phone's kept art at once.
import { colN, row, safe, type N } from '../nativeUi';
import { Taps, alpha, drawn, mix, iconArt, svgArt, img, lightStarK, tx, type Look } from './base';
import { BAR_GREY, flame, flameTier } from '../../ui/flame';
import { lanternFilled } from '../../ui/lanternArt';
import { rewardPalette } from '../../ui/theme';
import { LAMPS, lamps } from '../../data/learnLamps';
import { streak } from '../../data/journey';
import { wallet } from '../../data/garden';
import { unreadCount } from '../../data/notifs';
import { nt } from '../../i18n/notifs';
import { haptic } from '../../ui/dom';
import { nwt } from '../../i18n/news';

// Measured from Duolingo's own bar (Marwan's screenshots, 8 Dec: /mnt/project-files/design/duolingo-2026-12-08/),
// as a share of the screen width at 390 dp: each icon's drawn shape about 23 dp tall (6 % of the width; the flame
// 19 × 23), the numbers' cap height 3.1 % (12 dp: Nunito 900 at 17 sp), 8 dp from icon to number, the row 56 dp high, a 2 dp
// line under it (docs/style.md rule 5). Our flame fills ~80 % of its box, so it is drawn at 29; the lantern's box is
// cropped to its shape (no glow: Duolingo's icons have none).
const NUM = 17, GAP = 8, GREY = '#ffafafaf', GREY_D = '#ff7a8380', FL = 29, LW = 15, LH = 23;

/** mainTopBar(tp, L, lead = [], o = {}) → the bar node. `o.bg` its background (default the screen's), `o.news` false
 *  leaves News out, `o.newsLabel` its spoken label. */
export async function mainTopBar(tp: Taps, L: Look, lead: N[] = [], o: { bg?: string; news?: boolean; newsLabel?: string; bell?: boolean } = {}): Promise<N> {
  const sk = streak(), lt = wallet(), ln = lamps().n, n = unreadCount();
  let newsDot = false;
  try {
    const { newestNews } = await import('../../together/ranks');
    newsDot = newestNews() > Number(localStorage.getItem('newsSeen') ?? 0);
  } catch { /* ignore */ }
  // At rest today (the flame not lit yet) the flame and its number are grey, as Duolingo's (docs/style.md rule 5).
  const tier = sk.litToday ? flameTier(sk.days, true) : 0;
  // The lit streak's number in its flame's own colour (the flame follows the Theme colours: the deep tone of its rim).
  const rim = `#ff${rewardPalette().n3.slice(1)}`, fireC = L.dark ? rim : mix(rim, '#ff000000', 0.82);
  const [flK, starK, lampK, newsK, bellK] = await Promise.all([
    drawn(`mt-fl3:${tier}:${L.dark}:${rim}`, () => { const f = flame(tier, FL, true, L.dark ? undefined : BAR_GREY); f.querySelector('.fl-smoke')?.remove(); return f; }, FL, FL),
    lightStarK(24),
    svgArt(`mt-lamp2:${ln > 0}:${L.dark}`, lanternFilled(ln > 0, L.dark).replace(/<circle[^>]*opacity="\.28"\/>/, ''), LW, LH, '#ffffffff', '4 2.4 16 24.8'),
    o.news === false ? Promise.resolve('') : iconArt('news', 24, alpha(L.text, 0.8)),
    iconArt('bell', 24, n ? L.text : alpha(L.text, 0.8))]);
  const dim = L.dark ? GREY_D : GREY, bg = o.bg ?? L.bg;
  // Duolingo's bar, exactly (Marwan 2026-12-07: "too thick … symmetrical"): 56 high; every item, lead pill, stat, News
  // and the bell, in an equal share of the row and centred in it, so the gaps are all the same; one icon size (24) for
  // all, bold numbers beside them; News and the bell plain icons (no circles), a small badge tucked on the bell's top
  // corner; a thin line under it, no band. Mirrors itself in right-to-left languages.
  const slot = (k: string, tap: string | undefined, label: string | undefined, ...kids: (N | null)[]) =>
    row({ k, grow: 1, jc: 'c', al: 'c', h: 44, ...(tap ? { tap, label } : {}) }, ...kids);
  const cnt = (k: string, ic: N | null, v: string, c: string, tap: string, label: string) =>
    slot(k, tap, label, row({ gap: GAP, al: 'c', fit: true }, ic, tx(v, NUM, c, { wt: 900, ln: 1 })));
  const icon = (key: string, mark: N | null) => colN({ w: 24, h: 24 }, img(key, 24), mark);
  const badge = (n: number) => colN({ abs: [-6, -9, null, null], h: 17, minH: 17, p: [0, 4, 0, 4], r: 9, jc: 'c', al: 'c', fit: true, bg: '#ffff4b4b', bd: [1.5, bg] },
    tx(n > 9 ? '9+' : String(n), 10, '#ffffffff', { wt: 900, ln: 1 }));
  const dot = colN({ abs: [-2, -3, null, null], w: 10, h: 10, r: 5, bg: '#ffff4b4b', bd: [1.5, bg] });
  return colN({ bg },
    row({ p: [safe().t + 6, 8, 6, 8], al: 'c', h: safe().t + 56 },
      ...lead.map((n, i) => slot(`mt-ld${i}`, undefined, undefined, n)),
      cnt('mt-st', img(flK, FL), String(sk.days), sk.litToday ? fireC : dim, tp.on(() => { haptic(); location.hash = '#/me/streak'; }), String(sk.days)),
      cnt('mt-lt', img(starK, 24), lt.toLocaleString(), lt ? (L.dark ? '#ffffc800' : '#ffe5b400') : dim, tp.on(() => { haptic(); void import('../../ui/shop').then((m) => m.openShop()); }), String(lt)),
      cnt('mt-lm', img(lampK, LW, LH), `${ln}/${LAMPS}`, ln ? '#ffff4b4b' : dim, tp.on(() => { haptic(); void import('../../ui/learnLamps').then((m) => m.lampSheet()); }), `${ln}/${LAMPS}`),
      newsK ? slot('mt-nw', tp.on(() => { haptic(6); location.hash = '#/news'; }), o.newsLabel ?? nwt('nw.title'), icon(newsK, newsDot ? dot : null)) : null,
      o.bell === false ? null : slot('mt-bl', tp.on(() => { haptic(6); location.hash = '#/notifications'; }), n ? nt('nt.bell', { n }) : nt('nt.title'), icon(bellK, n ? badge(n) : null))),
    colN({ h: 2, bg: L.line }));
}
