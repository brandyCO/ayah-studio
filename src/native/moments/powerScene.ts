// The power-up (and a level up) as the phone's own scene, built from its data (docs/native.md: a moment is a scene
// built from its data, never read from a hidden web moment). The characters are the stage's (their bold hop and
// cheer, placed here); the scene draws the rest: a warm glow that builds, the big flame each one stands in (drawFire
// in the theme's colours, drawn once, then flickered, swayed and burst by the phone), shock rings and a flash, the
// screen's jolts, the number slamming in and flipping over to today's, the label, the level, the line, Continue.
// The layout is streakFire.css written out as numbers. The page plays only the sounds, the sparks (Stage) and the
// characters' feelings.
import { sfx } from '../../ui/sfx';
import { holdPage, momentLight } from '../../ui/juice';
import { rewardPalette, rgba } from '../../ui/theme';
import { drawFire, themeFire } from '../../ui/flatFire';
import { dir } from '../../i18n';
import { Scene, argb, drawCanvas, play, ready, svgCanvas, want, type MomentEvent, type Played } from '../moment';
import * as stage from '../stage';
import { stageActor } from '../stageActor';
import { FONT, mixHex, round, text, type Txt } from './draw';

export interface PowerMoment {
  days: number;
  /** The aura level 1–5. */
  lvl: number;
  /** A friend beside (their character code, null when private: no character then). */
  friend?: { code: string | null; lamp?: number };
  words: { kick: string; label: string; level: string | null; sub: string; ok: string };
  B: { crouch: number; leap: number; ignite: number; fall: number; land: number; slam: number; flip: number; done: number };
}

const LAMP: Record<number, [string, string, string]> = { 1: ['#f0b27f', '#8a4a1f', '#ffb37a'], 2: ['#eef2f6', '#6b7785', '#dfe8f2'], 3: ['#ffe08a', '#a8761a', '#ffd36b'], 4: ['#e6f7ff', '#3a8fc2', '#9fe2ff'] };
const lampSvg = (n: number) => {
  const [b, e, g] = LAMP[n] ?? LAMP[1];
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 16 16"><circle cx="8" cy="9" r="7" fill="${g}" opacity="${n === 4 ? 0.5 : 0.28}"/><path d="M5.2 4.6h5.6l.8 1.4H4.4z" fill="${e}"/>`
    + `<path d="M4.4 6h7.2q1.4 3-1 6.2H5.4Q3 9 4.4 6z" fill="${b}" stroke="${e}" stroke-width=".7"/><path d="M8 7.2c1 1.1 1.2 1.9 1.2 2.5a1.2 1.2 0 0 1-2.4 0c0-.6.2-1.4 1.2-2.5z" fill="#ff9a2e"/><path d="M6.8 3.4h2.4l-.4 1.2H7.2z" fill="${e}"/></svg>`;
};

/** Plays it; false when the phone could not (nothing is shown then). Resolves when closed. */
export async function playPowerMoment(m: PowerMoment): Promise<boolean> {
  try { return await run(m); } catch (e) { console.warn('[w] power moment', e); return false; }
}

async function run(c: PowerMoment): Promise<boolean> {
  const SC = Math.min(3, window.devicePixelRatio || 1);
  const { B, lvl, days } = c;
  const W = innerWidth, H = innerHeight, rtl = dir() === 'rtl';
  const P = rewardPalette();
  const dark = matchMedia('(prefers-color-scheme: dark)').matches;
  const bgCol = dark ? `hsl(${P.hue} 35% 4%)` : '#ffffff';
  const softCol = dark ? '#aab3b0' : '#777777';
  const accent = mixHex(P.n1, P.deep2, 0.45);
  const FIRE = themeFire();
  const pics: number[] = [];
  const pic = (key: string, make: () => HTMLCanvasElement | Promise<HTMLCanvasElement | null> | null) => { const i = want(key, make); pics.push(i); return i; };
  const tpic = (t: Txt) => pic(t.key, () => t.draw(SC));

  // ---- layout (streakFire.css: a column from max(5vh); the kicker, the stage min(50vh, 440px), the count, the
  // level, the line, Continue)
  let y = Math.max(H * 0.05, 24);
  const lampW = c.friend?.lamp ? 22 : 0;
  const kickT = text(c.words.kick.toUpperCase(), `900 12px ${FONT}`, accent, W - 32 - lampW - 4, 0.18, rtl);
  const kickY = y; y += kickT.h + 4;
  const sw = Math.min(W - 32, 520), sh = Math.min(H * 0.5, 440);
  const stageX = (W - sw) / 2, stageY = y; y += sh;
  const figH = sh * 0.54, figW = figH * 200 / 262, foot = stageY + sh * 0.92;
  const duo = !!c.friend;
  const spotsX = duo ? [stageX + sw * 0.3, stageX + sw * 0.7] : [W / 2];
  const fs = Math.max(92, Math.min(156, W * 0.3));
  const oldT = text(String(Math.max(0, days - 1)), `900 ${fs}px ${FONT}`, accent, W, -0.02, false);
  const newT = text(String(days), `900 ${fs}px ${FONT}`, accent, W, -0.02, false);
  const numH = fs * 0.95, numY = y; y += numH;
  const labelT = text(c.words.label.toLowerCase(), `900 22px ${FONT}`, softCol, W - 32, 0.04, rtl);
  const labelY = y; y += labelT.h;
  const levelT = c.words.level ? text(c.words.level, `900 15px ${FONT}`, accent, W - 32, 0, rtl) : null;
  const levelY = y + 4 + 8; if (levelT) y = levelY + levelT.h;
  const subT = text(c.words.sub, `400 13px ${FONT}`, softCol, Math.min(320, W - 32), 0, rtl);
  const subY = y + 4; y = subY + subT.h;
  const okT = text(c.words.ok.toUpperCase(), `900 15px ${FONT}`, '#ffffff', W - 80, 0.06, rtl);
  const okW = Math.max(180, okT.w + 44), okH = okT.h + 24;
  const okR = { x: (W - okW) / 2, y: Math.min(y + 4 + 14, H - 24 - okH), w: okW, h: okH };
  const numCx = W / 2, numCy = numY + numH / 2;

  // ---- the scene: the background, a holder that jolts (everything but the flash)
  const s = new Scene(W, H);
  s.layer({ k: 1, c: argb(bgCol), x: 0, y: 0, w: W, h: H });
  const shake = s.layer({ k: 1, c: '#00000000', x: 0, y: 0, w: W, h: H });
  const heat = s.layer({ k: 3, st: [[0, argb('#ffaa28', 0.28)], [0.72, argb('#ffaa28', 0)]], cx: 0.5, cy: 0.4, rx: 0.5, ry: 0.36, x: 0, y: 0, w: W, h: H, p: shake, op: 0.09 });
  // The flame each character stands in: the streak flame's resting shape, about 1.45 × the character's height.
  const k = (figH * 1.45) / 170;
  const fw = 66 * k * 3.2, fhh = 170 * k * 1.25;
  const flameP = pic(`pw-fire|${Object.values(FIRE).join('')}|${Math.round(fw)}|${SC}`, () => drawCanvas(fw, fhh, SC, (g) => {
    drawFire(g, fw / 2, fhh - 4, { w: 66 * k, h: 170 * k, lean: 9 * k, bump: 52 * k, sq: 1 }, FIRE, 0);
  }));
  const ringW = figW * 0.6;
  const ringP = pic(`pw-ring|${P.n3}|${Math.round(ringW)}|${SC}`, () => drawCanvas(ringW, ringW, SC, (g) => {
    g.strokeStyle = P.n3; g.lineWidth = 6;
    g.beginPath(); g.arc(ringW / 2, ringW / 2, ringW / 2 - 3, 0, Math.PI * 2); g.stroke();
  }));
  const spots = spotsX.map((cx) => {
    const shadow = s.layer({ k: 3, st: [[0, argb('#5a2800', 0.3)], [1, argb('#5a2800', 0)]], cx: 0.5, cy: 0.5, rx: 0.5, ry: 0.5, x: cx - figW * 0.38, y: foot - figH * 0.06, w: figW * 0.76, h: figH * 0.09, p: shake });
    const flame = s.layer({ i: flameP, x: cx - fw / 2, y: foot + figH * 0.04 - fhh, w: fw, h: fhh, ox: 0.5, oy: 1, p: shake, op: 0 });
    const rings = [0, 1].map(() => s.layer({ i: ringP, x: cx - ringW / 2, y: foot + figH * 0.02 - ringW / 2, w: ringW, h: ringW, p: shake, op: 0 }));
    return { cx, shadow, flame, rings };
  });
  // The words.
  const kickX = (W - kickT.w - (lampW ? lampW + 4 : 0)) / 2;
  s.layer({ i: tpic(kickT), x: rtl ? kickX + (lampW ? lampW + 4 : 0) : kickX, y: kickY, w: kickT.w, h: kickT.h, p: shake });
  if (lampW && c.friend?.lamp) {
    s.layer({ i: pic(`pw-lamp|${c.friend.lamp}|${SC}`, () => svgCanvas(lampSvg(c.friend!.lamp!), 22, 22, SC)),
      x: rtl ? kickX : kickX + kickT.w + 4, y: kickY + (kickT.h - 22) / 2, w: 22, h: 22, p: shake });
  }
  const oldL = s.layer({ i: tpic(oldT), x: numCx - oldT.w / 2, y: numCy - oldT.h / 2, w: oldT.w, h: oldT.h, p: shake, op: 0 });
  const newL = s.layer({ i: tpic(newT), x: numCx - newT.w / 2, y: numCy - newT.h / 2, w: newT.w, h: newT.h, p: shake, op: 0 });
  const labelL = s.layer({ i: tpic(labelT), x: (W - labelT.w) / 2, y: labelY, w: labelT.w, h: labelT.h, p: shake, op: 0 });
  const levelL = levelT ? s.layer({ i: tpic(levelT), x: (W - levelT.w) / 2, y: levelY, w: levelT.w, h: levelT.h, p: shake, op: 0 }) : -1;
  const subL = s.layer({ i: tpic(subT), x: (W - subT.w) / 2, y: subY, w: subT.w, h: subT.h, p: shake, op: 0 });
  // Continue (cel.css .cel-ok: the theme's deep gradient, its glow).
  const okL = s.layer({ i: pic(`pw-ok|${Math.round(okW)}|${P.deep}|${SC}`, () => drawCanvas(okW + 40, okH + 40, SC, (gx) => {
    gx.shadowColor = rgba(P.n3, 0.6); gx.shadowBlur = 22 * SC; gx.shadowOffsetY = 8 * SC;
    round(gx, 20, 20, okW, okH, okH / 2);
    const gr = gx.createLinearGradient(20, 0, 20 + okW, okH);
    gr.addColorStop(0, P.deep); gr.addColorStop(1, P.deep2); gx.fillStyle = gr; gx.fill();
  })), x: okR.x - 20, y: okR.y - 20, w: okW + 40, h: okH + 40, p: shake, op: 0 });
  s.layer({ i: tpic(okT), x: 20 + (okW - okT.w) / 2, y: 20 + (okH - okT.h) / 2, w: okT.w, h: okT.h, p: okL });
  const flash = s.layer({ k: 1, c: '#ffffffff', x: 0, y: 0, w: W, h: H, op: 0 });

  const okBtn = s.region([okR.x - 4, okR.y - 4, okW + 8, okH + 8], [], 'ok', false, true);
  const skipR = s.region(null, ['skip'], 'skip', false);
  const closeR = s.region(null, [], 'ok', false, true);
  let seed = 7;
  const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
  const jolt = (px: number, ms: number) => {
    const kf: Keyframe[] = [];
    for (let i = 0; i <= 8; i++) { const f = 1 - i / 8; kf.push({ translate: i === 8 ? '0px 0px' : `${((rnd() - 0.5) * 2 * px * f).toFixed(1)}px ${((rnd() - 0.5) * 2 * px * f).toFixed(1)}px` }); }
    s.anim(shake, kf, { d: ms, easing: 'linear' });
  };
  const rise = (l: number, dl: number, dy = 10, d = 400) => { if (l >= 0) s.anim(l, [{ opacity: 0, transform: `translateY(${dy}px)` }, { opacity: 1, transform: 'none' }], { d, dl, easing: 'cubic-bezier(.2, 1.4, .4, 1)', fill: 'backwards' }); };
  const burnOn = (fl: number) => {
    s.anim(fl, [{ scale: '1 1' }, { scale: '.97 1.05' }, { scale: '1.02 .97' }, { scale: '.98 1.03' }, { scale: '1 1' }], { d: 1300, it: 0, easing: 'ease-in-out' });
    s.anim(fl, [{ rotate: '0deg' }, { rotate: '2deg' }, { rotate: '-1.5deg' }, { rotate: '0deg' }], { d: 2300, it: 0, easing: 'ease-in-out' });
  };
  const peak = 0.85 + lvl * 0.06;

  s.cue('in', () => {
    s.tap(250, skipR, true);
    for (const [n, at] of [['crouch', B.crouch], ['leap', B.leap], ['ignite', B.ignite], ['land', B.land], ['slam', B.slam], ['slam2', B.slam + 200], ['flip', B.flip], ['flip2', B.flip + 160]] as const) s.ev(at, n);
    // The glow builds while it gathers, flares as the fire catches, then breathes.
    s.anim(heat, [{ opacity: 0.09 }, { opacity: 0.4 }], { d: B.leap - B.crouch, dl: B.crouch, easing: 'ease-in' });
    s.at(B.ignite, () => s.anim(heat, [{ opacity: 0.45 }, { opacity: 1, offset: 0.15 }, { opacity: peak * 0.7 }], { d: B.done - B.ignite, easing: 'ease-out' }));
    s.at(B.done, () => s.anim(heat, [{ opacity: peak * 0.7 }, { opacity: peak * 0.6 }, { opacity: peak * 0.7 }], { d: 1700, it: 0, easing: 'ease-in-out' }));
    spots.forEach((p, i) => {
      const d = i * 70;
      // A flicker at the feet while it gathers, then the flame bursts up round it, and burns on.
      s.at(B.crouch + d, () => s.anim(p.flame, [{ opacity: 0, scale: '.18 .1' }, { opacity: 0.85, scale: '.4 .3' }], { d: B.leap - B.crouch, easing: 'ease-in', fill: 'forwards' }));
      s.at(B.leap + d, () => s.anim(p.flame, [{ opacity: 0.85, scale: '.4 .3' }, { opacity: 1, scale: '.55 .7', offset: 0.6 }, { opacity: 0.9, scale: '.5 .55' }], { d: B.ignite - B.leap, easing: 'ease-out', fill: 'forwards' }));
      s.at(B.ignite + d, () => s.anim(p.flame, [{ opacity: 1, scale: '.5 .55' }, { opacity: 1, scale: '1.15 1.3', offset: 0.3 }, { opacity: 1, scale: '.94 .92', offset: 0.65 }, { opacity: 1, scale: '1 1' }], { d: 700, easing: 'cubic-bezier(.2, .9, .3, 1)', fill: 'forwards' }));
      s.at(B.land + d, () => s.anim(p.flame, [{ scale: '1 1' }, { scale: '1.12 .86', offset: 0.25 }, { scale: '.96 1.08', offset: 0.6 }, { scale: '1 1' }], { d: 520, easing: 'ease-out' }));
      s.at(B.done + d, () => burnOn(p.flame));
      s.anim(p.shadow, [{ scale: '1' }, { scale: '.45' }, { scale: '.45', offset: 0.7 }, { scale: '1' }], { d: B.land - B.leap, dl: B.leap + d, easing: 'ease-in-out' });
      // Shock rings at the feet on landing.
      s.at(B.land + d, () => p.rings.forEach((rl, j) => s.anim(rl, [{ opacity: 0.95, scale: '.15 .05' }, { opacity: 0, scale: `${3.2 + j * 0.8} ${(3.2 + j * 0.8) * 0.3}` }], { d: 620 + j * 160, dl: j * 70, easing: 'cubic-bezier(.1, .7, .3, 1)' })));
    });
    s.at(B.ignite, () => { s.anim(flash, [{ opacity: 0.45 }, { opacity: 0 }], { d: 300, easing: 'ease-out' }); jolt(10 + lvl * 3, 560); });
    s.at(B.land, () => jolt(8 + lvl * 2, 380));
    s.at(B.slam + 200, () => jolt(6 + lvl, 260));
    s.at(B.flip + 160, () => jolt(8, 300));
    // The number slams in, then flips over to today's.
    s.at(B.slam, () => {
      s.anim(oldL, [{ opacity: 0, scale: '3.2' }, { opacity: 1, scale: '.86', offset: 0.55 }, { opacity: 1, scale: '1.07', offset: 0.78 }, { opacity: 1, scale: '1' }], { d: 380, easing: 'cubic-bezier(.3, 0, .4, 1)', fill: 'forwards' });
      rise(labelL, 0, 8, 300);
    });
    s.at(B.flip, () => {
      s.anim(oldL, [{ opacity: 1, scale: '1', translate: '0px 0px' }, { opacity: 0, scale: '.7', translate: `0px ${0.6 * numH}px` }], { d: 260, easing: 'ease-in', fill: 'forwards' });
      s.anim(newL, [{ opacity: 0, scale: '1.9', translate: `0px ${-0.4 * numH}px` }, { opacity: 1, scale: '.9', translate: '0px 0px', offset: 0.6 }, { opacity: 1, scale: '1.06', offset: 0.82 }, { opacity: 1, scale: '1', translate: '0px 0px' }], { d: 420, easing: 'cubic-bezier(.3, 0, .4, 1)', fill: 'forwards' });
    });
    rise(levelL, B.done);
    rise(subL, B.done + 100);
    rise(okL, B.done + 150, 14, 450);
    s.tap(B.done, okBtn, true);
    s.tap(B.done, skipR, false);
    s.tap(B.done, closeR, true);
  });
  // A tap while it plays: the end picture, the flames burning.
  s.cue('skip', () => {
    s.tap(0, skipR, false);
    s.set(oldL, { op: 0 }); s.set(newL, { op: 1 }); s.set(labelL, { op: 1 }); s.set(subL, { op: 1 }); s.set(okL, { op: 1 });
    if (levelL >= 0) s.set(levelL, { op: 1 });
    s.set(heat, { op: peak * 0.7 });
    spots.forEach((p) => { s.set(p.flame, { op: 1 }); burnOn(p.flame); });
    s.tap(0, okBtn, true);
    s.tap(300, closeR, true);
  }, { fin: true });
  s.data.start = 'in';
  s.own.push(...pics);

  // ---- played: the characters (the stage's), sparks and sounds answer the beats
  const sid = stage.stageOn() ? stage.stageId() : 0;
  const spark = (x: number, yy: number, n: number, power: number) => { if (sid) stage.call('sparksDo', { id: sid, a: 'burst', x, y: yy, n, power }); };
  if (sid) stage.call('sparks', { id: sid, rect: { x: 0, y: 0, w: W, h: H }, dpr: stage.dpr(), lite: momentLight(), colors: [P.n1, P.n2, P.n3, P.core].map((x) => stage.argb(x)) });
  const me = [stageActor('sf-actor', undefined, figW), ...(duo && c.friend?.code ? [stageActor('sf-actor', c.friend.code, figW)] : [])].filter((a) => !!a);
  me.forEach((a, i) => a.place({ x: spotsX[i] - figW / 2 + scrollX, y: foot - figH + scrollY, w: figW, h: figH }));
  const mid = foot - figH * 0.5;
  const burns: number[] = [];
  let played: Played | null = null, closed = false, skipped = false;
  let done!: () => void;
  const finished = new Promise<void>((r) => { done = r; });
  const close = () => {
    if (closed) return;
    closed = true;
    burns.forEach(clearTimeout);
    window.removeEventListener('hashchange', close);
    document.removeEventListener('keydown', onKey);
    if (sid) stage.call('sparksDo', { id: sid, a: 'off', ms: 200 });
    for (const a of me) a.hide(0, 220);
    holdPage(false);
    void (played?.end(280) ?? Promise.resolve()).then(() => done());
  };
  const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape' || e.key === 'Enter') close(); };
  const on = (e: MomentEvent) => {
    if (e.n === 'ok') { close(); return; }
    if (e.n === 'skip') {
      if (skipped) return;
      skipped = true;
      for (const a of me) { a.face('star', 0); a.cheer(1200); }
      return;
    }
    if (skipped || closed) return;
    switch (e.n) {
      case 'crouch': sfx.gather(B.leap - B.crouch); for (const a of me) a.face('calm', 0); break;
      case 'leap': sfx.leap(); for (const a of me) a.hop(1); spotsX.forEach((x) => spark(x, foot, 10, 0.6)); break;
      case 'ignite': {
        sfx.ignite(lvl);
        for (const a of me) { a.face('star', 0); a.cheer(1800); }
        spotsX.forEach((x) => spark(x, mid, 22 + lvl * 4, 0.9 + lvl * 0.05));
        const burn = () => { if (closed) return; sfx.burn(2400, lvl); burns.push(window.setTimeout(burn, 2300)); };
        burns.push(window.setTimeout(burn, 500));
        break;
      }
      case 'land': sfx.slam(); spotsX.forEach((x) => spark(x, foot, 16 + lvl * 2, 0.75)); break;
      case 'slam2': spark(numCx, numY + numH * 0.4, 14, 0.6); sfx.pop(4, true); break;
      case 'flip2': spark(numCx, numY + numH * 0.4, 12 + lvl * 2, 0.7); sfx.ignite(Math.max(1, lvl - 1)); break;
    }
  };
  await ready(pics, 2500);
  try { played = await play(s, on); } catch {
    if (sid) stage.call('sparksDo', { id: sid, a: 'off', ms: 0 });
    for (const a of me) a.hide(0, 0);
    return false;
  }
  me.forEach((a, i) => a.show(0, i * 70, 260));
  window.addEventListener('hashchange', close);
  document.addEventListener('keydown', onKey);
  holdPage(true);
  await finished;
  return true;
}
