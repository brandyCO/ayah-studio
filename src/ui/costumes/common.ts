// What every costume shares: the wearer's own head taken from figure.ts at the same angle, and sleeves that grow out of
// the shoulder as one shape with the body.
//
// The standard every costume passes (learned from official 2D trainer art; Kurdish dress first):
//  1. Joints: a sleeve comes out from under the garment above it, one unbroken line from the neck over the shoulder to the
//     elbow. Never a round arm laid on the body.
//  2. Overlaps: every edge that lies over another is closed by a trim or a clear change of colour; no scrap, thread or
//     loose point, at any turn.
//  3. Hands: open, with fingers that can be counted, resting on something; the cuff goes into the sleeve.
//  4. Shade: light from the top left; each cloth has one shade in its own richer, darker colour (never grey, never two
//     see-through layers); what lies above is joined to it (`cast`).
//  5. Detail: two or three main colours; big calm areas and a few large motifs, none smaller than an eye's glint.
//  6. Folds: two to four short strokes running out to a point, only where the cloth is pinched or hangs.
//  7. Check: at 9x zoom from the front, 18, 45, 90, 135 and 180 degrees, and in every main pose, beside the plain character.
import { COSTUME_KIT, figureSvg, type Fig, type Xp, type PoseName } from '../figure';
import { curve, fill, leaf, mass, rope, soften, tube, View, type P2, type P3, type Tone } from '../costume3d';

type Hand = NonNullable<Parameters<typeof COSTUME_KIT.hand>[5]> | 'heart' | 'hip' | 'rest';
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
  const hand = `<g transform="translate(${hx} ${L.h[1]}) scale(.9) translate(${-hx} ${-L.h[1]})">${L.hand === 'heart' ? heartHand(hx, L.h[1], ang, f.skin) : COSTUME_KIT.hand(hx, L.h[1], ang, f.skin, side, L.hand === 'hip' || L.hand === 'rest' ? 'fist' : L.hand ?? 'fist')}</g>`;
  return { z: (v.z(L.s) + v.z(L.e) + v.z(L.h)) / 3, d, svg: hand + mass([d], tone, { dx: -4, dy: -3.5, inner: o.inner }) + (o.cuff?.(wr, dir) ?? ''), cast: fill(d, tone.sh, ` fill-opacity="${tone.op}" transform="translate(4.5 5)"`) };
}
export type { Fig, Xp, PoseName };

// ---------- arms that grow out of the body (the standard: one line from the neck to the elbow, a bend at a point, a hand
// that lies on what it touches, one light)
const ln = (a: P2, b: P2) => Math.hypot(b[0] - a[0], b[1] - a[1]);
const mixP = (a: P3, b: P3, t: number) => a.map((x, i) => x + (b[i] - x) * t) as P3;
/** A hand lying open on something: the back of it to us, four fingers together, bent a little at the knuckles. `side`:
 *  which way round it is (the forefinger's side; -1 up when it points right); `curl` bends the fingers round an edge. */
export function openHand(at: P2, ang: number, skin: number, side: -1 | 1, o: { thumb?: boolean; k?: number; curl?: number; spread?: number } = {}): { d: string[]; svg: string } {
  const k = o.k ?? 1, curl = o.curl ?? 0.25, fan = o.spread ?? 0, [c, d] = COSTUME_KIT.skin[skin], cs = Math.cos(ang), sn = Math.sin(ang);
  const T = (x: number, y: number): P2 => [at[0] + (x * cs - y * side * sn) * k, at[1] + (x * sn + y * side * cs) * k];
  // (little finger, ring, middle, forefinger: the knuckles on a soft arc, each finger its own tip)
  const F: [number, number, number][] = [[-10.4, 2, 10.5], [-3.6, 4, 15.5], [3.3, 4.6, 17], [10.1, 3, 13.5]];
  const along = (y: number, x0: number, t: number): P2 => { const g = (y / 6.8) * fan * 0.13, u = t * (1 - curl * 0.18 * (t / 14)), w = -y * 0.006 * t - curl * 0.055 * t * t; return T(x0 + u * Math.cos(g) - w * Math.sin(g), y + u * Math.sin(g) + w * Math.cos(g)); };
  const finger = ([y, x0, l]: [number, number, number]) => { const P: P2[] = []; for (let i = 0; i <= 10; i++) P.push(along(y, x0, (l * i) / 10)); return rope(P, P.map((_, i) => (3.85 - 0.5 * (i / 10)) * k)); };
  const back = curve([T(-15, -8.5), T(-8, -12.4), T(0, -14.2), T(6, -12), T(8, 0), T(6, 13), T(-1, 14), T(-9, 12), T(-15, 8.5)], true), th = o.thumb ? [rope(soften([T(-10, 6), T(-4, 13), T(2 - fan * 2, 18.5 + fan * 2.5), T(9 - fan * 4, 20.5 + fan * 6)], 5), Array.from({ length: 16 }, (_, i) => (6.4 - i * 0.11) * k))] : [];
  const gaps = [0, 1, 2].map((i) => { const y = (F[i][0] + F[i + 1][0]) / 2, l = Math.min(F[i][1] + F[i][2], F[i + 1][1] + F[i + 1][2]); return fill(leaf(Array.from({ length: 8 }, (_, j) => along(y, l + 3.5, (-(l - 1) * j) / 7 - 0)), 2.6 * k), d); }).join('');
  const all = [...th, back, ...F.map(finger)];
  return { d: all, svg: mass(all, { c, sh: d, op: 0.8 }, { dx: -2, dy: -2.8, inner: gaps }) };
}
const r2 = (x: number) => Math.round(x * 100) / 100;

export interface Sleeve {
  /** What of it lies over the body (its pieces, each its own path): all but its first part, or from the elbow on where it
   *  starts behind. */
  front: string[];
  svg: string;
  /** The wrist and the way the forearm points, on the screen; how squarely its opening faces us (-1..1); half its width there. */
  wrist: P2; dir: P2; open: number; w: number; elbow: P2;
  /** The upper arm starts behind the body; the hand is behind it too. */
  far: boolean; behind: boolean; z: number;
}
/** A sleeve from the shoulder to the wrist. `hole`: the armhole as seen, which it fills, so it comes out from under the
 *  garment's edge; `lit`: where it runs on into the body, so no dark line parts them; `more`: cloth that hangs from it. */
export function sleeve(v: View, sd: number, L: Limb, tone: Tone, o: { w: [number, number, number]; hand?: number; hole?: string; lit?: string[]; more?: (s: Sleeve) => string[] }): Sleeve {
  const [w0, w1, w2] = o.w, dir = L.h.map((x, i) => x - L.e[i]) as P3, l = Math.hypot(...dir) || 1, up = L.e.map((x, i) => x - L.s[i]) as P3, lu = Math.hypot(...up) || 1;
  const wr = mixP(L.h, L.e, Math.min(0.5, (o.hand ?? 15) / l)), ru = Math.min(11, lu * 0.4), rf = Math.min(11, l * 0.35), a = mixP(L.e, L.s, ru / lu), b = mixP(L.e, L.h, rf / l);
  const P: P2[] = [], W: number[] = [], put = (p: P3, w: number) => { P.push([v.x(p), p[1]]); W.push(w); };
  // (from under the scarf, over the shoulder)
  for (let i = 0; i < 4; i++) put(mixP([L.s[0] * 0.8, L.s[1] - 5.5, L.s[2] * 0.8], L.s, i / 4), w0);
  for (let i = 0; i < 12; i++) put(mixP(L.s, a, i / 12), w0 + (w1 - w0) * (i / 12));
  for (let i = 0; i <= 10; i++) { const t = i / 10; put(mixP(mixP(a, L.e, t), mixP(L.e, b, t), t), w1); }
  const mid = P.length - 6;
  for (let i = 1; i <= 12; i++) put(mixP(b, wr, i / 12), w1 + (w2 - w1) * (i / 12));
  const n = P.length, last = P[n - 1], e: P2 = [v.x(L.e), L.e[1]], el = P[mid + 1];
  let ux = last[0] - e[0], uy = last[1] - e[1]; const m = Math.hypot(ux, uy) || 1; ux /= m; uy /= m;
  const S: Sleeve = { front: [], svg: '', wrist: last, dir: [ux, uy], open: v.z(dir) / l, w: w2, elbow: el, far: (v.z(L.s) + v.z(L.e)) / 2 < -13, behind: v.z(L.h) < -12, z: (v.z(L.s) + v.z(L.e) + v.z(L.h)) / 3 };
  const more = o.more?.(S) ?? [], bent = mid + 5, fore = rope(P.slice(mid), W.slice(mid), false, bent - mid);
  // (the nearer the arm, the more of it lies over her; out at the side it comes from behind the waistcoat's edge)
  const near = Math.max(0, Math.min(1, ((v.z(L.s) + v.z(L.e)) / 2 + 13) / 26));
  let k0 = 4 + Math.round((mid - 4) * (1 - near)); while (k0 < mid && ln(P[k0], P[4]) < 15) k0++;
  S.front = [S.far ? fore : rope(P.slice(k0), W.slice(k0), false, bent - k0), ...more];
  // folds start where the cloth is pinched: inside the elbow, and under the arm
  const s2: P2 = P[0], A = Math.atan2(s2[1] - e[1], s2[0] - e[0]), B = Math.atan2(last[1] - e[1], last[0] - e[0]);
  let turn = B - A; while (turn > Math.PI) turn -= 2 * Math.PI; while (turn < -Math.PI) turn += 2 * Math.PI;
  const bend = Math.abs(turn), H = A + turn / 2, q = Math.min(26, w1 / Math.max(0.35, Math.sin(bend / 2))), c: P2 = [e[0] + Math.cos(H) * q, e[1] + Math.sin(H) * q];
  const g = H + Math.PI + 0.3, fold = bend < 2.4 && ln(s2, e) > 14 ? leaf(soften([[c[0] + Math.cos(H) * 26, c[1] + Math.sin(H) * 26], [c[0] + Math.cos(g) * w1 * 0.6, c[1] + Math.sin(g) * w1 * 0.6], [c[0] + Math.cos(g + 0.45) * w1 * 1.25, c[1] + Math.sin(g + 0.45) * w1 * 1.25]]), 5.4) : '';
  const all = rope(P, W, false, bent);
  S.svg = mass([all, ...more, o.hole], tone, { dx: -4.5, dy: -4, lit: o.lit, cast: [fold] });
  return S;
}
