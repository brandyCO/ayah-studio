import { icon } from './icons';
// #/me/widgets (Me → Settings → Widgets): the four home-screen widgets (streak, tasbih, prayer
// times, today's ayah), each drawn small with the user's own numbers, with "Add to home screen"
// (Android 8+: the launcher places it after its own confirmation) or the steps by hand where a
// launcher cannot. Also the one-time hint on Me (`widgetHintOff`), shown on the Android app until a
// widget is on the home screen or the hint is closed.
import { streak, todayRec } from '../data/journey';
import { DHIKR, goals } from '../data/goals';
import { PRAYERS, nextPrayer } from '../data/prayer';
import { todaysAyah } from '../data/daily';
import { loadMeta } from '../data/quran';
import { locale, t, type Key, uiRef } from '../i18n';
import '../i18n/late'; // the English strings outside the first page
import { isNative } from '../native';
import { h, haptic, toast } from './dom';
import { flame, flameTier } from './flame';
import { dailyWidgetLang, setDailyWidgetLang } from './morning';
import { tabBar } from './tabs';
import { mpt } from '../i18n/mePages';
import { dyt } from '../i18n/daily';
import { WIDGETS, pinWidget, widgetStatus, type WidgetKind, type WidgetStatus } from './widgets';

const timeFmt = () => new Intl.DateTimeFormat(locale(), { hour: 'numeric', minute: '2-digit' });

/** A small picture of the widget with today's numbers. */
async function preview(kind: WidgetKind): Promise<HTMLElement> {
  if (kind === 'streak') {
    const s = streak();
    return h('div', { class: 'wg-pv wg-streak' },
      flame(flameTier(s.days, s.litToday), 46, true),
      h('div', {}, h('b', { class: 'wg-big' }, String(s.days)), h('span', { class: 'wg-small' }, t('w.dayStreak', { n: s.days }))));
  }
  if (kind === 'tasbih') {
    const d = DHIKR[0];
    const target = goals().dhikr[d.id] || 33;
    const n = todayRec().dk?.[d.id] ?? 0;
    const f = Math.min(1, n / target);
    return h('div', { class: 'wg-pv wg-tasbih' },
      h('span', { class: 'wg-ring', style: `--f:${f}` }, h('b', {}, String(n))),
      h('div', {}, h('b', { class: 'wg-ar', lang: 'ar', dir: 'rtl' }, d.ar), h('span', { class: 'wg-small' }, `${n} / ${target}`)));
  }
  if (kind === 'prayer') {
    const nx = await nextPrayer().catch(() => null);
    return h('div', { class: 'wg-pv wg-prayer' },
      nx
        ? h('div', {}, h('span', { class: 'wg-small' }, t('w.next')), h('b', { class: 'wg-big' }, t(`pr.${nx.name}` as Key)), h('span', { class: 'wg-small' }, timeFmt().format(nx.at)))
        : h('div', {}, h('b', {}, t('pr.title')), h('span', { class: 'wg-small' }, t('w.noLocation'))),
      h('div', { class: 'wg-dots' }, ...PRAYERS.filter((p) => p !== 'sunrise').map((p) => h('i', { class: nx?.name === p ? 'on' : '' }))));
  }
  if (kind === 'duas') {
    const lit = todayRec().dm?.length ?? 0;
    return h('div', { class: 'wg-pv wg-duas' },
      h('div', {}, h('span', { class: 'wg-small' }, mpt('mp.wgDuas')), h('b', { class: 'wg-big' }, `${lit}/7`)),
      h('div', { class: 'wg-lanterns' }, ...Array.from({ length: 7 }, (_, i) => h('i', { class: i < lit ? 'on' : '' }))));
  }
  if (kind === 'mine') {
    const [meta, d, mod] = await Promise.all([loadMeta(), todaysAyah(), import('../data/myAyah')]).catch(() => [null, null, null] as const);
    const m = meta && d && mod ? await mod.myAyah(new Date(), d).catch(() => null) : null;
    return h('div', { class: 'wg-pv wg-daily wg-mine' },
      h('div', {}, h('span', { class: 'wg-small' }, dyt('dy.mine')), h('b', {}, m && meta ? uiRef(meta[m.s - 1], m.a) : dyt('dy.wgMine'))));
  }
  const item = await todaysAyah().catch(() => null);
  let ref = '';
  if (item) {
    const meta = await loadMeta().catch(() => null);
    const sm = meta?.[item.s - 1];
    if (sm) ref = uiRef(sm, item.from, item.to);
  }
  return h('div', { class: 'wg-pv wg-daily' },
    h('div', {}, h('span', { class: 'wg-small' }, t('wg.dailyHead')), h('b', {}, ref || t('wg.daily'))));
}

export async function showMeWidgets(root: HTMLElement): Promise<() => void> {
  const body = h('div', {});
  const native = isNative();
  let status: WidgetStatus = await widgetStatus();
  const cards = await Promise.all(WIDGETS.map(async (kind) => ({ kind, pv: await preview(kind) })));

  const steps = () => h('section', { class: 'me-card' },
    h('h2', { class: 'me-h' }, t('wg.byHand')),
    h('ol', { class: 'wg-steps' }, h('li', {}, t('wg.step1')), h('li', {}, t('wg.step2')), h('li', {}, t('wg.step3'))));

  // Today's ayah: Arabic (pictures drawn by the app in its Quran font) or the chosen translation.
  const langChips = () => h('div', { class: 'wg-lang' },
    h('span', { class: 'muted small' }, t('wg.dailyLang')),
    h('div', { class: 'chips' }, ...(['ar', 'tr'] as const).map((l) => h('button', {
      class: `chip${dailyWidgetLang() === l ? ' on' : ''}`,
      onclick: () => { haptic(); setDailyWidgetLang(l); paint(); },
    }, l === 'ar' ? t('wg.langAr') : t('wg.langTr')))));

  const paint = () => {
    body.replaceChildren(
      h('p', { class: 'muted wg-intro' }, native ? t('wg.intro') : t('wg.web')),
      ...cards.map(({ kind, pv }) => {
        const count = status.on[kind] ?? 0;
        return h('section', { class: 'me-card wg-card' },
          pv,
          h('div', { class: 'wg-text' },
            h('h3', {}, kind === 'duas' ? mpt('mp.wgDuas') : kind === 'mine' ? dyt('dy.wgMine') : kind === 'daily' ? dyt('dy.today') : t(`wg.${kind}` as Key)),
            h('p', { class: 'muted small' }, kind === 'duas' ? mpt('mp.wgDuasDesc') : kind === 'mine' ? dyt('dy.wgMineDesc') : kind === 'daily' ? dyt('dy.wgTodayDesc') : t(`wg.${kind}Desc` as Key)),
            kind === 'mine' ? langChips() : '',
            h('div', { class: 'wg-actions' },
              count ? h('span', { class: 'wg-on' }, `✓ ${t('wg.onHome')}`) : '',
              native && status.canPin ? h('button', {
                class: `chip${count ? '' : ' on'}`,
                onclick: async () => {
                  haptic();
                  if (!(await pinWidget(kind))) toast(t('wg.cannot'));
                },
              }, count ? t('wg.addAnother') : t('wg.add')) : '')));
      }),
      native && !status.canPin ? steps() : native ? h('p', { class: 'muted small wg-intro' }, t('wg.after')) : '');
  };
  paint();
  // Back from the launcher's confirmation: show what is on the home screen now.
  const onVis = async () => {
    if (document.hidden) return;
    status = await widgetStatus();
    paint();
  };
  document.addEventListener('visibilitychange', onVis);
  const poll = native ? window.setInterval(() => void onVis(), 4000) : 0;
  root.append(
    h('header', { class: 'topbar' },
      h('a', { class: 'icon-btn back-btn', href: '#/me/settings', 'aria-label': t('me.settings') }, icon('back', 22)),
      h('div', { class: 'brand' }, h('h1', {}, t('wg.title')))),
    body, tabBar('me'));
  return () => {
    document.removeEventListener('visibilitychange', onVis);
    clearInterval(poll);
  };
}

const HINT = 'widgetHintOff';
/** The hint card on Me: only in the Android app, while no widget is on the home screen. */
export async function widgetHint(): Promise<HTMLElement | null> {
  if (!isNative()) return null;
  try { if (localStorage.getItem(HINT)) return null; } catch { /* ignore */ }
  const st = await widgetStatus();
  if (!st.canPin || WIDGETS.some((k) => st.on[k] > 0)) return null;
  const s = streak();
  const off = () => { try { localStorage.setItem(HINT, '1'); } catch { /* ignore */ } card.remove(); };
  const card = h('section', { class: 'me-card wg-hint' },
    flame(flameTier(Math.max(1, s.days), true), 40, true),
    h('div', { class: 'wg-text' },
      h('b', {}, t('wg.hint')),
      h('div', { class: 'wg-actions' },
        h('button', { class: 'chip on', onclick: async () => { haptic(); if (await pinWidget('streak')) off(); else toast(t('wg.cannot')); } }, t('wg.add')),
        h('a', { class: 'chip', href: '#/me/widgets' }, t('wg.all')))),
    h('button', { class: 'icon-btn wg-x', 'aria-label': t('common.close'), onclick: off }, '✕'));
  return card;
}
