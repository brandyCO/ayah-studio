// Noor speaks (owner choice 2026-11-09, "full of life"): a small light with one short, kind line on
// Read, Me, Create and Learn. The line follows what is true right now (goals, the flame, the garden);
// it never guilts and never says anything about the religion itself. Loaded with each screen. Since 2026-11-24 the
// user's own character says it when they have one (owner request); Noor's light only without a character.
import './noor.css';
import { lang, locale, tr } from '../i18n';
import '../i18n/late'; // the English strings outside the first page
import { todayGoals } from '../data/goals';
import { pageSeconds, streak } from '../data/journey';
import { started, thirstyTrees, trees } from '../data/garden';
import { dayKey, readLogAll } from '../data/readLog';
import { h } from './dom';
import { bustMarkup, parse } from './figure';
import { actor, myFigureCode } from './actor';

const en = {
  lit: 'Your flame is lit for today. See you tomorrow.',
  pages1: 'One more page and today is lit.',
  pagesN: '{n} more pages and today is lit.',
  oneGoal: 'Meet one goal to light today’s flame.',
  readDone: 'Today’s pages are done. Keep going if you like.',
  readTime: 'Each page counts after {t} on screen.',
  reel: 'Your reel counts for today’s goal.',
  share: 'Share an ayah you love with someone today.',
  dry1: 'A surah is due for review. One recitation keeps its badge shining.',
  dryN: '{n} surahs are due for review. One recitation keeps each badge shining.',
  plant: 'Start a surah, and earn its Hifz badge as you memorise.',
  grow: 'Your memorisation is growing. Come back tomorrow to keep it.',
  ofPages: '{n} of {of} pages today',
  pagesToday: '{n} pages today',
  page1Today: '1 page today',
  days: '{n}-day streak',
};
type Key = keyof typeof en;
const ar: Record<Key, string> = {
  lit: 'شعلتك مضيئة اليوم. نلقاك غدًا.',
  pages1: 'صفحة واحدة أخرى ويضيء يومك.',
  pagesN: '{n} صفحات أخرى ويضيء يومك.',
  oneGoal: 'أكمل هدفًا واحدًا لتضيء شعلة اليوم.',
  readDone: 'أتممت صفحات اليوم. واصل إن شئت.',
  readTime: 'تُحسب كل صفحة بعد {t} على الشاشة.',
  reel: 'مقطعك يُحسب لهدف اليوم.',
  share: 'شارك آية تحبها مع أحد اليوم.',
  dry1: 'حان وقت مراجعة سورة. تسميع واحد يبقي شارتها لامعة.',
  dryN: 'حان وقت مراجعة {n} سور. تسميع واحد يبقي كل شارة لامعة.',
  plant: 'ابدأ سورة، وانل شارة حفظها وأنت تحفظ.',
  grow: 'حفظك يزداد. عد غدًا لتحافظ عليه.',
  ofPages: '{n} من {of} صفحات اليوم',
  pagesToday: '{n} صفحات اليوم',
  page1Today: 'صفحة واحدة اليوم',
  days: 'سلسلة {n} أيام',
};
const say = (k: Key, vars: Record<string, string | number> = {}) =>
  ((lang() === 'ar' ? ar[k] : tr('noor', k)) ?? en[k]).replace(/\{(\w+)\}/g, (_, v: string) => String(vars[v] ?? ''));

const minutes = (sec: number) => {
  const m = sec / 60;
  const n = Number.isInteger(m) ? String(m) : `${Math.floor(m)}½`;
  if (lang() === 'ar') return `${n} ${m <= 1 ? 'دقيقة' : 'دقائق'}`;
  if (lang() === 'en') return `${n} ${m <= 1 ? 'minute' : 'minutes'}`;
  return new Intl.NumberFormat(locale(), { style: 'unit', unit: 'minute', unitDisplay: 'long' }).format(m);
};

export type Where = 'me' | 'read' | 'create' | 'learn';

/** Noor's line for a screen, from what is true now. */
export function noorText(where: Where): string {
  const goals = (() => { try { return todayGoals(); } catch { return []; } })();
  const g = (k: string) => goals.find((x) => x.kind === k);
  if (where === 'me') {
    if (streak().litToday) return say('lit');
    const p = g('pages');
    const left = p ? p.target - p.done : 0;
    if (left > 0) return say(left === 1 ? 'pages1' : 'pagesN', { n: left });
    return say('oneGoal');
  }
  if (where === 'read') {
    const p = g('pages');
    if (p && p.done >= p.target) return say('readDone');
    return say('readTime', { t: minutes(pageSeconds()) });
  }
  if (where === 'create') {
    const r = g('reels');
    return say(r && r.done < r.target ? 'reel' : 'share');
  }
  const dry = thirstyTrees().length;
  if (dry) return say(dry === 1 ? 'dry1' : 'dryN', { n: dry });
  return say(trees().some(started) ? 'grow' : 'plant');
}

/** Who says the line (owner 2026-11-24): the user's own character when they have one, else Noor's light. */
function speaker(): HTMLElement {
  const f = (() => { try { return parse(myFigureCode()); } catch { return null; } })();
  if (!f) return h('span', { class: 'noor-dot', 'aria-hidden': 'true' });
  const me = h('span', { class: 'noor-me', 'aria-hidden': 'true' });
  me.innerHTML = `<svg viewBox="1 1 38 38" width="36" height="36">${bustMarkup(f, 18)}</svg>`;
  return me;
}

/** A line said by the user's own living character (Learn's narrator, 2026-12-01): it waves once when the line first
 *  comes into view, then rests; Noor's light without a character. */
export function narrate(text: string, cls = ''): HTMLElement {
  const a = (() => { try { return actor('noor-act'); } catch { return null; } })();
  const say = h('span', { class: 'noor-say' }, text);
  if (!a) return h('div', { class: `noor-line ${cls}`, role: 'note' }, h('span', { class: 'noor-dot', 'aria-hidden': 'true' }), say);
  const el = h('div', { class: `noor-line live ${cls}`, role: 'note' }, a.el, say);
  if (typeof IntersectionObserver !== 'undefined' && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
    const io = new IntersectionObserver((es) => {
      if (!es.some((e) => e.isIntersecting)) return;
      io.disconnect();
      setTimeout(() => { if (el.isConnected) a.wave(1300); }, 450);
    }, { threshold: 0.6 });
    io.observe(el);
  }
  return el;
}

/** The speaker beside a speech bubble (on Learn the living narrator). */
export function noorLine(where: Where): HTMLElement {
  if (where === 'learn') return narrate(noorText(where), 'at-learn');
  return h('div', { class: `noor-line at-${where}`, role: 'note' },
    speaker(),
    h('span', { class: 'noor-say' }, noorText(where)));
}

/** Put (or refresh) Noor's line as the last child of `box`; on Read, today's pages ring above it. */
export function noorInto(box: Element, where: Where) {
  if (where === 'read') {
    // No pages ring or streak in Read's bar (owner 2026-11-14: it pushed the surah name out of sight, and a counted
    // page already shows "3 / 5 pages today" at the bottom of the page). Noor's line shows at most once a day.
    const day = dayKey();
    let seen = '';
    try { seen = localStorage.getItem('readNoorDay') ?? ''; } catch { /* ignore */ }
    if (seen === day) { box.querySelector(':scope > .noor-line')?.remove(); return; }
    try { localStorage.setItem('readNoorDay', day); } catch { /* ignore */ }
  }
  const old = box.querySelector(':scope > .noor-line');
  const text = noorText(where);
  if (old) { old.querySelector('.noor-say')!.textContent = text; old.firstElementChild!.replaceWith(speaker()); box.append(old); return; }
  box.append(noorLine(where));
}

