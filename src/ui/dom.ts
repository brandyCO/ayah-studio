import { errMsg, t } from '../i18n';
type Child = Node | string | null | undefined | false;
type Attrs = Record<string, unknown>;

/** Tiny element builder: h('button', { class: 'x', onclick: fn }, 'Label'). */
export function h<K extends keyof HTMLElementTagNameMap>(tag: K, attrs: Attrs = {}, ...children: Child[]): HTMLElementTagNameMap[K] {
  const el = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs)) {
    if (v === undefined || v === null || v === false) continue;
    if (k === 'class') el.className = String(v);
    else if (k.startsWith('on') && typeof v === 'function') el.addEventListener(k.slice(2), v as EventListener);
    else if (k in el && k !== 'list') (el as unknown as Record<string, unknown>)[k] = v;
    else el.setAttribute(k, v === true ? '' : String(v));
  }
  const kids = children.filter((c) => c !== null && c !== undefined && c !== false) as (Node | string)[];
  for (const c of kids) el.append(c);
  // An icon alone in its box (a round button, a tile) is centred there: styles.css gives it no label gap.
  if (kids.length === 1 && kids[0] instanceof SVGElement) el.dataset.ico = '';
  return el;
}

let toastTimer = 0;
/** On the phone the kit draws toasts itself (src/native/kit.ts); returns false to leave it to the page. */
/** A note's extras (the phone's note pop-up, native/notePopup.ts): a heading, and a way out shown as its main button. */
export interface NoteOpts { title?: string; action?: { label: string; on: () => void }; onClose?: () => void; /** a passing hint that goes by itself */ brief?: boolean }
let toastHook: ((msg: string, o?: NoteOpts) => boolean) | null = null;
export const setToastHook = (f: typeof toastHook) => { toastHook = f; };
/** A note to the user: on the phone the Duolingo-style pop-up with Continue (and `o.action`, a way out), on the web a
 *  toast (with the way out as a button in it). `true` as the second argument: the page's own toast. */
let toastUntil = 0;
/** True while a toast is on screen (the phone's own too): app-open pop-ups wait until it has gone (QA gate 2026-12-07:
 *  the player's "Still loading" note showed over the week's gifts). */
export const toastShowing = () => performance.now() < toastUntil;
export function toast(msg: string, o: boolean | NoteOpts = false) {
  const web = o === true, opts = typeof o === 'object' ? o : undefined;
  toastUntil = performance.now() + (opts?.action ? 5000 : 2200);
  if (!web && toastHook?.(msg, opts)) return;
  let el = document.querySelector<HTMLDivElement>('.toast');
  if (!el) {
    el = h('div', { class: 'toast', role: 'status' });
    document.body.append(el);
  }
  el.textContent = errMsg(msg); // never English in the Arabic interface
  if (opts?.action) {
    const a = opts.action;
    el.append(' ', h('button', { class: 'toast-act', onclick: () => { el!.classList.remove('show'); a.on(); } }, a.label));
  }
  // Over an open modal dialog (a friend's profile, a sheet) a toast in the page sits under it, unseen: put it in the top
  // layer as a popover, shown again each time so it lands above the newest dialog.
  if ('showPopover' in el) {
    if (!el.popover) el.popover = 'manual';
    try {
      if (el.matches(':popover-open')) el.hidePopover();
      el.classList.remove('show');
      el.showPopover();
      void el.offsetWidth; // start the slide-in from above
    } catch { /* ignore */ }
  } else {
    const top = [...document.querySelectorAll('dialog[open]')].pop(); // older WebViews: inside the dialog on top
    (top ?? document.body).append(el);
  }
  el.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = window.setTimeout(() => { el!.classList.remove('show'); opts?.onClose?.(); }, opts?.action ? 5000 : 2200);
}

export const fmtTime = (s: number) => {
  const m = Math.floor(s / 60);
  return `${m}:${String(Math.floor(s % 60)).padStart(2, '0')}`;
};

/** Was: a light tap felt in the hand on every press. Gone (Marwan 2026-12-07: "for every press it vibrates … the phone
 *  system has this already … remove the one in the app"): the phone's own touch feedback is the only press vibration
 *  (the kit's buttons ask for it through the system, which follows the user's Touch feedback setting). Celebrations keep
 *  their own felt beats (celebrate.ts, sfx.ts moment sounds, the native moments). Kept as a function so its callers stay. */
export function haptic(_ms = 8) { /* the system's touch feedback only */ }

/** A skeleton of a screen while it loads: a mushaf page (15 soft lines) or a list (a header and rows). */
export function skeleton(kind: 'page' | 'list'): HTMLElement {
  if (kind === 'page') {
    return h('div', { class: 'route-skel skel skel-page', 'aria-busy': 'true' },
      ...Array.from({ length: 15 }, (_, i) => h('span', { class: 'skel-line', style: i === 14 ? 'width:58%' : '' })));
  }
  return h('div', { class: 'route-skel skel skel-list', 'aria-busy': 'true' },
    h('span', { class: 'skel-bar skel-title' }), h('span', { class: 'skel-bar skel-search' }),
    ...Array.from({ length: 8 }, () => h('span', { class: 'skel-row' },
      h('span', { class: 'skel-dot' }), h('span', { class: 'skel-lines' }, h('span', { class: 'skel-bar' }), h('span', { class: 'skel-bar short' })))));
}

/** The studio's loading light (owner request 2026-11-19): motes of light drift in and gather into the gold
 *  star while the reel gets ready. Transform / opacity only, so it stays smooth on a busy slow phone. */
export const studioLoader = () => h('div', { class: 'studio-load', 'aria-hidden': 'true' },
  h('i', { class: 'sl-halo' }),
  ...[0, 1, 2, 3, 4, 5, 6, 7].map((i) => h('i', { class: 'sl-m', style: `--a:${i * 45 + 20}deg;--d:${(i * 0.37) % 1.6}s` })),
  h('i', { class: 'sl-star' }));

/** The studio's frame shown at once while its code and the reel load (main.ts; the editor replaces it). */
export const studioShell = () => h('div', { class: 'studio studio-shell', 'aria-busy': 'true' },
  h('header', { class: 'studio-top' }, h('span', { class: 'shell-pill' }), h('span', { class: 'shell-pill wide' })),
  h('div', { class: 'studio-stage' }, h('div', { class: 'stage loading' }, studioLoader())),
  h('div', { class: 'transport' }),
  h('div', { class: 'studio-bottom' }, h('span', { class: 'shell-track' }), h('span', { class: 'shell-track' }), h('span', { class: 'shell-tools' })));

/** Rows of a list while it loads (search results, drafts; `dot`: with an avatar, as on Ranks). */
export const skeletonRows = (n = 4, dot = false) =>
  h('div', { class: `skel skel-rows${dot ? ' with-dot' : ''}`, 'aria-busy': 'true', 'aria-label': t('common.loading') },
    ...Array.from({ length: n }, () => h('span', { class: 'skel-row' },
    ...(dot ? [h('span', { class: 'skel-dot' })] : []),
    h('span', { class: 'skel-lines' }, h('span', { class: 'skel-bar' }), h('span', { class: 'skel-bar short' })))));

// Listeners that belong to a piece of a screen: removed once that piece has left the page (checked at
// every screen change by main.ts), so going back and forth between tabs never piles them up.
const bound = new Set<{ el: Element; target: EventTarget; type: string; fn: EventListener }>();
/** `target.addEventListener(type, fn)` for as long as `el` is on the page. */
export function listenWhile(el: Element, target: EventTarget, type: string, fn: EventListener) {
  target.addEventListener(type, fn);
  bound.add({ el, target, type, fn });
}
/** Drops the listeners of pieces no longer on the page (main.ts, on each screen change). */
export function sweepListeners() {
  for (const b of bound) if (!b.el.isConnected) { b.target.removeEventListener(b.type, b.fn); bound.delete(b); }
}
