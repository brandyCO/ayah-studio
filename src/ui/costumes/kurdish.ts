// The Kurdish outfit (everyday): the jacket open to the waist over a cream shirt, tucked into a wide flowered sash wound
// round and round, very full trousers gathered at the waist and the ankle, white knitted shoes, a turban wrapped from a
// checked cloth with its fringe left hanging. Nothing else in the wardrobe has this outline.
import { Lathe, Egg, View, both, fill, inside, line, mass, oval, poly, shift, tube, type P2, type P3, type Tone } from '../costume3d';
import { HEAD_D, bodyFit, headOf, limb, type Fig, type Limb, type Xp } from './common';

export interface Cloth { suit: Tone; suitD: string; sash: Tone; petals: string[]; stitch: string }
export const KURD: Record<string, Cloth> = {
  slate: { suit: { c: '#4F6D94', sh: '#1B1A4E', op: 0.32 }, suitD: '#36507A', sash: { c: '#C93A4B', sh: '#4E0C3A', op: 0.36 }, petals: ['#FFD166', '#FFF3DC', '#7FC4A5'], stitch: '#F1C65B' },
  olive: { suit: { c: '#7F8A5C', sh: '#1F2A2E', op: 0.32 }, suitD: '#5C663D', sash: { c: '#E0892F', sh: '#6B1F1A', op: 0.34 }, petals: ['#FFF3DC', '#8E2F3C', '#FFE08A'], stitch: '#F6D77A' },
  cocoa: { suit: { c: '#9A6B52', sh: '#3A1030', op: 0.32 }, suitD: '#74493A', sash: { c: '#1F8A83', sh: '#0B2A50', op: 0.36 }, petals: ['#FFD166', '#FFF3DC', '#F2796B'], stitch: '#FFD98A' },
};
const SHIRT: Tone = { c: '#FFF7E8', sh: '#7B5B86', op: 0.24 }, TURB: Tone = { c: '#FBF3E2', sh: '#6B4F7E', op: 0.28 }, CHECK = '#3B3A4A', SHOE: Tone = { c: '#FFFDF6', sh: '#6B5B86', op: 0.28 };

export interface KurdPose { xp?: Xp; arms?: [Limb, Limb]; fringe?: number; look?: Cloth }
export const KURD_REST: [Limb, Limb] = [
  { s: [-43, 87, 0], e: [-79, 121, 0], h: [-47, 139, 43] },
  { s: [43, 87, 0], e: [79, 121, 0], h: [47, 139, 43] },
];
const n = (x: number) => Math.round(x * 100) / 100;
const TORSO = new Lathe([[52, 30, 26], [64, 44, 36], [80, 54, 43], [100, 58, 46], [120, 57, 46], [140, 55, 45], [156, 54, 45]]);
const SASH = new Lathe([[119, 58, 48], [128, 61.5, 51], [142, 62, 52], [154, 59.5, 50]]);
const LEG = [-1, 1].map((d) => new Lathe([[138, 28, 40, d * 29], [152, 40, 46, d * 34], [168, 48, 50, d * 39], [181, 44, 45, d * 39], [191, 29, 31, d * 37, 1], [198, 20, 22, d * 35, 2]]));
const pt = (p: P2) => `${n(p[0])},${n(p[1])}`;

export function kurdish(f: Fig, deg: number, o: KurdPose = {}): string {
  const v = new View(deg), L = o.look ?? KURD.slate, front = v.c, fit = bodyFit(f);
  // ---- shoes: white knitted, turned up a little at the toe
  const shoes = [-1, 1].map((d) => {
    const e = new Egg([d * 36, 206, 11], [21, 10.5, 29], -4, d * 8), toe = new Egg([d * 40, 202.5, 33], [10, 8, 9], -20, d * 8), sole = new Egg([d * 36, 212.4, 11], [21.5, 4.6, 30], 0, d * 8);
    return [v.z([d * 34, 0, 10]), mass([sole.outline(v)], { c: '#B98A5C', sh: '#4E2412', op: 0.4 }) + mass([e.outline(v), toe.outline(v)], SHOE, { dx: -3, dy: -3.5, inner: line(e.line([0, -0.5, 0.8], [[-14, 6], [-7, 2], [0, 0], [7, 2], [14, 6]], v), '#CFC4DA', 2.2) + line(e.line([0, -0.8, 0.45], [[-14, 4], [-7, 1], [0, 0], [7, 1], [14, 4]], v), '#CFC4DA', 2.2) })] as [number, string];
  }).sort((a, b) => a[0] - b[0]);
  // ---- the trousers, two great bells of cloth, their folds running from the waist and gathered again at the ankle
  const legs = LEG.map((l, i) => {
    const d = i ? 1 : -1;
    let folds = '';
    // (few, long and soft: down from the sash, up from the gathered ankle)
    for (const [t, y0, y1, lean] of [[-150, 155, 176, 5], [-96, 155, 172, -4], [-38, 156, 171, -7], [34, 155, 174, 7], [92, 156, 171, 4], [150, 155, 174, -5]]) folds += line(l.line([[t * d, y0], [(t + lean * 0.4) * d, (y0 + y1) / 2], [(t + lean * 1.6) * d, y1]], v), L.suitD, 3);
    for (const [t, y0] of [[-160, 181], [-120, 184], [-74, 180], [-30, 183], [10, 178], [52, 183], [104, 179], [140, 184]]) folds += line(l.line([[(t + 5) * d, y0], [(t + 1) * d, (y0 + 200) / 2], [t * d, 201]], v), L.suitD, 3);
    const cuffL = new Lathe([[194, 21, 23, d * 35, 2], [202, 21.5, 23.5, d * 35, 2]]);
    return [v.z([d * 37, 0, 0]), l.outline(v), folds, mass([cuffL.outline(v)], { ...L.suit, c: L.suitD }, { dx: -4, dy: -2 })] as [number, string, string, string];
  }).sort((a, b) => a[0] - b[0]);
  const bell = legs.map((l, i) => l[3] + (i ? both([legs[0][1]], fill(shift(l[1], front >= 0 ? -5 : -5, 4), L.suit.sh, ' fill-opacity=".26"')) : '') + mass([l[1]], L.suit, { dx: -8, dy: -5, inner: l[2] })).join('');
  // ---- the jacket and the shirt under it
  const vee: P2[] = [[-34, 50], [-30, 66], [-17, 98], [-7, 124], [7, 124], [17, 98], [30, 66], [34, 50]];
  const shirt = fill(TORSO.patch(vee, v), SHIRT.c) + line(TORSO.line([[0, 74], [0, 122]], v), '#D9C9D8', 2.4)
    + [84, 97, 110].map((y) => fill(TORSO.decal(0, y, oval(0, 0, 2.4, 2.4, 12), v), '#BFA6BE')).join('');
  const hem = (s: 1 | -1, k: number): P2[] => vee.slice(0, 4).map(([t, y]) => [(t - k) * s, y] as P2);
  const edge = ([1, -1] as const).map((s) => line(TORSO.line(hem(s, 3), v), L.suitD, 7) + line(TORSO.line(hem(s, 8.5), v), L.stitch, 2, ' stroke-dasharray="0.1 5"')).join('');
  const seamB = line(TORSO.line([[180, 60], [180, 122]], v), L.suitD, 2.6) + line(TORSO.line([[142, 72], [150, 96], [152, 122]], v) + TORSO.line([[218, 72], [210, 96], [208, 122]], v), L.suitD, 2.6);
  const torso = mass([TORSO.outline(v, 52, 150)], L.suit, { dx: -7, dy: -5, inner: shirt + edge + seamB });
  // the shirt's collar, its two points on the jacket
  const col = ([1, -1] as const).map((s) => { const q = TORSO.patch([[2 * s, 66], [16 * s, 81], [35 * s, 69], [38 * s, 54], [10 * s, 54]], v); return fill(q ? shift(q, 2, 3) : '', SHIRT.sh, ' fill-opacity=".3"') + (q ? mass([q], SHIRT, { dx: -2.5, dy: -2.5 }) : ''); }).join('');
  // ---- the sash
  const wrapLines = [[127, 4], [137, -5], [146.5, 4]].map(([y, a]) => line(SASH.ring((t) => y + a * Math.sin((t * Math.PI) / 180 + y), v), '#8E1F3F', 2.6)).join('');
  let flowers = '';
  const F = 13;
  for (let i = 0; i < F; i++) for (const [row, y] of [[0, 129.5], [1, 143.5]]) {
    const t = -180 + (i + row * 0.5) * (360 / F), c = L.petals[(i + row) % 3];
    if (SASH.face(t, y, v) < 0.12) continue;
    flowers += [0, 1, 2, 3, 4].map((k) => { const a = (k / 5) * 2 * Math.PI + i; return fill(SASH.decal(t, y, oval(3.3 * Math.cos(a), 3.3 * Math.sin(a), 2.5, 2.5, 12), v), c); }).join('') + fill(SASH.decal(t, y, oval(0, 0, 1.8, 1.8, 10), v), L.sash.c);
  }
  const sashD = SASH.outline(v, 119, 154);
  const sash = fill(shift(sashD, 2, 7), L.suit.sh, ' fill-opacity=".28"');
  const knotAt = SASH.pt(20, 137, 4), kn = SASH.face(20, 137, v) > 0.05;
  const knot = kn ? (() => {
    const X = v.x(knotAt), w = 0.55 + 0.45 * SASH.face(20, 137, v);
    const tail = (dx: number, len: number, lean: number) => mass([`M${n(X - 6 * w + dx)},139L${n(X + 6 * w + dx)},139L${n(X + (10 + lean) * w + dx)},${139 + len}L${n(X + (-9 + lean) * w + dx)},${141 + len}Z`], L.sash, { dx: -3, dy: -2, inner: [0, 1, 2].map((k) => `<circle cx="${n(X + dx + lean * w * (k / 3) + (k % 2 ? 3 : -2) * w)}" cy="${148 + k * 8}" r="2.4" fill="${L.petals[k]}"/>`).join('') })
      + line([-6, -1, 4, 8].map((q) => `M${n(X + (q + lean) * w + dx)},${140 + len}v5`).join(''), L.petals[0], 2.2);
    return tail(5 * w, 27, 5) + tail(-5 * w, 34, -3) + mass([poly(oval(X, 137, 11 * w, 9.5, 24))], L.sash, { dx: -3, dy: -3, inner: line(`M${n(X - 5 * w)},131q${n(5 * w)},6 ${n(9 * w)},8`, '#8E1F3F', 2.4) });
  })() : '';
  // ---- the arms
  const A = (o.arms ?? KURD_REST).map((l, i) => limb(v, f, i ? 1 : -1, l, L.suit, { w: [20, 16], cuff: (w, d) => cuff(v, w, d, L) })).map((a, i) => ({ ...a, far: v.z((o.arms ?? KURD_REST)[i].h) < -12, up: tube([(o.arms ?? KURD_REST)[i].s, (o.arms ?? KURD_REST)[i].e], [20, 18], v) })).sort((a, b) => a.z - b.z);
  const near = (z: number) => z > -24;
  // ---- together
  // (a hand that goes round to the far side is hidden by the body; the upper arm is not)
  let s = A.filter((a) => a.far || !near(a.z)).map((a) => a.svg).join('');
  s += shoes.map((q) => q[1]).join('') + bell + both(legs.map((l) => l[1]), sash);
  s += torso + mass([sashD], L.sash, { dx: -6, dy: -4, inner: wrapLines + flowers });
  s += both([sashD, TORSO.outline(v), ...legs.map((l) => l[1])], A.filter((a) => near(a.z)).map((a) => (a.far ? fill(shift(a.up, 4.5, 5), L.suit.sh, ' fill-opacity=".32"') : a.cast)).join(''));
  if (front > 0) s += knot;
  s += A.filter((a) => near(a.z)).map((a) => (a.far ? mass([a.up], L.suit, { dx: -4, dy: -3.5 }) : a.svg)).join('');
  if (front <= 0) s += knot;
  // ---- the neck, the collar, the head and the turban
  const neck = new Lathe([[40, 20, 20], [70, 22, 21]]);
  const stand = new Lathe([[43, 28, 27], [64, 33, 31]]);
  s = s.replace(torso, fill(neck.outline(v), '#D97F5E') + mass([stand.outline(v)], SHIRT, { dx: -4, dy: 0 }) + torso);
  const T = turban(v, o.fringe ?? 0), head = headOf(f.hair ? { ...f, hair: 1 } : f, v.deg, o.xp); // (short hair under the turban)
  s += (front > 0 ? both([TORSO.outline(v), ...A.map((a) => a.d)], fill(shift(HEAD_D, 4, 14), L.suit.sh, ` fill-opacity=".22"${fit.back}`)) + col : '');
  s = fit.wrap(s) + T.back + head + (front > -0.5 ? inside(HEAD_D, T.edge.map((d) => fill(shift(d, 2, 8), '#4A1626')).join('').replace(/^(.*)$/, '<g opacity=".28">$1</g>')) : '') + T.front;
  return s;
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
  const roll = (y: number, r: P3, pitch: number, rl: number, z = -2) => new Egg([0, y, z], r, pitch, 0, rl);
  const cap = roll(-66, [46, 25, 45], 0, 0), turns: [Egg, boolean][] = [[roll(-67, [54, 19, 53], -5, -5), true], [roll(-39, [62.5, 19, 61], -9, 5), true], [roll(-53, [61.5, 12.5, 60.5], -7, -9), false]];
  const check = (e: Egg, lat: number, off: number, k: number) => {
    let s = '';
    for (let i = 0; i < 22; i++) {
      const t = ((i + off) * 360) / 22, a = (t * Math.PI) / 180, c = Math.sqrt(1 - lat * lat), q: P3 = [c * Math.sin(a), -lat, c * Math.cos(a)];
      s += fill(e.decal(q, [[0, -k], [k * 1.05, 0], [0, k], [-k * 1.05, 0]], v, 0.12), CHECK);
    }
    return s;
  };
  const one = ([e, dark]: [Egg, boolean]) => mass([e.outline(v)], TURB, { dx: -4, dy: -6.5,
    inner: dark ? check(e, 0.4, 0.5, 5) + check(e, -0.05, 0, 5.6) + check(e, -0.5, 0.5, 5) : line(e.ring(0.05, v), CHECK, 3) });
  const front = mass([cap.outline(v)], { ...TURB, c: '#EFE3CF' }, { dx: -4, dy: -5 }) + turns.map(one).join('');
  // the hanging end, behind the ear on his left
  const th = (128 * Math.PI) / 180, P: P3 = [58 * Math.sin(th), 0, 56 * Math.cos(th)], x = v.x(P), z = v.z(P), fc = Math.abs(v.z([Math.sin(th), 0, Math.cos(th)])), w = 12 * (0.55 + 0.45 * fc), sw = swing * 6;
  const d = `M${n(x - w)},-30L${n(x + w)},-30Q${n(x + w * 1.15 + sw * 0.4)},4 ${n(x + w * 1.1 + sw)},32L${n(x - w * 0.9 + sw)},32Q${n(x - w * 0.95 + sw * 0.4)},4 ${n(x - w)},-30Z`;
  const tail = line([-0.7, -0.25, 0.2, 0.65, 1].map((k) => `M${n(x + k * w + sw)},31v10`).join(''), CHECK, 2.6) + mass([d], TURB, { dx: -3, dy: -2, inner: [0, 1, 2].map((r) => [-0.42, 0.5].map((k, j) => { const cx = x + k * w + sw * (r / 4), cy = -10 + r * 13 + j * 6.5; return fill(`M${n(cx)},${n(cy - 4.4)}L${n(cx + 4.4)},${n(cy)}L${n(cx)},${n(cy + 4.4)}L${n(cx - 4.4)},${n(cy)}Z`, CHECK); }).join('')).join('') + line(`M${n(x - w * 1.2 + sw)},27H${n(x + w * 1.3 + sw)}`, CHECK, 2.6) });
  return { back: z < 0 ? tail : '', front: (z >= 0 ? tail : '') + front, edge: turns.map(([e]) => e.outline(v)) };
}
