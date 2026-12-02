// The power-up (and a level up) played by the phone (moment.ts; the web version is powerUp.ts, which builds the screen
// and hands it here). The characters are the stage's (drawn over this scene, their bold cheer and hop); here the rest:
// a warm glow that builds, the big flame each one stands in (drawn once from flatFireCore's drawFire in the theme's
// colours, then flickered, swayed and burst by the phone), shock rings and a flash, the screen's jolts, and the
// number slamming in and flipping over to today's, the label, the level, the line, Continue. The page plays only the
// sounds, the sparks and the characters' feelings.
import { sfx } from '../ui/sfx';
import { sparks } from '../ui/sparks';
import { drawFire, themeFire } from '../ui/flatFire';
import { sheet, type Shot } from './domPicture';
import type { StageActor } from './stageActor';
import { Scene, argb, drawCanvas, play, ready, want, type MomentEvent, type Played } from './moment';
import './moment.css';

export interface PowerCtx {
  el: HTMLElement; figs: HTMLElement[]; actors: StageActor[];
  kick: HTMLElement; num: HTMLElement; numOld: HTMLElement; numNew: HTMLElement; label: HTMLElement;
  level: HTMLElement | null; sub: HTMLElement; ok: HTMLElement;
  lvl: number; colors: string[];
  B: { crouch: number; leap: number; ignite: number; fall: number; land: number; slam: number; flip: number; done: number };
  onClose(): void;
}
export interface PowerNative { close(): Promise<void> }

const G = 16;
const rnd = (() => { let s = 7; return () => ((s = (s * 16807) % 2147483647) / 2147483647); })();

export async function nativePower(c: PowerCtx): Promise<PowerNative | null> {
  c.el.classList.add('cel-measure');
  try {
    const n = await build(c);
    if (n) return n;
  } catch { /* the web one */ }
  c.el.classList.remove('cel-measure');
  return null;
}

async function build(c: PowerCtx): Promise<PowerNative | null> {
  const SC = Math.min(3, window.devicePixelRatio || 1);
  const { el, B, lvl } = c;
  const W = innerWidth, H = innerHeight;
  const r = (x: Element) => x.getBoundingClientRect();
  const cs = getComputedStyle(el);
  const bgCol = cs.backgroundColor || '#ffffff';
  const okR = r(c.ok), numR = r(c.num);
  const FIRE = themeFire();
  const n3 = cs.getPropertyValue('--rw-n3').trim() || FIRE.rim;

  // 1. Pictures of the words (each its own, each on its own beat); both numbers in the number's box.
  const pad = (e: HTMLElement): Partial<CSSStyleDeclaration> => {
    const s = getComputedStyle(e);
    return { borderRadius: s.borderRadius, boxShadow: s.boxShadow, opacity: '1', transform: 'none', translate: 'none', scale: 'none', position: 'relative', left: '0', top: '0', right: 'auto', bottom: 'auto' };
  };
  const shots: Shot[] = [];
  const shot = (e: HTMLElement, b = r(e)) => {
    shots.push({ el: e, w: b.width + 2 * G, h: b.height + 2 * G, top: G, root: { ...pad(e), marginLeft: `${G}px`, width: `${b.width}px`, height: `${b.height}px`, display: 'grid', placeItems: 'center' } });
    return { i: shots.length - 1, b };
  };
  const words = [c.kick, c.label, c.level, c.sub, c.ok].map((e) => (e ? shot(e) : null));
  const oldS = shot(c.numOld, numR), newS = shot(c.numNew, numR);
  const sh = sheet(shots, SC);
  const crop = (i: number) => want(`pw|${Math.random()}!`, async () => {
    const s = await sh;
    const x = shots[i];
    const cv = document.createElement('canvas');
    cv.width = Math.max(1, Math.round(x.w * SC)); cv.height = Math.max(1, Math.round(x.h * SC));
    cv.getContext('2d')!.drawImage(s.canvas, 0, Math.round(s.at[i] * SC), cv.width, cv.height, 0, 0, cv.width, cv.height);
    return cv;
  });

  // 2. The scene: the background, a holder that jolts (everything but the flash), in it the glow, the flames, the
  // rings and the words.
  const s = new Scene(W, H);
  const pics: number[] = [];
  s.layer({ k: 1, c: argb(bgCol), x: 0, y: 0, w: W, h: H });
  const shake = s.layer({ k: 1, c: '#00000000', x: 0, y: 0, w: W, h: H });
  const heat = s.layer({ k: 3, st: [[0, argb('#ffaa28', 0.28)], [0.72, argb('#ffaa28', 0)]], cx: 0.5, cy: 0.4, rx: 0.5, ry: 0.36, x: 0, y: 0, w: W, h: H, p: shake, op: 0.09 });
  const figR = c.figs.map(r);
  const fh = figR[0].height;
  // The flame each character stands in: the streak flame's resting shape, about 1.45 × the character's height.
  const k = (fh * 1.45) / 170;
  const fw = 66 * k * 3.2, fhh = 170 * k * 1.25;
  const flameP = want(`pw-fire|${Object.values(FIRE).join('')}|${Math.round(fw)}|${SC}`, () => drawCanvas(fw, fhh, SC, (g) => {
    drawFire(g, fw / 2, fhh - 4, { w: 66 * k, h: 170 * k, lean: 9 * k, bump: 52 * k, sq: 1 }, FIRE, 0);
  }));
  pics.push(flameP);
  const ringW = figR[0].width * 0.6;
  const ringP = want(`pw-ring|${n3}|${Math.round(ringW)}|${SC}`, () => drawCanvas(ringW, ringW, SC, (g) => {
    g.strokeStyle = n3; g.lineWidth = 6;
    g.beginPath(); g.arc(ringW / 2, ringW / 2, ringW / 2 - 3, 0, Math.PI * 2); g.stroke();
  }));
  pics.push(ringP);
  const spots = figR.map((b) => {
    const cx = b.left + b.width / 2, foot = b.bottom;
    const shadow = s.layer({ k: 3, st: [[0, argb('#5a2800', 0.3)], [1, argb('#5a2800', 0)]], cx: 0.5, cy: 0.5, rx: 0.5, ry: 0.5, x: b.left + b.width * 0.12, y: foot - b.height * 0.06, w: b.width * 0.76, h: b.height * 0.09, p: shake });
    const flame = s.layer({ i: flameP, x: cx - fw / 2, y: foot + fh * 0.04 - fhh, w: fw, h: fhh, ox: 0.5, oy: 1, p: shake, op: 0 });
    const rings = [0, 1].map(() => s.layer({ i: ringP, x: cx - ringW / 2, y: foot + b.height * 0.02 - ringW / 2, w: ringW, h: ringW, p: shake, op: 0 }));
    return { cx, foot, b, shadow, flame, rings };
  });
  const place = (x: { i: number; b: DOMRect } | null, op = 0) => {
    if (!x) return -1;
    const l = s.layer({ i: crop(x.i), x: x.b.left - G, y: x.b.top - G, w: shots[x.i].w, h: shots[x.i].h, p: shake, op });
    s.own.push(s.box(l).i!);
    pics.push(s.box(l).i!);
    return l;
  };
  const [kickL, labelL, levelL, subL, okL] = words.map((x, i) => place(x, i === 0 ? 1 : 0));
  const oldL = place(oldS), newL = place(newS);
  const flash = s.layer({ k: 1, c: '#ffffffff', x: 0, y: 0, w: W, h: H, op: 0 });

  const okBtn = s.region([okR.left - 4, okR.top - 4, okR.width + 8, okR.height + 8], [], 'ok', false, true);
  const skipR = s.region(null, ['skip'], 'skip', false);
  const closeR = s.region(null, [], 'ok', false, true);
  const jolt = (px: number, ms: number) => {
    const kf: Keyframe[] = [];
    for (let i = 0; i <= 8; i++) { const f = 1 - i / 8; kf.push({ translate: i === 8 ? '0px 0px' : `${((rnd() - 0.5) * 2 * px * f).toFixed(1)}px ${((rnd() - 0.5) * 2 * px * f).toFixed(1)}px` }); }
    s.anim(shake, kf, { d: ms, easing: 'linear' });
  };
  const rise = (l: number, dl: number, dy = 10, d = 400) => { if (l >= 0) s.anim(l, [{ opacity: 0, transform: `translateY(${dy}px)` }, { opacity: 1, transform: 'none' }], { d, dl, easing: 'cubic-bezier(.2, 1.4, .4, 1)', fill: 'backwards' }); };
  const peak = 0.85 + lvl * 0.06;

  s.cue('in', () => {
    s.tap(250, skipR, true);
    for (const [n, at] of [['crouch', B.crouch], ['leap', B.leap], ['ignite', B.ignite], ['land', B.land], ['slam', B.slam], ['slam2', B.slam + 200], ['flip', B.flip], ['flip2', B.flip + 160]] as const) s.ev(at, n);
    // The glow builds while it gathers, flares as the fire catches, then breathes.
    s.anim(heat, [{ opacity: 0.09 }, { opacity: 0.4 }], { d: B.leap - B.crouch, dl: B.crouch, easing: 'ease-in', fill: 'backwards' });
    s.anim(heat, [{ opacity: 0.45 }, { opacity: 1, offset: 0.15 }, { opacity: peak * 0.7 }], { d: B.done - B.ignite, dl: B.ignite, easing: 'ease-out', fill: 'backwards' });
    s.at(B.done, () => s.anim(heat, [{ opacity: peak * 0.7 }, { opacity: peak * 0.6 }, { opacity: peak * 0.7 }], { d: 1700, it: 0, easing: 'ease-in-out' }));
    spots.forEach((p, i) => {
      const d = i * 70;
      // A flicker at the feet while it gathers, then the flame bursts up round it, and burns on.
      s.anim(p.flame, [{ opacity: 0, scale: '.18 .1' }, { opacity: 0.85, scale: '.4 .3' }], { d: B.leap - B.crouch, dl: B.crouch + d, easing: 'ease-in', fill: 'backwards' });
      s.anim(p.flame, [{ opacity: 0.85, scale: '.4 .3' }, { opacity: 1, scale: '.55 .7', offset: 0.6 }, { opacity: 0.9, scale: '.5 .55' }], { d: B.ignite - B.leap, dl: B.leap + d, easing: 'ease-out', fill: 'backwards' });
      s.anim(p.flame, [{ opacity: 1, scale: '.5 .55' }, { opacity: 1, scale: '1.15 1.3', offset: 0.3 }, { opacity: 1, scale: '.94 .92', offset: 0.65 }, { opacity: 1, scale: '1 1' }], { d: 700, dl: B.ignite + d, easing: 'cubic-bezier(.2, .9, .3, 1)', fill: 'backwards' });
      s.anim(p.flame, [{ scale: '1 1' }, { scale: '1.12 .86', offset: 0.25 }, { scale: '.96 1.08', offset: 0.6 }, { scale: '1 1' }], { d: 520, dl: B.land + d, easing: 'ease-out', fill: 'backwards' });
      s.at(B.done + d, () => {
        s.anim(p.flame, [{ scale: '1 1' }, { scale: '.97 1.05' }, { scale: '1.02 .97' }, { scale: '.98 1.03' }, { scale: '1 1' }], { d: 1300, it: 0, easing: 'ease-in-out' });
        s.anim(p.flame, [{ rotate: '0deg' }, { rotate: '2deg' }, { rotate: '-1.5deg' }, { rotate: '0deg' }], { d: 2300, it: 0, easing: 'ease-in-out' });
      });
      s.anim(p.shadow, [{ scale: '1' }, { scale: '.45' }, { scale: '.45', offset: 0.7 }, { scale: '1' }], { d: B.land - B.leap, dl: B.leap + d, easing: 'ease-in-out', fill: 'backwards' });
      // Shock rings at the feet on landing.
      p.rings.forEach((rl, j) => s.anim(rl, [{ opacity: 0.95, scale: '.15 .05' }, { opacity: 0, scale: `${3.2 + j * 0.8} ${(3.2 + j * 0.8) * 0.3}` }], { d: 620 + j * 160, dl: B.land + d + j * 70, easing: 'cubic-bezier(.1, .7, .3, 1)', fill: 'backwards' }));
    });
    s.at(B.ignite, () => { s.anim(flash, [{ opacity: 0.45 }, { opacity: 0 }], { d: 300, easing: 'ease-out' }); jolt(10 + lvl * 3, 560); });
    s.at(B.land, () => jolt(8 + lvl * 2, 380));
    s.at(B.slam + 200, () => jolt(6 + lvl, 260));
    s.at(B.flip + 160, () => jolt(8, 300));
    // The number slams in, then flips over to today's.
    s.at(B.slam, () => {
      s.anim(oldL, [{ opacity: 0, scale: '3.2' }, { opacity: 1, scale: '.86', offset: 0.55 }, { opacity: 1, scale: '1.07', offset: 0.78 }, { opacity: 1, scale: '1' }], { d: 380, easing: 'cubic-bezier(.3, 0, .4, 1)' });
      rise(labelL, 0, 8, 300);
    });
    s.at(B.flip, () => {
      const nh = numR.height;
      s.anim(oldL, [{ opacity: 1, scale: '1', translate: '0px 0px' }, { opacity: 0, scale: '.7', translate: `0px ${0.6 * nh}px` }], { d: 260, easing: 'ease-in' });
      s.anim(newL, [{ opacity: 0, scale: '1.9', translate: `0px ${-0.4 * nh}px` }, { opacity: 1, scale: '.9', translate: '0px 0px', offset: 0.6 }, { opacity: 1, scale: '1.06', offset: 0.82 }, { opacity: 1, scale: '1', translate: '0px 0px' }], { d: 420, easing: 'cubic-bezier(.3, 0, .4, 1)' });
    });
    rise(levelL, B.done);
    rise(subL, B.done + 100);
    rise(okL, B.done + 150, 14, 450);
    s.tap(B.done, okBtn, true);
    s.tap(B.done, skipR, false);
    s.tap(B.done, closeR, true);
  });
  s.cue('skip', () => {
    s.tap(0, skipR, false);
    s.set(oldL, { op: 0 }); s.set(newL, { op: 1 });
    s.tap(0, okBtn, true);
    s.tap(300, closeR, true);
    spots.forEach((p) => {
      s.anim(p.flame, [{ scale: '1 1' }, { scale: '.97 1.05' }, { scale: '1.02 .97' }, { scale: '.98 1.03' }, { scale: '1 1' }], { d: 1300, it: 0, easing: 'ease-in-out' });
      s.anim(p.flame, [{ rotate: '0deg' }, { rotate: '2deg' }, { rotate: '-1.5deg' }, { rotate: '0deg' }], { d: 2300, it: 0, easing: 'ease-in-out' });
    });
  }, { fin: true });
  s.data.start = 'in';

  // 3. Play it.
  const canvas = document.createElement('canvas');
  canvas.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;pointer-events:none';
  el.append(canvas);
  const fx = sparks(canvas, c.colors);
  let ended = false, skipped = false;
  const burns: number[] = [];
  const me = c.actors;
  const mid = (p: (typeof spots)[number]) => p.foot - p.b.height * 0.5;
  const on = (e: MomentEvent) => {
    if (e.n === 'ok') { if (!ended) c.onClose(); return; }
    if (e.n === 'skip') {
      if (skipped) return;
      skipped = true;
      for (const a of me) { a.face('star', 0); a.cheer(1200); }
      return;
    }
    if (skipped || ended) return;
    switch (e.n) {
      case 'crouch': sfx.gather(B.leap - B.crouch); for (const a of me) a.face('calm', 0); break;
      case 'leap': sfx.leap(); for (const a of me) a.hop(1); spots.forEach((p) => fx.burst(p.cx, p.foot, 10, 0.6)); break;
      case 'ignite': {
        sfx.ignite(lvl);
        for (const a of me) { a.face('star', 0); a.cheer(1800); }
        spots.forEach((p) => fx.burst(p.cx, mid(p), 22 + lvl * 4, 0.9 + lvl * 0.05));
        const burn = () => { if (ended) return; sfx.burn(2400, lvl); burns.push(window.setTimeout(burn, 2300)); };
        burns.push(window.setTimeout(burn, 500));
        break;
      }
      case 'land': sfx.slam(); spots.forEach((p) => fx.burst(p.cx, p.foot, 16 + lvl * 2, 0.75)); break;
      case 'slam2': fx.burst(numR.left + numR.width / 2, numR.top + numR.height * 0.4, 14, 0.6); sfx.pop(4, true); break;
      case 'flip2': fx.burst(numR.left + numR.width / 2, numR.top + numR.height * 0.4, 12 + lvl * 2, 0.7); sfx.ignite(Math.max(1, lvl - 1)); break;
    }
  };
  await ready(pics, 2500);
  let played: Played;
  try { played = await play(s, on); } catch { fx.stop(); canvas.remove(); return null; }
  me.forEach((a, i) => a.show(0, i * 70, 260));
  return {
    close() {
      if (ended) return Promise.resolve();
      ended = true;
      burns.forEach(clearTimeout);
      fx.stop();
      for (const a of me) a.hide(0, 220);
      return played.end(280).then(() => canvas.remove());
    },
  };
}
