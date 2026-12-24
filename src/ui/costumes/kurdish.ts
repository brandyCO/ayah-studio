// The Kurdish outfit (everyday): the jacket open to the waist over a cream shirt, tucked into a wide flowered sash wound
// round and round, very full trousers gathered at the waist and the ankle, white knitted shoes, a turban wrapped from a
// checked cloth with its fringe left hanging. Nothing else in the wardrobe has this outline.
import { Lathe, Egg, View, both, fill, inside, line, mass, oval, poly, shift, tube, type P2, type P3, type Tone } from '../costume3d';
import { kurdishDress } from './kurdishDress';
import { HEAD_D, bodyFit, headOf, limb, type Fig, type Limb, type Xp } from './common';

export interface Cloth { suit: Tone; suitD: string; sash: Tone; petals: string[]; stitch: string; dress?: Tone; sleeve?: Tone }
export const KURD: Record<string, Cloth> = {
  slate: { suit: { c: '#4F6D94', sh: '#1B1A4E', op: 0.32 }, suitD: '#36507A', dress: { c: '#3765AE', sh: '#1D1C66', op: 0.36 }, sleeve: { c: '#4A80CC', sh: '#1D1C72', op: 0.34 }, sash: { c: '#C93A4B', sh: '#4E0C3A', op: 0.36 }, petals: ['#FFD166', '#FFF3DC', '#7FC4A5'], stitch: '#F1C65B' },
  olive: { suit: { c: '#7F8A5C', sh: '#1F2A2E', op: 0.32 }, suitD: '#5C663D', sash: { c: '#E0892F', sh: '#6B1F1A', op: 0.34 }, petals: ['#FFF3DC', '#8E2F3C', '#FFE08A'], stitch: '#F6D77A' },
  cocoa: { suit: { c: '#9A6B52', sh: '#3A1030', op: 0.32 }, suitD: '#74493A', sash: { c: '#1F8A83', sh: '#0B2A50', op: 0.36 }, petals: ['#FFD166', '#FFF3DC', '#F2796B'], stitch: '#FFD98A' },
};
const SHIRT: Tone = { c: '#FFF7E8', sh: '#7B5B86', op: 0.24 }, TURB: Tone = { c: '#FBF3E2', sh: '#6B4F7E', op: 0.28 }, CHECK = '#3B3A4A', SHOE: Tone = { c: '#FFFDF6', sh: '#6B5B86', op: 0.28 };

export interface KurdPose {
  xp?: Xp; arms?: [Limb, Limb]; look?: Cloth;
  /** What hangs swings (-1..1): the turban's fringe, the sleeve points, the gold drops, the sash's ends. */
  fringe?: number;
  /** The wide cloth full of air (0..1: the trousers' bells, the skirt), and how far it trails to one side (units). */
  puff?: number; sway?: number;
  /** The height against its rest, pressed or stretched from the soles; a bow from the waist (0..1); the head's own place. */
  sq?: number; bow?: number; head?: { x?: number; y?: number; tilt?: number };
  /** Each foot moved from where it stands (his right, his left). */
  feet?: [P3, P3];
}
/** The parts put together in a pose: what stands under the waist, what bows over it, the head. */
export function posed(f: Fig, v: View, o: KurdPose, wrap: (s: string) => string, far: string, low: string, top: string, head: string): string {
  const sq = o.sq ?? 1, G = f.body > 1 ? 183 : 216, hd = o.head ?? {}, side = v.s >= 0 ? 1 : -1, a = (o.bow ?? 0) * side * (5 + 9 * Math.abs(v.s)), down = (o.bow ?? 0) * 7 * Math.max(0, v.c);
  const R = (s: string) => (s && a ? `<g transform="translate(0 ${n(down * 0.4)}) rotate(${n(a)} 0 126)">${s}</g>` : s);
  const B = (s: string) => (sq === 1 ? s : `<g transform="translate(0 ${G}) scale(${n(1 / Math.sqrt(sq))} ${n(sq)}) translate(0 ${-G})">${s}</g>`);
  const x = (hd.x ?? 0), y = (hd.y ?? 0) + (52 - G) * (sq - 1) + down, t = (hd.tilt ?? 0) + a * 0.7;
  const H = x || y || t ? `<g transform="translate(0 ${n(y)}) rotate(${n(a)} 0 126) translate(${n(x)} 0) rotate(${n(t)} 0 56)">${head}</g>` : head;
  return B(wrap(R(far) + low + R(top))) + H;
}
export const KURD_REST: [Limb, Limb] = [
  { s: [-43, 86, 0], e: [-66, 117, -2], h: [-73, 154, 12] },
  { s: [43, 86, 0], e: [75, 114, 0], h: [45, 127, 43] },
];
const n = (x: number) => Math.round(x * 100) / 100;
const TORSO = new Lathe([[52, 30, 26], [64, 44, 36], [80, 54, 43], [96, 56, 45], [112, 54, 44], [128, 52, 43], [142, 50, 42]]);
const SASH = new Lathe([[107, 55, 46], [115, 58, 48.5], [128, 58.5, 49.5], [139, 56.5, 48]]);
/** A trouser leg: gathered at the waist and the ankle, its bell filling with air (`puff`) and trailing (`sway`). */
const legOf = (d: number, [X, Y, Z]: P3, puff: number, sway: number) => new Lathe(([[122, 27, 38, d * 28, 0], [140, 35.5, 44, d * 30, 0], [158, 40, 46, d * 32.5, 0], [174, 39.5, 43, d * 34, 0], [186, 35, 37, d * 35, 1], [195, 26, 28, d * 35, 2], [200, 21, 23, d * 35, 2]] as [number, number, number, number, number][])
  .map(([y, a, b, x, z]) => { const k = Math.min(1, Math.max(0, (y - 126) / 70)), bell = Math.sin(Math.PI * Math.min(1, Math.max(0, (y - 122) / 78))) ** 0.8; return [y + Y * k - puff * 5 * bell * (y > 150 ? 1 : 0), a * (1 + puff * 0.24 * bell), b * (1 + puff * 0.2 * bell), x + X * k + d * puff * 5 * bell + sway * bell, z + Z * k]; }));
const pt = (p: P2) => `${n(p[0])},${n(p[1])}`;

export function kurdish(f: Fig, deg: number, o: KurdPose = {}): string {
  if (f.body % 2) return kurdishDress(f, deg, o);
  const v = new View(deg), L = o.look ?? KURD.slate, front = v.c, fit = bodyFit(f), foot = o.feet ?? ([[0, 0, 0], [0, 0, 0]] as [P3, P3]);
  const LEG = [-1, 1].map((d, i) => legOf(d, foot[i], o.puff ?? 0, o.sway ?? 0));
  // ---- shoes: white knitted, turned up a little at the toe
  const shoes = [-1, 1].map((d, i) => {
    const [X, Y, Z] = foot[i], dip = Math.max(-34, Y * 1.1);
    const e = new Egg([d * 36 + X, 206 + Y, 11 + Z], [21, 10.5, 29], -4 - dip, d * 8), toe = new Egg([d * 40 + X, 202.5 + Y - dip * 0.36, 33 + Z], [10, 8, 9], -20 - dip, d * 8), sole = new Egg([d * 36 + X, 212.4 + Y, 11 + Z], [21.5, 4.6, 30], -dip, d * 8);
    return [v.z([d * 34 + X, 0, 10 + Z]), mass([sole.outline(v)], { c: '#B98A5C', sh: '#4E2412', op: 0.4 }) + mass([e.outline(v), toe.outline(v)], SHOE, { dx: -3, dy: -3.5, inner: line(e.line([0, -0.5, 0.8], [[-14, 6], [-7, 2], [0, 0], [7, 2], [14, 6]], v), '#CFC4DA', 2.2) + line(e.line([0, -0.8, 0.45], [[-14, 4], [-7, 1], [0, 0], [7, 1], [14, 4]], v), '#CFC4DA', 2.2) })] as [number, string];
  }).sort((a, b) => a[0] - b[0]);
  // ---- the trousers, two great bells of cloth, their folds running from the waist and gathered again at the ankle
  const legs = LEG.map((l, i) => {
    const d = i ? 1 : -1;
    let folds = '';
    // (few, long and soft: down from the sash, up from the gathered ankle)
    for (const [t, y0, y1, lean] of [[-150, 141, 172, 5], [-96, 141, 164, -4], [-38, 142, 163, -6], [30, 141, 171, 6], [88, 142, 165, 4], [150, 141, 168, -5]]) folds += line(l.line([[t * d, y0], [(t + lean * 0.4) * d, (y0 + y1) / 2], [(t + lean * 1.6) * d, y1]], v), L.suitD, 3);
    for (const [t, y0] of [[-160, 180], [-112, 184], [-66, 178], [-18, 183], [34, 178], [80, 184], [130, 180]]) folds += line(l.line([[(t + 5) * d, y0], [(t + 1) * d, (y0 + 199) / 2], [t * d, 200]], v), L.suitD, 3);
    const cuffL = new Lathe([[196 + foot[i][1], 21, 23, d * 35 + foot[i][0], 2 + foot[i][2]], [203 + foot[i][1], 21.5, 23.5, d * 35 + foot[i][0], 2 + foot[i][2]]]);
    return [v.z([d * 37, 0, 0]), l.outline(v), folds, mass([cuffL.outline(v)], { ...L.suit, c: L.suitD }, { dx: -4, dy: -2 })] as [number, string, string, string];
  }).sort((a, b) => a[0] - b[0]);
  const bell = legs.map((l, i) => l[3] + (i ? both([legs[0][1]], fill(shift(l[1], front >= 0 ? -5 : -5, 4), L.suit.sh, ' fill-opacity=".26"')) : '') + mass([l[1]], L.suit, { dx: -8, dy: -5, inner: l[2] })).join('');
  // ---- the jacket and the shirt under it
  const vee: P2[] = [[-34, 50], [-30, 66], [-16, 92], [-7, 112], [7, 112], [16, 92], [30, 66], [34, 50]];
  const shirt = fill(TORSO.patch(vee, v), SHIRT.c) + line(TORSO.line([[0, 74], [0, 110]], v), '#D9C9D8', 2.4)
    + [82, 92, 102].map((y) => fill(TORSO.decal(0, y, oval(0, 0, 2.4, 2.4, 12), v), '#BFA6BE')).join('');
  const hem = (s: 1 | -1, k: number): P2[] => vee.slice(0, 4).map(([t, y]) => [(t - k) * s, y] as P2);
  const edge = ([1, -1] as const).map((s) => line(TORSO.line(hem(s, 3), v), L.suitD, 7) + line(TORSO.line(hem(s, 8.5), v), L.stitch, 2, ' stroke-dasharray="0.1 5"')).join('');
  const seamB = line(TORSO.line([[180, 60], [180, 110]], v), L.suitD, 2.6) + line(TORSO.line([[142, 72], [150, 92], [152, 110]], v) + TORSO.line([[218, 72], [210, 92], [208, 110]], v), L.suitD, 2.6);
  const torso = mass([TORSO.outline(v, 52, 138)], L.suit, { dx: -7, dy: -5, inner: shirt + edge + seamB });
  // the shirt's collar, its two points on the jacket
  const col = ([1, -1] as const).map((s) => { const q = TORSO.patch([[2 * s, 66], [16 * s, 81], [35 * s, 69], [38 * s, 54], [10 * s, 54]], v); return fill(q ? shift(q, 2, 3) : '', SHIRT.sh, ' fill-opacity=".3"') + (q ? mass([q], SHIRT, { dx: -2.5, dy: -2.5 }) : ''); }).join('');
  // ---- the sash
  const wrapLines = [[114, 3.5], [123.5, -4.5], [132.5, 3.5]].map(([y, a]) => line(SASH.ring((t) => y + a * Math.sin((t * Math.PI) / 180 + y), v), '#8E1F3F', 2.6)).join('');
  let flowers = '';
  const F = 13;
  for (let i = 0; i < F; i++) for (const [row, y] of [[0, 116.5], [1, 129.5]]) {
    const t = -180 + (i + row * 0.5) * (360 / F), c = L.petals[(i + row) % 3];
    if (SASH.face(t, y, v) < 0.12 || Math.abs(t - 20) < 14) continue; // (none half under the knot)
    flowers += [0, 1, 2, 3, 4].map((k) => { const a = (k / 5) * 2 * Math.PI + i; return fill(SASH.decal(t, y, oval(3.3 * Math.cos(a), 3.3 * Math.sin(a), 2.5, 2.5, 12), v), c); }).join('') + fill(SASH.decal(t, y, oval(0, 0, 1.8, 1.8, 10), v), L.sash.c);
  }
  const sashD = SASH.outline(v, 107, 139);
  const sash = fill(shift(sashD, 2, 7), L.suit.sh, ' fill-opacity=".28"');
  const knotAt = SASH.pt(20, 123, 4), kn = SASH.face(20, 123, v) > 0.05;
  const knot = kn ? (() => {
    const X = v.x(knotAt), w = 0.55 + 0.45 * SASH.face(20, 123, v), sway = (o.fringe ?? 0) * 13 + (o.sway ?? 0) * 0.5;
    const tail = (dx: number, len: number, rest: number) => { const lean = rest + sway * (len / 36); return mass([`M${n(X - 6 * w + dx)},125L${n(X + 6 * w + dx)},125L${n(X + (10 + lean) * w + dx)},${125 + len}L${n(X + (-9 + lean) * w + dx)},${127 + len}Z`], L.sash, { dx: -3, dy: -2, inner: [0, 1, 2].map((k) => `<circle cx="${n(X + dx + lean * w * (k / 3) + (k % 2 ? 3 : -2) * w)}" cy="${134 + k * 9}" r="2.4" fill="${L.petals[k]}"/>`).join('') })
      + line([-6, -1, 4, 8].map((q) => `M${n(X + (q + lean) * w + dx)},${126 + len}v5.5`).join(''), L.petals[0], 2.2); };
    return tail(5 * w, 31, 5) + tail(-5 * w, 40, -3) + mass([poly(oval(X, 123, 11 * w, 9.5, 24))], L.sash, { dx: -3, dy: -3, inner: line(`M${n(X - 5 * w)},117q${n(5 * w)},6 ${n(9 * w)},8`, '#8E1F3F', 2.4) });
  })() : '';
  // ---- the arms
  const A = (o.arms ?? KURD_REST).map((l, i) => limb(v, f, i ? 1 : -1, l, L.suit, { w: [20, 16], cuff: (w, d) => cuff(v, w, d, L) })).map((a, i) => ({ ...a, far: v.z((o.arms ?? KURD_REST)[i].h) < -12, up: tube([(o.arms ?? KURD_REST)[i].s, (o.arms ?? KURD_REST)[i].e], [20, 18], v) })).sort((a, b) => a.z - b.z);
  const near = (z: number) => z > -24;
  // ---- together
  // (a hand that goes round to the far side is hidden by the body; the upper arm is not)
  const far = A.filter((a) => a.far || !near(a.z)).map((a) => a.svg).join(''), low = shoes.map((q) => q[1]).join('') + bell + both(legs.map((l) => l[1]), sash);
  // the neck and the shirt's standing collar, the jacket, the sash
  const neck = new Lathe([[40, 20, 20], [70, 22, 21]]), stand = new Lathe([[43, 28, 27], [64, 33, 31]]);
  let s = fill(neck.outline(v), '#D97F5E') + mass([stand.outline(v)], SHIRT, { dx: -4, dy: 0 }) + torso + mass([sashD], L.sash, { dx: -6, dy: -4, inner: wrapLines + flowers });
  s += both([sashD, TORSO.outline(v), ...legs.map((l) => l[1])], A.filter((a) => near(a.z)).map((a) => (a.far ? fill(shift(a.up, 4.5, 5), L.suit.sh, ' fill-opacity=".32"') : a.cast)).join(''));
  if (front > 0) s += knot;
  s += A.filter((a) => near(a.z)).map((a) => (a.far ? mass([a.up], L.suit, { dx: -4, dy: -3.5 }) : a.svg)).join('');
  if (front <= 0) s += knot;
  // ---- the collar's points, the head and the turban
  const T = turban(v, o.fringe ?? 0), head = headOf(f.hair ? { ...f, hair: 1 } : f, v.deg, o.xp); // (short hair under the turban)
  s += (front > 0 ? both([TORSO.outline(v), ...A.map((a) => a.d)], fill(shift(HEAD_D, 4, 14), L.suit.sh, ` fill-opacity=".22"${fit.back}`)) + col : '');
  return posed(f, v, o, fit.wrap, far, low, s, T.back + head + (front > -0.5 ? inside(HEAD_D, T.edge.map((d) => fill(shift(d, 2, 8), '#4A1626')).join('').replace(/^(.*)$/, '<g opacity=".28">$1</g>')) : '') + T.front);
}

function cuff(v: View, w: P3, d: P3, L: Cloth): string {
  const l = Math.hypot(...d) || 1, x = v.x(w), y = w[1];
  let ux = v.x(d) / l, uy = d[1] / l;
  const m = Math.hypot(ux, uy); if (m < 0.2) return ''; ux /= m; uy /= m;
  const at = (a: number, c: number): P2 => [x + ux * a - uy * c, y + uy * a + ux * c];
  const band = (a: number, b: number, r: number) => `M${pt(at(a, -r))}Q${pt(at(a - 2, 0))} ${pt(at(a, r))}L${pt(at(b, r))}Q${pt(at(b + 3, 0))} ${pt(at(b, -r))}Z`;
  return mass([band(8, 19, 17)], SHIRT, { dx: -3, dy: -2 }) + mass([band(-4, 11, 18.5)], { ...L.suit, c: L.suitD }, { dx: -4, dy: -2, inner: line(`M${pt(at(7, -18))}Q${pt(at(9, 0))} ${pt(at(7, 18))}`, L.stitch, 2, ' stroke-dasharray="0.1 5"') });
}

/** The turban: a long checked cloth wound round the head turn over turn, each turn its own soft roll, the last one
 *  crossing over the brow, its fringed end hanging behind one ear. */
function turban(v: View, swing: number): { back: string; front: string; edge: string[] } {
  const E = (y: number, r: P3, pitch: number, rl: number) => new Egg([0, y, -2], r, pitch, 0, rl);
  const check = (e: Egg, lats: number[], k: number, m = 22) => {
    let s = '';
    lats.forEach((lat, j) => { for (let i = 0; i < m; i++) {
      const a = ((i + (j % 2) * 0.5) * 2 * Math.PI) / m, c = Math.sqrt(1 - lat * lat), q: P3 = [c * Math.sin(a), -lat, c * Math.cos(a)];
      s += fill(e.decal(q, [[0, -k], [k * 1.05, 0], [0, k], [-k * 1.05, 0]], v, 0.12), CHECK);
    } });
    return s;
  };
  // the crown, all check; the brow roll; then the two turns that cross over the brow, each edged with a dark stripe
  const crown = E(-60, [55, 33, 54], -4, 0), brow = E(-37.5, [61.5, 15.5, 60], -9, 0), one = E(-51.5, [61, 14, 60], -7, 14), two = E(-51, [61.5, 13.5, 60.5], -7, -13);
  const band = (e: Egg) => mass([e.outline(v)], TURB, { dx: -4, dy: -6, inner: line(e.ring(0.34, v), CHECK, 2.8) + line(e.ring(-0.3, v), CHECK, 2.8) });
  const lay = (e: Egg, under: Egg[]) => both(under.map((u) => u.outline(v)), fill(shift(e.outline(v), 1, 3.5), TURB.sh, ' fill-opacity=".26"'));
  const turns = [brow, one, two];
  const front = mass([crown.outline(v)], TURB, { dx: -5, dy: -6, inner: check(crown, [0.1, 0.34, 0.56, 0.75], 4.6, 20) }) + mass([brow.outline(v)], TURB, { dx: -4, dy: -3.5, inner: check(brow, [-0.5, 0, 0.5], 4.8) })
    + lay(one, [crown, brow]) + band(one) + lay(two, [crown, brow, one]) + band(two);
  // the hanging end, behind the ear on his left
  const th = (128 * Math.PI) / 180, P: P3 = [58 * Math.sin(th), 0, 56 * Math.cos(th)], x = v.x(P), z = v.z(P), fc = Math.abs(v.z([Math.sin(th), 0, Math.cos(th)])), w = 12 * (0.55 + 0.45 * fc), sw = swing * 24, up = Math.abs(swing) * 9;
  const d = `M${n(x - w)},-30L${n(x + w)},-30Q${n(x + w * 1.15 + sw * 0.4)},4 ${n(x + w * 1.1 + sw)},${n(32 - up)}L${n(x - w * 0.9 + sw)},${n(32 - up * 0.7)}Q${n(x - w * 0.95 + sw * 0.4)},4 ${n(x - w)},-30Z`;
  const tail = line([-0.7, -0.25, 0.2, 0.65, 1].map((k) => `M${n(x + k * w + sw)},${n(31 - up * 0.85)}l${n(swing * 4)},10`).join(''), CHECK, 2.6) + mass([d], TURB, { dx: -3, dy: -2, inner: [0, 1, 2].map((r) => [-0.42, 0.5].map((k, j) => { const cx = x + k * w + sw * ((r + 0.6) / 3.4) ** 1.5 * 0.75, cy = -10 + r * 13 + j * 6.5 - up * (r / 3); return fill(`M${n(cx)},${n(cy - 4.4)}L${n(cx + 4.4)},${n(cy)}L${n(cx)},${n(cy + 4.4)}L${n(cx - 4.4)},${n(cy)}Z`, CHECK); }).join('')).join('') + line(`M${n(x - w * 1.2 + sw)},${n(27 - up * 0.7)}L${n(x + w * 1.3 + sw)},${n(27 - up)}`, CHECK, 2.6) });
  return { back: z < 0 ? tail : '', front: (z >= 0 ? tail : '') + front, edge: turns.map((e) => e.outline(v)) };
}
