// Joining Devoted (owner 2026-12-13, "I hope Devoted feels premium like Duolingo's Super"): the phone's own scene, built
// from its data (docs/native.md). The night turns Devoted's violet, the crest drops in and settles in gold, the light
// sweeps across it and keeps sweeping now and then, gold rays turn slowly behind it, small stars twinkle; the user's
// own character, wearing this month's Devoted set, walks in and cheers; then "Welcome to Devoted", what this month
// brings, and one flat violet button with its darker edge (8 Dec rulebook: no gradient buttons; the sheen is the
// crest's, the rays' and the stars', never the button's). A tap before the end shows the end at once.
import { holdPage, momentLight } from '../../ui/juice';
import { sfx } from '../../ui/sfx';
import { haptic } from '../../ui/dom';
import { dir } from '../../i18n';
import { devotedCrest } from '../../ui/devotedCrest';
import { Scene, drawCanvas, play, ready, want, type MomentEvent, type Played } from '../moment';
import * as stage from '../stage';
import { stageActor } from '../stageActor';
import { charState } from '../../ui/charStates';
import { FONT, round, svgCanvas, text } from './draw';

export interface DevotedWelcome {
  /** The user's character wearing this month's set (a figure code), or null for none. */
  figure: string | null;
  words: { kicker: string; title: string; line: string; go: string };
}

const V = '#7c4dff', VD = '#5b34d6';
const STAR4 = '<path d="M50 0L60 40L100 50L60 60L50 100L40 60L0 50L40 40Z" fill="#fff1b8"/>';
const SPRING = 'cubic-bezier(.2, 1.3, .4, 1)';

/** Plays it; resolves when the button (or back) closes it. False when the phone could not play it. */
export async function playDevotedWelcome(m: DevotedWelcome): Promise<boolean> {
  try { return await run(m); } catch (e) { console.warn('[w] devoted moment', e); return false; }
}

async function run(c: DevotedWelcome): Promise<boolean> {
  const SC = Math.min(3, window.devicePixelRatio || 1);
  const W = innerWidth, H = innerHeight, vmin = Math.min(W, H) / 100, rtl = dir() === 'rtl';
  const pics: number[] = [];
  const pic = (key: string, make: () => HTMLCanvasElement | Promise<HTMLCanvasElement | null> | null) => { const i = want(key, make); pics.push(i); return i; };

  // ---- the layout: crest high, the character under it, the words, the button at the foot
  const C = Math.min(44 * vmin, 220), cx = W / 2, cy = Math.max(0.2 * H, C * 0.62 + 24);
  const A = Math.min(52 * vmin, 250), ay = cy + C * 0.5 + 10;
  const inner = Math.min(W - 48, 440);
  const kick = text(c.words.kicker.toLocaleUpperCase(), `900 13px ${FONT}`, '#ffc83d', inner, 0.12, rtl);
  const title = text(c.words.title, `900 30px ${FONT}`, '#ffffff', inner, 0, rtl);
  const line = text(c.words.line, `700 16px ${FONT}`, '#e6dcff', inner, 0, rtl);
  const goT = text(c.words.go, `900 18px ${FONT}`, '#ffffff', inner - 32, 0, rtl);
  const BW = Math.min(inner, 360), BH = Math.max(56, goT.h + 30), EDGE = 5;
  const bx = (W - BW) / 2, by = H - 28 - BH - EDGE;
  // the words right under the character (never into the button on a short screen)
  const ky = Math.min(ay + A * 1.26 + 12, by - 22 - line.h - 8 - title.h - 6 - kick.h), ty = ky + kick.h + 6, ly = ty + title.h + 8;

  const crestP = pic(`dvw|crest|${Math.round(C)}|${SC}`, () => svgCanvas(C, C, '0 0 100 100', devotedCrest(false, 'dw'), SC));
  const maskP = pic(`dvw|mask|${Math.round(C)}|${SC}`, () => svgCanvas(C, C, '0 0 100 100', devotedCrest(false, 'dm'), SC));
  const starP = pic('dvw|star', () => svgCanvas(24, 24, '0 0 100 100', STAR4, SC));
  const tP = [kick, title, line].map((t) => pic(t.key, () => t.draw(SC)));
  const btnP = pic(`dvw|btn|${c.words.go}|${BW}|${SC}|${rtl ? 1 : 0}`, async () => {
    const im = goT.draw(SC);
    return drawCanvas(BW, BH + EDGE, SC, (g) => {
      g.fillStyle = VD; round(g, 0, EDGE, BW, BH, 18); g.fill();
      g.fillStyle = V; round(g, 0, 0, BW, BH, 18); g.fill();
      g.drawImage(im, (BW - goT.w) / 2, (BH - goT.h) / 2, goT.w, goT.h);
    });
  });

  // ---- the scene
  const s = new Scene(W, H);
  const dim = s.layer({ k: 1, c: '#ff120a2c', x: 0, y: 0, w: W, h: H, op: 0 });
  const sky = s.layer({ k: 4, an: 180, st: [[0, '#ff2a1a6e'], [0.55, '#ff4a2aa8'], [1, '#ff1c1240']], x: 0, y: 0, w: W, h: H, op: 0 });
  const RW = C * 2.8;
  const rays = s.layer({ k: 5, c: '#55ffc83d', sp: 22.5, wd: 7, st: [[0, '#ff000000'], [0.12, '#ff000000'], [0.5, '#00000000']], x: cx - RW / 2, y: cy - RW / 2, w: RW, h: RW, op: 0 });
  const glow = s.layer({ k: 3, st: [[0, '#b3ffd56a'], [0.35, '#55ffc83d'], [0.72, '#00ffc83d']], cx: 0.5, cy: 0.5, rx: 0.5, ry: 0.5, x: cx - C, y: cy - C, w: 2 * C, h: 2 * C, op: 0 });
  const crest = s.layer({ i: crestP, x: cx - C / 2, y: cy - C / 2, w: C, h: C, op: 0 });
  const mask = s.layer({ i: maskP, x: 0, y: 0, w: C, h: C, p: crest, op: 0 });
  const bw = C * 0.34, bh = C * 1.4;
  const sheen = s.layer({ k: 4, an: 90, st: [[0, '#00ffffff'], [0.5, '#a6ffffff'], [1, '#00ffffff']], x: -bw * 1.6, y: -C * 0.2, w: bw, h: bh, ox: 0.5, oy: 0.5, p: crest, mk: mask, op: 1 });
  const twinkles = ([[-0.62, -0.42, 1], [0.66, -0.3, 0.8], [-0.7, 0.36, 0.7], [0.58, 0.46, 1], [0.04, -0.72, 0.6], [0.86, 0.06, 0.6]] as const).map(([px, py, k], i) => {
    const z = 18 * k;
    return { l: s.layer({ i: starP, x: cx + px * C - z / 2, y: cy + py * C - z / 2, w: z, h: z, op: 0 }), i };
  });
  const words = [kick, title, line].map((t, i) => s.layer({ i: tP[i], x: (W - t.w) / 2, y: [ky, ty, ly][i], w: t.w, h: t.h, op: 0 }));
  const btn = s.layer({ i: btnP, x: bx, y: by, w: BW, h: BH + EDGE, op: 0 });
  const skip = s.region(null, ['end'], 'skip', true);
  const rGo = s.region([bx - 4, by - 4, BW + 8, BH + EDGE + 8], [], 'go', false, true);

  const sweep = (dl: number) => s.anim(sheen, [{ transform: 'translate(0px, 0px) rotate(20deg)' }, { transform: `translate(${C + bw * 3.2}px, 0px) rotate(20deg)` }],
    { d: 900, dl, easing: 'cubic-bezier(.45, 0, .3, 1)', fill: 'backwards' });
  const loops = () => {
    s.anim(rays, [{ transform: 'rotate(0deg)' }, { transform: 'rotate(360deg)' }], { d: 60000, it: 0, easing: 'linear' });
    s.anim(sheen, [{ transform: 'translate(0px, 0px) rotate(20deg)', offset: 0 }, { transform: 'translate(0px, 0px) rotate(20deg)', offset: 0.7 },
      { transform: `translate(${C + bw * 3.2}px, 0px) rotate(20deg)` }], { d: 3400, dl: 1500, it: 0, easing: 'cubic-bezier(.45, 0, .3, 1)' });
    for (const { l, i } of twinkles) s.anim(l, [{ opacity: 0, transform: 'scale(.2) rotate(0deg)' }, { opacity: 1, transform: 'scale(1) rotate(45deg)', offset: 0.3 },
      { opacity: 0, transform: 'scale(.2) rotate(90deg)', offset: 0.62 }, { opacity: 0, transform: 'scale(.2) rotate(90deg)' }], { d: 2600, dl: 300 + i * 420, it: 0, easing: 'ease-in-out' });
  };
  s.cue('in', () => {
    s.anim(dim, [{ opacity: 0 }, { opacity: 1 }], { d: 300 });
    s.anim(sky, [{ opacity: 0 }, { opacity: 1 }], { d: 700, dl: 150, easing: 'ease', fill: 'backwards' });
    // the crest falls from above, turning, lands with a squash and settles
    s.anim(crest, [{ opacity: 0, transform: `translate(0px, ${-0.45 * H}px) rotate(-160deg) scale(.6)` }, { opacity: 1, offset: 0.25 },
      { transform: 'translate(0px, 8px) rotate(4deg) scale(1.1, .9)', offset: 0.68 }, { transform: 'translate(0px, -4px) rotate(-1deg) scale(.97, 1.03)', offset: 0.84 },
      { opacity: 1, transform: 'translate(0px, 0px) rotate(0deg) scale(1)' }], { d: 900, dl: 350, easing: 'cubic-bezier(.4, 0, .4, 1)', fill: 'backwards' });
    s.ev(350 + 600, 'land');
    s.hap(350 + 600, [18]);
    s.anim(glow, [{ opacity: 0, transform: 'scale(.3)' }, { opacity: 1, transform: 'scale(1)' }], { d: 700, dl: 950, easing: SPRING, fill: 'backwards' });
    s.anim(rays, [{ opacity: 0 }, { opacity: 1 }], { d: 900, dl: 1000, easing: 'ease', fill: 'backwards' });
    sweep(1250);
    s.ev(1250, 'shine');
    s.go(1250, 'loops', 0, 'tl');
    s.ev(1500, 'walk');
    s.ev(2300, 'cheer');
    words.forEach((l, i) => s.anim(l, [{ opacity: 0, transform: 'translate(0px, 18px)' }, { opacity: 1, transform: 'translate(0px, 0px)' }],
      { d: 520, dl: 2200 + i * 130, easing: 'cubic-bezier(.2, 1, .3, 1)', fill: 'backwards' }));
    s.anim(btn, [{ opacity: 0, transform: 'translate(0px, 24px) scale(.9)' }, { opacity: 1, transform: 'translate(0px, 0px) scale(1)' }],
      { d: 560, dl: 2650, easing: SPRING, fill: 'backwards' });
    s.tap(2700, skip, false); s.tap(2700, rGo, true);
  });
  s.cue('loops', loops);
  s.cue('end', () => {
    for (const l of [dim, sky, crest, glow, rays, btn, ...words]) s.set(l, { op: 1, x: 0, y: 0, r: 0, sx: 1, sy: 1 });
    loops();
    s.tap(0, skip, false); s.tap(0, rGo, true);
    s.ev(0, 'skipped');
  }, { cancel: ['tl'], fin: true });
  s.data.start = 'in';
  s.own.push(...pics);

  // ---- played: sounds, gold sparks and the character answer the beats
  const me = stageActor('dv-actor', c.figure, A);
  const sid = stage.stageOn() ? stage.stageId() : 0;
  const spark = (x: number, y: number, n: number, power: number) => { if (sid) stage.call('sparksDo', { id: sid, a: 'burst', x, y, n, power }); };
  let ended = false, played: Played | null = null, walked = false;
  let done!: (r: boolean) => void;
  const finished = new Promise<boolean>((r) => { done = r; });
  const walkIn = () => { if (walked) return; walked = true; me?.place({ x: cx - A / 2, y: ay, w: A, h: A }, 0, true); me?.show(1.2 * A * (rtl ? -1 : 1), 0, 900); };
  const close = () => {
    if (ended) return;
    ended = true;
    window.removeEventListener('hashchange', close);
    document.removeEventListener('keydown', onKey);
    if (sid) stage.call('sparksDo', { id: sid, a: 'off', ms: 200 });
    me?.hide(0, 200);
    holdPage(false);
    void (played?.end(240) ?? Promise.resolve()).then(() => done(true));
  };
  const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') { e.preventDefault(); close(); } };
  const on = (e: MomentEvent) => {
    if (ended) return;
    if (e.n === 'land') { sfx.open(1, 4); haptic(18); spark(cx, cy, momentLight() ? 24 : 48, 0.9); }
    else if (e.n === 'shine') sfx.shimmer();
    else if (e.n === 'walk') { walkIn(); sfx.whoosh(); }
    else if (e.n === 'cheer') { charState(me, 'cheer', { ms: 2000 }); spark(cx, ay + A * 0.3, 20, 0.5); }
    else if (e.n === 'skipped') { walkIn(); me?.face('happy', 0); }
    else if (e.n === 'go') { haptic(10); close(); }
  };
  if (sid) stage.call('sparks', { id: sid, rect: { x: 0, y: 0, w: W, h: H }, dpr: stage.dpr(), lite: momentLight(),
    colors: ['rgba(255,214,90,1)', 'rgba(255,241,184,1)', 'rgba(185,155,255,1)', 'rgba(255,255,255,1)'].map((x) => stage.argb(x)) });
  await ready(pics, 2500);
  try { played = await play(s, on); } catch {
    if (sid) stage.call('sparksDo', { id: sid, a: 'off', ms: 0 });
    me?.hide(0, 0);
    return false;
  }
  window.addEventListener('hashchange', close);
  document.addEventListener('keydown', onKey);
  holdPage(true);
  return finished;
}
