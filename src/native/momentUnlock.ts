// The unlock moments played by the phone (moment.ts; the web version is unlock.ts, which builds the screen and hands
// it here): the shop's stall, the room's door, the wardrobe's doors. The screen is laid out once, unseen, at its end
// state and drawn into pictures (each drawing of the piece, the card); the phone plays the walk-in, the dark piece
// coming alive (the silhouette lifting, the doors swinging open about their hinges, the lanterns lighting one by one,
// the warm sky, the turning rays) and the card rising. The character is the native stage's; the sparks too.
import { popIn } from '../ui/juice';
import { sfx } from '../ui/sfx';
import { haptic } from '../ui/dom';
import { sparks } from '../ui/sparks';
import type { Reveal } from '../data/reveal';
import type { StageActor } from './stageActor';
import { sheet } from './domPicture';
import { Scene, argb, drawCanvas, play, ready, svgCanvas, want, type MomentEvent, type Played } from './moment';
import './moment.css';

export interface UnlockCtx {
  d: HTMLDialogElement; stage: HTMLElement; scene: HTMLElement; card: HTMLElement; k: Reveal; me: StageActor;
  go: HTMLElement; later: HTMLElement; next: HTMLElement;
  /** A button was tapped (`go`, `later`, `next`). */
  onTap(n: 'go' | 'later' | 'next'): void;
}
export interface UnlockNative { close(): Promise<void> }

const SKY: Record<Reveal, [number, string][]> = {
  shop: [[0, '#5b3fbf'], [0.38, '#9a63c9'], [0.78, '#ffb98a'], [1, '#ffd9a8']],
  room: [[0, '#3a3f74'], [0.45, '#a0617a'], [0.85, '#ffbf8a'], [1, '#ffdfae']],
  wardrobe: [[0, '#2f6c8f'], [0.4, '#6fb5c9'], [0.85, '#ffd6b0'], [1, '#ffe9c9']],
};
const SPRING = 'cubic-bezier(.2, 1.25, .4, 1)';
const G = 16;

/** Plays it natively; null when it cannot (the caller plays the web one). */
export async function nativeUnlock(c: UnlockCtx): Promise<UnlockNative | null> {
  c.d.classList.add('nm-measure', 'up', 'lit', 'done');
  c.card.classList.add('in');
  c.scene.querySelectorAll('.ul-glow').forEach((g) => g.classList.add('on'));
  try {
    return await build(c);
  } catch {
    c.d.classList.remove('nm-measure', 'up', 'lit', 'done');
    c.card.classList.remove('in');
    c.scene.querySelectorAll('.ul-glow').forEach((g) => g.classList.remove('on'));
    return null;
  }
}

async function build(c: UnlockCtx): Promise<UnlockNative | null> {
  const SC = Math.min(3, window.devicePixelRatio || 1);
  const { d, k } = c;
  const W = innerWidth, H = innerHeight;
  const rtl = document.documentElement.dir === 'rtl' ? -1 : 1;
  const r = (x: Element) => x.getBoundingClientRect();
  const sceneR = r(c.scene), cardR = r(c.card);
  const raysR = r(c.scene.querySelector('.ul-rays')!);
  const glowEls = [...c.scene.querySelectorAll<HTMLElement>('.ul-glow')];
  const glowR = glowEls.map(r);
  const floorEl = d.querySelector<HTMLElement>('.ul-floor')!;
  const floorR = r(floorEl);
  const floorLit = getComputedStyle(floorEl).backgroundColor;
  d.classList.remove('lit');
  const floorDark = getComputedStyle(floorEl).backgroundColor;
  d.classList.add('lit');
  const starR = [...d.querySelectorAll('.ul-sky i')].map(r);
  const parts = [...c.scene.querySelectorAll<HTMLElement>('.ul-l')];
  const btn = (e: HTMLElement) => (e.hidden ? null : r(e));
  const goR = btn(c.go), laterR = btn(c.later), nextR = btn(c.next);

  // 1. Pictures: each drawing of the piece (from its SVG), the card (one drawing of the page, any language).
  const SW = sceneR.width, SH = sceneR.height;
  const key = `ul|${k}|${Math.round(SW * SC)}`;
  const partPic = parts.map((p, i) => want(`${key}|${i}`, () => {
    const svg = p.querySelector('svg')!.outerHTML.replace(/\spreserveAspectRatio="[^"]*"/, '');
    return svgCanvas(svg, SW, SH, SC);
  }));
  const cardSheet = sheet([{ el: c.card, w: cardR.width + 2 * G, h: cardR.height + 2 * G, top: G,
    root: { borderRadius: getComputedStyle(c.card).borderRadius, boxShadow: getComputedStyle(c.card).boxShadow, opacity: '1', translate: 'none', transform: 'none', marginLeft: `${G}px`, width: `${cardR.width}px`, position: 'relative', left: '0', right: '0', top: '0', bottom: 'auto' } }], SC);
  const cardPic = want(`ul-card|${Math.random()}!`, async () => (await cardSheet).canvas);
  const floor = (col: string) => drawCanvas(floorR.width, floorR.height, 1, (g) => {
    g.fillStyle = col;
    g.beginPath();
    g.moveTo(0, floorR.height);
    g.ellipse(floorR.width / 2, floorR.height, floorR.width / 2, floorR.height, 0, Math.PI, 2 * Math.PI);
    g.closePath(); g.fill();
  });
  const pFloorDark = want(`ul-floor|${floorDark}|${Math.round(floorR.width)}`, () => floor(floorDark));
  const pFloorLit = want(`ul-floor|${floorLit}|${Math.round(floorR.width)}`, () => floor(floorLit));

  // 2. The scene.
  const s = new Scene(W, H);
  s.own.push(cardPic);
  const R = s.rec.bind(s);
  s.layer({ k: 1, c: '#ff191433', x: 0, y: 0, w: W, h: H });
  const sky = s.layer({ k: 4, an: 180, st: [[0, '#ff141030'], [0.6, '#ff2a2156'], [1, '#ff3b2d6e']], x: 0, y: 0, w: W, h: H, op: 0 });
  const warm = s.layer({ k: 4, an: 180, st: SKY[k].map(([o, col]) => [o, argb(col)] as [number, string]), x: 0, y: 0, w: W, h: H, op: 0 });
  const stars = starR.map((b) => s.layer({ k: 3, st: [[0, '#ffffffff'], [0.7, '#ffffffff'], [1, '#00ffffff']], cx: 0.5, cy: 0.5, rx: 0.5, ry: 0.5, x: b.left, y: b.top, w: b.width, h: b.height, op: 0 }));
  const fd = s.layer({ i: pFloorDark, x: floorR.left, y: floorR.top, w: floorR.width, h: floorR.height });
  const fl = s.layer({ i: pFloorLit, x: floorR.left, y: floorR.top, w: floorR.width, h: floorR.height, op: 0 });
  void fd;
  const scene = s.layer({ k: 1, c: '#00000000', x: sceneR.left, y: sceneR.top, w: SW, h: SH, op: 0 });
  const rays = s.layer({ k: 5, c: '#47ffffff', sp: 22.5, wd: 6, st: [[0, '#ff000000'], [0.08, '#ff000000'], [0.46, '#00000000']],
    x: raysR.left - sceneR.left, y: raysR.top - sceneR.top, w: raysR.width, h: raysR.height, p: scene, op: 0 });
  const glow = glowR.map((b) => s.layer({ k: 3, st: [[0, '#f2ffecaa'], [0.18, '#f2ffecaa'], [0.42, '#73ffd678'], [0.7, '#00ffd678']],
    cx: 0.5, cy: 0.5, rx: 0.707, ry: 0.707, x: b.left - sceneR.left, y: b.top - sceneR.top, w: b.width, h: b.height, p: scene, op: 0 }));
  // A warm bloom behind the piece the moment it comes alive (the web's flare).
  const BL = SW * 1.4;
  const bloom = s.layer({ k: 3, st: [[0, '#fffff4d6'], [0.25, '#b3ffd36b'], [0.6, '#00ffb53d']], cx: 0.5, cy: 0.5, rx: 0.5, ry: 0.5, x: (SW - BL) / 2, y: (SH - BL) / 2, w: BL, h: BL, p: scene, op: 0 });
  const pivot: Record<string, number> = { 'ul-door': 1 / 3, 'ul-dl': 0.26, 'ul-dr': 0.74 };
  const L = parts.map((p, i) => {
    const cls = [...p.classList].find((x) => x !== 'ul-l') ?? '';
    return { cls, l: s.layer({ i: partPic[i], x: 0, y: 0, w: SW, h: SH, p: scene, ox: pivot[cls] ?? 0.5, op: cls === 'ul-lamps' ? 0.25 : 1 }) };
  });
  const part = (cls: string) => L.find((x) => x.cls === cls)?.l ?? -1;
  const card = s.layer({ i: cardPic, x: cardR.left - G, y: cardR.top - G, w: cardR.width + 2 * G, h: cardR.height + 2 * G, op: 0 });
  const skip = s.region(null, ['end'], 'skip', true);
  const pad = (b: DOMRect) => [b.left - 4, b.top - 4, b.width + 8, b.height + 8];
  const rGo = goR ? s.region(pad(goR), [], 'go', false, true) : -1;
  const rLater = laterR ? s.region(pad(laterR), [], 'later', false, true) : -1;
  const rNext = nextR ? s.region(pad(nextR), [], 'next', false, true) : -1;
  const buttonsOn = () => { s.tap(0, skip, false); for (const g of [rGo, rLater, rNext]) if (g >= 0) s.tap(0, g, true); };

  const lit = () => {
    s.anim(warm, [{ opacity: 0 }, { opacity: 1 }], { d: 900, easing: 'ease' });
    for (const st of stars) s.anim(st, [{ opacity: 0.7 }, { opacity: 0 }], { d: 900 });
    s.anim(fl, [{ opacity: 0 }, { opacity: 1 }], { d: 900, easing: 'ease' });
    const sil = part('ul-sil');
    if (sil >= 0) s.anim(sil, [{ opacity: 1 }, { opacity: 0 }], { d: 550, easing: 'ease' });
    const hole = part('ul-hole');
    if (hole >= 0) s.anim(hole, [{ opacity: 1 }, { opacity: 0 }], { d: 500, dl: 150, easing: 'ease', fill: 'backwards' });
    const lamps = part('ul-lamps');
    if (lamps >= 0) s.anim(lamps, [{ opacity: 0.25 }, { opacity: 1 }], { d: 300, dl: 100, fill: 'backwards' });
    // Doors swing out towards the viewer: seen from the front, they narrow about their hinges.
    const door = (cls: string, cos: number, dl: number) => {
      const l = part(cls);
      if (l >= 0) s.anim(l, [{ transform: 'scale(1, 1)' }, { transform: `scale(${cos}, 1)` }], { d: 1000, dl, easing: SPRING, fill: 'backwards' });
    };
    door('ul-door', 0.21, 0); door('ul-dl', 0.17, 0); door('ul-dr', 0.17, 80);
    s.anim(rays, [{ opacity: 0 }, { opacity: 1 }], { d: 1000, dl: 200, easing: 'ease', fill: 'backwards' });
    s.anim(rays, [{ transform: 'rotate(0deg)' }, { transform: 'rotate(360deg)' }], { d: 50000, it: 0, easing: 'linear' });
    s.anim(bloom, [{ opacity: 0, transform: 'scale(.3)' }, { opacity: 1, transform: 'scale(1)', offset: 0.35 }, { opacity: 0, transform: 'scale(1.15)' }], { d: 1100, easing: 'ease-out' });
    glow.forEach((g, i) => {
      const dl = k === 'shop' ? i * 140 : 0;
      s.anim(g, [{ opacity: 0 }, { opacity: 1 }], { d: 600, dl, easing: 'ease', fill: 'backwards' });
      s.anim(g, [{ transform: 'scale(.4)' }, { transform: 'scale(1)' }], { d: 800, dl, easing: 'cubic-bezier(.2, 1.3, .4, 1)', fill: 'backwards' });
      if (k === 'shop') s.ev(dl, `g:${i}`);
    });
    s.ev(0, 'lit');
    s.hap(0, [18]);
  };

  s.cue('in', () => {
    s.anim(sky, [{ opacity: 0 }, { opacity: 1 }], { d: 500, easing: 'ease' });
    for (const st of stars) s.anim(st, [{ opacity: 0 }, { opacity: 0.7 }], { d: 500 });
    s.at(120, () => popIn(R(scene), { stiffness: 160, damping: 15 }));
    s.ev(340, 'w1');
    s.ev(720, 'h2');
    s.ev(1340, 'lean');
    s.hap(1340, [6]);
    s.go(1680, 'lit', 0, 'tl');
    s.ev(2000, 'cheer');
    s.go(2350, 'card', 0, 'tl');
  });
  s.cue('lit', lit);
  s.cue('card', () => { popIn(R(card), { stiffness: 190, damping: 17 }); buttonsOn(); s.ev(0, 'done'); });
  // A tap before the end: everything at its end at once.
  s.cue('end', () => {
    s.set(sky, { op: 1 }); s.set(scene, { op: 1, sx: 1, sy: 1 }); s.set(card, { op: 1, sx: 1, sy: 1 });
    s.set(warm, { op: 1 }); s.set(fl, { op: 1 });
    for (const st of stars) s.set(st, { op: 0 });
    for (const [cls, v] of [['ul-sil', { op: 0 }], ['ul-hole', { op: 0 }], ['ul-lamps', { op: 1 }], ['ul-door', { sx: 0.21 }], ['ul-dl', { sx: 0.17 }], ['ul-dr', { sx: 0.17 }]] as const) {
      const l = part(cls);
      if (l >= 0) s.set(l, v);
    }
    s.set(rays, { op: 1 });
    s.anim(rays, [{ transform: 'rotate(0deg)' }, { transform: 'rotate(360deg)' }], { d: 50000, it: 0, easing: 'linear' });
    for (const g of glow) s.set(g, { op: 1, sx: 1, sy: 1 });
    buttonsOn();
    s.ev(0, 'skipped');
  }, { cancel: ['tl'], fin: true });
  s.data.start = 'in';

  // 3. Play it.
  const canvas = document.createElement('canvas');
  canvas.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;pointer-events:none';
  d.append(canvas);
  const fx = sparks(canvas, ['rgba(255,236,170,1)', 'rgba(255,214,120,1)', 'rgba(255,255,255,1)']);
  const cx = sceneR.left + SW / 2, cy = sceneR.top + SH * 0.5;
  const me = c.me;
  let ended = false;
  const on = (e: MomentEvent) => {
    const [n, a] = e.n.split(':');
    if (n === 'w1') { sfx.whoosh(); me.hop(0.25); }
    else if (n === 'h2') me.hop(0.25);
    else if (n === 'lean') { me.lean(rtl); me.face('wow', 900); sfx.tap(0.4, 1); }
    else if (n === 'lit') { sfx.open(1, k === 'shop' ? 1 : k === 'room' ? 2 : 3); haptic(18); fx.burst(cx, cy, 40, 0.8); }
    else if (n === 'g') { sfx.pop(Number(a)); const b = glowR[Number(a)]; if (b) fx.burst(b.left + b.width / 2, b.top + b.height / 2, 12, 0.4); }
    else if (n === 'cheer') { me.cheer(1800); me.face('happy', 2400); sfx.shimmer(); }
    else if (n === 'skipped') me.face('happy', 0);
    else if (!ended && (n === 'go' || n === 'later' || n === 'next')) c.onTap(n);
  };
  await ready([...partPic], 1200);
  let played: Played;
  try { played = await play(s, on); } catch { canvas.remove(); return null; }
  // The character walks in from the side.
  me.show(-1.2 * r(me.el).width * rtl, 300, 1000);
  return {
    close() {
      if (ended) return Promise.resolve();
      ended = true;
      fx.stop();
      me.hide(0, 200);
      return played.end(220).then(() => canvas.remove());
    },
  };
}
