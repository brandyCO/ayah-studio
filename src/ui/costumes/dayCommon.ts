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
//  7. Attitude: each costume stands in its own way, never the same on both sides: the weight on one leg, the hips and the
//     shoulders slanting against each other (`Posture`), the head turned and tilted, each hand with something to do.
//  8. Check: at 9x zoom from the front, 18, 45, 90, 135 and 180 degrees, and in every main pose, beside the plain character.
import { COSTUME_KIT, figureSvg, type Fig, type Xp, type PoseName } from '../dayFigure';
import { beside, both, curve, fill, leaf, line, mass, oval, poly, rope, soften, View, type Lathe, type P2, type P3, type Posture, type Tone } from '../dayCostume3d';

type Hand = NonNullable<Parameters<typeof COSTUME_KIT.hand>[5]> | 'heart' | 'hip' | 'rest' | 'loose';
/** One arm: shoulder, elbow and hand in space (u units), the hand's shape. */
export interface Limb { s: P3; e: P3; h: P3; hand?: Hand; ang?: number; /** Raised beside or in front of the head: drawn over it. */ over?: boolean }

function groupEnd(s: string, i: number) {
  const re = /<g[\s>]|<\/g>/g; re.lastIndex = i;
  let d = 0;
  for (let m = re.exec(s); m; m = re.exec(s)) { d += m[0] === '</g>' ? -1 : 1; if (!d) return m.index + 4; }
  return s.length;
}
/** Where the head is on the body, and which way it looks. */
export interface HeadPose { x?: number; y?: number; tilt?: number; /** Degrees it is turned on the shoulders. */ turn?: number; gaze?: P2; look?: { lid?: number; smile?: boolean } }
/** The wearer's bare head at an angle, u units. */
export function headOf(f: Fig, deg: number, xp?: Xp, hd: HeadPose = {}): string {
  const front = Math.abs(((deg % 360) + 540) % 360 - 180) < 0.5;
  const s = figureSvg(f, { still: true, plain: true, head: true, xp, gaze: hd.gaze, look: hd.look, ...(front ? {} : { turn: deg }) });
  const a = s.indexOf('<g class="fg-head">'), b = groupEnd(s, a);
  // (the turned head's own soft side shade is left out: a costume lays its one hard step over the head, headShade)
  const h = s.slice(a, b).replace(/^<g class="fg-head"><g transform="[^"]*">/, '<g><g>').replace(/<path [^>]*fill="#2A1650"[^>]*\/>/g, '');
  const r = rounded(h);
  return front || Math.cos((deg * Math.PI) / 180) < 0.3 ? r : noseLine(r, f.skin);
}
/** How far (units) the curve laid through fewer of an outline's points may stray from all of them (0: through every point). */
let THIN = 0.03;
export function setThin(v: number) { const o = THIN; THIN = v; return o; }
/** Outlines that come as many short straight steps (a turned head, the line of his lids), drawn through the same points as
 *  curves, so that no steps are seen on it large; where it really has a corner (over 40 degrees) the corner stays. */
const rounded = (svg: string) => svg.replace(/ d="(M[^A-KN-Y"]+)"/gi, (all, d: string) => {
  const out = d.split(/(?=M)/).map((part) => {
    const n = (part.match(/-?[\d.]+/g) ?? []).map(Number), shut = /Z\s*$/i.test(part), P: P2[] = [];
    for (let i = 0; i < n.length; i += 2) { const l = P[P.length - 1]; if (!l || Math.hypot(n[i] - l[0], n[i + 1] - l[1]) > 0.02) P.push([n[i], n[i + 1]]); }
    if (shut && P.length > 1 && Math.hypot(P[0][0] - P[P.length - 1][0], P[0][1] - P[P.length - 1][1]) < 0.02) P.pop();
    if (P.length < 8) return part;
    const m = P.length, at = (i: number) => P[(i + m) % m], r = (v: number) => Math.round(v * 100) / 100;
    // (how the line runs through each point: along its two neighbours; nothing at a corner or at an open end)
    const way = P.map((q, i): P2 | null => { if (!shut && (!i || i === m - 1)) return null; const a = at(i - 1), b = at(i + 1), u = [q[0] - a[0], q[1] - a[1]], v = [b[0] - q[0], b[1] - q[1]], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return u[0] * v[0] + u[1] * v[1] < 0.766 * Math.hypot(u[0], u[1]) * Math.hypot(v[0], v[1]) ? null : [(b[0] - a[0]) / l, (b[1] - a[1]) / l]; });
    // (one curve from point i to point j, as it would be drawn: along each end's way, a third of the way between them long)
    const arc = (i: number, j: number) => { const a = P[i], b = at(j), l = Math.hypot(b[0] - a[0], b[1] - a[1]) / 3, t = way[i] ?? [(b[0] - a[0]) / (3 * l || 1), (b[1] - a[1]) / (3 * l || 1)], e = way[j % m] ?? [(b[0] - a[0]) / (3 * l || 1), (b[1] - a[1]) / (3 * l || 1)]; return [a, [a[0] + t[0] * l, a[1] + t[1] * l], [b[0] - e[0] * l, b[1] - e[1] * l], b] as P2[]; };
    // (with THIN: each curve runs on past as many points as it can while it stays within THIN of every one of them, never past a
    //  corner; measured where along it each point would lie by the length of the steps, which is never nearer than the truth)
    const fits = (i: number, j: number) => {
      const [a, c1, c2, b] = arc(i, j); let L = 0; for (let k = i; k < j; k++) L += Math.hypot(at(k + 1)[0] - at(k)[0], at(k + 1)[1] - at(k)[1]); let s0 = 0;
      for (let k = i + 1; k < j; k++) { s0 += Math.hypot(at(k)[0] - at(k - 1)[0], at(k)[1] - at(k - 1)[1]); const u = s0 / L, v = 1 - u, x = v * v * v * a[0] + 3 * v * v * u * c1[0] + 3 * v * u * u * c2[0] + u * u * u * b[0], y = v * v * v * a[1] + 3 * v * v * u * c1[1] + 3 * v * u * u * c2[1] + u * u * u * b[1]; if (Math.hypot(x - at(k)[0], y - at(k)[1]) > THIN) return false; }
      return true;
    };
    const last = shut ? m : m - 1, stops: number[] = [0];
    for (let i = 0; i < last;) { let j = i + 1; if (THIN) while (j < last && way[j % m] && fits(i, j + 1)) j++; stops.push(j); i = j; }
    let s = `M${P[0][0]},${P[0][1]}`;
    for (let k = 1; k < stops.length; k++) { const [, c1, c2, b] = arc(stops[k - 1], stops[k]); s += `C${r(c1[0])},${r(c1[1])} ${r(c2[0])},${r(c2[1])} ${b[0]},${b[1]}`; }
    return s + (shut ? 'Z' : '');
  }).join('');
  return ` d="${out}"`;
});
/** The shaded side of the nose, as the face has it from the front: the turned head is drawn without its shades, and a
 *  bearded man's nose, the colour of his skin, was lost over the moustache. */
const noseLine = (h: string, skin: number) => h.replace(/<rect x="-(?:10|9)" y="([\d.-]+)" width="(20|18)" height="1[75]" rx="[87].5" fill="#(\w{6})"\/>/g, (all, y, w, c) => {
  const beard = w === '20', t = +y, own = beard ? COSTUME_KIT.skin[skin][1] : `#${c.match(/../g).map((x: string) => Math.round(parseInt(x, 16) * 0.75).toString(16).padStart(2, '0')).join('')}`;
  return `${all}<path d="${beard ? `M4,${t + 15} Q10,${t + 12} 9,${t + 5}` : `M3,${t + 13.5} Q9,${t + 11} 8,${t + 5}`}" fill="none" stroke="${own}" stroke-width="3.4" stroke-linecap="round"/>`;
});
/** The head's outline is the same from every side. */
export const HEAD_D = 'M-50,-16 A50,50 0 0 1 50,-16 L50,12 Q50,54 8,54 L-8,54 Q-50,54 -50,12 Z';
/** A child wears the same costume on a smaller body: what is under the head drawn smaller round the neck (`back` undoes
 *  it for a shade that belongs to the head). */
export function bodyFit(f: Fig): { wrap: (svg: string) => string; back: string } {
  if (f.body < 2) return { wrap: (s) => s, back: '' };
  const k = 0.817, y = 52 * (1 - k);
  return { wrap: (s) => `<g transform="translate(0 ${y}) scale(${k})">${s}</g>`, back: ` transform="scale(${1 / k}) translate(0 ${-y})"` };
}
export type { Fig, Xp, PoseName };

// ---------- arms that grow out of the body (the standard: one line from the neck to the elbow, a bend at a point, a hand
// that lies on what it touches, one light)
const ln = (a: P2, b: P2) => Math.hypot(b[0] - a[0], b[1] - a[1]);
const mixP = (a: P3, b: P3, t: number) => a.map((x, i) => x + (b[i] - x) * t) as P3;
/** A hand lying open on something, as big and simple as the body it belongs to: the back of it to us, three thick fingers
 *  side by side with a short gap between them, a round thumb. `side`: which way round it is (the forefinger's side; -1 up
 *  when it points right); `curl` bends the fingers round an edge; `spread` opens them. */
export function openHand(at: P2, ang: number, skin: number, side: -1 | 1, o: { thumb?: boolean; k?: number; curl?: number; spread?: number } = {}): { d: string[]; svg: string } {
  const k = o.k ?? 1, curl = o.curl ?? 0.25, fan = o.spread ?? 0, [c, d] = COSTUME_KIT.skin[skin], cs = Math.cos(ang), sn = Math.sin(ang);
  const T = (x: number, y: number): P2 => [at[0] + (x * cs - y * side * sn) * k, at[1] + (x * sn + y * side * cs) * k];
  // (little finger, middle, forefinger: where each starts, how long it is)
  const F: [number, number, number][] = [[-8.8, 0, 12.5], [0, 1.5, 16.5], [8.8, 0.5, 14.5]];
  const along = (y: number, x0: number, t: number): P2 => { const g = (y / 8.8) * fan * 0.3, u = t * (1 - curl * 0.18 * (t / 14)), w = -y * 0.004 * t - curl * 0.055 * t * t; return T(x0 + u * Math.cos(g) - w * Math.sin(g), y + u * Math.sin(g) + w * Math.cos(g)); };
  const finger = ([y, x0, l]: [number, number, number]) => { const P: P2[] = []; for (let i = 0; i <= 10; i++) P.push(along(y, x0, (l * i) / 10)); return rope(P, P.map((_, i) => (5.5 - 0.3 * (i / 10)) * k)); };
  const back = curve([T(-15, -8.5), T(-8, -12.6), T(0, -14.2), T(5, -12), T(6, 0), T(5, 12), T(-1, 14), T(-9, 12), T(-15, 8.5)], true), th = o.thumb ? [rope(soften([T(-10, 6), T(-4, 13), T(2 - fan * 2, 18 + fan * 2.5), T(8 - fan * 4, 19.5 + fan * 5)], 5), Array.from({ length: 16 }, (_, i) => (6.8 - i * 0.07) * k))] : [];
  const gaps = [0, 1].map((i) => { const y = (F[i][0] + F[i + 1][0]) / 2, l = Math.min(F[i][1] + F[i][2], F[i + 1][1] + F[i + 1][2]); return fill(leaf(Array.from({ length: 8 }, (_, j) => along(y, l + 3.5, (-11 * j) / 7)), 2.7 * k), d); }).join('');
  const all = [...th, back, ...F.map(finger)];
  return { d: all, svg: mass(all, { c, sh: d, op: 0.8 }, { dx: -1.6, dy: -2.6, inner: gaps }) };
}
const r2 = (x: number) => Math.round(x * 100) / 100;

export interface Sleeve {
  /** What of it lies over the body (its pieces, each its own path): all but its first part, or from the elbow on where it
   *  starts behind. */
  front: string[];
  svg: string;
  /** The wrist and the way the forearm points, on the screen; how squarely its opening faces us (-1..1); half its width there. */
  wrist: P2; dir: P2; open: number; w: number; elbow: P2;
  /** The upper arm, where the forearm goes away from us and passes behind it. */
  upper: string;
  /** The upper arm starts behind the body; the hand is behind it too. */
  far: boolean; behind: boolean; z: number;
  /** From the elbow to the wrist. */
  fore: string;
}
/** A sleeve from the shoulder to the wrist. `hole`: the armhole as seen, which it fills, so it comes out from under the
 *  garment's edge; `lit`: where it runs on into the body, so no dark line parts them; `more`: cloth that hangs from it. */
export function sleeve(v: View, sd: number, L: Limb, tone: Tone, o: { w: [number, number, number]; hand?: number; hole?: string; lit?: string[]; more?: (s: Sleeve) => string[]; /** How far its light side is moved: how broad its shade is. */ sh?: P2; /** Without the fold at its elbow. */ plain?: boolean; cast?: string[] }): Sleeve {
  const [w0, w1, w2] = o.w, dir = L.h.map((x, i) => x - L.e[i]) as P3, l = Math.hypot(...dir) || 1, up = L.e.map((x, i) => x - L.s[i]) as P3, lu = Math.hypot(...up) || 1;
  const wr = mixP(L.h, L.e, Math.min(0.5, (o.hand ?? 15) / l)), ru = Math.min(11, lu * 0.4), rf = Math.min(11, l * 0.35), a = mixP(L.e, L.s, ru / lu), b = mixP(L.e, L.h, rf / l);
  const P: P2[] = [], W: number[] = [], put = (p: P3, w: number) => { P.push(v.at(p)); W.push(w); };
  // (from under the scarf, over the shoulder)
  for (let i = 0; i < 4; i++) put(mixP([L.s[0] * 0.8, L.s[1] - 5.5, L.s[2] * 0.8], L.s, i / 4), w0);
  for (let i = 0; i < 12; i++) put(mixP(L.s, a, i / 12), w0 + (w1 - w0) * (i / 12));
  for (let i = 0; i <= 10; i++) { const t = i / 10; put(mixP(mixP(a, L.e, t), mixP(L.e, b, t), t), w1); }
  const mid = P.length - 6;
  for (let i = 1; i <= 12; i++) put(mixP(b, wr, i / 12), w1 + (w2 - w1) * (i / 12));
  const n = P.length, last = P[n - 1], e = v.at(L.e), el = P[mid + 1];
  let ux = last[0] - e[0], uy = last[1] - e[1]; const m = Math.hypot(ux, uy) || 1; ux /= m; uy /= m;
  const S: Sleeve = { front: [], svg: '', fore: '', upper: '', wrist: last, dir: [ux, uy], open: v.z(dir) / l, w: w2, elbow: el, far: (v.z(L.s) + v.z(L.e)) / 2 < -13, behind: v.z(L.h) < -12, z: (v.z(L.s) + v.z(L.e) + v.z(L.h)) / 3 };
  const more = o.more?.(S) ?? [], bent = mid + 5, fore = rope(P.slice(mid), W.slice(mid), false, bent - mid);
  S.fore = fore;
  // (the nearer the arm, the more of it lies over her; out at the side it comes from behind the waistcoat's edge)
  const near = Math.max(0, Math.min(1, ((v.z(L.s) + v.z(L.e)) / 2 + 13) / 26));
  let k0 = 4 + Math.round((mid - 4) * (1 - near)); while (k0 < mid && ln(P[k0], P[4]) < 15) k0++;
  S.front = [S.far ? fore : rope(P.slice(k0), W.slice(k0), false, bent - k0), ...more];
  // folds start where the cloth is pinched: inside the elbow, and under the arm
  const s2: P2 = P[0], A = Math.atan2(s2[1] - e[1], s2[0] - e[0]), B = Math.atan2(last[1] - e[1], last[0] - e[0]);
  let turn = B - A; while (turn > Math.PI) turn -= 2 * Math.PI; while (turn < -Math.PI) turn += 2 * Math.PI;
  const bend = Math.abs(turn), H = A + turn / 2, q = Math.min(26, w1 / Math.max(0.35, Math.sin(bend / 2))), c: P2 = [e[0] + Math.cos(H) * q, e[1] + Math.sin(H) * q];
  const g = H + Math.PI + 0.3, fold = !o.plain && bend < 2.4 && ln(s2, e) > 14 ? leaf(soften([[c[0] + Math.cos(H) * 26, c[1] + Math.sin(H) * 26], [c[0] + Math.cos(g) * w1 * 0.6, c[1] + Math.sin(g) * w1 * 0.6], [c[0] + Math.cos(g + 0.45) * w1 * 1.25, c[1] + Math.sin(g + 0.45) * w1 * 1.25]], 16), 5.4) : '';
  // (without it: only the pinch where the two halves meet inside the elbow, run out to a point towards it)
  const lu2 = ln(s2, e) || 1, ua: P2 = [(s2[0] - e[0]) / lu2, (s2[1] - e[1]) / lu2], q2 = Math.min(w1 * 3.6, w1 / Math.max(0.2, Math.sin(bend / 2)));
  const at = (h: number, a: number, b: number): P2 => [e[0] + Math.cos(H) * h + (ua[0] * a + ux * b) * w1, e[1] + Math.sin(H) * h + (ua[1] * a + uy * b) * w1], tip = Math.min(w1 * 1.05, q2 * 0.5);
  const pinch = o.plain && bend < 1.75 && bend > 0.9 ? poly(soften([at(q2, 3, 0.3), at(q2, 1.4, 0.05), at(tip + (q2 - tip) * 0.6, 0.45, 0), at(tip, 0, 0)], 9).concat(soften([at(tip, 0, 0), at(tip + (q2 - tip) * 0.5, 0, 0.42), at(q2, 0, 1), at(q2, 0.3, 1.6)], 9))) : '';
  if (S.open < -0.1) S.upper = rope(P.slice(0, mid - 3), W.slice(0, mid - 3), true);
  const all = rope(P, W, false, bent);
  S.svg = mass([all, ...more, o.hole], tone, { dx: o.sh?.[0] ?? -4.5, dy: o.sh?.[1] ?? -4, lit: o.lit, cast: [fold, pinch, ...(o.cast ?? [])] });
  return S;
}

/** The hand at a sleeve's end: open and lying on something, or (`fist`, `point` and the figure's others) its own shape.
 *  `on`: the body it rests on at the hip, its fingers forward along it. */
export function handOf(v: View, f: Fig, d: number, l: Limb, s: Sleeve, on?: Lathe): { svg: string; d: string[]; at: P2; ang: number } {
  const [ux, uy] = s.dir, W = s.wrist, side = d * (v.c < -0.05 ? -1 : 1), hip = l.hand === 'hip';
  let ang = l.ang ?? Math.atan2(uy, ux);
  if (hip && on) { const r = on.at(l.h[1]), g = Math.atan2(l.h[0] / r.a, l.h[2] / r.b) / (Math.PI / 180), x = v.at(on.pt(g * 0.3, l.h[1] + 7))[0] - v.at(l.h)[0]; ang = Math.atan2(7, x); }
  const wave = l.hand === 'wave', lie = !l.hand || hip || wave || l.hand === 'heart' || l.hand === 'rest' || l.hand === 'loose', at: P2 = lie ? [W[0] + ux * 6 + Math.cos(ang) * 13, W[1] + uy * 6 + Math.sin(ang) * 13] : v.at(l.h);
  if (!lie) return { svg: `<g transform="translate(${r2(at[0])} ${r2(at[1])}) scale(.9) translate(${r2(-at[0])} ${r2(-at[1])})">${COSTUME_KIT.hand(at[0], at[1], ang, f.skin, side, l.hand as 'fist')}</g>`, d: [], at, ang };
  const h = openHand(at, ang, f.skin, hip || l.hand === 'heart' ? (Math.cos(ang) > 0 ? -1 : 1) : ((Math.sin(ang) * side > 0 ? 1 : -1) as 1 | -1), l.hand === 'loose' ? { thumb: true, k: 1.12, curl: 0.2, spread: 0.55 } : { thumb: !hip, k: wave ? 1.1 : 1.06, curl: wave ? 0 : hip ? 0.38 : 0.3, spread: wave ? 1 : 0 });
  return { ...h, at, ang };
}
/** A hand closed round something thin: the back of the hand, then (in front of the thing) three thick fingers side by side
 *  over it and the thumb. `ax`: the way the thing runs, its far end; the fingers come over it from the hand's side. */
export function holdHand(at: P2, ang: number, ax: number, skin: number): { back: string; front: string; d: string[] } {
  // (the fingers cross it at a right angle, on whichever side goes with the arm; the thumb closes over them at the top)
  const [c, d] = COSTUME_KIT.skin[skin], t: Tone = { c, sh: d, op: 0.8 }, ux = Math.cos(ax), uy = Math.sin(ax), q = -uy * Math.cos(ang) + ux * Math.sin(ang) < 0 ? -1 : 1, px = -uy * q, py = ux * q;
  const T = (a: number, b: number): P2 => [at[0] + ux * a + px * b, at[1] + uy * a + py * b];
  const back = curve([T(-15, -9), T(-6, -13.5), T(6, -13.5), T(15, -10), T(17, 0), T(13, 8), T(0, 10), T(-13, 8), T(-17, 0)], true);
  const F = [-10.6, 0, 10.6].map((a, i) => rope([T(a * 0.92, -8), T(a, 0), T(a * 1.02, [7.6, 9.6, 8][i])], [6.4, 6.4, 6]));
  const thumb = rope(soften([T(15, -12), T(20, -5), T(16.5, 1.5), T(9, 3.5)], 5), Array.from({ length: 16 }, (_, i) => 5.9 - i * 0.05));
  const gaps = [-5.4, 5.4].map((a) => fill(leaf(Array.from({ length: 7 }, (_, j) => T(a, 13 - j * 1.9)), 2.7), d)).join('');
  // (the thumb: only the line where it lies on the forefinger, thin at both ends)
  const under = fill(leaf(soften([T(17.5, 6), T(11, 9.6), T(3.4, 7.4)], 8), 2.8, true), d);
  return { back: mass([back], t, { dx: -2, dy: -2.6 }), front: mass(F, t, { dx: -1.6, dy: -2.6, inner: gaps }) + fill(thumb, c) + under, d: [back, ...F, thumb] };
}
export interface Cuff { tone: Tone; /** Half its width at the sleeve and at its own edge, how far it stands out. */ w: [number, number]; long: number; trim: string; lining: string; /** The sleeve's own last band under it. */ band?: { tone: Tone; w: number; long: number } }
/** What ends a sleeve: its own band, a cuff standing out of it and the hand out of the cuff. A round opening seen at its
 *  own angle: facing us, the lining shows and the cuff lies over the sleeve. */
export function cuffHand(v: View, f: Fig, d: number, l: Limb, s: Sleeve, c: Cuff, on?: Lathe): { under: string; over: string; d: string[]; hand: string[]; at: P2 } {
  const [ux, uy] = s.dir, W = s.wrist, T = (a: number, w: number): P2 => [W[0] + ux * a - uy * w, W[1] + uy * a + ux * w], q = (p: P2) => `${r2(p[0])},${r2(p[1])}`;
  const bulge = (w: number) => -2 * s.open * w * 0.8, ring = (a: number, w: number, back = false) => `${back ? '' : `M${q(T(a, -w))}`}Q${q(T(a + bulge(w), 0))} ${q(T(a, back ? -w : w))}`;
  const band = (a: number, b: number, w0: number, w1: number) => `${ring(a, w0)}L${q(T(b, w1))}${ring(b, w1, true)}Z`;
  const mouth = (a: number, w: number) => poly(oval(0, 0, Math.abs(s.open) * w * 0.8, w, 40).map(([x, y]) => T(a + x, y)));
  const way = `M${q(T(0.5, -60))}L${q(T(0.5, -c.w[0]))}${ring(0.5, c.w[0], false).replace(/^M[^Q]*/, '')}L${q(T(0.5, 60))}L${q(T(120, 60))}L${q(T(120, -60))}Z`, faces = s.open > 0.04, h = handOf(v, f, d, l, s, on), b = c.band, from = b ? b.long - 1 : 0;
  const cuffD = band(from - 3, from + c.long, c.w[0], c.w[1]), bandD = b ? band(-1, b.long, b.w, b.w) : '';
  // (the hand comes out of the cuff, its wrist behind the cuff's near side)
  const inner = (faces ? fill(mouth(from + c.long, c.w[1]), c.lining) : '') + h.svg + mass([cuffD], c.tone, { dx: -2.6, dy: -2.6, cast: [shift2(bandD, ux * 3, uy * 3)] }) + line(ring(from + c.long - 1.2, c.w[1]), c.trim, 2.8);
  const own = b ? mass([bandD], b.tone, { dx: -3, dy: -2.6 }) : '';
  const D = [cuffD, bandD, ...(faces ? [mouth(from + c.long, c.w[1])] : []), ...h.d].filter(Boolean);
  return s.open > -0.1 ? { under: '', over: both([way], inner) + own, d: D, hand: h.d, at: h.at } : { under: both([way], inner), over: beside(s.upper, own), d: D, hand: h.d, at: h.at };
}
const shift2 = (d: string, x: number, y: number) => (d ? d.replace(/(-?[\d.]+),(-?[\d.]+)/g, (_, a, b) => `${r2(+a + x)},${r2(+b + y)}`) : '');

/** Cream cloth and gold: the same on every costume that has them. */
export const CREAM_CLOTH: Tone = { c: '#FFF4E0', sh: '#C77F86', op: 0.32 }, GOLD: Tone = { c: '#F0AE2C', sh: '#A24E12', op: 0.42 };
/** A five-petalled flower with two leaves, laid on a body. */
export function bloom(S: Lathe, v: View, t: number, y: number, r: number, c: string, eye: string, turn: number, leafC: string, off?: P2[]): string {
  if (S.face(t, y, v) < 0.1) return '';
  if (off?.length) { const p = v.at(S.pt(t, y)); if (off.some((q) => Math.hypot(q[0] - p[0], q[1] - p[1]) < r + 13)) return ''; }
  const lf = (a: number) => fill(S.decal(t, y, oval(r * 1.18 * Math.cos(a), r * 1.18 * Math.sin(a), r * 0.55, r * 0.27, 28, (a * 180) / Math.PI), v), leafC);
  return lf(0.5 + (turn % 3) * 0.5) + lf(2.9 + (turn % 3) * 0.5) + [0, 1, 2, 3, 4].map((k) => { const a = (k / 5) * 2 * Math.PI - Math.PI / 2 + (turn % 2) * 0.3; return fill(S.decal(t, y, oval(r * 0.56 * Math.cos(a), r * 0.56 * Math.sin(a), r * 0.45, r * 0.45, 30), v), c); }).join('') + fill(S.decal(t, y, oval(0, 0, r * 0.32, r * 0.32, 26), v), eye);
}
let uid = 0;
/** An arm where the body hides it: gone behind the body, back again in its armhole and wherever it lies in front. */
export function behindBody(a: { svg: string; hole: string; front: string[] }, body: string[]): string {
  const id = `ab${(++uid).toString(36)}`, w = (d: string, c: string) => (d ? `<path d="${d}" fill="${c}"/>` : '');
  return `<mask id="${id}" maskUnits="userSpaceOnUse" x="-260" y="-260" width="520" height="620"><rect x="-260" y="-260" width="520" height="620" fill="#fff"/>${body.map((d) => w(d, '#000')).join('')}${a.hole ? `<path d="${a.hole}" fill="#fff" stroke="#fff" stroke-width="1"/>` : ''}${a.front.map((d) => w(d, '#fff')).join('')}</mask><g mask="url(#${id})">${a.svg}</g>`;
}

/** What every costume's pose has: the body's stand, its height against its rest (pressed or stretched from the soles), a
 *  bow from the waist (0..1), the head. */
export interface StandPose { sq?: number; bow?: number; head?: HeadPose; post?: Posture; /** A picture, not a frame of a film: a flower that would peep out from under a hand is left out. */ still?: boolean }
/** The head's place on the body in this view: moved (x, y), tilted about the neck. */
export function headAt(f: Fig, v: View, o: StandPose): { x: number; y: number; t: number; a: number; tf: string } {
  const sq = o.sq ?? 1, G = f.body > 1 ? 183 : 216, hd = o.head ?? {}, side = v.s >= 0 ? 1 : -1, bow = o.bow ?? 0, a = bow * side * (5 + 9 * Math.abs(v.s));
  const x = (hd.x ?? 0) + v.stand(56)[0] * v.c * (f.body > 1 ? 0.817 : 1), y = (hd.y ?? 0) + (52 - G) * (sq - 1) + bow * 7 * Math.max(0, v.c), t = (hd.tilt ?? 0) + a * 0.7;
  return { x, y, t, a, tf: x || y || t ? `translate(0 ${r2(y)}) rotate(${r2(a)} 0 126) translate(${r2(x)} 0) rotate(${r2(t)} 0 56)` : '' };
}
/** The head's outline as it lies on a body in this view (a shade it throws), moved a little on. */
export function headShade(f: Fig, v: View, o: StandPose, dx: number, dy: number): string {
  const { x, y, t } = headAt(f, v, o), k = f.body > 1 ? 0.817 : 1, r = (t * Math.PI) / 180, P: P2[] = [];
  for (let i = 0; i <= 24; i++) { const a = Math.PI + (i / 24) * Math.PI; P.push([50 * Math.cos(a), -16 + 50 * Math.sin(a)]); }
  for (let i = 0; i <= 24; i++) { const a = (i / 24) * Math.PI, c = Math.cos(a), q = Math.sin(a); P.push([50 * Math.sign(c) * Math.abs(c) ** 0.8, 12 + 42 * q ** 0.8]); }
  return poly(P.map(([a, b]) => { const X = a * Math.cos(r) - (b - 56) * Math.sin(r) + x, Y = a * Math.sin(r) + (b - 56) * Math.cos(r) + 56 + y; return [(X + dx) / k, 52 + (Y + dy - 52) / k] as P2; }));
}
/** The parts put together in a pose: what stands under the waist, what bows over it, the head, a hand in front of it. */
export function posed(f: Fig, v: View, o: StandPose, far: string, low: string, top: string, head: string, over = '', ruff?: { far: string; mid: string; front: string }): string {
  const sq = o.sq ?? 1, G = f.body > 1 ? 183 : 216, h = headAt(f, v, o), down = (o.bow ?? 0) * 7 * Math.max(0, v.c), wrap = bodyFit(f).wrap;
  const R = (s: string) => (s && h.a ? `<g transform="translate(0 ${r2(down * 0.4)}) rotate(${r2(h.a)} 0 126)">${s}</g>` : s);
  const B = (s: string) => (sq === 1 || !s ? s : `<g transform="translate(0 ${G}) scale(${r2(1 / Math.sqrt(sq))} ${r2(sq)}) translate(0 ${-G})">${s}</g>`);
  const H = (s: string) => (s && h.tf ? `<g transform="${h.tf}">${s}</g>` : s);
  // (`ruff`: something round the neck lies over the head's lower part, and a part of the head over that)
  return H(ruff?.far ?? '') + B(wrap(R(far) + low + R(top))) + H(head) + (ruff ? B(wrap(R(ruff.mid))) + H(ruff.front) : '') + (over ? B(wrap(R(over))) : '');
}
