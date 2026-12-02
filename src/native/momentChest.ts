// The chest moment played by the phone (moment.ts): goal chests, the Day 1 gift and the seven days of gifts' claims,
// Learn's path chests, the harvest's chests. celebrate.ts builds the moment as always (its layout, words, prizes and
// the hidden random strength of the chest); here it is measured once, its pictures drawn, and every beat of the web
// moment written as the phone's cues: the seed of light, the drop, each tap (jolt, cracks, the lid peeking, the hint),
// the almost-open, the upgrades (×2 ×3 ×4) and their extra chests, the burst, the coins, the prizes pouring out one by
// one, the words, Continue. The page plays only the sounds, the character's feelings and the sparks on its events.
import { drop, holdPage, popIn, squash, spring, uncover } from '../ui/juice';
import { chestArt } from '../ui/chest';
import type { Loot } from '../ui/celebrate';
import type { Sparks } from '../ui/sparks';
import type { Actor } from '../ui/actor';
import { sfx } from '../ui/sfx';
import { mt } from '../i18n/moments';
import { t } from '../i18n';
import { sheet, type Shot } from './domPicture';
import { stageActor, type StageActor } from './stageActor';
import { stageOn } from './stage';
import { Scene, drawCanvas, play, ready, svgCanvas, want, type MomentEvent } from './moment';
import './moment.css';

export interface ChestCtx {
  el: HTMLElement; stage: HTMLElement; chestBox: HTMLElement; jolt: HTMLElement; tapLine: HTMLElement;
  upBadge: HTMLElement | null; upAura: HTMLElement | null;
  lootCards: HTMLElement[]; loot: Loot[]; lootLight: HTMLElement | null; ok: HTMLElement; comboPill: HTMLElement;
  canvas: HTMLCanvasElement; tier: number; up: number; epic: number; least: number; most: number; need: number; almostAt: number;
  upAt: Set<number>; streakN: number; roll: boolean; light: number; from: DOMRect | undefined;
  makeSparks(): Sparks; mount(onGone: () => void): void; flyHome(from: Element): void;
}

const CRACKS = ['M27 40l3 5.5-2.2 4.5 3.6 5.5 -1.6 4', 'M53 38.5l-2.4 6.5 3 3.6-2.2 6.4', 'M15 29l5.5 2.6 3.6-2.2', 'M64 45l-4.8 3 2 4.6-3.8 4', 'M41 15.5l-1.4 4.6 2.8 2.8-1.8 3.6', 'M33 60l3.4-3.2 3.6 2.6 3.2-3.4'];
const SPILL: [number, number][] = [[5, 86], [95, 85], [15, 90], [85, 90], [-2, 81], [102, 80], [27, 91], [73, 91], [50, 91]];
const SPILLS = [3, 4, 6, 7, 9];
const COIN = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="-10 -10 20 22"><circle cy="2" r="9" fill="#e0a000"/><circle r="9" fill="#ffd23f"/><circle r="5" fill="none" stroke="#e0a000" stroke-width="2"/><circle cx="-3.2" cy="-3.2" r="2" fill="#fff8d0"/></svg>';
const TWIN_AT = [[0.96, 0.7], [0.04, 0.7], [0.5, -0.06]];
const UPC: Record<number, [string, string]> = { 2: ['#6fd0ff', '#2a8be0'], 3: ['#c79bff', '#7a3fe0'], 4: ['#ffe07a', '#ff7a3c'] };

interface Tap { p: number; almost: boolean; done: boolean; up: boolean; side: number; a: number; lit: number }

/** The hidden strength of the chest played out ahead (celebrate.ts tapChest, the same rules; the phone answers each
 *  tap at once, so what each tap does is decided before the first). */
function plan(c: ChestCtx): Tap[] {
  const out: Tap[] = [];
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
    out.push({ p, almost, done, up: c.upAt.has(taps), side: Math.random() < 0.5 ? -1 : 1, a, lit: done ? CRACKS.length : Math.min(CRACKS.length - 1, Math.ceil(p * CRACKS.length)) });
    if (done) break;
  }
  return out;
}

const vars = (el: Element) => {
  const cs = getComputedStyle(el);
  return (k: string, d: string) => cs.getPropertyValue(k).trim() || d;
};
/** Relative box of `el` inside `to` (CSS px). */
const rel = (r: DOMRect, to: DOMRect) => ({ x: r.left - to.left, y: r.top - to.top, w: r.width, h: r.height });

function crop(src: HTMLCanvasElement, y: number, w: number, h: number, scale: number): HTMLCanvasElement {
  const c = document.createElement('canvas');
  c.width = Math.max(1, Math.round(w * scale)); c.height = Math.max(1, Math.round(h * scale));
  c.getContext('2d')!.drawImage(src, 0, Math.round(y * scale), c.width, c.height, 0, 0, c.width, c.height);
  return c;
}

/** Plays the chest natively. False when it could not start (the caller plays the web moment). Resolves when closed. */
export async function nativeChest(c: ChestCtx): Promise<boolean> {
  const SC = Math.min(3, window.devicePixelRatio || 1);
  const el = c.el;
  // 1. Measured as it will look: the moment in the page, unseen, every part at its final place.
  el.classList.add('cel-measure', 'go');
  const hold = { close: () => { /* set once it plays */ } };
  c.mount(() => hold.close());
  // The user's character, drawn by the native stage over its place beside the chest.
  let me: StageActor | null = null;
  if (stageOn()) {
    me = stageActor('cel-actor');
    if (me) c.stage.append(me.el);
  }
  let ok = false;
  try {
    ok = await build(c, me, SC, hold);
  } catch { ok = false; }
  if (!ok) {
    me?.hide(0, 0);
    me?.el.remove();
    el.classList.remove('cel-measure', 'go', 'opened', 'revealed');
    for (const x of c.lootCards) x.classList.remove('in', 'landed');
    el.remove();
  }
  return ok;
}

async function build(c: ChestCtx, me: StageActor | null, SC: number, hold: { close: () => void }): Promise<boolean> {
  const { el, tier } = c;
  const W = innerWidth, H = innerHeight;
  const v = vars(el);
  const core = v('--rw-core', '#fff6d8'), hi = v('--rw-hi', '#ffe9a8'), n2 = v('--rw-n2', '#ffb84a'), n3 = v('--rw-n3', '#ffd36b');
  const night = v('--rw-night', '#0d1f2a'), night3 = v('--rw-night3', '#030809');
  // Rects at rest: the chest, its art, the slot of words and prizes.
  const stageR = c.stage.getBoundingClientRect();
  const boxR = c.chestBox.getBoundingClientRect();
  const artEl = c.jolt.querySelector<HTMLElement>('.ck-art')!;
  const artR = artEl.getBoundingClientRect();
  const tapR = c.tapLine.closest('.cel-tap')!.getBoundingClientRect();
  // The final state (opened, every prize in) for the words and the cards.
  el.classList.add('opened', 'revealed');
  for (const x of c.lootCards) x.classList.add('in', 'landed');
  const textEls = ['.cel-kicker', '.cel-text h2', '.cel-sub'].map((s) => el.querySelector<HTMLElement>(s)).filter((x): x is HTMLElement => !!x);
  const textR = textEls.map((x) => x.getBoundingClientRect());
  const okR = c.ok.getBoundingClientRect();
  const comboOn = !!c.comboPill.textContent;
  const comboR = c.comboPill.getBoundingClientRect();
  const cardArt = c.lootCards.map((x) => x.querySelector<HTMLElement>('.cel-loot-art')!);
  const cardLb = c.lootCards.map((x) => x.querySelector<HTMLElement>('.cel-loot-lb')!);
  const cardR = c.lootCards.map((x) => x.getBoundingClientRect());
  // The "Rare" ribbon (a ::before of the card on the web): an element of its own here, to be drawn.
  const ribbons = c.lootCards.map((x) => {
    if (!x.classList.contains('rare') || !x.dataset.rare) return null;
    const r = document.createElement('span');
    r.textContent = x.dataset.rare;
    Object.assign(r.style, { position: 'absolute', top: '-12px', left: '50%', translate: '-50% 0', whiteSpace: 'nowrap', font: '900 10px/1 var(--font-ui, inherit)',
      letterSpacing: '.08em', textTransform: 'uppercase', color: '#2a1c00', background: 'linear-gradient(90deg, #ffe08a, #fff4c4, #ffe08a)', padding: '3px 7px',
      borderRadius: '999px', boxShadow: '0 2px 0 #b8892a', zIndex: '2' });
    x.append(r);
    return r;
  });
  const ribR = ribbons.map((r) => r?.getBoundingClientRect() ?? null);
  const artRs = cardArt.map((x) => x.getBoundingClientRect());
  const lbRs = cardLb.map((x) => x.getBoundingClientRect());
  const numR = c.lootLight?.getBoundingClientRect() ?? null;
  const numCs = c.lootLight ? getComputedStyle(c.lootLight) : null;
  el.classList.remove('opened', 'revealed');
  for (const x of c.lootCards) x.classList.remove('in', 'landed');

  // 2. The pictures. The page's words in one drawing (every language, every direction), the art straight from SVG.
  const G = 18; // room round a card for its glow
  const pad = (e: HTMLElement): Partial<CSSStyleDeclaration> => {
    const cs = getComputedStyle(e);
    return { borderRadius: cs.borderRadius, boxShadow: cs.boxShadow, visibility: 'visible', opacity: '1', transform: 'none', translate: 'none', scale: 'none' };
  };
  const hints = ['cel.tapOpen', 'cel.tapMore', 'cel.tapNear', 'cel.tapAlmost'] as const;
  const tapEl = c.tapLine.closest<HTMLElement>('.cel-tap')!;
  const shots: Shot[] = [];
  const tapShots = hints.map((k) => {
    shots.push({ el: tapEl, w: tapR.width + 2 * G, h: tapR.height + 8, top: 4, root: { ...pad(tapEl), marginLeft: `${G}px`, width: `${tapR.width}px` },
      before: () => { c.tapLine.textContent = k === 'cel.tapOpen' ? t('cel.tapOpen') : mt(k); } });
    return shots.length - 1;
  });
  const ups = c.up > 1 ? [2, 3, 4].filter((k) => k <= c.up) : [];
  if (c.upBadge) { c.upBadge.textContent = `×${c.up}`; c.upBadge.className = `cel-up u${c.up} on`; }
  const upR = c.upBadge?.getBoundingClientRect();
  const upShots = ups.map((k) => {
    shots.push({ el: c.upBadge!, w: (upR?.width ?? 60) + 2 * G, h: (upR?.height ?? 60) + 2 * G, top: G, root: { ...pad(c.upBadge!), position: 'relative', inset: 'auto', marginLeft: `${G}px`, opacity: '1', width: `${upR?.width ?? 60}px`, height: `${upR?.height ?? 60}px`, minWidth: '0' },
      before: () => { c.upBadge!.textContent = `×${k}`; c.upBadge!.className = `cel-up u${k} on`; } });
    return shots.length - 1;
  });
  const reveal = () => { el.classList.add('opened', 'revealed'); for (const x of c.lootCards) x.classList.add('in', 'landed'); };
  const lightText = c.lootLight?.textContent ?? '';
  const textShots = textEls.map((e, i) => { shots.push({ el: e, w: textR[i].width + 2 * G, h: textR[i].height + 12, top: 6, root: { ...pad(e), marginLeft: `${G}px`, width: `${textR[i].width}px` }, before: reveal }); return shots.length - 1; });
  shots.push({ el: c.ok, w: okR.width + 2 * G, h: okR.height + 2 * G, top: G, root: { ...pad(c.ok), marginLeft: `${G}px`, width: `${okR.width}px` }, before: reveal });
  const okShot = shots.length - 1;
  const comboShot = comboOn ? (shots.push({ el: c.comboPill, w: comboR.width + 2 * G, h: comboR.height + 2 * G, top: G, root: { ...pad(c.comboPill), marginLeft: `${G}px` }, before: reveal }), shots.length - 1) : -1;
  const artShots = cardArt.map((e, i) => { shots.push({ el: e, w: artRs[i].width + 2 * G, h: artRs[i].height + 2 * G, top: G, root: { ...pad(e), marginLeft: `${G}px` }, before: reveal }); return shots.length - 1; });
  const lbShots = cardLb.map((e, i) => {
    shots.push({ el: e, w: lbRs[i].width + 8, h: lbRs[i].height + 4, top: 2, root: { ...pad(e), marginLeft: '4px', width: `${lbRs[i].width}px` },
      before: () => { reveal(); if (c.lootLight && e.contains(c.lootLight)) c.lootLight.textContent = ''; } });
    return shots.length - 1;
  });
  const ribShots = ribbons.map((e, i) => {
    if (!e) return -1;
    shots.push({ el: e, w: ribR[i]!.width + 8, h: ribR[i]!.height + 8, top: 2, root: { position: 'static', translate: 'none', marginLeft: '4px', boxShadow: '0 2px 0 #b8892a', borderRadius: '999px' } });
    return shots.length - 1;
  });
  // Two drawings: what shows first (the hints, the upgrade badges) and the rest (words, prizes, Continue), each drawn
  // while the moment already plays. The page is put back as it was once both are drawn.
  const early = tapShots.length + upShots.length;
  const restore = () => {
    for (const r of ribbons) r?.remove();
    if (c.lootLight) c.lootLight.textContent = lightText;
    el.classList.remove('opened', 'revealed');
    for (const x of c.lootCards) x.classList.remove('in', 'landed');
    c.tapLine.textContent = t('cel.tapOpen');
  };
  type Sheet = Promise<{ canvas: HTMLCanvasElement; at: number[] }>;
  // Drawn one after the other (each puts the page in its own state while it is copied), starting now.
  const sheetA: Sheet = sheet(shots.slice(0, early), SC);
  const sheetB: Sheet = sheetA.catch(() => null).then(() => sheet(shots.slice(early), SC)).finally(restore);
  const shotPic = (i: number) => want(`shot|${Math.random()}!`, async () => {
    const first = i < early;
    const sh = await (first ? sheetA : sheetB);
    return crop(sh.canvas, sh.at[first ? i : i - early], shots[i].w, shots[i].h, SC);
  });

  // Asked in the order they show: the chest, the hints, the rest (the light is drawn by the phone itself).
  // The chest's own layers, one picture each (cached per tier and size: the next chest starts at once).
  const art = chestArt(tier as 0 | 1 | 2 | 3 | 4);
  const defs = [...art.innerHTML.matchAll(/<defs>[\s\S]*?<\/defs>/g)].map((m) => m[0]).join('');
  const layerSvg = (sel: string) => {
    const x = sel === '' ? art : art.querySelector(sel);
    const s = x?.querySelector(':scope > svg') ?? null;
    return s ? s.outerHTML.replace(/<svg([^>]*)>/, `<svg$1>${defs}`) : '';
  };
  const shadowSvg = [...art.children].find((x) => x.tagName.toLowerCase() === 'svg' && x.querySelector('.ck-shadow'))?.outerHTML ?? '';
  const boxSvg = [...art.children].filter((x) => x.tagName.toLowerCase() === 'svg' && !x.querySelector('.ck-shadow'))[0]?.outerHTML ?? '';
  const AW = artR.width, AH = artR.height;
  const key = `chest|${tier}|${Math.round(AW * SC)}|${document.documentElement.dataset.theme ?? ''}|${(art.innerHTML.match(/fill="#[0-9a-f]{6}"/g) ?? []).slice(0, 3).join()}`;
  const ap = (name: string, svg: string) => (svg ? want(`${key}|${name}`, () => svgCanvas(svg, AW, AH, SC)) : 0);
  const [pShadow, pBox, pLid, pLock, pMouth, pHeap, pIn, pAura] = [
    ap('shadow', shadowSvg), ap('box', boxSvg), ap('lid', layerSvg('.ck-lid')), ap('lock', layerSvg('.ck-lock')),
    ap('mouth', layerSvg('.ck-mouth')), ap('heap', layerSvg('.ck-heap')), ap('in', layerSvg('.ck-in')), ap('aura', layerSvg('.ck-aura')),
  ];
  const ownA = shots.slice(0, early).map((_, i) => shotPic(i));
  const crackSvg = (d: string, wdt: number) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 80 76"><path d="${d}" fill="none" stroke="${core}" stroke-width="${wdt}" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
  const pCracks = CRACKS.map((d, i) => want(`${key}|crack${i}|${core}`, () => svgCanvas(crackSvg(d, 1.3), AW, AH, SC)));
  const pSeam = want(`${key}|seam|${core}`, () => svgCanvas(crackSvg('M10 38.2H70', 2), AW, AH, SC));
  const GL = 0.075 * AW;
  const pGlint = want(`glint|${Math.round(GL * SC)}`, () => svgCanvas('<svg viewBox="-3 -3 6 6"><path fill="#fff" d="M0 -3L.8 -.8L3 0L.8 .8L0 3L-.8 .8L-3 0L-.8 -.8Z"/></svg>', GL, GL, SC));
  const BW = boxR.width;
  const coinW = BW * 0.1, coinH = coinW * 1.1;
  const pCoin = want(`coin|${Math.round(coinW * SC)}`, () => svgCanvas(COIN, coinW, coinH, SC));
  // The beam out of the open chest (two gradients crossed: a picture).
  const BMW = stageR.width * 0.46, BMH = stageR.height * 1.2;
  const pBeam = want(`beam|${Math.round(BMW)}|${core}|${hi}`, () => drawCanvas(BMW, BMH, 1, (g) => {
    const gr = g.createLinearGradient(0, BMH, 0, 0);
    gr.addColorStop(0, alpha(core, 0.9)); gr.addColorStop(0.55, alpha(hi, 0.3)); gr.addColorStop(1, alpha(hi, 0));
    g.fillStyle = gr; g.fillRect(0, 0, BMW, BMH);
    g.globalCompositeOperation = 'destination-in';
    const m = g.createLinearGradient(0, 0, BMW, 0);
    m.addColorStop(0, 'rgba(0,0,0,0)'); m.addColorStop(0.34, '#000'); m.addColorStop(0.66, '#000'); m.addColorStop(1, 'rgba(0,0,0,0)');
    g.fillStyle = m; g.fillRect(0, 0, BMW, BMH);
  }));
  // Glyphs of the counted Light, in the label's own font.
  let glyphs = 0, gw = 0;
  if (numR && numCs) {
    const font = `${numCs.fontStyle} ${numCs.fontWeight} ${numCs.fontSize} ${numCs.fontFamily}`;
    const mg = document.createElement('canvas').getContext('2d')!;
    mg.font = font;
    gw = Math.ceil(mg.measureText('0').width + 1);
    const gh = numR.height;
    glyphs = want(`glyphs|${font}|${numCs.color}|${SC}`, () => drawCanvas(gw * 11, gh, SC, (g) => {
      g.font = font; g.fillStyle = numCs.color; g.textAlign = 'center'; g.textBaseline = 'middle';
      '0123456789+'.split('').forEach((ch, j) => g.fillText(ch, gw * j + gw / 2, gh / 2 + 1));
    }));
  }
  const own = [...ownA, ...shots.slice(early).map((_, i) => shotPic(early + i))];

  // 3. The scene: layers bottom to top, in CSS px of the screen (children in their parent's box).
  const s = new Scene(W, H);
  s.own.push(...own);
  // The sky: its colour at once, its gradient over it once drawn.
  const bg = s.layer({ k: 1, c: argb(night3), x: 0, y: 0, w: W, h: H, op: 0 });
  s.layer({ k: 3, st: [[0, argb(night)], [1, argb(night3)]], cx: 0.5, cy: 0.4, rx: 0.9, ry: 0.6, x: 0, y: 0, w: W, h: H, p: bg });
  const flash = s.layer({ k: 3, st: [[0, argb(core, 0.75)], [0.6, argb(n3, 0.15)], [0.8, argb(n3, 0)]], cx: 0.5, cy: 0.42, rx: 0.4, ry: 0.3, x: 0, y: 0, w: W, h: H, op: 0 });
  const SW = W * 2.2, SH = H * 1.4;
  const sweep = s.layer({ k: 4, an: 105, st: [[0.42, argb(hi, 0)], [0.48, argb(hi, 0.14)], [0.5, argb(core, 0.26)], [0.52, argb(hi, 0.14)], [0.58, argb(hi, 0)]], x: -0.6 * W, y: -0.2 * H, w: SW, h: SH, op: 0 });
  const stage = s.layer({ k: 1, c: '#00000000', x: stageR.left, y: stageR.top, w: stageR.width, h: stageR.height });
  const RS = stageR.width * 1.6;
  const rays = s.layer({ k: 5, c: argb(hi, 0.55), sp: 22, wd: 7, st: [[0, '#ff000000'], [0.18, '#ff000000'], [0.66, '#00000000']], x: -0.3 * stageR.width, y: -0.3 * stageR.height, w: RS, h: RS, p: stage, op: 0 });
  const beam = pBeam ? s.layer({ i: pBeam, x: (stageR.width - BMW) / 2, y: stageR.height * 0.54 - BMH, w: BMW, h: BMH, oy: 1, p: stage, op: 0 }) : -1;
  const b0 = rel(boxR, stageR);
  const GW = BW * 1.36;
  const glowL = c.epic ? s.layer({ k: 3, st: [[0, '#d9ffecaa'], [0.45, '#73ffe08a'], [1, '#00ffe08a']], cx: 0.5, cy: 0.5, rx: 0.5, ry: 0.5, x: b0.x - 0.18 * BW, y: b0.y - 0.18 * boxR.height, w: GW, h: GW, p: stage, op: 0 }) : -1;
  const box = s.layer({ k: 1, c: '#00000000', ...b0, p: stage });
  const UA = BW * 1.28;
  const upAura = c.up > 1 ? s.layer({ k: 3, st: [[0, argb(UPC[c.up][0], 0.7)], [0.3, argb(UPC[c.up][0], 0.7)], [0.52, argb(UPC[c.up][1], 0.35)], [0.7, argb(UPC[c.up][1], 0)]], cx: 0.5, cy: 0.5, rx: 0.5, ry: 0.5, x: -0.14 * BW, y: -0.14 * boxR.height, w: UA, h: UA, p: box, op: 0 }) : -1;
  const nudge = s.layer({ k: 1, c: '#00000000', x: 0, y: 0, w: BW, h: boxR.height, oy: 0.88, p: box });
  const jolt = s.layer({ k: 1, c: '#00000000', x: 0, y: 0, w: BW, h: boxR.height, oy: 0.88, p: nudge });
  const a0 = rel(artR, boxR);
  const artL = s.layer({ k: 1, c: '#00000000', ...a0, p: jolt });
  const L = (p: number, o: Partial<{ op: number; ox: number; oy: number }> = {}) => (p ? s.layer({ i: p, x: 0, y: 0, w: AW, h: AH, p: artL, ...o }) : -1);
  const aura = L(pAura, { op: 0, oy: 0.5263 });
  L(pShadow);
  const mouth = L(pMouth, { op: 0, oy: 0.5025 });
  L(pBox);
  const heap = L(pHeap, { op: 0 });
  const lid = L(pLid, { oy: 0.5025 });
  const inside = pIn ? s.layer({ i: pIn, x: 0, y: 0, w: AW, h: AH, p: lid, op: 0 }) : -1;
  const lock = L(pLock);
  const cracks = pCracks.map((p) => L(p, { op: 0 }));
  const seam = L(pSeam, { op: 0 });
  const glints = pGlint ? [[16, 12], [66, 16], [70, 44], [9, 50]].map(([x, y]) => s.layer({ i: pGlint, x: ((x - 3) / 80) * AW, y: ((y - 3) / 76) * AH, w: GL, h: GL * 1.05, p: artL, op: 0 })) : [];
  // Coins, where each lands, round the chest.
  const coins = pCoin ? SPILL.slice(0, SPILLS[tier]).map(([x, y]) => s.layer({ i: pCoin, x: (x / 100) * BW - 0.05 * BW, y: (y / 100) * boxR.height - 0.066 * BW, w: coinW, h: coinH, p: box, op: 0 })) : [];
  // The upgrade badge (×2 ×3 ×4), one picture each, in the chest's corner.
  const upL = ups.map((k, i) => {
    const r = rel(upR!, boxR);
    return s.layer({ i: own[upShots[i]], x: r.x - G, y: r.y - G, w: shots[upShots[i]].w, h: shots[upShots[i]].h, p: box, op: 0 });
  });
  // The extra chests of an upgraded one.
  const twins = Array.from({ length: c.up - 1 }, (_, i) => {
    const [fx0, fy0] = TWIN_AT[i];
    const tw = stageR.width * 0.54, th = stageR.height * 0.54;
    const tb = s.layer({ k: 1, c: '#00000000', x: (fx0 - 0.27) * stageR.width, y: (fy0 - 0.27) * stageR.height, w: tw, h: th, p: stage, op: 0, oy: 0.88 });
    const k = tw / BW, aw = AW * k, ah = AH * k, ay = (th - ah) / 2;
    const tl = (p: number, op = 1) => (p ? s.layer({ i: p, x: 0, y: ay, w: aw, h: ah, p: tb, op, oy: 0.5025 }) : -1);
    tl(pShadow); tl(pBox);
    const th2 = tl(pHeap, 0), tlid = tl(pLid), tlock = tl(pLock);
    return { tb, heap: th2, lid: tlid, lock: tlock };
  });
  // The seed of light.
  const SEED = 160;
  const seed = s.layer({ k: 1, c: '#00000000', x: stageR.left + stageR.width / 2 - SEED / 2, y: stageR.top + stageR.height / 2 - SEED / 2, w: SEED, h: SEED, op: 0 });
  s.layer({ k: 3, st: [[0, argb(n3, 0.55)], [0.35, argb(n3, 0.3)], [1, argb(n3, 0)]], cx: 0.5, cy: 0.5, rx: 0.5, ry: 0.5, x: 0, y: 0, w: SEED, h: SEED, p: seed });
  s.layer({ k: 3, st: [[0, '#ffffffff'], [0.18, '#ffffffff'], [0.4, argb(hi)], [0.7, argb(n2)], [1, argb(n2, 0)]], cx: 0.5, cy: 0.485, rx: 0.15, ry: 0.15, x: 0, y: 0, w: SEED, h: SEED, p: seed });
  const dim = c.epic ? s.layer({ k: 3, st: [[0.3, '#00000000'], [1, '#8c000000']], cx: 0.5, cy: 0.42, rx: 0.6, ry: 0.45, x: 0, y: 0, w: W, h: H, op: 0 }) : -1;
  // The hint under the chest, one picture per wording.
  const tapL = tapShots.map((i, j) => s.layer({ i: own[i], x: tapR.left - G, y: tapR.top - 4, w: shots[i].w, h: shots[i].h, op: 0, ...(j ? {} : {}) }));
  // The prizes: art and label, the counted Light in its label.
  const cards = c.lootCards.map((_, i) => {
    const card = s.layer({ k: 1, c: '#00000000', x: cardR[i].left, y: cardR[i].top, w: cardR[i].width, h: cardR[i].height, op: 0 });
    const ar = rel(artRs[i], cardR[i]), lr = rel(lbRs[i], cardR[i]);
    const artI = s.layer({ i: own[artShots[i]], x: ar.x - G, y: ar.y - G, w: shots[artShots[i]].w, h: shots[artShots[i]].h, p: card });
    const lb = s.layer({ i: own[lbShots[i]], x: lr.x - 4, y: lr.y - 2, w: shots[lbShots[i]].w, h: shots[lbShots[i]].h, p: card });
    let num = -1;
    if (glyphs && numR && c.lootLight && c.lootCards[i].contains(c.lootLight)) {
      const nr = rel(numR, lbRs[i]);
      const rtl = numCs?.direction === 'rtl';
      num = s.layer({ k: 2, i: glyphs, gw, al: rtl ? 0 : 2, pre: 1, v: 0, x: nr.x + 4, y: nr.y + 2, w: nr.w, h: nr.h, p: lb });
    }
    const ri = ribShots[i];
    const rib = ri >= 0 ? s.layer({ i: own[ri], x: ribR[i]!.left - cardR[i].left - 4, y: ribR[i]!.top - cardR[i].top - 2, w: shots[ri].w, h: shots[ri].h, p: card, op: 0 }) : -1;
    return { card, art: artI, lb, num, rib };
  });
  const words = textShots.map((i, j) => s.layer({ i: own[i], x: textR[j].left - G, y: textR[j].top - 6, w: shots[i].w, h: shots[i].h, op: 0 }));
  const okL = s.layer({ i: own[okShot], x: okR.left - G, y: okR.top - G, w: shots[okShot].w, h: shots[okShot].h, op: 0 });
  const comboL = comboShot >= 0 ? s.layer({ i: own[comboShot], x: comboR.left - G, y: comboR.top - G, w: shots[comboShot].w, h: shots[comboShot].h, op: 0 }) : -1;

  // 4. The cues.
  const roll = c.roll, has = !!(c.from && c.from.width);
  const FLY = (has ? 560 : 360) * (roll ? 0.65 : 1), GATHER = roll ? 200 : 300, T = FLY + (roll ? 300 : 420), BURST = FLY + GATHER;
  const fall = Math.round(10 + Math.sqrt(260) * 0.5) * (1000 / 60);
  const taps = plan(c);
  const R = s.rec.bind(s);
  const cx = stageR.left + stageR.width / 2, cy = stageR.top + stageR.height / 2;
  const tapRegion = s.region([boxR.left - 12, boxR.top - 12, boxR.width + 24, boxR.height + 24], taps.map((_, i) => `tap${i + 1}`), 'tap', false);
  const skipRegion = s.region(null, ['reveal'], 'skip', false);
  const okRegion = s.region(null, [], 'ok', false, true);
  const okBtn = s.region([okR.left - 8, okR.top - 8, okR.width + 16, okR.height + 16], [], 'ok', false, true);

  s.cue('in', () => {
    s.anim(bg, [{ opacity: 0 }, { opacity: 1 }], { d: 300, easing: 'ease-out' });
    // The seed: from the Claim button to the middle, gathers, bursts.
    const dx = has ? c.from!.left + c.from!.width / 2 - cx : 0, dy = has ? c.from!.top + c.from!.height / 2 - cy : 40;
    const k0 = has ? Math.max(0.2, Math.min(3, c.from!.width / 48)) : 0.2, k1 = has ? Math.max(0.2, Math.min(3, c.from!.height / 48)) : 0.2;
    s.anim(seed, [
      { transform: `translate(${dx}px, ${dy}px) scale(${k0}, ${k1})`, opacity: 0.9, offset: 0 },
      { transform: `translate(${dx * 0.45}px, ${dy * 0.45 - (has ? 70 : 0)}px) scale(.8)`, opacity: 1, offset: (FLY * 0.55) / T },
      { transform: 'translate(0px, 0px) scale(1)', offset: FLY / T },
      { transform: 'translate(0px, 0px) scale(.62)', offset: (FLY + GATHER) / T },
      { transform: 'translate(0px, 0px) scale(2.6)', opacity: 0, offset: 1 },
    ], { d: T, easing: 'cubic-bezier(.3, 0, .2, 1)', fill: 'both' });
    s.hap(0, [8]);
    s.at(BURST, () => {
      s.ev(0, 'burst');
      s.hap(0, [22]);
      if (flash >= 0) s.anim(flash, [{ opacity: 0 }, { opacity: 1, offset: 0.18 }, { opacity: 0 }], { d: 700, easing: 'ease-out' });
      if (sweep >= 0) s.anim(sweep, [{ opacity: 1, transform: `translateX(${-0.45 * SW}px)` }, { opacity: 1, transform: `translateX(${0.45 * SW}px)` }, { opacity: 0, offset: 1 }], { d: 1400, dl: 100, easing: 'cubic-bezier(.4, 0, .2, 1)', fill: 'backwards' });
      drop(R(box), { height: 260, squash: 0.26, fill: 'both' });
      s.ev(fall, 'land');
      s.hap(fall, [16]);
      // The hint breathes under the chest; the chest nudges now and then until the first tap.
      s.anim(tapL[0], [{ opacity: 0 }, { opacity: 1 }], { d: 300, dl: 200 });
      s.at(500, () => s.anim(tapL[0], [{ opacity: 1 }, { opacity: 0.55 }, { opacity: 1 }], { d: 1800, it: 0, easing: 'ease-in-out' }));
      s.at(1200, () => s.anim(nudge, [
        { translate: '0px 0px', rotate: '0deg' }, { translate: '0px 0px', rotate: '0deg', offset: 0.7 }, { translate: '0px -7px', rotate: '-4deg', offset: 0.76 },
        { translate: '0px -3px', rotate: '4deg', offset: 0.84 }, { translate: '0px 0px', rotate: '-1.5deg', offset: 0.92 }, { translate: '0px 0px', rotate: '0deg' },
      ], { d: 2400, it: 0, easing: 'ease-in-out' }));
      s.tap(roll ? 420 : 620, tapRegion, true);
    });
  });

  // Each tap, as planned.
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
      if (n === 1) s.anim(nudge, [{ translate: '0px 0px', rotate: '0deg' }], { d: 120 });
      const p = x.p, a = x.a, side = x.side;
      s.anim(jolt, [
        { transform: 'translateY(5px) scale(1.1, .88)', offset: 0.14 },
        { transform: `translateY(${-10 - p * 16}px) rotate(${-a * side}deg) scale(.95, 1.07)`, offset: 0.4 },
        { transform: `translateY(-3px) rotate(${a * 0.8 * side}deg)`, offset: 0.62 },
        { transform: `rotate(${-a * 0.35 * side}deg)`, offset: 0.82 },
        { transform: 'none' },
      ], { d: 440 + tier * 30 - p * 60, easing: 'ease-out' });
      if (!x.almost && lid >= 0) s.anim(lid, [{ translate: '0px 0px', rotate: '0deg' }, { translate: `0px ${(((-2 - p * 7) / 0.76) / 100) * AH}px`, rotate: `${-2 - p * 5}deg`, offset: 0.4 }, { translate: '0px 0px', rotate: '0deg' }], { d: 420 });
      cracks.forEach((l, j) => { if (l >= 0 && j < x.lit) s.anim(l, [{ opacity: 1 }], { d: 180, easing: 'ease-out' }); });
      if (seam >= 0) s.anim(seam, [{ opacity: p * 0.95 }], { d: 180 });
      if (mouth >= 0 && !x.done) s.anim(mouth, [{ opacity: p * 0.8 }], { d: 180 });
      if (x.up) {
        level++;
        const j = ups.indexOf(level);
        if (j > 0) s.anim(upL[j - 1], [{ opacity: 0 }], { d: 120 });
        if (j >= 0) s.anim(upL[j], [{ transform: 'scale(0) rotate(-30deg)', opacity: 1 }, { transform: 'scale(1.6) rotate(8deg)', offset: 0.45 }, { transform: 'scale(.9) rotate(-3deg)', offset: 0.7 }, { transform: 'scale(1) rotate(0deg)', opacity: 1 }], { d: 520, easing: 'ease-out' });
        if (upAura >= 0) s.anim(upAura, [{ transform: 'scale(.4)', opacity: 0 }, { transform: 'scale(1.35)', opacity: 1, offset: 0.3 }, { transform: 'scale(1)', opacity: 0.85 }], { d: 700, easing: 'ease-out' });
        s.hap(0, level >= 4 ? [30, 60, 30, 60, 40] : [24, 50, 24]);
      }
      if (x.almost) {
        s.ev(0, 'almost');
        if (lid >= 0) s.anim(lid, [
          { translate: '0px 0px', rotate: '0deg' }, { translate: `0px ${-0.16 * AH}px`, rotate: '-11deg', offset: 0.3 }, { translate: `0px ${-0.18 * AH}px`, rotate: '-13deg', offset: 0.5 },
          { translate: '0px 0px', rotate: '0deg', offset: 0.78 }, { translate: `0px ${-0.02 * AH}px`, rotate: '1deg', offset: 0.88 }, { translate: '0px 0px', rotate: '0deg' },
        ], { d: 620, easing: 'cubic-bezier(.3, 0, .5, 1)' });
        if (mouth >= 0) s.anim(mouth, [{ opacity: 0.4 }, { opacity: 1, offset: 0.3 }, { opacity: 1, offset: 0.55 }, { opacity: 0.6, offset: 0.78 }, { opacity: 0.6 }], { d: 620 });
        if (beam >= 0) s.anim(beam, [{ opacity: 0, scale: '1 .3' }, { opacity: 0.55, scale: '1 .8', offset: 0.35 }, { opacity: 0.4, scale: '1 .7', offset: 0.6 }, { opacity: 0, scale: '1 .2', offset: 0.8 }, { opacity: 0 }], { d: 620 });
        hint(3);
        s.at(470, () => {
          squash(R(jolt), 0.32, { stiffness: 420, damping: 12 });
          s.anim(stage, [{ translate: '0px 0px' }, { translate: '-4px 2px' }, { translate: '3px -1px' }, { translate: '-1px 0px' }, { translate: '0px 0px' }], { d: 240 });
          s.ev(0, 'slam');
          s.hap(0, [20]);
        });
      } else if (!x.done) hint(p >= 0.62 ? 2 : 1);
      if (!x.done) { s.go(strainOf(p), `strain${n}`, 900, 'strain'); return; }
      // Open: it crouches (a rare one gathers its light first), then bursts.
      s.tap(0, tapRegion, false);
      s.anim(tapL[shown], [{ opacity: 0 }], { d: 150 });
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
      // Between taps it strains on its own, harder the more it has given way.
      s.cue(`strain${n}`, () => {
        const p = x.p, a = 1.5 + p * 5;
        s.anim(artL, [{ rotate: '0deg' }, { rotate: `${-a}deg` }, { rotate: `${a}deg` }, { rotate: `${-a * 0.6}deg` }, { rotate: `${a * 0.3}deg` }, { rotate: '0deg' }], { d: 300 + p * 120, easing: 'ease-in-out' });
        if (p > 0.35) {
          if (lid >= 0) s.anim(lid, [{ translate: '0px 0px' }, { translate: `0px ${(-(2 + p * 4) / 100) * AH}px`, offset: 0.3 }, { translate: '0px 0px' }], { d: 260 });
          s.ev(0, `s:${n}`);
        }
        s.go(strainOf(p), `strain${n}`, 900, 'strain');
      });
    }
  });

  // The burst.
  const extra = c.up > 1 ? 480 + (c.up - 1) * 300 : 0;
  const GAP = roll ? 420 : 650;
  const pourAt = (roll ? 400 : 650 + c.epic * 250) + extra;
  s.cue('open', () => {
    s.ev(0, 'open');
    s.hap(0, c.epic ? [30, 60, 40] : [26]);
    squash(R(jolt), -0.3, { stiffness: 300, damping: 10 });
    s.anim(box, [{ transform: 'scale(.92, 1.08)' }, { transform: 'scale(1.12, .9)', offset: 0.4 }, { transform: 'none' }], { d: 500, easing: 'cubic-bezier(.2, 1.6, .4, 1)' });
    if (lid >= 0) s.anim(lid, [{ translate: '0px 0px', rotate: '0deg' }, { translate: `0px ${-0.24 * AH}px`, rotate: '-10deg' }], { d: 450, easing: 'cubic-bezier(.2, 1.4, .4, 1)' });
    if (inside >= 0) s.anim(inside, [{ opacity: 1 }], { d: 200 });
    if (heap >= 0) s.anim(heap, [{ opacity: 1 }], { d: 200 });
    if (lock >= 0) s.anim(lock, [{ opacity: 0 }], { d: 150 });
    for (const l of cracks) if (l >= 0) s.anim(l, [{ opacity: 0 }], { d: 300 });
    if (seam >= 0) s.anim(seam, [{ opacity: 0 }], { d: 300 });
    if (mouth >= 0) s.anim(mouth, [{ opacity: 1, scale: '.6' }, { scale: '1.5 2.2', offset: 0.3 }, { opacity: 1, scale: '1.15 1.4' }], { d: 1600, easing: 'ease-out' });
    if (aura >= 0) { s.anim(aura, [{ opacity: 0 }, { opacity: 1 }], { d: 300 }); s.anim(aura, [{ rotate: '0deg' }, { rotate: '360deg' }], { d: 22000, it: 0 }); }
    glints.forEach((g, i) => s.anim(g, [{ scale: '0', opacity: 0 }, { scale: '1', opacity: 1, offset: 0.4 }, { scale: '.4', opacity: 0.5, offset: 0.7 }, { scale: '0', opacity: 0 }], { d: 1600, dl: i * 300, it: 0, easing: 'ease-in-out' }));
    if (rays >= 0) {
      s.anim(rays, [{ opacity: 0, scale: '.4' }, { opacity: c.epic ? 1 : 0.9, scale: '1' }], { d: 1000, easing: 'ease-out' });
      s.at(1000, () => s.anim(rays, [{ rotate: '0deg' }, { rotate: '360deg' }], { d: 26000, it: 0 }));
    }
    if (beam >= 0) s.anim(beam, [{ opacity: 0, scale: '1 .1' }, { opacity: 1, scale: '1 1', offset: 0.25 }, { opacity: 0.35, scale: '1 .85' }], { d: 1800, easing: 'ease-out' });
    if (dim >= 0) s.anim(dim, [{ opacity: 0 }], { d: 500 });
    if (glowL >= 0) s.anim(glowL, [{ opacity: 0 }], { d: 600 });
    if (c.epic && flash >= 0) s.anim(flash, [{ opacity: 0 }, { opacity: 0.9, offset: 0.12 }, { opacity: 0 }], { d: 1400, easing: 'ease-out' });
    if (c.epic) s.ev(260, 'open2');
    s.ev(50, 'cheer');
    // Coins up out of the mouth on an arc, landing round the chest.
    coins.forEach((l, i) => {
      const [x, y] = SPILL[i];
      const dx = (0.5 - x / 100) * BW, dy = (0.4 - y / 100) * boxR.height, top = -boxR.height * (0.28 + (i % 3) * 0.08);
      s.anim(l, [
        { translate: `${dx}px ${dy}px`, opacity: 0 }, { translate: `${dx * 0.55}px ${dy + top}px`, opacity: 1, offset: 0.42 },
        { translate: '0px 0px', opacity: 1, offset: 0.8 }, { translate: `0px ${-boxR.height * 0.04}px`, opacity: 1, offset: 0.9 }, { translate: '0px 0px', opacity: 1 },
      ], { d: 720 + (i % 3) * 90, dl: 80 + i * 55, easing: 'cubic-bezier(.25, .6, .4, 1)', fill: 'backwards' });
    });
    // The extra chests drop in beside it and open one after another.
    twins.forEach((tw, i) => s.at(380 + i * 300, () => {
      s.anim(tw.tb, [
        { transform: `translateY(${-1.6 * stageR.height * 0.54}px) scale(.7, 1.3)`, opacity: 0 }, { transform: `translateY(${0.06 * stageR.height * 0.54}px) scale(1.28, .74)`, opacity: 1, offset: 0.55 },
        { transform: `translateY(${-0.06 * stageR.height * 0.54}px) scale(.92, 1.08)`, opacity: 1, offset: 0.78 }, { transform: 'none', opacity: 1 },
      ], { d: 560, easing: 'cubic-bezier(.4, 0, .6, 1)' });
      s.ev(0, `w:${i}`);
      s.at(330, () => {
        s.anim(tw.tb, [{ transform: 'scale(.92, 1.08)' }, { transform: 'scale(1.12, .9)', offset: 0.4 }, { transform: 'none' }], { d: 500, easing: 'cubic-bezier(.2, 1.6, .4, 1)' });
        if (tw.lid >= 0) s.anim(tw.lid, [{ translate: `0px ${-0.24 * AH * 0.54}px`, rotate: '-10deg' }], { d: 450, easing: 'cubic-bezier(.2, 1.4, .4, 1)' });
        if (tw.heap >= 0) s.anim(tw.heap, [{ opacity: 1 }], { d: 200 });
        if (tw.lock >= 0) s.anim(tw.lock, [{ opacity: 0 }], { d: 150 });
        s.ev(0, `wo:${i}`);
        s.hap(0, [18, 40, 18]);
      });
    }));
    s.go(pourAt, 'pour', 0, 'pour');
    s.tap(pourAt, skipRegion, true);
  });

  // The prizes, one after another, out of the chest's mouth in an arc onto their cards.
  const mx = stageR.left + stageR.width / 2, my = stageR.top + stageR.height * 0.42;
  s.cue('pour', () => {
    cards.forEach((cd, i) => s.at(i * GAP, () => {
      const r = cardR[i];
      const dx = mx - (r.left + r.width / 2), dy = my - (r.top + r.height / 2);
      s.anim(cd.card, [
        { transform: `translate(${dx}px, ${dy}px) scale(.15)`, opacity: 0 },
        { transform: `translate(${dx * 0.45}px, ${dy * 0.45 - 110}px) scale(1.35)`, opacity: 1, offset: 0.55 },
        { transform: 'scale(.9)', opacity: 1, offset: 0.86 },
        { transform: 'none', opacity: 1 },
      ], { d: 780, easing: 'cubic-bezier(.3, 0, .3, 1)', fill: 'backwards' });
      s.hap(0, [8]);
      s.at(700, () => {
        s.ev(0, `l:${i}`);
        squash(R(cd.art), 0.3);
        if (cd.rib >= 0) s.anim(cd.rib, [{ transform: 'scale(0)', opacity: 1 }, { transform: 'none', opacity: 1 }], { d: 500, easing: 'cubic-bezier(.3, 1.6, .5, 1)', fill: 'backwards' });
        if (cd.num >= 0) {
          const l = c.loot[i];
          const n = l.kind === 'light' ? l.n : 0;
          s.count(cd.num, 0, n, 900);
          s.ev(0, `n:${i}`);
          s.at(900, () => spring(R(cd.num), (d) => ({ transform: `scale(${1 + 0.35 * d})` }), { from: 1, to: 0, stiffness: 600, damping: 18 }));
        }
      });
    }));
    s.go(cards.length * GAP + (roll ? 300 : 500), 'reveal', 0, 'pour');
  });
  // The words and Continue (a tap while the prizes pour shows them all at once).
  s.cue('reveal', () => {
    s.ev(0, 'reveal');
    s.tap(0, skipRegion, false);
    for (const cd of cards) {
      s.anim(cd.card, [{ opacity: 1, transform: 'none' }], { d: 1 });
      if (cd.rib >= 0) s.anim(cd.rib, [{ transform: 'none', opacity: 1 }], { d: 1 });
      if (cd.num >= 0) {
        const l = c.loot[cards.indexOf(cd)];
        s.anim(cd.num, [{ opacity: 1 }], { d: 1 });
        s.count(cd.num, l.kind === 'light' ? l.n : 0, l.kind === 'light' ? l.n : 0, 1);
      }
    }
    const delays = [0, 80, 200];
    words.forEach((l, i) => s.anim(l, i === 1
      ? [{ opacity: 0, transform: 'translateY(14px) scale(.9)' }, { opacity: 1, transform: 'none' }]
      : [{ opacity: 0, transform: 'translateY(10px)' }, { opacity: 1, transform: 'none' }], { d: i === 1 ? 700 : 600, dl: delays[i] ?? 0, easing: i === 1 ? 'cubic-bezier(.2, 1.3, .4, 1)' : 'ease-out', fill: 'backwards' }));
    s.anim(okL, [{ opacity: 0, transform: 'translateY(10px)' }, { opacity: 1, transform: 'none' }], { d: 600, dl: 350, easing: 'cubic-bezier(.2, 1.4, .4, 1)', fill: 'backwards' });
    if (comboL >= 0) s.at(120, () => popIn(R(comboL)));
    s.tap(0, okBtn, true);
    s.tap(700, okRegion, true);
  }, { cancel: ['pour'], fin: true });
  s.data.start = 'in';

  // 5. Play it; the page answers its beats.
  const fx = c.makeSparks();
  const box2 = { x: boxR.left + boxR.width / 2, y: boxR.top + boxR.height * 0.45 };
  const actor = me as Actor | null;
  let played: Awaited<ReturnType<typeof play>> | null = null;
  let closed = false;
  let resolveDone!: () => void;
  const done = new Promise<void>((r) => { resolveDone = r; });
  const timers: number[] = [];
  const close = () => {
    if (closed) return;
    closed = true;
    timers.forEach(clearTimeout);
    window.removeEventListener('hashchange', close);
    fx.stop();
    holdPage(false);
    const lightCard = c.lootLight ? c.lootLight.closest('.cel-loot-it') : null;
    if (c.light > 0) {
      el.classList.add('opened', 'revealed');
      for (const x of c.lootCards) x.classList.add('in', 'landed');
      c.flyHome(lightCard ?? c.stage);
      sfx.whoosh();
    }
    me?.hide(0, 220);
    void (played?.end(260) ?? Promise.resolve()).then(() => { el.remove(); resolveDone(); });
  };
  const on = (e: MomentEvent) => {
    const [n, arg] = e.n.split(':');
    const i = Number(arg);
    if (n === 'burst') { fx.burst(cx, cy, tier >= 2 ? 90 : 60, tier >= 2 ? 1.15 : 0.9); me?.show(0, 0, 0); }
    else if (n === 'land') { sfx.land(); actor?.excited(); fx.burst(boxR.left + boxR.width / 2, boxR.bottom - boxR.height * 0.12, 16, 0.4); }
    else if (n === 't') {
      const x = taps[i - 1];
      if (!x) return;
      sfx.tap(x.p, tier);
      if (i === 1) actor?.lean(1); else actor?.hop(0.25 + 0.35 * x.p);
      fx.burst(box2.x, box2.y, 12 + Math.round(x.p * 30), 0.45 + x.p * 0.4);
      if (x.up) {
        fx.burst(box2.x, box2.y, 60, 1.1);
        timers.push(window.setTimeout(() => fx.burst(box2.x, box2.y, 34, 1.1), 140));
        sfx.rare(350);
        timers.push(window.setTimeout(() => sfx.shimmer(), 120));
        actor?.face('wow', 1200);
        actor?.hop(1);
      }
    }
    else if (n === 's') { const x = taps[i - 1]; if (x) sfx.strain(x.p, tier); }
    else if (n === 'almost') { sfx.almost(tier); fx.burst(box2.x, boxR.top + boxR.height * 0.4, 30 + tier * 8, 0.75); actor?.hop(0.9); actor?.face('wow', 1100); }
    else if (n === 'slam') fx.burst(boxR.left + boxR.width / 2, boxR.bottom - boxR.height * 0.14, 14, 0.4);
    else if (n === 'charge') sfx.rare(c.epic ? 560 + c.epic * 220 : 170);
    else if (n === 'open') {
      sfx.open(c.epic, tier);
      fx.burst(box2.x, boxR.top + boxR.height * 0.42, 60 + tier * 24 + c.epic * 40, 0.95 + tier * 0.1 + c.epic * 0.15);
    }
    else if (n === 'open2') fx.burst(box2.x, boxR.top + boxR.height * 0.42, 50 + c.epic * 20, 1.1);
    else if (n === 'cheer') { if (c.epic) { actor?.surprised(); timers.push(window.setTimeout(() => actor?.cheer(2400), 1450)); } else actor?.cheer(2200); }
    else if (n === 'w') sfx.whoosh();
    else if (n === 'wo') {
      const [fx0, fy0] = TWIN_AT[i] ?? [0.5, 0.5];
      fx.burst(stageR.left + stageR.width * fx0, stageR.top + stageR.height * fy0, 50, 0.95);
      sfx.open(1, tier);
      actor?.hop(0.6);
    }
    else if (n === 'l') {
      const r = cardR[i], l = c.loot[i];
      const rare = !!(l && l.kind === 'item' && l.rare);
      fx.burst(r.left + r.width / 2, r.top + 32, 22 + tier * 4 + (rare ? 40 : 0), rare ? 0.8 : 0.55);
      sfx.pop(i, rare);
      if (i > 0 || rare) actor?.hop(rare ? 0.9 : 0.35);
    }
    else if (n === 'n') { for (let k = 0; k < 8; k++) timers.push(window.setTimeout(() => sfx.tick(), 70 + k * 105)); }
    else if (n === 'reveal') {
      fx.motes(true);
      sfx.shimmer();
      if (comboOn) timers.push(window.setTimeout(() => { fx.burst(comboR.left + comboR.width / 2, comboR.top + comboR.height / 2, 18, 0.5); sfx.shimmer(); }, 260));
      timers.push(window.setTimeout(() => { if (!closed) uncover(); }, 1400));
    }
    else if (n === 'ok') close();
  };
  // The first pictures (the sky, the seed, the chest itself) are with the phone before it starts; the rest come
  // while it plays (the words and prizes are needed only seconds later).
  await ready([pShadow, pBox, pLid, pLock], 1500);
  try {
    played = await play(s, on);
  } catch { return false; }
  hold.close = close;
  window.addEventListener('hashchange', close);
  holdPage(true);
  await done;
  return true;
}

/** A CSS colour as #aarrggbb (a solid layer's colour). */
function argb(c: string, a = 1): string {
  const m = alpha(c, 1).match(/[\d.]+/g)?.map(Number) ?? [0, 0, 0];
  const h = (n: number) => Math.round(Math.max(0, Math.min(255, n))).toString(16).padStart(2, '0');
  return `#${h(a * 255)}${h(m[0])}${h(m[1])}${h(m[2])}`;
}
/** #rrggbb / rgb() / hsl() with an alpha, as a canvas colour. */
function alpha(c: string, a: number): string {
  const g = document.createElement('canvas').getContext('2d')!;
  g.fillStyle = '#000'; g.fillStyle = c;
  const v = String(g.fillStyle);
  if (v.startsWith('#')) {
    const r = parseInt(v.slice(1, 3), 16), gg = parseInt(v.slice(3, 5), 16), b = parseInt(v.slice(5, 7), 16);
    return `rgba(${r},${gg},${b},${a})`;
  }
  const m = v.match(/[\d.]+/g)?.map(Number) ?? [0, 0, 0];
  return `rgba(${m[0]},${m[1]},${m[2]},${a})`;
}
