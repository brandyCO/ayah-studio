{ const g = globalThis as { __csProbe?: { m: unknown[]; lt: unknown[]; art: unknown[] } }; g.__csProbe = { m: [], lt: [], art: [] };
  try { new PerformanceObserver((l) => { for (const e of l.getEntries()) g.__csProbe!.lt.push([Math.round(e.startTime), Math.round(e.duration)]); }).observe({ type: 'longtask', buffered: true }); } catch { /* none */ } }
// Entry: hash router for the three Phase 0 screens.
//   #/                 surah list (the app itself opens on the mushaf: where the user left off, or Al-Fatiha)
//   #/search           the same list with the search box focused (surah, 2:255, juz 5, page 50, words)
//   #/s/2[/255]        reading view — mushaf page or translation cards (optionally at an ayah)
//   #/reel/2/255-257[/draft]   editor for a selection (optionally a saved draft)
//   #/drafts           saved reel drafts
//   #/learn…            Learn: the path, lessons, Your garden, tree close-ups, page memory (src/ui/learnRoutes.ts)
//   #/me               Me: streak flame, stats, reading time, settings
//   #/relight/CODE     relight a friend's streak flame
//   #/me/settings      the Me tab's settings
//   #/me/widgets       the home-screen widgets (Add to home screen)
//   #/me/room, #/me/prayer, #/me/stats, #/me/library   Me's doors: full screens
//   #/join/CODE        an invitation to a Khatm circle
//   #/ramadan          today's Ramadan portion (from a reminder)
//   #/season           the Ramadan season: countdown and what unlocks (before), its home (during), the recap (Eid)
//   #/kids[/N]         the Kids space (docs/kids.md): while it is on, every other address leads here
import './scheme'; // first: every colour-scheme query of the app goes through it (Settings → Appearance in place)
import './polyfills'; // before any other module runs
import { busyNow, whenQuiet } from './quiet';
import './styles.css';
import { closeSheetsOnRoute } from './ui/backCloses';
import { h, skeleton, studioShell, sweepListeners } from './ui/dom';
import { playOpening } from './ui/opening';
import { showMushaf } from './ui/mushaf';
import { tabBar } from './ui/tabs';
import { lastRead, pathMode, readerMode, setLastRead } from './ui/prefs';
import { showReader } from './ui/reader';
import { initAuth } from './cloud/auth';
import { startSync } from './cloud/sync';
import { setupOffline } from './offline';
import { hasPlugin, isIOS, isNative } from './native';
import { installHaptics } from './haptics';
import { initI18n, t } from './i18n';
import { applyTheme } from './ui/theme';
import { applyLite } from './lite';
import { initErrors } from './errors';
import { initUsage, markRoute } from './usage';
import { clearPass, kidsOn, usePass } from './data/kids';
import { recordOpen } from './data/journey';
import { watchVitals } from './perf';
import { quietPlayer } from './ui/playerHub';
import { mover, setMover } from './native/moveHook';

installHaptics(); // every vibration the phone's own system haptics (src/haptics.ts)
const app = document.getElementById('app')!;
let cleanup: (() => void) | null = null;
let routeId = 0;
/** Tab screens kept as a picture for their next open (route()); a few minutes at most, dropped on an account change. */
const TAB_ROOTS = new Set(['me', 'goals', 'ranks', 'learn']);
const GHOST_MS = 6 * 3600_000;
const ghosts = new Map<string, { el: HTMLElement; at: number; hash?: string }>();
// Instant tabs (thread "Make the whole app fast", 2026-11-19): a tab screen left is kept alive, hidden in #app (still
// connected, so its listeners stay; `content-visibility: hidden` keeps its layout worked out, so showing it is cheap), with its cleanup held back. Tapping the tab again shows it as it was (scroll place
// too) and tells it with the event `screen-shown`, so it can refresh what may have changed; nothing is rebuilt. Kept up
// to KEEP_MS, then rebuilt as before. A screen keeps polling only while shown (`offScreen()` in dom.ts).
// Hours, not minutes (Marwan 2026-12-05: a tab opened after a few idle minutes loaded again): a kept screen costs little
// hidden, and refreshes itself on `screen-shown`.
const KEEP_MS = 6 * 3600_000;
const alive = new Map<string, { el: HTMLElement; c: () => void; at: number; y: number }>();
const dropAlive = (key?: string) => {
  for (const [k, v] of alive) if (!key || k === key) { alive.delete(k); try { v.c(); } catch (e) { console.error(e); } v.el.remove(); }
};
let shownTab = '';

/** Builds a tab ahead, hidden, while the app is idle (Me, then Learn), so even its first tap shows a ready screen. */
// A tab being built ahead: its tap waits for that build instead of starting a second one from nothing (Marwan 2026-12-07:
// the path took 2-4 s when tapped soon after the app opened, while its prebuild was still running).
const inflight = new Map<string, Promise<void>>();
// The screens being built ahead until they join `alive`: a route change meanwhile leaves them in #app (QA gate runs
// 220-222: the Goals tap took Ranks' out while its code still loaded, so Ranks was never built ahead and its first tap
// built it from nothing, ~10 s at 6x, with last week's result moment waiting on top).
const ahead = new Set<HTMLElement>();
function prebuild(key: 'me' | 'goals' | 'learn' | 'ranks'): Promise<void> {
  const was = inflight.get(key);
  if (was) return was;
  const p = prebuildNow(key).finally(() => inflight.delete(key));
  inflight.set(key, p);
  return p;
}
async function prebuildNow(key: 'me' | 'goals' | 'learn' | 'ranks') {
  if (alive.has(key) || shownTab === key || kidsOn() || document.hidden) return;
  try { if (key === 'me' && sessionStorage.getItem('meFocus')) return; } catch { /* private window */ }
  const screen = h('div', { class: `screen screen-${key} screen-kept` });
  screen.dataset.tab = key;
  // A screen the phone lays out (the kit) builds its tree once while kept, unseen (native/screens/base.ts `warm`):
  // its pictures and code are ready, so the tap (the tour's too) shows it at once, not after 1 to 3 s of blank.
  screen.dataset.warm = '1';
  screen.inert = true;
  app.prepend(screen);
  ahead.add(screen);
  try {
    const nb = key === 'learn' ? undefined : builder(key);
    const mod = nb ? await nb() : null;
    // Opened while its code loaded: the screen route() builds wins and this one is never mounted (a phone screen mounted
    // and dropped at once sends `gone` for the sid the shown one shares).
    if (mod && (alive.has(key) || shownTab === key || !screen.isConnected || kidsOn())) { screen.remove(); return; }
    const c = mod ? mod.mount(screen)
      : key === 'me' ? await (await import('./ui/me')).showMe(screen)
      : key === 'goals' ? await (await import('./ui/me')).showMe(screen, '@goals')
      : key === 'ranks' ? await (await import('./ui/ranks')).showRanks(screen)
      : await (await import('./ui/learnRoutes')).learnRoute(screen, undefined, undefined);
    // Opened (or the account changed) while it was built: the one built by route() wins.
    if (alive.has(key) || shownTab === key || !screen.isConnected || kidsOn()) { c(); screen.remove(); return; }
    alive.set(key, { el: screen, c, at: Date.now(), y: 0 });
    // Laid out and painted once, unseen (a kept screen that never rendered would do it all on its first tap); then
    // `content-visibility: hidden` keeps that work for the tap.
    const warm = () => {
      if (!screen.classList.contains('screen-kept')) return;
      screen.classList.replace('screen-kept', 'screen-warm');
      requestAnimationFrame(() => requestAnimationFrame(() => setTimeout(() => {
        if (screen.classList.contains('screen-warm')) screen.classList.replace('screen-warm', 'screen-kept');
      }, 50)));
    };
    // Its unseen layout and paint wait for a quiet moment too (a sheet may have opened while it was built).
    if (busyNow()) whenQuiet(warm, 300); else warm();
  } catch (e) { console.warn('prebuild', key, e); screen.remove(); } finally { ahead.delete(screen); }
}
// Background work waits for a quiet moment (src/quiet.ts): nothing is built while a dialog or a moment is on screen,
// or within 1.5 s of a touch.
// The heaviest tab to build (Ranks) goes second; in Journey mode My path is a tab too (built at once when the app opens
// on it, else ahead like the others).
function prebuildTabs() {
  const keys: ('me' | 'goals' | 'learn' | 'ranks')[] = ['learn', 'goals', 'ranks', 'me']; // Learn (the middle tab) first: it was built last and opened slowly (Marwan 2026-12-06)
  if (pathMode()) keys.unshift(keys.pop()!);
  // Never waits for ever: someone reading turns pages all the time, so a quiet moment may never come and Goals / Ranks
  // were built only on their tap (Marwan 2026-12-06: "took a long time to load after opening the app to the mushaf").
  const next = (k: number) => { if (k < keys.length) whenQuiet(() => void prebuild(keys[k]).then(() => next(k + 1)), k ? 400 : 800, 2500); };
  next(0);
}
// The guided tour (src/ui/guide.ts) asks for the tab it shows next, so its tap opens a ready screen.
window.addEventListener('prebuild-tab', (e) => {
  const k = (e as CustomEvent<string>).detail;
  if (k === 'me' || k === 'goals' || k === 'ranks' || k === 'learn') void prebuild(k);
});
/** Puts `els` in #app in place of what was shown, leaving the kept (hidden) tab screens in it. */
function replaceScreens(...els: HTMLElement[]) {
  const keep = new Set([...alive.values()].map((v) => v.el).concat([...ahead]));
  const pre = document.getElementById('prepaint'); // index.html's first page: stays until the reader's own is drawn
  if (pre) keep.add(pre);
  for (const el of [...app.children]) if (!keep.has(el as HTMLElement)) el.remove();
  app.append(...els);
}
// Screens the phone scrolls itself (going native, phase 4: src/native/screenNative.ts), one at a time as each is ready.
// Learn's list screens too: the Hifz shelf (and its old addresses) and the page memory map (owner 2026-12-02).
const NATIVE_SCREENS = new Set(['goals', 'me', 'news', 'ranks', 'notifications', 'learn', 'learn:hifz', 'learn:pages', 'season', 'hadith', 'kids']);
// Read from the page's own layout as native trees (src/native/treeScreen.ts): Goals, Me and its pages, News, Notifications,
// the season, a hadith, the Kids home (owner 2026-12-02: "any screen"); characters stay the stage's.
const TREE = (k: string) => k.startsWith('me:');
const OWN = { own: '.fg-actor', quiet: '.fg-actor, .fg-lay, .flame, .chest, .sparks, canvas' };
let nativeOff: (() => void) | null = null;
// Screens laid out by the phone from the app's own data (docs/native.md): the router builds no web screen for them.
const KIT = () => hasPlugin('NativeUi') || !!(globalThis as { __nui?: unknown }).__nui;
const classDoor = () => import('./native/screens/classDoor').then((m) => m.door()); // Monaya Class (docs/class.md)
const BUILDERS: Record<string, () => Promise<{ mount(root: HTMLElement, at?: string): () => void }>> = {
  goals: () => import('./native/screens/goals'),
  me: () => import('./native/screens/profile'),
  news: () => import('./native/screens/news'),
  notifications: () => import('./native/screens/notifications'),
  ranks: () => import('./native/screens/ranks'),
  class: classDoor, cj: classDoor,
  drafts: () => import('./native/screens/drafts'),
  hadith: () => import('./native/screens/hadith'),
  season: () => import('./native/screens/season'),
  kids: () => import('./native/screens/kids'),
  relight: () => import('./native/screens/relight'),
  surahs: () => import('./native/screens/surahList'),
  translation: () => import('./native/screens/translation').then((m) => ({ mount: (r: HTMLElement) => m.mount(r, 1), mountReader: m.mount })),
  'me:widgets': () => import('./native/screens/widgetsPage'),
  'me:costumes': () => import('./native/screens/costumes').then((m) => ({ mount: (r: HTMLElement) => m.mount(r, 'costumes') })),
  'me:costume': () => import('./native/screens/costumes').then((m) => ({ mount: (r: HTMLElement) => m.mount(r, 'costume') })),
  'me:devoted': () => import('./native/screens/devoted'),
  'me:family': () => import('./native/screens/familyEntry').then((m) => m.load()),
  'me:settings': () => import('./native/screens/settings').then((m) => ({ mount: (r: HTMLElement, at?: string) => m.mountSettings(r, at) })),
  ...Object.fromEntries(['streak', 'level', 'stats', 'badges', 'library', 'prayer', 'room', 'wardrobe'].map((k) => [`me:${k}`, () => import('./native/screens/mePages').then((m) => ({ mount: (r: HTMLElement) => m.mountPage(r, k) }))])),
};
// The tab each native screen belongs to. The page keeps a (see-through) tab bar on it: the phone draws its own bar from
// that one (src/native/shellBar.ts), so a screen without it had no bar at all (Marwan 2026-12-02: "the main nav disappeared").
const FRAME_TAB: Record<string, 'goals' | 'me' | 'ranks'> = { season: 'me', goals: 'goals', me: 'me', ranks: 'ranks' };
// Full pages opened over a tab (News, Mail, a hadith and My hadiths, the room, the wardrobe): no tab bar on them, and the
// player and the reader's bars step aside while they show, as under the rival page and the shop (QA 8 Dec: the bars
// showed over them with a recitation playing). Back returns to the screen they were opened from (backButton.ts).
const FULL = new Set(['news', 'notifications', 'hadith', 'class', 'cj', 'me:room', 'me:wardrobe', 'me:devoted', 'me:family', 'me:costumes', 'me:costume']);
const fullHash = (h: string) => { const [, v, a] = h.split('/'); return FULL.has(v) || (v === 'me' && FULL.has(`me:${a}`)); };
const frameTab = (k: string) => (FULL.has(k) ? undefined : FRAME_TAB[k] ?? (k.startsWith('me:') ? 'me' : undefined));
const builder = (k: string) => {
  const b = KIT() ? BUILDERS[k] : undefined;
  const tab = frameTab(k), full = FULL.has(k);
  if (!b || (!tab && !full)) return b;
  return () => Promise.all([b(), full ? import('./native/screens/base') : null]).then(([m, base]) => ({ ...m, mount: (root: HTMLElement, at?: string) => {
    const over = base?.pageOver(); // before the page's own surface, which then paints as usual
    const stop = m.mount(root, at);
    if (tab && !root.querySelector(':scope > nav.tabbar')) void import('./ui/tabs').then((t) => { if (!root.querySelector(':scope > nav.tabbar')) root.append(t.tabBar(tab)); });
    return () => {
      stop();
      // On to another full page: the bars stay away until it is up (no slide in and out between the two).
      if (over) { if (fullHash(location.hash)) setTimeout(over, 1500); else over(); }
    };
  } }));
};
// Full-screen dialogs (tasbih, adhkar, onboarding, first screen) drawn by the phone's own kit.
if (hasPlugin('NativeUi') || (globalThis as { __nui?: unknown }).__nui) void import('./native/dialogNative').then((m) => m.watchDialogs());
if (hasPlugin('NativeUi')) void import('./native/kit').then((m) => m.installToast());
const kitCourses = () => { try { return !!(globalThis as { __nui?: unknown }).__nui || localStorage.getItem('courseNative') !== 'off'; } catch { return true; } };
function nativeScreenFor(screen: HTMLElement, key: string, id: number) {
  if (builder(key)) return;
  // Learn's path (any course), the Hifz shelf and the page map are laid out by the phone itself (learnRoutes.ts). A
  // mirror of the page's root on top of them hid the path under an empty screen with a lone character (Marwan 2026-12-04).
  if ((key === 'learn' || key === 'learn:hifz' || key === 'learn:pages') && KIT() && kitCourses()) return;
  if (!(NATIVE_SCREENS.has(key) || key.startsWith('me:')) || !(hasPlugin('Screen') || hasPlugin('NativeUi') || (globalThis as { __screen?: unknown; __nui?: unknown }).__screen || (globalThis as { __nui?: unknown }).__nui)) return;
  // Built by the phone itself (nativeUi, the Duolingo way): no pictures of the page.
  if (key === 'ranks' && (hasPlugin('NativeUi') || (globalThis as { __nui?: unknown }).__nui)) return;
  if (TREE(key) && (hasPlugin('NativeUi') || (globalThis as { __nui?: unknown }).__nui)) {
    void import('./native/treeScreen').then((m) => { if (id === routeId && screen.isConnected) nativeOff = m.treeScreen(screen, OWN); });
    return;
  }
  // The Learn path drawn by the phone from the page's own layout (src/native/treeScreen.ts, the native kit).
  // Learn's list screens too (the Hifz shelf, the page memory map): their bars found by themselves.
  if ((key === 'learn' || key === 'learn:hifz' || key === 'learn:pages') && (hasPlugin('NativeUi') || (globalThis as { __nui?: unknown }).__nui)) {
    void import('./native/treeScreen').then((m) => { if (id === routeId && screen.isConnected) nativeOff = m.treeScreen(screen, key === 'learn' ? m.PATH : {}); });
    return;
  }
  // The Learn path: pictures drawn tight round each of its pieces (src/native/pathScreen.ts).
  void Promise.all([import('./native/screenNative'), key === 'learn' ? import('./native/pathScreen') : null])
    .then(([m, p]) => { if (id === routeId && screen.isConnected) nativeOff = m.nativeScreen(screen, p?.pathPlan); });
}
async function route() {
  const id = ++routeId;
  nativeOff?.(); nativeOff = null;
  closeSheetsOnRoute();
  const [view, a, b, c4, d5] = location.hash.replace(/^#\/?/, '').split('/');
  const shown = app.querySelector<HTMLElement>(':scope > .screen:not(.screen-ghost):not(.screen-kept):not(.screen-warm)');
  if (shownTab && cleanup && shown?.dataset.tab === shownTab && !kidsOn()) {
    // Keep the tab just left alive instead of tearing it down.
    alive.set(shownTab, { el: shown, c: cleanup, at: Date.now(), y: window.scrollY });
    shown.classList.add('screen-kept');
    shown.inert = true;
    shown.dispatchEvent(new Event('screen-hidden'));
  } else cleanup?.();
  cleanup = null;
  shownTab = '';
  // The Kids space is on: only its own screens (and a page the parent opened through the gate).
  if (kidsOn() && view !== 'kids' && !usePass(location.hash)) {
    history.replaceState(null, '', '#/kids');
    return void route();
  }
  // A family's invite link (13 and up): the family's own screen, which opens the invite (native/screens/familyNative.ts).
  if (view === 'fj') {
    try { sessionStorage.setItem('famOpen', `join:${a ?? ''}`); } catch { /* private window */ }
    history.replaceState(null, '', '#/me/family');
    return void route();
  }
  if (view === 'kids') clearPass();
  markRoute(location.hash); // anonymous screen counts (src/usage.ts)
  // Listening carries on across screens, but not into the studio (its own sound) or the Kids space.
  if (view === 'reel' || view === 'kids') quietPlayer(view === 'kids');
  for (const [k, v] of alive) if (Date.now() - v.at > KEEP_MS || view === 'kids') dropAlive(k);
  const keepKey = TAB_ROOTS.has(view) && !a ? view : '';
  const going = keepKey && !alive.has(keepKey) ? inflight.get(keepKey) : undefined;
  if (going) {
    await Promise.race([going, new Promise((r) => setTimeout(r, 4000))]);
    if (id !== routeId) return;
    if (alive.has(keepKey)) return void route();
  }
  const back = keepKey ? alive.get(keepKey) : undefined;
  if (back) {
    alive.delete(keepKey);
    for (const el of [...app.children]) if (el !== back.el && !ahead.has(el as HTMLElement) && ![...alive.values()].some((v) => v.el === el)) el.remove();
    back.el.classList.remove('screen-kept', 'screen-warm');
    back.el.inert = false;
    document.body.dataset.view = view;
    window.scrollTo(0, back.y);
    cleanup = back.c;
    shownTab = keepKey;
    back.el.dispatchEvent(new Event('screen-shown'));
    void import('./ui/tabs').then((m) => m.hopKept(back.el));
    nativeScreenFor(back.el, keepKey, id);
    return;
  }
  const screen = h('div', { class: `screen screen-${view || 'home'}` });
  // Tabs feel instant (owner 2026-11-16, "ultra fast like Duolingo"): the screen of a tab left earlier stays as a
  // still picture (inert) while its fresh copy is built underneath, then the two swap — no blank or skeleton between.
  const prev = app.querySelector<HTMLElement>(':scope > .screen:not(.screen-ghost):not(.screen-kept):not(.screen-warm)');
  if (prev?.dataset.tab) ghosts.set(prev.dataset.tab, { el: prev, at: Date.now() });
  // The mushaf page left (Marwan 2026-12-07, "like Duolingo shows everything from the phone's memory"): Read opened
  // again on the same page shows it at once, still, while the reader is built under it, never a skeleton. The reader
  // takes it away in the frame its own page is fitted (event `mushaf-fitted`), as it does index.html's first page.
  if (prev?.classList.contains('screen-mushaf') && prev.querySelector('.mushaf-page[data-fit]')) ghosts.set('read', { el: prev, at: Date.now(), hash: lastRead() });
  const tabKey = TAB_ROOTS.has(view) && !a ? view : '';
  if (tabKey) screen.dataset.tab = tabKey;
  const readKey = view === 's' && readerMode() === 'mushaf' && ghosts.get('read')?.hash === location.hash ? 'read' : '';
  const ghost = tabKey || readKey ? ghosts.get(tabKey || readKey) : undefined;
  if (ghost && Date.now() - ghost.at < GHOST_MS) {
    ghosts.delete(tabKey || readKey);
    ghost.el.classList.add('screen-ghost');
    ghost.el.inert = true;
    screen.classList.add('screen-building');
    replaceScreens(ghost.el, screen);
  } else replaceScreens(screen);
  // A phone-drawn tab screen has its frame (the bar the phone draws its own from) in the first frame, before its code
  // has loaded: after a restart that took seconds and the phone's bar went away meanwhile (QA 2026-12-07).
  const fk = !KIT() ? '' : view === 'me' && (a === 'goals' || a === 'challenges') ? 'goals' : view === 'me' ? (!a ? 'me' : !b ? `me:${a}` : '')
    : view === 'ranks' ? (a ? '' : 'ranks') : ['goals', 'news', 'notifications', 'hadith', 'season', 'class', 'cj'].includes(view) ? view : '';
  const ft = fk && BUILDERS[fk] ? frameTab(fk) : undefined;
  if (ft && !screen.querySelector(':scope > nav.tabbar')) screen.append(tabBar(ft));
  if (tabKey) shownTab = tabKey;
  const unGhost = () => {
    if (id !== routeId) return;
    // The reader's page is fitted a frame or two after it is built: the page left stays until then (≤ 1.5 s).
    if (readKey && screen.classList.contains('screen-building') && !screen.querySelector('.mushaf-page[data-fit]') && !unGhostWait) {
      unGhostWait = true; // once: the second call (fitted, or 1.5 s) takes it away
      const go = () => { removeEventListener('mushaf-fitted', go); clearTimeout(tm); unGhost(); };
      const tm = setTimeout(go, 1500);
      addEventListener('mushaf-fitted', go);
      return;
    }
    app.querySelector(':scope > .screen-ghost')?.remove(); screen.classList.remove('screen-building');
  };
  let unGhostWait = false;
  sweepListeners(); // listeners of the screen just left
  document.body.dataset.view = view || 'home';
  window.scrollTo(0, 0);
  // A screen that takes a moment (data, fonts) shows a skeleton of itself instead of a blank page,
  // only when it is not ready within 120 ms (no flash on a fast open). The studio has its own.
  // Not under a screen the phone draws: it shows from the phone's memory (or the page left stays until it is up), and a
  // full-page skeleton was only work at 6x in the middle of a cold open (QA run 140, Read → Goals).
  const kitDrawn = !!(fk && BUILDERS[fk]) || (view === 'learn' && KIT() && kitCourses());
  const skel = view === 'reel' || kitDrawn || screen.classList.contains('screen-building') ? null : skeleton(view === 's' && readerMode() === 'mushaf' ? 'page' : 'list');
  const skelTimer = skel ? window.setTimeout(() => { if (id === routeId) app.append(skel); }, 120) : 0;
  const dropSkel = () => { clearTimeout(skelTimer); skel?.remove(); };
  try {
    let c: () => void;
    if (view === 's' && Number(a)) {
      setLastRead(location.hash);
      const tb = readerMode() === 'mushaf' ? undefined : builder('translation');
      if (tb) c = ((await tb()) as unknown as { mountReader(r: HTMLElement, n: number, at?: number): () => void }).mountReader(screen, Number(a), Number(b) || undefined);
      else c = await (readerMode() === 'mushaf' ? showMushaf : showReader)(screen, Number(a), Number(b) || undefined);
    } else if (view === 'reel' && Number(a) && b) {
      const [from, to] = b.split('-').map(Number);
      try { localStorage.setItem('studioUsed', '1'); } catch { /* private window */ } // the web warm-up may now keep the studio offline
      // The studio's frame and its loading light show at once, while the editor's code and the reel load.
      screen.append(studioShell());
      // The editor pulls in the video engine (Mediabunny); load it only when needed.
      const { showEditor } = await import('./ui/editor');
      c = await showEditor(screen, Number(a), from, to || from, c4 || undefined);
    } else if (view === 't' && Number(a) && b) {
      // "Make this reel yourself" (a link in a shared reel's caption): the same ayat, reciter and look,
      // opened in the studio as a new reel. The editor checks every part before using it.
      try { sessionStorage.setItem('reelTemplate', JSON.stringify({ reciter: Number(c4) || 0, look: d5 ?? '' })); } catch { /* private window */ }
      history.replaceState(null, '', `#/reel/${Number(a)}/${b.replace(/[^0-9-]/g, '')}`);
      return void route();
    } else if (view === 'join' && a && KIT()) {
      c = (await import('./native/screens/invites')).mount(screen, 'join', a);
    } else if (view === 'join' && a) {
      const { showJoin } = await import('./ui/circles');
      c = await showJoin(screen, a);
    } else if (view === 'ramadan') {
      // A Ramadan reminder was tapped: the mushaf on the next page of today's portion.
      const { ramadanTarget } = await import('./ui/ramadan');
      history.replaceState(null, '', await ramadanTarget());
      return void route();
    } else if (view === 'season') {
      { const b = builder('season'); c = b ? (await b()).mount(screen) : await (await import('./ui/season')).showSeason(screen); }
    } else if (view === 'kids') {
      const bk = builder('kids');
      if (bk) c = (await bk()).mount(screen, String(Number(a) || ''));
      else if (Number(a)) {
        const { showKidsSurah } = await import('./ui/kidsListen');
        c = await showKidsSurah(screen, Number(a));
      } else {
        const { showKids } = await import('./ui/kids');
        c = await showKids(screen);
      }
    } else if (view === 'relight' && a) {
      const br = builder('relight');
      if (br) c = (await br()).mount(screen, a);
      else c = await (await import('./ui/relight')).showRelight(screen, a);
    } else if (view === 'me' && (a === 'goals' || a === 'challenges')) {
      // Goals have their own tab now (2026-11-30): old links and notifications land there.
      if (a === 'challenges') try { sessionStorage.setItem('meGoalTab', 'ch'); } catch { /* ignore */ }
      history.replaceState(null, '', '#/goals');
      const b = builder('goals');
      c = b ? (await b()).mount(screen) : await (await import('./ui/me')).showMe(screen, '@goals');
    } else if (view === 'me') {
      const { showMe, showMeSettings } = await import('./ui/me');
      // A widget lantern (#/me/du:wake…) or a dhikr reminder (#/me/tasbih): the phone's own Me, its session over it.
      const act = a === 'tasbih' || a?.startsWith('du:') ? a : '';
      if (act && builder('me')) {
        history.replaceState(null, '', '#/me');
        setTimeout(() => {
          if (act === 'tasbih') void import('./ui/tasbih').then((x) => x.openTasbih());
          else { const [m, p] = act.slice(3).split(':'); if (m === 'wake' || m === 'sleep' || m === 'salah') void import('./ui/adhkar').then((x) => x.openDuas(m, p as never)); }
        }, 350);
      }
      const bm = !a || act ? builder('me') : !b ? builder(`me:${a}`) : undefined;
      const bs = a === 'settings' ? builder('me:settings') : a === 'devoted' ? builder('me:devoted') : undefined;
      if (bs) c = (await bs()).mount(screen, b);
      else if (a === 'devoted') c = (await import('./ui/devotedWeb')).showDevotedWeb(screen);
      else if (bm) c = (await bm()).mount(screen);
      else if (a === 'widgets') c = await (await import('./ui/widgetsPage')).showMeWidgets(screen);
      else c = a === 'settings' ? showMeSettings(screen, b) : await showMe(screen, a);
    } else if (view === 'goals') {
      const b = builder('goals');
      c = b ? (await b()).mount(screen) : await (await import('./ui/me')).showMe(screen, '@goals');
    } else if (view === 'learn') {
      c = await (await import('./ui/learnRoutes')).learnRoute(screen, a, b, c4, d5);
    } else if ((view === 'rb' || view === 'rc' || view === 'bp' || view === 'rf') && a && KIT()) {
      c = (await import('./native/screens/invites')).mount(screen, view, a);
      if (!screen.querySelector(':scope > nav.tabbar')) screen.append((await import('./ui/tabs')).tabBar(view === 'bp' ? 'goals' : 'ranks'));
    } else if (view === 'ranks' || ((view === 'rb' || view === 'rc' || view === 'bp' || view === 'rf') && a)) {
      { const b = !a && view === 'ranks' ? builder('ranks') : undefined; c = b ? (await b()).mount(screen) : await (await import('./ui/ranks')).ranksRoute(screen, view, a); }
    } else if (view === 'news') {
      { const b = builder('news'); c = b ? (await b()).mount(screen) : await (await import('./ui/news')).showNews(screen); }
    } else if (view === 'hadith') {
      // A prayer notification's hadith (#/hadith/{id}) or My hadiths (#/hadith).
      { const b = builder('hadith'); c = b ? (await b()).mount(screen, String(Number(a) || 0)) : await (await import('./ui/hadith')).showHadith(screen, Number(a) || 0); }
    } else if (view === 'class' || (view === 'cj' && a)) {
      c = (await (builder('class') ?? classDoor)()).mount(screen, view === 'cj' ? `t:${a}` : a || '');
    } else if (view === 'notifications') {
      { const b = builder('notifications'); c = b ? (await b()).mount(screen) : await (await import('./ui/notifications')).showNotifications(screen); }
    } else if (view === 'drafts') {
      { const b = builder('drafts'); c = b ? (await b()).mount(screen) : await (await import('./ui/drafts')).showDrafts(screen); }
    } else if (builder('surahs')) {
      c = (await builder('surahs')!()).mount(screen, view === 'search' ? 'search' : undefined);
    } else {
      await import('./ui/screens.css').catch(() => {});
      c = await (await import('./ui/surahList')).showSurahList(screen, view === 'search'); // the app opens on the mushaf: loaded when wanted
    }
    dropSkel();
    unGhost();
    if (!screen.classList.contains('screen-mushaf')) document.getElementById('prepaint')?.remove();
    if (id === routeId) {
      cleanup = c;
      const nk = !a ? view : view === 'me' && (a === 'tasbih' || a.startsWith('du:')) ? 'me' : view === 'me' && !b ? `me:${a}` : view === 'hadith' ? 'hadith' : view === 'learn' && (a === 'hifz' || a === 'garden' || a === 'tree') ? 'learn:hifz' : view === 'learn' && a === 'pages' ? 'learn:pages' : view === 'learn' && a === 'c' && (c4 === 'topics' || d5 === 'guide') ? 'learn:course' : '';
      if (nk) nativeScreenFor(screen, nk, id);
    }
    else { c(); if (shownTab === tabKey) shownTab = ''; }
  } catch (e) {
    dropSkel();
    unGhost();
    document.getElementById('prepaint')?.remove();
    if (id !== routeId) return;
    console.error(e);
    screen.replaceChildren(h('div', { class: 'error' },
      h('h2', {}, t('common.wrong')),
      h('p', {}, e instanceof Error ? e.message : String(e)),
      h('div', { class: 'row center' },
        h('button', { class: 'primary', onclick: () => location.reload() }, t('common.reload')),
        h('a', { href: '#/', class: 'chip' }, t('common.backToSurahs')))));
  }
}

// Opening the app (no address of its own) goes straight to the mushaf: where the user left off,
// or Al-Fatiha the first time. The surah list stays one tap away ('‹' or ☰ → All surahs).
const launch = !location.hash || location.hash === '#' || location.hash === '#/';
applyTheme(); // the user's brand gradient, before the first screen
applyLite(); // old-phone mode: heavy decorations off (src/lite.ts)
try { // easy mode: bigger text and buttons (on the iPhone also when the phone's text is large and the user never chose: its web view ignores Dynamic Type)
  const em = localStorage.getItem('easyMode');
  document.documentElement.classList.toggle('easy', em === 'on' || (em == null && isIOS() && Number(localStorage.getItem('phoneTextScale')) >= 1.15));
} catch { /* storage blocked */ }
initErrors(); // crash reports, only when a Sentry DSN is set (src/errors.ts)
void import('./ui/shakeReport').then((m) => m.initShake()); // shake to report a problem (Android app)
try { if (localStorage.getItem('appCheck') === '1') void import('./appCheck').then((m) => m.installAppCheck()); } catch { /* none */ } // the full-app emulator check (scripts/screen-check.mjs)
window.addEventListener('prefs-synced', () => applyTheme()); // picked on another device
if (kidsOn()) { if (!location.hash.startsWith('#/kids')) history.replaceState(null, '', '#/kids'); }
else if (launch) history.replaceState(null, '', pathMode() ? '#/learn' : lastRead());
// In the app the system splash (the launcher icon) stays until the first screen is drawn, then leaves with a
// native animation (src/ui/opening.ts, AppActivity.java); the start-up extras below wait until it has gone.
let firstUp = () => {};
const firstScreen = new Promise<void>((r) => { firstUp = r; });
const opening = playOpening(firstScreen);

// Screens slide natively on the phone (src/native/shellMove.ts, going native phase 3), loaded after the first screen;
// until then, and on the website, a change of address simply routes.
let lastHash = location.hash;
window.addEventListener('hashchange', () => {
  const from = lastHash;
  lastHash = location.hash;
  const m = mover(), k = m?.moveKind(from, lastHash);
  if (m && k) void m.moveScreens(k, route); else void route();
});
// Everything below the first screen waits until that screen is up (and the phone has a quiet moment),
// so a first open downloads and runs only what page 1 needs. Each part is idempotent and listens for
// later changes itself, so starting it a moment later loses nothing.
let afterFirst: (() => void)[] | null = [];
const later = (f: () => void) => { if (afterFirst) afterFirst.push(f); else f(); };
const runLater = () => {
  const list = afterFirst;
  afterFirst = null;
  for (const f of list ?? []) try { f(); } catch (e) { console.error(e); }
};
// A brand-new install (owner 2026-12-02: "the first thing I saw was the mushaf, then after seconds the onboarding,
// laggy"): the first screen (Get started / I already have an account, firstScreen.ts) is the very first thing drawn, the
// native splash staying until it is; the reader is built behind it a moment later, while the person reads it (the time
// onboarding and the guide give the phone to download and settle). mushaf.ts finds it open and leaves it be.
const fresh = (() => {
  if (kidsOn()) return false;
  try {
    if (localStorage.getItem('onboarded') || localStorage.getItem('obProgress') || localStorage.getItem('fsSignIn')) return false;
    return !Object.keys(localStorage).some((k) => k.startsWith('sb-') && k.endsWith('-auth-token'));
  } catch { return false; }
})();
const boot = fresh
  ? initI18n().then(() => import('./ui/firstScreen')).then((m) => {
    m.openFirstScreen(() => { try { localStorage.setItem('tourSeen', '1'); } catch { /* ignore */ } });
    return new Promise<void>((r) => requestAnimationFrame(() => requestAnimationFrame(() => r())));
  }).then(() => { setTimeout(route, 1200); })
  : initI18n().then(route);
void boot.finally(() => {
  firstUp();
  void opening.then(() => {
    if ('requestIdleCallback' in window) requestIdleCallback(runLater, { timeout: 1500 });
    else setTimeout(runLater, 300);
  });
});
// Favourite reciters' downloads carry on where they stopped (Wi-Fi only), after the first screen.
later(() => setTimeout(() => void import('./data/reciterDownload').then((m) => m.keepFavourites()), 4000));
// The studio's starter footage (a Pixabay nature clip ready for the next new reel), once the app has settled.
later(() => setTimeout(() => void import('./data/starter').then((m) => m.warmStarter()).catch(() => {}), 20000));
// The daily streak (Me tab): opening the app lights today's flame (not in the Kids space).
const markOpen = () => { if (!kidsOn() && !document.hidden) recordOpen(); };
markOpen();
document.addEventListener('visibilitychange', markOpen);
// Goals and badges (Me tab): checked whenever the journey changes; a new badge is announced.
later(() => void import('./ui/rewards').then((m) => m.watchRewards()));
later(() => void import('./data/nightCalm').then((m) => m.watchCalm()));
later(() => void import('./ui/press').then((m) => m.initPress())); // a boing on what was tapped; the page stretches at its ends, the tab bar stays
later(() => {
  if (!isNative() && !(import.meta.env.DEV && (globalThis as { __shell?: unknown }).__shell)) return;
  void import('./native/shellMove').then((m) => { m.startShellMove(); setMover(m); }).catch(() => {});
});
later(initUsage); // anonymous usage counts, sent once a day per key (src/usage.ts)
later(() => { if (isNative()) void import('./data/reminderBank').then((m) => m.initReminderBank()); }); // reminder lines: shown / tapped, counted anonymously
// Me and Learn are ready before their first tap (front-end review G12): fetched and parsed in a quiet moment
// once the first screen is up, not on Data Saver.
later(() => setTimeout(() => {
  if ((navigator as { connection?: { saveData?: boolean } }).connection?.saveData) return;
  const go = () => {
    // One screen's code per quiet moment: starting the three at once listed ~200 files in one task (~100 ms on a
    // slow phone, a felt pause a few seconds after opening).
    void import('./ui/me').catch(() => {});
    whenQuiet(() => void import('./ui/learnPath').catch(() => {}), 300);
    whenQuiet(() => void import('./ui/ranks').catch(() => {}), 900); // Ranks too, a moment later
    prebuildTabs(); // then Me and Learn built ahead, hidden, so their first tap is instant too
  };
  whenQuiet(go, 0, 2500);
}, 1200));
watchVitals(); // real-use speed (this device only, Device check)
if (isNative()) void import('./native/nativeUi').then((m) => m.loadKept()); // pictures the phone kept from the last run
if (isNative()) void import('./appLinks'); // a shared link opened the app: go to its route
if (isNative()) void import('./backButton'); // Android back like Duolingo: sheet, then screen, then home tab, then out
// Notification taps: one handler, listening before anything else (a tap that started the app goes to the first one).
if (isNative()) void import('./ui/notifTap').then((m) => m.watchNotifTaps());
if (isNative()) later(() => void import('./ui/widgets').then((m) => m.initWidgets())); // streak, tasbih, prayer widgets
if (isNative()) later(() => void import('./ui/nudges').then((m) => m.initNudges())); // the evening flame reminder
later(() => void import('./ui/fajrChest').then((m) => m.initFajrChest())); // learn after Isha: a chest that opens at Fajr
// The first friend ever: 25 Light once. Listened for from the start (an invite link opened at launch makes one at once).
addEventListener('friend-made', (e) => void import('./ui/firstFriend').then((m) => m.onFriendMade(e as CustomEvent)));
setupOffline();
// The lighter apps: mushaf pages, translations and hadith lists download from the first screen (src/data/lateBoot.ts).
// The English strings outside the first page, in the first quiet moment (each screen's module also pulls them in).
later(() => void import('./i18n/late').catch(() => {}));
if (isNative() && import.meta.env.VITE_LATE_FILES === '1') later(() => void import('./data/lateBoot').then((m) => m.startLate()));
// Problem reports made offline go out now (src/ui/report.ts).
later(() => setTimeout(() => { try { if (localStorage.getItem('feedbackQueue')) void import('./ui/feedback').then((m) => m.flushFeedback()); } catch { /* ignore */ } }, 4000));
later(() => setTimeout(() => { try { if (localStorage.getItem('reportQueue')) void import('./ui/report').then((m) => m.flushReports()); } catch { /* ignore */ } }, 3000));
// Accounts are optional: restore a sign-in made on this device (or finish one coming back from
// Google), then keep bookmarks, settings and drafts in sync with the account.
void opening.then(startSync); // after the opening on a launch, so it never stutters
if (isNative()) later(() => void import('./ui/morning').then((m) => m.initDailyNative())); // widget + morning ayah (Android)
void opening.then(initAuth);
later(() => void import('./ui/circles').then((m) => m.resumePendingJoin())); // an invitation opened before signing in
later(() => void import('./ui/relight').then((m) => m.resumePendingRelight())); // a friend's relight opened before signing in
// A friend relit the flame: cover the missed days (when an ask was made in the last 3 days).
later(() => void import('./cloud/auth').then(({ onAccount }) => onAccount((a) => { if (a) void import('./together/relight').then((m) => m.takeRelights()); })));
document.addEventListener('visibilitychange', () => { if (!document.hidden && !afterFirst) void import('./together/relight').then((m) => m.takeRelights()); });
// The Ramadan season: its reminders, and the teaser for a new user once their account has synced (first day only).
setTimeout(() => void import('./ui/seasonCard').then((m) => m.initSeason()), 2500);
// Devoted, the paid plan (data/devotedBoot.ts): what the account has, its perks, the offer after good moments.
setTimeout(() => void import('./data/devotedBoot').then((m) => m.initDevoted()), 3000);
// Ranks: the day's checked totals go to the server when they change (signed in with Google only).
later(() => void import('./together/ranks').then((m) => m.watchRanks()));
// Monaya Class (together/cls.ts), behind its switch: marks waiting to go out, what a teacher or a student should be told.
later(() => { if (import.meta.env.VITE_CLASS === '1' || localStorage.getItem('flag:class') === 'on') void import('./native/screens/classDoor').then((m) => m.notes()); });
// The phone short of memory (Sentry AYAH-STUDIO-P: Android killed the page for memory while it was on screen): the
// still pictures of tabs left go first, then (critical, or far down the list in the background) the screens kept
// hidden, which are built again when their tab is tapped. Leaving the app (20) keeps them, so coming back stays instant.
later(() => void import('./native/nativeUi').then(({ onMemoryTrim }) => onMemoryTrim((level) => {
  if (level === 20) return;
  ghosts.clear();
  if (level === 15 || level >= 60) dropAlive();
  else if (level === 10) for (const [k, v] of alive) if (Date.now() - v.at > 10 * 60_000) dropAlive(k);
})));
later(() => void import('./cloud/auth').then(({ onAccount }) => { let who: string | undefined; onAccount((x) => { if (x?.id !== who) { ghosts.clear(); dropAlive(); } who = x?.id; }); }));
// Web: ask the browser to keep this site's storage (streak, Light, goals) instead of clearing it
// when space runs low or, on iPhone Safari, after 7 days away. Asked once the user has earned
// something, so Firefox's question never comes before there is anything to keep.
if (!isNative()) later(() => {
  const s = navigator.storage;
  if (!s?.persist || !s.persisted) return;
  void s.persisted().then((yes) => {
    if (yes) return;
    const ask = () => { window.removeEventListener('journey-changed', ask); void s.persist().catch(() => {}); };
    if (localStorage.getItem('journey')) ask();
    else window.addEventListener('journey-changed', ask);
  }, () => {});
});
// The ayah wall was removed (owner, 2026-10-11): drop a guest entry left waiting from before.
try { sessionStorage.removeItem('pendingWall'); } catch { /* ignore */ }
