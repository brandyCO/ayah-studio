// The user's own character as an actor in the app's moments (owner request 2026-11-10): beside the chest it
// watches each tap and cheers when it bursts, it celebrates the streak, reacts to the Monday league result
// and waves from the streak card on Me. Only when the user has made a character (Ranks → Make your
// character); otherwise the moments stay as they were. Reduced motion: the character stands still.
// Speed (owner 2026-11-10, "it lags a little when I press the characters"): the whole-body moves (hop, lean, sink,
// stretch, the breathing bob) and the ground shadow run on HTML layers around the SVG (`layer()`), which the
// compositor moves without repainting anything; only the head, eyes and arms still move inside the drawing.
import { FIG_CODE, XPS2, bendyData, encode, faceGroup, figureSvg, isMyCode, normalize, parse, rides, type Fig, type Xp } from './figure';
import { h } from './dom';
import { own, reduced } from './juice';
import { sfx } from './sfx';
import { ENERGY, SIGNATURE, acted, gesture, type Gesture } from './rig';
import { BOLD_BOX, CALM_BOX } from './bendyBox';
import { forget, host, inWorker, nextId, onCover, onIn, pageDpr, skipped } from './stageHost';
import type { Cmd } from './bendyStage';
import type { Msg } from './folkPlay';
import { keepHabit, persona, personaOf, restFace } from '../data/persona';
import { hijriDate } from '../data/hijri';
import { nightTimes } from '../data/nightCalm';
import { maghribOf } from '../data/rankDay';
import { animalLayer, animalsReact, rideGroup, rideTake } from './animalActor';
import './figure.css';

/** The character this device last saved (kept by setFigure in together/ranks.ts). */
export function myFigureCode(): string | null {
  try { const c = localStorage.getItem('rankFigure'); return c && FIG_CODE.test(c) ? c : null; } catch { return null; }
}

/** Keeps in this copy of the drawing only what `sel` matches (and the groups around it). */
function only(svg: SVGSVGElement, sel: string) {
  const bob = svg.querySelector('.fg-bob');
  if (!bob) return;
  const keep = [...bob.querySelectorAll(sel)];
  const walk = (n: Element) => {
    for (const c of [...n.children]) {
      if (keep.includes(c)) continue;
      if (keep.some((k) => c.contains(k))) walk(c); else c.remove();
    }
  };
  walk(bob);
}

/** Wraps the character's SVG in `root` in HTML layers: a ground shadow, a mover (hops, leans), a breathing layer,
 *  and the drawing cut into stacked copies — body, head (swaying on its own layer), raised arms, the waving arm —
 *  so every moving part is moved by the compositor without repainting. Same picture: each copy has the same
 *  view-box and the parts keep their order; the SVG's own shadow, bob, sway and wave are switched off by CSS. */
export function layer(root: Element) {
  const svg = root.querySelector<SVGSVGElement>('svg.fg');
  if (!svg || svg.parentElement?.classList.contains('fg-bb')) return;
  const kidHead = svg.classList.contains('fg-k');
  // The animals first (animalActor.ts): a companion in front, a mount behind, or the mount under its rider, each on
  // layers of their own; what is left is the character, layered as always.
  const ride = svg.classList.contains('fg-rides') ? rideTake(svg) : null;
  const petG = svg.querySelector(':scope > .fg-pet'), mountG = svg.querySelector(':scope > .fg-mount');
  const pet = petG ? animalLayer(svg, petG, 'fg-pl') : null;
  const mount = !ride && mountG ? animalLayer(svg, mountG, 'fg-mt') : null;
  const back = backLayers(svg);
  const copy = (sel: string) => {
    const c = svg.cloneNode(true) as SVGSVGElement;
    c.removeAttribute('role'); c.removeAttribute('aria-label'); c.setAttribute('aria-hidden', 'true');
    only(c, sel);
    return c;
  };
  const head = copy('.fg-head');
  const up = copy('.fg-up, .fg-wv');
  up.querySelector('.fg-wave-arm')?.remove();
  const wave = copy('.fg-wave-arm');
  // A hijab's or shemagh's cape lies over the chest: what is held in front of it (and the hands holding it) is drawn
  // over the head, on a layer of its own after the head's.
  const fore = svg.querySelector('.fg-fore') ? copy('.fg-fore') : null;
  const waveO = svg.querySelector('.fg-wave-arm')?.getAttribute('data-o');
  svg.querySelectorAll('.fg-head, .fg-up, .fg-wv, .fg-fore').forEach((e) => e.remove());
  const lay = h('span', { class: `fg-lay${kidHead ? ' kid' : ''}${ride ? ' ride' : ''}` });
  const bb = h('span', { class: 'fg-bb' });
  svg.replaceWith(lay);
  // The feelings' arm poses (rig.ts) are added between these when they first play.
  bb.append(svg, ...twinkles(svg), h('span', { class: 'fg-hd' }, h('span', { class: 'fg-hn' }, head, ...twinkles(head))),
    ...(fore ? [h('span', { class: 'fg-fo' }, fore, ...twinkles(fore))] : []),
    h('span', { class: 'fg-pt' }, up, ...twinkles(up)), h('span', { class: 'fg-wa', style: waveO ? `transform-origin:${waveO}` : undefined }, wave, ...twinkles(wave)));
  lay.append(...back);
  if (mount) lay.append(mount);
  // One motion per layer (motion engine pass 2026-11-19): a CSS loop and a scripted move on the same element, or two
  // moves on the same one, push all of its motion onto the main thread (the chest lagged on slow phones). So the idle
  // loops keep their own layers (`fg-hd` sway, `fg-bb` breath, `fg-sh` shadow) and the scripted moves get the ones
  // inside or around them: `fg-hn` the head's nods and glances, `fg-ln` leans and sinks, `fg-mv` hops and gestures,
  // the shadow's `i` its squash.
  const mv = h('span', { class: 'fg-mv' }, h('span', { class: 'fg-ln' }, bb));
  // A rider has no shadow of its own (its mount's is on the ground).
  if (ride) lay.append(rideGroup(ride, [mv])); else lay.append(h('span', { class: 'fg-sh' }, h('i', {})), mv);
  if (pet) lay.append(pet);
}
// Speed pass 2026-11-24 (owner: "each preview lags on opening"): a twinkle, a glow or the aura's turning rays animated
// inside the drawing made the browser repaint the whole character every frame (a mythic robe in the shop: 18 fps at
// 6× CPU). They move on HTML layers now, which the compositor fades and turns; nothing inside an SVG animates.
const PLAIN = /^(defs|linearGradient|radialGradient|pattern|clipPath|mask|filter|symbol|style)$/i;
const FX = ['fg-twinkle', 'fg-glow', 'fg-spin'];
/** A copy of `svg` holding only `keep` (and every gradient), its animation classes taken off. */
function fxCopy(svg: SVGSVGElement, keep: Element[]): SVGSVGElement {
  const c = svg.cloneNode(true) as SVGSVGElement;
  c.setAttribute('class', 'fg-fxs'); c.removeAttribute('role'); c.removeAttribute('aria-label'); c.setAttribute('aria-hidden', 'true');
  const src = [...svg.querySelectorAll('*')], dst = [...c.querySelectorAll('*')];
  const kept = new Set(keep.map((k) => dst[src.indexOf(k)]));
  const walk = (n: Element) => {
    for (const ch of [...n.children]) {
      if (kept.has(ch) || PLAIN.test(ch.tagName)) continue;
      if ([...kept].some((k) => ch.contains(k))) walk(ch); else ch.remove();
    }
  };
  walk(c);
  c.querySelectorAll(FX.map((x) => `.${x}`).join(',')).forEach((e) => { e.classList.remove(...FX); (e as SVGElement).style.animationDelay = ''; });
  return c;
}
/** The light behind the character (a mythic aura, a legendary glow: drawn outside the body group, so it never bobs)
 *  taken out of the drawing onto layers of its own, behind it: the still part, the turning rays, the pulsing glows. */
function backLayers(svg: SVGSVGElement): HTMLElement[] {
  const els = [...svg.children].filter((e) => !PLAIN.test(e.tagName) && !e.matches('.fg-act, .fg-shadow'));
  if (!els.length) return [];
  els.forEach((e) => e.remove());
  // Put them back for the copy only (the copies are made from `svg`, which no longer holds them).
  const host = svg.cloneNode(false) as SVGSVGElement;
  for (const e of svg.children) if (PLAIN.test(e.tagName)) host.append(e.cloneNode(true));
  host.append(...els);
  const all = [...host.querySelectorAll('*')];
  const spin = all.filter((e) => e.classList.contains('fg-spin'));
  const glow = all.filter((e) => e.classList.contains('fg-glow') && !spin.some((s) => s.contains(e)));
  const tw = all.filter((e) => e.classList.contains('fg-twinkle') && !spin.some((s) => s.contains(e)));
  const moving = new Set([...spin, ...glow, ...tw]);
  const still = els.filter((e) => !moving.has(e) && ![...moving].some((m) => e.contains(m)));
  const out: HTMLElement[] = [];
  const lay = (keep: Element[], cls: string, inner = false) => {
    if (!keep.length) return;
    const c = fxCopy(host, keep);
    out.push(h('span', { class: `fg-bk ${cls}` }, inner ? h('i', {}, c) : c));
  };
  lay(still, 'still');
  for (const s of spin) {
    const o = (s as SVGElement).style.transformOrigin.match(/([\d.]+)px ([\d.]+)px/);
    lay([s], 'spin', true);
    if (o) (out[out.length - 1].firstElementChild as HTMLElement).style.transformOrigin = `${(+o[1] / 2).toFixed(2)}% ${(+o[2] / 2.62).toFixed(2)}%`;
  }
  lay(glow, 'glow');
  lay(tw.filter((_, i) => i % 2 === 0), 'tw');
  lay(tw.filter((_, i) => i % 2 === 1), 'tw b');
  return out;
}
/** Twinkles inside one copy: lifted onto two layers over it (alternate twinkles out of step); glows stay, still. */
function twinkles(svg: SVGSVGElement): HTMLElement[] {
  svg.querySelectorAll('.fg-glow, .fg-spin').forEach((e) => e.classList.remove('fg-glow', 'fg-spin'));
  const tw = [...svg.querySelectorAll('.fg-twinkle')];
  if (!tw.length) return [];
  const out = [tw.filter((_, i) => i % 2 === 0), tw.filter((_, i) => i % 2 === 1)].filter((g) => g.length)
    .map((g, i) => h('span', { class: `fg-tw${i ? ' b' : ''}` }, fxCopy(svg, g)));
  tw.forEach((e) => e.remove());
  return out;
}

/** Sets a pose class (cheer, waving, sleepy) on the character: on every layer of a layered one. */
export function poseClass(root: Element, c: string, on: boolean) {
  root.querySelectorAll('svg.fg, .fg-lay').forEach((e) => e.classList.toggle(c, on));
  // A bendy character holds it in its player (the arms up, a wave, dozing).
  const bs = root.classList.contains('fg-bendy') ? [root] : [...root.querySelectorAll('.fg-bendy')];
  for (const b of bs) holders.get(b)?.(c, on);
}
const holders = new WeakMap<Element, (c: string, on: boolean) => void>();

// The mover's box is the drawing (200 × 262 view-box units), so view-box units become percentages.
const ux = (n: number) => `${(n / 2).toFixed(2)}%`;
const uy = (n: number) => `${(n / 2.62).toFixed(2)}%`;
const parts = (root: Element) => {
  const mv = root.querySelector<HTMLElement>('.fg-mv');
  return {
    svg: root.querySelector<SVGSVGElement>('svg.fg'),
    /** HTML mover (percent units) when layered, else the SVG group (view-box units). */
    act: (mv ?? root.querySelector<SVGGElement>('.fg-act')) as Element | null,
    /** The lean layer (leans, sinks, stretches) inside the mover, so they never share it with a hop. */
    lean: (root.querySelector('.fg-ln') ?? mv ?? root.querySelector<SVGGElement>('.fg-act')) as Element | null,
    tx: mv ? ux : (n: number) => `${n}px`,
    ty: mv ? uy : (n: number) => `${n}px`,
    head: (root.querySelector('.fg-hn') ?? root.querySelector('.fg-head')) as Element | null,
    /** Head moves add onto the SVG head's own sway; on a layered one they have a layer of their own. */
    comp: (root.querySelector('.fg-hn') ? 'replace' : 'add') as CompositeOperation,
    eyes: root.querySelector<SVGGElement>('.fg-eyes'),
    shadow: (root.querySelector('.fg-sh > i') ?? root.querySelector('.fg-shadow')) as Element | null,
  };
};

/** A hop: crouch, stretch on the way up, squash on landing. */
export function hop(root: Element, height = 26, ms = 620, sound = true, quiet = true) {
  const { act, shadow, ty } = parts(root);
  if (!act || reduced()) return;
  // While a recitation plays the character only nods (it is listening), unless it is cheering a finished surah.
  if (quiet && document.documentElement.classList.contains('reciting')) { nod(root, 3); return; }
  // A rider stays in the saddle: a small bounce, and the mount answers instead.
  const riding = !!root.querySelector('.fg-rdg');
  if (riding) { if (height >= 12) animalsReact(root, 'hop', 1); height = Math.min(height, 5); }
  own(act); if (shadow) own(shadow);
  act.animate([
    { transform: 'none' },
    { transform: `translateY(${ty(4)}) scale(1.08, .9)`, offset: 0.16 },
    { transform: `translateY(${ty(-height)}) scale(.94, 1.08)`, offset: 0.42, easing: 'cubic-bezier(.3, 0, .6, 1)' },
    { transform: `translateY(${ty(2)}) scale(1.12, .86)`, offset: 0.72 },
    { transform: `translateY(${ty(-3)}) scale(.98, 1.03)`, offset: 0.86 },
    { transform: 'none' },
  ], { duration: ms, easing: 'cubic-bezier(.3, .7, .4, 1)' });
  shadow?.animate([{ scale: '1' }, { scale: '1.06', offset: 0.16 }, { scale: '.45', offset: 0.42 }, { scale: '1.1', offset: 0.72 }, { scale: '1' }], { duration: ms });
  if (!riding && height >= 12) animalsReact(root, 'hop', Math.min(1.4, height / 24));
  if (sound) setTimeout(() => sfx.land(), ms * 0.7);
}
/** A little nod of the head. */
export function nod(root: Element, deg = 6) {
  const { head, ty, comp } = parts(root);
  if (!head || reduced()) return;
  if (comp === 'replace') own(head);
  head.animate([{ rotate: '0deg', translate: '0 0' }, { rotate: `${-deg}deg`, translate: `0 ${ty(2)}`, offset: 0.35 }, { rotate: `${deg * 0.5}deg`, translate: '0 0', offset: 0.7 }, { rotate: '0deg', translate: '0 0' }], { duration: 560, easing: 'ease-in-out', composite: comp });
}
/** A glance to one side (eyes and head), then back. */
export function glance(root: Element, dir = Math.random() < 0.5 ? -1 : 1, ms = 1300) {
  const { eyes, head, comp } = parts(root);
  if (reduced()) return;
  if (head && comp === 'replace') own(head);
  // The eyes jump there and back (as eyes do) and hold between: a glide inside the drawing kept the phone restyling
  // the character every frame of the glance; a held look costs a frame at each jump.
  const to = `translateX(${dir * 4}px)`;
  eyes?.animate([{ transform: 'none' }, { transform: 'none', offset: 0.14 }, { transform: to, offset: 0.15 }, { transform: to, offset: 0.7 }, { transform: 'none', offset: 0.71 }, { transform: 'none' }], { duration: ms, composite: 'add' });
  head?.animate([{ rotate: '0deg' }, { rotate: `${dir * 4}deg`, offset: 0.25 }, { rotate: `${dir * 4}deg`, offset: 0.7 }, { rotate: '0deg' }], { duration: ms, easing: 'ease-in-out', composite: comp });
}
/** Sparkles bursting out of the middle of `box` (a positioned element). */
export function sparkle(box: HTMLElement, n = 14, at = 0.45) {
  if (reduced()) return;
  // Placed in percentages, never measured: a read of the box's size in the middle of a moment made the phone lay
  // out the whole screen first (~25 ms on a slow phone when the chest burst).
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2 + Math.random() * 0.4, r = 60 * (0.6 + Math.random() * 0.6);
    const sp = h('span', { class: 'fb-spark', 'aria-hidden': 'true' });
    sp.style.cssText = `left:calc(50% - 7px);top:${(at * 100).toFixed(1)}%;--dx:${Math.cos(a) * r}px;--dy:${Math.sin(a) * r * 0.8}px;animation-delay:${Math.random() * 120}ms;--s:${(0.6 + Math.random() * 0.8).toFixed(2)}`;
    box.append(sp);
    setTimeout(() => sp.remove(), 1200);
  }
}

// Speed (old-phone pass, round 3): a character's idle loop (breathing, blinking, head sway) only runs while it is on
// screen; off screen its animations pause (`.fg-off`), so a page with several characters costs nothing for the
// ones scrolled away. One shared observer for all of them.
let watch: IntersectionObserver | null = null;
function rest(el: HTMLElement) {
  if (typeof IntersectionObserver === 'undefined') return;
  watch ??= new IntersectionObserver((es) => { for (const e of es) { e.target.classList.toggle('fg-off', !e.isIntersecting); if (!e.target.isConnected) watch!.unobserve(e.target); } });
  el.classList.add('fg-off');
  watch.observe(el);
}

export interface Actor {
  el: HTMLElement;
  /** A small hop (`k` 0–1 how big). */
  hop(k?: number): void;
  /** Arms up and two happy hops, with sparkles; the arms come down after `ms`. */
  cheer(ms?: number): void;
  /** Waves for `ms`. */
  wave(ms?: number): void;
  /** Leans towards `dir` (−1 left, 1 right) as if watching closely. */
  lean(dir: number): void;
  /** Sinks a little and looks down (a calm "not this time"), then stands up again. */
  sink(): void;
  nod(): void;
  glance(dir?: number): void;
  /** A long slow stretch, arms up (mornings). */
  stretch(): void;
  /** Shows an expression for `ms` (with a face; null = back to the face as built). */
  face(xp: Xp | null, ms?: number): void;
  /** A right answer: a quick bounce and a nod. */
  happy(): void;
  /** A mistake: a calm tilt and an open hand, never sad. */
  encourage(): void;
  /** Hands on the hips, chin up (a new league, a level). */
  proud(): void;
  /** Hand at the chin, head tilted (a hint, loading). */
  think(): void;
  /** Hands up beside the face (a rare prize). */
  surprised(): void;
  /** Hand on the heart and a bow (a greeting, a friend). */
  salam(): void;
  /** Both hands raised in du'a, the head bowed. */
  dua(): void;
  /** Both hands on the heart, a small bow (a gift from a friend). */
  grateful(): void;
  /** Hands together low, the head turned aside (a new look). */
  shy(): void;
  /** A fist up, a hand on the hip (a lesson starts, a streak to keep). */
  determined(): void;
  /** Fists by the cheeks, two small bounces (a chest before it opens). */
  excited(): void;
  /** A hand wipes the forehead (kept just in time). */
  relief(): void;
  /** Arms open wide (welcome back). */
  welcome(): void;
  /** A hand cupped behind the ear (a recitation). */
  listen(): void;
}

/** How the character looks on Me at this moment of the day (owner idea 2026-11-10, "reacts to your day"):
 *  after a page counted today it holds the mushaf; at night it sits by its lantern, and once the bedtime du'a
 *  is said it dozes; in the morning it stretches when it first appears. */
export type DayMode = 'morning' | 'reading' | 'night' | 'asleep' | 'day' | 'suhoor' | 'iftar' | 'qadr';
/** Ramadan's quiet moments (seasons phase 4, owner go 2026-12-01): at suhoor, the last hour and a half before Fajr, a
 *  sleepy smile over a glass of water; at Maghrib, for 45 minutes, the fast broken with a date, eyes closed; on the odd
 *  nights of the last ten, after Isha, sitting still in du'a. Faces are held by Me (`a.face(…, 0)`), nothing jumps. */
export const QUIET_MODES: readonly DayMode[] = ['night', 'asleep', 'suhoor', 'iftar', 'qadr'];
function ramadanMode(now: Date, bedtime: boolean): 'suhoor' | 'iftar' | 'qadr' | null {
  const h = hijriDate(now);
  if (h?.month !== 9) return null;
  const ms = now.getTime(), { fajr, isha } = nightTimes(now);
  if (ms >= fajr - 100 * 60e3 && ms < fajr) return 'suhoor';
  const dk = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
  const mg = maghribOf(dk).getTime();
  if (ms >= mg && ms < mg + 45 * 60e3) return 'iftar';
  // The night of the 21st begins at the Maghrib of the 20th.
  const night = ms >= mg ? h.day + 1 : ms < fajr ? h.day : 0;
  if (!bedtime && night >= 21 && night <= 29 && night % 2 && (ms >= isha || ms < fajr)) return 'qadr';
  return null;
}
/** A du'a or adhkar session said in full in the last three minutes (adhkar.ts): the character on Goals / Me raises
 *  its hands in du'a once when you come back. Read once, then forgotten. */
export function duaJustSaid(): boolean {
  try {
    const t = Number(sessionStorage.getItem('duaSaid') || 0);
    if (!t) return false;
    sessionStorage.removeItem('duaSaid');
    return Date.now() - t < 180e3;
  } catch { return false; }
}
/** Whether this code rides its mount (a horse or camel picked, Riding chosen in the builder). */
export const ridesCode = (code: string | null): boolean => { const f = parse(code); return !!f && rides(f); };

export function dayLook(code: string | null, o: { read: boolean; bedtime: boolean; now?: Date }): { code: string | null; mode: DayMode } {
  const f = parse(code);
  if (!f) return { code, mode: 'day' };
  const now = o.now ?? new Date();
  const hr = now.getHours();
  const rm = ramadanMode(now, o.bedtime);
  if (rm === 'suhoor') return { code: encode(normalize({ ...f, pose: 1, hold: 20 })), mode: rm };
  if (rm === 'iftar') return { code: encode(normalize({ ...f, pose: 1, hold: 11 })), mode: rm };
  if (rm === 'qadr') return { code: encode(normalize({ ...f, pose: 1, hold: 4 })), mode: rm };
  const night = hr >= 21 || hr < 4;
  if (night) {
    const g = normalize({ ...f, pose: 1, hold: o.bedtime ? f.hold === 3 ? 0 : f.hold : 5 });
    return { code: encode(g), mode: o.bedtime ? 'asleep' : 'night' };
  }
  if (o.read && f.hold !== 2 && f.hold !== 3) return { code: encode(normalize({ ...f, hold: 2 })), mode: 'reading' };
  return { code, mode: hr >= 4 && hr < 10 ? 'morning' : 'day' };
}

// During a recitation the character sits and listens quietly (owner pick 2026-11-11): no sway, a slow calm breath,
// the head bowed a little, nothing moving to the words (html.reciting, set by the player). When a surah is recited
// to its end, every character on screen stands up happy.
const live = new Set<WeakRef<HTMLElement>>();
const acts = new WeakMap<HTMLElement, Actor>();
let heard = false;
function listenForSurahs() {
  if (heard || typeof WeakRef === 'undefined') return;
  heard = true;
  const each = (run: (a: Actor) => void) => {
    for (const r of live) {
      const el = r.deref();
      if (!el || !el.isConnected) { live.delete(r); continue; }
      if (el.classList.contains('fg-off')) continue;
      const a = acts.get(el);
      if (a) run(a);
    }
  };
  window.addEventListener('recitation-surah', () => each((a) => setTimeout(() => a.cheer(2200), 300)));
  // A recitation starting: every character on screen cups a hand behind the ear once, then listens quietly
  // (phase 2 feelings, owner go 2026-12-01). Not again within a minute (pause and play).
  let was = document.documentElement.classList.contains('reciting'), last = 0;
  new MutationObserver(() => {
    const on = document.documentElement.classList.contains('reciting');
    if (on && !was && Date.now() - last > 60_000) { last = Date.now(); each((a) => setTimeout(() => a.listen(), 250)); }
    was = on;
  }).observe(document.documentElement, { attributes: true, attributeFilter: ['class'] });
}

/** The character as an actor, or null when the user has not made one. `cls` places it; `ride` puts it in the saddle
 *  when it rides its mount (the builder, its profile, Me). */
export function actor(cls = '', code: string | null = myFigureCode(), o: { ride?: boolean } = {}): Actor | null {
  const f = parse(code);
  if (!f) return null;
  // Not inside the power-up's flame (`pu-web`): the flame lies over the character and tints it, which the phone's layer,
  // always on top, cannot do.
  if (natAuto && !reduced() && !/\bpu-web\b/.test(cls) && !(o.ride && rides(f))) { const n = nativeActor(cls, code!, f); if (n) return n; }
  if (bendyOn() && !(o.ride && rides(f))) return bendyActor(cls, code!, f);
  const el = h('span', { class: `fg-actor ${cls}`, 'aria-hidden': 'true' });
  // Each actor's eyes dart on their own clock, so two characters side by side never look round together.
  el.style.setProperty('--dart', `${(-Math.random() * 11.6).toFixed(2)}s`);
  el.innerHTML = figureSvg(f, { actor: true, ride: o.ride });
  layer(el);
  rest(el);
  const riding = !!el.querySelector('.fg-rdg');
  let armsT = 0, faceT = 0;
  // Only the copies that draw a face change with it (the head's, after `layer()`): a class on every copy made
  // the phone restyle all eight drawings at each new expression.
  let faced: SVGSVGElement[] | null = null;
  // Phase 2's faces are drawn into the head copies the first time one is shown (most actors never need them).
  const more = new Set<Xp>();
  const face = (xp: Xp | null, ms = 1600) => {
    faced ??= [...el.querySelectorAll<SVGSVGElement>('svg.fg')].filter((e) => e.querySelector('.fg-xp, .fg-x0'));
    if (xp && !more.has(xp) && (XPS2 as readonly string[]).includes(xp)) {
      more.add(xp);
      const g = faceGroup(f, xp);
      if (g) faced.forEach((e) => e.querySelector('.fg-x0')?.insertAdjacentHTML('afterend', g));
    }
    faced.forEach((e) => { for (const c of [...e.classList]) if (c.startsWith('xp-')) e.classList.remove(c); if (xp) e.classList.add(`xp-${xp}`); });
    clearTimeout(faceT);
    if (xp && ms > 0) faceT = window.setTimeout(() => face(null), ms);
  };
  const pose = (c: 'cheer' | 'waving', ms: number) => {
    poseClass(el, 'cheer', false); poseClass(el, 'waving', false);
    poseClass(el, c, true);
    clearTimeout(armsT);
    armsT = window.setTimeout(() => poseClass(el, c, false), ms);
  };
  // The feelings (rig.ts): drawn poses reached pose to pose on springs; calm, one beat (owner 2026-11-15, 2026-12-01).
  // The user's own character acts its personality; another player's acts the one the boards give (Devoted pieces and
  // personalities, owner 2026-12-13: friends see it), else Calm.
  const mine = isMyCode(code);
  const rig = (g: Gesture) => {
    const per = mine ? persona() : personaOf(code);
    const ok = gesture(el, acted(g, per), { fig: f, persona: per, ride: riding, face: (xp, ms) => face(xp as Xp | null, ms) }) > 0;
    // Its animal answers in its own way (a hop, a flap, a toss of the head, eyes closed in a du'a).
    if (ok) animalsReact(el, g, g === 'cheer' || g === 'excited' ? 1.3 : 1);
    return ok;
  };
  const quiet = () => document.documentElement.classList.contains('reciting');
  /** A feeling, or during a recitation only a nod (the character is listening). */
  const feel = (g: Gesture, fallback: () => void) => {
    if (quiet()) { nod(el, 3); return; }
    if (!rig(g)) fallback();
  };
  const api: Actor = {
    el,
    hop: (k = 0.5) => hop(el, 10 + 22 * k, 480 + 160 * k, false),
    cheer(ms = 1900) {
      if (reduced()) { poseClass(el, 'cheer', true); return; }
      if (rig('cheer')) { sparkle(el, 10, 0.3); return; }
      pose('cheer', ms);
      hop(el, 34, 600, false, false);
      setTimeout(() => hop(el, 20, 500, false, false), 580);
      sparkle(el, 10, 0.3);
    },
    wave(ms = 2200) {
      if (reduced()) return;
      if (!quiet() && rig('wave')) return;
      pose('waving', ms);
      nod(el, 3);
    },
    happy() { feel('happy', () => { face('happy', 1200); hop(el, 12, 480, false); }); },
    encourage() {
      if (quiet() || !rig('encourage')) api.sink();
    },
    proud() { feel('proud', () => { face('proud', 1800); hop(el, 14, 520, false); }); },
    think() { feel('think', () => face('think', 1800)); },
    surprised() { feel('surprised', () => { face('wow', 1200); hop(el, 10, 420, false); }); },
    salam() { feel('salam', () => { face('peace', 1600); nod(el, 6); }); },
    dua() { feel('dua', () => face('dua', 2200)); },
    grateful() { feel('grateful', () => { face('thanks', 1800); nod(el, 5); }); },
    shy() { feel('shy', () => { face('shy', 1600); glance(el, 1); }); },
    determined() { feel('determined', () => { face('set', 1600); hop(el, 8, 420, false); }); },
    excited() { feel('excited', () => { face('excited', 1400); hop(el, 12, 460, false); }); },
    relief() { feel('relief', () => face('relief', 1800)); },
    welcome() { feel('welcome', () => { face('happy', 1600); hop(el, 10, 460, false); }); },
    listen() {
      if (!rig('listen')) face('listen', 2000);
    },
    lean(dir) {
      const { lean: act, tx } = parts(el);
      if (!act || reduced()) return;
      face('wow', 900);
      own(act);
      act.animate([{ translate: '0 0', rotate: '0deg' }, { translate: `${tx(dir * 5)} 0`, rotate: `${dir * 4}deg`, offset: 0.3 }, { translate: `${tx(dir * 5)} 0`, rotate: `${dir * 4}deg`, offset: 0.7 }, { translate: '0 0', rotate: '0deg' }], { duration: 700, easing: 'ease-in-out' });
    },
    sink() {
      const { lean: act, head, ty, comp } = parts(el);
      face('calm', 1800);
      if (!act || reduced()) return;
      own(act); if (head && comp === 'replace') own(head);
      act.animate([{ transform: 'none' }, { transform: `translateY(${ty(5)}) scale(1.03, .95)`, offset: 0.35 }, { transform: `translateY(${ty(5)}) scale(1.03, .95)`, offset: 0.65 }, { transform: 'none' }], { duration: 1600, easing: 'ease-in-out' });
      head?.animate([{ rotate: '0deg', translate: '0 0' }, { rotate: '-4deg', translate: `0 ${ty(4)}`, offset: 0.35 }, { rotate: '-4deg', translate: `0 ${ty(4)}`, offset: 0.65 }, { rotate: '0deg', translate: '0 0' }], { duration: 1600, easing: 'ease-in-out', composite: comp });
    },
    nod: () => nod(el),
    face,
    glance: (dir) => glance(el, dir),
    stretch() {
      const { lean: act, ty } = parts(el);
      if (!act || reduced()) return;
      if (rig('sleepy')) return;
      face('sleepy', 900);
      pose('cheer', 1700);
      own(act);
      act.animate([{ transform: 'none' }, { transform: `translateY(${ty(-6)}) scale(.97, 1.06)`, offset: 0.45 }, { transform: `translateY(${ty(-6)}) scale(.97, 1.06)`, offset: 0.7 }, { transform: `translateY(${ty(1)}) scale(1.03, .97)`, offset: 0.88 }, { transform: 'none' }], { duration: 1700, easing: 'ease-in-out' });
    },
  };
  acts.set(el, api);
  listenForSurahs();
  if (typeof WeakRef !== 'undefined') live.add(new WeakRef(el));
  // A rider waves now and then while its mount canters (what it holds waits in the saddlebag: the reins are in its hands).
  if (riding) {
    const next = () => window.setTimeout(() => {
      if (!el.isConnected) { if (seen || ++tries > 4) return; } else seen = true;
      const lay = el.querySelector('.fg-lay');
      const busy = !lay || lay.matches('.posing, .posing1, .cheer, .waving') || el.classList.contains('fg-off')
        || quiet() || reduced() || document.documentElement.classList.contains('lite') || document.hidden;
      if (!busy) api.wave(1700);
      next();
    }, 9000 + Math.random() * 7000);
    let seen = false, tries = 0;
    next();
  }
  return api;
}

// --- the bendy actor ------------------------------------------------------------------------------------------------
// Owner pick 2026-12-01 ("Ours: bold moments, calm everyday"): every character moves like rubber, played by the
// character player in a worker (bendyStage.ts in folkPlay.ts `player()`, shared with the Learn path's people through
// stageHost.ts). The page keeps only what is not the character: its animal, the light behind it, the level's light, the
// zzz; it sizes the canvas, says when it is on screen and what to do. Before the first frame is drawn the still picture
// stands in its place. Where a canvas cannot be handed to a worker (and on Safari / the iPhone app, stageHost.ts
// `canWorker()`) the player runs on the page with the same canvases. A rider (in the saddle), reduced motion, a browser
// without a 2D canvas and `localStorage.bendy = off` keep the drawn actor above.
/** Characters in the big moments: the hop and the cheer at full strength (bendy.ts POSED). */
const BOLD = /\b(cel-actor|sf-actor|rkm-actor|rkm-duo-a|hv-actor|ul-actor)\b/;
export function bendyOn(): boolean {
  if (typeof window === 'undefined' || typeof HTMLCanvasElement === 'undefined' || reduced()) return false;
  try { if (localStorage.getItem('bendy') === 'off') return false; } catch { /* ignore */ }
  return true;
}
// One observer for every bendy character: on screen or not (the player draws only those on screen), and the ones gone
// from the page dropped (looked for at each change and every few seconds while any are alive).
interface BLive { el: HTMLElement; id: number; added: boolean; was: boolean; io: boolean; on: boolean; re?: () => void }
/** Tells the player whether `y` is to be drawn: on screen and not in skipped content (a kept screen, under a moment). */
function bSay(y: BLive) {
  const on = y.io && y.el.isConnected && !skipped(y.el);
  if (on === y.on) return;
  y.on = on;
  if (y.added) host()({ t: 'see', id: y.id, on });
}
const bLive = new Map<HTMLElement, BLive>();
let bSeen: IntersectionObserver | null = null, bSweep = 0, bCoverOn = false;
function bWatch(x: BLive) {
  bLive.set(x.el, x);
  bSeen ??= new IntersectionObserver((es) => {
    for (const e of es) {
      const y = bLive.get(e.target as HTMLElement);
      if (!y) continue;
      y.io = e.isIntersecting;
      bSay(y);
    }
  });
  bSeen.observe(x.el);
  if (!bCoverOn) {
    bCoverOn = true;
    onCover(() => bLive.forEach(bSay));
    // The page player stepped down its pixels: each character sized again.
    addEventListener('stage-dpr', () => bLive.forEach((y) => y.re?.()));
  }
  if (!bSweep) bSweep = window.setInterval(() => {
    for (const y of bLive.values()) {
      if (y.el.isConnected) { y.was = true; continue; }
      // Made but not placed yet: wait; placed once and gone: dropped.
      if (!y.was) continue;
      bLive.delete(y.el); bSeen!.unobserve(y.el); forget(y.id);
      if (y.added) host()({ t: 'drop', id: y.id });
    }
    if (!bLive.size) { clearInterval(bSweep); bSweep = 0; }
  }, 4000);
}
/** The still look for the moment before the player's first frame: the character as drawn (no animal, no light). */
// The still under a bendy character until its first frame: a picture (decoded off the main thread), made once per look.
const stillPics = new Map<string, string>();
function stillPic(code: string, f: Fig): string | null {
  let src = stillPics.get(code);
  if (src === undefined) {
    const t = document.createElement('template');
    t.innerHTML = figureSvg(f, { still: true });
    const svg = t.content.querySelector<SVGSVGElement>('svg.fg');
    if (!svg) return null;
    for (const e of [...svg.children]) if (!PLAIN.test(e.tagName) && !e.matches('.fg-act, .fg-shadow')) e.remove();
    svg.setAttribute('xmlns', 'http://www.w3.org/2000/svg');
    src = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg.outerHTML)}`;
    if (stillPics.size > 12) stillPics.clear();
    stillPics.set(code, src);
  }
  return src;
}
// The drawn character as the page keeps it (its animal, the light behind it), parsed once per look and cloned after.
const actorTpls = new Map<string, DocumentFragment>();
function actorSvg(code: string, f: Fig): SVGSVGElement {
  let frag = actorTpls.get(code);
  if (!frag) {
    const tpl = document.createElement('template');
    tpl.innerHTML = figureSvg(f, { actor: true });
    frag = tpl.content;
    if (actorTpls.size > 12) actorTpls.clear();
    actorTpls.set(code, frag);
  }
  const svg = (frag.cloneNode(true) as DocumentFragment).querySelector<SVGSVGElement>('svg.fg')!;
  // Each copy its own ids (two copies on a page must not lean on each other's clip paths and gradients).
  const ided = svg.querySelectorAll('[id]');
  if (ided.length) {
    const map = new Map<string, string>();
    ided.forEach((e) => { const n = `fgx${++xid}`; map.set(e.id, n); e.id = n; });
    for (const e of svg.querySelectorAll('*')) for (const a of e.attributes) if (a.value.includes('url(#')) a.value = a.value.replace(/url\(#([^)]+)\)/g, (m, i: string) => map.has(i) ? `url(#${map.get(i)})` : m);
  }
  return svg;
}
let xid = 0;
function bendyActor(cls: string, code: string, f: Fig): Actor {
  const el = h('span', { class: `fg-actor fg-bendy ${cls}`, 'aria-hidden': 'true' });
  const bold = BOLD.test(cls);
  const box = bold ? BOLD_BOX : CALM_BOX;
  // What the page keeps: its animal (in front or a mount behind) and the light behind it, on layers as always.
  const svg = actorSvg(code, f);
  const petG = svg.querySelector(':scope > .fg-pet'), mountG = svg.querySelector(':scope > .fg-mount');
  const pet = petG ? animalLayer(svg, petG, 'fg-pl') : null;
  const mount = mountG ? animalLayer(svg, mountG, 'fg-mt') : null;
  const back = backLayers(svg);
  const kid = svg.classList.contains('fg-k');
  const src = stillPic(code, f);
  const ph = src ? h('img', { class: 'fg-bph', src, alt: '', draggable: 'false', decoding: 'async' }) : null;
  const cv = h('canvas', { class: 'fg-bc' }) as HTMLCanvasElement;
  cv.style.cssText = `left:${(box[0] / 2).toFixed(2)}%;top:${(box[1] / 2.62).toFixed(2)}%;width:${(box[2] / 2).toFixed(2)}%;height:${(box[3] / 2.62).toFixed(2)}%`;
  const lay = h('span', { class: `fg-lay fg-blay${kid ? ' kid' : ''}` }, ...back);
  if (mount) lay.append(mount);
  if (ph) lay.append(ph);
  lay.append(cv);
  if (pet) lay.append(pet);
  el.append(lay);
  rest(el);
  const mine = isMyCode(code);
  const per = mine ? persona() : personaOf(code);
  const id = nextId();
  const x: BLive = { el, id, added: false, was: false, io: false, on: false };
  let pending: Msg[] = [];
  const send = (m: Msg) => { if (x.added) host()(m); else { pending.push(m); if (pending.length > 12) pending = pending.slice(-12); } };
  onIn(id, () => { el.classList.add('in'); ph?.remove(); });
  // Sized once it is on the page (the canvas at the screen's pixels; never more than ~1.1 million of them), and again
  // when its size changes by more than a tenth.
  let size = 0;
  const sizeOf = (w: number) => {
    const dpr = Math.min(inWorker ? 2.5 : pageDpr(), window.devicePixelRatio || 1);
    let px = (w * dpr) / 200;
    const area = box[2] * box[3] * px * px;
    if (area > 1.1e6) px *= Math.sqrt(1.1e6 / area);
    return { px, w: Math.max(1, Math.round(box[2] * px)), h: Math.max(1, Math.round(box[3] * px)) };
  };
  const ro = new ResizeObserver((es) => {
    const w = es[es.length - 1].contentRect.width;
    if (!w || !el.isConnected) return;
    if (!x.added) {
      const go = host();
      const z = sizeOf(w);
      size = w;
      cv.width = z.w; cv.height = z.h;
      // In the worker the canvas is handed over; on the page the player draws on it where it is.
      let target: OffscreenCanvas | HTMLCanvasElement = cv;
      if (inWorker) try { target = cv.transferControlToOffscreen(); } catch { ro.disconnect(); return; }
      go({ t: 'addb', id, canvas: target, px: z.px, code, info: bendyData(f), bold, feel: per, e: ENERGY[per], box, still: false, phase: Math.random() * 20, rest: mine ? restFace() : '' }, inWorker ? [target as OffscreenCanvas] : []);
      x.added = true;
      host()({ t: 'see', id, on: x.on });
      for (const m of pending.splice(0)) host()(m);
    } else if (Math.abs(w - size) / size > 0.1) {
      size = w;
      const z = sizeOf(w);
      host()({ t: 'size', id, px: z.px, w: z.w, h: z.h });
    }
  });
  ro.observe(lay);
  x.re = () => { if (!x.added || !size) return; const z = sizeOf(size); host()({ t: 'size', id, px: z.px, w: z.w, h: z.h }); };
  bWatch(x);
  holders.set(el, (c, on) => send({ t: 'hold', id, c, on }));
  const quiet = () => document.documentElement.classList.contains('reciting');
  let lastAct = 0;
  const cmd = (c: Cmd) => { lastAct = performance.now(); send({ t: 'g', id, c: { e: ENERGY[per], ...c } }); };
  // The personality kept: now and then your character does its own move again (data/persona.ts keepHabit).
  if (mine && !bold && !/\bfb-/.test(cls)) keepHabit(() => cmd({ g: SIGNATURE[per] }),
    () => x.on && !quiet() && performance.now() - lastAct > 5000, () => !x.added || el.isConnected);
  const face = (xp: Xp | null, ms = 1600) => send({ t: 'face', id, xp, ms });
  /** A feeling (its animal answers too); during a recitation only a nod (the character is listening). */
  const feel = (g: Gesture) => {
    if (quiet()) { cmd({ g: 'nod' }); return; }
    const a = mine ? acted(g, per) : g;
    cmd({ g: a });
    animalsReact(el, a, a === 'cheer' || a === 'excited' ? 1.3 : 1);
  };
  const api: Actor = {
    el,
    hop(k = 0.5) {
      if (quiet()) { cmd({ g: 'nod' }); return; }
      // In a big moment a big hop is the posed one (a deep crouch, a stretched launch, a splat); taps stay small.
      cmd(bold && k >= 0.8 ? { g: 'boldhop', ms: 1250 } : { g: 'hop', k: bold ? Math.min(1, k * 1.25) : k, ms: 480 + 160 * k });
      if (k >= 0.1) animalsReact(el, 'hop', Math.min(1.4, (10 + 22 * k) / 24));
    },
    cheer(ms = 1900) {
      cmd(bold ? { g: 'boldcheer', ms: Math.max(1600, ms) } : { g: 'cheer' });
      animalsReact(el, 'cheer', 1.3);
      sparkle(el, 10, 0.3);
    },
    wave(ms = 2200) { if (quiet()) { cmd({ g: 'nod' }); return; } cmd({ g: 'wave', ms }); animalsReact(el, 'wave', 1); },
    lean: (dir) => cmd({ g: 'lean', dir, ms: 700 }),
    sink: () => cmd({ g: 'sink', ms: 1600 }),
    nod: () => cmd({ g: 'nod', ms: 560 }),
    glance: (dir = Math.random() < 0.5 ? -1 : 1) => cmd({ g: 'glance', dir, ms: 1300 }),
    stretch: () => feel('sleepy'),
    face,
    happy: () => feel('happy'),
    encourage: () => feel('encourage'),
    proud: () => feel('proud'),
    think: () => feel('think'),
    surprised: () => feel('surprised'),
    salam: () => feel('salam'),
    dua: () => feel('dua'),
    grateful: () => feel('grateful'),
    shy: () => feel('shy'),
    determined: () => feel('determined'),
    excited: () => feel('excited'),
    relief: () => feel('relief'),
    welcome: () => feel('welcome'),
    listen() { cmd({ g: 'listen' }); },
  };
  acts.set(el, api);
  listenForSurahs();
  if (typeof WeakRef !== 'undefined') live.add(new WeakRef(el));
  return api;
}

// Native characters on ordinary screens (owner 2026-12-02, going native step 2; src/native/stageAuto.ts): the phone
// draws the character over the page; the page keeps the light behind it, its animal and its still picture (shown
// whenever the phone is not drawing it). Full-screen moments keep the bendy player until step 3. The native code is
// loaded in a quiet moment after start, only where the phone can draw (stage.ts `stageOn()`).
let natAuto: typeof import('../native/stageAuto') | null = null;
function nativeActor(cls: string, code: string, f: Fig): Actor | null {
  const a = natAuto!.autoActor(cls, code);
  if (!a) return null;
  const svg = actorSvg(code, f);
  const petG = svg.querySelector(':scope > .fg-pet'), mountG = svg.querySelector(':scope > .fg-mount');
  const pet = petG ? animalLayer(svg, petG, 'fg-pl') : null;
  const mount = mountG ? animalLayer(svg, mountG, 'fg-mt') : null;
  const lay = h('span', { class: `fg-lay fg-blay${svg.classList.contains('fg-k') ? ' kid' : ''}` }, ...backLayers(svg));
  if (mount) lay.append(mount);
  const src = stillPic(code, f);
  if (src) lay.append(h('img', { class: 'fg-bph', src, alt: '', draggable: 'false', decoding: 'async' }));
  if (pet) lay.append(pet);
  a.el.append(lay);
  const g = a as unknown as Record<string, (...x: unknown[]) => void>;
  // Its animal answers its moves, as with the bendy player.
  for (const [k, n] of [['hop', 1], ['cheer', 1.3], ['wave', 1]] as const) {
    const was = g[k];
    g[k] = (...x: unknown[]) => { was(...x); animalsReact(a.el, k, n); };
  }
  acts.set(a.el, a);
  listenForSurahs();
  if (typeof WeakRef !== 'undefined') live.add(new WeakRef(a.el));
  return a;
}
if (typeof window !== 'undefined') {
  const load = () => {
    if (reduced()) return;
    void import('../native/stage').then((m) => m.stageOn() ? import('../native/stageAuto') : null).then((m) => { natAuto = m; }, () => {});
  };
  if ('requestIdleCallback' in window) requestIdleCallback(load, { timeout: 4000 }); else setTimeout(load, 1200);
}

// --- the light actor (slow phones) ---------------------------------------------------------------------------------
// Marwan 2026-11-30, "the chests and gifts and any celebration lag on x12 phones": measured at 12× CPU, the live
// character (eight stacked drawings, ~450 elements, styled and painted again on every main-thread frame of the
// moment) was 30–50 % of the phone's work in a chest moment. On a phone that plays moments light (`momentLight()`)
// the character is two still pictures of the user's own figure, at rest and cheering, made once per look and decoded
// off the main thread; it hops, leans and cheers by moving the whole picture (transform / opacity only).
const lightPics = new Map<string, string>();
function lightPic(code: string, f: NonNullable<ReturnType<typeof parse>>, cheer: boolean): string {
  const key = `${code}|${cheer ? 1 : 0}`;
  let src = lightPics.get(key);
  if (!src) {
    const svg = figureSvg(f, { still: true, cheer }).replace('<svg ', '<svg xmlns="http://www.w3.org/2000/svg" ');
    src = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
    if (lightPics.size > 20) lightPics.clear();
    lightPics.set(key, src);
  }
  return src;
}
/** The character as a light actor (two still pictures), or null when the user has not made one. */
export function lightActor(cls = '', code: string | null = myFigureCode()): Actor | null {
  const f = parse(code);
  if (!f || !code) return null;
  // The bendy player draws in a worker, so it costs the page nothing even where the moments are kept light.
  if (bendyOn()) return bendyActor(cls, code, f);
  const pic = (cheer: boolean) => h('img', { class: cheer ? 'fl-up' : 'fl-rest', src: lightPic(code, f, cheer), alt: '', draggable: 'false', decoding: 'async' });
  const mv = h('span', { class: 'fl-mv' }, pic(false), pic(true));
  const el = h('span', { class: `fg-actor fg-light ${cls}`, 'aria-hidden': 'true' }, mv);
  let armsT = 0;
  const arms = (ms: number) => {
    el.classList.add('up');
    clearTimeout(armsT);
    armsT = window.setTimeout(() => el.classList.remove('up'), ms);
  };
  // Heights in the drawing's units (262 tall), as the full actor's hop; the picture moves in percent of its height.
  const jump = (height: number, ms: number) => {
    if (reduced()) return;
    own(mv);
    const y = (n: number) => `${(n / 2.62).toFixed(2)}%`;
    mv.animate([
      { transform: 'none' },
      { transform: `translateY(${y(4)}) scale(1.06, .92)`, offset: 0.16 },
      { transform: `translateY(${y(-height)}) scale(.96, 1.05)`, offset: 0.42, easing: 'cubic-bezier(.3, 0, .6, 1)' },
      { transform: `translateY(${y(2)}) scale(1.08, .9)`, offset: 0.72 },
      { transform: 'none' },
    ], { duration: ms, easing: 'cubic-bezier(.3, .7, .4, 1)' });
  };
  const tilt = (deg: number, ms: number, dy = 0) => {
    if (reduced()) return;
    own(mv);
    mv.animate([{ transform: 'none' }, { transform: `translateY(${dy}%) rotate(${deg}deg)`, offset: 0.4 }, { transform: `translateY(${dy}%) rotate(${deg}deg)`, offset: 0.7 }, { transform: 'none' }],
      { duration: ms, easing: 'ease-in-out' });
  };
  return {
    el,
    hop: (k = 0.5) => jump(10 + 22 * k, 480 + 160 * k),
    cheer(ms = 1900) { arms(ms); jump(34, 600); setTimeout(() => jump(20, 500), 580); },
    wave(ms = 2200) { arms(ms); tilt(-4, 700); },
    lean(dir) { tilt(dir * 6, 700); },
    sink() { tilt(0, 1400, 4); },
    nod() { tilt(-3, 560); },
    glance(dir = 1) { tilt(dir * 3, 1100); },
    stretch() { arms(1600); },
    face() { /* a still picture keeps its face */ },
    happy() { jump(12, 480); },
    encourage() { tilt(-5, 900); },
    proud() { jump(14, 520); },
    think() { tilt(4, 1100); },
    surprised() { jump(10, 420); },
    salam() { tilt(0, 1200, 2); },
    dua() { tilt(0, 1600, 2); },
    grateful() { tilt(0, 1400, 2); },
    shy() { tilt(-4, 1200); },
    determined() { jump(8, 420); },
    excited() { jump(12, 460); setTimeout(() => jump(8, 400), 460); },
    relief() { tilt(-3, 1400, 1); },
    welcome() { arms(1500); jump(8, 460); },
    listen() { tilt(5, 1500); },
  };
}

// The user's own look made ready while idle (the still, the parts the page keeps) and the player started, so the
// first character on a slow phone appears at once and starts moving soon after.
if (typeof window !== 'undefined') {
  const warm = () => {
    const c = myFigureCode(), f = parse(c);
    if (!c || !f || !bendyOn()) return;
    stillPic(c, f); actorSvg(c, f); host();
  };
  if ('requestIdleCallback' in window) requestIdleCallback(warm, { timeout: 5000 }); else setTimeout(warm, 1500);
}
