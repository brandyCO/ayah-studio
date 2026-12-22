// What a goal's buttons do, shared by every screen that shows goals (the web Goals tab and the phone's own, src/native/
// screens/goals.ts): open a chest (its Light, the rare ×2–×4 upgrade, Double Light), claim a badge, and go where a goal
// is done. Moments and sessions load with the tap.
import { claimBadge, claimGoal } from './journey';
import { ALL_LIGHT, BADGE_LIGHT, WEEK_ALL_LIGHT, lightFor, weekAllId, type DhikrId, type GoalProgress } from './goals';
import { KAHF_LIGHT, surprise } from './friday';
import { useBoost } from './weekGift';
import { badgeMoment } from './claims';
import { MONTH_LIGHT, type HMonth } from './monthBadge';
import type { BadgeDef } from './badges';
import type { Moment, Prayer } from './duas';
import { t } from '../i18n';
import '../i18n/late'; // the English strings outside the first page
import { fe } from '../i18n/front';
import { mpt } from '../i18n/mePages';
import { goalLabel } from '../ui/goalName';

let playing = false;
async function play(run: () => Promise<void>, mark: () => void) {
  if (playing) return;
  playing = true;
  try { await run(); } finally {
    playing = false;
    mark();
    void import('../ui/nudges').then((m) => m.maybeAskNudges());
  }
}
/** A chest's upgrade on opening: ×2 about 1 in 7, ×3 1 in 20, ×4 1 in 70; a day's seeded surprise is at least ×2. */
export function rollUp(id: string): number {
  const r = Math.random();
  return Math.max(surprise(id), r < 1 / 70 ? 4 : r < 1 / 70 + 1 / 20 ? 3 : r < 1 / 70 + 1 / 20 + 1 / 7 ? 2 : 1);
}
/** Opens a chest with its moment, then credits its Light (only ever adds). */
export function openChest(id: string, base: number, m: { title: string; sub: string; kicker?: string }, up?: number) {
  const x = up ?? rollUp(id);
  const b = useBoost();
  const n = base * x * b;
  return play(() => import('../ui/celebrate').then(async (c) => {
    const { h } = await import('../ui/dom');
    const tag = (txt: string, label: string) => ({ kind: 'item' as const, art: h('span', { class: 'cel-x2' }, txt), label, rare: true });
    const extra = [...(x > 1 ? [tag(`×${x}`, fe('ch.up', { n: x }))] : []), ...(b > 1 ? [tag('×2', fe('wg.boostOn'))] : [])];
    await c.celebrate({ kind: 'chest', ...m, loot: extra.length ? [{ kind: 'light', n }, ...extra] : undefined, up: x }, undefined, n);
  }), () => claimGoal(id, n));
}
export const claimGoalChest = (g: GoalProgress) => openChest(g.id, lightFor(g), { title: goalLabel(g), sub: t('cel.goalSub') });
export const claimDayChest = () => openChest('all', ALL_LIGHT, { title: t('cel.allTitle'), sub: t('cel.allSub'), kicker: t('cel.all') });
export const claimWeekChest = () => openChest(weekAllId(), WEEK_ALL_LIGHT, { title: t('wkg.allTitle'), sub: t('wkg.allSub'), kicker: t('wkg.title') });
export const claimKahfChest = () => openChest('kahf', KAHF_LIGHT, { title: mpt('mp.fri.kahf'), sub: mpt('mp.fri.kahfDone'), kicker: mpt('mp.fri.title') });
/** A badge's Claim: its moment by family, then its Light. */
export function claimBadgeMoment(b: BadgeDef) {
  void import('../ui/sfx').then((m) => m.sfx.pop(0));
  return play(() => import('../ui/celebrate').then((m) => {
    const k = badgeMoment(b);
    return m.celebrate(k === 'flame' ? { kind: 'flame', badge: b, days: b.need } : { kind: k, badge: b }, undefined, BADGE_LIGHT[b.tier]);
  }), () => claimBadge(b.id, BADGE_LIGHT[b.tier]));
}
/** A Hijri month's badge (data/monthBadge.ts): the chest moment with the badge and its Light, then friends see it in News. */
export function claimMonthBadge(m: HMonth) {
  return play(() => Promise.all([import('../ui/celebrate'), import('../ui/monthBadge'), import('./monthBadge'), import('../i18n')]).then(async ([c, art, mb, i]) => {
    const name = mb.monthName(m.year, m.month, i.locale());
    await c.celebrate({ kind: 'chest', kicker: t('hm.kicker'), title: t('hm.won', { month: name }), sub: t('hm.wonSub', { n: m.done }),
      loot: [{ kind: 'light', n: MONTH_LIGHT }, { kind: 'item', art: art.monthBadgeEl(m.month, 96), label: t('hm.badge', { month: name }), rare: true }] }, undefined, MONTH_LIGHT);
  }), () => {
    claimBadge(m.id, MONTH_LIGHT);
    void import('../together/ranks').then((r) => r.sendFeats(['month', m.feat])).catch(() => {});
  });
}

export const openAdhkarSession = (p: 's' | 'm') => void import('../ui/adhkar').then((m) => m.openAdhkar(p));
export const openDuaSession = (m: Moment, p?: Prayer) => void import('../ui/adhkar').then((x) => x.openDuas(m, p));
export const openTasbihFor = (d?: DhikrId) => void import('../ui/tasbih').then((m) => m.openTasbih(d));
const goMushaf = (intent?: import('../ui/tabs').Intent) => void import('../ui/tabs').then((m) => m.goMushaf(intent));
/** Where a goal is done (null: nowhere to go, it is marked in place). `page`: the page to read next. */
export function goFor(g: GoalProgress, page?: number): (() => void) | null {
  switch (g.kind) {
    case 'pages': case 'surahs': return () => goMushaf(page ? `page:${page}` as const : undefined);
    case 'listen': return () => goMushaf('listen');
    case 'dhikr': return () => openTasbihFor(g.dhikr as DhikrId);
    case 'adhkar': return () => openAdhkarSession(g.period ?? 's');
    case 'duas': return () => void import('../ui/dayLanterns').then((m) => m.openNextMoment());
    case 'nights': return () => openDuaSession('sleep');
    case 'lessons': case 'memorise': return () => { location.hash = '#/learn'; };
    case 'reels': return () => { location.hash = '#/drafts'; };
    default: return null;
  }
}

/** Every goal chest waiting today and this week (+ the day's, the week's and Friday's Al-Kahf), as the web's harvest. */
export async function waitingChests(): Promise<{ id: string; label: string; light: number; m: { title: string; sub: string; kicker?: string } }[]> {
  const [{ todayGoals, weekGoals, weekClaimed }, { goalClaimed, pageReadSince }, { isFriday, KAHF_PAGES }] =
    await Promise.all([import('./goals'), import('./journey'), import('./friday')]);
  const out: { id: string; label: string; light: number; m: { title: string; sub: string; kicker?: string } }[] = [];
  const list = todayGoals(), wk = weekGoals();
  for (const g of list) if (g.done >= g.target && !goalClaimed(g.id)) out.push({ id: g.id, label: goalLabel(g), light: lightFor(g), m: { title: goalLabel(g), sub: t('cel.goalSub') } });
  if (list.length > 1 && list.every((g) => g.done >= g.target) && !goalClaimed('all')) out.push({ id: 'all', label: t('chest.day'), light: ALL_LIGHT, m: { title: t('cel.allTitle'), sub: t('cel.allSub'), kicker: t('cel.all') } });
  if (isFriday() && !goalClaimed('kahf')) {
    const since = new Date(); since.setHours(0, 0, 0, 0);
    if (KAHF_PAGES.every((p) => pageReadSince(p, since.getTime()))) out.push({ id: 'kahf', label: mpt('mp.fri.kahf'), light: KAHF_LIGHT, m: { title: mpt('mp.fri.kahf'), sub: mpt('mp.fri.kahfDone'), kicker: mpt('mp.fri.title') } });
  }
  for (const g of wk) if (g.done >= g.target && !weekClaimed(g.id)) out.push({ id: g.id, label: goalLabel(g), light: lightFor(g), m: { title: goalLabel(g), sub: t('cel.goalSub') } });
  if (wk.length > 1 && wk.every((g) => g.done >= g.target) && !weekClaimed(weekAllId())) out.push({ id: weekAllId(), label: t('wkg.chest'), light: WEEK_ALL_LIGHT, m: { title: t('wkg.allTitle'), sub: t('wkg.allSub'), kicker: t('wkg.title') } });
  return out;
}
/** "Open all n chests": the harvest moment; on the phone (no harvest scene yet) each chest's own scene in turn. */
export async function harvestChests() {
  const list = await waitingChests();
  if (list.length < 2) return;
  const { momentsNative } = await import('../native/moment');
  if (momentsNative()) { for (const c of list) await openChest(c.id, c.light, c.m); return; }
  for (const c of list) c.light *= surprise(c.id) * useBoost();
  await play(() => import('../ui/harvest').then((m) => m.harvest(list)), () => { for (const c of list) claimGoal(c.id, c.light); });
}
