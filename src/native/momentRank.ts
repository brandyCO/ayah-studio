// The Ranks moments played by the phone (moment.ts; the web version is rankMoment.ts, which builds the screen and hands
// it here): Monday's reveal (last week's emblem waits while the place counts down and the points up, then lifts away
// as the new one blooms in, sinks as the new one settles, or pulses with rings when staying) and the players passed
// (your row glides up the ladder past theirs). The screen is laid out once, unseen, drawn into pictures (the emblems
// from their SVG, every line of words by the page's own CSS in any language and direction); the phone plays every
// beat; the page plays only the sounds, the characters' feelings (the native stage) and the sparks.
import { bump } from '../ui/juice';
import { sfx } from '../ui/sfx';
import { sparks } from '../ui/sparks';
import { sheet, type Shot } from './domPicture';
import type { StageActor } from './stageActor';
import { Scene, alpha, argb, drawCanvas, play, ready, svgCanvas, want, type MomentEvent, type Played } from './moment';
import './moment.css';

export interface RankWeekCtx {
  kind: 'week';
  dir: 'up' | 'down' | 'stay';
  from: SVGSVGElement | null; to: SVGSVGElement; ring: HTMLElement; rays: HTMLElement; arrow: HTMLElement | null;
  place: HTMLElement; pts: HTMLElement; w: { place: number; size: number; score: number };
  tc: string; tf: string; me: StageActor | null;
}
export interface RankPassedCtx {
  kind: 'passed';
  rows: HTMLElement[]; mine: HTMLElement; ladder: HTMLElement; me: StageActor | null; them: StageActor | null;
}
export interface RankCtx {
  el: HTMLElement; stage: HTMLElement; text: HTMLElement; ok: HTMLElement; colors: string[];
  m: RankWeekCtx | RankPassedCtx;
  /** Continue, or a tap once the moment has played. */
  onClose(): void;
}
export interface RankNative { close(): Promise<void> }

const G = 16;
const vib = (p: number[]) => { try { navigator.vibrate?.(p); } catch { /* */ } };

/** Plays it natively; null when it cannot (the caller plays the web one). */
export async function nativeRank(c: RankCtx): Promise<RankNative | null> {
  c.el.classList.add('cel-measure');
  try {
    const n = await build(c);
    if (n) return n;
  } catch { /* the web one */ }
  c.el.classList.remove('cel-measure');
  return null;
}

async function build(c: RankCtx): Promise<RankNative | null> {
  const SC = Math.min(3, window.devicePixelRatio || 1);
  const { el, m } = c;
  const W = innerWidth, H = innerHeight;
  const r = (x: Element) => x.getBoundingClientRect();
  const cs = getComputedStyle(el);
  const v = (k: string, d: string) => cs.getPropertyValue(k).trim() || d;
  const night = v('--rw-night', '#0d1f2a'), night3 = v('--rw-night3', '#030809');
  const stageR = r(c.stage);
  const okR = r(c.ok);

  // 1. Pictures of the words: each line on its own, so each comes in on its own beat.
  const pad = (e: HTMLElement): Partial<CSSStyleDeclaration> => {
    const s = getComputedStyle(e);
    // Placed where the shot puts it (an absolutely placed part would carry its offsets into the picture).
    return { borderRadius: s.borderRadius, boxShadow: s.boxShadow, opacity: '1', transform: 'none', translate: 'none', scale: 'none', position: 'relative', left: '0', top: '0', right: 'auto', bottom: 'auto' };
  };
  const shots: Shot[] = [];
  const shot = (e: HTMLElement, o: Partial<Shot> = {}) => {
    const b = r(e);
    shots.push({ el: e, w: b.width + 2 * G, h: b.height + 2 * G, top: G, root: { ...pad(e), marginLeft: `${G}px`, width: `${b.width}px` }, ...o });
    return { i: shots.length - 1, b };
  };
  const textEls = [...c.text.children] as HTMLElement[];
  // Counted numbers: the stats are drawn without them and the phone counts them in, in the number's own font.
  const week = m.kind === 'week' ? m : null;
  const countPts = !!week && week.w.score < 1000;
  const numFont = week ? getComputedStyle(week.pts) : null;
  const numR = week ? { place: r(week.place), pts: r(week.pts) } : null;
  const keep = week ? { place: week.place.textContent, pts: week.pts.textContent } : null;
  const blank = () => { if (week) { week.place.style.color = 'transparent'; if (countPts) week.pts.style.color = 'transparent'; } };
  const unblank = () => { if (week) { week.place.style.color = ''; week.pts.style.color = ''; } };
  if (week) { week.place.textContent = `#${week.w.place}`; week.pts.textContent = week.w.score.toLocaleString(); }
  const textShots = textEls.map((e) => shot(e, { before: blank }));
  const okShot = shot(c.ok, { before: unblank });
  // The ladder's rows (the passed moment): each row, its arrow apart (it shows only once the rows have moved).
  const passed = m.kind === 'passed' ? m : null;
  const rowEls = passed ? [...passed.rows, passed.mine] : [];
  const arrows = rowEls.map((x) => x.querySelector<HTMLElement>('.rkm-up, .rkm-down'));
  const rowShots = rowEls.map((x) => shot(x));
  const arrowShots = arrows.map((a) => (a ? shot(a, { root: { ...pad(a), marginLeft: `${G}px`, width: `${r(a).width}px` } }) : null));
  // The arrow over or under the emblem (the week).
  const arrowShot = week?.arrow ? shot(week.arrow) : null;
  const sh = sheet(shots, SC).finally(() => {
    unblank();
    if (week && keep) { week.place.textContent = keep.place; week.pts.textContent = keep.pts; }
  });
  const crop = (i: number) => want(`rk|${Math.random()}!`, async () => {
    const s = await sh;
    const x = shots[i];
    const cv = document.createElement('canvas');
    cv.width = Math.max(1, Math.round(x.w * SC)); cv.height = Math.max(1, Math.round(x.h * SC));
    cv.getContext('2d')!.drawImage(s.canvas, 0, Math.round(s.at[i] * SC), cv.width, cv.height, 0, 0, cv.width, cv.height);
    return cv;
  });

  // 2. The scene.
  const s = new Scene(W, H);
  const R = s.rec.bind(s);
  const bg = s.layer({ k: 1, c: argb(night3), x: 0, y: 0, w: W, h: H });
  s.layer({ k: 3, st: [[0, argb(night)], [1, argb(night3)]], cx: 0.5, cy: 0.4, rx: 0.9, ry: 0.6, x: 0, y: 0, w: W, h: H, p: bg });
  const stage = s.layer({ k: 1, c: '#00000000', x: stageR.left, y: stageR.top, w: stageR.width, h: stageR.height });
  const place = (b: DOMRect, i: number, p = -1, op = 0) => {
    const o = p >= 0 ? stageR : { left: 0, top: 0 };
    const l = s.layer({ i: crop(i), x: b.left - o.left - G, y: b.top - o.top - G, w: shots[i].w, h: shots[i].h, p, op });
    s.own.push(s.box(l).i!);
    return l;
  };
  const pics: number[] = [];
  const evs: Record<string, () => void> = {};
  let closeAt = 900;

  // The emblems first (the moment opens on them; the words are drawn after).
  const E0 = week ? r(week.to) : null;
  const emb = (svg: SVGSVGElement, k: string) => {
    const p = want(`rk-em|${k}|${Math.round(E0!.width * SC)}`, () => svgCanvas(svg.outerHTML, E0!.width, E0!.height, SC));
    pics.push(p);
    return p;
  };
  const embFrom = week?.from ? emb(week.from, `${week.tf}|${week.from.innerHTML.length}`) : 0;
  const embTo = week ? emb(week.to, `${week.tc}|${week.to.innerHTML.length}`) : 0;
  // The words below.
  const textL = textShots.map((x) => place(x.b, x.i));
  const okL = place(okShot.b, okShot.i);
  const okBtn = s.region([okR.left - 4, okR.top - 4, okR.width + 8, okR.height + 8], [], 'ok', false, true);
  const anywhere = s.region(null, [], 'ok', false, true);
  const rise = (l: number, dl: number, d = 500, title = false) => s.anim(l, title
    ? [{ opacity: 0, transform: 'translateY(14px) scale(.9)' }, { opacity: 1, transform: 'none' }]
    : [{ opacity: 0, transform: 'translateY(10px)' }, { opacity: 1, transform: 'none' }], { d, dl, easing: title ? 'cubic-bezier(.2, 1.3, .4, 1)' : 'ease-out', fill: 'backwards' });

  if (week) {
    const E = r(week.to), SW = stageR.width;
    const rel = (b: DOMRect) => ({ x: b.left - stageR.left, y: b.top - stageR.top, w: b.width, h: b.height });
    const e0 = rel(E);
    const glowOf = (col: string, op = 0) => s.layer({ k: 3, st: [[0, argb(col, 0.55)], [0.45, argb(col, 0.25)], [0.7, argb(col, 0)]], cx: 0.5, cy: 0.5, rx: 0.5, ry: 0.5,
      x: e0.x - e0.w * 0.25, y: e0.y - e0.h * 0.25, w: e0.w * 1.5, h: e0.h * 1.5, p: stage, op });
    const raysR = rel(r(week.rays));
    const rays = s.layer({ k: 5, c: argb(week.tc, 0.3), sp: 22, wd: 6, st: [[0, '#ff000000'], [0.21, '#ff000000'], [0.707, '#00000000']], ...raysR, p: stage, op: 0 });
    const ringR = rel(r(week.ring));
    const ringP = want(`rk-ring|${week.tc}|${Math.round(ringR.w)}`, () => drawCanvas(ringR.w, ringR.h, SC, (g) => {
      g.strokeStyle = alpha(week.tc, 1); g.lineWidth = 2;
      g.beginPath(); g.arc(ringR.w / 2, ringR.h / 2, ringR.w / 2 - 1, 0, Math.PI * 2); g.stroke();
    }));
    const ring = s.layer({ i: ringP, ...ringR, p: stage, op: 0 });
    const BL = SW * 1.5;
    const bloom = s.layer({ k: 3, st: [[0, argb('#fff7e0', 0.85)], [0.3, argb(week.tc, 0.4)], [0.65, argb(week.tc, 0)]], cx: 0.5, cy: 0.5, rx: 0.5, ry: 0.5,
      x: (SW - BL) / 2, y: (stageR.height - BL) / 2, w: BL, h: BL, p: stage, op: 0 });
    const gFrom = week.from ? glowOf(week.tf, 0) : -1;
    const from = week.from ? s.layer({ i: embFrom, ...e0, p: stage, op: 0 }) : -1;
    const gTo = glowOf(week.tc, 0);
    const to = s.layer({ i: embTo, ...e0, p: stage, op: 0 });
    const arrow = arrowShot ? place(arrowShot.b, arrowShot.i, stage) : -1;
    // The counted numbers.
    const strip = (col: string) => {
      const f = numFont!;
      const font = `${f.fontStyle} ${f.fontWeight} ${f.fontSize} ${f.fontFamily}`;
      const mg = document.createElement('canvas').getContext('2d')!;
      mg.font = font;
      const gw = Math.ceil(Math.max(mg.measureText('0').width, mg.measureText('#').width) + 1), gh = numR!.place.height;
      const i = want(`rk-gl|${font}|${col}|${SC}`, () => drawCanvas(gw * 11, gh, SC, (g) => {
        g.font = font; g.fillStyle = col; g.textAlign = 'center'; g.textBaseline = 'middle';
        '0123456789#'.split('').forEach((ch, j) => g.fillText(ch, gw * j + gw / 2, gh / 2 + 1));
      }));
      return { i, gw };
    };
    const gl = strip(numFont!.color);
    const statsEl = c.text.querySelector<HTMLElement>('.rkm-stats');
    const statsL = statsEl ? textL[textEls.indexOf(statsEl)] : -1;
    if (statsL >= 0) pics.push(s.box(statsL).i!, gl.i);
    const statsB = statsEl ? r(statsEl) : null;
    const num = (b: DOMRect, pre: number) => (statsL >= 0 && statsB
      ? s.layer({ k: 2, i: gl.i, gw: gl.gw, al: 1, pre, v: 0, x: b.left - statsB.left + G - 20, y: b.top - statsB.top + G, w: b.width + 40, h: b.height, p: statsL })
      : -1);
    const placeN = num(numR!.place, 1);
    const ptsN = countPts ? num(numR!.pts, 0) : -1;
    const lift = e0.h;
    const dir = week.dir;
    closeAt = 2400;

    s.cue('in', () => {
      s.anim(bg, [{ opacity: 0 }, { opacity: 1 }], { d: 300, easing: 'ease-out' });
      const wait = (l: number) => s.anim(l, [{ opacity: 0, transform: 'scale(.7)' }, { opacity: 1, transform: 'scale(1.04)', offset: 0.6 }, { opacity: 1, transform: 'scale(1)' }], { d: 1300, easing: 'ease-out' });
      if (dir === 'stay') { wait(to); wait(gTo); } else { wait(from); wait(gFrom); }
      // The words: the kicker, the stats, then the title, the line, you, Continue (rankMoment's delays).
      const delays = [500, 200, 1550, 1750, 1950];
      textL.forEach((l, i) => rise(l, delays[i] ?? 1950, i === 2 ? 700 : 500, i === 2));
      rise(okL, 2200);
      if (placeN >= 0) s.count(placeN, week.w.size, week.w.place, 900, 250);
      if (ptsN >= 0) s.count(ptsN, 0, week.w.score, 900, 250);
      s.ev(1150, 'counted');
      if (statsL >= 0) s.at(1150, () => bump(R(statsL), 0.08));
      s.hap(0, [8]);
      s.tap(2200, okBtn, true);
      s.tap(closeAt, anywhere, true);
      s.at(1300, () => {
        s.ev(0, 'go');
        if (dir === 'up') {
          s.anim(from, [{ opacity: 1, transform: 'none' }, { transform: 'scale(1.06)', offset: 0.3 }, { opacity: 0, transform: `translateY(${-0.46 * lift}px) scale(.5)` }], { d: 700, easing: 'cubic-bezier(.5, 0, .7, .4)' });
          s.anim(gFrom, [{ opacity: 1 }, { opacity: 0 }], { d: 600 });
          const bloomIn = [{ opacity: 0, transform: `translateY(${0.3 * lift}px) scale(.3)` }, { opacity: 1, transform: `translateY(${-0.03 * lift}px) scale(1.12)`, offset: 0.6 }, { opacity: 1, transform: 'none' }];
          s.anim(to, bloomIn, { d: 1000, dl: 350, easing: 'cubic-bezier(.2, 1.4, .4, 1)', fill: 'backwards' });
          s.anim(gTo, bloomIn, { d: 1000, dl: 350, easing: 'cubic-bezier(.2, 1.4, .4, 1)', fill: 'backwards' });
          s.anim(rays, [{ opacity: 0, transform: 'scale(.4)' }, { opacity: 0.9, transform: 'scale(1)' }], { d: 1200, dl: 400, easing: 'ease-out', fill: 'backwards' });
          s.anim(rays, [{ transform: 'rotate(0deg)' }, { transform: 'rotate(360deg)' }], { d: 30000, it: 0, easing: 'linear' });
          if (arrow >= 0) s.anim(arrow, [{ opacity: 0, transform: 'translateY(60px) scale(.6)' }, { opacity: 1, offset: 0.4 }, { opacity: 1, transform: 'translateY(-8px) scale(1)' }], { d: 1100, dl: 200, easing: 'ease-out', fill: 'backwards' });
          s.anim(bloom, [{ opacity: 0, transform: 'scale(.3)' }, { opacity: 1, transform: 'scale(1)', offset: 0.35 }, { opacity: 0, transform: 'scale(1.15)' }], { d: 1300, easing: 'ease-out' });
          s.ev(350, 'motes');
        } else if (dir === 'down') {
          s.anim(from, [{ opacity: 1, transform: 'none' }, { opacity: 0, transform: `translateY(${0.26 * lift}px) scale(.82)` }], { d: 900, easing: 'ease-in' });
          s.anim(gFrom, [{ opacity: 1 }, { opacity: 0 }], { d: 700 });
          const settle = [{ opacity: 0, transform: `translateY(${-0.22 * lift}px) scale(.9)` }, { opacity: 1, transform: 'none' }];
          s.anim(to, settle, { d: 1100, dl: 500, easing: 'cubic-bezier(.2, .9, .3, 1)', fill: 'backwards' });
          s.anim(gTo, settle, { d: 1100, dl: 500, easing: 'cubic-bezier(.2, .9, .3, 1)', fill: 'backwards' });
          if (arrow >= 0) s.anim(arrow, [{ opacity: 0, transform: 'translateY(-20px)' }, { opacity: 0.8, offset: 0.4 }, { opacity: 0, transform: 'translateY(16px)' }], { d: 1200, easing: 'ease-in-out' });
          s.hap(0, [10]);
        } else {
          s.anim(ring, [{ opacity: 0.9, transform: 'scale(.85)' }, { opacity: 0, transform: 'scale(1.5)' }], { d: 1600, it: 2, easing: 'ease-out' });
          s.anim(gTo, [{ opacity: 1, transform: 'scale(1)' }, { opacity: 1, transform: 'scale(1.35)', offset: 0.5 }, { opacity: 1, transform: 'scale(1)' }], { d: 1600, easing: 'ease-in-out' });
          s.anim(bloom, [{ opacity: 0, transform: 'scale(.4)' }, { opacity: 0.6, transform: 'scale(.9)', offset: 0.4 }, { opacity: 0, transform: 'scale(1.1)' }], { d: 1100, easing: 'ease-out' });
        }
      });
    });
    const burst = (n: number, p: number) => fx.burst(stageR.left + stageR.width / 2, stageR.top + stageR.height / 2, n, p);
    evs.counted = () => sfx.tick();
    evs.go = () => {
      if (dir === 'up') { burst(70, 1.05); sfx.open(); week.me?.proud(); }
      else if (dir === 'stay') { burst(28, 0.6); sfx.pop(2); week.me?.happy(); week.me?.face('proud', 1800); }
      else { vib([10]); week.me?.encourage(); }
    };
    evs.motes = () => { fx.motes(true); sfx.shimmer(); };
  } else if (passed) {
    const ladR = r(passed.ladder);
    const ladder = s.layer({ k: 1, c: '#00000000', x: ladR.left, y: ladR.top, w: ladR.width, h: ladR.height });
    // Each row in a holder that glides; the picture inside it fades in and (yours) bumps on landing.
    const rowL = rowShots.map((x) => {
      const hold = s.layer({ k: 1, c: '#00000000', x: x.b.left - ladR.left - G, y: x.b.top - ladR.top - G, w: shots[x.i].w, h: shots[x.i].h, p: ladder });
      const l = s.layer({ i: crop(x.i), x: 0, y: 0, w: shots[x.i].w, h: shots[x.i].h, p: hold, op: 0 });
      s.own.push(s.box(l).i!);
      pics.push(s.box(l).i!);
      return { hold, l };
    });
    const arrL = arrowShots.map((x, i) => {
      if (!x) return -1;
      const row = rowShots[i].b;
      const l = s.layer({ i: crop(x.i), x: x.b.left - row.left, y: x.b.top - row.top, w: shots[x.i].w, h: shots[x.i].h, p: rowL[i].hold, op: 0 });
      s.own.push(s.box(l).i!);
      return l;
    });
    const k = passed.rows.length;
    const ROW = parseFloat(getComputedStyle(passed.ladder).getPropertyValue('--row')) || 60;
    const mine = rowL[rowL.length - 1];
    const T = 260;
    closeAt = 900;
    s.cue('in', () => {
      s.anim(bg, [{ opacity: 0 }, { opacity: 1 }], { d: 300, easing: 'ease-out' });
      rowL.forEach(({ l }, i) => s.anim(l, [{ opacity: 0, transform: 'translateY(10px)' }, { opacity: 1, transform: 'none' }], { d: 280, dl: i * 40, easing: 'ease-out', fill: 'backwards' }));
      const delays = [100, 450, 600];
      textL.forEach((l, i) => rise(l, delays[i] ?? 600, i === 0 ? 350 : i === 1 ? 500 : 400, i === 1));
      rise(okL, 750, 350);
      s.tap(750, okBtn, true);
      s.tap(closeAt, anywhere, true);
      s.at(T, () => {
        s.ev(0, 'go');
        rowL.slice(0, -1).forEach(({ hold }) => s.anim(hold, [{ transform: 'translateY(0px)' }, { transform: `translateY(${ROW}px)` }], { d: 380, dl: 120, easing: 'cubic-bezier(.3, 0, .2, 1)', fill: 'backwards' }));
        s.anim(mine.hold, [{ transform: 'translateY(0px) scale(1)' }, { transform: `translateY(${-ROW * k}px) scale(1.04)` }], { d: 520, easing: 'cubic-bezier(.45, -0.15, .25, 1.25)' });
        for (const a of arrL) if (a >= 0) s.anim(a, [{ opacity: 0 }, { opacity: 1 }], { d: 200, dl: 450, fill: 'backwards' });
        for (let j = 0; j < k; j++) s.ev(120 + j * 90, 'tick');
        s.ev(480 + k * 60, 'landed');
        s.at(480 + k * 60, () => bump(R(mine.l), 0.12));
      });
    });
    const top = ladR.top + 22;
    evs.go = () => sfx.whoosh();
    evs.tick = () => sfx.tick();
    evs.landed = () => {
      fx.burst(ladR.left + ladR.width / 2, top, 40, 0.7);
      sfx.shimmer();
      if (passed.me && passed.them) { passed.me.cheer(); window.setTimeout(() => passed.them?.wave(), 350); }
    };
  }
  s.data.start = 'in';

  // 3. Play it.
  const canvas = document.createElement('canvas');
  canvas.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;pointer-events:none';
  el.append(canvas);
  const fx = sparks(canvas, c.colors);
  let ended = false;
  const on = (e: MomentEvent) => {
    if (e.n === 'ok') { if (!ended) c.onClose(); return; }
    evs[e.n]?.();
  };
  await ready(pics, 2500);
  let played: Played;
  try { played = await play(s, on); } catch { fx.stop(); canvas.remove(); return null; }
  // The characters come in beside the emblem / under the ladder (the web's fg-actor-in, .5 s late).
  const actors = week ? [week.me] : passed ? [passed.them, passed.me] : [];
  for (const a of actors) a?.show(0, 500, 400);
  return {
    close() {
      if (ended) return Promise.resolve();
      ended = true;
      fx.stop();
      for (const a of actors) a?.hide(0, 220);
      return played.end(260).then(() => canvas.remove());
    },
  };
}
