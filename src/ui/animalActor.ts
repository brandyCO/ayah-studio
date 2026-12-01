// Animals that live beside their person (owner 2026-12-01: "and their animation? with the character"). An actor's
// companion (in front), mount (behind) or ridden mount is cut into stacked HTML layers, as the character is: each part
// the art marks (animals.ts `part()`: the tail, the head, a wing, the legs, a camel's tassels) on a layer of its own
// turning about its pivot, the closed eyes on two more (a blink, a held close). The compositor moves them all (transform /
// opacity only), so nothing is repainted while they breathe, swish, look round, blink, paw the ground or canter.
// One motion per layer (as actor.ts): the idle loops run on the outer layer of each part (CSS, by kind), the answers to
// the character's feelings on the inner one (`<i>`, Web Animations), the whole animal's jumps on `.an-j`.
// Riding (owner 2026-12-01: "when the character rides the horses and camels, something cool"): the mount canters (a
// horse) or walks with a rolling sway (a camel) under its rider, who sits on layers of its own (`rideGroup()`).
import { h } from './dom';
import { own, reduced } from './juice';
import type { Gesture } from './rig';
import './animals.css';

const PLAIN = /^(defs|linearGradient|radialGradient|pattern|clipPath|mask|filter|symbol|style)$/i;
const n2 = (n: number) => Math.round(n * 100) / 100;

/** The parts an animal is cut into: every leg when it is ridden (it canters), else only the pawing one. */
const partsSel = (ride: boolean) => (ride ? '.an-t, .an-g, .an-h, .an-w, .an-q' : '.an-t, .an-f, .an-h, .an-w, .an-q');

/** A copy of the drawing holding `keep` (and the groups round them, and every definition) of `g`. */
function copyOf(host: SVGSVGElement, g: Element, keep: Set<Element>, lid: 'only' | 'drop'): SVGSVGElement {
  const c = host.cloneNode(true) as SVGSVGElement;
  const gc = g.cloneNode(true) as Element;
  const src = [g, ...g.querySelectorAll('*')], dst = [gc, ...gc.querySelectorAll('*')];
  const kept = new Set([...keep].map((k) => dst[src.indexOf(k)]));
  const prune = (n: Element, keepIt: (e: Element) => boolean) => {
    for (const ch of [...n.children]) {
      if (PLAIN.test(ch.tagName) || keepIt(ch)) continue;
      if ([...ch.querySelectorAll('*')].some(keepIt)) prune(ch, keepIt); else ch.remove();
    }
  };
  prune(gc, (e) => kept.has(e));
  if (lid === 'drop') gc.querySelectorAll('.an-lid').forEach((e) => e.remove());
  else {
    const ls = new Set(gc.querySelectorAll('.an-lid'));
    prune(gc, (e) => ls.has(e));
    ls.forEach((e) => e.removeAttribute('opacity'));
  }
  c.append(gc);
  return c;
}

/** Where a point of the animal's own units (ground at y 0) lies in the character's box, as CSS percentages. */
function placer(g: Element) {
  const [tx, sx, s] = (g.getAttribute('data-t') ?? '100 1 1').split(' ').map(Number);
  return { sx, at: (ax: number, ay: number) => `${n2((tx + sx * ax) / 2)}% ${n2((249 + s * ay) / 2.62)}%` };
}

/** The animal `g` (taken out of `svg`) as layers: `cls` places it (`fg-pl` in front, `fg-mt` behind). */
export function animalLayer(svg: SVGSVGElement, g: Element, cls: string, ride = false): HTMLElement {
  g.remove();
  const kind = g.getAttribute('data-k') ?? '';
  const { sx, at } = placer(g);
  const host = svg.cloneNode(false) as SVGSVGElement;
  host.setAttribute('class', 'an-s'); host.removeAttribute('role'); host.removeAttribute('aria-label'); host.setAttribute('aria-hidden', 'true');
  host.removeAttribute('width'); host.removeAttribute('height');
  for (const e of svg.children) if (PLAIN.test(e.tagName)) host.append(e.cloneNode(true));
  const sel = partsSel(ride);
  const origin = (p: Element) => { const [ax, ay] = (p.getAttribute('data-o') ?? '0 0').split(' ').map(Number); return at(ax, ay); };
  // What is drawn, in order: the ground shadow, each part, and the runs of everything else between them (each run one
  // layer, so a part drawn over something and under something else keeps its place).
  type Item = { part: Element } | { run: Element[] } | { shadow: Element };
  const items: Item[] = [];
  const walk = (n: Element) => {
    for (const c of [...n.children]) {
      if (PLAIN.test(c.tagName)) continue;
      if (c.classList.contains('an-sh')) { items.push({ shadow: c }); continue; }
      if (c.matches(sel)) { items.push({ part: c }); continue; }
      if (c.querySelector(sel)) { walk(c); continue; }
      const last = items[items.length - 1];
      if (last && 'run' in last) last.run.push(c); else items.push({ run: [c] });
    }
  };
  walk(g);
  const body = h('i', { class: 'an-b' });
  const ground: HTMLElement[] = [];
  let leg = 0;
  for (const it of items) {
    // The ground shadow stays on the ground (outside the breathing, the canter, the jumps).
    if ('shadow' in it) { ground.push(h('span', { class: 'an-sh' }, copyOf(host, g, new Set([it.shadow]), 'drop'))); continue; }
    if ('run' in it) { body.append(copyOf(host, g, new Set(it.run), 'drop')); continue; }
    const p = it.part, o = origin(p);
    const k = p.classList.contains('an-h') ? 'h' : p.classList.contains('an-t') ? 't' : p.classList.contains('an-w') ? 'w' : p.classList.contains('an-q') ? 'q' : 'g';
    const inner = h('i', { style: `transform-origin:${o}` }, copyOf(host, g, new Set([p]), 'drop'));
    if (k === 'h' && p.querySelector('.an-lid')) {
      inner.append(h('span', { class: 'an-ld' }, copyOf(host, g, new Set([p]), 'only')), h('span', { class: 'an-lc' }, copyOf(host, g, new Set([p]), 'only')));
    }
    const cl = k === 'g' ? `an-p an-g an-g${leg++}${p.classList.contains('an-f') ? ' an-f' : ''}` : `an-p an-${k}`;
    body.append(h('span', { class: cl, style: `transform-origin:${o}` }, inner));
  }
  // The whole animal breathes about its middle on the ground; a ridden one rocks about its body.
  body.style.transformOrigin = at(0, ride ? (kind === 'camel' ? -206 : -170) : -10);
  const d = sx < 0 ? -1 : 1;
  const el = h('span', { class: `an ${cls}${ride ? ' an-ride' : ''}`, 'data-k': kind, style: `--d:${d};--ad:${(-Math.random() * 9).toFixed(2)}s` },
    ...ground, h('i', { class: 'an-j', style: `transform-origin:${at(0, 0)}` }, body));
  // A cantering horse kicks up a little dust at its hooves, behind and in front.
  if (ride && kind === 'horse') for (const [c, x] of [['b', -66], ['f', 74]] as const) {
    const [px, py] = at(x, 0).split(' ');
    el.append(h('span', { class: `an-du ${c}`, style: `left:${px};top:${py}` }, h('i', {})));
  }
  return el;
}

// ---------- riding: the mount, the rider on it, the near side in front -------------------------------------------------
export interface Ride { kind: string; mount: HTMLElement; front: HTMLElement; reins: HTMLElement | null; tx: number; ty: number; R: number; ay: number; rear: string }
/** Takes a riding drawing apart (figure.ts `figureSvg(…, { ride })`): the mount onto its layers, the saddle's roll with
 *  the rider's leg and the reins onto theirs, and the rider's own group unwrapped (its placement moves onto an HTML layer,
 *  `rideGroup()`), so the character's layers are built from it as for anyone standing. */
export function rideTake(svg: SVGSVGElement): Ride | null {
  const m = svg.querySelector(':scope > .fg-mount'), r = svg.querySelector(':scope > .fg-rider'), f = svg.querySelector(':scope > .fg-rf');
  if (!m || !r) return null;
  const kind = m.getAttribute('data-k') ?? 'horse';
  const { at } = placer(m);
  const mount = animalLayer(svg, m, 'fg-mt', true);
  const [tx, ty, R, ay] = (r.getAttribute('data-r') ?? '0 0 1 212').split(' ').map(Number);
  // The rider goes onto its own layers at full size (its seat is placed by `fg-rdr`), so both wrappers come off: the
  // placing group and the seat clip (done by the layer's own clip, which stays put while the rider bobs).
  const inner = r.querySelector(':scope > g[clip-path]');
  r.replaceWith(...(inner ?? r).childNodes);
  const host = svg.cloneNode(false) as SVGSVGElement;
  host.setAttribute('class', 'an-s'); host.removeAttribute('role'); host.removeAttribute('aria-label'); host.setAttribute('aria-hidden', 'true');
  host.removeAttribute('width'); host.removeAttribute('height');
  for (const e of svg.children) if (PLAIN.test(e.tagName)) host.append(e.cloneNode(true));
  const svgOf = (g: Element) => { const c = host.cloneNode(true) as SVGSVGElement; c.append(g); return c; };
  // The near side and the reins move with the mount's body (the same rock, about the same point).
  const origin = mount.querySelector<HTMLElement>('.an-b')!.style.transformOrigin;
  f?.remove();
  const rn = f?.querySelector('.fg-rn') ?? null;
  rn?.remove();
  const front = h('span', { class: 'fg-rdf', style: `transform-origin:${origin}` }, ...(f ? [svgOf(f)] : []));
  // The reins lie over the rider, moving with the mount's body and turning with its head (about the head's own point,
  // CSS loop outside, its reactions inside), so they stay on the bit at every toss; at the fists that turn is smaller
  // than a fist.
  const ho = mount.querySelector<HTMLElement>('.an-b > .an-h')?.style.transformOrigin ?? '';
  const reins = rn ? h('span', { class: 'fg-rdn', style: `transform-origin:${origin}` },
    h('i', { style: `transform-origin:${ho}` }, h('i', { style: `transform-origin:${ho}` }, svgOf(rn)))) : null;
  // A rearing horse turns about its back hooves.
  return { kind, mount, front, reins, tx, ty, R, ay, rear: at(-66, 0) };
}
/** The rider group: the mount, the rider (the character's own layers, `char`, placed in the saddle and bobbing with the
 *  gait), the near side and the reins over it. */
export function rideGroup(p: Ride, char: HTMLElement[]): HTMLElement {
  const bob = h('span', { class: 'fg-rdb', style: `transform-origin:50% ${n2(p.ay / 2.62)}%` }, ...char);
  const y = n2(p.ay / 2.62);
  const seat = h('span', { class: 'fg-rdr', style: `transform:translate(${n2(p.tx / 2)}%, ${n2(p.ty / 2.62)}%) scale(${p.R});clip-path:polygon(-60% -40%, 160% -40%, 160% ${y}%, -60% ${y}%)` }, bob);
  return h('span', { class: `fg-rdg k-${p.kind}`, style: `transform-origin:${p.rear}` }, p.mount, seat, p.front, ...(p.reins ? [p.reins] : []));
}

// ---------- the animals answer the character's feelings -------------------------------------------------------------
const q = (root: Element, sel: string) => [...root.querySelectorAll<HTMLElement>(sel)];
const anim = (els: HTMLElement[], k: Keyframe[], o: KeyframeAnimationOptions) => els.forEach((e) => { own(e); e.animate(k, o); });
/** Turns `els` through `deg` (towards the animal's own front when `d` is −1: it was drawn turned round). */
const rot = (els: HTMLElement[], d: number, deg: number[], ms: number, delay = 0, easing = 'ease-in-out') =>
  anim(els, deg.map((a) => ({ rotate: `${n2(d * a)}deg` })), { duration: ms, delay, easing });

/** The feelings an animal joins gladly (a hop, a flap, a toss of the head). */
const GLAD = new Set<Gesture>(['happy', 'cheer', 'proud', 'pump', 'thumb', 'excited', 'grateful', 'relief', 'welcome']);
const CALM = new Set<Gesture>(['dua', 'salam', 'listen', 'think']);
const LOOK = new Set<Gesture>(['wave', 'greet', 'heart', 'point', 'surprised', 'shy', 'determined', 'encourage']);

/** A whole-animal hop (`k` how big), a beat after the character's. */
function jump(a: HTMLElement, k: number, delay = 140) {
  const j = a.querySelector<HTMLElement>(':scope > .an-j');
  if (!j) return;
  own(j);
  j.animate([
    { transform: 'none' },
    { transform: 'translateY(0) scale(1.06, .92)', offset: .2 },
    { transform: `translateY(${(-4 * k).toFixed(2)}%) scale(.96, 1.05)`, offset: .5, easing: 'cubic-bezier(.3, 0, .6, 1)' },
    { transform: 'translateY(0) scale(1.05, .94)', offset: .78 },
    { transform: 'none' },
  ], { duration: 520, delay, easing: 'cubic-bezier(.3, .7, .4, 1)' });
}
/** Eyes closed for `ms` (du'a, a salam): calm. */
function closeEyes(a: HTMLElement, ms: number, delay = 200) {
  anim(q(a, '.an-lc'), [{ opacity: 0 }, { opacity: 1, offset: .08 }, { opacity: 1, offset: .92 }, { opacity: 0 }], { duration: ms, delay, easing: 'steps(1, end)' });
}

/** The animals of an actor answer one of its feelings, each in its own way. */
export function animalsReact(root: Element, g: Gesture | 'hop', k = 1) {
  if (reduced()) return;
  for (const a of q(root, '.fg-lay .an')) {
    const kind = a.dataset.k ?? '', ride = a.classList.contains('an-ride');
    const d = a.style.getPropertyValue('--d').trim() === '-1' ? -1 : 1;
    // A rider's reins turn with the head (`.fg-rdn > i > i`, beside the mount).
    const head = [...q(a, '.an-h > i'), ...(ride ? q(a.parentElement!, ':scope > .fg-rdn > i > i') : [])], tail = q(a, '.an-t > i'), wing = q(a, '.an-w > i'), paw = q(a, '.an-f > i'), fringe = q(a, '.an-q > i');
    if (g === 'hop' || GLAD.has(g as Gesture)) {
      const big = g === 'cheer' || g === 'excited' || g === 'hop';
      if (kind === 'horse' || kind === 'camel') {
        // A mount tosses its head and swishes; ridden, a horse also rears a little (`rear()` on the whole group).
        rot(head, d, kind === 'horse' ? [0, -14, 4, -9, 0] : [0, -9, 2, -5, 0], 1000, 120);
        rot(tail, d, [0, 16, -8, 12, 0], 900, 160);
        anim(fringe, [{ transform: 'none' }, { transform: 'skewX(-10deg)' }, { transform: 'skewX(7deg)' }, { transform: 'skewX(-3deg)' }, { transform: 'none' }], { duration: 1100, delay: 160, easing: 'ease-in-out' });
        if (!ride) rot(paw, d, [0, -26, 0, -22, 0], 1000, 200);
        continue;
      }
      if (kind === 'bird' || kind === 'dove' || kind === 'falcon') {
        rot(wing, d, [0, -38, -4, -34, 0, -18, 0], 760, 120);
        rot(head, d, [0, -10, 0], 600, 120);
        jump(a, big ? .9 : .5);
        continue;
      }
      if (kind === 'peacock') {
        anim(tail, [{ scale: '1' }, { scale: '1.12', offset: .35 }, { scale: '1.08', offset: .7 }, { scale: '1' }], { duration: 1100, delay: 120, easing: 'ease-in-out' });
        jump(a, .5);
        continue;
      }
      // Cats and the young ones: a hop, the tail up, the head lifted.
      rot(tail, d, [0, -30, -24, 0], 900, 120);
      rot(head, d, [0, -8, 0], 620, 140);
      jump(a, (big ? 1.3 : 1) * k);
      continue;
    }
    if (CALM.has(g as Gesture)) {
      // Calm: the eyes close, the head dips a little.
      closeEyes(a, g === 'think' ? 1200 : 2000);
      rot(head, d, [0, 5, 5, 0], g === 'think' ? 1400 : 2200, 160);
      continue;
    }
    if (LOOK.has(g as Gesture)) {
      // It looks up at its person (a mount turns its head back towards them).
      const toward = kind === 'horse' || kind === 'camel' ? 6 : -9;
      rot(head, d, [0, toward, toward, 0], 1500, 120);
      if (kind === 'cat' || kind === 'fawn' || kind === 'foal' || kind === 'calf') rot(tail, d, [0, 14, -6, 0], 1000, 200);
    }
  }
  if (g === 'cheer' || g === 'excited') rear(root);
}

/** A ridden horse rears up (front legs up, the rider with it) and comes down; a ridden camel lifts its head high. */
function rear(root: Element) {
  const rg = root.querySelector<HTMLElement>('.fg-rdg');
  const m = root.querySelector<HTMLElement>('.an-ride');
  if (!rg || !m) return;
  if (m.dataset.k === 'horse') {
    own(rg);
    rg.animate([{ rotate: '0deg' }, { rotate: '-9deg', offset: .3, easing: 'cubic-bezier(.2, .8, .3, 1)' }, { rotate: '-8deg', offset: .62 }, { rotate: '1.2deg', offset: .84 }, { rotate: '0deg' }], { duration: 1300, delay: 80, easing: 'ease-in-out' });
    rot(q(m, '.an-g1 > i, .an-g3 > i'), 1, [0, -40, -30, -36, 0], 1300, 80);
  } else rot(q(m, '.an-h > i'), 1, [0, -12, -10, 0], 1300, 80);
}
