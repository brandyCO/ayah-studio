// A badge moment (medal, rosette, Khatm) as the phone's own scene, built from its data (owner 2026-12-02, docs/native.md:
// "a moment is a scene built from its data, never read from a hidden web moment"). Nothing of the web moment is made:
// the drawings are the same strings the web moment uses (badgeMomentArt.ts, badge.ts), the motions are its CSS keyframes
// written out as numbers (cel.css `bm-*`, `cel-*`), the words are drawn here in the app's own font. Sounds, sparks and the
// character answer the scene's beats; the Light flies home when it closes.
import { badgePic, badgeShape } from '../../ui/badge';
import { BM, BM_GLINTS, CRACK_PATHS, TIER_C, shardPlan } from '../../ui/badgeMomentArt';
import { holdPage } from '../../ui/juice';
import { sfx, warmSounds } from '../../ui/sfx';
import { rewardPalette, rgba } from '../../ui/theme';
import { momentLight } from '../../ui/juice';
import { dir } from '../../i18n';
import type { BadgeIcon, BadgeTier } from '../../data/badges';
import { Scene, argb, drawCanvas, play, ready, want, type MomentEvent, type Played } from '../moment';
import { resampleFlip } from './flip';
import * as stage from '../stage';
import { drawFire, themeFire } from '../../ui/flatFire';
import { FONT, glyphs, load, mixHex, round, svgCanvas, text, urlCanvas, type Txt } from './draw';
import { stageActor } from '../stageActor';

export interface BadgeMoment {
  /** A badge (medal, rosette, Khatm), or a goal's lantern / every goal's star (step, tier and icon unused). */
  kind: 'medal' | 'rosette' | 'khatm' | 'lantern' | 'star' | 'hifz' | 'icon' | 'flame';
  /** A streak badge (flame): the days counted up under the flame, and the badge earned, small in the corner. */
  days?: number; small?: { tier: BadgeTier; icon: BadgeIcon; step: number; days: string };
  step: number; tier: BadgeTier; icon: BadgeIcon;
  /** Its own art instead of the medallion (a surah's Hifz badge, an app icon): drawn `px` square for a tier, plain
   *  (the scene adds the shadow), with a key naming it. The old tier of a tier-up is drawn the same way. */
  art?: { key: string; px: number; draw(step: number, px: number, sc: number): Promise<HTMLCanvasElement> };
  /** Lines under the words (time spent, flawless, lamps). */
  stats?: { text: string; icon?: 'time' | 'flawless' | 'lamp' }[];
  /** The tier it had before (a tier-up breaks it first), or null. */
  oldTier: BadgeTier | null;
  kicker: string; title: string; sub: string; ok: string; lightWord: string;
  light: number; combo: string; roll: boolean;
  /** Where the claim was tapped (the seed of light flies from there). */
  from: { x: number; y: number; w: number; h: number } | null;
  /** The user's character cheers beside a rosette or the Khatm. */
  cheers: boolean;
  /** Called as it closes, with where the Light pill sat (the Light flies home from there). */
  onClose(pill: { x: number; y: number; w: number; h: number } | null): void;
}

const BADGE_PX = [250, 176, 150, 146, 146];
const STAT_ICONS = {
  time: '<circle cx="12" cy="13" r="8" fill="none" stroke="currentColor" stroke-width="2.4"/><path d="M12 9v4l3 2M10 3h4" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/>',
  flawless: '<path d="M12 2l2.6 6.4L21 9l-5 4.4L17.6 20 12 16.6 6.4 20 8 13.4 3 9l6.4-.6z" fill="currentColor"/>',
  lamp: '<path d="M12 3c2.4 2.7 3.4 4.7 3.4 6.8a3.4 3.4 0 0 1-6.8 0C8.6 7.7 9.6 5.7 12 3z" fill="currentColor"/><path d="M7 15h10l-1 6H8z" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linejoin="round"/>',
};
type KF = Keyframe & { translate?: string; rotate?: string; scale?: string; ry?: number };
/** CSS timing on every segment (a CSS animation eases each keyframe gap, not the whole run). */
const seg = (kfs: KF[], e: string): KF[] => kfs.map((k, i) => (i < kfs.length - 1 ? { ...k, easing: e } : k));
const B1 = 'cubic-bezier(.2, 1.3, .4, 1)';

/** Plays it; false when the phone could not (nothing is shown then). */
export async function playBadgeMoment(m: BadgeMoment): Promise<boolean> {
  try { return await run(m); } catch (e) { console.warn('[w] badge moment', e); return false; }
}

async function run(m: BadgeMoment): Promise<boolean> {
  const SC = Math.min(3, window.devicePixelRatio || 1);
  const W = innerWidth, H = innerHeight, rtl = dir() === 'rtl';
  const P = rewardPalette();
  const badge = m.kind !== 'lantern' && m.kind !== 'star' && m.kind !== 'flame';
  // A badge in its tier's metal; a lantern or a star in the theme's colours.
  const c = badge ? TIER_C[m.step] : [P.core, P.n3, P.n2, P.deep];
  const khatm = m.kind === 'khatm';
  const tag = m.art ? `${m.art.key}|${m.step}|${SC}` : `${m.tier}|${m.icon}|${SC}`;
  const art = m.art;
  /** The badge for a tier with its drop shadow, its own art or the medallion. */
  const badgePicOf = (step: number, tier: BadgeTier, px: number) => (art
    ? art.draw(step, px, SC).then((cv) => shadowed(cv, px, step, SC))
    : badgeCanvas(tier, m.icon, px, step, SC));

  // ---- layout (cel.css: a centred column, gap 10 px; the stage min(72vw, 280px) square)
  const S = Math.min(W * 0.72, 280), U = S / 200;
  const TW = Math.min(340, W - 32);
  const kick = text(m.kicker.toUpperCase(), `700 12px ${FONT}`, P.n3, TW, 0.12, rtl);
  const ttl = text(m.title, `800 26px ${FONT}`, '#f5f3f7', TW, 0, rtl);
  const sub = text(m.sub, `400 13px ${FONT}`, mixHex(P.hi, '#bbbbbb', 0.4), TW, 0, rtl);
  const okT = text(m.ok, `700 15px ${FONT}`, '#ffffff', 400, 0, rtl);
  const okW = Math.max(180, okT.w + 44), okH = okT.h + 24;
  const hasLight = m.light > 0;
  const pillH = 32;
  const combo = m.combo ? text(m.combo, `800 13px ${FONT}`, P.core, 300, 0, rtl) : null;
  const stats = (m.stats ?? []).map((x) => ({ ...x, t: text(x.text, `800 13px ${FONT}`, x.icon === 'flawless' ? '#3a2a00' : x.icon === 'lamp' ? '#ffd98a' : P.core, 300, 0, rtl) }));
  const statW = (x: (typeof stats)[number]) => x.t.w + 24 + (x.icon ? 22 : 0);
  const statRows: (typeof stats)[] = [];
  for (const x of stats) { const r = statRows[statRows.length - 1]; if (r && r.reduce((a, y) => a + statW(y) + 8, 0) + statW(x) <= 340) r.push(x); else statRows.push([x]); }
  const statH = 30, statsH = statRows.length ? 12 + statRows.length * statH + (statRows.length - 1) * 8 : 0;
  const colH = S + 10 + (kick.h + 4 + ttl.h + 2 + sub.h) + (hasLight ? 10 + pillH : 0) + statsH + 10 + 14 + okH + (combo ? 10 + combo.h + 8 : 0);
  let y = Math.max(24, (H - colH) / 2);
  const sx = (W - S) / 2, sy = y;
  y += S + 10;
  const cx = W / 2, cy = sy + S / 2;

  const s = new Scene(W, H);
  const pics: number[] = [];
  const pic = (key: string, make: () => HTMLCanvasElement | Promise<HTMLCanvasElement | null> | null) => { const i = want(key, make); pics.push(i); return i; };
  const svgPic = (key: string, w: number, h: number, vb: string, inner: string) =>
    pic(`bm|${key}|${Math.round(w)}|${SC}`, () => svgCanvas(w, h, vb, inner, SC));

  // ---- the sky
  const night = `hsl(${P.hue} 55% 13%)`, night3 = `hsl(${P.hue} 35% 4%)`;
  const rootL = s.layer({ k: 1, c: argb(night3), x: 0, y: 0, w: W, h: H, op: 0 });
  s.layer({ k: 3, st: [[0, argb(night)], [1, argb(night3)]], cx: 0.5, cy: 0.4, rx: 0.9, ry: 0.6, x: 0, y: 0, w: W, h: H, p: rootL });
  // The epic wash (Platinum, Diamond) and the flare under the stage: soft light and turning rays in the tier's metal.
  const glowL = s.layer({ k: 3, st: [[0, argb(c[1], 0.55)], [0.4, argb(c[2], 0.22)], [1, argb(c[2], 0)]], cx: 0.5, cy: 0.5, rx: 0.5, ry: 0.5,
    x: sx - S * 0.35, y: sy - S * 0.35, w: S * 1.7, h: S * 1.7, p: rootL, op: 0 });
  const raysL = s.layer({ k: 5, st: [[0, argb(c[0], 0.22)], [0.55, argb(c[1], 0.08)], [1, argb(c[1], 0)]], sp: 14, wd: 6, x: sx - S * 0.3, y: sy - S * 0.3, w: S * 1.6, h: S * 1.6, p: rootL, op: 0 });
  // cel.css bm-wash: radial-gradient(circle at 50% 42%, white, tint .55 at 40 %, clear at 75 %), sized to the farthest corner.
  const wR = Math.hypot(W / 2, H * 0.58);
  const washL = badge && m.step >= 3 ? s.layer({ k: 3, st: [[0, '#ffffffff'], [0.4, argb(m.step === 3 ? '#b496ff' : '#a0e6ff', 0.55)], [0.75, argb(m.step === 3 ? '#b496ff' : '#a0e6ff', 0)]],
    cx: 0.5, cy: 0.5, rx: 0.5, ry: 0.5, x: W / 2 - wR, y: H * 0.42 - wR, w: 2 * wR, h: 2 * wR, p: rootL, op: 0 }) : -1;

  // ---- the stage: every drawing a layer on the 200-unit box
  const stageL = s.layer({ k: 1, c: '#00000000', x: sx, y: sy, w: S, h: S, p: rootL, op: 0 });
  const part = (key: string, inner: string, o: { box?: [number, number, number, number]; ox?: number; oy?: number; op?: number; p?: number } = {}) => {
    const [bx, by, bw, bh] = o.box ?? [0, 0, 200, 200];
    return s.layer({ i: svgPic(`${m.step}|${key}`, bw * U, bh * U, `${bx} ${by} ${bw} ${bh}`, inner), x: bx * U, y: by * U, w: bw * U, h: bh * U,
      ox: o.ox ?? (100 - bx) / bw, oy: o.oy ?? (100 - by) / bh, p: o.p ?? stageL, op: o.op ?? 1 });
  };
  /** A box that turns for ever under a drawing that comes in (both move rotation). */
  const holder = (op = 1) => s.layer({ k: 1, c: '#00000000', x: 0, y: 0, w: S, h: S, p: stageL, op });
  type Mv = { l: number; kfs: KF[]; d: number; dl: number; e?: string; it?: number; flip?: boolean };
  const enter: Mv[] = [], loops: Mv[] = [];
  const ent = (l: number, kfs: KF[], d: number, dl: number, e = 'ease', flip = false) => enter.push({ l, kfs: seg(kfs, e), d, dl, flip });
  const turn = (l: number, secs: number, back = false) => loops.push({ l, kfs: [{ rotate: back ? '360deg' : '0deg' }, { rotate: back ? '0deg' : '360deg' }], d: secs * 1000, dl: 0, it: 0 });
  const from = (k: KF): KF[] => [k, { opacity: 1, rotate: '0deg', scale: '1', translate: '0px 0px' }];

  if (khatm) {
    const halo = part('halo', BM.halo(c), { op: 0.8 });
    loops.push({ l: halo, kfs: seg([{ scale: '.94', opacity: 0.5 }, { scale: '1.06', opacity: 1 }, { scale: '.94', opacity: 0.5 }], 'ease-in-out'), d: 8000, dl: 1800, it: 0 });
    const h = holder();
    turn(part('outer', BM.outer(c), { box: [-40, -40, 280, 280], p: h }), 70);
    ent(h, from({ opacity: 0, scale: '.3', rotate: '-60deg' }), 1300, 1200, 'cubic-bezier(.2, .9, .3, 1)');
  }
  const ring = (key: string, cls: number, dl: number, d: number) => {
    const l = part(key, `<circle cx="100" cy="100" r="72" fill="none" stroke="${c[1]}" stroke-width="${3 / U}"/>`, { op: 0 });
    ent(l, [{ opacity: 0.9, scale: '.6' }, { opacity: 0, scale: '1.7' }], d, dl, 'ease-out');
    return cls;
  };
  let firstArt = -1;
  let flameNum = -1;
  /** cel.css (a streak badge): rings of light pulse out, the flame rises, the days count up under it, and the badge
   *  earned drops into the corner. */
  function flameStage() {
    const rw = S * 0.6;
    for (let i = 0; i < 3; i++) {
      const r = s.layer({ i: svgPic(`flring|${P.n2}`, rw, rw, '0 0 100 100', `<circle cx="50" cy="50" r="48.5" fill="none" stroke="${P.n2}" stroke-opacity=".5" stroke-width="${200 / rw}"/>`),
        x: (S - rw) / 2, y: (S - rw) / 2, w: rw, h: rw, p: stageL, op: 0 });
      loops.push({ l: r, kfs: seg([{ opacity: 0.8, scale: '.5' }, { opacity: 0, scale: '1.7' }], 'ease-out'), d: 2400, dl: i * 800, it: 0 });
    }
    const FIRE = themeFire();
    const fh = 150 * (S / 280), k = fh / (170 * 1.25), fw = 66 * k * 3.2;
    const fl = s.layer({ i: pic(`bm|flfire|${Object.values(FIRE).join('')}|${Math.round(fh)}|${SC}`, () => drawCanvas(fw, fh, SC, (g) => {
      drawFire(g, fw / 2, fh - 4, { w: 66 * k, h: 170 * k, lean: 9 * k, bump: 52 * k, sq: 1 }, FIRE, 0);
    })), x: (S - fw) / 2, y: (S - fh) / 2 - 20 * (S / 280), w: fw, h: fh, ox: 0.5, oy: 1, p: stageL });
    firstArt = fl;
    ent(fl, [{ opacity: 0, translate: '0px 60px', scale: '.3' }, { opacity: 1, translate: '0px 0px', scale: '1' }], 1000, 0, 'cubic-bezier(.2, 1.2, .4, 1)');
    loops.push({ l: fl, kfs: seg([{ rotate: '0deg', scale: '1 1' }, { rotate: '2deg', scale: '.97 1.04' }, { rotate: '-1.5deg', scale: '1.02 .98' }, { rotate: '0deg', scale: '1 1' }], 'ease-in-out'), d: 2300, dl: 1000, it: 0 });
    // The days under it (cel.css .cel-count: 44 px, bottom 4 %), "days" beside it in the reading order.
    const nf = `800 44px ${FONT}`, g = glyphs(nf, P.n3, 50, SC);
    pics.push(g.i);
    const dw = text(m.small?.days ?? '', `600 16px ${FONT}`, rgba('#f5f3f7', 0.85), 200, 0, rtl);
    const nw = g.gw * String(m.days ?? 0).length, rowW = nw + 6 + dw.w, ry = S * 0.96 - 50;
    const nx = rtl ? (S + rowW) / 2 - nw : (S - rowW) / 2;
    flameNum = s.layer({ k: 2, i: g.i, gw: g.gw, al: 1, pre: 0, v: 0, x: nx, y: ry, w: nw, h: 50, p: stageL, op: 0 });
    const dl = s.layer({ i: pic(dw.key, () => dw.draw(SC)), x: rtl ? nx - 6 - dw.w : nx + nw + 6, y: ry + 50 - dw.h - 8, w: dw.w, h: dw.h, p: stageL, op: 0 });
    ent(flameNum, [{ opacity: 0 }, { opacity: 1 }], 300, 200, 'ease-out');
    ent(dl, [{ opacity: 0 }, { opacity: 1 }], 300, 200, 'ease-out');
    if (m.small) {
      const b = 64, bl = s.layer({ i: pic(`bm|badge|${m.small.tier}|${m.small.icon}|${SC}|${b}`, () => badgeCanvas(m.small!.tier, m.small!.icon, b, m.small!.step, SC)),
        x: rtl ? S * 0.04 - b * 0.2 : S * 0.96 - b * 1.2, y: S * 0.02 - b * 0.2, w: b * 1.4, h: b * 1.4, p: stageL });
      ent(bl, [{ opacity: 0, scale: '.3' }, { opacity: 1, scale: '1' }], 600, 1300, B1);
    }
  }
  /** cel.css: the lantern rises and sways, its light swells, motes drift up; the star's rings draw in and it pops. */
  function lanternOrStar() {
    const lantern = m.kind === 'lantern';
    const g = lantern ? 'r="92" cx="100" cy="104"' : 'r="98" cx="100" cy="100"';
    const burst = s.layer({ k: 3, st: lantern ? [[0, argb(P.core, 0.95)], [0.4, argb(P.n3, 0.45)], [1, argb(P.n1, 0)]] : [[0, argb(P.n3, 0.55)], [1, argb(P.n3, 0)]],
      cx: 0.5, cy: 0.5, rx: 0.5, ry: 0.5, x: (lantern ? 8 : 2) * U, y: (lantern ? 12 : 2) * U, w: (lantern ? 184 : 196) * U, h: (lantern ? 184 : 196) * U, p: stageL, op: 0.8 });
    void g;
    ent(burst, [{ opacity: 0, transform: 'scale(.2)' }, { opacity: 1, transform: 'scale(1.15)', offset: 0.4 }, { opacity: 0.8, transform: 'scale(1)' }], 1400, lantern ? 900 : 1100, 'ease-out');
    if (lantern) {
      const body = `<path d="M100 22V44" stroke="${P.n3}" stroke-width="2" stroke-linecap="round"/><path d="M86 44H114L110 54H90Z" fill="${P.deep2}"/>
        <defs><linearGradient id="L" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="${P.n1}"/><stop offset=".5" stop-color="${P.hi}"/><stop offset="1" stop-color="${P.n1}"/></linearGradient></defs>
        <path d="M80 54C72 80 72 128 80 154H120C128 128 128 80 120 54Z" fill="url(#L)"/>
        <path d="M91 54C86 84 86 124 91 154M109 54C114 84 114 124 109 154M100 54V154" fill="none" stroke="${P.deep}" stroke-opacity=".35" stroke-width="1.5"/>
        <path d="M90 154H110L106 162H94Z" fill="${P.deep2}"/><path d="M100 162V178" stroke="${P.n3}" stroke-width="2" stroke-linecap="round"/>`;
      const L = part(`lantern|${P.n1}|${P.hi}`, body, { box: [60, 16, 80, 168], ox: 0.5, oy: (104 - 16) / 168 });
      firstArt = L;
      ent(L, [{ opacity: 0, scale: '.15 .04' }, { opacity: 1, scale: '1.1 1.12', offset: 0.45 }, { scale: '.97 .96', offset: 0.7 }, { scale: '1', opacity: 1 }], 900, 0, 'cubic-bezier(.2, 1, .3, 1)');
      loops.push({ l: L, kfs: seg([{ rotate: '-2deg' }, { rotate: '2deg' }, { rotate: '-2deg' }], 'ease-in-out'), d: 6000, dl: 1000, it: 0 });
      const core = s.layer({ i: svgPic(`core|${P.core}`, 26 * U, 56 * U, '87 76 26 56', `<ellipse cx="100" cy="104" rx="13" ry="28" fill="${P.core}"/>`),
        x: (87 - 60) * U, y: (76 - 16) * U, w: 26 * U, h: 56 * U, p: L });
      ent(core, [{ opacity: 0.3, transform: 'scale(.6)' }, { opacity: 1, transform: 'scale(1.5)', offset: 0.6 }, { opacity: 1, transform: 'scale(1)' }], 1400, 700, 'ease-out');
    } else {
      const sq = (rot: number) => Array.from({ length: 4 }, (_, i) => { const a = ((i * 90 + rot) * Math.PI) / 180; return `${(100 + 74 * Math.cos(a)).toFixed(2)},${(100 + 74 * Math.sin(a)).toFixed(2)}`; }).join(' ');
      const st = `fill="none" stroke="${P.n3}" stroke-width="2.2" stroke-linejoin="round"`;
      const draw = (key: string, inner: string, dl: number, rot: number) => {
        const l = part(`star|${key}|${P.n3}`, `<g ${st}>${inner}</g>`, { box: [-4, -4, 208, 208] });
        ent(l, [{ opacity: 0, rotate: `${rot}deg`, scale: '.82' }, { opacity: 1, rotate: '0deg', scale: '1' }], 900, dl, 'ease-in-out');
      };
      draw('ring', '<circle cx="100" cy="100" r="86" stroke-opacity=".55"/>', 0, -40);
      draw('sq1', `<polygon points="${sq(45)}"/>`, 150, -45);
      draw('sq2', `<polygon points="${sq(0)}"/>`, 400, 45);
      for (let i = 0; i < 8; i++) {
        const a = (i * Math.PI) / 4 - Math.PI / 2;
        const l = part(`star|ray${i}|${P.n3}`, `<line x1="${(100 + 26 * Math.cos(a)).toFixed(1)}" y1="${(100 + 26 * Math.sin(a)).toFixed(1)}" x2="${(100 + 52 * Math.cos(a)).toFixed(1)}" y2="${(100 + 52 * Math.sin(a)).toFixed(1)}" ${st} stroke-linecap="round"/>`, { box: [44, 44, 112, 112] });
        ent(l, [{ opacity: 0, scale: '.4' }, { opacity: 1, scale: '1' }], 900, 900 + i * 50, 'ease-in-out');
      }
      const pts = Array.from({ length: 16 }, (_, i) => { const a = (i * Math.PI) / 8 - Math.PI / 2, r = i % 2 ? 38 : 50; return `${(100 + r * Math.cos(a)).toFixed(2)},${(100 + r * Math.sin(a)).toFixed(2)}`; }).join(' ');
      const fill = part(`star|fill|${P.core}|${P.n3}|${P.n1}|${P.hi}`, `<defs><radialGradient id="S" cx="50%" cy="45%" r="60%"><stop offset="0" stop-color="${P.core}"/><stop offset=".55" stop-color="${P.n3}"/><stop offset="1" stop-color="${P.n1}"/></radialGradient></defs>
        <polygon points="${pts}" fill="url(#S)" stroke="${P.hi}" stroke-width="1.5"/><circle cx="100" cy="100" r="16" fill="${P.core}"/>`, { box: [48, 48, 104, 104] });
      firstArt = fill;
      ent(fill, from({ opacity: 0, scale: '.3', rotate: '-22deg' }), 700, 1100, 'cubic-bezier(.2, 1.4, .4, 1)');
    }
    // Motes rising from the light (cel-mote: 2.2 s from their own delay).
    const n = lantern ? 14 : 12, spread = lantern ? 46 : 60, my = lantern ? 104 : 100;
    for (let i = 0; i < n; i++) {
      const x = 100 + (((i * 37) % (spread * 2)) - spread), r = 1.6 + (i % 3) * 0.8;
      const d = 0.9 + ((i * 0.13) % 0.9), rise = -70 - ((i * 23) % 60);
      const l = s.layer({ i: svgPic(`mote|${r}|${P.n3}`, 2 * r * U, 2 * r * U, `${-r} ${-r} ${2 * r} ${2 * r}`, `<circle r="${r}" fill="${P.n3}"/>`),
        x: (x - r) * U, y: (my - r) * U, w: 2 * r * U, h: 2 * r * U, p: stageL, op: 0 });
      ent(l, [{ opacity: 0, translate: '0px 0px' }, { opacity: 1, offset: 0.2 }, { opacity: 0, translate: `0px ${rise}px` }], 2200, d * 1000, 'ease-out');
    }
  }
  if (badge) switch (m.step) {
    case 0: {
      ent(part('glow', BM.glow(c)), from({ opacity: 0, scale: '.3' }), 700, 550, 'ease-out');
      const dust = part('dust', BM.dust(c), { op: 0, oy: 0.82 });
      ent(dust, [{ opacity: 0.9, scale: '.4' }, { opacity: 0, scale: '1.5' }], 800, 740, 'ease-out');
      break;
    }
    case 1: {
      ent(part('sqa', BM.sq(0, c), { box: [-20, -20, 240, 240] }), from({ opacity: 0, rotate: '-135deg', scale: '.2' }), 800, 50, 'cubic-bezier(.2, 1.25, .4, 1)');
      ent(part('sqb', BM.sq(45, c), { box: [-20, -20, 240, 240] }), from({ opacity: 0, rotate: '135deg', scale: '.2' }), 800, 150, 'cubic-bezier(.2, 1.25, .4, 1)');
      const stud = `<circle cx="6" cy="7" r="6" fill="${c[3]}"/><circle cx="6" cy="6" r="6" fill="${c[1]}"/><circle cx="4.6" cy="4.6" r="2.6" fill="${c[0]}"/>`;
      for (let i = 0; i < 8; i++) {
        const a = (i / 8) * Math.PI * 2 - Math.PI / 2, x = 100 + 79.2 * Math.cos(a), yy = 100 + 79.2 * Math.sin(a);
        const l = s.layer({ i: svgPic(`${m.step}|stud`, 12 * U, 13 * U, '0 0 12 13', stud), x: (x - 6) * U, y: (yy - 6) * U, w: 12 * U, h: 13 * U, p: stageL });
        ent(l, from({ opacity: 0, scale: '0' }), 450, 850 + i * 50, 'cubic-bezier(.2, 1.6, .4, 1)');
      }
      ring('ripple', 0, 780, 800);
      break;
    }
    case 2: {
      const h = holder();
      turn(part('sun', BM.sun(c), { box: [-10, -10, 220, 220], p: h }), 40);
      ent(h, from({ opacity: 0, scale: '.1', rotate: '-120deg' }), 1100, 100, 'cubic-bezier(.2, .9, .3, 1)');
      ent(part('laul', BM.laurel(1), { box: [-20, -20, 240, 240], oy: (180 + 20) / 240 }), from({ opacity: 0, rotate: '-70deg', scale: '.6' }), 750, 700, B1);
      ent(part('laur', BM.laurel(-1), { box: [-20, -20, 240, 240], oy: (180 + 20) / 240 }), from({ opacity: 0, rotate: '70deg', scale: '.6' }), 750, 780, B1);
      break;
    }
    case 3: {
      const h = holder();
      turn(part('pa', BM.pa(c), { box: [-10, -10, 220, 220], p: h }), 70);
      ent(h, from({ opacity: 0, scale: '0', rotate: '-90deg' }), 900, 50, 'cubic-bezier(.2, 1.15, .4, 1)');
      ent(part('pb', BM.pb(c), { box: [10, 10, 180, 180] }), from({ opacity: 0, scale: '0', rotate: '90deg' }), 800, 350, 'cubic-bezier(.2, 1.15, .4, 1)');
      const pil = part('pillar', BM.pillar(), { box: [60, -130, 80, 250], oy: 130 / 250, op: 0 });
      ent(pil, [{ opacity: 1, scale: '1 0' }, { opacity: 1, scale: '1 1', offset: 0.35 }, { opacity: 0, scale: '1 1' }], 1100, 600, 'ease-out');
      ring('ringa', 0, 1150, 1000); ring('ringb', 0, 1400, 1000);
      break;
    }
    default: {
      const h = holder();
      turn(part('beams', BM.beams(c), { box: [-55, -55, 310, 310], p: h }), 40);
      ent(h, from({ opacity: 0, scale: '.3', rotate: '-240deg' }), 1600, 0, 'cubic-bezier(.15, .8, .25, 1)');
      const h2 = holder();
      turn(part('gems', BM.gems(c), { p: h2 }), 34, true);
      ent(h2, from({ opacity: 0, scale: '.3', rotate: '-60deg' }), 800, 1000, B1);
    }
  }
  else if (m.kind === 'flame') flameStage();
  else lanternOrStar();
  // The badge (with its drop shadow and, from Platinum, its glow), its shine kept to its own shape.
  let badgeL = -1, shine = -1, shineDx = 0, shineDy = 0;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (badge) {
  const bpx = art ? art.px : BADGE_PX[m.step] - (khatm ? 10 : 0), bx = (S - bpx) / 2;
  badgeL = s.layer({ i: pic(`bm|badge|${tag}|${bpx}`, () => badgePicOf(m.step, m.tier, bpx)), x: bx - bpx * 0.2, y: bx - bpx * 0.2, w: bpx * 1.4, h: bpx * 1.4, p: stageL });
  const badgeMv: [KF[], number, number, string, boolean][] = [
    [[{ opacity: 0, translate: '0px -190px', ry: 0, scale: '.7' }, { opacity: 1, offset: 0.12 }, { translate: '0px 0px', ry: 1080, scale: '1.16 .84', offset: 0.72 },
      { scale: '.95 1.05', offset: 0.86 }, { translate: '0px 0px', ry: 1080, scale: '1', opacity: 1 }], 1050, 0, 'cubic-bezier(.35, 0, .45, 1)', true],
    [[{ opacity: 0, scale: '0', rotate: '-40deg' }, { opacity: 1, scale: '1.18', rotate: '6deg', offset: 0.6 }, { scale: '1', rotate: '0deg', opacity: 1 }], 650, 720, 'cubic-bezier(.2, 1.4, .4, 1)', false],
    [[{ opacity: 0, translate: '0px 100px', scale: '.4' }, { opacity: 1, translate: '0px -12px', scale: '1.1', offset: 0.6 }, { translate: '0px 0px', scale: '1', opacity: 1 }], 900, 250, 'cubic-bezier(.25, 1, .4, 1)', false],
    [[{ opacity: 0, translate: '0px -170px', rotate: '-180deg' }, { opacity: 1, offset: 0.25 }, { translate: '0px 6px', rotate: '6deg', scale: '1.08 .92', offset: 0.7 },
      { scale: '.97 1.03', offset: 0.85 }, { translate: '0px 0px', rotate: '0deg', scale: '1', opacity: 1 }], 600, 750, 'cubic-bezier(.4, 0, .4, 1)', false],
    [[{ opacity: 0, scale: '.2', ry: -360 }, { opacity: 1, scale: '1.15', offset: 0.6 }, { scale: '1', ry: 0, opacity: 1 }], 750, 800, B1, true],
  ];
  const [bk, bd, bdl, be, bflip] = badgeMv[m.step];
  ent(badgeL, bk, bd, bdl, be, bflip);
  if (!reduced) {
    const mask = s.layer({ i: pic(`bm|shape|${art ? `${art.key}|${m.step}` : m.tier}|${bpx}|${SC}`, () => (art ? art.draw(m.step, bpx, SC) : urlCanvas(badgeShape(m.tier), bpx, bpx, SC))), x: bpx * 0.2, y: bpx * 0.2, w: bpx, h: bpx, p: badgeL, op: 0 });
    const bw = bpx * 0.4, bh = bpx * 1.2;
    shine = s.layer({ k: 4, an: 90, st: [[0, '#00ffffff'], [0.5, '#8cffffff'], [1, '#00ffffff']], x: bpx * 0.2 - bpx * 0.6, y: bpx * 0.2 - bpx * 0.1, w: bw, h: bh, ox: 1.5, oy: 1 / 12, p: badgeL, mk: mask });
    shineDx = bw * 4.464; shineDy = bh * 0.5417;
  }
  // Diamond: the light gathering into the badge, and glints over it.
  if (m.step === 4) {
    const core = s.layer({ k: 3, st: [[0, '#ffffffff'], [0.7, '#ffffffff'], [1, '#00ffffff']], cx: 0.5, cy: 0.5, rx: 0.5, ry: 0.5, x: S * 0.34, y: S * 0.34, w: S * 0.32, h: S * 0.32, p: stageL, op: 0 });
    ent(core, [{ opacity: 0, scale: '.05' }, { opacity: 1, scale: '.35', offset: 0.45 }, { opacity: 1, scale: '1.5', offset: 0.7 }, { opacity: 0, scale: '2.2' }], 1300, 100, 'ease-out');
    for (const [gx, gy, gd] of BM_GLINTS) {
      const g = s.layer({ i: svgPic('glint', S * 0.07, S * 0.07, '0 0 100 100', '<path d="M50 0L58 42L100 50L58 58L50 100L42 58L0 50L42 42Z" fill="#fff"/>'),
        x: (gx / 100 - 0.035) * S, y: (gy / 100 - 0.035) * S, w: S * 0.07, h: S * 0.07, p: stageL, op: 1 });
      loops.push({ l: g, kfs: seg([{ scale: '0', rotate: '0deg' }, { scale: '1', rotate: '45deg', offset: 0.3 }, { scale: '0', rotate: '0deg', offset: 0.6 }, { scale: '0', rotate: '0deg' }], 'ease-in-out'),
        d: 2600, dl: 1300 + gd * 1000, it: 0 });
    }
  }
  }

  // ---- a tier-up: the badge it had before, its cracks and its shards
  const oldStep = badge && m.oldTier ? m.step - 1 : -1;
  let oldL = -1;
  const cracks: number[] = [], shards: { l: number; dx: number; dy: number; rot: number }[] = [];
  if (m.oldTier && oldStep >= 0) {
    const ob = art ? art.px : BADGE_PX[oldStep], ox0 = (S - ob) / 2, oc = TIER_C[oldStep];
    oldL = s.layer({ k: 1, c: '#00000000', x: ox0, y: ox0, w: ob, h: ob, p: stageL, op: 0 });
    s.layer({ i: pic(`bm|badge|${art ? `${art.key}|${oldStep}` : `${m.oldTier}|${m.icon}`}|${SC}|${ob}`, () => badgePicOf(oldStep, m.oldTier!, ob)), x: -ob * 0.2, y: -ob * 0.2, w: ob * 1.4, h: ob * 1.4, p: oldL });
    for (const d of CRACK_PATHS) cracks.push(s.layer({ i: svgPic(`crack|${d.length}`, ob, ob, '0 0 200 200', `<path d="${d}" fill="none" stroke="#fff" stroke-width="4.5" stroke-linecap="round" stroke-linejoin="round"/>`),
      x: 0, y: 0, w: ob, h: ob, p: oldL, op: 0 }));
    for (const p of shardPlan(oldStep)) {
      const w = (p.w / 100) * ob;
      const pts = p.pts.map(([x, yy]) => `${x},${yy}`).join(' ');
      const a = (p.ang * Math.PI) / 180;
      const inner = `<defs><linearGradient id="g" x1="${50 - 50 * Math.sin(a)}%" y1="${50 + 50 * Math.cos(a)}%" x2="${50 + 50 * Math.sin(a)}%" y2="${50 - 50 * Math.cos(a)}%"><stop offset="0" stop-color="${oc[0]}"/><stop offset=".45" stop-color="${oc[1]}"/><stop offset="1" stop-color="${oc[2]}"/></linearGradient></defs><polygon points="${pts}" fill="url(#g)"/>`;
      const l = s.layer({ i: svgPic(`shard|${oldStep}|${p.ang}|${pts}`, w, w, '0 0 100 100', inner), x: ox0 + (p.x / 100) * ob - w / 2, y: ox0 + (p.y / 100) * ob - w / 2, w, h: w, p: stageL, op: 0 });
      shards.push({ l, dx: p.dx, dy: p.dy, rot: p.rot });
    }
  }

  // ---- the words, the Light, the button
  const word = (t: Txt, yy: number) => s.layer({ i: pic(t.key, () => t.draw(SC)), x: (W - t.w) / 2, y: yy, w: t.w, h: t.h, p: rootL, op: 0 });
  const kickL = word(kick, y); y += kick.h + 4;
  const ttlL = word(ttl, y); y += ttl.h + 2;
  const subL = word(sub, y); y += sub.h;
  const statLs: [number, number][] = [];
  let pillL = -1, numL = -1, pillBox: { x: number; y: number; w: number; h: number } | null = null;
  if (hasLight) {
    y += 10;
    const star = text('✦', `700 15px ${FONT}`, P.core, 40, 0, false), lw = text(m.lightWord, `700 15px ${FONT}`, P.core, 200, 0, rtl);
    const g = glyphs(`700 15px ${FONT}`, P.core, pillH, SC), nw = g.gw * String(`+${m.light}`).length;
    const inner = star.w + 6 + nw + 6 + lw.w, pw = inner + 28;
    const px = (W - pw) / 2;
    pillBox = { x: px, y, w: pw, h: pillH };
    pillL = s.layer({ i: pic(`bm|pill|${Math.round(pw)}|${P.n2}|${SC}`, () => drawCanvas(pw + 24, pillH + 24, SC, (gx) => {
      gx.shadowColor = rgba(P.n2, 0.35); gx.shadowBlur = 18 * SC;
      round(gx, 12, 12, pw, pillH, pillH / 2); gx.fillStyle = rgba(P.n2, 0.22); gx.fill();
      gx.shadowBlur = 0; gx.lineWidth = 1; gx.strokeStyle = rgba(P.n2, 0.45); gx.stroke();
    })), x: px - 12, y: y - 12, w: pw + 24, h: pillH + 24, p: rootL, op: 0 });
    // Left to right in the reading order: ✦ +25 Light (Arabic: from the right).
    const seq: [number, number][] = [[star.w, 0], [nw, 1], [lw.w, 2]];
    let at = 14 + 12;
    const place = (w: number) => { const x = rtl ? pw + 24 - at - w : at; at += w + 6; return x; };
    for (const [w, k] of seq) {
      const x = place(w);
      if (k === 1) numL = s.layer({ k: 2, i: g.i, gw: g.gw, al: 1, pre: 1, v: 0, x, y: 12, w, h: pillH, p: pillL });
      else { const t = k === 0 ? star : lw; s.layer({ i: pic(t.key, () => t.draw(SC)), x, y: 12 + (pillH - t.h) / 2, w: t.w, h: t.h, p: pillL }); }
    }
    pics.push(g.i);
    y += pillH;
  }
  if (statRows.length) {
    y += 12;
    statRows.forEach((row, ri) => {
      const rw = row.reduce((a, x) => a + statW(x), 0) + (row.length - 1) * 8;
      let at = (W - rw) / 2;
      const ordered = rtl ? [...row].reverse() : row;
      for (const x of ordered) {
        const w = statW(x), n = stats.indexOf(x);
        const fl = x.icon === 'flawless', col = fl ? '#3a2a00' : x.icon === 'lamp' ? '#ffd98a' : P.core;
        const chip = s.layer({ i: pic(`bm|stat|${Math.round(w)}|${x.icon ?? ''}|${SC}`, () => drawCanvas(w + 20, statH + 20, SC, (g) => {
          round(g, 10, 10, w, statH, statH / 2);
          if (fl) { const gr = g.createLinearGradient(0, 10, 0, 10 + statH); gr.addColorStop(0, '#ffe28a'); gr.addColorStop(1, '#ffc83d'); g.shadowColor = '#ffc83d66'; g.shadowBlur = 18 * SC; g.fillStyle = gr; }
          else g.fillStyle = 'rgba(255,255,255,.08)';
          g.fill(); g.shadowBlur = 0; g.lineWidth = 1; g.strokeStyle = fl ? '#ffd65c' : 'rgba(255,255,255,.12)'; g.stroke();
        })), x: at - 10, y: y - 10, w: w + 20, h: statH + 20, p: rootL, op: 0 });
        let ix = 10 + 12;
        if (x.icon) {
          const ico = STAT_ICONS[x.icon].replace(/currentColor/g, col);
          s.layer({ i: svgPic(`stat|${x.icon}|${col}`, 16, 16, '0 0 24 24', ico), x: rtl ? 10 + w - 12 - 16 : ix, y: 10 + (statH - 16) / 2, w: 16, h: 16, p: chip });
          if (!rtl) ix += 22;
        }
        s.layer({ i: pic(x.t.key, () => x.t.draw(SC)), x: rtl ? 10 + 12 : ix, y: 10 + (statH - x.t.h) / 2, w: x.t.w, h: x.t.h, p: chip });
        statLs.push([chip, n]);
        at += w + 8;
      }
      y += statH + (ri < statRows.length - 1 ? 8 : 0);
    });
  }
  y += 10 + 14;
  const okX = (W - okW) / 2, okY = y;
  const okL = s.layer({ i: pic(`bm|ok|${Math.round(okW)}|${P.deep}|${SC}`, () => drawCanvas(okW + 40, okH + 40, SC, (gx) => {
    gx.shadowColor = rgba(P.n3, 0.6); gx.shadowBlur = 22 * SC; gx.shadowOffsetY = 8 * SC;
    round(gx, 20, 20, okW, okH, okH / 2);
    const gr = gx.createLinearGradient(20, 0, 20 + okW, okH);
    gr.addColorStop(0, P.deep); gr.addColorStop(1, P.deep2); gx.fillStyle = gr; gx.fill();
  })), x: okX - 20, y: okY - 20, w: okW + 40, h: okH + 40, p: rootL, op: 0 });
  s.layer({ i: pic(okT.key, () => okT.draw(SC)), x: 20 + (okW - okT.w) / 2, y: 20 + (okH - okT.h) / 2, w: okT.w, h: okT.h, p: okL });
  y += okH;
  let comboL = -1;
  if (combo) comboL = word(combo, y + 10);

  // ---- the seed of light
  const SEED = 160;
  const seed = s.layer({ k: 1, c: '#00000000', x: cx - SEED / 2, y: cy - SEED / 2, w: SEED, h: SEED, op: 0 });
  s.layer({ k: 3, st: [[0, argb(P.n3, 0.55)], [0.35, argb(P.n3, 0.3)], [1, argb(P.n3, 0)]], cx: 0.5, cy: 0.5, rx: 0.5, ry: 0.5, x: 0, y: 0, w: SEED, h: SEED, p: seed });
  s.layer({ k: 3, st: [[0, '#ffffffff'], [0.18, '#ffffffff'], [0.4, argb(P.hi)], [0.7, argb(P.n2)], [1, argb(P.n2, 0)]], cx: 0.5, cy: 0.485, rx: 0.15, ry: 0.15, x: 0, y: 0, w: SEED, h: SEED, p: seed });

  // ---- the timing (celebrate.ts): the seed flies, gathers and bursts; then the stage
  const has = !!(m.from && m.from.w);
  const K = m.roll ? 0.6 : 1;
  const FLY = (has ? 380 : 360) * (m.roll ? 0.65 : 1), GATHER = 180, T = FLY + 280, BURST = FLY + GATHER;
  const up = oldL >= 0 ? 920 : 0;
  const beat = (badge ? [900, 1000, 1150, 1450, 1250][m.step] + (khatm ? 500 : 0) : 900) * K + up;
  const big = m.kind !== 'medal' && m.kind !== 'lantern';

  const skipR = s.region(null, ['skip'], 'skip', false);
  const closeR = s.region(null, [], 'ok', false, true);
  s.region([okX - 8, okY - 8, okW + 16, okH + 16], [], 'ok', true, true);

  s.cue('in', () => {
    s.anim(rootL, [{ opacity: 0 }, { opacity: 1 }], { d: 300, easing: 'ease-out' });
    const dx = has ? m.from!.x + m.from!.w / 2 - cx : 0, dy = has ? m.from!.y + m.from!.h / 2 - cy : 40;
    const k0 = has ? Math.max(0.2, Math.min(3, m.from!.w / 48)) : 0.2, k1 = has ? Math.max(0.2, Math.min(3, m.from!.h / 48)) : 0.2;
    s.anim(seed, [
      { transform: `translate(${dx}px, ${dy}px) scale(${k0}, ${k1})`, opacity: 0.9, offset: 0 },
      { transform: `translate(${dx * 0.45}px, ${dy * 0.45 - (has ? 70 : 0)}px) scale(.8)`, opacity: 1, offset: (FLY * 0.55) / T },
      { transform: 'translate(0px, 0px) scale(1)', offset: FLY / T },
      { transform: 'translate(0px, 0px) scale(.62)', offset: BURST / T },
      { transform: 'translate(0px, 0px) scale(2.6)', opacity: 0, offset: 1 },
    ], { d: T, easing: 'cubic-bezier(.3, 0, .2, 1)', fill: 'both' });
    s.hap(0, [8]);
    s.at(BURST, () => {
      s.ev(0, 'burst');
      s.tap(0, skipR, true);
      // The glow and the rays come up behind the stage, the rays turning slowly.
      s.anim(glowL, [{ opacity: 0, transform: 'scale(.4)' }, { opacity: 1, transform: 'scale(1)' }], { d: 700, dl: up, easing: 'ease-out', fill: 'both' });
      s.anim(raysL, [{ opacity: 0 }, { opacity: m.step >= 2 ? 0.9 : 0.6 }], { d: 900, dl: up + 200, easing: 'ease-out', fill: 'both' });
      s.anim(raysL, [{ transform: 'rotate(0deg)' }, { transform: 'rotate(360deg)' }], { d: 60000, it: 0 });
      if (washL >= 0) s.anim(washL, seg([{ opacity: 0 }, { opacity: m.step === 3 ? 0.85 : 0.9, offset: 0.12 }, { opacity: 0 }], 'ease-out'), { d: 1400, dl: up });
      // The tier-up: the old badge comes out of the burst, shudders while the cracks run through it, and breaks.
      if (oldL >= 0) {
        s.set(stageL, { op: 1 });
        s.anim(oldL, [{ opacity: 0, transform: 'scale(.3)' }, { opacity: 1, transform: 'scale(1.1)', offset: 0.6 }, { opacity: 1, transform: 'scale(1)' }], { d: 380, easing: 'cubic-bezier(.2,1,.4,1)', fill: 'both' });
        [430, 560, 680, 780].forEach((ms, i) => s.at(ms, () => {
          s.anim(cracks[i], [{ opacity: 0 }, { opacity: 0.95 }], { d: 90 });
          s.anim(oldL, [{ transform: 'rotate(0deg)' }, { transform: `rotate(${i % 2 ? 7 : -7}deg) scale(${1 - i * 0.015})` }, { transform: 'rotate(0deg)' }], { d: 110, easing: 'ease-out' });
          s.ev(0, `crack:${i}`);
          s.hap(0, [6 + i * 3]);
        }));
        s.at(880, () => {
          s.anim(oldL, [{ opacity: 1, transform: 'scale(1)' }, { opacity: 0, transform: 'scale(1.18)' }], { d: 160, easing: 'ease-in' });
          for (const x of shards) s.anim(x.l, [
            { opacity: 1, transform: 'translate(0px,0px) rotate(0deg) scale(1)' },
            { opacity: 1, transform: `translate(${x.dx * 0.7}px,${x.dy * 0.7 - 30}px) rotate(${x.rot * 0.7}deg) scale(.9)`, offset: 0.55 },
            { opacity: 0, transform: `translate(${x.dx}px,${x.dy + 40}px) rotate(${x.rot}deg) scale(.5)` },
          ], { d: 720, easing: 'cubic-bezier(.15,.7,.3,1)', fill: 'both' });
          s.ev(0, 'break');
          s.hap(0, [18, 30, 10]);
        });
      }
      // The new tier's own entrance (all its parts wait hidden until then).
      if (oldL < 0) s.set(stageL, { op: 1 });
      for (const v of enter) {
        const kfs = v.flip ? resampleFlip(v.kfs as (KF & { ry?: number })[]) : v.kfs;
        s.anim(v.l, kfs.map(({ ry: _r, ...k }) => k), { d: v.d, dl: up + v.dl, fill: 'both' });
      }
      for (const v of loops) s.anim(v.l, v.kfs, { d: v.d, dl: up + v.dl, it: 0, fill: 'both' });
      if (flameNum >= 0) s.count(flameNum, 0, m.days ?? 0, 1000, up + 350);
      if (shine >= 0) s.anim(shine, [{ transform: 'translate(0px, 0px) rotate(20deg)', offset: 0 }, { transform: 'translate(0px, 0px) rotate(20deg)', offset: 0.62, easing: 'ease-in-out' },
        { transform: `translate(${shineDx}px, ${shineDy}px) rotate(20deg)`, offset: 1 }], { d: 5000, dl: up + 600, it: 0, fill: 'both' });
      // The words (cel.css: kicker .5 s, title .6 s, sub .8 s, Light 1 s, button 1.05 s after the burst).
      const w = (l: number, kfs: KF[], d: number, dl: number, e: string) => s.anim(l, seg(kfs, e), { d, dl: up + dl, fill: 'both' });
      w(kickL, [{ opacity: 0, transform: 'scale(1.35, 1)' }, { opacity: 1, transform: 'scale(1, 1)' }], 700, 500, 'cubic-bezier(.2, .8, .3, 1)');
      w(ttlL, [{ opacity: 0, transform: 'translate(0px, 14px) scale(.9)' }, { opacity: 1, transform: 'translate(0px, 0px) scale(1)' }], 700, 600, B1);
      w(subL, [{ opacity: 0, transform: 'translate(0px, 10px)' }, { opacity: 1, transform: 'translate(0px, 0px)' }], 600, 800, 'ease-out');
      if (pillL >= 0) w(pillL, [{ opacity: 0, transform: 'translate(0px, 10px)' }, { opacity: 1, transform: 'translate(0px, 0px)' }], 600, 1000, 'ease-out');
      for (const [l, n] of statLs) w(l, [{ opacity: 0, transform: 'translate(0px, 10px)' }, { opacity: 1, transform: 'translate(0px, 0px)' }], 500, 1050 + n * 180, B1);
      w(okL, [{ opacity: 0, transform: 'translate(0px, 10px)' }, { opacity: 1, transform: 'translate(0px, 0px)' }], 600, 1050, 'cubic-bezier(.2, 1.4, .4, 1)');
      if (comboL >= 0) w(comboL, [{ opacity: 0, transform: 'scale(.6)' }, { opacity: 1, transform: 'scale(1.1)', offset: 0.6 }, { opacity: 1, transform: 'scale(1)' }], 500, beat - up + 120, B1);
      if (numL >= 0) { s.count(numL, 0, m.light, 900, beat + 150); s.ev(beat + 150, 'n'); }
      s.ev(beat, 'beat');
      s.ev(beat + 300, 'motes');
      s.tap(2000 - BURST + up, skipR, false);
      s.tap(2000 - BURST + up, closeR, true);
    });
  });
  // A tap during the opening shows the end at once; the next closes.
  s.cue('skip', () => {
    s.tap(0, skipR, false);
    s.tap(0, closeR, true);
    if (numL >= 0) s.count(numL, m.light, m.light, 1);
    s.set(stageL, { op: 1 });
    if (oldL >= 0) { s.set(oldL, { op: 0 }); for (const k of cracks) s.set(k, { op: 0 }); for (const x of shards) s.set(x.l, { op: 0 }); }
  }, { fin: true });
  s.data.start = 'in';
  s.own.push(...pics);

  // ---- played; the page answers the beats with sounds, sparks and the character
  const lite = momentLight();
  const sid = stage.stageOn() ? stage.stageId() : 0;
  const spark = (x: number, yy: number, n: number, power: number) => { if (sid) stage.call('sparksDo', { id: sid, a: 'burst', x, y: yy, n, power }); };
  if (sid) stage.call('sparks', { id: sid, rect: { x: 0, y: 0, w: W, h: H }, dpr: stage.dpr(), lite,
    colors: (badge ? [...c.slice(0, 3), ...(m.step === 2 ? ['#4fd19b'] : [])] : [P.n1, P.n3, P.hi, P.core]).map((x) => stage.argb(x)) });
  const sa = m.cheers ? stageActor('cel-actor big', undefined, S * 0.4) : null;
  // cel.css `.cel-actor.big`: 40 % of the stage wide, 30 % past its end edge, 10 % below it (figure 200 × 262).
  // Kept on screen on a narrow phone (8 px from the edge).
  const aw = S * 0.4, ah = aw * 1.31, ax = rtl ? Math.max(8, sx - S * 0.3) : Math.min(W - 8 - aw, sx + S * 1.3 - aw);
  if (sa) sa.place({ x: ax + scrollX, y: sy + S * 1.1 - ah + scrollY, w: aw, h: ah });
  const timers: number[] = [];
  const later = (ms: number, f: () => void) => timers.push(window.setTimeout(f, ms));
  const tierBeats: [number, () => void][][] = [
    [[760, () => sfx.land()]],
    [[780, () => sfx.tap(0.6, 1)], [1150, () => sfx.pop(2)]],
    [[300, () => sfx.whoosh()], [900, () => sfx.shimmer()]],
    [[1150, () => sfx.open(0, 3)]],
    [[0, () => sfx.rare(900)], [1000, () => sfx.open(2, 4)]],
  ];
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
    m.onClose(pillBox);
    void (played?.end(260) ?? Promise.resolve()).then(() => done());
  };
  const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') close(); };
  const on = (e: MomentEvent) => {
    const [n, arg] = e.n.split(':');
    const i = Number(arg);
    if (n === 'burst') {
      spark(cx, cy, big ? 90 : 60, big ? 1.15 : 0.9);
      sa?.show(0, 0, 0);
      if (up) later(up, () => warmSounds());
      if (!badge) navigator.vibrate?.(m.kind === 'lantern' ? [18] : [22]);
      if (badge && m.step >= 3) {
        later(up + 280, () => spark(cx, cy, 70 + (m.step - 3) * 50, 1.25 + (m.step - 3) * 0.2));
        if (m.step === 4) later(up + 620, () => spark(cx, cy, 60, 1.4));
      }
      if (sa) later(260 + up, () => sa.cheer(khatm ? 3400 : 2400));
      if (badge) for (const [ms, f] of tierBeats[m.step]) later(up + ms * K, f);
    } else if (n === 'crack' && oldStep >= 0) sfx.tap(0.35 + i * 0.15, Math.min(4, oldStep + 1));
    else if (n === 'break') { spark(cx, cy, 70, 1.05); sfx.pop(2); }
    else if (n === 'beat') {
      spark(cx, cy, big ? 46 : 30, 0.7);
      sfx.shimmer();
      if (khatm) sa?.cheer(2600);
    } else if (n === 'motes') { if (sid) stage.call('sparksDo', { id: sid, a: 'motes', on: true }); }
    else if (n === 'n') { for (let k = 0; k < 8; k++) later(70 + k * 105, () => sfx.tick()); }
    else if (n === 'ok') close();
  };
  await ready([s.data.layers[badgeL >= 0 ? badgeL : firstArt].i ?? 0], 1500);
  try { played = await play(s, on); } catch { if (sid) stage.call('sparksDo', { id: sid, a: 'off', ms: 0 }); sa?.hide(0, 0); return false; }
  window.addEventListener('hashchange', close);
  document.addEventListener('keydown', onKey);
  holdPage(true);
  await finished;
  return true;
}

/** Own art (drawn `px` square) with the badge's drop shadow and, from Platinum, its glow. */
function shadowed(im: HTMLCanvasElement, px: number, step: number, sc: number): HTMLCanvasElement {
  const w = px * 1.4, o = px * 0.2;
  return drawCanvas(w, w, sc, (g) => {
    if (step >= 3) { g.shadowColor = step === 4 ? 'rgba(150, 225, 255, .55)' : 'rgba(200, 195, 255, .45)'; g.shadowBlur = (step === 4 ? 8 : 5) * sc; g.drawImage(im, o, o, px, px); }
    g.shadowColor = step === 4 ? 'rgba(0, 40, 90, .3)' : step === 3 ? 'rgba(20, 20, 60, .3)' : 'rgba(0, 0, 0, .28)';
    g.shadowBlur = 6 * sc; g.shadowOffsetY = 3 * sc;
    g.drawImage(im, o, o, px, px);
  });
}

/** The medallion with its drop shadow (and Platinum's / Diamond's glow), as the badge art draws it. */
async function badgeCanvas(tier: BadgeTier, icon: BadgeIcon, px: number, step: number, sc: number): Promise<HTMLCanvasElement> {
  const im = await load(badgePic(tier, icon, true));
  const w = px * 1.4;
  return drawCanvas(w, w, sc, (g) => {
    if (step >= 3) { g.shadowColor = step === 4 ? 'rgba(150, 225, 255, .55)' : 'rgba(200, 195, 255, .45)'; g.shadowBlur = (step === 4 ? 8 : 5) * sc; g.drawImage(im, 0, 0, w, w); }
    g.shadowColor = step === 4 ? 'rgba(0, 40, 90, .3)' : step === 3 ? 'rgba(20, 20, 60, .3)' : 'rgba(0, 0, 0, .28)';
    g.shadowBlur = 6 * sc; g.shadowOffsetY = 3 * sc;
    g.drawImage(im, 0, 0, w, w);
  });
}
