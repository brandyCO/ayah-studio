// The monthly challenge on Goals (2026-12-22, item 26; Duolingo's monthly badge, ours by the Hijri month): the month's
// badge, the goals met against its target, the days left; a won badge waits as a claim card until it is opened.
import { colN, row, type N } from '../nativeUi';
import { Taps, alpha, drawn, img, mix, tx, type Look } from './base';
import { MONTH_LIGHT, monthDaysLeft, monthName, monthNow, waitingMonths, type HMonth } from '../../data/monthBadge';
import { monthBadgeEl } from '../../ui/monthBadge';
import { claimMonthBadge } from '../../data/goalActions';
import { locale, t } from '../../i18n';
import '../../i18n/late';
import { haptic } from '../../ui/dom';

const badgeK = (m: number, size: number, locked = false) => drawn(`hm:${m}:${size}:${locked ? 1 : 0}`, () => monthBadgeEl(m, size, locked), size, size);

export async function monthCards(tp: Taps, L: Look): Promise<N[]> {
  const out: N[] = [];
  for (const m of waitingMonths().slice(-2)) out.push(await claimCard(tp, L, m));
  const now = monthNow();
  if (!now || (now.won && !now.claimed)) return out; // the claim card above stands for this month
  const name = monthName(now.year, now.month, locale()), f = Math.min(1, now.done / now.target);
  const left = monthDaysLeft();
  const hue = HUE[(now.month - 1) % 12];
  const k = await badgeK(now.month, 64, !now.won);
  out.push(row({ k: 'hm-now', gap: 12, p: [12, 14, 12, 14], r: 20, bg: L.card, bd: [1.5, mix(hue, L.line, 0.35)], edge: [4, mix(hue, L.card, 0.35)],
    tap: tp.on(() => { haptic(6); location.hash = '#/me/badges'; }), label: t('hm.badge', { month: name }) },
  colN({ w: 64, h: 64, op: now.won ? 1 : 0.92 }, img(k, 64, 64)),
  colN({ grow: 1, gap: 4 },
    tx(t('hm.kicker').toUpperCase(), 11, mix(hue, L.text, 0.25), { wt: 900, ls: 0.6 }),
    tx(now.claimed ? `✓ ${t('hm.badge', { month: name })}` : t('hm.line', { n: now.target, month: name }), 15, L.text, { wt: 900, ln: 2 }),
    row({ h: 16, r: 8, bg: alpha(L.text, 0.08), clip: true, al: 's' },
      f > 0 ? colN({ h: 16, r: 8, bg: hue, pw: Math.max(0.06, f) }) : null,
      row({ abs: [0, 0, 0, 0], jc: 'c', al: 'c' }, tx(`${Math.min(now.done, now.target)} / ${now.target}`, 11, f >= 0.5 ? '#ffffffff' : L.muted, { wt: 900 }))),
    now.claimed ? null : tx(t('hm.left', { n: left }), 12, L.muted, { wt: 700 }))));
  return out;
}

async function claimCard(tp: Taps, L: Look, m: HMonth): Promise<N> {
  const name = monthName(m.year, m.month, locale()), hue = HUE[(m.month - 1) % 12];
  const k = await badgeK(m.month, 60);
  const claim = tp.on(() => { haptic(10); void claimMonthBadge(m); });
  return row({ k: `hm:${m.id}`, gap: 12, p: [12, 14, 12, 14], r: 20, g: { a: 120, s: [[0, mix(hue, L.card, 0.25)], [1, L.card]] }, bd: [2, hue], edge: [4, mix(hue, '#ff000000', 0.75)],
    tap: claim, label: t('cel.claim') },
  img(k, 60, 60),
  colN({ grow: 1, gap: 2 }, tx(t('hm.kicker'), 12, L.muted, { wt: 800 }), tx(t('hm.badge', { month: name }), 16, L.text, { wt: 900, ln: 2 }),
    tx(`${m.done} / ${m.target} · ✦ ${MONTH_LIGHT}`, 13, '#ffc08a12', { wt: 800 })),
  row({ p: [8, 14, 8, 14], r: 14, bg: '#ff58cc02', edge: [3, '#ff58a700'], fit: true }, tx(t('cel.claim').toUpperCase(), 14, '#ffffffff', { wt: 900 })));
}

// The month's colour, as the badge's face (ui/monthBadge.ts HUES), in the kit's #aarrggbb.
const HUE = ['#ff3f6fd8', '#ff2a9d8f', '#ffe76f51', '#ffe9964a', '#ff7fae6e', '#ff4f8f5b', '#ff8f56d9', '#ffe0559f', '#ffe0a114', '#ff1ba7c9', '#ff7a5f8a', '#ff2b9348'];

/** Stats & badges: the Hijri month badges won (newest first), and this month's on its way. */
export async function monthShelf(tp: Taps, L: Look): Promise<N | null> {
  const { monthsWon } = await import('../../data/monthBadge');
  const won = monthsWon(), now = monthNow();
  if (!won.length && !now) return null;
  const tile = async (m: HMonth, locked: boolean) => colN({ k: `hs:${m.id}`, w: 76, al: 'c', gap: 4, tap: locked ? undefined : tp.on(() => { haptic(6); }) },
    img(await badgeK(m.month, 60, locked), 60, 60),
    tx(monthName(m.year, m.month, locale()), 12, L.text, { wt: 800, ln: 1, ta: 'c' }),
    tx(locked ? `${Math.min(m.done, m.target)} / ${m.target}` : String(m.year), 11, L.muted, { wt: 700, ln: 1, ta: 'c' }));
  const tiles: N[] = [];
  if (now && !now.claimed) tiles.push(await tile(now, !now.won));
  for (const m of won.slice(0, 24)) tiles.push(await tile(m, false));
  return colN({ k: 'hm-shelf', gap: 10, p: [14, 14, 14, 14], r: 20, bg: L.card, bd: [1, L.line] },
    tx(t('hm.months'), 17, L.text, { wt: 900 }),
    tx(t('hm.monthsSub'), 13, L.muted, { wt: 600, lh: 18 }),
    row({ gap: 8, wrap: true }, ...tiles));
}
