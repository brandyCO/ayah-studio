// The Kurdish dress on the bones (the woman's and the girl's half of `kurdish`): a long dress strewn with flowers under a
// short red waistcoat, a belt of gold, sleeves that fall in long points from the wrist, a flowered roll round the brow
// with gold drops. The woman: a warm hostess who is proud of all that cloth until it takes her round with it. Her opening:
// the flowered roll comes in by itself like a hoop, and she after it. The girl: turns until the world turns.
import { Egg, Lathe, View, curve, fill, inside, leaf, line, mass, oval, poly, shift, soften, tube, type P2, type P3, type Tone } from '../../costume3d';
import { CREAM_CLOTH, GOLD, HEAD_D, bloom, headOf, type Fig } from '../common';
import { KURD, SHOE } from '../kurdish';
import { BELT, ROLL, Skirt, TOP, VEST, VESTX, roll } from '../kurdishDress';
import { HEAD, deepLathe, type Art, type Costume, type Kit, type Move, type Now, type Piece, type Pose } from '../kit/build';
import { Frame, flat, mix, soft, type Stance, type SuitPose } from '../kit/frame';
import { leads } from '../kit/mover';
import { bareDeep, bareFace, clothCuff, footAt, legTube, n2 as n, ripples, settles } from '../kit/parts';
import { mat, place, type V3 } from '../../rig/skeleton';

export const L = KURD.blue, CREAM = { ...CREAM_CLOTH, hi: '#FFFFFF' }, DEEP = '#B9742A', LINING = L.sash;

// ---------- the dress
/** The skirt: deep folds, a woven border along its hem, one row of large flowers; her hem goes up and out as it fills (`puff`) and trails (`sway`). */
function skirt(v: View, S: Skirt): string {
  const W = 7, bow = (y: number, k: number) => (th: number) => y + k * Math.cos(((th + v.deg) * Math.PI) / 180), wave = (y: number, k = 3) => (th: number) => bow(y, 3.5)(th) + k * Math.cos((th * Math.PI * W) / 180);
  const hem = S.outline(v, 106, wave(204)), under = S.outline(v, 188, wave(210, 3.4)), belt = BELT.outline(v, bow(103, 2), bow(117, 2.6)), folds: string[] = []; let on = '';
  for (let i = 0; i < W; i++) { const t = ((i + 0.5) * 360) / W - 180, long = i % 2; folds.push(S.fold([[t, 207], [t - 1, 186], [t - 3, long ? 146 : 160]], v, 7.6), S.fold([[t + 23, 112], [t + 24, 128], [t + 27, long ? 146 : 153]], v, 5.8)); }
  for (let i = 0; i < W; i++) { const t = (i * 360) / W - 180, big = i % 2; on += bloom(S, v, t, big ? 168 : 164, big ? 12 : 11, big ? L.sash.c : L.petals[1], big ? L.petals[0] : L.sash.c, i, L.petals[2]); }
  const border = fill(S.outline(v, wave(186), wave(200)), L.sash.c) + line(S.ring(wave(186), v), L.stitch, 3) + line(S.ring(wave(200.6), v), L.stitch, 3) + Array.from({ length: 19 }, (_, i) => (i * 360) / 19 - 180).map((t) => fill(S.decal(t, wave(193.2)(t), [[0, -4.4], [4.4, 0], [0, 4.4], [-4.4, 0]], v), L.petals[1])).join('');
  return mass([under], CREAM, { dx: -13, dy: -2, cast: [shift(hem, 1, 2.5)] }) + mass([hem], L.suit, { dx: -17, dy: -5, over: on + border, cast: [...folds, shift(belt, -4, 7), shift(belt, 4, 7)] });
}
const gap = (s: number): P2[] => [[25 * s, 50], [22 * s, 70], [15 * s, 90], [9 * s, 112]];
/** Her bodice with its golden edge, the red waistcoat open over it. `cape`: what falls on it from above. */
function bodice(v: View, cape: string[]): string {
  const vee = soften([[-36, 48], [-29, 68], [-16, 80], [0, 86], [16, 80], [29, 68], [36, 48]], 6), open = VESTX.patch([...gap(1), ...gap(-1).reverse()], v);
  const body = mass([TOP.outline(v, 52, 118)], L.suit, { dx: -6, dy: -4, cast: cape, over: line(TOP.line(vee, v), L.stitch, 3) }) + mass([TOP.patch(vee.map(([t, y]) => [t * 0.98, y - 0.8] as P2), v)], CREAM, { dx: 0, dy: 0, cast: cape });
  const rim = [1, -1].map((s) => line(VESTX.line(soften(gap(s)), v), L.stitch, 6.4)).join(''), motif = bloom(VEST, v, 180, 80, 9, L.petals[0], L.sash.c, 0, L.stitch), low = line(VEST.ring((t) => 104 + 2 * Math.cos(((t + v.deg) * Math.PI) / 180), v), L.stitch, 3);
  return body + mass([VEST.outline(v, 53, 106)], L.sash, { dx: -10, dy: -5, cut: open || undefined, over: rim + motif + low, cast: cape });
}
/** A belt of gold: medallions, a great one in front, small drops under it. */
function belt(v: View): string {
  const M = 13, on: string[] = []; let coins = ''; const bow = (y: number, k: number) => (th: number) => y + k * Math.cos(((th + v.deg) * Math.PI) / 180), d = BELT.outline(v, bow(103, 2), bow(117, 2.6));
  for (let i = 0; i < M; i++) {
    const t = (i * 360) / M, big = i === 0, r = big ? 11.5 : 6, y = bow(110, 2.3)(t), at = (rr: number, dx = 0) => fill(BELT.decal(t, y, oval(dx, dx, rr, rr, 40), v), '');
    if (big && BELT.face(0, 110, v) < 0.14) continue; const o = (rr: number, c: string, dx = 0) => at(rr, dx).replace('fill=""', `fill="${c}"`);
    if (big) { on.push(BELT.decal(t, y, oval(0, 0, r, r, 48), v)); coins += o(r, '#FFD65C') + o(r * 0.62, L.sash.c) + o(r * 0.2, '#FF9AA0', -2); } else if (Math.abs(((t + 180) % 360) - 180) > 20) coins += o(r, '#FFD65C') + o(r * 0.45, DEEP);
    const q = t + 180 / M, k = BELT.face(q, 118, v); if (k > 0.2) { const p = v.at(BELT.pt(q, bow(118, 2.6)(q))); on.push(poly(oval(p[0], p[1] + 2.6, 3.6 * Math.max(0.45, k), 4.6, 28))); }
  }
  return mass([d, ...on], { ...GOLD, hi: '#FFDF8A' }, { dx: -6, dy: -3, over: coins });
}
/** A sleeve that falls in a long point: `lining` inside its mouth (behind the hand), `cloth` over it. */
function bell(k: Kit, i: 0 | 1): [Piece, Piece] {
  const q = k.F.k, [, e, w] = k.F.arms[i], a = Math.atan2(w[1] - e[1], w[0] - e[0]), ux = Math.cos(a), uy = Math.sin(a), side = uy * Math.sign(ux || 1) > 0.72 ? Math.sign(ux || 1) : 0; let nx = -uy, ny = ux; if (ny < 0 && !side) { nx = -nx; ny = -ny; }
  const at = (l: number, c: number): P2 => [w[0] + (ux * l + nx * c) * q, w[1] + (uy * l + ny * c) * q], T: P2 = [w[0] + (ux * -2 + nx * 6) * q, w[1] + 74 * q], fl = Math.min(1, Math.hypot(w[0] - e[0], w[1] - e[1]) / (38 * q)), back = at(-38 * fl, 12), top = at(1, -14.5);
  const out: P2[] = [back, at(-20 * fl, 20), [mix(back[0], T[0], 0.5) - ux * 4 * q, mix(back[1], T[1], 0.5) + 6 * q], [mix(back[0], T[0], 0.86), mix(back[1], T[1], 0.9) + 2 * q], T], mouth = (b: number): P2[] => [T, [T[0] + ux * b * 0.62 + 2, T[1] - 22 * q], at(b * 0.95, 18), at(b, 2), top];
  const cloth = poly([...soften([...out], 8), ...soften(mouth(4 * q), 8), ...soften([top, at(-16 * fl, -15.5), at(-34 * fl, -16)], 5), at(-38 * fl, 0)]), lip = curve(mouth(4 * q)), lining = poly([...soften(mouth(4 * q), 8), ...soften(mouth(25 * q), 8).reverse()]), on = `bell${i}`;
  const F = k.F, hold = (p: V3) => { const c = (p[0] - w[0]) * nx + (p[1] - w[1]) * ny, s = soft((c - 4 * q) / (22 * q)); return [[`fore${i}`, 1 - s] as [string, number], ...F.onChain(on, p).map(([b, x]): [string, number] => [b, x * s])]; };
  return [{ name: `lining${i}`, svg: mass([lining], LINING, { dx: -3, dy: -14 }) + line(curve(mouth(25 * q)), L.stitch, 3), on: hold, cell: 6, placed: true }, { name: `bell${i}`, svg: mass([cloth], L.sleeve, { dx: 0, dy: 0, hi: 0, cast: [poly([...soften([at(-41 * fl, 6.6), at(-24 * fl, 9.5), [mix(back[0], T[0], 0.5) + 5 * q, mix(back[1], T[1], 0.5) - 3 * q], [T[0], T[1] - 4 * q]], 7), T, [back[0] - 14 * q, T[1]], at(-46 * fl, 22)])] }) + line(lip, L.stitch, 3.2), on: hold, cell: 6, placed: true }];
}
/** Something that hangs from a wrist: down from it, whichever way the arm points. */
const bellChain = (F: Frame, i: 0 | 1) => { const [, e, w] = F.arms[i], a = Math.atan2(w[1] - e[1], w[0] - e[0]), x = w[0] - Math.cos(a) * 4 * F.k, q = F.k; return { on: `fore${i}`, s: { pts: [6, 23, 41, 58, 76].map((y): V3 => [x, w[1] + y * q, 0]), firm: [13, 9] as [number, number], keep: 0.4, most: 0.8, weight: 700, hangs: true } }; };

/** White knitted shoes, only their toes seen under the hem. */
function shoe(k: Kit, i: 0 | 1): Piece {
  const v = k.F.view, H = k.F.pose, a = H.legs[i][2], yaw = (i ? 1 : -1) * (H.feet?.[i].yaw ?? 10), P = footAt([a[0], a[1], a[2]], yaw, k.F.stance.ball ?? 17), e = new Egg(P(0, 205.5, 12), [18, 10.5, 28], -5, yaw);
  return k.foot(i, mass([new Egg(P(0, 211.6, 12), [18.6, 4.2, 29], 0, yaw).outline(v)], { c: DEEP, sh: '#5E1F14', op: 0.4 }, { dx: -4, dy: -1 }) + mass([e.outline(v)], { ...SHOE, hi: '#FFFFFF' }, { dx: -5, dy: -4, over: line(e.line([0, -0.62, 0.72], [[-13, 5], [-7, 1.4], [0, 0], [7, 1.4], [13, 5]], v), L.sash.c, 3) }));
}

// ---------- the head: a cream scarf round her face, wound under her chin into the neck of the dress; its long end hangs behind
const SHELL = new Lathe([[-72, 0, 0], [-68, 25, 26, 0, -2], [-54, 46, 48, 0, -2], [-30, 57, 57, 0, -2], [0, 58, 56, 0, -2], [24, 56, 53, 0, -1], [40, 50.5, 47], [52, 41, 39], [60, 30, 29], [64, 18, 17], [65.5, 0, 0]]);
const OPEN = oval(0, 5, 41, 43, 80), RIM = OPEN.map(([x, y]) => [(Math.asin(Math.max(-1, Math.min(1, x / SHELL.at(y).a))) * 180) / Math.PI, y] as P2);
const NECK = new Lathe([[40, 30, 28], [56, 29, 27], [70, 32, 29], [88, 36, 33]]);
function scarf(v: View, R: string): { well: string; svg: string; hole: string; shade: string } {
  const hole = SHELL.patch(RIM, v), loop = RIM.map(([t, y]) => { const p = SHELL.pt(t, y); return [v.x(p), y] as P2; }), cloth = SHELL.outline(v);
  const folds = [[[-66, -16], [-66, 16], [-52, 40], [-20, 55], [8, 60]], [[62, 30], [44, 46], [16, 55]], [[104, 2], [98, 30], [78, 52]], [[-118, 0], [-112, 30], [-92, 52]], [[150, -14], [158, 18], [150, 50]], [[214, -18], [206, 14], [214, 48]]].map((p, i) => SHELL.fold(p as P2[], v, i ? 5 : 5.8, true));
  return { well: fill(curve(loop, true), '#D9A48F'), hole, svg: mass([cloth], CREAM, { dx: -9, dy: -7, cut: v.c > -0.3 ? hole : undefined, cast: folds }), shade: inside(cloth, `<path fill-rule="evenodd" d="${shift(R, 1, 7)}" fill="${CREAM.sh}" opacity=".32"/>`) };
}
const neckArt = (v: View, over = shift(SHELL.outline(v), 2, 8)) => mass([NECK.outline(v)], CREAM, { dx: -7, dy: 0, hi: 0, cast: [over, NECK.fold([[-60, 64], [-20, 74], [30, 70]], v, 4.4, true)] });
/** The scarf's long end behind her: a woven border, a few tassels. `P`: its middle from her head down; `w`: half its width, above and below. */
function veil(P: P2[], w: [number, number]): string {
  const m = P.length - 1, Q = soften(P, 6), N = Q.length - 1, side = (e: number) => Q.map(([x, y], i): P2 => [x + e * mix(w[0], w[1], soft((i / N) * 1.3)), y]), [bx, by] = P[m], tuft = [-0.86, -0.43, 0, 0.43, 0.86].map((e) => `M${n(bx + e * w[1])},${n(by - 2)}l${n(e * 2)},11`).join('');
  const fold = [-0.55, 0.05, 0.6].map((e, i) => leaf(soften(P.slice(1).map(([x, y], j): P2 => [x + e * mix(w[0], w[1], j / m) * (1 + 0.1 * Math.sin(j + i)), y]), 5), 6.4)), at = (y: number, c: string, h: number) => line(`M${n(bx - w[1] - 2)},${n(by - y)}H${n(bx + w[1] + 2)}`, c, h);
  return line(tuft, L.stitch, 4.4) + mass([poly([...side(-1), ...side(1).reverse()])], { ...CREAM, c: '#F6E7CF' }, { dx: -9, dy: 0, hi: 0, cast: fold, over: at(13, L.sash.c, 9) + at(19, L.stitch, 2.6) + at(7, L.stitch, 2.6) });
}
const faceUnder = (hole: string, R: string) => `<g opacity=".25"><path fill-rule="evenodd" d="M-200,-200H200V200H-200Z${shift(hole, 3, 6)}" fill="#7A2E3A"/>${R ? fill(shift(R, 1, 8), '#7A2E3A') : ''}</g>`;
/** The gold drops along the roll's lower edge swing when her head does. */
const swings = (by: string, y0: number) => ({ by, d: (_: V3, _x: number, y: number): V3 => [(y - y0) * 0.9, 0, 0] });

/** A flower lying flat, two leaves under it; `k`: which of the cloth's colours. */
export const posy = (x: number, y: number, r: number, k: number, a = 0) => [0.6, 3.5].map((q) => fill(poly(oval(x + r * 1.15 * Math.cos(a + q), y + r * 1.15 * Math.sin(a + q), r * 0.6, r * 0.36, 24, ((a + q) * 180) / Math.PI)), k === 2 ? L.petals[0] : L.petals[2])).join('') + [0, 1, 2, 3, 4].map((j) => { const b = a + (j / 5) * 2 * Math.PI; return fill(poly(oval(x + r * 0.56 * Math.cos(b), y + r * 0.56 * Math.sin(b), r * 0.47, r * 0.47, 24)), k === 3 ? L.sash.c : L.petals[k]); }).join('') + fill(poly(oval(x, y, r * 0.34, r * 0.34, 20)), k ? L.petals[0] : L.sash.c);
/** The roll as a hoop: seen from its side, all its flowers round it. */
const HOOP = ((): string => {
  const R = 44, w = 15, ring = `${poly(oval(0, 0, R + w, R + w, 90))}${poly(oval(0, 0, R - w, R - w, 80).reverse())}`; let on = ''; const casts: string[] = [];
  for (let i = 0; i < 9; i++) { const a = (i / 9) * 2 * Math.PI, x = R * Math.cos(a), y = R * Math.sin(a); on += posy(x, y, 9.6, i % 3, a); const b = a + Math.PI / 9; casts.push(leaf([[(R - w) * Math.cos(b), (R - w) * Math.sin(b)], [R * Math.cos(b + 0.06), R * Math.sin(b + 0.06)], [(R + w) * Math.cos(b + 0.02), (R + w) * Math.sin(b + 0.02)]], 4.4)); }
  return mass([ring], L.sash, { dx: 0, dy: 0, hi: 0, over: on, cast: casts });
})();

// ---------- the butterfly: it takes her flowers for a garden
const WING = (d: 1 | -1) => { const at = (P: P2[]) => P.map(([x, y]): P2 => [x * d, y]), up = curve(at([[0, 1], [5, -9], [15, -17], [22, -14], [20, -4], [10, 3]]), true), low = curve(at([[0, 1], [10, 3], [16, 7], [14, 15], [7, 16], [1, 7]]), true); return mass([low], { c: '#FF9E3D', sh: '#D96A1F', op: 0.6, hi: '#FFBE6B' }, { dx: -2, dy: -2 }) + mass([up], { c: '#FFC83A', sh: '#EE8E1E', op: 0.6, hi: '#FFE382' }, { dx: -3 * d, dy: -3, over: fill(poly(oval(15 * d, -10.5, 3.2, 3.6, 20)), '#7A2E3A') + fill(poly(oval(10 * d, 9.5, 2.4, 2.4, 18)), '#FFF3D6') }); };
const FEELERS = line('M-1,-9Q-3,-17 -8,-19M1,-9Q3,-17 8,-19', '#4A1626', 1.7) + fill(poly(oval(0, 0, 2.5, 9.5, 24)), '#4A1626') + fill(poly(oval(0, -9, 3, 3, 18)), '#4A1626');
const FLY: V3 = [0, -150, 0], BIG = 1.55;

// ---------- the woman
/** Her moments; the opening's come before `O`. */
const O = 3.5, LOOP = 8.3, W = { stop: 1.2, flick: 1.62, land: 2.44, tada: 2.74, home: 3.08, feel: O + 0.95, left: O + 1.35, right: O + 2.0, off: O + 2.75, sits: O + 3.65, near: O + 4.5, nose: O + 5.45, tickle: O + 6.05, free: O + 6.55, rest: O + 7.25 };
const RUN: Pose = { roll: 11, bend: 3, bend2: 2, py: 2, hr: 4, hy: 16, hp: -4, hx: 5, pin0: 0, a0: 150, u0: 46, b0: 565, f0: 44, w0: 0, a1: 4, u1: 50, b1: 352, f1: 52, w1: 6, s0: 2, s1: -5, life: 0, puff: 0.25 };
const womanBeats: Move[] = [
  { at: 0.001, in: 0.02, feel: 'soft', to: RUN },
  // (she has caught up with it: a stop, a look, a toe under it)
  { at: W.stop - 0.08, in: 0.16, feel: 'pop', to: { roll: -9, bend: -4, bend2: -2, py: 7, hr: -5, hy: 14, hp: -7, hx: 3, a0: 168, b0: 574, a1: 26, b1: 332, f1: 46, w1: 0, press: 0.02, puff: 0.1 } },
  { at: W.flick - 0.2, in: 0.18, feel: 'soft', to: { px: -9, py: 13, roll: -4, bend: 5, bend2: 5, hr: 2, hp: -11, hh: 4, x1: -8, a0: 150, b0: 480, a1: 48, b1: 374, tall: 0.95 } },
  { at: W.flick - 0.03, in: 0.1, feel: 'snap', to: { px: -13, py: -3, roll: -10, bend: -5, bend2: -4, tall: 1.06, x1: 38, y1: -40, heel1: -18, hr: -6, hy: 12, hp: 10, hh: -3, s0: -6, s1: -6, a0: 188, u0: 52, b0: 510, f0: 48, a1: -6, u1: 52, b1: 384, f1: 48, puff: 0.7 } },
  { at: W.flick + 0.26, in: 0.24, feel: 'soft', to: { px: 3, py: 6, roll: 2, bend: -3, bend2: -4, x1: 0, y1: 0, heel1: 0, hr: 3, hy: 4, hp: 17, hh: 0, a0: 176, b0: 574, a1: 12, b1: 326, puff: 0.15, tall: 1 } },
  { at: W.flick + 0.52, in: 0.2, feel: 'soft', to: { px: -4, roll: -2, hr: -2, hy: 0, a0: 184, a1: 2, b1: 316, py: 2 } },
  { at: W.land, in: 0.07, feel: 'pop', to: { py: 15, press: 0.05, tall: 0.93, hh: 8, hp: -3, s0: -9, s1: -9, puff: 0.5, a0: 196, b0: 590, a1: -8, b1: 310, cap: 0 } },
  { at: W.land + 0.09, in: 0.11, feel: 'soft', to: { cap: 15, capr: -7 } }, { at: W.land + 0.23, in: 0.1, feel: 'snap', to: { cap: 0, capr: 0 } },
  { at: W.tada, in: 0.22, feel: 'pop', to: { py: -5, press: -0.02, tall: 1.05, bend: -3, bend2: -3, hh: -3, hr: 5, hy: 2, hp: 5, s0: -6, s1: -6, a0: 190, u0: 56, b0: 582, f0: 54, w0: 6, a1: -10, u1: 54, b1: 314, f1: 56, w1: -8, heel0: 14, heel1: 14, puff: 0.35, wave: 0.7, cheek: 0.4 } },
  { at: W.home, in: 0.34, feel: 'pop', to: 'rest', lag: { pin0: 0.02, wave: 0.1 } },
  // (something is up there; whichever way she looks, it is not where she looks)
  { at: W.feel, in: 0.3, feel: 'soft', to: { hp: 9, hr: -3, hy: 2, hh: -2, bend2: -2, a1: 42, b1: 336, f1: 44 } },
  { at: W.left, in: 0.24, feel: 'pop', to: { hy: -9, hr: -13, hp: 7, bend: -4, bend2: -3, roll: -2, px: -4 }, lag: leads(0, 0.06, 0.08) },
  { at: W.right, in: 0.3, feel: 'pop', to: { hy: 26, hr: 11, hp: 7, bend: 4, bend2: 3, roll: 2, px: 5 }, lag: leads(0, 0.06, 0.08) },
  // (off it flies, past her nose; a finger for it to sit on)
  { at: W.off, in: 0.26, feel: 'soft', to: { hy: 8, hr: -2, hp: 2, bend: -5, bend2: -4, px: -5, roll: -2, s0: -3, s1: -3, a1: 30, b1: 320 } },
  { at: W.off + 0.45, in: 0.36, feel: 'soft', to: { hy: 17, hr: 5, hp: 0, px: 2, bend: 1, bend2: 1, roll: 0, s1: -5, a1: 8, u1: 50, b1: 310, f1: 46, w1: 16 } },
  { at: W.sits, in: 0.1, feel: 'pop', to: { b1: 317, a1: 11 } }, { at: W.sits + 0.12, in: 0.3, feel: 'soft', to: { b1: 310, a1: 8 } },
  // (not a breath)
  { at: W.sits + 0.3, in: 0.4, feel: 'soft', to: { tall: 1.045, s0: -7, s1: -9, hh: 1, life: 0.35, cheek: 0.5, wide: 0.15 } },
  { at: W.near, in: 0.6, feel: 'soft', to: { a1: 22, u1: 46, b1: 291, f1: 48, w1: 0, hx: 4, hr: 9, hy: 15, bend2: 4, px: 5 } },
  { at: W.nose - 0.08, in: 0.12, feel: 'pop', to: { hy: 4, hr: -1, hp: 5, hx: -3, hh: 4, bend: -3, bend2: -2, px: -3, s0: -11, s1: -11, tall: 1.03, pin0: 0, a0: 158, u0: 50, b0: 554, f0: 44, w0: -14, a1: 26, u1: 48, b1: 338, f1: 48, w1: -10, cheek: 0, wide: -0.2 } },
  { at: W.tickle, in: 0.2, feel: 'soft', to: { hp: -4, hh: 6, cheek: 1, tall: 0.98, py: 5, s0: -13, s1: -13 } },
  { at: W.free, in: 0.2, feel: 'pop', to: { hp: 12, hr: -5, hx: 0, hh: -3, py: -3, px: -2, bend: -5, bend2: -4, tall: 1.04, s0: -5, s1: -5, a0: 176, b0: 586, w0: 0, a1: 10, b1: 312, w1: 0, puff: 0.3, wave: 0.5, wide: 0.2, cheek: 0.5 } },
  { at: W.rest, in: 0.4, feel: 'soft', to: 'rest', lag: { pin0: 0.04, wave: 0.1 } },
];
/** Along the floor: it comes in fast and settles before her. */
const hoopAt = (t: number) => { const u = Math.min(1, t / 1.12); return 82 - 400 * (1 - u) ** 1.8; };
const turnedBy = (m: ArrayLike<number>, deg: number) => { const c = Math.cos((deg * Math.PI) / 180), s = Math.sin((deg * Math.PI) / 180), q = Array.from({ length: 9 }, (_, i) => m[i]); return [0, 1, 2].flatMap((r) => [q[r * 3] * c + q[r * 3 + 1] * s, -q[r * 3] * s + q[r * 3 + 1] * c, q[r * 3 + 2]]); };
/** (Whatever flutters by itself does so a whole number of times a round.) */
const HZ = (2 * Math.PI) / LOOP;
/** Where the butterfly is: after the hoop, on her flowers, on her finger, on her nose. */
function butterfly({ t, P, F, C, now }: Now, _u: number | null, hoop: V3) {
  const on = (b: string, at: V3): V3 => place(P[b], F.rests[b], at), top = on('crown', [30, -77, 8]), [, , w] = F.arms[1], d = (F.pose.arms[1], Math.atan2(w[1] - F.arms[1][1][1], w[0] - F.arms[1][1][0])), tip = on('hand1', [w[0] + Math.cos(d - 0.12) * 47, w[1] + Math.sin(d - 0.12) * 47, 0]), hand: V3 = [tip[0] + 1, tip[1] - 17, 0], nose = on('head', [17, 7, 52]);
  const way = (a: V3, c1: V3, c2: V3, b: V3, u: number): V3 => { const v = 1 - u; return [0, 1, 2].map((i) => v * v * v * a[i] + 3 * v * v * u * c1[i] + 3 * v * u * u * c2[i] + u * u * u * b[i]) as V3; };
  const add = (a: V3, x: number, y: number): V3 => [a[0] + x, a[1] + y, 0], over = add(hoop, 26 + 20 * Math.sin(now * 4), -92 + 16 * Math.sin(now * 5.3)), run = (from: number, to: number) => (t - from) / (to - from);
  let at = top, air = 0, u: number;
  if (t < W.land) { at = over; air = 1; if (t > W.stop) { u = soft(run(W.stop, W.flick + 0.3)); at = way(over, over, [120, -60, 0], [116, -40, 0], u); at = [mix(over[0], 116 + 8 * Math.sin(now * 4), u), mix(over[1], -46 + 8 * Math.sin(now * 5), u), 0]; } }
  else if (t < W.home + 0.2) { u = soft(run(W.land, W.home + 0.2)); at = way([116 + 8 * Math.sin(now * 4), -46 + 8 * Math.sin(now * 5), 0], [120, -150, 0], add(top, 30, -50), top, u); air = Math.min(1, (1 - u) * 5); }
  else if (t >= W.off && t < W.sits) { u = run(W.off, W.sits); u = mix(u, soft(u), 0.6); at = way(top, add(top, 10, -70), add(hand, -70, 40), hand, u); air = Math.min(1, u * 8, (1 - u) * 6); }
  else if (t >= W.sits && t < W.nose - 0.24) at = hand;
  else if (t >= W.nose - 0.24 && t < W.nose) { u = soft(run(W.nose - 0.24, W.nose)); at = way(hand, add(hand, -8, -26), add(nose, 14, -34), nose, u); air = Math.min(1, u * 8, (1 - u) * 6); }
  else if (t >= W.nose && t < W.free) at = nose;
  else if (t >= W.free && t < W.rest + 0.3) { u = soft(run(W.free, W.rest + 0.3)); at = way(nose, add(nose, 86, -40), add(top, 80, -84), top, u); air = Math.min(1, u * 9, (1 - u) * 6); }
  const beat = air > 0.02 ? 0.22 + 0.78 * Math.abs(Math.sin(now * 36 * HZ)) : t >= W.nose && t < W.free ? 0.3 + 0.16 * Math.sin(now * 7 * HZ) ** 2 : 0.5 + 0.42 * Math.cos(now * 3 * HZ) ** 3, lean = ((air > 0 ? 6 * Math.sin(now * 8 * HZ) : t >= W.sits && t < W.nose ? 12 : F.tilt + C.hr) * Math.PI) / 180, c = Math.cos(lean), s = Math.sin(lean), o: V3 = [at[0] + air * 4 * Math.sin(now * 17 * HZ), at[1] + air * 5 * Math.sin(now * 36 * HZ + 1), 0];
  P.fly = mat([c, -s, 0, s, c, 0, 0, 0, 1], o); for (const i of [0, 1]) P[`wing${i}`] = mat([c * beat, -s, 0, s * beat, c, 0, 0, 0, 1], o);
}
const WOMAN: Stance<SuitPose> = { deg: -20, pose: {
  still: true, xp: 'happy', post: { hip: -13, chest: 5, hips: 0.09, shoulders: -0.12 },
  arms: [{ s: [-39, 84, 0], e: [-92, 104, -16], h: [-52, 116, 16], hand: 'hip' }, { s: [39, 84, 0], e: [82, 104, 0], h: [126, 74, 24] }],
  legs: [[[-16, 138, 0], [-20, 168, 8], [-24, 199, 10]], [[16, 138, 0], [22, 168, 10], [26, 199, 12]]], feet: [{ yaw: 16 }, { yaw: 24 }],
  head: { turn: 28, tilt: 7, gaze: [0.2, 0] },
} };
const HIPS: P3 = [0, 118, 0];

/** The same dress for both of them. */
export function dressed(f: Fig, F: Frame, k: Kit, o: { floor?: number; /** Sleeves gathered at the wrist, no scarf (the girl). */ plain?: boolean; skirt?: Skirt; morph?: Art['morph']; cape?: string[]; /** Wide trousers under it, seen when it flies up (while the param `legs` is 1). */ legs?: Tone } = {}): Piece[] {
  const v = F.view, S = o.skirt ?? new Skirt(0, 0), W: [number, number, number] = [17, 16, 13.5], near = F.near, far = F.far, [[cx]] = F.body(HIPS), cape = o.cape ?? [shift(SHELL.outline(F.home), v.stand(60)[0], 9)], down = settles(k, 112, 206), waves = ripples(k, 124, 206, 3, 7);
  const [[, y0], [, y1]] = F.body([0, 106, 0], [0, 140, 0]), [[, a], [, b]] = F.body([0, 112, 0], [0, 206, 0]);
  const skirtOn = (p: V3) => { const u = soft((p[1] - y0) / (y1 - y0)); return [...F.trunk(p[1]).map(([q, w]): [string, number] => [q, w * (1 - u)]), ...F.onChain('skirt', p).map(([q, w]): [string, number] => [q, w * u])]; };
  // (the waistcoat's armhole lies over the sleeve's round top, so the sleeve comes out from under it)
  const strap = (i: 0 | 1): Piece => { const d = i ? 1 : -1, hole = VESTX.patch(oval(92 * d, 88, 42, 30, 72), v), keep = VESTX.patch([[74 * d, 46], [18 * d, 46], [18 * d, 112], [74 * d, 112]], v), rim = VEST.line([...oval(92 * d, 88, 42, 30, 72), [92 * d + 42, 88]] as P2[], v); return { name: `strap${i}`, svg: inside(keep, mass([VEST.outline(v, 53, 106)], L.sash, { dx: -10, dy: -5, cut: hole || undefined, cast: cape, over: [1, -1].map((g) => line(VESTX.line(soften(gap(g)), v), L.stitch, 6.4)).join('') }) + inside(VEST.outline(v, 51, 108), line(rim, L.stitch, 5))), on: (p) => F.trunk(p[1]), deep: deepLathe(TOP, v), cell: 9, morph: [k.breath()] }; };
  const bells = o.plain ? [[], []] : [bell(k, 0), bell(k, 1)], cuff = (i: 0 | 1) => clothCuff(k, i, o.plain ? { tone: CREAM, trim: L.stitch, w: [12, 14.4], long: 9, band: { tone: L.sash, w: 15, long: 8 } } : { tone: CREAM, trim: L.stitch, w: [11.5, 12.8], long: 14 });
  const arm = (i: 0 | 1): Piece[] => [...bells[i].slice(0, 1), ...k.hand(i, { shapes: {} }), cuff(i), k.arm(i, W, L.sleeve), strap(i), k.arm(i, W, L.sleeve, { name: `over${i}`, from: 0.36, when: { by: `cross${i}`, is: 1 } }), ...bells[i].slice(1)];
  const tubes = legTube([22, 22, 21, 19, 17]), under = (i: 0 | 1, tone: Tone): Piece => ({ name: `leg${i}`, svg: mass([tube(tubes.pts(F.pose.legs[i]), tubes.w, v, 9)], tone, { dx: -8, dy: -3 }), on: (p) => F.leg(i, p[0], p[1]), cell: 7, when: { by: 'legs', is: 1 } });
  return [
    ...k.floor({ rx: o.floor ?? 88 }), ...(o.plain ? [] : [k.hang('veil', veil(veilLine(F).map(([x, y]) => [x, y] as P2), [38, 60]), { cell: 10, placed: true })]),
    ...[far, near].flatMap((i): Piece[] => [...(o.legs ? [under(i, o.legs)] : []), shoe(k, i)]),
    { name: 'skirt', svg: skirt(v, S), on: skirtOn, deep: deepLathe(SKIRT_DEEP, v), cell: 8, morph: [{ by: 'puff', d: (p: V3): V3 => { const u = Math.max(0, (p[1] - a) / (b - a)); return [(p[0] - cx) * 0.42 * soft(u * 0.9), -20 * F.k * u * u, 0]; } }, down, ...waves, ...(o.morph ?? [])] },
    { name: 'neck', svg: neckArt(v, o.cape?.[0]), on: (p) => { const u = soft((p[1] - 50) / 26); return [['neck', 1 - u], ['chest', u]]; }, deep: deepLathe(NECK, v), cell: 9 },
    { name: 'bodice', svg: bodice(v, cape), on: (p) => F.trunk(p[1]), deep: deepLathe(TOP, v), cell: 9, morph: [k.breath()] },
    { name: 'belt', svg: belt(v), on: (p) => F.trunk(p[1]), deep: deepLathe(BELT, v), cell: 9, morph: [k.breath(0.015)] },
    ...arm(far), ...arm(near),
    HEAD,
  ];
}
const veilLine = (F: Frame): V3[] => { const [x, , ] = F.neck, q = F.k; return [30, 66, 102, 138, 174].map((y, i): V3 => [x - F.view.s * 26 * q + i * 1.5, 52 + (y - 52) * q, 0]); };
const SKIRT_DEEP = new Lathe([[108, 44, 38], [138, 61, 53], [184, 77, 68], [214, 83.5, 74.5]]);
export const skirtChain = (F: Frame) => ({ on: 'pelvis', s: { pts: F.body([0, 118, 0], [0, 140, 0], [0, 162, 0], [0, 184, 0], [0, 207, 0]).map(flat), firm: [21, 13] as [number, number], keep: 0.34, most: 0.4, weight: 420, hangs: true, turn: 0.08 } });

export const woman: Costume = {
  id: 'kurdish.woman', who: { body: 1, skin: 2, hair: 0, beard: 0 }, stance: WOMAN, heads: [0, 30], swaps: [15],
  chains: (F) => ({ skirt: skirtChain(F), veil: { on: 'neck', s: { pts: veilLine(F), firm: [15, 9], keep: 0.4, most: 0.6, weight: 560, hangs: true, turn: 0.6 } }, bell0: bellChain(F, 0), bell1: bellChain(F, 1), drops: { on: 'head', swing: 'drops', s: { pts: F.inHead([0, -31, 60], [0, -21, 60], [0, -11, 60]).map(flat), firm: [10, 8], keep: 0.3, most: 0.8, weight: 700 } } }),
  own: (F) => ({ crown: { on: 'head', at: F.inHead([0, -46, 0])[0] }, fly: { on: 'chest', at: FLY }, wing0: { on: 'fly', at: FLY }, wing1: { on: 'fly', at: FLY }, hoop: { on: 'world', at: [0, 157, 0] } }),
  body: (f, F, k) => [{ name: 'hoop', svg: `<g transform="translate(0 157)">${HOOP}</g>`, on: 'hoop', cell: 60, when: { by: 'rolls', is: 1 } }, ...dressed(f, F, k),
    ...([0, 1] as const).map((i): Piece => ({ name: `wing${i}`, svg: `<g transform="translate(${FLY[0]} ${FLY[1]}) scale(${BIG})">${WING(i ? 1 : -1)}</g>`, on: `wing${i}`, cell: 30 })), { name: 'fly', svg: `<g transform="translate(${FLY[0]} ${FLY[1]}) scale(${BIG})">${FEELERS}</g>`, on: 'fly', cell: 30 }],
  head(f, v) {
    const R = roll(v, L), s = scarf(v, R.d), deepH = deepLathe(SHELL, v), deepR = ((d) => (x: number) => d(x, -46))(deepLathe(ROLL, v)), under = faceUnder(s.hole, R.d);
    return [
      { name: 'well', svg: s.well, deep: () => 20, on: 'head' }, { name: 'face', svg: (q) => `<g transform="translate(${n(v.s * 5)} 0)">${inside(HEAD_D, bareFace(f, v, q, under))}</g>`, deep: bareDeep(v), on: 'head', cell: 9 },
      { name: 'scarf', svg: s.svg, deep: deepH, on: 'head', cell: 9 },
      { name: 'shade', svg: s.shade, deep: deepH, on: 'head', cell: 12, when: { by: 'worn', is: 1 } }, { name: 'drops', svg: R.drops, deep: deepR, on: 'crown', cell: 8, morph: [swings('drops', -34)], when: { by: 'worn', is: 1 } }, { name: 'roll', svg: R.svg, deep: deepR, on: 'crown', cell: 12, when: { by: 'worn', is: 1 } },
    ];
  },
  play: {
    open: O, loop: LOOP, base: { puff: 0, wave: 0, cap: 0, capr: 0 }, beats: womanBeats, lag: { wave: 0, puff: 0.04, cap: 0, capr: 0 }, breaths: 3,
    faces: {
      warm: { xp: 'happy', gaze: [0.2, 0] }, run: { xp: 'excited', gaze: [0.9, 0.35], act: { mouth: 'part' } }, aim: { xp: 'happy', gaze: [0.7, 0.8], act: { mouth: 'side' } }, up: { xp: 'wow', gaze: [0.3, -0.42], act: { mouth: 'oh' } }, hit: { xp: 'excited', act: { mouth: 'grit', lids: { l: [0.86, 0.86], r: [0.86, 0.86], arch: 0.9, shut: true } } },
      joy: { xp: 'excited', gaze: [0.1, -0.1], act: { mouth: 'cheer' } }, laugh: { xp: 'excited', act: { mouth: 'cheer', lids: { l: [0.84, 0.84], r: [0.84, 0.84], arch: 1.1, shut: true } } },
      hm: { xp: 'happy', gaze: [0, -0.7], act: { mouth: 'flat' } }, left: { xp: 'happy', gaze: [-0.8, -0.6], act: { mouth: 'side' } }, right: { xp: 'happy', gaze: [0.8, -0.6], act: { mouth: 'side' } },
      oh: { xp: 'wow', gaze: [0.3, 0.02], act: { mouth: 'oh' } }, there: { xp: 'wow', gaze: [0.85, -0.05], act: { mouth: 'part' } }, hush: { xp: 'happy', gaze: [0.85, 0.05], act: { mouth: 'smile' } }, close: { xp: 'happy', gaze: [0.5, 0.25], act: { mouth: 'smile' } },
      nose: { xp: 'wow', gaze: [0.05, 0.55], act: { mouth: 'flat' } }, tickle: { xp: 'excited', act: { mouth: 'smile', lids: { l: [0.86, 0.86], r: [0.86, 0.86], arch: 0.8, shut: true } } },
    },
    mood: [[0, 'run'], [W.stop + 0.1, 'aim'], [W.flick + 0.05, 'up'], [W.land, 'hit'], [W.land + 0.3, 'joy'], [W.tada + 0.3, 'laugh'], [W.home + 0.1, 'warm/half'], [W.home + 0.14, 'warm'], [O, 'warm'], [O + 0.45, 'warm/half'], [O + 0.48, 'warm/shut'], [O + 0.55, 'warm/half'], [O + 0.58, 'warm'],
      [W.feel, 'hm'], [W.left - 0.05, 'left'], [W.left + 0.5, 'left/shut'], [W.right - 0.02, 'right'], [W.off, 'oh'], [W.off + 0.55, 'there'], [W.sits + 0.3, 'there/half'], [W.sits + 0.34, 'hush'], [W.near, 'hush/half'], [W.near + 0.05, 'close'], [W.near + 0.62, 'close/shut'], [W.near + 0.7, 'close'], [W.nose - 0.1, 'nose'], [W.tickle, 'tickle'], [W.free, 'joy'], [W.free + 0.3, 'laugh'], [W.rest + 0.25, 'warm/half'], [W.rest + 0.3, 'warm']],
    hands: [[[0, 'open'], [W.stop, 'half'], [W.flick, 'open'], [W.home, 'half'], [W.home + 0.14, 'hip'], [W.off + 0.1, 'half'], [W.nose, 'open'], [W.rest, 'half'], [W.rest + 0.14, 'hip']], [[0, 'open'], [W.stop, 'half'], [W.flick, 'open'], [W.off + 0.45, 'half'], [W.off + 0.6, 'point'], [W.nose + 0.05, 'open']]],
    play({ t, C, beats }) {
      if (t < W.stop + 0.1) { const u = Math.max(0, Math.min(1, (t - 0.16) / (W.stop - 0.16))); C.go = -345 * (1 - u) ** 1.7; const k = 1 - soft((t - W.stop + 0.12) / 0.2); C.py -= Math.abs(Math.sin(t * 15)) * 9 * k; C.roll += Math.sin(t * 15) * 3 * k; C.x0 += Math.sin(t * 15) * 9 * k; C.x1 -= Math.sin(t * 15) * 9 * k; C.a1 += Math.sin(t * 15 + 1) * 5 * k; }
      const h = beats(W.tada + 0.26, 3, 0.17) + beats(W.free + 0.34, 3, 0.18); C.hh += h * 1.8; C.py += h; C.s0 += h * 2; C.s1 += h * 2; C.b1 += h * 3;
      C.hr += beats(W.tickle, 3, 0.15) * 2.4; C.hx += beats(W.tickle, 3, 0.15) * 1.5;
    },
    own(q) {
      const { t, C, p, P, F, now } = q, worn = t >= W.land; p.worn = worn ? 1 : 0; p.rolls = worn ? 0 : 1; p.cross0 = C.pin0 > 0.4 ? 1 : 0; p.cross1 = 0;
      p.puff = C.puff; p.wave0 = C.wave * Math.sin(now * 12 * HZ); p.wave1 = C.wave * Math.cos(now * 12 * HZ);
      // ---- the roll of flowers: along the floor like a hoop, up from her toe, turning over, onto her head
      const c = P.crown, a = Math.atan2(c[3], c[0]); P.crown = mat(turnedBy(c, C.capr), [c[9] + Math.sin(a) * C.cap, c[10] - Math.cos(a) * C.cap, c[11]]);
      const u = (t - W.flick) / (W.land - W.flick), from: V3 = [82, 157, 0], to: V3 = [c[9], c[10], 0], x = t < W.flick ? hoopAt(t) : mix(from[0], to[0], u), up = 640, T = W.land - W.flick, y = t < W.flick ? 157 - Math.abs(Math.sin(t * 7.4)) * 14 * Math.max(0, 1 - t / 1.05) : mix(from[1], to[1], u) - up * T * T * u * (1 - u) * 2.05, flip = u < 0 ? 1 : Math.cos(Math.min(1, u) * Math.PI * 2.6), roll = (Math.min(t, W.flick) * 0 + hoopAt(Math.min(t, W.flick))) / 59 + (t > W.stop ? Math.sin((t - W.stop) * 16) * 0.05 : 0);
      const tall = u < 0 ? 1 : Math.sign(flip || 1) * Math.max(0.34, Math.abs(flip)); P.hoop = mat([Math.cos(roll), -Math.sin(roll), 0, Math.sin(roll) * tall, Math.cos(roll) * tall, 0, 0, 0, 1], [x, y, 0]);
      butterfly(q, u < 0 || u > 1 ? null : u, [x, y, 0]);
    },
  },
  film: { bg: 'BFE6DD', at: [6, 40], high: 480 },
};
