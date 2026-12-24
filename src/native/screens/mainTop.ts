// The one top bar every main tab shares (Goals, Ranks, Me, the Learn path), Duolingo's way (Marwan 2026-12-07): no
// title; streak flame, Light, lanterns as flat icon + number (statItems, shared with the Read bar and the surah list),
// spread with equal gaps; then News and the bell, plain icons; 56 high with a line under it.
// `lead` pills (the path's course and Topics) sit first. Every picture comes from the phone's kept art at once.
import { DEVOTED_SALE } from '../../devotedSale';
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
import { t } from '../../i18n';
import { fe } from '../../i18n/front';
import { lt as lt2 } from '../../i18n/learn';
import '../../i18n/late'; // the English strings outside the first page

// Duolingo's real proportions (8 Dec, after Marwan's phone shots: our 24 dp icons and 17 sp numbers read far too big
// beside Duolingo). Measured on a real Duolingo screen (1000230776.jpg, an iPhone at 390 pt, its heart and "5"): the
// icon's shape 4.8 % of the screen's width tall, the number's cap height 2.9 %. On Marwan's phone (1080 px at density
// 3 = 360 dp) that is an 18 dp shape and a 10.5 dp cap: Nunito 800 at 15 sp. Each drawn box is sized so its shape is
// 18 dp (the flame fills ~81 % of its box, the star ~95 %, the lantern box is cropped to its shape, no glow).
// docs/style.md rule 5.
const NUM = 15, WT = 800, GAP = 6, GREY = '#ffafafaf', GREY_D = '#ff7a8380', FL = 22, ST = 19, LW = 12, LH = 19;

/** The streak, Light and lanterns as Duolingo's stat items (icon + number), the same everywhere: the main tabs' bar,
 *  the Read bar and the surah list. `band` = on a coloured band (the Read bar): numbers in white. Each item is its own
 *  width; the caller spreads them. */
export async function statItems(on: (f: () => void) => string, dark: boolean, o: { band?: boolean; close?: () => void } = {}): Promise<N[]> {
  const sk = streak(), lt = wallet(), ln = lamps().n;
  // At rest today (the flame not lit yet) the flame and its number are grey, as Duolingo's.
  const tier = sk.litToday ? flameTier(sk.days, true) : 0;
  // The lit streak's number in its flame's own colour (the flame follows the Theme colours: its body, the middle stop,
  // so Nebula's pink flame never gives a gold number beside Light's gold).
  const pal = rewardPalette(), body = `#ff${pal.n2.slice(1)}`, fireC = dark ? body : mix(body, '#ff000000', 0.82);
  const [flK, starK, lampK] = await Promise.all([
    drawn(`mt-fl4:${tier}:${dark}:${pal.n1}${pal.n2}${pal.n3}`, () => { const f = flame(tier, FL, true, dark ? undefined : BAR_GREY); f.querySelector('.fl-smoke')?.remove(); return f; }, FL, FL),
    lightStarK(ST),
    svgArt(`mt-lamp3:${ln > 0}:${dark}`, lanternFilled(ln > 0, dark).replace(/<circle[^>]*opacity="\.28"\/>/, ''), LW, LH, '#ffffffff', '4 2.4 16 24.8')]);
  const dim = o.band ? '#b3ffffff' : dark ? GREY_D : GREY;
  const c = (lit: boolean, col: string) => (!lit ? dim : o.band ? '#ffffffff' : col);
  const item = (k: string, ic: N | null, v: string, col: string, f: () => void, label: string) =>
    row({ k, gap: GAP, al: 'c', fit: true, h: 44, p: [0, 4, 0, 4], tap: on(() => { haptic(); o.close?.(); f(); }), label }, ic, tx(v, NUM, col, { wt: WT, ln: 1 }));
  return [
    item('mt-st', img(flK, FL), String(sk.days), c(sk.litToday, fireC), () => { location.hash = '#/me/streak'; }, t('sm.title', { n: sk.days })),
    item('mt-lt', img(starK, ST), lt.toLocaleString(), c(lt > 0, dark ? '#ffffc800' : '#ffe5b400'), () => void import('../../ui/shop').then((m) => m.openShop()), fe('cb.light', { n: lt.toLocaleString() })),
    item('mt-lm', img(lampK, LW, LH), `${ln}/${LAMPS}`, c(ln > 0, '#ffff4b4b'), () => void import('../../ui/learnLamps').then((m) => m.lampSheet()), lt2('learn.lampsAria', { n: ln, of: LAMPS }))];
}

/** mainTopBar(tp, L, lead = [], o = {}) → the bar node. `o.bg` its background (default the screen's), `o.news` false
 *  leaves News out, `o.newsLabel` its spoken label. */
export async function mainTopBar(tp: Taps, L: Look, lead: N[] = [], o: { bg?: string; news?: boolean; newsLabel?: string; bell?: boolean; devoted?: boolean } = {}): Promise<N> {
  const n = unreadCount();
  let newsDot = false;
  try {
    const { newestNews } = await import('../../together/ranks');
    newsDot = newestNews() > Number(localStorage.getItem('newsSeen') ?? 0);
  } catch { /* ignore */ }
  // Devoted's chip (owner yes 2026-12-13: on Goals and the profile, not Learn, not a tab): the violet tag, to the Devoted page;
  // for a member the same chip with a tick, their status.
  let dvChip: N | null = null;
  if (o.devoted) {
    const [{ devotedArt, devotedTag, crestArt, SHEEN_KEY }, { isDevoted }, { dvt }, { toast }] = await Promise.all([import('./devotedTag'), import('../../data/devoted'), import('../../i18n/devoted'), import('../../ui/dom')]);
    const on = isDevoted();
    if (on || DEVOTED_SALE) {
    // A member wears the badge itself (the jewel, Marwan 2026-12-14): their status at a glance, like Super's badge. A tap
    // says "Devoted member" (they are in already, no sales page); someone without Devoted taps the tag to the Devoted page.
    dvChip = row({ k: 'mt-dv', h: 44, al: 'c', jc: 'c', fit: true, label: on ? dvt('dv.member') : dvt('dv.tag'),
      tap: tp.on(() => { haptic(6); if (on) toast(dvt('dv.member')); else location.hash = '#/me/devoted'; }) },
      on ? img(await crestArt(28), 28, 28, { anim: 'sheen', k: SHEEN_KEY }) : devotedTag(await devotedArt())); // a soft light passes every 7 s
    }
  }
  const [stats, newsK, bellK] = await Promise.all([
    statItems((f) => tp.on(f), L.dark),
    o.news === false ? Promise.resolve('') : iconArt('news', 22, alpha(L.text, 0.8)),
    iconArt('bell', 22, n ? L.text : alpha(L.text, 0.8))]);
  const bg = o.bg ?? L.bg;
  // Duolingo's bar: no title; the items spread from edge to edge with equal gaps between them (each at its own width,
  // so a long number never runs into the next item), 16 dp from the screen's sides; News and the bell plain icons (no
  // circles), a small badge tucked on the bell's top corner; 56 high, a 2 dp line under it. Mirrors itself in RTL.
  const icon = (k: string, tap: string, label: string, key: string, mark: N | null) =>
    row({ k, w: 44, h: 44, jc: 'c', al: 'c', tap, label }, colN({ w: 22, h: 22 }, img(key, 22), mark));
  const badge = (n: number) => colN({ abs: [-6, -9, null, null], h: 16, minH: 16, p: [0, 4, 0, 4], r: 8, jc: 'c', al: 'c', fit: true, bg: '#ffff4b4b', bd: [1.5, bg] },
    tx(n > 9 ? '9+' : String(n), 10, '#ffffffff', { wt: 900, ln: 1 }));
  const dot = colN({ abs: [-2, -3, null, null], w: 9, h: 9, r: 5, bg: '#ffff4b4b', bd: [1.5, bg] });
  return colN({ bg },
    row({ p: [safe().t + 6, 12, 6, 12], al: 'c', jc: 'b', h: safe().t + 56 },
      ...lead.map((n, i) => ({ ...n, k: n.k ?? `mt-ld${i}` })),
      ...stats,
      dvChip,
      newsK ? icon('mt-nw', tp.on(() => { haptic(6); location.hash = '#/news'; }), o.newsLabel ?? nwt('nw.title'), newsK, newsDot ? dot : null) : null,
      o.bell === false ? null : icon('mt-bl', tp.on(() => { haptic(6); location.hash = '#/notifications'; }), n ? nt('nt.bell', { n }) : nt('nt.title'), bellK, n ? badge(n) : null)),
    colN({ h: 2, bg: L.line }));
}
