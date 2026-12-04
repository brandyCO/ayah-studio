// The surah list (#/) and search (#/search) laid out by the phone from the app's data (docs/native.md): tabs Surahs / Juz /
// Hizb & quarters, recent searches and pages, and the search results (a reference to jump to, surah names, ayat in the
// Arabic or the translation, whole, with the matched words marked). Never read from the web page; the same data/search
// functions as ui/surahList.ts.
import { colN, row, safe, type N } from '../nativeUi';
import { Taps, alpha, cssB, cssT, iconArt, iconBtn, img, mix, surface, tx, type Built, type Look } from './base';
import { cssBox, cssSize, cssVal, cssWH, cssText } from '../tokens';
import '../../ui/screens.css'; // the list screens' web look, read by cssB / cssT
import { loadMeta, surahText, surahTranslation, type SurahMeta } from '../../data/quran';
import { loadMushaf, type Mushaf } from '../../data/mushaf';
import {
  divisionOf, isArabic, loadDivisions, matchSurahs, MIN_QUERY, parseJump, searchArabic, searchTranslation,
  type AyahHit, type Divisions, type Jump,
} from '../../data/search';
import { currentTranslation, translationInfo } from '../../data/translations';
import { listenReciterId, offlineSurahs } from '../../data/offlineMarks';
import { addSearch, clearRecentPages, clearSearches, recentPages, recentSearches } from '../../data/history';
import { lastRead } from '../../ui/prefs';
import { tabBar } from '../../ui/tabs';
import { haptic } from '../../ui/dom';
import { dir, errMsg, locale, surahMeaning, surahName, t } from '../../i18n';

type Tab = 'surahs' | 'juz' | 'quarters';
const TABS: Tab[] = ['surahs', 'juz', 'quarters'];
const PAGE = 30;
const QUARTER = ['', '¼', '½', '¾'];
const ROW_H = 64, ROW_GAP = 8;
const SID = 'surah-list';

/** The search kept between visits (‹ back to #/ keeps it; 🔍 starts fresh). */
let lastQuery = '';

function savedTab(): Tab {
  try { const v = localStorage.getItem('navTab') as Tab | null; return v && TABS.includes(v) ? v : 'surahs'; } catch { return 'surahs'; }
}
function saveTab(v: Tab) { try { localStorage.setItem('navTab', v); } catch { /* ignore */ } }
function ago(at: number) {
  const s = (Date.now() - at) / 1000;
  if (s < 60) return t('dr.justNow');
  if (s < 3600) return t('dr.minAgo', { n: Math.floor(s / 60) });
  if (s < 86400) return t('dr.hAgo', { n: Math.floor(s / 3600) });
  if (s < 7 * 86400) return t('dr.dAgo', { n: Math.floor(s / 86400) });
  return new Date(at).toLocaleDateString(locale());
}
function firstAyahOf(mushaf: Mushaf, page: number): [number, number] {
  for (const line of mushaf.pages[page - 1].lines) {
    if (line[0] !== 'h' && line[0] !== 'b') { const seg = (line as [number, number, string][])[0]; return [seg[0], seg[1]]; }
  }
  const head = mushaf.pages[page - 1].lines[0] as ['h' | 'b', number];
  return [head[1], 1];
}
const ayahHash = (s: number, a: number) => `#/s/${s}/${a}`;

/** Results of one search, kept while its query stands (paged 30 at a time). */
interface Found { q: string; hits: AyahHit[] | null; err?: string; shown: number; ar: Map<number, string[]>; tr: Map<number, string[]> }

export function mount(root: HTMLElement, at?: string): () => void {
  root.append(tabBar('read'));
  if (at === 'search') lastQuery = '';
  let tab = savedTab();
  let query = lastQuery;
  let found: Found | null = null;
  let divs: { d: Divisions; m: Mushaf } | null = null;
  let firstAt: number | undefined;
  let wantFocus = at === 'search';
  const here = (() => { const m = /^#\/s\/(\d+)(?:\/(\d+))?/.exec(lastRead()); return m ? { s: Number(m[1]), a: Number(m[2] ?? 1) } : null; })();

  const open = (hash: string) => { haptic(6); if (query.trim()) addSearch(query); location.hash = hash; };
  async function jumpTo(j: Jump) {
    addSearch(query);
    if (j.kind === 'ayah') location.hash = ayahHash(j.s, j.a);
    else if (j.kind === 'page') { const [s, a] = firstAyahOf(await loadMushaf(), j.n); location.hash = ayahHash(s, a); }
    else { const d = await loadDivisions(); const [s, a] = j.kind === 'juz' ? d.juz[j.n - 1] : d.quarters[(j.n - 1) * 4]; location.hash = ayahHash(s, a); }
  }

  async function runSearch(meta: SurahMeta[]) {
    const q = query.trim();
    if (found?.q === q) return;
    const f: Found = { q, hits: null, shown: 0, ar: new Map(), tr: new Map() };
    found = f;
    const arabic = isArabic(q);
    if (parseJump(meta, q) || (!arabic && q.length < 3) || (arabic && q.replace(/\s/g, '').length < MIN_QUERY)) { f.hits = []; return; }
    try {
      f.hits = arabic ? await searchArabic(q) : (await searchTranslation(q, currentTranslation())).hits;
      await more(f);
    } catch (e) { f.hits = []; f.err = errMsg(e); }
    if (found === f) scr.paint();
  }
  async function more(f: Found) {
    if (!f.hits) return;
    const part = f.hits.slice(f.shown, f.shown + PAGE);
    const need = [...new Set(part.map((x) => x.s))].filter((s) => !f.ar.has(s));
    const id = currentTranslation();
    const [ar, tr] = await Promise.all([Promise.all(need.map((s) => surahText(s))), Promise.all(need.map((s) => surahTranslation(s, id)))]);
    need.forEach((s, i) => { f.ar.set(s, ar[i]); f.tr.set(s, tr[i]); });
    f.shown += part.length;
  }

  const scr = surface(SID, root, async (tp, L) => {
    await document.fonts.load('24px AmiriQuran').catch(() => []); // .surah-ar's face, measured as the phone draws it
    const meta = await loadMeta();
    const ref = (s: number, a: number) => `${surahName(meta[s - 1])} · ${s}:${a}`;
    const gearK = await iconArt('gear', 22, L.text);
    tickK = await iconArt('check', 12, cssText('off-mark', ['screen']).c ?? '#ffffffff');
    // .topbar (brand + ⚙), then .search-wrap with the .search box and the .nav-tabs, as the web lays them
    const bar = cssB('topbar', ['screen']), bp = bar.p ?? [10, 16, 10, 16], srch = cssB('search', ['screen', 'search-wrap']), sw = cssB('search-wrap', ['screen']);
    const B = ['screen', 'topbar', 'brand'], fieldZ = cssText('search', ['screen', 'search-wrap']).z ?? 16;
    const [gw, gh] = cssWH('icon-btn', ['screen', 'topbar']);
    const top = colN({ bg: L.bg, gap: 0 },
      row({ ...bar, p: [bp[0] + safe().t, bp[1], bp[2], bp[3]] },
        colN({ grow: 1, gap: 0 }, cssT('Ayah Studio', '<h1> brand-name', B, { c: L.accent, ln: 1 }), cssT(t('list.tagline'), '<p> muted', B, { ln: 1 })),
        row({ ...cssB('icon-btn', ['screen', 'topbar']), w: gw, h: gh, r: gw / 2, jc: 'c', al: 'c', tap: tp.on(() => { haptic(6); location.hash = '#/me/settings'; }), label: t('me.settings') }, img(gearK, 22))),
      colN({ h: 1, bg: L.line }),
      colN({ p: [sw.p?.[0] ?? 14, 16, sw.p?.[2] ?? 6, 16], gap: 0 },
        // The search box: a native field is placed over this box by the phone (kit text input).
        row({ ...srch, ...(query || location.hash.startsWith('#/search') ? { bd: [srch.bd?.[0] ?? 1, '#ff12a594'] as [number, string] } : {}), gap: 8, p: [0, 6, 0, srch.p?.[3] ?? 14], minH: (srch.p?.[0] ?? 12) * 2 + Math.round(fieldZ * 1.4) + 2 * (srch.bd?.[0] ?? 2) },
          colN({ id: 'f:search', grow: 1, h: Math.round(fieldZ * 1.4) + 8 }),
          query ? row({ w: 36, h: 36, r: 18, jc: 'c', tap: tp.on(() => { haptic(6); setQuery(''); wantFocus = true; }), label: t('hist.clear') }, tx('✕', 15, L.muted, { wt: 900 })) : null)),
      query.trim() ? null : row({ ...cssB('tabs nav-tabs', ['screen']), p: [6, 16, 10, 16] }, ...TABS.map((k) => tabChip(L, t(`nav.${k}`), k === tab, tp.on(() => { haptic(6); tab = k; saveTab(k); firstAt = undefined; scr.paint(); })))));

    const q = query.trim();
    let body: N;
    if (q) {
      if (found?.q !== q) void runSearch(meta);
      body = searchBody(tp, L, meta, q, ref);
    } else if (tab === 'surahs') {
      body = colN({ p: [4, 16, 150, 16], gap: ROW_GAP }, recentBox(tp, L, ref), ...meta.map((s) => surahRow(tp, L, s)));
    } else {
      divs ??= await Promise.all([loadDivisions(), loadMushaf()]).then(([d, m]) => ({ d, m })).catch(() => null);
      if (!divs) body = colN({ p: [40, 24, 0, 24] }, tx(t('common.wrong'), 15, L.muted, { ta: 'c' }));
      else body = divisionsBody(tp, L, divs.d, divs.m, ref, tab);
    }
    const focus = wantFocus;
    wantFocus = false;
    return { top, body, at: firstAt, fields: [{ id: 'f:search', pad: 2, value: query, hint: t('list.search'), enter: 'search', focus, z: cssText('search', ['screen', 'search-wrap']).z ?? 16, c: L.text, hc: L.muted, rtl: dir() === 'rtl' }] } satisfies Built;
  }, ['theme-changed', 'translation-changed', 'favourites-changed'], (fid, value, submit) => {
    if (fid !== 'f:search') return;
    if (submit) {
      addSearch(value);
      void loadMeta().then((meta) => { const j = parseJump(meta, value); if (j) void jumpTo(j); });
      return;
    }
    if (value === query) return;
    query = lastQuery = value;
    firstAt = undefined;
    clearTimeout(typing);
    // References and names show at once; a word search waits for a pause in typing.
    typing = window.setTimeout(() => scr.paint(), value.trim().length > 2 ? 220 : 0);
  });
  let typing = 0;

  // —— pieces ——
  let tickK = '';
  const offline = (() => { const rid = listenReciterId(); return rid ? offlineSurahs(rid) : new Set<number>(); })();
  function tabChip(_L: Look, label: string, on: boolean, tap: string): N {
    const cls = on ? 'tab on' : 'tab', W = ['screen', 'tabs nav-tabs'];
    return row({ ...cssB(cls, W), fit: true, tap, label }, cssT(label, cls, W, { ln: 1 }));
  }
  function badge(_L: Look, s: string): N {
    const W = ['screen', 'surah-list', 'surah-row'];
    const [w, h] = cssWH('surah-num', W);
    return row({ ...cssB('surah-num', W), w, minH: h, al: 'c', jc: 'c' }, cssT(s, 'surah-num', W, { ln: 1 }));
  }
  function surahRow(tp: Taps, L: Look, s: SurahMeta): N {
    const W = ['screen', 'surah-list'], N2 = [...W, 'surah-row', 'surah-names'];
    return row({ ...cssB('surah-row', W), k: `s${s.n}`, minH: ROW_H, tap: tp.on(() => open(`#/s/${s.n}`)), label: s.en },
      badge(L, String(s.n)),
      colN({ grow: 1, gap: 0 },
        row({ gap: 6 }, cssT(s.en, '<strong>', N2, { ln: 1 }), offline.has(s.n) ? offMark() : null),
        cssT(t('list.surahInfo', { tr: surahMeaning(s), n: s.ayahs }), '~ muted', N2, { ln: 2 })),
      cssT(s.ar, 'surah-ar', [...W, 'surah-row'], { f: 'a', rtl: true, ln: 1 }) /* .surah-ar is AmiriQuran */);
  }
  /** .off-mark: the white tick in a teal disc after the name (ready offline) */
  function offMark(): N {
    const W = ['screen', 'surah-list', 'surah-row', 'surah-names', 'strong:'], [w, h] = cssWH('off-mark', W);
    return colN({ ...cssB('off-mark', W), w, h, r: w / 2, al: 'c', jc: 'c', label: t('list.offline') }, tickK ? img(tickK, 12) : null);
  }
  function divRow(tp: Taps, _L: Look, key: string, b: string, title: string, [s, a]: [number, number], m: Mushaf, ref: (s: number, a: number) => string, isHere: boolean): N {
    // the web's divRow: an a.surah-row (.here for the reader's place) with the badge, the names and .nav-here
    const W = ['screen', 'surah-list'], rc = isHere ? 'surah-row here' : 'surah-row', N2 = [...W, rc, 'surah-names'];
    return row({ ...cssB(rc, W), k: key, minH: ROW_H, tap: tp.on(() => open(ayahHash(s, a))), label: title },
      badge(_L, b),
      colN({ grow: 1, gap: 0 },
        cssT(title, '<strong>', N2, { ln: 1 }),
        cssT(t('nav.startsAt', { ref: ref(s, a), page: m.pageOf(s, a) }), '~ muted', N2, { ln: 2 })),
      isHere ? cssT(t('nav.here'), 'nav-here', [...W, rc]) : null);
  }
  function divisionsBody(tp: Taps, L: Look, d: Divisions, m: Mushaf, ref: (s: number, a: number) => string, which: Tab): N {
    const atNow = here ? divisionOf(d, here.s, here.a) : null;
    const kids: N[] = [];
    let hereIdx = -1;
    if (which === 'juz') {
      d.juz.forEach((start, i) => {
        if (atNow?.juz === i + 1) hereIdx = i;
        kids.push(divRow(tp, L, `j${i}`, String(i + 1), t('nav.juzN', { n: i + 1 }), start, m, ref, atNow?.juz === i + 1));
      });
    } else {
      d.juz.forEach((_, j) => {
        kids.push(groupTitle(t('nav.juzN', { n: j + 1 }), `h${j}`));
        d.quarters.slice(j * 8, j * 8 + 8).forEach((start, k) => {
          const qi = j * 8 + k, hizb = Math.floor(qi / 4) + 1, part = qi % 4, isHere = atNow?.quarter === qi + 1;
          if (isHere) hereIdx = qi;
          kids.push(divRow(tp, L, `q${qi}`, part ? QUARTER[part] : String(hizb),
            part ? t('nav.quarterOf', { q: QUARTER[part], n: hizb }) : t('nav.hizbN', { n: hizb }), start, m, ref, isHere));
        });
      });
    }
    // Opens with the reader's juz / quarter in the middle of the screen.
    if (firstAt === undefined && hereIdx >= 0) {
      const headsBefore = which === 'quarters' ? Math.floor(hereIdx / 8) + 1 : 0;
      firstAt = Math.max(0, hereIdx * (ROW_H + ROW_GAP) + headsBefore * (30 + ROW_GAP) - innerHeight / 2 + 160);
    }
    return colN({ p: [4, 16, 150, 16], gap: ROW_GAP }, ...kids);
  }
  /** h2.nav-group-title: margins as padding, upper case as the CSS asks */
  function groupTitle(label: string, k?: string, within = ['screen', 'nav-body']): N {
    const z = cssSize('<h2> nav-group-title', within), tt = cssVal('<h2> nav-group-title', within, 'text-transform');
    return colN({ k, p: [z.mt, 6, 2, 6] }, cssT(tt === 'uppercase' ? label.toUpperCase() : label, '<h2> nav-group-title', within, { ln: 1 }));
  }
  function recentBox(tp: Taps, L: Look, ref: (s: number, a: number) => string): N | null {
    // .nav-recent: a .nav-recent-head (title + .linkish Clear) over .nav-chips of .chip, then .nav-page cards
    const qs = recentSearches(), ps = recentPages();
    if (!qs.length && !ps.length) return null;
    const R = ['screen', 'nav-body', 'nav-recent', 'section:'];
    const head = (title: string, clear: () => void) => row({ ...cssB('nav-recent-head', R), al: 'e' },
      colN({ grow: 1 }, groupTitle(title, undefined, [...R, 'nav-recent-head'])),
      row({ ...cssB('button: linkish', [...R, 'nav-recent-head']), fit: true, tap: tp.on(() => { haptic(6); clear(); scr.paint(); }), label: t('hist.clear') },
        cssT(t('hist.clear'), 'button: linkish', [...R, 'nav-recent-head'], { ln: 1 })));
    const C = [...R, 'nav-chips'], P = [...R, 'nav-pages'];
    const pg = cssWH('nav-page', P);
    return colN({ gap: 4 },
      qs.length ? head(t('hist.searches'), clearSearches) : null,
      qs.length ? row({ ...cssB('nav-chips', R), wrap: true, jc: 's' }, ...qs.map((x) => row({ ...cssB('chip', C), fit: true, k: `r:${x}`,
        tap: tp.on(() => { haptic(6); setQuery(x); }), label: x }, cssT(x, 'chip', C, { ln: 1 })))) : null,
      ps.length ? head(t('hist.pages'), clearRecentPages) : null,
      // (the web scrolls these sideways; here they wrap)
      ps.length ? row({ ...cssB('nav-pages', R), p: [cssB('nav-pages', R).p?.[0] ?? 4, 0, cssB('nav-pages', R).p?.[2] ?? 8, 0], wrap: true, jc: 's' },
        ...ps.map((p) => colN({ ...cssB('nav-page', P), w: Math.max(pg[0], cssSize('nav-page', P).w || 132), k: `p${p.page}:${p.at}`, tap: tp.on(() => open(ayahHash(p.s, p.a))), label: t('common.page', { n: p.page }) },
          cssT(t('common.page', { n: p.page }), '<strong>', [...P, 'nav-page'], { ln: 1 }),
          cssT(ref(p.s, p.a), '<span>', [...P, 'nav-page'], { ln: 1 }),
          cssT(ago(p.at), '<span> muted', [...P, 'nav-page'], { ln: 1 })))) : null);
  }
  /** Text word by word (never cut), the matched words on the `mark` colour (the web's <mark>), styled as `cls`. */
  function words(s: string, marked: (i: number, w: string) => boolean, cls: string, within: string[], mark: string, o: { rtl?: boolean; q?: boolean }): N {
    const st = cssText(cls, within), sp = Math.round((st.z ?? 15) * 0.27);
    return row({ wrap: true, gap: 0, jc: o.rtl ? 'e' : 's', rtl: o.rtl, al: 's' },
      ...s.split(' ').map((w, i) => {
        const on = marked(i, w);
        return row({ p: [0, sp / 2, 0, sp / 2], r: 4, bg: on ? mark : undefined, fit: true }, cssT(w, cls, within, { f: o.q ? 'q' : 'ui', rtl: o.rtl }));
      }));
  }
  function searchBody(tp: Taps, L: Look, meta: SurahMeta[], q: string, ref: (s: number, a: number) => string): N {
    // as the web's showSearch: a .menu-item.nav-jump, h2.nav-group-title + the surah rows, p.muted.nav-status, ol.hits of
    // a.hit (.hit-ref, .hit-ar, .hit-tr, matches in <mark>), and the .chip.nav-more
    const NB = ['screen', 'nav-body'], H = [...NB, 'hits', 'li:'], HI = [...H, 'hit'];
    const kids: (N | null)[] = [];
    const j = parseJump(meta, q);
    if (j) {
      const label = j.kind === 'ayah' ? t('search.goAyah', { ref: ref(j.s, j.a) }) : j.kind === 'juz' ? t('search.goJuz', { n: j.n })
        : j.kind === 'hizb' ? t('search.goHizb', { n: j.n }) : t('search.goPage', { n: j.n });
      const jz = cssSize('menu-item nav-jump', NB);
      kids.push(colN({ p: [jz.mt, 0, jz.mt, 0] }, row({ ...cssB('menu-item nav-jump', NB), tap: tp.on(() => { haptic(6); void jumpTo(j); }), label },
        cssT(`→  ${label}`, 'menu-item nav-jump', NB, { grow: 1 }))));
    }
    const surahs = j?.kind === 'ayah' ? [] : matchSurahs(meta, q);
    if (surahs.length) {
      kids.push(groupTitle(t('search.surahs')));
      kids.push(...surahs.slice(0, 12).map((s) => surahRow(tp, L, s)));
    }
    const f = found?.q === q ? found : null;
    const arabic = isArabic(q);
    let status = '';
    if (!j) {
      if (!arabic && q.length < 3) status = surahs.length ? '' : /^\d+$/.test(q) ? t('search.none', { q }) : t('search.short');
      else if (!f || !f.hits) status = t('search.searching');
      else if (f.err) status = f.err;
      else if (!f.hits.length) status = surahs.length || (arabic && q.replace(/\s/g, '').length < MIN_QUERY) ? '' : t('search.none', { q });
      else status = f.hits.length === 1 ? t('search.count1', { q }) : t('search.count', { n: f.hits.length, q });
    }
    if (status) { const z = cssSize('<p> muted nav-status', NB); kids.push(colN({ p: [z.mt, 6, 4, 6] }, cssT(status, '<p> muted nav-status', NB))); }
    if (!j && f?.hits) {
      const info = translationInfo(currentTranslation());
      const markBg = cssBox('<mark>', HI).bg ?? alpha(L.accent, 0.22);
      for (const hit of f.hits.slice(0, f.shown)) {
        const ar = f.ar.get(hit.s)?.[hit.a - 1], tr = f.tr.get(hit.s)?.[hit.a - 1];
        if (ar == null || tr == null) continue;
        // The matched part of the translation, marked word by word (the text itself is never cut).
        let from = 0;
        const trWords = tr.split(' ').map((w) => { const a = from; from += w.length + 1; return [a, a + w.length] as const; });
        kids.push(colN({ ...cssB('hit', H), k: `h${hit.s}:${hit.a}`, tap: tp.on(() => open(ayahHash(hit.s, hit.a))), label: ref(hit.s, hit.a) },
          cssT(ref(hit.s, hit.a), 'hit-ref', HI),
          words(ar, (i) => !!hit.words?.has(i), 'hit-ar', HI, markBg, { rtl: true, q: true }),
          words(tr, (i) => !!hit.range && trWords[i][1] > hit.range[0] && trWords[i][0] < hit.range[1], 'hit-tr', HI, markBg, { rtl: info.dir === 'rtl' })));
      }
      if (f.shown < f.hits.length) {
        const mz = cssSize('chip nav-more', NB);
        kids.push(colN({ p: [mz.mt, 0, mz.mt, 0], al: 'c' }, row({ ...cssB('chip nav-more', NB), fit: true, label: t('search.more'),
          tap: tp.on(() => { haptic(6); const ff = f; void more(ff).then(() => { if (found === ff) scr.paint(); }); }) }, cssT(t('search.more'), 'chip nav-more', NB, { ln: 1 }))));
      }
    }
    return colN({ p: [4, 16, 150, 16], gap: ROW_GAP }, ...kids);
  }

  function setQuery(v: string) {
    query = lastQuery = v;
    firstAt = undefined;
    scr.paint();
  }
  return () => { clearTimeout(typing); scr.gone(); };
}
