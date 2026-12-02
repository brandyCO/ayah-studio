// The reader's bars in the phone's own code (owner 2026-12-02: "make literally everything native"; rules in
// docs/native.md): the drop-down title bar with the Today lines, the selection bar and the Listen player bar. Each is a
// tree of the one native screen kit (./nativeUi.ts) built here from a plain model the reader / player hands over (what
// it says, which actions it offers) and the theme's colours; the phone lays it out, draws it, slides it and presses it.
// A tap runs the action's own function. The web page builds no bar of its own then; only if the phone refuses does the
// caller put the page's bars back (reported to Sentry).
import { Ui, uiOn, uiFont, art, colN, row, txt, artN, hex, lay, canvasMeasure, safe, type N, type Grad } from './nativeUi';
import { icon as svgIcon, hasIcon } from '../ui/icons';
import { hslHex, themeById, themeId } from '../ui/theme';
import { dir } from '../i18n';

/** An action on a bar: a round icon button, a chip, the brand button (Make a reel). */
export interface Act { label: string; icon?: string; text?: string; on(): void }
/** A Today line: its icon and words, where a tap goes, and its own buttons (inline: round ones on the same row). */
export interface TodayLine { icon: string; text: string; sub?: string; on(): void; acts?: Act[]; inline?: boolean }
export interface TopModel { title: string; sub: string; back: Act; acts: Act[]; today: TodayLine[] }
export interface SelModel { label: string; est: string; clear: Act; acts: Act[]; chips: Act[]; reel: Act }
export interface PlayerModel { ref: string; who: Act; loading: boolean; playing: boolean; prev: Act; play: Act; next: Act; follow: Act | null; more: Act; close: Act }

// —— The look: from the theme chosen and light / dark (the same tokens styles.css and theme.ts give the page) ——
interface Look { card: string; line: string; text: string; muted: string; accent: string; accentInk: string; brand: Grad; dark: boolean }
function look(): Look {
  const x = themeById(themeId()), dark = matchMedia('(prefers-color-scheme: dark)').matches, h = x.hue;
  const brand: Grad = { a: 45, s: x.fill.map((c, i) => [x.fill.length > 1 ? i / (x.fill.length - 1) : 0, hex(c)] as [number, string]) };
  return dark
    ? { dark, brand, card: hex(hslHex(h, 9, 10.5)), line: hex(hslHex(h, 8, 17)), muted: hex(hslHex(h, 6, 62)), text: hex('#e6ebe8'), accent: hex(x.accentDark), accentInk: hex(x.accentInkDark) }
    : { dark, brand, card: hex('#ffffff'), line: hex('#e7e3da'), muted: hex('#6b6f76'), text: hex('#1f2328'), accent: hex(x.accentLight), accentInk: hex('#ffffff') };
}
/** `a` over `b` at k (#aarrggbb, opaque). */
const mix = (a: string, b: string, k: number) => `#ff${[3, 5, 7].map((i) => Math.round(parseInt(a.slice(i, i + 2), 16) * k + parseInt(b.slice(i, i + 2), 16) * (1 - k)).toString(16).padStart(2, '0')).join('')}`;

// —— Pieces ——
type Tap = (f: () => void) => string;
let mock = false;
/** An icon of the app's set as art in a colour, sent once; a name that is no icon is written as a glyph. */
async function ic(name: string, size: number, color: string): Promise<N> {
  if (!hasIcon(name)) return txt(name, { z: size, wt: 700, c: color, ln: 1 });
  const key = `ic:${name}:${size}:${color}`;
  if (mock) return artN(key, size, size);
  return (await art(key, svgIcon(name, size), size, size, `#${color.slice(3)}`)) ? artN(key, size, size) : txt('•', { z: size, c: color });
}
async function iconBtn(a: Act, tap: Tap, fg: string, bg: string, o: Partial<N> = {}, size = 44, isz = 20): Promise<N> {
  return row({ tap: tap(a.on), label: a.label, w: size, h: size, r: size / 2, jc: 'c', bg, ...o },
    a.icon ? await ic(a.icon, isz, fg) : txt(a.text ?? '', { z: 20, wt: 700, c: fg, ln: 1 }));
}
async function chip(a: Act, tap: Tap, l: Look): Promise<N> {
  return row({ tap: tap(a.on), label: a.label, grow: 1, minH: 40, p: [8, 10, 8, 10], r: 999, jc: 'c', gap: 6, bg: l.card, bd: [1, l.line], edge: [3, l.line] },
    a.icon ? await ic(a.icon, 18, l.text) : null, txt(a.text ?? a.label, { z: 14, wt: 700, c: l.text, ln: 1 }));
}
async function brand(a: Act, tap: Tap, l: Look): Promise<N> {
  return row({ tap: tap(a.on), label: a.label, grow: 1, minH: 44, p: [11, 16, 11, 16], r: 16, jc: 'c', gap: 6, g: l.brand, edge: [4, mix(l.brand.s[0][1], '#ff000000', 0.7)] },
    a.icon ? await ic(a.icon, 18, '#ffffffff') : null, txt(a.text ?? a.label, { z: 15, wt: 800, c: '#ffffffff', ln: 1 }));
}

// —— The three bars ——
/** The page's own copy of the fonts, so the measures here are the phone's (the title's fit, the bar's height). */
export const fontsIn = () => Promise.all(['900 19px Nunito', '700 15px Nunito', '600 14px Nunito'].map((f) => document.fonts.load(f))).catch(() => []);
/** The surah name always whole: it shrinks to fit its room (down to 13 px), then takes two lines (as on the web). */
function titleText(s: string, room: number, c: string): N {
  cx ??= document.createElement('canvas').getContext('2d');
  let z = 18;
  if (cx) {
    cx.font = `900 18px Nunito, ArabicUI, sans-serif`;
    const w = cx.measureText(s).width;
    if (w > room * 0.96) z = Math.floor(18 * room * 0.96 / w * 10) / 10;
  }
  return z >= 13 ? txt(s, { z, wt: 900, c, ln: 1 }) : txt(s, { z: 15, wt: 900, c, ln: 2, lh: 17 });
}
/** The top bar's round buttons: small enough that the surah name keeps its room on a 360 px phone. */
const TOP_BTN = 36, TOP_GAP = 4;
async function topTree(m: TopModel, tap: Tap): Promise<N> {
  const l = look(), bg = l.dark ? '#ff0b6f63' : '#ff12a594', W = '#ffffffff', soft = '#ffe2fbf6', glass = '#2effffff', ink = '#ff0b6f63';
  const n = m.acts.length + 1, room = innerWidth - 24 - TOP_BTN * n - TOP_GAP * n - 4;
  const head = row({ gap: TOP_GAP },
    await iconBtn(m.back, tap, W, glass, {}, TOP_BTN, 20),
    colN({ grow: 1, gap: 0, p: [0, 0, 0, 4] },
      titleText(m.title, room, W),
      m.sub ? txt(m.sub, { z: 12, wt: 600, c: soft, ln: 1 }) : null),
    ...await Promise.all(m.acts.map((a) => iconBtn(a, tap, W, glass, {}, TOP_BTN, 19))));
  const lines: N[] = [];
  for (const it of m.today) {
    const main = row({ tap: tap(it.on), label: it.text, grow: 1, gap: 10, p: [8, 10, 8, 10], r: 10, bg: '#26ffffff' },
      await ic(it.icon, 18, W),
      colN({ grow: 1, gap: 2 }, txt(it.text, { z: 14, wt: 600, c: W, ln: it.inline ? 1 : 2 }), it.sub ? txt(it.sub, { z: 13, wt: 500, c: soft, ln: 2 }) : null));
    if (!it.acts?.length) lines.push(main);
    else if (it.inline) lines.push(row({ gap: 6 }, main, ...await Promise.all(it.acts.map((a) => iconBtn(a, tap, ink, W, { edge: [2, '#550b6f63'] }, TOP_BTN, 18)))));
    else {
      const chips = it.acts.map((a) => row({ tap: tap(a.on), label: a.label, minH: 36, p: [6, 13, 6, 13], r: 999, bg: W, edge: [3, '#550b6f63'] },
        txt(a.text ?? a.label, { z: 14, wt: 700, c: ink, ln: 1 })));
      lines.push(colN({ gap: 6 }, main, row({ gap: 8, wrap: true }, ...chips)));
    }
  }
  return colN({ bg, r: [0, 0, 24, 24], edge: [6, mix(bg, '#ff000000', 0.6)], p: [Math.max(10, safe().t), 12, 10, 12], gap: 6 },
    head, lines.length ? colN({ gap: 2 }, ...lines) : null);
}
async function selTree(m: SelModel, tap: Tap): Promise<N> {
  const l = look();
  const btn = (a: Act) => iconBtn(a, tap, l.text, l.card, { bd: [1, l.line] });
  return colN({ bg: l.card, bd: [1, l.line], r: 16, p: [10, 10, 10, 10], gap: 10, sh: [4, 18, '#29000000'] },
    row({ gap: 10 },
      await btn(m.clear),
      txt(m.label + (m.est ? ` · ${m.est}` : ''), { grow: 1, z: 14, wt: 600, c: l.text, ln: 3 })),
    row({ gap: 8 }, ...await Promise.all(m.acts.map(btn)), await brand(m.reel, tap, l)),
    m.chips.length ? row({ gap: 8 }, ...await Promise.all(m.chips.map((a) => chip(a, tap, l)))) : null);
}
async function playerTree(m: PlayerModel, tap: Tap): Promise<N> {
  const l = look();
  const btn = (a: Act) => iconBtn(a, tap, l.text, l.card, { bd: [1, l.line] });
  const play = m.loading ? row({ tap: tap(m.play.on), label: m.play.label, w: 44, h: 44, r: 22, jc: 'c', bg: l.accent }, txt('…', { z: 20, wt: 800, c: l.accentInk }))
    : await iconBtn({ ...m.play, icon: m.playing ? 'pause' : 'play' }, tap, l.accentInk, l.accent, {}, 44, 22);
  return row({ bg: l.card, bd: [1, l.line], r: 16, p: [6, 6, 6, 6], gap: 2, sh: [4, 18, '#29000000'] },
    await btn(m.prev), play, await btn(m.next),
    colN({ grow: 1, p: [0, 8, 0, 8], gap: 1 },
      txt(m.ref, { z: 14, wt: 600, c: l.text, ln: 1 }),
      row({ tap: tap(m.who.on), label: m.who.label }, txt(m.who.text ?? m.who.label, { z: 12, wt: 600, c: l.muted, ln: 1 }))),
    m.follow ? await iconBtn(m.follow, tap, l.accent, l.card, { bd: [1, l.line] }) : null,
    await btn(m.more), await btn(m.close));
}

/** Benches: the trees as they would go to the phone (drawn with mockDraw). */
export async function barTrees(t: TopModel, s: SelModel, p: PlayerModel): Promise<N[]> {
  mock = true;
  const tap: Tap = () => 'x';
  return [await topTree(t, tap), await selTree(s, tap), await playerTree(p, tap)];
}

// —— A bar on the phone ——
export interface NativeBar<M> { set(m: M | null): void; place(): void; stop(): void }
interface Spec<M> { sid: string; side: 'top' | 'bottom'; z?: number; draw(m: M, tap: Tap): Promise<N>; bottom?(): number; up?(): boolean; fail(why: unknown): void }

const taps = new Map<string, (() => void)[]>();
let listening: Promise<unknown> | null = null;
const listen = () => listening ??= Ui.addListener('tap', (e) => {
  const m = /^nb:([\w-]+):(\d+)$/.exec(e.tap ?? e.a ?? '');
  if (m) taps.get(m[1])?.[Number(m[2])]?.();
});
let cx: CanvasRenderingContext2D | null = null;

/** A bar drawn by the phone from a model, or null where the phone has no kit (the page shows its own). */
export function nativeBar<M>(o: Spec<M>): NativeBar<M> | null {
  if (!uiOn()) return null;
  let model: M | null = null, on = false, dead = false, busy = false, again = false, h = 0;
  const ready = Promise.all([uiFont(), fontsIn()]).then(listen);
  const rtl = () => dir() === 'rtl';
  const width = () => (o.side === 'top' ? innerWidth : Math.min(560, innerWidth - 24));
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
  async function sync() {
    if (dead) return;
    if (busy) { again = true; return; }
    busy = true;
    try {
      await ready;
      if (model !== null && (o.up?.() ?? true)) {
        const list: (() => void)[] = [];
        const tree = await o.draw(model, (f) => `nb:${o.sid}:${list.push(f) - 1}`);
        if (dead) return;
        taps.set(o.sid, list);
        cx ??= document.createElement('canvas').getContext('2d');
        const w = width();
        h = Math.ceil(lay(tree, w, canvasMeasure(cx!), rtl()).h);
        if (!on) {
          const from = where(false);
          const laid = await Ui.show({ sid: o.sid, x: from.x, y: from.y, w, h, z: o.z ?? 20, body: tree, dpr: devicePixelRatio || 1, rtl: rtl() });
          if (laid?.h && Math.ceil(laid.h) !== h) { h = Math.ceil(laid.h); await Ui.update({ sid: o.sid, x: from.x, y: from.y, w, h, body: tree }); }
          on = true;
          await Ui.move({ sid: o.sid, y: where(true).y, ms: 220 });
        } else {
          const to = where(true);
          const laid = await Ui.update({ sid: o.sid, x: to.x, y: to.y, w, h, body: tree });
          // The phone's own measure wins: the bar takes the height it laid out (never clipped), then sits where it belongs.
          if (laid?.h && Math.ceil(laid.h) !== h) { h = Math.ceil(laid.h); await Ui.update({ sid: o.sid, x: to.x, y: where(true).y, w, h, body: tree }); await Ui.move({ sid: o.sid, y: where(true).y, ms: 0 }); }
        }
      } else if (on) {
        on = false;
        await Ui.move({ sid: o.sid, y: where(false).y, ms: 200 });
        if (!on && !dead) await Ui.hide({ sid: o.sid });
      }
    } catch (e) { fail(e); } finally {
      busy = false;
      if (again && !dead) { again = false; void sync(); }
    }
  }
  const resync = () => void sync();
  addEventListener('resize', resync);
  addEventListener('theme-changed', resync);
  addEventListener('bars-moved', resync); // the selection bar or the tab bar came up / went (see placeBars())
  function stop() {
    if (dead) return;
    dead = true;
    removeEventListener('resize', resync);
    removeEventListener('theme-changed', resync);
    removeEventListener('bars-moved', resync);
    taps.delete(o.sid);
    if (on) void Ui.gone({ sid: o.sid }).catch(() => {});
  }
  return { set(m) { model = m; void sync(); }, place: resync, stop };
}

/** Tells the phone's bars that what sits at the bottom changed (the selection bar, the tab bar, listening away). */
export const barsMoved = () => dispatchEvent(new Event('bars-moved'));

let nTop = 0;
export const topBar = (fail: (why: unknown) => void) => nativeBar<TopModel>({ sid: `top-${++nTop}`, side: 'top', draw: topTree, fail });
let nSel = 0;
export const selBar = (fail: (why: unknown) => void) => nativeBar<SelModel>({ sid: `sel-${++nSel}`, side: 'bottom', draw: selTree, fail });
/** The player: above the tab bar when it is up, and out of the way while the selection bar is up. */
export const playerBar = (fail: (why: unknown) => void) => nativeBar<PlayerModel>({ sid: 'player', side: 'bottom', z: 19, draw: playerTree, fail,
  up: () => !document.body.classList.contains('has-selbar'),
  bottom: () => {
    const b = document.body.classList, s = safe().b;
    return b.contains('tabs-up') || b.contains('listening-away') ? 72 + s : Math.max(10, s);
  } });
