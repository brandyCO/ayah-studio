// "Welcome to your league" (owner request 2026-11-19, "another one, the way Duolingo does it"): the league-intro
// pattern, in our own art. While the league loads, the league's emblem drops in with a squash and a shine, the
// user's character waves beside it, the title and the one rule ("the top 3 move up") come in, and a chunky
// Continue button fills like a loading bar. Once the league is there the button pops ready; a tap sends the emblem
// up into the league card and the real leaderboard rows slide in one after another, the user's row last with a
// bounce. Only transform / opacity move.
import './rankWelcome.css';
import { tierEmblem } from './rankMoment';
import { actor, myFigureCode } from './actor';
import { rt, type RankKey } from '../i18n/ranks';
import { h } from './dom';
import { coverPage } from './coverPage';
import { sfx } from './sfx';
import { drop, own, rise, springValues, stagger } from './juice';
import { momentsNative } from '../native/moment';
import { stageOn } from '../native/stage';
import { stageActor, type StageActor } from '../native/stageActor';

// Real spring physics (owner 2026-11-19: "not smooth and satisfying the squashing"), from the motion engine
// (juice.ts): every bounce is simulated once and played as keyframes at 60 a second, so it squashes on impact,
// stretches back, wobbles and settles like a body, not along a fixed curve.
const F = 1000 / 60;
const play = (el: Element, frames: Keyframe[], delay = 0) => { own(el); return el.animate(frames, { duration: (frames.length - 1) * F, delay, fill: 'both', easing: 'linear' }); };
/** A pop: scale from `s0` to 1 with an overshoot, squashing a little as it lands. */
const pop = (s0: number, k = 420, c = 12) => springValues({ from: s0, to: 1, stiffness: k, damping: c })
  .map((v) => ({ transform: `scale(${(v + (v - 1) * 0.35).toFixed(3)}, ${(v - (v - 1) * 0.35).toFixed(3)})` }));

const tierKey = ['lantern', 'star', 'moon', 'dawn', 'sun'];
const vibrate = (p: number | number[]) => { try { navigator.vibrate?.(p); } catch { /* ignore */ } };
const READY_MIN = 1500, READY_MAX = 6000;

export function welcomeReveal(done: Promise<unknown>, tier: () => number | null): Promise<void> {
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const first = tier();
  let sel = Math.max(0, Math.min(4, first ?? 0));
  const em = h('span', { class: 'rw-em' }, tierEmblem(sel));
  // Played by the phone where it can (going native, owner 2026-12-02): momentWelcome.ts; this screen is then only
  // measured and drawn into its pictures, and the character is drawn by the native stage.
  const native = !still && momentsNative();
  const nme: StageActor | null = native && stageOn() && myFigureCode() ? stageActor('rw-actor') : null;
  const me = nme ?? (still || !myFigureCode() ? null : actor('rw-actor'));
  const title = h('h2', {}, rt('rk.leagueTitle', { tier: rt(`rk.tier.${tierKey[sel]}` as RankKey) }));
  const label = h('span', { class: 'rw-label' }, rt('rk.continue'));
  const fill = h('i', { class: 'rw-fill' });
  const btn = h('button', { class: 'rw-btn', disabled: true, 'aria-label': rt('rk.continue') }, fill, label);
  const wait = h('p', { class: 'rw-wait' }, rt('rk.joinSub'));
  const el = h('div', { class: `rw${still ? ' still' : ''}`, role: 'dialog', 'aria-modal': 'true', 'aria-label': rt('rk.joinTitle') },
    h('div', { class: 'rw-stage' },
      h('span', { class: 'rw-rays', 'aria-hidden': 'true' }),
      h('span', { class: 'rw-spark s1' }), h('span', { class: 'rw-spark s2' }), h('span', { class: 'rw-spark s3' }),
      em, me ? h('span', { class: 'rw-me' }, me.el) : ''),
    h('div', { class: 'rw-text' }, h('p', { class: 'rw-kick' }, rt('rk.welcomeKicker')), title, h('p', { class: 'rw-line' }, rt('rk.welcomeLine'))),
    h('div', { class: 'rw-foot' }, btn, wait));
  document.body.append(el);
  // The welcome is opaque and fills the screen, yet the Ranks page behind it (podium beams, floating discs, the hero's
  // turning rays, skeletons) was styled, painted and composited every frame while the league loaded: on a slow phone
  // the emblem's drop and the loading bar stuttered (owner 2026-11-30, "the loading animation of Ranks lags"). The page
  // is skipped (content-visibility: hidden) once the welcome has faded in, and comes back when the league is there
  // (just after the Continue button's pop has started, which runs on the graphics chip), so the emblem can fly into it.
  const uncover = coverPage(el, still ? 0 : 220);
  const t0 = performance.now();
  if (native) return nativeWelcomeFlow(el, { em, title, btn, fill, label, wait, me: nme, sel, first, done, tier, uncover, t0 }, () => webFlow());
  return webFlow();
  function webFlow(): Promise<void> {
  if (!still) {
    requestAnimationFrame(() => requestAnimationFrame(() => {
      el.classList.add('go');
      drop(em.firstElementChild!, { height: 240, delay: 60 });
      rise(el.querySelector('.rw-text')!, 28, { delay: 520, feel: 'bouncy' });
      rise(el.querySelector('.rw-foot')!, 36, { delay: 680, feel: 'bouncy' });
    }));
    setTimeout(() => { sfx.pop(2); vibrate(12); }, 60 + 18 * F);      // the emblem hits the ground
    setTimeout(() => { me?.wave(1400); }, 650);
    setTimeout(() => { if (!ready) me?.think(); }, 2300);   // still on its way: a hand at the chin while it waits
  }
  let ready = false;
  const setReady = () => {
    if (ready) return;
    ready = true;
    const n = tier();
    if (n !== null && n !== sel) {
      sel = Math.max(0, Math.min(4, n));
      em.replaceChildren(tierEmblem(sel));
      title.textContent = rt('rk.leagueTitle', { tier: rt(`rk.tier.${tierKey[sel]}` as RankKey) });
    }
    btn.disabled = false;
    el.classList.add('ready');
    if (!still) { play(btn, pop(0.86)); play(em.firstElementChild!, pop(0.92, 360, 10)); sfx.shimmer(); vibrate(8); me?.hop(0.8); setTimeout(() => me?.cheer(1200), 380); } // one hop, never two in a row (owner 2026-11-19)
    btn.focus({ preventScroll: true });
    setTimeout(uncover, still ? 0 : 120);
  };
  let loaded = false;
  void done.then(() => { loaded = true; }, () => { loaded = true; });
  const check = () => {
    const t = performance.now() - t0;
    if ((loaded && t >= READY_MIN) || t >= READY_MAX) setReady(); else setTimeout(check, 60);
  };
  check();

  return new Promise((resolve) => {
    btn.addEventListener('click', () => {
      if (!ready || el.classList.contains('out')) return;
      uncover(); // already back since ready; never left covered
      sfx.whoosh();
      // The emblem rises into the league card's emblem, the rest of the screen fades, and the real rows slide in.
      const to = document.querySelector('.rk-hero-em')?.getBoundingClientRect();
      const from = em.getBoundingClientRect();
      if (!still && to && to.width) {
        const k = to.width / from.width;
        em.style.setProperty('--fly', `translate(${to.left + to.width / 2 - (from.left + from.width / 2)}px, ${to.top + to.height / 2 - (from.top + from.height / 2)}px) scale(${k})`);
        el.classList.add('fly');
      }
      el.classList.add('out');
      const rows = [...document.querySelectorAll<HTMLElement>('.rk-list .rk-row')].filter((r) => {
        const b = r.getBoundingClientRect(); return b.bottom > 0 && b.top < innerHeight;
      });
      // The rows spring in one after another, the user's own last and bouncier.
      if (!still) stagger(rows, (r, delay) => {
        const mine = r.classList.contains('me');
        rise(r, mine ? 44 : 34, { delay, feel: mine ? 'bouncy' : 'gentle', scale0: mine ? 0.92 : 1 });
      }, 55, 120);
      setTimeout(() => { el.remove(); resolve(); }, still ? 0 : 520);
    });
  });
}
}

interface NativeArgs {
  em: HTMLElement; title: HTMLElement; btn: HTMLButtonElement; fill: HTMLElement; label: HTMLElement; wait: HTMLElement;
  me: StageActor | null; sel: number; first: number | null; done: Promise<unknown>; tier: () => number | null; uncover: () => void; t0: number;
}
/** The welcome played by the phone (momentWelcome.ts); the web one when the phone cannot. */
async function nativeWelcomeFlow(el: HTMLElement, a: NativeArgs, web: () => Promise<void>): Promise<void> {
  const m = await import('../native/momentWelcome').catch(() => null);
  const nat = m ? await m.nativeWelcome({
    el, em: a.em, text: el.querySelector<HTMLElement>('.rw-text')!, title: a.title, foot: el.querySelector<HTMLElement>('.rw-foot')!,
    btn: a.btn, fill: a.fill, label: a.label, wait: a.wait, me: a.me, sel: a.sel, known: a.first !== null,
    titleOf: (n) => rt('rk.leagueTitle', { tier: rt(`rk.tier.${tierKey[n]}` as RankKey) }), pop,
  }).catch(() => null) : null;
  if (!nat) return web();
  let ready = false;
  const setReady = () => {
    if (ready) return;
    ready = true;
    const n = Math.max(0, Math.min(4, a.tier() ?? a.sel));
    a.title.textContent = rt('rk.leagueTitle', { tier: rt(`rk.tier.${tierKey[n]}` as RankKey) });
    a.btn.disabled = false;
    el.classList.add('ready');
    nat.ready(n);
    setTimeout(a.uncover, 120);
  };
  let loaded = false;
  void a.done.then(() => { loaded = true; }, () => { loaded = true; });
  const check = () => {
    const t = performance.now() - a.t0;
    if ((loaded && t >= READY_MIN) || t >= READY_MAX) setReady(); else setTimeout(check, 60);
  };
  check();
  return new Promise((resolve) => {
    let gone = false;
    const go = () => {
      if (!ready || gone) return;
      gone = true;
      a.uncover();
      sfx.whoosh();
      const to = document.querySelector('.rk-hero-em')?.getBoundingClientRect() ?? null;
      const rows = [...document.querySelectorAll<HTMLElement>('.rk-list .rk-row')].filter((r) => {
        const b = r.getBoundingClientRect(); return b.bottom > 0 && b.top < innerHeight;
      });
      stagger(rows, (r, delay) => {
        const mine = r.classList.contains('me');
        rise(r, mine ? 44 : 34, { delay, feel: mine ? 'bouncy' : 'gentle', scale0: mine ? 0.92 : 1 });
      }, 55, 120);
      void nat.leave(to).then(resolve);
    };
    nat.onOk(go);
    // A keyboard's Enter on the (unseen) focused button.
    a.btn.addEventListener('click', go);
  });
}
