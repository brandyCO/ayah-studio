// People along the Learn path (owner request 2026-11-30, built 2026-12-01: "characters here and there doing
// animations"): small everyday Muslims beside some steps, each doing their own thing — reading at a rahl, tasbih,
// carrying a lantern, du'a, reading from a mushaf, a wave, a salam, two children reading together in a halaqah, a man at
// prayer on his mat, a boy in a small pool, a girl riding her horse — with moments of their own through the loop, a
// signature move each, and a springy answer to every tap (folkPlay.ts PLANS).
// Never prophets, companions or story figures; never on or near the Quran text. They are a fixed cast (the user's
// own character is the path buddy, pathBuddy.ts), picked per surah from a seed so the path looks the same each time.
//
// Played by our own character player (owner 2026-12-01: "like Duolingo, 60 fps on the slowest phones"): each person is
// a canvas a worker moves them on (folkWorker.ts, folkPlay.ts), from parts a second worker draws once from the
// character's vector shapes at the screen's exact size (folkBuild.ts, folkDraw.ts). They breathe, blink, look round and
// do their thing all the time, and the page does nothing for it: a busy page never makes them stutter, and drawing them
// never makes the page stutter. Reduced motion: a still picture.
import { VB, type Msg } from './folkPlay';
import { forget, host, inWorker, nextId, onCover, onIn, pageDpr, skipped, skippedNative, stageStat } from './stageHost';
import { DEFAULT, encode, normalize, type Fig } from './figure';
import { reduced } from './juice';
import { addRemote, dropRemote, remoteFolkOk, remoteShown } from '../native/remoteFolk';
import { sfx } from './sfx';

/** A person: a look and what they do (a plan in folkPlay.ts); `big`: drawn larger (a rider on her horse). */
interface Person { f: Partial<Fig>; plan: string; big?: boolean }
const P = (f: Partial<Fig>, plan: string, big = false): Person => ({ f, plan, big });
const MAN = 0, WOMAN = 1, BOY = 2, GIRL = 3;
/** The cast: one look and one calm thing each. A scene is one person, or two side by side. */
const CAST: Person[][] = [
  [P({ body: MAN, skin: 4, beard: 2, head: 1, headC: 0, outfit: 0, outC: 0, hold: 3, pose: 1 }, 'read')],                      // reading at a rahl
  [P({ body: WOMAN, skin: 1, head: 4, headC: 3, outfit: 3, outC: 4, hold: 1 }, 'tasbih')],                                    // tasbih
  [P({ body: BOY, skin: 6, hair: 6, head: 1, headC: 2, outfit: 0, outC: 7, hold: 5 }, 'look')],                               // a lantern
  [P({ body: GIRL, skin: 2, head: 4, headC: 6, outfit: 3, outC: 9, hold: 4 }, 'dua')],                                        // du'a
  [P({ body: MAN, skin: 2, age: 1, beard: 3, head: 3, headC: 0, outfit: 1, outC: 1, hold: 2 }, 'mushaf')],                    // reading a mushaf
  [P({ body: WOMAN, skin: 5, head: 4, headC: 2, outfit: 3, outC: 1, hold: 0 }, 'wave')],                                      // a wave
  [P({ body: MAN, skin: 6, beard: 1, head: 2, headC: 4, outfit: 0, outC: 0, hold: 0 }, 'salam')],                             // a salam
  [P({ body: BOY, skin: 3, hair: 1, head: 7, headC: 1, outfit: 0, outC: 3, hold: 3, pose: 1 }, 'read1'),                      // a halaqah of two
    P({ body: GIRL, skin: 5, head: 4, headC: 3, outfit: 3, outC: 6, hold: 3, pose: 1 }, 'read2')],
  [P({ body: MAN, skin: 3, beard: 2, head: 1, headC: 0, outfit: 0, outC: 0, hold: 0 }, 'pray')],                               // at prayer on his mat
  [P({ body: BOY, skin: 2, hair: 1, hairC: 0, head: 0, outfit: 13, outC: 3, hold: 0 }, 'swim')],                               // in a small pool
  [P({ body: GIRL, skin: 4, head: 4, headC: 5, outfit: 3, outC: 8, hold: 0, pose: 1, pet: 30 }, 'pony', true)],                // riding her horse
];
const codeOf = (p: Person) => encode(normalize({ ...DEFAULT, face: 0, eyes: 0, brows: 0, mouth: 0, cheeks: 0, glasses: 0, acc: 0, ...p.f }));
/** Each scene's people as character codes. */
export const FOLK = CAST.map((s) => s.map(codeOf));
/** Each scene's people's plans (folkPlay.ts PLANS). */
export const PLAN_NAMES = CAST.map((s) => s.map((p) => p.plan));
/** Whether each scene's people are children (their heads sit lower in the box). */
export const KIDS = CAST.map((s) => s.map((p) => p.f.body === BOY || p.f.body === GIRL));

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
  el.className = `lp-folk ${side}${CAST[k].length > 1 ? ' two' : ''}${CAST[k].some((p) => p.big) ? ' big' : ''}`;
  el.dataset.k = String(k);
  el.setAttribute('aria-hidden', 'true');
  near()?.observe(el);
  return el;
}

// ---------- the people's canvases, handed to the shared player (stageHost.ts); the page does nothing else for them.
const canvases = new Map<number, HTMLCanvasElement>();
const shown = new Set<number>();
/** On screen by the observer; drawn only when also not in skipped content (a kept screen, under a moment). */
const near_ = new Set<number>();
let said = '';
function say() {
  shown.clear();
  for (const n of near_) { const c = canvases.get(n); if (c && c.isConnected && !(phone ? skippedNative(c) : skipped(c))) shown.add(n); }
  const k = [...shown].join();
  if (k !== said) { said = k; host()({ t: 'show', ids: [...shown] }); if (phone) remoteShown(shown); }
}
let coverHooked = false;
/** Played by the phone (src/native/remoteFolk.ts): decided once. */
let phone_: boolean | null = null;
const phoneNow = () => (phone_ ??= remoteFolkOk());
let phone = false;
/** The player's frame times since the last call (benches, the smoothness meter). */
export const folkStat = stageStat;

let io: IntersectionObserver | null = null;
let seen: IntersectionObserver | null = null;
function near() {
  if (typeof IntersectionObserver === 'undefined') return null;
  io ??= new IntersectionObserver((es) => {
    for (const e of es) if (e.isIntersecting) { io!.unobserve(e.target); build(e.target as HTMLElement); }
  }, { rootMargin: '100% 0px' });
  return io;
}
function build(el: HTMLElement) {
  if (!el.isConnected || el.dataset.built) return;
  el.dataset.built = '1';
  // A repainted path dropped its old canvases: the player forgets them.
  for (const [id, c] of canvases) if (!c.isConnected) { canvases.delete(id); shown.delete(id); near_.delete(id); forget(id); seen?.unobserve(c); host()({ t: 'drop', id }); dropRemote(id); }
  const k = Number(el.dataset.k);
  const go = host();
  const still = reduced();
  phone = phoneNow();
  // One clock offset for a scene, so two people side by side keep their beat apart; different for each scene.
  const offset = Math.floor(Math.random() * 12000);
  // On the page (Safari, the iPhone app, Android) fewer pixels: the page player's frames are the page's own work.
  const dpr = Math.min(inWorker ? 3 : pageDpr(), window.devicePixelRatio || 1);
  CAST[k].forEach((p, i) => {
    const cv = document.createElement('canvas');
    cv.className = `lp-folk-c p${i}`;
    el.append(cv);
    const w = cv.getBoundingClientRect().width || 90;
    const px = (w * dpr) / VB.w;
    cv.width = Math.round(VB.w * px); cv.height = Math.round(VB.h * px);
    const id = nextId();
    cv.dataset.id = String(id);
    canvases.set(id, cv);
    const code = codeOf(p);
    if (phone) {
      // The phone draws them at its own full sharpness; the page's canvas only shows a frame when something covers them.
      const pd = Math.min(3, window.devicePixelRatio || 1), npx = (w * pd) / VB.w;
      const W = Math.round(VB.w * npx), H = Math.round(VB.h * npx);
      addRemote(id, cv, W, H);
      cv.classList.add('in');
      go({ t: 'addn', id, w: W, h: H, px: npx, code, plan: p.plan, kid: KIDS[k][i], offset, still });
    }
    let target: OffscreenCanvas | HTMLCanvasElement = cv;
    const tr: Transferable[] = [];
    if (inWorker && !phone) {
      try { const o = cv.transferControlToOffscreen(); target = o; tr.push(o); } catch { cv.remove(); return; }
    }
    // It comes in once the player has drawn its resting look.
    if (!phone) onIn(id, () => cv.classList.add('in'));
    if (!phone) go({ t: 'add', id, canvas: target, px, code, plan: p.plan, kid: KIDS[k][i], offset, still }, tr);
    seen ??= new IntersectionObserver((es) => {
      for (const e of es) {
        const n = Number((e.target as HTMLElement).dataset.id);
        if (!e.target.isConnected) { seen!.unobserve(e.target); shown.delete(n); near_.delete(n); canvases.delete(n); forget(n); host()({ t: 'drop', id: n }); dropRemote(n); continue; }
        if (e.isIntersecting) near_.add(n); else near_.delete(n);
      }
      say();
    });
    seen.observe(cv);
    if (!coverHooked) { coverHooked = true; onCover(say); }
  });
  // A tap: the person tapped answers at once (each tap their next reaction: a surprised jump, a cheer, their own move),
  // and in a halaqah the friend joins in a moment later.
  el.addEventListener('click', (ev) => {
    ev.stopPropagation();
    if (reduced()) return;
    const hit = (ev.target as Element).closest?.('canvas');
    const all = [...el.querySelectorAll<HTMLCanvasElement>('canvas')].sort((a, b) => (a === hit ? -1 : b === hit ? 1 : 0));
    all.forEach((c, i) => (i ? setTimeout(() => host()({ t: 'tap', id: Number(c.dataset.id) }), 220) : host()({ t: 'tap', id: Number(c.dataset.id) })));
    sfx.pop();
  });
}
