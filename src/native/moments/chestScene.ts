// The chest moment as the phone's own scene, built from its data (owner 2026-12-02, docs/native.md: "a moment is a scene
// built from its data, never read from a hidden web moment"): goal chests, the Day 1 gift and the seven days of gifts'
// claims, Learn's path chests, the harvest's chests, Ranks prizes. Nothing of the web moment is made or measured: the
// layout is cel.css / celebrate.css written out as numbers, the chest's layers are chest.ts's own SVG strings, the words
// are drawn here, and every beat (the seed of light, the drop, each tap with its cracks, the almost-open, the upgrades
// ×2 ×3 ×4 and their extra chests, the burst, the coins, the prizes pouring out, the words, Continue) is the phone's cue.
// The page plays only the sounds, the character's feelings and the sparks (Stage) on the scene's events.
import { drop, holdPage, momentLight, popIn, spring, squash, uncover } from '../../ui/juice';
import { chestArt, chestTier } from '../../ui/chest';
import { chestGeo, type Pose } from '../../ui/chestKinds';
import { freezeArt } from '../../ui/flat';
import type { Loot } from '../../ui/celebrate';
import { sfx } from '../../ui/sfx';
import { rewardPalette, rgba } from '../../ui/theme';
import { dir } from '../../i18n';
import '../../i18n/late'; // the English strings outside the first page
import { picture } from '../domPicture';
import { Scene, alpha, argb, drawCanvas, play, ready, svgCanvas as svgPicture, want, type MomentEvent, type Played } from '../moment';
import * as stage from '../stage';
import { stageActor } from '../stageActor';
import { charState } from '../../ui/charStates';
import { myFigureCode } from '../../ui/actor';
import { figureSvg, parse } from '../../ui/figure';
import { nFlare } from './flare';
import type { Rarity } from '../../ui/flare';
import { FONT, cText, celOk, cssCol, cssText, glyphs, tEm, tFont, load, round, text, type Txt } from './draw';

// Testing only: localStorage momentOff = 'flare,actor,sparks' leaves those parts out of a chest's opening (to narrow down
// a device problem without a new build).
const OFF = (() => { try { return localStorage.getItem('momentOff') ?? ''; } catch { return ''; } })();

type R = { x: number; y: number; w: number; h: number };
export interface ChestMoment {
  tier: number; up: number; epic: number; least: number; most: number; need: number; almostAt: number; upAt: number[];
  roll: boolean; light: number; loot: Loot[]; from: R | null;
  /** The tier ladder's names (Common, Rare, Epic, Legendary: doc item 22) when its first 4 taps are tries, else null. */
  ladder?: [string, string, string, string] | null;
  words: { kicker: string; title: string; sub: string; ok: string; combo: string; hints: [string, string, string, string]; freeze: string; lightWord: string; rare: string };
  /** Called as it closes, with where the Light's card sat (the Light flies home from there). */
  onClose(lightCard: R | null): void;
}

/** A pose (chestKinds.ts) at a fraction `f` of the way from rest, as a layer's keyframe in the art's own box. */
/** Every build has six cracks (chestGeo). */
const NCRACKS = 6;
const REST = { translate: '0px 0px', rotate: '0deg', scale: '1 1' };
function at(q: Pose, f: number, AW: number, AH: number) {
  return { translate: `${(q.t[0] * f * AW).toFixed(2)}px ${(q.t[1] * f * AH).toFixed(2)}px`, rotate: `${(q.r * f).toFixed(2)}deg`, scale: `${(1 + (q.s[0] - 1) * f).toFixed(3)} ${(1 + (q.s[1] - 1) * f).toFixed(3)}` };
}

/** The box [x0, y0, x1, y1] of a path of M / L / H / V moves (absolute or relative), grown by `pad`. */
function pathBox(d: string, pad: number): number[] {
  const t = d.match(/[MLHVmlhv]|-?[\d.]+/g) ?? [];
  let x = 0, y = 0, cmd = 'M', i = 0;
  const b = [Infinity, Infinity, -Infinity, -Infinity];
  const n = () => +t[i++];
  while (i < t.length) {
    if (/[A-Za-z]/.test(t[i])) cmd = t[i++];
    if (cmd === 'M' || cmd === 'L') { x = n(); y = n(); } else if (cmd === 'm' || cmd === 'l') { x += n(); y += n(); }
    else if (cmd === 'H') x = n(); else if (cmd === 'h') x += n(); else if (cmd === 'V') y = n(); else if (cmd === 'v') y += n();
    else break;
    b[0] = Math.min(b[0], x); b[1] = Math.min(b[1], y); b[2] = Math.max(b[2], x); b[3] = Math.max(b[3], y);
  }
  return [b[0] - pad, b[1] - pad, b[2] + pad, b[3] + pad];
}const SPILL: [number, number][] = [[5, 86], [95, 85], [15, 90], [85, 90], [-2, 81], [102, 80], [27, 91], [73, 91], [50, 91]];
const SPILLS = [3, 4, 6, 7, 9];
const COIN = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="-10 -10 20 22"><circle cy="2" r="9" fill="#e0a000"/><circle r="9" fill="#ffd23f"/><circle r="5" fill="none" stroke="#e0a000" stroke-width="2"/><circle cx="-3.2" cy="-3.2" r="2" fill="#fff8d0"/></svg>';
const TWIN_AT = [[0.96, 0.7], [0.04, 0.7], [0.5, -0.06]];
const UPC: Record<number, [string, string]> = { 2: ['#6fd0ff', '#2a8be0'], 3: ['#c79bff', '#7a3fe0'], 4: ['#ffe07a', '#ff7a3c'] };

interface Tap { p: number; almost: boolean; done: boolean; up: boolean; side: number; a: number; lit: number }

/** The hidden strength of the chest played out ahead (celebrate.ts tapChest's rules; the phone answers each tap at
 *  once, so what each tap does is decided before the first). */
function plan(c: ChestMoment): Tap[] {
  const out: Tap[] = [];
  const upAt = new Set(c.upAt);
  let force = 0, almostDone = false;
  for (let taps = 1; taps <= c.most + 1; taps++) {
    let w = 0.4 + Math.random() * 1.2;
    if (taps > 1 && Math.random() < 0.35) w *= 1.2; // a quick tap now and then
    force += w;
    if (taps < c.least) force = Math.min(force, c.need * (0.6 + 0.3 * taps / c.least));
    if (taps >= c.most) force = Math.max(force, c.need);
    let p = Math.min(1, force / c.need);
    const almost = !almostDone && p >= c.almostAt && taps < c.most;
    if (almost) { almostDone = true; force = Math.min(force, c.need * 0.9); p = force / c.need; }
    const done = p >= 1;
    const a = (5 + c.tier) * (0.6 + 0.6 * p) * (0.85 + Math.random() * 0.3);
    out.push({ p, almost, done, up: upAt.has(taps), side: Math.random() < 0.5 ? -1 : 1, a, lit: done ? NCRACKS : Math.min(NCRACKS - 1, Math.ceil(p * NCRACKS)) });
    if (done) break;
  }
  return out;
}


/** The chest's own pictures (one per layer), made once per tier, size and look and kept by the phone, so the next
 * chest opens without making them again. */
function artPics(tier: number, AW: number, AH: number, SC: number, core: string) {
  const art = chestArt(tier as 0 | 1 | 2 | 3 | 4);
  const defs = [...art.innerHTML.matchAll(/<defs>[\s\S]*?<\/defs>/g)].map((x) => x[0]).join('');
  const layerSvg = (sel: string) => {
    const x = art.querySelector(sel);
    const sv = x?.querySelector(':scope > svg') ?? null;
    return sv ? sv.outerHTML.replace(/<svg([^>]*)>/, `<svg$1>${defs}`) : '';
  };
  const shadowSvg = [...art.children].find((x) => x.tagName.toLowerCase() === 'svg' && x.querySelector('.ck-shadow'))?.outerHTML ?? '';
  const boxSvg = [...art.children].filter((x) => x.tagName.toLowerCase() === 'svg' && !x.querySelector('.ck-shadow'))[0]?.outerHTML ?? '';
  const key = `chest|${tier}|${Math.round(AW * SC)}|${core}|${(art.innerHTML.match(/fill="#[0-9a-f]{6}"/g) ?? []).slice(0, 3).join()}`;
  // the four the scene waits for first
  const ap = (name: string, svg: string, pri = 0, sc = SC) => (svg ? want(`${key}|${name}`, () => svgPicture(svg, AW, AH, sc), { pri }) : 0);
  // the aura is a soft glow: half the phone's scale is plenty (it was the heaviest chest picture to hand over)
  const geo = chestGeo(tier);
  const pPcs = [...art.querySelectorAll(':scope > .ck-pc > svg')].map((x, i) => ap(`pc${i}`, x.outerHTML.replace(/<svg([^>]*)>/, `<svg$1>${defs}`), 2));
  const [pShadow, pBox, pLid, pLock, pMouth, pHeap, pIn, pAura] = [
    ap('shadow', shadowSvg, 2), ap('box', boxSvg, 2), ap('lid', layerSvg('.ck-lid'), 2), ap('lock', layerSvg('.ck-lock'), 2),
    ap('mouth', layerSvg('.ck-mouth')), ap('heap', layerSvg('.ck-heap')), ap('in', layerSvg('.ck-in')), ap('aura', layerSvg('.ck-aura'), 0, Math.min(SC, 1.5)),
  ];
  // Each crack (and the seam) only as big as its own stroke, drawn straight on a canvas: they used to be six full-size
  // chest pictures, mostly empty, made and handed over before the prizes on a slow phone (QA run 102).
  const line = (d: string, w: number, name: string) => {
    const b = pathBox(d, w / 2 + 0.6), k = AW / 80;
    const r = { x: b[0] * k, y: b[1] * k, w: (b[2] - b[0]) * k, h: (b[3] - b[1]) * k };
    const i = want(`${key}|${name}`, () => drawCanvas(r.w, r.h, SC, (g) => {
      g.scale(k, k); g.translate(-b[0], -b[1]);
      g.strokeStyle = core; g.lineWidth = w; g.lineCap = 'round'; g.lineJoin = 'round';
      g.stroke(new Path2D(d));
    }));
    return { i, r };
  };
  const pCracks = geo.cracks.map((d, i) => line(d, 1.3, `crack${i}c`));
  const pSeam = line(geo.seam, 2, 'seamc');
  return { pShadow, pBox, pLid, pLock, pMouth, pHeap, pIn, pAura, pCracks, pSeam, pPcs, geo };
}

/** Makes a chest's pictures ahead (Me shows a ready chest): its tap then starts the moment at once (owner 2026-12-07:
 * "it waits half a second before it opens"). */
export function warmChest(light: number): void {
  try {
    const tier = chestTier(light);
    const SW = Math.min(innerWidth * 0.62, 240);
    artPics(tier, SW, SW * 76 / 80, Math.min(3, window.devicePixelRatio || 1), rewardPalette().core);
    // The character's pictures at the moment's size too (kept per look and size), so it stands there from the start.
    const code = myFigureCode();
    if (code && warmedActor !== `${code}|${SW}`) {
      warmedActor = `${code}|${SW}`;
      const a = stageActor('cel-actor', code, SW * 0.46);
      if (a) void a.ready.then(() => a.hide(0, 0));
    }
  } catch { /* warmed on the tap instead */ }
}
let warmedActor = '';

/** The user's character as one still picture (what the Stage draws at rest: the figure and its shadow), standing in
 *  until the moving one is ready. */
function stillSvg(code: string): string {
  const f = parse(code);
  if (!f) return '';
  const d = new DOMParser().parseFromString(figureSvg(f, { still: true }), 'image/svg+xml').documentElement;
  for (const k of [...d.children]) if (!k.classList.contains('fg-act') && !k.classList.contains('fg-shadow') && k.tagName.toLowerCase() !== 'defs') k.remove();
  return new XMLSerializer().serializeToString(d);
}

/** Plays it; false when the phone could not (nothing is shown then). Resolves when closed. */
export async function playChestMoment(m: ChestMoment): Promise<boolean> {
  try { return await run(m); } catch (e) { console.warn('[w] chest moment', e); return false; }
}

async function run(c: ChestMoment): Promise<boolean> {
  const SC = Math.min(3, window.devicePixelRatio || 1);
  const W = innerWidth, H = innerHeight, rtl = dir() === 'rtl';
  const P = rewardPalette();
  const { tier, words: wd } = c;
  const core = P.core, hi = P.hi, n2 = P.n2, n3 = P.n3;
  const night = `hsl(${P.hue} 55% 13%)`, night3 = `hsl(${P.hue} 35% 4%)`;
  const pics: number[] = [];
  type PO = { pri?: number; after?: Promise<unknown> };
  /** What the prizes and the words after them need: the cards pour only once these are with the phone. */
  const after: number[] = [];
  const pic = (key: string, make: () => HTMLCanvasElement | Promise<HTMLCanvasElement | null> | null, o?: PO) => { const i = want(key, make, o); pics.push(i); if (o?.after) after.push(i); return i; };
  const tpic = (t: Txt, o?: PO) => pic(t.key, () => t.draw(SC), o);

  // ---- layout (cel.css .cel: a centred column, gap 10 px, padding 24 / 16; celebrate.css: the chest's stage
  // min(62vw, 240px), the slot of hint and prizes ≥ 112 px, prize cards 76 px wide, gap 10 / 8)
  const SW = Math.min(W * 0.62, 240);
  const TW = Math.min(340, W - 32);
  const tTap = cssText('cel-tap', ['cel go cel-chest']), tLb = cssText('cel-loot-lb', ['cel go cel-chest']), lbF = tFont(tLb), lbC = cssCol(tLb.c, core);
  const hints = wd.hints.map((h) => cText(h, tTap, core, TW, rtl));
  const tapH = Math.max(...hints.map((x) => x.h));
  const lb = (s: string) => text(s, lbF, lbC, 76, tEm(tLb), rtl);
  const gl = glyphs(lbF, lbC, 16, SC);
  pics.push(gl.i); after.push(gl.i);
  type Card = { l: Loot; label: Txt | null; word: Txt | null; nw: number; h: number; x: number; y: number };
  const cards: Card[] = c.loot.map((l) => {
    if (l.kind === 'light') {
      const word = lb(wd.lightWord), nw = Math.ceil(gl.gw * String(l.n).length + gl.pw);
      return { l, label: null, word, nw, h: 64 + 6 + 16, x: 0, y: 0 };
    }
    const label = lb(l.kind === 'freeze' ? wd.freeze : l.label);
    return { l, label, word: null, nw: 0, h: 64 + 6 + label.h, x: 0, y: 0 };
  });
  const perRow = Math.max(1, Math.floor((W - 32 + 8) / 84));
  const rows: Card[][] = [];
  cards.forEach((cd, i) => { if (i % perRow === 0) rows.push([]); rows[rows.length - 1].push(cd); });
  const lootH = rows.reduce((a, r) => a + Math.max(...r.map((x) => x.h)), 0) + Math.max(0, rows.length - 1) * 10;
  const slotH = Math.max(112, tapH, lootH);
  // cel.css itself (tokens.ts): the kicker, title, line, combo pill and Continue
  const IN = [`cel go cel-${'chest'}`];
  const tKi = cssText('cel-kicker', [...IN, 'cel-text']), tTi = cssText('cel-title', [...IN, 'cel-text']), tSu = cssText('cel-sub', [...IN, 'cel-text']);
  const tCo = cssText('cel-combo', IN);
  const ok = celOk(wd.ok, IN, W - 36, rtl);
  const kick = cText(wd.kicker.toUpperCase(), tKi, n3, TW, rtl);
  const ttl = cText(wd.title, tTi, '#f5f3f7', TW, rtl);
  const sub = cText(wd.sub, tSu, mix(hi, '#bbbbbb', 0.4), TW, rtl);
  const okT = ok.T;
  const okW = ok.w, okH = ok.h;
  const combo = wd.combo ? cText(wd.combo, tCo, core, 300, rtl) : null;
  const comboH = combo ? combo.h + 10 + 6 : 0;
  const colH = SW + 10 + slotH + 10 + (kick.h + 4 + ttl.h + 2 + sub.h) + (combo ? 10 + comboH : 0) + 10 + 14 + okH;
  let y = Math.max(24, (H - colH) / 2);
  const stageR = { x: (W - SW) / 2, y, w: SW, h: SW };
  y += SW + 10;
  const slotY = y;
  const tapY = slotY + (slotH - tapH) / 2;
  let ry = slotY + (slotH - lootH) / 2;
  for (const r of rows) {
    const rw = r.length * 76 + (r.length - 1) * 8;
    let rx = (W - rw) / 2;
    const ordered = rtl ? [...r].reverse() : r;
    for (const cd of ordered) { cd.x = rx; cd.y = ry; rx += 84; }
    ry += Math.max(...r.map((x) => x.h)) + 10;
  }
  y += slotH + 10;
  const kickY = y; y += kick.h + 4;
  const ttlY = y; y += ttl.h + 2;
  const subY = y; y += sub.h;
  let comboY = 0;
  if (combo) { y += 10; comboY = y; y += comboH; }
  y += 10 + 14;
  const okR = { x: (W - okW) / 2, y, w: okW, h: okH };
  const BW = SW, AW = SW, AH = SW * 76 / 80;
  const artY = (SW - AH) / 2;

  // ---- the user's character (on the Stage, over the moment; celebrate.css `.cel-actor`: 46 % of the stage wide, 36 %
  // past its start edge, 4 % below it, kept on screen). Made before the moment's pictures, and what shows only after
  // the taps waits for it (or the first tap, or 4 s), so its own pictures are drawn first; until they are with the
  // phone a still of it stands in its place (QA 2026-12-08, run 95 at 6x: no character for 15 s, no hint).
  const sa = stageActor('cel-actor', undefined, SW * 0.46);
  const aw = SW * 0.46, ah = aw * 1.31, ax = rtl ? Math.min(W - 8 - aw, stageR.x + SW * 1.36 - aw) : Math.max(8, stageR.x - SW * 0.36);
  const ay = stageR.y + SW * 1.04 - ah;
  let live = false, gateOpen!: () => void;
  const gate = new Promise<void>((r) => { gateOpen = r; });
  if (sa) { void sa.ready.then(() => { live = true; gateOpen(); }); window.setTimeout(gateOpen, 4000); } else gateOpen();
  const late: PO = { pri: -1, after: gate };
  const code = myFigureCode();
  const stillI = sa && code ? pic(`chest|still|${code}|${Math.round(aw * SC)}`, () => { const v = stillSvg(code); return v ? svgPicture(v, aw, ah, SC) : null; }, { pri: 1 }) : 0;

  // ---- the chest's pictures, one per layer (chest.ts's own SVG strings; cached per tier, size and look)
  const { pShadow, pBox, pLid, pLock, pMouth, pHeap, pIn, pAura, pCracks, pSeam, pPcs, geo } = artPics(tier, AW, AH, SC, core);
  const lidPose = geo.lid, pcPose = geo.pieces;
  const GL = 0.075 * AW;
  const pGlint = want(`glint|${Math.round(GL * SC)}`, () => svgPicture('<svg viewBox="-3 -3 6 6"><path fill="#fff" d="M0 -3L.8 -.8L3 0L.8 .8L0 3L-.8 .8L-3 0L-.8 -.8Z"/></svg>', GL, GL, SC));
  const coinW = BW * 0.1, coinH = coinW * 1.1;
  const pCoin = want(`coin|${Math.round(coinW * SC)}`, () => svgPicture(COIN, coinW, coinH, SC));
  const BMW = SW * 0.46, BMH = SW * 1.2;
  const pBeam = want(`beam|${Math.round(BMW)}|${core}|${hi}`, () => drawCanvas(BMW, BMH, 1, (g) => {
    const gr = g.createLinearGradient(0, BMH, 0, 0);
    gr.addColorStop(0, alpha(core, 0.9)); gr.addColorStop(0.55, alpha(hi, 0.3)); gr.addColorStop(1, alpha(hi, 0));
    g.fillStyle = gr; g.fillRect(0, 0, BMW, BMH);
    g.globalCompositeOperation = 'destination-in';
    const mk = g.createLinearGradient(0, 0, BMW, 0);
    mk.addColorStop(0, 'rgba(0,0,0,0)'); mk.addColorStop(0.34, '#000'); mk.addColorStop(0.66, '#000'); mk.addColorStop(1, 'rgba(0,0,0,0)');
    g.fillStyle = mk; g.fillRect(0, 0, BMW, BMH);
  }));
  pics.push(pShadow, pBox, pLid, pLock, pMouth, pHeap, pIn, pAura, ...pPcs, ...pCracks.map((p) => p.i), pSeam.i, pGlint, pCoin, pBeam);
  // The upgrade badge ×2 ×3 ×4 (celebrate.css .cel-up: a disc 30 % of the chest, white rim, its own colours).
  const ups = c.up > 1 ? [2, 3, 4].filter((k) => k <= c.up) : [];
  const UB = SW * 0.3, UG = 26;
  const upPic = (k: number) => pic(`chest|up|${k}|${Math.round(UB)}|${SC}`, () => drawCanvas(UB + 2 * UG, UB + 2 * UG, SC, (g) => {
    const [u1, u2] = UPC[k], r = UB / 2, cx = UG + r, cy = UG + r;
    g.shadowColor = u1; g.shadowBlur = 22 * SC;
    g.beginPath(); g.arc(cx, cy + 4, r, 0, Math.PI * 2); g.fillStyle = mix(u2, '#000000', 0.3); g.fill();
    g.shadowBlur = 0;
    const gr = g.createRadialGradient(cx - r * 0.3, cy - r * 0.4, 0, cx, cy, r * 1.25);
    gr.addColorStop(0, '#ffffff'); gr.addColorStop(0.08, '#ffffff'); gr.addColorStop(0.4, u1); gr.addColorStop(0.8, u2); gr.addColorStop(1, u2);
    g.beginPath(); g.arc(cx, cy, r, 0, Math.PI * 2); g.fillStyle = gr; g.fill();
    g.lineWidth = 3; g.strokeStyle = '#ffffff'; g.beginPath(); g.arc(cx, cy, r - 1.5, 0, Math.PI * 2); g.stroke();
    const fs = Math.max(20, Math.min(30, W * 0.07));
    g.font = `900 ${fs}px ${FONT}`; g.textAlign = 'center'; g.textBaseline = 'middle';
    if (k < 4) { g.fillStyle = mix(u2, '#000000', 0.3); g.fillText(`×${k}`, cx, cy + 3); }
    g.fillStyle = k === 4 ? '#5a2400' : '#ffffff'; g.fillText(`×${k}`, cx, cy + 1);
  }));

  // The tier ladder (doc item 22): a pill with the chest's tier over the hint, and 4 pips for its tries. Common is grey,
  // then the upgrade colours (UPC); each try fills its pip, a try that lifts it swaps the pill with a pop.
  const LAD: [string, string][] = [['#c9d0d8', '#6f7a87'], UPC[2], UPC[3], UPC[4]];
  const lad = c.ladder ? c.ladder.map((w, i) => {
    const t = text(w.toUpperCase(), `900 13px ${FONT}`, i === 3 ? '#5a2400' : '#ffffff', 220, 0.1, rtl);
    const pw = t.w + 28, ph = t.h + 10;
    return { pw, ph, i: pic(`chest|lad|${i}|${t.key}|${SC}`, async () => {
      const tt = await t.draw(SC);
      return drawCanvas(pw + 24, ph + 24, SC, (g) => {
        const [u1, u2] = LAD[i];
        g.shadowColor = u1; g.shadowBlur = i ? 16 * SC : 0;
        round(g, 12, 15, pw, ph, ph / 2); g.fillStyle = mix(u2, '#000000', 0.3); g.fill();
        g.shadowBlur = 0;
        round(g, 12, 12, pw, ph, ph / 2);
        const gr = g.createLinearGradient(0, 12, 0, 12 + ph); gr.addColorStop(0, u1); gr.addColorStop(1, u2); g.fillStyle = gr; g.fill();
        g.drawImage(tt, 12 + (pw - t.w) / 2, 12 + (ph - t.h) / 2, t.w, t.h);
      });
    }, { pri: 1 }) };
  }) : [];

  // ---- the scene
  const s = new Scene(W, H);
  const bg = s.layer({ k: 1, c: argb(night3), x: 0, y: 0, w: W, h: H, op: 0 });
  s.layer({ k: 3, st: [[0, argb(night)], [1, argb(night3)]], cx: 0.5, cy: 0.4, rx: 0.9, ry: 0.6, x: 0, y: 0, w: W, h: H, p: bg });
  const flash = s.layer({ k: 3, st: [[0, argb(core, 0.75)], [0.6, argb(n3, 0.15)], [0.8, argb(n3, 0)]], cx: 0.5, cy: 0.42, rx: 0.4, ry: 0.3, x: 0, y: 0, w: W, h: H, op: 0 });
  const SWP = W * 2.2, SHP = H * 1.4;
  const sweep = s.layer({ k: 4, an: 105, st: [[0.42, argb(hi, 0)], [0.48, argb(hi, 0.14)], [0.5, argb(core, 0.26)], [0.52, argb(hi, 0.14)], [0.58, argb(hi, 0)]], x: -0.6 * W, y: -0.2 * H, w: SWP, h: SHP, op: 0 });
  const stg = s.layer({ k: 1, c: '#00000000', ...stageR });
  // The opening flare under the chest as it bursts (celebrate.ts → flare.ts): its rarity, kept behind the prizes.
  const fl = nFlare(s, pics, Math.min(4, tier + (c.epic ? 1 : 0)) as Rarity, BW / 2, AH * 0.42, SW * 1.5, SC, 0, stg);
  // Noor (juice.ts noor(), .cel-stage .cel-noor: 44 px at -6 % / 2 % of the stage): it bobs, hops and glows with each
  // tap and loops round its spot when the chest opens. Its halo (inset -60 %) and core (inset 22 %) as pictures.
  const NR = 44, NH = NR * 2.2, NC = NR * 0.56;
  const nrHalo = pic(`cel-nr-halo|${hi}|${n3}|${SC}`, () => drawCanvas(NH, NH, SC, (g) => {
    const gr = g.createRadialGradient(NH / 2, NH / 2, 0, NH / 2, NH / 2, NH / 2);
    gr.addColorStop(0, rgba(hi, 0.7)); gr.addColorStop(0.38, rgba(n3, 0.3)); gr.addColorStop(0.68, rgba(n3, 0));
    g.fillStyle = gr; g.fillRect(0, 0, NH, NH);
  }), { pri: 1 });
  const nrCore = pic(`cel-nr-core|${hi}|${core}|${SC}`, () => drawCanvas(NC + 24, NC + 24, SC, (g) => {
    const m = 12, r = NC / 2, c0 = m + r;
    g.shadowColor = rgba(hi, 0.7); g.shadowBlur = 14;
    const gr = g.createRadialGradient(m + NC * 0.45, m + NC * 0.4, 0, c0, c0, r);
    gr.addColorStop(0, '#ffffff'); gr.addColorStop(0.3, '#ffffff'); gr.addColorStop(0.52, core); gr.addColorStop(0.72, rgba(hi, 0.8)); gr.addColorStop(0.76, rgba(hi, 0));
    g.fillStyle = gr; g.beginPath(); g.arc(c0, c0, r, 0, Math.PI * 2); g.fill();
  }), { pri: 1 });
  const nrBody = s.layer({ k: 1, c: '#00000000', x: -0.06 * SW, y: 0.02 * SW, w: NR, h: NR, p: stg, op: 0 });
  const nrHop = s.layer({ k: 1, c: '#00000000', x: 0, y: 0, w: NR, h: NR, p: nrBody });
  const nrFlare = s.layer({ k: 1, c: '#00000000', x: 0, y: 0, w: NR, h: NR, p: nrHop });
  const nrHaloL = s.layer({ i: nrHalo, x: (NR - NH) / 2, y: (NR - NH) / 2, w: NH, h: NH, p: nrFlare, op: 0.75 });
  s.layer({ i: nrCore, x: (NR - NC) / 2 - 12, y: (NR - NC) / 2 - 12, w: NC + 24, h: NC + 24, p: nrHop });
  const nrFlareBy = (k: number) => s.anim(nrFlare, [{ transform: `scale(${1 + k})` }, { transform: 'scale(1)' }], { d: 520, easing: 'ease-out' });
  const RS = SW * 1.6;
  const rays = s.layer({ k: 5, c: argb(hi, 0.55), sp: 22, wd: 7, st: [[0, '#ff000000'], [0.18, '#ff000000'], [0.66, '#00000000']], x: -0.3 * SW, y: -0.3 * SW, w: RS, h: RS, p: stg, op: 0 });
  const beam = s.layer({ i: pBeam, x: (SW - BMW) / 2, y: SW * 0.54 - BMH, w: BMW, h: BMH, oy: 1, p: stg, op: 0 });
  const GW = BW * 1.36;
  const glowL = c.epic ? s.layer({ k: 3, st: [[0, '#d9ffecaa'], [0.45, '#73ffe08a'], [1, '#00ffe08a']], cx: 0.5, cy: 0.5, rx: 0.5, ry: 0.5, x: -0.18 * BW, y: -0.18 * BW, w: GW, h: GW, p: stg, op: 0 }) : -1;
  const box = s.layer({ k: 1, c: '#00000000', x: 0, y: 0, w: BW, h: BW, p: stg });
  const UA = BW * 1.28;
  const upAura = c.up > 1 ? s.layer({ k: 3, st: [[0, argb(UPC[c.up][0], 0.7)], [0.3, argb(UPC[c.up][0], 0.7)], [0.52, argb(UPC[c.up][1], 0.35)], [0.7, argb(UPC[c.up][1], 0)]], cx: 0.5, cy: 0.5, rx: 0.5, ry: 0.5, x: -0.14 * BW, y: -0.14 * BW, w: UA, h: UA, p: box, op: 0 }) : -1;
  const nudge = s.layer({ k: 1, c: '#00000000', x: 0, y: 0, w: BW, h: BW, oy: 0.88, p: box });
  const jolt = s.layer({ k: 1, c: '#00000000', x: 0, y: 0, w: BW, h: BW, oy: 0.88, p: nudge });
  const artL = s.layer({ k: 1, c: '#00000000', x: 0, y: artY, w: AW, h: AH, p: jolt });
  const L = (p: number, o: Partial<{ op: number; ox: number; oy: number }> = {}) => (p ? s.layer({ i: p, x: 0, y: 0, w: AW, h: AH, p: artL, ...o }) : -1);
  const aura = L(pAura, { op: 0, ox: geo.aura[0] / 80, oy: geo.aura[1] / 76 });
  L(pShadow);
  const mouth = L(pMouth, { op: 0, ox: geo.mouth[0] / 80, oy: geo.mouth[1] / 76 });
  L(pBox);
  const heap = L(pHeap, { op: 0 });
  const lid = lidPose ? L(pLid, { ox: lidPose.open.ox, oy: lidPose.open.oy }) : -1;
  const inside = pIn && lid >= 0 ? s.layer({ i: pIn, x: 0, y: 0, w: AW, h: AH, p: lid, op: 0 }) : -1;
  // the doors (seen from the start) or the petals (they take the dome's place), each opening about its own edge
  const pcs = pPcs.map((p, i) => L(p, { ox: pcPose[i].open.ox, oy: pcPose[i].open.oy, op: pcPose[i].rest }));
  const lock = L(pLock);
  /** Cracks the opening part open by `f` of its peek (the doors part, the lid lifts and tilts) over `kf` offsets. */
  const peekBy = (fs: number[], offs: (number | undefined)[], d: number, easing?: string) => {
    const kfs = (q: Pose) => fs.map((f, i) => ({ ...at(q, f, AW, AH), ...(offs[i] != null ? { offset: offs[i] } : {}) }));
    if (lid >= 0 && lidPose) s.anim(lid, kfs(lidPose.peek), { d, ...(easing ? { easing } : {}) });
    pcs.forEach((l, i) => { if (l >= 0 && pcPose[i].rest) s.anim(l, kfs(pcPose[i].peek), { d, ...(easing ? { easing } : {}) }); });
  };
  /** Opens it its own way: the lid flips / swings / floats, the doors swing, the petals open as the dome lifts away. */
  const openUp = (lidL: number, pcL: number[], d = 450) => {
    const e = 'cubic-bezier(.2, 1.4, .4, 1)';
    if (lidL >= 0 && lidPose) {
      s.anim(lidL, [REST, at(lidPose.open, 1, AW, AH)], { d, easing: e });
      if (pcPose.length && !pcPose[0].rest) s.anim(lidL, [{ opacity: 1 }, { opacity: 0 }], { d: 260 });
    }
    pcL.forEach((l, i) => {
      if (l < 0) return;
      if (!pcPose[i].rest) s.anim(l, [{ opacity: 0 }, { opacity: 1 }], { d: 180 });
      s.anim(l, [REST, at(pcPose[i].open, 1, AW, AH)], { d: d + i * 40, easing: e });
    });
  };
  const cracks = pCracks.map((p) => s.layer({ i: p.i, ...p.r, p: artL, op: 0 }));
  const seam = s.layer({ i: pSeam.i, ...pSeam.r, p: artL, op: 0 });
  const glints = geo.glints.map(([x, yy]) => s.layer({ i: pGlint, x: ((x - 3) / 80) * AW, y: ((yy - 3) / 76) * AH, w: GL, h: GL * 1.05, p: artL, op: 0 }));
  const coins = SPILL.slice(0, SPILLS[tier]).map(([x, yy]) => s.layer({ i: pCoin, x: (x / 100) * BW - 0.05 * BW, y: (yy / 100) * BW - 0.066 * BW, w: coinW, h: coinH, p: box, op: 0 }));
  const upX = rtl ? 0 : BW - UB, upY = 0.04 * BW;
  const upL = ups.map((k) => s.layer({ i: upPic(k), x: upX - UG, y: upY - UG, w: UB + 2 * UG, h: UB + 2 * UG, p: box, op: 0 }));
  const twins = Array.from({ length: c.up - 1 }, (_, i) => {
    const [fx0, fy0] = TWIN_AT[i];
    const tw = SW * 0.54;
    const tb = s.layer({ k: 1, c: '#00000000', x: (fx0 - 0.27) * SW, y: (fy0 - 0.27) * SW, w: tw, h: tw, p: stg, op: 0, oy: 0.88 });
    const k = tw / BW, aw = AW * k, ah = AH * k, ay = (tw - ah) / 2;
    const tl = (p: number, op = 1, q?: Pose) => (p ? s.layer({ i: p, x: 0, y: ay, w: aw, h: ah, p: tb, op, ox: q?.ox ?? 0.5, oy: q?.oy ?? 0.5025 }) : -1);
    tl(pShadow); tl(pBox);
    const th2 = tl(pHeap, 0), tlid = lidPose ? tl(pLid, 1, lidPose.open) : -1;
    const tpcs = pPcs.map((p, i) => tl(p, pcPose[i].rest, pcPose[i].open));
    const tlock = tl(pLock);
    return { tb, heap: th2, lid: tlid, pcs: tpcs, lock: tlock, k };
  });
  /** An extra chest from an upgrade opens like the first (its pieces scaled with it: the poses are fractions). */
  const openTwin = (tw: (typeof twins)[number]) => {
    const e = 'cubic-bezier(.2, 1.4, .4, 1)', tw2 = AW * tw.k, th = AH * tw.k;
    if (tw.lid >= 0 && lidPose) {
      s.anim(tw.lid, [REST, at(lidPose.open, 1, tw2, th)], { d: 450, easing: e });
      if (pcPose.length && !pcPose[0].rest) s.anim(tw.lid, [{ opacity: 1 }, { opacity: 0 }], { d: 260 });
    }
    tw.pcs.forEach((l, i) => {
      if (l < 0) return;
      if (!pcPose[i].rest) s.anim(l, [{ opacity: 0 }, { opacity: 1 }], { d: 180 });
      s.anim(l, [REST, at(pcPose[i].open, 1, tw2, th)], { d: 450 + i * 40, easing: e });
    });
  };
  const PIP = 9, PG = 9, ladPh = lad.length ? Math.max(...lad.map((x) => x.ph)) : 0, ladY = tapY - ladPh - PIP - 18;
  const ladL = lad.map((x) => s.layer({ i: x.i, x: (W - x.pw) / 2 - 12, y: ladY - 12, w: x.pw + 24, h: x.ph + 24, op: 0 }));
  const dot = (col: string) => [[0, col], [0.8, col], [1, '#00000000']] as [number, string][];
  const pipX = (j: number) => (W - (4 * PIP + 3 * PG)) / 2 + (rtl ? 3 - j : j) * (PIP + PG), pipY = ladY + ladPh + 8;
  const pipE = lad.length ? [0, 1, 2, 3].map((j) => s.layer({ k: 3, st: dot('#40ffffff'), cx: 0.5, cy: 0.5, rx: 0.5, ry: 0.5, x: pipX(j), y: pipY, w: PIP, h: PIP, op: 0 })) : [];
  const pipF = lad.length ? [0, 1, 2, 3].map((j) => s.layer({ k: 3, st: dot('#ffffffff'), cx: 0.5, cy: 0.5, rx: 0.5, ry: 0.5, x: pipX(j), y: pipY, w: PIP, h: PIP, op: 0, ox: 0.5, oy: 0.5 })) : [];
  const SEED = 160;
  const scx = stageR.x + SW / 2, scy = stageR.y + SW / 2;
  const seed = s.layer({ k: 1, c: '#00000000', x: scx - SEED / 2, y: scy - SEED / 2, w: SEED, h: SEED, op: 0 });
  s.layer({ k: 3, st: [[0, argb(n3, 0.55)], [0.35, argb(n3, 0.3)], [1, argb(n3, 0)]], cx: 0.5, cy: 0.5, rx: 0.5, ry: 0.5, x: 0, y: 0, w: SEED, h: SEED, p: seed });
  s.layer({ k: 3, st: [[0, '#ffffffff'], [0.18, '#ffffffff'], [0.4, argb(hi)], [0.7, argb(n2)], [1, argb(n2, 0)]], cx: 0.5, cy: 0.485, rx: 0.15, ry: 0.15, x: 0, y: 0, w: SEED, h: SEED, p: seed });
  const dim = c.epic ? s.layer({ k: 3, st: [[0.3, '#00000000'], [1, '#8c000000']], cx: 0.5, cy: 0.42, rx: 0.6, ry: 0.45, x: 0, y: 0, w: W, h: H, op: 0 }) : -1;
  // The hint under the chest, one picture per wording.
  const tapL = hints.map((t) => s.layer({ i: tpic(t, { pri: 1 }), x: (W - t.w) / 2, y: tapY + (tapH - t.h) / 2, w: t.w, h: t.h, op: 0 }));
  // The prizes: a card each (art in its tile, the name under it; the Light counted in its label).
  const G = 18;
  const tile = (rare: boolean) => pic(`chest|tile|${rare ? 1 : 0}|${n2}|${SC}`, () => drawCanvas(64 + 2 * G, 64 + 2 * G, SC, (g) => {
    if (rare) { g.shadowColor = 'rgba(255, 224, 138, .45)'; g.shadowBlur = 18 * SC; }
    round(g, G, G, 64, 64, 18); g.fillStyle = rgba(P.n1, 0.18); g.fill();
    g.shadowBlur = 0; g.lineWidth = 1; g.strokeStyle = rare ? '#ffe08a' : rgba(n2, 0.45); g.stroke();
  }), late);
  const halo = pic(`chest|halo|${hi}|${SC}`, () => drawCanvas(96, 96, SC, (g) => {
    const gr = g.createRadialGradient(48, 48, 0, 48, 48, 48);
    gr.addColorStop(0, rgba(hi, 0.5)); gr.addColorStop(0.7, rgba(hi, 0)); g.fillStyle = gr; g.fillRect(0, 0, 96, 96);
  }), late);
  const rib = text(wd.rare.toUpperCase(), `900 10px ${FONT}`, '#2a1c00', 120, 0.08, rtl);
  const ribW = rib.w + 14, ribH = rib.h + 4;
  const ribPic = pic(`chest|rib|${Math.round(ribW)}|${SC}|${rib.key}`, async () => {
    const t = await rib.draw(SC);
    return drawCanvas(ribW + 8, ribH + 8, SC, (g) => {
      round(g, 4, 6, ribW, ribH, ribH / 2); g.fillStyle = '#b8892a'; g.fill();
      round(g, 4, 4, ribW, ribH, ribH / 2);
      const gr = g.createLinearGradient(4, 0, 4 + ribW, 0);
      gr.addColorStop(0, '#ffe08a'); gr.addColorStop(0.5, '#fff4c4'); gr.addColorStop(1, '#ffe08a'); g.fillStyle = gr; g.fill();
      g.drawImage(t, 4 + (ribW - rib.w) / 2, 4 + (ribH - rib.h) / 2, rib.w, rib.h);
    });
  }, late);
  let lightCard: R | null = null;
  const cardLs = cards.map((cd) => {
    const rare = cd.l.kind === 'item' && !!cd.l.rare;
    const card = s.layer({ k: 1, c: '#00000000', x: cd.x, y: cd.y, w: 76, h: cd.h, op: 0 });
    const tl = s.layer({ i: tile(rare), x: 6 - G, y: -G, w: 64 + 2 * G, h: 64 + 2 * G, p: card });
    const hl = s.layer({ i: halo, x: 6 + 32 - 48, y: 32 - 48, w: 96, h: 96, p: card, op: 0 });
    const ai = s.layer({ i: pic(`chest|art|${Math.random()}!`, () => prizeArt(cd.l, P, SC), late), x: 6, y: 0, w: 64, h: 64, p: tl === -1 ? card : card });
    let num = -1;
    if (cd.l.kind === 'light') {
      lightCard = { x: cd.x, y: cd.y, w: 76, h: cd.h };
      const word = cd.word!, sp = 4, lw = cd.nw + sp + word.w, lx = (76 - lw) / 2;
      const nx = rtl ? lx + word.w + sp : lx, wx = rtl ? lx : lx + cd.nw + sp;
      num = s.layer({ k: 2, i: gl.i, gw: gl.gw, pw: gl.pw, al: rtl ? 0 : 2, pre: 1, v: 0, x: nx, y: 70, w: cd.nw, h: 16, p: card });
      s.layer({ i: tpic(word, late), x: wx, y: 70 + (16 - word.h) / 2, w: word.w, h: word.h, p: card });
    } else s.layer({ i: tpic(cd.label!, late), x: (76 - cd.label!.w) / 2, y: 70, w: cd.label!.w, h: cd.label!.h, p: card });
    const rb = rare ? s.layer({ i: ribPic, x: 38 - (ribW + 8) / 2, y: -12 - 4, w: ribW + 8, h: ribH + 8, p: card, op: 0 }) : -1;
    return { card, art: ai, halo: hl, num, rib: rb };
  });
  const word = (t: Txt, yy: number) => s.layer({ i: tpic(t, late), x: (W - t.w) / 2, y: yy, w: t.w, h: t.h, op: 0 });
  const wordsL = [word(kick, kickY), word(ttl, ttlY), word(sub, subY)];
  const okL = s.layer({ i: pic(`${ok.key}|${SC}`, () => ok.draw(SC), late), x: okR.x - 20, y: okR.y - 20, w: okW + 40, h: okH + 40, op: 0 });
  s.layer({ i: tpic(okT, late), x: 20 + (okW - okT.w) / 2, y: 20 + (okH - okT.h) / 2, w: okT.w, h: okT.h, p: okL });
  let comboL = -1;
  if (combo) {
    const cw = combo.w + 28;
    comboL = s.layer({ i: pic(`chest|combo|${Math.round(cw)}|${n2}|${SC}`, () => drawCanvas(cw + 24, comboH + 24, SC, (g) => {
      g.shadowColor = rgba(n2, 0.35); g.shadowBlur = 14 * SC;
      round(g, 12, 12, cw, comboH, comboH / 2); g.fillStyle = rgba(n2, 0.2); g.fill();
    }), late), x: (W - cw) / 2 - 12, y: comboY - 12, w: cw + 24, h: comboH + 24, op: 0 });
    s.layer({ i: tpic(combo, late), x: 12 + 14, y: 12 + (comboH - combo.h) / 2, w: combo.w, h: combo.h, p: comboL });
  }

  const stillL = stillI ? s.layer({ i: stillI, x: ax, y: ay, w: aw, h: ah }) : -1;
  if (stillL >= 0) s.cue('stillOut', () => s.anim(stillL, [{ opacity: 1 }, { opacity: 0 }], { d: 220 }));

  // ---- the cues (the same beats as the web moment, celebrate.ts tapChest)
  const roll = c.roll, has = !!(c.from && c.from.w);
  const fall = Math.round(10 + Math.sqrt(260) * 0.5) * (1000 / 60);
  const FLY = Math.max(fall + 120, (has ? 560 : 360) * (roll ? 0.65 : 1)), T = FLY + 140, BURST = FLY + 60;
  const taps = plan(c);
  const Rc = s.rec.bind(s);
  const boxAbs = { x: stageR.x, y: stageR.y, w: BW, h: BW };
  const tapRegion = s.region([boxAbs.x - 12, boxAbs.y - 12, BW + 24, BW + 24], taps.map((_, i) => `tap${i + 1}`), 'tap', false);
  const skipRegion = s.region(null, ['reveal'], 'skip', false);
  const okRegion = s.region(null, [], 'ok', false, true);
  const okBtn = s.region([okR.x - 8, okR.y - 8, okW + 16, okH + 16], [], 'ok', false, true);

  s.cue('in', () => {
    s.anim(bg, [{ opacity: 0 }, { opacity: 1 }], { d: 300, easing: 'ease-out' });
    const dx = has ? c.from!.x + c.from!.w / 2 - scx : 0, dy = has ? c.from!.y + c.from!.h / 2 - scy : 40;
    const k0 = has ? Math.max(0.2, Math.min(3, c.from!.w / 48)) : 0.2, k1 = has ? Math.max(0.2, Math.min(3, c.from!.h / 48)) : 0.2;
    s.anim(seed, [
      { transform: `translate(${dx}px, ${dy}px) scale(${k0}, ${k1})`, opacity: 0.9, offset: 0 },
      { transform: `translate(${dx * 0.45}px, ${dy * 0.45 - (has ? 70 : 0)}px) scale(.8)`, opacity: 1, offset: (FLY * 0.55) / T },
      { transform: 'translate(0px, 0px) scale(.7)', opacity: 1, offset: FLY / T },
      { transform: 'translate(0px, 0px) scale(.2)', opacity: 0, offset: 1 },
    ], { d: T, easing: 'cubic-bezier(.3, 0, .2, 1)', fill: 'both' });
    // The chest comes first (owner 2026-12-07: the light showed before the chest): it drops in at once and stands
    // there; the seed of light flies into it, and only then the flash, the sweep and the sparks.
    drop(Rc(box), { height: 260, squash: 0.26, fill: 'both' });
    s.ev(fall, 'land');
    s.hap(fall, [16]);
    s.hap(0, [8]);
    // Noor pops in (popIn, delay 520), then bobs and breathes (nr-bob / nr-breathe, 2.6 s).
    s.anim(nrBody, [{ opacity: 0, transform: 'scale(.3)' }, { opacity: 1, transform: 'scale(1.12)', offset: 0.55 }, { opacity: 1, transform: 'scale(.96)', offset: 0.8 }, { opacity: 1, transform: 'scale(1)' }], { d: 520, dl: 520, easing: 'ease-out', fill: 'both' });
    s.anim(nrHop, [{ translate: '0px 0px' }, { translate: '0px -7px' }, { translate: '0px 0px' }], { d: 2600, dl: 1040, it: 0, easing: 'ease-in-out' });
    s.anim(nrHaloL, [{ scale: '1' }, { scale: '1.12' }, { scale: '1' }], { d: 2600, it: 0, easing: 'ease-in-out' });
    s.at(BURST, () => {
      s.ev(0, 'burst');
      s.hap(0, [22]);
      s.anim(flash, [{ opacity: 0 }, { opacity: 1, offset: 0.18 }, { opacity: 0 }], { d: 700, easing: 'ease-out' });
      s.anim(sweep, [{ opacity: 1, transform: `translateX(${-0.45 * SWP}px)` }, { opacity: 1, transform: `translateX(${0.45 * SWP}px)` }, { opacity: 0, offset: 1 }], { d: 1400, dl: 100, easing: 'cubic-bezier(.4, 0, .2, 1)', fill: 'backwards' });
      s.anim(tapL[0], [{ opacity: 0 }, { opacity: 1 }], { d: 300, dl: 200 });
      if (ladL.length) {
        s.anim(ladL[0], [{ opacity: 0, transform: 'scale(.6)' }, { opacity: 1, transform: 'scale(1.08)', offset: 0.6 }, { opacity: 1, transform: 'scale(1)' }], { d: 380, dl: 260, easing: 'ease-out' });
        pipE.forEach((l, j) => s.anim(l, [{ opacity: 0 }, { opacity: 1 }], { d: 240, dl: 320 + j * 50 }));
      }
      s.at(500, () => s.anim(tapL[0], [{ opacity: 1 }, { opacity: 0.55 }, { opacity: 1 }], { d: 1800, it: 0, easing: 'ease-in-out' }));
      s.at(1200, () => s.anim(nudge, [
        { translate: '0px 0px', rotate: '0deg' }, { translate: '0px 0px', rotate: '0deg', offset: 0.7 }, { translate: '0px -7px', rotate: '-4deg', offset: 0.76 },
        { translate: '0px -3px', rotate: '4deg', offset: 0.84 }, { translate: '0px 0px', rotate: '-1.5deg', offset: 0.92 }, { translate: '0px 0px', rotate: '0deg' },
      ], { d: 2400, it: 0, easing: 'ease-in-out' }));
      s.tap(roll ? 420 : 620, tapRegion, true);
    });
  });

  let level = 1, shown = 0;
  const hint = (j: number) => {
    if (j === shown) return;
    s.anim(tapL[shown], [{ opacity: 1 }, { opacity: 0 }], { d: 120 });
    s.anim(tapL[j], [{ opacity: 0, transform: 'scale(1.25)' }, { opacity: 1, transform: 'scale(1)' }], { d: 260, easing: 'cubic-bezier(.2, 1.4, .4, 1)' });
    s.at(260, () => s.anim(tapL[j], [{ opacity: 1 }, { opacity: 0.55 }, { opacity: 1 }], { d: 1800, it: 0, easing: 'ease-in-out' }));
    shown = j;
  };
  const strainOf = (p: number) => 900 + 450 - p * 400;
  taps.forEach((x, i) => {
    const n = i + 1;
    s.cue(`tap${n}`, () => {
      s.ev(0, `t:${n}`);
      // Noor: a little jump of joy and a flare, brighter as the chest gives way (noor().hop(p), glow(p)).
      s.anim(nrHop, [{ transform: 'translateY(0px) scale(1, 1)' }, { transform: `translateY(${-(14 + 8 * x.p).toFixed(1)}px) scale(.88, 1.16)`, offset: 0.35 }, { transform: 'translateY(2px) scale(1.06, .94)', offset: 0.72 }, { transform: 'translateY(0px) scale(1, 1)' }], { d: 460, easing: 'ease-out' });
      nrFlareBy(0.5 + 0.25 * x.p);
      s.set(nrHaloL, { op: 0.75 + 0.25 * x.p });
      if (n === 1) s.anim(nudge, [{ translate: '0px 0px', rotate: '0deg' }], { d: 120 });
      const p = x.p, a = x.a, side = x.side;
      s.anim(jolt, [
        { transform: 'translateY(5px) scale(1.1, .88)', offset: 0.14 },
        { transform: `translateY(${-10 - p * 16}px) rotate(${-a * side}deg) scale(.95, 1.07)`, offset: 0.4 },
        { transform: `translateY(-3px) rotate(${a * 0.8 * side}deg)`, offset: 0.62 },
        { transform: `rotate(${-a * 0.35 * side}deg)`, offset: 0.82 },
        { transform: 'none' },
      ], { d: 440 + tier * 30 - p * 60, easing: 'ease-out' });
      if (!x.almost) peekBy([0, 0.15 + p * 0.5, 0], [undefined, 0.4, undefined], 420);
      cracks.forEach((l, j) => { if (l >= 0 && j < x.lit) s.anim(l, [{ opacity: 1 }], { d: 180, easing: 'ease-out' }); });
      if (seam >= 0) s.anim(seam, [{ opacity: p * 0.95 }], { d: 180 });
      if (mouth >= 0 && !x.done) s.anim(mouth, [{ opacity: p * 0.8 }], { d: 180 });
      if (n <= 4 && pipF[n - 1] != null) s.anim(pipF[n - 1], [{ opacity: 1, transform: 'scale(0)' }, { opacity: 1, transform: 'scale(1.6)', offset: 0.5 }, { opacity: 1, transform: 'scale(1)' }], { d: 300, easing: 'ease-out' });
      if (x.up && ladL.length) {
        const k = Math.min(3, level);
        s.anim(ladL[k - 1], [{ opacity: 1, transform: 'scale(1)' }, { opacity: 0, transform: 'scale(1.4)' }], { d: 200, easing: 'ease-in' });
        s.anim(ladL[k], [{ opacity: 0, transform: 'scale(.3) rotate(-8deg)' }, { opacity: 1, transform: 'scale(1.35) rotate(3deg)', offset: 0.45 }, { opacity: 1, transform: 'scale(.94) rotate(-1deg)', offset: 0.72 }, { opacity: 1, transform: 'scale(1) rotate(0deg)' }], { d: 560, dl: 60, easing: 'ease-out' });
        s.hap(60, [12, 40, 24]);
      }
      if (x.up) {
        level++;
        const j = ups.indexOf(level);
        if (j > 0) s.anim(upL[j - 1], [{ opacity: 0 }], { d: 120 });
        if (j >= 0) s.anim(upL[j], [{ transform: 'scale(0) rotate(-30deg)', opacity: 1 }, { transform: 'scale(1.6) rotate(8deg)', offset: 0.45 }, { transform: 'scale(.9) rotate(-3deg)', offset: 0.7 }, { transform: 'scale(1) rotate(0deg)', opacity: 1 }], { d: 520, easing: 'ease-out' });
        if (upAura >= 0) s.anim(upAura, [{ transform: 'scale(.4)', opacity: 0 }, { transform: 'scale(1.35)', opacity: 1, offset: 0.3 }, { transform: 'scale(1)', opacity: 0.85 }], { d: 700, easing: 'ease-out' });
      }
      if (x.almost) {
        s.ev(0, 'almost');
        peekBy([0, 0.9, 1, 0, -0.1, 0], [undefined, 0.3, 0.5, 0.78, 0.88, undefined], 620, 'cubic-bezier(.3, 0, .5, 1)');
        if (mouth >= 0) s.anim(mouth, [{ opacity: 0.4 }, { opacity: 1, offset: 0.3 }, { opacity: 1, offset: 0.55 }, { opacity: 0.6, offset: 0.78 }, { opacity: 0.6 }], { d: 620 });
        s.anim(beam, [{ opacity: 0, scale: '1 .3' }, { opacity: 0.55, scale: '1 .8', offset: 0.35 }, { opacity: 0.4, scale: '1 .7', offset: 0.6 }, { opacity: 0, scale: '1 .2', offset: 0.8 }, { opacity: 0 }], { d: 620 });
        hint(3);
        s.at(470, () => {
          squash(Rc(jolt), 0.32, { stiffness: 420, damping: 12 });
          s.anim(stg, [{ translate: '0px 0px' }, { translate: '-4px 2px' }, { translate: '3px -1px' }, { translate: '-1px 0px' }, { translate: '0px 0px' }], { d: 240 });
          s.ev(0, 'slam');
        });
      } else if (!x.done) hint(p >= 0.62 ? 2 : 1);
      if (!x.done) { s.go(strainOf(p), `strain${n}`, 900, 'strain'); return; }
      s.tap(0, tapRegion, false);
      // Every hint goes (the last one's slow pulse may only begin after this tap: a second, later move keeps them out,
      // so "Almost!" never stays under the prizes).
      for (const l of tapL) { s.anim(l, [{ opacity: 0 }], { d: 150 }); s.anim(l, [{ opacity: 0 }, { opacity: 0 }], { d: 1, dl: 320 }); }
      const crouch = c.epic ? 560 + c.epic * 220 : 170;
      if (c.epic) {
        s.ev(0, 'charge');
        if (dim >= 0) s.anim(dim, [{ opacity: 0 }, { opacity: 1 }], { d: 500, easing: 'ease' });
        if (glowL >= 0) s.anim(glowL, [{ opacity: 0 }, { opacity: 1 }], { d: 600, easing: 'ease' });
        s.anim(jolt, [{ transform: 'translateY(6px) scale(1.08, .9)', offset: 0.3 }, { transform: 'translate(-2px, 9px) scale(1.14, .84)', offset: 0.55 }, { transform: 'translate(2px, 10px) scale(1.16, .82)', offset: 0.75 }, { transform: 'translateY(11px) scale(1.18, .8)' }], { d: crouch, easing: 'cubic-bezier(.3, 0, .7, 1)' });
      } else s.anim(jolt, [{ transform: 'translateY(9px) scale(1.16, .8)' }], { d: crouch, easing: 'cubic-bezier(.3, 0, .7, 1)' });
      s.go(crouch + 10, 'open', 0, 'open');
    }, { cancel: ['strain'] });
    if (!x.done) {
      s.cue(`strain${n}`, () => {
        const p = x.p, a = 1.5 + p * 5;
        s.anim(artL, [{ rotate: '0deg' }, { rotate: `${-a}deg` }, { rotate: `${a}deg` }, { rotate: `${-a * 0.6}deg` }, { rotate: `${a * 0.3}deg` }, { rotate: '0deg' }], { d: 300 + p * 120, easing: 'ease-in-out' });
        if (p > 0.35) {
          peekBy([0, (2 + p * 4) / 18, 0], [undefined, 0.3, undefined], 260);
          s.ev(0, `s:${n}`);
        }
        s.go(strainOf(p), `strain${n}`, 900, 'strain');
      });
    }
  });

  const extra = c.up > 1 ? 480 + (c.up - 1) * 300 : 0;
  const GAP = roll ? 420 : 650;
  const pourAt = (roll ? 400 : 650 + c.epic * 250) + extra;
  s.cue('open', () => {
    s.ev(0, 'open');
    for (const l of [...ladL, ...pipE, ...pipF]) s.anim(l, [{ opacity: 0 }], { d: 200 });
    // Noor loops round its spot (noor().cheer()), then flares bright.
    s.anim(nrHop, Array.from({ length: 13 }, (_, i) => { const q = (i / 12) * Math.PI * 2; return { transform: `translate(${(Math.sin(q) * 18).toFixed(1)}px, ${(-Math.abs(Math.sin(q / 2)) * 26 + (1 - Math.cos(q)) * 4).toFixed(1)}px) scale(${(1 + 0.25 * Math.sin(q / 2)).toFixed(3)})` }; }), { d: 900, easing: 'cubic-bezier(.4, 0, .3, 1)' });
    s.at(700, () => nrFlareBy(1.4));
    squash(Rc(jolt), -0.3, { stiffness: 300, damping: 10 });
    s.anim(box, [{ transform: 'scale(.92, 1.08)' }, { transform: 'scale(1.12, .9)', offset: 0.4 }, { transform: 'none' }], { d: 500, easing: 'cubic-bezier(.2, 1.6, .4, 1)' });
    openUp(lid, pcs);
    if (inside >= 0) s.anim(inside, [{ opacity: 1 }], { d: 200 });
    if (heap >= 0) s.anim(heap, [{ opacity: 1 }], { d: 200 });
    if (lock >= 0) s.anim(lock, [{ opacity: 0 }], { d: 150 });
    for (const l of cracks) if (l >= 0) s.anim(l, [{ opacity: 0 }], { d: 300 });
    if (seam >= 0) s.anim(seam, [{ opacity: 0 }], { d: 300 });
    if (mouth >= 0) s.anim(mouth, [{ opacity: 1, scale: '.6' }, { scale: '1.5 2.2', offset: 0.3 }, { opacity: 1, scale: '1.15 1.4' }], { d: 1600, easing: 'ease-out' });
    if (aura >= 0) { s.anim(aura, [{ opacity: 0 }, { opacity: 1 }], { d: 300 }); s.anim(aura, [{ rotate: '0deg' }, { rotate: '360deg' }], { d: 22000, it: 0 }); }
    glints.forEach((g, i) => s.anim(g, [{ scale: '0', opacity: 0 }, { scale: '1', opacity: 1, offset: 0.4 }, { scale: '.4', opacity: 0.5, offset: 0.7 }, { scale: '0', opacity: 0 }], { d: 1600, dl: i * 300, it: 0, easing: 'ease-in-out' }));
    s.anim(rays, [{ opacity: 0, scale: '.4' }, { opacity: c.epic ? 1 : 0.9, scale: '1' }], { d: 1000, easing: 'ease-out' });
    if (!OFF.includes('flare')) fl.burst(16);
    s.at(1000, () => s.anim(rays, [{ rotate: '0deg' }, { rotate: '360deg' }], { d: 26000, it: 0 }));
    s.anim(beam, [{ opacity: 0, scale: '1 .1' }, { opacity: 1, scale: '1 1', offset: 0.25 }, { opacity: 0.35, scale: '1 .85' }], { d: 1800, easing: 'ease-out' });
    if (dim >= 0) s.anim(dim, [{ opacity: 0 }], { d: 500 });
    if (glowL >= 0) s.anim(glowL, [{ opacity: 0 }], { d: 600 });
    if (c.epic) s.anim(flash, [{ opacity: 0 }, { opacity: 0.9, offset: 0.12 }, { opacity: 0 }], { d: 1400, easing: 'ease-out' });
    if (c.epic) s.ev(260, 'open2');
    if (!OFF.includes('actor')) s.ev(50, 'cheer');
    coins.forEach((l, i) => {
      const [x, yy] = SPILL[i];
      const dx = (0.5 - x / 100) * BW, dy = (0.4 - yy / 100) * BW, top = -BW * (0.28 + (i % 3) * 0.08);
      s.anim(l, [
        { translate: `${dx}px ${dy}px`, opacity: 0 }, { translate: `${dx * 0.55}px ${dy + top}px`, opacity: 1, offset: 0.42 },
        { translate: '0px 0px', opacity: 1, offset: 0.8 }, { translate: `0px ${-BW * 0.04}px`, opacity: 1, offset: 0.9 }, { translate: '0px 0px', opacity: 1 },
      ], { d: 720 + (i % 3) * 90, dl: 80 + i * 55, easing: 'cubic-bezier(.25, .6, .4, 1)', fill: 'backwards' });
    });
    twins.forEach((tw, i) => s.at(380 + i * 300, () => {
      s.anim(tw.tb, [
        { transform: `translateY(${-1.6 * SW * 0.54}px) scale(.7, 1.3)`, opacity: 0 }, { transform: `translateY(${0.06 * SW * 0.54}px) scale(1.28, .74)`, opacity: 1, offset: 0.55 },
        { transform: `translateY(${-0.06 * SW * 0.54}px) scale(.92, 1.08)`, opacity: 1, offset: 0.78 }, { transform: 'none', opacity: 1 },
      ], { d: 560, easing: 'cubic-bezier(.4, 0, .6, 1)' });
      s.ev(0, `w:${i}`);
      s.at(330, () => {
        s.anim(tw.tb, [{ transform: 'scale(.92, 1.08)' }, { transform: 'scale(1.12, .9)', offset: 0.4 }, { transform: 'none' }], { d: 500, easing: 'cubic-bezier(.2, 1.6, .4, 1)' });
        openTwin(tw);
        if (tw.heap >= 0) s.anim(tw.heap, [{ opacity: 1 }], { d: 200 });
        if (tw.lock >= 0) s.anim(tw.lock, [{ opacity: 0 }], { d: 150 });
        s.ev(0, `wo:${i}`);
      });
    }));
    // The page starts the pour once the prizes' pictures are with the phone (at once on most phones; a slow phone
    // opened cold keeps the open chest glowing a moment longer rather than pouring empty cards).
    s.ev(pourAt, 'pourAt');
  });

  const mx = scx, my = stageR.y + SW * 0.42;
  s.cue('pour', () => {
    s.tap(0, skipRegion, true);
    cardLs.forEach((cd, i) => s.at(i * GAP, () => {
      const r = cards[i];
      const dx = mx - (r.x + 38), dy = my - (r.y + r.h / 2);
      s.anim(cd.card, [
        { transform: `translate(${dx}px, ${dy}px) scale(.15)`, opacity: 0 },
        { transform: `translate(${dx * 0.45}px, ${dy * 0.45 - 110}px) scale(1.35)`, opacity: 1, offset: 0.55 },
        { transform: 'scale(.9)', opacity: 1, offset: 0.86 },
        { transform: 'none', opacity: 1 },
      ], { d: 780, easing: 'cubic-bezier(.3, 0, .3, 1)', fill: 'backwards' });
      s.hap(0, [8]);
      s.at(700, () => {
        s.ev(0, `l:${i}`);
        squash(Rc(cd.art), 0.3);
        s.anim(cd.halo, [{ opacity: 0, transform: 'scale(.4)' }, { opacity: 1, offset: 0.3 }, { opacity: 0.45, transform: 'none' }], { d: 1600, easing: 'ease-out' });
        if (cd.rib >= 0) s.anim(cd.rib, [{ transform: 'scale(0)', opacity: 1 }, { transform: 'none', opacity: 1 }], { d: 500, easing: 'cubic-bezier(.3, 1.6, .5, 1)', fill: 'backwards' });
        if (cd.num >= 0) {
          const l = c.loot[i];
          const n = l.kind === 'light' ? l.n : 0;
          s.count(cd.num, 0, n, 900);
          s.ev(0, `n:${i}`);
          s.at(900, () => spring(Rc(cd.num), (d) => ({ transform: `scale(${1 + 0.35 * d})` }), { from: 1, to: 0, stiffness: 600, damping: 18 }));
        }
      });
    }));
    s.go(cardLs.length * GAP + (roll ? 300 : 500), 'reveal', 0, 'pour');
  });
  s.cue('reveal', () => {
    s.ev(0, 'reveal');
    s.tap(0, skipRegion, false);
    cardLs.forEach((cd, i) => {
      s.anim(cd.card, [{ opacity: 1, transform: 'none' }], { d: 1 });
      s.anim(cd.halo, [{ opacity: 0.45 }], { d: 1 });
      if (cd.rib >= 0) s.anim(cd.rib, [{ transform: 'none', opacity: 1 }], { d: 1 });
      if (cd.num >= 0) {
        const l = c.loot[i];
        s.count(cd.num, l.kind === 'light' ? l.n : 0, l.kind === 'light' ? l.n : 0, 1);
      }
    });
    const delays = [0, 80, 200];
    wordsL.forEach((l, i) => s.anim(l, i === 1
      ? [{ opacity: 0, transform: 'translateY(14px) scale(.9)' }, { opacity: 1, transform: 'none' }]
      : [{ opacity: 0, transform: 'translateY(10px)' }, { opacity: 1, transform: 'none' }], { d: i === 1 ? 700 : 600, dl: delays[i] ?? 0, easing: i === 1 ? 'cubic-bezier(.2, 1.3, .4, 1)' : 'ease-out', fill: 'backwards' }));
    s.anim(okL, [{ opacity: 0, transform: 'translateY(10px)' }, { opacity: 1, transform: 'none' }], { d: 600, dl: 350, easing: 'cubic-bezier(.2, 1.4, .4, 1)', fill: 'backwards' });
    if (comboL >= 0) s.at(120, () => popIn(Rc(comboL)));
    s.tap(0, okBtn, true);
    s.tap(700, okRegion, true);
  }, { cancel: ['pour'], fin: true });
  s.data.start = 'in';
  s.own.push(...pics);

  // ---- played; the page answers the beats with sounds, sparks (Stage) and the character
  const lite = momentLight();
  const sid = stage.stageOn() ? stage.stageId() : 0;
  const spark = (x: number, yy: number, n: number, power: number) => { if (sid && !OFF.includes('sparks')) stage.call('sparksDo', { id: sid, a: 'burst', x, y: yy, n, power }); };
  if (sid) stage.call('sparks', { id: sid, rect: { x: 0, y: 0, w: W, h: H }, dpr: stage.dpr(), lite, colors: [P.n1, n3, hi, core].map((x) => stage.argb(x)) });
  if (sa) sa.place({ x: ax, y: ay, w: aw, h: ah }, 0, true);
  const bx = stageR.x + BW / 2, by = stageR.y + BW * 0.45, bTop = stageR.y + BW * 0.42, bBot = stageR.y + BW;
  const timers: number[] = [];
  const later = (ms: number, f: () => void) => timers.push(window.setTimeout(f, ms));
  let played: Played | null = null, closed = false, poured = false;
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
    c.onClose(lightCard);
    void (played?.end(260) ?? Promise.resolve()).then(() => done());
  };
  const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') close(); };
  const on = (e: MomentEvent) => {
    const [n, arg] = e.n.split(':');
    const i = Number(arg);
    if (n === 'burst') { spark(scx, scy, tier >= 2 ? 90 : 60, tier >= 2 ? 1.15 : 0.9); sa?.show(0, 0, 0); }
    else if (n === 'land') { sfx.land(); sa?.excited(); spark(bx, bBot - BW * 0.12, 16, 0.4); }
    else if (n === 't') {
      gateOpen();
      const x = taps[i - 1];
      if (!x) return;
      sfx.tap(x.p, tier);
      if (i === 1) sa?.lean(1); else charState(sa, 'tap', { k: 0.25 + 0.35 * x.p });
      spark(bx, by, 12 + Math.round(x.p * 30), 0.45 + x.p * 0.4);
      if (x.up) {
        spark(bx, by, 60, 1.1);
        later(140, () => spark(bx, by, 34, 1.1));
        sfx.rare(350);
        later(120, () => sfx.shimmer());
        sa?.face('wow', 1200);
        charState(sa, 'tap', { k: 1 });
      }
    }
    else if (n === 's') { const x = taps[i - 1]; if (x) sfx.strain(x.p, tier); }
    else if (n === 'almost') { sfx.almost(tier); spark(bx, stageR.y + BW * 0.4, 30 + tier * 8, 0.75); charState(sa, 'tap', { k: 0.9 }); sa?.face('wow', 1100); }
    else if (n === 'slam') spark(bx, bBot - BW * 0.14, 14, 0.4);
    else if (n === 'charge') sfx.rare(c.epic ? 560 + c.epic * 220 : 170);
    else if (n === 'open') { sfx.open(c.epic, tier); spark(bx, bTop, 60 + tier * 24 + c.epic * 40, 0.95 + tier * 0.1 + c.epic * 0.15); }
    else if (n === 'open2') spark(bx, bTop, 50 + c.epic * 20, 1.1);
    else if (n === 'cheer') charState(sa, c.epic ? 'big' : 'cheer', { ms: c.epic ? 2400 : 2200 });
    else if (n === 'w') sfx.whoosh();
    else if (n === 'wo') {
      const [fx0, fy0] = TWIN_AT[i] ?? [0.5, 0.5];
      spark(stageR.x + SW * fx0, stageR.y + SW * fy0, 50, 0.95);
      sfx.open(1, tier);
      charState(sa, 'tap', { k: 0.6 });
    }
    else if (n === 'l') {
      const r = cards[i], l = c.loot[i];
      const rare = !!(l && l.kind === 'item' && l.rare);
      if (r) spark(r.x + 38, r.y + 32, 22 + tier * 4 + (rare ? 40 : 0), rare ? 0.8 : 0.55);
      sfx.pop(i, rare);
      if (i > 0 || rare) charState(sa, 'tap', { k: rare ? 0.9 : 0.35 });
    }
    else if (n === 'n') { for (let k = 0; k < 8; k++) later(70 + k * 105, () => sfx.tick()); }
    else if (n === 'pourAt') void ready(after, 5000).then(() => { if (!closed && !poured) { poured = true; played?.cue('pour'); } });
    else if (n === 'reveal') {
      poured = true;
      if (sid) stage.call('sparksDo', { id: sid, a: 'motes', on: true });
      sfx.shimmer();
      if (combo) later(260, () => { spark(W / 2, comboY + comboH / 2, 18, 0.5); sfx.shimmer(); });
      later(1400, () => { if (!closed) uncover(); });
    }
    else if (n === 'ok') close();
  };
  await ready([pShadow, pBox, pLid, pLock, ...pPcs].filter(Boolean), 1500);
  // The moving character already there (its pictures made ahead): no still in its place.
  if (live && stillL >= 0) s.box(stillL).op = 0;
  try { played = await play(s, on); } catch { if (sid) stage.call('sparksDo', { id: sid, a: 'off', ms: 0 }); sa?.hide(0, 0); return false; }
  // The moving one takes over from the still once the phone has its pictures (a moment more to draw its first frame).
  if (!live && stillL >= 0 && sa) void sa.ready.then(() => later(260, () => { if (!closed) played?.cue('stillOut'); }));
  window.addEventListener('hashchange', close);
  document.addEventListener('keydown', onKey);
  holdPage(true);
  await finished;
  return true;
}

// ---------- a prize's picture (64 × 64 tile), from its own SVG where it has one

const SVGNS = 'http://www.w3.org/2000/svg';
async function prizeArt(l: Loot, P: ReturnType<typeof rewardPalette>, sc: number): Promise<HTMLCanvasElement | null> {
  if (l.kind === 'light') {
    // celebrate.css .cel-orb: 38 px, white core into the theme's light, a soft glow.
    return drawCanvas(64, 64, sc, (g) => {
      g.shadowColor = rgba(P.n3, 0.5); g.shadowBlur = 18 * sc;
      const gr = g.createRadialGradient(32 - 2, 32 - 4, 0, 32, 32, 19 / 0.72);
      gr.addColorStop(0, '#ffffff'); gr.addColorStop(0.16, '#ffffff'); gr.addColorStop(0.42, P.hi); gr.addColorStop(0.68, P.n2); gr.addColorStop(0.72, rgba(P.n2, 0));
      g.beginPath(); g.arc(32, 32, 19, 0, Math.PI * 2); g.fillStyle = gr; g.fill();
    });
  }
  const node = l.kind === 'freeze' ? freezeArt() : l.art;
  return nodeArt(node, sc);
}

const svgUrl = (svg: string) => `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
function svgString(el: Element): string {
  const c = el.cloneNode(true) as Element;
  if (!c.getAttribute('xmlns')) c.setAttribute('xmlns', SVGNS);
  return new XMLSerializer().serializeToString(c);
}
async function draw64(src: string, w: number, h: number, sc: number): Promise<HTMLCanvasElement> {
  const im = await load(src);
  return drawCanvas(64, 64, sc, (g) => g.drawImage(im, (64 - w) / 2, (64 - h) / 2, w, h));
}
async function nodeArt(n: Node, sc: number): Promise<HTMLCanvasElement | null> {
  if (!(n instanceof Element)) return null;
  // A bare drawing (trophies, the freeze, a frame's SVG): 44 px, as celebrate.css sets it.
  if (n.tagName.toLowerCase() === 'svg') return draw64(svgUrl(svgString(n)), 44, 44, sc);
  if (n instanceof HTMLImageElement && n.src) return draw64(n.src, 52, 52, sc);
  // A "×2" tag (cel.css .cel-x2: a gold disc filling the tile).
  if (n.classList.contains('cel-x2') || n.classList.contains('gw-x2')) {
    const txt = n.textContent ?? '';
    return drawCanvas(64, 64, sc, (g) => {
      g.shadowColor = '#ffd36b99'; g.shadowBlur = 18 * sc;
      const gr = g.createRadialGradient(22, 19, 0, 32, 32, 40);
      gr.addColorStop(0, '#fff6c9'); gr.addColorStop(0.55, '#ffcf4d'); gr.addColorStop(1, '#e59a1c');
      g.beginPath(); g.arc(32, 32, 32, 0, Math.PI * 2); g.fillStyle = gr; g.fill(); g.shadowBlur = 0;
      g.font = `900 26px ${FONT}`; g.fillStyle = '#2b1a00'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(txt, 32, 33);
    });
  }
  // A row of drawings (the seven days' lamps): side by side, bottom-aligned, 1 px apart.
  const kids = [...n.children];
  if (kids.length > 1 && kids.every((k) => k.tagName.toLowerCase() === 'svg')) {
    const sz = kids.map((k) => [parseFloat(k.getAttribute('width') ?? '24'), parseFloat(k.getAttribute('height') ?? '24')]);
    const rw = sz.reduce((a, [w]) => a + w, 0) + kids.length - 1, rh = Math.max(...sz.map(([, h]) => h));
    const ims = await Promise.all(kids.map((k) => load(svgUrl(svgString(k)))));
    return drawCanvas(64, 64, sc, (g) => {
      let x = (64 - rw) / 2;
      ims.forEach((im, i) => { g.drawImage(im, x, (64 + rh) / 2 - sz[i][1], sz[i][0], sz[i][1]); x += sz[i][0] + 1; });
    });
  }
  // One drawing inside a wrapper: that drawing.
  if (kids.length === 1 && (kids[0].tagName.toLowerCase() === 'svg' || kids[0] instanceof HTMLImageElement)) return nodeArt(kids[0], sc);
  // Anything else (a character piece on its disc, a framed avatar) is the prize's own markup drawn as a picture.
  const hold = document.createElement('div');
  hold.style.cssText = 'position:fixed;left:-9999px;top:0;width:64px;height:64px;display:grid;place-items:center;pointer-events:none';
  hold.append(n);
  document.body.append(hold);
  try {
    const url = await picture(hold, 64, 64, sc, { type: 'image/png' });
    return await draw64(url, 64, 64, sc);
  } finally { hold.remove(); }
}

function mix(a: string, b: string, t: number): string {
  const p = (x: string) => { const n = parseInt(x.slice(1), 16); return [(n >> 16) & 255, (n >> 8) & 255, n & 255]; };
  if (!/^#[0-9a-f]{6}$/i.test(a) || !/^#[0-9a-f]{6}$/i.test(b)) return b;
  const A = p(a), B = p(b);
  return `rgb(${A.map((v, i) => Math.round(v * (1 - t) + B[i] * t)).join(',')})`;
}
