// The kit's shared pieces over any screen (docs/native.md rule 7): a toast and a bottom sheet, drawn by the phone as
// surfaces of their own. Both are plain kit trees, so they need nothing new from the phone: a toast is a small pill
// that slides down from the top and passes touches through; a sheet is a dimmed backdrop (tap to close) plus a panel
// sliding up from the bottom, closed by Android's back too.
import { colN, row, safe, type N, type Surface } from './nativeUi';
import { ui, look, tx, Taps, markShown, type Look } from './screens/base';
import { dpr } from './stage';
import { cssBox } from './tokens';
import { dir } from '../i18n';
import '../i18n/late'; // the English strings outside the first page
import { errMsg } from '../i18n';
import { t } from '../i18n';

const show = (s: Surface) => ui().show({ ...s, dpr: dpr(), rtl: dir() === 'rtl' });

// ---------- toast ----------

let toastSeq = 0;
/** A short message at the top of the screen for 2.2 s (the app's `toast()` on the phone). */
export async function nativeToast(msg: string): Promise<void> {
  const me = ++toastSeq;
  const top = safe().t + 8;
  const body = colN({ al: 'c', p: [top, 16, 8, 16] },
    row({ fit: true, bg: '#f21f2a37', r: 16, p: [10, 16, 10, 16], sh: [6, 18, '#40000000'] },
      tx(errMsg(msg), 15, '#ffffffff', { wt: 800, ta: 'c' })));
  const H = 160;
  const res = await show({ sid: 'kit-toast', x: 0, y: -H, w: innerWidth, h: H, z: 60, body, bg: '#00000000' });
  if (me !== toastSeq) return;
  const h = Math.min(H, res?.h ?? H);
  await ui().move({ sid: 'kit-toast', y: -(H - h), ms: 260 }).catch(() => {});
  window.setTimeout(() => {
    if (me !== toastSeq) return;
    void ui().move({ sid: 'kit-toast', y: -H, op: 0, ms: 220 }).catch(() => {});
    window.setTimeout(() => { if (me === toastSeq) void ui().gone({ sid: 'kit-toast' }).catch(() => {}); }, 260);
  }, 2200);
}

// ---------- sheet ----------

export interface Sheet { update(): Promise<void>; close(): void }
/**
 * A bottom sheet: `build` writes its content (taps through `t.on(fn)`), painted again by `update()`. Closed by a tap on
 * the backdrop, Android's back / the browser's back, a new screen, or `close()`; `onClose` then runs once.
 */
// A sheet closed by a button steps back over its history entry. That back lands a moment later: a sheet opened in the
// meantime (⋯ → Play a juz) took it for Android's back and closed at once, leaving its dim behind (Marwan 2026-12-04).
let stepsBack = 0;
/** A sheet closed by a button whose step back is still to come: a page or sheet opened in that same tick takes its entry over
 *  (replaceState), or the step back closed the new page the moment it opened. */
let leaving = 0;
export const sheetLeaving = () => !!leaving && history.state?.kitSheet === leaving;
/** An address opened while a step back was still to land: on a slow phone that takes seconds, and the step then undid the
 *  page just opened (a sheet closed, then the page's own ‹ tapped: QA 2026-12-25, 12x). It is opened again. Opening one
 *  tells `popstate` too, which is not the step landing: the Navigation API tells them apart, on an older browser (before
 *  Chrome 102) the address does, as a step never changes it. */
let want: { hash: string; at: number } | null = null, pushing = false, stepHash = '';
const navApi = (globalThis as { navigation?: EventTarget }).navigation;
navApi?.addEventListener('navigate', (e) => {
  const n = e as Event & { hashChange?: boolean; navigationType?: string; destination?: { url: string } };
  pushing = stepsBack > 0 && !!n.hashChange && n.navigationType !== 'traverse';
  if (pushing && n.destination) want = { hash: new URL(n.destination.url).hash, at: performance.now() };
});
addEventListener('popstate', (e) => {
  if (stepsBack <= 0) return;
  if (!navApi && location.hash !== stepHash) { want = { hash: location.hash, at: performance.now() }; return; }
  if (pushing) { pushing = false; return; }
  stepsBack--;
  (e as { kitStep?: boolean }).kitStep = true;
  if (stepsBack) return;
  if (backs) window.setTimeout(nextBack, 0);
  const w = want, top = tops[tops.length - 1], st = history.state as Record<string, unknown> | null;
  want = null;
  // Landed on the entry of something already closed: its place is taken, so no back is spent on nothing later.
  const dead = (['kitSheet', 'kitPage'] as const).some((k) => st?.[k] && !tops.some((x) => x.key === k && x.n === st[k]));
  if (w && location.hash !== w.hash && performance.now() - w.at < 10_000) {
    if (dead) location.replace(w.hash); else location.hash = w.hash;
  } else if (top && top.hash === location.hash && st?.[top.key] !== top.n) {
    // a sheet opened meanwhile (⋯ → Play a juz) lost its entry to the step, and back then went past it
    history[dead ? 'replaceState' : 'pushState'](JSON.parse(top.entry), '');
  }
});
/** The kit's open sheets and pages, the top one last. Android's back closes the top one at once, as its own button would
 *  (backButton.ts), not only when a step back through the history has landed behind the pictures being made (2-7 s at 12x,
 *  QA 2026-12-25); only while its history entry is the current one, as anything opened over it has its own. `close` is null
 *  for a page that may ask to stay (unsaved work): it goes through the history. */
interface Top { key: 'kitSheet' | 'kitPage'; n: number; entry: string; hash: string; close: (() => void) | null }
const tops: Top[] = [];
export function closesOnBack(key: Top['key'], n: number, close: Top['close']): () => void {
  const it: Top = { key, n, entry: JSON.stringify(history.state), hash: location.hash, close };
  tops.push(it);
  return () => { const i = tops.indexOf(it); if (i >= 0) tops.splice(i, 1); };
}
let backTick = false, backs = 0, backLate = 0, backRun = () => {};
/** The next back that waited (below): once the step before it has landed, or 4 s after it was pressed. */
function nextBack() {
  clearTimeout(backLate);
  if (!backs || backTick || stepsBack > 0) return;
  backs--;
  backRun();
  if (backs) { backLate = window.setTimeout(() => { stepsBack = 0; nextBack(); }, 4000); window.setTimeout(nextBack, 0); }
}
/** `run` is the back button's own work: a press while the last one's step is still to land waits for it (two steps asked
 *  for at once can land as one, and the page under the sheet stayed). */
(globalThis as { __kitBack?: (run: () => void) => boolean }).__kitBack = (run) => {
  if (backTick || stepsBack > 0) {
    backs++;
    backRun = run;
    clearTimeout(backLate);
    backLate = window.setTimeout(() => { stepsBack = 0; nextBack(); }, 4000);
    return true;
  }
  const it = tops[tops.length - 1];
  if (!it?.close || it.entry !== JSON.stringify(history.state)) return false;
  backTick = true;
  it.close();
  window.setTimeout(() => { backTick = false; if (backs) nextBack(); }, 0); // after the close's own tick, which asks for the step
  return true;
};
/** `tall`: a long list (every surah): straight into the scrolling panel, laid out once instead of twice. */
/** `bare`: the content brings its own panel (its colour and corners: the season's teaser), only the safe area added. */
export function nativeSheet(build: (t: Taps, L: Look, close: () => void) => N | Promise<N>, onClose?: () => void, tall = false, bare = false, o: { frac?: number; light?: boolean } = {}): Sheet {
  const n = ++sheetSeq, scrimId = `kit-scrim-${n}`, panelId = `kit-sheet-${n}`;
  let taps = new Taps(), closed = false, shown = false, ph = 0;
  const H = innerHeight, maxH = Math.round(H * (o.frac ?? 0.88));
  const scrimTaps = new Taps();
  const shut = scrimTaps.on(() => close());
  const tapOff = ui().addListener('tap', (e) => {
    if (e.sid === scrimId) scrimTaps.fns.get(String(e.tap ?? e.a))?.();
    else if (e.sid === panelId) taps.fns.get(String(e.tap ?? e.a))?.();
  });
  sheetsOpen++;
  window.dispatchEvent(new CustomEvent('kit-sheets', { detail: sheetsOpen }));
  history[sheetLeaving() ? 'replaceState' : 'pushState']({ ...(history.state ?? {}), kitSheet: n }, '');
  const offBack = closesOnBack('kitSheet', n, () => close());
  const unshown: (() => void)[] = [];
  const onPop = (e: Event) => { if (!(e as { kitStep?: boolean }).kitStep) close(true); };
  addEventListener('popstate', onPop);
  addEventListener('hashchange', onPop);

  async function tree(): Promise<N> {
    const L = look();
    taps = new Taps();
    const content = await build(taps, L, () => close());
    unshown.push(markShown(content)); // its pictures before those drawn ahead, also right after the tap that opened it
    if (bare) return colN({ bg: content.bg, r: content.r, clip: true, p: [0, 0, safe().b, 0] }, { ...content, r: undefined });
    // As the web's `.sheet.bottom` (styles.css): its corners, 1 px line and padding; no grip, as on the web.
    const b = cssBox('dialog:sheet bottom'), p = b.p ?? [16, 18, 16, 18];
    return colN({ bg: b.bg ?? L.card, r: b.r ?? [18, 18, 0, 0], bd: b.bd ?? [1, L.line], p: [p[0], p[1], Math.max(p[2], safe().b), p[3]], gap: 12 }, content);
  }
  async function open() {
    const L = look();
    // backdrop: shown off screen, made clear, put in place, then faded in (a show is always opaque at once)
    await show({ sid: scrimId, x: innerWidth * 2, y: 0, w: innerWidth, h: H, z: 40, bg: '#00000000',
      body: colN({ h: H, bg: o.light ? '#26000000' : L.dark ? '#99000000' : '#66000000', tap: shut, label: t('common.close') }) });
    await ui().move({ sid: scrimId, op: 0, ms: 0 }).catch(() => {});
    await ui().move({ sid: scrimId, x: 0, ms: 0 }).catch(() => {});
    if (closed) return;
    void ui().move({ sid: scrimId, op: 1, ms: 120 }).catch(() => {});
    const body = await tree();
    if (closed) return; // closed while its content was made (a slow phone): the panel never comes
    let res = tall ? null : await show({ sid: panelId, x: 0, y: H, w: innerWidth, h: H, z: 41, bg: '#00000000', body });
    ph = tall ? maxH + 1 : res?.h ?? 0;
    if (ph > maxH) { // too tall: a scrolling panel of the most the screen allows
      res = await show({ sid: panelId, x: 0, y: H, w: innerWidth, h: maxH, z: 41, scroll: true, doc: false, bg: look().card, body });
      ph = maxH;
    }
    shown = true;
    if (closed) return void ui().gone({ sid: panelId }).catch(() => {});
    // The web's sheet-up: from 24 px lower at .4 opacity to its place, .32 s on the CSS ease (reduced motion: at once).
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) { await ui().move({ sid: panelId, y: H - ph, ms: 0 }).catch(() => {}); return; }
    await ui().move({ sid: panelId, y: H - ph + 24, op: 0.4, ms: 0 }).catch(() => {});
    await ui().move({ sid: panelId, y: H - ph, op: 1, ms: 320, ease: 'css' }).catch(() => {});
  }
  async function update() {
    if (!shown || closed) return;
    const body = await tree();
    const res = await ui().update({ sid: panelId, x: 0, y: H - ph, w: innerWidth, h: ph > 0 && ph >= maxH ? maxH : H, body, bg: '#00000000' });
    const nh = Math.min(maxH, res?.h ?? ph);
    if (Math.abs(nh - ph) > 1 && ph < maxH) { ph = nh; await ui().move({ sid: panelId, y: H - ph, ms: 200 }).catch(() => {}); }
  }
  function close(fromHistory = false) {
    if (closed) return;
    closed = true;
    offBack();
    for (const off of unshown) off(); // the page under it first again
    sheetsOpen = Math.max(0, sheetsOpen - 1);
    window.dispatchEvent(new CustomEvent('kit-sheets', { detail: sheetsOpen }));
    removeEventListener('popstate', onPop);
    removeEventListener('hashchange', onPop);
    // A button that closes the sheet and opens a screen (`close(); location.hash = …`) pushed that screen over the
    // sheet's entry in the same tick; stepping back then landed on the old screen again (season's "See what's coming",
    // Marwan 2026-12-05). So the step back waits a tick and is left out when a screen was opened meanwhile.
    if (!fromHistory && history.state?.kitSheet === n) {
      const at = location.hash;
      leaving = n;
      window.setTimeout(() => { if (leaving === n) leaving = 0; if (location.hash === at && history.state?.kitSheet === n) stepBack(); }, 0);
    }
    void tapOff.then((h) => h.remove()).catch(() => {});
    void ui().move({ sid: panelId, y: H - ph + 24, op: 0, ms: 160, ease: 'css' }).catch(() => {});
    void ui().move({ sid: scrimId, op: 0, ms: 160 }).catch(() => {});
    // Gone after the fade, and again once the show itself has landed: a close before that (a tab tapped at once) left the
    // dim behind for good. Never only then: an opening that stalled (a busy slow phone) left the faded sheet on screen,
    // clear, taking every tap (QA run 142: no tab answered).
    const goneBoth = () => { void ui().gone({ sid: panelId }).catch(() => {}); void ui().gone({ sid: scrimId }).catch(() => {}); };
    window.setTimeout(goneBoth, 200);
    void opening.then(() => window.setTimeout(goneBoth, 180), () => goneBoth());
    onClose?.();
  }
  const opening: Promise<void> = open();
  void opening.catch((e) => { console.warn('Sheet not shown', e); close(); });
  return { update, close };
}
let sheetSeq = 0;
/** How many kit sheets are open: the characters stand on the Stage, above every screen, so a screen's own step off
 *  while a sheet covers it (`kit-sheets` event) and come back when the last one closes. */
export let sheetsOpen = 0;

/** Every `toast()` of the app is the phone's note pop-up (notePopup.ts; the page's own when the kit refuses, e.g. with a
 *  screen reader), made ready at the start so the first note shows at once. */
export function installToast() {
  void import('../ui/dom').then(({ setToastHook, toast }) => setToastHook((m, o) => {
    void import('./notePopup').then((n) => n.notePopup(m, o)).catch(() => toast(m, true));
    return true;
  }));
  const ready = () => void import('./notePopup').then((n) => n.prepareNote()).catch(() => {});
  if ('requestIdleCallback' in window) requestIdleCallback(ready, { timeout: 4000 }); else setTimeout(ready, 1500);
}
/** A layer over the screens that is not a sheet (the note pop-up) also sends the characters off while it shows, and steps
 *  back over its own history entry the way a sheet does (marked, so an open sheet under it stays). */
export function coverOn(on: boolean) {
  sheetsOpen = Math.max(0, sheetsOpen + (on ? 1 : -1));
  window.dispatchEvent(new CustomEvent('kit-sheets', { detail: sheetsOpen }));
}
export function stepBack() { stepsBack++; stepHash = location.hash; history.back(); }
