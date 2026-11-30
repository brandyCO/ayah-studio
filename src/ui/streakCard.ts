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
            : h('div', { class: 'me-count' }, h('b', {}, String(s.days)), h('span', {}, t(s.days === 1 ? 'me.day' : 'me.days'))),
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

// --- the picture: every computed style inlined into an SVG foreignObject ---
const SKIP = /^(animation|transition|will-change|cursor|pointer-events|user-select|-webkit-user|caret|outline|content-visibility|contain|view-transition|offset)/;
const SVG_PROPS = ['fill', 'fill-opacity', 'stop-color', 'stop-opacity', 'stroke', 'stroke-width', 'stroke-linecap', 'stroke-linejoin', 'stroke-dasharray', 'stroke-dashoffset', 'opacity', 'color', 'display', 'width', 'height', 'transform', 'transform-origin', 'overflow'];

function styleText(cs: CSSStyleDeclaration, props?: string[]) {
  let s = '';
  if (props) { for (const p of props) s += `${p}:${cs.getPropertyValue(p)};`; return s; }
  for (let i = 0; i < cs.length; i++) {
    const p = cs[i];
    if (!SKIP.test(p)) s += `${p}:${cs.getPropertyValue(p)};`;
  }
  return s;
}

function inline(src: Element, dst: Element, inSvg: boolean) {
  const svg = inSvg || src instanceof SVGElement;
  if (src instanceof HTMLCanvasElement) {
    const img = document.createElement('img');
    try { img.src = src.toDataURL('image/png'); } catch { /* empty */ }
    img.setAttribute('style', styleText(getComputedStyle(src)));
    dst.replaceWith(img);
    return;
  }
  const cs = getComputedStyle(src);
  dst.setAttribute('style', svg ? styleText(cs, SVG_PROPS) : styleText(cs));
  const sk = src.children, dk = dst.children;
  const pairs: [Element, Element][] = [];
  for (let i = 0; i < sk.length; i++) pairs.push([sk[i], dk[i]]);
  for (const [a, b] of pairs) if (b) inline(a, b, svg);
  if (svg) return;
  for (const ps of ['::before', '::after'] as const) {
    const pc = getComputedStyle(src, ps);
    const c = pc.content;
    if (!c || c === 'none' || c === 'normal') continue;
    const sp = document.createElement('span');
    sp.setAttribute('style', styleText(pc));
    const txt = /^["'](.*)["']$/.exec(c)?.[1];
    if (txt) sp.textContent = txt;
    if (ps === '::before') dst.prepend(sp); else dst.append(sp);
  }
}

const fontData = new Map<string, Promise<string>>();
function font(url: string): Promise<string> {
  let p = fontData.get(url);
  if (!p) {
    p = fetch(url).then((r) => r.blob()).then((b) => new Promise<string>((ok) => {
      const fr = new FileReader();
      fr.onload = () => ok(String(fr.result));
      fr.onerror = () => ok('');
      fr.readAsDataURL(b);
    })).catch(() => '');
    fontData.set(url, p);
  }
  return p;
}
async function fontFaces(text: string) {
  const base = import.meta.env.BASE_URL;
  const list: [string, string, string][] = [
    ['Nunito', `${base}fonts/Nunito-latin.woff2`, '200 1000'],
    ['Nunito', `${base}fonts/Nunito-latin-ext.woff2`, '200 1000'],
  ];
  if (/[؀-ۿ]/.test(text)) {
    list.push(['ArabicUI', `${base}fonts/NotoSansArabic-Regular.woff2`, '100 600'], ['ArabicUI', `${base}fonts/NotoSansArabic-Bold.woff2`, '601 1000']);
  }
  const faces = await Promise.all(list.map(async ([fam, url, wt]) => {
    const d = await font(url);
    return d ? `@font-face{font-family:'${fam}';src:url(${d}) format('woff2');font-weight:${wt};}` : '';
  }));
  return faces.join('');
}

/** The laid-out card as a WebP data URL, `scale` px per CSS px. */
async function picture(card: HTMLElement, w: number, hgt: number, scale: number): Promise<string> {
  const clone = card.cloneNode(true) as HTMLElement;
  inline(card, clone, false);
  clone.style.margin = '0';
  clone.style.borderRadius = '0';
  clone.style.boxShadow = 'none';
  // Images inside an SVG picture must be loaded already: every <img> here is a data URL.
  const css = await fontFaces(card.textContent ?? '');
  const html = new XMLSerializer().serializeToString(clone);
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${Math.round(w * scale)}" height="${Math.round(hgt * scale)}" viewBox="0 0 ${w} ${hgt}">`
    + `<foreignObject x="0" y="0" width="${w}" height="${hgt}"><div xmlns="http://www.w3.org/1999/xhtml" style="width:${w}px;height:${hgt}px;overflow:hidden">`
    + `<style>${css}</style>${html}</div></foreignObject></svg>`;
  const img = new Image();
  img.src = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
  await img.decode();
  const c = document.createElement('canvas');
  c.width = Math.round(w * scale);
  c.height = Math.round(hgt * scale);
  const ctx = c.getContext('2d')!;
  // Safari can miss the nested pictures on the first draw: draw twice.
  ctx.drawImage(img, 0, 0, c.width, c.height);
  await new Promise((r) => setTimeout(r, 30));
  ctx.clearRect(0, 0, c.width, c.height);
  ctx.drawImage(img, 0, 0, c.width, c.height);
  return c.toDataURL('image/webp', 0.9);
}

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
