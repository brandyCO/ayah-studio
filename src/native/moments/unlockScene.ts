// The unlock moments (the shop's stall, the room's door, the wardrobe's doors) as the phone's own scene built from
// their data (docs/native.md: never read from a hidden web moment). The layout is unlock.css written out as numbers;
// each drawing of the piece comes from its own SVG (unlock.ts `unlockArt`), the card is drawn here from its words.
// The phone plays the night sky, the piece popping in dark, the silhouette lifting, the doors swinging open about their
// hinges, the lanterns lighting one by one, the warm sky, the turning rays and the card rising. The character is the
// stage's (it walks in, hops, leans in to look and cheers); the sparks too. The page plays only sounds and feelings.
import { popIn, holdPage, momentLight } from '../../ui/juice';
import { sfx } from '../../ui/sfx';
import { haptic } from '../../ui/dom';
import { rewardPalette } from '../../ui/theme';
import { dir } from '../../i18n';
import type { Reveal } from '../../data/reveal';
import type { UnlockPart } from '../../ui/unlock';
import { Scene, argb, drawCanvas, play, ready, want, type MomentEvent, type Played } from '../moment';
import * as stage from '../stage';
import { stageActor } from '../stageActor';
import { cText, cssBox, cssText, paintBox, cssCol, svgCanvas, tok, type Txt } from './draw';
import { sp } from '../tokens';

export interface UnlockMoment {
  k: Reveal;
  art: { parts: UnlockPart[]; glows: [number, number][] };
  figure: string | null;
  words: { kicker: string; title: string; text: string; go: string; later: string; next: string | null };
}
export type UnlockAnswer = 'go' | 'later' | 'next';

const SKY: Record<Reveal, [number, string][]> = {
  shop: [[0, '#5b3fbf'], [0.38, '#9a63c9'], [0.78, '#ffb98a'], [1, '#ffd9a8']],
  room: [[0, '#3a3f74'], [0.45, '#a0617a'], [0.85, '#ffbf8a'], [1, '#ffdfae']],
  wardrobe: [[0, '#2f6c8f'], [0.4, '#6fb5c9'], [0.85, '#ffd6b0'], [1, '#ffe9c9']],
};
const GLOW_W: Record<Reveal, number> = { shop: 0.26, room: 0.9, wardrobe: 0.86 };
const PIVOT: Record<string, number> = { 'ul-door': 1 / 3, 'ul-dl': 0.26, 'ul-dr': 0.74 };
const SPRING = 'cubic-bezier(.2, 1.25, .4, 1)';
const G = 24;

/** Plays it; null when the phone could not (nothing is shown then), else the button tapped. */
export async function playUnlockScene(m: UnlockMoment): Promise<UnlockAnswer | null> {
  try { return await run(m); } catch (e) { console.warn('[w] unlock moment', e); return null; }
}

async function run(c: UnlockMoment): Promise<UnlockAnswer | null> {
  const SC = Math.min(3, window.devicePixelRatio || 1);
  const { k } = c;
  const W = innerWidth, H = innerHeight, vmin = Math.min(W, H) / 100;
  const rtl = dir() === 'rtl', sg = rtl ? -1 : 1;
  const dark = matchMedia('(prefers-color-scheme: dark)').matches;
  const P = rewardPalette();
  const pics: number[] = [];
  const pic = (key: string, make: () => HTMLCanvasElement | Promise<HTMLCanvasElement | null> | null) => { const i = want(key, make); pics.push(i); return i; };

  // ---- unlock.css as numbers
  const stTop = Math.max(0.05 * H, 0), stH = 0.52 * H;
  const fw = 120 * vmin, fh = 0.09 * stH, fx = (W - fw) / 2, fy = stTop + stH - fh;
  const SW = Math.min(76 * vmin, 400), sx = W / 2 - 0.38 * SW, sy = stTop + 0.94 * stH - SW;
  const A = Math.min(36 * vmin, 190), aStart = Math.max(0.04 * W, W / 2 - SW * 0.78);
  const ax = rtl ? W - aStart - A : aStart, ay = stTop + 0.96 * stH - A;
  const RW = 2.2 * SW;

  // ---- the card, from unlock.css itself (tokens.ts): .ul-card, .ul-kicker, .ul-title, .ul-text, .ul-next, the brand button
  const CW = Math.min(W - 32, 520);
  const bCard = cssBox('ul-card'), [pT, pR, pB, pL] = bCard.p ?? [22, 18, 14, 18], CR = typeof bCard.r === 'number' ? bCard.r : 28;
  const inner = CW - pL - pR, gap = sp(2);
  const ink = cssCol(tok('text'), dark ? '#e6ebe8' : '#1f2328');
  const tK = cssText('ul-kicker', ['ul-card']), tT = cssText('ul-title', ['ul-card']), tB = cssText('ul-text', ['ul-card']);
  const tN = cssText('ul-next'), bN = cssBox('ul-next');
  const bGo = cssBox('primary brand-btn ul-go'), tGo = cssText('primary brand-btn ul-go');
  const bLa = cssBox('chip ul-later'), tLa = cssText('chip ul-later');
  const kick = cText(c.words.kicker.toLocaleUpperCase(), tK, '#6c5ce7', inner, rtl);
  const title = cText(c.words.title, tT, ink, inner, rtl);
  const body = cText(c.words.text, tB, ink, inner, rtl);
  const nP = bN.p ?? [6, 12, 6, 12], goP = bGo.p ?? [15, 18, 15, 18], laP = bLa.p ?? [9, 16, 9, 16];
  const nextT = c.words.next ? cText(c.words.next, tN, '#5b3fbf', inner - nP[1] - nP[3], rtl) : null;
  const goT = cText(c.words.go, tGo, '#ffffff', inner - goP[1] - goP[3], rtl);
  const laterT = cText(c.words.later, tLa, ink, inner - laP[1] - laP[3], rtl);
  const nextW = nextT ? nextT.w + nP[1] + nP[3] : 0, nextH = nextT ? nextT.h + nP[0] + nP[2] : 0;
  const goW = Math.min(inner, 360), goH = goT.h + goP[0] + goP[2];
  const laterW = laterT.w + laP[1] + laP[3], laterH = Math.max(tok('tap', 'n') || 44, laterT.h + laP[0] + laP[2]);
  const rows: [Txt | null, number, number][] = [[kick, kick.w, kick.h], [title, title.w, title.h], [body, body.w, body.h]];
  if (nextT) rows.push([null, nextW, nextH]);
  let y = pT;
  const at: number[] = [];
  for (const [, , h] of rows) { at.push(y); y += h + gap; }
  const goY = y + 6; y = goY + goH + gap;
  const laterY = y; y += laterH;
  const CH = y + pB;
  const cx0 = (W - CW) / 2, cy0 = H - 20 - CH;
  const cardP = pic(`ul-card|${k}|${c.words.title}|${c.words.next ?? ''}|${Math.round(CW)}|${dark ? 1 : 0}|${P.deep}|${SC}|${rtl ? 1 : 0}`, async () => {
    const ims = await Promise.all([kick, title, body, nextT, goT, laterT].map((x) => x?.draw(SC) ?? null));
    return drawCanvas(CW + 2 * G, CH + 2 * G, SC, (g) => {
      g.save();
      if (bCard.sh) { g.shadowColor = cssCol(bCard.sh[2]); g.shadowBlur = bCard.sh[1] * SC; g.shadowOffsetY = bCard.sh[0] * SC; }
      paintBox(g, { r: CR, bg: bCard.bg, edge: bCard.edge }, G, G, CW, CH, dark ? `hsl(${P.hue} 30% 10%)` : '#ffffff');
      g.restore();
      const put = (im: HTMLCanvasElement | null, t: Txt | null, x: number, yy: number) => { if (im && t) g.drawImage(im, x, yy, t.w, t.h); };
      put(ims[0], kick, G + (CW - kick.w) / 2, G + at[0]);
      put(ims[1], title, G + (CW - title.w) / 2, G + at[1]);
      put(ims[2], body, G + (CW - body.w) / 2, G + at[2]);
      if (nextT) {
        const nx = G + (CW - nextW) / 2, ny = G + at[3];
        paintBox(g, { ...bN, r: nextH / 2 }, nx, ny, nextW, nextH, '#efeaff');
        put(ims[3], nextT, nx + nP[3], ny + nP[0]);
      }
      const gx = G + (CW - goW) / 2, gy = G + goY;
      paintBox(g, bGo, gx, gy, goW, goH, P.deep);
      put(ims[4], goT, gx + (goW - goT.w) / 2, gy + (goH - goT.h) / 2);
      put(ims[5], laterT, G + (CW - laterT.w) / 2, G + laterY + (laterH - laterT.h) / 2);
    });
  });

  // ---- the pictures: each drawing of the piece, the floor dark and lit
  const partP = c.art.parts.map((p) => pic(`ul|${k}|${p.cls}|${Math.round(SW * SC)}`, () => svgCanvas(SW, SW, '0 0 300 300', p.svg, SC)));
  const floor = (col: string) => pic(`ul-floor|${col}|${Math.round(fw)}`, () => drawCanvas(fw, fh, 1, (g) => {
    g.fillStyle = col;
    g.beginPath();
    g.moveTo(0, fh);
    g.ellipse(fw / 2, fh, fw / 2, fh, 0, Math.PI, 2 * Math.PI);
    g.closePath(); g.fill();
  }));
  const pFd = floor(cssCol(cssBox('ul-floor', ['ul']).bg, '#2b2350')), pFl = floor(cssCol(cssBox('ul-floor', [`ul k-${k} lit`]).bg, '#e9b77c'));

  // ---- the scene
  const s = new Scene(W, H);
  const R = s.rec.bind(s);
  s.layer({ k: 1, c: '#ff191433', x: 0, y: 0, w: W, h: H });
  const sky = s.layer({ k: 4, an: 180, st: [[0, '#ff141030'], [0.6, '#ff2a2156'], [1, '#ff3b2d6e']], x: 0, y: 0, w: W, h: H, op: 0 });
  const warm = s.layer({ k: 4, an: 180, st: SKY[k].map(([o, col]) => [o, argb(col)] as [number, string]), x: 0, y: 0, w: W, h: H, op: 0 });
  const stars = ([[0.14, 0.12, 1], [0.78, 0.08, 0.7], [0.62, 0.22, 0.5]] as const).map(([px, py, k2]) => {
    const z = 4 * k2;
    return s.layer({ k: 3, st: [[0, '#ffffffff'], [0.7, '#ffffffff'], [1, '#00ffffff']], cx: 0.5, cy: 0.5, rx: 0.5, ry: 0.5, x: px * W + 2 - z / 2, y: py * H + 2 - z / 2, w: z, h: z, op: 0 });
  });
  s.layer({ i: pFd, x: fx, y: fy, w: fw, h: fh });
  const fl = s.layer({ i: pFl, x: fx, y: fy, w: fw, h: fh, op: 0 });
  const scene = s.layer({ k: 1, c: '#00000000', x: sx, y: sy, w: SW, h: SW, op: 0 });
  const rays = s.layer({ k: 5, c: '#47ffffff', sp: 22.5, wd: 6, st: [[0, '#ff000000'], [0.08, '#ff000000'], [0.46, '#00000000']],
    x: SW / 2 - RW / 2, y: 0.46 * SW - RW / 2, w: RW, h: RW, p: scene, op: 0 });
  const gw = GLOW_W[k] * SW;
  const glowAt = c.art.glows.map(([px, py]) => [px / 100 * SW, py / 100 * SW] as const);
  const glow = glowAt.map(([gx, gy]) => s.layer({ k: 3, st: [[0, '#f2ffecaa'], [0.18, '#f2ffecaa'], [0.42, '#73ffd678'], [0.7, '#00ffd678']],
    cx: 0.5, cy: 0.5, rx: 0.707, ry: 0.707, x: gx - gw / 2, y: gy - gw / 2, w: gw, h: gw, p: scene, op: 0 }));
  const BL = SW * 1.4;
  const bloom = s.layer({ k: 3, st: [[0, '#fffff4d6'], [0.25, '#b3ffd36b'], [0.6, '#00ffb53d']], cx: 0.5, cy: 0.5, rx: 0.5, ry: 0.5, x: (SW - BL) / 2, y: (SW - BL) / 2, w: BL, h: BL, p: scene, op: 0 });
  const L = c.art.parts.map((p, i) => ({ cls: p.cls, l: s.layer({ i: partP[i], x: 0, y: 0, w: SW, h: SW, p: scene, ox: PIVOT[p.cls] ?? 0.5, op: p.cls === 'ul-lamps' ? 0.25 : 1 }) }));
  const part = (cls: string) => L.find((x) => x.cls === cls)?.l ?? -1;
  const card = s.layer({ i: cardP, x: cx0 - G, y: cy0 - G, w: CW + 2 * G, h: CH + 2 * G, op: 0 });
  const skip = s.region(null, ['end'], 'skip', true);
  const rGo = s.region([cx0 + (CW - goW) / 2 - 4, cy0 + goY - 4, goW + 8, goH + 8], [], 'go', false, true);
  const rLater = s.region([cx0 + (CW - laterW) / 2 - 4, cy0 + laterY - 4, laterW + 8, laterH + 8], [], 'later', false, true);
  const rNext = nextT ? s.region([cx0 + (CW - nextW) / 2 - 4, cy0 + at[3] - 4, nextW + 8, nextH + 8], [], 'next', false, true) : -1;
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
  s.own.push(...pics);

  // ---- played: sounds, sparks and the character's feelings answer the beats
  const me = stageActor('ul-actor', c.figure, A);
  const sid = stage.stageOn() ? stage.stageId() : 0;
  const spark = (x: number, yy: number, n: number, power: number) => { if (sid) stage.call('sparksDo', { id: sid, a: 'burst', x, y: yy, n, power }); };
  const ccx = sx + SW / 2, ccy = sy + SW / 2;
  let ended = false, played: Played | null = null;
  let done!: (r: UnlockAnswer) => void;
  const finished = new Promise<UnlockAnswer>((r) => { done = r; });
  const close = (r: UnlockAnswer) => {
    if (ended) return;
    ended = true;
    window.removeEventListener('hashchange', back);
    document.removeEventListener('keydown', onKey);
    if (sid) stage.call('sparksDo', { id: sid, a: 'off', ms: 200 });
    me?.hide(0, 200);
    holdPage(false);
    void (played?.end(220) ?? Promise.resolve()).then(() => done(r));
  };
  const back = () => close('later');
  const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') { e.preventDefault(); close('later'); } };
  const on = (e: MomentEvent) => {
    if (ended) return;
    const [n, a] = e.n.split(':');
    if (n === 'w1') { sfx.whoosh(); me?.hop(0.25); }
    else if (n === 'h2') me?.hop(0.25);
    else if (n === 'lean') { me?.lean(sg); me?.face('wow', 900); sfx.tap(0.4, 1); }
    else if (n === 'lit') { sfx.open(1, k === 'shop' ? 1 : k === 'room' ? 2 : 3); haptic(18); spark(ccx, ccy, 40, 0.8); }
    else if (n === 'g') { sfx.pop(Number(a)); const b = glowAt[Number(a)]; if (b) spark(sx + b[0], sy + b[1], 12, 0.4); }
    else if (n === 'cheer') { me?.cheer(1800); me?.face('happy', 2400); sfx.shimmer(); }
    else if (n === 'skipped') me?.face('happy', 0);
    else if (n === 'go' || n === 'later' || n === 'next') close(n);
  };
  if (sid) stage.call('sparks', { id: sid, rect: { x: 0, y: 0, w: W, h: H }, dpr: stage.dpr(), lite: momentLight(),
    colors: ['cssCol(255,236,170,1)', 'cssCol(255,214,120,1)', 'cssCol(255,255,255,1)'].map((x) => stage.argb(x)) });
  me?.place({ x: ax + scrollX, y: ay + scrollY, w: A, h: A });
  await ready(pics, 2500);
  try { played = await play(s, on); } catch {
    if (sid) stage.call('sparksDo', { id: sid, a: 'off', ms: 0 });
    me?.hide(0, 0);
    return null;
  }
  // The character walks in from the side.
  me?.show(1.2 * A * sg, 300, 1000);
  window.addEventListener('hashchange', back);
  document.addEventListener('keydown', onKey);
  holdPage(true);
  return finished;
}
