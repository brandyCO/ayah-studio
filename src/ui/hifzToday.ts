// Today's hifz (owner decision 2026-11-30, thread "Make the Learn tab irresistible"): the memorising part of the
// Goals tab. Review first (each surah due shows its Hifz badge dull until it is recited), then the next new ayat,
// a page that needs a revision, and when the chosen part of the Quran will be held at this pace. Every row opens
// its lesson straight away; "My path" opens the whole path (#/learn). Loaded with the Goals tab, never on first load.
import './hifzToday.css';
import { CHUNK_SIZES, hifzAt, surahJuz, tree, type ChunkSize } from '../data/garden';
import { daysLeft, HIFZ_MINUTES, hifzAsked, hifzMinutes, hifzWhole, lessonsFor, markHifzAsked, setHifzGoal } from '../data/hifzGoal';
import { pathChunk, pathOrder, pathPosition, pathStart, reviewSteps, setPath, type Start } from '../data/learnPath';
import { goals, setGoals } from '../data/goals';
import { todayRec } from '../data/journey';
import { practiceTarget } from '../data/practice';
import { loadMeta, type SurahMeta } from '../data/quran';
import { intlLoc, lang, surahName, t } from '../i18n';
import '../i18n/late'; // the English strings outside the first page
import { lt } from '../i18n/learn';
import { h, haptic } from './dom';
import { hifzBadge } from './hifzBadge';
import { themeVars } from './surahTheme';

const DAY = 86_400_000;
const ic = (body: string, size = 22) => {
  const s = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  s.setAttribute('viewBox', '0 0 24 24'); s.setAttribute('width', String(size)); s.setAttribute('height', String(size)); s.setAttribute('aria-hidden', 'true');
  s.innerHTML = body;
  return s;
};
const BOOK = '<path d="M2.5 6.2c3.3-1.6 6.4-1.3 8.7.7V20c-2.3-1.7-5.4-2-8.7-.6z" fill="currentColor"/><path d="M21.5 6.2c-3.3-1.6-6.4-1.3-8.7.7V20c2.3-1.7 5.4-2 8.7-.6z" fill="currentColor" opacity=".8"/>';
const PAGE = '<rect x="5" y="3" width="14" height="18" rx="2.5" fill="none" stroke="currentColor" stroke-width="2.4"/><path d="M8.5 8h7M8.5 12h7M8.5 16h4" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/>';
const MIC = '<rect x="9" y="3" width="6" height="11" rx="3" fill="currentColor"/><path d="M6 11a6 6 0 0 0 12 0M12 17v4M9 21h6" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/>';
const TARGET = '<circle cx="12" cy="12" r="9.5" fill="none" stroke="currentColor" stroke-width="2.4"/><circle cx="12" cy="12" r="5.5" fill="none" stroke="currentColor" stroke-width="2.4"/><circle cx="12" cy="12" r="2" fill="currentColor"/>';
const ARROW = '<path d="M9 5l7 7-7 7" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>';
const CHECK = '<path d="M5 12.5l4.5 4.5L19 7.5" fill="none" stroke="currentColor" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round"/>';

/** The surahs of the part the learner chose to memorise (Juz 'Amma with Al-Fatiha, one surah, or one juz). */
function scopeOf(juzOf: number[], st: Start = pathStart(), whole = hifzWhole()): { surahs: number[]; name: (m: SurahMeta[]) => string } {
  if (whole) return { surahs: Array.from({ length: 114 }, (_, i) => i + 1), name: () => lt('learn.hg.quranScope') };
  if (st.kind === 'surah') return { surahs: [st.s], name: (m) => surahName(m[st.s - 1]) };
  if (st.kind === 'juz') return { surahs: Array.from({ length: 114 }, (_, i) => i + 1).filter((s) => juzOf[s - 1] === st.j), name: () => lt('learn.juzN', { n: st.j }) };
  return { surahs: [1, ...Array.from({ length: 37 }, (_, i) => 78 + i)], name: () => lt('learn.startAmma') };
}

/** Ayat a lesson takes at this chunk size; half a page and a page from the scope's own ayat per page. */
async function ayatPerLesson(chunk: ChunkSize, surahs: number[], meta: SurahMeta[]): Promise<number> {
  if (typeof chunk === 'number') return chunk;
  const { loadMushaf } = await import('../data/mushaf');
  const mu = await loadMushaf();
  const pages = new Set<number>();
  let ayat = 0;
  for (const s of surahs) {
    const n = meta[s - 1].ayahs;
    ayat += n;
    for (let a = 1; a <= n; a++) pages.add(mu.pageOf(s, a));
  }
  const perPage = ayat / Math.max(1, pages.size);
  return Math.max(1, chunk === 'half' ? perPage / 2 : perPage);
}

export interface HifzTodayOpts { compact?: boolean }

/** The card. Repaints itself on journey / garden changes while connected. */
export function hifzToday(opts: HifzTodayOpts = {}): HTMLElement {
  const card = h('section', { class: `me-card ht${opts.compact ? ' compact' : ''}`, 'aria-label': lt('learn.ht.title') });
  let gen = 0;
  const paint = async () => {
    const my = ++gen;
    const [meta, juzOf] = await Promise.all([loadMeta(), surahJuz()]);
    if (my !== gen) return;
    const rows: HTMLElement[] = [];
    const row = (cls: string, pic: Node, title: string, sub: string, href: string, vars = '') =>
      h('a', { class: `ht-row ${cls}`, href, style: vars, onclick: () => haptic() },
        h('span', { class: 'ht-pic' }, pic),
        h('span', { class: 'ht-txt' }, h('b', {}, title), h('span', {}, sub)),
        h('span', { class: 'ht-go', 'aria-hidden': 'true' }, lt('learn.ht.go')));

    // 1. Reviews first: the badge stays dull until the surah is recited again.
    for (const tr of reviewSteps()) {
      const m = meta[tr.s - 1];
      const t = tree(tr.s) ?? tr;
      const hz = hifzAt(t);
      // A surah still being learned has no badge yet: its badge waits (slate) and the line says what the review keeps.
      rows.push(row('review', hifzBadge(tr.s, hz?.tier ?? 0, 46, hz ? 'due' : 'locked'), lt('learn.reviewOf', { name: surahName(m) }),
        lt(hz ? 'learn.ht.reviewSub' : 'learn.ht.keepSub'), `#/learn/${tr.s}`));
    }
    // 2. The next new ayat on the path (or the whole surah's tasmi' once every part is learned).
    const ord = pathOrder(pathStart(), juzOf);
    const pos = pathPosition(ord);
    if (pos < ord.length) {
      const s = ord[pos], m = meta[s - 1], t = tree(s);
      const learned = t?.learned ?? 0;
      if (learned >= m.ayahs) {
        rows.push(row('new', ic(MIC, 24), lt('learn.ht.tasmi'), surahName(m), `#/learn/${s}`, themeVars(s)));
      } else {
        const chunk = t?.chunk ?? pathChunk();
        const a = learned + 1, b = typeof chunk === 'number' ? Math.min(m.ayahs, learned + chunk) : 0;
        const ref = b > a ? lt('learn.stepAyat', { a, b }) : b === a ? lt('learn.stepAyah', { a }) : lt('learn.ht.from', { a });
        rows.push(row('new', ic(BOOK, 24), lt('learn.ht.new'), `${surahName(m)} · ${ref}`, `#/learn/${s}`, themeVars(s)));
      }
    }
    // 3. A page held that needs a revision.
    const pr = practiceTarget();
    if (pr?.kind === 'page') rows.push(row('page', ic(PAGE, 24), lt('learn.ht.page'), lt('learn.ht.pageSub', { p: pr.p }), pr.href));

    // The day's lessons against the Learn goal, as a ring.
    const target = goals().lessons, done = todayRec().ls ?? 0;
    const f = target ? Math.min(1, done / target) : 0;
    const C = 2 * Math.PI * 16;
    const ring = h('span', { class: `ht-ring${target && done >= target ? ' met' : ''}`, 'aria-label': target ? lt('learn.dayAria', { n: done, of: target }) : lt('learn.dayNoneAria', { n: done }) });
    ring.append(ic(`<circle cx="18" cy="18" r="16" class="ht-ring-bg"/><circle cx="18" cy="18" r="16" class="ht-ring-fg" stroke-dasharray="${C}" stroke-dashoffset="${C * (1 - f)}" transform="rotate(-90 18 18)"/>`, 40),
      h('b', {}, target && done >= target ? ic(CHECK, 16) : target ? `${done}/${target}` : String(done)));
    (ring.firstChild as SVGSVGElement).setAttribute('viewBox', '0 0 36 36');

    const head = h('div', { class: 'ht-head' }, ring,
      h('div', { class: 'ht-head-t' }, h('h2', { class: 'me-h' }, lt('learn.ht.title')), h('span', { class: 'muted small' }, rows.length ? lt('learn.ht.reviewFirst') : lt('learn.ht.done'))),
      h('a', { class: 'chip ht-path', href: '#/learn', onclick: () => haptic() }, lt('learn.ht.path')));
    // The goal as one catchy button (owner 2026-11-30): it opens the goal as a full screen, never a sheet.
    const finish = h('span', { class: 'ht-goal-sub' }, lt('learn.hg.firstSub'));
    const goalBtn = h('button', { class: `ht-goal${hifzAsked() ? '' : ' new'}`, type: 'button', onclick: () => { haptic(12); void openHifzGoal(); } },
      h('span', { class: 'ht-goal-ic', 'aria-hidden': 'true' }, ic(TARGET, 28)),
      h('span', { class: 'ht-goal-t' }, h('b', {}, lt('learn.hg.title')), finish),
      h('span', { class: 'ht-goal-go', 'aria-hidden': 'true' }, ic(ARROW, 20)));
    card.replaceChildren(head, ...rows, goalBtn);
    const setSub = (x: string) => { if (hifzAsked()) finish.textContent = x; };
    if (!rows.length) card.append(h('a', { class: 'ht-row done', href: '#/learn' }, h('span', { class: 'ht-pic' }, ic(CHECK, 24)), h('span', { class: 'ht-txt' }, h('b', {}, lt('learn.ht.done')), h('span', {}, lt('learn.ht.doneSub')))));

    const sub = await hifzGoalSub(meta, juzOf, target);
    if (my !== gen) return;
    if (sub.held) finish.textContent = sub.text; else setSub(sub.text);
  };
  void paint().then(maybeAsk);
  // Existing learners (owner 2026-11-30): the goal's questions once, the first time Goals is on screen.
  // It waits until Goals has settled on screen for a moment and the phone is quiet (the slide into Goals, after the
  // onboarding or a tab tap, never shares its frames with building the goal's page).
  let onScreenAt = 0;
  function maybeAsk() {
    if (hifzAsked() || !card.isConnected) return;
    const scr = card.closest('.screen-kept, .screen-warm');
    if (scr || document.hidden || document.querySelector('dialog[open], .cel, .rw, .ul, .gd')) { onScreenAt = 0; setTimeout(maybeAsk, 1500); return; }
    if (!onScreenAt) onScreenAt = performance.now();
    if (performance.now() - onScreenAt < 1200) { setTimeout(maybeAsk, 400); return; }
    const go = () => {
      if (hifzAsked() || !card.isConnected || card.closest('.screen-kept, .screen-warm') || document.querySelector('dialog[open], .cel, .rw, .ul, .gd')) { onScreenAt = 0; if (!hifzAsked() && card.isConnected) setTimeout(maybeAsk, 1500); return; }
      markHifzAsked();
      void openHifzGoal(true);
    };
    if ('requestIdleCallback' in window) requestIdleCallback(go, { timeout: 1500 }); else setTimeout(go, 200);
  }
  // Repainted while on screen; once the card has left the page for good, it stops listening.
  const EVS = ['journey-changed', 'garden-changed', 'goals-changed'];
  let seen = false;
  const again = () => {
    if (card.isConnected) { seen = true; void paint(); return; }
    if (seen) for (const ev of EVS) window.removeEventListener(ev, again);
  };
  for (const ev of EVS) window.addEventListener(ev, again);
  return card;
}

const leftOf = (surahs: number[], meta: SurahMeta[]) => surahs.map((s) => {
  const t = tree(s);
  return { s, ayat: t?.full ? 0 : meta[s - 1].ayahs - Math.min(meta[s - 1].ayahs, t?.learned ?? 0) };
});
const dateIn = (days: number) => new Intl.DateTimeFormat(intlLoc(lang()), { day: 'numeric', month: 'short', year: days > 300 ? 'numeric' : undefined })
  .format(new Date(Date.now() + days * DAY));
const chunkLabel = (c: ChunkSize) => (c === 'half' ? lt('learn.chunkHalf') : c === 'page' ? lt('learn.chunkPage') : lt(c === 1 ? 'learn.chunk1' : 'learn.chunkN', { n: c }));

/** The hifz goal's three questions (what, minutes a day, lesson size) with the date that follows, live; the sheet
 *  below and the onboarding (owner 2026-11-30) both use it. `save()` keeps the answers. */
export async function hifzGoalForm(): Promise<{ el: HTMLElement; promise: HTMLElement; save: () => void }> {
  const [meta, juzOf] = await Promise.all([loadMeta(), surahJuz()]);
  let start: Start = pathStart(), whole = hifzWhole(), chunk: ChunkSize = pathChunk();
  let mins = hifzMinutes() || 10;
  const surahSel = h('select', { class: 'hg-select', 'aria-label': lt('learn.pickSurah') },
    ...meta.map((m) => h('option', { value: String(m.n), selected: start.kind === 'surah' && start.s === m.n }, `${m.n}. ${surahName(m)}`)));
  const juzSel = h('select', { class: 'hg-select', 'aria-label': lt('learn.pickJuz') },
    ...Array.from({ length: 30 }, (_, i) => h('option', { value: String(i + 1), selected: start.kind === 'juz' && start.j === i + 1 }, lt('learn.juzN', { n: i + 1 }))));
  type K = 'amma' | 'surah' | 'juz' | 'all';
  const kind = (): K => (whole ? 'all' : start.kind);
  const pickKind = (k: K) => {
    whole = k === 'all';
    start = k === 'all' || k === 'amma' ? { kind: 'amma' } : k === 'surah' ? { kind: 'surah', s: Number(surahSel.value) } : { kind: 'juz', j: Number(juzSel.value) };
    paint();
  };
  surahSel.onchange = () => pickKind('surah');
  juzSel.onchange = () => pickKind('juz');
  const kinds: [K, string, string][] = [['amma', lt('learn.startAmma'), lt('learn.startAmmaSub')], ['surah', lt('learn.startSurah'), lt('learn.startSurahSub')],
    ['juz', lt('learn.startJuz'), lt('learn.startJuzSub')], ['all', lt('learn.hg.quran'), lt('learn.hg.quranSub')]];
  const kindBox = h('div', { class: 'hg-opts', role: 'radiogroup' });
  const minBox = h('div', { class: 'hg-chips', role: 'radiogroup' });
  const chunkBox = h('div', { class: 'hg-chips', role: 'radiogroup' });
  const promise = h('p', { class: 'hg-promise', 'aria-live': 'polite' });
  const radio = (on: boolean, label: Node | string, click: () => void, cls = 'chip') => h('button', { class: `${cls}${on ? ' on' : ''}`, type: 'button', role: 'radio', 'aria-checked': String(on), onclick: () => { haptic(); click(); } }, label);
  function paint() {
    const k = kind();
    kindBox.replaceChildren(...kinds.map(([id, title, sub]) => h('div', { class: 'hg-opt-wrap' },
      radio(k === id, h('span', { class: 'hg-opt-t' }, h('b', {}, title), h('span', {}, sub)), () => pickKind(id), 'hg-opt'),
      id === 'surah' && k === 'surah' ? surahSel : id === 'juz' && k === 'juz' ? juzSel : '')));
    minBox.replaceChildren(...HIFZ_MINUTES.map((n) => radio(n === mins, lt('learn.hg.min', { n }), () => { mins = n; paint(); })));
    chunkBox.replaceChildren(...CHUNK_SIZES.map((c) => radio(c === chunk, chunkLabel(c), () => { chunk = c; paint(); })));
    const sc = scopeOf(juzOf, start, whole);
    const left = leftOf(sc.surahs, meta);
    promise.textContent = left.some((x) => x.ayat) ? lt('learn.hg.promise', { scope: sc.name(meta), date: dateIn(daysLeft(left, mins)), n: mins }) : lt('learn.ht.held', { scope: sc.name(meta) });
  }
  paint();
  const save = () => {
    setPath(start, chunk);
    setHifzGoal(mins, whole);
    markHifzAsked();
    setGoals({ ...goals(), lessons: lessonsFor(mins) });
  };
  const el = h('div', { class: 'hg-form' },
    h('h3', {}, lt('learn.hg.what')), kindBox,
    h('h3', {}, lt('learn.hg.time')), minBox,
    h('h3', {}, lt('learn.chunkTitle')), chunkBox);
  return { el, promise, save };
}

/** The same form as plain state for the phone's own screen (native/screens/onboard.ts): no page elements. */
export async function hifzGoalModel() {
  const [meta, juzOf] = await Promise.all([loadMeta(), surahJuz()]);
  let start: Start = pathStart(), whole = hifzWhole(), chunk: ChunkSize = pathChunk();
  let mins = hifzMinutes() || 10;
  type K = 'amma' | 'surah' | 'juz' | 'all';
  const kind = (): K => (whole ? 'all' : start.kind);
  return {
    meta,
    kinds: [['amma', lt('learn.startAmma'), lt('learn.startAmmaSub')], ['surah', lt('learn.startSurah'), lt('learn.startSurahSub')],
      ['juz', lt('learn.startJuz'), lt('learn.startJuzSub')], ['all', lt('learn.hg.quran'), lt('learn.hg.quranSub')]] as [K, string, string][],
    minutes: HIFZ_MINUTES.map((n) => [n, lt('learn.hg.min', { n })] as [number, string]),
    chunks: CHUNK_SIZES.map((c) => [c, chunkLabel(c)] as [ChunkSize, string]),
    titles: { what: lt('learn.hg.what'), time: lt('learn.hg.time'), chunk: lt('learn.chunkTitle'), surah: lt('learn.pickSurah'), juz: lt('learn.pickJuz') },
    kind,
    /** The surah or juz picked (for its chip), else 0. */
    which: () => (start.kind === 'surah' ? start.s : start.kind === 'juz' ? start.j : 0),
    whichLabel: () => (start.kind === 'surah' ? `${start.s}. ${surahName(meta[start.s - 1])}` : start.kind === 'juz' ? lt('learn.juzN', { n: start.j }) : ''),
    pick(k: K, n?: number) {
      whole = k === 'all';
      const s0 = start.kind === 'surah' ? start.s : 1, j0 = start.kind === 'juz' ? start.j : 1;
      start = k === 'all' || k === 'amma' ? { kind: 'amma' } : k === 'surah' ? { kind: 'surah', s: n ?? s0 } : { kind: 'juz', j: n ?? j0 };
    },
    mins: () => mins, setMins: (n: number) => { mins = n; },
    /** The date the chosen part would be held at `n` minutes a day. */
    dateFor: (n: number) => dateIn(daysLeft(leftOf(scopeOf(juzOf, start, whole).surahs, meta), n)),
    chunk: () => chunk, setChunk: (c: ChunkSize) => { chunk = c; },
    promise() {
      const sc = scopeOf(juzOf, start, whole);
      const left = leftOf(sc.surahs, meta);
      return left.some((x) => x.ayat) ? lt('learn.hg.promise', { scope: sc.name(meta), date: dateIn(daysLeft(left, mins)), n: mins }) : lt('learn.ht.held', { scope: sc.name(meta) });
    },
    save() { setPath(start, chunk); setHifzGoal(mins, whole); markHifzAsked(); setGoals({ ...goals(), lessons: lessonsFor(mins) }); },
  };
}
export type HifzGoalModel = Awaited<ReturnType<typeof hifzGoalModel>>;

/** What the character asks in the onboarding before the form. */
export const hifzAskLine = () => lt('learn.hg.firstSub');

/** "Your hifz goal" as a full screen in the onboarding's style (Goals → the goal button, and once for existing learners). */
export async function openHifzGoal(first = false) {
  const { openHifzFlow } = await import('./hifzGoalFlow');
  await openHifzFlow(first);
}

/** The hifz goal button's line: when the chosen part will be held at today's pace (the Learn goal; one lesson a day when
 *  none is set), or that it is held. Shared with the phone's own Goals tab (native/screens/goals.ts). */
export async function hifzGoalSub(meta: SurahMeta[], juzOf: number[], target: number): Promise<{ text: string; held: boolean }> {
  const sc = scopeOf(juzOf);
  let left = 0;
  for (const s of sc.surahs) { const t = tree(s); if (!t?.full) left += meta[s - 1].ayahs - Math.min(meta[s - 1].ayahs, t?.learned ?? 0); }
  if (!left) return { text: lt('learn.ht.held', { scope: sc.name(meta) }), held: true };
  const mins = hifzMinutes();
  if (mins) return { text: lt('learn.hg.promise', { scope: sc.name(meta), date: dateIn(daysLeft(leftOf(sc.surahs, meta), mins)), n: mins }), held: false };
  const per = await ayatPerLesson(pathChunk(), sc.surahs, meta);
  const days = Math.ceil(left / (per * Math.max(1, target)));
  const date = new Intl.DateTimeFormat(intlLoc(lang()), { day: 'numeric', month: 'short', year: days > 300 ? 'numeric' : undefined }).format(new Date(Date.now() + days * DAY));
  return { text: lt('learn.ht.finish', { scope: sc.name(meta), date, n: Math.max(1, target) }), held: false };
}
