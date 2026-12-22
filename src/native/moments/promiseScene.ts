// The 7-day promise (owner 2026-12-22, "the 7-day promise, kept and broken, as full-screen moments"): seven lanterns
// hang in an arch round the user's character on fine cords from the top of a calm night, lowered in one after another
// and settling on their cords. KEPT: a small light rises from behind the character's head and leaps from lantern to
// lantern; each one it reaches catches (its flame springs up, its glow opens) and swings from the touch like the
// pendulum it is (its period from its own cord); they light quicker and quicker, the character's eyes leading each, and
// the seventh catches as it hangs at the top of its jump; the night warms, then "You kept your 7-day promise" and the
// chest's button. ENDED: calm, never sad and never red; the lanterns stay dark, the character looks along them, takes
// a breath, gives its encouraging gesture; then the first lantern catches again by itself (a new start) and it smiles
// and nods; "Your promise ended. Start a new one any time." Haptics only (no sounds); a tap shows the end at once;
// Reduce Motion: it all fades in. Built from its data (docs/native.md): the lanterns from lanternArt.ts (the same ones
// the lessons count with), the moves from stageMoves.ts `promise` / `promiseEnd`, whose angles hang the lanterns.
import { reduced, momentLight, holdPage } from '../../ui/juice';
import { dir } from '../../i18n';
import { fe } from '../../i18n/front';
import { lanternPieces } from '../../ui/lanternArt';
import { G, PROMISE_B, PROMISE_END_B, promiseAngle } from '../../ui/stageMoves';
import { Scene, drawCanvas, momentsNative, play, ready, want, type MomentEvent, type Played } from '../moment';
import * as stage from '../stage';
import { stageActor } from '../stageActor';
import { FONT, round, sampled, svgCanvas, text } from './draw';

const GOLD = '#FFC800', GOLD_D = '#d9a300', INK = '#2b1d00';
const STAR4 = '<path d="M50 0L60 40L100 50L60 60L50 100L40 60L0 50L40 40Z" fill="#e9f0ff"/>';

export interface Promise7 {
  /** 'kept': all seven days kept; 'ended': the flame went out before the last. */
  kind: 'kept' | 'ended';
  /** The promise's days (7 now; the next one 14). */
  goal: number;
  /** The days of the next promise, for the kept moment's last line (none: no line). */
  next?: number;
  figure?: string | null;
}

/** Plays it; resolves with the button pressed ('go': open the chest / promise again), 'later' when closed another way,
 *  or null when the phone could not play it. */
export async function playPromise(m: Promise7): Promise<'go' | 'later' | null> {
  if (!momentsNative() || !stage.stageOn()) return null;
  try { return await run(m); } catch (e) { console.warn('[promise]', e); return null; }
}

async function run(m: Promise7): Promise<'go' | 'later' | null> {
  const SC = Math.min(3, window.devicePixelRatio || 1);
  const W = innerWidth, H = innerHeight, rtl = dir() === 'rtl', way = rtl ? -1 : 1;
  const kept = m.kind === 'kept', still = reduced(), lite = momentLight();
  const pics: number[] = [];
  const pic = (key: string, make: () => HTMLCanvasElement | Promise<HTMLCanvasElement | null> | null, pri = 2) => { const i = want(key, make, { pri }); pics.push(i); return i; };
  /** The scene's clock runs this far ahead of the character's move (s): the lanterns are lowered in first. */
  const OFF = still ? 0 : 0.5;
  const ms = (t: number) => Math.round((OFF + t) * 1000);

  // ---- where everything goes: the character on the ground, the arch of lanterns round its eyes, the words below
  const aw = Math.round(Math.min(W * 0.38, 176, H * 0.22)), u = aw / 200;
  const ground = Math.round(H * 0.6), cx = W / 2;
  const rect = { x: Math.round(cx - aw / 2), y: Math.round(ground - 250 * u), w: aw, h: Math.round(262 * u) };
  const eyeY = ground - 140 * u, headTop = ground - 232 * u;
  const LW = Math.round(Math.min(W * 0.11, 46)), LH = Math.round((LW * 30) / 24);
  const rx = Math.min(W * 0.42 - LW / 2, 190), ry = Math.max(rx * 0.75, (232 - 140) * u + LH / 2 + 22);
  const spots = [0, 1, 2, 3, 4, 5, 6].map((i) => {
    const a = (promiseAngle(i, way) * Math.PI) / 180;
    return { x: cx + rx * Math.cos(a), y: Math.max(LH * 0.9 + 30, eyeY - ry * Math.sin(a)) };
  });
  const Gp = G * u;
  /** Each lantern's cord, from the top of the screen to the lantern's ring, and its pendulum's angular frequency. */
  const cords = spots.map((p) => p.y - LH / 2);
  const omegas = cords.map((c) => Math.sqrt(Gp / Math.max(40, c + LH * 0.4)));
  const inner = Math.min(W - 48, 420);
  const kick = text(fe('pm.title', { n: m.goal }).toLocaleUpperCase(), `900 13px ${FONT}`, kept ? GOLD : '#b9c8ec', inner, 0.12, rtl);
  const title = text(fe(kept ? 'pm.kept' : 'pm.ended', { n: m.goal }), `900 ${kept ? 26 : 22}px ${FONT}`, '#ffffff', inner, 0, rtl, 1.22);
  const line = kept && m.next ? text(fe('pm.next', { n: m.next }), `700 16px ${FONT}`, '#dbe4ff', inner, 0, rtl) : null;
  const goT = text(fe(kept ? 'pm.open' : 'pm.again'), `900 18px ${FONT}`, INK, inner - 32, 0, rtl);
  const laterT = kept ? null : text(fe('cb.later'), `800 16px ${FONT}`, '#b9c8ec', inner, 0, rtl);
  const BW = Math.min(inner, 360), BH = Math.max(56, goT.h + 30), EDGE = 5;
  const LATER = laterT ? laterT.h + 26 : 0;
  const bx = (W - BW) / 2, by = H - 28 - LATER - BH - EDGE;
  const wordsH = kick.h + 6 + title.h + (line ? 8 + line.h : 0);
  const ky = Math.min(ground + 32, by - 22 - wordsH), ty = ky + kick.h + 6, ly = ty + title.h + 8;

  // ---- pictures
  const P = lanternPieces(true);
  const vb = '0 0 24 30';
  const outP = pic(`pm|out|${LW}|${SC}`, () => svgCanvas(LW, LH, vb, P.out, SC), 4);
  const litP = pic(`pm|lit|${LW}|${SC}`, () => svgCanvas(LW, LH, vb, P.lit, SC), 4);
  const flameP = pic(`pm|flame|${LW}|${SC}`, () => svgCanvas(LW, LH, vb, P.flame, SC), 4);
  const starP = pic('pm|star', () => svgCanvas(24, 24, '0 0 100 100', STAR4, SC), 3);
  const tx = [kick, title, line, laterT].filter((t): t is NonNullable<typeof t> => !!t);
  const tP = tx.map((t) => pic(t.key, () => t.draw(SC), 1));
  const btnP = pic(`pm|btn|${goT.key}|${BW}|${SC}`, () => {
    const im = goT.draw(SC);
    return drawCanvas(BW, BH + EDGE, SC, (g) => {
      g.fillStyle = GOLD_D; round(g, 0, EDGE, BW, BH, 18); g.fill();
      g.fillStyle = GOLD; round(g, 0, 0, BW, BH, 18); g.fill();
      g.drawImage(im, (BW - goT.w) / 2, (BH - goT.h) / 2, goT.w, goT.h);
    });
  }, 1);

  // ---- the scene
  const s = new Scene(W, H);
  const dim = s.layer({ k: 1, c: '#ff060c1c', x: 0, y: 0, w: W, h: H, op: 0 });
  const sky = s.layer({ k: 4, an: 180, st: [[0, '#ff0a1430'], [0.6, '#ff15264a'], [1, '#ff0b152c']], x: 0, y: 0, w: W, h: H, op: 0 });
  const twinkles = lite ? [] : ([[0.1, 0.08, 0.8], [0.88, 0.1, 0.7], [0.06, 0.34, 0.55], [0.94, 0.3, 0.75], [0.3, 0.04, 0.5], [0.7, 0.05, 0.6]] as const).map(([fx, fy, k]) => {
    const z = 14 * k;
    return s.layer({ i: starP, x: fx * W - z / 2, y: fy * H - z / 2, w: z, h: z, op: 0 });
  });
  // (kept: the night warms round the garland once all seven are lit)
  const gw = 2.4 * rx;
  const warm = kept ? s.layer({ k: 3, st: [[0, '#80ffb347'], [0.45, '#33ffb347'], [1, '#00ffb347']], cx: 0.5, cy: 0.5, rx: 0.5, ry: 0.5, x: cx - gw / 2, y: eyeY - ry - gw * 0.4, w: gw, h: gw * 0.9, op: 0 }) : -1;
  const lanterns = spots.map((p, i) => {
    // One swinging piece per lantern, its pivot where its cord is tied at the top of the screen.
    const top = cords[i];
    const root = s.layer({ k: 1, c: '#00000000', x: p.x - LW / 2, y: 0, w: LW, h: p.y + LH / 2, ox: 0.5, oy: 0 });
    const cord = s.layer({ k: 1, c: '#8cc9d4ee', x: LW / 2 - 0.75, y: 0, w: 1.5, h: top + LH * 0.12, p: root });
    const G2 = LW * 2.8;
    const glow = s.layer({ k: 3, st: [[0, '#b3ffc23d'], [0.4, '#4dffb347'], [1, '#00ffb347']], cx: 0.5, cy: 0.5, rx: 0.5, ry: 0.5, x: LW / 2 - G2 / 2, y: top + LH * 0.53 - G2 / 2, w: G2, h: G2, p: root, op: 0 });
    const lit = s.layer({ i: litP, x: 0, y: top, w: LW, h: LH, p: root });
    const flame = s.layer({ i: flameP, x: 0, y: top, w: LW, h: LH, ox: 0.5, oy: 0.7, p: root, op: 0 });
    const out = s.layer({ i: outP, x: 0, y: top, w: LW, h: LH, p: root });
    void cord;
    return { root, glow, lit, flame, out };
  });
  const moteGlow = s.layer({ k: 3, st: [[0, '#ffffe7a0'], [0.35, '#99ffc83d'], [1, '#00ffc83d']], cx: 0.5, cy: 0.5, rx: 0.5, ry: 0.5, x: -14, y: -14, w: 28, h: 28, op: 0 });
  const words = tx.filter((t) => t !== laterT).map((t, i) => s.layer({ i: tP[i], x: (W - t.w) / 2, y: [ky, ty, ly][i], w: t.w, h: t.h, op: 0 }));
  const btn = s.layer({ i: btnP, x: bx, y: by, w: BW, h: BH + EDGE, op: 0 });
  const later = laterT ? s.layer({ i: tP[tP.length - 1], x: (W - laterT.w) / 2, y: by + BH + EDGE + 13, w: laterT.w, h: laterT.h, op: 0 }) : -1;
  const skip = s.region(null, ['end'], 'skip', true);
  const rGo = s.region([bx - 4, by - 4, BW + 8, BH + EDGE + 8], [], 'go', false, true);
  const rLater = laterT ? s.region([bx, by + BH + EDGE + 4, BW, LATER], [], 'later', false, true) : null;

  // ---- the light that carries the flame: from behind the character's head to the first lantern, then on and on
  const from = { x: cx, y: headTop + 12 * u };
  const glass = (i: number) => ({ x: spots[i].x, y: spots[i].y + LH * 0.08 });
  /** The light's flight onto lantern `i`, arriving at `at` (scene s): a curve bulging away from the arch's middle. */
  const legs = (lights: readonly number[]) => lights.map((at, i) => {
    const a = i ? glass(i - 1) : from, b = glass(i);
    const len = i ? Math.min(0.24, at - lights[i - 1] - 0.03) : 0.34;
    const mx = (a.x + b.x) / 2, my = (a.y + b.y) / 2, ox = mx - cx, oy = my - eyeY, ol = Math.hypot(ox, oy) || 1;
    const bulge = i ? 0.22 * Math.hypot(b.x - a.x, b.y - a.y) : 0;
    return { a, b, t0: at - len, t1: at, c: { x: mx + (ox / ol) * bulge, y: my + (oy / ol) * bulge - (i ? 0 : 40 * u) } };
  });
  const moteAt = (L: ReturnType<typeof legs>) => (t: number) => {
    const g = L.find((l) => t >= l.t0 && t <= l.t1);
    if (!g) {
      const last = [...L].reverse().find((l) => t > l.t1);
      const p = last ? last.b : from;
      return { x: p.x, y: p.y, sx: 0.4, sy: 0.4, op: 0 };
    }
    const q = (t - g.t0) / (g.t1 - g.t0), e = q < 0.5 ? 2 * q * q : 1 - 2 * (1 - q) * (1 - q), v = 1 - e;
    const x = v * v * g.a.x + 2 * v * e * g.c.x + e * e * g.b.x, y = v * v * g.a.y + 2 * v * e * g.c.y + e * e * g.b.y;
    const k = 0.75 + 0.4 * Math.sin(Math.PI * q);
    return { x, y, sx: k, sy: k, op: Math.min(1, q * 6, (1 - q) * 10 + 0.4) };
  };
  /** A lantern swinging from a touch: a damped pendulum (its own period) kicked `amp` degrees toward `toward`. */
  const swing = (i: number, amp: number, len = 3.6) => sampled((t) => {
    const w = omegas[i];
    return { r: amp * Math.exp(-t / 1.3) * Math.sin(w * t) };
  }, 0, len, 30);
  const light = (i: number, at: number, soft: boolean, toward: number) => {
    const l = lanterns[i], d = soft ? 520 : 200;
    s.anim(l.out, [{ opacity: 1 }, { opacity: 0 }], { d: soft ? 600 : 160, dl: at, easing: 'ease-out' });
    s.anim(l.flame, [
      { opacity: 0, transform: 'scale(.15, .1)' },
      { opacity: 1, transform: `scale(${soft ? 0.9 : 1.15}, ${soft ? 1 : 1.3})`, offset: soft ? 0.6 : 0.45 },
      { opacity: 1, transform: 'scale(1, 1)' },
    ], { d: soft ? 900 : 420, dl: at, easing: 'cubic-bezier(.2, 1, .3, 1)', fill: 'backwards' });
    s.anim(l.glow, [{ opacity: 0, transform: 'scale(.3)' }, { opacity: 1, transform: `scale(${soft ? 1 : 1.25})`, offset: 0.4 }, { opacity: 0.85, transform: 'scale(1)' }],
      { d: d + 500, dl: at, easing: 'ease-out', fill: 'backwards' });
    const sw = swing(i, (soft ? 2.2 : 4.5) * toward);
    s.anim(l.root, sw.kfs, { d: sw.d, dl: at, easing: 'linear' });
  };
  /** The flames' own flicker, once they are lit (fire is never still). */
  const flicker = (only?: number) => lanterns.forEach((l, i) => {
    if (only !== undefined && i !== only) return;
    s.anim(l.flame, [{ transform: 'scale(1, 1)' }, { transform: 'scale(.95, 1.07)', offset: 0.3 }, { transform: 'scale(1.04, .95)', offset: 0.65 }, { transform: 'scale(1, 1)' }],
      { d: 1100 + 170 * ((i * 5) % 7), dl: 60 * i, it: 0, easing: 'ease-in-out' });
    s.anim(l.glow, [{ opacity: 0.85 }, { opacity: 0.7, offset: 0.5 }, { opacity: 0.85 }], { d: 1700 + 210 * ((i * 3) % 7), it: 0, easing: 'ease-in-out' });
  });
  const loops = () => {
    if (kept) flicker(); else flicker(0);
    twinkles.forEach((l, i) => s.anim(l, [{ opacity: 0, transform: 'scale(.2) rotate(0deg)' }, { opacity: 0.85, transform: 'scale(1) rotate(45deg)', offset: 0.3 },
      { opacity: 0, transform: 'scale(.2) rotate(90deg)', offset: 0.62 }, { opacity: 0, transform: 'scale(.2) rotate(90deg)' }], { d: 3200, dl: 300 + i * 470, it: 0, easing: 'ease-in-out' }));
  };
  const finalState = () => {
    for (const l of [dim, sky]) s.set(l, { op: 1 });
    lanterns.forEach((l, i) => {
      const on = kept || i === 0;
      s.set(l.root, { x: 0, y: 0, r: 0 });
      s.set(l.out, { op: on ? 0 : 1 });
      s.set(l.flame, { op: on ? 1 : 0, sx: 1, sy: 1 });
      s.set(l.glow, { op: on ? 0.85 : 0, sx: 1, sy: 1 });
    });
    if (warm >= 0) s.set(warm, { op: 1, sx: 1, sy: 1 });
    s.set(moteGlow, { op: 0 });
    for (const l of [...words, btn, ...(later >= 0 ? [later] : [])]) s.set(l, { x: 0, y: 0, sx: 1, sy: 1, op: 1 });
  };
  const wordsIn = (at: number) => {
    words.forEach((l, i) => s.anim(l, [{ opacity: 0, transform: 'translate(0px, 16px)' }, { opacity: 1, transform: 'translate(0px, 0px)' }],
      { d: 460, dl: at + i * 120, easing: 'cubic-bezier(.2, 1, .3, 1)', fill: 'backwards' }));
    s.anim(btn, [{ opacity: 0, transform: 'translate(0px, 22px) scale(.9)' }, { opacity: 1, transform: 'translate(0px, 0px) scale(1)' }],
      { d: 520, dl: at + 260, easing: 'cubic-bezier(.2, 1.3, .4, 1)', fill: 'backwards' });
    if (later >= 0) s.anim(later, [{ opacity: 0 }, { opacity: 1 }], { d: 400, dl: at + 520, easing: 'ease', fill: 'backwards' });
    s.tap(at + 260, skip, false); s.tap(at + 260, rGo, true);
    if (rLater) s.tap(at + 520, rLater, true);
  };

  s.cue('in', () => {
    s.anim(dim, [{ opacity: 0 }, { opacity: 1 }], { d: 260 });
    s.anim(sky, [{ opacity: 0 }, { opacity: 1 }], { d: 600, dl: 60, easing: 'ease', fill: 'backwards' });
    if (still) {
      finalState();
      for (const l of [dim, sky, ...words, btn, ...(later >= 0 ? [later] : [])]) s.anim(l, [{ opacity: 0 }, { opacity: 1 }], { d: 420, dl: 100, easing: 'ease-out', fill: 'backwards' });
      lanterns.forEach((l) => s.anim(l.root, [{ opacity: 0 }, { opacity: 1 }], { d: 420, dl: 100, easing: 'ease-out', fill: 'backwards' }));
      s.go(600, 'loops', 0, 'tl');
      s.tap(500, skip, false); s.tap(500, rGo, true);
      if (rLater) s.tap(500, rLater, true);
      return;
    }
    // The lanterns are lowered in on their cords, one after another in reading order, and settle with a small bob.
    lanterns.forEach((l, i) => {
      const drop = -(spots[i].y + LH);
      s.anim(l.root, [
        { transform: `translate(0px, ${drop}px)`, easing: 'cubic-bezier(.3, .6, .4, 1)' },
        { transform: 'translate(0px, 5px)', offset: 0.62, easing: 'ease-in-out' },
        { transform: 'translate(0px, -2px)', offset: 0.82, easing: 'ease-in-out' },
        { transform: 'translate(0px, 0px)' },
      ], { d: 640, dl: 40 + 55 * i, fill: 'backwards' });
    });
    if (kept) {
      const L = PROMISE_B.lights.map((x) => OFF + x);
      const lg = legs(L), mo = sampled(moteAt(lg), lg[0].t0 - 0.02, L[6] + 0.02);
      s.anim(moteGlow, mo.kfs, { d: mo.d, dl: mo.dl, easing: 'linear', fill: 'both' });
      L.forEach((at, i) => {
        const toward = Math.sign(lg[i].b.x - lg[i].a.x) || way;
        light(i, Math.round(at * 1000), false, toward);
        if (i < 6) { s.hap(Math.round(at * 1000), [6 + 2 * i]); s.ev(Math.round(at * 1000), `lit${i}`); }
      });
      // The seventh: the whole garland answers, the night warms.
      const top = Math.round(L[6] * 1000);
      s.hap(top, [14, 30, 12]);
      s.ev(top, 'lit6');
      lanterns.slice(0, 6).forEach((l, i) => s.anim(l.glow, [{ opacity: 0.85, transform: 'scale(1)' }, { opacity: 1, transform: 'scale(1.3)', offset: 0.35 }, { opacity: 0.85, transform: 'scale(1)' }],
        { d: 700, dl: top + 40 * Math.abs(6 - i), easing: 'ease-out' }));
      if (warm >= 0) s.anim(warm, [{ opacity: 0, transform: 'scale(.6)' }, { opacity: 1, transform: 'scale(1)' }], { d: 900, dl: top, easing: 'cubic-bezier(.2, .8, .3, 1)', fill: 'backwards' });
      s.go(top + 700, 'loops', 0, 'tl');
      wordsIn(ms(PROMISE_B.lights[6] + 0.5));
    } else {
      const B = PROMISE_END_B, at = OFF + B.relight;
      const lg = legs([at]), mo = sampled(moteAt(lg), lg[0].t0 - 0.02, at + 0.02);
      s.anim(moteGlow, mo.kfs, { d: mo.d, dl: mo.dl, easing: 'linear', fill: 'both' });
      light(0, Math.round(at * 1000), true, -way);
      s.hap(Math.round(at * 1000), [10]);
      s.ev(Math.round(at * 1000), 'relit');
      s.go(Math.round(at * 1000) + 900, 'loops', 0, 'tl');
      wordsIn(ms(B.nod + 0.1));
    }
  });
  s.cue('loops', loops);
  s.cue('end', () => {
    finalState();
    loops();
    s.tap(0, skip, false); s.tap(0, rGo, true);
    if (rLater) s.tap(0, rLater, true);
    s.ev(0, 'skipped');
  }, { cancel: ['tl'], fin: true });
  s.data.start = 'in';
  s.own.push(...pics);

  // ---- played: the character's move, a few sparks where the flames catch
  const me = stageActor('cel-actor promise-actor', m.figure ?? undefined, aw);
  if (!me) return null;
  const g = kept ? 'promise' : 'promiseEnd';
  const sid = stage.stageId();
  stage.call('sparks', { id: sid, rect: { x: 0, y: 0, w: W, h: H }, dpr: stage.dpr(), lite,
    colors: [GOLD, '#fff1b8', '#ffb347', '#ffffff'].map((x) => stage.argb(x)) });
  const spark = (i: number, n: number, power: number) => { const p = glass(i); stage.call('sparksDo', { id: sid, a: 'burst', x: p.x, y: p.y, n: lite ? Math.round(n / 2) : n, power }); };
  let ended = false, played: Played | null = null, moved: number | undefined, how: 'go' | 'later' = 'later';
  let done!: (r: 'go' | 'later') => void;
  const finished = new Promise<'go' | 'later'>((r) => { done = r; });
  const close = () => {
    if (ended) return;
    ended = true;
    window.clearTimeout(moved);
    window.removeEventListener('hashchange', close);
    document.removeEventListener('keydown', onKey);
    stage.call('sparksDo', { id: sid, a: 'off', ms: 200 });
    me.hide(0, 220);
    holdPage(false);
    void (played?.end(240) ?? Promise.resolve()).then(() => done(how));
  };
  const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') { e.preventDefault(); close(); } };
  const on = (e: MomentEvent) => {
    if (ended) return;
    const lit = /^lit(\d)$/.exec(e.n);
    if (lit) { const i = +lit[1]; spark(i, i === 6 ? 40 : 6 + 2 * i, i === 6 ? 1 : 0.35); }
    else if (e.n === 'relit') spark(0, 6, 0.25);
    else if (e.n === 'skipped') { window.clearTimeout(moved); me.face(kept ? 'laugh' : 'happy', 1600); }
    else if (e.n === 'go') { how = 'go'; close(); }
    else if (e.n === 'later') close();
  };
  await Promise.all([ready(pics, 2500), still ? Promise.resolve() : me.warmMove(g, way, undefined, true).catch(() => {})]);
  try { played = await play(s, on); } catch {
    stage.call('sparksDo', { id: sid, a: 'off', ms: 0 });
    me.hide(0, 0);
    return null;
  }
  me.place(rect, 0, true, false);
  me.show(0, 0, 300);
  if (still) me.face(kept ? 'happy' : 'calm', 4000);
  else moved = window.setTimeout(() => { if (!ended) void me.move(g, way); }, OFF * 1000);
  window.addEventListener('hashchange', close);
  document.addEventListener('keydown', onKey);
  holdPage(true);
  return finished;
}
