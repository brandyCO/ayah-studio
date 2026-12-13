// "Welcome to your league" as the phone's own scene built from its data (docs/native.md: never read from a hidden web
// moment). The layout is rankWelcome.css written out as numbers; the emblems come from their SVG (tierEmblem), the
// words and the chunky Continue button are drawn here from their strings. The phone plays the light coming up, the
// turning rays, the emblem dropping with a squash, the twinkles, the words and the button rising, the loading bar.
// When the league is there the page sends the "ready" beat (the right emblem and title, the button's pop); a tap on
// Continue sends the emblem up into the league card, whose place is known only then, while the real rows of the
// league slide in on the page behind. The character is the stage's.
import { drop, holdPage, rise, springValues } from '../../ui/juice';
import { tierEmblem } from '../../ui/rankMoment';
import { sfx } from '../../ui/sfx';
import { dir } from '../../i18n';
import '../../i18n/late'; // the English strings outside the first page
import { Scene, argb, drawCanvas, play, ready, want, type MomentEvent, type Played } from '../moment';
import { stageActor } from '../stageActor';
import { cText, cssBox, cssText, mixHex, paintBox, cssCol, svgCanvas, tCol, tFont, text, type Txt } from './draw';

export interface WelcomeMoment {
  /** The league shown now, and whether it is known (else every league's words are drawn, the right one shown at ready). */
  sel: number; known: boolean;
  figure: string | null;
  words: { kicker: string; titles: string[]; line: string; cont: string; wait: string };
}
export interface WelcomeHandle {
  /** The league is there (`n` the league to show). */
  ready(n: number): void;
  /** Continue was tapped (the tap is taken by the phone): `go` runs once. */
  onOk(go: () => void): void;
  /** Sends the emblem into `to` (or fades out without one), then the moment is gone. */
  leave(to: DOMRect | null): Promise<void>;
}

const F = 1000 / 60;
const vibrate = (p: number | number[]) => { try { navigator.vibrate?.(p); } catch { /* ignore */ } };
const STAR = '<polygon fill="#ffc83d" points="50,0 62,38 100,50 62,62 50,100 38,62 0,50 38,38"/>';
const pop = (s0: number, k = 420, c = 12): Keyframe[] => springValues({ from: s0, to: 1, stiffness: k, damping: c })
  .map((v) => ({ transform: `scale(${(v + (v - 1) * 0.35).toFixed(3)}, ${(v - (v - 1) * 0.35).toFixed(3)})` }));

/** Plays it; null when the phone could not (nothing is shown then). */
export async function playWelcomeScene(m: WelcomeMoment): Promise<WelcomeHandle | null> {
  try { return await run(m); } catch (e) { console.warn('[w] welcome moment', e); return null; }
}

async function run(c: WelcomeMoment): Promise<WelcomeHandle | null> {
  const SC = Math.min(3, window.devicePixelRatio || 1);
  const W = innerWidth, H = innerHeight, rtl = dir() === 'rtl';
  const dark = matchMedia('(prefers-color-scheme: dark)').matches;
  // rankWelcome.css itself (tokens.ts): the page, the words, the chunky button and its loading bar
  const bRw = cssBox('rw go'), tRw = cssText('rw go');
  const bgCol = cssCol(bRw.bg, dark ? '#07130f' : '#f6f4ef'), ink = tCol(tRw, dark ? '#e6ebe8' : '#1f1d2b');
  const tK = cssText('rw-kick', ['rw go', 'rw-text']), TI = cssText('rw-title', ['rw go', 'rw-text']), tLi = cssText('rw-line', ['rw go', 'rw-text']);
  const tWa = cssText('rw-wait', ['rw go']);
  const bBtn = cssBox('rw-btn', ['rw go']), tBtn = cssText('rw-btn', ['rw go']);
  const bBtnR = cssBox('rw-btn', ['rw go ready']), tBtnR = cssText('rw-btn', ['rw go ready']);
  const bFill = cssBox('rw-fill', ['rw go', 'rw-btn']);
  const BR = typeof bBtn.r === 'number' ? bBtn.r : 16;
  const pics: number[] = [];
  const pic = (key: string, make: () => HTMLCanvasElement | Promise<HTMLCanvasElement | null> | null) => { const i = want(key, make); pics.push(i); return i; };
  const tpic = (x: Txt) => pic(x.key, () => x.draw(SC));

  // ---- rankWelcome.css as numbers: a column (padding 40 20 24) of the stage, the words and the foot
  const TW = Math.min(W - 40, 340);
  const kick = cText(c.words.kicker.toLocaleUpperCase(), tK, '#6c5ce7', TW, rtl);
  const tiers = c.known ? [c.sel] : [0, 1, 2, 3, 4];
  const titles = new Map(tiers.map((n) => [n, cText(c.words.titles[n] ?? '', TI, ink, TW, rtl)] as const));
  const line = cText(c.words.line, tLi, ink, TW, rtl);
  const tH = Math.max(...[...titles.values()].map((x) => x.h));
  const textH = kick.h + 6 + tH + 10 + line.h;
  const FW = Math.min(W - 40, 380), BH = 54;
  const lab = cText(c.words.cont.toLocaleUpperCase(), tBtn, '#a9a6bd', FW - 24, rtl);
  const labR = cText(c.words.cont.toLocaleUpperCase(), tBtnR, '#ffffff', FW - 24, rtl);
  const waitT = cText(c.words.wait, tWa, ink, FW, rtl);
  const footH = BH + 4 + 10 + waitT.h;
  const avail = H - 64;
  const stH = Math.max(200, Math.min(330, avail - textH - footH));
  const free = Math.max(0, avail - stH - textH - footH);
  const stTop = 40 + free / 3, cx = W / 2, cy = stTop + stH / 2;
  const textTop = stTop + stH, footTop = H - 24 - footH, fx = (W - FW) / 2;
  const EM = 190, RW = 340;
  const meW = 92, meH = 114;
  const meX = rtl ? 20 + (W - 40) / 2 - 170 : 20 + (W - 40) / 2 + 170 - meW, meY = stTop + stH * 0.94 - meH;

  // ---- the pictures
  const emPic = (n: number) => pic(`rw-em|${n}|${EM * SC}`, () => svgCanvas(EM, EM, '0 0 100 100', tierEmblem(n).innerHTML, SC));
  const emIds = new Map(tiers.map((n) => [n, emPic(n)] as const));
  const star = pic(`rw-star|${SC}`, () => svgCanvas(18, 18, '0 0 100 100', STAR, SC));
  const btnPic = (on: boolean) => pic(`rw-btn|${on ? 1 : 0}|${Math.round(FW)}|${SC}`, () => drawCanvas(FW, BH + 4, SC, (g) => {
    paintBox(g, on ? bBtnR : bBtn, 0, 0, FW, BH, on ? '#6c5ce7' : '#e7e5f2');
  }));
  const pBase = btnPic(false), pReady = btnPic(true);
  const pFill = pic(`rw-fill|${Math.round(FW)}|${SC}`, () => drawCanvas(FW, BH, SC, (g) => {
    paintBox(g, { bg: bFill.bg, r: BR }, 0, 0, FW, BH, mixHex('#e7e5f2', '#6c5ce7', 0.26));
  }));

  // ---- the scene
  const s = new Scene(W, H);
  const R = s.rec.bind(s);
  const bg = s.layer({ k: 1, c: argb(bgCol), x: 0, y: 0, w: W, h: H, op: 0 });
  const rays = s.layer({ k: 5, c: argb('#6c5ce7', 0.16), sp: 26, wd: 10, st: [[0, '#ff000000'], [0.25, '#ff000000'], [0.68, '#00000000']],
    x: cx - RW / 2, y: cy - RW / 2, w: RW, h: RW, op: 0 });
  const holder = s.layer({ k: 1, c: '#00000000', x: cx - EM / 2, y: cy - EM / 2, w: EM, h: EM });
  const ems = new Map<number, number>();
  for (const [n, id] of emIds) ems.set(n, s.layer({ i: id, x: 0, y: 0, w: EM, h: EM, oy: 0.9, p: holder, op: 0 }));
  const sparks = ([[-100, -80, 1], [104, -46, 0.7], [-84, 64, 0.55]] as const).map(([dx, dy, k]) =>
    s.layer({ i: star, x: cx + dx - 9 * k, y: cy + dy - 9 * k, w: 18 * k, h: 18 * k, op: 0 }));
  const textL = s.layer({ k: 1, c: '#00000000', x: 0, y: textTop, w: W, h: textH, op: 0 });
  s.layer({ i: tpic(kick), x: (W - kick.w) / 2, y: 0, w: kick.w, h: kick.h, p: textL });
  const tls = new Map<number, number>();
  for (const [n, x] of titles) tls.set(n, s.layer({ i: tpic(x), x: (W - x.w) / 2, y: kick.h + 6 + (tH - x.h) / 2, w: x.w, h: x.h, p: textL, op: n === c.sel ? 1 : 0 }));
  s.layer({ i: tpic(line), x: (W - line.w) / 2, y: kick.h + 6 + tH + 10, w: line.w, h: line.h, p: textL });
  const foot = s.layer({ k: 1, c: '#00000000', x: fx, y: footTop, w: FW, h: footH, op: 0 });
  const btn = s.layer({ k: 1, c: '#00000000', x: 0, y: 0, w: FW, h: BH + 4, p: foot });
  s.layer({ i: pBase, x: 0, y: 0, w: FW, h: BH + 4, p: btn });
  const fill = s.layer({ i: pFill, x: 0, y: 0, w: FW, h: BH, ox: rtl ? 1 : 0, p: btn });
  const labL = s.layer({ i: tpic(lab), x: (FW - lab.w) / 2, y: (BH - lab.h) / 2, w: lab.w, h: lab.h, p: btn });
  const rdy = s.layer({ k: 1, c: '#00000000', x: 0, y: 0, w: FW, h: BH + 4, p: btn, op: 0 });
  s.layer({ i: pReady, x: 0, y: 0, w: FW, h: BH + 4, p: rdy });
  s.layer({ i: tpic(labR), x: (FW - labR.w) / 2, y: (BH - labR.h) / 2, w: labR.w, h: labR.h, p: rdy });
  const wait = s.layer({ i: tpic(waitT), x: (FW - waitT.w) / 2, y: BH + 4 + 10, w: waitT.w, h: waitT.h, p: foot });
  const tapAt = s.region([fx - 6, footTop - 6, FW + 12, BH + 12], [], 'ok', false, true);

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
    rise(R(textL), 28, { delay: 520, feel: 'bouncy' });
    rise(R(foot), 36, { delay: 680, feel: 'bouncy' });
    s.anim(fill, [{ transform: 'scale(.03, 1)' }, { transform: 'scale(.88, 1)' }], { d: 4500, dl: 300, easing: 'cubic-bezier(.1, .55, .3, 1)', fill: 'backwards' });
    s.ev(650, 'wave');
    s.ev(2300, 'think');
  });
  s.data.start = 'in';
  s.own.push(...pics);

  const me = stageActor('rw-actor', c.figure, meW);
  let played: Played | null = null;
  let isReady = false;
  let okGo: (() => void) | null = null;
  const on = (e: MomentEvent) => {
    if (e.n === 'land') sfx.pop(2);
    else if (e.n === 'wave') me?.wave(1400);
    else if (e.n === 'think') { if (!isReady) me?.think(); }
    else if (e.n === 'ok') okGo?.();
  };
  me?.place({ x: meX, y: meY, w: meW, h: meH }, 0, true);
  await ready(pics, 1500);
  try { played = await play(s, on); } catch { me?.hide(0, 0); return null; }
  holdPage(true);
  me?.show(0, 450, 300);
  const p = played;
  let held = true;
  const release = () => { if (held) { held = false; holdPage(false); } };

  return {
    ready(n) {
      if (isReady) return;
      isReady = true;
      const now = ems.has(n) ? n : cur;
      s.cue('ready', () => {
        if (now !== cur) {
          s.set(ems.get(cur)!, { op: 0 });
          s.set(ems.get(now)!, { op: 1 });
          s.set(tls.get(cur)!, { op: 0 });
          s.set(tls.get(now)!, { op: 1 });
        }
        s.anim(rdy, [{ opacity: 0 }, { opacity: 1 }], { d: 250, easing: 'ease-out' });
        s.anim(labL, [{ opacity: 1 }, { opacity: 0 }], { d: 200 });
        s.anim(fill, [{ transform: 'scale(1, 1)' }], { d: 250 });
        s.anim(fill, [{ opacity: 1 }, { opacity: 0 }], { d: 250, dl: 150 });
        s.anim(wait, [{ opacity: 1 }, { opacity: 0 }], { d: 200 });
        const bp = pop(0.86);
        R(btn).animate(bp, { duration: (bp.length - 1) * F, easing: 'linear', fill: 'both' });
        const ep = pop(0.92, 360, 10);
        R(ems.get(now)!).animate(ep.map((k) => ({ ...k, opacity: 1 })), { duration: (ep.length - 1) * F, easing: 'linear', fill: 'both' });
        s.tap(0, tapAt, true);
      });
      p.cue('ready', s.cueData('ready'));
      sfx.shimmer();
      me?.hop(0.8);
      setTimeout(() => me?.cheer(1200), 380);
      // The page behind comes back now, so the emblem can fly into the league card.
      setTimeout(release, 120);
    },
    onOk(go) { okGo = go; },
    leave(to) {
      release();
      s.cue('fly', () => {
        s.tap(0, tapAt, false);
        if (to && to.width) {
          const k = to.width / EM;
          const dx = to.left + to.width / 2 - cx, dy = to.top + to.height / 2 - cy;
          s.anim(holder, [{ transform: 'none' }, { transform: `translate(${dx}px, ${dy}px) scale(${k})` }], { d: 480, easing: 'cubic-bezier(.5, -0.15, .2, 1.05)' });
          for (const l of [rays, ...sparks, textL, foot]) s.anim(l, [{ opacity: 1 }, { opacity: 0 }], { d: 200, easing: 'ease-out' });
          s.anim(bg, [{ opacity: 1 }, { opacity: 0 }], { d: 300 });
        } else {
          for (const l of [bg, rays, holder, ...sparks, textL, foot]) s.anim(l, [{ opacity: 1 }, { opacity: 0 }], { d: 320, dl: 80, easing: 'ease-in' });
        }
      }, { cancel: [] });
      p.cue('fly', s.cueData('fly'));
      me?.hide(0, 200);
      vibrate(6);
      return new Promise<void>((res) => setTimeout(() => {
        void p.end(to && to.width ? 120 : 1).then(() => res());
      }, 520));
    },
  };
}
