// The Kurdish dress on the bones (the woman's and the girl's half of `kurdish`): a long dress strewn with flowers under a
// short red waistcoat, a belt of gold, sleeves that fall in long points from the wrist, a flowered roll round the brow
// with gold drops. The woman: a warm hostess who is proud of all that cloth until it takes her round with it. Her opening:
// the flowered roll comes in by itself like a hoop, and she after it. The girl: turns until the world turns.
import { Lathe, View, curve, fill, inside, leaf, line, mass, oval, poly, shift, soften, type P2, type P3 } from '../../costume3d';
import { CREAM_CLOTH, GOLD, HEAD_D, bloom, headOf, type Fig } from '../common';
import { KURD, SHOE } from '../kurdish';
import { BELT, ROLL, SCARF_HOOD, Skirt, TOP, VEST, VESTX, roll } from '../kurdishDress';
import { HEAD, deepEgg, deepLathe, type Costume, type Kit, type Move, type Piece, type Pose } from '../kit/build';
import { Frame, flat, mix, soft, type Stance, type SuitPose } from '../kit/frame';
import { leads } from '../kit/mover';
import { bareDeep, bareFace, clothCuff, footAt, n2 as n, ripples, settles } from '../kit/parts';
import { Egg } from '../../costume3d';
import type { V3 } from '../../rig/skeleton';

const L = KURD.blue, CREAM = { ...CREAM_CLOTH, hi: '#FFFFFF' }, DEEP = '#B9742A', LINING = L.sash;

// ---------- the dress
/** The skirt: deep folds, a woven border along its hem, one row of large flowers; her hem goes up and out as it fills (`puff`) and trails (`sway`). */
function skirt(v: View, S: Skirt): string {
  const W = 7, bow = (y: number, k: number) => (th: number) => y + k * Math.cos(((th + v.deg) * Math.PI) / 180), wave = (y: number, k = 3) => (th: number) => bow(y, 3.5)(th) + k * Math.cos((th * Math.PI * W) / 180);
  const hem = S.outline(v, 106, wave(200)), under = S.outline(v, 185, wave(206, 3.4)), belt = BELT.outline(v, bow(103, 2), bow(117, 2.6)), folds: string[] = []; let on = '';
  for (let i = 0; i < W; i++) { const t = ((i + 0.5) * 360) / W - 180, long = i % 2; folds.push(S.fold([[t, 203], [t - 1, 184], [t - 3, long ? 146 : 160]], v, 7.6), S.fold([[t + 23, 112], [t + 24, 128], [t + 27, long ? 146 : 153]], v, 5.8)); }
  for (let i = 0; i < W; i++) { const t = (i * 360) / W - 180, big = i % 2; on += bloom(S, v, t, big ? 168 : 164, big ? 12 : 11, big ? L.sash.c : L.petals[1], big ? L.petals[0] : L.sash.c, i, L.petals[2]); }
  const border = fill(S.outline(v, wave(183), wave(196)), L.sash.c) + line(S.ring(wave(183), v), L.stitch, 3) + line(S.ring(wave(196.6), v), L.stitch, 3) + Array.from({ length: 19 }, (_, i) => (i * 360) / 19 - 180).map((t) => fill(S.decal(t, wave(189.8)(t), [[0, -4.4], [4.4, 0], [0, 4.4], [-4.4, 0]], v), L.petals[1])).join('');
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
  const at = (l: number, c: number): P2 => [w[0] + (ux * l + nx * c) * q, w[1] + (uy * l + ny * c) * q], T: P2 = [w[0] + (ux * -4 + nx * 8) * q, w[1] + 62 * q], back = at(-34, 13), top = at(1, -14.5);
  const out: P2[] = [back, at(-20, 20), [mix(back[0], T[0], 0.62), mix(back[1], T[1], 0.62) + 5 * q], [T[0] - ux * 5 * q, T[1] - 3 * q], T], mouth = (b: number): P2[] => [T, [T[0] + ux * b * 0.55, T[1] - 16 * q], at(b * 0.9, 16), at(b, 2), top];
  const cloth = poly([...soften([...out], 8), ...soften(mouth(4 * q), 8), ...soften([top, at(-16, -15.5), at(-36, -16)], 5), at(-40, 0)]), lip = curve(mouth(4 * q)), lining = poly([...soften(mouth(4 * q), 8), ...soften(mouth(17 * q), 8).reverse()]), on = `bell${i}`;
  const F = k.F, hold = (p: V3) => { const c = (p[0] - w[0]) * nx + (p[1] - w[1]) * ny, s = soft((c - 4 * q) / (22 * q)); return [[`fore${i}`, 1 - s] as [string, number], ...F.onChain(on, p).map(([b, x]): [string, number] => [b, x * s])]; };
  return [{ name: `lining${i}`, svg: mass([lining], LINING, { dx: -3, dy: -14 }) + line(curve(mouth(17 * q)), L.stitch, 3), on: hold, cell: 6, placed: true }, { name: `bell${i}`, svg: mass([cloth], L.sleeve, { dx: -4 * Math.sign(ux || 1), dy: -7, cast: [leaf(soften([at(-20, 15), [mix(back[0], T[0], 0.55), mix(back[1], T[1], 0.55)], [T[0], T[1] - 8 * q]], 7), 4.6 * q)] }) + line(lip, L.stitch, 3.2), on: hold, cell: 6, placed: true }];
}
/** Something that hangs from a wrist: down from it, whichever way the arm points. */
const bellChain = (F: Frame, i: 0 | 1) => { const [, e, w] = F.arms[i], a = Math.atan2(w[1] - e[1], w[0] - e[0]), x = w[0] - Math.cos(a) * 4 * F.k, q = F.k; return { on: `fore${i}`, s: { pts: [6, 20, 35, 49, 64].map((y): V3 => [x, w[1] + y * q, 0]), firm: [11, 8] as [number, number], keep: 0.42, most: 0.9, weight: 620 } }; };

/** White knitted shoes, only their toes seen under the hem. */
function shoe(k: Kit, i: 0 | 1): Piece {
  const v = k.F.view, H = k.F.pose, a = H.legs[i][2], yaw = (i ? 1 : -1) * (H.feet?.[i].yaw ?? 10), P = footAt([a[0], a[1], a[2]], yaw, k.F.stance.ball ?? 17), e = new Egg(P(0, 205.5, 12), [18, 10.5, 28], -5, yaw);
  return k.foot(i, mass([new Egg(P(0, 211.6, 12), [18.6, 4.2, 29], 0, yaw).outline(v)], { c: DEEP, sh: '#5E1F14', op: 0.4 }, { dx: -4, dy: -1 }) + mass([e.outline(v)], { ...SHOE, hi: '#FFFFFF' }, { dx: -5, dy: -4, over: line(e.line([0, -0.62, 0.72], [[-13, 5], [-7, 1.4], [0, 0], [7, 1.4], [13, 5]], v), L.sash.c, 3) }));
}

// ---------- the head: a cream scarf round her face, the flowered roll over it
const OPEN = oval(0, 5, 41, 43, 80), RIM = OPEN.map(([x, y]) => [(Math.asin(Math.max(-1, Math.min(1, x / SCARF_HOOD.at(y).a))) * 180) / Math.PI, y] as P2);
function scarf(v: View, R: string): { well: string; cloth: string; svg: string; hole: string } {
  const H = SCARF_HOOD, hole = H.patch(RIM, v), loop = RIM.map(([t, y]) => { const p = H.pt(t, y); return [v.x(p), y] as P2; });
  const cloth = H.outline(v, -72, (t) => 65 + 2.6 * Math.cos((t * Math.PI * 3) / 180 + 0.6) + 2 * Math.cos(((t + v.deg) * Math.PI) / 180));
  const folds = [[[-64, -14], [-62, 18], [-46, 42], [-14, 56], [16, 60]], [[66, 27], [49, 43], [28, 51]], [[110, 6], [102, 34], [84, 55]], [[-122, 4], [-118, 32], [-105, 56]], [[150, -14], [158, 18], [150, 56]], [[214, -18], [206, 14], [214, 54]]].map((p, i) => H.fold(p as P2[], v, i ? 5 : 5.8, true));
  return { well: fill(curve(loop, true), '#D9A48F'), cloth, hole, svg: mass([cloth], CREAM, { dx: -9, dy: -6, cut: v.c > -0.3 ? hole : undefined, cast: [...folds, R ? shift(R, 1, 7) : undefined] }) };
}
const faceUnder = (hole: string, R: string) => `<g opacity=".25"><path fill-rule="evenodd" d="M-200,-200H200V200H-200Z${shift(hole, 3, 6)}" fill="#7A2E3A"/>${R ? fill(shift(R, 1, 8), '#7A2E3A') : ''}</g>`;
/** The gold drops along the roll's lower edge swing when her head does. */
const swings = (by: string, y0: number) => ({ by, d: (_: V3, _x: number, y: number): V3 => [(y - y0) * 0.9, 0, 0] });

/** The roll as a hoop: seen from its side, all its flowers round it. */
const HOOP = ((): string => {
  const R = 44, w = 15, ring = `${poly(oval(0, 0, R + w, R + w, 90))}${poly(oval(0, 0, R - w, R - w, 80).reverse())}`; let on = ''; const casts: string[] = [];
  for (let i = 0; i < 9; i++) { const a = (i / 9) * 2 * Math.PI, x = R * Math.cos(a), y = R * Math.sin(a), k = i % 3, c = L.petals[k], r = 9.6; on += [0.6, 3.5].map((q) => fill(poly(oval(x + r * 1.15 * Math.cos(a + q), y + r * 1.15 * Math.sin(a + q), r * 0.6, r * 0.36, 24, ((a + q) * 180) / Math.PI)), k === 2 ? L.petals[0] : L.petals[2])).join('') + [0, 1, 2, 3, 4].map((j) => { const b = a + (j / 5) * 2 * Math.PI; return fill(poly(oval(x + r * 0.56 * Math.cos(b), y + r * 0.56 * Math.sin(b), r * 0.47, r * 0.47, 24)), c); }).join('') + fill(poly(oval(x, y, r * 0.34, r * 0.34, 20)), k ? L.petals[0] : L.sash.c); const b = a + Math.PI / 9; casts.push(leaf([[(R - w) * Math.cos(b), (R - w) * Math.sin(b)], [R * Math.cos(b + 0.06), R * Math.sin(b + 0.06)], [(R + w) * Math.cos(b + 0.02), (R + w) * Math.sin(b + 0.02)]], 4.4)); }
  return mass([ring], L.sash, { dx: 0, dy: 0, hi: 0, over: on, cast: casts });
})();
