// The guided tour after onboarding (owner request 2026-11-30): the reader's own character walks them through the
// five tabs and the main thing inside each. When it wants a tap, the screen darkens around one button (a spotlight)
// with a small bouncing arrow, and the reader taps that button to go on; other stops have Next. Skip is always there.
// Each tab is built ahead, hidden (main.ts `prebuild-tab`), while the character talks about the stop before, so the
// tap opens a ready screen; in the lighter apps the reader's files come first (lateBoot.ts `readyFor`).
// Light on slow phones: one dim layer (a box-shadow round the hole, drawn once per stop), four invisible blockers
// for taps outside it, and only transform / opacity animated; the character is the still picture on phones that
// play moments light (juice.ts). Shown once (`guideSeen`); Me → Settings → Tour shows it again.
import './guide.css';
import { gdt, type GuideKey } from '../i18n/guide';
import { t } from '../i18n';
import '../i18n/late'; // the English strings outside the first page
import { actor, lightActor, myFigureCode, type Actor } from './actor';
import { DEFAULT, encode, normalize } from './figure';
import { h, haptic } from './dom';
import { momentLight } from './juice';
import { goMushaf } from './tabs';
import { kitOn } from '../native';
import type { GuideView } from '../native/screens/guide';

// Required after onboarding (owner 2026-11-30): `guidePending` is set when onboarding ends and cleared only when the
// tour is finished, so a reader who leaves the app mid-tour gets it again on the next start (mushaf.ts). That run has
// no Skip; from Settings → Tour it can be skipped.
const SEEN = 'guideSeen';
const PENDING = 'guidePending';
export const guideSeen = () => { try { return !!localStorage.getItem(SEEN); } catch { return true; } };
export const markGuidePending = () => { try { localStorage.setItem(PENDING, '1'); } catch { /* private window */ } };
const markSeen = () => { try { localStorage.setItem(SEEN, '1'); localStorage.removeItem(PENDING); } catch { /* private window */ } };
const pending = () => { try { return localStorage.getItem(PENDING) === '1'; } catch { return false; } };

type TabKey = 'goals' | 'learn' | 'ranks' | 'me';
interface Stop {
  say: GuideKey;
  /** What the spotlight is on (the first visible match); none → the character in the middle. */
  on?: string;
  /** The reader taps the spotlit button to go on (a tab); otherwise Next. */
  tap?: TabKey;
  /** The route the tap leads to (waited for), and the tab to build ahead while this stop is shown. */
  to?: string;
  ahead?: 'goals' | 'learn' | 'ranks' | 'me';
  /** A stop whose target may be missing (a section only some readers have) is passed over. */
  optional?: boolean;
  /** On the phone: the id of the kit node to light (native/screens/*: laid rects). */
  kit?: string;
  gesture?: 'wave' | 'cheer' | 'nod' | 'point';
}

const STOPS: Stop[] = [
  { say: 'gd.hi', gesture: 'wave', ahead: 'goals' },
  { say: 'gd.page', on: '.mushaf-view', optional: true, gesture: 'point' },
  { say: 'gd.goalsTap', on: 'nav.tabbar .tab-btn.goals', tap: 'goals', to: '#/goals', gesture: 'point' },
  { say: 'gd.flame', on: '.me-hero', kit: 'gdHero', optional: true, gesture: 'cheer', ahead: 'ranks' },
  { say: 'gd.hifz', on: '.me-card.ht', kit: 'gdHifz', optional: true, gesture: 'nod', ahead: 'learn' },
  { say: 'gd.learnTap', on: 'nav.tabbar .tab-btn.learn', tap: 'learn', to: '#/learn', gesture: 'point' },
  { say: 'gd.learnSay', on: '.lp-top', kit: 'gdLearn', optional: true, gesture: 'cheer' },
  { say: 'gd.ranksTap', on: 'nav.tabbar .tab-btn.ranks', tap: 'ranks', to: '#/ranks', gesture: 'point', ahead: 'me' },
  { say: 'gd.ranks', on: '.rk-pane.cur .rk-body', kit: 'gdRanks', optional: true, gesture: 'nod' },
  { say: 'gd.meTap', on: 'nav.tabbar .tab-btn.me', tap: 'me', to: '#/me', gesture: 'point' },
  { say: 'gd.me', on: '.fr-herobox', kit: 'gdMe', optional: true, gesture: 'wave' },
  { say: 'gd.done', gesture: 'cheer' },
];
const TAB_LABEL: Record<TabKey, 'tab.goals' | 'tab.learn' | 'tab.ranks' | 'tab.me'> = { goals: 'tab.goals', learn: 'tab.learn', ranks: 'tab.ranks', me: 'tab.me' };

const reduced = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
const frame = () => new Promise<void>((r) => requestAnimationFrame(() => r()));
const wait = (ms: number) => new Promise<void>((r) => setTimeout(r, ms));

/** The first match on the screen being shown (kept tab screens are hidden, inert). */
function visible(sel: string): HTMLElement | null {
  for (const el of document.querySelectorAll<HTMLElement>(sel)) {
    if (el.closest('.screen-kept, .screen-warm, [inert]')) continue;
    const r = el.getBoundingClientRect();
    if (r.width > 4 && r.height > 4 && r.bottom > 0 && r.top < innerHeight) return el;
  }
  return null;
}
async function find(sel: string, ms: number): Promise<HTMLElement | null> {
  const end = performance.now() + ms;
  for (;;) {
    const el = visible(sel);
    if (el || performance.now() > end) return el;
    await wait(80);
  }
}

let open = false;

/** Starts the tour (on the mushaf). `again`: from Settings, even when seen. */
export function startGuide(again = false) {
  if (open || (!again && guideSeen() && !pending())) return;
  open = true;
  const required = !again;
  const code = myFigureCode() ?? encode(normalize({ ...DEFAULT, face: 0 }));
  const who: Actor | null = momentLight() ? lightActor('gd-actor', code) : actor('gd-actor', code);

  const dim = h('div', { class: 'gd-hole', 'aria-hidden': 'true' });
  const blocks = [0, 1, 2, 3, 4].map(() => h('div', { class: 'gd-block' }));
  const arrow = h('div', { class: 'gd-arrow', 'aria-hidden': 'true' });
  arrow.innerHTML = '<svg viewBox="0 0 40 52"><path d="M20 4v34" /><path d="M7 26l13 14 13-14" /></svg>';
  const text = h('p', { class: 'gd-say', 'aria-live': 'polite' });
  const next = h('button', { class: 'gd-next', type: 'button' });
  const card = h('div', { class: 'gd-card' }, ...(who ? [who.el] : []), h('div', { class: 'gd-bubble' }, text, next));
  const skip = h('button', { class: 'gd-skip', type: 'button' }, gdt('gd.skip'));
  skip.hidden = required;
  const root = h('div', { class: 'gd', role: 'dialog', 'aria-modal': 'true', 'aria-label': gdt('gd.label') }, dim, ...blocks, arrow, card, skip);
  // On the phone the tour is drawn by the phone above its own screens (native/screens/guide.ts); the page's overlay
  // would lie under them.
  const native = kitOn();
  let nat: { paint(v: GuideView): Promise<void>; gone(): void } | null = null;
  const natReady = native ? import('../native/screens/guide').then((m) => { nat = m.guideSurface(); }) : Promise.resolve();
  let holeTap: (() => void) | null = null;
  // The phone's own tab bar: where it draws each button (the page's bar is see-through under it).
  let natTab: ((id: string) => { x: number; y: number; w: number; h: number } | null) | null = null;
  if (native) void import('../native/shellBar').then((m) => { natTab = m.tabRect; });
  let onHash: (() => void) | null = null;
  // Kit screens tell where their nodes are laid out (base.ts 'kit-laid'): a stop on a native screen waits for its
  // screen to be up and lights the node it names.
  const laid = new Map<string, [number, number, number, number]>();
  let laidAt = 0;
  const onLaid = (e: Event) => { const d = (e as CustomEvent<{ laid: Record<string, [number, number, number, number]> }>).detail; for (const [k, r] of Object.entries(d.laid)) laid.set(k, r); laidAt = performance.now(); };
  if (native) addEventListener('kit-laid', onLaid);
  let kitHole: { x: number; y: number; w: number; h: number } | null = null;
  async function kitWait(id: string, since: number, ms: number) {
    const end = performance.now() + ms;
    while (performance.now() < end && !(laid.has(id) && laidAt > since)) await wait(50);
    const r = laid.get(id);
    return r && laidAt > since ? { x: r[0], y: r[1], w: r[2], h: Math.min(r[3], innerHeight * 0.6) } : null;
  }
  if (!native) document.body.append(root);
  document.body.classList.add('guiding');

  let i = -1, navAt = 0;
  let target: HTMLElement | null = null;
  let tapHandler: ((e: Event) => void) | null = null;
  const prebuild = (k?: string) => { if (k) window.dispatchEvent(new CustomEvent('prebuild-tab', { detail: k })); };

  /** The hole round the target (or none), the blockers round the hole, the arrow and the card on the other side. */
  function place() {
    const tap = !!STOPS[i]?.tap;
    if (native) {
      const tr = tap && natTab ? natTab(STOPS[i].tap!) : null;
      const kr = tr ?? kitHole;
      const r = kr ? { left: kr.x, top: kr.y, width: kr.w, height: kr.h } : target?.getBoundingClientRect();
      void natReady.then(() => nat?.paint({
        hole: r ? { x: r.left, y: r.top, w: r.width, h: r.height } : null, tap, code,
        text: text.textContent ?? '', next: next.hidden ? undefined : next.textContent ?? '', skip: skip.hidden ? undefined : skip.textContent ?? '',
        onNext: () => next.click(), onSkip: () => skip.click(), onHole: () => holeTap?.(),
      }));
      return;
    }
    if (!target) {
      root.classList.add('no-hole');
      arrow.hidden = true;
      for (const [k, b] of blocks.entries()) b.style.cssText = k ? 'display:none' : 'inset:0';
      card.classList.remove('top');
      return;
    }
    root.classList.remove('no-hole');
    // The target with whatever sticks out of it (Create's round button rises above the bar).
    const r = [...target.querySelectorAll<HTMLElement>('.fab-disc')].reduce((a, c) => {
      const b = c.getBoundingClientRect();
      return { left: Math.min(a.left, b.left), top: Math.min(a.top, b.top), right: Math.max(a.right, b.right), bottom: Math.max(a.bottom, b.bottom) };
    }, target.getBoundingClientRect() as { left: number; top: number; right: number; bottom: number });
    const pad = tap ? 6 : 8;
    const x = Math.max(4, r.left - pad), y = Math.max(4, r.top - pad);
    const w = Math.min(innerWidth - 8, r.right + pad) - x, hh = Math.min(innerHeight - 8, r.bottom + pad) - y;
    dim.style.cssText = `left:${x}px;top:${y}px;width:${w}px;height:${hh}px;border-radius:${tap ? 22 : 18}px`;
    // Above, below, left, right of the hole; the fifth covers the hole itself on a Next stop.
    blocks[0].style.cssText = `left:0;right:0;top:0;height:${y}px`;
    blocks[1].style.cssText = `left:0;right:0;top:${y + hh}px;bottom:0`;
    blocks[2].style.cssText = `left:0;width:${x}px;top:${y}px;height:${hh}px`;
    blocks[3].style.cssText = `left:${x + w}px;right:0;top:${y}px;height:${hh}px`;
    blocks[4].style.cssText = tap ? 'display:none' : `left:${x}px;top:${y}px;width:${w}px;height:${hh}px`;
    // The card sits where the hole is not: a target in the lower half → card at the top.
    const low = y + hh / 2 > innerHeight / 2;
    card.classList.toggle('top', low);
    arrow.hidden = !tap;
    if (tap) {
      const ax = x + w / 2 - 18;
      const above = low;
      arrow.classList.toggle('up', !above);
      arrow.style.transform = `translate(${ax}px, ${above ? y - 58 : y + hh + 6}px)`;
    }
  }

  function act(g?: Stop['gesture']) {
    if (!who || reduced()) return;
    if (g === 'wave') who.wave(2000);
    else if (g === 'cheer') who.cheer(1800);
    else if (g === 'nod') who.nod();
    else if (g === 'point') {
      // Leans toward the button it wants pressed (no talking: gestures only, owner 2026-11-30).
      const r = target?.getBoundingClientRect();
      who.lean(r && r.left + r.width / 2 < innerWidth / 2 ? -1 : 1);
    }
  }

  function close(read = false) {
    if (!open) return;
    open = false;
    if (read || !required) {
      markSeen(); // finished (or skipped from Settings)
      // Only now the week's gifts (owner 2026-12-02: onboarding, then the guide, then popups; weekGifts.ts).
      setTimeout(() => void import('./weekGifts').then((m) => m.maybeWeekGifts()), 2500);
    }
    if (tapHandler) window.removeEventListener('click', tapHandler, true);
    if (onHash) removeEventListener('hashchange', onHash);
    removeEventListener('kit-laid', onLaid);
    window.removeEventListener('resize', onResize);
    document.body.classList.remove('guiding', 'tabs-up-guide');
    root.classList.add('out');
    nat?.gone();
    setTimeout(() => root.remove(), reduced() ? 0 : 260);
    if (read && !document.body.classList.contains('mushaf-mode')) goMushaf();
  }
  skip.onclick = () => { haptic(8); close(); };

  async function show(k: number) {
    if (!open) return;
    if (k >= STOPS.length) { close(true); return; }
    i = k;
    const s = STOPS[i];
    root.classList.add('moving');
    if (tapHandler) { window.removeEventListener('click', tapHandler, true); tapHandler = null; }
    // The tab bar is hidden on the mushaf until a tap: kept up while the tour points at it.
    document.body.classList.toggle('tabs-up-guide', !!s.tap);
    if (s.tap && document.body.classList.contains('mushaf-mode') && !document.body.classList.contains('tabs-up')) {
      document.body.classList.add('tabs-up');
      await wait(reduced() ? 30 : 280); // the bar slides up (.2 s): measured once it is in place, the whole button lit
    }
    prebuild(s.ahead);
    if (onHash) { removeEventListener('hashchange', onHash); onHash = null; }
    // On the phone a tab stop needs no page element: the phone's bar says where the button is.
    const natHole = native && s.tap && natTab?.(s.tap);
    kitHole = native && s.kit ? await kitWait(s.kit, navAt, 3000) : null;
    if (!open) return;
    target = s.on && !kitHole ? await find(s.on, natHole || (native && s.kit) ? 0 : s.optional ? (native ? 400 : 1500) : 4000) : null;
    if (!open) return;
    // On the phone the screens are its own (no page element to light): the stop is said over the screen instead.
    if (s.on && !target && s.optional && !native) { void show(k + 1); return; }
    target?.scrollIntoView?.({ block: 'nearest' });
    await frame();
    text.textContent = gdt(s.say, s.tap ? { tab: t(TAB_LABEL[s.tap]) } : undefined);
    next.textContent = k === 0 ? gdt('gd.start') : k === STOPS.length - 1 ? gdt('gd.read') : gdt('gd.next');
    next.hidden = !!s.tap;
    skip.hidden = required || k === STOPS.length - 1;
    place();
    root.classList.remove('moving');
    act(s.gesture);
    if (s.tap) {
      const tab = s.tap;
      tapHandler = (e: Event) => {
        const hit = (e.target as Element | null)?.closest('nav.tabbar .tab-btn');
        if (!hit || !hit.classList.contains(tab)) { if (!root.contains(e.target as Node)) { e.stopPropagation(); e.preventDefault(); } return; }
        haptic(10);
        if (tapHandler) window.removeEventListener('click', tapHandler, true);
        tapHandler = null;
        root.classList.add('moving');
        navAt = performance.now(); // the tab's screen comes up after this
        void (async () => {
          if (s.to) {
            const end = performance.now() + 4000;
            while (location.hash !== s.to && performance.now() < end) await wait(60);
            if (!native) await wait(reduced() ? 50 : 320); // the screen's own slide-in (on the phone the stop waits for its screen)
          }
          void show(k + 1);
        })();
      };
      if (native) {
        const btn = target ?? document.querySelector<HTMLElement>(`nav.tabbar .tab-btn.${tab}`);
        holeTap = () => { holeTap = null; btn?.click(); tapHandler?.({ target: btn } as unknown as Event); };
        // A tap on the phone's own bar button (under the hole) moves on too.
        onHash = () => { if (s.to && location.hash === s.to && tapHandler) { holeTap = null; tapHandler({ target: btn } as unknown as Event); } };
        addEventListener('hashchange', onHash);
      } else window.addEventListener('click', tapHandler, true);
    }
  }
  next.onclick = () => { haptic(8); void show(i + 1); };
  const onResize = () => { if (open) place(); };
  window.addEventListener('resize', onResize);

  // In the lighter apps, what the first stops need is on the phone before the tour starts (≤ 2 s).
  void (import.meta.env.VITE_LATE_FILES === '1'
    ? import('../data/lateBoot').then((m) => m.readyFor('#/s/', 2000)).catch(() => {})
    : Promise.resolve()).then(() => requestAnimationFrame(() => { root.classList.add('in'); void show(0); }));
}
