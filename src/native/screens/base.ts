// What every screen builder of this folder shares (docs/native.md): the app's colours from its own theme data (never
// read from the page), a surface that is shown / updated / hidden with the screen, taps that call functions, art made
// once per key, and characters stood where the phone put their slots. A builder only writes its tree.
import { sheetsOpen } from '../kit';
import '../../ui/me.css';
import { Ui as NUi, art, artOf, canvasMeasure, colN, dropArt, hasArt, lay, loadKept, placeFields, row, safe, txt, uiFont, uiFontFor, type FieldSpec, type N, type Surface } from '../nativeUi';
const safeTop = () => safe().t;
import { stageActor, type StageActor } from '../stageActor';
import { dpr } from '../stage';
import { kitHidden, kitShown } from '../kitTop';
import { dir, lang } from '../../i18n';
import '../../i18n/late'; // the English strings outside the first page
import { restFace } from '../../data/persona';
import { themeById, themeId } from '../../ui/theme';
import { icon } from '../../ui/icons';
import { tok, cssBox, cssText, cssWH as sizeOf } from '../tokens';

/** The phone, or a bench's stand-in for it (bench/nui-mock.ts). */
export const ui = () => ((globalThis as { __nui?: typeof NUi }).__nui ?? NUi) as typeof NUi;
export const MOCK = () => !!(globalThis as { __nui?: unknown }).__nui;

// ---------- colours ----------

export interface Look { dark: boolean; bg: string; card: string; text: string; muted: string; line: string; /** a control's outline (3:1) */ outline: string; accent: string; ink: string; soft: string }
const A = (c: string) => (c.length === 7 ? `#ff${c.slice(1)}` : c);
function hsl(h: number, s: number, l: number): string {
  s /= 100; l /= 100;
  const f = (n: number) => { const k = (n + h / 30) % 12; return Math.round((l - s * Math.min(l, 1 - l) * Math.max(-1, Math.min(k - 3, 9 - k, 1))) * 255).toString(16).padStart(2, '0'); };
  return `#ff${f(0)}${f(8)}${f(4)}`;
}
/** `a` over `b` by `k` (0–1), both #aarrggbb. */
export function mix(a: string, b: string, k: number): string {
  const p = (c: string, i: number) => parseInt(c.slice(i, i + 2), 16);
  const m = (i: number) => Math.round(p(a, i) * k + p(b, i) * (1 - k)).toString(16).padStart(2, '0');
  return `#ff${m(3)}${m(5)}${m(7)}`;
}
export const alpha = (c: string, a: number) => `#${Math.round(a * 255).toString(16).padStart(2, '0')}${c.slice(3)}`;
/** The app's surfaces as styles.css sets them for this theme, light or dark. */
export function look(): Look {
  const dark = matchMedia('(prefers-color-scheme: dark)').matches;
  const x = themeById(themeId());
  // Read from the stylesheet (tokens.ts), so the phone's colours are exactly the web's; the old numbers stay as a
  // fallback for a page without styles.
  const t = (k: string, f: string) => tok(k) || f;
  if (!dark) {
    const bg = t('bg', '#fff6f4ef'), card = t('card', '#ffffffff');
    return { dark, bg, card, text: t('text', '#ff1f2328'), muted: t('muted', '#ff6b6f76'), line: t('line', '#ffe7e3da'), outline: t('outline', '#ff8a857a'), accent: t('accent', A(x.accentLight)), ink: t('accent-ink', '#ffffffff'), soft: mix(card, bg, 0.6) };
  }
  const em = x.id === 'emerald';
  const bg = t('bg', em ? '#ff07130f' : hsl(x.hue, 10, 6)), card = t('card', em ? '#ff0f1c18' : hsl(x.hue, 9, 10.5));
  return { dark, bg, card, text: t('text', '#ffe6ebe8'), muted: t('muted', em ? '#ff8e9f98' : hsl(x.hue, 6, 62)),
    line: t('line', em ? '#ff1e2d28' : hsl(x.hue, 8, 17)), outline: t('outline', em ? '#ff5d6e68' : hsl(x.hue, 8, 44)), accent: t('accent', A(x.accentDark)), ink: t('accent-ink', A(x.accentInkDark)), soft: em ? '#ff13231e' : hsl(x.hue, 9, 13) };
}

// ---------- art ----------

const made = new Map<string, Promise<string>>();
/** A text field's box is known by its outline alone: it is drawn at least 3:1 against what is round it (WCAG 1.4.11), and a
 *  box drawn without one gets one. A field showing focus in the accent keeps it; one laid over boxes of its own (a code's
 *  six) says so with a border of 0. */
function outlineFields(n: N | undefined, ids: Set<string>, c: string, accent: string) {
  if (!n) return;
  if (n.id && ids.has(n.id) && n.bd?.[0] === 0) delete n.bd;
  else if (n.id && ids.has(n.id) && n.bd?.[1] !== accent) n.bd = [Math.max(1.5, Number(n.bd?.[0] ?? 0)), c];
  for (const k of n.kids ?? []) outlineFields(k as N, ids, c, accent);
}
/** A line icon of the app (icons.ts) in a colour, sent once. */
export function iconArt(name0: string, size: number, color: string): Promise<string> {
  // Back points the way back: in a right-to-left language the row puts it on the right, pointing right (QA 8 Dec: the
  // Arabic hadith page's chevron sat on the right still pointing left). 'left' / 'right' stay as named.
  const name = name0 === 'back' && dir() === 'rtl' ? 'right' : name0;
  const key = `ic:${name}:${size}:${color}`;
  return made.get(key) ?? remember(key, art(key, icon(name, size), size, size, css(color)).catch(() => ''));
}
/** An svg written here (a 24 box, `currentColor`) as art. */
export function svgArt(key: string, inner: string, w: number, h: number, color: string, box = '0 0 24 24'): Promise<string> {
  const k = `sv:${key}:${w}x${h}:${color}`;
  if (made.has(k)) return made.get(k)!;
  const s = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  s.setAttribute('viewBox', box);
  s.innerHTML = inner;
  return remember(k, art(k, s, w, h, css(color)).catch(() => ''));
}
/** The Light star, one drawing everywhere (Ranks, Goals, the path, the shop, chips): never a clipped copy. */
export const lightStarK = (size: number) => import('../../ui/lanternArt').then((m) => svgArt(`lstar${size}`, m.LIGHT_STAR, size, size, '#ffffc83d'));
/** A picture file of the app (flags, app icons) as art, sent once. */
export function imageArt(url: string, w: number, h: number): Promise<string> {
  const key = `im:${url}:${w}x${h}`;
  if (made.has(key)) return made.get(key)!;
  // In the drawing queue like `drawn`, so a screen on its way to the phone goes first: made at once, the 20 costume
  // stills' pictures held the collection's first open 2.5 s at 6x (QA run 509), each one encoded before the screen showed.
  const now = Promise.resolve(key);
  made.set(key, now);
  if (hasArt(key)) return now;
  const job = async () => {
    waiting.delete(key);
    await loadKept();
    if (hasArt(key)) { landed(key, true); return; }
    const i = new Image();
    i.src = url;
    await i.decode().catch(() => {});
    // A tap or another screen came while it was being read: back in the queue behind that screen's pictures, instead
    // of encoding now (two leftover stills cost a costume stage ~0.5 s at 6x).
    if (touchedAt + 1500 > performance.now() && !shownJobs.has(job)) { waiting.set(key, job); drawQ.push(job); return; }
    const got = await art(key, i, w, h).catch(() => '');
    if (!got) made.delete(key); // asked again on the next paint
    landed(key, !!got);
  };
  waiting.set(key, job);
  drawQ.push(job);
  pumpDraws();
  return now;
}
/** A drawing the app makes as an element of its own (a chest, a flame, a badge) as art: laid out out of sight, pictured
 *  once by its key. Never the screen's page: the element is made here for the picture. */
// The personality changes how the user's own character looks at rest, so every picture is keyed by it too.
/** The full key `drawn` gives a picture. */
export const drawnKey = (key0: string) => `${key0}~${restFace()}`;
/** `lazy`: `make` runs only when the picture's turn comes (a costly drawing, like an award with its person, never holds the
 *  screen being built; leave it off when `make` reads state that may change before then). `svg`: `make` gives a drawing
 *  that is an <svg> of its own (shapes and attributes, no page layout), pictured from its markup (svgOwn) instead of
 *  through the page: an award with its person in about a fifth of the time (24 Dec, 6x CPU: 1.2-2.3 s -> 0.15-0.36 s). */
export function drawn(key0: string, make: () => HTMLElement | SVGElement, w: number, h: number, first = false, lazy = false, svg = false): Promise<string> {
  const key = drawnKey(key0);
  if (made.has(key)) {
    // Wanted now (`first`: a piece tapped to try on) while it still waits its turn: it goes to the front of the queue.
    const job = first ? waiting.get(key) : undefined;
    if (job) { const i = drawQ.indexOf(job); if (i > 0) { drawQ.splice(i, 1); drawQ.unshift(job); } }
    return made.get(key)!;
  }
  // Never holding a screen (Marwan 2026-12-07: "every screen instant, like Duolingo"): the key is the answer at once
  // (its box keeps its size, the phone draws the picture the moment it arrives, or from what it kept since the last
  // start), and the picture is taken in the background, two at a time.
  const now = Promise.resolve(key);
  made.set(key, now);
  if (hasArt(key)) return now;
  let el = lazy ? null : make() as HTMLElement;
  const job = async () => {
    waiting.delete(key);
    await loadKept();
    if (hasArt(key)) { landed(key, true); return; }
    const host = document.createElement('div');
    host.style.cssText = `position:fixed;left:-${w + 4000}px;top:0;width:${w}px;height:${h}px;pointer-events:none;contain:strict`;
    const box = document.createElement('div');
    box.style.cssText = `width:${w}px;height:${h}px;display:flex;align-items:center;justify-content:center`;
    try { el ??= make() as HTMLElement; } catch { made.delete(key); landed(key, false); return; }
    box.append(el);
    host.append(box);
    document.body.append(host);
    // The picture is never cut off half way (QA 12 Dec: a slow phone's profile avatar stayed an empty disc): after 5 s
    // its place in the queue goes to the next picture, but this one carries on and is sent when done.
    const pic = (async () => {
      try {
        if (svg) return await svgOwn(key, el!, w, h);
        // Pictures inside (flags, app icons) are decoded first, so the picture never holds an empty box.
        await Promise.all([...box.querySelectorAll('img')].map((i) => i.decode().catch(() => {})));
        await new Promise((r) => { const tm = setTimeout(r, 120); requestAnimationFrame(() => requestAnimationFrame(() => { clearTimeout(tm); r(0); })); });
        return await artOf(key, box);
      } catch { return ''; } finally { host.remove(); }
    })();
    void pic.then((got) => { if (!got) made.delete(key); landed(key, !!got); }); // a failed one is asked again on the next paint
    await Promise.race([pic, new Promise<string>((r) => setTimeout(() => r(''), 5000))]);
  };
  waiting.set(key, job);
  if (first) drawQ.unshift(job); else drawQ.push(job);
  pumpDraws();
  return now;
}
/** A drawing that is an <svg> of its own, pictured from its markup: what the stylesheet hides in it (a figure's spare
 *  arms and faces, by class) taken out, the faces its text needs carried inside it, then drawn as an image. Only the
 *  elements with a class are asked for their style, never every shape (the page picture's cost). */
async function svgOwn(key: string, el: Element, w: number, h: number): Promise<string> {
  const src = el instanceof SVGSVGElement ? el : el.querySelector('svg');
  if (!src) return '';
  const c = src.cloneNode(true) as SVGSVGElement;
  const a = src.querySelectorAll('[class]'), b = c.querySelectorAll('[class]');
  a.forEach((x, i) => { if (getComputedStyle(x).display === 'none') b[i].remove(); });
  if (c.querySelector('text')) {
    const css = await import('../domPicture').then((m) => m.fontFaces(c.textContent ?? '', new Set()));
    if (css) { const st = document.createElementNS('http://www.w3.org/2000/svg', 'style'); st.textContent = css; c.prepend(st); }
  }
  return art(key, c, w, h);
}
const drawQ: (() => Promise<void>)[] = [];
const waiting = new Map<string, () => Promise<void>>();
/** Pictures asked for whose key starts with `prefix` and are not on the phone yet (measurements, QA). */
export const drawnWaiting = (prefix: string) => [...made.keys()].filter((k) => k.startsWith(prefix) && !hasArt(k)).length;
/** Whether a picture made by `drawn` (its full key, as it returned) is on the phone yet. */
export const drawnReady = (key: string) => hasArt(key);
const landing = new Map<string, ((ok: boolean) => void)[]>();
function landed(key: string, ok: boolean) { const l = landing.get(key); landing.delete(key); for (const f of l ?? []) f(ok); }
/** When a picture `drawn` gave the key of is on the phone (true), or failed (false). */
export function drawnDone(key: string): Promise<boolean> {
  if (hasArt(key)) return Promise.resolve(true);
  return new Promise((r) => { const l = landing.get(key) ?? []; l.push(r); landing.set(key, l); });
}
/** Pictures made by `drawn` let go of (full keys): taken off the queue if still waiting, freed on the phone if made. */
export function forgetDrawn(keys: string[]) {
  const gone: string[] = [];
  for (const k of keys) {
    const job = waiting.get(k);
    if (job) { const i = drawQ.indexOf(job); if (i >= 0) drawQ.splice(i, 1); waiting.delete(k); }
    made.delete(k);
    if (hasArt(k)) gone.push(k);
  }
  dropArt(gone);
}
let drawing = 0;
// A screen on its way to its first show goes first: pictures wait until it reached the phone (at most 4 s), so a
// tab tapped while pictures were being made is not slowed by them (QA 12 Dec: Goals took ~6 s after Read at 6x). The
// screens built ahead wait too (`openDone`): at 12x a page tapped while Goals, Ranks and Me were built ahead reached the
// phone 2.7 s late, and the shop took 7-14 s behind the pictures drawn ahead for the profile (QA 2026-12-25; 1.5 s of
// holding was shorter than a 12x build).
let opening = 0, holdTill = 0, holdT = 0;
const openWaiters: (() => void)[] = [];
function holdDraws(on: boolean) {
  if (on) { if (!opening++) holdTill = performance.now() + 4000; return; }
  if (opening > 0 && !--opening) { pumpDraws(); for (const f of openWaiters.splice(0)) f(); }
}
/** Resolves once no screen is on its way to its first show (or its hold ran out). */
function openDone(): Promise<void> {
  const wait = holdTill - performance.now();
  if (opening <= 0 || wait <= 0) return Promise.resolve();
  return new Promise((r) => { openWaiters.push(r); setTimeout(r, wait + 5); });
}
let momentSince = 0, momentT = 0;
// Right after a tap, a hold or a sheet coming or going, only the shown screen's pictures are made for 1.5 s: at 12x the
// pictures drawn ahead (badges, room shop) made a teacher's pages 3-4 s slower to react than before (QA 2026-12-25).
let touchedAt = 0, touchT = 0, touchWatch = false, shownJobs = new Set<(() => Promise<void>) | undefined>();
const touched = () => { touchedAt = performance.now(); };
function watchTouches() {
  if (touchWatch) return;
  touchWatch = true;
  void ui().addListener('tap', touched).catch(() => {});
  void ui().addListener('hold', touched).catch(() => {});
  window.addEventListener('kit-sheets', touched);
}
function pumpDraws() {
  // A moment's pictures are being made (native/moment.ts): they go first, for at most 6 s at a time.
  const mb = (globalThis as { __momentBusy?: () => boolean }).__momentBusy;
  if (drawQ.length && mb?.()) {
    momentSince ||= performance.now();
    if (performance.now() - momentSince < 6000) { clearTimeout(momentT); momentT = window.setTimeout(pumpDraws, 250); return; }
  } else momentSince = 0;
  if (opening > 0 && drawQ.length) {
    const wait = holdTill - performance.now();
    if (wait > 0) { clearTimeout(holdT); holdT = window.setTimeout(pumpDraws, wait + 5); return; }
  }
  const calm = touchedAt + 1500 - performance.now();
  while (drawing < 2 && drawQ.length) {
    let at = 0;
    if (calm > 0) {
      at = drawQ.findIndex((j) => shownJobs.has(j));
      if (at < 0) { clearTimeout(touchT); touchT = window.setTimeout(pumpDraws, calm + 5); return; }
    }
    drawing++;
    const job = drawQ.splice(at, 1)[0];
    // In a task of its own: a back or a tap already waiting is answered before the next picture starts (run in the last
    // one's tail, one picture followed another and Android's back waited for several: QA 2026-12-25, 12x).
    window.setTimeout(() => void job().finally(() => { drawing--; pumpDraws(); }), 0);
  }
}
/** The pictures a screen that just reached the phone is still waiting for go before everything drawn ahead for other
 *  screens, in the order they were asked for: the badges warmed after Me or Goals are ~24 s of drawing at 6x CPU, and a page
 *  opened meanwhile (the family's cheers, Me's own room) stood with empty boxes behind them (QA 2026-12-25). */
function shownFirst(s: Pick<Surface, 'top' | 'body' | 'dock'>) {
  if (!drawQ.length) return;
  const keys: string[] = [];
  for (const n of [s.top, s.body, s.dock]) imgsIn(n, keys);
  const mine = new Set(keys.map((k) => waiting.get(k)));
  shownJobs = mine;
  const now = drawQ.filter((j) => mine.has(j));
  if (now.length) drawQ.splice(0, drawQ.length, ...now, ...drawQ.filter((j) => !mine.has(j)));
  // right after a tap only these are made, and they may have been waiting for this paint to count as shown
  if (now.length) pumpDraws();
}
/** A kit sheet's pictures (native/kit.ts) count as the shown screen's: made first, and not held after a tap. Call what it
 *  gives when the sheet closes: those not made yet then wait behind the page's own. */
export function markShown(n: N | undefined): () => void {
  if (!drawQ.length || !n) return () => {};
  const keys: string[] = [];
  imgsIn(n, keys);
  const mine = new Set(keys.map((k) => waiting.get(k)).filter((j) => j));
  if (!mine.size) return () => {};
  const added = [...mine].filter((j) => !shownJobs.has(j));
  for (const j of added) shownJobs.add(j);
  drawQ.splice(0, drawQ.length, ...drawQ.filter((j) => mine.has(j)), ...drawQ.filter((j) => !mine.has(j)));
  return () => {
    for (const j of added) shownJobs.delete(j);
    const off = drawQ.filter((j) => added.includes(j));
    if (off.length) drawQ.splice(0, drawQ.length, ...drawQ.filter((j) => !added.includes(j)), ...off);
  };
}
/** `drawn` (which no longer holds a screen either): kept for the screens that call it by this name. */
export function drawnLater(key: string, make: () => HTMLElement | SVGElement, w: number, h: number, first = false, lazy = false, svg = false): Promise<string> {
  return drawn(key, make, w, h, first, lazy, svg);
}
// A picture made in the background: its key is the answer at once (the phone draws it the moment it arrives), and one
// that never came is asked again on the next paint.
function remember(key: string, p0: Promise<string>) {
  const now = Promise.resolve(key);
  made.set(key, now);
  if (hasArt(key)) return now;
  void Promise.race([p0, new Promise<string>((r) => setTimeout(() => r(''), 5000))]).then((k) => { if (!k) made.delete(key); });
  return now;
}
export const css = (c: string) => `rgba(${parseInt(c.slice(3, 5), 16)},${parseInt(c.slice(5, 7), 16)},${parseInt(c.slice(7, 9), 16)},${parseInt(c.slice(1, 3), 16) / 255})`;

// ---------- pieces ----------

/** The separator between bits of a line: a middle dot, but in the Arabic-script languages an Arabic comma (there a dot
 *  reads as the digit zero, Marwan 2026-12-24). */
const ARABIC_SCRIPT = new Set(['ar', 'ur', 'fa', 'ps', 'ckb']);
export const SEP = () => (ARABIC_SCRIPT.has(lang()) ? '، ' : ' · ');
export const tx = (s: string, z: number, c: string, o: Partial<N> = {}) => txt(s, { z, c, wt: 700, lh: Math.round(z * 1.3), ...o });
export const img = (key: string, w: number, h = w, o: Partial<N> = {}): N | null => (key ? { t: 'i', img: key, w, h, ...o } : null);
/** An avatar in its frame: the frame reaches past the disc (1.5× its size, as the web's `.dk` box), so the picture is
 *  drawn that big and laid over the disc's box, never cut by it (Marwan 2026-12-05: "cut off by an invisible border"). */
export const avDrawn = (key: string, make: () => HTMLElement | SVGElement, size: number) => drawn(`${key}:dk`, make, Math.round(size * 1.5), Math.round(size * 1.5));
export const avImg = (key: string, size: number, o: Partial<N> = {}): N | null => {
  const S = Math.round(size * 1.5), m = Math.round((S - size) / 2);
  return key ? colN({ w: size, h: size, ...o }, { t: 'i', img: key, w: S, h: S, abs: [-m, null, null, -m] } as N) : null;
};
/** A card on the page's background. */
export const card = (L: Look, o: Partial<N>, ...kids: (N | null | false | undefined)[]) =>
  colN({ bg: L.card, r: 20, p: [14, 14, 14, 14], gap: 10, bd: [1.5, L.line], edge: [3, L.line], ...o }, ...kids);
/** A card as the web's `.me-card` (me.css on the tab screens): no border, a chunky line under it. */
export const meCard = (L: Look, o: Partial<N>, ...kids: (N | null | false | undefined)[]) => {
  const b = cssBox('me-card');
  return colN({ bg: L.card, r: b.r ?? 22, p: b.p ?? [14, 16, 14, 16], gap: 10, edge: b.edge ?? [4, L.line], ...o }, ...kids);
};
/** A small chunky button (a chip): `on` filled in the accent. */
export const chip = (L: Look, label: string, tap: string, on = false, o: Partial<N> = {}, pre: string | null = null) => {
  // As the web's `.chip` / `.chip.on` (box, 3D edge and text from the stylesheet), centred like its inline-flex.
  const b = cssBox(on ? 'button.chip on' : 'button.chip'), tt = cssText(on ? 'button.chip on' : 'button.chip');
  return colN({ p: [8, 13, 8, 13], r: 99, fit: true, tap, label, al: 'c', jc: 'c', minH: tok('tap-s', 'n') || undefined, ...b, bg: b.bg ?? (on ? L.accent : L.soft),
    bd: b.bd ?? [1.5, on ? L.accent : L.outline], ...o },
    pre ? row({ gap: 6, al: 'c', fit: true }, img(pre, 18), tx(label, tt.z ?? 14, tt.c ?? (on ? L.ink : L.text), { wt: Math.max(tt.wt ?? 700, 700) }))
      : tx(label, tt.z ?? 14, tt.c ?? (on ? L.ink : L.text), { wt: Math.max(tt.wt ?? 700, 700) }));
};
/** A progress bar (0–1) in `c`. */
export const bar = (L: Look, p: number, c: string, h = 10) =>
  row({ h, r: h / 2, bg: alpha(L.text, L.dark ? 0.14 : 0.08), clip: true, al: 's' }, p > 0 ? colN({ h, r: h / 2, bg: c, pw: Math.max(0.04, Math.min(1, p)) }) : null);
/** A top bar as the web's `.topbar`: its title (`.brand h1`), then buttons from the end; a hairline under it. */
export const topBar = (L: Look, title: string, ...acts: (N | null)[]) => {
  const b = cssBox('topbar'), h1 = cssText('h1', ['topbar', 'brand']);
  return colN({ bg: L.bg },
    row({ p: [10 + safeTop(), 16, 10, 16], gap: 12, al: 'c' }, tx(title, h1.z ?? 19, L.text, { wt: h1.wt ?? 650, grow: 1, ln: 1 }), ...acts.filter(Boolean).map((a) => ({ ...a!, fit: true }))),
    colN({ h: b.bd?.[0] ?? 1, bg: L.line }));
};
/** A top bar with a back button first (`.topbar` with `.icon-btn.back-btn`), then the title and buttons. */
export const backBar = (L: Look, backK: string, tap: string, label: string, title: string, ...acts: (N | null)[]) => {
  const b = cssBox('topbar'), h1 = cssText('h1', ['topbar', 'brand']);
  return colN({ bg: L.bg },
    row({ p: [10 + safeTop(), 16, 10, 16], gap: 12, al: 'c' }, iconBtn(backK, tap, label), tx(title, h1.z ?? 19, L.text, { wt: h1.wt ?? 650, grow: 1, ln: 1 }), ...acts.filter(Boolean).map((a) => ({ ...a!, fit: true }))),
    colN({ h: b.bd?.[0] ?? 1, bg: L.line }));
};
/** A round icon button as the web's `.icon-btn` (a card disc with a hairline), with an optional count. */
export const iconBtn = (key: string, tap: string, label: string, n = 0): N => {
  const d = tok('tap', 'n') || 44, bx = cssBox('icon-btn');
  return colN({ w: d, h: d, al: 'c', jc: 'c', r: d / 2, tap, label, bg: bx.bg, bd: bx.bd },
    img(key, 22),
    n ? colN({ abs: [-2, -2, null, null], bg: '#ffe5484d', r: 9, p: [1, 5, 1, 5], fit: true }, tx(n > 9 ? '9+' : String(n), 11, '#ffffffff', { wt: 900 })) : null);
};
/** The Light count as the web's `.lt-chip` (hidden before any Light is earned, like the web). */
export const lightChipN = (starK: string, n: number, earned: boolean, tap: string, label: string): N | null => {
  if (!earned) return null;
  const b = cssBox('lt-chip'), t = cssText('lt-chip'), bt = cssText('b', ['lt-chip']);
  return row({ ...b, h: 30, p: [0, 11, 0, 8], gap: 6, al: 'c', fit: true, tap, label }, img(starK, 16), tx(n.toLocaleString(), t.z ?? 13, t.c ?? '#ff000000', { wt: bt.wt ?? 700 }));
};

// ---------- the surface ----------

export interface Built {
  /** Text fields placed over boxes of the tree with these ids (the kit's own field); edits come to `onField`. */
  fields?: (FieldSpec & { id: string; pad?: number })[];
  top?: N; body: N; dock?: N; bg?: string; sky?: [number, string][]; /** where the body starts scrolled on a first show (CSS px) */ at?: number; /** room under the dock (CSS px) */ dockB?: number;
  /** The body slides in from the end (1) / start (-1) side while the old one leaves (a next step). */ slide?: 1 | -1;
  /** With `slide`: the old body falls back (a third of the way, smaller, fading) under the new one, like a stack of
   *  full-screen steps (Devoted's joining steps). */ depth?: boolean;
  /** Called right before this drawing goes to the phone (a character steps in front of the picture it leaves out). */ before?: () => void;
  /** A character already standing glides to its new place and size over this many ms (it does not jump). */ glide?: number;
  /** How it comes in on its first show (default by its sid, `ENTER`). */ enter?: Enter }
type Enter = 'push' | 'up' | 'fade' | 'none';
// As the web: tab screens switch at once (kept screens shown again), a page is pushed in from the side and back out
// (dialog.fr-page's fr-push, .3s), a sheet-like page rises (sheet-up). Compositor only, on the phone's own clock.
const ENTER: Record<string, Enter> = { me: 'none', ranks: 'none', goals: 'none', 'learn-path': 'none', 'course-path': 'none', 'course-pick': 'none',
  'first-screen': 'none', onboard: 'fade', 'welcome-back': 'none', tasbih: 'up', ntmail: 'up', ntset: 'up', rkhow: 'up' };
const reduce = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
/** Taps of one tree: each id the phone sends back runs its function. */
export class Taps {
  private n = 0;
  readonly fns = new Map<string, () => void>();
  readonly actors = new Map<string, string>();
  on(fn: () => void): string { const id = `t${this.n++}`; this.fns.set(id, fn); return id; }
  /** A character's place: `code` stood there by the Stage. */
  actor(id: string, code: string, w: number, h: number, o: Partial<N> = {}): N { this.actors.set(id, code); return { t: 'a', code, w, h, id, k: `${id}:${code}`, ...o }; }
}

/** Taps whose ids carry a prefix of their own: a piece of a screen built once is kept with them and put in a later build
 *  as it is (`keepTaps`), so switching a tab never rebuilds what did not change. */
export class PartTaps extends Taps {
  private m = 0;
  constructor(private pre: string) { super(); }
  override on(fn: () => void): string { const id = `${this.pre}${this.m++}`; this.fns.set(id, fn); return id; }
}
/** A kept piece's taps (and character places) carried into this build's. */
export function keepTaps(tp: Taps, from: Taps) { for (const [k, f] of from.fns) tp.fns.set(k, f); for (const [k, c] of from.actors) tp.actors.set(k, c); }

/** Leaving a screen for one the phone is about to draw (a path step → its lesson): the screen left stays drawn, with its
 *  characters, the tab bar and the player bar (class `kit-leaving`), until `cover` (the next one starts to rise over it),
 *  and the screen itself until `up` (it is up), so it never rises over a blank page (QA runs 149 / 150 at 6x: a black
 *  page, the bars dropping first). At most 5 s each. */
let leaveHold: { cover: Promise<unknown>; up: Promise<unknown> } | null = null;
let leaveN = 0;
export function holdLeave(up: Promise<unknown>, cover: Promise<unknown> = up) {
  const cap = (p: Promise<unknown>) => Promise.race([p, new Promise((ok) => setTimeout(ok, 5000))]);
  const my = ++leaveN, cl = document.documentElement.classList;
  leaveHold = { cover: cap(cover), up: cap(up) };
  cl.add('kit-leaving'); dispatchEvent(new Event('kit-leaving'));
  void leaveHold.cover.then(() => { if (my !== leaveN) return; cl.remove('kit-leaving'); dispatchEvent(new Event('kit-leaving')); });
}

export interface Screen { paint(): void; gone(): void;
  /** Sends only a new top (built by `make`) while the screen is shown and idle, the body left as the phone has it: a pinned
   *  card changing as the list scrolls (a whole path rebuilt took ~1 s at 6x CPU); otherwise a full paint. */
  paintTop(make: (tp: Taps, L: Look) => Promise<N>): void;
  /** The same for the dock alone (the path's back-to-my-place arrow coming and going as it scrolls). */
  paintDock(make: (tp: Taps, L: Look) => Promise<N>): void;
  /** The character in `tp.actor(id)`'s place glides to the box `to` was laid in (`ms`), until the next paint puts it there. */
  moveActor(id: string, to: string, ms: number): boolean; /** where the boxes with an `id` went after each paint (CSS px of the window) */ onLaid(f: (laid: Record<string, [number, number, number, number]>) => void): void; /** the character standing in `tp.actor(id)`'s place (to play its feelings) */ actor(id: string): StageActor | undefined }
/** A screen of the phone's own that failed or is slow to build goes to the crash reports (once per screen and kind). */
const reported = new Set<string>();
/** What a screen's build still waits for (its card names), said in its slow report (Sentry "native screen slow: goals"
 *  came many times with nothing to say which card held it; QA run 140: Goals' first build took ~90 s). */
export const waitingFor = new Map<string, () => string[]>();
function report(sid: string, kind: 'slow' | 'failed', e?: unknown) {
  if (MOCK() || reported.has(`${sid}:${kind}`)) return;
  reported.add(`${sid}:${kind}`);
  const waiting = kind === 'slow' ? (waitingFor.get(sid)?.() ?? []).join(',') : '';
  if (kind === 'slow') console.warn(`[kit] ${sid} slow, waiting for: ${waiting || '?'}`);
  void import('../../errors').then((m) => m.sentry()).then((S) => {
    if (!S) return;
    const tags = { exit: 'native-screen', sid, kind, ...(waiting ? { waiting: waiting.slice(0, 190) } : {}) };
    if (e instanceof Error) S.captureException(e, { tags });
    else S.captureMessage(`native screen ${kind}: ${sid}${e ? ` ${String(e)}` : ''}`, { level: 'error', tags });
  }).catch(() => {});
}
/**
 * A screen of the phone's own: `build` writes its tree from the app's state; it is shown while `root` (the route's empty
 * screen element) is the screen shown, and painted again on the app's `events`.
 */
/** A full-screen kit surface over the others (the tasbih counter): screens under it hold their repaints until it goes. */
let coverBy: string | null = null;
export function coverKit(sid: string | null) {
  coverBy = sid;
  barAway();
  if (!sid) window.dispatchEvent(new Event('kit-uncovered'));
}
// The tab bar steps away under a full-screen kit page (tasbih, adhkar, the builder, the shop's pages), as under the web's
// dialog (Marwan 5 Dec; 7 Dec: the builder's Wear it / Buy button was hidden under the bar).
let pagesOver = 0;
function barAway() {
  const was = document.documentElement.classList.contains('kit-full'), now = !!coverBy || pagesOver > 0;
  document.documentElement.classList.toggle('kit-full', now);
  window.dispatchEvent(new Event('kit-full'));
  if (was !== now) window.dispatchEvent(new Event('bars-moved')); // the player bar steps aside under a full page
}
/** The kit pages open over the screens (overlays, the builder): a screen made before the newest of them holds its
 *  repaints until it is uncovered (QA 2026-12-07: Goals kept rebuilding under the duel page right after a start, and the
 *  page took a minute to show). What opens after a page (its own surface, a profile over it) paints as usual. */
let surfSeq = 0;
/** Which screen drew each surface id last, and the ids still sliding out before the phone lets go of them. A page opened again
 *  while it slides away (a teacher's class link tapped on the join page, a page that sends the reader back to the one before)
 *  uses the same id: the old page's late `gone` took the new page off the phone, which stayed blank ("not shown", Sentry
 *  AYAH-STUDIO-2E, 24 Dec). */
const holders = new Map<string, number>(), leavers = new Map<string, number>();
function holdSid(sid: string, born: number) {
  holders.set(sid, born);
  const t = leavers.get(sid);
  if (t === undefined) return;
  clearTimeout(t); leavers.delete(sid);
  void ui().gone({ sid }).catch(() => {}); // the old page goes now, before the new one is sent
}
const pagesAt: number[] = [];
/** A full page over the screens (it keeps its own back button and dock): the tab bar goes until it closes. */
export function pageOver(): () => void {
  pagesOver++; barAway();
  const at = surfSeq;
  pagesAt.push(at);
  // The characters of the screens under it step off the stage, which lies over every screen (Marwan 2026-12-08: Goals'
  // rival pair stood over the rival page and its score).
  const uncover = coverBelow();
  let done = false;
  return () => {
    if (done) return;
    done = true; pagesOver = Math.max(0, pagesOver - 1);
    uncover();
    const i = pagesAt.lastIndexOf(at);
    if (i >= 0) pagesAt.splice(i, 1);
    barAway();
    window.dispatchEvent(new Event('kit-uncovered'));
  };
}
const quranText = (n: N | null | undefined): boolean => !!n && (n.f === 'q' || n.f === 'a' || !!n.kids?.some(quranText));
const underPage = (born: number) => pagesAt.length > 0 && born <= pagesAt[pagesAt.length - 1];
// A full-page screen opened over others (the builder, the shop, the room): the characters of the screens under it step
// off until it closes (Marwan 2026-12-05: the Me page's character stayed on top of the builder's).
let serial = 0;
const covers = new Set<number>();
export function coverBelow(): () => void {
  const at = ++serial;
  covers.add(at);
  window.dispatchEvent(new Event('kit-cover'));
  return () => { if (covers.delete(at)) window.dispatchEvent(new Event('kit-cover')); };
}

// The main screens as they were last drawn, kept on the phone (localStorage `kitSnap:{sid}`, this device only): shown in the
// first frame after a fresh start while the screen is built again. Only when every picture in it is still on the phone.
const SNAP = new Set(['learn-path', 'course-path', 'goals', 'me', 'ranks', 'news', 'notifications', 'shop', 'hifz-shelf', 'page-map']);
const snapTag = (dark: boolean) => `${typeof __BUILD__ === 'string' ? __BUILD__ : ''}|${document.documentElement.lang}|${dark ? 1 : 0}|${innerWidth}`;
function imgsIn(n: N | undefined, out: string[]) { if (!n) return; if (n.img) out.push(n.img); for (const k of n.kids ?? []) imgsIn(k, out); }
async function readSnap(sid: string, dark: boolean): Promise<Omit<Surface, 'sid'> | null> {
  if (!SNAP.has(sid)) return null;
  try {
    const raw = localStorage.getItem(`kitSnap:${sid}`);
    if (!raw) return null;
    const o = JSON.parse(raw) as { tag: string; s: Omit<Surface, 'sid'> };
    if (o.tag !== snapTag(dark)) return null;
    await loadKept();
    const imgs: string[] = [];
    imgsIn(o.s.top, imgs); imgsIn(o.s.body, imgs); imgsIn(o.s.dock, imgs);
    // Shown even when a few pictures are not on the phone yet (they come in with the fresh build): a screen with a gap
    // where a picture goes beats a blank one (QA 2026-12-07: Goals blank for 15 s after a restart).
    return !imgs.length || imgs.filter(hasArt).length >= imgs.length / 2 ? o.s : null;
  } catch { return null; }
}
const snapT = new Map<string, number>();
function saveSnap(sid: string, dark: boolean, s: Surface) {
  if (!SNAP.has(sid) || MOCK()) return;
  clearTimeout(snapT.get(sid));
  snapT.set(sid, window.setTimeout(() => {
    try {
      const { sid: _s, x: _x, y: _y, op: _o, ...rest } = s;
      const raw = JSON.stringify({ tag: snapTag(dark), s: rest });
      if (raw.length < 600_000) localStorage.setItem(`kitSnap:${sid}`, raw); else localStorage.removeItem(`kitSnap:${sid}`);
    } catch { /* full: shown fresh next time */ }
  }, 2500));
}
/** When the address last changed (a tap on a tab or a link): a screen's open time counts from here (perfBudget). */
let navAt = performance.now();
// The screen being left no longer counts as shown: its pictures still waiting (a collection's 20 stills) go behind the
// next screen's, which shownFirst marks once it reaches the phone; until then only those of a screen shown are made
// (QA run 512: a costume stage opened 6 s after the collection took 2.8 s, the collection's stills encoded in between).
const __pm = (n: string) => { const g = globalThis as { __csProbe?: { m: [string, number][] } }; g.__csProbe?.m.push([n, Math.round(performance.now())]); };
addEventListener('hashchange', () => { __pm('hash:' + location.hash + ':q' + drawQ.length + ':d' + drawing + ':o' + opening); navAt = performance.now(); shownJobs = new Set(); touched(); });
function opened(sid: string) {
  if (MOCK()) return;
  const ms = performance.now() - navAt;
  navAt = Infinity; // once per change of address
  if (ms > 0) void import('../../speedBudget').then((m) => m.perfBudget('screen', sid, ms)).catch(() => {});
}
/** The phones' scroll ends where the body ends, behind the dock: a dock made with this has its page leave room for it, so
 *  the last thing on the page can always be scrolled clear of the buttons (Family's last choice of age lay behind them). */
const roomy = new WeakSet<N>();
export const keepsRoom = (dock: N): N => { roomy.add(dock); return dock; };
let cx: CanvasRenderingContext2D | null = null;
function bodyOf(b: Built): N {
  if (!b.dock || !roomy.has(b.dock) || !(cx ??= document.createElement('canvas').getContext('2d'))) return b.body;
  return colN({ gap: 0 }, b.body, colN({ k: 'room', h: Math.ceil(lay(b.dock, innerWidth, canvasMeasure(cx), dir() === 'rtl').h) }));
}
export function surface(sid: string, root: HTMLElement, build: (t: Taps, L: Look) => Promise<Built>, events: string[],
  onField?: (fid: string, value: string, submit: boolean) => void): Screen {
  const born = ++surfSeq;
  if (!MOCK()) watchTouches();
  let hadFields = false, held = false, warmed = false, warm: { t: Taps; b: Built; at: number; dark: boolean } | null = null;
  const laidFns: ((l: Record<string, [number, number, number, number]>) => void)[] = [];
  let shown = false, building = false, again = false, gone = false, taps = new Taps(), laidSig = '', entered: Enter | null = null;
  // Put away while the phone keeps its tree (a tab left for another): it comes back with `keep`, nothing sent again.
  let parked: { dark: boolean; w: number } | null = null;
  const park = () => { parked = { dark: look().dark, w: innerWidth }; return ui().hide({ sid }).catch(() => {}); };
  const actors = new Map<string, StageActor & { code?: string }>();
  const away = () => !root.isConnected || root.classList.contains('screen-kept') || root.classList.contains('screen-warm');
  // the characters standing in the dock itself (never cut by it)
  let dockIds = new Set<string>();
  const idsOf = (n: N | null | undefined, out: Set<string>) => { if (!n) return out; if (n.id) out.add(n.id); for (const k of n.kids ?? []) idsOf(k, out); return out; };
  const surfaceOf = (b: Built, L: Look): Surface => (dockIds = idsOf(b.dock, new Set()), { sid, x: 0, y: 0, w: innerWidth, h: 0, scroll: true, bg: b.bg ?? L.bg, top: b.top ? { ...b.top, id: b.top.id ?? '__top' } : undefined, body: bodyOf(b), dock: b.dock ? { ...b.dock, id: b.dock.id ?? '__dock' } : undefined, dockB: b.dockB ?? 0, at: b.at,
    grad: b.sky ? { y0: 0, y1: Math.max(innerHeight, 1200), stops: b.sky } : undefined });
  async function paint() {
    if (gone) return;
    if (building) { again = true; return; }
    if (shown && ((coverBy && coverBy !== sid) || underPage(born))) { held = true; return; }
    building = true;
    let holding = false;
    try {
      if (away() && !shown && !warmed && root.closest('[data-warm]')) {
        // Built ahead, unseen (main.ts prebuild): the tree is made once so its pictures are drawn and cached and its code
        // loaded; nothing reaches the phone until the screen is shown.
        warmed = true;
        if (!MOCK()) await uiFont().catch(() => {});
        await openDone(); // a screen being opened goes first
        if (gone || shown || !away()) return void (warmed = false);
        const wt = new Taps(), wl = look();
        const wb = await build(wt, wl).catch(() => null);
        // Kept for its first show (same look): the tap shows it at once; a fresh build follows.
        if (wb) warm = { t: wt, b: wb, at: Date.now(), dark: wl.dark };
        // …and sent to the phone already, unseen and put away at once: the tap only brings it back (`keep`), the way a
        // tab visited before comes back (QA 12 Dec: cold Learn and Me took 250-600 ms to send and lay out at 6x).
        if (wb && !MOCK()) await openDone();
        if (wb && !MOCK() && !gone && !shown && away() && root.isConnected && !quranText(wb.body) && !quranText(wb.top)) {
          const res = await ui().show({ ...surfaceOf(wb, wl), op: 0, dpr: dpr(), rtl: dir() === 'rtl' }).catch(() => null);
          if (res && !gone && !shown) {
            await ui().hide({ sid }).catch(() => {});
            parked = { dark: wl.dark, w: innerWidth };
            taps = wt; topId = wb.top?.id ?? '__top'; lastLaid = res.laid ?? {}; entered = 'none';
          } else if (res && gone) void ui().hide({ sid }).catch(() => {});
        }
        return;
      }
      if (away() && leaving) return; // (QA run 153: a black page between the path and its lesson)
      if (away()) { kitHidden(sid); if (shown) { shown = false; await park(); } if (hadFields) { placeFields(sid, {}, []); hadFields = false; } hideActors(); return; }
      if (!shown) __pm(`paint:${sid}`);
      if (!shown) { holdSid(sid, born); holding = true; holdDraws(true); }
      // A tab screen left earlier: the phone still holds it, so it shows in the first frame (QA 12 Dec: warm Me and Learn
      // read their snapshot and sent the whole tree again on every return). The fresh build below then sends what changed.
      if (!shown && parked && !MOCK()) {
        const p = parked;
        parked = null;
        const kept = p.dark === look().dark && p.w === innerWidth ? await ui().show({ sid, keep: true }).catch(() => null) : null;
        if (kept && (gone || (away() && !leaving))) { if (!gone) await park(); return; }
        if (kept) {
          shown = true; opened(sid);
          kitShown(sid, root);
          (globalThis as { __uiAt?: number }).__uiAt = performance.now();
          lastLaid = kept.laid ?? lastLaid;
          laidSig = ''; place(lastLaid);
        }
      }
      // Only the interface face (Nunito, or the Arabic one) is waited for here; the Quran faces only by a tree that writes
      // in them, below (all five took seconds after a restart on a slow phone: QA 2026-12-07).
      if (!MOCK()) await uiFontFor(dir() === 'rtl' ? ['Nunito', 'ArabicUI', 'ArabicUI-b'] : ['Nunito']).catch(() => {});
      if (!shown) __pm(`font:${sid}`);
      const L = look();
      // Shown at once from what was built ahead however long ago (a fresh build follows): a tab first opened after a few
      // minutes was built from nothing again (Marwan 2026-12-05: "I don't want to wait 1 to 2 seconds even the first time").
      const w0 = !shown && warm && warm.dark === L.dark ? warm : null;
      warm = null;
      // Nothing built ahead: the screen as it was last time (kept on the phone, its pictures too) shows in the first frame,
      // and the fresh one replaces it as soon as it is built (Marwan 2026-12-07: "like Duolingo, from the phone's memory").
      if (!shown && !w0 && !MOCK()) {
        const snap = await readSnap(sid, L.dark);
        if (snap && !gone && !away() && !shown) {
          await ui().show({ ...snap, sid, x: 0, y: 0, dpr: dpr(), rtl: dir() === 'rtl' }).catch(() => null);
          shown = true; entered = 'none'; opened(sid);
          kitShown(sid, root);
          (globalThis as { __uiAt?: number }).__uiAt = performance.now();
        }
      }
      if (gone) return;
      const t = w0 ? w0.t : new Taps();
      const t0 = performance.now();
      const slow = window.setTimeout(() => report(sid, 'slow'), 8000);
      if (!shown) __pm(`build:${sid}`);
      const b = w0 ? w0.b : await build(t, L).finally(() => clearTimeout(slow));
      if (!shown) __pm(`built:${sid}:q${drawQ.length}:d${drawing}`);
      if (w0) { clearTimeout(slow); again = true; } // shown from what was built ahead; built fresh right after
      if (MOCK()) (globalThis as { __buildMs?: number[] }).__buildMs?.push(performance.now() - t0); // benches
      // The Quran faces (sent after the interface ones, seconds on a slow phone after a start) are waited for only by a
      // tree that writes in them: a page of plain words opened then showed after a minute (QA 2026-12-07, the duel page).
      if (!MOCK() && (quranText(b.body) || quranText(b.top) || quranText(b.dock))) {
        const f0 = performance.now();
        await uiFont().catch(() => {});
        if (performance.now() - f0 > 3000) console.warn(`[kit] ${sid} waited ${Math.round(performance.now() - f0)} ms for the Quran faces`);
      }
      if (gone || away()) return;
      taps = t;
      topId = b.top?.id ?? '__top';
      if (b.fields?.length) outlineFields(b.body, new Set(b.fields.map((f) => f.id)), L.outline, L.accent);
      const s: Surface = { ...surfaceOf(b, L), at: shown ? undefined : b.at };
      const enter: Enter = entered === null && !reduce() ? (b.enter ?? ENTER[sid] ?? 'push') : 'none';
      const side = dir() === 'rtl' ? -1 : 1;
      if (!shown && enter === 'push') s.x = side * innerWidth;
      if (!shown && (enter === 'fade' || enter === 'up')) s.op = 0; // never one opaque frame before the move (QA run 153)
      if (shown) b.before?.();
      if (!shown) __pm(`show:${sid}`);
      const res = shown ? await ui().update(b.slide ? { ...s, slide: b.slide, ...(b.depth ? { depth: true } : {}) } : s) : await ui().show({ ...s, dpr: dpr(), rtl: dir() === 'rtl' });
      if (__pm) __pm(`${shown ? 'updated' : 'shown'}:${sid}`);
      if (gone) return; // left while the phone was drawing it: nothing more is sent to a page already taken away
      if (!shown) opened(sid);
      if (!shown && entered === null) {
        entered = enter;
        if (enter === 'push') void ui().move({ sid, x: 0, ms: 300 }).catch(() => {});
        else if (enter === 'fade') { void ui().move({ sid, op: 1, ms: 320, ease: 'css' }).catch(() => {}); }
        else if (enter === 'up') { await ui().move({ sid, y: 24, op: 0, ms: 0 }).catch(() => {}); void ui().move({ sid, y: 0, op: 1, ms: 260 }).catch(() => {}); }
      }
      shown = true;
      if (!covered()) shownFirst(s);
      kitShown(sid, root);
      (globalThis as { __uiAt?: number }).__uiAt = performance.now(); // when a screen last reached the phone (the emulator check)
      if (!w0) saveSnap(sid, L.dark, s);
      topSeq++; dockSeq++; // a top or dock sent by paintTop / paintDock before this paint is older than this one
      lastLaid = res?.laid ?? {};
      place(lastLaid, b.glide ?? 0);
      for (const f of laidFns) f(res?.laid ?? {});
      window.dispatchEvent(new CustomEvent('kit-laid', { detail: { sid, laid: res?.laid ?? {} } })); // the guide's holes
      if (b.fields || hadFields) { placeFields(sid, res?.laid ?? {}, b.fields ?? []); hadFields = !!b.fields?.length; }
    } catch (e) { console.warn('native screen', sid, e); report(sid, 'failed', e); } finally {
      if (holding) holdDraws(false);
      building = false;
      if (again) { again = false; void paint(); }
    }
  }
  let topId = '__top';
  function place(laid: Record<string, [number, number, number, number]>, glide = 0) {
    // never on a screen just left: its characters stepped off with it (Marwan 2026-12-07: Goals' character flashed over
    // the mushaf after Read)
    if (underSheet || underMoment || covered() || away() || gone) { hideActors(); return; }
    const sig = JSON.stringify([laid, [...taps.actors]]);
    if (sig === laidSig) return;
    laidSig = sig;
    for (const [id, a] of actors) if (!taps.actors.has(id) || !laid[id]) { a.hide(); actors.delete(id); }
    for (const [id, code] of taps.actors) {
      const at = laid[id];
      if (!at) continue;
      let a = actors.get(id);
      const had = !!a && a.code === code;
      if (!a || a.code !== code) {
        a?.hide();
        a = stageActor(`nui-${sid}`, code, at[2]) ?? undefined;
        if (!a) continue;
        a.code = code;
        actors.set(id, a);
      }
      // Drawn only below the screen's top bar: a character scrolled up under it is cut there, never over the back button
      // (Marwan 2026-12-05, the streak page).
      const tb = laid[topId];
      // A character that is part of the top itself (the onboarding's question steps) is never cut by it (Marwan 5 Dec).
      const inTop = !!tb && at[1] < tb[1] + tb[3] && at[1] + at[3] > tb[1];
      // and only above the dock: a character scrolled down behind it is cut there, never over its buttons (the path's
      // questions, rig run 356)
      const dk = dockIds.has(id) ? undefined : laid.__dock, y0 = tb && !inTop ? tb[1] + tb[3] : 0, y1 = dk && dk[3] > 0 ? dk[1] : innerHeight;
      a.pin(true, (tb && !inTop) || dk ? { x: 0, y: y0, w: innerWidth, h: Math.max(0, y1 - y0) } : null);
      a.place({ x: at[0], y: at[1], w: at[2], h: at[3] }, had ? glide : 0);
    }
  }
  const hideActors = () => { actors.forEach((a) => a.hide()); actors.clear(); laidSig = ''; };
  // Left for a screen the phone is about to draw (holdLeave): kept drawn, never put away by a repaint, until that one is up.
  let leaving = false;
  // A kit sheet over this screen: its characters (on the Stage, above all screens) step off until the sheets are gone.
  const mine = ++serial;
  const covered = () => [...covers].some((c) => c > mine);
  let wasCovered = false;
  const onCover = () => {
    const now = covered();
    if (now === wasCovered) return;
    wasCovered = now;
    if (now) hideActors(); else if (shown && !gone) { laidSig = ''; place(lastLaid); }
  };
  window.addEventListener('kit-cover', onCover);
  let underSheet = sheetsOpen > 0, lastLaid: Record<string, [number, number, number, number]> = {};
  const onSheets = (e: Event) => {
    const now = (e as CustomEvent<number>).detail > 0;
    if (now === underSheet) return;
    underSheet = now;
    if (now) hideActors(); else if (shown && !gone) place(lastLaid);
  };
  window.addEventListener('kit-sheets', onSheets);
  // A native moment (a chest, a streak…) over this screen: the same, its characters step off until it has gone.
  let underMoment = false;
  const onMoment = (e: Event) => {
    const now = (e as CustomEvent<number>).detail > 0;
    if (now === underMoment) return;
    underMoment = now;
    if (now) hideActors(); else if (shown && !gone) { laidSig = ''; place(lastLaid); }
  };
  window.addEventListener('kit-moment', onMoment);
  let timer = 0;
  const soon = () => { clearTimeout(timer); timer = window.setTimeout(() => void paint(), 60); };
  events = [...events, 'kit-art'];
  for (const e of events) window.addEventListener(e, soon);
  const uncovered = () => { if (held) { held = false; soon(); } };
  window.addEventListener('kit-uncovered', uncovered);
  // Shown: painted now (a screen built ahead goes straight to the phone), not after the 60 ms of `soon`.
  root.addEventListener('screen-shown', () => { clearTimeout(timer); void paint(); });
  // Left (another tab or page): its characters step off in this very task, and the surface hides now, not 60 ms later.
  // Hidden at once even while a build is running (it waited for that build: on an old phone Goals stayed over Ranks for a
  // minute, QA 2026-12-07); a build that ends meanwhile sees the screen away and shows nothing.
  root.addEventListener('screen-hidden', () => {
    clearTimeout(timer);
    const leave = () => {
      if (building && away() && !gone) { kitHidden(sid); if (shown) { shown = false; void park(); } if (hadFields) { placeFields(sid, {}, []); hadFields = false; } }
      void paint();
    };
    // Left for a screen the phone is about to draw (a path step → its lesson): this one stays drawn under it until it is up.
    const hold = leaveHold; leaveHold = null;
    if (hold) { leaving = true; void hold.cover.then(() => { if (away()) hideActors(); }); void hold.up.then(() => { leaving = false; leave(); }); } else { hideActors(); leave(); }
  });
  const mq = matchMedia('(prefers-color-scheme: dark)');
  mq.addEventListener('change', soon);
  let off: { remove: () => void } | null = null;
  void ui().addListener('tap', (e) => { if (e.sid === sid) taps.fns.get(String(e.tap ?? e.a ?? (e as { i?: string }).i))?.(); })
    .then((h) => { if (gone) h.remove(); else off = h; }).catch(() => {});
  let offH: { remove: () => void } | null = null;
  void ui().addListener('hold', (e) => { if (e.sid === sid) taps.fns.get(String(e.tap ?? e.a ?? (e as { i?: string }).i))?.(); })
    .then((h) => { if (gone) h.remove(); else offH = h; }).catch(() => {});
  let offF: { remove: () => void } | null = null;
  if (onField) void ui().addListener('field', (e) => { if (e.sid === sid) onField(e.fid, e.value, e.submit); })
    .then((h) => { if (gone) h.remove(); else offF = h; }).catch(() => {});
  void paint();
  let topSeq = 0, dockSeq = 0, topN = 0;
  async function paintTop(make: (tp: Taps, L: Look) => Promise<N>, part: 'top' | 'dock' = 'top') {
    if (gone) return;
    if (!shown || building || held || away()) { soon(); return; }
    const seq = () => (part === 'top' ? topSeq : dockSeq);
    const my = part === 'top' ? ++topSeq : ++dockSeq, tp = new PartTaps(`pt${++topN}:`), L = look();
    try {
      const n = await make(tp, L);
      if (gone || my !== seq() || building || away()) { if (!gone && my === seq()) soon(); return; }
      keepTaps(taps, tp); // its buttons answer like the rest of the screen's
      if (part === 'dock') dockIds = idsOf(n, new Set());
      const res = await ui().update({ sid, [part]: { ...n, id: n.id ?? (part === 'top' ? topId : '__dock') } } as unknown as Surface);
      if (gone || my !== seq()) return;
      lastLaid = res?.laid ?? lastLaid;
      for (const f of laidFns) f(lastLaid);
    } catch (e) { console.warn('native screen', part, sid, e); soon(); }
  }
  return {
    paint: soon,
    paintTop: (make) => { void paintTop(make); },
    paintDock: (make) => { void paintTop(make, 'dock'); },
    moveActor: (id, to, ms) => { const a = actors.get(id), r = lastLaid[to]; if (!a || !r || gone) return false; a.place({ x: r[0], y: r[1], w: r[2], h: r[3] }, ms); return true; },
    onLaid: (f) => { laidFns.push(f); },
    actor: (id) => actors.get(id),
    gone() {
      gone = true;
      clearTimeout(timer);
      for (const e of events) window.removeEventListener(e, soon);
      window.removeEventListener('kit-uncovered', uncovered);
      window.removeEventListener('kit-sheets', onSheets); window.removeEventListener('kit-moment', onMoment); window.removeEventListener('kit-cover', onCover);
      mq.removeEventListener('change', soon);
      off?.remove();
      offF?.remove();
      offH?.remove();
      hideActors();
      if ((holders.get(sid) ?? born) !== born) return; // a newer page of the same name is on the phone: it stays
      holders.delete(sid);
      if (hadFields) placeFields(sid, {}, []);
      kitHidden(sid);
      // Pushed back out the way it came (or sunk away), then gone.
      if (shown && (entered === 'push' || entered === 'up') && !reduce()) {
        const side = dir() === 'rtl' ? -1 : 1;
        void ui().move(entered === 'push' ? { sid, x: side * innerWidth, ms: 240 } : { sid, y: 24, op: 0, ms: 180 }).catch(() => {});
        leavers.set(sid, window.setTimeout(() => { leavers.delete(sid); void ui().gone({ sid }).catch(() => {}); }, entered === 'push' ? 250 : 190));
      } else void ui().gone({ sid }).catch(() => {});
    },
  };
}

// ---------- the web's own CSS (tokens.ts): a piece named by its web classes, never hand-typed numbers ----------
/** Text as the stylesheet sets it for `cls` inside `within` (font size, weight, colour, line height, spacing). */
export const cssT = (s: string, cls: string, within: string[] = [], o: Partial<N> = {}) => txt(s, { ...cssText(cls, within), ...o });
/** A box as the stylesheet draws it for `cls` inside `within` (background, radius, padding, border, edge, gap). */
export const cssB = (cls: string, within: string[] = [], o: Partial<N> = {}): Partial<N> => ({ ...cssBox(cls, within), ...o });
/** The web's `.topbar` (round .icon-btn back, .brand with its h1 and p.muted, then `acts`), from the stylesheet, under the
 *  phone's status bar, with its bottom line. */
export function cssTopbar(L: Look, back: { key: string; tap: string; label: string } | null, title: string, sub: string, ...acts: (N | null)[]): N {
  const TB = ['screen', 'topbar'], bar = cssBox('topbar', ['screen']), bp = bar.p ?? [10, 16, 10, 16];
  const [bw, bh] = back ? sizeOf('icon-btn back-btn', TB) : [0, 0];
  return colN({ bg: L.bg, gap: 0 },
    row({ ...bar, p: [bp[0] + safeTop(), bp[1], bp[2], bp[3]] },
      back ? row({ ...cssBox('icon-btn back-btn', TB), w: bw, h: bh, r: bw / 2, jc: 'c', al: 'c', tap: back.tap, label: back.label }, { t: 'i', img: back.key, w: 22, h: 22 }) : null,
      colN({ grow: 1, gap: 0 },
        cssT(title, '<h1>', [...TB, 'brand'], { ln: 1 }),
        sub ? cssT(sub, '<p> muted', [...TB, 'brand'], { ln: 2 }) : null),
      ...acts),
    colN({ h: 1, bg: L.line }));
}
/** Pieces of the web's sheets (`dialog.sheet.bottom`), from the stylesheet: the head's h2, a `.menu-item` row (an
 *  optional icon in `.mi-ic`, or kids of its own), a `.chip`, and a `p.muted.small` line. */
export const SHEET = ['sheet bottom'];
export const cssSheetTitle = (s: string) => cssT(s, '<h2>', [...SHEET, 'sheet-head'], { ln: 2 });
export const cssNote = (s: string) => cssT(s, '<p> muted small', SHEET);
export function cssMenuItem(label: string, tap: string, o: { icon?: string; k?: string; cls?: string; kids?: (N | null)[] } = {}): N {
  const cls = o.cls ?? 'menu-item', M = [...SHEET, 'menu'];
  return row({ ...cssBox(cls, M), k: o.k, tap, label },
    o.icon ? row({ ...cssBox('mi-ic', [...M, cls]), fit: true }, { t: 'i', img: o.icon, w: 20, h: 20 }) : null,
    ...(o.kids ?? [cssT(label, cls, M, { grow: 1, ln: 2 })]));
}
export function cssChip(label: string, tap: string, on: boolean, within: string[] = SHEET, o: Partial<N> & { cls?: string } = {}): N {
  const { cls: extra, ...rest } = o;
  const cls = `chip${extra ? ` ${extra}` : ''}${on ? ' on' : ''}`;
  o = rest;
  return row({ ...cssBox(cls, within), fit: true, tap, label, ...o, ...(o.fit === false ? { jc: 'c' as const } : {}) }, cssT(label, cls, within, { ln: 1, lh: undefined }));
}

/** A sign-in invitation as Duolingo makes it: three friends' discs round the user's character, a bold line, what it
 *  adds, and one chunky full-width button. */
export async function signInHero(tp: Taps, L: Look, o: { k: string; title: string; sub?: string; label: string; tap: string; code?: string | null; dark?: boolean }): Promise<N> {
  const DISC = ['#ff12a594', '#ffff6b4a', '#ff6c5ce7'];
  const [usK, flK, stK] = await Promise.all([iconArt('user', 26, '#ffffffff'), iconArt('flame', 16, '#ffffffff'), iconArt('star', 16, '#ffffffff')]);
  const disc = (c: string, x: number, y: number, s: number, badge?: [string, string]) => colN({ abs: [y, null, null, x], w: s, h: s, r: s / 2, al: 'c', jc: 'c', bg: c, edge: [4, mix(c, '#ff000000', 0.7)], bd: [3, L.card] },
    img(usK, Math.round(s * 0.5)),
    badge ? colN({ abs: [-6, -6, null, null], w: 24, h: 24, r: 12, al: 'c', jc: 'c', bg: badge[1], bd: [2, L.card] }, img(badge[0], 14)) : null);
  const bb = cssBox('primary brand-btn'), bt = cssText('primary brand-btn');
  const W = 220;
  return colN({ k: o.k, gap: 10, p: [22, 18, 20, 18], r: 24, bg: L.card, g: { a: 180, s: [[0, mix(L.accent, L.card, 0.14)], [1, L.card]] }, bd: [2, L.line], edge: [5, L.line] },
    row({ jc: 'c' }, colN({ w: W, h: 116 },
      disc(DISC[1], 8, 30, 58, [flK, '#ffff8a1c']), disc(DISC[2], W - 66, 30, 58, [stK, '#ffe9a514']),
      o.code ? colN({ abs: [0, null, null, W / 2 - 46], w: 92, h: 116 }, tp.actor(`${o.k}-me`, o.code, 92, 116)) : disc(DISC[0], W / 2 - 40, 10, 80))),
    tx(o.title, 20, L.text, { wt: 900, ta: 'c' }),
    o.sub ? tx(o.sub, 14, L.muted, { wt: 500, ta: 'c' }) : null,
    colN({ ...bb, minH: 50, p: [13, 18, 13, 18], r: bb.r ?? 16, al: 'c', jc: 'c', tap: o.tap, label: o.label }, tx(o.label, 17, bt.c ?? '#ffffffff', { wt: 900, f: bt.f })));
}
