// Bottom tab bar: Read · Goals · Learn · Ranks · Me (Learn in the middle since 2026-12-02; it was Create) (owner request 2026-11-09; Goals took Learn's place 2026-11-30). Create is the raised
// round button in the middle: the studio is the heart of the app.
// On the mushaf the bar stays hidden until the page is tapped (the page stays clean); on the
// surah list, drafts, Learn and Me it is always shown. Listening lives in Read (owner decision
// 2026-11-02): ▶ in the mushaf's top bar or on a selected ayah; while listening elsewhere, Read goes
// back to the page being recited. Learn is the juz gardens (#/learn). Me is its own screen (#/me).
// A tab tapped on another screen can ask the mushaf to act once it opens (sessionStorage `tabIntent`).
import { todaysAyah } from '../data/daily';
import { t } from '../i18n';
import { h, haptic, toast } from './dom';
import { tabSvg, TAB_COLOR, type TabId } from './tabArt';
import { lastRead } from './prefs';
import { followAlong, playerActive } from './playerHub';
import { onAccount } from '../cloud/auth';

// The Me tab's dot: the claims code (with the goals) loads a moment after the first screen, then marks it.
let pending: (() => unknown[]) | null = null;
let asked = false;
const rewardWaiting = () => {
  if (!pending) {
    if (asked) return false;
    asked = true;
    const idle = (window as unknown as { requestIdleCallback?: (f: () => void, o?: object) => number }).requestIdleCallback;
    const later = (f: () => void) => (idle ? idle(f, { timeout: 2500 }) : setTimeout(f, 1200));
    later(() => void import('../data/claims').then((m) => {
      pending = m.pendingRewards;
      const on = rewardWaiting();
      document.querySelectorAll('.tab-btn.goals').forEach((b) => b.classList.toggle('has-dot', on));
    }).catch(() => { asked = false; }));
    return false;
  }
  try { return pending().length > 0; } catch { return false; }
};

export type Tab = 'read' | 'goals' | 'learn' | 'create' | 'ranks' | 'me';
export type Intent = 'listen' | 'pick' | 'bookmarks' | 'reflections' | 'ramadan' | 'tour' | `page:${number}` | `play:${number}:${number}`;
export interface TabHandlers { read?: () => void }

/** Opens the reader. From a button on another screen (a goal's Read, a quest's Go…) Android's back returns to that
 *  screen (`readFrom`, src/backButton.ts); from the Read tab it does not (tab switches never count). */
export const goMushaf = (intent?: Intent, fromTab = false) => {
  if (intent === 'pick' && document.body.classList.contains('mushaf-mode')) {
    // Already on the page: just put the bars away and say how to select.
    document.querySelector('.mushaf-bar')?.classList.remove('show');
    document.body.classList.remove('tabs-up');
    pickHint();
    return;
  }
  try {
    if (intent) sessionStorage.setItem('tabIntent', intent);
    const at = location.hash;
    if (fromTab || !at || at === '#' || /^#\/s\//.test(at)) sessionStorage.removeItem('readFrom');
    else sessionStorage.setItem('readFrom', at);
  } catch { /* ignore */ }
  const to = lastRead();
  if (location.hash === to) window.dispatchEvent(new HashChangeEvent('hashchange'));
  else location.hash = to;
};

/** What a tab tapped on another screen asked the mushaf to do once it opens (read once). */
export function takeTabIntent(): Intent | null {
  try {
    const v = sessionStorage.getItem('tabIntent');
    sessionStorage.removeItem('tabIntent');
    return v && /^(listen|pick|bookmarks|reflections|ramadan|tour|page:\d+|play:\d+:\d+)$/.test(v) ? (v as Intent) : null;
  } catch { return null; }
}

// The tab just tapped hops when its screen opens (each screen draws its own bar, so it is handed over).
let hopTo: Tab | 0 = 0;
const hopNext = (id: Tab) => { hopTo = id; };
const hopped = (id: Tab) => hopTo === id && !(hopTo = 0);
/** A kept tab shown again (main.ts): its bar is the one drawn before, so the tapped tab hops here. */
export function hopKept(screen: HTMLElement) {
  const b = screen.querySelector<HTMLElement>('.tabbar .tab-btn.on');
  const id = (['read', 'goals', 'learn', 'ranks', 'me'] as string[]).find((x) => b?.classList.contains(x)) as Tab | undefined;
  if (!b || !id || !hopped(id)) return;
  b.classList.remove('hop');
  void b.offsetWidth;
  b.classList.add('hop');
}

// The Me tab is your own avatar in its frame (owner request 2026-11-23): the picture kept on this device draws at once,
// src/ui/meTabAv.ts (lazy) makes it again when your look or the account changes.
const meAv = () => {
  try {
    const v = JSON.parse(localStorage.getItem('meTabAv') ?? 'null');
    if (v?.src) return h('span', { class: 'tab-av', 'aria-hidden': 'true' }, h('img', { src: v.src, alt: '', draggable: 'false' }));
  } catch { /* ignore */ }
  return null;
};
let meWatch = false;
const repaintMe = () => void import('./meTabAv').then((m) => m.paintMeTabs()).catch(() => {});
function watchMeTab() {
  if (meWatch) return;
  meWatch = true;
  for (const ev of ['rank-cache', 'my-look']) window.addEventListener(ev, () => setTimeout(repaintMe, 50));
  let first = true;
  onAccount(() => { if (first) first = false; else setTimeout(repaintMe, 50); });
  const idle = (window as unknown as { requestIdleCallback?: (f: () => void, o?: object) => number }).requestIdleCallback;
  if (idle) idle(repaintMe, { timeout: 4000 }); else setTimeout(repaintMe, 2500);
}

// Journey mode switched: every bar drawn (kept tab screens too) is drawn again with the new first tab.
window.addEventListener('path-mode', () => {
  for (const nav of document.querySelectorAll<HTMLElement>('nav.tabbar')) {
    const on = nav.querySelector('.tab-btn.on');
    const id = (['read', 'goals', 'learn', 'ranks', 'me'] as Tab[]).find((x) => on?.classList.contains(x)) ?? 'me';
    nav.replaceWith(tabBar(id, {}, nav.classList.contains('auto')));
  }
});

// Duolingo-style pictures (owner 2026-12-02): drawn once per tab, cloned for each bar.
const arts = new Map<TabId, Element>();
const art = (id: TabId) => {
  let a = arts.get(id);
  if (!a) { const t = document.createElement('template'); t.innerHTML = tabSvg(id); a = t.content.firstElementChild!; arts.set(id, a); }
  return a.cloneNode(true) as Element;
};

export function tabBar(active: Tab, on: TabHandlers = {}, auto = false): HTMLElement {
  watchMeTab();
  // Learn is its own tab again, in the middle (owner request 2026-12-02); Create is reached from the mushaf's top bar.
  if (active === 'create') active = 'read';
  const btn = (id: Tab, ic: string, label: string, act: () => void) =>
    h('button', {
      class: `tab-btn ${id}${id === active ? ' on' : ''}${id === active && hopped(id) ? ' hop' : ''}${id === 'goals' && rewardWaiting() ? ' has-dot' : ''}`, 'aria-current': id === active ? 'page' : false,
      onclick: () => { haptic(); if (id !== active) hopNext(id); act(); },
      'aria-label': label, title: label, style: `--pc:${TAB_COLOR[id as TabId]}`,
    }, h('i', { class: 'tab-box', 'aria-hidden': 'true' }, (id === 'me' && meAv()) || art(id as TabId)));
  return h('nav', { class: `tabbar${auto ? ' auto' : ''}`, 'aria-label': t('tab.nav') },
    // Listening from another screen: Read goes back to the page being recited.
    btn('read', 'book', t('tab.read'), on.read ?? (() => (playerActive() ? followAlong() : goMushaf(undefined, true)))),
    btn('goals', 'target', t('tab.goals'), () => { if (location.hash !== '#/goals') location.hash = '#/goals'; }),
    // Learn sits in the middle (owner request 2026-12-02: the courses; Create moved to the mushaf's top bar).
    btn('learn', 'sprout', t('tab.learn'), () => { if (location.hash !== '#/learn') location.hash = '#/learn'; }),
    btn('ranks', 'trophy', t('tab.ranks'), () => { if (location.hash !== '#/ranks') location.hash = '#/ranks'; }),
    btn('me', 'me', t('tab.me'), () => { if (location.hash !== '#/me') location.hash = '#/me'; }));
}

/** Create opens the full studio at once (owner request 2026-11-19, no quick-reel step): today's ayah with
 *  its recitation and a nature video from Pixabay already in place (src/data/starter.ts). Other ayat,
 *  drafts and the mushaf selection are one tap away inside the studio's top bar. */
export async function openCreate() {
  const daily = await todaysAyah().catch(() => null);
  const [s, a, b] = daily ? [daily.s, daily.from, daily.to] : [1, 1, 7];
  try { sessionStorage.setItem('reelFresh', '1'); } catch { /* private window */ }
  location.hash = `#/reel/${s}/${a}-${b}`;
}


/** After "Pick ayat": say how to select, near where the user will do it. */
export const pickHint = () => toast(t('create.pickHint'));
