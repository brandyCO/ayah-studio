// "Welcome to your league" played by the phone (moment.ts; the web version is rankWelcome.ts, which builds the screen
// and hands it here). The screen is laid out once, unseen, and drawn into pictures: the emblem of every league, the
// words (for every league when the league is not known yet), the Continue button loading and ready, the hint under
// it. The phone plays the rest on its own clock: the light coming up, the turning rays, the emblem dropping with a
// squash, the twinkles, the words and the button rising, the loading bar. When the league is there the page sends the
// "ready" beat (the right emblem and title, the button's pop); a tap on Continue sends the emblem up into the league
// card, whose place is known only then, while the real rows of the league slide in on the page behind.
import { drop, rise } from '../ui/juice';
import { tierEmblem } from '../ui/rankMoment';
import { sfx } from '../ui/sfx';
import type { StageActor } from './stageActor';
import { sheet, partAt, type Shot, type Sheet as DomSheet } from './domPicture';
import { Scene, argb, play, ready, svgCanvas, want, type MomentEvent, type Played } from './moment';
import './moment.css';

export interface WelcomeCtx {
  el: HTMLElement; em: HTMLElement; text: HTMLElement; title: HTMLElement; foot: HTMLElement; btn: HTMLButtonElement;
  fill: HTMLElement; label: HTMLElement; wait: HTMLElement; me: StageActor | null;
  /** The league shown now, and whether it may still change once the league is loaded. */
  sel: number; known: boolean;
  /** The title for a league. */
  titleOf(n: number): string;
  /** A spring pop as keyframes (rankWelcome.ts). */
  pop(s0: number, k?: number, c?: number): Keyframe[];
}
export interface WelcomeNative {
  /** The league is there (`n` the league to show). */
  ready(n: number): void;
  /** Continue was tapped (the tap is taken by the phone): `go` runs once. */
  onOk(go: () => void): void;
  /** Sends the emblem into `to` (or fades out without one), then the moment is gone. */
  leave(to: DOMRect | null): Promise<void>;
}

const F = 1000 / 60;
const G = 14; // room round a picture for its shadow
const vibrate = (p: number | number[]) => { try { navigator.vibrate?.(p); } catch { /* ignore */ } };
const STAR = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><polygon fill="#ffc83d" points="50,0 62,38 100,50 62,62 50,100 38,62 0,50 38,38"/></svg>';

/** Plays the welcome natively; null when it cannot (the caller plays the web one). */
export async function nativeWelcome(c: WelcomeCtx): Promise<WelcomeNative | null> {
  const SC = Math.min(3, window.devicePixelRatio || 1);
  const { el } = c;
  el.classList.add('nm-measure', 'go');
  try {
    return await build(c, SC);
  } catch {
    el.classList.remove('nm-measure', 'go');
    return null;
  }
}

async function build(c: WelcomeCtx, SC: number): Promise<WelcomeNative | null> {
  const { el } = c;
  const W = innerWidth, H = innerHeight;
  const rtl = getComputedStyle(el).direction === 'rtl';
  const bgColor = getComputedStyle(el).backgroundColor;
  const fillColor = getComputedStyle(c.fill).backgroundColor;
  const r = (x: Element) => x.getBoundingClientRect();
  const emR = r(c.em), textR = r(c.text), footR = r(c.foot), btnR = r(c.btn), waitR = r(c.wait);
  const raysEl = el.querySelector<HTMLElement>('.rw-rays')!, raysR = r(raysEl);
  const sparkR = [...el.querySelectorAll('.rw-spark')].map(r);

  // 1. The pictures: the words and the button in one drawing (every language and direction), the art from SVG.
  const pad = (e: HTMLElement): Partial<CSSStyleDeclaration> => {
    const cs = getComputedStyle(e);
    return { borderRadius: cs.borderRadius, boxShadow: cs.boxShadow, visibility: 'visible', opacity: '1', transform: 'none', translate: 'none', scale: 'none' };
  };
  const titleWas = c.title.textContent ?? '';
  const tiers = c.known ? [c.sel] : [0, 1, 2, 3, 4];
  const shots: Shot[] = [];
  const shot = (e: HTMLElement, rr: DOMRect, before?: () => void) => {
    shots.push({ el: e, w: rr.width + 2 * G, h: rr.height + 2 * G, top: G, root: { ...pad(e), marginLeft: `${G}px`, width: `${rr.width}px`, height: `${rr.height}px` }, before });
    return shots.length - 1;
  };
  const restore = () => {
    c.title.textContent = titleWas;
    el.classList.remove('ready');
    c.fill.style.visibility = ''; c.label.style.visibility = '';
  };
  // What shows first: the words of the league shown now, the button loading, the hint.
  const textFirst = shot(c.text, textR, () => { c.title.textContent = c.titleOf(c.sel); });
  const base = shot(c.btn, btnR, () => { c.fill.style.visibility = 'hidden'; c.label.style.visibility = 'hidden'; });
  const labelR = r(c.label);
  const label = shot(c.label, labelR, () => { c.fill.style.visibility = 'hidden'; c.label.style.visibility = ''; });
  const waitS = shot(c.wait, waitR);
  const early = shots.length;
  // Then: the button ready, the words of the other leagues (only while the league may still change).
  const readyS = shot(c.btn, btnR, () => { el.classList.add('ready'); c.fill.style.visibility = 'hidden'; c.label.style.visibility = ''; });
  const textOf = new Map<number, number>([[c.sel, textFirst]]);
  for (const n of tiers) if (n !== c.sel) textOf.set(n, shot(c.text, textR, () => { el.classList.remove('ready'); c.title.textContent = c.titleOf(n); }));
  type Sheet = Promise<DomSheet>;
  const sheetA: Sheet = sheet(shots.slice(0, early), SC);
  const sheetB: Sheet = sheetA.catch(() => null).then(() => sheet(shots.slice(early), SC)).finally(restore);
  const crop = (src: HTMLCanvasElement, y: number, w: number, h: number) => {
    const o = document.createElement('canvas');
    o.width = Math.max(1, Math.round(w * SC)); o.height = Math.max(1, Math.round(h * SC));
    o.getContext('2d')!.drawImage(src, 0, Math.round(y * SC), o.width, o.height, 0, 0, o.width, o.height);
    return o;
  };
  // The emblem of the league shown first, then the others.
  const EM = emR.width;
  const emPic = (n: number) => want(`rw-em|${n}|${Math.round(EM * SC)}`, () => svgCanvas(tierEmblem(n).outerHTML, EM, EM, SC));
  const emIds = new Map<number, number>([[c.sel, emPic(c.sel)]]);
  const shotPic = (i: number) => want(`rw-shot|${Math.random()}!`, async () => {
    const first = i < early;
    const sh = await (first ? sheetA : sheetB);
    return crop(partAt(sh, sh.at[first ? i : i - early]).canvas, partAt(sh, sh.at[first ? i : i - early]).y, shots[i].w, shots[i].h);
  });
  const own = shots.map((_, i) => (i < early ? shotPic(i) : 0));
  const SP = sparkR[0]?.width || 18;
  const star = want(`rw-star|${Math.round(SP * SC)}`, () => svgCanvas(STAR, SP, SP, SC));
  for (const n of tiers) if (!emIds.has(n)) emIds.set(n, emPic(n));
  for (let i = early; i < shots.length; i++) own[i] = shotPic(i);

  // 2. The scene, in CSS px of the screen.
  const s = new Scene(W, H);
  s.own.push(...own);
  const R = s.rec.bind(s);
  const bg = s.layer({ k: 1, c: argb(bgColor), x: 0, y: 0, w: W, h: H, op: 0 });
  const rays = s.layer({ k: 5, c: argb('#6c5ce7', 0.16), sp: 26, wd: 10, st: [[0, '#ff000000'], [0.25, '#ff000000'], [0.68, '#00000000']],
    x: raysR.left, y: raysR.top, w: raysR.width, h: raysR.height, op: 0 });
  // The emblem: a holder that flies, the emblem of each league inside it (the one shown now drops in).
  const holder = s.layer({ k: 1, c: '#00000000', x: emR.left, y: emR.top, w: EM, h: EM });
  const ems = new Map<number, number>();
  for (const [n, id] of emIds) ems.set(n, s.layer({ i: id, x: 0, y: 0, w: EM, h: EM, oy: 0.9, p: holder, op: 0 }));
  const sparks = sparkR.map((b) => s.layer({ i: star, x: b.left, y: b.top, w: b.width, h: b.height, op: 0 }));
  // The words: one holder that rises, the words of each league inside it.
  const text = s.layer({ k: 1, c: '#00000000', x: textR.left, y: textR.top, w: textR.width, h: textR.height, op: 0 });
  const texts = new Map<number, number>();
  for (const [n, i] of textOf) texts.set(n, s.layer({ i: own[i], x: -G, y: -G, w: shots[i].w, h: shots[i].h, p: text, op: n === c.sel ? 1 : 0 }));
  // The foot: the button (loading bar, label, ready look) and the hint under it.
  const foot = s.layer({ k: 1, c: '#00000000', x: footR.left, y: footR.top, w: footR.width, h: footR.height, op: 0 });
  const bx = btnR.left - footR.left, by = btnR.top - footR.top;
  const btn = s.layer({ k: 1, c: '#00000000', x: bx, y: by, w: btnR.width, h: btnR.height, p: foot });
  s.layer({ i: own[base], x: -G, y: -G, w: shots[base].w, h: shots[base].h, p: btn });
  // The bar inside the button's rounded ends (its own corners are under the button's shadowless edge: kept inside).
  const inset = Math.min(8, btnR.height / 4);
  const fill = s.layer({ k: 1, c: argb(fillColor), x: inset, y: 0, w: btnR.width - 2 * inset, h: btnR.height, ox: rtl ? 1 : 0, p: btn });
  const lab = s.layer({ i: own[label], x: labelR.left - btnR.left - G, y: labelR.top - btnR.top - G, w: shots[label].w, h: shots[label].h, p: btn });
  const rdy = s.layer({ i: own[readyS], x: -G, y: -G, w: shots[readyS].w, h: shots[readyS].h, p: btn, op: 0 });
  const wait = s.layer({ i: own[waitS], x: waitR.left - footR.left - G, y: waitR.top - footR.top - G, w: shots[waitS].w, h: shots[waitS].h, p: foot });
  const tapAt = s.region([btnR.left - 6, btnR.top - 6, btnR.width + 12, btnR.height + 12], [], 'ok', false, true);

  const cur = c.sel;
  s.cue('in', () => {
    s.anim(bg, [{ opacity: 0 }, { opacity: 1 }], { d: 200, easing: 'ease-out' });
    s.anim(rays, [{ opacity: 0 }, { opacity: 1 }], { d: 500, dl: 350, easing: 'ease-out', fill: 'backwards' });
    s.anim(rays, [{ transform: 'scale(.5)' }, { transform: 'scale(1)' }], { d: 800, dl: 350, easing: 'cubic-bezier(.2, 1.2, .3, 1)', fill: 'backwards' });
    s.anim(rays, [{ transform: 'rotate(0deg)' }, { transform: 'rotate(360deg)' }], { d: 16000, it: 0, easing: 'linear' });
    drop(R(ems.get(cur)!), { height: 240, delay: 60 });
    s.ev(60 + 18 * F, 'land');
    s.hap(60 + 18 * F, [12]);
    sparks.forEach((l, i) => s.anim(l, [
      { opacity: 0, transform: 'scale(.3) rotate(0deg)' }, { opacity: 1, transform: 'scale(1) rotate(45deg)', offset: 0.5 }, { opacity: 0, transform: 'scale(.3) rotate(0deg)' },
    ], { d: 1600, dl: [600, 1000, 1300][i] ?? 600, it: 0, easing: 'ease-in-out' }));
    rise(R(text), 28, { delay: 520, feel: 'bouncy' });
    rise(R(foot), 36, { delay: 680, feel: 'bouncy' });
    s.anim(fill, [{ transform: 'scale(.03, 1)' }, { transform: 'scale(.88, 1)' }], { d: 4500, dl: 300, easing: 'cubic-bezier(.1, .55, .3, 1)', fill: 'backwards' });
    s.ev(650, 'wave');
    s.ev(2300, 'think');
  });
  s.data.start = 'in';

  // 3. Play it.
  let played: Played | null = null;
  let isReady = false;
  let okGo: (() => void) | null = null;
  const on = (e: MomentEvent) => {
    if (e.n === 'land') sfx.pop(2);
    else if (e.n === 'wave') c.me?.wave(1400);
    else if (e.n === 'think') { if (!isReady) c.me?.think(); }
    else if (e.n === 'ok') okGo?.();
  };
  await ready([emIds.get(c.sel)!, ...own.slice(0, early)], 1200);
  try {
    played = await play(s, on);
  } catch {
    el.classList.remove('nm-measure', 'go');
    return null;
  }
  c.me?.show(0, 450, 300);
  const p = played;

  return {
    ready(n) {
      if (isReady) return;
      isReady = true;
      const now = ems.has(n) ? n : cur;
      // Built now: which league the page shows only became known now.
      s.cue('ready', () => {
        if (now !== cur) {
          s.set(ems.get(cur)!, { op: 0 });
          s.set(ems.get(now)!, { op: 1 });
          s.set(texts.get(cur)!, { op: 0 });
          s.set(texts.get(now)!, { op: 1 });
        }
        s.anim(rdy, [{ opacity: 0 }, { opacity: 1 }], { d: 250, easing: 'ease-out' });
        s.anim(lab, [{ opacity: 1 }, { opacity: 0 }], { d: 200 });
        s.anim(fill, [{ transform: 'scale(1, 1)' }], { d: 250 });
        s.anim(fill, [{ opacity: 1 }, { opacity: 0 }], { d: 250, dl: 150 });
        s.anim(wait, [{ opacity: 1 }, { opacity: 0 }], { d: 200 });
        const bp = c.pop(0.86);
        R(btn).animate(bp, { duration: (bp.length - 1) * F, easing: 'linear', fill: 'both' });
        const ep = c.pop(0.92, 360, 10);
        R(ems.get(now)!).animate(ep.map((k) => ({ ...k, opacity: 1 })), { duration: (ep.length - 1) * F, easing: 'linear', fill: 'both' });
        s.hap(0, [8]);
        s.tap(0, tapAt, true);
      });
      p.cue('ready', s.cueData('ready'));
      sfx.shimmer();
      c.me?.hop(0.8);
      setTimeout(() => c.me?.cheer(1200), 380);
    },
    onOk(go) { okGo = go; },
    leave(to) {
      s.cue('fly', () => {
        s.tap(0, tapAt, false);
        if (to && to.width) {
          const k = to.width / EM;
          const dx = to.left + to.width / 2 - (emR.left + EM / 2), dy = to.top + to.height / 2 - (emR.top + EM / 2);
          s.anim(holder, [{ transform: 'none' }, { transform: `translate(${dx}px, ${dy}px) scale(${k})` }], { d: 480, easing: 'cubic-bezier(.5, -0.15, .2, 1.05)' });
          for (const l of [rays, ...sparks, text, foot]) s.anim(l, [{ opacity: 1 }, { opacity: 0 }], { d: 200, easing: 'ease-out' });
          s.anim(bg, [{ opacity: 1 }, { opacity: 0 }], { d: 300 });
        } else {
          for (const l of [bg, rays, holder, ...sparks, text, foot]) s.anim(l, [{ opacity: 1 }, { opacity: 0 }], { d: 320, dl: 80, easing: 'ease-in' });
        }
      }, { cancel: [] });
      p.cue('fly', s.cueData('fly'));
      c.me?.hide(0, 200);
      vibrate(6);
      return new Promise<void>((res) => setTimeout(() => {
        void p.end(to && to.width ? 120 : 1).then(() => { el.remove(); res(); });
      }, 520));
    },
  };
}
