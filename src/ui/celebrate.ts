// Reward moments (Me tab, played only when the user taps Claim, never over reading). Five calm,
// light-filled animations in SVG + CSS, each ending on its own still picture:
//   lantern  a daily goal met: a paper lantern rises, opens into warm light, gold motes drift up
//   star     every goal met today: gold lines draw the eight-pointed khatam star, which fills with light
//   flame    a streak milestone: the flame rises, rings of light pulse out, the days count up, the badge drops in
//   hifz     a surah's Hifz badge (Bronze → Diamond, hifzBadge.ts), staged like the badges below
//   medal / rosette / khatm  a badge: each tier its own moment (badgeStage(): Bronze tossed like a coin,
//            Silver locked into a khatam star, Gold rising over a sunburst, Platinum dropping into blooming
//            petals, Diamond condensed from light); a rosette (a surah, a juz…) also has the character cheering,
//            the Khatm a breathing halo, an outer ring of petals and the date under the title
// Polish: the Claim button lifts into a seed of light that flies to the centre, gathers and bursts
// (flash, light sweep, sparks on a canvas, src/ui/sparks.ts); the moment unfolds from that burst with
// overshoot, a second beat when it lands, then slow motes rising. A light vibration on each beat, no sound. Tap the button (or anywhere once it has played) to close; Esc too.
// chest     a goal's (or a Ranks prize's) chest: it drops in and waits; the user taps it open (3–5 taps:
//           each one jolts it, cracks it and lets more light out of the seam), it bursts open and what
//           was won comes out one by one (`loot`: Light, a trophy, a freeze, an avatar…). Never random:
//           the chest holds exactly what was earned, and it says so before it is opened.
// A tier-up (owner request 2026-11-23, "the new badge replacing the old one"): the badge it had before comes
// out of the seed first and charges up (redone 2026-12-05, "the break looked cheap": trembles, glows white, a halo
// and rings of light pull in), turns into a flash, and the new tier lands out of it with a squash and stretch. Transform / opacity only.
// Reduced motion: the still final picture, faded in.
import type { BadgeDef } from '../data/badges';
import { locale, t, type Key } from '../i18n';
import '../i18n/late'; // the English strings outside the first page
import { h } from './dom';
import { badgeArt } from './badge';
import { TIERS } from '../data/badges';
import { hifzBadge } from './hifzBadge';
import { badgeGoal, badgeName } from '../i18n/badges';
import { flame } from './flame';
import { sparks, type Sparks } from './sparks';
import * as stage from '../native/stage';
import { chestArt, chestTier } from './chest';
import { chestGeo, type Pose } from './chestKinds';
import { rewardPalette, rgba } from './theme';
import './cel.css';
import './celebrate.css';
import { actor as fullActor, lightActor } from './actor';
import { freezeArt, svgOf } from './flat';
import { edge, two } from './roomHQ';
import { BM, BM_GLINTS, TIER_C } from './badgeMomentArt';
import { flare, warmFlare, type Rarity } from './flare';
import { bump, combo, drop, holdPage, momentLight, mountMoment, watchMoment, uncover, noor as makeNoor, own, popIn, squash, takeOver, tick as tickNum } from './juice';
import { sfx, warmSounds } from './sfx';
import { warmGesture } from './rig';
import { mt, type MomentKey } from '../i18n/moments';
import { fpsStart } from '../fps';
import { momentsNative } from '../native/moment';

/** The theme's reward colours, read when a moment starts (so a theme change shows at once). */
let P = rewardPalette();

export type Moment =
  | { kind: 'lantern' | 'star'; title: string; sub: string; kicker?: string; stats?: MomentStat[] }
  /** `up`: what taps upgrade the chest to on the way (×2, ×3, ×4; owner 2026-11-24, "like Brawl Stars"). Decided by the
   *  caller before the moment, so what is credited is what was shown; the loot's Light already includes it. */
  | { kind: 'chest'; title: string; sub: string; kicker?: string; loot?: Loot[]; up?: number; /** the tier ladder (goalActions rollTiers): the tries (1–4) that lifted it */ tries?: number[] }
  | { kind: 'flame'; badge: BadgeDef; days: number }
  | { kind: 'rosette' | 'medal' | 'khatm'; badge: BadgeDef }
  /** A Hifz badge earned (step 0) or climbed to `step` from `from`. */
  | { kind: 'hifz'; s: number; step: number; from?: number; title: string; sub: string; kicker?: string; stats?: MomentStat[] }
  /** An app icon won (a secret icon: the Falconer, the Khatm): the icon itself in a tier's entrance (`step`). */
  | { kind: 'icon'; src: string; step: number; title: string; sub: string; kicker?: string };

/** A line under a moment's title (a Learn lesson: the time it took, flawless, a lamp lit again). */
export interface MomentStat { text: string; icon?: 'time' | 'flawless' | 'lamp' }

/** What a chest holds, shown one by one as it opens. Without `loot` a chest holds the Light it was given. */
export type Loot =
  | { kind: 'light'; n: number }
  | { kind: 'freeze' }
  | { kind: 'item'; art: Node; label: string; rare?: boolean };

const NS = 'http://www.w3.org/2000/svg';
const STAT_ICONS = {
  time: '<circle cx="12" cy="13" r="8" fill="none" stroke="currentColor" stroke-width="2.4"/><path d="M12 9v4l3 2M10 3h4" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/>',
  flawless: '<path d="M12 2l2.6 6.4L21 9l-5 4.4L17.6 20 12 16.6 6.4 20 8 13.4 3 9l6.4-.6z" fill="currentColor"/>',
  lamp: '<path d="M12 3c2.4 2.7 3.4 4.7 3.4 6.8a3.4 3.4 0 0 1-6.8 0C8.6 7.7 9.6 5.7 12 3z" fill="currentColor"/><path d="M7 15h10l-1 6H8z" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linejoin="round"/>',
};
function statIcon(k: keyof typeof STAT_ICONS): SVGSVGElement {
  const el = document.createElementNS(NS, 'svg');
  el.setAttribute('viewBox', '0 0 24 24');
  el.setAttribute('aria-hidden', 'true');
  el.innerHTML = STAT_ICONS[k];
  return el;
}
const svg = (box: number, inner: string) => {
  const el = document.createElementNS(NS, 'svg');
  el.setAttribute('viewBox', `0 0 ${box} ${box}`);
  el.setAttribute('aria-hidden', 'true');
  el.innerHTML = inner;
  return el;
};
// Speed (owner 2026-11-10, "60fps, every animation"): the parts that keep moving for the whole moment — the
// lantern's sway, the rosette's turning ring, the Khatm halo, the medal's rays — are lifted out of the drawing
// into HTML layers (each an SVG copy with the same view-box, stacked in order), which the compositor moves
// without repainting the picture.
const LIFT = ['cel-lantern'];
const isMotes = (k: Element) => k.tagName === 'g' && k.children.length > 0 && [...k.children].every((c) => c.classList.contains('cel-mote'));
function lift(el: SVGSVGElement): Element {
  const kids = [...el.children];
  if (!kids.some((k) => isMotes(k) || LIFT.some((c) => k.classList.contains(c)))) return el;
  const vb = el.viewBox.baseVal.width || 200;
  const box = h('span', { class: 'cel-svgs', 'aria-hidden': 'true' });
  let run: Element[] = [];
  const copy = (nodes: Element[]) => {
    const c = el.cloneNode(false) as SVGSVGElement;
    c.append(...nodes);
    return c;
  };
  const flush = () => { if (run.length) box.append(copy(run)); run = []; };
  for (const k of kids) {
    // Rising motes become small HTML lights (same place, size and colour), each moved by the compositor.
    if (isMotes(k)) {
      flush();
      const fill = k.getAttribute('fill') ?? '#fff';
      box.append(h('span', { class: 'cel-motes', style: `--vb:${vb}` }, ...[...k.children].map((m) => {
        const cx = +m.getAttribute('cx')!, cy = +m.getAttribute('cy')!, r = +m.getAttribute('r')!;
        const st = (m as SVGElement).style;
        return h('i', { class: 'cel-mote', style: `left:${((cx - r) / vb) * 100}%;top:${((cy - r) / vb) * 100}%;width:${(2 * r / vb) * 100}%;height:${(2 * r / vb) * 100}%;background:${fill};--d:${st.getPropertyValue('--d')};--yu:${parseFloat(st.getPropertyValue('--y'))}` });
      })));
      continue;
    }
    const c = LIFT.find((x) => k.classList.contains(x));
    if (!c) { run.push(k); continue; }
    flush();
    k.classList.remove(c);
    box.append(h('span', { class: `cel-ly ${c}` }, copy([k])));
  }
  flush();
  return box;
}
const motes = (n: number, cx: number, cy: number, spread: number) => Array.from({ length: n }, (_, i) =>
  `<circle class="cel-mote" cx="${cx + (((i * 37) % (spread * 2)) - spread)}" cy="${cy}" r="${1.6 + (i % 3) * 0.8}" style="--d:${(0.9 + ((i * 0.13) % 0.9)).toFixed(2)}s;--y:${-70 - ((i * 23) % 60)}px"/>`).join('');

function starPoints(cx: number, cy: number, R: number, r: number) {
  const pts: string[] = [];
  for (let i = 0; i < 16; i++) {
    const a = (i * Math.PI) / 8 - Math.PI / 2;
    const rad = i % 2 ? r : R;
    pts.push(`${(cx + rad * Math.cos(a)).toFixed(2)},${(cy + rad * Math.sin(a)).toFixed(2)}`);
  }
  return pts.join(' ');
}
const square = (cx: number, cy: number, r: number, rot: number) => Array.from({ length: 4 }, (_, i) => {
  const a = ((i * 90 + rot) * Math.PI) / 180;
  return `${(cx + r * Math.cos(a)).toFixed(2)},${(cy + r * Math.sin(a)).toFixed(2)}`;
}).join(' ');

function lanternArt() {
  return lift(svg(200, `
    <defs>
      <radialGradient id="celG" cx="50%" cy="50%" r="50%"><stop offset="0" stop-color="${P.core}" stop-opacity=".95"/><stop offset=".4" stop-color="${P.n3}" stop-opacity=".45"/><stop offset="1" stop-color="${P.n1}" stop-opacity="0"/></radialGradient>
      <linearGradient id="celL" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="${P.n1}"/><stop offset=".5" stop-color="${P.hi}"/><stop offset="1" stop-color="${P.n1}"/></linearGradient>
    </defs>
    <circle class="cel-burst" cx="100" cy="104" r="92" fill="url(#celG)"/>
    <g class="cel-lantern">
      <path d="M100 22V44" stroke="${P.n3}" stroke-width="2" stroke-linecap="round"/>
      <path d="M86 44H114L110 54H90Z" fill="${P.deep2}"/>
      <path d="M80 54C72 80 72 128 80 154H120C128 128 128 80 120 54Z" fill="url(#celL)"/>
      <path d="M91 54C86 84 86 124 91 154M109 54C114 84 114 124 109 154M100 54V154" fill="none" stroke="${P.deep}" stroke-opacity=".35" stroke-width="1.5"/>
      <ellipse class="cel-core" cx="100" cy="104" rx="13" ry="28" fill="${P.core}"/>
      <path d="M90 154H110L106 162H94Z" fill="${P.deep2}"/>
      <path d="M100 162V178" stroke="${P.n3}" stroke-width="2" stroke-linecap="round"/>
    </g>
    <g fill="${P.n3}">${motes(14, 100, 104, 46)}</g>`));
}

function starArt() {
  const sq1 = square(100, 100, 74, 45);
  const sq2 = square(100, 100, 74, 0);
  const rays = Array.from({ length: 8 }, (_, i) => {
    const a = (i * Math.PI) / 4 - Math.PI / 2;
    return `<line class="cel-draw" pathLength="1" style="--d:${(0.9 + i * 0.05).toFixed(2)}s" x1="${(100 + 26 * Math.cos(a)).toFixed(1)}" y1="${(100 + 26 * Math.sin(a)).toFixed(1)}" x2="${(100 + 52 * Math.cos(a)).toFixed(1)}" y2="${(100 + 52 * Math.sin(a)).toFixed(1)}"/>`;
  }).join('');
  return lift(svg(200, `
    <defs>
      <radialGradient id="celS" cx="50%" cy="45%" r="60%"><stop offset="0" stop-color="${P.core}"/><stop offset=".55" stop-color="${P.n3}"/><stop offset="1" stop-color="${P.n1}"/></radialGradient>
      <radialGradient id="celSg" cx="50%" cy="50%" r="50%"><stop offset="0" stop-color="${P.n3}" stop-opacity=".55"/><stop offset="1" stop-color="${P.n3}" stop-opacity="0"/></radialGradient>
    </defs>
    <circle class="cel-burst" cx="100" cy="100" r="98" fill="url(#celSg)"/>
    <g fill="none" stroke="${P.n3}" stroke-width="2.2" stroke-linejoin="round">
      <circle class="cel-draw" pathLength="1" style="--d:0s" cx="100" cy="100" r="86" stroke-opacity=".55"/>
      <polygon class="cel-draw" pathLength="1" style="--d:.15s" points="${sq1}"/>
      <polygon class="cel-draw" pathLength="1" style="--d:.4s" points="${sq2}"/>
      ${rays}
    </g>
    <polygon class="cel-fill" points="${starPoints(100, 100, 50, 38)}" fill="url(#celS)" stroke="${P.hi}" stroke-width="1.5"/>
    <circle class="cel-fill" cx="100" cy="100" r="16" fill="${P.core}"/>
    <g fill="${P.n3}">${motes(12, 100, 100, 60)}</g>`));
}

// The badge moment (owner 2026-11-12: "each animation unique relative to its tier, and 60fps"): one flat
// backdrop per tier, in that tier's own metal, every moving part an HTML layer holding a still drawing that
// only transform / opacity move (nothing animates inside an SVG):
//   Bronze    the coin is tossed: it flips through the air, lands with a squash and a ring of dust
//   Silver    two silver squares turn in from opposite sides and lock into the khatam star; studs light round it
//   Gold      a sunburst unfolds and turns, laurel branches sweep up either side, the badge rises like the sun
//   Platinum  two rings of violet petals bloom in turn, a pillar of light comes down, the badge drops into it
//   Diamond   light beams wheel in, a point of light condenses into the badge, diamonds circle it, glints twinkle
// The Khatm adds a breathing halo and an outer ring of petals.
const bmLayer = (cls: string, inner: string, turn = '') => {
  const art = svgOf('0 0 200 200', inner);
  return h('span', { class: `bm-l ${cls}`, 'aria-hidden': 'true' }, turn ? h('span', { class: `bm-l ${turn}` }, art) : art);
};
const dots = (cls: string, n: number, r: number, extra = '') => Array.from({ length: n }, (_, i) => {
  const a = (i / n) * Math.PI * 2 - Math.PI / 2;
  return h('i', { class: cls, style: `left:${(50 + r * Math.cos(a)).toFixed(1)}%;top:${(50 + r * Math.sin(a)).toFixed(1)}%;--i:${i}${extra}` });
});

/** The backdrop layers of a badge moment, by tier (0 Bronze … 4 Diamond); the badge sits between them. */
function badgeStage(step: number, khatm: boolean, badge: Node): Node[] {
  const c = TIER_C[step];
  const back: Node[] = [], front: Node[] = [];
  if (khatm) back.push(bmLayer('bm-halo', BM.halo(c)), bmLayer('bm-outer', BM.outer(c), 'bm-turn-slow'));
  switch (step) {
    case 0: back.push(bmLayer('bm-glow', BM.glow(c)), bmLayer('bm-dust', BM.dust(c))); break;
    case 1:
      back.push(bmLayer('bm-sqa', BM.sq(0, c)), bmLayer('bm-sqb', BM.sq(45, c)),
        h('span', { class: 'bm-l bm-studs', 'aria-hidden': 'true' }, ...dots('bm-stud', 8, 39.6)),
        h('span', { class: 'bm-l bm-ripple', 'aria-hidden': 'true' }, h('i', {})));
      break;
    case 2: back.push(bmLayer('bm-sun', BM.sun(c), 'bm-turn'), bmLayer('bm-lau l', BM.laurel(1)), bmLayer('bm-lau r', BM.laurel(-1))); break;
    case 3:
      back.push(bmLayer('bm-pa', BM.pa(c), 'bm-turn-slow'), bmLayer('bm-pb', BM.pb(c)), bmLayer('bm-pillar', BM.pillar()),
        h('span', { class: 'bm-l bm-rings', 'aria-hidden': 'true' }, h('i', {}), h('i', {})));
      break;
    default:
      back.push(bmLayer('bm-beams', BM.beams(c), 'bm-turn'), bmLayer('bm-orbit', BM.gems(c), 'bm-turn-back'));
      front.push(h('span', { class: 'bm-l bm-core', 'aria-hidden': 'true' }),
        h('span', { class: 'bm-l bm-glints', 'aria-hidden': 'true' }, ...BM_GLINTS.map(([x, y, d]) =>
          h('i', { class: 'bm-glint', style: `left:${x}%;top:${y}%;--d:${d}s` }))));
  }
  return [...back, h('span', { class: `cel-badge bm-badge s${step}` }, badge), ...front];
}
/** Colours for a badge moment's sparks, in its tier's metal. */
const tierSparks = (step: number) => TIER_C[step].slice(0, 3).map((x) => rgba(x, 1)).concat(step === 2 ? [rgba('#4fd19b', 1)] : []);

/** How many taps each chest tier may take to open (least, most); the exact number is hidden and random. */
const CHEST_TAPS: [number, number][] = [[3, 5], [3, 5], [4, 6], [4, 7], [5, 8]];

/** Cracks drawn over the chest (same viewBox as `chestArt`), lit one by one as it is tapped: each build's own seam and
 *  cracks across its own body (chestKinds.ts `chestGeo`). */
function crackArt(tier: number) {
  const g = chestGeo(tier);
  const el = svg(80, `<path class="seam" d="${g.seam}"/>${g.cracks.map((d) => `<path d="${d}" pathLength="1"/>`).join('')}`);
  el.setAttribute('viewBox', '0 0 80 76');
  el.classList.add('cel-crack');
  return el;
}

/** Coins that spill out of the chest when it bursts open and land round it (treasure chests, 2026-12-01). Each is an
 *  HTML layer placed where it lands; the arc is a compositor move from the chest's mouth. Built while it waits. */
const SPILL: [number, number][] = [[5, 86], [95, 85], [15, 90], [85, 90], [-2, 81], [102, 80], [27, 91], [73, 91], [50, 91]];
const SPILLS = [3, 4, 6, 7, 9];
// One picture for every coin (decoded once): an inline SVG per coin cost the slowest phones a paint each frame they flew.
const COIN = `data:image/svg+xml;charset=utf-8,${encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="-10 -10 20 22"><circle cy="2" r="9" fill="#e0a000"/><circle r="9" fill="#ffd23f"/><circle r="5" fill="none" stroke="#e0a000" stroke-width="2"/><circle cx="-3.2" cy="-3.2" r="2" fill="#fff8d0"/></svg>')}`;
function spillCoins(tier: number, easy: boolean): HTMLElement {
  const n = easy ? Math.min(2, SPILLS[tier]) : SPILLS[tier];
  return h('span', { class: 'cel-coins', 'aria-hidden': 'true' }, ...SPILL.slice(0, n).map(([x, y]) =>
    h('img', { class: 'cel-coin', src: COIN, alt: '', draggable: 'false', decoding: 'async', style: `left:${x}%;top:${y}%` })));
}
/** Throws the coins: up out of the mouth on an arc, a bounce where each lands, one after another. */
function throwCoins(box: HTMLElement, b: DOMRect) {
  [...box.querySelectorAll<HTMLElement>('.cel-coin')].forEach((c, i) => {
    const x = parseFloat(c.style.left) / 100, y = parseFloat(c.style.top) / 100;
    const dx = (0.5 - x) * b.width, dy = (0.4 - y) * b.height, top = -b.height * (0.28 + (i % 3) * 0.08);
    // Once landed the coin is a plain picture again (a finished animation that kept filling kept a layer of its own,
    // which every later frame of the moment had to lay out).
    const go = c.animate([
      { translate: `${dx}px ${dy}px`, opacity: 0 },
      { translate: `${dx * 0.55}px ${dy + top}px`, opacity: 1, offset: 0.42 },
      { translate: '0 0', opacity: 1, offset: 0.8 },
      { translate: `0 ${-b.height * 0.04}px`, opacity: 1, offset: 0.9 },
      { translate: '0 0', opacity: 1 },
    ], { duration: 720 + (i % 3) * 90, delay: 40 + i * 55, easing: 'cubic-bezier(.25, .6, .4, 1)', fill: 'forwards' });
    go.onfinish = () => { c.style.opacity = '1'; go.cancel(); };
  });
}

/** Sizes of the badge on its stage, by tier. */
const BADGE_PX = [250, 176, 150, 146, 146];
/** The badge it had before a tier-up (owner 2026-12-05, "simple but not cheap"): it charges up — trembles harder and
 *  swells, glows white, a halo of the new tier's colour grows and rings of light pull in — then turns into a flash of
 *  light with a shockwave, out of which the new tier lands (the stage's squash and stretch). Transform / opacity only. */
function oldBadge(art: Node, step: number, next: number) {
  const c = TIER_C[next] ?? TIER_C[step];
  const white = art.cloneNode(true) as Element;
  const glow = h('span', { class: 'bm-l bm-old-white' }, white);
  const wrap = h('span', { class: 'cel-badge bm-old', 'aria-hidden': 'true' }, art, glow);
  const halo = h('span', { class: 'bm-l bm-ch-halo', style: `--c:${c[1]}` });
  const rings = [0, 1].map(() => h('span', { class: 'bm-l bm-ch-ring', style: `--c:${c[0]}` }));
  const flash = h('span', { class: 'bm-l bm-ch-flash', style: `--c:${c[0]}` });
  const wave = h('span', { class: 'bm-l bm-ch-wave' });
  const shardLayer = h('span', { class: 'bm-l bm-charge', 'aria-hidden': 'true' }, halo, ...rings, flash, wave);
  return {
    wrap, shardLayer, step,
    /** Comes out of the burst, charges up, then turns into light. Returns when the new tier lands (ms). */
    play(later: (ms: number, f: () => void) => void, onBreak: () => void): number {
      wrap.animate([{ opacity: 0, transform: 'scale(.3)' }, { opacity: 1, transform: 'scale(1.1)', offset: .6 }, { opacity: 1, transform: 'scale(1)' }],
        { duration: 380, easing: 'cubic-bezier(.2,1,.4,1)', fill: 'both' });
      const C0 = 420, CH = 700;
      later(C0, () => {
        sfx.rare(CH);
        wrap.animate([
          { transform: 'rotate(0deg) scale(1)' }, { transform: 'rotate(-1.5deg) scale(1.015)', offset: .18 }, { transform: 'rotate(2deg) scale(1.03)', offset: .34 },
          { transform: 'rotate(-3deg) scale(1.05)', offset: .5 }, { transform: 'rotate(3.5deg) scale(1.07)', offset: .64 }, { transform: 'rotate(-4deg) scale(1.09)', offset: .76 },
          { transform: 'rotate(4deg) scale(1.11)', offset: .87 }, { transform: 'rotate(0deg) scale(1.14)' },
        ], { duration: CH, easing: 'linear', fill: 'forwards' });
        glow.animate([{ opacity: 0 }, { opacity: .25, offset: .4 }, { opacity: 1 }], { duration: CH, easing: 'ease-in', fill: 'forwards' });
        halo.animate([{ opacity: 0, transform: 'scale(.5)' }, { opacity: .6, transform: 'scale(.85)', offset: .5 }, { opacity: 1, transform: 'scale(1.05)' }], { duration: CH, easing: 'ease-in', fill: 'forwards' });
        rings.forEach((r, k) => r.animate([{ opacity: 0, transform: 'scale(2)' }, { opacity: .8, transform: 'scale(1.4)', offset: .4 }, { opacity: 0, transform: 'scale(.55)' }],
          { duration: 520, delay: 60 + k * 240, easing: 'cubic-bezier(.5, 0, .9, .6)', fill: 'both' }));
        [0, 220, 400, 540, 640].forEach((ms, k) => later(ms, () => vibrate([4 + k * 3])));
      });
      later(C0 + CH, () => {
        wrap.animate([{ opacity: 1, transform: 'scale(1.14)' }, { opacity: 0, transform: 'scale(1.45)' }], { duration: 220, easing: 'ease-out', fill: 'forwards' });
        halo.animate([{ opacity: 1, transform: 'scale(1.05)' }, { opacity: 0, transform: 'scale(1.6)' }], { duration: 700, easing: 'ease-out', fill: 'forwards' });
        flash.animate([{ opacity: 0, transform: 'scale(.3)' }, { opacity: 1, transform: 'scale(.8)', offset: .18 }, { opacity: 0, transform: 'scale(1.15)' }], { duration: 650, easing: 'cubic-bezier(.2, .7, .3, 1)', fill: 'both' });
        wave.animate([{ opacity: .9, transform: 'scale(.7)' }, { opacity: 0, transform: 'scale(2.6)' }], { duration: 620, easing: 'cubic-bezier(.15, .7, .3, 1)', fill: 'both' });
        sfx.open(1, Math.min(4, step + 1));
        vibrate([26, 40, 14]);
      });
      later(C0 + CH + 80, () => {
        onBreak();
        sfx.land();
      });
      return C0 + CH + 80;
    },
  };
}

function vibrate(p: number[]) {
  try { if (!matchMedia('(prefers-reduced-motion: reduce)').matches) navigator.vibrate?.(p); } catch { /* ignore */ }
}

/** A lesson's lantern / star moment made ready while its end screen shows (its pictures drawn and with the phone), so
 *  CONTINUE starts it at once (QA run 154: ~2 s of empty screen at 6x while they were drawn). */
export function warmCelebrate(kind: 'lantern' | 'star', light: number) {
  if (!momentsNative() || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  P = rewardPalette();
  void import('../native/moments/badgeScene').then(({ playBadgeMoment }) => playBadgeMoment({
    kind, step: 0, tier: TIERS[0], icon: 'lantern', oldTier: null, stats: [], kicker: '', title: '', sub: '',
    ok: t('cel.ok'), lightWord: t('me.light'), light, combo: '', roll: false, from: null, cheers: true, onClose: () => {}, warm: true,
  })).catch(() => {});
}

/** Plays a reward moment over the screen; resolves when it is closed. */
export function celebrate(m: Moment, from?: Element | null, light = 0): Promise<void> {
  P = rewardPalette();
  // Old-phone mode keeps the moment: it is a few SVG shapes moved by CSS, cheap to draw.
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const stage = h('div', { class: 'cel-stage' });
  let kicker = '', title = '', sub = '';
  let count: HTMLElement | null = null;
  let old: ReturnType<typeof oldBadge> | null = null;
  const stats = m.kind === 'lantern' || m.kind === 'star' || m.kind === 'hifz' ? m.stats ?? [] : [];
  // A chest: dropped in, then tapped open (a bigger one takes more taps), then what it holds comes out.
  const tier = chestTier(light);
  const isChest = m.kind === 'chest';
  // A chest on the phone is its own scene (native/moments/chestScene.ts); the web moment is only the web / PWA one.
  const nat = isChest && !still && momentsNative();
  const loot: Loot[] = m.kind === 'chest' ? (m.loot ?? (light > 0 ? [{ kind: 'light', n: light }] : [])) : [];
  // Rewards claimed one after another make a combo ("3 in a row"); from the third, the moment gets shorter:
  // one tap fewer, a quicker drop-in and prizes that come out faster (feel pass, owner request 2026-11-10).
  const streakN = combo();
  const roll = streakN >= 3;
  // A badge on the phone is a scene built from its data (native/moments/badgeScene.ts, docs/native.md): no web moment
  // is made for it, laid out or read.
  if (!still && momentsNative() && (m.kind === 'lantern' || m.kind === 'star')) {
    const r = from?.getBoundingClientRect();
    return import('../native/moments/badgeScene').then(({ playBadgeMoment }) => playBadgeMoment({
      kind: m.kind, step: 0, tier: TIERS[0], icon: 'lantern', oldTier: null, stats,
      kicker: m.kicker ?? t(m.kind === 'lantern' ? 'cel.goal' : 'cel.all'), title: m.title, sub: m.sub,
      ok: t('cel.ok'), lightWord: t('me.light'), light, combo: streakN >= 2 ? t('cel.combo', { n: streakN }) : '', roll,
      from: r && r.width ? { x: r.left, y: r.top, w: r.width, h: r.height } : null, cheers: true,
      onClose: (p) => {
        if (light <= 0 || !p) return;
        flyLight({ getBoundingClientRect: () => new DOMRect(p.x, p.y, p.w, p.h) } as Element, tier);
        sfx.whoosh();
      },
    })).then(() => undefined, () => undefined);
  }
  if (!still && momentsNative() && (m.kind === 'medal' || m.kind === 'rosette' || m.kind === 'khatm')) {
    const b = m.badge, khatm = m.kind === 'khatm';
    const r = from?.getBoundingClientRect();
    const fly = (p: { x: number; y: number; w: number; h: number } | null) => {
      if (light <= 0 || !p) return;
      flyLight({ getBoundingClientRect: () => new DOMRect(p.x, p.y, p.w, p.h) } as Element, tier);
      sfx.whoosh();
    };
    // The family's shaped award with its cast (ui/awardSet.ts) when it has one: the row tapped and the moment show the
    // same badge, large, on one soft glow (coordinator 24 Dec: rays, wheel, laurels and petals fought its detail); the
    // Khatm keeps its doubled rosette.
    return Promise.all([import('../native/moments/badgeScene'), import('./awardSet')]).then(([{ playBadgeMoment }, { AWARDS }]) => {
      const draw = khatm ? undefined : AWARDS[b.fam];
      const art = draw ? { key: `award|${b.fam}`, px: 236, draw: (st: number, px: number, sc: number) => awardCanvas(draw, st, b.need, px, sc) } : undefined;
      return playBadgeMoment({
      kind: m.kind, step: b.step, tier: b.tier, icon: b.icon, oldTier: b.step > 0 && !khatm ? TIERS[b.step - 1] : null, art, plain: !!art,
      kicker: t(m.kind === 'medal' ? 'cel.badge' : 'cel.big'), title: khatm ? t('cel.khatm') : badgeName(b),
      sub: khatm ? t('cel.khatmSub', { date: new Intl.DateTimeFormat(locale(), { dateStyle: 'long' }).format(new Date()) }) : badgeGoal(b),
      ok: t('cel.ok'), lightWord: t('me.light'), light, combo: streakN >= 2 ? t('cel.combo', { n: streakN }) : '', roll,
      from: r && r.width ? { x: r.left, y: r.top, w: r.width, h: r.height } : null, cheers: m.kind !== 'medal', onClose: fly,
      });
    }).then(() => undefined, () => undefined);
  }
  // A surah's Hifz badge, an app icon won, a streak badge: the same scene, with their own art.
  if (!still && momentsNative() && (m.kind === 'hifz' || m.kind === 'icon' || m.kind === 'flame')) {
    const r = from?.getBoundingClientRect();
    const fly = (p: { x: number; y: number; w: number; h: number } | null) => {
      if (light <= 0 || !p) return;
      flyLight({ getBoundingClientRect: () => new DOMRect(p.x, p.y, p.w, p.h) } as Element, tier);
      sfx.whoosh();
    };
    const base = { ok: t('cel.ok'), lightWord: t('me.light'), light, combo: streakN >= 2 ? t('cel.combo', { n: streakN }) : '', roll,
      from: r && r.width ? { x: r.left, y: r.top, w: r.width, h: r.height } : null, onClose: fly };
    const go = (x: Parameters<typeof import('../native/moments/badgeScene').playBadgeMoment>[0]) =>
      import('../native/moments/badgeScene').then(({ playBadgeMoment }) => playBadgeMoment(x)).then(() => undefined, () => undefined);
    if (m.kind === 'flame') {
      const b = m.badge;
      return go({ ...base, kind: 'flame', step: 0, tier: TIERS[0], icon: b.icon, oldTier: null, days: m.days,
        small: { tier: b.tier, icon: b.icon, step: b.step, days: t('me.days', { n: m.days }) },
        kicker: t('cel.streak'), title: badgeName(b), sub: badgeGoal(b), cheers: false });
    }
    const art = m.kind === 'icon'
      ? { key: `icon|${m.src}`, px: 168, draw: (_st: number, px: number, sc: number) => iconCanvas(m.src, px, sc) }
      : { key: `hifz|${m.s}`, px: 168, draw: (st: number, px: number, sc: number) => hifzCanvas(m.s, st, px, sc) };
    return go({ ...base, kind: m.kind, step: m.step, tier: TIERS[m.step], icon: 'lantern', art,
      oldTier: m.kind === 'hifz' && m.from != null && m.from >= 0 && m.from < m.step ? TIERS[m.from] : null,
      stats, kicker: m.kicker ?? t('cel.big'), title: m.title, sub: m.sub, cheers: m.kind === 'icon' || m.step === 0 });
  }
  // A rare prize (a jewel avatar, a rare frame) or the biggest chest gets a bigger moment: the light gathers
  // in slow motion before it bursts, a double burst, a rising swell, and the rare card lands with its own ring.
  const epic = loot.some((l) => l.kind === 'item' && l.rare) ? 2 : tier >= 4 ? 1 : 0;
  // How it gives way is never the same twice (owner request 2026-11-11, "engaging, with uncertainty"): each
  // chest has a hidden strength within its tier's range, each tap cracks it by an uneven amount (quick taps
  // a little more), and it may lift its lid and slam shut again once before it gives. What is inside never
  // changes and is always shown afterwards; only the opening is uncertain.
  const [lo, hi] = CHEST_TAPS[tier];
  const up = m.kind === 'chest' ? Math.max(1, Math.min(4, Math.round(m.up ?? 1))) : 1;
  // The tier ladder (doc item 22): the first 4 taps are its tries (Common → Rare → Epic → Legendary), so it opens from the 5th.
  const ladder = m.kind === 'chest' && Array.isArray(m.tries);
  const least = Math.max(2, lo - (roll ? 1 : 0), up, ladder ? 5 : 0), most = Math.max(least + 1, hi - (roll ? 1 : 0));
  const need = least + Math.random() * (most - least);
  const almostAt = most >= 4 && Math.random() < (tier >= 2 ? 0.85 : 0.55) ? 0.5 + Math.random() * 0.3 : 2;
  // Upgrades: on some of the taps before it can open (picked at random), the chest flares and its badge climbs
  // ×2 → ×3 → ×4; when it opens, the extra chests drop in beside it.
  const upAt = new Set<number>(ladder && m.kind === 'chest' ? m.tries!.slice(0, up - 1) : []);
  while (upAt.size < up - 1) upAt.add(1 + Math.floor(Math.random() * (least - 1)));
  // A chest on the phone is a scene built from its data (native/moments/chestScene.ts, docs/native.md): no web moment
  // is made for it, laid out or read.
  if (nat) {
    const r = from?.getBoundingClientRect();
    return Promise.all([import('../native/moments/chestScene'), ladder ? import('../i18n/learn') : null]).then(([{ playChestMoment }, lr]) => playChestMoment({
      tier, up, epic, least, most, need, almostAt, upAt: [...upAt], roll, light, loot,
      ladder: lr ? [lr.lt('learn.r.common'), lr.lt('learn.r.rare'), lr.lt('learn.r.epic'), lr.lt('learn.r.legendary')] : null,
      from: r && r.width ? { x: r.left, y: r.top, w: r.width, h: r.height } : null,
      words: { kicker: m.kicker ?? t('cel.goal'), title: m.title, sub: m.sub, ok: t('cel.ok'), combo: streakN >= 2 ? t('cel.combo', { n: streakN }) : '',
        hints: [t('cel.tapOpen'), mt('cel.tapMore'), mt('cel.tapNear'), mt('cel.tapAlmost')], freeze: t('cel.freeze'), lightWord: t('me.light'), rare: t('cel.rare') },
      onClose: (p) => {
        if (light <= 0) return;
        const q = p ?? { x: innerWidth / 2 - 30, y: innerHeight / 2 - 30, w: 60, h: 60 };
        flyLight({ getBoundingClientRect: () => new DOMRect(q.x, q.y, q.w, q.h) } as Element, tier);
        sfx.whoosh();
      },
    })).then(() => undefined, () => undefined);
  }
  // The web chest (made only for the web moment: on the phone the scene draws its own, without this work first).
  const jolt = isChest ? h('div', { class: 'cel-chest-jolt' }, chestArt(tier), crackArt(tier)) : null;
  const upAura = up > 1 ? h('span', { class: 'cel-up-aura', 'aria-hidden': 'true' }) : null;
  const upBadge = up > 1 ? h('span', { class: `cel-up${still ? ` u${up} on` : ''}`, 'aria-hidden': 'true' }, still ? `×${up}` : '') : null;
  // The idle nudge (CSS) on its own layer around the jolt (taps, squashes): one motion per layer, so the graphics
  // chip moves both (motion engine pass 2026-11-19; the chest lagged on slow phones).
  const chestBox = isChest ? h('div', { class: `cel-chest-box${still && up > 1 ? ` u${up}` : ''}` }, upAura ?? '', h('div', { class: 'cel-chest-nudge' }, jolt!), spillCoins(tier, momentLight()), upBadge ?? '') : null;
  const hit = isChest ? h('button', { class: 'cel-chest-hit', 'aria-label': t('cel.tapOpen') }) : null;
  const tapLine = h('span', {}, t('cel.tapOpen'));
  // The Light inside counts up when it lands; the other prizes carry their own picture and name.
  let lootLight: HTMLElement | null = null;
  const lootCards = loot.map((l) => {
    let art: Node, label: Node | string;
    if (l.kind === 'light') {
      lootLight = h('b', { style: `--digits:${String(l.n).length + 1.2}ch` }, `+${still ? l.n : 0}`);
      art = h('span', { class: 'cel-orb' });
      label = h('span', {}, lootLight, ` ${t('me.light')}`);
    } else if (l.kind === 'freeze') { art = freezeArt(); label = t('cel.freeze'); } else { art = l.art; label = l.label; }
    const rare = l.kind === 'item' && l.rare;
    return h('div', { class: `cel-loot-it${rare ? ' rare' : ''}`, ...(rare ? { 'data-rare': t('cel.rare') } : {}) }, h('span', { class: 'cel-loot-art' }, art), h('span', { class: 'cel-loot-lb' }, label));
  });
  const slot = isChest ? h('div', { class: 'cel-slot' },
    h('p', { class: 'cel-tap', 'aria-hidden': 'true' }, tapLine),
    h('div', { class: 'cel-loot' }, ...lootCards)) : null;
  if (m.kind === 'chest') {
    stage.append(h('span', { class: 'cel-chest-rays', 'aria-hidden': 'true' }, h('i', {})), h('span', { class: 'cel-chest-beam', 'aria-hidden': 'true' }), chestBox!, hit!);
    kicker = m.kicker ?? t('cel.goal');
    title = m.title; sub = m.sub;
  } else if (m.kind === 'lantern' || m.kind === 'star') {
    stage.append(m.kind === 'lantern' ? lanternArt() : starArt());
    kicker = m.kicker ?? t(m.kind === 'lantern' ? 'cel.goal' : 'cel.all');
    title = m.title; sub = m.sub;
  } else if (m.kind === 'hifz' || m.kind === 'icon') {
    kicker = m.kicker ?? t('cel.big');
    title = m.title; sub = m.sub;
    stage.classList.add('bm');
    stage.style.cssText = TIER_C[m.step].map((x, i) => `--b${i}:${x}`).join(';');
    stage.append(...badgeStage(m.step, false, m.kind === 'icon'
      ? h('img', { class: 'cel-appicon', src: m.src, alt: '', width: 168, height: 168, decoding: 'sync' })
      : hifzBadge(m.s, m.step, 168)));
    if (m.kind === 'hifz' && m.from != null && m.from >= 0 && m.from < m.step && !still) old = oldBadge(hifzBadge(m.s, m.from, 168), m.from, m.step);
  } else {
    const b = (m as Exclude<Moment, { kind: 'lantern' | 'star' | 'chest' | 'hifz' | 'icon' }>).badge;
    title = badgeName(b);
    sub = badgeGoal(b);
    if (m.kind === 'flame') {
      kicker = t('cel.streak');
      count = h('b', { class: 'cel-num' }, String(still ? m.days : 0));
      stage.append(
        h('span', { class: 'cel-rings' }, h('i', {}), h('i', {}), h('i', {})),
        h('span', { class: 'cel-fl' }, flame(m.days >= 30 ? 3 : 2, 150, still)),
        h('span', { class: 'cel-count' }, count, h('span', {}, t('me.days', { n: m.days }))),
        h('span', { class: `cel-badge small bm-badge s${b.step}` }, badgeArt(b.tier, b.icon, true, 64)));
    } else {
      kicker = t(m.kind === 'medal' ? 'cel.badge' : 'cel.big');
      if (m.kind === 'khatm') title = t('cel.khatm');
      if (m.kind === 'khatm') sub = t('cel.khatmSub', { date: new Intl.DateTimeFormat(locale(), { dateStyle: 'long' }).format(new Date()) });
      stage.classList.add('bm');
      stage.style.cssText = TIER_C[b.step].map((x, i) => `--b${i}:${x}`).join(';');
      stage.append(...badgeStage(b.step, m.kind === 'khatm', badgeArt(b.tier, b.icon, true, BADGE_PX[b.step] - (m.kind === 'khatm' ? 10 : 0))));
      // A tier above Bronze replaces the one before it (the Khatm is a badge of its own).
      if (b.step > 0 && m.kind !== 'khatm' && !still) old = oldBadge(badgeArt(TIERS[b.step - 1], b.icon, true, BADGE_PX[b.step - 1]), b.step - 1, b.step);
    }
  }
  // Sparks in the theme's colours: its neon stops, its brightest stop lifted, a near-white core.
  const isBadge = m.kind === 'medal' || m.kind === 'rosette' || m.kind === 'khatm' || m.kind === 'hifz' || m.kind === 'icon';
  const bstep = m.kind === 'hifz' || m.kind === 'icon' ? m.step : 'badge' in m ? m.badge.step : 0;
  // A tier-up: the new tier's stage waits aside while the old badge breaks; the old one (and its shards) stand in.
  const newParts: Node[] = old ? [...stage.childNodes] : [];
  if (old) stage.replaceChildren(old.shardLayer, old.wrap);
  const sparkColors = isBadge ? tierSparks(bstep) : [rgba(P.n1, 1), rgba(P.n3, 1), rgba(P.hi, 1), rgba(P.core, 1), ...(m.kind === 'flame' ? [rgba(P.n2, 1)] : [])];
  // The Light this claim adds: a small pill that counts up once the moment lands.
  const lightNum = light > 0 && !isChest ? h('b', {}, String(still ? light : 0)) : null;
  const lightPill = lightNum ? h('p', { class: 'cel-light' }, '✦ ', lightNum, ` ${t('me.light')}`) : null;
  // Counters tick up with a little pop on each step (and a tiny tick sound).
  const countUp = (num: HTMLElement | null, n: number) => { if (num) tickNum(num, n, { prefix: '+', onPop: sfx.tick }); };
  const countLight = () => countUp(lightNum, light);
  if (lightNum && still) lightNum.textContent = `+${light}`;
  const comboPill = h('p', { class: 'cel-combo' }, streakN >= 2 ? t('cel.combo', { n: streakN }) : '');
  // Noor watches the chest, hops with each tap and cheers when it opens.
  const nr = isChest && !still && !nat ? makeNoor('cel-noor') : null;
  if (nr) stage.append(nr.el);
  // The user's own character (when they made one) stands beside the chest, watches and cheers.
  // The character also cheers the big milestones: a first surah, a juz, ten surahs, the Khatm (round 3).
  // A phone that plays moments light gets the character as a still picture that moves whole (juice.ts momentLight).
  const easy = momentLight();
  const makeActor = easy ? lightActor : fullActor;
  const cheers = isChest || m.kind === 'rosette' || m.kind === 'khatm' || (m.kind === 'hifz' && m.step === 0) || m.kind === 'icon';
  const me = cheers && !still && !nat ? makeActor(`cel-actor${isChest ? '' : ' big'}`) : null;
  if (me) stage.append(me.el);
  return new Promise((resolve) => {
    const watched = still ? null : watchMoment();
    const frames = still ? null : fpsStart(isChest ? `Chest · ${['wood','brass','cedar','emerald','pearl'][tier]}` : `Moment · ${m.kind}`);
    const ok = h('button', { class: 'cel-ok' }, t('cel.ok'));
    const canvas = h('canvas', { class: 'cel-sparks', 'aria-hidden': 'true' });
    const el = h('div', { class: `cel cel-${m.kind}${isBadge ? ` bm-t${bstep}` : ''}${still ? ' still go' : ''}${easy ? ' cel-easy' : ''}${still && isChest ? ' opened revealed' : ''}`, role: 'dialog', 'aria-modal': 'true', 'aria-label': `${kicker}: ${title}` },
      h('span', { class: 'cel-flash', 'aria-hidden': 'true' }),
      h('span', { class: 'cel-sweep', 'aria-hidden': 'true' }),
      stage,
      slot ?? '',
      canvas,
      h('div', { class: 'cel-text' }, h('p', { class: 'cel-kicker' }, kicker), h('h2', {}, title), h('p', { class: 'cel-sub' }, sub)),
      stats.length ? h('div', { class: 'cel-stats' }, ...stats.map((x, i) => h('span', { class: `cel-stat ${x.icon ?? ''}`, style: `--i:${i}` }, x.icon ? statIcon(x.icon) : '', x.text))) : '',
      comboPill,
      lightPill ?? '',
      ok);
    const opened = performance.now();
    const timers = new Map<number, () => void>();
    const later = (ms: number, f: () => void) => { const id = window.setTimeout(() => { timers.delete(id); f(); }, ms); timers.set(id, f); };
    // A tap during the opening plays the rest of it at once: the pending beats run now, the animations jump to their end.
    let skipped = false;
    const skip = () => {
      skipped = true;
      for (let n = 0; n < 8 && timers.size; n++) {
        const due = [...timers]; timers.clear();
        for (const [id, f] of due) { clearTimeout(id); f(); }
      }
      for (const a of el.getAnimations({ subtree: true })) {
        if (a.effect?.getComputedTiming().iterations !== Infinity) try { a.finish(); } catch { /* still pending */ }
      }
    };
    let fx: Sparks | null = null;
    let done = false;
    const close = () => {
      if (done) return;
      done = true;
      frames?.();
      watched?.();
      timers.forEach((_, id) => clearTimeout(id));
      timers.clear();
      fx?.stop();
      document.removeEventListener('keydown', onKey);
      window.removeEventListener('hashchange', close);
      el.classList.add('out');
      holdPage(false);
      const lightCard = lootLight ? (lootLight as HTMLElement).closest('.cel-loot-it') : null;
      if (light > 0 && !still) { flyLight(lightCard ?? stage, tier); sfx.whoosh(); }
      setTimeout(() => { el.remove(); resolve(); }, still ? 0 : 280);
    };
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') close(); };

    // The chest is opened by hand: each tap jolts it, cracks it and lets more light out of the seam.
    let taps = 0, ready = false, isOpen = false, revealed = false, revealedAt = 0;
    const showCombo = () => {
      if (streakN < 2 || still) return;
      popIn(comboPill, { delay: 120 });
      setTimeout(() => {
        const r = comboPill.getBoundingClientRect(), k = canvasBox();
        fx?.burst(r.left + r.width / 2 - k.left, r.top + r.height / 2 - k.top, 18, 0.5);
        sfx.shimmer();
      }, 260);
    };
    const lootTimers: number[] = [];
    let kb: DOMRect | null = null, sb: DOMRect | null = null, cb: DOMRect | null = null;
    const canvasBox = () => kb ??= canvas.getBoundingClientRect();
    const reveal = () => {
      if (revealed) return;
      revealed = true;
      revealedAt = performance.now();
      lootTimers.forEach(clearTimeout);
      lootCards.forEach((c) => { own(c); c.classList.add('in', 'landed'); });
      if (lootLight) (lootLight as HTMLElement).textContent = `+${(loot.find((l) => l.kind === 'light') as { n: number }).n}`;
      el.classList.add('revealed');
      fx?.motes(true);
      sfx.shimmer();
      nr?.glow(1);
      showCombo();
      ok.focus({ preventScroll: true });
      // While the user reads what they won, the page behind is brought back (its restyle done now, in a still
      // moment, not at Continue, where it held up the fade and the Light flying home).
      later(1400, () => { if (done) return; if ('requestIdleCallback' in window) requestIdleCallback(() => { if (!done) uncover(); }, { timeout: 600 }); else uncover(); });
    };
    const land = (i: number) => {
      const c = lootCards[i];
      c.classList.add('landed');
      const r = cardAt[i] ?? c.getBoundingClientRect(), k = canvasBox();
      fx?.burst(r.left + r.width / 2 - k.left, r.top + 32 - k.top, 22 + tier * 4, 0.55);
      squash(c.querySelector('.cel-loot-art')!, 0.3);
      const l = loot[i];
      const isRare = l.kind === 'item' && !!l.rare;
      sfx.pop(i, isRare);
      nr?.hop(isRare ? 1.2 : 0.6);
      if (i > 0 || isRare) me?.hop(isRare ? 0.9 : 0.35);
      if (isRare) {
        c.classList.add('rare-in');
        fx?.burst(r.left + r.width / 2 - k.left, r.top + 32 - k.top, 40, 0.8);
      }
      if (l.kind === 'light') countUp(lootLight, l.n);
    };
    const GAP = roll ? 420 : 650;
    let cardAt: DOMRect[] = [];
    const pour = () => {
      // One prize after another: out of the chest's mouth in an arc, landing on its card.
      // Every box read once, before anything moves (read per prize, each one restyled the moment).
      const s = sb ?? stage.getBoundingClientRect();
      cardAt = lootCards.map((c) => c.getBoundingClientRect());
      const mx = s.left + s.width / 2, my = s.top + s.height * 0.42;
      lootCards.forEach((c, i) => lootTimers.push(window.setTimeout(() => {
        c.classList.add('in');
        const r = cardAt[i];
        const dx = mx - (r.left + r.width / 2), dy = my - (r.top + r.height / 2);
        c.animate([
          { transform: `translate(${dx}px, ${dy}px) scale(.15)`, opacity: 0 },
          { transform: `translate(${dx * 0.45}px, ${dy * 0.45 - 110}px) scale(1.35)`, opacity: 1, offset: 0.55 },
          { transform: 'scale(.9)', offset: 0.86 },
          { transform: 'none' },
        ], { duration: 780, easing: 'cubic-bezier(.3, 0, .3, 1)' });
        vibrate([8]);
        lootTimers.push(window.setTimeout(() => land(i), 700));
      }, i * GAP)));
      lootTimers.push(window.setTimeout(reveal, lootCards.length * GAP + (roll ? 300 : 500)));
    };
    const openChest = () => {
      const b = cb ??= chestBox!.getBoundingClientRect(), k = canvasBox(), s0 = sb ??= stage.getBoundingClientRect();
      // The burst is spread over four frames (2026-11-26, Marwan: "the last opening reveal frames lag a bit"): it all
      // used to start in one task, ~165 ms at 6× CPU, so the best moment of the chest began with a dropped frame.
      // 1. The chest itself: it pops open, its sound, the sparks (drawn off the main thread).
      own(jolt!);
      // Released from the crouch: it stretches up, then wobbles and settles.
      squash(jolt!, -0.3, { stiffness: 300, damping: 10 });
      sfx.open(epic, tier);
      chestBox!.classList.add('open');
      stage.classList.add('opened');
      el.classList.add('opened');
      el.classList.remove('charging');
      if (epic) el.classList.add('epic');
      fx?.burst(b.left + b.width / 2 - k.left, b.top + b.height * 0.42 - k.top, 60 + tier * 24 + epic * 40, 0.95 + tier * 0.1 + epic * 0.15);
      // 2. The flare under it (bitmaps drawn while it waited).
      requestAnimationFrame(() => {
        if (done) return;
        flare(stage, Math.min(4, tier + (epic ? 1 : 0)) as Rarity, { x: b.left + b.width / 2 - s0.left, y: b.top + b.height * 0.42 - s0.top, size: s0.width * 1.5, under: true, hold: 0 });
        // 3. Its sparkles (flare.ts, the next frame) and the coins spilling out, then 4. the character and Noor cheer.
        requestAnimationFrame(() => {
          if (!done) throwCoins(chestBox!, b);
        });
        requestAnimationFrame(() => requestAnimationFrame(() => {
          if (done) return;
          nr?.cheer();
          if (epic) { me?.surprised(); later(1450, () => me?.cheer(2400)); } else me?.cheer(2200);
        }));
      });
      if (epic) later(260, () => fx?.burst(b.left + b.width / 2 - k.left, b.top + b.height * 0.42 - k.top, 50 + epic * 20, 1.1));
      const extra = up > 1 ? 480 + (up - 1) * 300 : 0;
      if (up > 1) later(380, () => twins(s0, k));
      later((roll ? 400 : 650 + epic * 250) + extra, pour);
    };
    const paths = jolt ? [...jolt.querySelectorAll<SVGPathElement>('.cel-crack path:not(.seam)')] : [];
    let force = 0, lastTap = 0, almostDone = false, strainT = 0, hint = '';
    const setHint = (k: MomentKey) => {
      if (k === hint) return;
      hint = k;
      tapLine.textContent = mt(k);
      bump(tapLine, 0.25);
    };
    // Between taps it strains on its own, harder the more it has given way: it is alive, and close.
    const strain = () => {
      clearTimeout(strainT);
      if (isOpen) return;
      const p = Math.min(1, force / need);
      strainT = window.setTimeout(() => {
        if (isOpen || !el.isConnected) return;
        const a = 1.5 + p * 5;
        if (art) own(art);
        art?.animate([{ rotate: '0deg' }, { rotate: `${-a}deg` }, { rotate: `${a}deg` }, { rotate: `${-a * 0.6}deg` }, { rotate: `${a * 0.3}deg` }, { rotate: '0deg' }], { duration: 300 + p * 120, easing: 'ease-in-out' });
        if (p > 0.35) {
          peek([0, (2 + p * 4) / 18, 0], [, 0.3], 260);
          sfx.strain(p, tier);
        }
        strain();
      }, 900 + Math.random() * 900 - p * 400);
    };
    const art = jolt?.querySelector<HTMLElement>('.ck-art');
    const lid = jolt?.querySelector<SVGElement>('.ck-lid');
    // What moves when it cracks open a little: the lid, or the doors / petals that stay on (chestKinds.ts), each along
    // its own peek; f = how far, 1 = the most it lifts before it gives.
    const kg = chestGeo(tier);
    const movers: [Element, Pose][] = [];
    if (lid && kg.lid) movers.push([lid, kg.lid.peek]);
    jolt?.querySelectorAll('.ck-pc').forEach((el, i) => { if (kg.pieces[i]?.rest) movers.push([el, kg.pieces[i].peek]); });
    const kf = (q: Pose, f: number): Keyframe => ({ translate: `${(q.t[0] * f * 100).toFixed(2)}% ${(q.t[1] * f * 100).toFixed(2)}%`,
      rotate: `${(q.r * f).toFixed(2)}deg`, scale: `${(1 + (q.s[0] - 1) * f).toFixed(3)} ${(1 + (q.s[1] - 1) * f).toFixed(3)}` });
    const peek = (fs: number[], offs: (number | undefined)[], duration: number, easing?: string) => {
      for (const [el, q] of movers) {
        own(el as HTMLElement);
        el.animate(fs.map((f, i) => ({ ...kf(q, f), ...(offs[i] != null ? { offset: offs[i] } : {}) })), { duration, easing });
      }
    };
    const mouth = jolt?.querySelector<SVGElement>('.ck-mouth');
    const crackOn = [epic ? chestBox : null, mouth, jolt?.querySelector<SVGElement>('.cel-crack .seam')].filter((n): n is HTMLDivElement | SVGElement => !!n);
    const beam = stage.querySelector<HTMLElement>('.cel-chest-beam');
    // Almost: the lid flies up, light floods out, and it slams shut again.
    // Positions are read in the tap before anything changes (a read after a change makes the phone redo every style).
    const almost = (b: DOMRect, k: DOMRect) => {
      sfx.almost(tier);
      setHint('cel.tapAlmost');
      el.classList.add('almost');
      if (mouth) own(mouth);
      if (beam) own(beam);
      peek([0, 0.9, 1, 0, -0.1, 0], [, 0.3, 0.5, 0.78, 0.88], 620, 'cubic-bezier(.3, 0, .5, 1)');
      mouth?.animate([{ opacity: 0.4 }, { opacity: 1, offset: 0.3 }, { opacity: 1, offset: 0.55 }, { opacity: 0.6, offset: 0.78 }, { opacity: 0.6 }], { duration: 620 });
      beam?.animate([{ opacity: 0, scale: '1 .3' }, { opacity: 0.55, scale: '1 .8', offset: 0.35 }, { opacity: 0.4, scale: '1 .7', offset: 0.6 }, { opacity: 0, scale: '1 .2', offset: 0.8 }, { opacity: 0 }], { duration: 620 });
      fx?.burst(b.left + b.width / 2 - k.left, b.top + b.height * 0.4 - k.top, 30 + tier * 8, 0.75);
      nr?.glow(1);
      me?.hop(0.9);
      me?.face('wow', 1100);
      later(470, () => {
        // Slammed shut: the whole chest squashes and the room shakes a little.
        squash(jolt!, 0.32, { stiffness: 420, damping: 12 });
        own(stage);
        stage.animate([{ translate: '0 0' }, { translate: '-4px 2px' }, { translate: '3px -1px' }, { translate: '-1px 0' }, { translate: '0 0' }], { duration: 240 });
        const b2 = cb ??= chestBox!.getBoundingClientRect(), k2 = canvasBox();
        fx?.burst(b2.left + b2.width / 2 - k2.left, b2.bottom - b2.height * 0.14 - k2.top, 14, 0.4);
        el.classList.remove('almost');
      });
    };
    let level = 1;
    const upgrade = (b: DOMRect, k: DOMRect) => {
      level++;
      upBadge!.textContent = `×${level}`;
      upBadge!.className = `cel-up u${level} on`;
      chestBox!.classList.remove(`u${level - 1}`);
      chestBox!.classList.add(`u${level}`);
      own(upBadge!);
      upBadge!.animate([{ scale: '0', rotate: '-30deg' }, { scale: '1.6', rotate: '8deg', offset: 0.45 }, { scale: '.9', rotate: '-3deg', offset: 0.7 }, { scale: '1', rotate: '0deg' }], { duration: 520, easing: 'ease-out' });
      own(upAura!);
      upAura!.animate([{ scale: '.4', opacity: 0 }, { scale: '1.35', opacity: 1, offset: 0.3 }, { scale: '1', opacity: 0.85 }], { duration: 700, easing: 'ease-out' });
      const cx = b.left + b.width / 2 - k.left, cy = b.top + b.height * 0.45 - k.top;
      fx?.burst(cx, cy, 40 + level * 20, 0.9 + level * 0.15);
      later(140, () => fx?.burst(cx, cy, 24 + level * 10, 1.1));
      sfx.rare(260 + level * 90);
      later(120, () => sfx.shimmer());
      vibrate(level >= 4 ? [30, 60, 30, 60, 40] : [24, 50, 24]);
      me?.face('wow', 1200);
      me?.hop(1);
      nr?.cheer();
      hint = '';
      tapLine.textContent = `×${level}!`;
      bump(tapLine, 0.5);
    };
    // The extra chests (one for each step up) drop in beside it and burst open one after another.
    const TWIN_AT = [[0.96, 0.7], [0.04, 0.7], [0.5, -0.06]];
    const twins = (s: DOMRect, k: DOMRect) => {
      for (let i = 0; i < up - 1; i++) {
        const [fx0, fy0] = TWIN_AT[i];
        const tj = h('div', { class: 'cel-chest-jolt' }, chestArt(tier));
        const box = h('div', { class: `cel-chest-box cel-twin u${up}`, style: `left:${(fx0 - 0.27) * 100}%;top:${(fy0 - 0.27) * 100}%` }, tj);
        later(i * 300, () => {
          stage.append(box);
          tj.animate([
            { transform: 'translateY(-160%) scale(.7, 1.3)', opacity: 0 },
            { transform: 'translateY(6%) scale(1.28, .74)', opacity: 1, offset: 0.55 },
            { transform: 'translateY(-6%) scale(.92, 1.08)', offset: 0.78 },
            { transform: 'none' },
          ], { duration: 560, easing: 'cubic-bezier(.4, 0, .6, 1)' });
          sfx.whoosh();
          later(330, () => {
            box.classList.add('open');
            const x = s.left + s.width * fx0 - k.left, y = s.top + s.height * fy0 - k.top;
            fx?.burst(x, y, 50, 0.95);
            sfx.open(1, tier);
            vibrate([18, 40, 18]);
            me?.hop(0.6);
          });
        });
      }
    };
    const tapChest = (x: number | null, y: number | null) => {
      if (isOpen) return;
      // Where the chest has got to, read first, while nothing has changed since the last frame (read after the
      // changes below, it made the browser restyle the moment mid-tap).
      const pose0 = takeOver(jolt!);
      taps++;
      const now = performance.now();
      // Uneven: some taps crack it a lot, some barely; quick taps in a row a little more.
      let w = 0.4 + Math.random() * 1.2;
      if (now - lastTap < 380) w *= 1.2;
      lastTap = now;
      force += w;
      // Never open before its least, always by its most.
      if (taps < least) force = Math.min(force, need * (0.6 + 0.3 * taps / least));
      if (taps >= most) force = Math.max(force, need);
      let p = Math.min(1, force / need);
      const doAlmost = !almostDone && p >= almostAt && taps < most;
      if (doAlmost) { almostDone = true; force = Math.min(force, need * 0.9); p = force / need; }
      const done = p >= 1;
      sfx.tap(p, tier);
      // Slow phones: the chest alone answers each tap (every move on the stage is restyled in each frame there).
      if (!easy || done) nr?.hop(p);
      if (taps === 1) me?.lean(1); else if (!easy || done) me?.hop(0.25 + 0.35 * p);
      nr?.glow(p);
      if (taps === 1) el.classList.add('tapped');
      const b = cb ??= chestBox!.getBoundingClientRect(), k = canvasBox();
      const on = x != null && y != null && x > b.left && x < b.right && y > b.top && y < b.bottom;
      fx?.burst((on ? x! : b.left + b.width / 2) - k.left, (on ? y! : b.top + b.height * 0.45) - k.top, 12 + Math.round(p * 30), 0.45 + p * 0.4);
      // It pushes back harder as it gives way: a bigger jolt and a quicker rebound.
      const a = (5 + tier) * (0.6 + 0.6 * p) * (0.85 + Math.random() * 0.3);
      const side = Math.random() < 0.5 ? -1 : 1;
      // From wherever the last jolt has got to, so a quick tap never jumps (and one move at a time on the layer).
      jolt!.animate([
        { transform: pose0 },
        { transform: 'translateY(5px) scale(1.1, .88)', offset: 0.14 },
        { transform: `translateY(${-10 - p * 16}px) rotate(${-a * side}deg) scale(.95, 1.07)`, offset: 0.4 },
        { transform: `translateY(-3px) rotate(${a * 0.8 * side}deg)`, offset: 0.62 },
        { transform: `rotate(${-a * 0.35 * side}deg)`, offset: 0.82 },
        { transform: 'none' },
      ], { duration: 440 + tier * 30 - p * 60, easing: 'ease-out' });
      if (!doAlmost) peek([0, 0.15 + p * 0.5, 0], [, 0.4], 420);
      const lit = done ? paths.length : Math.min(paths.length - 1, Math.ceil(p * paths.length));
      paths.forEach((q, i) => q.classList.toggle('on', i < lit));
      // Only on what reads it: set on the stage, the change restyled every node of the character too.
      for (const n of crackOn) n.style.setProperty('--crack', String(p));
      if (upAt.has(taps)) upgrade(b, k);
      if (doAlmost) { almost(b, k); strain(); return; }
      if (!done) { setHint(p >= 0.62 ? 'cel.tapNear' : 'cel.tapMore'); strain(); return; }
      clearTimeout(strainT);
      // Anticipation: it crouches, gathering itself, for a breath before it bursts.
      isOpen = true;
      own(jolt!);
      const pose = pose0;
      // A rare prize: the light gathers in slow motion first (the screen dims, the seam blazes, a swell rises).
      const hold = epic ? 560 + epic * 220 : 170;
      if (epic) { el.classList.add('charging'); sfx.rare(hold); }
      jolt!.animate(epic
        ? [{ transform: pose }, { transform: 'translateY(6px) scale(1.08, .9)', offset: 0.3 }, { transform: 'translate(-2px, 9px) scale(1.14, .84)', offset: 0.55 }, { transform: 'translate(2px, 10px) scale(1.16, .82)', offset: 0.75 }, { transform: 'translateY(11px) scale(1.18, .8)' }]
        : [{ transform: pose }, { transform: 'translateY(9px) scale(1.16, .8)' }], { duration: hold, easing: 'cubic-bezier(.3, 0, .7, 1)', fill: 'forwards' });
      later(hold + 10, openChest);
    };
    hit?.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); hit.click(); } });

    const startWeb = () => {
    ok.addEventListener('click', close);
    el.addEventListener('click', (e) => {
      if (e.target === ok) return;
      if (isChest && !still) {
        if (!isOpen) { if (ready) tapChest(e.detail ? e.clientX : null, e.detail ? e.clientY : null); return; }
        if (!revealed) { reveal(); return; }
        if (performance.now() - revealedAt > 700) close();
        return;
      }
      if (performance.now() - opened > 2000 || skipped) close();
      else skip();
    });
    document.addEventListener('keydown', onKey);
    window.addEventListener('hashchange', close);
    // Read before the moment is added: the page's layout is still clean, so this costs nothing.
    const r = still ? undefined : from?.getBoundingClientRect();
    // The stage's parts (the chest, the character: ~450 drawn nodes) come in one at a time while the seed of light
    // flies, which the graphics chip moves on its own: on a slow phone the moment no longer opens with one long
    // stall of styling and laying out everything at once.
    const parts = still ? [] : [...stage.children];
    for (const c of parts) { c.classList.add('cel-wait'); c.remove(); }
    mountMoment(el, close);
    holdPage(true);
    if (still && isChest) lootCards.forEach((c) => c.classList.add('in', 'landed'));
    if (still) { (isChest ? hit! : ok).focus({ preventScroll: true }); return; }

    // 1. A seed of light: the Claim button lifts, becomes a glowing orb and flies to the centre,
    //    gathers itself (anticipation) and bursts — then the moment unfolds from that burst.
    const has = !!(r && r.width);
    // A badge comes in quicker than a chest (owner 2026-11-20: "a little lag when I pressed on claiming the badge"):
    // the seed flies in ~0.38 s and bursts ~0.2 s later, so the badge itself shows ~0.3 s sooner.
    const quick = isBadge || m.kind === 'flame';
    const FLY = (has ? (quick ? 380 : 560) : 360) * (roll ? 0.65 : 1);
    const GATHER = quick ? 180 : roll ? 200 : 300;
    const T = FLY + (quick ? 280 : roll ? 300 : 420);
    // The first layout of the moment happens in the next frame, not in the tap that claimed it (on a slow phone the
    // two together were one long stall). The boxes read there are kept, so no later beat has to ask for them again.
    requestAnimationFrame(() => {
      if (done) return;
      const box = stage.getBoundingClientRect();
      kb = canvas.getBoundingClientRect();
      sb = box;
      fx = sparks(canvas, sparkColors);
      if (!isChest) ok.focus({ preventScroll: true });
      const cx = box.left + box.width / 2;
      const cy = box.top + box.height / 2;
      const seed = h('span', { class: 'cel-seed', 'aria-hidden': 'true' });
      stage.append(seed);
      const dx = has ? r!.left + r!.width / 2 - cx : 0;
      const dy = has ? r!.top + r!.height / 2 - cy : 40;
      seed.animate([
        { transform: has ? `translate(${dx}px, ${dy}px) scale(${r!.width / 48}, ${r!.height / 48})` : `translate(0, ${dy}px) scale(.2)`, opacity: 0.9, offset: 0 },
        { transform: `translate(${dx * 0.45}px, ${dy * 0.45 - (has ? 70 : 0)}px) scale(.8)`, opacity: 1, offset: (FLY * 0.55) / T },
        { transform: 'translate(0, 0) scale(1)', filter: 'brightness(1)', offset: FLY / T },
        { transform: 'translate(0, 0) scale(.62)', filter: 'brightness(1.6)', offset: (FLY + GATHER) / T },
        { transform: 'translate(0, 0) scale(2.6)', filter: 'brightness(2)', opacity: 0, offset: 1 },
      ], { duration: T, easing: 'cubic-bezier(.3, 0, .2, 1)', fill: 'forwards' }).finished.then(() => seed.remove(), () => {});
      // One part a task, in their order, under the seed.
      const step = Math.max(40, Math.min(110, (FLY * 0.7) / Math.max(1, parts.length)));
      parts.forEach((c, i) => later(step * (i + 1), () => stage.insertBefore(c, seed.isConnected ? seed : null)));
      // The sound engine and the character's cheer are made ready in the gaps too, not at the moment they play.
      later(step * (parts.length + 0.5), warmSounds);
      if (me) later(step * (parts.length + 1), () => warmGesture('cheer'));
      // The flare's pictures are drawn into bitmaps now, so the burst only has to start them moving.
      const rar = (isChest ? Math.min(4, tier + (epic ? 1 : 0)) : isBadge ? bstep : m.kind === 'flame' ? (m.days >= 30 ? 3 : 2) : m.kind === 'star' ? 2 : 1) as Rarity;
      later(step * (parts.length + 1.5), () => warmFlare(rar, box.width * 1.5));
    });
    vibrate([8]);
    const BURST = FLY + GATHER;

    // 2. The burst: a soft flash, light sweeping across, sparks flying out, the moment playing.
    later(BURST, () => {
      fx ??= sparks(canvas, sparkColors);
      const big = m.kind === 'rosette' || m.kind === 'khatm' || m.kind === 'star' || m.kind === 'flame' || (m.kind === 'chest' && tier >= 2);
      for (const c of parts) if (!c.isConnected) stage.append(c);
      const sb0 = sb ??= stage.getBoundingClientRect();
      const cr = canvasBox();
      if (chestBox) cb = chestBox.getBoundingClientRect();
      if (isChest) hit!.focus({ preventScroll: true });
      el.classList.add('go');
      fx.burst(sb0.left + sb0.width / 2 - cr.left, sb0.top + sb0.height / 2 - cr.top, big ? 90 : 60, big ? 1.15 : 0.9);
      if (!isBadge) vibrate(m.kind === 'lantern' ? [18] : [22]);
      // A tier-up: the old badge first; when it breaks, the new tier's stage comes in and its own beats start then.
      const up = old ? old.play(later, () => {
        stage.prepend(...newParts);
        // The new tier lands out of the flash: it pops up stretched, squashes, settles.
        stage.style.transformOrigin = '50% 62%';
        stage.animate([
          { opacity: 0, scale: '.45 .5' }, { opacity: 1, scale: '1.12 1.2', offset: .3 }, { opacity: 1, scale: '1.16 .84', offset: .52 },
          { opacity: 1, scale: '.95 1.06', offset: .72 }, { opacity: 1, scale: '1.02 .98', offset: .87 }, { opacity: 1, scale: '1 1' },
        ], { duration: 760, easing: 'cubic-bezier(.25, .8, .35, 1)' });
        const k = canvasBox();
        fx?.burst(sb0.left + sb0.width / 2 - k.left, sb0.top + sb0.height / 2 - k.top, 90 + bstep * 15, 1.2);
        // The flash and the sweep again, in the new metal: the moment of the upgrade.
        for (const c of el.querySelectorAll<HTMLElement>('.cel-flash, .cel-sweep')) for (const a of c.getAnimations()) { a.cancel(); a.play(); }
      }) : 0;
      const at0 = (f: () => void) => (up ? later(up, f) : f());
      // The illustrated flare of the moment's rarity (flare.ts); the chest has its own when it opens.
      if (!isChest) {
        const rar = (isBadge ? bstep : m.kind === 'flame' ? (m.days >= 30 ? 3 : 2) : m.kind === 'star' ? 2 : 1) as Rarity;
        at0(() => flare(stage, rar, { size: sb0.width * 1.5, under: true, hold: rar >= 3 ? 0 : 2600 }));
      }
      if (bstep >= 3) at0(() => {
        el.classList.add('epic');
        later(280, () => fx?.burst(sb0.left + sb0.width / 2 - cr.left, sb0.top + sb0.height / 2 - cr.top, 70 + (bstep - 3) * 50, 1.25 + (bstep - 3) * 0.2));
        if (bstep === 4) later(620, () => fx?.burst(sb0.left + sb0.width / 2 - cr.left, sb0.top + sb0.height / 2 - cr.top, 60, 1.4));
      });
      // A chest drops in, lands with a squash and a thud, then waits for the user's taps.
      if (isChest) {
        // Falls (stretched by its speed), squashes flat on the ground and settles with a jelly wobble: one
        // simulated spring on the box (motion engine `drop`), the thud at the impact.
        drop(chestBox!, { height: 260, squash: 0.26, fill: 'none' });
        if (nr) popIn(nr.el, { delay: 520 });
        later(Math.round(10 + Math.sqrt(260) * 0.5) * (1000 / 60), () => {
          sfx.land();
          // Fists by the cheeks: a chest to open (phase 2 feelings, owner go 2026-12-01).
          me?.excited();
          const b = cb ?? chestBox!.getBoundingClientRect(), k = canvasBox();
          fx?.burst(b.left + b.width / 2 - k.left, b.bottom - b.height * 0.12 - k.top, 16, 0.4);
        });
        later(roll ? 420 : 620, () => { ready = true; });
        return;
      }
      if (me) later(260 + up, () => me.cheer(m.kind === 'khatm' ? 3400 : 2400));
      // A badge's own beats, by tier: when the coin lands, the star locks, the sun is up, the petals open,
      // the light condenses (the CSS timings in cel.css).
      if (isBadge) {
        const st = bstep;
        const at = [[[760, () => { vibrate([22]); sfx.land(); }]],
          [[780, () => { vibrate([10, 40, 12]); sfx.tap(0.6, 1); }], [1150, () => sfx.pop(2)]],
          [[300, () => sfx.whoosh()], [900, () => { vibrate([18]); sfx.shimmer(); }]],
          [[250, () => vibrate([12])], [550, () => vibrate([12])], [1150, () => { vibrate([24, 90, 14]); sfx.open(0, 3); }]],
          [[0, () => sfx.rare(900)], [1000, () => { vibrate([30, 80, 20, 80, 12]); sfx.open(2, 4); }]]][st] as [number, () => void][];
        for (const [ms, f] of at) later(up + ms * (roll ? 0.6 : 1), f);
      }
      // A second beat when the badge lands / the star fills / the lantern opens.
      const badgeBeat = isBadge ? [900, 1000, 1150, 1450, 1250][bstep] + (m.kind === 'khatm' ? 500 : 0) : 0;
      const beat = (isBadge ? badgeBeat : m.kind === 'flame' ? 1400 : 900) * (roll ? 0.6 : 1) + up;
      later(beat, () => {
        const b2 = sb0;
        fx?.burst(b2.left + b2.width / 2 - cr.left, b2.top + b2.height / 2 - cr.top, big ? 46 : 30, 0.7);
        sfx.shimmer();
        showCombo();
        if (m.kind === 'khatm') me?.cheer(2600);
      });
      later(beat + 300, () => fx?.motes(true));
      later(beat + 150, countLight);
      if (count && m.kind === 'flame') {
        const target = m.days;
        const t0 = performance.now() + 350;
        const tick = (now: number) => {
          const p = Math.min(1, Math.max(0, (now - t0) / 1000));
          count!.textContent = String(Math.round(target * (1 - (1 - p) ** 3)));
          if (p < 1 && !done) requestAnimationFrame(tick);
        };
        requestAnimationFrame(tick);
      }
    });
    };
    startWeb();
  });
}

/** The Light just claimed flies from the moment up into the Light counter (when one is on screen), which bumps. */
export function flyLight(from: Element | DOMRect, tier: number) {
  const chip = [...document.querySelectorAll<HTMLElement>('.lt-chip')].find((c) => c.getClientRects().length);
  if (!chip) return;
  const a = from instanceof Element ? from.getBoundingClientRect() : from;
  const b = chip.getBoundingClientRect();
  const x0 = a.left + a.width / 2, y0 = a.top + a.height * 0.45;
  const x1 = b.left + 14, y1 = b.top + b.height / 2;
  const lite = document.documentElement.classList.contains('lite');
  const n = lite ? 4 + tier * 2 : 6 + tier * 3;
  const ease = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2);
  const land = (i: number) => {
    if (i % 2 === 0 || i === n - 1) { bump(chip, i === n - 1 ? 0.3 : 0.14); sfx.tick(); }
    if (i === n - 1) { chip.classList.remove('bump'); void chip.offsetWidth; chip.classList.add('bump'); }
  };
  if (stage.stageOn()) {
    // The phone draws the lights (native stage, the same paths and timing); the counter bumps as each one lands.
    stage.call('fly', { x0, y0, x1, y1, n, dpr: stage.dpr(), core: stage.argb(P.core), mid: stage.argb(rgba(P.n3, 1)), edge: stage.argb(rgba(P.n2, 1)) });
    for (let i = 0; i < n; i++) setTimeout(() => land(i), 820 + i * 45);
    return;
  }
  // All the lights fly on one canvas over the page (one draw call each a frame, no DOM nodes to lay out).
  const dpr = Math.min(lite ? 1.5 : 2, window.devicePixelRatio || 1);
  const cv = h('canvas', { class: 'lt-fly-layer', 'aria-hidden': 'true' }) as HTMLCanvasElement;
  cv.width = Math.round(innerWidth * dpr); cv.height = Math.round(innerHeight * dpr);
  document.body.append(cv);
  const g = cv.getContext('2d')!;
  const spr = document.createElement('canvas');
  spr.width = spr.height = 48;
  const sg = spr.getContext('2d')!;
  const grad = sg.createRadialGradient(24, 24, 0, 24, 24, 24);
  grad.addColorStop(0, P.core); grad.addColorStop(0.3, rgba(P.n3, 0.95)); grad.addColorStop(0.65, rgba(P.n2, 0.35)); grad.addColorStop(1, rgba(P.n2, 0));
  sg.fillStyle = grad; sg.fillRect(0, 0, 48, 48);
  const dots = Array.from({ length: n }, (_, i) => {
    const sx = x0 + Math.cos(i * 2.4) * (18 + (i % 4) * 10), sy = y0 + Math.sin(i * 2.4) * (18 + (i % 4) * 10);
    return { i, sx, sy, mx: (sx + x1) / 2 + (i % 2 ? 60 : -60), my: Math.min(sy, y1) - 40, dur: 820 + i * 45, size: i === 0 ? 34 : 20, done: false };
  });
  const t0 = performance.now();
  const frame = (now: number) => {
    g.clearRect(0, 0, cv.width, cv.height);
    let left = 0;
    for (const d of dots) {
      if (d.done) continue;
      const p = Math.min(1, (now - t0) / d.dur);
      let x: number, y: number, s: number, o: number;
      if (p < 0.25) { const k = ease(p / 0.25); x = x0 + (d.sx - x0) * k; y = y0 + (d.sy - y0) * k; s = 0.3 + 0.9 * k; o = k; }
      else {
        const k = ease((p - 0.25) / 0.75), u = 1 - k;
        x = u * u * d.sx + 2 * u * k * d.mx + k * k * x1; y = u * u * d.sy + 2 * u * k * d.my + k * k * y1;
        s = 1.2 - 0.7 * k; o = 1 - 0.1 * k;
      }
      const w = d.size * s * dpr;
      g.globalAlpha = o;
      g.drawImage(spr, x * dpr - w / 2, y * dpr - w / 2, w, w);
      if (p >= 1) {
        d.done = true;
        land(d.i);
      } else left++;
    }
    if (left) requestAnimationFrame(frame); else cv.remove();
  };
  requestAnimationFrame(frame);
}

/** A surah's Hifz badge as a picture `px` square (its own drawing, hifzBadge.ts). */
async function hifzCanvas(s: number, step: number, px: number, sc: number): Promise<HTMLCanvasElement> {
  const { svgCanvas } = await import('../native/moments/draw');
  const svg = hifzBadge(s, step, px).innerHTML;
  const inner = svg.replace(/^<svg[^>]*>/, '').replace(/<\/svg>$/, '');
  return svgCanvas(px, px, '-6 -4 132 132', inner, sc);
}
/** A family's shaped award (taller than wide) centred in a picture `px` square, its height filling it. */
async function awardCanvas(draw: import('./awardSet').AwardDraw, step: number, need: number, px: number, sc: number): Promise<HTMLCanvasElement> {
  const { svgCanvas } = await import('../native/moments/draw');
  const el = draw({ step, earned: true, num: new Intl.NumberFormat(locale()).format(need), w: 200, h: 230, dark: true });
  return svgCanvas(px, px, '-15 0 230 230', el.innerHTML, sc);
}
/** An app icon as a picture `px` square (cel.css .cel-appicon: rounded 22 %, a white rim). */
async function iconCanvas(src: string, px: number, sc: number): Promise<HTMLCanvasElement> {
  const [{ load }, { drawCanvas }] = await Promise.all([import('../native/moments/draw'), import('../native/moment')]);
  const im = await load(src);
  return drawCanvas(px, px, sc, (g) => {
    const r = px * 0.22;
    g.beginPath(); g.roundRect(4, 4, px - 8, px - 8, r); g.fillStyle = 'rgba(255,255,255,.55)'; g.fill();
    g.save(); g.beginPath(); g.roundRect(8, 8, px - 16, px - 16, r - 4); g.clip(); g.drawImage(im, 8, 8, px - 16, px - 16); g.restore();
  });
}
