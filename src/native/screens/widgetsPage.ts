// #/me/widgets on the phone (docs/native.md), from the widgets' own data: each home-screen widget drawn small with the
// user's numbers (styles.css .wg-pv: a 128 × 96 night card), its words, "Add to home screen" where the launcher can,
// the steps by hand where it cannot. As ui/widgetsPage.ts lays it out on the web.
import { colN, row, type N } from '../nativeUi';
import { Taps, chip, drawn, iconArt, iconBtn, img, meCard, surface, svgArt, tx, type Built, type Look } from './base';
import { streak, todayRec } from '../../data/journey';
import { DHIKR, goals } from '../../data/goals';
import { PRAYERS, nextPrayer } from '../../data/prayer';
import { todaysAyah } from '../../data/daily';
import { loadMeta } from '../../data/quran';
import { locale, t, uiRef, type Key } from '../../i18n';
import '../../i18n/late'; // the English strings outside the first page
import { isNative } from '../../native';
import { haptic, toast } from '../../ui/dom';
import { flame, flameTier } from '../../ui/flame';
import { dailyWidgetLang, setDailyWidgetLang } from '../../ui/morning';
import { mpt } from '../../i18n/mePages';
import { dyt } from '../../i18n/daily';
import { WIDGETS, pinWidget, widgetStatus, type WidgetKind, type WidgetStatus } from '../../ui/widgets';

const WHITE = '#ffffffff', SOFT = '#bfffffff';
const timeFmt = () => new Intl.DateTimeFormat(locale(), { hour: 'numeric', minute: '2-digit' });
const pvBox = (daily: boolean, ...kids: (N | null)[]): N => colN({ w: 128, h: 96, p: [10, 12, 10, 12], r: 22, clip: true,
  g: { a: 160, s: daily ? [[0, '#ff1b3a30'], [1, '#ff0a1813']] : [[0, '#ff10241d'], [1, '#ff07130f']] }, bd: [1, '#0fffffff'] }, ...kids);
const small = (s: string) => tx(s, 10.5, SOFT, { wt: 400, lh: 13 });
const big = (s: string) => tx(s, 22, WHITE, { wt: 700, lh: 24 });

export async function preview(kind: WidgetKind, lit = false): Promise<N> {
  if (kind === 'streak') {
    // lit: the offer after a reminders yes shows the widget as it will look once today's flame is lit (≥ 1 day)
    const s0 = streak(), s = lit ? { ...s0, days: Math.max(1, s0.days), litToday: true } : s0;
    const fk = await drawn(`wg-fl:${flameTier(s.days, s.litToday)}`, () => flame(flameTier(s.days, s.litToday), 46, true), 46, 46);
    return pvBox(false, row({ grow: 1, al: 'c', gap: 8 }, img(fk, 46), colN({ grow: 1 }, big(String(s.days)), tx(t('w.dayStreak', { n: s.days }), 10.5, SOFT, { wt: 400, lh: 13, ln: 2 }))));
  }
  if (kind === 'tasbih') {
    const d = DHIKR[0];
    const target = goals().dhikr[d.id] || 33, n = todayRec().dk?.[d.id] ?? 0, f = Math.min(1, n / target);
    const a = f * Math.PI * 2, x = 23 + 21 * Math.sin(a), y = 23 - 21 * Math.cos(a);
    const arc = f >= 1 ? '<circle cx="23" cy="23" r="21" fill="none" stroke="#3dd1ad" stroke-width="4"/>'
      : f > 0 ? `<path d="M23 2A21 21 0 ${f > 0.5 ? 1 : 0} 1 ${x.toFixed(2)} ${y.toFixed(2)}" fill="none" stroke="#3dd1ad" stroke-width="4"/>` : '';
    const ring = await svgArt(`wg-ring:${Math.round(f * 100)}`, `<circle cx="23" cy="23" r="21" fill="none" stroke="rgba(255,255,255,.12)" stroke-width="4"/>${arc}<circle cx="23" cy="23" r="19" fill="#0c1d17"/>`, 46, 46, WHITE, '0 0 46 46');
    return pvBox(false, row({ grow: 1, al: 'c', gap: 8 },
      colN({ w: 46, h: 46, jc: 'c', al: 'c' }, img(ring, 46, 46, { abs: [0, null, null, 0] }), tx(String(n), 14, WHITE, { wt: 700 })),
      colN({ grow: 1 }, tx(d.ar, 15, WHITE, { f: 'q', wt: 400, lh: 22, rtl: true }), small(`${n} / ${target}`))));
  }
  if (kind === 'prayer') {
    const nx = await nextPrayer().catch(() => null);
    const dots = row({ gap: 5 }, ...PRAYERS.filter((p) => p !== 'sunrise').map((p) => colN({ w: 6, h: 6, r: 3, bg: nx?.name === p ? '#ff3dd1ad' : '#40ffffff' })));
    return pvBox(false, colN({ grow: 1, jc: 'c', gap: 6 },
      nx ? colN({}, small(t('w.next')), big(t(`pr.${nx.name}` as Key)), small(timeFmt().format(nx.at)))
        : colN({}, tx(t('pr.title'), 17, WHITE, { wt: 700, lh: 21 }), small(t('w.noLocation'))), dots));
  }
  if (kind === 'duas') {
    const lit = todayRec().dm?.length ?? 0;
    return pvBox(false, colN({ grow: 1, jc: 'c', gap: 8 }, colN({}, small(mpt('mp.wgDuas')), big(`${lit}/7`)),
      row({ gap: 4 }, ...Array.from({ length: 7 }, (_, i) => colN({ w: 9, h: 13, r: 4, ...(i < lit ? { g: { a: 180, s: [[0, '#ffffd68c'], [1, '#fff2a03c']] } } : { bg: '#29ffffff', bd: [1, '#4dffffff'] }) })))));
  }
  if (kind === 'mine') {
    const [meta, d, mod] = await Promise.all([loadMeta(), todaysAyah(), import('../../data/myAyah')]).catch(() => [null, null, null] as const);
    const m = meta && d && mod ? await mod.myAyah(new Date(), d).catch(() => null) : null;
    return pvBox(true, colN({ minH: 76, jc: 'e' }, small(dyt('dy.mine')), tx(m && meta ? uiRef(meta[m.s - 1], m.a) : dyt('dy.wgMine'), 15, WHITE, { wt: 700, lh: 19 })));
  }
  const item = await todaysAyah().catch(() => null);
  let ref = '';
  if (item) { const meta = await loadMeta().catch(() => null); const sm = meta?.[item.s - 1]; if (sm) ref = uiRef(sm, item.from, item.to); }
  return pvBox(true, colN({ minH: 76, jc: 'e' }, small(t('wg.dailyHead')), tx(ref || t('wg.daily'), 15, WHITE, { wt: 700, lh: 19 })));
}

export function mount(root: HTMLElement): () => void {
  const native = isNative();
  let status: WidgetStatus | null = null;
  const scr = surface('me-widgets', root, async (tp: Taps, L: Look): Promise<Built> => {
    status ??= await widgetStatus();
    const st = status;
    const backK = await iconArt('back', 24, L.text);
    const top = row({ p: [10, 12, 8, 12], gap: 6, al: 'c', bg: L.bg },
      iconBtn(backK, tp.on(() => { haptic(6); location.hash = '#/me/settings'; }), t('me.settings')),
      tx(t('wg.title'), 19, L.text, { wt: 800, grow: 1, ln: 1 }));
    const cards = await Promise.all(WIDGETS.map(async (kind) => {
      const count = st.on[kind] ?? 0;
      const title = kind === 'duas' ? mpt('mp.wgDuas') : kind === 'mine' ? dyt('dy.wgMine') : kind === 'daily' ? dyt('dy.today') : t(`wg.${kind}` as Key);
      const desc = kind === 'duas' ? mpt('mp.wgDuasDesc') : kind === 'mine' ? dyt('dy.wgMineDesc') : kind === 'daily' ? dyt('dy.wgTodayDesc') : t(`wg.${kind}Desc` as Key);
      return meCard(L, { k: `wg:${kind}` }, row({ gap: 14, al: 'c' },
        await preview(kind),
        colN({ grow: 1, gap: 2 },
          tx(title, 16, L.text, { wt: 700 }),
          tx(desc, 13, L.muted, { wt: 400, lh: 18, p: [0, 0, 6, 0] }),
          kind === 'mine' ? colN({ gap: 4, p: [0, 0, 8, 0] }, tx(t('wg.dailyLang'), 13, L.muted, { wt: 400 }),
            row({ gap: 6, wrap: true }, ...(['ar', 'tr'] as const).map((l) => chip(L, l === 'ar' ? t('wg.langAr') : t('wg.langTr'),
              tp.on(() => { haptic(); setDailyWidgetLang(l); scr.paint(); }), dailyWidgetLang() === l)))) : null,
          row({ gap: 8, al: 'c', wrap: true },
            count ? tx(`✓ ${t('wg.onHome')}`, 13, L.accent, { wt: 600 }) : null,
            native && st.canPin ? chip(L, count ? t('wg.addAnother') : t('wg.add'), tp.on(async () => { haptic(); if (!(await pinWidget(kind))) toast(t('wg.cannot')); }), !count) : null))));
    }));
    const steps = native && !st.canPin ? meCard(L, {}, tx(t('wg.byHand'), 19, L.text, { wt: 800 }),
      ...[t('wg.step1'), t('wg.step2'), t('wg.step3')].map((s, i) => tx(`${i + 1}. ${s}`, 15, L.text, { wt: 400, lh: 26 }))) : null;
    return { top, body: colN({ p: [6, 16, 120, 16], gap: 14 },
      tx(native ? t('wg.intro') : t('wg.web'), 15, L.muted, { wt: 400, lh: 21 }),
      ...cards, steps,
      native && st.canPin ? tx(t('wg.after'), 13, L.muted, { wt: 400, lh: 18 }) : null) };
  }, ['journey-changed', 'theme-changed', 'prayer-changed']);
  // Back from the launcher's confirmation: what is on the home screen now.
  const onVis = async () => { if (document.hidden) return; status = await widgetStatus(); scr.paint(); };
  document.addEventListener('visibilitychange', onVis);
  const poll = native ? window.setInterval(() => void onVis(), 4000) : 0;
  return () => { document.removeEventListener('visibilitychange', onVis); clearInterval(poll); scr.gone(); };
}
