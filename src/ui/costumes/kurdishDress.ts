// The Kurdish dress, the woman's and the girl's half of the outfit (from photographs of women dancing at Nowruz and a
// Şırnak portrait of 1911): a long gathered dress strewn with flowers, a short open velvet waistcoat, a belt of gold
// medallions, sleeves that fall in long points from the wrist, a flowered roll round the brow with little gold drops. The
// woman's hair and neck stay under a cream scarf; the girl wears the roll on her own hair.
import { Egg, Lathe, View, both, curve, fill, inside, line, mass, oval, poly, shift, type P2, type P3, type Tone } from '../costume3d';
import { HEAD_D, bodyFit, headOf, limb, type Fig, type Limb } from './common';
import { KURD, posed, type Cloth, type KurdPose } from './kurdish';

const SCARF: Tone = { c: '#FFF4E0', sh: '#7B5B86', op: 0.24 }, GOLD: Tone = { c: '#F9C846', sh: '#A24E12', op: 0.42 }, DEEP = '#B9742A';
export const DRESS_REST: [Limb, Limb] = [
  { s: [-39, 84, 0], e: [-67, 107, 6], h: [-97, 121, 26] },
  { s: [39, 84, 0], e: [73, 105, 2], h: [47, 116, 43] },
];
const n = (x: number) => Math.round(x * 100) / 100;
const pt = (p: P2) => `${n(p[0])},${n(p[1])}`;
const TOP = new Lathe([[52, 28, 25], [64, 41, 35], [78, 49, 41], [92, 49, 41], [106, 44, 38], [118, 45, 39], [130, 50, 43]]);
const SKIRT0 = new Lathe([[108, 44, 38], [120, 50, 43], [138, 61, 53], [160, 70, 61], [184, 77, 68], [205, 82, 73]]);
/** The skirt full of air: every height on it is the resting skirt's, its hem lifted and thrown wide by `puff`, trailing to
 *  one side by `sway`. */
class Skirt extends Lathe {
  private m: (y: number) => number;
  constructor(puff: number, sway: number) {
    const k = (y: number) => Math.max(0, (y - 116) / 92), m = (y: number) => y - puff * 17 * k(y) ** 1.4;
    super(SKIRT0.rows.filter((_, i) => i % 5 === 0 || i === SKIRT0.rows.length - 1).map((r) => [m(r.y), r.a * (1 + puff * 0.34 * k(r.y)), r.b * (1 + puff * 0.34 * k(r.y)), sway * k(r.y) ** 1.3, 0] as [number, number, number, number, number]), 3);
    this.m = m;
  }
  private f = (y: undefined | number | ((t: number) => number)) => (y === undefined ? undefined : (t: number) => this.m(typeof y === 'function' ? y(t) : y));
  outline(v: View, a?: number | ((t: number) => number), b?: number | ((t: number) => number)) { return super.outline(v, this.f(a), this.f(b)); }
  ring(g: (t: number) => number, v: View) { return super.ring((t) => this.m(g(t)), v); }
  line(p: P2[], v: View) { return super.line(p.map(([t, y]) => [t, this.m(y)] as P2), v); }
  face(t: number, y: number, v: View) { return super.face(t, this.m(y), v); }
  decal(t: number, y: number, p: P2[], v: View) { return super.decal(t, this.m(y), p, v); }
}
const BELT = new Lathe([[103, 45.5, 39.5], [111, 47.5, 41.5], [119, 49, 43]]);
const VEST = new Lathe([[53, 31, 28], [64, 44.5, 38.5], [78, 52.5, 44.5], [91, 51, 43.5], [101, 48, 41.5]]);
const SCARF_HOOD = new Lathe([[-72, 0, 0], [-68, 25, 26, 0, -2], [-54, 46, 48, 0, -2], [-30, 57, 57, 0, -2], [0, 58, 56, 0, -2], [28, 56, 52, 0, -1], [48, 49, 45], [60, 43, 39], [68, 42, 37]]);

export function kurdishDress(f: Fig, deg: number, o: KurdPose = {}): string {
  const v = new View(deg), L: Cloth = o.look ?? KURD.slate, front = v.c, fit = bodyFit(f), girl = f.body === 3, sw = o.fringe ?? 0, foot = o.feet ?? ([[0, 0, 0], [0, 0, 0]] as [P3, P3]), SKIRT = new Skirt(o.puff ?? 0, o.sway ?? 0);
  const velvet = L.sash, velvetD = L.sash.sh;
  // ---- the toes of her shoes, under the hem
  const shoes = [-1, 1].map((d, i) => { const [X, Y, Z] = foot[i], e = new Egg([d * 28 + X, 208 + Y, 42 + Z], [16, 9, 26], -4 - Math.max(-34, Y * 1.1), d * 6); return [v.z(e.o), mass([e.outline(v)], velvet, { dx: -3, dy: -3.5 })] as [number, string]; }).sort((a, b) => a[0] - b[0]).map((q) => q[1]).join('');
  // ---- the skirt: its hem in soft waves, folds from the belt, flowers all over, a woven border
  const wave = (k: number, y: number) => (th: number) => y + k * Math.cos((th * Math.PI * 9) / 180);
  const hem = SKIRT.outline(v, 108, wave(2.6, 202)), under = SKIRT.outline(v, 190, wave(3, 207));
  let folds = '';
  for (const [t, y0, y1] of [[-164, 120, 172], [-120, 120, 156], [-82, 120, 178], [-44, 120, 158], [-12, 120, 174], [26, 120, 160], [62, 120, 176], [104, 120, 158], [142, 120, 174]]) folds += line(SKIRT.line([[t, y0], [t * 1.02 + 2, (y0 + y1) / 2], [t * 1.03 + 4, y1]], v), L.suitD, 2.8);
  for (let t = -170; t < 190; t += 40) folds += line(SKIRT.line([[t + 1, 170], [t, 186], [t, 200]], v), L.suitD, 2.8);
  const flower = (S: Lathe, t: number, y: number, r: number, c: string, turn: number) => (S.face(t, y, v) < 0.1 ? '' : [0, 1, 2, 3, 4].map((k) => { const a = (k / 5) * 2 * Math.PI + turn; return fill(S.decal(t, y, oval(r * 0.62 * Math.cos(a), r * 0.62 * Math.sin(a), r * 0.47, r * 0.47, 14), v), c); }).join('') + fill(S.decal(t, y, oval(0, 0, r * 0.32, r * 0.32, 12), v), c === L.petals[0] ? L.sash.c : L.petals[0]));
  const leaf = (t: number, y: number, r: number, tilt: number) => (SKIRT.face(t, y, v) < 0.1 ? '' : fill(SKIRT.decal(t, y, oval(r * 1.25 * Math.cos((tilt * Math.PI) / 180), r * 1.25 * Math.sin((tilt * Math.PI) / 180), r * 0.62, r * 0.27, 14, tilt), v), L.petals[2]) + fill(SKIRT.decal(t, y, oval(-r * 1.2 * Math.cos(((tilt - 40) * Math.PI) / 180), -r * 1.2 * Math.sin(((tilt - 40) * Math.PI) / 180), r * 0.55, r * 0.25, 14, tilt - 40), v), L.petals[2]));
  let flowers = '';
  const rows: [number, number, number, number][] = [[131, 7, 5.6, 0], [150, 7, 7.4, 0.5], [172, 7, 8.8, 0]];
  rows.forEach(([y, m, r, off], j) => { for (let i = 0; i < m; i++) { const t = -180 + (i + off) * (360 / m) + 14, q = (i + j) % 2; flowers += leaf(t, y, r, i * 50 + j * 30) + flower(SKIRT, t, y, r, q ? L.sash.c : L.petals[1], i + j); } });
  const border = line(SKIRT.ring(wave(2.6, 187), v), L.stitch, 2.2) + line(SKIRT.ring(wave(2.6, 195), v), velvet.c, 10)
    + Array.from({ length: 26 }, (_, i) => i * (360 / 26) - 180).map((t) => fill(SKIRT.decal(t, wave(2.6, 195)(t), [[0, -3.2], [3.4, 0], [0, 3.2], [-3.4, 0]], v), L.petals[1])).join('');
  const skirt = mass([under], SCARF, { dx: -5, dy: -2 }) + fill(shift(hem, 0, 2.2), L.suit.sh, ' fill-opacity=".25"') + mass([hem], L.suit, { dx: -9, dy: -4, inner: folds + flowers + border });
  // ---- the bodice, the waistcoat open over it, the belt
  const bod = mass([TOP.outline(v, 52, 116)], L.suit, { dx: -6, dy: -4, inner: [[-19, 96], [19, 95], [0, 98]].slice(0, 2).map(([t, y], i) => flower(TOP, t, y, 4.6, i % 2 ? L.sash.c : L.petals[1], i)).join('') + fill(TOP.patch([[-30, 50], [-27, 68], [-14, 82], [0, 88], [14, 82], [27, 68], [30, 50]], v), SCARF.c) + line(TOP.line([[-16, 56], [-8, 70], [4, 83]], v) + TOP.line([[14, 56], [10, 66], [2, 74]], v), '#D9C5CF', 2.6) + line(TOP.line([[-27, 68], [-14, 82], [0, 88], [14, 82], [27, 68]], v), GOLD.c, 2) });
  const gap = (s: number): P2[] => [[24 * s, 50], [25 * s, 70], [30 * s, 84], [42 * s, 95], [56 * s, 101]];
  const open = VEST.patch([...gap(1), [0, 106], ...gap(-1).reverse()], v);
  const trim = [1, -1].map((s) => { const q = gap(s).map(([t, y]) => [t + 3 * s, y - (Math.abs(t) > 40 ? 3 : 0)] as P2); return line(VEST.line([...q, [90 * s, 98.5], [135 * s, 98], [181 * s, 98]], v), L.stitch, 4) + line(VEST.line([...q.map(([t, y]) => [t + 7 * s, y - (Math.abs(t) > 40 ? 5 : 0)] as P2), [90 * s, 91], [135 * s, 90.5], [181 * s, 90.5]], v), L.stitch, 1.9, ' stroke-dasharray="0.1 5"'); }).join('');
  const paisley = [1, -1].flatMap((s) => [[180 - 24 * s, 76], [56 * s, 77]].map(([t, y]) => fill(VEST.decal(t, y, oval(0, 0, 5.4, 5.4, 16), v), L.stitch) + fill(VEST.decal(t, y, oval(0, 0, 2.6, 2.6, 12), v), velvet.c))).join('');
  const vest = mass([VEST.outline(v, 53, 100)], velvet, { dx: -6, dy: -4, cut: open || undefined, inner: trim + paisley });
  const beltD = BELT.outline(v, 104, 118);
  let coins = '', drops = '';
  const M = 16;
  for (let i = 0; i < M; i++) {
    const t = (i * 360) / M, big = i === 0, r = big ? 9.5 : 5.6;
    if (BELT.face(t, 111, v) < 0.08) continue;
    if (Math.abs(((t + 180) % 360) - 180) > 15 || big) coins += mass([BELT.decal(t, 111, oval(0, 0, r, r, 24), v)], GOLD, { dx: -1.6, dy: -1.6, inner: fill(BELT.decal(t, 111, oval(0, 0, r * 0.52, r * 0.52, 18), v), big ? velvet.c : DEEP) });
    const p = BELT.pt(t + 11, 119), k = Math.max(0.3, BELT.face(t + 11, 119, v));
    if (BELT.face(t + 11, 119, v) > 0.08) drops += fill(poly(oval(v.x(p), 122, 2.7 * k, 3.4, 12)), GOLD.c);
  }
  const belt = fill(shift(beltD, 1, 8), L.suit.sh, ' fill-opacity=".26"') + drops + mass([beltD], { ...GOLD, c: '#E8A92E' }, { dx: -5, dy: -3 }) + coins;
  // ---- the arms, their sleeves opening and falling in long points
  const lim = o.arms ?? DRESS_REST;
  const A = lim.map((l, i) => {
    const d = i ? 1 : -1, a = limb(v, f, d, l, L.suit, { w: [18.5, 15.5], cuff: (w, q) => cuffs(v, w, q) });
    return { ...a, point: point(v, l, L, sw), far: v.z(l.h) < -12, up: a.d };
  }).sort((a, b) => a.z - b.z);
  const near = (z: number) => z > -22;
  // ---- together
  const far = A.filter((a) => !near(a.z)).map((a) => a.point + a.svg).join(''), low = shoes + legs(f, v, foot, o.puff ?? 0) + skirt;
  let s = bod + vest + both([TOP.outline(v), VEST.outline(v), hem], belt);
  const on = [hem, TOP.outline(v), VEST.outline(v, 53, 100)];
  s += both(on, A.filter((a) => near(a.z)).map((a) => a.cast).join(''));
  s += A.filter((a) => near(a.z)).map((a) => a.point + a.svg).join('');
  // ---- the head
  const H = girl && f.head < 2 ? ownHair(f, v, L, o) : scarf(f, v, L, o);
  if (H.cape) s += both([...on, ...A.map((a) => a.d)], fill(shift(H.cape, 2, 6), velvetD, ' fill-opacity=".24"'));
  else s = neck(f, v) + s;
  return posed(f, v, o, fit.wrap, far, low, s, H.svg);
}
/** Under the lifted hem: her loose white trousers down to the shoes. */
function legs(f: Fig, v: View, foot: [P3, P3], puff: number): string {
  if (puff < 0.02 && foot.every((q) => q.every((x) => !x))) return '';
  return [-1, 1].map((d, i) => { const [X, Y, Z] = foot[i]; return new Lathe([[150, 28, 26, d * 24, 0], [184, 25, 24, d * 27 + X * 0.7, 6 + Z * 0.7], [203 + Y, 17, 17, d * 28 + X, 22 + Z]]).outline(v); }).map((d) => mass([d], SCARF, { dx: -4, dy: -3 })).join('');
}
function neck(f: Fig, v: View): string { return fill(new Lathe([[40, 19, 19], [70, 21, 20]]).outline(v), f.skin > 3 ? '#8E5530' : '#D97F5E'); }

/** The inner sleeve, tight at the wrist, gold at its edge. */
function cuffs(v: View, w: P3, d: P3): string {
  const l = Math.hypot(...d) || 1, x = v.x(w), y = w[1];
  let ux = v.x(d) / l, uy = d[1] / l;
  const m = Math.hypot(ux, uy); if (m < 0.2) return ''; ux /= m; uy /= m;
  const at = (a: number, c: number): P2 => [x + ux * a - uy * c, y + uy * a + ux * c];
  const band = (a: number, b: number, r: number) => `M${pt(at(a, -r))}Q${pt(at(a - 2, 0))} ${pt(at(a, r))}L${pt(at(b, r))}Q${pt(at(b + 3, 0))} ${pt(at(b, -r))}Z`;
  return mass([band(5, 17, 15.5)], SCARF, { dx: -3, dy: -2, inner: line(`M${pt(at(14.5, -16))}Q${pt(at(17, 0))} ${pt(at(14.5, 16))}`, GOLD.c, 2.6) });
}
/** The sleeve's long point, hanging from the forearm: the cloth outside, its red lining where the edge folds back. */
function point(v: View, l: Limb, L: Cloth, sw: number): string {
  const hx = v.x(l.h), ex = v.x(l.e), dx = hx - ex, dy = l.h[1] - l.e[1], m = Math.hypot(dx, dy) || 1, ux = dx / m, uy = dy / m, side = dx < -1 ? -1 : 1;
  // Seen along the arm the cloth still has its own width: it hangs open, a broad leaf round the wrist with its red lining out.
  const flat = Math.abs(dx) * 0.86, wide = Math.max(31, flat), out = (wide - Math.min(wide, flat)) * 0.42;
  const w: P2 = [hx - ux * 14 + side * (2 + out), l.h[1] - uy * 14 - 4], b: P2 = [w[0] - side * wide, Math.min(w[1], l.e[1] + 2)], len = 69;
  const T: P2 = [w[0] - side * wide * 0.3 + sw * 14, w[1] + len], e1 = `${pt([w[0] + side * 7 + sw * 5, w[1] + len * 0.56])} ${pt(T)}`, e2 = `${pt([b[0] + (T[0] - b[0]) * 0.2 - side * 4, b[1] + (T[1] - b[1]) * 0.7])} ${pt(b)}`;
  // (the fold: how far back the lining is turned out)
  const fold = wide * 0.6, f1: P2 = [w[0] - side * fold, w[1]], fq = `${pt([f1[0] + side * 1 + sw * 4, w[1] + len * 0.52])}`;
  const D = `M${pt(w)}Q${e1}Q${e2}Z`;
  return mass([D], L.suit, { dx: -3, dy: -3, inner: line(`M${pt(T)}Q${e2}`, L.stitch, 6) + fill(`M${pt(w)}Q${e1}Q${fq} ${pt(f1)}Z`, L.sash.c)
    + fill(`M${pt(w)}Q${e1}Q${pt([w[0] - side * 3 + sw * 4, w[1] + len * 0.5])} ${pt([w[0] - side * wide * 0.18, w[1]])}Z`, L.sash.sh, ' fill-opacity=".55"') + line(`M${pt(f1)}Q${fq} ${pt(T)}`, L.stitch, 2.6) + line(`M${pt(w)}Q${e1}`, L.stitch, 5) });
}
/** The flowered roll round the brow, higher over the face than behind, its gold drops on the forehead. */
const ROLL = new Lathe([[-64, 44, 45, 0, -2], [-59, 55, 55, 0, -2], [-50, 61.5, 61, 0, -2], [-40, 63, 62, 0, -2], [-31, 60, 59, 0, -2], [-24, 55, 54, 0, -2]]);
function roll(v: View, L: Cloth): { svg: string; d: string; drops: string } {
  const lie = (y: number) => (t: number) => y - 3.5 * Math.cos((t * Math.PI) / 180), d = ROLL.outline(v, lie(-57), lie(-31)), K = 12;
  let fl = '', drops = '', twist = '';
  for (let i = 0; i < K; i++) {
    const t = (i * 360) / K, y = lie(-44)(t), c = L.petals[i % 3];
    twist += line(ROLL.line([[t + 9, lie(-58)(t)], [t + 17, y], [t + 19, lie(-30)(t)]], v), L.sash.sh, 2.6, ' stroke-opacity=".34"');
    if (ROLL.face(t, y, v) < 0.1) continue;
    fl += [0, 1, 2, 3, 4].map((k) => { const b = (k / 5) * 2 * Math.PI + i; return fill(ROLL.decal(t, y, oval(4.9 * Math.cos(b), 4.9 * Math.sin(b), 3.8, 3.8, 12), v), c); }).join('') + fill(ROLL.decal(t, y, oval(0, 0, 2.5, 2.5, 10), v), i % 3 === 0 ? L.sash.c : L.petals[0]);
  }
  for (let t = -66; t <= 66; t += 12) { const y = lie(-31)(t), fc = ROLL.face(t, y, v); if (fc < 0.12) continue; const p = ROLL.pt(t, y, -1.5), x = v.x(p); drops += line(`M${n(x)},${n(y - 2)}v5`, GOLD.c, 1.6) + fill(poly(oval(x, y + 6, 3.7 * Math.max(0.35, fc), 3.9, 14)), GOLD.c) + fill(poly(oval(x + 0.9 * fc, y + 6.6, 1.7 * Math.max(0.35, fc), 1.8, 10)), DEEP); }
  return { d, drops, svg: mass([d], L.sash, { dx: -5, dy: -5, inner: twist + fl }) };
}
function scarf(f: Fig, v: View, L: Cloth, o: KurdPose): { svg: string; cape: string } {
  const bare: Fig = { ...f, head: 0, hair: 0 }, H = SCARF_HOOD, open = oval(0, 5, 41, 43, 48), rim = open.map(([x, y]) => [(Math.asin(Math.max(-1, Math.min(1, x / H.at(y).a))) * 180) / Math.PI, y] as P2);
  const hole = H.patch(rim, v), loop = rim.map(([t, y]) => { const p = H.pt(t, y); return [v.x(p), y] as P2; }), shows = v.c > -0.3;
  const cloth = H.outline(v, -72, (t) => 63 + 2.4 * Math.cos((t * Math.PI * 5) / 180) - 2 * Math.cos((t * Math.PI) / 180)), R = roll(v, L);
  let s = '';
  if (shows) {
    s += fill(curve(loop, true), '#C9AEB4') + `<g transform="translate(${n(v.s * 5)} 0)">${both([shift(H.outline(v), -v.s * 5, 0)], headOf(bare, v.deg, o.xp))}</g>`;
    if (hole) s += inside(hole, inside(shift(HEAD_D, v.s * 5, 0), `<path fill-rule="evenodd" d="M-200,-200H200V200H-200Z${shift(hole, 4, 6)}" fill="#7A2E3A" fill-opacity=".26"/>` + fill(shift(R.d, 2, 6), '#7A2E3A', ' fill-opacity=".28"')));
  }
  // (its folds run from the temple under the chin and cross to the far shoulder)
  const folds = line(H.line([[-66, -8], [-60, 24], [-40, 46], [-10, 56], [22, 58]], v) + H.line([[58, 34], [40, 50], [16, 60]], v) + H.line([[92, 14], [80, 40], [62, 58]], v) + H.line([[-104, 10], [-98, 36], [-84, 56]], v) + H.line([[146, -14], [156, 20], [148, 54]], v) + H.line([[212, -18], [204, 14], [214, 50]], v) + H.line([[182, 26], [178, 56]], v), '#D9C5CF', 2.8);
  s += mass([cloth], SCARF, { dx: -7, dy: -5, cut: shows ? hole : undefined, inner: folds + fill(shift(R.d, 2, 6), SCARF.sh, ' fill-opacity=".2"') });
  return { svg: s + (v.c > -0.95 ? R.drops : '') + R.svg, cape: cloth };
}
function ownHair(f: Fig, v: View, L: Cloth, o: KurdPose): { svg: string; cape: string } {
  const R = roll(v, L);
  return { svg: headOf({ ...f, head: 0 }, v.deg, o.xp) + (v.c > -0.5 ? inside(HEAD_D, fill(shift(R.d, 2, 6), '#4A1626', ' fill-opacity=".28"')) : '') + R.drops + R.svg, cape: '' };
}
