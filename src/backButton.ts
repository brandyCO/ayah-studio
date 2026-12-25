// Android's back button like Duolingo (Marwan 2026-12-07: "it goes back to pages he opened before … what if the user
// wants to get out"): an open sheet, pop-up or page over the screen closes first (each has its own history entry with
// a key in history.state); a screen opened from a tab goes back to where it was opened from, or to its tab; any other
// main tab goes to the home tab; the home tab puts the app in the background. Tab switches never count, so back never
// walks through the tabs visited before. Runs when imported (main.ts, apps only).
import { isNative } from './native';
import { kidsOn } from './data/kids';
import { lastRead, pathMode } from './ui/prefs';
import { t } from './i18n';
import './i18n/late'; // the English strings outside the first page

const READ = /^#\/s\/\d{1,3}(\/\d{1,3})?$/;
const ROOTS = ['#/goals', '#/learn', '#/ranks', '#/me'];

/** An entry pushed by a sheet, pop-up or page (kit sheets, overlays, shop, profile, builder…). */
const modal = (st: unknown) => !!st && typeof st === 'object' && Object.keys(st as object).length > 0;

const home = () => (kidsOn() ? '#/kids' : pathMode() ? '#/learn' : lastRead());
const isHome = (h: string) => (kidsOn() ? h === '#/kids' : pathMode() ? h === '#/learn' : h === '' || h === '#' || READ.test(h));

/** Back from a screen landed on an entry a sheet left behind (it closed when the address changed): step over it, so
 *  the next press does something the user can see. */
function overStale() {
  let n = 0;
  const land = () => {
    if (!modal(history.state) || ++n > 6) { off(); return; }
    history.back();
  };
  const off = () => { removeEventListener('popstate', land); clearTimeout(t); };
  const t = window.setTimeout(off, 700);
  addEventListener('popstate', land);
}

/** Reward moments the phone is playing (chests, streak, level up, gifts: src/native/moment.ts), which push no history
 *  entry: back waits until they are over instead of leaving the screen under them. */
let moments = 0, lastBack = 0;
addEventListener('kit-moment', (e) => { moments = Number((e as CustomEvent).detail) || 0; });

/** Where each screen opened inside the app came from (a tab, the reader or another such screen), so back returns there
 *  whatever the history holds (QA 8 Dec: back from a hadith opened on Goals landed on Read; in Arabic the app left). */
const FROM = 'backFrom';
const fromMap = (): Record<string, string> => { try { return JSON.parse(sessionStorage.getItem(FROM) ?? '{}') ?? {}; } catch { return {}; } };
const top = (h: string) => ROOTS.includes(h) || READ.test(h) || h === '' || h === '#' || h === '#/kids';
addEventListener('hashchange', (e) => {
  const to = location.hash;
  if (top(to)) return;
  let at = '';
  try { at = new URL(e.oldURL).hash; } catch { return; }
  if (!at || at === to) return;
  const m = fromMap();
  // Going back up to a screen this one came from keeps that screen's own way back (no loop between two pages).
  for (let h: string | undefined = at, i = 0; h && i < 8; h = m[h], i++) if (h === to) return;
  m[to] = at;
  const keys = Object.keys(m);
  if (keys.length > 40) delete m[keys[0]];
  try { sessionStorage.setItem(FROM, JSON.stringify(m)); } catch { /* ignore */ }
});
/** The screen back leads to from `h` (a screen opened inside the app), if it is known. */
export function backTarget(h = location.hash): string | null {
  return top(h) ? null : fromMap()[h] ?? null;
}

/** The screen a button opened the reader from (src/ui/tabs.ts goMushaf), kept while the reader stays open. */
const readFrom = () => { try { return sessionStorage.getItem('readFrom'); } catch { return null; } };
addEventListener('hashchange', () => { if (!READ.test(location.hash)) try { sessionStorage.removeItem('readFrom'); } catch { /* ignore */ } });

async function init() {
  if (!isNative()) return;
  const { App } = await import('@capacitor/app');
  const back = (canGoBack: boolean) => {
    if (moments > 0) return;
    const h = location.hash;
    if (modal(history.state)) {
      // a kit sheet or page on top closes in this very task (native/kit.ts), the rest when the step back has landed
      if (!(globalThis as { __kitBack?: (run: () => void) => boolean }).__kitBack?.(() => back(canGoBack))) history.back();
      return;
    }
    // A reader opened by a button on another screen goes back there, whatever the history holds (QA 8 Dec: Goals' Read a
    // page, then back, left the app).
    const rf = READ.test(h) ? readFrom() : null;
    if (rf) { if (canGoBack) { overStale(); history.back(); } else location.replace(rf); return; }
    // Like TikTok (Marwan 8 Dec): one back never leaves the app. On the home tab the first back says "press back again",
    // and only a second back right after it (or right after a back that brought you home) puts the app away.
    if (isHome(h)) {
      if (Date.now() - lastBack < 2500) { lastBack = 0; void App.minimizeApp(); return; }
      lastBack = Date.now();
      void import('./ui/dom').then((m) => m.toast(t('common.backExit'), { brief: true })).catch(() => {});
      return;
    }
    lastBack = Date.now();
    const to = backTarget(h);
    if (to) { overStale(); location.replace(to); return; }
    const root = ROOTS.includes(h) || h === '#/kids' || READ.test(h) ? null : ROOTS.find((r) => h.startsWith(`${r}/`));
    if (root === null) { location.replace(home()); return; }
    if (canGoBack) { overStale(); history.back(); return; }
    location.replace(root ?? home());
  };
  void App.addListener('backButton', ({ canGoBack }) => back(canGoBack));
}
void init();
