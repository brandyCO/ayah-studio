// The one top bar every main tab shares (Goals, Ranks, Me, the Learn path), Duolingo's way (Marwan 2026-12-07): no
// title; streak flame, Light, lanterns as flat icon + number, each centred in an equal share; then News and the bell.
// `lead` pills (the path's course and Topics) sit first. Every picture comes from the phone's kept art at once.
import { row, safe, type N } from '../nativeUi';
import { Taps, alpha, drawn, iconArt, svgArt, iconBtn, img, lightStarK, tx, type Look } from './base';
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
    drawn(`mt-fl:${tier}`, () => flame(tier, 22, true), 22, 22),
    lightStarK(22),
    svgArt(`mt-lamp:${ln > 0}:${L.dark}`, lanternFilled(ln > 0, L.dark), 18, 22, '#ffffffff', '0 0 24 30'),
    o.news === false ? Promise.resolve('') : iconArt('news', 24, L.text),
    iconArt('bell', 24, n ? L.text : alpha(L.text, 0.75))]);
  const dim = alpha(L.text, 0.45);
  const cnt = (k: string, ic: N | null, v: string, c: string, tap: string, label: string) =>
    row({ k, grow: 1, jc: 'c', al: 'c', minH: 44, tap, label }, row({ gap: 5, al: 'c', fit: true }, ic, tx(v, 17, c, { wt: 900 })));
  return row({ p: [safe().t + 8, 12, 8, 12], gap: 4, al: 'c', bg: o.bg ?? L.bg },
    ...lead,
    cnt('mt-st', img(flK, 22), String(sk.days), sk.days ? '#ffff9600' : dim, tp.on(() => { haptic(); location.hash = '#/me/streak'; }), String(sk.days)),
    cnt('mt-lt', img(starK, 22), lt.toLocaleString(), lt ? '#ffffb100' : dim, tp.on(() => void import('../../ui/shop').then((m) => m.openShop())), String(lt)),
    cnt('mt-lm', img(lampK, 18, 22), `${ln}/${LAMPS}`, ln ? '#ffff4b4b' : dim, tp.on(() => { haptic(); void import('../../ui/learnLamps').then((m) => m.lampSheet()); }), `${ln}/${LAMPS}`),
    newsK ? iconBtn(newsK, tp.on(() => { haptic(6); location.hash = '#/news'; }), o.newsLabel ?? nwt('nw.title'), newsDot ? 1 : 0) : null,
    o.bell === false ? null : iconBtn(bellK, tp.on(() => { haptic(6); location.hash = '#/notifications'; }), n ? nt('nt.bell', { n }) : nt('nt.title'), n));
}
