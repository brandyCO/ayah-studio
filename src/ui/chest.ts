// Reward chests (Goals, the path, the gift calendar, the adhkar session): each shows the chest it opens, sized by the
// Light inside. Five builds, each its own object (owner-approved 2026-12-22, drawn in chestKinds.ts):
//   0 wood      < 15 Light   a small crate tied with rope              → the lid flips back
//   1 brass     < 25         a leather travel chest, brass bands, padlock → the lid swings up
//   2 cedar     < 50         a carved chest on gold feet, arched doors    → the doors swing open
//   3 emerald   < 100        a gilded chest crowned, a ruby lock          → the crown lifts and floats
//   4 pearl     100+         a mother-of-pearl casket under a dome        → the dome opens like petals
// States: locked (resting, softly breathing, a little muted), ready (shakes now and then and the lid
// lifts a crack with light behind it, heavier chests shake harder and more slowly), open (claimed:
// lid up, quiet). The amount inside is always shown: never a random prize.
import { h } from './dom';
import { rewardPalette } from './theme';
import { hijriDate } from '../data/hijri';
import { chestGeo, chestParts, TONES, type Pose, type Tone } from './chestKinds';
import './chest.css';

export type ChestTier = 0 | 1 | 2 | 3 | 4;
export type ChestState = 'locked' | 'ready' | 'open';

export const chestTier = (light: number): ChestTier => (light >= 100 ? 4 : light >= 50 ? 3 : light >= 25 ? 2 : light >= 15 ? 1 : 0);

// The Ramadan skin (seasons phase 4, owner go 2026-12-01): through the month the wood, brass and cedar chests turn the
// blues and violet of a Ramadan night, and every lid carries a gold crescent and star instead of the khatam. Emerald and
// pearl keep their own cloth. The Light inside never changes.
const RAMADAN: Partial<Tone>[] = [
  { body: '#5c62c4', shade: '#3f4396', line: '#2e3178' },
  { body: '#3d55c0', shade: '#283b91', line: '#1d2b72' },
  { body: '#56399e', shade: '#3a2575', line: '#2a1a5a' },
  {}, {},
];
let uid = 0;
/** The chest picture (viewBox 80 × 76): five different builds (chestKinds.ts, owner-approved 2026-12-22), drawn in
 *  their own 200-wide units and scaled in (`ART`), so the old frame stays: sizes, the moments' layout, the amount pill.
 *  Speed (owner 2026-11-10, "60fps, every animation"): the picture is a stack of SVGs with the same view-box —
 *  aura, shadow, the light in the opening, box, the treasure inside, the part that opens (a lid with its dark inside,
 *  or the doors / petals as `.ck-pc` pieces, each with its own origin), the lock, four glints — and every moving part is
 *  an HTML layer the compositor moves or fades without repainting anything. How each one opens is in its inline
 *  custom properties (`--op-*` open, `--pk-*` the peek while ready), from chestGeo(). */
const ART = 'translate(1.842 .026) scale(.3816)';
const pct = (n: number) => `${+(n * 100).toFixed(2)}%`;
/** A pose as the inline custom properties chest.css reads (`pre` = op | pk). */
/** The idle peek is a quarter of the moment's (chest.css ck-peek). */
const quarter = (q: Pose): Pose => ({ ...q, t: [q.t[0] / 4, q.t[1] / 4], r: q.r / 4, s: [1 + (q.s[0] - 1) / 4, 1 + (q.s[1] - 1) / 4] });
const poseVars = (pre: string, q: Pose) => `transform-origin:${pct(q.ox)} ${pct(q.oy)};--${pre}-t:${pct(q.t[0])} ${pct(q.t[1])};--${pre}-r:${q.r}deg;--${pre}-s:${q.s[0]} ${q.s[1]}`;
export function chestArt(tier: ChestTier): HTMLElement {
  const ram = hijriDate(new Date())?.month === 9;
  const tone: Tone = ram ? { ...TONES[tier], ...RAMADAN[tier] } : TONES[tier];
  const parts = chestParts(tier, tone), geo = chestGeo(tier);
  const P = rewardPalette();
  const id = `ck${++uid}`;
  const grad = `<radialGradient id="${id}g" cx="50%" cy="50%" r="50%"><stop offset="0" stop-color="${P.core}"/><stop offset=".45" stop-color="${P.hi}" stop-opacity=".8"/><stop offset="1" stop-color="${P.n3}" stop-opacity="0"/></radialGradient>`;
  const sv = (inner: string, vb = '0 0 80 76') => `<svg viewBox="${vb}" aria-hidden="true">${inner}</svg>`;
  const art = (inner: string) => sv(`<g transform="${ART}">${inner}</g>`);
  const [ax, ay, ar] = geo.aura, [mx, my, mrx, mry] = geo.mouth;
  const rays = parts.glow ? Array.from({ length: 12 }, (_, i) => `<path transform="rotate(${i * 30} ${ax} ${ay})" d="M${ax} ${ay}L${ax - 2.5} ${ay - ar - 4}H${ax + 2.5}Z" fill="${P.hi}" opacity="${i % 2 ? .18 : .32}"/>`).join('') : '';
  const lid = geo.lid
    ? `<span class="ck-lid" style="${poseVars('op', geo.lid.open)};${poseVars('pk', quarter(geo.lid.peek)).replace(/^transform-origin:[^;]*;/, '')}">${art(parts.lid)}${parts.inside ? `<span class="ck-in">${art(parts.inside)}</span>` : ''}</span>`
    : '';
  const pieces = geo.pieces.map((g, i) => `<span class="ck-pc r${g.rest}" style="${poseVars('op', g.open)};${poseVars('pk', quarter(g.peek)).replace(/^transform-origin:[^;]*;/, '')}">${art(parts.pieces[i].svg)}</span>`).join('');
  const el = h('span', { class: `ck-art k-${geo.open}`, 'aria-hidden': 'true' });
  el.innerHTML = `
    <span class="ck-aura" style="transform-origin:${pct(ax / 80)} ${pct(ay / 76)}">${sv(`<defs>${grad}</defs>${rays}<circle cx="${ax}" cy="${ay}" r="${ar}" fill="url(#${id}g)" opacity=".5"/>`)}</span>
    ${sv(`<ellipse class="ck-shadow" cx="40" cy="${+(0.026 + 0.3816 * 171).toFixed(2)}" rx="${+(parts.rx * 0.3816).toFixed(2)}" ry="3.1" fill="#000" fill-opacity=".14"/>`)}
    <span class="ck-mouth" style="transform-origin:${pct(mx / 80)} ${pct(my / 76)}">${sv(`<ellipse cx="${mx}" cy="${my}" rx="${mrx}" ry="${mry}" fill="url(#${id}g)"/>`)}</span>
    ${art(parts.box)}
    <span class="ck-heap">${art(parts.heap)}</span>
    ${lid}${pieces}
    <span class="ck-lock">${art(parts.lock)}</span>
    ${parts.glow || tier >= 2 ? `<span class="ck-glints">${geo.glints.map(([x, y], i) =>
      `<span class="ck-gl" style="--i:${i};left:${((x - 3) / 0.8).toFixed(2)}%;top:${((y - 3) / 0.76).toFixed(2)}%">${sv('<path fill="#fff" d="M0 -3L.8 -.8L3 0L.8 .8L0 3L-.8 .8L-3 0L-.8 -.8Z"/>', '-3 -3 6 6')}</span>`).join('')}</span>` : ''}`;
  return el;
}

// A ready chest shakes for ever: pause it while it is off screen, so a long Me page stays smooth.
let seen: IntersectionObserver | null = null;
// A ready chest on screen will likely be tapped: load the opening moment and its sounds while the phone is idle.
let preloaded = false;
function preload() {
  if (preloaded) return;
  preloaded = true;
  const go = () => { void import('./celebrate'); void import('./sfx').then((m) => m.warmSounds()); };
  if ('requestIdleCallback' in window) requestIdleCallback(go, { timeout: 2500 }); else setTimeout(go, 800);
}
function watch(el: HTMLElement) {
  if (typeof IntersectionObserver === 'undefined') return;
  seen ??= new IntersectionObserver((es) => {
    for (const e of es) {
      e.target.classList.toggle('off', !e.isIntersecting);
      if (e.isIntersecting) preload();
    }
  });
  seen.observe(el);
}

let warmedTiers = '';
function warm(light: number) {
  const t = String(chestTier(light));
  if (warmedTiers.includes(t)) return;
  warmedTiers += t;
  const go = () => {
    void import('./celebrate');
    void import('../native/moment').then((m) => { if (m.momentsNative()) void import('../native/moments/chestScene').then((c) => c.warmChest(light)); });
  };
  if ('requestIdleCallback' in window) requestIdleCallback(go, { timeout: 1500 }); else setTimeout(go, 600);
}
/** A goal's chest: the picture, its state and the Light it holds. `onOpen` runs when a ready chest is tapped. */
export function chest(light: number, state: ChestState, label: string, onOpen?: (el: HTMLElement) => void): HTMLElement {
  const tier = chestTier(light);
  const art = chestArt(tier);
  const amount = h('span', { class: 'ck-amt' }, `✦ ${light}`);
  if (state === 'ready' && onOpen) {
    // Instant like Duolingo (owner 2026-12-07): it reacts on touch-down, and the moment's code and pictures are made
    // ahead while the chest waits on screen, so the tap never waits for them.
    const b: HTMLButtonElement = h('button', { class: `chest t${tier} ready`, type: 'button', 'aria-label': label, onclick: () => onOpen(b),
      onpointerdown: () => b.animate([{ scale: '1' }, { scale: '.9 .86' }], { duration: 70, easing: 'ease-out', fill: 'forwards' }),
      onpointerup: () => b.animate([{ scale: '.9 .86' }, { scale: '1.08 1.1' }, { scale: '1' }], { duration: 260, easing: 'ease-out' }),
      onpointercancel: () => b.getAnimations().forEach((x) => x.cancel()) }, art, amount);
    watch(b);
    warm(light);
    return b;
  }
  return h('span', { class: `chest t${tier} ${state}`, role: 'img', 'aria-label': label }, art, amount);
}
