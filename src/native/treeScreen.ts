// A whole screen drawn, scrolled and pressed by the phone from the page's own layout (domTree.ts → nativeUi): the
// scrolling body as one surface the size of the document, a bar pinned at the top and a dock near the bottom as
// surfaces of their own. The body's places are the document's, so the stage's characters and living pictures (pinned
// to the document, StageView following the phone's scroll) stay on their steps. The page keeps its own scroll in step
// with the phone's (observers, "scroll into view") and its logic: a tap clicks the same element under it. Anything over
// the screen (a dialog, a sheet, another screen) and the phone steps aside.
import { Ui as NUi, uiFont, uiOn, hex, type N } from './nativeUi';
import { mirror, type Mirror } from './domTree';

export interface TreePlan {
  /** Drawn by the stage (characters, living pictures): left out. */
  own?: string;
  /** Pinned to the top while the body scrolls. */
  top?: string;
  /** Fixed near the bottom (Continue, a ring). */
  dock?: string;
  /** Changes inside these are no reason to draw again (the stage's own, animations). */
  quiet?: string;
  /** The screen scrolls inside this element (a full-screen dialog), not the document. */
  box?: HTMLElement;
  /** Only this element is the scrolling body (one pane of several), not the whole screen. */
  body?: string;
  /** Redrawn quickly after a change (a counter tapped many times a second). */
  fast?: boolean;
}

const busyOf = (s: HTMLElement) => !s.isConnected || !!document.querySelector('.gd') || s.classList.contains('screen-kept') || s.classList.contains('screen-warm') || s.inert
  || (s instanceof HTMLDialogElement && !s.open)
  || [...document.querySelectorAll<HTMLElement>('dialog[open]:not(.nscr-skip)')].some((d) => d !== s && !d.contains(s) && !s.contains(d) && !under(d, s));
/** A dialog opened before this dialog lies under it (dialogNative.ts stamps each dialog when it first sees it open). */
const under = (d: HTMLElement, s: HTMLElement) => s instanceof HTMLDialogElement && !!d.dataset.nuiAt && !!s.dataset.nuiAt && Number(d.dataset.nuiAt) < Number(s.dataset.nuiAt);

/** The tab bar's top (the body ends there), in viewport px. */
function tabTop(): number {
  const t = document.querySelector<HTMLElement>('.tabbar');
  if (!t || getComputedStyle(t).display === 'none') return innerHeight;
  const r = t.getBoundingClientRect();
  return r.height ? Math.min(innerHeight, r.top) : innerHeight;
}

/** The screen's own sky behind the body (a top-to-bottom gradient), in body px. */
function skyOf(s: HTMLElement, h: number) {
  const bi = getComputedStyle(s).backgroundImage;
  const m = /linear-gradient\((.*)\)\s*$/.exec(bi);
  if (!m) return undefined;
  const parts = m[1].split(/,(?![^(]*\))/).map((x) => x.trim()).filter((x) => !/deg$|^to /.test(x));
  const stops = parts.map((p, i) => {
    const c = /((?:rgba?|color|hsla?)\([^)]*\)|#[0-9a-f]{3,8})/i.exec(p)?.[1] ?? 'rgba(0,0,0,0)';
    const at = /([\d.]+)%/.exec(p.replace(c, ''));
    return [at ? parseFloat(at[1]) / 100 : i / Math.max(1, parts.length - 1), hex(c)] as [number, string];
  });
  if (stops.length < 2) return undefined;
  const r = s.getBoundingClientRect();
  return { y0: r.top + scrollY, y1: r.top + scrollY + Math.max(r.height, h), stops };
}

// Benches hand a stand-in for the phone (bench/nui-mock.ts) as `__nui`.
const mock = () => (globalThis as { __nui?: typeof NUi }).__nui;
const Ui = new Proxy({} as typeof NUi, { get: (_t, k) => (mock() ?? NUi)[k as keyof typeof NUi] });
let seq = 0;
import { kitHidden, kitShown } from './kitTop';
export function treeScreen(screen: HTMLElement, plan: TreePlan = {}): () => void {
  if (!uiOn() && !mock()) return () => {};
  const id = `ts${++seq}`, sidBody = `${id}:body`, sidTop = `${id}:top`, sidDock = `${id}:dock`;
  let gone = false, shown = false, building = false, again = false, lastSig = '';
  const taps: Record<string, Element[]> = {};
  let last: Parameters<typeof Ui.update>[0] | null = null, nativeY = 0;
  // Without a plan: the screen's own bars, found by how they are placed (sticky / fixed at the top or bottom).
  if (!plan.top && !plan.dock) {
    for (const c of (plan.box ?? screen).children as HTMLCollectionOf<HTMLElement>) {
      const cs = getComputedStyle(c);
      if ((cs.position !== 'sticky' && cs.position !== 'fixed') || c.matches('.tabbar, nav')) continue;
      const sel = `:scope > ${c.tagName.toLowerCase()}${c.classList[0] ? `.${CSS.escape(c.classList[0])}` : ''}`;
      if (cs.top !== 'auto' && !plan.top) plan = { ...plan, top: sel };
      else if (cs.bottom !== 'auto' && !plan.dock) plan = { ...plan, dock: sel };
    }
  }
  const skip = [plan.own, plan.top, plan.dock, '.tabbar'].filter(Boolean).join(', ');

  const box = plan.box;
  const sY = () => (box ? box.scrollTop : scrollY);
  const sTo = (y: number) => { if (box) box.scrollTop = y; else scrollTo(0, y); };
  const sigs: Record<string, string> = {};
  async function surface(el: HTMLElement | null, sid: string, z: number): Promise<Mirror | null> {
    if (!el || getComputedStyle(el).display === 'none') { if (sigs[sid]) { sigs[sid] = ''; await Ui.hide({ sid }).catch(() => {}); } return null; }
    const r = el.getBoundingClientRect();
    const only = await mirror(wrapOf(el), { x: r.left, y: r.top + scrollY, w: r.width, h: r.height, skip: plan.own });
    const sig = `${r.left},${r.top},${r.width},${r.height}|${JSON.stringify(only.n)}`;
    if (sig !== sigs[sid]) await Ui.show({ sid, x: r.left, y: r.top, w: r.width, h: r.height, z, body: only.n, dpr: devicePixelRatio || 1, rtl: false });
    sigs[sid] = sig;
    taps[sid] = only.taps;
    return only;
  }

  async function paint() {
    if (gone) return;
    if (building) { again = true; return; }
    building = true;
    try {
      if (!mock()) await uiFont().catch(() => {});
      if (busyOf(screen)) { await stepAside(); return; }
      // the scrolling area (the document, or the dialog itself) and its content's origin in page px
      const vr = box ? box.getBoundingClientRect() : null;
      const vx = vr ? vr.left : 0, vy = vr ? vr.top : 0, vw = vr ? box!.clientWidth : innerWidth;
      const docH = box ? box.scrollHeight : Math.max(document.documentElement.scrollHeight, screen.getBoundingClientRect().bottom + scrollY);
      const bodyH = box ? box.clientHeight : tabTop();
      const only = plan.body ? (box ?? screen).querySelector<HTMLElement>(plan.body) : null;
      const body = await mirror(wrapOf(only ?? box ?? screen), { x: vx, y: vy - sY() + scrollY, w: vw, h: docH, skip });
      if (box && !only) body.n.kids = body.n.kids?.[0]?.kids ?? []; // the box's own fill is the surface's background
      if (gone) return;
      const sig = JSON.stringify(body.n);
      if (busyOf(screen)) { await stepAside(); return; }
      const own = box ?? screen;
      const bg = hex(getComputedStyle(own).backgroundColor) === '#00000000' ? hex(getComputedStyle(document.body).backgroundColor) : hex(getComputedStyle(own).backgroundColor);
      const grad = box ? undefined : skyOf(screen, docH);
      const surf = { sid: sidBody, x: vx, y: vy, w: vw, h: bodyH, z: 1, scroll: true, doc: !box, bg, ...(grad ? { grad } : {}), body: body.n };
      if (box) { const g = /linear-gradient/.test(getComputedStyle(box).backgroundImage) ? skyOf(box, docH) : undefined; if (g) Object.assign(surf, { grad: { ...g, y0: 0, y1: docH } }); }
      last = surf;
      if (!shown) { await Ui.show({ ...surf, at: sY(), dpr: devicePixelRatio || 1, rtl: false }); nativeY = sY(); }
      else if (sig !== lastSig) await Ui.update(surf);
      lastSig = sig;
      taps[sidBody] = body.taps;
      const topEl = plan.top ? own.querySelector<HTMLElement>(plan.top) : null;
      const dockEl = plan.dock ? own.querySelector<HTMLElement>(plan.dock) : null;
      // a bar pinned at the top sits where the page shows it (sticky: at the top of the screen)
      await surface(topEl, sidTop, 4);
      await surface(dockEl, sidDock, 5);
      shown = true;
      kitShown(sidBody, screen);
      document.documentElement.classList.add('nui-screen');
    } catch { await stepAside(); } finally {
      building = false;
      if (again) { again = false; void paint(); }
    }
  }
  async function stepAside() {
    if (!shown) return;
    shown = false; kitHidden(sidBody); lastSig = ''; for (const k in sigs) sigs[k] = '';
    document.documentElement.classList.remove('nui-screen');
    await Promise.all([sidBody, sidTop, sidDock].map((sid) => Ui.hide({ sid }).catch(() => {})));
  }

  // The page's scroll follows the phone's (observers that light pictures and people, "scroll into view" logic).
  let following = false;
  const offs: { remove: () => void }[] = [];
  void Ui.addListener('scroll', (e) => {
    if (e.sid !== sidBody || gone) return;
    nativeY = e.y; following = true; sTo(e.y); requestAnimationFrame(() => { following = false; });
  }).then((h) => (gone ? h.remove() : offs.push(h)));
  void Ui.addListener('tap', (e) => {
    const list = taps[e.sid];
    if (!list) return;
    const m = /^t:(\d+)$/.exec(String(e.tap ?? e.a));
    const el = m ? list[Number(m[1])] : null;
    if (el && el.isConnected) (el as HTMLElement).click();
  }).then((h) => (gone ? h.remove() : offs.push(h)));

  let t = 0;
  const soon = (ms = 160) => { clearTimeout(t); t = window.setTimeout(() => void paint(), ms); };
  const quiet = (n: Node | null) => !!plan.quiet && !!(n instanceof Element ? n : n?.parentElement)?.closest(plan.quiet);
  const mo = new MutationObserver((ms) => {
    if (ms.every((m) => quiet(m.target))) return;
    soon(plan.fast ? 24 : 160);
  });
  mo.observe(screen, { subtree: true, childList: true, characterData: true, attributes: true, attributeFilter: ['class', 'hidden', 'open', 'style', 'disabled'] });
  const dlg = new MutationObserver(() => soon(40));
  dlg.observe(document.body, { subtree: true, attributes: true, attributeFilter: ['open'] });
  const gd = new MutationObserver((ms) => { if (ms.some((m) => [...m.addedNodes, ...m.removedNodes].some((x) => x instanceof Element && x.classList.contains('gd')))) soon(40); });
  gd.observe(document.body, { childList: true }); // the guided tour lays its holes over the page: the page shows meanwhile
  if (box) box.classList.add('nui-dlg');
  const onShown = () => soon(40), onHidden = () => void stepAside();
  screen.addEventListener('screen-shown', onShown);
  // A card that fades or slides in is mirrored again once it has arrived (caught at opacity 0 otherwise).
  const onSettled = (e: Event) => { if (!quiet(e.target as Node)) soon(30); };
  screen.addEventListener('animationend', onSettled);
  screen.addEventListener('transitionend', onSettled);
  screen.addEventListener('screen-hidden', onHidden);
  // The page scrolled by itself (a jump to a step): the phone goes there too.
  const onScroll = () => {
    if (following || !shown || !last || Math.abs(sY() - nativeY) < 4) return;
    nativeY = sY();
    void Ui.show({ ...last, at: sY(), dpr: devicePixelRatio || 1, rtl: false }).catch(() => {});
  };
  (box ?? window).addEventListener('scroll', onScroll, { passive: true });
  const onResize = () => soon(100);
  addEventListener('resize', onResize);
  soon(0);
  return () => {
    gone = true;
    mo.disconnect(); dlg.disconnect(); gd.disconnect(); clearTimeout(t);
    (box ?? window).removeEventListener('scroll', onScroll); removeEventListener('resize', onResize);
    screen.removeEventListener('screen-shown', onShown); screen.removeEventListener('screen-hidden', onHidden);
    screen.removeEventListener('animationend', onSettled); screen.removeEventListener('transitionend', onSettled);
    offs.forEach((h) => h.remove());
    document.documentElement.classList.remove('nui-screen');
    kitHidden(sidBody);
    for (const sid of [sidBody, sidTop, sidDock]) void Ui.gone({ sid }).catch(() => {});
  };
}

/** A stand-in parent holding only `el`, so mirror() walks just it (positions stay the page's). */
function wrapOf(el: HTMLElement): HTMLElement {
  return { children: [el] } as unknown as HTMLElement;
}
export type { N };

/** The Learn path (and the course paths, which share its pieces). */
export const PATH: TreePlan = {
  own: '.lp-deco:not(.lp-scene.locked), .fg-actor, .lp-buddy',
  top: '.lp-top', dock: '.lp-dock',
  quiet: '.lp-deco, .fg-actor, .lp-buddy, .lp-burst, .lp-shine, .lp-orb',
};
