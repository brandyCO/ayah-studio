// A friend's gift, opened, played by the phone (moment.ts; the web version is giftOpen.ts, which builds the screen and
// hands it here). The sender's character is the stage's (it walks in and cheers); here the rest: the sky of the gift's
// tier, the wrapped gift carried in and handed over in an arc, the taps that shake it and loosen its bow, its own way
// of opening (twine and paper falling open, a lid popping off, a bow unravelling, velvet petals and a pillar of light),
// rays, what it holds rising out with the Light counted up, and Continue. Every part of the gift is drawn once from its
// own SVG; the words by the page's CSS (any language). The page plays only the sounds, the sparks, the character's
// feelings and the server's answer (opened here, or already elsewhere).
import { sfx } from '../ui/sfx';
import { haptic } from '../ui/dom';
import { sparks } from '../ui/sparks';
import { sheet, type Shot } from './domPicture';
import type { StageActor } from './stageActor';
import { Scene, argb, drawCanvas, play, ready, svgCanvas, want, type MomentEvent, type Played } from './moment';
import './moment.css';

export interface GiftCtx {
  root: HTMLElement; stage: HTMLElement; gift: HTMLElement; sender: HTMLElement; me: StageActor | null;
  title: HTMLElement; hint: HTMLElement; go: HTMLElement; loot: HTMLElement; count: HTMLElement | null;
  /** The gift's parts (SVG strings in the 200 box). */
  parts: Record<string, string>;
  t: number; hue: number; light: number; colors: string[];
  texts: { love: string; gone: string; more: string; cont: string };
  /** The server: true once opened here. */
  open(): Promise<boolean>;
  /** Continue (ok = it was opened here). */
  onClose(ok: boolean): void;
}
export interface GiftNative { close(): Promise<void> }

const G = 16;
const TAPS = [1, 2, 2, 3];
// The gift's parts are drawn with room round them (bows and petals swing out of the 200 box).
const PAD = 40, VB = 200 + 2 * PAD;
const fx = (f: number) => (PAD + f * 200) / VB;

/** Plays it natively; null when it cannot (the caller plays the web one). */
export async function nativeGift(c: GiftCtx): Promise<GiftNative | null> {
  c.root.classList.add('nm-measure');
  try {
    const n = await build(c);
    if (n) return n;
  } catch { /* the web one */ }
  c.root.classList.remove('nm-measure');
  return null;
}

/** A CSS colour as #rrggbb (hsl() and the like, by the canvas). */
const hex = (() => { let g: CanvasRenderingContext2D | null = null; return (c: string) => { g ??= document.createElement('canvas').getContext('2d')!; g.fillStyle = '#000'; g.fillStyle = c; return String(g.fillStyle); }; })();

async function build(c: GiftCtx): Promise<GiftNative | null> {
  const SC = Math.min(3, window.devicePixelRatio || 1);
  const { t } = c;
  const W = innerWidth, H = innerHeight;
  const r = (x: Element) => x.getBoundingClientRect();
  const stR = r(c.stage), gR = r(c.gift), sR = r(c.sender), goR = r(c.go), hintR = r(c.hint);
  const hsl = (s: number, l: number) => hex(`hsl(${c.hue} ${s}% ${l}%)`);
  const SKY: [string, string, string][] = [['#fff3dc', '#f1d6ac', '#d9b27c'], [hsl(90, 93), hsl(70, 80), hsl(55, 62)], [hsl(45, 34), hsl(50, 18), hsl(55, 10)], ['#3a2a10', '#1a1308', '#07060a']];

  // 1. Pictures of the words: the title three ways, the hint two ways, Continue, what it holds (the count apart).
  const pad = (e: HTMLElement): Partial<CSSStyleDeclaration> => {
    const s = getComputedStyle(e);
    return { borderRadius: s.borderRadius, boxShadow: s.boxShadow, opacity: '1', transform: 'none', translate: 'none', scale: 'none', visibility: 'visible', animation: 'none', position: 'relative', left: '0', top: '0', right: 'auto', bottom: 'auto', marginTop: '0', marginBottom: '0' };
  };
  const shots: Shot[] = [];
  const shot = (e: HTMLElement, b: DOMRect, before?: () => void) => {
    shots.push({ el: e, w: b.width + 2 * G, h: b.height + 2 * G, top: G, root: { ...pad(e), marginLeft: `${G}px`, width: `${b.width}px`, height: `${b.height}px` }, before });
    return { i: shots.length - 1, b };
  };
  const keep = { title: c.title.textContent, hint: c.hint.textContent, go: c.go.textContent };
  // Each title laid out across the screen's width (a longer one wraps there, as it would on the page).
  const t0 = r(c.title), tw = Math.min(W - 32, 460);
  const titleR = new DOMRect((W - tw) / 2, t0.top, tw, t0.height);
  // A longer title (the thanks) may need more room: each is laid out in the title's own width.
  const titleShots = [keep.title ?? '', c.texts.love, c.texts.gone].map((x) => shot(c.title, titleR, () => { c.title.textContent = x; }));
  for (const ts of titleShots.slice(1)) shots[ts.i].h += titleR.height; // room for a second line
  const hintShots = [keep.hint ?? '', c.texts.more].map((x) => shot(c.hint, hintR, () => { c.hint.textContent = x; }));
  const goShots = [keep.go ?? '', c.texts.cont].map((x) => shot(c.go, goR, () => { c.go.textContent = x; }));
  c.loot.classList.add('on');
  const lootR = r(c.loot), cntR = c.count ? r(c.count) : null;
  const cntCs = c.count ? getComputedStyle(c.count) : null;
  const lootShot = shot(c.loot, lootR, () => { if (c.count) c.count.style.color = 'transparent'; if (c.count) c.count.style.setProperty('-webkit-text-stroke', '0'); if (c.count) c.count.style.textShadow = 'none'; });
  c.loot.classList.remove('on');
  const sh = sheet(shots, SC).finally(() => {
    c.title.textContent = keep.title; c.hint.textContent = keep.hint; c.go.textContent = keep.go;
    if (c.count) { c.count.style.color = ''; c.count.style.removeProperty('-webkit-text-stroke'); c.count.style.textShadow = ''; }
  });
  const crop = (i: number) => want(`gm|${Math.random()}!`, async () => {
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
  const sky = SKY[t];
  s.layer({ k: 1, c: argb(sky[2]), x: 0, y: 0, w: W, h: H });
  s.layer({ k: 3, st: [[0, argb(sky[0])], [0.55, argb(sky[1])], [1, argb(sky[2])]], cx: 0.5, cy: 0.58, rx: 1.2, ry: 0.8, x: 0, y: 0, w: W, h: H });
  const place = (x: { i: number; b: DOMRect }, op = 0, p = -1, ox = 0, oy = 0) => {
    const l = s.layer({ i: crop(x.i), x: x.b.left - G - ox, y: x.b.top - G - oy, w: shots[x.i].w, h: shots[x.i].h, op, p });
    s.own.push(s.box(l).i!);
    pics.push(s.box(l).i!);
    return l;
  };
  const gx = gR.left + gR.width / 2, gy = gR.top + gR.height / 2;
  // Rays and (the velvet box) a pillar of light behind it.
  const RS = 1.5 * Math.max(W, H);
  const raysY = stR.top + stR.height * 0.46;
  const rays = s.layer({ k: 5, c: t === 3 ? argb('#ffd678', 0.28) : argb('#ffffff', 0.22), sp: t === 3 ? 18 : 22, wd: t === 3 ? 6 : 7,
    st: [[0, '#ff000000'], [0.49, '#00000000']], x: W / 2 - RS / 2, y: raysY - RS / 2, w: RS, h: RS, op: 0 });
  let pillar = -1;
  if (t === 3) {
    const pw = 150, ph = stR.height * 1.2, pb = stR.top + stR.height * 0.58;
    const pp = want(`gm-pillar|${Math.round(ph)}|${SC}`, () => drawCanvas(pw, ph, SC, (g) => {
      const v = g.createLinearGradient(0, ph, 0, 0);
      v.addColorStop(0, 'rgba(255,226,150,.85)'); v.addColorStop(0.55, 'rgba(255,226,150,.25)'); v.addColorStop(1, 'rgba(255,226,150,0)');
      g.fillStyle = v; g.beginPath(); g.roundRect(0, 0, pw, ph, [60, 60, 0, 0]); g.fill();
      g.globalCompositeOperation = 'destination-in';
      const hz = g.createLinearGradient(0, 0, pw, 0);
      hz.addColorStop(0, 'rgba(0,0,0,0)'); hz.addColorStop(0.35, '#000'); hz.addColorStop(0.65, '#000'); hz.addColorStop(1, 'rgba(0,0,0,0)');
      g.fillStyle = hz; g.fillRect(0, 0, pw, ph);
    }));
    pics.push(pp);
    pillar = s.layer({ i: pp, x: W / 2 - pw / 2, y: pb - ph, w: pw, h: ph, ox: 0.5, oy: 1, op: 0 });
  }
  // The sender without a character: their avatar, carried in like the character walks.
  const sAv = c.me ? -1 : place(shot(c.sender, sR), 1);
  // The gift: a holder carried in, its shadow, a layer that breathes, one that squashes and wobbles, and the parts.
  const GW = gR.width, PW = (GW * VB) / 200, off = (GW * PAD) / 200;
  const hold = s.layer({ k: 1, c: '#00000000', x: gR.left, y: gR.top, w: GW, h: GW });
  s.layer({ k: 3, st: [[0, argb('#000000', 0.22)], [0.7, argb('#000000', 0.22)], [1, argb('#000000', 0)]], cx: 0.5, cy: 0.5, rx: 0.5, ry: 0.5, x: GW * 0.18, y: GW * 0.85, w: GW * 0.64, h: GW * 0.09, p: hold });
  const idle = s.layer({ k: 1, c: '#00000000', x: 0, y: 0, w: GW, h: GW, ox: 0.5, oy: 0.9, p: hold });
  const wrap = s.layer({ k: 1, c: '#00000000', x: 0, y: 0, w: GW, h: GW, ox: 0.5, oy: 0.9, p: idle });
  const part = (name: string, ox = 0.5, oy = 0.5, op = 1) => {
    const src = c.parts[name];
    if (!src) return -1;
    const i = want(`gm-p|${name}|${t}|${c.hue}|${Math.round(PW)}|${SC}|${src.length}`, () => svgCanvas(src.replace(/viewBox="0 0 200 200"/, `viewBox="${-PAD} ${-PAD} ${VB} ${VB}"`), PW, PW, SC));
    pics.push(i);
    return s.layer({ i, x: -off, y: -off, w: PW, h: PW, ox: fx(ox), oy: fx(oy), p: wrap, op });
  };
  part('in');
  const glow = s.layer({ k: 3, st: [[0, argb('#fff5c8', 0.95)], [0.55, argb('#ffdc78', 0.45)], [0.75, argb('#ffdc78', 0)]], cx: 0.5, cy: 0.58, rx: 0.42, ry: 0.3, x: 0, y: 0, w: GW, h: GW, p: wrap, op: 0 });
  const fl = part('fl', 0.17, 0.9), fr = part('fr', 0.83, 0.9), body = part('body'), mouth = part('mouth', 0.5, 0.5, 0);
  const lid = part('lid', 0.5, 0.44), bow = part('bow', 0.5, 0.44);
  const bloom = s.layer({ k: 3, st: [[0, argb('#fff7e0', 0.9)], [0.3, argb('#ffd878', 0.5)], [0.7, argb('#ffd878', 0)]], cx: 0.5, cy: 0.5, rx: 0.5, ry: 0.5, x: gx - GW, y: gy - GW, w: GW * 2, h: GW * 2, op: 0 });
  // What it holds, rising out; the Light counted up over it.
  const loot = s.layer({ k: 1, c: '#00000000', x: lootR.left, y: lootR.top, w: lootR.width, h: lootR.height, ox: 0.5, oy: 0.5, op: 0 });
  place(lootShot, 1, loot, lootR.left, lootR.top);
  let cnt = -1;
  if (c.count && cntR && cntCs) {
    const font = `${cntCs.fontStyle} ${cntCs.fontWeight} ${cntCs.fontSize} ${cntCs.fontFamily}`;
    const mg = document.createElement('canvas').getContext('2d')!; mg.font = font;
    const gw = Math.ceil(Math.max(...'0123456789+'.split('').map((ch) => mg.measureText(ch).width)) + 4), gh = cntR.height + 6;
    const strip = want(`gm-gl|${font}|${SC}`, () => drawCanvas(gw * 11, gh, SC, (g) => {
      g.font = font; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round';
      '0123456789+'.split('').forEach((ch, j) => {
        const x = gw * j + gw / 2, y = gh / 2;
        g.fillStyle = 'rgba(80,40,0,.35)'; g.fillText(ch, x, y + 3);
        g.strokeStyle = 'rgba(80,40,0,.45)'; g.lineWidth = 4; g.strokeText(ch, x, y);
        g.fillStyle = '#ffd25e'; g.fillText(ch, x, y);
      });
    }));
    pics.push(strip);
    cnt = s.layer({ k: 2, i: strip, gw, al: 1, pre: 1, v: 0, x: cntR.left - lootR.left - 30, y: cntR.top - lootR.top - 3, w: cntR.width + 60, h: gh, p: loot });
  }
  const titles = titleShots.map((x, i) => place(x, i === 0 ? 1 : 0));
  const hints = hintShots.map((x) => place(x));
  const gos = goShots.map((x) => place(x));

  // 3. The beats.
  const sx = sR.left + sR.width * 0.72 - gx, sy = sR.top + sR.height * 0.62 - gy;
  const walk = 620 + t * 120, from = -(sR.right + 40), bob = 5 + t * 2, hand = 460 + t * 60, total = walk + 160 + hand;
  const k0 = 0.42;
  const need = TAPS[t];
  const tapR = s.region([gR.left, gR.top, GW, GW], [...Array.from({ length: need - 1 }, (_, i) => `tap${i + 1}`), 'burst'], 'tap', false);
  const goR2 = s.region([goR.left - 4, goR.top - 4, goR.width + 8, goR.height + 8], [], 'ok', false, true);
  s.cue('in', () => {
    const carry: Keyframe[] = Array.from({ length: 9 }, (_, i) => ({ transform: `translate(${(sx + from * (1 - i / 8) ** 2).toFixed(1)}px, ${(sy - Math.abs(Math.sin(i * 1.1)) * bob).toFixed(1)}px) scale(${k0})` }));
    const arc: Keyframe[] = Array.from({ length: 13 }, (_, i) => {
      const q = i / 12, e = 1 - (1 - q) ** 2;
      return { transform: `translate(${(sx * (1 - e)).toFixed(1)}px, ${(sy * (1 - e) - Math.sin(q * Math.PI) * (70 + t * 18)).toFixed(1)}px) scale(${(k0 + (1 - k0) * e).toFixed(3)}) rotate(${(Math.sin(q * Math.PI) * -8).toFixed(1)}deg)` };
    });
    s.anim(hold, [...carry, carry[8], ...arc], { d: total, easing: 'linear', fill: 'backwards' });
    if (sAv >= 0) s.anim(sAv, Array.from({ length: 9 }, (_, i) => ({ transform: `translate(${(from * (1 - i / 8) ** 2).toFixed(1)}px, ${(-Math.abs(Math.sin(i * 1.1)) * bob).toFixed(1)}px)` })), { d: walk, easing: 'linear', fill: 'backwards' });
    s.ev(walk + 60, 'handed');
    s.at(total, () => {
      s.ev(0, 'landed');
      squash(0.16 + t * 0.05);
      s.anim(hints[0], [{ opacity: 0 }, { opacity: 0.9 }], { d: 300, easing: 'ease-out' });
      s.anim(hints[0], [{ opacity: 0.9 }, { opacity: 0.45 }, { opacity: 0.9 }], { d: 1600, dl: 300, it: 0, easing: 'ease-in-out' });
      s.anim(idle, [{ transform: 'none' }, { transform: 'translateY(-3px) scale(1.015, .99)' }, { transform: 'none' }], { d: 2400, it: 0, easing: 'ease-in-out' });
      s.tap(0, tapR, true);
    });
  });
  function squash(k: number) {
    s.anim(wrap, [{ scale: '1 1' }, { scale: `${1 + k * 0.7} ${1 - k}` }, { scale: `${1 - k * 0.3} ${1 + k * 0.4}` }, { scale: '1 1' }], { d: 420, easing: 'ease-out' });
  }
  for (let i = 1; i < need; i++) {
    const q = i / need, a = 1.6 + t * 0.5;
    s.cue(`tap${i}`, () => {
      s.anim(wrap, [{ rotate: '0deg' }, { rotate: `${4 * a}deg` }, { rotate: `${-3.5 * a}deg` }, { rotate: `${2.5 * a}deg` }, { rotate: `${-1.2 * a}deg` }, { rotate: '0deg' }], { d: 420, easing: 'ease-out' });
      s.set(glow, { op: 0.25 + q * 0.35 });
      if (bow >= 0) s.anim(bow, [{ transform: `translateY(${-3 * (i - 1)}px) scale(${1 + 0.06 * (i - 1)})` }, { transform: `translateY(${-3 * i}px) scale(${1 + 0.06 * i})` }], { d: 160, easing: 'ease-out' });
      if (i === 1) { s.set(hints[0], { op: 0 }); s.anim(hints[1], [{ opacity: 0.9 }, { opacity: 0.45 }, { opacity: 0.9 }], { d: 1600, it: 0, easing: 'ease-in-out' }); }
    });
  }
  const A = (l: number, k: Keyframe[], d: number, dl = 0, easing = 'cubic-bezier(.2,.7,.3,1)') => { if (l >= 0) s.anim(l, k, { d, dl, easing }); };
  s.cue('burst', () => {
    s.tap(0, tapR, false);
    for (const hl of hints) s.set(hl, { op: 0 });
    s.set(glow, { op: 1 });
    s.anim(bloom, [{ opacity: 0, transform: 'scale(.2)' }, { opacity: 1, transform: 'scale(.9)', offset: 0.25 }, { opacity: 0, transform: 'scale(1.25)' }], { d: 900 + t * 120, easing: 'cubic-bezier(.15,.75,.3,1)' });
    if (t === 0) {
      A(bow, [{ transform: 'none', opacity: 1 }, { transform: 'translateY(-34px) scale(1.5) rotate(25deg)', opacity: 0 }], 360);
      A(lid, [{ transform: 'none', opacity: 1 }, { transform: 'translateY(-60px) rotate(-14deg)', opacity: 0 }], 420, 60);
      A(fl, [{ transform: 'none', opacity: 1 }, { transform: 'translate(-18px, 30px) rotate(-62deg)', opacity: 0.9 }], 520, 120);
      A(fr, [{ transform: 'none', opacity: 1 }, { transform: 'translate(18px, 30px) rotate(62deg)', opacity: 0.9 }], 520, 140);
    } else if (t === 1) {
      A(bow, [{ transform: 'none', opacity: 1 }, { transform: 'translate(-30px, -150px) rotate(-50deg)', opacity: 0 }], 620);
      A(lid, [{ transform: 'none', opacity: 1 }, { transform: 'translate(10px, -60px) rotate(8deg)', opacity: 1, offset: 0.3 }, { transform: 'translate(90px, -230px) rotate(38deg)', opacity: 0 }], 720, 40, 'cubic-bezier(.2,.6,.4,1)');
    } else if (t === 2) {
      A(bow, [{ transform: 'none', opacity: 1 }, { transform: 'translateY(-40px) scale(1.7) rotate(200deg)', opacity: 0 }], 700);
      A(lid, [{ transform: 'none', opacity: 1 }, { transform: 'translateY(-70px) rotate(-6deg)', opacity: 1, offset: 0.45 }, { transform: 'translate(-40px, -190px) rotate(-16deg)', opacity: 0 }], 1100, 160, 'ease-out');
      A(rays, [{ opacity: 0, transform: 'scale(.4)' }, { opacity: 0.9, transform: 'scale(1)' }], 700, 240);
    } else {
      A(bow, [{ transform: 'none', opacity: 1 }, { transform: 'translateY(-110px) scale(.25)', opacity: 0 }], 620);
      A(lid, [{ transform: 'none', opacity: 1 }, { transform: 'translateY(-210px) rotate(4deg)', opacity: 0 }], 900, 220, 'ease-in-out');
      const petal = (deg: number): Keyframe[] => [{ transform: 'none' }, { transform: `rotate(${deg * 1.12}deg)`, offset: 0.7 }, { transform: `rotate(${deg}deg)` }];
      A(fl, petal(-84), 900, 520, 'cubic-bezier(.3,.6,.4,1)');
      A(fr, petal(84), 900, 540, 'cubic-bezier(.3,.6,.4,1)');
      A(pillar, [{ opacity: 0, transform: 'scaleY(0)' }, { opacity: 1, transform: 'scaleY(1)' }], 700, 520);
      A(rays, [{ opacity: 0, transform: 'scale(.4)' }, { opacity: 1, transform: 'scale(1)' }], 900, 640);
    }
    A(mouth, [{ opacity: 0 }, { opacity: 1 }], 200, t === 1 ? 140 : 260);
    if (t < 2) A(rays, [{ opacity: 0, transform: 'scale(.5)' }, { opacity: 0.55, transform: 'scale(1)' }], 600, 200);
    s.at(t < 2 ? 200 : 640, () => s.anim(rays, [{ rotate: '0deg' }, { rotate: '360deg' }], { d: 18000, it: 0, easing: 'linear' }));
  });
  // The server said yes: what it holds rises; the thanks; Continue.
  s.cue('loot', () => {
    s.set(titles[0], { op: 0 }); s.set(titles[1], { op: 1 });
    s.anim(loot, [{ transform: 'translateY(60px) scale(.3)', opacity: 0 }, { transform: 'translateY(-8px) scale(1.08)', opacity: 1, offset: 0.7 }, { transform: 'none', opacity: 1 }], { d: 520 + t * 60, easing: 'cubic-bezier(.2,.8,.3,1)' });
    if (cnt >= 0) s.count(cnt, 0, c.light, 500 + t * 220, 120);
    const at = 700 + t * 150;
    s.anim(gos[0], [{ opacity: 0, scale: '.5' }, { opacity: 1, scale: '1.1', offset: 0.6 }, { opacity: 1, scale: '1' }], { d: 380, dl: at, easing: 'ease-out', fill: 'backwards' });
    s.tap(at, goR2, true);
  });
  // Opened already (another phone) or it could not be opened now.
  s.cue('gone', () => {
    s.set(titles[0], { op: 0 }); s.set(titles[2], { op: 1 });
    s.anim(gos[1], [{ opacity: 0, scale: '.5' }, { opacity: 1, scale: '1.1', offset: 0.6 }, { opacity: 1, scale: '1' }], { d: 380, easing: 'ease-out' });
    s.tap(0, goR2, true);
  });
  s.data.start = 'in';

  // 4. Play it.
  const canvas = document.createElement('canvas');
  canvas.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;pointer-events:none';
  c.root.append(canvas);
  const sp = sparks(canvas, c.colors);
  let ended = false, opened: boolean | null = null, played: Played | null = null;
  const on = (e: MomentEvent) => {
    if (ended) return;
    if (e.n === 'ok') { c.onClose(!!opened); return; }
    if (e.n === 'handed') { c.me?.wave(1300); sfx.whoosh(); return; }
    if (e.n === 'landed') { sfx.tap(0.15, t); haptic(10 + t * 4); return; }
    if (e.n === 'tap') {
      const n = e.c ?? 1;
      void c.open().then((ok) => { opened = ok; });
      haptic(8 + t * 3);
      if (n < need) { sfx.tap(n / need, t); return; }
      sfx.open(t >= 2 ? t - 1 : 0, t);
      haptic(t >= 2 ? 30 : 18);
      sp.burst(gx, gy, [16, 24, 34, 46][t], 0.8 + t * 0.1);
      void c.open().then(async (ok) => {
        opened = ok;
        if (ended) return;
        if (!ok) { played?.cue('gone'); return; }
        await new Promise((res) => setTimeout(res, [360, 380, 620, 1100][t]));
        if (ended) return;
        played?.cue('loot');
        sfx.pop(0, t >= 2); setTimeout(() => sfx.shimmer(), 160);
        sp.burst(gx, gy - GW * 0.2, [14, 20, 28, 36][t], 0.9);
        window.setTimeout(() => { if (!ended) { c.me?.cheer(1900); c.me?.face('star', 1900); } }, 120);
      });
    }
  };
  await ready(pics, 2500);
  try { played = await play(s, on); } catch { sp.stop(); canvas.remove(); return null; }
  c.me?.show(from, 0, walk);
  return {
    close() {
      if (ended) return Promise.resolve();
      ended = true;
      sp.stop();
      c.me?.hide(0, 200);
      return played!.end(220).then(() => canvas.remove());
    },
  };
}
