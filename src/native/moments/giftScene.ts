// A friend's gift, opened, as the phone's own scene built from its data (docs/native.md: a moment is a scene built
// from its data, never read from a hidden web moment). The sender's character is the stage's (it walks in and cheers);
// here the rest: the sky of the gift's tier, the wrapped gift carried in and handed over in an arc, the taps that shake
// it and loosen its bow, its own way of opening (twine and paper falling open, a lid popping off, a bow unravelling,
// velvet petals and a pillar of light), rays, what it holds rising out with the Light counted up, and Continue. The
// layout is giftOpen.css written out as numbers; every part of the gift is drawn once from its own SVG (giftArt.ts).
// The page plays only the sounds, the sparks (Stage), the character's feelings and the server's answer.
import { sfx } from '../../ui/sfx';
import { haptic } from '../../ui/dom';
import { holdPage, momentLight } from '../../ui/juice';
import { rewardPalette, rgba } from '../../ui/theme';
import { avatarSvg, TIER_RING } from '../../ui/rankAvatars';
import { dir } from '../../i18n';
import '../../i18n/late'; // the English strings outside the first page
import { Scene, argb, drawCanvas, play, ready, svgCanvas, want, type MomentEvent, type Played } from '../moment';
import * as stage from '../stage';
import { nFlare } from './flare';
import { stageActor, type StageActor } from '../stageActor';
import { charState } from '../../ui/charStates';
import { FONT, cText, cssBox, cssText, framedAvatar, measure, paintBox, round, shadowBox, svgCanvas as svgBox, tCol, tEm, tFont, text, type Txt } from './draw';

export interface GiftMoment {
  t: 0 | 1 | 2 | 3;
  hue: number;
  light: number;
  /** The gift's parts (SVG strings in the 200 box, giftArt.ts). */
  parts: Record<string, string>;
  colors: string[];
  /** The sender: their character, else their avatar (private: the plain disc). */
  sender: { figure: string | null; avatar: number | null; tier: number };
  /** A piece from the shop instead of Light: its name and its drawing, from data — its SVG (`fig`: a character, taller,
   *  no tile) or an avatar in its frame. */
  piece: { name: string; svg?: string; fig?: boolean; avatar?: { i: number | null; figure: string | null; frame: number } } | null;
  words: { title: string; love: string; gone: string; tap: string; more: string; go: string; cont: string; light: string; kept: string };
  /** The server: true once opened here. */
  open(): Promise<boolean>;
  /** Continue (ok = it was opened here; at = where the Light count stands, for the Light flying to its chip). */
  onClose(ok: boolean, at: DOMRect | null): void;
}

const TAPS = [1, 2, 2, 3];
const SIZE = [180, 215, 250, 285];
// The gift's parts are drawn with room round them (bows and petals swing out of the 200 box).
const PAD = 40, VB = 200 + 2 * PAD;
const fx = (f: number) => (PAD + f * 200) / VB;
const hex = (() => { let g: CanvasRenderingContext2D | null = null; return (c: string) => { g ??= document.createElement('canvas').getContext('2d')!; g.fillStyle = '#000'; g.fillStyle = c; return String(g.fillStyle); }; })();

/** Plays it; null when the phone could not (nothing is shown then), else whether it was opened here. */
export async function playGiftScene(m: GiftMoment): Promise<boolean | null> {
  try { return await run(m); } catch (e) { console.warn('[w] gift moment', e); return null; }
}

async function run(c: GiftMoment): Promise<boolean | null> {
  const SC = Math.min(3, window.devicePixelRatio || 1);
  const { t } = c;
  const W = innerWidth, H = innerHeight, rtl = dir() === 'rtl';
  const P = rewardPalette();
  const hsl = (s: number, l: number) => hex(`hsl(${c.hue} ${s}% ${l}%)`);
  const SKY: [string, string, string][] = [['#fff3dc', '#f1d6ac', '#d9b27c'], [hsl(90, 93), hsl(70, 80), hsl(55, 62)], [hsl(45, 34), hsl(50, 18), hsl(55, 10)], ['#3a2a10', '#1a1308', '#07060a']];
  const ink = ['#4a2f12', hsl(60, 20), '#ffffff', '#ffffff'][t];
  const titleInk = t === 3 ? '#f6dc93' : ink;
  const pics: number[] = [];
  const pic = (key: string, make: () => HTMLCanvasElement | Promise<HTMLCanvasElement | null> | null) => { const i = want(key, make); pics.push(i); return i; };
  const tpic = (x: Txt) => pic(x.key, () => x.draw(SC));

  // ---- the column (giftOpen.css .gm): the title, the stage, the hint, Continue; centred, 10 apart
  // giftOpen.css itself (tokens.ts): the title, the hint, the button, what comes out (the sky's radial gradient and the
  // ink of the sender's hue are made from the gift's data, as the CSS does with --h)
  const IN = [`gm t${t}`];
  const tTi = cssText('gm-title', IN), tHi = cssText('gm-hint', IN), tN = cssText('gm-n', [...IN, 'gm-loot']);
  const tPn = cssText('gm-pname', [...IN, 'gm-loot']), tLs = cssText('gm-lsub', [...IN, 'gm-loot']), bLs = cssBox('gm-lsub', [...IN, 'gm-loot']);
  const bArt = cssBox('gm-piece-art', [...IN, 'gm-loot']);
  const bGo = cssBox('primary brand-btn gm-go on', IN), tGo = cssText('primary brand-btn gm-go on', IN);
  const fsT = tTi.z || Math.max(22, Math.min(30, W * 0.064));
  const tMax = Math.min(W - 32, fsT * 22 * 0.58);
  const titleFont = tFont(tTi, fsT);
  const titles = [c.words.title, c.words.love, c.words.gone].map((x) => text(x, titleFont, titleInk, tMax, 0, rtl));
  const titleH = Math.max(...titles.map((x) => x.h));
  const hints = [c.words.tap, c.words.more].map((x) => text(x, tFont(tHi), ink, W - 32, tEm(tHi), rtl));
  const hintH = Math.max(21, ...hints.map((x) => x.h));
  const goTs = [c.words.go, c.words.cont].map((x) => cText(x, tGo, '#ffffff', W - 80, rtl));
  const gP = bGo.p ?? [12, 22, 12, 22], goW = Math.max(220, ...goTs.map((x) => x.w + gP[1] + gP[3])), goH = Math.max(52, ...goTs.map((x) => x.h + gP[0] + gP[2]));
  const sw = Math.min(W - 32, 460), sh = Math.min(H * 0.62, 480);
  const total = titleH + 10 + sh + 10 + hintH + 10 + goH;
  let y = Math.max(16, (H - total) / 2);
  const titleY = y; y += titleH + 10;
  const stX = (W - sw) / 2, stY = y; y += sh + 10;
  const hintY = y; y += hintH + 10;
  const goR = { x: (W - goW) / 2, y, w: goW, h: goH };

  // ---- the scene: the sky
  const s = new Scene(W, H);
  const sky = SKY[t];
  s.layer({ k: 1, c: argb(sky[2]), x: 0, y: 0, w: W, h: H });
  s.layer({ k: 3, st: [[0, argb(sky[0])], [0.55, argb(sky[1])], [1, argb(sky[2])]], cx: 0.5, cy: 0.58, rx: 1.2, ry: 0.8, x: 0, y: 0, w: W, h: H });
  const GW = Math.min(SIZE[t], 0.68 * Math.min(W, H));
  const gx = W / 2, gy = stY + 0.46 * sh;
  // Rays and (the velvet box) a pillar of light behind it.
  const RS = 1.5 * Math.max(W, H);
  const rays = s.layer({ k: 5, c: t === 3 ? argb('#ffd678', 0.28) : argb('#ffffff', 0.22), sp: t === 3 ? 18 : 22, wd: t === 3 ? 6 : 7,
    st: [[0, '#ff000000'], [0.49, '#00000000']], x: W / 2 - RS / 2, y: gy - RS / 2, w: RS, h: RS, op: 0 });
  // flare(stage, tier + 1, { y: the gift's middle, size: min(520, 1.2 × the stage), under: true, hold: 0 from silk up }).
  const flr = nFlare(s, pics, ([1, 2, 3, 4] as const)[t], gx, gy, Math.min(520, W * 1.2), SC, t >= 2 ? 0 : 2600);
  let pillar = -1;
  if (t === 3) {
    const pw = 150, ph = sh * 1.2, pb = stY + sh * 0.58;
    const pp = pic(`gm-pillar|${Math.round(ph)}|${SC}`, () => drawCanvas(pw, ph, SC, (g) => {
      const v = g.createLinearGradient(0, ph, 0, 0);
      v.addColorStop(0, 'rgba(255,226,150,.85)'); v.addColorStop(0.55, 'rgba(255,226,150,.25)'); v.addColorStop(1, 'rgba(255,226,150,0)');
      g.fillStyle = v; g.beginPath(); g.roundRect(0, 0, pw, ph, [60, 60, 0, 0]); g.fill();
      g.globalCompositeOperation = 'destination-in';
      const hz = g.createLinearGradient(0, 0, pw, 0);
      hz.addColorStop(0, 'rgba(0,0,0,0)'); hz.addColorStop(0.35, '#000'); hz.addColorStop(0.65, '#000'); hz.addColorStop(1, 'rgba(0,0,0,0)');
      g.fillStyle = hz; g.fillRect(0, 0, pw, ph);
    }));
    pillar = s.layer({ i: pp, x: W / 2 - pw / 2, y: pb - ph, w: pw, h: ph, ox: 0.5, oy: 1, op: 0 });
  }
  // The sender (.gm-sender: start -2 %, at the stage's bottom, min(30 %, 130 px) wide): the stage's character, or
  // their avatar carried in like the character walks.
  const senW = Math.min(sw * 0.3, 130), senH = senW * 262 / 200;
  const senX = rtl ? stX + sw * 1.02 - senW : stX - sw * 0.02;
  const me: StageActor | null = c.sender.figure ? stageActor('gm-actor', c.sender.figure, senW) : null;
  let sAv = -1;
  if (!me) {
    const A = 92;
    sAv = s.layer({ i: pic(`gm-av|${c.sender.avatar}|${c.sender.tier}|${SC}`, () => svgBox(A, A, '1 1 38 38',
      `<defs><clipPath id="c"><circle cx="20" cy="20" r="17"/></clipPath></defs><circle cx="20" cy="20" r="17" fill="rgba(255,255,255,.4)"/>`
      + `<g clip-path="url(#c)">${avatarSvg(c.sender.avatar, null)}</g><circle cx="20" cy="20" r="17.6" fill="none" stroke="${TIER_RING[Math.max(0, Math.min(4, c.sender.tier))]}" stroke-width="2"/>`, SC)),
    x: senX + (senW - A) / 2, y: stY + sh - A, w: A, h: A });
  }
  const sCx = senX + senW * (rtl ? 0.28 : 0.72), sCy = stY + sh - (me ? senH : 92) * 0.38;
  // The gift: a holder carried in, its shadow, a layer that breathes, one that squashes and wobbles, and the parts.
  const PW = (GW * VB) / 200, off = (GW * PAD) / 200;
  const hold = s.layer({ k: 1, c: '#00000000', x: gx - GW / 2, y: gy - GW / 2, w: GW, h: GW });
  s.layer({ k: 3, st: [[0, argb('#000000', 0.22)], [0.7, argb('#000000', 0.22)], [1, argb('#000000', 0)]], cx: 0.5, cy: 0.5, rx: 0.5, ry: 0.5, x: GW * 0.18, y: GW * 0.85, w: GW * 0.64, h: GW * 0.09, p: hold });
  const idle = s.layer({ k: 1, c: '#00000000', x: 0, y: 0, w: GW, h: GW, ox: 0.5, oy: 0.9, p: hold });
  const wrap = s.layer({ k: 1, c: '#00000000', x: 0, y: 0, w: GW, h: GW, ox: 0.5, oy: 0.9, p: idle });
  const part = (name: string, ox = 0.5, oy = 0.5, op = 1) => {
    const src = c.parts[name];
    if (!src) return -1;
    const i = pic(`gm-p|${name}|${t}|${c.hue}|${Math.round(PW)}|${SC}|${src.length}`, () => svgCanvas(src.replace(/viewBox="0 0 200 200"/, `viewBox="${-PAD} ${-PAD} ${VB} ${VB}"`), PW, PW, SC));
    return s.layer({ i, x: -off, y: -off, w: PW, h: PW, ox: fx(ox), oy: fx(oy), p: wrap, op });
  };
  part('in');
  const glow = s.layer({ k: 3, st: [[0, argb('#fff5c8', 0.95)], [0.55, argb('#ffdc78', 0.45)], [0.75, argb('#ffdc78', 0)]], cx: 0.5, cy: 0.58, rx: 0.42, ry: 0.3, x: 0, y: 0, w: GW, h: GW, p: wrap, op: 0 });
  const fl = part('fl', 0.17, 0.9), fr = part('fr', 0.83, 0.9);
  part('body');
  const mouth = part('mouth', 0.5, 0.5, 0);
  const lid = part('lid', 0.5, 0.44), bow = part('bow', 0.5, 0.44);

  // What it holds (.gm-loot: 2 % from the stage's top, 220 wide, a column 4 apart), rising out; the Light counted up.
  const LW = 220;
  const artW = c.piece ? 120 : 84, artH = c.piece ? (c.piece.fig ? 150 : 120) : 84;
  const numFs = tN.z || Math.max(40, Math.min(56, W * 0.12));
  const numFont = tFont(tN, numFs);
  const nameT = c.piece ? text(c.piece.name, tFont(tPn), ink, LW, tEm(tPn), rtl) : null;
  const subT = cText(c.piece ? c.words.kept : c.words.light, tLs, '#ffffff', LW - 20, rtl);
  const midH = nameT ? nameT.h : numFs + 6;
  const lootH = artH + 4 + midH + 4 + subT.h + 4;
  const lootY = stY + sh * 0.02;
  const loot = s.layer({ k: 1, c: '#00000000', x: W / 2 - LW / 2, y: lootY, w: LW, h: lootH, ox: 0.5, oy: 0.5, op: 0 });
  const pc = c.piece;
  const artP = pc ? pic(`gm-piece|${pc.svg?.length ?? 0}|${JSON.stringify(pc.avatar ?? null)}|${artW}|${SC}`, () => (pc.avatar
    ? framedAvatar(pc.avatar.i, pc.avatar.figure, pc.avatar.frame, 0, Math.min(artW, artH), SC)
    : svgCanvas(pc.svg ?? '<svg viewBox="0 0 1 1"></svg>', artW, artH, SC)))
    : pic(`gm-star|${SC}`, () => svgCanvas(`<svg viewBox="0 0 200 200"><path d="M100 14C108 70 130 92 186 100 130 108 108 130 100 186 92 130 70 108 14 100 70 92 92 70 100 14Z" fill="#ffc93c" stroke="#d98a00" stroke-width="7" stroke-linejoin="round"/><path d="M100 46C104 78 114 92 140 98 112 98 104 80 100 46Z" fill="#fff6c9"/></svg>`, 84, 84, SC));
  if (pc && !pc.fig && !pc.avatar) {
    // .gm-piece-art: a white tile, rounded 24, a hard shadow under it.
    s.layer({ i: pic(`gm-tile|${SC}`, () => drawCanvas(120, 126, SC, (g) => {
      paintBox(g, bArt, 0, 0, 120, 120, 'rgba(255,255,255,.85)');
    })), x: (LW - 120) / 2, y: 0, w: 120, h: 126, p: loot });
  }
  s.layer({ i: artP, x: (LW - artW) / 2, y: 0, w: artW, h: artH, p: loot });
  let cnt = -1;
  const cntY = lootY + artH + 4;
  if (nameT) s.layer({ i: tpic(nameT), x: (LW - nameT.w) / 2, y: artH + 4, w: nameT.w, h: nameT.h, p: loot });
  else {
    measure.font = numFont;
    const gw = Math.ceil(Math.max(...'0123456789+'.split('').map((ch) => measure.measureText(ch).width)) + 4), gh = numFs + 6;
    const strip = pic(`gm-gl|${numFont}|${SC}`, () => drawCanvas(gw * 11, gh, SC, (g) => {
      g.font = numFont; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round';
      '0123456789+'.split('').forEach((ch, j) => {
        const x = gw * j + gw / 2, yy = gh / 2;
        g.fillStyle = 'rgba(80,40,0,.35)'; g.fillText(ch, x, yy + 3);
        g.strokeStyle = 'rgba(80,40,0,.45)'; g.lineWidth = 4; g.strokeText(ch, x, yy);
        g.fillStyle = tCol(tN, '#ffd25e'); g.fillText(ch, x, yy);
      });
    }));
    cnt = s.layer({ k: 2, i: strip, gw, pw: gw - measure.measureText('0').width + measure.measureText('+').width, al: 1, pre: 1, v: 0, x: 0, y: artH + 4, w: LW, h: gh, p: loot });
  }
  // .gm-lsub: a dark pill.
  const lP = bLs.p ?? [2, 10, 2, 10], pillW = subT.w + lP[1] + lP[3], pillH = subT.h + lP[0] + lP[2];
  const pill = s.layer({ i: pic(`gm-pill|${Math.round(pillW)}|${SC}`, () => drawCanvas(pillW, pillH, SC, (g) => {
    paintBox(g, { ...bLs, r: pillH / 2 }, 0, 0, pillW, pillH, 'rgba(0,0,0,.28)');
  })), x: (LW - pillW) / 2, y: artH + 4 + midH + 4, w: pillW, h: pillH, p: loot });
  s.layer({ i: tpic(subT), x: lP[3], y: lP[0], w: subT.w, h: subT.h, p: pill });

  // The words.
  const titleL = titles.map((x, i) => s.layer({ i: tpic(x), x: (W - x.w) / 2, y: titleY + (titleH - x.h) / 2, w: x.w, h: x.h, op: i === 0 ? 1 : 0 }));
  const hintL = hints.map((x) => s.layer({ i: tpic(x), x: (W - x.w) / 2, y: hintY + (hintH - x.h) / 2, w: x.w, h: x.h, op: 0 }));
  const goBg = pic(`gm-go|${Math.round(goW)}|${P.deep}|${SC}`, () => drawCanvas(goW + 40, goH + 40, SC, (g) => {
    shadowBox(g, bGo, 20, 20, goW, goH, SC, P.deep);
  }));
  const goL = goTs.map((x) => {
    const l = s.layer({ i: goBg, x: goR.x - 20, y: goR.y - 20, w: goW + 40, h: goH + 40, ox: 0.5, oy: 0.5, op: 0 });
    s.layer({ i: tpic(x), x: 20 + (goW - x.w) / 2, y: 20 + (goH - x.h) / 2, w: x.w, h: x.h, p: l });
    return l;
  });

  // ---- the beats
  const sx = sCx - gx, sy = sCy - gy;
  const walk = 620 + t * 120, from = rtl ? W - senX + 40 : -(senX + senW + 40), bob = 5 + t * 2, hand = 460 + t * 60, totalMs = walk + 160 + hand;
  const k0 = 0.42;
  const need = TAPS[t];
  const tapR = s.region([gx - GW / 2, gy - GW / 2, GW, GW], [...Array.from({ length: need - 1 }, (_, i) => `tap${i + 1}`), 'burst'], 'tap', false);
  const goBtn = s.region([goR.x - 4, goR.y - 4, goW + 8, goH + 8], [], 'ok', false, true);
  s.cue('in', () => {
    const carry: Keyframe[] = Array.from({ length: 9 }, (_, i) => ({ transform: `translate(${(sx + from * (1 - i / 8) ** 2).toFixed(1)}px, ${(sy - Math.abs(Math.sin(i * 1.1)) * bob).toFixed(1)}px) scale(${k0})` }));
    const arc: Keyframe[] = Array.from({ length: 13 }, (_, i) => {
      const q = i / 12, e = 1 - (1 - q) ** 2;
      return { transform: `translate(${(sx * (1 - e)).toFixed(1)}px, ${(sy * (1 - e) - Math.sin(q * Math.PI) * (70 + t * 18)).toFixed(1)}px) scale(${(k0 + (1 - k0) * e).toFixed(3)}) rotate(${(Math.sin(q * Math.PI) * (rtl ? 8 : -8)).toFixed(1)}deg)` };
    });
    s.anim(hold, [...carry, carry[8], ...arc], { d: totalMs, easing: 'linear', fill: 'backwards' });
    if (sAv >= 0) s.anim(sAv, Array.from({ length: 9 }, (_, i) => ({ transform: `translate(${(from * (1 - i / 8) ** 2).toFixed(1)}px, ${(-Math.abs(Math.sin(i * 1.1)) * bob).toFixed(1)}px)` })), { d: walk, easing: 'linear', fill: 'backwards' });
    s.ev(walk + 60, 'handed');
    s.at(totalMs, () => {
      s.ev(0, 'landed');
      squash(0.16 + t * 0.05);
      s.anim(hintL[0], [{ opacity: 0 }, { opacity: 0.9 }], { d: 300, easing: 'ease-out' });
      s.anim(hintL[0], [{ opacity: 0.9 }, { opacity: 0.45 }, { opacity: 0.9 }], { d: 1600, dl: 300, it: 0, easing: 'ease-in-out' });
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
      if (i === 1) { s.set(hintL[0], { op: 0 }); s.anim(hintL[1], [{ opacity: 0.9 }, { opacity: 0.45 }, { opacity: 0.9 }], { d: 1600, it: 0, easing: 'ease-in-out' }); }
    });
  }
  const A = (l: number, k: Keyframe[], d: number, dl = 0, easing = 'cubic-bezier(.2,.7,.3,1)') => { if (l >= 0) s.anim(l, k, { d, dl, easing }); };
  s.cue('burst', () => {
    s.tap(0, tapR, false);
    for (const hl of hintL) s.set(hl, { op: 0 });
    s.set(glow, { op: 1 });
    flr.burst();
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
    s.set(titleL[0], { op: 0 }); s.set(titleL[1], { op: 1 });
    s.anim(loot, [{ transform: 'translateY(60px) scale(.3)', opacity: 0 }, { transform: 'translateY(-8px) scale(1.08)', opacity: 1, offset: 0.7 }, { transform: 'none', opacity: 1 }], { d: 520 + t * 60, easing: 'cubic-bezier(.2,.8,.3,1)' });
    if (cnt >= 0) s.count(cnt, 0, c.light, 500 + t * 220, 120);
    const at = 700 + t * 150;
    s.anim(goL[0], [{ opacity: 0, scale: '.5' }, { opacity: 1, scale: '1.1', offset: 0.6 }, { opacity: 1, scale: '1' }], { d: 380, dl: at, easing: 'ease-out', fill: 'backwards' });
    s.tap(at, goBtn, true);
  });
  // Opened already (another phone) or it could not be opened now.
  s.cue('gone', () => {
    s.set(titleL[0], { op: 0 }); s.set(titleL[2], { op: 1 });
    s.anim(goL[1], [{ opacity: 0, scale: '.5' }, { opacity: 1, scale: '1.1', offset: 0.6 }, { opacity: 1, scale: '1' }], { d: 380, easing: 'ease-out' });
    s.tap(0, goBtn, true);
  });
  s.data.start = 'in';
  s.own.push(...pics);

  // ---- played: the server, sounds, sparks and the sender's feelings answer the beats
  const sid = stage.stageOn() ? stage.stageId() : 0;
  const spark = (x: number, yy: number, n: number, power: number) => { if (sid) stage.call('sparksDo', { id: sid, a: 'burst', x, y: yy, n, power }); };
  if (sid) stage.call('sparks', { id: sid, rect: { x: 0, y: 0, w: W, h: H }, dpr: stage.dpr(), lite: momentLight(), colors: c.colors.map((x) => stage.argb(x)) });
  me?.place({ x: senX, y: stY + sh - senH, w: senW, h: senH }, 0, true);
  let ended = false, opened: boolean | null = null, asked = false, played: Played | null = null;
  let done!: (ok: boolean) => void;
  const finished = new Promise<boolean>((r) => { done = r; });
  const close = (ok: boolean) => {
    if (ended) return;
    ended = true;
    window.removeEventListener('hashchange', back);
    document.removeEventListener('keydown', onKey);
    if (sid) stage.call('sparksDo', { id: sid, a: 'off', ms: 200 });
    me?.hide(0, 200);
    holdPage(false);
    c.onClose(ok, cnt >= 0 ? new DOMRect(W / 2 - 40, cntY, 80, numFs) : null);
    void (played?.end(220) ?? Promise.resolve()).then(() => done(ok));
  };
  const back = () => close(!!opened);
  const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape' && !asked) { e.preventDefault(); close(false); } };
  const on = (e: MomentEvent) => {
    if (ended) return;
    if (e.n === 'ok') { close(!!opened); return; }
    if (e.n === 'handed') { charState(me, 'wave', { ms: 1300 }); sfx.whoosh(); return; }
    if (e.n === 'landed') { sfx.tap(0.15, t); haptic(10 + t * 4); return; }
    if (e.n === 'tap') {
      const n = e.c ?? 1;
      asked = true;
      void c.open().then((ok) => { opened = ok; });
      haptic(8 + t * 3);
      if (n < need) { sfx.tap(n / need, t); return; }
      sfx.open(t >= 2 ? t - 1 : 0, t);
      haptic(t >= 2 ? 30 : 18);
      spark(gx, gy, [16, 24, 34, 46][t], 0.8 + t * 0.1);
      void c.open().then(async (ok) => {
        opened = ok;
        if (ended) return;
        if (!ok) { played?.cue('gone'); return; }
        await new Promise((res) => setTimeout(res, [360, 380, 620, 1100][t]));
        if (ended) return;
        played?.cue('loot');
        sfx.pop(0, t >= 2); setTimeout(() => sfx.shimmer(), 160);
        spark(gx, gy - GW * 0.2, [14, 20, 28, 36][t], 0.9);
        window.setTimeout(() => { if (!ended) charState(me, 'cheer', { ms: 1900, star: true }); }, 120);
      });
    }
  };
  await ready(pics, 2500);
  try { played = await play(s, on); } catch {
    if (sid) stage.call('sparksDo', { id: sid, a: 'off', ms: 0 });
    me?.hide(0, 0);
    return null;
  }
  me?.show(from, 0, walk);
  window.addEventListener('hashchange', back);
  document.addEventListener('keydown', onKey);
  holdPage(true);
  return finished;
}
