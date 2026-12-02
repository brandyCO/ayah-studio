// The streak moment played by the phone (moment.ts; the web version is streakMoment.ts, which builds the screen and
// hands it here). The flame itself is already the phone's (the stage's `flame`, StageFlame.java / StagePlugin.swift),
// drawn over this scene: here everything around it — the number rolling over to today's, "day streak", the line, the
// week row filling today's day, Continue, the light burst when the flame shoots up, and the milestone scenes of the
// 7th, 30th, 100th and 365th day (lanterns in an arc, lanterns rising, the dawn, the crescent and stars). The screen is
// laid out once, unseen, and drawn into pictures by the page's own CSS (any language and direction); the phone plays
// every beat on its own clock, the page only the sounds and the sparks.
import { sfx } from '../ui/sfx';
import { sparks } from '../ui/sparks';
import { lanternSvg, MOON_SVG } from '../ui/milestone';
import { sheet, type Shot } from './domPicture';
import { Scene, argb, drawCanvas, play, ready, svgCanvas, want, type MomentEvent, type Played } from './moment';
import './moment.css';

export interface StreakCtx {
  el: HTMLElement; stage: HTMLElement; roll: HTMLElement; oldNum: HTMLElement; newNum: HTMLElement;
  label: HTMLElement; sub: HTMLElement; row: HTMLElement; now: HTMLElement | null; ok: HTMLElement;
  /** Today's mark (the lit check) to put in today's circle. */
  mark: () => HTMLElement;
  days: number; milestone: boolean; colors: string[];
  /** The beats (ms), streakMoment's B. */
  B: { melt: number; charge: number; launch: number; land: number; shoot: number; label: number; week: number; fill: number; ok: number };
  /** The phone's flame starts (with the scene's clock) / jumps to its end. */
  flame(): void; flameAt(ms: number): void;
  onClose(): void;
}
export interface StreakNative { close(): Promise<void> }

const G = 16;

/** Plays it natively; null when it cannot (the caller plays the web one). */
export async function nativeStreak(c: StreakCtx): Promise<StreakNative | null> {
  c.el.classList.add('cel-measure');
  try {
    const n = await build(c);
    if (n) return n;
  } catch { /* the web one */ }
  c.el.classList.remove('cel-measure');
  return null;
}

async function build(c: StreakCtx): Promise<StreakNative | null> {
  const SC = Math.min(3, window.devicePixelRatio || 1);
  const { el, B } = c;
  const W = innerWidth, H = innerHeight;
  const r = (x: Element) => x.getBoundingClientRect();
  const cs = getComputedStyle(el);
  const v = (k: string, d: string) => cs.getPropertyValue(k).trim() || d;
  const bgCol = cs.backgroundColor || v('--sx-bg', '#ffffff');
  const fillCol = v('--sx-o', '#ff9600');
  const stageR = r(c.stage), rollR = r(c.roll), okR = r(c.ok), nowC = c.now?.querySelector<HTMLElement>('.sx-c') ?? null;

  // 1. Pictures: the two numbers (both in the roll's box), the words, the week row as it waits, today's circle filled.
  const pad = (e: HTMLElement): Partial<CSSStyleDeclaration> => {
    const s = getComputedStyle(e);
    return { borderRadius: s.borderRadius, boxShadow: s.boxShadow, opacity: '1', transform: 'none', translate: 'none', scale: 'none', position: 'relative', left: '0', top: '0', right: 'auto', bottom: 'auto' };
  };
  const shots: Shot[] = [];
  const shot = (e: HTMLElement, b = r(e), o: Partial<Shot> = {}) => {
    shots.push({ el: e, w: b.width + 2 * G, h: b.height + 2 * G, top: G, root: { ...pad(e), marginLeft: `${G}px`, width: `${b.width}px`, height: `${b.height}px` }, ...o });
    return { i: shots.length - 1, b };
  };
  const oldS = shot(c.oldNum, rollR), newS = shot(c.newNum, rollR);
  const labelS = shot(c.label), subS = shot(c.sub), rowS = shot(c.row), okS = shot(c.ok);
  // Today's mark goes into the real circle while it is drawn (the page's CSS sizes it), and out again.
  const mark = c.mark();
  const nowS = nowC ? shot(nowC, r(nowC), {
    root: { ...pad(nowC), marginLeft: `${G}px`, width: `${r(nowC).width}px`, height: `${r(nowC).height}px`, background: fillCol, boxShadow: `0 0 0 1.5px ${fillCol}` },
    before: () => nowC.append(mark),
  }) : null;
  const sh = sheet(shots, SC).finally(() => mark.remove());
  const crop = (i: number) => want(`sx|${Math.random()}!`, async () => {
    const s = await sh;
    const x = shots[i];
    const cv = document.createElement('canvas');
    cv.width = Math.max(1, Math.round(x.w * SC)); cv.height = Math.max(1, Math.round(x.h * SC));
    cv.getContext('2d')!.drawImage(s.canvas, 0, Math.round(s.at[i] * SC), cv.width, cv.height, 0, 0, cv.width, cv.height);
    return cv;
  });

  // 2. The scene.
  const s = new Scene(W, H);
  const pics: number[] = [];
  const bg = s.layer({ k: 1, c: argb(bgCol), x: 0, y: 0, w: W, h: H });
  const days = c.days;
  if (c.milestone) milestone(s, days, W, H, SC, pics);
  // The burst behind the flame when it shoots up (the web's flare): a bloom, rays from the 7th day, a ring.
  const lvl = days >= 30 || c.milestone ? 3 : days >= 7 ? 2 : 1;
  const fx0 = stageR.left + stageR.width / 2, fy0 = stageR.top + stageR.height * 0.62;
  const S = Math.min(420, Math.min(stageR.width, stageR.height) * 0.9);
  const sq = (k: number) => ({ x: fx0 - (S * k) / 2, y: fy0 - (S * k) / 2, w: S * k, h: S * k });
  const glow = c.colors[0] ?? fillCol;
  const rays = lvl >= 2 ? s.layer({ k: 5, c: argb(glow, lvl >= 3 ? 0.55 : 0.35), sp: 30, wd: 9, st: [[0, '#ff000000'], [0.12, '#ff000000'], [0.5, '#00000000']], ...sq(1.4), op: 0 }) : -1;
  const bloom = s.layer({ k: 3, st: [[0, argb('#fff7e0', 0.9)], [0.3, argb(glow, 0.55)], [0.7, argb(glow, 0)]], cx: 0.5, cy: 0.5, rx: 0.5, ry: 0.5, ...sq(1.1), op: 0 });
  const ringB = sq(0.7);
  const ringP = want(`sx-ring|${glow}|${Math.round(ringB.w)}|${SC}`, () => drawCanvas(ringB.w, ringB.h, SC, (g) => {
    g.strokeStyle = glow; g.lineWidth = 5;
    g.beginPath(); g.arc(ringB.w / 2, ringB.h / 2, ringB.w / 2 - 4, 0, Math.PI * 2); g.stroke();
  }));
  const ring = s.layer({ i: ringP, ...ringB, op: 0 });
  pics.push(ringP);

  const place = (x: { i: number; b: DOMRect }, p = -1, ox = 0, oy = 0, op = 0) => {
    const l = s.layer({ i: crop(x.i), x: x.b.left - ox - G, y: x.b.top - oy - G, w: shots[x.i].w, h: shots[x.i].h, p, op });
    s.own.push(s.box(l).i!);
    pics.push(s.box(l).i!);
    return l;
  };
  // The roll: a holder that bumps, the old number (grey) leaving upwards, the new one rising in.
  const roll = s.layer({ k: 1, c: '#00000000', x: rollR.left, y: rollR.top, w: rollR.width, h: rollR.height });
  const oldL = place(oldS, roll, rollR.left, rollR.top, 1);
  const newL = place(newS, roll, rollR.left, rollR.top, 0);
  // Today: the bar joining it to a lit yesterday (under the row: the circles cover its ends), then its circle
  // popping in filled.
  const prev = c.now?.previousElementSibling;
  const joined = !!prev?.classList.contains('sx-on') && !!nowC;
  const nb = nowC ? r(nowC) : null;
  const rtl = getComputedStyle(c.row).direction === 'rtl';
  const bar = joined && nb ? s.layer({ k: 1, c: argb(fillCol), x: nb.left + nb.width / 2 - (rtl ? 0 : 42), y: nb.top, w: 42, h: nb.height, ox: rtl ? 1 : 0, op: 0 }) : -1;
  const labelL = place(labelS), subL = place(subS), rowL = place(rowS), okL = place(okS);
  const nowL = nowS ? place(nowS) : -1;

  const okBtn = s.region([okR.left - 4, okR.top - 4, okR.width + 8, okR.height + 8], [], 'ok', false, true);
  const skipR = s.region(null, ['skip'], 'skip', false);
  const closeR = s.region(null, [], 'ok', false, true);
  const rise = (l: number, dl: number, dy = 10, d = 450) => s.anim(l, [{ opacity: 0, transform: `translateY(${dy}px)` }, { opacity: 1, transform: 'none' }],
    { d, dl, easing: 'cubic-bezier(.2, 1.4, .4, 1)', fill: 'backwards' });

  s.cue('in', () => {
    s.ev(0, 'start');
    if (c.milestone) s.go(0, 'ms');
    s.tap(300, skipR, true);
    s.ev(B.melt, 'melt'); s.ev(B.launch, 'leap'); s.ev(B.land, 'land'); s.ev(B.shoot, 'shoot'); s.ev(B.fill, 'fill');
    // The number rolls over as the little flame lands.
    s.at(B.land, () => {
      s.anim(oldL, [{ opacity: 1, transform: 'none' }, { opacity: 0, transform: `translateY(${-rollR.height * 0.6}px)` }], { d: 220, easing: 'cubic-bezier(.5, 0, .8, .4)' });
      s.anim(newL, [{ opacity: 0, transform: `translateY(${rollR.height * 0.55}px)` }, { opacity: 1, offset: 0.35 }, { opacity: 1, transform: 'none' }], { d: 500, dl: 60, easing: 'cubic-bezier(.3, 1.45, .45, 1)', fill: 'backwards' });
      s.anim(roll, [{ scale: '1' }, { scale: '1.18', offset: 0.35 }, { scale: '.96', offset: 0.7 }, { scale: '1' }], { d: 520, easing: 'ease-out' });
    });
    s.at(B.shoot, () => {
      s.anim(bloom, [{ opacity: 0, transform: 'scale(.2)' }, { opacity: 1, transform: 'scale(.9)', offset: 0.25 }, { opacity: 0, transform: 'scale(1.25)' }], { d: 900 + lvl * 120, easing: 'cubic-bezier(.15, .75, .3, 1)' });
      s.anim(ring, [{ opacity: 0.95, transform: 'scale(.15)' }, { opacity: 0, transform: 'scale(1.6)' }], { d: 800, dl: 60, easing: 'cubic-bezier(.15, .75, .3, 1)', fill: 'backwards' });
      if (rays >= 0) {
        s.anim(rays, [{ opacity: 0, transform: 'scale(.3) rotate(0deg)' }, { opacity: 1, transform: 'scale(1) rotate(20deg)', offset: 0.35 }, { opacity: 1, transform: 'scale(1) rotate(40deg)', offset: 0.75 }, { opacity: 0, transform: 'scale(1.05) rotate(55deg)' }], { d: 2000, easing: 'ease-out' });
      }
    });
    rise(labelL, B.label);
    rise(rowL, B.week, 18, 500);
    s.anim(subL, [{ opacity: 0 }, { opacity: 1 }], { d: 400, dl: B.week, fill: 'backwards' });
    s.at(B.fill, () => {
      if (bar >= 0) s.anim(bar, [{ opacity: 1, scale: '0 1' }, { opacity: 1, scale: '1 1' }], { d: 350, easing: 'ease-out', fill: 'backwards' });
      if (nowL >= 0) s.anim(nowL, [{ opacity: 1, scale: '.3' }, { opacity: 1, scale: '1.22', offset: 0.6 }, { opacity: 1, scale: '1' }], { d: 500, easing: 'cubic-bezier(.3, 1.6, .5, 1)', fill: 'backwards' });
    });
    rise(okL, B.ok, 14);
    s.tap(B.ok, okBtn, true);
    s.tap(B.ok, skipR, false);
    s.tap(B.ok, closeR, true);
  });
  // A tap while it plays: everything to its end picture (the moves end; the flame jumps).
  s.cue('skip', () => {
    s.tap(0, skipR, false);
    s.tap(0, okBtn, true);
    s.tap(400, closeR, true);
  }, { fin: true });
  s.data.start = 'in';
  void bg;

  // 3. Play it.
  const canvas = document.createElement('canvas');
  canvas.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;pointer-events:none';
  el.append(canvas);
  const fx = sparks(canvas, c.colors);
  let ended = false, skipped = false;
  const on = (e: MomentEvent) => {
    if (e.n === 'ok') { if (!ended) c.onClose(); return; }
    if (e.n === 'start') { c.flame(); return; }
    if (e.n === 'skip') { if (!skipped) { skipped = true; c.flameAt(B.ok + 600); } return; }
    if (skipped || ended) return;
    if (e.n === 'melt') sfx.gather(B.launch - B.melt);
    else if (e.n === 'leap') sfx.leap();
    else if (e.n === 'land') sfx.slam();
    else if (e.n === 'shoot') { sfx.ignite(1); fx.burst(fx0, fy0, lvl >= 3 ? 60 : lvl >= 2 ? 40 : 24, 0.8 + lvl * 0.1); }
    else if (e.n === 'fill') sfx.pop(3);
  };
  await ready(pics, 2500);
  let played: Played;
  try { played = await play(s, on); } catch { fx.stop(); canvas.remove(); return null; }
  return {
    close() {
      if (ended) return Promise.resolve();
      ended = true;
      fx.stop();
      return played.end(280).then(() => canvas.remove());
    },
  };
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
