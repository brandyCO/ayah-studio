// The mushaf reader's bars in the phone's own code (owner 2026-12-02: "even scrolling screens, any screen" native): the
// drop-down title bar (back, the surah name and where we are, Listen, Memorise, Search, Create, the Today lines) and the
// selection bar (✕, the reference, Listen, bookmark, copy, Translation, Reflect, Memorise, Make a reel) are trees of the
// one native screen kit (./nativeUi.ts), laid out, drawn, slid and pressed by the phone. The page keeps its own bars
// laid out but unseen (`.nb-on`): they hold the state (shown or not, what they say) and their buttons' logic, so a tap
// on the phone's bar is that button's click. Anything the phone refuses gives the page its own bars back.
import { Ui, uiOn, uiFont, art, colN, row, txt, artN, lookOf, type N, type Grad } from './nativeUi';
import { argb } from './mushafNative';

interface Bar { el: HTMLElement; sid: string; side: 'top' | 'bottom'; tree(): Promise<N>; on: boolean; taps: HTMLElement[]; shown(): boolean }

/** A bar of the page to mirror: its element, the phone's surface id, the edge it slides from, and when it is up. */
export interface BarSpec { el: HTMLElement; sid: string; side: 'top' | 'bottom'; shown?: () => boolean }

const hash = (s: string) => { let h = 5381; for (let i = 0; i < s.length; i++) h = (h * 33 + s.charCodeAt(i)) | 0; return (h >>> 0).toString(36); };
const px = (v: string) => parseFloat(v) || 0;
let mockArt = false;

/** The trees as they stand (benches: drawn with mockDraw). */
export async function readerBarTrees(top: HTMLElement, sel: HTMLElement): Promise<N[]> {
  mockArt = true;
  return [await titleBar(top).tree(), await lineBar({ el: sel, sid: 'reader-sel', side: 'bottom' }).tree()];
}

/** Any bar as the phone draws it (benches). */
export async function barTree(spec: BarSpec): Promise<N> { mockArt = true; return lineBar(spec).tree(); }

/** An icon as art, in the colour the page gives it, sent once per look. */
async function icon(el: Element, size: number): Promise<N | null> {
  const svg = el.querySelector('svg');
  if (!svg) return null;
  const color = getComputedStyle(svg).color;
  const key = `rb:${hash(svg.outerHTML + color)}:${size}`;
  try { return (await art(key, svg, size, size, color)) ? artN(key, size, size) : null; } catch { return mockArt ? artN(key, size, size) : null; }
}

/** A CSS linear-gradient as the kit's gradient (the brand button). */
function gradOf(bgImage: string): Grad | undefined {
  const m = /linear-gradient\((.*)\)$/.exec(bgImage.trim());
  if (!m) return undefined;
  const parts = m[1].split(/,(?![^(]*\))/).map((s) => s.trim());
  let a = 180;
  if (/deg$/.test(parts[0])) a = px(parts.shift()!);
  else if (/^to /.test(parts[0])) { const d = parts.shift()!; a = d.includes('right') ? 90 : d.includes('left') ? 270 : d.includes('top') ? 0 : 180; }
  const s: [number, string][] = parts.map((p, i) => {
    const c = /(rgba?\([^)]*\)|color\([^)]*\)|#[0-9a-f]+)/i.exec(p)?.[0] ?? '#000';
    const at = /([\d.]+)%\s*$/.exec(p.replace(c, ''));
    return [at ? px(at[1]) / 100 : parts.length > 1 ? i / (parts.length - 1) : 0, argb(c)];
  });
  return s.length ? { a, s } : undefined;
}

/** A button of the page as a box of the kit: its fill, line, radius, chunky edge, its icon and words. */
async function button(el: HTMLElement, i: number, o: Partial<N> = {}): Promise<N> {
  const cs = getComputedStyle(el);
  const ic = await icon(el, Math.round(el.querySelector('svg')?.getBoundingClientRect().width || 20));
  const spin = !ic && el.querySelector('.spinner'); // starting or buffering: the page spins, the phone shows …
  const words = spin ? '…' : [...el.childNodes].filter((n) => n.nodeType === 3 || (n instanceof HTMLElement && !n.querySelector('svg') && n.tagName !== 'svg')).map((n) => n.textContent ?? '').join('').trim();
  const g = gradOf(cs.backgroundImage);
  const lk = lookOf(el); // the chunky bottom edge of a `0 Npx 0 colour` shadow
  const bw = px(cs.borderTopWidth);
  return row({
    tap: `rb:${i}`, label: el.getAttribute('aria-label') ?? (words || undefined), jc: 'c', gap: px(cs.columnGap) || 6,
    p: [px(cs.paddingTop), px(cs.paddingRight), px(cs.paddingBottom), px(cs.paddingLeft)],
    minH: el.offsetHeight, w: o.grow ? undefined : el.offsetWidth, r: px(cs.borderTopLeftRadius),
    bg: g ? undefined : argb(cs.backgroundColor), g,
    bd: bw ? [bw, argb(cs.borderTopColor)] : undefined,
    edge: lk.edge && lk.ed ? [lk.ed, lk.edge] : undefined,
    ...o,
  }, ic, words ? txt(words, { z: px(cs.fontSize), wt: Number(cs.fontWeight) || 700, c: argb(cs.color), ln: 1 }) : null);
}

function box(el: HTMLElement): Partial<N> {
  const cs = getComputedStyle(el), lk = lookOf(el);
  const bw = px(cs.borderTopWidth);
  return {
    p: [px(cs.paddingTop), px(cs.paddingRight), px(cs.paddingBottom), px(cs.paddingLeft)], gap: px(cs.columnGap) || px(cs.rowGap),
    bg: argb(cs.backgroundColor), bd: bw ? [bw, argb(cs.borderTopColor)] : undefined,
    r: [px(cs.borderTopLeftRadius), px(cs.borderTopRightRadius), px(cs.borderBottomRightRadius), px(cs.borderBottomLeftRadius)],
    ...(lk.edge && lk.ed ? { edge: [lk.ed, lk.edge] as [number, string] } : cs.boxShadow !== 'none' ? { sh: [4, 18, '#29000000'] as [number, number, string] } : {}),
  };
}

/** The title bar: back · name over where we are · the actions; the Today lines under it. */
function titleBar(el: HTMLElement): Bar {
  const b: Bar = { el, sid: 'reader-top', side: 'top', on: false, taps: [], shown: () => el.classList.contains('show'), tree: async () => {
    b.taps = [];
    const tap = (x: HTMLElement) => b.taps.push(x) - 1;
    const kids: N[] = [];
    const head: (N | null)[] = [];
    for (const c of [...el.children] as HTMLElement[]) {
      if (c.classList.contains('today')) continue;
      if (c.classList.contains('brand')) {
        const [t, s] = [c.querySelector<HTMLElement>('h1'), c.querySelector<HTMLElement>('p')];
        const tc = t && getComputedStyle(t), sc = s && getComputedStyle(s);
        head.push(colN({ grow: 1, gap: 1 },
          t && txt(t.textContent ?? '', { z: px(tc!.fontSize), wt: Number(tc!.fontWeight) || 800, c: argb(tc!.color), ln: t.classList.contains('wrap') ? 2 : 1 }),
          s?.textContent ? txt(s.textContent, { z: px(sc!.fontSize), wt: Number(sc!.fontWeight) || 600, c: argb(sc!.color), ln: 1 }) : null));
      } else head.push(await button(c, tap(c)));
    }
    kids.push(row({ gap: px(getComputedStyle(el).columnGap) || 12 }, ...head));
    const today = el.querySelector<HTMLElement>('.today');
    if (today && !today.hidden) {
      const lines: N[] = [];
      for (const it of today.querySelectorAll<HTMLElement>('.today-item')) {
        const ic = await icon(it, 18);
        const cs = getComputedStyle(it);
        lines.push(row({ tap: `rb:${tap(it)}`, gap: 10, p: [8, 10, 8, 10], r: px(cs.borderTopLeftRadius), bg: argb(cs.backgroundColor) },
          ic, txt((it.textContent ?? '').trim(), { grow: 1, z: px(cs.fontSize), wt: 600, c: argb(cs.color), ln: 2 })));
      }
      if (lines.length) kids.push(colN({ gap: 2 }, ...lines));
    }
    return colN({ ...box(el), gap: 4 }, ...kids);
  } };
  return b;
}

/** One child of a bar: a button as a button, a group holding buttons as a column of its own, anything else its words. */
async function part(c: HTMLElement, tap: (x: HTMLElement) => number): Promise<N> {
  const cs = getComputedStyle(c);
  const grow = px(cs.flexGrow) > 0 || c.classList.contains('sel-label') ? 1 : undefined;
  if (c.tagName === 'BUTTON' || c.getAttribute('role') === 'button' || c.tagName === 'A') return button(c, tap(c), c.classList.contains('chip') || c.classList.contains('primary') ? { grow: 1 } : {});
  if (c.querySelector('button, [role=button]')) {
    const kids: N[] = [];
    for (const k of [...c.children] as HTMLElement[]) if (k.offsetWidth) kids.push(await part(k, tap));
    return (cs.flexDirection.startsWith('column') ? colN : row)({ grow, gap: px(cs.rowGap) || px(cs.columnGap), p: [px(cs.paddingTop), px(cs.paddingRight), px(cs.paddingBottom), px(cs.paddingLeft)] }, ...kids);
  }
  return txt((c.textContent ?? '').trim(), { grow, z: px(cs.fontSize), wt: Number(cs.fontWeight) || 600, c: argb(cs.color), ln: cs.whiteSpace === 'nowrap' ? 1 : 2 });
}

/** A bar of buttons (the selection bar, the player): each line as the page lays it out (chips wrap onto rows of their
 *  own on a phone) is a row, its children left to right as on screen. */
function lineBar(spec: BarSpec): Bar {
  const el = spec.el;
  const b: Bar = { el, sid: spec.sid, side: spec.side, on: false, taps: [], shown: spec.shown ?? (() => el.classList.contains('show')), tree: async () => {
    b.taps = [];
    const tap = (x: HTMLElement) => b.taps.push(x) - 1;
    const lines = new Map<number, HTMLElement[]>();
    for (const c of [...el.children] as HTMLElement[]) {
      if (!c.offsetWidth) continue;
      const y = Math.round(c.offsetTop + c.offsetHeight / 2);
      const k = [...lines.keys()].find((v) => Math.abs(v - y) < 8) ?? y;
      lines.set(k, [...(lines.get(k) ?? []), c]);
    }
    const rows: N[] = [];
    for (const [, cs0] of [...lines].sort((a, b2) => a[0] - b2[0])) {
      cs0.sort((a, b2) => a.offsetLeft - b2.offsetLeft); // left to right on screen; the kit lays rows left to right
      const kids: N[] = [];
      for (const c of cs0) kids.push(await part(c, tap));
      rows.push(row({ gap: px(getComputedStyle(el).columnGap) || 10, al: 'c' }, ...kids));
    }
    return colN({ ...box(el), gap: px(getComputedStyle(el).rowGap) || 10, rtl: false }, ...rows);
  } };
  return b;
}

/** Starts the phone's bars for a reader; returns its stop. Nothing happens without the kit on the phone. */
export function startReaderBars(top: HTMLElement, sel: HTMLElement): () => void {
  return startBars([titleBar(top), lineBar({ el: sel, sid: 'reader-sel', side: 'bottom' })]);
}

/** Starts the phone's drawing of any bars of buttons (the player's, …); returns its stop. */
export function startNativeBars(specs: BarSpec[]): () => void { return startBars(specs.map(lineBar)); }

function startBars(bars: Bar[]): () => void {
  if (!uiOn()) return () => {};
  let dead = false, raf = 0;
  const offs: (() => void)[] = [];
  const give = (why: unknown) => {
    // The phone could not: the page's own bars, for the rest of the visit.
    if (dead) return;
    stop();
    void import('../errors').then((m) => m.sentry()).then((S) => S?.captureMessage(`native reader bars: ${String(why)}`)).catch(() => {});
  };
  const place = (b: Bar, h: number, shown: boolean) => {
    const r = b.el.getBoundingClientRect(), w = b.el.offsetWidth;
    const x = r.left + (r.width - w) / 2; // the bar's own place, without its slide
    const cs = getComputedStyle(b.el);
    const y = b.side === 'top' ? (shown ? 0 : -h - 8) : (shown ? innerHeight - px(cs.bottom) - h : innerHeight + 8);
    return { x, y, w };
  };
  async function sync() {
    raf = 0;
    if (dead) return;
    for (const b of bars) {
      const shown = b.shown();
      if (!shown && !b.on) continue;
      const tree = await b.tree();
      if (dead) return;
      const h = b.el.offsetHeight;
      if (shown && !b.on) {
        b.on = true;
        const from = place(b, h, false), to = place(b, h, true);
        await Ui.show({ sid: b.sid, x: from.x, y: from.y, w: from.w, h, z: 20, body: tree, dpr: devicePixelRatio || 1, rtl: document.dir === 'rtl' });
        await Ui.move({ sid: b.sid, y: to.y, ms: 220 });
      } else if (shown) {
        const to = place(b, h, true);
        await Ui.update({ sid: b.sid, x: to.x, y: to.y, w: to.w, h, body: tree });
      } else {
        b.on = false;
        await Ui.move({ sid: b.sid, y: place(b, h, false).y, ms: 200 });
        if (!b.on) await Ui.hide({ sid: b.sid });
      }
    }
  }
  const queue = () => { if (!raf && !dead) raf = requestAnimationFrame(() => void sync().catch(give)); };
  async function begin() {
    await uiFont();
    if (dead) return;
    const h = await Ui.addListener('tap', (e: { sid: string; a?: string; tap?: string }) => {
      const b = bars.find((x) => x.sid === e.sid);
      const n = Number(/^rb:(\d+)$/.exec(e.tap ?? e.a ?? '')?.[1]);
      if (b && n >= 0) b.taps[n]?.click();
    });
    offs.push(() => h.remove());
    for (const b of bars) {
      b.el.classList.add('nb-on');
      const mo = new MutationObserver(queue);
      mo.observe(b.el, { attributes: true, attributeFilter: ['class', 'hidden'], childList: true, subtree: true, characterData: true });
      offs.push(() => mo.disconnect());
    }
    // Bars whose showing depends on the page (the player gives way to the selection bar): watch the body's classes.
    const bo = new MutationObserver(queue);
    bo.observe(document.body, { attributes: true, attributeFilter: ['class'] });
    offs.push(() => bo.disconnect());
    addEventListener('resize', queue);
    offs.push(() => removeEventListener('resize', queue));
    queue();
  }
  function stop() {
    if (dead) return;
    dead = true;
    cancelAnimationFrame(raf);
    offs.forEach((f) => f());
    for (const b of bars) { b.el.classList.remove('nb-on'); if (b.on) void Ui.gone({ sid: b.sid }).catch(() => {}); }
  }
  void begin().catch(give);
  return stop;
}
