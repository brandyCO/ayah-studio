// What every costume shares: the wearer's own head taken from figure.ts at the same angle, and sleeves that grow out of
// the shoulder as one shape with the body.
import { COSTUME_KIT, figureSvg, type Fig, type Xp, type PoseName } from '../figure';
import { fill, mass, tube, View, type P3, type Tone } from '../costume3d';

type Hand = NonNullable<Parameters<typeof COSTUME_KIT.hand>[5]> | 'heart';
/** One arm: shoulder, elbow and hand in space (u units), the hand's shape. */
export interface Limb { s: P3; e: P3; h: P3; hand?: Hand; ang?: number }

function groupEnd(s: string, i: number) {
  const re = /<g[\s>]|<\/g>/g; re.lastIndex = i;
  let d = 0;
  for (let m = re.exec(s); m; m = re.exec(s)) { d += m[0] === '</g>' ? -1 : 1; if (!d) return m.index + 4; }
  return s.length;
}
/** The wearer's bare head at an angle, u units. */
export function headOf(f: Fig, deg: number, xp?: Xp): string {
  const front = Math.abs(((deg % 360) + 540) % 360 - 180) < 0.5;
  const s = figureSvg(f, { still: true, plain: true, xp, ...(front ? {} : { turn: deg }) });
  const a = s.indexOf('<g class="fg-head">'), b = groupEnd(s, a);
  // (the turned head's own soft side shade is left out: a costume lays its one hard step over the head, headShade)
  return s.slice(a, b).replace(/^<g class="fg-head"><g transform="[^"]*">/, '<g><g>').replace(/<path [^>]*fill="#2A1650"[^>]*\/>/g, '');
}
/** The head's outline is the same from every side. */
export const HEAD_D = 'M-50,-16 A50,50 0 0 1 50,-16 L50,12 Q50,54 8,54 L-8,54 Q-50,54 -50,12 Z';
/** A child wears the same costume on a smaller body: what is under the head drawn smaller round the neck (`back` undoes
 *  it for a shade that belongs to the head). */
export function bodyFit(f: Fig): { wrap: (svg: string) => string; back: string } {
  if (f.body < 2) return { wrap: (s) => s, back: '' };
  const k = 0.817, y = 52 * (1 - k);
  return { wrap: (s) => `<g transform="translate(0 ${y}) scale(${k})">${s}</g>`, back: ` transform="scale(${1 / k}) translate(0 ${-y})"` };
}
/** The open hand laid flat on the chest: its back to us, the fingers together, the thumb up. */
function heartHand(x: number, y: number, ang: number, skin: number): string {
  const [c, d] = COSTUME_KIT.skin[skin], cap = (a: string, w: number, col: string) => `<path d="${a}" fill="none" stroke="${col}" stroke-width="${w}" stroke-linecap="round"/>`;
  const F = [[-13.4, 27], [-4.6, 33], [4.4, 32], [13, 25]], shape = (col: string) => cap('M-9,-9Q0,-17 7,-27', 11.5, col) + `<path d="M-24,-13Q-8,-19 8,-18.5V18Q-8,18.5 -24,13Z" fill="${col}"/>` + F.map(([v, l]) => cap(`M4,${v}H${l}`, 10.6, col)).join('');
  return `<g transform="translate(${x} ${y}) rotate(${(ang * 180) / Math.PI}) scale(1.06 ${Math.cos(ang) < 0 ? -1.06 : 1.06})"><g transform="translate(1.5 4)" opacity=".24">${shape('#2B0F3A')}</g>${shape(c)}`
    + cap('M12,-9H25M12,0H29M12,8.8H24', 2, d) + cap('M-7,-11Q3,-13.5 9,-17.5', 2, d) + '</g>';
}
/** An arm at this angle: its depth, the shadow it lays on what is behind it, and itself. */
export function limb(v: View, f: Fig, sd: number, L: Limb, tone: Tone, o: { w?: [number, number]; cuff?: (wrist: P3, dir: P3) => string; inner?: string } = {}): { z: number; d: string; svg: string; cast: string } {
  const [w0, w1] = o.w ?? [21, 17];
  const dir = L.h.map((x, i) => x - L.e[i]) as P3, l = Math.hypot(...dir) || 1, back = Math.min(16, l * 0.5);
  const wr = L.h.map((x, i) => x - (dir[i] / l) * back) as P3;
  const d = tube([L.s, L.e, wr], [w0, (w0 + w1) / 2, w1], v);
  const hx = v.x(L.h), ex = v.x(L.e), ang = L.ang ?? Math.atan2(L.h[1] - L.e[1], Math.abs(hx - ex) < 1.5 ? 0 : hx - ex);
  // (turned round, the hand's thumb side goes with it)
  const side = sd * (v.c < -0.05 ? -1 : 1);
  const hand = `<g transform="translate(${hx} ${L.h[1]}) scale(.9) translate(${-hx} ${-L.h[1]})">${L.hand === 'heart' ? heartHand(hx, L.h[1], ang, f.skin) : COSTUME_KIT.hand(hx, L.h[1], ang, f.skin, side, L.hand ?? 'fist')}</g>`;
  return { z: (v.z(L.s) + v.z(L.e) + v.z(L.h)) / 3, d, svg: hand + mass([d], tone, { dx: -4, dy: -3.5, inner: o.inner }) + (o.cuff?.(wr, dir) ?? ''), cast: fill(d, tone.sh, ` fill-opacity="${tone.op}" transform="translate(4.5 5)"`) };
}
export type { Fig, Xp, PoseName };
