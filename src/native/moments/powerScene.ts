// The power-up (and a level up) as the phone's own scene, built from its data (docs/native.md: a moment is a scene
// built from its data, never read from a hidden web moment). The characters are the stage's (their bold hop and
// cheer, placed here); the scene draws the rest: a warm glow that builds, the big flame each one stands in (drawFire
// in the theme's colours, drawn once, then flickered, swayed and burst by the phone), shock rings and a bloom of light, the
// screen's jolts, the number slamming in and flipping over to today's, the label, the level, the line, Continue.
// The layout is streakFire.css written out as numbers. The page plays only the sparks (Stage) and the characters'
// feelings. No sounds: haptics only, on the beats (the number landing and flipping, the light gathering, the fire
// catching, the landing).
import { holdPage, momentLight } from '../../ui/juice';
import type { POWER_B } from '../../ui/stageMoves';
import { rewardPalette, rgba, themeById, themeId } from '../../ui/theme';
import { drawFire, themeFire } from '../../ui/flatFire';
import { APEX, heat as heatAt, pose } from '../../ui/powerUp';
import { dir } from '../../i18n';
import '../../i18n/late'; // the English strings outside the first page
import { Scene, argb, drawCanvas, play, ready, svgCanvas, want, type MomentEvent, type Played } from '../moment';
import * as stage from '../stage';
import { stageActor, warmTurns } from '../stageActor';
import { pngBase64 } from '../pngEncode';
import { FONT, cText, cssBox, cssCol, cssText, measure, mixHex, round, tCol, text, type Txt } from './draw';

export interface PowerMoment {
  days: number;
  /** The aura level 1–5. */
  lvl: number;
  /** A friend beside (their character code, null when private: no character then). */
  friend?: { code: string | null; lamp?: number };
  words: { kick: string; label: string; level: string | null; sub: string; ok: string };
  B: typeof POWER_B;
}

const LAMP: Record<number, [string, string, string]> = { 1: ['#f0b27f', '#8a4a1f', '#ffb37a'], 2: ['#eef2f6', '#6b7785', '#dfe8f2'], 3: ['#ffe08a', '#a8761a', '#ffd36b'], 4: ['#e6f7ff', '#3a8fc2', '#9fe2ff'] };
const lampSvg = (n: number) => {
  const [b, e, g] = LAMP[n] ?? LAMP[1];
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 16 16"><circle cx="8" cy="9" r="7" fill="${g}" opacity="${n === 4 ? 0.5 : 0.28}"/><path d="M5.2 4.6h5.6l.8 1.4H4.4z" fill="${e}"/>`
    + `<path d="M4.4 6h7.2q1.4 3-1 6.2H5.4Q3 9 4.4 6z" fill="${b}" stroke="${e}" stroke-width=".7"/><path d="M8 7.2c1 1.1 1.2 1.9 1.2 2.5a1.2 1.2 0 0 1-2.4 0c0-.6.2-1.4 1.2-2.5z" fill="#ff9a2e"/><path d="M6.8 3.4h2.4l-.4 1.2H7.2z" fill="${e}"/></svg>`;
};

/** Plays it; false when the phone could not (nothing is shown then). Resolves when closed. */
/** Draws the fire day's turned pictures ahead, into the device's keep (the day before it plays, in quiet moments), at
 *  the size its stage will most likely have on this screen: run()'s layout with one line of each text. */
export function warmPowerMoment(lvl: number): Promise<void> {
  const W = innerWidth, H = innerHeight, IN = [`cel go sf sf-l${lvl}`];
  const z = (c: string, d: number, more: string[] = []) => cssText(c, [...IN, ...more]).z || d;
  const fs = z('sf-num', Math.max(92, Math.min(156, W * 0.3)));
  const y = Math.max(H * 0.05, 24) + z('sf-kick', 14) * 1.3 + 4;
  const below = Math.ceil(fs * 1.12 + Math.round(fs * 0.07) + Math.ceil(fs * 0.08)) + Math.max(22, z('sf-label', 24) * 1.08) * 1.25
    + 12 + z('sf-level', 18) * 1.3 + 4 + z('sf-sub', 15) * 1.35 + 18 + 54 + 24;
  const sh = Math.max(150, Math.min(H * 0.5, 440, H - y - below));
  return warmTurns('power', lvl, (sh * 0.54 * 200) / 262, 'sf-actor');
}

export async function playPowerMoment(m: PowerMoment): Promise<boolean> {
  try { return await run(m); } catch (e) { console.warn('[w] power moment', e); return false; }
}

async function run(c: PowerMoment): Promise<boolean> {
  const SC = Math.min(3, window.devicePixelRatio || 1);
  const { B, lvl, days } = c;
  const W = innerWidth, H = innerHeight, rtl = dir() === 'rtl';
  const P = rewardPalette();
  const dark = matchMedia('(prefers-color-scheme: dark)').matches;
  // streakFire.css itself (tokens.ts): the page, the kicker, the count, the label, the level, the line and Continue
  const IN = [`cel go sf sf-l${lvl}`];
  const bgCol = cssCol(cssBox('cel go sf').bg, dark ? `hsl(${P.hue} 35% 4%)` : '#ffffff');
  const tKi = cssText('sf-kick', IN), tNum = cssText('sf-num', IN), tN = cssText('sf-n', [...IN, 'sf-num']), tLa = cssText('sf-label', IN);
  const tLv = cssText('sf-level', IN), tSu = cssText('sf-sub', IN);
  const accent = tCol(tN, mixHex(P.n1, P.deep2, 0.45));
  const FIRE = themeFire();
  const pics: number[] = [];
  const pic = (key: string, make: () => HTMLCanvasElement | Promise<HTMLCanvasElement | null> | null) => { const i = want(key, make); pics.push(i); return i; };
  const tpic = (t: Txt) => pic(t.key, () => t.draw(SC));

  // ---- layout (streakFire.css: a column from max(5vh); the kicker, the stage min(50vh, 440px), the count, the
  // level, the line, Continue)
  let y = Math.max(H * 0.05, 24);
  const lampW = c.friend?.lamp ? 22 : 0;
  const kickT = cText(c.words.kick.toUpperCase(), tKi, dark ? mixHex(P.n3, '#ffffff', 0.2) : P.deep2, W - 32 - lampW - 4, rtl);
  const kickY = y; y += kickT.h + 4;
  const sw = Math.min(W - 32, 520);
  const stageX = (W - sw) / 2;
  const duo = !!c.friend;
  const spotsX = duo ? [stageX + sw * 0.3, stageX + sw * 0.7] : [W / 2];
  const fs = tNum.z || Math.max(92, Math.min(156, W * 0.3));
  // The count, Duolingo-bold: the fire's own gradient (gold into the flame's colour), a deep 3D edge under it and a
  // thin outline of the same, drawn from the palette (no CSS needed on the phone).
  const numFont = `900 ${fs}px ${FONT}`, edgeC = mixHex(P.deep2, '#000000', 0.35);
  const bigNum = (n: string): Txt => {
    measure.font = numFont;
    const tw = measure.measureText(n).width, ed = Math.round(fs * 0.07), pad = Math.ceil(fs * 0.08);
    const w = Math.ceil(tw + pad * 2), h = Math.ceil(fs * 1.12 + ed + pad);
    return { key: `pw-num|${n}|${fs}|${P.n3}${P.n2}${edgeC}`, w, h, draw: (sc) => drawCanvas(w, h, sc, (g) => {
      g.font = numFont; g.textAlign = 'center'; g.textBaseline = 'alphabetic'; g.lineJoin = 'round';
      const bx = w / 2, by = pad + fs * 0.92;
      g.fillStyle = edgeC; g.strokeStyle = edgeC; g.lineWidth = fs * 0.09;
      g.strokeText(n, bx, by + ed); g.fillText(n, bx, by + ed);
      g.strokeText(n, bx, by);
      const gr = g.createLinearGradient(0, by - fs * 0.75, 0, by);
      gr.addColorStop(0, mixHex(P.n3, '#ffffff', 0.35)); gr.addColorStop(0.55, P.n3); gr.addColorStop(1, P.n2);
      g.fillStyle = gr; g.fillText(n, bx, by);
      // a soft shine across the top
      g.save(); g.globalCompositeOperation = 'source-atop';
      const sh2 = g.createLinearGradient(0, by - fs * 0.78, 0, by - fs * 0.45);
      sh2.addColorStop(0, 'rgba(255,255,255,.55)'); sh2.addColorStop(1, 'rgba(255,255,255,0)');
      g.fillStyle = sh2; g.fillRect(0, 0, w, by - fs * 0.45); g.restore();
    }) };
  };
  const oldT = bigNum(String(Math.max(0, days - 1)));
  const newT = bigNum(String(days));
  const numH = newT.h;
  const ink = dark ? '#ffffff' : '#3c3c3c';
  const labelT = text(c.words.label.toLowerCase(), `900 ${Math.round(Math.max(22, (tLa.z || 24) * 1.08))}px ${FONT}`, ink, W - 32, 0, rtl);
  const levelT = c.words.level ? text(c.words.level, `800 ${Math.round(tLv.z || 18)}px ${FONT}`, dark ? mixHex(P.n3, '#ffffff', 0.2) : P.deep2, W - 32, 0, rtl) : null;
  const subT = text(c.words.sub, `700 ${Math.round(tSu.z || 15)}px ${FONT}`, dark ? 'rgba(255,255,255,.72)' : '#6b6b6b', Math.min(320, W - 32), 0, rtl);
  // The stage gives up height so the count, the label, the level, the line and Continue always fit under it (a short
  // phone, a two-line kicker or line): Continue never lands on the line.
  const below = numH + labelT.h + (levelT ? 12 + levelT.h : 0) + 4 + subT.h + 18 + 54 + 24;
  const sh = Math.max(150, Math.min(H * 0.5, 440, H - y - below));
  const stageY = y; y += sh;
  const figH = sh * 0.54, figW = figH * 200 / 262, foot = stageY + sh * 0.92;
  const numY = y; y += numH;
  const labelY = y; y += labelT.h;
  const levelY = y + 4 + 8; if (levelT) y = levelY + levelT.h;
  const subY = y + 4; y = subY + subT.h;
  // Continue: a chunky Duolingo button drawn from the palette (the theme's fill, a darker edge it sits on, a top
  // shine), so it never depends on a stylesheet the phone may not have.
  const okT = text(c.words.ok.toUpperCase(), `900 17px ${FONT}`, '#ffffff', W - 80, 0.06, rtl);
  const okW = Math.min(W - 36, 420), okH = 54, okEdge = 5;
  const okFill = themeById(themeId()).fill;
  const ok = { key: `pw-ok|${okW}|${okFill.join('')}|${P.deep2}`, draw: (sc: number) => drawCanvas(okW + 40, okH + 40, sc, (g) => {
    const x = 20, y0 = 20, r = 16;
    g.save(); g.shadowColor = rgba(okFill[okFill.length - 1], 0.45); g.shadowBlur = 18; g.shadowOffsetY = 6;
    g.fillStyle = mixHex(P.deep2, '#000000', 0.3); round(g, x, y0 + okEdge, okW, okH - okEdge, r); g.fill(); g.restore();
    const gr = g.createLinearGradient(x, 0, x + okW, 0);
    okFill.forEach((cc, i) => gr.addColorStop(okFill.length > 1 ? i / (okFill.length - 1) : 0, cc));
    g.fillStyle = gr; round(g, x, y0, okW, okH - okEdge, r); g.fill();
    const sh3 = g.createLinearGradient(0, y0, 0, y0 + (okH - okEdge) * 0.5);
    sh3.addColorStop(0, 'rgba(255,255,255,.28)'); sh3.addColorStop(1, 'rgba(255,255,255,0)');
    g.fillStyle = sh3; round(g, x + 6, y0 + 4, okW - 12, (okH - okEdge) * 0.45, r - 6); g.fill();
  }) };
  const okR = { x: (W - okW) / 2, y: Math.min(y + 4 + 14, H - 24 - okH), w: okW, h: okH };
  const numCx = W / 2, numCy = numY + numH / 2;

  // ---- the scene: the background, a holder that jolts (everything but the flash)
  const s = new Scene(W, H);
  s.layer({ k: 1, c: argb(bgCol), x: 0, y: 0, w: W, h: H });
  const shake = s.layer({ k: 1, c: '#00000000', x: 0, y: 0, w: W, h: H });
  const heat = s.layer({ k: 3, st: [[0, argb('#ffaa28', 0.28)], [0.72, argb('#ffaa28', 0)]], cx: 0.5, cy: 0.4, rx: 0.5, ry: 0.36, x: 0, y: 0, w: W, h: H, p: shake, op: 0.09 });
  // The flame each character stands in, as flatFire.ts's staticFlame draws it: R = 0.6 × the figure's width, as
  // tall as 1.18 × its height, its base just under the feet; drops pinch off the tip (ff-drops in streakFire.css).
  const R = figW * 0.6, FS = { w: R, h: figH * 1.18, lean: figW * 0.06, bump: figH * 0.42, sq: 1 };
  const fw = figW * 1.6, fhh = FS.h + 30 + R * 0.5, baseDy = figW * 0.06, fax = figW * 0.8, fay = FS.h + 30;
  const flameP = pic(`pw-fire|${Object.values(FIRE).join('')}|${Math.round(fw)}|${Math.round(fhh)}|${SC}`, () => drawCanvas(fw, fhh, SC, (g) => {
    g.lineJoin = 'round';
    drawFire(g, fax, fay, FS, FIRE, 0);
  }));
  // Embers: a white-hot core in the flame's own colours with a soft glow (never a flat dot).
  const dropP = pic(`pw-ember|${FIRE.top}${FIRE.rim}|${SC}`, () => drawCanvas(24, 24, SC, (g) => {
    const gr = g.createRadialGradient(12, 12, 0, 12, 12, 12);
    gr.addColorStop(0, '#ffffff'); gr.addColorStop(0.28, mixHex(FIRE.rim, '#ffffff', 0.4)); gr.addColorStop(0.55, rgba(FIRE.top, 0.55)); gr.addColorStop(1, rgba(FIRE.top, 0));
    g.fillStyle = gr; g.fillRect(0, 0, 24, 24);
  }));
  const ringW = figW * 0.6;
  const ringP = pic(`pw-ring|${P.n3}|${Math.round(ringW)}|${SC}`, () => drawCanvas(ringW, ringW, SC, (g) => {
    g.strokeStyle = P.n3; g.lineWidth = 6;
    g.beginPath(); g.arc(ringW / 2, ringW / 2, ringW / 2 - 3, 0, Math.PI * 2); g.stroke();
  }));
  const spots = spotsX.map((cx) => {
    const shadow = s.layer({ k: 3, st: [[0, argb('#5a2800', 0.3)], [1, argb('#5a2800', 0)]], cx: 0.5, cy: 0.5, rx: 0.5, ry: 0.5, x: cx - figW * 0.38, y: foot - figH * 0.06, w: figW * 0.76, h: figH * 0.09, p: shake });
    const baseY = foot + baseDy;
    const glow = s.layer({ k: 3, st: [[0, argb(FIRE.top, 0.55)], [0.45, argb(FIRE.inTop, 0.22)], [1, argb(FIRE.inTop, 0)]], cx: 0.5, cy: 0.5, rx: 0.5, ry: 0.5,
      x: cx - fw * 0.75, y: baseY - fay - fhh * 0.15, w: fw * 1.5, h: fhh * 1.3, p: shake, op: 0 });
    const flame = s.layer({ i: flameP, x: cx - fax, y: baseY - fay, w: fw, h: fhh, ox: fax / fw, oy: fay / fhh, p: shake, op: 0 });
    const drops = Array.from({ length: 9 }, (_, i) => {
      const u = (i / 8 - 0.5) * 1.5, r = figW * (0.14 + ((i * 7) % 5) * 0.02);
      const dx = fax + u * figW * 0.45, dy = baseY - figH * (0.78 + 0.42 * (1 - Math.abs(u))) - (baseY - fay);
      return { l: s.layer({ i: dropP, x: dx - r / 2, y: dy - r / 2, w: r, h: r, p: flame }), dx: ((i * 37) % 11) - 5, rise: -90 - ((i * 53) % 60),
        d: (0.5 + ((i * 29) % 7) * 0.05) * 1000 };
    });
    const rings = [0, 1].map(() => s.layer({ i: ringP, x: cx - ringW / 2, y: foot + figH * 0.02 - ringW / 2, w: ringW, h: ringW, p: shake, op: 0 }));
    // Gathering light: a halo swelling behind the hands drawn in to the chest, and motes of light drifting in to them
    // from all round, faster as it gathers (fewer on a slow phone).
    const chestY = foot - figH * 0.5, hr = figW * 1.3;
    const halo = s.layer({ k: 3, st: [[0, argb('#ffffff', 0.95)], [0.3, argb(FIRE.rim, 0.55)], [1, argb(FIRE.top, 0)]], cx: 0.5, cy: 0.5, rx: 0.5, ry: 0.5,
      x: cx - hr / 2, y: chestY - hr / 2, w: hr, h: hr, p: shake, op: 0 });
    const nm = momentLight() ? 6 : 12, edge = Math.hypot(W, H) * 0.5;
    const motes = Array.from({ length: nm }, (_, i) => {
      const a = (i / nm) * Math.PI * 2 + 0.4, far = edge * (0.62 + ((i * 7) % 4) * 0.1), r = figW * (0.12 + ((i * 5) % 3) * 0.03);
      return { l: s.layer({ i: dropP, x: cx - r / 2, y: chestY - r / 2, w: r, h: r, p: shake, op: 0 }), a, far, turn: i % 2 ? -1 : 1 };
    });
    return { cx, shadow, glow, flame, rings, drops, halo, motes };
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
  const okL = s.layer({ i: pic(`${ok.key}|${SC}`, () => ok.draw(SC)), x: okR.x - 20, y: okR.y - 20, w: okW + 40, h: okH + 40, p: shake, op: 0 });
  s.layer({ i: tpic(okT), x: 20 + (okW - okT.w) / 2, y: 20 + (okH - okEdge - okT.h) / 2, w: okT.w, h: okT.h, p: okL });
  // The burst of light as the fire catches: a round bloom from the feet up through the body, white at its heart and
  // the flame's colours at its edge (never a grey wash over the whole screen).
  const bloomR = Math.max(W, figH * 1.9), bloomY = foot - figH * 0.42;
  const flash = s.layer({ k: 3, st: [[0, argb('#ffffff', 0.9)], [0.22, argb(FIRE.rim, 0.55)], [0.55, argb(FIRE.top, 0.18)], [1, argb(FIRE.top, 0)]],
    cx: 0.5, cy: 0.5, rx: 0.5, ry: 0.5, x: W / 2 - bloomR / 2, y: bloomY - bloomR / 2, w: bloomR, h: bloomR, op: 0 });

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
  const peak = 0.85 + lvl * 0.06;
  // The fire bursts up from the feet as one flame: it shoots up from nothing past its height and settles (never two
  // shapes either side: no wings).
  const backOut = (x: number) => { const q = Math.min(1, Math.max(0, x)) - 1; return 1 + 2.3 * q * q * q + 1.3 * q * q; };
  const fk = (t: number, d: number) => {
    const hg = Math.min(1.25, heatAt(t - d, lvl)), lift = pose(t, d).y * sh;
    const fl = 1 + 0.04 * Math.sin(t / 1000 * 5.2) + 0.02 * Math.sin(t / 1000 * 13);
    const sk = Math.atan((Math.sin(t / 1000 * 2.1) * figW * 0.05) / FS.h);
    const gx = (t - d - B.ignite) / 240, gy = 0.06 + 0.94 * backOut(gx), gw = 0.5 + 0.5 * Math.min(1, Math.max(0, gx * 1.6));
    return { opacity: t - d < B.ignite || hg < 0.3 ? 0 : 1, transform: `translate(0px, ${lift.toFixed(1)}px) skewX(${sk.toFixed(4)}rad) scale(${(Math.min(1, 0.55 + hg * 0.45) * gw).toFixed(3)}, ${(Math.min(1.15, hg) * fl * gy).toFixed(3)})` };
  };
  const run = (a: number, b: number, d: number) => { const kf: Keyframe[] = []; for (let t = a; t <= b + 0.5; t += 1000 / 30) kf.push(fk(t, d)); return kf; };
  const lp = 1300 * 4;
  const burnLoop = (fl: number, d: number) => { const kf = run(B.done + d, B.done + d + lp, d); kf[kf.length - 1] = kf[0]; s.anim(fl, kf, { d: lp, it: 0, easing: 'linear' }); };

  s.cue('in', () => {
    s.tap(250, skipR, true);
    for (const [n, at] of [['crouch', B.crouch], ['leap', B.leap], ['ignite', B.ignite], ['fall', B.fall], ['land', B.land], ['slam', B.slam], ['slam2', B.slam + 200], ['flip', B.flip], ['flip2', B.flip + 160]] as const) s.ev(at, n);
    // The glow builds while it gathers, flares as the fire catches, then breathes.
    s.anim(heat, [{ opacity: 0.09 }, { opacity: 0.4 }], { d: B.leap - B.crouch, dl: B.crouch, easing: 'ease-in' });
    s.at(B.ignite, () => s.anim(heat, [{ opacity: 0.45 }, { opacity: 1, offset: 0.15 }, { opacity: peak * 0.7 }], { d: B.done - B.ignite, easing: 'ease-out' }));
    s.at(B.done, () => s.anim(heat, [{ opacity: peak * 0.7 }, { opacity: peak * 0.6 }, { opacity: peak * 0.7 }], { d: 1700, it: 0, easing: 'ease-in-out' }));
    spots.forEach((p, i) => {
      const d = i * 70;
      // flatFire.ts's staticFlame, sampled 30 times a second from powerUp.ts's own heat() and pose(): hidden while
      // the heat is under 0.3 (it catches at the top of the leap), riding the jump, swelling with the blast, then
      // burning on with the bounce. Transforms about its base only.
      s.anim(p.flame, run(B.ignite - 40, B.done + d, d), { d: B.done + d - B.ignite + 40, dl: B.ignite - 40, easing: 'linear', fill: 'forwards' });
      s.at(B.done + d, () => burnLoop(p.flame, d));
      s.anim(p.glow, [{ opacity: 0, scale: '.6' }, { opacity: 1, scale: '1.12', offset: 0.3 }, { opacity: 0.9, scale: '1' }], { d: 700, dl: B.ignite + d, easing: 'ease-out', fill: 'both' });
      s.at(B.done + d, () => s.anim(p.glow, [{ opacity: 0.9, scale: '1' }, { opacity: 0.7, scale: '1.05' }, { opacity: 0.9, scale: '1' }], { d: 1300, it: 0, easing: 'ease-in-out' }));
      // Drops pinch off the tip and rise away (streakFire.css ff-drop).
      p.drops.forEach((dr, k) => s.anim(dr.l, [{ transform: 'translate(0px, 0px) scale(1)', opacity: 1 }, { transform: `translate(${dr.dx}px, ${dr.rise}px) scale(.25)`, opacity: 0 }], { d: dr.d, dl: B.ignite + d + ((k * 137) % 600), it: 0, easing: 'linear', fill: 'backwards' }));
      s.anim(p.shadow, [{ scale: '1' }, { scale: '.45' }, { scale: '.45', offset: 0.7 }, { scale: '1' }], { d: B.land - B.leap, dl: B.leap + d, easing: 'ease-in-out' });
      // The light it gathers: motes spiralling in from the edges of the screen one after another, each arriving sooner
      // after the last and quicker (the gathering speeds up), a light tick as each reaches the chest; the halo swells
      // with them, and is gone the instant it leaps (the fire takes over).
      const g0 = B.crouch - 60, g1 = B.leap - 40;
      p.motes.forEach((m, k) => {
        const f = (k + 1) / p.motes.length, dur = 540 - 240 * f, end = g0 + 420 + (g1 - g0 - 420) * f ** 0.65, at = end - dur;
        const kf: Keyframe[] = [];
        for (let j = 0; j <= 10; j++) {
          const q = j / 10, r = m.far * (1 - q) ** 1.5, an = m.a + m.turn * 1.15 * Math.PI * q;
          kf.push({ transform: `translate(${(Math.cos(an) * r).toFixed(1)}px, ${(Math.sin(an) * r * 0.85).toFixed(1)}px) scale(${(0.9 - 0.62 * q).toFixed(3)})`, opacity: j === 0 ? 0 : j === 10 ? 0 : j < 2 ? 0.8 : 1 });
        }
        s.anim(m.l, kf, { d: dur, dl: at + d, easing: 'cubic-bezier(.45, 0, .85, .6)', fill: 'backwards' });
        if (!i) s.hap(end, [k < p.motes.length - 3 ? 4 : 6]);
      });
      s.anim(p.halo, [{ opacity: 0, scale: '.35' }, { opacity: 0.55, scale: '.8', offset: 0.6 }, { opacity: 0.85, scale: '1' }], { d: g1 - g0, dl: g0 + d, easing: 'ease-in', fill: 'forwards' });
      s.at(B.leap + d, () => s.anim(p.halo, [{ opacity: 0.85, scale: '1' }, { opacity: 0, scale: '1.5' }], { d: 160, easing: 'ease-out', fill: 'forwards' }));
      // Shock rings at the feet on landing.
      s.at(B.land + d, () => p.rings.forEach((rl, j) => s.anim(rl, [{ opacity: 0.95, scale: '.15 .05' }, { opacity: 0, scale: `${3.2 + j * 0.8} ${(3.2 + j * 0.8) * 0.3}` }], { d: 620 + j * 160, dl: j * 70, easing: 'cubic-bezier(.1, .7, .3, 1)' })));
    });
    s.at(B.ignite, () => { s.anim(flash, [{ opacity: 0, scale: '.3' }, { opacity: 0.85, scale: '.62', offset: 0.18 }, { opacity: 0, scale: '1.15' }], { d: 420, easing: 'cubic-bezier(.2, .7, .3, 1)' }); jolt(10 + lvl * 3, 560); });
    s.at(B.land, () => jolt(4 + lvl, 300));
    s.at(B.slam + 200, () => jolt(5 + lvl, 240));
    s.at(B.flip + 160, () => jolt(6, 260));
    // Haptics only: the number landing and flipping over, the fire catching (strong), the soft landing.
    s.hap(B.slam + 200, [10]);
    s.hap(B.flip + 160, [14]);
    s.hap(B.ignite, [34]);
    s.hap(B.land, [12]);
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
    spots.forEach((p, i) => { s.set(p.flame, { op: 1 }); s.set(p.glow, { op: 0.9 }); s.set(p.halo, { op: 0 }); p.motes.forEach((m) => s.set(m.l, { op: 0 })); burnLoop(p.flame, i * 70); });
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
  // Where each character stands, and (pose(): APEX × the stage's height) the top of its leap.
  const spotR = (i: number, up = 0) => ({ x: spotsX[i] - figW / 2, y: foot - figH + up * sh, w: figW, h: figH });
  me.forEach((a, i) => a.place(spotR(i), 0, true));
  // Inside the flame, as powerUp.ts: the character lit by the fire's gradient map (dark → deep2 … light → core, the
  // web's feComponentTransfer table fitted as one colour matrix per channel, 80 % at rest), and the flame's base
  // closing over the feet in front of it (flatFire.ts staticFlame's ff-front: fading in over the feet only).
  const stops = [P.deep2, P.n3, P.n2, P.hi, P.core].map((hx) => [1, 3, 5].map((i) => parseInt(hx.slice(i, i + 2), 16)));
  const gm: number[] = [];
  for (let ch = 0; ch < 3; ch++) {
    const ys = stops.map((c) => c[ch]), mx = 0.5, my = ys.reduce((a, b) => a + b, 0) / 5;
    let cov = 0, vr = 0;
    ys.forEach((y2, i) => { const x = i / 4 - mx; cov += x * (y2 - my); vr += x * x; });
    const b = cov / vr / 255, a = my - b * 255 * mx; // out = a + b·L, L = .3R + .59G + .11B (0–255)
    gm.push(b * 0.3, b * 0.59, b * 0.11, 0, a);
  }
  gm.push(0, 0, 0, 1, 0);
  const u = figW / 200, fL = -0.8 * figW, fT = -figH * 0.07 - 4, fW = figW * 1.6, fH = figH * 0.07 + 4 + figW * 0.06 + R * 0.5;
  // Encoded off the page's thread (pngEncode.ts): toDataURL here was the fire day's longest task on the emulator,
  // 0.6-1.1 s at 1×-12× and 8.9 s in old-phone mode (charrec run 4).
  const front = await pngBase64(drawCanvas(fW, fH, SC, (g) => {
    g.lineJoin = 'round';
    g.translate(-fL, -fT); // origin at the feet's centre
    // The flame's base in one piece, faded in over the feet only (from the knees it hid the robe's hem and legs, and
    // the hands resting beside the hem looked loose on the phone, 2026-12-08).
    const y1 = -figH * 0.07;
    drawFire(g, 0, baseDy, FS, FIRE, 0);
    g.globalCompositeOperation = 'destination-in';
    const fade = g.createLinearGradient(0, y1, 0, figH * 0.02);
    fade.addColorStop(0, 'rgba(0,0,0,0)'); fade.addColorStop(0.55, 'rgba(0,0,0,.55)'); fade.addColorStop(1, 'rgba(0,0,0,1)');
    g.fillStyle = fade; g.fillRect(-figW * 2, y1 - 2, figW * 4, figH);
  }));
  // Box units: the feet's centre is (100, figH/u) in the figure's box.
  for (const a of me) a.fire({ m: gm, k: 0, ms: 0, front, fx: 100 + fL / u, fy: figH / u + fT / u, fw: fW / u, fh: fH / u, fop: 0, fms: 0 });
  const litUp = (ms: number) => { for (const a of me) a.fire({ k: 0.18, ms, fop: 1, fms: ms ? 260 : 0 }); };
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
      for (const a of me) { a.face('laugh', 1200); a.cheer(1200); }
      litUp(0);
      return;
    }
    if (skipped || closed) return;
    switch (e.n) {
      // The characters' bodies play stageMoves.ts power (started with the moment): the crouch, the gathering, the
      // leap to APEX, the cheer in the flames, all on the phone's clock with the flame that rides the same curve.
      case 'leap': spotsX.forEach((x) => spark(x, foot, 10, 0.6)); break;
      case 'ignite': {
        litUp(420);
        spotsX.forEach((x) => { spark(x, foot, 22 + lvl * 4, 0.95 + lvl * 0.05); spark(x, mid, 10 + lvl * 2, 0.7); });
        break;
      }
      case 'land': spotsX.forEach((x) => spark(x, foot, 10 + lvl, 0.5)); break;
      case 'slam2': spark(numCx, numY + numH * 0.4, 14, 0.6); break;
      case 'flip2': spark(numCx, numY + numH * 0.4, 12 + lvl * 2, 0.7); break;
    }
  };
  // The move made ready with the pictures (its numbers sampled once), so it starts with the moment.
  await Promise.all([ready(pics, 2500), ...me.map((a) => a.warmMove('power', lvl, undefined, true).catch(() => {}))]);
  try { played = await play(s, on); } catch {
    if (sid) stage.call('sparksDo', { id: sid, a: 'off', ms: 0 });
    for (const a of me) a.hide(0, 0);
    return false;
  }
  me.forEach((a, i) => a.show(0, i * 70, 260));
  // a friend beside starts 70 ms later, as their flame does (the scene's per-spot delay)
  me.forEach((a, i) => { if (i) burns.push(window.setTimeout(() => { if (!closed && !skipped) void a.move('power', lvl); }, 70 * i)); else void a.move('power', lvl); });
  window.addEventListener('hashchange', close);
  document.addEventListener('keydown', onKey);
  holdPage(true);
  await finished;
  return true;
}
