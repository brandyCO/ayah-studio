// The reader's bars in the phone's own code (owner 2026-12-02: "make literally everything native"; rules in
// docs/native.md): the drop-down title bar with the Today lines, the selection bar and the Listen player bar. Each is a
// tree of the one native screen kit (./nativeUi.ts) built here from a plain model the reader / player hands over (what
// it says, which actions it offers) and the theme's colours; the phone lays it out, draws it, slides it and presses it.
// A tap runs the action's own function. The web page builds no bar of its own then; only if the phone refuses does the
// caller put the page's bars back (reported to Sentry).
import { Ui, uiOn, uiFontFor, art, colN, row, txt, artN, lay, canvasMeasure, safe, textScale, type N } from './nativeUi';
import { icon as svgIcon, hasIcon } from '../ui/icons';
import { cssBox, cssWH, cssText, tok } from './tokens';
import { dir } from '../i18n';
import '../i18n/late'; // the English strings outside the first page

/** An action on a bar: a round icon button, a chip, the brand button (Make a reel). */
export interface Act { label: string; icon?: string; text?: string; sub?: string; cls?: string; on(): void }
/** A Today line: its icon and words, where a tap goes, and its own buttons (inline: round ones on the same row). */
export interface TodayLine { icon: string; text: string; sub?: string; on(): void; acts?: Act[]; inline?: boolean }
export interface TopModel { title: string; sub: string; back: Act; acts: Act[]; today: TodayLine[]; stats?: import('../ui/readStats').ReadStats; close?: () => void; main?: Act[] }
export interface SelModel { label: string; est: string; clear: Act; acts: Act[]; chips: Act[]; reel: Act }
export interface PlayerModel { ref: string; who: Act; loading: boolean; playing: boolean; prev: Act; play: Act; next: Act; follow: Act | null; more: Act; close: Act }

// —— The look: every colour, size, radius, edge and text from the web's own stylesheet (tokens.ts), so the phone draws
// exactly what styles.css says for .mushaf-bar, .selbar, .player, .icon-btn, .chip and .primary in this theme and mode.
const tap0 = () => tok('tap', 'n') || 44;

// —— Pieces ——
type Tap = (f: () => void) => string;
let mock = false;
/** Benches: icons as art keys only (no phone to send them to). */
export const mockIcons = () => { mock = true; };
/** An icon of the app's set as art in a colour, sent once; a name that is no icon is written as a glyph. */
export async function ic(name: string, size: number, color: string): Promise<N> {
  if (!hasIcon(name)) return txt(name, { z: size, wt: 700, c: color, ln: 1 });
  const key = `ic:${name}:${size}:${color}`;
  if (mock) return artN(key, size, size);
  return (await art(key, svgIcon(name, size), size, size, `#${color.slice(3)}`)) ? artN(key, size, size) : txt('•', { z: size, c: color });
}
/** A round .icon-btn as the CSS draws it inside `within` (the bar's own rules: the Read bar's glass, the player's play). */
async function iconBtn(a: Act, tap: Tap, cls: string, within: string[], isz = 20): Promise<N> {
  const size = cssWH(cls, within)[0] || tap0(), b = cssBox(cls, within), t = cssText(cls, within), c = t.c ?? '#ff1f2328';
  return row({ tap: tap(a.on), label: a.label, w: size, h: size, jc: 'c', ...b, r: size / 2, p: undefined, gap: undefined, minH: undefined },
    a.icon ? await ic(a.icon, isz, c) : txt(a.text ?? '', { ...t, lh: undefined, ln: 1 }));
}
/** A .chip (or .primary) with its text, as the CSS draws it inside `within`. */
async function cssChip(a: Act, tap: Tap, cls: string, within: string[], o: Partial<N> = {}): Promise<N> {
  const b = cssBox(cls, within), t = cssText(cls, within);
  return row({ tap: tap(a.on), label: a.label, jc: 'c', ...b, ...o },
    a.icon ? await ic(a.icon, 18, t.c ?? '#ff1f2328') : null, txt(a.text ?? a.label, { ...t, ln: 1 }));
}

// —— The three bars ——
/** The page's own copy of the fonts, so the measures here are the phone's (the title's fit, the bar's height). */
export const fontsIn = () => Promise.all(['900 19px Nunito', '700 15px Nunito', '600 14px Nunito'].map((f) => document.fonts.load(f))).catch(() => []);
/** The surah name always whole, as the web's title does it (mushaf.ts fitTitle): it shrinks to fit, down to 14 px,
 *  then takes two lines (`.brand h1.wrap`). */
function titleText(s: string, room: number): N {
  const one = cssText('<h1>', ['mushaf-bar', 'brand']), two = cssText('<h1> wrap', ['mushaf-bar', 'brand']);
  cx ??= document.createElement('canvas').getContext('2d');
  let z = one.z ?? 19;
  if (cx) {
    cx.font = `${one.wt} ${z * textScale()}px Nunito, ArabicUI, sans-serif`; // (the phone draws it at the kit's text size)
    const w = cx.measureText(s).width;
    if (w > room) z = Math.floor(z * room / w * 10) / 10;
  }
  return z >= 14 ? txt(s, { ...one, z, lh: undefined, ln: 1 }) : txt(s, { ...two, z: 14, lh: 14 * ((two.lh ?? 20.9) / (two.z ?? 19)), ln: 2 });
}
async function topTree(m: TopModel, tap: Tap): Promise<N> {
  const bar = cssBox('mushaf-bar'), gap = bar.gap ?? 8, B = ['mushaf-bar'];
  const sub = cssText('muted', B), item = cssBox('today-item', B), itemT = cssText('today-item', B), subT = cssText('today-sub', B);
  const n = m.acts.length + 1, pad = bar.p ?? [10, 12, 10, 12], room = innerWidth - pad[1] - pad[3] - (tap0() + gap) * n;
  const head = row({ gap },
    await iconBtn(m.back, tap, 'icon-btn', B, 20),
    colN({ grow: 1, gap: 0 },
      titleText(m.title, room),
      m.sub ? txt(m.sub, { ...cssText('<p> muted', ['mushaf-bar', 'brand']), lh: undefined, c: sub.c, ln: 2 }) : null),
    ...await Promise.all(m.acts.map((a) => iconBtn(a, tap, 'icon-btn', B, 20))));
  const lines: N[] = [];
  const stats = m.stats ? await statsRow(m.stats, tap, m.close) : null;
  // Listen and Memorise, the two big buttons (.mb-main .mb-big): half the width each, icon and words centred
  // Three (Listen, Memorise, Recite): each a tile, icon over its word (.mb-main.three)
  const three = (m.main?.length ?? 0) > 2, MB = ['mushaf-bar', three ? 'mb-main three' : 'mb-main'], mainB = cssBox(MB[1], ['mushaf-bar']);
  const main = m.main?.length ? row({ gap: mainB.gap ?? 10, p: [4, 0, 0, 0] }, ...await Promise.all(m.main.map(async (a, i) => {
    const cls = a.cls ?? (i ? 'mb-big mb-memo' : 'mb-big mb-listen'), b = cssBox(cls, MB), tt = cssText(cls, MB), st = cssText('mb-big-t small', [...MB, cls]), [, mh] = cssWH(cls, MB);
    const words = a.sub ? colN({ gap: 0, al: 'c' }, txt(a.text ?? a.label, { ...tt, ta: 'c', ln: 2 }), txt(a.sub, { ...st, c: st.c ?? tt.c, ta: 'c', ln: 2 }))
      : txt(a.text ?? a.label, { ...tt, ta: 'c', ln: 1 });
    const icon = a.icon ? await ic(a.icon, 22, tt.c ?? '#ff0b6f63') : null;
    if (three) return colN({ ...b, minH: mh || b.minH, grow: 1, jc: 'c', al: 'c', gap: b.gap ?? 2, tap: tap(a.on), label: a.label }, icon, words);
    return row({ ...b, minH: mh || b.minH, grow: 1, jc: 'c', al: 'c', gap: b.gap ?? 8, tap: tap(a.on), label: a.label }, icon, words);
  }))) : null;
  for (const it of m.today) {
    const main = row({ tap: tap(it.on), label: it.text, grow: 1, ...item, gap: item.gap ?? 10 },
      await ic(it.icon, 18, itemT.c ?? '#ffffffff'),
      colN({ grow: 1, gap: 2 }, txt(it.text, { ...itemT, lh: undefined, ln: it.inline ? 1 : 2 }), it.sub ? txt(it.sub, { ...subT, ln: 2 }) : null));
    if (!it.acts?.length) lines.push(main);
    else if (it.inline) lines.push(row({ gap: 6 }, main, ...await Promise.all(it.acts.map((a) => iconBtn(a, tap, 'today-ico', B, 18)))));
    else {
      const act = cssBox('today-actions', B);
      const chips = await Promise.all(it.acts.map((a) => cssChip({ ...a, icon: undefined }, tap, 'chip', ['mushaf-bar', 'today-actions'])));
      lines.push(colN({ gap: 6 }, main, row({ gap: act.gap ?? 6, wrap: true, p: act.p }, ...chips)));
    }
  }
  return colN({ ...bar, p: [Math.max(pad[0], safe().t), pad[1], pad[2], pad[3]], gap: 6, minH: undefined },
    head, stats, main, lines.length ? colN({ gap: cssBox('today', B).gap ?? 2 }, ...lines) : null);
}
/** The streak, Light and lamps strip (.mb-stats, readStats.ts): the same pills the page's bar draws, from the same numbers. */
/** The streak / Light / lamps strip (.mb-stats): spread across the Read bar, or `within` another bar (the surah list's
 *  .topbar), where it sits at the end, each item at its own width. */
export async function statsRow(_st: import('../ui/readStats').ReadStats, tap: Tap, close?: () => void, within = ['mushaf-bar']): Promise<N> {
  // The same stat items as the main tabs' top bar (mainTop.ts statItems: one size, icons always there), from the same
  // numbers; on the Read bar's coloured band their numbers are white, spread with equal gaps.
  const inBar = within[0] === 'mushaf-bar';
  const [{ statItems }, { look }] = await Promise.all([import('./screens/mainTop'), import('./screens/base')]);
  const items = await statItems(tap, look().dark, { band: inBar, close });
  return inBar ? row({ jc: 'b', al: 'c', p: [2, 6, 0, 6] }, ...items) : row({ gap: 4, al: 'c', fit: true }, ...items);
}
async function selTree(m: SelModel, tap: Tap): Promise<N> {
  // As .selbar lays it out: without chips one row (✕, the label, the buttons, Make a reel); with chips it wraps, the
  // label's row first, then the buttons and the chips and Make a reel sharing the rows that follow (flex: 1 each).
  const bar = cssBox('selbar'), S = ['selbar'], gap = bar.gap ?? 10;
  const label = txt(m.label + (m.est ? ` · ${m.est}` : ''), { ...cssText('sel-label', S), grow: 1, ln: 3 });
  const btns = await Promise.all(m.acts.map((a) => iconBtn(a, tap, 'icon-btn', S)));
  const clear = await iconBtn(m.clear, tap, 'icon-btn', S);
  if (!m.chips.length) return row({ ...bar, gap, minH: undefined }, clear, label, ...btns, await cssChip(m.reel, tap, 'primary brand-btn', S));
  const grow = [...await Promise.all(m.chips.map((a) => cssChip(a, tap, 'chip', S))), await cssChip(m.reel, tap, 'primary brand-btn', S)];
  // flex-wrap with flex: 1 (basis 0, never under its own width): lines filled in order, then the growing items of a
  // line share what the buttons leave
  cx ??= document.createElement('canvas').getContext('2d');
  const inner = Math.min(560, innerWidth - 24) - (bar.p?.[1] ?? 10) - (bar.p?.[3] ?? 10) - 2 * (bar.bd?.[0] ?? 0);
  const items = [...btns.map((n) => ({ n, g: false })), ...grow.map((n) => ({ n, g: true }))]
    .map((it) => ({ ...it, w: cx ? lay({ ...it.n, fit: true }, inner, canvasMeasure(cx), dir() === 'rtl').w : 0 }));
  const lines: N[] = [];
  for (let i = 0; i < items.length;) {
    let j = i, lw = 0;
    while (j < items.length && (j === i || lw + gap + items[j].w <= inner + 0.5)) { lw += (j > i ? gap : 0) + items[j].w; j++; }
    const line = items.slice(i, j), ng = line.filter((x) => x.g).length;
    const share = ng ? (inner - line.filter((x) => !x.g).reduce((a, x) => a + x.w, 0) - gap * (line.length - 1)) / ng : 0;
    lines.push(row({ gap }, ...line.map((x) => (x.g ? { ...x.n, w: Math.max(x.w, share) } : x.n))));
    i = j;
  }
  return colN({ ...bar, gap, minH: undefined }, row({ gap }, clear, label), ...lines);
}
/** The gold loading star (styles.css .spinner), turned and breathing by the phone (`anim: 'star'`). */
async function loadStar(size: number, fallback: string): Promise<N> {
  const el = new DOMParser().parseFromString(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"><defs><linearGradient id="g" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffe680"/><stop offset=".55" stop-color="#ffc22e"/><stop offset="1" stop-color="#ff9f1a"/></linearGradient></defs><path fill="url(#g)" d="M12 1.5c.9 5 2.6 7.6 9.5 10.5-6.9 2.9-8.6 5.5-9.5 10.5-.9-5-2.6-7.6-9.5-10.5C9.4 9.1 11.1 6.5 12 1.5z"/></svg>`, 'image/svg+xml').documentElement;
  const k = mock ? 'load-star' : await art(`load-star:${size}`, el, size, size);
  return k ? row({ w: size, h: size, anim: 'star' }, artN(k, size, size)) : txt('…', { z: 20, wt: 800, c: fallback });
}
async function playerTree(m: PlayerModel, tap: Tap): Promise<N> {
  const bar = cssBox('player'), P = ['player'];
  const btn = (a: Act) => iconBtn(a, tap, 'icon-btn', P);
  const playB = cssBox('icon-btn pl-play', P), playC = cssText('icon-btn pl-play', P).c ?? '#ffffffff', size = tap0();
  const play = m.loading ? row({ tap: tap(m.play.on), label: m.play.label, w: size, h: size, jc: 'c', ...playB, r: size / 2, p: undefined }, await loadStar(22, playC))
    : await iconBtn({ ...m.play, icon: m.playing ? 'pause' : 'play' }, tap, 'icon-btn pl-play', P, 22);
  const info = cssBox('pl-info', P);
  return row({ ...bar, minH: undefined },
    await btn(m.prev), play, await btn(m.next),
    colN({ grow: 1, p: info.p ?? [0, 8, 0, 8], gap: 1 },
      // Away from the page being recited, the surah's name is the way back to it (it was a sixth button, which left the
      // name 60 dp: QA run 328); ⋯ has it too.
      m.follow ? row({ tap: tap(m.follow.on), label: m.follow.label }, txt(m.ref, { ...cssText('pl-ref', P), lh: undefined, ln: 1 }))
        : txt(m.ref, { ...cssText('pl-ref', P), lh: undefined, ln: 1 }),
      row({ tap: tap(m.who.on), label: m.who.label }, txt(m.who.text ?? m.who.label, { ...cssText('pl-reciter', P), lh: undefined, ln: 1 }))),
    await iconBtn(m.more, tap, 'icon-btn pl-more', P), await btn(m.close));
}

/** Benches: the trees as they would go to the phone (drawn with mockDraw). */
export async function barTrees(t: TopModel, s: SelModel, p: PlayerModel): Promise<N[]> {
  mock = true;
  const tap: Tap = () => 'x';
  return [await topTree(t, tap), await selTree(s, tap), await playerTree(p, tap)];
}

// —— A bar on the phone ——
/** `warm`: lays a bar out on the phone, out of sight, before it is wanted (the reader's title bar: a tap only slides
 *  it in). */
/** `set(m, f)`: `f` is called the moment the bar starts sliding in (at once when it is up already; also when it is put
 *  away instead, or fails). */
export interface NativeBar<M> { set(m: M | null, f?: () => void): void; warm(m: M): void; laid(): boolean; place(): void; stop(): void }
interface Spec<M> { sid: string; side: 'top' | 'bottom'; /** edge to edge (the Studio's bars) */ full?: boolean; /** a screen of its own (the Studio): kit pages left open over other screens never hide it */ own?: boolean; z?: number; draw(m: M, tap: Tap): Promise<N>; bottom?(): number; up?(): boolean; fail(why: unknown): void }

const taps = new Map<string, (() => void)[]>();
let listening: Promise<unknown> | null = null;
const listen = () => listening ??= Ui.addListener('tap', (e) => {
  const m = /^nb:([\w-]+):(\d+)$/.exec(e.tap ?? e.a ?? '');
  if (m) taps.get(m[1])?.[Number(m[2])]?.();
});
let cx: CanvasRenderingContext2D | null = null;

/** The height each bottom bar takes on screen now (0 when away), so screens with a dock keep it above them. */
const shownH = new Map<string, number>();
// How far up from the window's bottom the phone's bottom bars reach (CSS --nb-bottom): page cards that sit at the bottom
// stand above them (QA run 142: the player bar covered "You finished Al-Faatiha").
const upFromBottom = new Map<string, number>();
function room(sid: string, h: number, up = 0) {
  if ((upFromBottom.get(sid) ?? 0) !== up) {
    upFromBottom.set(sid, up);
    document.documentElement.style.setProperty('--nb-bottom', `${Math.round(Math.max(0, ...upFromBottom.values()))}px`);
  }
  if ((shownH.get(sid) ?? 0) === h) return;
  shownH.set(sid, h);
  dispatchEvent(new Event('bar-room'));
}
/** Room the player bar takes over a tab screen's bottom (QA 2026-12-07: the path's tour card sat under it), 0 when it is
 *  not showing there; a dock sits this much higher (`bar-room` fires when it changes). */
export const playerRoom = () => {
  const b = document.body.classList, h = shownH.get('player') ?? 0;
  return h && b.contains('listening-away') && !b.contains('mushaf-mode') ? h + 8 : 0;
};

/** A bar drawn by the phone from a model, or null where the phone has no kit (the page shows its own).
 *
 *  Put away, a bar stays laid out on the phone just out of sight (above the top or under the bottom) and is never
 *  rebuilt to come back: bringing it up is one slide, and a tree that did not change is never sent again. (Marwan
 *  2026-12-07, emulator at 6x: the tab bar came up at once while the title bar was rebuilt on every tap, so a fast
 *  double tap left the tab bar up and the title bar away for a while, and its first slide stalled half way while
 *  the Today lines were laid out under it.) */
export function nativeBar<M>(o: Spec<M>): NativeBar<M> | null {
  if (!uiOn()) return null;
  let model: M | null = null, primed: M | null = null, on = false, shown = false, dead = false, busy = false, again = false;
  let h = 0, at = 0, outY = NaN, sent = '', sentW = 0, slideEnd = 0;
  // Only the fonts a bar uses (the Quran faces go over after them): on a slow cold start the title bar is ready sooner.
  const ready = Promise.all([uiFontFor(dir() === 'rtl' ? ['Nunito', 'ArabicUI', 'ArabicUI-b'] : ['Nunito']), fontsIn()]).then(listen);
  const rtl = () => dir() === 'rtl';
  const width = () => (o.side === 'top' || o.full ? innerWidth : Math.min(560, innerWidth - 24));
  const where = (shown: boolean) => {
    const w = width(), x = (innerWidth - w) / 2;
    if (o.side === 'top') return { x, w, y: shown ? 0 : -h - 12 };
    return { x, w, y: shown ? innerHeight - (o.bottom?.() ?? Math.max(14, safe().b)) - h : innerHeight + 12 };
  };
  const fail = (why: unknown) => {
    if (dead) return;
    stop();
    void import('../errors').then((m) => m.sentry()).then((S) => S?.captureMessage(`native bar ${o.sid}: ${String(why)}`)).catch(() => {});
    o.fail(why);
  };
  const slide = (y: number) => { slideEnd = performance.now() + 220; return Ui.move({ sid: o.sid, y, ms: 200, ease: 'css' }); };
  // A run that waited on the phone for longer than ever expected (a call that never came back) is left behind: the next
  // state goes ahead, and whatever the late run would still do is dropped (`step` throws STALE once it is not current).
  let gen = 0, since = 0;
  const STALE = new Error('stale');
  const step = async <T>(my: number, p: Promise<T> | T): Promise<T> => { const r = await p; if (my !== gen || dead) throw STALE; return r; };
  // Told the moment the bar starts sliding in (the reader brings the tab bar up on that beat: the two always move together).
  let onIn: (() => void)[] = [];
  const goIn = () => { const f = onIn; onIn = []; for (const g of f) g(); };
  /** Lays the tree out (only when it changed: the first time with show), standing at `y` meanwhile ('out': out of
   *  sight, measured with the new height). */
  async function put(my: number, tree: N, y: number | 'out'): Promise<void> {
    const w = width(), json = JSON.stringify(tree);
    if (shown && json === sent && w === sentW) return;
    const was = shown ? h : -1;
    cx ??= document.createElement('canvas').getContext('2d');
    h = Math.ceil(lay(tree, w, canvasMeasure(cx!), rtl()).h);
    const x = (innerWidth - w) / 2, at = () => (y === 'out' ? where(false).y : y);
    const first = !shown;
    const laid = await step(my, shown
      ? Ui.update({ sid: o.sid, x, y: at(), w, h, body: tree })
      : Ui.show({ sid: o.sid, x, y: at(), w, h, z: o.z ?? 20, body: tree, dpr: devicePixelRatio || 1, rtl: rtl() }));
    shown = true; sent = json; sentW = w;
    // The phone's own measure wins: the bar takes the height it laid out (never clipped).
    let grew = false;
    if (laid?.h && Math.ceil(laid.h) !== h) { h = Math.ceil(laid.h); grew = true; await step(my, Ui.update({ sid: o.sid, x, y: at(), w, h, body: tree })); }
    // update keeps the bar where it stood: out of sight with another height, it would peek in (or start its slide from
    // further away).
    if (y === 'out' && (grew || (!first && h !== was))) await step(my, Ui.move({ sid: o.sid, y: at(), ms: 0 }));
    if (y === 'out') outY = at();
  }
  /** The title bar's tree sent without waiting for the phone's answer: the phone lays it out before it runs the slide sent
   *  right after (both go to its main thread in order), so a tap slides the bar in at once, page turned or not (QA at 6x,
   *  2026-12-07: a tap waited behind the phone's answer, seconds on a busy cold start, and showed nothing). The height
   *  the phone measured is taken when it answers (the top bar comes in at 0 whatever its height). */
  function putNow(tree: N): void {
    const w = width(), json = JSON.stringify(tree);
    if (json === sent && w === sentW) return;
    cx ??= document.createElement('canvas').getContext('2d');
    h = Math.ceil(lay(tree, w, canvasMeasure(cx!), rtl()).h);
    const x = (innerWidth - w) / 2;
    sent = json; sentW = w;
    void Ui.update({ sid: o.sid, x, y: where(false).y, w, h, body: tree }).then((laid) => {
      if (dead || sent !== json || !laid?.h || Math.ceil(laid.h) === h) return;
      h = Math.ceil(laid.h);
      if (!on) { outY = NaN; void sync(); } // put away meanwhile: moved out of sight with this height
      return Ui.update({ sid: o.sid, x, y: where(false).y, w, h, body: tree });
    }).catch((e) => { if (!dead) fail(e); });
  }
  async function sync() {
    if (dead) return;
    if (busy && performance.now() - since < 4000) { again = true; return; }
    const my = ++gen;
    busy = true; since = performance.now(); again = false;
    try {
      await step(my, ready);
      // Every reader bar steps aside under a full kit page (the rival page, the shop… opened from Read: QA 8 Dec).
      const want = model !== null && (o.own || !document.documentElement.classList.contains('kit-full')) && (o.up?.() ?? true);
      if (want || (!on && primed !== null)) {
        const list: (() => void)[] = [];
        const tree = await step(my, o.draw((want ? model : primed)!, (f) => `nb:${o.sid}:${list.push(f) - 1}`));
        taps.set(o.sid, list);
        if (!want) { goIn(); await put(my, tree, 'out'); primed = null; return; }
        primed = null;
        if (!on) {
          if (o.side === 'top' && shown) putNow(tree); else await put(my, tree, 'out');
          if (again) return; // put away again meanwhile (a double tap): it never comes in for a moment alone
          on = true;
          // slides in as the page's bars did: .mushaf-bar / .selbar / .player `transition: transform .2s ease`
          at = where(true).y;
          goIn();
          await step(my, slide(at));
        } else {
          goIn();
          // Never re-laid while it slides: the phone would stop the slide to lay the new tree out. A newer state
          // waiting by then wins (`again`).
          const wait = slideEnd - performance.now();
          if (wait > 0) { await step(my, new Promise((r) => setTimeout(r, wait))); if (again) return; }
          const to = where(true);
          // A bottom bar whose place changed (the tab bar came up or went, Marwan 2026-12-07: "it jumps, then disappears
          // behind the player") glides there with the tab bar's own slide (.2 s ease) instead of jumping: drawn where it
          // stands, then moved.
          const glide = o.side === 'bottom' && Math.abs(to.y - at) > 1;
          const was = h;
          await put(my, tree, glide ? at : to.y);
          if (h !== was && !glide && o.side === 'bottom') await step(my, Ui.move({ sid: o.sid, y: where(true).y, ms: 0 }));
          at = where(true).y;
          if (glide) await step(my, slide(at));
        }
        room(o.sid, h, o.side === 'bottom' ? innerHeight - at : 0);
      } else if (on) {
        goIn();
        // Out of sight, still laid out: the next tap only slides it back.
        on = false;
        room(o.sid, 0);
        await step(my, slide((outY = where(false).y)));
      } else {
        goIn();
        if (shown && where(false).y !== outY) await step(my, Ui.move({ sid: o.sid, y: (outY = where(false).y), ms: 0 })); // the window changed size: still out of sight
      }
    } catch (e) { if (e !== STALE) fail(e); } finally {
      if (my === gen) {
        busy = false;
        if (again && !dead) { again = false; void sync(); }
      }
    }
  }
  const resync = () => void sync();
  addEventListener('resize', resync);
  addEventListener('theme-changed', resync);
  if (o.side === 'bottom') addEventListener('bars-moved', resync); // the selection bar or the tab bar came up / went (see placeBars())
  addEventListener('hashchange', resync); // a lesson opened or closed (the player steps aside there)
  addEventListener('kit-full', resync); // a full page opened or closed over the reader
  addEventListener('kit-leaving', resync); // the path held under a lesson on its way (base.ts holdLeave)
  function stop() {
    if (dead) return;
    dead = true;
    removeEventListener('resize', resync);
    removeEventListener('theme-changed', resync);
    removeEventListener('bars-moved', resync);
    removeEventListener('hashchange', resync);
    removeEventListener('kit-full', resync);
    removeEventListener('kit-leaving', resync);
    taps.delete(o.sid);
    room(o.sid, 0);
    goIn();
    if (shown) void Ui.gone({ sid: o.sid }).catch(() => {});
  }
  return {
    set(m, f) {
      model = m;
      if (f) { if (on && m !== null) f(); else onIn.push(f); }
      // A new state goes ahead at once, never behind a run still waiting for the phone (a warm-up laying the next page's
      // bar out, a Today line): what that run already sent the phone still does, in order; the rest of it is dropped.
      if (busy && shown) busy = false;
      void sync();
    }, warm(m) { if (!on && !dead) { primed = m; void sync(); } }, laid: () => shown, place: resync, stop };
}

/** Tells the phone's bars that what sits at the bottom changed (the selection bar, the tab bar, listening away). */
export const barsMoved = () => dispatchEvent(new Event('bars-moved'));

let nTop = 0;
export const topBar = (fail: (why: unknown) => void) => nativeBar<TopModel>({ sid: `top-${++nTop}`, side: 'top', draw: topTree, fail });
let nSel = 0;
export const selBar = (fail: (why: unknown) => void) => nativeBar<SelModel>({ sid: `sel-${++nSel}`, side: 'bottom', draw: selTree, fail });
/** The player: above the tab bar when it is up, and out of the way while the selection bar is up. */
// A lesson (hifz, course, page memory) fills the screen with its own sound and its own button at the bottom: the player
// bar steps aside there, paused, and comes back after (Marwan 2026-12-07: Continue was hidden behind it).
const lessonRoute = () => {
  const [, v, a, , c, d] = location.hash.split('/');
  return v === 'learn' && (/^\d/.test(a ?? '') || a === 'page' || (a === 'c' && !!c && c !== 'topics' && d !== 'guide'));
};
export const playerBar = (fail: (why: unknown) => void) => nativeBar<PlayerModel>({ sid: 'player', side: 'bottom', z: 19, draw: playerTree, fail,
  // nor over a full page (the rival page, the shop, the builder: Marwan 2026-12-08, the quests were cut by it)
  up: () => !document.body.classList.contains('has-selbar') && !document.body.classList.contains('reciting') && (!lessonRoute() || document.documentElement.classList.contains('kit-leaving')) && !document.documentElement.classList.contains('kit-full'),
  bottom: () => {
    const b = document.body.classList, s = safe().b;
    // On the mushaf the tab bar comes and goes (tabs-up); elsewhere it is always there.
    return b.contains('tabs-up') || (b.contains('listening-away') && !b.contains('mushaf-mode')) ? 72 + s : Math.max(10, s);
  } });
