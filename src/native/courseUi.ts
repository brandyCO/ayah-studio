// The courses built by the phone itself (owner 2026-12-02: "every screen built in real Android and iPhone code, even
// scrolling"): the course path, the picker, Topics, the Guidebook and every lesson card are trees of the shared native
// kit (nativeUi.ts: boxes, rows, text, art), laid out, drawn, scrolled and pressed by the phone (NativeUi.java /
// NativeUi.swift). The page keeps the logic: it builds the tree, the phone tells back what was tapped.
//
// Text goes over as it is: Quran and hadith text unchanged (split only where the page splits it, at spaces), never cut
// (no `ln` on it), the Quran in KFGQPC Uthmanic Hafs (`f: 'q'`). Rule 7: nothing on the Arabic shakes.
import { Ui, art, artOf, gap, grow, hex, row, colN, txt, uiFont, uiOn, artN, type N, type Surface } from './nativeUi';
import { dpr } from './stage';
import { dir } from '../i18n';

export const SID = 'course';

/** Whether the phone builds the courses here. */
type Mock = { show(o: unknown): Promise<{ laid: Record<string, [number, number, number, number]> }>; gone(): void; on(f: (e: { sid: string; i: string }) => void): void };
/** A stand-in for the phone in a browser (the benches draw the tree with nativeUi.ts's mockDraw). */
const mock = () => (globalThis as { __uiMock?: Mock }).__uiMock;
export function coursesNative(): boolean {
  if (mock()) return true;
  if (!uiOn()) return false;
  try { return localStorage.getItem('courseNative') !== 'off'; } catch { return true; }
}

// ---------- colours ----------

export interface Theme {
  dark: boolean; bg: string; card: string; text: string; muted: string; line: string; accent: string;
  locked: string; lockedEdge: string; lockedIc: string; gold: string; goldEdge: string; sky: [number, string][];
}
export function theme(el: Element, plain = false): Theme {
  const cs = getComputedStyle(el), rs = getComputedStyle(document.documentElement);
  const v = (n: string, d: string) => hex((cs.getPropertyValue(n) || rs.getPropertyValue(n)).trim() || d);
  const dark = matchMedia('(prefers-color-scheme: dark)').matches;
  const bg = plain ? v('--bg', dark ? '#07130f' : '#f6f7f4') : hex(dark ? '#14213a' : '#fff3dc');
  return {
    dark, bg,
    card: plain ? v('--card', dark ? '#14201c' : '#ffffff') : v('--lp-card', dark ? '#1b2a25' : '#ffffff'),
    text: v('--lp-ink', dark ? '#eef4f1' : '#1f2d27'), muted: v('--lp-sub', dark ? '#a9bbb3' : '#5f7068'),
    line: v('--lp-line', dark ? '#2b3d36' : '#e2e8e4'), accent: v('--accent', '#0a6e55'),
    locked: v('--lp-locked', dark ? '#3a4843' : '#e4ebe7'), lockedEdge: v('--lp-locked-edge', dark ? '#222d29' : '#c5d0ca'),
    lockedIc: v('--lp-locked-ic', dark ? '#8b9d96' : '#9aaaa2'), gold: v('--lp-gold', '#ffc83d'), goldEdge: v('--lp-gold-edge', '#d99a12'),
    sky: plain ? [[0, bg], [1, bg]] : dark
      ? [[0, '#ff14213a'], [0.25, '#ff18304a'], [0.7, '#ff12352c'], [1, '#ff0f2a23']]
      : [[0, '#fffff3dc'], [0.18, '#fffdf6e8'], [0.55, '#ffe9f6ee'], [1, '#ffdcefe3']],
  };
}
/** #aarrggbb with its alpha set to `a` (0–1). */
export const alpha = (c: string, a: number) => `#${Math.round(a * 255).toString(16).padStart(2, '0')}${c.slice(3)}`;
/** `a` mixed into `b` by `k` (0–1), both #aarrggbb (CSS color-mix in srgb). */
export function mix(a: string, b: string, k: number): string {
  const p = (c: string, i: number) => parseInt(c.slice(i, i + 2), 16);
  const m = (i: number) => Math.round(p(a, i) * k + p(b, i) * (1 - k)).toString(16).padStart(2, '0');
  return `#ff${m(3)}${m(5)}${m(7)}`;
}
export const HUE: Record<string, [string, string]> = {
  green: ['#ff17a273', '#ff0e7d58'], teal: ['#ff12a594', '#ff0a7568'], violet: ['#ff7b5ce0', '#ff5a3fb4'],
  amber: ['#ffe8901a', '#ffb46a08'], blue: ['#ff2f9be8', '#ff1d76b8'], rose: ['#ffe0607e', '#ffb23e5a'],
};
export const GREEN = '#ff58cc02', GREEN_E = '#ff58a700', RED = '#ffff4b4b', RED_E = '#ffea2b2b', BLUE = '#ff1cb0f6', BLUE_E = '#ff1899d6', WHITE = '#ffffffff';

// ---------- taps ----------

/** The taps of one tree: each a string the phone sends back. */
export class Taps {
  private n = 0;
  readonly fns = new Map<string, () => void>();
  on(fn: () => void): string { const id = `t${this.n++}`; this.fns.set(id, fn); return id; }
}
let current: Taps | null = null;
let listening = false;
function listen() {
  if (listening) return;
  listening = true;
  const f = (e: { sid: string; a?: string; tap?: string; i?: string | number }) => {
    if (e.sid !== SID || !current) return;
    current.fns.get(String(e.tap ?? e.i ?? e.a))?.();
  };
  const m = mock();
  if (m) { m.on(f); return; }
  void Ui.addListener('tap', f).catch(() => { listening = false; });
}

// ---------- art ----------

const SVGNS = 'http://www.w3.org/2000/svg';
/** A 24-box line / fill icon as art, in `color` (#rrggbb or css), sent once per key. */
export async function icon(key: string, inner: string, size: number, color: string): Promise<string> {
  const s = document.createElementNS(SVGNS, 'svg');
  s.setAttribute('viewBox', '0 0 24 24');
  s.innerHTML = inner;
  return art(`ic:${key}:${color}:${size}`, s, size, size, color);
}
/** #aarrggbb → css (for an svg's currentColor). */
export const css = (c: string) => `rgba(${parseInt(c.slice(3, 5), 16)},${parseInt(c.slice(5, 7), 16)},${parseInt(c.slice(7, 9), 16)},${parseInt(c.slice(1, 3), 16) / 255})`;
/** A laid-out element of the page (a chest, a lamp) as art, keyed by what it shows. */
export async function picture(key: string, el: HTMLElement | null): Promise<string> {
  if (!el || !el.offsetWidth) return '';
  return artOf(key, el).catch(() => '');
}

// ---------- showing ----------

let shown = false, wanted = 0, owner: object | null = null;
let fonts: Promise<void> | null = null;
export interface Tree { top?: N; body: N; dock?: N; bg: string; sky?: [number, string][]; at?: number }

/** The course surface with this tree (a first show, or an update keeping its scroll; `slide` for a lesson's next card). */
export async function showTree(t: Tree, taps: Taps, o: { slide?: 1 | -1; fresh?: boolean; by?: object } = {}): Promise<Record<string, [number, number, number, number]> | null> {
  listen();
  const me = ++wanted;
  fonts ??= mock() ? Promise.resolve() : uiFont().catch(() => { fonts = null; });
  await fonts;
  if (me !== wanted) return null;
  const s: Surface = {
    sid: SID, x: 0, y: 0, w: innerWidth, h: 0, scroll: true, bg: t.bg,
    grad: t.sky ? { y0: 0, y1: Math.max(innerHeight, 1600), stops: t.sky } : undefined,
    top: t.top, body: t.body, dock: t.dock, dockB: 0, at: t.at,
  };
  current = taps;
  owner = o.by ?? null;
  try {
    const m = mock();
    const r = m ? await m.show({ ...s, slide: o.slide }) : shown && !o.fresh ? await Ui.update({ ...s, slide: o.slide }) : await Ui.show({ ...s, dpr: dpr(), rtl: dir() === 'rtl' });
    shown = true;
    toastHook(true);
    return r.laid;
  } catch { return null; }
}
/** Gone (the page's own screen, a moment or a dialog shows). */
export function goneTree(by?: object) {
  if (by && owner && by !== owner) return;
  wanted++;
  if (!shown) return;
  shown = false; current = null;
  toastHook(false);
  const m = mock();
  if (m) { m.gone(); return; }
  void Ui.gone({ sid: SID }).catch(() => {});
}
export const treeShown = () => shown;
/** A page dialog over the screen (Report, the lamps sheet): the surface steps aside while it is open, then comes back. */
export function stepAsideFor(d: HTMLDialogElement | null, back: () => void) {
  if (!d || !shown) return;
  goneTree();
  d.addEventListener('close', () => back(), { once: true });
}

/** The page's toasts show on the phone's surface while it is up (the page's own sit under it). A small pill in the dock
 *  would move the screen, so the phone's own toast is used: `Ui` has none yet, so the page's toast is lifted over it. */
function toastHook(on: boolean) {
  document.documentElement.classList.toggle('native-course', on);
}

// ---------- pieces ----------

export const tx = (s: string, z: number, c: string, o: Partial<N> = {}) => txt(s, { z, c, wt: 700, lh: Math.round(z * 1.35), ...o });
/** A chunky button (Duolingo's): its fill, its darker bottom edge, pressed down by the phone. */
export function btn(label: string, tap: string | undefined, bg: string, edge: string, c = WHITE, o: Partial<N> = {}): N {
  return row({ bg, edge: [4, edge], r: 16, minH: 52, jc: 'c', p: [12, 16, 12, 16], tap, label, ...o },
    tx(label.toUpperCase(), 17, c, { wt: 900, ls: 0.8, ta: 'c' }));
}
export const offBtn = (label: string, th: Theme) => btn(label, undefined, alpha(th.text, 0.12), alpha(th.text, 0), th.muted);
export { gap, grow, row, colN, artN, txt };

/** Arabic as one block: never cut or split here, the Quran in its own font. */
export const arText = (s: string, quran: boolean, z: number, c: string, o: Partial<N> = {}) =>
  txt(s, { z, c, wt: quran ? 400 : 500, f: quran ? 'q' : 'ui', lh: Math.round(z * (quran ? 2 : 1.7)), ta: 'c', rtl: true, ...o });

// ---------- the page's little panels as trees ----------

/** What the page shows in `nodes` (a card's body, the lamps panel, the Guidebook) as kit nodes. Buttons and links tap
 *  the page's own element. `hadith`: its Arabic is not Quran text (the interface's Arabic face). */
export function domTree(nodes: Iterable<Node>, taps: Taps, th: Theme, hadith = false): N[] {
  const out: N[] = [];
  const arK = (el: Element | null): 0 | 1 | 2 => {
    const a = el?.closest('[lang]');
    if (!a || a.getAttribute('lang') !== 'ar') return 0;
    return hadith || a.closest('.cc-hadith') || a.classList.contains('hd') ? 2 : 1;
  };
  const clean = (s: string) => s.replace(/\s+/g, ' ').trim();
  const para = (el: Element, z: number, c: string, center: boolean): N | null => {
    // Runs of Arabic and other text; a paragraph of one kind is one text node, a mixed one flows as a wrapped row.
    const runs: [string, 0 | 1 | 2][] = [];
    const walk = (n: Node) => {
      if (n.nodeType === 3) {
        const s = n.textContent ?? '';
        if (!s) return;
        const k = arK(n.parentElement);
        const last = runs[runs.length - 1];
        if (last && last[1] === k) last[0] += s; else runs.push([s, k]);
        return;
      }
      if (n instanceof HTMLElement && (n.hidden || n.matches('button, script, style'))) return;
      if (n instanceof SVGElement) return;
      for (const ch of n.childNodes) walk(ch);
    };
    walk(el);
    const rs = runs.map(([s, k]) => [s.replace(/\s+/g, ' '), k] as [string, 0 | 1 | 2]);
    if (rs.length) { rs[0][0] = rs[0][0].trimStart(); rs[rs.length - 1][0] = rs[rs.length - 1][0].trimEnd(); }
    const live = rs.filter((r) => r[0].trim());
    if (!live.length) return null;
    const rtl = el.getAttribute('dir') === 'rtl' || el.closest('[dir]')?.getAttribute('dir') === 'rtl';
    const one = (s: string, k: 0 | 1 | 2) => (k ? arText(s.trim(), k === 1, z + 4, c, { ta: center ? 'c' : 's' }) : tx(s, z, c, { ta: center ? 'c' : 's', rtl: rtl || undefined }));
    if (live.length === 1) return one(live[0][0], live[0][1]);
    return row({ wrap: true, jc: center ? 'c' : 's', gap: 4, rtl: rtl || undefined }, ...live.map(([s, k]) => ({ ...one(s, k), w: undefined })));
  };
  const node = (n: Node, into: N[]) => {
    if (n.nodeType === 3) { const s = clean(n.textContent ?? ''); if (s) into.push(tx(s, 16, th.text)); return; }
    if (!(n instanceof HTMLElement) || n.hidden) return;
    const el = n, cl = el.classList, tag = el.tagName;
    if (tag === 'SCRIPT' || tag === 'STYLE' || tag === 'DIALOG') return;
    if (cl.contains('cc-kicker')) { into.push(tx(clean(el.textContent ?? '').toUpperCase(), 13, '#ffce82ff', { wt: 900, ls: 0.6 })); return; }
    if (cl.contains('cc-play')) {
      const big = !!el.closest('.cc-listen');
      into.push(row({ self: 'c', w: big ? 88 : 56, h: big ? 88 : 56, r: big ? 24 : 16, bg: BLUE, edge: [4, BLUE_E], jc: 'c', tap: taps.on(() => el.click()), label: el.getAttribute('aria-label') ?? '' },
        tx('▶', big ? 34 : 22, WHITE, { ta: 'c' })));
      return;
    }
    if (cl.contains('cc-tiles') || cl.contains('gb-words')) {
      const tiles = [...el.children].map((t) => {
        const a = t.querySelector<HTMLElement>('.cc-ar, [lang="ar"]');
        const rest = [...t.children].filter((x) => x !== a);
        const k = arK(a);
        return colN({ al: 'c', gap: 2, w: 116, ...(cl.contains('gb-words') ? { bg: alpha(th.text, 0.05), r: 12, p: [10, 8, 10, 8], w: 150 } : {}) },
          a ? arText(a.textContent ?? '', k !== 2, a.classList.contains('cc-ar-big') ? 36 : 26, th.text) : null,
          ...rest.map((x, i) => tx(clean(x.textContent ?? ''), i ? 12 : 13, th.muted, { ta: 'c' })));
      });
      into.push(row({ wrap: true, jc: 'c', gap: 10, rtl: true }, ...tiles));
      return;
    }
    if (cl.contains('cc-quote') || cl.contains('cc-hadith') || cl.contains('cc-ayah') || (cl.contains('gb-item') && tag !== 'DETAILS')) {
      const kids: N[] = [];
      for (const ch of el.childNodes) node(ch, kids);
      const quote = cl.contains('cc-quote');
      into.push(colN({ bg: th.card, r: 18, edge: [3, alpha(th.text, 0.1)], p: [16, 16, 16, 16], gap: quote ? 6 : 12, al: quote ? 'c' : 'x' }, ...kids));
      return;
    }
    if (tag === 'DETAILS') {
      const sum = el.querySelector(':scope > summary');
      const kids: N[] = sum ? [tx(clean(sum.textContent ?? ''), 17, th.text, { wt: 800 })] : [];
      for (const ch of el.childNodes) if (ch !== sum) node(ch, kids);
      into.push(colN({ p: [12, 0, 12, 0], gap: 8, bd: [0, th.line] }, ...kids), colN({ h: 1, bg: th.line }));
      return;
    }
    if (tag === 'BUTTON' || tag === 'A') {
      const s = clean(el.textContent ?? '') || el.getAttribute('aria-label') || '';
      const tap = taps.on(() => el.click());
      if ((el as HTMLButtonElement).disabled) into.push(offBtn(s, th));
      else if (cl.contains('ghost') || tag === 'A') into.push(btn(s, tap, th.card, th.line, th.text, { bd: [2, th.line] }));
      else if (cl.contains('recite')) into.push(btn(s, tap, BLUE, BLUE_E));
      else if (cl.contains('lamp-btn') && !cl.contains('go')) into.push(btn(s, tap, th.card, th.line, th.text, { bd: [2, th.line] }));
      else into.push(btn(s, tap, GREEN, GREEN_E));
      return;
    }
    if (tag === 'H1' || tag === 'H2' || cl.contains('cl-q')) { into.push(tx(clean(el.textContent ?? ''), 22, th.text, { wt: 900, ta: el.closest('.lamp-out, .cl-empty') ? 'c' : 's' })); return; }
    if (tag === 'H3') { into.push(tx(clean(el.textContent ?? '').toUpperCase(), 14, th.muted, { wt: 800, ls: 0.4 })); return; }
    if (tag === 'UL' || tag === 'OL') {
      for (const li of el.children) { const p = para(li, 15, th.text, false); if (p) into.push(row({ al: 's', gap: 8 }, tx('•', 15, th.muted), { ...p, grow: 1 })); }
      return;
    }
    // An Arabic block on its own (an ayah, a hadith's text, a big letter): one text node, never split or cut.
    const k = arK(el);
    if ((k && el.closest('[lang]') === el && !el.querySelector('button')) || cl.contains('cc-ar-block')) {
      into.push(arText((el.textContent ?? '').trim(), k !== 2, cl.contains('cc-ar-big') ? 40 : 24, th.text));
      return;
    }
    const plain = !el.querySelector('button, a, .cc-tiles, .cc-play, .gb-words, p, div, ul, h2, h3');
    if (plain) {
      const muted = cl.contains('muted') || cl.contains('small') || tag === 'SMALL';
      const p = para(el, muted ? 13 : 16, muted ? th.muted : th.text, !!el.closest('.cc-quote, .lamp-out, .gb-word, .cl-empty'));
      if (p) into.push(p);
      return;
    }
    for (const ch of el.childNodes) node(ch, into);
  };
  for (const n of nodes) node(n, out);
  return out;
}

/** A screen's top bar: back, title (a list screen: Topics, the Guidebook, the picker). */
export async function listTop(title: string, back: () => void, taps: Taps, th: Theme, safeTop: number): Promise<N> {
  const arrow = await icon('back', dir() === 'rtl' ? '<path d="M9 5l7 7-7 7" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/>'
    : '<path d="M15 5l-7 7 7 7" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/>', 22, css(th.text));
  return row({ p: [safeTop + 10, 12, 10, 12], gap: 8, bg: th.bg, edge: [2, th.line] },
    row({ w: 40, h: 40, r: 20, jc: 'c', tap: taps.on(back), label: '‹' }, artN(arrow, 22, 22)),
    { ...tx(title, 19, th.text, { wt: 900 }), grow: 1 });
}

let safeAt: { t: number; b: number } | null = null;
export function safe(): { t: number; b: number } {
  if (safeAt) return safeAt;
  const p = document.createElement('div');
  p.style.cssText = 'position:fixed;visibility:hidden;padding-top:env(safe-area-inset-top);padding-bottom:env(safe-area-inset-bottom)';
  document.body.append(p);
  const cs = getComputedStyle(p);
  safeAt = { t: parseFloat(cs.paddingTop) || 0, b: parseFloat(cs.paddingBottom) || 0 };
  p.remove();
  return safeAt;
}
/** The native tab bar's height over the bottom of a tab screen (room kept under the body and the dock). */
export function tabRoom(): number {
  const bar = document.querySelector<HTMLElement>('.tabbar, .tab-bar, nav.tabs');
  return bar ? bar.getBoundingClientRect().height : 64 + safe().b;
}
