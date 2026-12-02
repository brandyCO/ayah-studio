// Me's own pages built by the phone (docs/native.md): #/me/streak (the streak card, the numbers, the next fire day, a
// month of lit days) and #/me/level (the level, XP to the next, what the next levels unlock). From the journey and XP.
import { colN, row, type N } from '../nativeUi';
import { Taps, alpha, bar, card, chip, drawn, iconArt, imageArt, iconBtn, img, look, surface, tx, type Built, type Look } from './base';
import { streakCard } from './goals';
import { addDays, dayStates, streak } from '../../data/journey';
import { dayKey } from '../../data/readLog';
import { isFireDay } from '../../data/fireDays';
import { MAX_LEVEL, levelLabel, levelProgress, levelStart, lookBand, myXp } from '../../data/xp';
import { ICON_TIERS } from '../../data/iconTiers';
import { locale } from '../../i18n';
import { fe } from '../../i18n/front';
import { bt, type BadgeKey } from '../../i18n/badges';
import { mpt } from '../../i18n/mePages';
import { haptic } from '../../ui/dom';

const parse = (k: string) => { const [y, m, d] = k.split('-').map(Number); return new Date(y, m - 1, d); };
let shownMonth = 0;

const back = async (tp: Taps, L: Look, title: string) => row({ p: [10, 12, 8, 12], gap: 6, bg: L.bg },
  iconBtn(await iconArt('back', 24, L.text), tp.on(() => { haptic(6); if (history.length > 1) history.back(); else location.hash = '#/goals'; }), mpt('mp.back')),
  tx(title, 24, L.text, { wt: 900, grow: 1, ln: 1 }));
const tile = (L: Look, n: string, label: string, k: string, bg?: string) => colN({ k, grow: 1, al: 'c', gap: 2, p: [12, 6, 12, 6], r: 16, bg: bg ?? L.soft, bd: [1.5, L.line] },
  tx(n, 22, L.text, { wt: 900 }), tx(label, 12, L.muted, { wt: 700, ta: 'c' }));

async function streakPage(tp: Taps, L: Look): Promise<Built> {
  const s = streak();
  const now = new Date();
  const month = new Date(now.getFullYear(), now.getMonth() - shownMonth, 1);
  const days = dayStates(dayKey(month), dayKey(new Date(month.getFullYear(), month.getMonth() + 1, 0)), now);
  const lit = days.filter((d) => d.state === 'lit' || d.state === 'revived').length;
  const lead = (parse(days[0].day).getDay() + 1) % 7;
  const wk = new Intl.DateTimeFormat(locale(), { weekday: 'narrow' });
  const today = dayKey(now);
  const freezes = (s.freeze.free ? 1 : 0) + (s.extra.free ? 1 : 0);
  let to = s.days + 1;
  while (!isFireDay(to)) to++;
  const left = to - s.days;
  const [flameK, prevK, nextK] = await Promise.all([iconArt('flame', 18, '#ffff8a1c'), iconArt('back', 20, shownMonth < 12 ? L.text : L.line), iconArt('right', 20, shownMonth ? L.text : L.line)]);
  const cells: N[] = [
    ...Array.from({ length: 7 }, (_, i) => tx(wk.format(parse(addDays('2026-01-03', i))), 12, L.muted, { wt: 800, ta: 'c', k: `w${i}` })),
    ...Array.from({ length: lead }, (_, i) => colN({ k: `g${i}`, h: 40 })),
    ...days.map((d) => {
      const on = d.state === 'lit' || d.state === 'revived', ice = d.state === 'frozen';
      return colN({ k: d.day, h: 40, r: 20, al: 'c', jc: 'c', bg: on ? '#ffff8a1c' : ice ? '#ff8fd3ff' : alpha(L.text, 0.05), bd: d.day === today ? [2, L.accent] : undefined },
        tx(on ? '✓' : ice ? '❄' : String(parse(d.day).getDate()), on || ice ? 16 : 13, on ? '#ffffffff' : ice ? '#ff1f4e8c' : L.muted, { wt: 900 }));
    }),
  ];
  const grid: N[] = [];
  for (let i = 0; i < cells.length; i += 7) {
    const r = cells.slice(i, i + 7);
    while (r.length < 7) r.push(colN({ h: 40 }));
    grid.push(row({ gap: 4, k: `row${i}` }, ...r.map((c) => colN({ grow: 1 }, c))));
  }
  const title = new Intl.DateTimeFormat(locale(), { month: 'long', year: 'numeric' }).format(month);
  const step = (by: number) => tp.on(() => { const n = Math.max(0, Math.min(12, shownMonth + by)); if (n === shownMonth) return; haptic(6); shownMonth = n; scr?.paint(); });
  return { top: await back(tp, L, mpt('mp.streak')), body: colN({ gap: 14, p: [6, 16, 120, 16] },
    await streakCard(tp, L),
    row({ gap: 8, k: 'tiles' }, tile(L, String(s.days), mpt('mp.stCur'), 't1'), tile(L, String(s.best), mpt('mp.stBest'), 't2'),
      tile(L, String(s.weeks), mpt('mp.stWeeks'), 't3'), tile(L, `${freezes} ❄`, mpt('mp.stFreezes'), 't4', alpha('#ff8fd3ff', 0.25))),
    s.days > 0 ? row({ gap: 8, k: 'fire' }, img(flameK, 18), tx(left === 1 ? fe(s.litToday ? 'st.fire1' : 'st.fire0', { m: to }) : fe('st.fireN', { n: left, m: to }), 14, L.text, { wt: 800, grow: 1 })) : null,
    card(L, { k: 'cal' },
      row({ gap: 8 }, iconBtn(prevK, step(1), mpt('mp.stPrev')), tx(title, 16, L.text, { wt: 900, grow: 1, ta: 'c' }), iconBtn(nextK, step(-1), mpt('mp.stNext'))),
      ...grid,
      tx(mpt('mp.stMonthLit', { n: lit }), 12, L.muted, { wt: 700 })),
    tx(mpt('mp.stHow'), 12, L.muted, { wt: 600 })) };
}

async function levelPage(tp: Taps, L: Look): Promise<Built> {
  const xp = myXp();
  const pr = levelProgress(xp);
  const nf = new Intl.NumberFormat(locale());
  const { RULES } = await import('../../ui/appIcons');
  type Step = { level: number; label: string; pic: () => Promise<string> };
  const steps: Step[] = [];
  for (const l of [5, 10, 20, 30, 40, 50]) steps.push({ level: l, label: mpt('mp.lvLook'), pic: () => iconArt('sparkle', 24, ['#ff6c5ce7', '#ffe9a514', '#ffd9a520'][Math.min(2, Math.floor(lookBand(l) / 2))]) });
  for (const id of ICON_TIERS) steps.push({ level: RULES[id].level, label: mpt('mp.lvIcon', { name: bt(`ic.${id}` as BadgeKey) }),
    pic: () => imageArt(`${import.meta.env.BASE_URL}icons/app-${id}.webp`, 40, 40) });
  steps.sort((a, b) => a.level - b.level);
  const next = steps.filter((x) => x.level > pr.level).slice(0, 4);
  const got = steps.filter((x) => x.level <= pr.level).slice(-2).reverse();
  const one = async (x: Step, done: boolean) => row({ k: `s:${x.level}:${x.label}`, gap: 12, p: [12, 12, 12, 12], r: 16, bg: done ? alpha(L.accent, 0.1) : L.card, bd: [1.5, done ? L.accent : L.line] },
    img(await x.pic(), 40, 40),
    colN({ grow: 1 }, tx(x.label, 14, L.text, { wt: 900 }), tx(levelLabel(x.level), 12, L.muted, { wt: 700 })),
    tx(done ? mpt('mp.lvGot') : `${nf.format(Math.max(0, levelStart(x.level) - xp))} XP`, 13, done ? L.accent : L.muted, { wt: 900 }));
  return { top: await back(tp, L, mpt('mp.level')), body: colN({ gap: 12, p: [6, 16, 120, 16] },
    colN({ k: 'hero', al: 'c', gap: 6, p: [20, 16, 20, 16], r: 24, g: { a: 160, s: [[0, '#ff8e7cf5'], [1, '#ff5a46d6']] }, edge: [5, '#ff3f2fa8'] },
      tx(String(pr.level), 56, '#ffffffff', { wt: 900 }),
      tx(levelLabel(pr.level), 18, '#ffffffff', { wt: 900 }),
      tx(mpt('mp.lvXp', { n: nf.format(xp) }), 13, '#e6ffffff', { wt: 700 }),
      row({ w: Math.max(200, innerWidth - 64), h: 12, r: 6, bg: '#40ffffff', clip: true, al: 's' }, pr.p > 0 ? colN({ h: 12, r: 6, bg: '#ffffc83d', pw: Math.max(0.04, pr.p) }) : null),
      tx(pr.level >= MAX_LEVEL ? mpt('mp.lvMax') : mpt('mp.lvNext', { n: nf.format(pr.need), level: levelLabel(pr.level + 1) }), 13, '#ffffffff', { wt: 800, ta: 'c' })),
    next.length ? tx(mpt('mp.lvUnlocks'), 17, L.text, { wt: 900 }) : null,
    ...await Promise.all(next.map((x) => one(x, false))),
    ...await Promise.all(got.map((x) => one(x, true))),
    tx(mpt('mp.lvHow'), 12, L.muted, { wt: 600 }),
    chip(L, mpt('mp.lvRanks'), tp.on(() => { location.hash = '#/ranks'; }))) };
}

let scr: { paint(): void } | null = null;
const PAGES: Record<string, (tp: Taps, L: Look) => Promise<Built>> = { streak: streakPage, level: levelPage };
export const PAGE_KEYS = Object.keys(PAGES);
export function mountPage(root: HTMLElement, page: string): () => void {
  const s = surface(`me-${page}`, root, PAGES[page], ['journey-changed', 'goals-changed', 'sync-arrived', 'theme-changed', 'rank-cache', 'my-look', 'prayer-changed']);
  scr = s;
  return () => { if (scr === s) scr = null; s.gone(); };
}
export { look };
