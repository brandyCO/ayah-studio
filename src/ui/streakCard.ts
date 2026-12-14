// The streak card as a home-screen widget (owner request 2026-11-30, "exactly the same"): the Me tab's card — the sky
// of the hour (the seven skies of me.css), the user's own character, the flame, the count and the week — is laid out
// here with the same classes and styles, then turned into a picture (SVG foreignObject with every computed style
// inlined → canvas → WebP) for each sky of today and tomorrow. StreakWidget.java shows the picture for the sky of the
// moment and changes it at each sky change; a home-screen widget cannot play a moving loop, so the motion stays in
// the app (a tap on the widget opens it). Only redrawn when something on the card changed (`streakCardSig`).
import './me.css';
import './figure.css';
import { streak, type Streak } from '../data/journey';
import { dayKey, readLog } from '../data/readLog';
import { prayerDay } from '../data/prayer';
import { levelLabel, levelOf, myXp } from '../data/xp';
import { isFireDay } from '../data/fireDays';
import { locale, t } from '../i18n';
import '../i18n/late'; // the English strings outside the first page
import { fe } from '../i18n/front';
import { h } from './dom';
import { flame, flameTier } from './flame';
import { dayMark } from './streakMoment';
import { figureSvg, parse as parseFig } from './figure';
import { dayLook } from './actor';

export const SKIES = ['wake', 'fajr', 'dhuhr', 'asr', 'maghrib', 'isha', 'sleep'] as const;
export type Sky = (typeof SKIES)[number];

/** When each sky starts on a day (ms): wake, fajr, dhuhr, asr, maghrib, isha, sleep — the same rule as Me's paintSky. */
export async function skyTimes(day: Date): Promise<number[]> {
  const at = (hr: number) => new Date(day.getFullYear(), day.getMonth(), day.getDate(), 0, Math.round(hr * 60)).getTime();
  try {
    const p = await prayerDay(day);
    if (p) {
      const M = 60_000, [fajr, sunrise, , asr, maghrib, isha] = p.map((d) => d.getTime());
      return [fajr - 120 * M, fajr, sunrise + 30 * M, asr, maghrib - 25 * M, isha, isha + 150 * M];
    }
  } catch { /* by the hour */ }
  return [3, 5, 7, 15, 17.5, 19, 22].map(at);
}

type Fitting = HTMLElement & { fit?: () => [number, number] };
const parseDay = (k: string) => { const [y, m, d] = k.split('-').map(Number); return new Date(y, m - 1, d); };

/** The card for one sky, laid out at w × h CSS px (the widget's size in dp), in the most complete form that fits. */
function buildCard(s: Streak, sky: Sky, w: number, h0: number, at: Date, today: boolean): HTMLElement {
  const narrowFmt = new Intl.DateTimeFormat(locale(), { weekday: 'narrow' });
  const shortFmt = new Intl.DateTimeFormat(locale(), { weekday: 'short' });
  const narrowUnique = new Set(Array.from({ length: 7 }, (_, i) => narrowFmt.format(new Date(2026, 0, 4 + i)))).size === 7;
  const dayFmt = (d: Date) => (narrowUnique ? narrowFmt.format(d) : shortFmt.format(d).replace(/\.$/, '').slice(0, 2));
  const first = s.days === 0 && s.best === 0 && !s.lost;
  const tier = first ? flameTier(1, true) : flameTier(s.days, s.litToday);
  const xp = myXp();
  const chips = () => {
    const out: HTMLElement[] = [];
    if (s.days > 0) {
      let to = s.days + 1;
      while (!isFireDay(to)) to++;
      let from = s.days;
      while (from > 0 && !isFireDay(from)) from--;
      const left = to - s.days;
      const p = Math.max(0.06, Math.min(1, (s.days - from) / Math.max(1, to - from)));
      const label = left === 1 ? fe(s.litToday ? 'st.fire1' : 'st.fire0', { m: to }) : fe('st.fireN', { n: left, m: to });
      out.push(h('span', { class: 'me-chip me-fire' }, h('span', { class: 'me-fire-t' }, label),
        h('span', { class: 'me-fire-bar' }, h('i', { style: `width:${Math.round(p * 100)}%` }))));
    }
    if (s.weeks) out.push(h('span', { class: 'me-chip' }, t(s.weeks === 1 ? 'me.week1' : 'me.weeks', { n: s.weeks })));
    if (s.best > s.days) out.push(h('span', { class: 'me-chip' }, t('me.best', { n: s.best })));
    if (xp > 0) out.push(h('span', { class: 'me-chip me-level' }, levelLabel(levelOf(xp))));
    return out;
  };
  // The character as the day would show it (reading by day once a page was read, the lantern at night).
  let fig: HTMLElement | null = null;
  let code: string | null = null;
  try { code = localStorage.getItem('rankFigure'); } catch { /* ignore */ }
  if (code && parseFig(code)) {
    const look = dayLook(code, { read: today && (readLog()[dayKey()]?.length ?? 0) > 0, bedtime: false, now: at });
    const f = parseFig(look.code);
    if (f) {
      fig = h('span', { class: 'fg-actor me-actor sw-fig' });
      const img = h('img', { alt: '' }) as HTMLImageElement;
      img.src = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(figureSvg(f, { still: true }).replace('<svg ', '<svg xmlns="http://www.w3.org/2000/svg" width="200" height="262" '))}`;
      fig.append(img);
    }
  }
  const card = h('section', { class: `me-hero sky-${sky} sw-card` });
  card.style.cssText = `width:${w}px;height:${h0}px`;
  const fill = (o: { row: boolean; size: number; chips: boolean; week: boolean; status: boolean }, ch: number) => {
    card.classList.toggle('sw-row', o.row);
    card.style.setProperty('--sw-fig', `${Math.round(o.row ? Math.min(86, ch * 0.46) : 86)}px`);
    const status = first ? fe('g2.sub') : s.days === 0 ? t('me.statusStart') : s.litToday ? t('me.statusLit') : t('me.statusKeep');
    card.replaceChildren(
      h('div', { class: 'me-top' },
        h('div', { class: `me-flame${first ? ' waiting' : ''}` }, flame(tier, o.size, true)),
        h('div', { class: 'me-top-txt' },
          first ? h('div', { class: 'me-count me-first' }, h('b', {}, fe('g2.title')))
            : h('div', { class: 'me-count' }, h('b', {}, String(s.days)), h('span', {}, t(s.days === 1 ? 'me.day' : 'me.days', { n: s.days }))),
          o.status ? h('p', { class: 'me-status' }, status) : '')),
      o.week ? h('div', { class: 'me-week' }, ...s.week.map((d) => h('span', { class: `me-pip ${d.state}` }, dayMark(d.state),
        h('span', { class: 'me-pip-d' }, dayFmt(parseDay(d.day)))))) : '',
      o.chips ? h('div', { class: 'me-chips' }, ...chips()) : '',
      fig ?? '');
  };
  // The card as on Me, at Me's own proportions: when the widget is shorter, the card is laid out a little larger and
  // the picture scaled down (k), so it stays the same card. Only a very short widget gets the one-row form.
  const full = [
    { row: false, size: 104, chips: true, week: true, status: true },
    { row: false, size: 104, chips: false, week: true, status: true },
    { row: false, size: 88, chips: false, week: true, status: true },
  ];
  const row = [
    { row: true, size: Math.min(96, Math.round(h0 * 0.42)), chips: false, week: true, status: true },
    { row: true, size: Math.min(96, Math.round(h0 * 0.5)), chips: false, week: false, status: true },
    { row: true, size: Math.min(96, Math.round(h0 * 0.5)), chips: false, week: false, status: false },
  ];
  const fits = (cw: number, ch: number) => card.scrollHeight <= ch + 1 && card.scrollWidth <= cw + 1;
  // A wide, short widget looks better in the one-row form than as a tiny whole card.
  const kMax = w / h0 > 1.45 ? 1.5 : 2.3;
  (card as Fitting).fit = () => {
    for (const [i, o] of full.entries()) {
      for (let k = 1; k <= (i === 0 ? 1.3 : kMax) + 1e-6; k += 0.05) {
        const cw = Math.round(w * k), ch = Math.round(h0 * k);
        card.style.width = `${cw}px`;
        card.style.height = `${ch}px`;
        fill(o, ch);
        if (fits(cw, ch)) return [cw, ch];
      }
    }
    card.style.width = `${w}px`;
    card.style.height = `${h0}px`;
    for (const o of row) { fill(o, h0); if (fits(w, h0)) return [w, h0]; }
    return [w, h0];
  };
  return card;
}

import { picture } from '../native/domPicture';

export interface CardJob { key: string; day: string; sky: Sky; w: number; h: number; sig: string }

/** Every picture the widgets need now: each sky still to come today and each sky of tomorrow, per widget size. */
export async function cardJobs(sizes: [number, number][]): Promise<{ jobs: CardJob[]; skies: { d: string; t: number[] }[] }> {
  const now = new Date();
  const tomorrow = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1, 12);
  const days = [now, tomorrow];
  const skies = await Promise.all(days.map(async (d) => ({ d: dayKey(d), t: await skyTimes(d) })));
  let fig = '';
  try { fig = localStorage.getItem('rankFigure') ?? ''; } catch { /* ignore */ }
  const base = [fig, document.documentElement.dataset.theme ?? '', locale(), myXp() > 0 ? levelOf(myXp()) : 0, 2];
  const jobs: CardJob[] = [];
  days.forEach((d, i) => {
    const s = streak(d);
    const read = i === 0 && (readLog()[dayKey()]?.length ?? 0) > 0;
    const st = JSON.stringify([s.days, s.litToday, s.weeks, s.best, s.week, !!s.lost, read, ...base]);
    const t = skies[i].t;
    SKIES.forEach((sky, k) => {
      // Today: only the skies still to come (sleep: the night after Isha).
      if (i === 0 && k < 6 && t[k + 1] <= now.getTime()) return;
      for (const [w, hh] of sizes) jobs.push({ key: `${skies[i].d}-${sky}-${w}x${hh}`, day: skies[i].d, sky, w, h: hh, sig: st });
    });
  });
  return { jobs, skies };
}

/** When the picture for a sky is shown (for the character's look: reading, morning, the lantern at night). */
function lookTime(day: string, sky: Sky, t: number[], today: boolean): Date {
  const k = SKIES.indexOf(sky);
  if (sky === 'sleep') { const d = parseDay(day); d.setHours(today ? 23 : 1, 30); return d; }
  return new Date((t[k] + t[k + 1]) / 2);
}

/** Draws one picture. The card is laid out off screen in the live page (so every style applies), then removed. */
export async function drawCard(job: CardJob, skies: { d: string; t: number[] }[]): Promise<string> {
  const day = skies.find((x) => x.d === job.day) ?? skies[0];
  const today = job.day === dayKey();
  const at = lookTime(job.day, job.sky, day.t, today);
  const s = streak(today ? new Date() : new Date(parseDay(job.day).getTime() + 12 * 3600e3));
  const box = h('div', { class: 'sw-stage', 'aria-hidden': 'true' });
  const card = buildCard(s, job.sky, job.w, job.h, at, today);
  box.append(card);
  document.body.append(box);
  try {
    const [cw, ch] = (card as Fitting).fit?.() ?? [job.w, job.h];
    await Promise.all([...card.querySelectorAll('img')].map((i) => i.decode().catch(() => {})));
    // ≈ 380,000 pixels at most: the widget's picture travels to the launcher in one call (WidgetArt.density()).
    const scale = Math.min(3, Math.sqrt(380_000 / (cw * ch)));
    return await picture(card, cw, ch, scale);
  } finally {
    box.remove();
  }
}
