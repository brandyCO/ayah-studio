// "Open all n chests" (the harvest, src/ui/harvest.ts) as the phone's own scene, built from its data (docs/native.md):
// harvest.css / cel.css written out as numbers, each chest's layers chest.ts's own SVG strings, the words drawn here.
// The chests pop in along their row; one after another (quicker each time) each squashes and opens, its label lights,
// its Light flies down as a few small lights into one total that counts up; then everything is open, the total bumps,
// Continue lights up and the character cheers. A tap before the end shows it all at once; a tap after closes.
// The page plays only the sounds, the sparks and the character (Stage) on the scene's events.
import { bump, holdPage, momentLight, popIn, squash } from '../../ui/juice';
import { chestArt, chestTier } from '../../ui/chest';
import { chestGeo, type ChestGeo } from '../../ui/chestKinds';
import { LIGHT_STAR } from '../../ui/lanternArt';
import { sfx } from '../../ui/sfx';
import { rewardPalette, rgba } from '../../ui/theme';
import { dir } from '../../i18n';
import '../../i18n/late'; // the English strings outside the first page
import { Scene, argb, drawCanvas, play, ready, svgCanvas as svgPicture, want, type MomentEvent, type Played } from '../moment';
import * as stage from '../stage';
import { stageActor } from '../stageActor';
import { charState } from '../../ui/charStates';
import { cText, celOk, cssText, glyphs, load, tCol, tFont, type Txt } from './draw';

type R = { x: number; y: number; w: number; h: number };
export interface HarvestMoment {
  items: { label: string; light: number; art?: Element }[];
  words: { kicker: string; title: string; ok: string; light: string };
  /** Called as it closes, with where the total sat (the Light flies home from there). */
  onClose(total: R): void;
}

/** Plays it; false when the phone could not (nothing is shown then). Resolves when closed. */
export async function playHarvestMoment(m: HarvestMoment): Promise<boolean> {
  try { return await run(m); } catch (e) { console.warn('[w] harvest moment', e); return false; }
}

function safeBottom(): number {
  const d = document.createElement('div');
  d.style.cssText = 'position:fixed;left:-99px;top:0;width:1px;padding-bottom:env(safe-area-inset-bottom)';
  document.body.append(d);
  const b = parseFloat(getComputedStyle(d).paddingBottom) || 0;
  d.remove();
  return b;
}

async function run(c: HarvestMoment): Promise<boolean> {
  const SC = Math.min(3, window.devicePixelRatio || 1);
  const W = innerWidth, H = innerHeight, rtl = dir() === 'rtl';
  const P = rewardPalette();
  const core = P.core, hi = P.hi, n3 = P.n3;
  const night = `hsl(${P.hue} 55% 13%)`, night3 = `hsl(${P.hue} 35% 4%)`;
  const items = c.items, n = items.length;
  const total = items.reduce((a, b) => a + b.light, 0);
  const tiers = items.map((it) => chestTier(it.light));
  const pics: number[] = [];
  const pic = (key: string, make: () => HTMLCanvasElement | Promise<HTMLCanvasElement | null> | null) => { const i = want(key, make); pics.push(i); return i; };
  const tpic = (t: Txt) => pic(t.key, () => t.draw(SC));

  // ---- layout: cel.css .cel (a centred column, gap 10, padding 24 / 16 / 24 + safe area) holding the words, the row
  // (margin 18 0 6, max 360 wide, gaps 10 / 6), the line naming the chest (margin-top 4, ≥ 1.3em), the total
  // (margin-top 4, 30 px) and Continue (margin-top 14).
  const IN = ['cel go cel-harvest'];
  const tKi = cssText('cel-kicker', [...IN, 'cel-text']), tTi = cssText('cel-title', [...IN, 'cel-text']);
  const tN = cssText('hv-n', [...IN, 'hv-row', 'hv-ch']), tNow = cssText('hv-now', IN), tTot = cssText('hv-total', IN);
  const TW = Math.min(340, W - 32);
  const kick = cText(c.words.kicker.toUpperCase(), tKi, n3, TW, rtl);
  const ttl = cText(c.words.title, tTi, '#f5f3f7', TW, rtl);
  const nowCol = mix(hi, '#bbbbbb', 0.4);
  const nows = items.map((it) => cText(it.label, tNow, nowCol, W - 32, rtl));
  const nowH = Math.max(Math.round((tNow.z ?? 14) * 1.3), ...nows.map((x) => x.h));
  const ok = celOk(c.words.ok, IN, W - 36, rtl);
  const CW = n > 4 ? 62 : 74, AH = CW * 76 / 80;
  const PIECE = 40;
  const labels = items.map((it) => (it.art ? null : cText(`+${it.light}`, tN, core, CW + 20, rtl)));
  const labH = Math.max(...items.map((it, i) => (it.art ? PIECE : labels[i]!.h)));
  const chH = AH + 2 + labH;
  const rowMax = Math.min(360, W - 32);
  const perRow = Math.max(1, Math.floor((rowMax + 6) / (CW + 6)));
  const rowsN = Math.ceil(n / perRow);
  const rowH = rowsN * chH + (rowsN - 1) * 10;
  const totFont = tFont(tTot), totCol = tCol(tTot, core);
  const totH = Math.max(34, Math.round((tTot.z ?? 30) * 1.3));
  const gl = glyphs(totFont, totCol, totH, SC);
  pics.push(gl.i);
  const numW = Math.ceil(gl.gw * String(total).length + gl.pw);
  const lw = cText(c.words.light, tTot, core, W, rtl);
  const sb = safeBottom();
  const colH = (kick.h + 4 + ttl.h + 2) + 10 + (18 + rowH + 6) + 10 + (4 + nowH) + 10 + (4 + totH) + 10 + (14 + ok.h);
  let y = 24 + (H - 48 - sb - colH) / 2;
  const kickY = y; y += kick.h + 4;
  const ttlY = y; y += ttl.h + 2 + 10 + 18;
  const rowY = y; y += rowH + 6 + 10 + 4;
  const nowY = y; y += nowH + 10 + 4;
  const totY = y; y += totH + 10 + 14;
  const okR = { x: (W - ok.w) / 2, y, w: ok.w, h: ok.h };
  // Each chest's place (rows wrap; in RTL a row runs from the right).
  const at = items.map((_, i) => {
    const r = Math.floor(i / perRow), inRow = Math.min(perRow, n - r * perRow), k = i - r * perRow;
    const rw = inRow * CW + (inRow - 1) * 6, x0 = (W - rw) / 2;
    return { x: x0 + (rtl ? inRow - 1 - k : k) * (CW + 6), y: rowY + r * (chH + 10) };
  });

  // ---- each tier's chest pictures (chest.ts's own SVG, one picture per layer)
  type Pics = { shadow: number; box: number; lid: number; lock: number; mouth: number; heap: number; inn: number; aura: number; pcs: number[]; geo: ChestGeo };
  const byTier = new Map<number, Pics>();
  const chestPics = (tier: number): Pics => {
    const hit = byTier.get(tier);
    if (hit) return hit;
    const art = chestArt(tier as 0 | 1 | 2 | 3 | 4);
    const defs = [...art.innerHTML.matchAll(/<defs>[\s\S]*?<\/defs>/g)].map((x) => x[0]).join('');
    const layerSvg = (sel: string) => {
      const sv = art.querySelector(sel)?.querySelector(':scope > svg') ?? null;
      return sv ? sv.outerHTML.replace(/<svg([^>]*)>/, `<svg$1>${defs}`) : '';
    };
    const shadowSvg = [...art.children].find((x) => x.tagName.toLowerCase() === 'svg' && x.querySelector('.ck-shadow'))?.outerHTML ?? '';
    const boxSvg = [...art.children].filter((x) => x.tagName.toLowerCase() === 'svg' && !x.querySelector('.ck-shadow'))[0]?.outerHTML ?? '';
    const key = `hvchest|${tier}|${Math.round(CW * SC)}|${core}`;
    const ap = (name: string, svg: string) => (svg ? pic(`${key}|${name}`, () => svgPicture(svg, CW, AH, SC)) : 0);
    const p: Pics = { shadow: ap('shadow', shadowSvg), box: ap('box', boxSvg), lid: ap('lid', layerSvg('.ck-lid')), lock: ap('lock', layerSvg('.ck-lock')),
      mouth: ap('mouth', layerSvg('.ck-mouth')), heap: ap('heap', layerSvg('.ck-heap')), inn: ap('in', layerSvg('.ck-in')), aura: ap('aura', layerSvg('.ck-aura')),
      pcs: [...art.querySelectorAll(':scope > .ck-pc > svg')].map((x, j) => ap(`pc${j}`, x.outerHTML.replace(/<svg([^>]*)>/, `<svg$1>${defs}`))), geo: chestGeo(tier) };
    byTier.set(tier, p);
    return p;
  };
  // harvest.css .hv-dot: 10 px, white into the theme's light, a soft glow (0 0 10px 3px).
  const DOT = 30;
  const pDot = pic(`hv-dot|${hi}|${n3}|${SC}`, () => drawCanvas(DOT, DOT, SC, (g) => {
    const gl2 = g.createRadialGradient(15, 15, 0, 15, 15, 15);
    gl2.addColorStop(0, rgba(n3, 0.6)); gl2.addColorStop(0.45, rgba(n3, 0.35)); gl2.addColorStop(1, rgba(n3, 0));
    g.fillStyle = gl2; g.fillRect(0, 0, DOT, DOT);
    const gr = g.createRadialGradient(15, 15, 0, 15, 15, 5);
    gr.addColorStop(0, '#ffffff'); gr.addColorStop(0.25, '#ffffff'); gr.addColorStop(0.55, hi); gr.addColorStop(0.72, rgba(hi, 0)); gr.addColorStop(1, rgba(hi, 0));
    g.fillStyle = gr; g.beginPath(); g.arc(15, 15, 5, 0, Math.PI * 2); g.fill();
  }));
  // celebrate.css .cel-orb at 34 px: white core into the theme's light, a soft glow (0 0 18px 4px).
  const OG = 28, OB = 34 + 2 * OG;
  const pOrb = pic(`hv-orb|${hi}|${P.n2}|${n3}|${SC}`, () => drawCanvas(OB, OB, SC, (g) => {
    const c0 = OB / 2;
    const glow = g.createRadialGradient(c0, c0, 17, c0, c0, 17 + 4 + 18);
    glow.addColorStop(0, rgba(n3, 0.32)); glow.addColorStop(1, rgba(n3, 0));
    g.fillStyle = glow; g.fillRect(0, 0, OB, OB);
    const gr = g.createRadialGradient(OG + 34 * 0.45, OG + 34 * 0.4, 0, OG + 34 * 0.45, OG + 34 * 0.4, 34 * 0.6);
    gr.addColorStop(0, '#ffffff'); gr.addColorStop(0.16 / 0.6 * 0.6, '#ffffff'); gr.addColorStop(0.42, hi); gr.addColorStop(0.68, P.n2); gr.addColorStop(0.72, rgba(P.n2, 0)); gr.addColorStop(1, rgba(P.n2, 0));
    g.save(); g.beginPath(); g.arc(c0, c0, 17, 0, Math.PI * 2); g.clip(); g.fillStyle = gr; g.fillRect(0, 0, OB, OB); g.restore();
  }));

  // ---- the scene
  const s = new Scene(W, H);
  const bg = s.layer({ k: 1, c: argb(night3), x: 0, y: 0, w: W, h: H, op: 0 });
  s.layer({ k: 3, st: [[0, argb(night)], [1, argb(night3)]], cx: 0.5, cy: 0.4, rx: 0.9, ry: 0.6, x: 0, y: 0, w: W, h: H, p: bg });
  const word = (t: Txt, yy: number) => s.layer({ i: tpic(t), x: (W - t.w) / 2, y: yy, w: t.w, h: t.h, op: 0, p: bg });
  const kickL = word(kick, kickY), ttlL = word(ttl, ttlY);
  type Ch = { box: number; sq: number; lid: number; pcs: number[]; geo: ChestGeo; mouth: number; aura: number; heap: number; inn: number; lock: number; lab: number; piece: boolean };
  const chests: Ch[] = items.map((it, i) => {
    const p = chestPics(it.art ? 2 : tiers[i]);
    const box = s.layer({ k: 1, c: '#00000000', x: at[i].x, y: at[i].y, w: CW, h: chH, op: 0, p: bg });
    const sq = s.layer({ k: 1, c: '#00000000', x: 0, y: 0, w: CW, h: AH, p: box });
    const L = (pi: number, o: Partial<{ op: number; ox: number; oy: number }> = {}, par = sq) => (pi ? s.layer({ i: pi, x: 0, y: 0, w: CW, h: AH, p: par, ...o }) : -1);
    const g = p.geo;
    const aura = L(p.aura, { op: 0, ox: g.aura[0] / 80, oy: g.aura[1] / 76 });
    L(p.shadow);
    const mouth = L(p.mouth, { op: 0, ox: g.mouth[0] / 80, oy: g.mouth[1] / 76 });
    L(p.box);
    const heap = L(p.heap, { op: 0 });
    const lid = g.lid ? L(p.lid, { ox: g.lid.open.ox, oy: g.lid.open.oy }) : -1;
    const inn = lid >= 0 && p.inn ? s.layer({ i: p.inn, x: 0, y: 0, w: CW, h: AH, p: lid, op: 0 }) : -1;
    const pcs = p.pcs.map((pi, j) => L(pi, { ox: g.pieces[j].open.ox, oy: g.pieces[j].open.oy, op: g.pieces[j].rest }));
    const lock = L(p.lock);
    let lab: number;
    if (it.art) {
      const art = it.art;
      lab = s.layer({ i: pic(`hv-piece|${i}|${Math.random()}!`, () => pieceCanvas(art, PIECE, SC)), x: (CW - PIECE) / 2, y: AH + 2, w: PIECE, h: PIECE, p: box });
    } else {
      // "+n" and the Light star after it (harvest.css .hv-n svg), the pair centred under the chest.
      const t = labels[i]!, sz = Math.round(t.h * 0.78), rw = t.w + sz;
      const x0 = (CW - rw) / 2;
      lab = s.layer({ i: tpic(t), x: rtl ? x0 + sz : x0, y: AH + 2 + (labH - t.h) / 2, w: t.w, h: t.h, p: box, op: 0.55 });
      s.layer({ i: pic(`hv-star|${sz}`, () => svgPicture(`<svg viewBox="0 0 24 24">${LIGHT_STAR}</svg>`, sz, sz, SC)), x: rtl ? -sz : t.w - 2, y: (t.h - sz) / 2, w: sz, h: sz, p: lab });
    }
    return { box, sq, lid, pcs, geo: g, mouth, aura, heap, inn, lock, lab, piece: !!it.art };
  });
  const nowL = nows.map((t) => s.layer({ i: tpic(t), x: (W - t.w) / 2, y: nowY + (nowH - t.h) / 2, w: t.w, h: t.h, op: 0, p: bg }));
  // The total: the orb, the counted number and the word "Light", a centred row (reversed in RTL).
  // The row is laid out for the number it shows (flex, centred): it is moved as the count gains digits.
  const nwOf = (v: number) => Math.ceil(gl.gw * String(v).length + gl.pw);
  const rwOf = (v: number) => 34 + 10 + nwOf(v) + 10 + lw.w;
  const place = (v: number) => {
    const rw = rwOf(v), x0 = (W - rw) / 2, nw = nwOf(v);
    return rtl ? { orb: x0 + lw.w + 10 + nw + 10, num: x0 + lw.w + 10, word: x0, nw, x0, rw } : { orb: x0, num: x0 + 44, word: x0 + 44 + nw + 10, nw, x0, rw };
  };
  const p0 = place(0);
  const tot = s.layer({ k: 1, c: '#00000000', x: 0, y: totY, w: W, h: totH, p: bg });
  const orb = s.layer({ i: pOrb, x: p0.orb - OG, y: (totH - 34) / 2 - OG, w: OB, h: OB, p: tot });
  const num = s.layer({ k: 2, i: gl.i, gw: gl.gw, pw: gl.pw, al: 0, pre: 1, v: 0, x: p0.num, y: 0, w: numW, h: totH, p: tot });
  const wordL = s.layer({ i: tpic(lw), x: p0.word, y: (totH - lw.h) / 2, w: lw.w, h: lw.h, p: tot });
  const relay = (v: number) => {
    const q = place(v);
    s.set(orb, { x: q.orb - p0.orb }); s.set(num, { x: q.num - p0.num }); s.set(wordL, { x: q.word - p0.word });
  };
  const okL = s.layer({ i: pic(`${ok.key}|${SC}`, () => ok.draw(SC)), x: okR.x - 20, y: okR.y - 20, w: ok.w + 40, h: ok.h + 40, op: 0.35, p: bg });
  s.layer({ i: tpic(ok.T), x: 20 + (ok.w - ok.T.w) / 2, y: 20 + (ok.h - ok.T.h) / 2, w: ok.T.w, h: ok.T.h, p: okL });
  // Light flying from each chest into the total: a few small lights each, made ahead.
  const sumY = totY + totH / 2;
  let before = 0;
  const dots = items.map((it, i) => {
    const q = place(before);
    before += it.light;
    const sumX = q.num + q.nw / 2;
    if (!it.light) return [];
    const ax = at[i].x + CW / 2, ay = at[i].y + chH * 0.4;
    return Array.from({ length: 4 + tiers[i] }, (_, k) => {
      const l = s.layer({ i: pDot, x: ax - DOT / 2, y: ay - DOT / 2, w: DOT, h: DOT, op: 0 });
      return { l, k, dx: sumX - ax, dy: sumY - ay, bend: (Math.random() - 0.5) * 120 };
    });
  });
  const Rc = s.rec.bind(s);
  const skip = s.region(null, ['finish'], 'skip', true);
  const okAny = s.region(null, [], 'ok', false, true);

  // ---- the beats (harvest.ts): pop in, then each chest a little sooner than the one before
  const openAt: number[] = [];
  let t0 = 700 + n * 90, gap = 760;
  for (let i = 0; i < n; i++) { openAt.push(t0); t0 += gap; gap = Math.max(300, gap * 0.82); }
  const endAt = t0 + 500;
  const opened = (i: number, ms: number) => {
    const ch = chests[i];
    // .hv-ch.open: the lid flips back (transition .5s spring), the mouth (.3s) and aura (.4s) show, the inside and the
    // heap show and the lock goes (.2s / .15s), the label lights (.3s) or the piece grows (.3s spring).
    // each build its own way (chestKinds.ts): the lid flips / swings / floats, the doors swing, the petals open
    const e = 'cubic-bezier(.2, 1.4, .4, 1)', g = ch.geo;
    const pose = (q: { t: [number, number]; r: number; s: [number, number] }) => ({ translate: `${(q.t[0] * CW).toFixed(2)}px ${(q.t[1] * AH).toFixed(2)}px`, rotate: `${q.r}deg`, scale: `${q.s[0]} ${q.s[1]}` });
    const rest = { translate: '0px 0px', rotate: '0deg', scale: '1 1' };
    if (ch.lid >= 0 && g.lid) {
      s.anim(ch.lid, [rest, pose(g.lid.open)], { d: ms ? 500 : 1, easing: e });
      if (g.pieces.length && !g.pieces[0].rest) s.anim(ch.lid, [{ opacity: 1 }, { opacity: 0 }], { d: ms ? 260 : 1 });
    }
    ch.pcs.forEach((l, j) => {
      if (l < 0) return;
      if (!g.pieces[j].rest) s.anim(l, [{ opacity: 0 }, { opacity: 1 }], { d: ms ? 180 : 1 });
      s.anim(l, [rest, pose(g.pieces[j].open)], { d: ms ? 500 + j * 40 : 1, easing: e });
    });
    if (ch.mouth >= 0) s.anim(ch.mouth, [{ opacity: 0 }, { opacity: 1 }], { d: ms ? 300 : 1 });
    if (ch.aura >= 0) s.anim(ch.aura, [{ opacity: 0 }, { opacity: 0.9 }], { d: ms ? 400 : 1 });
    for (const l of [ch.inn, ch.heap]) if (l >= 0) s.anim(l, [{ opacity: 0 }, { opacity: 1 }], { d: ms ? 200 : 1 });
    if (ch.lock >= 0) s.anim(ch.lock, [{ opacity: 1 }, { opacity: 0 }], { d: ms ? 150 : 1 });
    if (ch.piece) s.anim(ch.lab, [{ scale: '.7' }, { scale: '1' }], { d: ms ? 300 : 1, easing: 'cubic-bezier(.2, 1.5, .4, 1)' });
    else s.anim(ch.lab, [{ opacity: 0.55 }, { opacity: 1 }], { d: ms ? 300 : 1 });
  };
  s.cue('in', () => {
    s.ev(0, 'in');
    s.anim(bg, [{ opacity: 0 }, { opacity: 1 }], { d: 300, easing: 'ease-out' });
    // cel.css: the kicker opens out (cel-kick .7s from 0s here), the title rises (cel-title .7s from .1s).
    s.anim(kickL, [{ opacity: 0, transform: 'scaleX(1.35)' }, { opacity: 1, transform: 'none' }], { d: 700, easing: 'cubic-bezier(.2, .8, .3, 1)', fill: 'both' });
    s.anim(ttlL, [{ opacity: 0, transform: 'translateY(14px) scale(.9)' }, { opacity: 1, transform: 'none' }], { d: 700, dl: 100, easing: 'cubic-bezier(.2, 1.3, .4, 1)', fill: 'both' });
    s.anim(orb, [{ scale: '1' }, { scale: '1.1' }, { scale: '1' }], { d: 2600, it: 0, easing: 'ease-in-out' });
    chests.forEach((ch) => { if (ch.piece) s.set(ch.lab, { sx: 0.7, sy: 0.7 }); });
    chests.forEach((ch, i) => popIn(Rc(ch.box), { delay: 120 + i * 90 }));
    openAt.forEach((ms, i) => s.go(ms, `o${i}`, 0, 'run'));
    s.go(endAt, 'finish', 0, 'run');
  });
  let running = 0;
  for (let i = 0; i < n; i++) {
    const from = running;
    running += items[i].light;
    const to = running;
    s.cue(`o${i}`, () => {
      s.ev(0, `o:${i}`);
      squash(Rc(chests[i].sq), 0.25, { stiffness: 380, damping: 12 });
      opened(i, 1);
      if (i > 0) s.set(nowL[i - 1], { op: 0 });
      s.set(nowL[i], { op: 1 });
      bump(Rc(nowL[i]), 0.2);
      if (items[i].light) s.go(220, `f${i}`, 0, 'run');
    });
    s.cue(`f${i}`, () => {
      s.ev(0, `f:${i}`);
      for (const d of dots[i]) {
        s.anim(d.l, [
          { translate: '0px 0px', scale: '.4', opacity: 0, offset: 0 },
          { translate: `${d.dx * 0.3 + d.bend}px ${d.dy * 0.15 - 60}px`, scale: '1.2', opacity: 1, offset: 0.35 },
          { translate: `${d.dx}px ${d.dy}px`, scale: '.6', opacity: 0.9, offset: 0.97 },
          { translate: `${d.dx}px ${d.dy}px`, scale: '.6', opacity: 0, offset: 1 },
        ], { d: 520 + d.k * 40, dl: d.k * 35, easing: 'cubic-bezier(.4, 0, .6, 1)', fill: 'both' });
      }
      s.go(480, `c${i}`, 0, 'run');
    });
    s.cue(`c${i}`, () => {
      s.ev(0, `c:${i}:${Math.min(8, to - from)}`);
      relay(to);
      s.count(num, from, to, 380);
      squash(Rc(tot), 0.18);
    });
  }
  s.cue('finish', () => {
    s.ev(0, 'fin');
    s.tap(0, skip, false);
    for (let i = 0; i < n; i++) opened(i, 0);
    for (const ds of dots) for (const d of ds) s.set(d.l, { op: 0 });
    s.set(kickL, { op: 1 }); s.set(ttlL, { op: 1 });
    relay(total);
    s.count(num, total, total, 1);
    bump(Rc(tot), 0.35);
    s.anim(okL, [{ opacity: 0.35 }, { opacity: 1 }], { d: 400 });
    s.tap(150, okAny, true);
  }, { cancel: ['run'], fin: true });
  s.data.start = 'in';
  s.own.push(...pics);

  // ---- played; the page answers with sounds, sparks (Stage) and the character
  const lite = momentLight();
  const sid = stage.stageOn() ? stage.stageId() : 0;
  const spark = (x: number, yy: number, k: number, power: number) => { if (sid) stage.call('sparksDo', { id: sid, a: 'burst', x, y: yy, n: k, power }); };
  if (sid) stage.call('sparks', { id: sid, rect: { x: 0, y: 0, w: W, h: H }, dpr: stage.dpr(), lite, colors: [P.n1, P.n2, n3, hi, core].map((x) => stage.argb(x)) });
  // harvest.css .hv-actor: 86 px wide, right max(8px, 50% − 200px), bottom 96 px + the safe area.
  const aw = 86, ah = aw * 1.31;
  const sa = stageActor('hv-actor', undefined, aw);
  if (sa) sa.place({ x: W - Math.max(8, W / 2 - 200) - aw, y: H - 96 - sb - ah, w: aw, h: ah }, 0, true);
  const timers: number[] = [];
  const later = (ms: number, f: () => void) => timers.push(window.setTimeout(f, ms));
  let played: Played | null = null, closed = false;
  let done!: () => void;
  const finished = new Promise<void>((r) => { done = r; });
  const close = () => {
    if (closed) return;
    closed = true;
    timers.forEach(clearTimeout);
    window.removeEventListener('hashchange', close);
    document.removeEventListener('keydown', onKey);
    if (sid) stage.call('sparksDo', { id: sid, a: 'off', ms: 200 });
    sa?.hide(0, 220);
    holdPage(false);
    c.onClose({ x: place(total).x0, y: totY, w: place(total).rw, h: totH });
    void (played?.end(280) ?? Promise.resolve()).then(() => done());
  };
  const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') close(); };
  const on = (e: MomentEvent) => {
    const [nm, a, b] = e.n.split(':');
    const i = Number(a);
    if (nm === 'in') sa?.show(0, 0, 0);
    else if (nm === 'o') {
      const tier = tiers[i];
      sfx.open(0, tier);
      spark(at[i].x + CW / 2, at[i].y + chH / 2 - 6, 26 + tier * 10, 0.6 + tier * 0.08);
      if (i % 2) charState(sa, 'tap', { k: 0.3 + 0.5 * (i / n) });
    }
    else if (nm === 'f') sfx.pop(i);
    else if (nm === 'c') { const k = Math.max(1, Number(b) || 1); for (let j = 1; j <= k; j++) later((380 * j) / k, () => sfx.tick()); }
    else if (nm === 'fin') {
      timers.forEach(clearTimeout);
      timers.length = 0;
      spark(W / 2, totY + totH / 2, 70 + Math.min(4, chestTier(total)) * 16, 1.05);
      if (sid) stage.call('sparksDo', { id: sid, a: 'motes', on: true });
      sfx.shimmer();
      charState(sa, 'cheer', { ms: 2400, star: true });
    }
    else if (nm === 'ok') close();
  };
  await ready([...byTier.values()].flatMap((p) => [p.box, p.lid, ...p.pcs].filter(Boolean)), 1500);
  try { played = await play(s, on); } catch { if (sid) stage.call('sparksDo', { id: sid, a: 'off', ms: 0 }); sa?.hide(0, 0); return false; }
  window.addEventListener('hashchange', close);
  document.addEventListener('keydown', onKey);
  holdPage(true);
  await finished;
  return true;
}

/** A character piece (wardrobeCard.ts pieceArt) drawn from its own SVG: the bust alone, or the character standing at the
 *  foot of its round coloured disc (`place-items: end center`, the disc clips it). */
async function pieceCanvas(n: Element, size: number, sc: number): Promise<HTMLCanvasElement | null> {
  const sv = n.querySelector('svg');
  if (!sv) return null;
  const c = sv.cloneNode(true) as SVGElement;
  c.setAttribute('xmlns', 'http://www.w3.org/2000/svg');
  const im = await load(`data:image/svg+xml;charset=utf-8,${encodeURIComponent(new XMLSerializer().serializeToString(c))}`);
  const w = parseFloat(sv.getAttribute('width') ?? `${size}`), h = parseFloat(sv.getAttribute('height') ?? `${size}`);
  const disc = sv.parentElement !== n ? sv.parentElement : null;
  const g2 = disc ? /radial-gradient\(circle at 35% 30%,\s*(#[0-9a-f]{3,8}),\s*(#[0-9a-f]{3,8})\)/i.exec(disc.getAttribute('style') ?? '') : null;
  return drawCanvas(size, size, sc, (g) => {
    if (!disc) { g.drawImage(im, (size - w) / 2, (size - h) / 2, w, h); return; }
    const r = size / 2;
    g.save(); g.beginPath(); g.arc(r, r, r, 0, Math.PI * 2); g.clip();
    if (g2) {
      const gr = g.createRadialGradient(size * 0.35, size * 0.3, 0, size * 0.35, size * 0.3, Math.hypot(size * 0.65, size * 0.7));
      gr.addColorStop(0, g2[1]); gr.addColorStop(1, g2[2]); g.fillStyle = gr; g.fillRect(0, 0, size, size);
    }
    g.drawImage(im, (size - w) / 2, size - h, w, h);
    g.restore();
  });
}

function mix(a: string, b: string, t: number): string {
  const p = (x: string) => { const v = parseInt(x.slice(1), 16); return [(v >> 16) & 255, (v >> 8) & 255, v & 255]; };
  if (!/^#[0-9a-f]{6}$/i.test(a) || !/^#[0-9a-f]{6}$/i.test(b)) return b;
  const A = p(a), B = p(b);
  return `rgb(${A.map((v, i) => Math.round(v * (1 - t) + B[i] * t)).join(',')})`;
}
