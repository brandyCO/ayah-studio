// Mushaf reading view: a full-screen Madinah mushaf page (King Fahd Complex QCF V2 fonts, 15 lines,
// exactly as printed). Swipe to turn pages. Tap the page to drop down the title bar with the menu;
// long-press / drag to select ayat for a reel.
import { suraName } from './suraName';
import { bookmarks, removeBookmark, toggleBookmark } from '../data/bookmarks';
import { icon } from './icons';
import { draftHash, listDrafts } from '../data/drafts';
import { addRecentPage } from '../data/history';
import { loadMeta, surahText, surahTranslation } from '../data/quran';
import { todaysAyah } from '../data/daily';
import { fallbackWords, lateFont, loadMushaf, loadMushafPage, loadPageFont, PAGE_COUNT, peekMushaf, releasePageFonts, surahFirstPage, type Mushaf, type MushafLine } from '../data/mushaf';
import { keepWholeMushaf, unmetered } from '../data/mushafDownload';
import { FONT_PACK, packWaiting } from '../data/fontPack';
import { hasPlugin, isNative } from '../native';
import { feature } from '../features';
import { VOICE_CHECK } from '../voiceCheck';
import { lastWritten, loadReflections, reflectionAt, reflections } from '../data/reflections';
import { h, toast } from './dom';
import { locale, surahName, t, uiRef } from '../i18n';
import { currentTranslation, translationInfo } from '../data/translations';
import { markTourSeen, onboarded, tourSeen } from './prefs';
const guidePending = () => { try { return localStorage.getItem('guidePending') === '1'; } catch { return false; } };
import { tafsirToggle } from './tafsir';
import { applyTimeTint, crescent, fillToday, paintMarks, ramadanDay, registerMarks, registerToday, todayItems } from './living';
import { attachPlayer, loadPlayer, markListeningAway, playerActive, quietPlayer, replayPosition } from './playerHub';
import { setLastRead, setReaderMode } from './prefs';
import { perfLaunch } from '../perf';
import { wroteHere } from './wroteHere';
// The reflections sheet loads on first use (out of the first load).
const openReflection = (...a: Parameters<typeof import('./reflections').openReflection>) => import('./reflections').then((m) => m.openReflection(...a));
const openReflections = (...a: Parameters<typeof import('./reflections').openReflections>) => import('./reflections').then((m) => m.openReflections(...a));
import { account } from '../cloud/auth';
import { logPageRead } from '../data/readLog';
import { countPage, pageSeconds, todayRec } from '../data/journey';
import { noteStop, stopOn } from '../data/stopped';
import { markRamadanRead, noteAyah, ramadanData, ramadanNow } from '../data/ramadan';
// The family circles screens load on first use.
const openCircle = (id: string) => import('./circles').then((m) => m.openCircle(id));
import { selectionController, type Sel } from './selection';
import { openCreate, pickHint, tabBar, takeTabIntent } from './tabs';
import { modalDialog } from '../modal';

type Seg = [number, number, string];

let bismillahSvg: Promise<string> | null = null;
const bismillah = () =>
  (bismillahSvg ??= (window as { __bsvg?: Promise<string> }).__bsvg?.catch(() => '') // index.html's first page fetched it
    .then((x) => x || fetch(`${import.meta.env.BASE_URL}fonts/bismillah.svg`).then((r) => r.text()))
    ?? fetch(`${import.meta.env.BASE_URL}fonts/bismillah.svg`).then((r) => r.text()));

// The living mushaf's first sources: bookmarks in the margin, and Today lines for a recent bookmark
// and a reel draft still waiting.
registerMarks(() => bookmarks().map((b) => ({ s: b.s, a: b.a, kind: 'bookmark', title: t('mushaf.bookmarkMark', { ref: `${b.s}:${b.a}` }) })));
registerMarks(() => reflections().map((r) => ({ s: r.s, a: r.a, kind: 'reflection', title: wroteHere(lastWritten(r)) })));
// A note's mark pulses once per app session when its page is visited again (not for today's notes).
const pulsed = new Set<string>();
const DAY = 86_400_000;
// Today's ayah, My ayah and Popular this week left this menu (Marwan 2026-12-05: "unnecessary" here; they have their
// own cards on Goals, News and the widgets). The menu opens on the streak, Light and lamps instead (readStats.ts).
let listenHere: ((s: number, a: number) => void) | null = null;
registerToday(async () => {
  const meta = await loadMeta();
  const b = bookmarks()[0];
  return b && Date.now() - b.at < 7 * DAY
    ? [{ icon: 'bookmark', text: t('today.bookmark', { ref: uiRef(meta[b.s - 1], b.a, b.a) }), href: `#/s/${b.s}/${b.a}` }]
    : [];
});
registerToday(async () => {
  const [meta, drafts] = await Promise.all([loadMeta(), listDrafts()]);
  const d = drafts[0];
  if (!d || Date.now() - d.updated > 3 * DAY) return [];
  const p = d.project;
  return [{ icon: 'film', text: t('today.draft', { ref: uiRef(meta[p.surah - 1], p.from, p.to) }), href: draftHash(p, d.id) }];
});

// Ramadan (T7): today's portion, tonight's ayah, Eid.
let ramadanCtx: import('./ramadan').RamadanContext | null = null;
registerToday(async () => {
  const now = ramadanNow();
  if (!ramadanCtx || (!now.day && !now.eid)) return [];
  const ctx = ramadanCtx;
  return (await import('./ramadan')).ramadanToday(ctx);
});

/** Leaving the page for a screen the phone draws (a tab, the surah list, News…): resolves once that screen is up, so the
 *  page stays drawn until then and nothing blank shows between the two (QA 12 Dec, Read → Ranks at 6x); 2.5 s at most.
 *  Any other screen (the studio, a lesson) at once. */
const KIT_NEXT = /^#\/(?:|search|drafts|goals|learn|ranks|news|notifications|season|me(?:\/[a-z-]+)?|hadith(?:\/\d+)?)\/?$/;
function kitNext(): Promise<unknown> | undefined {
  if (!hasPlugin('NativeUi') || !KIT_NEXT.test(location.hash)) return undefined;
  return new Promise((done) => {
    const finish = () => { clearTimeout(tm); removeEventListener('kit-top', look); done(null); };
    const look = () => void import('../native/kitTop').then((m) => { if (m.kitTop()) finish(); }, finish);
    const tm = window.setTimeout(finish, 2500); // a cold screen on a slow phone can take seconds: the page stays, never a blank (QA 12 Dec)
    addEventListener('kit-top', look);
  });
}

function firstVisitHint() {
  try {
    if (localStorage.getItem('mushafHint')) return;
    localStorage.setItem('mushafHint', '1');
  } catch {
    /* ignore */
  }
  toast(t('mushaf.hint'));
}

/** The page last shown for an address, so a reopen can fetch its font before the layout is in. */
function rememberPage(hash: string, page: number) {
  try { localStorage.setItem('lastPage', JSON.stringify([hash, page])); } catch { /* storage blocked */ }
}
function knownPage(hash: string): number | null {
  try {
    const v: unknown = JSON.parse(localStorage.getItem('lastPage') ?? 'null');
    if (Array.isArray(v) && v[0] === hash && Number.isInteger(v[1]) && v[1] >= 1 && v[1] <= PAGE_COUNT) return v[1] as number;
  } catch { /* ignore */ }
  return null;
}

let mounts = 0; // the newest reading view; an older one's late cleanup must not undo it

export async function showMushaf(root: HTMLElement, n: number, focusAyah?: number): Promise<() => void> {
  const mount = ++mounts;
  // Reopening where the user left off: start that page's font right away, while the layout loads.
  const known = knownPage(location.hash);
  if (known) void loadPageFont(known).catch(() => {});
  // The first page draws from its own small file when the page is known before the layout (a reopen, or a surah's
  // first page); the whole layout follows once it is on screen (speed pass 3). Until then `mushaf` holds that one
  // page, and anything needing another page waits for `whole()`.
  const start = peekMushaf() ? null : known ?? (focusAyah ? null : surahFirstPage(n));
  const [meta, firstData] = await Promise.all([loadMeta(), start ? loadMushafPage(start) : loadMushaf()]);
  // The Bismillah picture (8 KB) is fetched now but waited for only by a line that shows it: most pages have none,
  // and on a slow first visit it would hold up the page behind the app's code.
  let svg = '';
  const svgP = bismillah().then((x) => { svg = x; }).catch(() => {});
  let mushaf: Mushaf;
  const page0 = () => start ?? (focusAyah ? mushaf.pageOf(n, focusAyah) : mushaf.surahStartPage(n));
  if ('pageOf' in firstData) mushaf = firstData;
  else {
    const pages: Mushaf['pages'] = [];
    pages[start! - 1] = firstData.page;
    mushaf = { pages, pageOf: () => start!, surahStartPage: () => start!, wordPage: () => start!, segStart: firstData.segStart };
  }
  // A first page that shows the Bismillah waits for its picture (no line filled in later on the page being read).
  if (mushaf.pages[page0() - 1]?.lines.some((l) => l[0] === 'b')) await svgP;
  let ready = 'pageOf' in firstData;
  let wholeP: Promise<void> | null = null;
  const whole = (): Promise<void> => ready ? Promise.resolve() : wholeP ??= loadMushaf()
    .then((m) => { mushaf = m; ready = true; })
    .catch((e: unknown) => { wholeP = null; throw e; });
  let page = page0();
  root.classList.add('screen-mushaf');
  document.body.classList.add('mushaf-mode');

  // --- drop-down title bar + menu ---
  const title = h('h1', {});
  const sub = h('p', { class: 'muted' });
  const today = h('nav', { class: 'today', 'aria-label': t('mushaf.today'), hidden: true });
  const bar = h('header', { class: 'mushaf-bar' },
    h('a', { class: 'icon-btn back-btn', href: '#/', 'aria-label': t('mushaf.allSurahs') }, icon('back', 22)),
    h('div', { class: 'brand' }, title, sub),
    h('a', { class: 'icon-btn', href: '#/search', 'aria-label': t('mushaf.search'), title: t('mushaf.search') }, icon('search', 20)),
    // Create left the tab bar for Learn (2026-12-02): the studio opens from here, with today's ayah.
    h('button', { class: 'icon-btn', type: 'button', 'aria-label': t('tab.create'), title: t('tab.create'), onclick: () => void openCreate() }, icon('plus', 20)),
    // Listen and Memorise are the two big buttons (Marwan 2026-12-05: "as obvious and easy as Tarteel")
    h('div', { class: 'mb-main' },
      h('button', { class: 'mb-big mb-listen', type: 'button', onclick: () => listenNow() }, icon('listen', 22), h('span', {}, t('sel.listen'))),
      h('button', { class: 'mb-big mb-memo', type: 'button', onclick: () => memorisePage() }, icon('mic', 22), h('span', {}, t('sel.memo')))),
    today);
  // The surah name always shows whole: it shrinks to fit (down to 14 px), then takes two lines. Measured only while the bar shows.
  const fitTitle = () => {
    if (!bar.classList.contains('show')) return;
    title.style.fontSize = ''; title.classList.remove('wrap');
    const cw = title.clientWidth, sw = title.scrollWidth;
    if (!cw || sw <= cw) return;
    const px = parseFloat(getComputedStyle(title).fontSize);
    const fit = Math.floor(px * cw / sw * 10) / 10;
    title.style.fontSize = `${Math.max(14, fit)}px`;
    if (fit < 14) title.classList.add('wrap');
  };
  // On the phone the title bar is the phone's own (src/native/readerBars.ts), built from this state; the page's bar is
  // only put in (in place of a hidden mark) if the phone refuses.
  const kit = hasPlugin('NativeUi');
  const topMark = h('span', { class: 'mushaf-bar-native', hidden: true });
  let topNb: import('../native/readerBars').NativeBar<import('../native/readerBars').TopModel> | null = null;
  let topTitle = '', topSub = '', todayLines: import('./living').TodayItem[] = [], topStats: import('./readStats').ReadStats | undefined;
  const pick = (f: () => void) => () => { toggleBar(false); f(); };
  const go2 = (href: string) => () => { location.hash = href; };
  const topModel = (): import('../native/readerBars').TopModel => ({
    title: topTitle, sub: topSub, stats: topStats, close: () => toggleBar(false),
    main: [
      { label: t('mushaf.listen'), icon: 'listen', text: t('sel.listen'), on: () => listenNow() },
      { label: t('mushaf.memorise'), icon: 'mic', text: t('sel.memo'), on: () => memorisePage() },
      // Recite mode (2026-12-14): the phone listens and follows on its own reader; only where both are there
      ...(VOICE_CHECK && nat && hasPlugin('Speech') ? [{ label: t('mushaf.recite'), icon: 'voice', text: t('sel.recite'), cls: 'mb-big mb-recite', on: () => reciteNow() }] : []),
    ],
    back: { label: t('mushaf.allSurahs'), icon: 'back', on: go2('#/') },
    acts: [
      { label: t('mushaf.search'), icon: 'search', on: go2('#/search') },
      { label: t('tab.create'), icon: 'plus', on: () => void openCreate() },
    ],
    today: todayLines.map((it) => ({
      icon: it.icon, text: it.text, sub: it.sub?.text, inline: it.inline,
      on: pick(it.href ? go2(it.href) : () => it.onClick?.()),
      acts: it.actions?.map((x) => ({ label: x.label, icon: x.icon, text: x.label, on: pick(x.href ? go2(x.href) : () => x.onClick?.()) })),
    })),
  });
  const tellTop = () => topNb?.set(bar.classList.contains('show') ? topModel() : null);
  // Put away, the phone's title bar is kept laid out as it will next come (this page's title, the Today lines), in a
  // quiet moment, so a tap only slides it in: the tab bar never waits for it (QA at 6x, 2026-12-07). After a page turn
  // it waits until the turning has stopped a while (laying it out takes the phone's main thread a moment).
  let warmT = 0;
  const warmTop = (ms = 1500) => {
    clearTimeout(warmT);
    warmT = window.setTimeout(() => {
      const go = () => { if (topNb && !bar.classList.contains('show')) topNb.warm(topModel()); };
      if ('requestIdleCallback' in window) requestIdleCallback(go, { timeout: 1500 }); else go();
    }, ms);
  };
  // The phone's player bar moves with the phone's tab bar: told on the same beat the tab bar looks (shellBar.ts
  // queue(): after the frame), so both start their .2 s slide together (Marwan 2026-12-07: "it flickers or jumps").
  // Once both are here, at once: the tab bar looks and the player bar moves in the same task as the tap that brought the
  // title bar (on a busy cold start a frame and a task later was a long while after it, QA at 6x 2026-12-07).
  let nowBars: (() => void) | null = null;
  if (kit) void Promise.all([import('../native/shellBar'), import('../native/readerBars')]).then(([sb, rb]) => { nowBars = () => { sb.shellBarNow(); rb.barsMoved(); }; }).catch(() => {});
  const movedBars = () => { if (!kit) return; if (nowBars) nowBars(); else requestAnimationFrame(() => setTimeout(() => void import('../native/readerBars').then((m) => m.barsMoved()), 0)); };
  let tabsT = 0;
  let warmed = 0;
  const toggleBar = (show = !bar.classList.contains('show')) => {
    if (show && document.body.classList.contains('reciting')) return; // Recite mode keeps the bars away
    bar.classList.toggle('show', show);
    if (show && !topNb) fitTitle();
    // the bar holds Recite: wake our harakat server now (Cloud Run starts from zero), so it is ready by the first ayah
    if (VOICE_CHECK && show && Date.now() - warmed > 300_000 && 'Capacitor' in window) { warmed = Date.now(); setTimeout(() => void import('./follow').then((f) => f.cloudReady().then((ok) => { if (ok) f.warmCloud(); })).catch(() => {}), 400); }
    // The tab bar comes up with the title bar. The phone's title bar says when it starts sliding in (on a cold start it
    // can be a moment late), and the tab bar comes up on that beat: the two always move together, never one without
    // the other (Marwan 2026-12-07; QA at 6x: the first tap brought the tab bar alone).
    clearTimeout(tabsT);
    let mine = 0;
    const tabs = () => {
      clearTimeout(mine);
      if (bar.classList.contains('show') !== show) return;
      document.body.classList.toggle('tabs-up', show);
      movedBars();
    };
    if (topNb) {
      // Never a tap without an answer: if the phone has not laid the title bar out yet (a slow cold start, QA at 6x), the
      // tab bar comes after 0.7 s and the title bar joins it; once laid out it only slides, so they move as one.
      if (show) mine = tabsT = window.setTimeout(tabs, topNb.laid() ? 1200 : 700);
      topNb.set(show ? topModel() : null, show ? tabs : undefined);
      if (!show) tabs();
      // (the Today lines are kept while it is away: it comes back as it went, then they are looked at again)
      if (show) void Promise.all([todayItems(), import('./readStats')]).then(([items, rs]) => { todayLines = items; topStats = rs.readStats(); if (bar.classList.contains('show')) tellTop(); else warmTop(); });
    } else {
      tabs();
      if (show) { void import('./readStats').then((m) => { bar.querySelector('.mb-stats')?.remove(); bar.querySelector('.mb-main')!.before(m.statsEl(() => toggleBar(false))); }); void fillToday(today, () => toggleBar(false)); void import('./noor').then((m) => m.noorInto(bar, 'read')).catch(() => {}); }
    }
  };
  let markTapped = false; // the current tap started on a margin mark

  // Pages sit side by side in a strip that follows the finger: the next page lies to the left,
  // as in a printed mushaf. Only the current page and its two neighbours are in the DOM.
  const strip = h('div', { class: 'mushaf-strip' });
  const view = h('div', { class: 'mushaf-view' }, strip); // fixed window onto the moving strip
  const pageNum = h('div', { class: 'mp-num' });
  const area = h('main', { class: 'mushaf' }, view, pageNum);

  // --- listening: the recited ayah is tinted, the recited word coloured; pages turn with it ---
  let playing: { s: number; a: number; w: number | null } | null = null;
  // Pages turn with the recitation only while the reader is on the page being recited. A page opened
  // from elsewhere (recently read, search, a bookmark) or turned by hand stays put until the
  // recitation reaches it, so it swipes and taps like any page.
  let following = false;
  let firstPosition = true;
  let doneLater: (() => void) | null = null; // a "surah finished" card held until the recitation ends it
  // The app's one player: it keeps playing on other screens; here it tracks the page and lights the words.
  const player = () => loadPlayer(meta); // its code loads with the first play
  const detachPlayer = attachPlayer({
    onPosition: (pos) => {
      if (!ready) { void whole().then(replayPosition, () => {}); return; } // the page being recited: once the layout is in
      if (doneLater && playing && (!pos || pos.s > playing.s)) { const f = doneLater; doneLater = null; f(); }
      // Where listening stops is where to pick up next time (kept as the ayah changes).
      if (pos && pos.a > 0 && (pos.s !== playing?.s || pos.a !== playing?.a)) noteStop(pos.s, pos.a, mushaf.pageOf(pos.s, pos.a), 'listen');
      playing = pos;
      if (pos && !panning && !animating && !nativeMoving) {
        const target = mushaf.wordPage(pos.s, Math.max(1, pos.a), pos.w ?? 1); // a = 0: the Bismillah before ayah 1
        if (firstPosition) following = target === page; // opened on another page: stay on it
        else if (target === page) following = true;
        else if (following) go(target);
        firstPosition = false;
      } else if (!pos) following = false;
      paintPlaying();
      markListeningAway(); // the "back to the recitation" button: shown whenever this page is not the one recited
    },
    away: () => {
      if (!playing || !ready) return false;
      return mushaf.wordPage(playing.s, Math.max(1, playing.a), playing.w ?? 1) !== page;
    },
    follow: () => {
      if (!playing) return;
      following = true;
      firstPosition = false;
      go(mushaf.wordPage(playing.s, Math.max(1, playing.a), playing.w ?? 1));
    },
    // Listening keeps the bars up (Marwan 2026-12-07: "keep the menu fixed even in playing mode"), the player just above
    // the tab bar; a tap on the page puts both bars away and brings them back. The title bar comes up with the tab bar,
    // never the tab bar alone (QA 12 Dec: a recitation started with the tab bar up and no title bar until a tap).
    onShow: (on) => {
      const b = document.body.classList;
      b.toggle('listening', on);
      if (on) toggleBar(true);
      else if (!bar.classList.contains('show')) b.remove('tabs-up');
      movedBars();
      requestAnimationFrame(refitAll); // the page makes room for the player bar
    },
  });
  function paintPlaying() {
    nat?.changed();
    for (const el of strip.querySelectorAll('.play-ayah, .play-word')) el.classList.remove('play-ayah', 'play-word');
    if (!playing) return;
    if (playing.a === 0) {
      for (const el of strip.querySelectorAll(`.mp-basmala[data-s="${playing.s}"]`)) el.classList.add('play-ayah');
      return;
    }
    for (const el of strip.querySelectorAll<HTMLElement>(`.w[data-s="${playing.s}"][data-a="${playing.a}"]`)) {
      el.classList.add('play-ayah');
      if (playing.w !== null && Number(el.dataset.p) === playing.w) el.classList.add('play-word');
    }
    // A page that scrolls (phone on its side): keep the line being recited in view.
    if (following && document.body.classList.contains('mushaf-wide')) {
      const cur = strip.querySelector<HTMLElement>(`.mushaf-page[data-page="${page}"]`);
      const w = cur?.querySelector<HTMLElement>('.play-word') ?? cur?.querySelector<HTMLElement>('.play-ayah');
      if (cur && w) {
        const top = w.offsetTop, bottom = top + w.offsetHeight;
        if (top < cur.scrollTop || bottom > cur.scrollTop + cur.clientHeight) cur.scrollTo({ top: top - cur.clientHeight / 3, behavior: 'smooth' });
      }
    }
  }

  const playHere = (s: number, a: number) => void import('./welcome').then((w) => w.askReciterFirst(() => {
    following = true; firstPosition = false; void player().then((p) => p.playFrom(s, a));
  }));
  listenHere = (s, a) => { noteAyah(s, a); playHere(s, a); };
  const sel = selectionController({
    meta,
    area,
    paint: (s: Sel | null) => {
      nat?.changed();
      for (const el of strip.querySelectorAll<HTMLElement>('.w')) {
        const a = Number(el.dataset.a);
        el.classList.toggle('sel', !!s && Number(el.dataset.s) === s.surah && a >= s.lo && a <= s.hi);
      }
    },
    // A tap puts the bars away or brings them back; while listening the tab bar goes with the title bar (Marwan
    // 2026-12-07: "press on something normally, and it will disappear like the top read bar"). Playing from an ayah:
    // hold it, then ▶ in the selection bar.
    onTap: () => {
      if (markTapped) return; // a margin mark opens its own sheet (click handler below)
      if (playerActive()) toggleBar(!(bar.classList.contains('show') || document.body.classList.contains('tabs-up')));
      else toggleBar();
    },
    onTranslate: (s) => void showTranslation(s),
    onListen: (s) => { sel.clear(); noteAyah(s.surah, s.lo); playHere(s.surah, s.lo); },
    onBookmark: (s) => {
      noteAyah(s.surah, s.lo);
      sel.clear();
      const on = toggleBookmark(s.surah, s.lo);
      toast(on ? t('mushaf.bookmarked', { ref: uiRef(meta[s.surah - 1], s.lo, s.lo) }) : t('mushaf.bookmarkRemoved'));
    },
    onReflect: (s) => { sel.clear(); noteAyah(s.surah, s.lo); void openReflection(meta, s.surah, s.lo); },
    onMemorise: (s) => { sel.clear(); location.hash = `#/learn/${s.surah}/m${s.lo}-${s.hi}`; },
    onPan: (phase, dx, vx) => pan(phase, dx, vx),
  });

  let recite: typeof import('./recite') | null = null;
  const reciteNow = () => {
    toggleBar(false);
    void import('./recite').then((r) => {
      recite = r;
      if (natGone) return;
      return r.startRecite({ view, page: () => page, go, quiet: () => { toggleBar(false); sel.clear(); quietPlayer(); }, done: (stay) => { if (stay && !natGone && location.hash.startsWith('#/s/')) here(); } });
    }).catch(() => {});
  };
  const listenNow = () => {
    // Pause / play: the bars go away. A new recitation: they stay up with the player (onShow), not away and back.
    if (playerActive() && following) { toggleBar(false); void player().then((p) => p.toggle()); } // on another page: ▶ plays from this one
    else { const f = firstAyahOnPage(); playHere(f.s, f.a); }
  };
  const tabs = tabBar('read', { read: () => toggleBar(false) }, true);
  root.append(kit ? topMark : bar, area, sel.bar, tabs);
  let barsGone = false;
  if (kit) void import('../native/readerBars').then((m) => {
    if (barsGone) return;
    topNb = m.topBar(() => { topNb = null; topMark.replaceWith(bar); });
    if (!topNb) { topMark.replaceWith(bar); return; }
    tellTop();
    // Laid out on the phone right after the start (its fonts go over first), so even the first tap only slides it in;
    // again once the Today lines are known.
    if (!bar.classList.contains('show')) topNb.warm(topModel());
    void Promise.all([todayItems(), import('./readStats')]).then(([items, rs]) => {
      if (barsGone || !topNb) return;
      todayLines = items; topStats = rs.readStats();
      if (bar.classList.contains('show')) tellTop(); else warmTop(0);
    });
  }).catch(() => topMark.replaceWith(bar));

  ramadanCtx = { goToPage: (p) => { toggleBar(false); go(p); } };
  let readTimer = 0;
  // Nobody is reading while the page is covered: the onboarding, the guided tour, a full-page sheet or a modal dialog.
  // (Marwan 2026-12-02: the page counted behind the onboarding, so the tour's Goals stop played a streak he never earned.)
  const covered = () => {
    if (document.body.classList.contains('guiding') || document.querySelector('body > .page-off')) return true;
    return !!modalDialog();
  };
  const startReadTimer = () => {
    clearInterval(readTimer);
    const p = page;
    const ramadan = !!ramadanNow().day && !!ramadanData().plan;
    // Honest counting (Me tab): a page counts as read only after it has been on screen for the
    // reading time the user picked (default 1½ min); the clock stops while the app is hidden, so
    // swiping past or leaving the phone does not count. Ramadan's portion keeps its 20 s.
    const need = pageSeconds();
    let seen = 0;
    readTimer = window.setInterval(() => {
      if (p !== page) { clearInterval(readTimer); return; }
      if (document.hidden || covered()) return;
      seen++;
      if (seen === 20 && ramadan) markRamadanRead(p);
      if (seen === 20 && !playing) { const f = firstAyahOnPage(); noteStop(f.s, f.a, p, 'read'); }
      if (seen >= need) {
        clearInterval(readTimer);
        if (!playing) { const l = lastAyahOnPage(); noteStop(l.s, l.a, p, 'read'); }
        if (logPageRead(p)) {
          const was = todayRec();
          const [s0, j0] = [was.s?.length ?? 0, was.j?.length ?? 0];
          countPage(mushaf, p);
          const now = todayRec();
          const surahs = (now.s ?? []).slice(s0).map((n) => meta[n - 1]).filter(Boolean);
          const juz = (now.j ?? []).slice(j0);
          void import('./pageMoments').then((m) => {
            m.pageCounted(area, m.surahLeft(mushaf, meta, p));
            // While listening, "surah finished" waits until the recitation has finished it too.
            const last = surahs[surahs.length - 1];
            if (last && playing && playing.s <= last.n) doneLater = () => m.finished(surahs, juz);
            else m.finished(surahs, juz);
          });
        }
      }
    }, 1000);
  };
  try {
    const open = sessionStorage.getItem('openCircle');
    if (open) {
      sessionStorage.removeItem('openCircle');
      window.setTimeout(() => void openCircle(open), 300);
    }
  } catch {
    /* ignore */
  }

  // --- the living mushaf: margin marks, the time-of-day tint ---
  const onDownCapture = (e: PointerEvent) => { markTapped = !!(e.target as Element).closest?.('.mp-mark'); };
  area.addEventListener('pointerdown', onDownCapture, true);
  area.addEventListener('click', (e) => {
    const mark = (e.target as Element).closest<HTMLElement>('.mp-mark');
    if (mark?.dataset.kind === 'bookmark') openBookmark(Number(mark.dataset.s), Number(mark.dataset.a));
    if (mark?.dataset.kind === 'reflection') void openReflection(meta, Number(mark.dataset.s), Number(mark.dataset.a));
  });
  const repaintMarks = () => { for (const el of built.values()) if (el.dataset.fit) paintMarks(el); };
  window.addEventListener('bookmarks-changed', repaintMarks);
  window.addEventListener('reflections-changed', repaintMarks);
  // Notes are read from the device after the first page shows (they only add margin marks).
  void loadReflections().then(() => { repaintMarks(); pulseNotes(); });

  // Coming back to a page with an older note: its mark pulses once, with "You wrote here on …".
  const hint = h('button', { class: 'rf-hint', hidden: true });
  root.append(hint);
  let hintTimer = 0;
  function pulseNotes(force?: { s: number; a: number }) {
    const el = built.get(page);
    if (!el?.dataset.fit || panning || animating) return;
    let first: { s: number; a: number; at: number } | null = null;
    for (const mark of el.querySelectorAll<HTMLElement>('.mp-mark.reflection')) {
      const s = Number(mark.dataset.s);
      const a = Number(mark.dataset.a);
      const key = `${s}:${a}`;
      const r = reflectionAt(s, a);
      const forced = force?.s === s && force.a === a;
      if (!r || (!forced && (pulsed.has(key) || new Date(lastWritten(r)).toDateString() === new Date().toDateString()))) continue;
      pulsed.add(key);
      mark.classList.remove('pulse');
      void mark.offsetWidth; // restart the animation
      mark.classList.add('pulse');
      if (!first && !forced) first = { s, a, at: lastWritten(r) };
    }
    if (!first) return;
    const { s, a, at } = first;
    hint.replaceChildren(icon('pen', 16), wroteHere(at));
    hint.onclick = () => { hint.hidden = true; void openReflection(meta, s, a); };
    hint.hidden = false;
    hint.classList.remove('show');
    requestAnimationFrame(() => hint.classList.add('show'));
    clearTimeout(hintTimer);
    hintTimer = window.setTimeout(() => {
      hint.classList.remove('show');
      hintTimer = window.setTimeout(() => { hint.hidden = true; }, 600);
    }, 4200);
  }
  window.addEventListener('prefs-synced', applyTimeTint); // settings arrived from another device
  applyTimeTint();
  const tintTimer = window.setInterval(applyTimeTint, 10 * 60_000);

  let lineSurah = 0; // the surah whose header was drawn last: its Bismillah follows
  const line = (l: MushafLine) => {
    if (l[0] === 'h') {
      lineSurah = Number(l[1]);
      return h('div', { class: 'mp-line mp-surah' },
        h('div', { class: 'surah-frame' }, suraName(Number(l[1]))));
    }
    if (l[0] === 'b') {
      const el = h('div', { class: 'mp-line mp-basmala', 'data-s': String(lineSurah) });
      if (svg) el.innerHTML = svg; // bundled file (public/fonts/bismillah.svg)
      else void svgP.then(() => { el.innerHTML = svg; });
      return el;
    }
    const words: HTMLElement[] = [];
    for (const seg of l as Seg[]) {
      let pos = mushaf.segStart.get(seg) ?? 1; // word position within the ayah (as in the recitation timings)
      for (const g of seg[2].split(' ')) words.push(h('span', { class: 'w', 'data-s': String(seg[0]), 'data-a': String(seg[1]), 'data-p': String(pos++) }, g));
    }
    return h('div', { class: 'mp-line text' }, ...words);
  };

  /** Font size so the widest line spans the page width; lines spread over the full height.
   *  Wide and low (a phone on its side): the page keeps a mushaf page's shape at the full width
   *  and scrolls up and down, so the words keep their size instead of shrinking into wide gaps. */
  function fit(el: HTMLElement) {
    // Under a full-page cover (the first screen, the onboarding: content-visibility hidden) the page has no size yet;
    // fitting then set a 0 px font and the page stayed blank (Marwan 2026-12-02, the tour's mushaf stop). Fit it when
    // the cover goes.
    if (el.closest('.page-off') || el.clientHeight < 160 || !el.clientWidth) {
      if (!refitPending) { refitPending = true; addEventListener('page-uncovered', () => { refitPending = false; requestAnimationFrame(() => { refitAll(); place(); if (built.get(page)?.dataset.fit) document.getElementById('prepaint')?.remove(); }); }, { once: true }); }
      return;
    }
    const lines = el.querySelectorAll<HTMLElement>('.mp-line');
    const tall = document.body.classList.contains('mushaf-wide');
    const lh = tall ? Math.floor((el.clientWidth * 1.45) / 15) : Math.floor((el.clientHeight - 10) / 15); // inside the page's 5 px top/bottom padding
    el.style.setProperty('--lh', `${lh}px`);
    const base = 30;
    el.style.setProperty('--f', `${base}px`);
    el.classList.add('measuring');
    const widest = Math.max(1, ...[...lines].filter((l) => l.classList.contains('text')).map((l) => l.scrollWidth));
    el.classList.remove('measuring');
    // Pages 1–2 sit in a narrower, centred block, as in the printed mushaf.
    const cs = getComputedStyle(el);
    const inner = el.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight); // margins hold the marks
    const width = inner * (el.classList.contains('opening') ? 0.8 : 1);
    const f = Math.min((base * width) / widest, lh * 0.72);
    el.style.setProperty('--f', `${Math.floor(f * 4) / 4}px`);
    el.dataset.fit = '1';
    paintMarks(el); // positions depend on the line heights just set
  }
  const setWide = () => document.body.classList.toggle('mushaf-wide', innerWidth > innerHeight && innerHeight < 640);
  setWide();
  let refitPending = false;
  const refitAll = () => { setWide(); strip.querySelectorAll<HTMLElement>('.mushaf-page').forEach(fit); };

  // --- pages: built once (font loaded), kept while near the current page ---
  const built = new Map<number, HTMLElement>();
  const building = new Map<number, Promise<HTMLElement>>();
  const valid = (p: number) => p >= 1 && p <= PAGE_COUNT;
  // A page wanted before the whole layout is in (the neighbours of the first page, the pages two away): its own small
  // file, added to the provisional layout, so they can be built without reading the whole layout on the main thread.
  function pageData(p: number): Promise<void> {
    if (ready) return whole();
    const m = mushaf;
    return loadMushafPage(p, m.segStart).then((r) => {
      if (ready || r.segStart !== m.segStart) return whole(); // the whole layout came first (or the page file failed)
      m.pages[p - 1] ??= r.page;
    });
  }
  /** Words of each segment for a page drawn in the bundled font (its own font not on the phone yet, offline). */
  async function fallbackLines(p: number): Promise<HTMLElement[]> {
    const pg = mushaf.pages[p - 1];
    const surahs = [...new Set(pg.lines.flatMap((l) => (l[0] === 'h' || l[0] === 'b' ? [] : (l as Seg[]).map((x) => x[0]))))];
    const [texts] = await Promise.all([
      Promise.all(surahs.map(async (s) => [s, await surahText(s)] as const)).then((x) => new Map(x)),
      document.fonts.load('30px UthmanicHafs').catch(() => []), // measured by fit(): the face must be in first
    ]);
    const words = fallbackWords(pg, mushaf.segStart, (s, a) => texts.get(s)?.[a - 1] ?? '');
    return pg.lines.map((l) => {
      if (l[0] === 'h' || l[0] === 'b') return line(l);
      return h('div', { class: 'mp-line text' }, ...(l as Seg[]).flatMap((seg) => (words.get(seg) ?? [])
        .map(({ w, p: pos }) => h('span', { class: 'w', 'data-s': String(seg[0]), 'data-a': String(seg[1]), 'data-p': String(pos) }, w))));
    });
  }
  function buildPage(p: number): Promise<HTMLElement> {
    if (!building.has(p)) {
      let fontOk = true;
      let fallback = false;
      const pr = Promise.all([
        loadPageFont(p).catch(() => {
          // The lighter apps: this page's font has not downloaded yet and cannot be fetched now → the bundled font.
          if (lateFont(p)) fallback = true;
          else { fontOk = false; toast(t('mushaf.fontFailed')); }
        }),
        mushaf.pages[p - 1] ? null : pageData(p),
      ])
        .then(async () => {
          const el = h('div', { class: `mushaf-page${p <= 2 ? ' opening' : ''}${fallback ? ' fallback' : ''}`, dir: 'rtl', lang: 'ar', 'data-page': String(p) });
          if (fallback) el.replaceChildren(...await fallbackLines(p));
          else {
            el.style.fontFamily = `qcf-p${p}`;
            el.replaceChildren(...mushaf.pages[p - 1].lines.map(line));
          }
          built.set(p, el);
          if (!fontOk) building.delete(p); // try again next time
          return el;
        });
      building.set(p, pr);
    }
    return building.get(p)!;
  }
  // A page shown in the bundled font gets its own font the moment it is downloaded (lateFiles.ts).
  const onFontKept = (e: Event) => {
    const p = (e as CustomEvent<number>).detail;
    if (!built.get(p)?.classList.contains('fallback')) return;
    const swap = () => {
      if (panning || animating) { window.setTimeout(() => idle(swap), 400); return; }
      if (!built.get(p)?.classList.contains('fallback')) return;
      const old = built.get(p)!;
      building.delete(p);
      built.delete(p);
      void buildPage(p).then((el) => {
        if (!old.isConnected) return;
        el.className = old.className.replace(' fallback', '');
        el.style.transform = old.style.transform;
        old.replaceWith(el);
        fit(el);
        sel.repaint();
        paintPlaying();
      });
    };
    idle(swap);
  };
  window.addEventListener('page-font-kept', onFontKept);

  const W = () => view.clientWidth + 16; // a page width plus a small gap between the sheets
  function place() {
    markListeningAway(); // a page turn may leave (or come back to) the page being recited
    const wide = document.body.classList.contains('mushaf-wide'); // only then do pages scroll
    for (const el of strip.children as HTMLCollectionOf<HTMLElement>) {
      const p = Number(el.dataset.page);
      el.style.transform = `translateX(${(page - p) * W()}px)`;
      el.classList.toggle('far', Math.abs(p - page) > 1); // pages two away wait unseen, already laid out
      if (wide && p !== page && el.scrollTop) el.scrollTop = 0; // a page turned to starts at its top
    }
  }

  let recentTimer = 0, prepOn = false;
  /** The page shown: its first ayah's surah + ayah and address. The address is kept in the same history entry with its
   *  state (Recite's and a sheet's back keys live in it; QA run 288: the key went with null and back did nothing). */
  const pageAddr = () => {
    const [s, a] = (mushaf.pages[page - 1].lines.filter((l) => l[0] !== 'h' && l[0] !== 'b').flat() as Seg[])[0];
    return { s, a, h: `#/s/${s}/${a}` };
  };
  const here = () => { const { h } = pageAddr(); if (location.hash !== h) history.replaceState(history.state, '', h); };
  function header() {
    const pg = mushaf.pages[page - 1];
    const { s, a } = pageAddr();
    title.textContent = topTitle = t('common.surahTitle', { n: s, name: surahName(meta[s - 1]) });
    sub.textContent = topSub = t('common.juzPage', { juz: pg.juz, page });
    if (topNb) { tellTop(); warmTop(); } else fitTitle();
    pageNum.replaceChildren(...(ramadanDay() ? [crescent()] : []), String(page));
    // While reciting the address waits: Recite's history entry keeps the address of the one under it, or leaving Recite
    // routed back to the page it started on (QA run 293); its done() puts the address here after.
    if (!document.body.classList.contains('reciting')) here();
    setLastRead(`#/s/${s}/${a}`); // reopen on this page next time
    rememberPage(`#/s/${s}/${a}`, page);
    startReadTimer();
    if (tourSeen()) void import('./mushafOffline').then((m) => m.offerMushafDownload()); // F25: after a few pages
    // The phone's kit: "Preparing your mushaf" over this page while its font is in the Play pack still on its way.
    if (kit) {
      const here = page, waiting = () => page === here && !!placeholders.get(here)?.classList.contains('loading') && packWaiting(here);
      if (waiting()) void import('../native/mushafPrep').then((m) => m.prepFor(waiting));
      else if (prepOn) void import('../native/mushafPrep').then((m) => m.prepGone());
      prepOn = waiting();
    }
    // "Recently read" on the search screen: pages stayed on for a few seconds, not ones swiped past.
    clearTimeout(recentTimer);
    const p = page;
    recentTimer = window.setTimeout(() => addRecentPage(p, s, a), 3000);
  }

  // A page whose font is still downloading slides in as a placeholder, replaced when it is ready.
  const placeholders = new Map<number, HTMLElement>();
  const placeholder = (p: number) => {
    if (!placeholders.has(p)) {
      // A skeleton of the page: 15 soft lines where the text will be, a light sweeping across them.
      const lines = Array.from({ length: 15 }, (_, i) => h('span', { class: 'skel-line', style: i === 14 ? 'width:58%' : '' }));
      const el = h('div', { class: 'mushaf-page loading', 'data-page': String(p), 'aria-busy': 'true', 'aria-label': t('common.page', { n: p }) },
        ...lines);
      // Play build: the page's font still on its way in the asset pack → "Preparing your mushaf".
      if (packWaiting(p) && !kit) void import('./mushafPrep').then((m) => { if (el.classList.contains('loading')) el.append(m.prepCard()); });
      placeholders.set(p, el);
    }
    return placeholders.get(p)!;
  };

  let renderId = 0;
  // After a slide lands, the rest of the work (attaching the new neighbour, fitting it, the header,
  // marks) waits a frame, so the landing frame itself stays light. A new swipe runs it at once.
  let pendingLayout = 0;
  function layoutSoon() {
    cancelAnimationFrame(pendingLayout);
    pendingLayout = requestAnimationFrame(() => { pendingLayout = 0; layout(); });
  }
  function flushLayout() {
    if (!pendingLayout) return;
    cancelAnimationFrame(pendingLayout);
    pendingLayout = 0;
    layout();
  }
  const idle = (f: () => void) => { if (typeof requestIdleCallback === 'function') requestIdleCallback(f, { timeout: 600 }); else setTimeout(f, 120); };
  /** Show `page` with its neighbours at once (placeholders for pages still loading). */
  // The first layout of this visit shows the page alone; its neighbours are fitted and put beside it right after that
  // frame is painted, so opening Read draws one page, not three (speed pass 3: each fit measures its page).
  let neighboursLater = true;
  function layout() {
    markListeningAway();
    const id = ++renderId;
    const want = [page - 1, page, page + 1].filter(valid);
    let show = neighboursLater && built.has(page) ? [page] : want;
    if (show !== want) {
      // The next page first (the one a reader swipes to), the previous one in a task of its own: each fit lays out a
      // whole page of QCF text (~30–60 ms on a slow phone), so two in one task would be a felt pause.
      requestAnimationFrame(() => setTimeout(() => {
        show = want.filter((p) => p !== page - 1); attach();
        setTimeout(() => { show = want; attach(); }, 0);
      }, 0));
      // The rest of the layout (other pages, the player, search…) once the page and its neighbours are in.
      if (!ready) setTimeout(() => idle(() => void whole().catch(() => {})), 1200);
    }
    neighboursLater = false;
    const attach = () => {
      if (id !== renderId) return;
      const els = show.map((p) => built.get(p) ?? placeholder(p));
      // Pages two away stay in the strip once prepared (hidden, already fitted), so a page that
      // becomes a neighbour after a flip needs no layout work then. Nothing already in place moves.
      const keep = new Set<Element>(els);
      for (const p of [page - 2, page + 2]) { const el = built.get(p); if (el?.isConnected && el.parentNode === strip) keep.add(el); }
      for (const el of [...strip.children]) if (!keep.has(el)) el.remove();
      for (const el of els) if (el.parentNode !== strip) strip.append(el);
      for (const el of els) if (!el.dataset.fit && !el.classList.contains('loading')) fit(el);
      place();
      // The page index.html drew before the code was in (or the page left a moment ago, main.ts): this page now
      // stands in its place, same frame.
      if (built.get(page)?.dataset.fit) { document.getElementById('prepaint')?.remove(); dispatchEvent(new Event('mushaf-fitted')); }
      sel.repaint();
      paintPlaying();
      pulseNotes();
      checkStop();
      nat?.changed();
    };
    attach();
    header();
    for (const p of want) if (!built.has(p)) void buildPage(p).then(attach);
    // Fetch fonts further ahead (mostly forwards), so a swipe rarely meets a page still loading: after
    // this page's own font (it comes first), and on mobile data in the browser only the next few
    // (~150 KB each; the Android app has them all already).
    const ahead = [page + 2, page + 3, page - 2, page - 3, page + 4, page + 5, page + 6, page - 4, page - 5, page - 6, page + 7, page + 8, page + 9, page + 10];
    const far = isNative() || unmetered() ? ahead : ahead.slice(0, 4);
    // The far ones wait a moment after this page's font, so the first page's header and interface fonts are not
    // slowed by ten page fonts downloading at once.
    void loadPageFont(page).catch(() => {}).finally(() => window.setTimeout(() => { if (id === renderId) for (const p of far) if (valid(p)) void loadPageFont(p).catch(() => {}); }, 700));
    // Prepare the pages two away while idle: built, put in the strip out of sight and fitted, one
    // at a time, so the flip after next lands without any layout work (it used to fit the new
    // neighbour in the frame right after the landing, ~60 ms on a mid-range phone).
    const prepare = (p: number) => {
      if (id !== renderId || !valid(p) || Math.abs(p - page) !== 2 || panning || animating || nativeMoving) return;
      // Covered by a full-screen page (the first screen, a profile, the shop): fitting would lay out the hidden mushaf in
      // the middle of that page's animation (the first screen's opening stuttered, 2026-11-30); once it is uncovered.
      if (document.querySelector('body > .page-off')) { addEventListener('page-uncovered', () => idle(() => prepare(p)), { once: true }); return; }
      // Someone flipping quickly: leave it for a quieter moment (the flip itself fits what it needs).
      const quiet = performance.now() - lastPan;
      if (quiet < 800) { window.setTimeout(() => idle(() => prepare(p)), 800 - quiet); return; }
      const el = built.get(p);
      if (!el || el.parentNode === strip) return;
      el.classList.add('far');
      strip.append(el);
      place();
      if (!el.dataset.fit) fit(el);
    };
    idle(() => {
      if (id !== renderId) return;
      for (const p of [page + 2, page - 2]) if (valid(p)) void buildPage(p).then(() => idle(() => prepare(p)));
    });
    for (const p of built.keys()) if (Math.abs(p - page) > 3) { built.delete(p); building.delete(p); }
    releasePageFonts((p) => Math.abs(p - page) <= 12); // pages far away give their font's memory back
    for (const p of placeholders.keys()) if (Math.abs(p - page) > 1) placeholders.delete(p);
  }

  // --- native page turning (src/native/mushafNative.ts): the phone moves the sheets, the page stays the page ---
  let nat: { changed(): void; stop(until?: Promise<unknown>): void } | null = null;
  let nativeMoving = false, natGone = false;
  if (feature('nativeAnim') && (hasPlugin('Mushaf') || (import.meta.env.DEV && '__mushaf' in globalThis))) {
    area.classList.add('np'); // the paper's grain and shadows are the phone's (styles.css)
    void import('../native/mushafNative').then((m) => {
      if (natGone) return;
      nat = m.startNativePages({
        view, area, count: PAGE_COUNT,
        page: () => page,
        pageEl: (p) => { const el = built.get(p); return el && el.parentNode === strip && el.dataset.fit ? el : null; },
        atRest: () => !panning && !animating && !pendingLayout && !strip.style.transform,
        turned: (p) => {
          if (!valid(p)) return;
          lastPan = performance.now();
          if (animating) finishNow?.();
          flushLayout();
          if (p === page) return;
          following = false;
          void import('./sfx').then((x) => x.sfx.page());
          page = p;
          place();
          setStrip(0);
          layout();
        },
        moving: (on) => { nativeMoving = on; lastPan = performance.now(); },
        playing: () => playing,
        selection: () => sel.current(),
      });
    }).catch(() => area.classList.remove('np'));
  }

  // --- swiping: the page follows the finger, then settles on the next page or springs back ---
  let panning = false;
  let animating = false;
  let finishNow: (() => void) | null = null; // completes a slide at once (a new swipe or key press)
  function setStrip(x: number, ms = 0) {
    strip.style.transition = ms ? `transform ${ms}ms cubic-bezier(.22,.8,.24,1)` : 'none';
    strip.style.transform = x ? `translateX(${x}px)` : '';
  }
  let panRaf = 0;
  let panX = 0;
  let lastPan = 0; // when the finger last moved a page
  function pan(phase: 'move' | 'end' | 'cancel', dx: number, vx: number) {
    if (!ready) { void whole().catch(() => {}); return; } // the first moments of a cold open: the rest of the layout is on its way
    lastPan = performance.now();
    // Swiping again while a page is still sliding: let it land at once and follow the new swipe.
    if (animating) finishNow?.();
    flushLayout();
    const dir = dx > 0 ? 1 : -1; // finger moving right brings in the next page (on the left)
    const target = page + dir;
    if (phase === 'move') {
      panning = true;
      strip.classList.add('moving');
      panX = valid(target) ? dx : dx * 0.25; // resistance at the first and last page
      // One transform per frame, however often the finger reports.
      panRaf ||= requestAnimationFrame(() => { panRaf = 0; if (panning) setStrip(panX); });
      return;
    }
    cancelAnimationFrame(panRaf);
    panRaf = 0;
    panning = false;
    const fling = Math.abs(vx) > 0.35 && Math.sign(vx) === dir;
    if (phase === 'end' && valid(target) && (Math.abs(dx) > W() * 0.22 || fling)) { following = false; slideTo(target, Math.abs(dx), Math.abs(vx)); }
    else {
      setStrip(0, 220);
      window.setTimeout(() => { if (!panning && !animating) strip.classList.remove('moving'); }, 260);
    }
  }
  /** Slide to a neighbouring page (from where the finger left it). */
  function slideTo(target: number, from = 0, speed = 0) {
    if (animating) finishNow?.();
    flushLayout();
    void import('./sfx').then((m) => m.sfx.page()); // a soft paper swish + a light tap (silent while reciting)
    const dir = target > page ? 1 : -1;
    if (!strip.querySelector(`[data-page="${target}"]`)) {
      page = target;
      setStrip(0);
      layout();
      return;
    }
    animating = true;
    strip.classList.add('moving');
    // Carry the finger's speed: the rest of the way at that speed (px/ms), between 140 and 300 ms.
    const rest = Math.max(0, W() - from);
    const ms = Math.round(Math.min(300, Math.max(140, speed > 0.3 ? (rest / speed) * 1.6 : 160 + 140 * (rest / W()))));
    setStrip(dir * W(), ms);
    let done = false;
    const finish = () => {
      if (done) return;
      done = true;
      finishNow = null;
      page = target;
      place(); // the pages already in the strip move into their new places in the same frame
      setStrip(0);
      strip.classList.remove('moving');
      animating = false;
      layoutSoon();
    };
    finishNow = finish;
    strip.addEventListener('transitionend', finish, { once: true });
    window.setTimeout(finish, ms + 80);
  }

  function go(p: number) {
    if (!ready) { void whole().then(() => go(p), () => {}); return; }
    if (animating) finishNow?.();
    flushLayout();
    if (!valid(p) || p === page) return;
    if (Math.abs(p - page) === 1) slideTo(p);
    else {
      page = p;
      layout();
    }
  }

  function sheet(...content: (Node | string | false)[]) {
    const dialog = h('dialog', { class: 'sheet bottom' }, ...content);
    dialog.addEventListener('close', () => dialog.remove());
    dialog.addEventListener('click', (e) => { if (e.target === dialog) dialog.close(); });
    document.body.append(dialog);
    dialog.showModal();
    return dialog;
  }
  const sheetHead = (text: string, close: () => void, ic?: string) =>
    h('div', { class: 'sheet-head' }, h('h2', {}, ic ? icon(ic, 20) : '', text), h('button', { class: 'icon-btn', 'aria-label': t('common.close'), onclick: close }, '✕'));

  async function showTranslation(s: Sel) {
    const info = translationInfo(currentTranslation());
    const tr = await surahTranslation(s.surah, info.id);
    const items = [];
    for (let a = s.lo; a <= s.hi; a++) {
      items.push(h('p', { class: 'sheet-text', lang: info.lang, dir: info.dir }, h('span', { class: 'ayah-num', dir: 'ltr' }, `${s.surah}:${a}`), tr[a - 1]));
      const tf = tafsirToggle(s.surah, a);
      if (tf) items.push(tf);
    }
    const d: HTMLDialogElement = sheet(sheetHead(uiRef(meta[s.surah - 1], s.lo, s.hi), () => d.close()),
      h('div', { class: 'sheet-scroll' }, ...items), h('p', { class: 'muted small', dir: 'auto' }, info.translator));
  }

  /** The last ayah that begins on the current page (or the one it continues). */
  function lastAyahOnPage(): { s: number; a: number } {
    const segs = mushaf.pages[page - 1].lines.filter((l) => l[0] !== 'h' && l[0] !== 'b').flat() as Seg[];
    const seg = [...segs].reverse().find((x) => mushaf.segStart.get(x) === 1) ?? segs[segs.length - 1];
    return seg ? { s: seg[0], a: seg[1] } : { s: n, a: 1 };
  }
  // "You stopped here": once, on the first page shown, when it holds the place left after a break.
  let stopChecked = false;
  function checkStop() {
    const el = built.get(page);
    if (stopChecked || !el?.dataset.fit) return;
    stopChecked = true;
    const st = stopOn(page);
    if (!st || playerActive()) return;
    window.setTimeout(() => {
      if (mount !== mounts || !el.isConnected) return;
      void import('./stopGlow').then((m) => m.showStop(area, el, meta, st, (s, a) => playHere(s, a))).catch(() => {});
    }, 600);
  }

  /** Memorise this page (owner request 2026-11-30): a lesson on every ayah on the page, no selection needed (the
   *  selection stops at 10 ayat for reels). A page holding parts of two surahs asks which part. */
  function memorisePage() {
    toggleBar(false);
    if (!mushaf.pages[page - 1]) { void whole().then(memorisePage, () => {}); return; }
    const parts = new Map<number, [number, number]>();
    for (const l of mushaf.pages[page - 1].lines) {
      if (l[0] === 'h' || l[0] === 'b') continue;
      for (const x of l as Seg[]) {
        const r = parts.get(x[0]);
        parts.set(x[0], r ? [Math.min(r[0], x[1]), Math.max(r[1], x[1])] : [x[1], x[1]]);
      }
    }
    const list = [...parts].map(([s, r]) => ({ s, a: r[0], b: r[1] }));
    const open = (p: { s: number; a: number; b: number }) => { location.hash = `#/learn/${p.s}/m${p.a}-${p.b}`; };
    if (list.length === 1) { open(list[0]); return; }
    if (!list.length) return;
    const d: HTMLDialogElement = sheet(sheetHead(t('mushaf.memorise'), () => d.close()),
      ...list.map((p) => h('button', { class: 'menu-item', onclick: () => { d.close(); open(p); } }, uiRef(meta[p.s - 1], p.a, p.b))));
  }

  /** The first ayah that begins on the current page (or the one continuing onto it). */
  function firstAyahOnPage(): { s: number; a: number } {
    const segs = mushaf.pages[page - 1].lines.filter((l) => l[0] !== 'h' && l[0] !== 'b').flat() as Seg[];
    const seg = segs.find((x) => mushaf.segStart.get(x) === 1) ?? segs[0];
    return seg ? { s: seg[0], a: seg[1] } : { s: n, a: 1 };
  }

  const dateFmt = new Intl.DateTimeFormat(locale(), { day: 'numeric', month: 'short', year: 'numeric' });
  function openBookmarks() {
    if (!ready) { void whole().then(openBookmarks, () => {}); return; }
    if (kit) { void import('../native/screens/bookmarkSheets').then((m) => m.bookmarksSheet(meta, (s, a) => mushaf.pageOf(s, a), (p) => { toggleBar(false); go(p); })); return; }
    const list = bookmarks();
    const rows = list.map((b) => {
      const row = h('div', { class: 'bm-row' },
        h('button', { class: 'menu-item bm-go', onclick: () => { d.close(); toggleBar(false); go(mushaf.pageOf(b.s, b.a)); } },
          h('span', {}, uiRef(meta[b.s - 1], b.a, b.a)),
          h('span', { class: 'muted small' }, t('bm.pageDate', { page: mushaf.pageOf(b.s, b.a), date: dateFmt.format(b.at) }))),
        h('button', { class: 'icon-btn', 'aria-label': t('bm.remove'), onclick: () => { removeBookmark(b.s, b.a); row.remove(); } }, '✕'));
      return row;
    });
    const d: HTMLDialogElement = sheet(sheetHead(t('bm.title'), () => d.close()),
      rows.length ? h('div', { class: 'sheet-scroll' }, ...rows)
        : h('p', { class: 'muted' }, t('bm.empty')));
  }
  function openBookmark(s: number, a: number) {
    if (kit) { void import('../native/screens/bookmarkSheets').then((m) => m.bookmarkSheet(meta, s, a, () => playHere(s, a))); return; }
    const b = bookmarks().find((x) => x.s === s && x.a === a);
    const d: HTMLDialogElement = sheet(sheetHead(uiRef(meta[s - 1], a, a), () => d.close(), 'bookmark'),
      b ? h('p', { class: 'muted small' }, t('bm.on', { date: dateFmt.format(b.at) })) : false,
      h('div', { class: 'menu' },
        h('button', { class: 'menu-item', onclick: () => { d.close(); playHere(s, a); } }, icon('listen', 18), t('bm.listenHere')),
        h('a', { class: 'menu-item', href: `#/reel/${s}/${a}-${a}`, onclick: () => d.close() }, icon('film', 18), t('bm.reel')),
        h('button', { class: 'menu-item', onclick: () => { d.close(); removeBookmark(s, a); toast(t('mushaf.bookmarkRemoved')); } }, `✕  ${t('bm.remove')}`)));
  }

  const onKey = (e: KeyboardEvent) => {
    if (e.target instanceof HTMLInputElement || document.querySelector('dialog[open]')) return;
    if (e.key === 'ArrowLeft') { following = false; go(page + 1); }
    else if (e.key === 'ArrowRight') { following = false; go(page - 1); }
    else if (e.key === ' ' && playerActive()) { e.preventDefault(); void player().then((p) => p.toggle()); }
  };
  let resizeTimer = 0;
  // A keyboard (ours, or another app's floating window on top) only shortens the window: the page keeps its full height
  // instead of being squashed, and comes back as it was when the keyboard goes.
  let fullW = innerWidth, fullH = innerHeight;
  const keyboardUp = () => innerWidth === fullW && innerHeight < fullH - 100;
  const onResize = () => {
    if (keyboardUp()) { area.style.bottom = 'auto'; area.style.height = `${fullH}px`; return; }
    area.style.bottom = ''; area.style.height = '';
    fullW = innerWidth; fullH = innerHeight;
    clearTimeout(resizeTimer); resizeTimer = window.setTimeout(() => { setWide(); refitAll(); place(); fitTitle(); }, 120);
  };
  window.addEventListener('keydown', onKey);
  window.addEventListener('resize', onResize);

  // Open on the real page, not its placeholder. In the Play build a page whose font is still in the asset pack opens
  // on the preparing card at once instead of waiting.
  const first = buildPage(page).catch(() => {});
  await (FONT_PACK || lateFont(page) ? Promise.race([first, new Promise((r) => setTimeout(r, 800))]) : first);
  layout();
  replayPosition(); // listening from another screen: back on the page being recited
  void loadPageFont(page).then(() => requestAnimationFrame(() => perfLaunch('mushaf page')), () => {});
  keepWholeMushaf(() => page);
  let hadHint = false;
  try { hadHint = !!localStorage.getItem('mushafHint'); } catch { /* ignore */ }
  // First run (G3): the tour, then the hint; people who used the app before the tour skip it.
  let touring = false;
  // Onboarding left half way (the app was closed): back on the screen it was left at (onboard.ts).
  let ob: { at?: number } | null = null;
  try { ob = JSON.parse(localStorage.getItem('obProgress') ?? 'null'); } catch { /* ignore */ }
  let signing = false;
  try { signing = !!localStorage.getItem('fsSignIn'); } catch { /* ignore */ }
  // Required for everyone not signed in until it is finished (owner 2026-12-01), also after an update over an install
  // that skipped it; "I already have an account" (signed in) skips it.
  const needsOb = !account() && !onboarded();
  if (ob && typeof ob.at === 'number' && !account()) {
    touring = true;
    void import('./onboard').then((m) => setTimeout(m.openOnboarding, 300));
  } else if (!tourSeen() || needsOb || signing) {
    let returning = false;
    try { returning = !!localStorage.getItem('mushafHint'); } catch { /* ignore */ }
    // F1: no questions before the first ayah. The reciter is asked at the first Listen (welcome.ts).
    // A new install (owner 2026-11-24): the first screen first, Get started / I already have an account (firstScreen.ts).
    const first = () => { markTourSeen(); firstVisitHint(); };
    if ((account() && !signing) || (returning && !needsOb && !signing)) first();
    else {
      touring = true;
      void import('./firstScreen').then((m) => (m.signInPending() ? m.resumeSignIn(first, () => m.openFirstScreen(first)) : m.openFirstScreen(first)));
    }
  } else {
    firstVisitHint();
    if (guidePending()) {
      // The guided tour after onboarding was left half way (the app was closed): it starts again.
      touring = true;
      void import('./guide').then((m) => setTimeout(() => m.startGuide(), 600));
    }
  }
  // A tab tapped on another screen (Listen, Me, Create → Choose ayat) lands here.
  const intent = takeTabIntent();
  if (intent && !ready) await whole().catch(() => {});
  // Listening moved from the tab bar into the reading view (2026-11-02): say where it is, once.
  if (!touring && !intent) {
    try {
      if (!localStorage.getItem('listenMoved')) { localStorage.setItem('listenMoved', '1'); if (hadHint) setTimeout(() => toast(t('mushaf.listenMoved')), 1500); }
    } catch { /* ignore */ }
  }
  if (intent === 'listen') listenNow();
  else if (intent === 'pick') pickHint();
  // From Settings (the old ☰ menu's reading items live there now).
  else if (intent === 'bookmarks') openBookmarks();
  else if (intent === 'tour') void import('./guide').then((m) => m.startGuide(true));
  else if (intent === 'ramadan') void import('./ramadan').then((x) => x.openRamadan(ramadanCtx!));
  else if (intent === 'reflections') void openReflections(meta, (s, a) => {
    go(mushaf.pageOf(s, a));
    window.setTimeout(() => pulseNotes({ s, a }), 450); // after the page has slid in
  });
  else if (intent?.startsWith('page:')) { const p = Number(intent.slice(5)); if (valid(p)) go(p); }
  // Listen on a card elsewhere (Me → Ayah of the day): this ayah, from here.
  else if (intent?.startsWith('play:')) { const [, ps, pa] = intent.split(':').map(Number); listenHere?.(ps, pa); }
  // Ramadan (T7): the first night's moment, Eid's recap, and today's reminders (Android app).
  // Never over the tour: the moment waits for the next start.
  {
    const rn = ramadanNow();
    const rd = ramadanData(rn);
    if (touring) { /* next start */ } else if ((rn.day && !rd.welcomed) || (rn.eid && !rd.recapSeen && (rd.days.length || rd.khatms))) {
      window.setTimeout(() => void import('./ramadan').then((x) => (rn.day ? x.ramadanWelcome(ramadanCtx!) : x.openRecap())), 700);
    }
    if (rd.plan) void import('./ramadan').then((x) => x.scheduleReminders());
  }

  return () => {
    renderId++;
    natGone = true;
    nat?.stop(nat ? kitNext() : undefined);
    cancelAnimationFrame(pendingLayout);
    cancelAnimationFrame(panRaf);
    clearInterval(tintTimer);
    window.removeEventListener('bookmarks-changed', repaintMarks);
    window.removeEventListener('reflections-changed', repaintMarks);
    clearInterval(readTimer);
    clearTimeout(recentTimer);
    listenHere = null;
    ramadanCtx = null;
    window.removeEventListener('prefs-synced', applyTimeTint);
    clearTimeout(hintTimer);
    clearTimeout(resizeTimer);
    sel.destroy();
    recite?.stopRecite();
    barsGone = true; clearTimeout(warmT); clearTimeout(tabsT); topNb?.stop();
    detachPlayer(); // the recitation carries on (the bar moves above the tab bar)
    if (mount === mounts) document.body.classList.remove('mushaf-mode', 'listening', 'tabs-up', 'mushaf-wide');
    window.removeEventListener('keydown', onKey);
    window.removeEventListener('page-font-kept', onFontKept);
    window.removeEventListener('resize', onResize);
  };
}
