// People along the Learn path (owner request 2026-11-30, built 2026-12-01: "characters here and there doing
// animations"): small everyday Muslims beside some steps, each doing one calm thing — reading at a rahl, tasbih,
// carrying a lantern, du'a, reading from a mushaf, a wave, a salam, two children reading together in a halaqah.
// Never prophets, companions or story figures; never on or near the Quran text. They are a fixed cast (the user's
// own character is the path buddy, pathBuddy.ts), picked per surah from a seed so the path looks the same each time.
//
// Speed: a person is only a placeholder until it comes within a screen of view, then its actor is built (once);
// off screen its idle pauses (actor.ts `fg-off`). One shared timer lets one person on screen act at a time, every
// few seconds, so the path is alive here and there without many things moving at once. Light-moment phones get the
// still picture actor; reduced motion: no acts.
import { actor, lightActor, type Actor } from './actor';
import { DEFAULT, encode, normalize, type Fig } from './figure';
import { momentLight, reduced } from './juice';
import { sfx } from './sfx';

type Act = 'nod' | 'happy' | 'wave' | 'salam' | 'dua' | 'think';
interface Person { f: Partial<Fig>; act: Act; first?: Act }
const P = (f: Partial<Fig>, act: Act, first?: Act): Person => ({ f, act, first });
const MAN = 0, WOMAN = 1, BOY = 2, GIRL = 3;
/** The cast: one look and one calm action each. A scene is one person, or two side by side. */
const CAST: Person[][] = [
  [P({ body: MAN, skin: 4, beard: 2, head: 1, headC: 0, outfit: 0, outC: 0, hold: 3, pose: 1 }, 'nod')],                       // reading at a rahl
  [P({ body: WOMAN, skin: 1, head: 4, headC: 3, outfit: 3, outC: 4, hold: 1 }, 'nod')],                                       // tasbih
  [P({ body: BOY, skin: 6, hair: 6, head: 1, headC: 2, outfit: 0, outC: 7, hold: 5 }, 'happy', 'happy')],                     // a lantern
  [P({ body: GIRL, skin: 2, head: 4, headC: 6, outfit: 3, outC: 9, hold: 4 }, 'dua')],                                        // du'a
  [P({ body: MAN, skin: 2, age: 1, beard: 3, head: 3, headC: 0, outfit: 1, outC: 1, hold: 2 }, 'nod')],                       // reading a mushaf
  [P({ body: WOMAN, skin: 5, head: 4, headC: 2, outfit: 3, outC: 1, hold: 0 }, 'wave')],                                      // a wave
  [P({ body: MAN, skin: 6, beard: 1, head: 2, headC: 4, outfit: 0, outC: 0, hold: 0 }, 'salam')],                             // a salam
  [P({ body: BOY, skin: 3, hair: 1, head: 7, headC: 1, outfit: 0, outC: 3, hold: 3, pose: 1 }, 'nod'),                        // a halaqah of two
    P({ body: GIRL, skin: 5, head: 4, headC: 3, outfit: 3, outC: 6, hold: 3, pose: 1 }, 'nod')],
];
const code = (p: Person) => encode(normalize({ ...DEFAULT, face: 0, eyes: 0, brows: 0, mouth: 0, cheeks: 0, glasses: 0, acc: 0, ...p.f }));

/** A seeded pick of cast members for `n` places in surah `s`'s part, never one of the last five again (`prev` = the
 *  picks of the units above, so a scene does not come back a screen later). */
export function folkFor(s: number, part: number, n: number, prev: number[] = []): number[] {
  let seed = (s * 40503 + part * 9973) >>> 0;
  const rnd = () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 2 ** 32; };
  const seen = [...prev], out: number[] = [];
  for (let i = 0; i < n; i++) {
    let k = Math.floor(rnd() * CAST.length);
    while (seen.slice(-5).includes(k)) k = (k + 1) % CAST.length;
    seen.push(k); out.push(k);
  }
  return out;
}

/** The placeholder beside a step; the people come in when it nears the screen. */
export function folkEl(k: number, side: 'left' | 'right'): HTMLElement {
  const el = document.createElement('span');
  el.className = `lp-folk ${side}${CAST[k].length > 1 ? ' two' : ''}`;
  el.dataset.k = String(k);
  el.setAttribute('aria-hidden', 'true');
  near()?.observe(el);
  return el;
}

// Weak: a repainted path drops its people without telling anyone.
const live = new WeakMap<HTMLElement, { a: Actor[]; k: number; light: boolean; met?: boolean }>();
let io: IntersectionObserver | null = null;
let seen: IntersectionObserver | null = null;
const onScreen = new Set<HTMLElement>();
function near() {
  if (typeof IntersectionObserver === 'undefined') return null;
  io ??= new IntersectionObserver((es) => {
    for (const e of es) if (e.isIntersecting) { io!.unobserve(e.target); build(e.target as HTMLElement); }
  }, { rootMargin: '100% 0px' });
  return io;
}
function build(el: HTMLElement) {
  if (!el.isConnected || live.has(el)) return;
  const k = Number(el.dataset.k), light = momentLight(), make = light ? lightActor : actor;
  const a = CAST[k].map((p, i) => make(`lp-folk-a p${i}`, code(p))).filter((x): x is Actor => !!x);
  if (!a.length) return;
  el.append(...a.map((x) => x.el));
  live.set(el, { a, k, light });
  el.addEventListener('click', (ev) => { ev.stopPropagation(); for (const x of a) x.happy(); sfx.tick(); });
  seen ??= new IntersectionObserver((es) => {
    for (const e of es) {
      const t = e.target as HTMLElement;
      if (!t.isConnected) { seen!.unobserve(t); onScreen.delete(t); live.delete(t); continue; }
      if (e.isIntersecting) {
        if (!onScreen.has(t)) greet(t);
        onScreen.add(t);
      } else onScreen.delete(t);
    }
    tick();
  }, { threshold: 0.7 });
  seen.observe(el);
}

// A light actor (two still pictures) has only its arms-up picture for a wave, which would drop what it holds: a nod.
const play = (a: Actor, act: Act, light: boolean) => (act === 'wave' ? (light ? a.nod() : a.wave(1600)) : act === 'nod' ? a.nod() : a[act]());
/** The first time a person comes into view, those who greet do it once. */
function greet(el: HTMLElement) {
  const l = live.get(el);
  if (!l || l.met || reduced() || el.closest('.screen-kept, .screen-warm')) return;
  l.met = true;
  CAST[l.k].forEach((p, i) => { if (p.first) setTimeout(() => el.isConnected && play(l.a[i], p.first!, l.light), 500 + i * 300); });
}

// One person acts at a time, every 4–7 s, picked at random among those on screen.
let timer = 0;
function tick() {
  if (timer || !onScreen.size || reduced()) return;
  timer = window.setTimeout(() => {
    timer = 0;
    for (const el of onScreen) if (!el.isConnected) { onScreen.delete(el); live.delete(el); }
    if (!onScreen.size) return;
    const html = document.documentElement;
    // Not while hidden, reciting, under a moment, or with Learn kept out of sight behind another tab.
    const list = document.hidden || html.classList.contains('reciting') || html.classList.contains('cel-cover') ? []
      : [...onScreen].filter((el) => !el.closest('.screen-kept, .screen-warm'));
    if (list.length) {
      const el = list[Math.floor(Math.random() * list.length)];
      const l = live.get(el);
      if (l) CAST[l.k].forEach((p, i) => setTimeout(() => el.isConnected && play(l.a[i], p.act, l.light), i * 700));
    }
    tick();
  }, 4000 + Math.random() * 3000);
}
