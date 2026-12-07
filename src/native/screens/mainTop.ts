// The one top bar every main tab shares (Goals, Ranks, Me, the Learn path), Duolingo's way (Marwan 2026-12-07): no
// title; streak flame, Light, lanterns as flat icon + number, each centred in an equal share; then News and the bell,
// plain icons; 56 high with a thin line under it.
// `lead` pills (the path's course and Topics) sit first. Every picture comes from the phone's kept art at once.
import { colN, row, safe, type N } from '../nativeUi';
import { Taps, alpha, drawn, iconArt, svgArt, img, lightStarK, tx, type Look } from './base';
import { flame, flameTier } from '../../ui/flame';
import { lanternFilled } from '../../ui/lanternArt';
import { LAMPS, lamps } from '../../data/learnLamps';
import { streak } from '../../data/journey';
import { wallet } from '../../data/garden';
import { unreadCount } from '../../data/notifs';
import { nt } from '../../i18n/notifs';
import { haptic } from '../../ui/dom';
import { nwt } from '../../i18n/news';

/** mainTopBar(tp, L, lead = [], o = {}) → the bar node. `o.bg` its background (default the screen's), `o.news` false
 *  leaves News out, `o.newsLabel` its spoken label. */
export async function mainTopBar(tp: Taps, L: Look, lead: N[] = [], o: { bg?: string; news?: boolean; newsLabel?: string; bell?: boolean } = {}): Promise<N> {
  const sk = streak(), lt = wallet(), ln = lamps().n, n = unreadCount();
  let newsDot = false;
  try {
    const { newestNews } = await import('../../together/ranks');
    newsDot = newestNews() > Number(localStorage.getItem('newsSeen') ?? 0);
  } catch { /* ignore */ }
  const tier = flameTier(sk.days, sk.litToday);
  const [flK, starK, lampK, newsK, bellK] = await Promise.all([
    drawn(`mt-fl:${tier}`, () => flame(tier, 24, true), 24, 24),
    lightStarK(24),
    svgArt(`mt-lamp:${ln > 0}:${L.dark}`, lanternFilled(ln > 0, L.dark), 20, 24, '#ffffffff', '0 0 24 30'),
    o.news === false ? Promise.resolve('') : iconArt('news', 24, alpha(L.text, 0.8)),
    iconArt('bell', 24, n ? L.text : alpha(L.text, 0.8))]);
  const dim = alpha(L.text, 0.45), bg = o.bg ?? L.bg;
  // Duolingo's bar, exactly (Marwan 2026-12-07: "too thick … symmetrical"): 56 high; every item, lead pill, stat, News
  // and the bell, in an equal share of the row and centred in it, so the gaps are all the same; one icon size (24) for
  // all, bold numbers beside them; News and the bell plain icons (no circles), a small badge tucked on the bell's top
  // corner; a thin line under it, no band. Mirrors itself in right-to-left languages.
  const slot = (k: string, tap: string | undefined, label: string | undefined, ...kids: (N | null)[]) =>
    row({ k, grow: 1, jc: 'c', al: 'c', h: 44, ...(tap ? { tap, label } : {}) }, ...kids);
  const cnt = (k: string, ic: N | null, v: string, c: string, tap: string, label: string) =>
    slot(k, tap, label, row({ gap: 6, al: 'c', fit: true }, ic, tx(v, 17, c, { wt: 900, ln: 1 })));
  const icon = (key: string, mark: N | null) => colN({ w: 24, h: 24 }, img(key, 24), mark);
  const badge = (n: number) => colN({ abs: [-6, -9, null, null], h: 17, minH: 17, p: [0, 4, 0, 4], r: 9, jc: 'c', al: 'c', fit: true, bg: '#ffff4b4b', bd: [1.5, bg] },
    tx(n > 9 ? '9+' : String(n), 10, '#ffffffff', { wt: 900, ln: 1 }));
  const dot = colN({ abs: [-2, -3, null, null], w: 10, h: 10, r: 5, bg: '#ffff4b4b', bd: [1.5, bg] });
  return colN({ bg },
    row({ p: [safe().t + 6, 8, 6, 8], al: 'c', h: safe().t + 56 },
      ...lead.map((n, i) => slot(`mt-ld${i}`, undefined, undefined, n)),
      cnt('mt-st', img(flK, 24), String(sk.days), sk.days ? '#ffff9600' : dim, tp.on(() => { haptic(); location.hash = '#/me/streak'; }), String(sk.days)),
      cnt('mt-lt', img(starK, 24), lt.toLocaleString(), lt ? '#ffffb100' : dim, tp.on(() => void import('../../ui/shop').then((m) => m.openShop())), String(lt)),
      cnt('mt-lm', img(lampK, 20, 24), `${ln}/${LAMPS}`, ln ? '#ffff4b4b' : dim, tp.on(() => { haptic(); void import('../../ui/learnLamps').then((m) => m.lampSheet()); }), `${ln}/${LAMPS}`),
      newsK ? slot('mt-nw', tp.on(() => { haptic(6); location.hash = '#/news'; }), o.newsLabel ?? nwt('nw.title'), icon(newsK, newsDot ? dot : null)) : null,
      o.bell === false ? null : slot('mt-bl', tp.on(() => { haptic(6); location.hash = '#/notifications'; }), n ? nt('nt.bell', { n }) : nt('nt.title'), icon(bellK, n ? badge(n) : null))),
    colN({ h: 1, bg: alpha(L.text, 0.1) }));
}
