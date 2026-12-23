// The streak moment as the phone's own scene, built from its data (owner 2026-12-02, docs/native.md: "a moment is a
// scene built from its data, never read from a hidden web moment"). The flame itself is the phone's (the stage's `flame`,
// StageFlame.java / StagePlugin.swift), drawn over this scene; here everything around it — the number rolling over to
// today's, "day streak", the line, the week row filling today's day, Continue, the light burst when the flame shoots up,
// and the milestone scenes of the 7th, 30th, 100th and 365th day. The layout is streakMoment.css written out as numbers,
// the words are drawn here; the page plays only the sounds and the sparks (Stage).
import { sfx } from '../../ui/sfx';
import { lanternSvg, MOON_SVG } from '../../ui/milestone';
import { nFlare } from './flare';
import type { Rarity } from '../../ui/flare';
import { holdPage } from '../../ui/juice';
import { momentLight } from '../../ui/juice';
import { rewardPalette, rgba } from '../../ui/theme';
import { themeFire } from '../../ui/flatFire';
import { dir } from '../../i18n';
import '../../i18n/late'; // the English strings outside the first page
import { Scene, argb, drawCanvas, play, ready, svgCanvas, want, type MomentEvent, type Played } from '../moment';
import * as stage from '../stage';
import { FONT, cText, celOk, cssBox, cssCol, cssText, mixHex, round, tCol, tEm, tFont, text, type Txt } from './draw';

export interface StreakMoment {
  days: number; milestone: boolean; face: boolean;
  /** This week: each day's letter, its state, whether it is today. */
  week: { label: string; state: string; today: boolean }[];
  words: { count: string; sub: string; ok: string; share?: string };
  /** The milestone days' Share button (item 35): sends the streak card. */
  onShare?: () => void;
  /** The beats (ms), streakMoment's B. */
  B: { melt: number; charge: number; launch: number; land: number; shoot: number; label: number; week: number; fill: number; ok: number };
}

const CHECK = 'M6.5 12.5l3.8 3.8 7.4-8.6';

/** Plays it; false when the phone could not (nothing is shown then). Resolves when closed. */
export async function playStreakMoment(m: StreakMoment): Promise<boolean> {
  try { return await run(m); } catch (e) { console.warn('[w] streak moment', e); return false; }
}

async function run(c: StreakMoment): Promise<boolean> {
  const SC = Math.min(3, window.devicePixelRatio || 1);
  const { B, days } = c;
  const W = innerWidth, H = innerHeight, rtl = dir() === 'rtl';
  const P = rewardPalette();
  const dark = matchMedia('(prefers-color-scheme: dark)').matches;
  // streakMoment.css: a plain background, the theme's flame colours.
  // streakMoment.css itself (tokens.ts): the page, the numbers, the label, the line, the week row, Continue
  const IN = ['cel go sx'];
  const bgCol = cssCol(cssBox('cel go sx').bg, dark ? `hsl(${P.hue} 35% 4%)` : '#ffffff');
  const tRoll = cssText('sx-roll', IN), tOld = cssText('sx-n old', [...IN, 'sx-roll']), tNew = cssText('sx-n new', [...IN, 'sx-roll']);
  const tLab = cssText('sx-label', IN), tSub = cssText('sx-sub', IN);
  const tDay = cssText('sx-d', [...IN, 'sx-pip']), tNow = cssText('sx-d', [...IN, 'sx-pip sx-now']);
  const bWeek = cssBox('sx-week', IN), bDim = cssBox('sx-c', [...IN, 'sx-pip']);
  const bOn = cssBox('sx-c', [...IN, 'sx-pip sx-on']), bFz = cssBox('sx-c', [...IN, 'sx-pip sx-frozen']);
  const fillCol = cssCol(bOn.bg, P.n1), numCol = tCol(tNew, mixHex(P.n1, P.deep2, 0.45));
  const greyN = tCol(tOld, dark ? '#39403e' : '#d4d4d4'), greyIn = dark ? '#4a524f' : '#ececec', dimCol = cssCol(bDim.bg, dark ? '#2a302e' : '#e5e5e5');
  const txtCol = tCol(tDay, dark ? '#aab3b0' : '#777777'), fzCol = cssCol(bFz.bg, '#74c0fc');
  const pics: number[] = [];
  const pic = (key: string, make: () => HTMLCanvasElement | Promise<HTMLCanvasElement | null> | null) => { const i = want(key, make); pics.push(i); return i; };
  const tpic = (t: Txt) => pic(t.key, () => t.draw(SC));

  // ---- layout (a column from the top: padding max(7vh); the stage min(84vw, 330px) × 4/3, ≤ 46vh; the count; the line;
  // the week; Continue at the bottom)
  let sw = Math.min(W * 0.84, 330), sh = sw * 4 / 3;
  if (sh > H * 0.46) { sh = H * 0.46; sw = sh * 0.75; }
  let y = Math.max(H * 0.07, 24);
  const stageR = { x: (W - sw) / 2, y, w: sw, h: sh };
  y += sh - 4;
  const fs = tRoll.z || Math.max(76, Math.min(110, W * 0.24));
  const oldT = text(String(Math.max(0, days - 1)), tFont(tOld, fs), greyN, W, tEm(tOld), false);
  const newT = text(String(days), tFont(tNew, fs), numCol, W, tEm(tNew), false);
  const rollH = fs * 1.02;
  const rollW = Math.max(oldT.w, newT.w) + 16;
  const rollR = { x: (W - rollW) / 2, y, w: rollW, h: rollH };
  y += rollH;
  const label = cText(c.words.count, tLab, numCol, W - 32, rtl);
  const labelY = y; y += label.h;
  y += 14;
  const sub = cText(c.words.sub, tSub, txtCol, Math.min(320, W - 32), rtl);
  const subY = y; y += sub.h;
  y += 18;
  const n = c.week.length, PW = 42, rowW = n * PW + 20 + 4, rowH = 2 + 12 + 16 + 6 + 30 + 14 + 2;
  const rowR = { x: (W - rowW) / 2, y, w: rowW, h: rowH };
  const BW = Math.min(W - 32, 420);
  let ok = celOk(c.words.ok.toUpperCase(), IN, BW, rtl, BW, 'cel-ok sx-ok');
  // Milestone days: Share above Continue (Duolingo's order), or beside it when the screen is short.
  const shareW = c.words.share ? c.words.share.toUpperCase() : '';
  const stack = !!shareW && H - 32 - ok.h * 2 - 12 >= y + rowH + 12;
  if (shareW && !stack) ok = celOk(c.words.ok.toUpperCase(), IN, (BW - 12) / 2, rtl, (BW - 12) / 2, 'cel-ok sx-ok');
  const okT = ok.T, okW = ok.w, okH = ok.h;
  const okR = { x: shareW && !stack ? (W - BW) / 2 + (rtl ? 0 : okW + 12) : (W - okW) / 2, y: H - 24 - 8 - okH, w: okW, h: okH };
  const shR = !shareW ? null : stack ? { x: okR.x, y: okR.y - 12 - okH, w: okW, h: okH } : { x: (W - BW) / 2 + (rtl ? okW + 12 : 0), y: okR.y, w: okW, h: okH };
  // Each day's place in the row (reading order), its circle's box.
  const order = rtl ? [...c.week.keys()].reverse() : [...c.week.keys()];
  const pipX = (i: number) => 2 + 10 + order.indexOf(i) * PW;
  const circ = (i: number) => ({ x: rowR.x + pipX(i) + 6, y: rowR.y + 2 + 12 + 16 + 6, w: 30, h: 30 });
  const lit = (i: number) => !c.week[i].today && (c.week[i].state === 'lit' || c.week[i].state === 'revived');
  const ti = c.week.findIndex((w) => w.today);

  // ---- pictures
  const s = new Scene(W, H);
  s.layer({ k: 1, c: argb(bgCol), x: 0, y: 0, w: W, h: H });
  if (c.milestone) milestone(s, days, W, H, SC, pics);
  const lvl = days >= 30 || c.milestone ? 3 : days >= 7 ? 2 : 1;
  const fx0 = stageR.x + sw / 2, fy0 = stageR.y + sh * 0.62;
  const S = Math.min(420, Math.min(sw, sh) * 0.9);
  const sq = (k: number) => ({ x: fx0 - (S * k) / 2, y: fy0 - (S * k) / 2, w: S * k, h: S * k });
  // The opening flare (flare.ts), as the page throws it behind the flame when it shoots up: rarity by the streak.
  const fl = nFlare(s, pics, (days >= 30 || c.milestone ? 3 : days >= 7 ? 2 : 1) as Rarity, fx0, fy0, S, SC, 0);
  // The roll: a holder that bumps, the old number (grey) leaving upwards, the new one rising in.
  const roll = s.layer({ k: 1, c: '#00000000', ...rollR });
  const oldL = s.layer({ i: tpic(oldT), x: (rollW - oldT.w) / 2, y: (rollH - oldT.h) / 2, w: oldT.w, h: oldT.h, p: roll });
  const newL = s.layer({ i: tpic(newT), x: (rollW - newT.w) / 2, y: (rollH - newT.h) / 2, w: newT.w, h: newT.h, p: roll, op: 0 });
  const labelL = s.layer({ i: tpic(label), x: (W - label.w) / 2, y: labelY, w: label.w, h: label.h, op: 0 });
  const subL = s.layer({ i: tpic(sub), x: (W - sub.w) / 2, y: subY, w: sub.w, h: sub.h, op: 0 });
  // The week as it waits (today's circle still empty), one picture.
  const letters = c.week.map((w) => cText(w.label, w.today ? tNow : tDay, w.today ? numCol : txtCol, 40, false));
  const rowP = pic(`sx-row|${c.week.map((w) => `${w.label}${w.state}${w.today ? 1 : 0}`).join()}|${fillCol}|${dark ? 1 : 0}|${rtl ? 1 : 0}|${SC}`, async () => {
    const ls = await Promise.all(letters.map((t) => t.draw(SC)));
    const check = await svgCanvas(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"><path d="${CHECK}" fill="none" stroke="#fff" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"/></svg>`, 23.4, 23.4, SC);
    return drawCanvas(rowW, rowH, SC, (g) => {
      const bw = bWeek.bd?.[0] ?? 2; round(g, bw / 2, bw / 2, rowW - bw, rowH - bw, typeof bWeek.r === 'number' ? bWeek.r : 18); g.lineWidth = bw; g.strokeStyle = cssCol(bWeek.bd?.[1], dimCol); g.stroke();
      // Lit days next to each other are joined by a bar behind their circles.
      c.week.forEach((_, i) => {
        if (i > 0 && lit(i - 1) && lit(i)) { const a = pipX(i - 1) + 21, b = pipX(i) + 21; g.fillStyle = fillCol; g.fillRect(Math.min(a, b), 2 + 12 + 22, Math.abs(b - a), 30); }
      });
      c.week.forEach((w, i) => {
        const x = pipX(i);
        g.drawImage(ls[i], x + (PW - letters[i].w) / 2, 2 + 12 + (16 - letters[i].h) / 2, letters[i].w, letters[i].h);
        const fz = w.state === 'frozen' && !w.today;
        g.beginPath(); g.arc(x + 21, 2 + 12 + 22 + 15, 15, 0, Math.PI * 2);
        g.fillStyle = lit(i) ? fillCol : fz ? fzCol : dimCol; g.fill();
        if (lit(i)) g.drawImage(check, x + 21 - 11.7, 2 + 12 + 22 + 15 - 11.7, 23.4, 23.4);
        if (fz) { g.font = `700 16px ${FONT}`; g.fillStyle = '#ffffff'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('❄', x + 21, 2 + 12 + 22 + 16); }
      });
    });
  });
  const rowL = s.layer({ i: rowP, ...rowR, op: 0 });
  // Today: the bar joining it to a lit yesterday, then its circle popping in filled with its check.
  const prev = ti >= 0 ? (rtl ? order[order.indexOf(ti) - 1] : ti - 1) : -1;
  void prev;
  const joined = ti > 0 && lit(ti - 1);
  const nb = ti >= 0 ? circ(ti) : null;
  const towards = ti > 0 ? Math.sign(pipX(ti - 1) - pipX(ti)) : -1;
  const bar = joined && nb ? s.layer({ k: 1, c: argb(fillCol), x: towards < 0 ? nb.x + 15 - 30 : nb.x + 15, y: nb.y, w: 30, h: 30, ox: towards < 0 ? 1 : 0, op: 0 }) : -1;
  const nowL = nb ? s.layer({ i: pic(`sx-now|${fillCol}|${SC}`, () => svgCanvas(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 30 30"><circle cx="15" cy="15" r="15" fill="${fillCol}"/><g transform="translate(3.3 3.3) scale(.975)"><path d="${CHECK}" fill="none" stroke="#fff" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"/></g></svg>`, 30, 30, SC)), ...nb, op: 0 }) : -1;
  // Continue (cel.css .cel-ok, the theme's deep gradient).
  const okL = s.layer({ i: pic(`${ok.key}|${SC}`, () => ok.draw(SC)), x: okR.x - 20, y: okR.y - 20, w: okW + 40, h: okH + 40, op: 0 });
  s.layer({ i: tpic(okT), x: 20 + (okW - okT.w) / 2, y: 20 + (okH - okT.h) / 2, w: okT.w, h: okT.h, p: okL });
  const okBtn = s.region([okR.x - 4, okR.y - 4, okW + 8, okH + 8], [], 'ok', false, true);
  // Share: a white button with a grey edge and lip, the word in the flame's colour.
  let shL = -1, shBtn = -1;
  if (shR) {
    const shT = text(shareW, tFont(cssText('cel-ok sx-ok', IN)), numCol, shR.w - 24, 0.04, rtl);
    shL = s.layer({ i: pic(`sx-share|${Math.round(shR.w)}x${Math.round(shR.h)}|${bgCol}|${dimCol}|${SC}`, () => drawCanvas(shR.w, shR.h + 4, SC, (g) => {
      round(g, 1.5, 4, shR.w - 3, shR.h - 1.5, Math.min(16, shR.h / 2)); g.fillStyle = dimCol; g.fill();
      round(g, 1.5, 1.5, shR.w - 3, shR.h - 3, Math.min(16, shR.h / 2)); g.fillStyle = bgCol; g.fill(); g.lineWidth = 2.5; g.strokeStyle = dimCol; g.stroke();
    })), x: shR.x, y: shR.y, w: shR.w, h: shR.h + 4, op: 0 });
    s.layer({ i: tpic(shT), x: (shR.w - shT.w) / 2, y: (shR.h - shT.h) / 2, w: shT.w, h: shT.h, p: shL });
  }
  const skipR = s.region(null, ['skip'], 'skip', false);
  const closeR = s.region(null, [], 'ok', false, true);
  // After the screen-wide regions: the last region added is asked first.
  if (shR) shBtn = s.region([shR.x - 4, shR.y - 4, shR.w + 8, shR.h + 8], [], 'share', false, true);
  const rise = (l: number, dl: number, dy = 10, d = 450) => s.anim(l, [{ opacity: 0, transform: `translateY(${dy}px)` }, { opacity: 1, transform: 'none' }],
    { d, dl, easing: 'cubic-bezier(.2, 1.4, .4, 1)', fill: 'backwards' });

  s.cue('in', () => {
    s.ev(0, 'start');
    if (c.milestone) s.go(0, 'ms');
    s.tap(300, skipR, true);
    s.ev(B.melt, 'melt'); s.ev(B.launch, 'leap'); s.ev(B.land, 'land'); s.ev(B.shoot, 'shoot'); s.ev(B.fill, 'fill');
    // The number rolls over as the little flame lands.
    s.at(B.land, () => {
      s.anim(oldL, [{ opacity: 1, transform: 'none' }, { opacity: 0, transform: `translateY(${-rollH * 0.6}px)` }], { d: 220, easing: 'cubic-bezier(.5, 0, .8, .4)' });
      s.anim(newL, [{ opacity: 0, transform: `translateY(${rollH * 0.55}px)` }, { opacity: 1, offset: 0.35 }, { opacity: 1, transform: 'none' }], { d: 500, dl: 60, easing: 'cubic-bezier(.3, 1.45, .45, 1)', fill: 'backwards' });
      s.anim(roll, [{ scale: '1' }, { scale: '1.18', offset: 0.35 }, { scale: '.96', offset: 0.7 }, { scale: '1' }], { d: 520, easing: 'ease-out' });
    });
    s.at(B.shoot, () => fl.burst());
    rise(labelL, B.label);
    rise(rowL, B.week, 18, 500);
    s.anim(subL, [{ opacity: 0 }, { opacity: 1 }], { d: 400, dl: B.week, fill: 'backwards' });
    s.at(B.fill, () => {
      if (bar >= 0) s.anim(bar, [{ opacity: 1, scale: '0 1' }, { opacity: 1, scale: '1 1' }], { d: 350, easing: 'ease-out' });
      if (nowL >= 0) s.anim(nowL, [{ opacity: 1, scale: '.3' }, { opacity: 1, scale: '1.22', offset: 0.6 }, { opacity: 1, scale: '1' }], { d: 500, easing: 'cubic-bezier(.3, 1.6, .5, 1)' });
    });
    rise(okL, B.ok, 14);
    if (shL >= 0) { rise(shL, B.ok + 120, 14); s.tap(B.ok, shBtn, true); }
    s.tap(B.ok, okBtn, true);
    s.tap(B.ok, skipR, false);
    s.tap(B.ok, closeR, true);
  });
  // A tap while it plays: everything to its end picture (the moves end; the flame jumps).
  s.cue('skip', () => {
    s.tap(0, skipR, false);
    fl.still();
    s.tap(0, okBtn, true);
    if (shBtn >= 0) s.tap(0, shBtn, true);
    s.tap(400, closeR, true);
  }, { fin: true });
  s.data.start = 'in';
  s.own.push(...pics);

  // ---- played; the page answers the beats with sounds and sparks; the flame is the stage's
  const sid = stage.stageOn() ? stage.stageId() : 0;
  const fid = stage.stageOn() ? stage.stageId() : 0;
  if (sid) stage.call('sparks', { id: sid, rect: { x: 0, y: 0, w: W, h: H }, dpr: stage.dpr(), lite: momentLight(), colors: [P.n1, P.n2, P.core, '#ffffff'].map((x) => stage.argb(x)) });
  const FIRE = themeFire();
  const startFlame = () => {
    if (!fid) return;
    stage.call('flame', { id: fid, rect: { x: stageR.x, y: stageR.y, w: sw, h: sh }, dpr: stage.dpr(), face: c.face,
      look: Object.fromEntries(Object.entries(FIRE).map(([k, v]) => [k, stage.argb(v)])), grey: stage.argb(greyN), greyIn: stage.argb(greyIn) });
  };
  let played: Played | null = null, closed = false, skipped = false;
  let done!: () => void;
  const finished = new Promise<void>((r) => { done = r; });
  const close = () => {
    if (closed) return;
    closed = true;
    window.removeEventListener('hashchange', close);
    document.removeEventListener('keydown', onKey);
    if (sid) stage.call('sparksDo', { id: sid, a: 'off', ms: 200 });
    if (fid) stage.call('flameOff', { id: fid, ms: 280 });
    holdPage(false);
    void (played?.end(280) ?? Promise.resolve()).then(() => done());
  };
  const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape' || e.key === 'Enter') close(); };
  const on = (e: MomentEvent) => {
    if (e.n === 'ok') { close(); return; }
    if (e.n === 'share') { c.onShare?.(); return; }
    if (e.n === 'start') { startFlame(); return; }
    if (e.n === 'skip') { if (!skipped) { skipped = true; if (fid) stage.call('flameAt', { id: fid, t: B.ok + 600 }); } return; }
    if (skipped || closed) return;
    if (e.n === 'melt') sfx.gather(B.launch - B.melt);
    else if (e.n === 'leap') sfx.leap();
    else if (e.n === 'land') sfx.slam();
    else if (e.n === 'shoot') { sfx.ignite(1); if (sid) stage.call('sparksDo', { id: sid, a: 'burst', x: fx0, y: fy0, n: lvl >= 3 ? 60 : lvl >= 2 ? 40 : 24, power: 0.8 + lvl * 0.1 }); }
    else if (e.n === 'fill') sfx.pop(3);
  };
  await ready(pics, 2500);
  try { played = await play(s, on); } catch { if (sid) stage.call('sparksDo', { id: sid, a: 'off', ms: 0 }); return false; }
  window.addEventListener('hashchange', close);
  document.addEventListener('keydown', onKey);
  holdPage(true);
  await finished;
  return true;
}

/** The milestone scene (milestone.ts / milestone.css, the same places and beats), under everything else. */
function milestone(s: Scene, days: number, W: number, H: number, SC: number, pics: number[]) {
  const vmin = Math.min(W, H);
  const moves: (() => void)[] = [];
  if (days >= 100) {
    const sky = s.layer({ k: 4, an: 0, st: [[0, argb('#ffb37a')], [0.22, argb('#f07a8c')], [0.48, argb('#8a4f9c')], [0.78, argb('#8a4f9c', 0)]], x: 0, y: 0, w: W, h: H, op: 0 });
    const SS = 1.5 * vmin, cx = W / 2, cy = H * 0.82;
    const sun = s.layer({ k: 1, c: '#00000000', x: cx - SS / 2, y: cy - SS / 2, w: SS, h: SS, op: 0 });
    const rays = s.layer({ k: 5, c: argb('#ffe6aa', 0.55), sp: 15, wd: 5, st: [[0, '#ff000000'], [0.11, '#ff000000'], [0.7, '#00000000']], x: 0, y: 0, w: SS, h: SS, p: sun, op: 0.45 });
    const D = SS * 0.22;
    s.layer({ k: 3, st: [[0, argb('#fff9e0')], [0.4, argb('#fff9e0')], [0.62, argb('#ffd88a')], [0.72, argb('#ffbe6e', 0)]], cx: 0.5, cy: 0.5, rx: 0.707, ry: 0.707, x: (SS - D) / 2, y: (SS - D) / 2, w: D, h: D, p: sun });
    const hw = W * 1.2, hh = H * 0.22;
    const hillP = want(`ms-hills|${Math.round(hw)}x${Math.round(hh)}|${SC}`, () => drawCanvas(hw, hh, SC, (g) => {
      const gr = g.createLinearGradient(0, hh, 0, 0); gr.addColorStop(0, '#160d24'); gr.addColorStop(1, '#2d1b3d');
      g.fillStyle = gr;
      const rx = hw / 2, ry = hh * 0.4;
      g.beginPath(); g.moveTo(0, hh); g.lineTo(0, ry); g.ellipse(rx, ry, rx, ry, 0, Math.PI, Math.PI * 2); g.lineTo(hw, hh); g.closePath(); g.fill();
    }));
    pics.push(hillP);
    const hills = s.layer({ i: hillP, x: -W * 0.1, y: H - hh, w: hw, h: hh, op: 0 });
    moves.push(() => {
      s.anim(sky, [{ opacity: 0 }, { opacity: 0.55 }], { d: 2400, dl: 300, easing: 'ease-out', fill: 'backwards' });
      s.anim(sun, [{ opacity: 0, transform: `translateY(${0.45 * SS}px)` }, { opacity: 1, offset: 0.3 }, { opacity: 1, transform: 'none' }], { d: 3000, dl: 300, easing: 'cubic-bezier(.2, .8, .3, 1)', fill: 'backwards' });
      s.anim(rays, [{ rotate: '0deg' }, { rotate: '360deg' }], { d: 60000, it: 0, easing: 'linear' });
      s.anim(hills, [{ opacity: 0 }, { opacity: 1 }], { d: 1000, easing: 'ease-out' });
    });
  }
  const lanternPic = (i: number, w: number) => {
    const p = want(`ms-lan|${i % 4}|${Math.round(w)}|${SC}`, () => svgCanvas(lanternSvg(i), w, w * 1.5, SC));
    pics.push(p);
    return p;
  };
  const glowAt = (x: number, y: number, w: number, h: number, a: number, p = -1, op = 0) => s.layer({ k: 3,
    st: [[0, argb('#ffc86e', a)], [0.55, argb('#ffc86e', a * 0.4)], [1, argb('#ffc86e', 0)]], cx: 0.5, cy: 0.5, rx: 0.5, ry: 0.5, x, y, w, h, p, op });
  if (days === 7) {
    const A = Math.min(W * 0.92, 380), ax = (W - A) / 2, ay = Math.max(H * 0.02, 8);
    for (let i = 0; i < 7; i++) {
      const a = (-150 + (i * 120) / 6) * (Math.PI / 180);
      const lw = A * 0.11, lh = lw * 1.5;
      const x = ax + A * (0.5 + Math.cos(a) * 0.4) - lw / 2, y = ay + A * (0.54 + Math.sin(a) * 0.4) - lh / 2;
      const hold = s.layer({ k: 1, c: '#00000000', x, y, w: lw, h: lh, op: 0 });
      glowAt(-lw * 0.7, -lh * 0.5, lw * 2.4, lh * 2, 0.75, hold);
      s.layer({ i: lanternPic(i, lw), x: 0, y: 0, w: lw, h: lh, p: hold });
      moves.push(() => {
        s.anim(hold, [{ opacity: 0, scale: '.2' }, { opacity: 1, scale: '1' }], { d: 700, dl: 1400 + i * 160, easing: 'cubic-bezier(.2, 1.5, .4, 1)', fill: 'backwards' });
        s.anim(hold, [{ translate: '0px 0px' }, { translate: '0px -5px' }, { translate: '0px 0px' }], { d: 6400, dl: 2600 + i * 200, it: 0, easing: 'ease-in-out' });
      });
    }
  }
  if (days === 30 || days === 365) {
    const n = days === 365 ? 26 : 20;
    let sd = days * 7919;
    const rnd = () => ((sd = (sd * 16807) % 2147483647) / 2147483647);
    for (let i = 0; i < n; i++) {
      const size = 18 + rnd() * 26;
      const side = i % 2 ? 78 + rnd() * 18 : 2 + rnd() * 16;
      const d = rnd() * 3200, t = 5000 + rnd() * 3500, sw = rnd() * 24 - 12, o = 0.55 + (size - 18) / 60;
      const lh = size * 1.5;
      const l = s.layer({ i: lanternPic(i, size), x: (W * side) / 100, y: H * 1.12 - lh, w: size, h: lh, op: 0 });
      moves.push(() => s.anim(l, [
        { translate: '0px 0px', opacity: 0 }, { opacity: o, offset: 0.12 }, { translate: `${sw}px ${-0.6 * H}px`, offset: 0.5 },
        { opacity: o, offset: 0.88 }, { translate: `0px ${-1.18 * H}px`, opacity: 0 },
      ], { d: t, dl: d, it: 0, easing: 'linear', fill: 'backwards' }));
    }
  }
  if (days === 365) {
    const mw = 64, mx = W / 2 - mw / 2, my = H * 0.05;
    const hold = s.layer({ k: 1, c: '#00000000', x: mx, y: my, w: mw, h: mw, op: 0 });
    glowAt(-mw * 0.4, -mw * 0.4, mw * 1.8, mw * 1.8, 0.55, hold);
    const mp = want(`ms-moon|${SC}`, () => svgCanvas(MOON_SVG, mw, mw, SC));
    pics.push(mp);
    s.layer({ i: mp, x: 0, y: 0, w: mw, h: mw, p: hold });
    moves.push(() => s.anim(hold, [{ opacity: 0, scale: '.3', rotate: '-30deg' }, { opacity: 1, scale: '1', rotate: '0deg' }], { d: 1600, dl: 1800, easing: 'cubic-bezier(.2, 1.2, .4, 1)', fill: 'backwards' }));
    for (let i = 0; i < 9; i++) {
      const x = (W * (8 + ((i * 37) % 84))) / 100, y = (H * (4 + ((i * 23) % 30))) / 100;
      const st = s.layer({ k: 3, st: [[0, '#ffffffff'], [0.28, '#ffffffff'], [0.4, argb('#fff0c8', 0.7)], [1, argb('#fff0c8', 0)]], cx: 0.5, cy: 0.5, rx: 0.5, ry: 0.5, x: x - 6, y: y - 6, w: 17, h: 17, op: 0 });
      moves.push(() => {
        s.anim(st, [{ opacity: 0 }, { opacity: 1 }], { d: 800, dl: 2000 + i * 120, easing: 'ease-out', fill: 'backwards' });
        s.anim(st, [{ scale: '1' }, { scale: '.7' }, { scale: '1' }], { d: 4800, dl: 3000 + i * 300, it: 0, easing: 'ease-in-out' });
      });
    }
  }
  s.cue('ms', () => { for (const m of moves) m(); });
}
