// The 100-day streak gift (owner 2026-12-22, "the 100-day gift as a full-screen moment"): on Devoted's violet night, a
// glint high above catches the user's character's eye; a present wrapped in Devoted's violet velvet and gold falls under
// the one gravity (stageMoves.ts G, the same pull as every leap), lands beside it with a squash and two low bounces and
// settles; the character starts back, laughs, leans in, turns a little toward it, steps up and tugs the ribbon; the lid
// flies off in one arc, spinning once, and lands on the ground; light pours out of the box and Devoted's crest rises out
// of it on the light, glides up over the character and settles, the light passing over it now and then; the character
// jumps for joy and makes its own move; then the words and one button. Haptics only (no sounds); a tap shows the end at
// once; with Reduce Motion it all simply fades in. The present is drawn by the scene and the character by the Stage in
// front of it, so they stand side by side (the character never holds what the scene draws). Built from its data
// (docs/native.md): the present from giftArt.ts, the crest from devotedCrest.ts, the moves from stageMoves.ts `gift`.
import { reduced, momentLight, holdPage } from '../../ui/juice';
import { dir } from '../../i18n';
import { fe } from '../../i18n/front';
import { devotedCrest } from '../../ui/devotedCrest';
import { bow, front, lid, mouth, pal } from '../../ui/giftArt';
import { G, GIFT_HIT, giftBeats, giftHeight } from '../../ui/stageMoves';
import { Scene, drawCanvas, momentsNative, play, ready, want, type MomentEvent, type Played } from '../moment';
import * as stage from '../stage';
import { stageActor } from '../stageActor';
import { FONT, round, sampled, svgCanvas, text } from './draw';

const V = '#7c4dff', VD = '#5b34d6', GOLD = '#FFC800';
const STAR4 = '<path d="M50 0L60 40L100 50L60 60L50 100L40 60L0 50L40 40Z" fill="#fff1b8"/>';
/** Devoted's violet, the hue its velvet is dyed in. */
const HUE = 258;
/** The scene's own clock runs this far ahead of the character's move (s): the night settles first. */
const OFF = 0.25;
const clamp = (x: number, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const smooth = (x: number) => { const q = clamp(x); return q * q * (3 - 2 * q); };
const wobble = (s: number, f = 3, k = 7) => (s < 0 ? 0 : Math.exp(-k * s) * Math.cos(Math.PI * 2 * f * s));

export interface StreakGift { days: number; figure?: string | null }

/** Plays it; resolves when its button (or back) closes it. False when the phone could not play it. */
export async function playStreakGift(m: StreakGift): Promise<boolean> {
  if (!momentsNative() || !stage.stageOn()) return false;
  try { return await run(m); } catch (e) { console.warn('[gift100]', e); return false; }
}

async function run(m: StreakGift): Promise<boolean> {
  const SC = Math.min(3, window.devicePixelRatio || 1);
  const W = innerWidth, H = innerHeight, vmin = Math.min(W, H) / 100, rtl = dir() === 'rtl', side = rtl ? -1 : 1;
  const still = reduced(), lite = momentLight();
  const pics: number[] = [];
  const pic = (key: string, make: () => HTMLCanvasElement | Promise<HTMLCanvasElement | null> | null, pri = 2) => { const i = want(key, make, { pri }); pics.push(i); return i; };

  // ---- where everything goes: the character and the present side by side on one ground, the crest high above them
  const aw = Math.round(Math.min(W * 0.36, 168, H * 0.21)), u = aw / 200;
  const ground = Math.round(H * 0.6);
  /** The present's art box (giftArt's 200 units: its body 132 wide, its foot at 180). */
  const S = Math.round(aw * 0.86);
  /** Box units from the character's middle to the present's: half the character, half the present, a step between. */
  const D = Math.round(56 + (0.33 * S) / u + 34);
  const gx = W / 2, xc = gx - (side * D * u) / 2, xp = gx + (side * D * u) / 2;
  const rect = { x: Math.round(xc - aw / 2), y: Math.round(ground - 250 * u), w: aw, h: Math.round(262 * u) };
  const px = Math.round(xp - S / 2), py = Math.round(ground - 0.9 * S);
  const Gp = G * u;
  // It falls from just above the top of the screen, so its fall is the move's own (box units).
  const h0 = Math.min(1250, (py + S + 12) / u), B = giftBeats(h0);
  const headTop = ground - 232 * u;
  const C = Math.round(Math.max(86, Math.min(40 * vmin, 176, headTop - 70)));
  const cyC = Math.round(Math.min(Math.max(0.19 * H, C / 2 + 52), headTop - 18 - C / 2));
  // The words under the ground, the button at the foot.
  const inner = Math.min(W - 48, 420);
  const kick = text(fe('fw.streak', { n: m.days }).toLocaleUpperCase(), `900 13px ${FONT}`, GOLD, inner, 0.12, rtl);
  const title = text(fe('sg.sub'), `900 26px ${FONT}`, '#ffffff', inner, 0, rtl, 1.2);
  const goT = text(fe('nx.continue'), `900 18px ${FONT}`, '#ffffff', inner - 32, 0, rtl);
  const BW = Math.min(inner, 360), BH = Math.max(56, goT.h + 30), EDGE = 5;
  const bx = (W - BW) / 2, by = H - 28 - BH - EDGE;
  const ky = Math.min(ground + 34, by - 20 - title.h - 6 - kick.h), ty = ky + kick.h + 6;

  // ---- pictures (what shows first is made first)
  const P = pal(3, HUE);
  const vb = '0 0 200 200';
  const frontP = pic(`g100|front|${S}|${SC}`, () => svgCanvas(S, S, vb, front(3, P), SC), 4);
  const lidP = pic(`g100|lid|${S}|${SC}`, () => svgCanvas(S, S, vb, lid(3, P), SC), 4);
  const bowP = pic(`g100|bow|${S}|${SC}`, () => svgCanvas(S, S, vb, bow(3, P), SC), 4);
  const mouthP = pic(`g100|mouth|${S}|${SC}`, () => svgCanvas(S, S, vb, mouth(P), SC), 3);
  const crestP = pic(`g100|crest|${C}|${SC}`, () => svgCanvas(C, C, '0 0 100 100', devotedCrest(false, 'gc'), SC), 3);
  const maskP = pic(`g100|mask|${C}|${SC}`, () => svgCanvas(C, C, '0 0 100 100', devotedCrest(false, 'gm'), SC), 3);
  const starP = pic('g100|star', () => svgCanvas(24, 24, '0 0 100 100', STAR4, SC), 3);
  const puffP = pic(`g100|puff|${SC}`, () => drawCanvas(40, 40, SC, (g) => {
    g.fillStyle = 'rgba(226,214,255,.9)'; g.beginPath(); g.arc(20, 20, 18, 0, Math.PI * 2); g.fill();
    g.fillStyle = 'rgba(255,255,255,.75)'; g.beginPath(); g.arc(15, 14, 7, 0, Math.PI * 2); g.fill();
  }), 2);
  const tP = [kick, title].map((t) => pic(t.key, () => t.draw(SC), 1));
  const btnP = pic(`g100|btn|${goT.key}|${BW}|${SC}`, () => {
    const im = goT.draw(SC);
    return drawCanvas(BW, BH + EDGE, SC, (g) => {
      g.fillStyle = VD; round(g, 0, EDGE, BW, BH, 18); g.fill();
      g.fillStyle = V; round(g, 0, 0, BW, BH, 18); g.fill();
      g.drawImage(im, (BW - goT.w) / 2, (BH - goT.h) / 2, goT.w, goT.h);
    });
  }, 1);

  // ---- the paths, worked out frame by frame on the move's clock (t s after the move starts)
  const v1px = B.v1 * u;
  /** The present: dropped, a squash at each hit, a low bounce, a smaller one, then it settles like something heavy. */
  const presAt = (t: number) => {
    const y = -giftHeight(t, h0) * u;
    let r = 0, sx = 1, sy = 1;
    const a1 = B.land + GIFT_HIT[0], a2 = B.b1 + GIFT_HIT[1];
    if (t < B.land) { const q = clamp((t - B.drop) / (B.land - B.drop)); r = side * (-10 + 4 * q); sy = 1 + 0.06 * q; sx = 1 - 0.035 * q; }
    else if (t < a1) { const s = (t - B.land) / GIFT_HIT[0], k = Math.sin(Math.PI * s); sy = 1 - 0.26 * k; sx = 1 + 0.17 * k; r = side * -6 * (1 - 0.3 * s); }
    else if (t < B.b1) {
      // (it hit on a corner: the bounce turns it flat and a touch past)
      const s = t - a1, air = B.b1 - a1, sp = Math.abs(v1px - Gp * s) / Math.max(1, v1px), e = smooth(s / air);
      sy = 1 + 0.06 * sp; sx = 1 - 0.035 * sp; r = side * (-4.2 * (1 - e) + 2 * e);
    } else if (t < a2) { const s = (t - B.b1) / GIFT_HIT[1], k = Math.sin(Math.PI * s); sy = 1 - 0.12 * k; sx = 1 + 0.08 * k; r = side * 2 * (1 - s); }
    else if (t < B.rest) { r = 0; }
    else { const s = t - B.rest; sy = 1 - 0.05 * wobble(s, 3.4, 8); sx = 1 + 0.03 * wobble(s, 3.4, 8); }
    return { x: 0, y, r, sx, sy };
  };
  /** Its shadow on the ground: smaller and fainter the higher it is. */
  const shadeAt = (t: number) => { const k = 1 - clamp(giftHeight(t, h0) / 240); return { sx: 0.35 + 0.65 * k, sy: 0.35 + 0.65 * k, op: t < B.drop ? 0 : 0.15 + 0.55 * k }; };
  // The lid: one throw under gravity (a constant spin in the air, once round, so it lands flat), a small bounce, a rock.
  const hl = 0.95 * S, vy0 = Math.sqrt(2 * Gp * hl), room = side > 0 ? W - 10 - 0.4 * S - xp : xp - 10 - 0.4 * S;
  const away = room < 0.72 * S; // no room on this screen: it flies off the side instead
  const dyL = away ? H - py + S : 0.39 * S;
  const T = (vy0 + Math.sqrt(vy0 * vy0 + 2 * Gp * dyL)) / Gp;
  const dxL = away ? side * (room + 0.9 * S) : side * Math.min(1.02 * S, room);
  const vx = dxL / T, vbn = 0.28 * (Gp * T - vy0), Tb = (2 * vbn) / Gp;
  const lidAt = (s: number) => {
    if (s < T || away) return { x: vx * s, y: -vy0 * s + (Gp / 2) * s * s, r: (side * 360 * s) / T };
    const b = s - T;
    if (b < Tb) return { x: dxL + vx * 0.3 * b, y: dyL - (vbn * b - (Gp / 2) * b * b), r: side * (360 + 8 * Math.sin((Math.PI * b) / Tb)) };
    return { x: dxL + vx * 0.3 * Tb, y: dyL, r: side * (360 + 3 * wobble(b - Tb, 4, 9)) };
  };
  const lidRest = lidAt(T + Tb + 1);
  const ms = (t: number) => Math.round((OFF + t) * 1000);

  // ---- the scene
  const s = new Scene(W, H);
  const dim = s.layer({ k: 1, c: '#ff120a2c', x: 0, y: 0, w: W, h: H, op: 0 });
  const sky = s.layer({ k: 4, an: 180, st: [[0, '#ff2a1a6e'], [0.55, '#ff4a2aa8'], [1, '#ff1c1240']], x: 0, y: 0, w: W, h: H, op: 0 });
  const twinkles = lite ? [] : ([[0.14, 0.12, 0.9], [0.84, 0.18, 0.7], [0.1, 0.42, 0.6], [0.9, 0.46, 0.8], [0.5, 0.06, 0.6]] as const).map(([fx, fy, k]) => {
    const z = 16 * k;
    return s.layer({ i: starP, x: fx * W - z / 2, y: fy * H - z / 2, w: z, h: z, op: 0 });
  });
  const RW = C * 2.8;
  const rays = lite ? -1 : s.layer({ k: 5, c: '#55ffc83d', sp: 22.5, wd: 7, st: [[0, '#ff000000'], [0.12, '#ff000000'], [0.5, '#00000000']], x: gx - RW / 2, y: cyC - RW / 2, w: RW, h: RW, op: 0 });
  const heroGlow = s.layer({ k: 3, st: [[0, '#b3ffd56a'], [0.35, '#55ffc83d'], [0.72, '#00ffc83d']], cx: 0.5, cy: 0.5, rx: 0.5, ry: 0.5, x: gx - C, y: cyC - C, w: 2 * C, h: 2 * C, op: 0 });
  const colTop = cyC, colBot = py + 0.48 * S;
  const column = s.layer({ k: 4, an: 0, st: [[0, '#c4ffd56a'], [0.55, '#4dffc83d'], [1, '#00ffc83d']], x: xp - 0.27 * S, y: colTop, w: 0.54 * S, h: colBot - colTop, ox: 0.5, oy: 1, op: 0 });
  const shadow = s.layer({ k: 3, st: [[0, '#661a0b3a'], [1, '#001a0b3a']], cx: 0.5, cy: 0.5, rx: 0.5, ry: 0.5, x: xp - 0.4 * S, y: ground - 0.07 * S, w: 0.8 * S, h: 0.14 * S, op: 0 });
  const boxGlow = s.layer({ k: 3, st: [[0, '#ccffe7a0'], [0.4, '#66ffc83d'], [1, '#00ffc83d']], cx: 0.5, cy: 0.5, rx: 0.5, ry: 0.5, x: xp - 0.7 * S, y: py + 0.47 * S - 0.45 * S, w: 1.4 * S, h: 0.9 * S, op: 0 });
  const part = (i: number) => s.layer({ i, x: px, y: py, w: S, h: S, ox: 0.5, oy: 0.9 });
  const mouthL = part(mouthP);
  const crest = s.layer({ i: crestP, x: gx - C / 2, y: cyC - C / 2, w: C, h: C, op: 0 });
  const mask = s.layer({ i: maskP, x: 0, y: 0, w: C, h: C, p: crest, op: 0 });
  const bw = C * 0.34, bh = C * 1.4;
  const sheen = s.layer({ k: 4, an: 90, st: [[0, '#00ffffff'], [0.5, '#a6ffffff'], [1, '#00ffffff']], x: -bw * 1.6, y: -C * 0.2, w: bw, h: bh, ox: 0.5, oy: 0.5, p: crest, mk: mask, op: 1 });
  const frontL = part(frontP);
  // (the lid rides the box's fall about the box's foot, then flies about its own middle)
  const lidBox = s.layer({ k: 1, c: '#00000000', x: px, y: py, w: S, h: S, ox: 0.5, oy: 0.9 });
  const lidL = s.layer({ i: lidP, x: 0, y: 0, w: S, h: S, ox: 0.5, oy: 0.44, p: lidBox });
  const bowL = s.layer({ i: bowP, x: 0, y: 0, w: S, h: S, ox: 0.5, oy: 0.36, p: lidL });
  const glint = s.layer({ i: starP, x: xp - 14, y: Math.max(40, 0.1 * H) - 14, w: 28, h: 28, op: 0 });
  const puffAt = (x: number, y: number, z: number) => s.layer({ i: puffP, x: x - z / 2, y: y - z / 2, w: z, h: z, op: 0 });
  const puffs = [-1, 1].map((sd) => puffAt(xp + sd * 0.36 * S, ground - 0.04 * S, 0.22 * S));
  const lidPuffs = away ? [] : [-1, 1].map((sd) => puffAt(xp + dxL + sd * 0.3 * S, ground - 0.03 * S, 0.16 * S));
  const words = [kick, title].map((t, i) => s.layer({ i: tP[i], x: (W - t.w) / 2, y: [ky, ty][i], w: t.w, h: t.h, op: 0 }));
  const btn = s.layer({ i: btnP, x: bx, y: by, w: BW, h: BH + EDGE, op: 0 });
  const skip = s.region(null, ['end'], 'skip', true);
  const rGo = s.region([bx - 4, by - 4, BW + 8, BH + EDGE + 8], [], 'go', false, true);

  const presParts = [mouthL, frontL, lidBox];
  const arrive = B.pop + 0.05 + 0.9;
  const sweep = (dl: number) => s.anim(sheen, [{ transform: 'translate(0px, 0px) rotate(20deg)' }, { transform: `translate(${C + bw * 3.2}px, 0px) rotate(20deg)` }],
    { d: 900, dl, easing: 'cubic-bezier(.45, 0, .3, 1)', fill: 'backwards' });
  const loops = () => {
    if (rays >= 0) s.anim(rays, [{ transform: 'rotate(0deg)' }, { transform: 'rotate(360deg)' }], { d: 60000, it: 0, easing: 'linear' });
    s.anim(sheen, [{ transform: 'translate(0px, 0px) rotate(20deg)', offset: 0 }, { transform: 'translate(0px, 0px) rotate(20deg)', offset: 0.7 },
      { transform: `translate(${C + bw * 3.2}px, 0px) rotate(20deg)` }], { d: 3600, dl: 1400, it: 0, easing: 'cubic-bezier(.45, 0, .3, 1)' });
    // (the crest floats on the light it rode up on, slowly)
    s.anim(crest, [{ transform: 'translate(0px, 0px)' }, { transform: 'translate(0px, -4px)', offset: 0.5 }, { transform: 'translate(0px, 0px)' }], { d: 2800, it: 0, easing: 'ease-in-out' });
    s.anim(boxGlow, [{ opacity: 0.45 }, { opacity: 0.6, offset: 0.5 }, { opacity: 0.45 }], { d: 2400, it: 0, easing: 'ease-in-out' });
    twinkles.forEach((l, i) => s.anim(l, [{ opacity: 0, transform: 'scale(.2) rotate(0deg)' }, { opacity: 0.9, transform: 'scale(1) rotate(45deg)', offset: 0.3 },
      { opacity: 0, transform: 'scale(.2) rotate(90deg)', offset: 0.62 }, { opacity: 0, transform: 'scale(.2) rotate(90deg)' }], { d: 3000, dl: 200 + i * 520, it: 0, easing: 'ease-in-out' }));
  };
  const finalState = () => {
    for (const l of [dim, sky]) s.set(l, { op: 1 });
    for (const l of presParts) s.set(l, { x: 0, y: 0, r: 0, sx: 1, sy: 1, op: 1 });
    s.set(lidL, { x: lidRest.x, y: lidRest.y, r: 0, sx: 1, sy: 1, op: away ? 0 : 1 });
    s.set(bowL, { sx: 1, sy: 1 });
    s.set(shadow, { sx: 1, sy: 1, op: 0.7 });
    s.set(crest, { x: 0, y: 0, r: 0, sx: 1, sy: 1, op: 1 });
    for (const l of [heroGlow, ...words, btn]) s.set(l, { x: 0, y: 0, sx: 1, sy: 1, op: 1 });
    if (rays >= 0) s.set(rays, { op: 1 });
    s.set(boxGlow, { op: 0.45, sx: 1, sy: 1 });
    s.set(column, { op: 0 });
  };

  s.cue('in', () => {
    s.anim(dim, [{ opacity: 0 }, { opacity: 1 }], { d: 260 });
    s.anim(sky, [{ opacity: 0 }, { opacity: 1 }], { d: 600, dl: 80, easing: 'ease', fill: 'backwards' });
    if (still) {
      // Reduce Motion: everything where it ends, faded in.
      for (const l of presParts) s.set(l, { x: 0, y: 0, r: 0, sx: 1, sy: 1 });
      s.set(lidL, { x: lidRest.x, y: lidRest.y, r: 0, op: away ? 0 : 1 });
      for (const l of [crest, heroGlow, shadow, boxGlow, ...words, btn]) s.anim(l, [{ opacity: 0 }, { opacity: l === boxGlow ? 0.45 : l === shadow ? 0.7 : 1 }], { d: 420, dl: 200, easing: 'ease-out', fill: 'backwards' });
      s.go(600, 'loops', 0, 'tl');
      s.tap(400, skip, false); s.tap(400, rGo, true);
      return;
    }
    // A glint high above, where it will come from.
    s.anim(glint, [{ opacity: 0, transform: 'scale(.2) rotate(0deg)' }, { opacity: 1, transform: 'scale(1.25) rotate(45deg)', offset: 0.4 }, { opacity: 0, transform: 'scale(.3) rotate(110deg)' }],
      { d: 460, dl: ms(B.glint), easing: 'ease-out', fill: 'backwards' });
    // The present falls, hits, bounces twice and settles: every part on the same path, squashed about its foot.
    const fall = sampled(presAt, B.drop - 0.02, B.rest + 0.45);
    for (const l of presParts) s.anim(l, fall.kfs, { d: fall.d, dl: fall.dl + OFF * 1000, easing: 'linear', fill: 'backwards' });
    const sh = sampled(shadeAt, B.drop - 0.02, B.rest + 0.05);
    s.anim(shadow, sh.kfs, { d: sh.d, dl: sh.dl + OFF * 1000, easing: 'linear', fill: 'backwards' });
    // Dust kicked out at the first hit, a little at the second.
    puffs.forEach((l, i) => {
      const sd = i ? 1 : -1;
      s.anim(l, [{ opacity: 0, transform: 'translate(0px, 0px) scale(.4)' }, { opacity: 0.85, transform: `translate(${sd * 0.06 * S}px, 0px) scale(.7)`, offset: 0.1 },
        { opacity: 0, transform: `translate(${sd * 0.42 * S}px, ${-0.1 * S}px) scale(1.5)` }], { d: 520, dl: ms(B.land), easing: 'ease-out', fill: 'backwards' });
    });
    s.hap(ms(B.land), [22]);
    s.hap(ms(B.b1), [8]);
    s.ev(ms(B.land), 'land');
    // The tug: the bow gives (a jelly wobble), the lid lifts a hair.
    s.anim(bowL, [{ transform: 'scale(1)' }, { transform: 'scale(1.16, .88)', offset: 0.3 }, { transform: 'scale(.94, 1.06)', offset: 0.62 }, { transform: 'scale(1)' }], { d: 240, dl: ms(B.tug), easing: 'ease-out' });
    s.anim(lidL, [{ transform: 'translate(0px, 0px)' }, { transform: 'translate(0px, -3px)' }], { d: 80, dl: ms(B.tug) + 10, easing: 'ease-out' });
    s.hap(ms(B.tug), [6]);
    // The lid flies off in one arc.
    const fly = sampled(lidAt, 0, away ? T : T + Tb + 0.5);
    s.anim(lidL, fly.kfs.map((k, i) => (i === 0 ? { ...k, transform: String(k.transform).replace('translate(0.00px, 0.00px)', 'translate(0px, -3px)') } : k)),
      { d: fly.d, dl: ms(B.pop), easing: 'linear' });
    if (!away) {
      s.hap(ms(B.pop + T), [10]);
      lidPuffs.forEach((l, i) => {
        const sd = i ? 1 : -1;
        s.anim(l, [{ opacity: 0, transform: 'scale(.4)' }, { opacity: 0.8, transform: `translate(${sd * 0.05 * S}px, 0px) scale(.7)`, offset: 0.1 },
          { opacity: 0, transform: `translate(${sd * 0.3 * S}px, ${-0.06 * S}px) scale(1.3)` }], { d: 440, dl: ms(B.pop + T), easing: 'ease-out', fill: 'backwards' });
      });
    }
    // Light pours out: the box glows, a column of light rises from it.
    s.anim(boxGlow, [{ opacity: 0, transform: 'scale(.3)' }, { opacity: 1, transform: 'scale(1.1)', offset: 0.4 }, { opacity: 0.85, transform: 'scale(1)' }], { d: 520, dl: ms(B.pop), easing: 'ease-out', fill: 'backwards' });
    s.anim(column, [{ opacity: 0, transform: 'scale(.6, 0)' }, { opacity: 1, transform: 'scale(1.05, 1)', offset: 0.55 }, { opacity: 1, transform: 'scale(1, 1)' }], { d: 380, dl: ms(B.pop), easing: 'cubic-bezier(.2, .8, .3, 1)', fill: 'backwards' });
    s.hap(ms(B.pop), [12, 30, 18]);
    s.ev(ms(B.pop), 'pop');
    // The crest rises out of the box on the light (hidden by the box's front while inside it), slows as it clears it,
    // glides up over the character and settles, a touch past and back.
    const sx0 = xp - gx, sy0 = py + 0.66 * S - cyC, sy1 = py - 0.06 * S - C * 0.2 - cyC;
    s.anim(crest, [
      { opacity: 1, transform: `translate(${sx0}px, ${sy0}px) rotate(0deg) scale(.26)`, easing: 'cubic-bezier(.15, .7, .35, 1)' },
      { opacity: 1, transform: `translate(${sx0}px, ${sy1}px) rotate(${-7 * side}deg) scale(.72)`, offset: 0.42, easing: 'cubic-bezier(.45, 0, .3, 1)' },
      { transform: `translate(0px, 10px) rotate(${3 * side}deg) scale(1.08)`, offset: 0.8, easing: 'ease-out' },
      { opacity: 1, transform: 'translate(0px, 0px) rotate(0deg) scale(1)' },
    ], { d: 900, dl: ms(B.pop + 0.05), easing: 'linear' });
    s.anim(column, [{ opacity: 1 }, { opacity: 0 }], { d: 700, dl: ms(arrive - 0.1), easing: 'ease-in' });
    s.anim(boxGlow, [{ opacity: 0.85 }, { opacity: 0.45 }], { d: 700, dl: ms(arrive), easing: 'ease' });
    s.anim(heroGlow, [{ opacity: 0, transform: 'scale(.3)' }, { opacity: 1, transform: 'scale(1)' }], { d: 640, dl: ms(arrive - 0.12), easing: 'cubic-bezier(.2, 1.3, .4, 1)', fill: 'backwards' });
    if (rays >= 0) s.anim(rays, [{ opacity: 0 }, { opacity: 1 }], { d: 800, dl: ms(arrive), easing: 'ease', fill: 'backwards' });
    s.hap(ms(arrive), [10]);
    s.ev(ms(arrive), 'crest');
    sweep(ms(arrive + 0.15));
    s.go(ms(arrive + 0.15), 'loops', 0, 'tl');
    // The jump for joy lands; the words come in as it does, then the button.
    s.hap(ms(B.down), [14]);
    s.ev(ms(B.down), 'joy');
    words.forEach((l, i) => s.anim(l, [{ opacity: 0, transform: 'translate(0px, 16px)' }, { opacity: 1, transform: 'translate(0px, 0px)' }],
      { d: 460, dl: ms(B.joy) + i * 120, easing: 'cubic-bezier(.2, 1, .3, 1)', fill: 'backwards' }));
    s.anim(btn, [{ opacity: 0, transform: 'translate(0px, 22px) scale(.9)' }, { opacity: 1, transform: 'translate(0px, 0px) scale(1)' }],
      { d: 520, dl: ms(B.down + 0.1), easing: 'cubic-bezier(.2, 1.3, .4, 1)', fill: 'backwards' });
    s.tap(ms(B.down + 0.1), skip, false); s.tap(ms(B.down + 0.1), rGo, true);
  });
  s.cue('loops', loops);
  s.cue('end', () => {
    finalState();
    loops();
    s.tap(0, skip, false); s.tap(0, rGo, true);
    s.ev(0, 'skipped');
  }, { cancel: ['tl'], fin: true });
  s.data.start = 'in';
  s.own.push(...pics);

  // ---- played: the character's move, the Stage's sparks on the beats
  const me = stageActor('cel-actor gift-actor', m.figure ?? undefined, aw);
  if (!me) return false;
  const sid = stage.stageId();
  stage.call('sparks', { id: sid, rect: { x: 0, y: 0, w: W, h: H }, dpr: stage.dpr(), lite,
    colors: [GOLD, '#fff1b8', '#b99bff', '#ffffff'].map((x) => stage.argb(x)) });
  const spark = (x: number, y: number, n: number, power: number) => stage.call('sparksDo', { id: sid, a: 'burst', x, y, n: lite ? Math.round(n / 2) : n, power });
  let ended = false, played: Played | null = null, moved: number | undefined;
  let done!: (r: boolean) => void;
  const finished = new Promise<boolean>((r) => { done = r; });
  const close = () => {
    if (ended) return;
    ended = true;
    window.clearTimeout(moved);
    window.removeEventListener('hashchange', close);
    document.removeEventListener('keydown', onKey);
    stage.call('sparksDo', { id: sid, a: 'off', ms: 200 });
    me.hide(0, 220);
    holdPage(false);
    void (played?.end(240) ?? Promise.resolve()).then(() => done(true));
  };
  const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') { e.preventDefault(); close(); } };
  const on = (e: MomentEvent) => {
    if (ended) return;
    if (e.n === 'pop') spark(xp, py + 0.47 * S, 44, 1);
    else if (e.n === 'crest') spark(gx, cyC, 30, 0.8);
    else if (e.n === 'joy') spark(xc, ground - 8, 18, 0.55);
    else if (e.n === 'skipped') { window.clearTimeout(moved); me.face('laugh', 1600); }
    else if (e.n === 'go') close();
  };
  await Promise.all([ready(pics, 2500), still ? Promise.resolve() : me.warmMove('gift', side * D, h0, true).catch(() => {})]);
  try { played = await play(s, on); } catch {
    stage.call('sparksDo', { id: sid, a: 'off', ms: 0 });
    me.hide(0, 0);
    return false;
  }
  me.place(rect, 0, true, false);
  me.show(0, 0, 300);
  if (still) me.face('happy', 4000);
  else moved = window.setTimeout(() => { if (!ended) void me.move('gift', side * D, h0); }, OFF * 1000);
  window.addEventListener('hashchange', close);
  document.addEventListener('keydown', onKey);
  holdPage(true);
  return finished;
}
