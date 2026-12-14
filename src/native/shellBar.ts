// The native tab bar (going native, owner 2026-12-02: "everything else transition it"; phase 3, the app's frame).
// The phone draws the bottom bar itself (Android ShellBar.java, iPhone ShellBar in StagePlugin.swift): it stays put
// while screens change under it, presses and hops on the phone's own animation clock, and slides with the mushaf's
// bars. The page keeps the bar it always drew (tabs.ts), see-through but in place, so every word, language, dot,
// handler, screen reader label and the guide's measurements stay the page's own; its pictures (domPicture.ts) are
// what the phone shows, and a tap on the phone's bar clicks the page's button. Whenever anything lies over the bar
// (a sheet, a dialog, the guide, the player) or the phone cannot draw it, the page's own bar shows again.
import { ask, call, dpr, listen, stageOn } from './stage';
import { safe } from './nativeUi';
import { look as theme, css } from './screens/base';
import { BAR, TAB_COLOR, tabSvg, type TabId } from '../ui/tabArt';
import { modalDialog } from '../modal';

const TOP = 40; // CSS px above the bar for what reaches out of it (Create's raised disc and its glow)
const HIDE = 'nb-hide';

interface Btn { x: number; y: number; w: number; h: number; hy: number; label: string }
let sig = '', shownSig = '', busy = false, live = false, failed = 0, lastActive = -1, freeSince = 0, goneSince = 0, leftAt = -1e9;
// Pictures already made, by look (a theme or language switched back, a dot coming and going): the last few kept.
const made = new Map<string, Awaited<ReturnType<typeof paint>>>();
let cur: HTMLElement | null = null;

/** The bar on the screen being shown (not a kept or warmed tab screen), when it is laid out. */
function visibleBar(): HTMLElement | null {
  let ghost: HTMLElement | null = null;
  for (const n of document.querySelectorAll<HTMLElement>('nav.tabbar')) {
    // A screen kept, warmed or still being built (hidden) is not the one in use; the last screen shown as a ghost while
    // the next one builds is, until that one is there.
    if (n.closest('.screen-kept, .screen-warm, .screen-building')) continue;
    if (!n.getClientRects().length) continue;
    const cs = getComputedStyle(n);
    if (cs.display === 'none' || cs.visibility === 'hidden') continue;
    if (n.closest('.screen-ghost')) { ghost ??= n; continue; }
    return n;
  }
  return ghost;
}

/** Whether the mushaf's bar is put away (tabs.ts / styles.css `.tabbar.auto`). */
function hiddenNow(n: HTMLElement) {
  const b = document.body.classList;
  return n.classList.contains('auto') && (b.contains('has-selbar') || !(b.contains('tabs-up') || b.contains('tabs-up-guide')));
}

/** Nothing lies over the bar's buttons (hit testing ignores the page bar's opacity). */
function clear(n: HTMLElement) {
  // A modal dialog (the onboarding, the hifz goal, any sheet) lies over everything, its footer button included,
  // even while the hit test below would still find the bar (Marwan 2026-12-02: Continue hidden under the bar). Looked
  // at first: a bar put away under it would otherwise stay the phone's, and could come up over the dialog.
  if (modalDialog() || document.documentElement.classList.contains('kit-full')) return false;
  if (hiddenNow(n)) return true;
  // A ghost takes no hits (pointer-events: none): what lies over it is looked for once the screen itself is there.
  if (n.closest('.screen-ghost')) return true;
  // Tested where the bar is now; a point still below the screen (the bar sliding in) is nothing to cover.
  for (const b of n.querySelectorAll<HTMLElement>('.tab-btn')) {
    const r = b.getBoundingClientRect(), y = r.top + r.height * 0.7;
    if (y >= innerHeight - 1) continue;
    const at = document.elementFromPoint(r.left + r.width / 2, y);
    if (!at || !n.contains(at)) { if (import.meta.env.DEV) (globalThis as { __nbCover?: string }).__nbCover = at ? `${at.tagName}.${at.className}` : 'none'; return false; }
  }
  return true;
}

const buttons = (n: HTMLElement) => [...n.querySelectorAll<HTMLElement>('.tab-btn')];
const IDS: TabId[] = ['read', 'goals', 'learn', 'ranks', 'me'];
const meSrc = () => { try { return (JSON.parse(localStorage.getItem('meTabAv') ?? 'null') as { src?: string } | null)?.src ?? ''; } catch { return ''; } };
const dotOn = (n: HTMLElement) => !!n.querySelector('.tab-btn.goals.has-dot');
/** What the bar's pictures depend on: theme, light / dark, size, the Goals dot, the Me avatar. */
// Kept between looks and made again only after something that can change it (a mutation the observer passes on, a
// resize, the colour scheme, an address change): the 2 s ticks only re-test what covers the bar (QA run 146 profile:
// matchMedia + parsing the Me picture out of localStorage on every look, 30-60 ms a second at 6x).
let lookC = '', lookStale = true;
const dark = matchMedia('(prefers-color-scheme: dark)');
const look = (n: HTMLElement) => {
  if (lookStale || !lookC) {
    const d = document.documentElement;
    lookC = [d.lang, d.dir, d.dataset.theme, d.classList.contains('easy'), dark.matches, innerWidth, dpr(), safe().b, meSrc().length].join('|');
    lookStale = false;
  }
  return `${lookC}|${dotOn(n)}`;
};

const pic = (src: string) => new Promise<HTMLImageElement | null>((r) => { const i = new Image(); i.onload = () => r(i); i.onerror = () => r(null); i.src = src; });
const tabPic = (id: TabId) => pic(`data:image/svg+xml;charset=utf-8,${encodeURIComponent(tabSvg(id, 96))}`);

/** The bar drawn here from its data (owner 2026-12-02, Duolingo-style icons; never a picture of the page): the bar
 *  itself, and the five drawings all off and all in their outlined box, on a clear background with room above. The
 *  phone cuts each button out of them and presses / hops them on its own clock. */
async function paint(n: HTMLElement) {
  const s = dpr(), W = innerWidth, H = BAR.row + 2 + safe().b, L = theme();
  const easy = document.documentElement.classList.contains('easy');
  const bw = Math.min(BAR.max, (W - 2 * BAR.pad) / IDS.length), x0 = (W - bw * IDS.length) / 2;
  const items: Btn[] = IDS.map((id, i) => ({ x: x0 + i * bw, y: -TOP, w: bw, h: BAR.row + 2 + TOP, hy: TOP, label: id }));
  const [arts, av] = await Promise.all([Promise.all(IDS.map(tabPic)), meSrc() ? pic(meSrc()) : Promise.resolve(null)]);
  // CPU canvases: drawn once and read back, so never waiting on a busy GPU to make one (QA gate run 238, light start).
  const canvas = (w: number, h: number) => { const c = document.createElement('canvas'); c.width = Math.round(w * s); c.height = Math.round(h * s); const g = c.getContext('2d', { willReadFrequently: true })!; g.scale(s, s); return [c, g] as const; };
  const icon = easy ? BAR.icon + 4 : BAR.icon;
  const buttons = (on: boolean) => {
    const [c, g] = canvas(W, H + TOP);
    IDS.forEach((id, i) => {
      const cx = x0 + i * bw + bw / 2, cy = TOP + 2 + BAR.row / 2;
      if (on) {
        const col = css(`#ff${TAB_COLOR[id].slice(1)}`), w = BAR.boxW, h = BAR.boxH, l = cx - w / 2, t = cy - h / 2;
        g.beginPath(); g.roundRect(l + BAR.line / 2, t + BAR.line / 2, w - BAR.line, h - BAR.line, BAR.boxR);
        g.fillStyle = css(`#21${TAB_COLOR[id].slice(1)}`); g.fill();
        g.lineWidth = BAR.line; g.strokeStyle = col; g.stroke();
      }
      if (id === 'me' && av) {
        const r = icon / 2 + 3;
        g.save(); g.beginPath(); g.arc(cx, cy, r, 0, Math.PI * 2); g.clip();
        g.drawImage(av, cx - r, cy - r, r * 2, r * 2); g.restore();
      } else if (arts[i]) g.drawImage(arts[i]!, cx - icon / 2, cy - icon / 2, icon, icon);
      if (id === 'goals' && dotOn(n)) { g.beginPath(); g.arc(cx + 15, cy - 14, 4.5, 0, Math.PI * 2); g.fillStyle = '#ff4b4b'; g.fill(); g.lineWidth = 2; g.strokeStyle = css(L.card); g.stroke(); }
    });
    return c.toDataURL('image/png').split(',')[1];
  };
  const [bc, bg] = canvas(W, H);
  bg.fillStyle = css(L.card); bg.fillRect(0, 0, W, H);
  bg.fillStyle = css(L.line); bg.fillRect(0, 0, W, 2);
  return { items, bg: bc.toDataURL('image/png').split(',')[1], off: buttons(false), on: buttons(true), top: TOP, w: W, h: H };
}
/** Where the phone's bar band starts: the page's height now, never the one its pictures were made at (kept by look,
 *  which leaves the height out: QA gate runs 232-245, light start, the bar placed for a page height of the held start). */
const bandY = (h: number) => innerHeight - h;

function show(on: boolean) {
  document.documentElement.classList.toggle('nbar', on);
  if (!on) { cur?.classList.remove(HIDE); cur = null; }
}

async function sync() {
  if (busy) return;
  const n = visibleBar();
  // Leaving the path for a lesson the phone is about to draw (base.ts holdLeave): the bar stays until the lesson rises over
  // it (QA run 150: the bars went first and the path jumped into their place).
  if (!n && live && document.documentElement.classList.contains('kit-leaving')) { leftAt = performance.now(); return; }
  // No bar at all for a moment while a route builds its screen (the course picker, Topics: Marwan 2026-12-05, "the
  // nav disappears and then reappears"): the next screen's bar is usually a few ticks away, so the phone's stays up
  // ~0.2 s first. A dialog or the mushaf putting its bar away still takes it down at once, and so does a lesson rising
  // over the path that held it (it goes with the rise).
  if (!n && live && !modalDialog() && performance.now() - leftAt > 1500) {
    const now = performance.now();
    if (!goneSince) { goneSince = now; setTimeout(queue, 220); return; }
    if (now - goneSince < 200) return;
  }
  goneSince = 0;
  if (!n || !clear(n)) {
    freeSince = 0;
    if (live) { live = false; call('barOff', {}); }
    show(false);
    return;
  }
  // Back on only once the bar has stayed clear a moment: between two layers (the first screen and the onboarding, one
  // sheet and the next) it would come up and go again (Marwan 2026-12-02). The page's own bar shows meanwhile.
  if (!live) {
    const now = performance.now();
    if (!freeSince) { freeSince = now; setTimeout(queue, 360); return; }
    if (now - freeSince < 340) return;
  }
  const s = look(n), key = `${s}|${innerHeight}`;
  if (import.meta.env.DEV) (globalThis as { __nbSig?: string[] }).__nbSig = [...((globalThis as { __nbSig?: string[] }).__nbSig ?? []), key].slice(-6);
  if (key !== sig) {
    busy = true;
    try {
      let p = made.get(s);
      if (!p) {
        const t0 = performance.now();
        p = await paint(n);
        if (import.meta.env.DEV) (globalThis as { __nbPaint?: number[] }).__nbPaint = [t0, performance.now()];
        if (visibleBar() !== n) return; // the screen changed while painting: look again
        made.set(s, p);
        if (made.size > 4) made.delete(made.keys().next().value!);
      }
      await ask('bar', { ...p, y: bandY(p.h), dpr: dpr(), rtl: document.documentElement.dir === 'rtl', reduce: matchMedia('(prefers-reduced-motion: reduce)').matches });
      sig = key; shownSig = '';
    } catch { failed++; sig = ''; if (failed > 2) stop(); return; }
    finally { busy = false; queue(); }
  }
  const on = buttons(n).findIndex((b) => b.classList.contains('on'));
  const st = `${on}|${hiddenNow(n)}`;
  if (st !== shownSig || !live) {
    const hop = live && lastActive >= 0 && lastActive !== on;
    lastActive = on;
    call('barState', { active: on, hidden: hiddenNow(n), hop });
    shownSig = st;
  }
  live = true;
  if (cur !== n) { cur?.classList.remove(HIDE); cur = n; }
  n.classList.add(HIDE);
  show(true);
  checkSoon(700);
}

// The page hides its own bar while the phone's is up, so a phone bar that is not drawing leaves no bar at all (QA run
// 140: after a cold Goals open the bar went and never came back, with no call from here). Shortly after each state and
// every few seconds the phone is asked whether it draws; when it does not, the pictures and the state go again, and
// what it says is logged ('[nbar]') for the QA rig.
let checkT = 0, checkOn = true, healedAt = 0;
function checkSoon(ms: number) {
  if (!checkOn || !mo) return;
  clearTimeout(checkT);
  checkT = window.setTimeout(() => void check(), ms);
}
async function check() {
  if (!live || busy || document.hidden) return checkSoon(3000);
  const r = await ask('barCheck', {} as Record<string, never>).catch(() => null) as Awaited<ReturnType<import('./stage').StagePlugin['barCheck']>> | null;
  if (!r) { checkOn = false; return; } // a phone without the check (the iPhone app): nothing to look at
  if (!live) return checkSoon(3000);
  // put away on purpose (the mushaf's bar down) is fine; anything else the page did not ask for is not
  let ok = r.attached && r.drawn !== false && (r.away === undefined || !cur || r.away === hiddenNow(cur));
  // Its band where the page's bar is, and slid up when it is not put away (QA gate runs 232-245: shown and uncovered by
  // the phone's own account, yet nothing drawn and taps through to the screen under it).
  const H = BAR.row + 2 + safe().b;
  if (r.top !== undefined && Math.abs(r.top - Math.round(bandY(H) * dpr())) > 2 * dpr()) ok = false;
  if (r.slide !== undefined && !r.away && r.slide > 0.5) ok = false;
  if (!ok || r.over.length) console.warn(`[nbar] ${JSON.stringify(r)}`);
  if (!ok && performance.now() - healedAt > 8000) {
    healedAt = performance.now();
    sig = ''; shownSig = ''; live = false; // the pictures, then the state, sent again
    queue();
  }
  checkSoon(3000);
}

let queued = false, mo: MutationObserver | null = null, tick = 0, active = 0, ticks = 0;
/** Something happened (a touch, a key, a change on the page): look twice a second for a while, else every 2 s. */
const stir = () => { active = performance.now(); };
const stale = () => { lookStale = true; stir(); queue(); };
// Looked at just after a frame is drawn (its layout is then clean, so the reads cost nothing), never inside one:
// during a screen change, reading the layout in the frame forced it again on every change of class (~260 ms over a
// slide into Goals at 6× CPU).
function queue() { if (queued) return; queued = true; requestAnimationFrame(() => setTimeout(() => { queued = false; void sync(); }, 0)); }
function stop() {
  mo?.disconnect(); mo = null; clearInterval(tick); clearTimeout(checkT);
  live = false; call('barOff', {}); show(false);
}

/** Where the phone draws a tab's button (its outlined box), in window CSS px, while the phone's bar is up; the guide
 *  lights it there (the page's own bar is see-through then). */
export function tabRect(id: string): { x: number; y: number; w: number; h: number } | null {
  const i = IDS.indexOf(id as TabId);
  if (!live || i < 0) return null;
  const W = innerWidth, H = BAR.row + 2 + safe().b;
  const bw = Math.min(BAR.max, (W - 2 * BAR.pad) / IDS.length), x0 = (W - bw * IDS.length) / 2;
  const k = document.documentElement.dir === 'rtl' ? IDS.length - 1 - i : i;
  const cx = x0 + k * bw + bw / 2, cy = innerHeight - H + 2 + BAR.row / 2;
  return { x: cx - BAR.boxW / 2, y: cy - BAR.boxH / 2, w: BAR.boxW, h: BAR.boxH };
}

/** Starts the native bar where the phone can draw it (stage.ts `stageOn()`). */
/** Paints again (the bench's check of the cost). */
/** Looks now, not a frame later: the reader brings the tab bar up on the very beat its title bar starts sliding in (on a
 *  busy phone the frame and the task after it came long after the title bar, QA at 6x 2026-12-07). */
export function shellBarNow() { if (mo) void sync(); }
export function repaintShellBar() { made.clear(); sig = ''; lookStale = true; queue(); }

export function startShellBar() {
  window.addEventListener('kit-full', stale);
  if (mo || !stageOn()) return;
  listen('barTap', (e) => {
    const n = visibleBar();
    if (n) buttons(n)[e.i]?.click();
  });
  // Only what can move, cover or change the bar: the page's top levels, dialogs, the bars' own classes.
  mo = new MutationObserver((recs) => {
    for (const r of recs) {
      const t = r.target as Element;
      if (r.type === 'childList' ? (t === document.body || t.id === 'app' || t.classList?.contains('screen'))
        : (t === document.body || t === document.documentElement || t.tagName === 'DIALOG' || t.tagName === 'NAV' || t.classList.contains('tab-btn') || !!t.closest?.('.tab-btn'))) { stale(); return; }
    }
  });
  mo.observe(document.body, { childList: true, subtree: true, attributes: true, attributeFilter: ['class', 'open', 'style', 'src'] });
  mo.observe(document.documentElement, { attributes: true, attributeFilter: ['class', 'lang', 'dir', 'data-theme'] });
  addEventListener('resize', stale);
  addEventListener('hashchange', stale);
  dark.addEventListener('change', stale);
  // A sheet sliding over the bar moves without changing the page's tree: look twice a second as well while the user does
  // something (a touch or a key starts it, 4 s), every 2 s otherwise; nothing while the app is out of sight.
  addEventListener('pointerdown', stir, { capture: true, passive: true });
  addEventListener('keydown', stir, { capture: true, passive: true });
  tick = window.setInterval(() => {
    if (document.hidden) return;
    if (performance.now() - active > 4000 && ++ticks % 4) return;
    queue();
  }, 500);
  stir();
  queue();
}
/** The bench's look at the pictures (bench only). */
export const paintForBench = (n: HTMLElement) => paint(n);
