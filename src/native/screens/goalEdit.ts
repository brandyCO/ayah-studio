// Goals → ✎ and "＋ Add your own goal" on the phone's kit, as the web's goal editor and own-goal dialogs (ui/me.ts
// `openGoalEditor` / `openCustom`): a pace, then a row of choices per goal, the weekly goals, and the user's own goals.
// The goals themselves stay in data/goals.ts.
import { colN, row, type N } from '../nativeUi';
import { nativeSheet } from '../kit';
import { overlay } from './overlay';
import { chip, iconArt, img, tx, type Look, type Taps } from './base';
import { brandBtn } from './challengeCards';
import { CUSTOM_MAX, CUSTOM_TIMES, DHIKR, DHIKR_GOALS, DUA_GOALS, LESSON_GOALS, MEMO_GOALS, PAGE_GOALS, REEL_GOALS, WEEK_LISTEN, WEEK_NIGHTS,
  WEEK_PAGES, WEEK_REELS, WEEK_SURAHS, choosePace, goals, setGoals, type CustomGoal, type Pace } from '../../data/goals';
import { dir, locale, t, type Key } from '../../i18n';
import '../../i18n/late'; // the English strings outside the first page
import { haptic } from '../../ui/dom';

const head = (tp: Taps, L: Look, title: string, close: () => void) =>
  row({ gap: 8, al: 'c' }, tx(title, 20, L.text, { wt: 900, grow: 1 }),
    row({ w: 36, h: 36, r: 18, jc: 'c', al: 'c', tap: tp.on(close), label: t('common.close') }, tx('✕', 16, L.muted, { wt: 900 })));
const label = (L: Look, s: string) => tx(s, 16, L.text, { wt: 800 });

export function openGoalEditorNative() {
  haptic(6);
  const sh = nativeSheet((tp, L, close) => {
    const g = goals();
    const line = (name: string, list: readonly number[], cur: number, set: (n: number) => void, fmt = (n: number) => String(n)): N =>
      colN({ gap: 6 }, label(L, name), row({ gap: 8, wrap: true },
        ...list.map((n) => chip(L, n ? fmt(n) : t('goal.off'), tp.on(() => { set(n); setGoals(g); haptic(6); void sh.update(); }), n === cur))));
    return colN({ gap: 14 },
      head(tp, L, t('goal.editTitle'), close),
      colN({ gap: 6 }, label(L, t('pace.title')), row({ gap: 8, wrap: true },
        ...(['gentle', 'steady', 'devoted'] as Pace[]).map((p) => chip(L, t(`pace.${p}` as Key), tp.on(() => { choosePace(p); haptic(); void sh.update(); }))))),
      line(t('goal.ePages'), PAGE_GOALS, g.pages, (n) => { g.pages = n; }),
      line(t('goal.eMemo'), MEMO_GOALS, g.memorise, (n) => { g.memorise = n; }),
      line(t('goal.eReels'), REEL_GOALS, g.reels, (n) => { g.reels = n; }),
      ...DHIKR.map((x) => line(t(x.key as Key), DHIKR_GOALS, g.dhikr[x.id] ?? 0, (n) => { if (n) g.dhikr[x.id] = n; else delete g.dhikr[x.id]; })),
      line(t('goal.eAdhkar'), [0, 1], g.adhkar ? 1 : 0, (n) => { g.adhkar = !!n; }, () => t('goal.on')),
      line(t('goal.eDuas'), DUA_GOALS, g.duas, (n) => { g.duas = n; }),
      line(t('goal.eLessons'), LESSON_GOALS, g.lessons, (n) => { g.lessons = n; }),
      tx(t('wkg.title'), 18, L.text, { wt: 900 }),
      line(t('wkg.ePages'), WEEK_PAGES, g.weekly.pages, (n) => { g.weekly.pages = n; }),
      line(t('wkg.eListen'), WEEK_LISTEN, g.weekly.listen, (n) => { g.weekly.listen = n; }, (n) => t('wkg.min', { n })),
      line(t('wkg.eSurahs'), WEEK_SURAHS, g.weekly.surahs, (n) => { g.weekly.surahs = n; }),
      line(t('wkg.eReels'), WEEK_REELS, g.weekly.reels, (n) => { g.weekly.reels = n; }),
      line(t('wkg.eNights'), WEEK_NIGHTS, g.weekly.nights, (n) => { g.weekly.nights = n; }),
      colN({ gap: 6 }, label(L, t('cg.mine')),
        ...g.custom.map((c) => row({ k: c.id, p: [12, 12, 12, 12], r: 14, bg: L.soft, gap: 4, tap: tp.on(() => { close(); openCustomGoalNative(c); }) },
          tx(c.name, 15, L.text, { wt: 700, ln: 1 }), tx(` · ${c.target === 1 ? t('cg.once') : `×${c.target}`}`, 13, L.muted, { wt: 500 }))),
        g.custom.length < CUSTOM_MAX
          ? row({ p: [12, 12, 12, 12], r: 14, bg: L.soft, tap: tp.on(() => { close(); openCustomGoalNative(); }) }, tx(`＋  ${t('cg.add')}`, 15, L.text, { wt: 700 }))
          : tx(t('cg.full'), 13, L.muted, { wt: 500 })));
  });
}

/** Add or change one of the user's own goals: a name, how many times, which days. */
export function openCustomGoalNative(c?: CustomGoal) {
  haptic(6);
  const cur: CustomGoal = c ? { ...c, days: [...c.days] } : { id: Date.now().toString(36), name: '', target: 1, days: [] };
  const wd = new Intl.DateTimeFormat(locale(), { weekday: 'short' });
  const order = [1, 2, 3, 4, 5, 6, 0];
  let first = true;
  const save = (close: () => void) => {
    cur.name = cur.name.trim().slice(0, 40);
    if (!cur.name) return;
    const g = goals();
    const i = g.custom.findIndex((x) => x.id === cur.id);
    if (i >= 0) g.custom[i] = cur; else if (g.custom.length < CUSTOM_MAX) g.custom.push(cur);
    setGoals(g);
    close();
  };
  const pg = overlay('goal-own', async (tp, L, close) => {
    const backK = await iconArt('back', 24, L.text);
    const ch = (s: string, on: boolean, f: () => void) => chip(L, s, tp.on(() => { f(); haptic(6); pg.paint(); }), on);
    const body = colN({ p: [4, 16, 120, 16], gap: 16 },
      colN({ gap: 6 }, label(L, t('cg.name')), colN({ id: 'f:name', h: 50, r: 14, bg: L.card, bd: [1.5, L.line] })),
      colN({ gap: 6 }, label(L, t('cg.times')), row({ gap: 8, wrap: true },
        ...CUSTOM_TIMES.map((n) => ch(n === 1 ? t('cg.once') : `×${n}`, cur.target === n, () => { cur.target = n; })))),
      colN({ gap: 6 }, label(L, t('cg.days')), row({ gap: 8, wrap: true },
        ch(t('cg.every'), !cur.days.length, () => { cur.days = []; }),
        ...order.map((d) => ch(wd.format(new Date(2026, 0, 4 + d)), cur.days.includes(d), () => {
          cur.days = cur.days.includes(d) ? cur.days.filter((x) => x !== d) : [...cur.days, d];
          if (cur.days.length === 7) cur.days = [];
        })))),
      tx(t('cg.private'), 13, L.muted, { wt: 500 }),
      row({ gap: 8, al: 'c' }, brandBtn(L, t('cg.save'), tp.on(() => save(close))),
        c ? chip(L, t('cg.delete'), tp.on(() => { const g = goals(); g.custom = g.custom.filter((x) => x.id !== cur.id); setGoals(g); close(); })) : null));
    const focus = first;
    first = false;
    return {
      top: row({ p: [10, 12, 8, 12], gap: 6, bg: L.bg, al: 'c' },
        colN({ w: 42, h: 42, al: 'c', jc: 'c', r: 21, tap: tp.on(close), label: t('common.close') }, img(backK, 24)),
        tx(t(c ? 'cg.edit' : 'cg.title'), 22, L.text, { wt: 900, grow: 1, ln: 1 })),
      body,
      fields: [{ id: 'f:name', c: L.text, hc: L.muted, z: 16, rtl: dir() === 'rtl', hint: t('cg.placeholder'), value: focus ? cur.name : undefined, focus: focus && !c, enter: 'done' }],
    };
  }, { onField: (_f, v) => { cur.name = v.slice(0, 40); } });
}
