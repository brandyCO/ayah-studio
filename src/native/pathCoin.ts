// The path's lesson coin, one for both paths (courses + Memorise), Duolingo's (Marwan 2026-12-22: "the path coins design
// and motion needs work"): an oval wider than tall on a deep darker lip, so it reads as a squat cylinder that sinks when
// pressed (the kit's press); the step to do now in its unit's colour with a white mark, ringed by its progress (a grey
// track and an arc of its colour); a passed one its unit's colour with a white tick (gold with a deep-gold tick only once the
// unit is played Legendary, Duolingo's); a locked one grey with a padlock. Flat fills, no shine
// or glow (docs/style.md). Ovals and rings are the kit's own (nativeUi.ts `r` < 0, `ring`), so the phone draws them sharp
// at any size and sweeps the ring itself.
import { colN, type N } from './nativeUi';
import { img, svgArt } from './screens/base';

/** The face (wider than tall, Duolingo's ~1.3 : 1) and its lip, at Duolingo's sizes (screens upgrade 2026-12-24: a 70 dp
 *  coin, a step every 82 dp, a 94 dp ring). The step's box: 96 wide, 68 tall, the face's middle `CY` px down it. */
export const COIN_W = 70, COIN_H = 54, COIN_LIP = 8, NODE_W = 96, NODE_H = 68, FACE_Y = 4, FACE_X = (NODE_W - COIN_W) / 2;
/** The face's middle in the step's box: what beside the path is centred on (pictures, chests in the bays). */
export const CY = FACE_Y + COIN_H / 2;
/** From one step to the next down the path (Duolingo's 82 dp), and the room that leaves between two steps' boxes. */
export const PITCH = 82, STEP_GAP = PITCH - NODE_H;
/** A path chest about a coin's size whatever its tier (Duolingo's): the chest art fills only part of its box (the wood
 *  chest about half of it, low down), so the box grows until the chest itself is 60-78 dp wide (wood → pearl); `top` puts
 *  its foot level with the coin's lip, and the step's box is `CHEST_H` tall so the amount under it stays clear. */
const CHEST_FRAC = [0.52, 0.89, 0.95, 0.96, 0.96], CHEST_VIS = [60, 66, 70, 74, 78];
export const CHEST_H = NODE_H + 12;
export function chestBox(tier: number): { B: number; top: number } {
  const t = Math.max(0, Math.min(4, tier)), B = Math.round(CHEST_VIS[t] / CHEST_FRAC[t]);
  return { B, top: Math.round(FACE_Y + COIN_H + COIN_LIP - 0.89 * B) };
}
/** The user's character beside today's step: about as tall as Duolingo's (~110 dp). */
export const BUD_W = 84, BUD_H = 110;
/** The user's character beside a step (its `actor`), away from the path's swing (`x` > 0: on the step's left), feet level
 *  with the coin's lip, standing on a soft oval of shade (Duolingo's: `ground`). With `disc` (light mode) it stands in front
 *  of a pale round of the unit's colour too, so a white robe still reads on the white page. */
export function buddyAt(actor: N, x: number, ground: string, disc?: string): N[] {
  const left = x > 0 ? -BUD_W - 8 : NODE_W + 8, D = 100, top = NODE_H - BUD_H, GW = 60, GH = 16;
  return [
    disc ? colN({ abs: [top + BUD_H * 0.6 - D / 2, null, null, left + BUD_W / 2 - D / 2], w: D, h: D, r: D / 2, bg: disc }) : null,
    colN({ abs: [NODE_H - GH * 0.75, null, null, left + (BUD_W - GW) / 2], w: GW, h: GH, r: -1, bg: ground }),
    colN({ abs: [top, null, null, left] }, actor),
  ].filter((n): n is N => !!n);
}
/** Duolingo's three small stars under the character beside today's step (screens upgrade 2026-12-24): its unit's progress
 *  in thirds, lit gold, the middle one a little lower. `on` / `off` are the star's pictures (15 dp). */
export function buddyStars(x: number, lit: number, on: string, off: string): N[] {
  const left = x > 0 ? -BUD_W - 8 : NODE_W + 8, Z = 15, G = 3, w = 3 * Z + 2 * G, l0 = left + (BUD_W - w) / 2, top = NODE_H + 9;
  return [0, 1, 2].map((i) => colN({ abs: [top + (i === 1 ? 3 : 0), null, null, l0 + i * (Z + G)], w: Z, h: Z }, { t: 'i', img: i < lit ? on : off, w: Z, h: Z } as N));
}
const RING = 94, RING_W = 8;
/** A Legendary unit's passed coin: gold (the web's --lp-gold, its edge) and the deep gold of its tick. */
export const COIN_GOLD: [string, string] = ['#ffffc83d', '#ffd99a12'];
export const TICK_GOLD = '#ffb86e00';
/** Duolingo's padlock on a locked lesson (a review, a gate keep their own mark, like Duolingo's book). */
export const LOCK = '<path fill="currentColor" d="M7 11.2V7.6a5 5 0 0 1 10 0v3.6h-2.7V7.6a2.3 2.3 0 0 0-4.6 0v3.6z"/><path fill="currentColor" d="M6.6 10.2h10.8a1.8 1.8 0 0 1 1.8 1.8v7.2a1.8 1.8 0 0 1-1.8 1.8H6.6a1.8 1.8 0 0 1-1.8-1.8V12a1.8 1.8 0 0 1 1.8-1.8z"/>';
/** The ring's track: Duolingo's light grey (its night grey in dark mode). */
export const ringTrack = (dark: boolean) => (dark ? '#ff37464f' : '#ffe5e5e5');

export interface Coin {
  face: string; lip: string;
  /** the mark's markup (24 × 24) and colour; `gk` names its picture */
  glyph: string; ic: string; gk: string; gz?: number;
  bd?: [number, string]; tap?: string; label?: string; id?: string;
  /** no shine on the face (a locked coin, as Duolingo's) */
  flat?: boolean;
}
const SHINE = `<clipPath id="cs"><ellipse cx="${COIN_W / 2}" cy="${COIN_H / 2}" rx="${COIN_W / 2}" ry="${COIN_H / 2}"/></clipPath>`
  + `<path clip-path="url(#cs)" fill="currentColor" opacity=".16" d="M${COIN_W * 0.46} 0h${COIN_W * 0.2}L${COIN_W * 0.36} ${COIN_H}h${-COIN_W * 0.2}z"/>`;
/** The coin itself: the oval face on its lip with its mark, at its place in the step's box (`o`: its motion). */
export async function coinFace(c: Coin, o: Partial<N> = {}): Promise<N> {
  const gz = c.gz ?? 30;
  const k = await svgArt(`coin:${c.gk}:${c.ic}:${gz}`, c.glyph, gz, gz, c.ic);
  // a soft diagonal band of light across a lit face (Duolingo's coins), drawn once for every coin
  const sh = c.flat ? '' : await svgArt('coin-shine', SHINE, COIN_W, COIN_H, '#ffffffff', `0 0 ${COIN_W} ${COIN_H}`);
  return colN({ abs: [FACE_Y, null, null, FACE_X], ...o },
    colN({ w: COIN_W, h: COIN_H, r: -1, bg: c.face, edge: [COIN_LIP, c.lip], bd: c.bd, jc: 'c', al: 'c', tap: c.tap, label: c.label, id: c.id },
      sh ? colN({ abs: [0, null, null, 0], w: COIN_W, h: COIN_H }, img(sh, COIN_W, COIN_H)) : null, img(k, gz)));
}
/** The progress ring round the coin to do now, centred on the whole coin (face and lip): a grey track and an arc of the
 *  rounds done in the unit's colour (`arc`); with `from`, the arc sweeps up from there once (key `k`, after `ad` s). */
export function ringN(share: number, dark: boolean, o: { from?: number; k?: string; ad?: number; arc?: string } = {}): N {
  return colN({ abs: [FACE_Y + (COIN_H + COIN_LIP) / 2 - RING / 2, null, null, (NODE_W - RING) / 2], w: RING, h: RING,
    ring: [Math.max(0, Math.min(1, share)), RING_W, ringTrack(dark), o.arc ?? COIN_GOLD[0], o.from], ...(o.k ? { k: o.k, ad: o.ad } : {}) });
}
/** A burst round a coin as it is passed: a ring of its colour springing out, then fading (all on the phone's clock). */
export function burstN(k: string, ad: number, c = COIN_GOLD[0]): N {
  const z = 106;
  return colN({ abs: [FACE_Y + (COIN_H + COIN_LIP) / 2 - z / 2, null, null, (NODE_W - z) / 2], w: z, h: z, anim: 'out', k: `${k}:bo`, ad: ad + 0.2 },
    colN({ w: z, h: z, r: -1, bd: [5, c], anim: 'in', k: `${k}:bi`, ad }));
}
