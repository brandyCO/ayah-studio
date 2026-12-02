// The native tab bar (going native, owner 2026-12-02: "everything else transition it"; phase 3, the app's frame).
// The phone draws the bottom bar itself (Android ShellBar.java, iPhone ShellBar in StagePlugin.swift): it stays put
// while screens change under it, presses and hops on the phone's own animation clock, and slides with the mushaf's
// bars. The page keeps the bar it always drew (tabs.ts), see-through but in place, so every word, language, dot,
// handler, screen reader label and the guide's measurements stay the page's own; its pictures (domPicture.ts) are
// what the phone shows, and a tap on the phone's bar clicks the page's button. Whenever anything lies over the bar
// (a sheet, a dialog, the guide, the player) or the phone cannot draw it, the page's own bar shows again.
import { ask, call, dpr, listen, stageOn } from './stage';
import { cutOut, sheet } from './domPicture';

const TOP = 40; // CSS px above the bar for what reaches out of it (Create's raised disc and its glow)
const HIDE = 'nb-hide';

interface Btn { x: number; y: number; w: number; h: number; hy: number; label: string }
let sig = '', shownSig = '', busy = false, live = false, failed = 0, lastActive = -1, freeSince = 0;
// Pictures already made, by look (a theme or language switched back, a dot coming and going): the last few kept.
const made = new Map<string, Awaited<ReturnType<typeof paint>>>();
let cur: HTMLElement | null = null;

/** The bar on the screen being shown (not a kept or warmed tab screen), when it is laid out. */
function visibleBar(): HTMLElement | null {
  for (const n of document.querySelectorAll<HTMLElement>('nav.tabbar')) {
    if (n.closest('.screen-kept, .screen-warm')) continue;
    if (!n.getClientRects().length || getComputedStyle(n).display === 'none') continue;
    return n;
  }
  return null;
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
  if (document.querySelector('dialog:modal')) return false;
  if (hiddenNow(n)) return true;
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
const SHOWN = ['easy', 'calm', 'lite'];
const look = (n: HTMLElement) => {
  const d = document.documentElement;
  return [d.lang, d.dir, d.dataset.theme, SHOWN.filter((c) => d.classList.contains(c)).join(' '), matchMedia('(prefers-color-scheme: dark)').matches,
    innerWidth, dpr(), n.getBoundingClientRect().height,
    ...buttons(n).map((b) => [...b.classList].filter((c) => c !== 'hop' && c !== 'on').sort().join(' ') + (b.querySelector('img')?.getAttribute('src')?.length ?? 0) + b.textContent)].join('|');
};

/** Three pictures, as the page draws them now: the bar without its buttons, and the buttons all off and all on (with
 *  room above for Create's disc, on a clear background); the phone cuts each button out of them. Each picture waits
 *  for a quiet moment, so the page never stops for long. */
async function paint(n: HTMLElement) {
  const s = dpr(), nr = n.getBoundingClientRect();
  const root = { position: 'static', transform: 'none', opacity: '1', visibility: 'visible' } as Partial<CSSStyleDeclaration>;
  const bare = { ...root, background: 'transparent', borderTopColor: 'transparent', backdropFilter: 'none', boxShadow: 'none' } as Partial<CSSStyleDeclaration>;
  const list = buttons(n);
  const was = list.map((b) => b.className);
  const items: Btn[] = list.map((b) => {
    const r = b.getBoundingClientRect();
    // Where taps start, from the picture's top: the button, or Create's raised disc.
    const disc = b.querySelector('.fab-disc')?.getBoundingClientRect();
    return { x: r.left - nr.left, y: r.top - nr.top - TOP, w: r.width, h: r.height + TOP, hy: disc ? Math.max(0, disc.top - r.top + TOP) : TOP, label: b.textContent ?? '' };
  });
  n.classList.add('nb-paint'); // no transitions: each state is read at its end, not on its way there
  const all = (v: boolean) => { list.forEach((b) => { b.classList.remove('hop'); b.classList.toggle('on', v); }); };
  let off = '', on = '', bg = '';
  try {
    const hb = nr.height + TOP;
    const sh = await sheet([
      { el: n, w: nr.width, h: hb, top: TOP, root: bare, before: () => all(false) },
      { el: n, w: nr.width, h: hb, top: TOP, root: bare, before: () => all(true) },
      { el: n, w: nr.width, h: nr.height, root, before: () => { list.forEach((b, j) => { b.className = was[j]; b.style.visibility = 'hidden'; }); } },
    ], s);
    off = cutOut(sh, sh.at[0], nr.width, hb, s).split(',')[1];
    on = cutOut(sh, sh.at[1], nr.width, hb, s).split(',')[1];
    bg = cutOut(sh, sh.at[2], nr.width, nr.height, s).split(',')[1];
  } finally {
    list.forEach((b, j) => { b.className = was[j]; b.style.visibility = ''; });
    n.classList.remove('nb-paint');
  }
  // Where it rests (the mushaf's bar may be slid away right now).
  return { items, bg, off, on, top: TOP, w: nr.width, h: nr.height, y: innerHeight - nr.height };
}

function show(on: boolean) {
  document.documentElement.classList.toggle('nbar', on);
  if (!on) { cur?.classList.remove(HIDE); cur = null; }
}

async function sync() {
  if (busy) return;
  const n = visibleBar();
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
  const s = look(n);
  if (import.meta.env.DEV) (globalThis as { __nbSig?: string[] }).__nbSig = [...((globalThis as { __nbSig?: string[] }).__nbSig ?? []), s].slice(-6);
  if (s !== sig) {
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
      await ask('bar', { ...p, dpr: dpr(), rtl: document.documentElement.dir === 'rtl', reduce: matchMedia('(prefers-reduced-motion: reduce)').matches });
      sig = s; shownSig = '';
    } catch { failed++; sig = ''; if (failed > 2) stop(); return; }
    finally { busy = false; queue(); }
  }
  const active = buttons(n).findIndex((b) => b.classList.contains('on'));
  const st = `${active}|${hiddenNow(n)}`;
  if (st !== shownSig || !live) {
    const hop = live && lastActive >= 0 && lastActive !== active;
    lastActive = active;
    call('barState', { active, hidden: hiddenNow(n), hop });
    shownSig = st;
  }
  live = true;
  if (cur !== n) { cur?.classList.remove(HIDE); cur = n; }
  n.classList.add(HIDE);
  show(true);
}

let queued = false, mo: MutationObserver | null = null, tick = 0;
// Looked at just after a frame is drawn (its layout is then clean, so the reads cost nothing), never inside one:
// during a screen change, reading the layout in the frame forced it again on every change of class (~260 ms over a
// slide into Goals at 6× CPU).
function queue() { if (queued) return; queued = true; requestAnimationFrame(() => setTimeout(() => { queued = false; void sync(); }, 0)); }
function stop() {
  mo?.disconnect(); mo = null; clearInterval(tick);
  live = false; call('barOff', {}); show(false);
}

/** Starts the native bar where the phone can draw it (stage.ts `stageOn()`). */
/** Paints again (the bench's check of the cost). */
export function repaintShellBar() { made.clear(); sig = ''; queue(); }

export function startShellBar() {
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
        : (t === document.body || t === document.documentElement || t.tagName === 'DIALOG' || t.tagName === 'NAV' || t.classList.contains('tab-btn') || !!t.closest?.('.tab-btn'))) { queue(); return; }
    }
  });
  mo.observe(document.body, { childList: true, subtree: true, attributes: true, attributeFilter: ['class', 'open', 'style', 'src'] });
  mo.observe(document.documentElement, { attributes: true, attributeFilter: ['class', 'lang', 'dir', 'data-theme'] });
  addEventListener('resize', queue);
  addEventListener('hashchange', queue);
  matchMedia('(prefers-color-scheme: dark)').addEventListener('change', queue);
  // A sheet sliding over the bar moves without changing the page's tree: look twice a second as well.
  tick = window.setInterval(queue, 500);
  queue();
}
