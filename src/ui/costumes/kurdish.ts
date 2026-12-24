// The Kurdish outfit (everyday), the man's and the boy's half: the jacket open to the waist over a cream shirt, tucked into
// a wide flowered sash wound round and round, very full trousers gathered at the waist and the ankle, white knitted shoes,
// a turban wrapped from a checked cloth with its fringed end left hanging. Nothing else in the wardrobe has this outline.
import { Lathe, Egg, View, fill, inside, leaf, line, mass, oval, poly, shift, soften, type P2, type P3, type Tone } from '../costume3d';
import { kurdishDress } from './kurdishDress';
import { CREAM_CLOTH, GOLD, HEAD_D, behindBody, bloom, cuffHand, headOf, headShade, posed, sleeve, type Fig, type HeadPose, type Limb, type StandPose, type Xp } from './common';

export interface Cloth { /** The jacket, the trousers, the dress; its trims a step deeper; the sleeves a step lighter. */ suit: Tone; suitD: string; sleeve: Tone; sash: Tone; petals: string[]; stitch: string }
export const KURD: Record<string, Cloth> = {
  blue: { suit: { c: '#356BC0', sh: '#1B1A66', op: 0.44, hi: '#5F93DE' }, suitD: '#264A8C', sleeve: { c: '#4F8BDB', sh: '#1D1C78', op: 0.42, hi: '#86B8F2' }, sash: { c: '#D83F4E', sh: '#560C3C', op: 0.44, hi: '#F2707A' }, petals: ['#FFD166', '#FFF3DC', '#7FC4A5'], stitch: '#F1C65B' },
  olive: { suit: { c: '#6F8F4A', sh: '#1E3A3A', op: 0.36 }, suitD: '#53703A', sleeve: { c: '#8AAA5C', sh: '#1E3A3A', op: 0.34 }, sash: { c: '#E0892F', sh: '#6B1F1A', op: 0.34 }, petals: ['#FFF3DC', '#8E2F3C', '#FFE08A'], stitch: '#F6D77A' },
  cocoa: { suit: { c: '#A4633F', sh: '#3E0F30', op: 0.34 }, suitD: '#80492F', sleeve: { c: '#BF7B52', sh: '#3E0F30', op: 0.32 }, sash: { c: '#1F8A83', sh: '#0B2A50', op: 0.36 }, petals: ['#FFD166', '#FFF3DC', '#F2796B'], stitch: '#FFD98A' },
};
export const SHOE: Tone = { c: '#FFFBF2', sh: '#C77F86', op: 0.3 }; export const SOLE: Tone = { c: '#B9742A', sh: '#5E1F14', op: 0.4 }; export const CHECK = '#26345F';

export interface KurdPose extends StandPose {
  xp?: Xp; arms?: [Limb, Limb]; look?: Cloth;
  /** What hangs swings (-1..1): the turban's fringe, the sleeve points, the gold drops, the sash's ends. */
  fringe?: number;
  /** The wide cloth full of air (0..1: the trousers' bells, the skirt), and how far it trails to one side (units). */
  puff?: number; sway?: number;
  /** Each foot moved from where it stands (his right, his left), and how far its toes turn out (degrees). */
  feet?: [P3, P3]; toes?: [number, number];
  /** The turban sat askew: moved, turned (degrees), larger. */
  hat?: { x?: number; y?: number; r?: number; k?: number; /** Without its hanging end. */ bare?: boolean };
}
export const KURD_REST: [Limb, Limb] = [
  { s: [-42, 85, 0], e: [-68, 116, -2], h: [-73, 152, 14] },
  { s: [42, 85, 0], e: [77, 112, -2], h: [47, 124, 43], hand: 'hip' },
];
const n = (x: number) => Math.round(x * 100) / 100;
export const TORSO = new Lathe([[52, 31, 27], [63, 44, 37], [77, 54, 44], [93, 54, 44], [110, 51, 42], [126, 49, 41], [142, 49, 41]]);
export const SASH = new Lathe([[106, 53, 44.5], [113, 56.5, 47.5], [124, 57.5, 48.5], [134, 56, 47.5], [140, 53, 45]]);
/** The jacket's edge a hair wider: what is cut from it leaves no thread. */
const SLEEVE: [number, number, number] = [20, 17.5, 15];
/** A trouser leg: gathered at the waist and the ankle, its bell filling with air (`puff`) and trailing (`sway`). */
export const legOf = (d: number, [X, Y, Z]: P3, puff: number, sway: number) => new Lathe(([[108, 8, 20, d * 24, 0], [122, 22, 36, d * 27, 0], [140, 36, 44, d * 30, 0], [158, 41, 47, d * 33, 0], [174, 40.5, 44, d * 34.5, 0], [186, 35, 37, d * 35, 1], [194, 26, 28, d * 35, 2], [199, 20, 22, d * 35, 2]] as [number, number, number, number, number][])
  .map(([y, a, b, x, z]) => { const k = Math.min(1, Math.max(0, (y - 126) / 70)), bell = Math.sin(Math.PI * Math.min(1, Math.max(0, (y - 122) / 78))) ** 0.8; return [y + Y * k - puff * 5 * bell * (y > 150 ? 1 : 0), a * (1 + puff * 0.24 * bell), b * (1 + puff * 0.2 * bell), x + X * k + d * puff * 5 * bell + sway * bell, z + Z * k]; }));

export function kurdish(f: Fig, deg: number, o: KurdPose = {}): string {
  if (f.body % 2) return kurdishDress(f, deg, o);
  const v = new View(deg, o.post), hv = new View(deg + (o.head?.turn ?? 0)), L = o.look ?? KURD.blue, front = v.c, sw = o.fringe ?? 0;
  const foot = o.feet ?? ([[0, 0, 0], [0, 0, 0]] as [P3, P3]), toes = o.toes ?? [8, 8], arms = o.arms ?? KURD_REST;
  // (what runs round him sinks a little towards us, as on anything round)
  const bow = (y: number, k: number) => (th: number) => y + k * Math.cos(((th + deg) * Math.PI) / 180);
  // ---- his arms first: they darken what they lie on
  const A = arms.map((l, i) => {
    const d = i ? 1 : -1, hole = TORSO.patch(oval(90 * d, 81, 27, 14, 72), v), s0 = v.at(l.s);
    const s = sleeve(v, d, l, L.sleeve, { w: SLEEVE, hand: 17, hole, lit: [poly(oval(s0[0], s0[1] + 2, 23, 23, 28)), hole] });
    const c = cuffHand(v, f, d, l, s, { tone: CREAM_CLOTH, w: [14, 16.6], long: 11, trim: L.stitch, lining: '#E9C3B4', band: { tone: L.sash, w: 16.2, long: 6 } }, SASH);
    return { ...s, front: [...s.front, ...c.d], shade: [...s.front, ...c.hand, poly(oval(...s.wrist, 15, 15, 32))], hole, under: c.under, over: c.over, top: !!l.over, at: c.at };
  }).sort((p, q) => p.z - q.z);
  const cast = (x: number, y: number) => A.filter((a) => !a.behind).flatMap((a) => a.shade.map((d) => shift(d, x, y))), head0 = headShade(f, v, o, 2, 10);
  const hands = o.still ? A.map((a) => a.at) : undefined;
  // ---- the sash, wound round him: three soft turns, a row of large flowers, a knot at his left with two fringed ends
  const sashD = SASH.outline(v, bow(108, 2), bow(138.5, 2.6)), F = 9;
  const wind = [[-150, 117, 8], [-40, 116, 9], [70, 118, 8], [-95, 129.5, -7], [15, 130.5, -8], [125, 129.5, -7], [180, 131, 7]].map(([t, y, a]) => SASH.fold([[t - 42, y - a * 0.4], [t, y], [t + 42, y + a * 0.4]], v, 4.6, true));
  let fl = '';
  for (let i = 0; i < F; i++) { const t = (i * 360) / F - 20, k = i % 3; if (Math.abs(((t - 56 + 540) % 360) - 180) > 16) fl += bloom(SASH, v, t, bow(123.4, 2.2)(t), 9.4, L.petals[k === 1 ? 1 : 0], k === 1 ? L.petals[0] : L.sash.c, i, L.petals[2], hands); }
  const KT = 56, kf = SASH.face(KT, 123, v), knot = kf > 0.04 ? (() => {
    const [X, Y] = v.at(SASH.pt(KT, 122, 3)), w = 0.5 + 0.5 * kf, lean = sw * 13 + (o.sway ?? 0) * 0.5;
    const end = (dx: number, len: number, rest: number) => {
      const b = (rest + lean * (len / 40)) * w, x0 = X + dx * w, q = (t: number, e: number): P2 => [x0 + b * t * t + e * w * (4.6 + 7.4 * t ** 0.8), Y + 3 + len * t + Math.abs(e) * -1.5 * t];
      const side = (e: number) => Array.from({ length: 9 }, (_, i) => q(i / 8, e)), cloth = poly([...side(-1), ...side(1).reverse()]), low = [q(0.8, -1.05), q(0.8, 1.05)], [a, c] = [q(1, -0.86), q(1, 0.86)];
      const tuft = [0, 1, 2, 3].map((i) => { const u = i / 3, x = a[0] + (c[0] - a[0]) * u, y = a[1] + (c[1] - a[1]) * u; return `M${n(x)},${n(y)}l${n(lean * 0.12)},6.4`; }).join('');
      return { d: cloth, svg: line(tuft, L.petals[0], 4) + mass([cloth], L.sash, { dx: -3, dy: -2, over: line(`M${low.map((p) => p.map(n).join(',')).join('L')}`, L.stitch, 3) }) };
    };
    const a = end(5, 33, 9), b = end(-3, 44, -2), k = poly(oval(X, Y, 11.5 * w, 10, 36));
    return { d: [a.d, b.d, k], svg: a.svg + b.svg + mass([k], L.sash, { dx: -3, dy: -3.4, cast: [poly(oval(X + 3.4 * w, Y + 1, 2.2 * w, 7.4, 20, 24))] }) };
  })() : null;
  // ---- the trousers: two great bells of cloth, pulled in at the waist and at the ankle, a red band closing them
  const LEG = [-1, 1].map((d, i) => legOf(d, foot[i], o.puff ?? 0, o.sway ?? 0)), legD = LEG.map((l) => l.outline(v)), order = [0, 1].sort((a, b) => v.z([a ? 37 : -37, 0, 0]) - v.z([b ? 37 : -37, 0, 0]) || a - b);
  const under = [shift(sashD, 1, 6), ...cast(3, 6), ...(knot?.d ?? []).map((d) => shift(d, 3, 4))];
  const cuffL = [-1, 1].map((d, i) => { const [X, Y, Z] = foot[i]; return new Lathe([[193 + Y, 22, 24, d * 35 + X, 2 + Z], [198 + Y, 23, 25, d * 35 + X, 2 + Z], [203.5 + Y, 22, 24, d * 35 + X, 2 + Z]]).outline(v, (t) => 194 + Y + 1.6 * Math.cos(((t + deg) * Math.PI) / 180), (t) => 203 + Y + 2 * Math.cos(((t + deg) * Math.PI) / 180)); });
  const legs = order.map((i, k) => {
    const d = i ? 1 : -1, l = LEG[i], folds: string[] = [];
    // (few and long: down from the sash, up from the ankle)
    for (const [t, y1, b] of [[-128, 166, 6], [-58, 160, -8], [22, 170, 9], [92, 160, 7], [160, 166, -7]]) folds.push(l.fold([[t * d, 136], [(t + b * 0.6) * d, (136 + y1) / 2], [(t + b * 2) * d, y1]], v, 5.6));
    for (const [t, y0, b] of [[-150, 176, 5], [-92, 172, -5], [-24, 175, -7], [52, 170, 6], [120, 175, 6]]) folds.push(l.fold([[t * d, 199], [(t + b * 0.4) * d, (199 + y0) / 2], [(t + b * 1.6) * d, y0]], v, 6));
    return mass([legD[i]], L.suit, { dx: -9, dy: -4, cast: [...folds, ...under, ...(k ? [] : [shift(legD[order[1]], front >= 0 ? -4 : -4, 4)])] })
      + mass([cuffL[i]], L.sash, { dx: -5, dy: -2, cast: [shift(legD[i], 0, 2.5)] });
  }).join('');
  // ---- the shoes: white, knitted, turned up a little at the toe
  const shoes = order.map((i) => {
    const d = i ? 1 : -1, [X, Y, Z] = foot[i], dip = Math.max(-34, Y * 1.1), yaw = d * toes[i], c = Math.cos((yaw * Math.PI) / 180), q = Math.sin((yaw * Math.PI) / 180), P = (x: number, y: number, z: number): P3 => [d * 36 + X + x * c + z * q, y + Y, 4 + Z - x * q + z * c];
    const e = new Egg(P(0, 206, 8), [20, 10.5, 29], -4 - dip, yaw), toe = new Egg(P(0, 202 - dip * 0.36, 31), [10.5, 8.5, 10], -22 - dip, yaw), sole = new Egg(P(0, 212.6, 8), [21, 4.4, 30.5], -dip, yaw);
    const knit = [0.86, 0.52].map((z) => e.line([0, -0.62, z], [[-13, 5], [-7, 1.4], [0, 0], [7, 1.4], [13, 5]], v)).join('');
    return mass([sole.outline(v)], SOLE) + mass([e.outline(v), toe.outline(v)], SHOE, { dx: -3, dy: -3.6, cast: [shift(cuffL[i], 0, 4)], over: line(knit, L.sash.c, 2.8) });
  }).join('');
  // ---- the jacket, open over the shirt, its edges bound in red and gold
  const vee = soften([[-33, 48], [-30, 64], [-19, 90], [-9, 114]], 6), veeR = vee.map(([t, y]) => [-t, y] as P2), open: P2[] = [...vee, ...veeR.slice().reverse()];
  const shirt = mass([TORSO.patch(open, v)], CREAM_CLOTH, { dx: 0, dy: 0, cast: [head0, ...cast(3, 5), TORSO.fold([[2, 78], [1, 96], [2, 112]], v, 3.4)], over: [84, 97].map((y) => fill(TORSO.decal(-5, y, oval(0, 0, 2.6, 2.6, 18), v), L.sash.c)).join('') });
  const trim = [vee, veeR].map((q, i) => line(TORSO.line(q.map(([t, y]) => [t + (i ? 4.4 : -4.4), y] as P2), v), L.sash.c, 8.6) + line(TORSO.line(q.map(([t, y]) => [t + (i ? 9 : -9), y] as P2), v), L.stitch, 2.8)).join('');
  const back = fill(TORSO.patch([...oval(180, 78, 27, 0.01, 2)], v), L.suitD) + bloom(TORSO, v, 180, 82, 11, L.petals[0], L.sash.c, 0, L.petals[2]);
  const under2 = [head0, ...cast(3, 5)];
  const jacket = mass([TORSO.outline(v, 52, 130)], L.suit, { dx: -7, dy: -4, cast: [...under2, TORSO.fold([[150, 110], [146, 98], [140, 90]], v, 4.6), TORSO.fold([[-150, 110], [-146, 98], [-140, 90]], v, 4.6)], over: trim + back });
  const neck = fill(new Lathe([[40, 20, 20], [70, 22, 21]]).outline(v), f.skin > 3 ? '#8E5530' : '#D97F5E');
  const stand = mass([new Lathe([[46, 27, 26], [64, 33, 31]]).outline(v)], CREAM_CLOTH, { dx: -4, dy: 0, cast: [head0] });
  // the shirt's collar, its two points over the jacket's edge
  const col = front > 0 ? [1, -1].map((s) => TORSO.patch([[3 * s, 64], [13 * s, 81], [33 * s, 68], [38 * s, 52], [8 * s, 52]], v)).map((q) => (q ? mass([q], CREAM_CLOTH, { dx: -2.5, dy: -3, cast: [headShade(f, v, o, 1, 5)] }) : '')).join('') : '';
  const sash = mass([sashD], L.sash, { dx: -7, dy: -4, cast: [...wind, ...cast(3, 5)], over: fl + line(SASH.ring(bow(109, 2), v), L.stitch, 2.8) + line(SASH.ring(bow(137.6, 2.6), v), L.stitch, 2.8) });
  // ---- together: an arm that starts behind him comes back over him from the elbow on
  const far = A.filter((a) => a.far || a.behind).map((a) => a.under + a.svg + a.over).join(''), low = shoes + legs;
  let s = neck + stand + jacket + shirt + col + sash + (front > -0.2 && knot ? knot.svg : ''), over = '';
  for (const a of A) if (!a.behind || !a.far) { const q = a.under + behindBody(a, [TORSO.outline(v, 52, 130), sashD, ...(a.far ? legD : [])]) + a.over; if (a.top) over += q; else s += q; }
  if (front <= -0.2 && knot) s += knot.svg;
  // ---- the head and the turban over short hair
  const T = turban(hv, sw, L, o.hat), head = headOf(f.hair ? { ...f, hair: 1 } : f, hv.deg, o.xp, o.head);
  return posed(f, v, o, far, low, s, T.back + head + (hv.c > -0.6 ? inside(HEAD_D, `<g opacity=".28" transform="translate(2 8)">${T.edge.replace(/fill="[^"]*"/g, 'fill="#4A1626"')}</g>`) : '') + T.front, over);
}

/** The turban: a long checked cloth wound round the head turn over turn, each turn its own soft roll, the last crossing
 *  over the brow, its fringed end hanging behind one ear. */
export function turban(v: View, swing: number, L: Cloth, hat: KurdPose['hat'] = {}): { back: string; front: string; edge: string } {
  const E = (y: number, r: P3, pitch: number, rl: number) => new Egg([0, y, -2], r, pitch, 0, rl), CL = CREAM_CLOTH;
  const check = (e: Egg, lats: number[], k: number, m: number) => lats.map((lat, j) => Array.from({ length: m }, (_, i) => {
    const a = ((i + (j % 2) * 0.5) * 2 * Math.PI) / m, c = Math.sqrt(1 - lat * lat), q: P3 = [c * Math.sin(a), -lat, c * Math.cos(a)];
    return fill(e.decal(q, [[0, -k], [k * 1.05, 0], [0, k], [-k * 1.05, 0]], v, 0.14), CHECK);
  }).join('')).join('');
  // the crown, all check; the brow roll; then the two turns that cross over the brow, each edged with two dark stripes
  const crown = E(-62, [54, 32, 53], -4, 0), brow = E(-37.5, [61.5, 15.5, 60], -9, 0), one = E(-52, [61, 14.5, 60], -6, 12), two = E(-50.5, [62, 14, 61], -3, -13);
  const D = (e: Egg) => e.outline(v), stripe = (e: Egg) => [0.46, 0.1, -0.42].map((q) => line(e.ring(q, v), CHECK, 3)).join('');
  // (the cloth pulled tight where it turns: a few long folds along each roll)
  const pull = (e: Egg, at: number[]) => at.map((a) => { const P: P2[] = []; for (let i = 0; i <= 10; i++) { const t = ((a + i * 4.6) * Math.PI) / 180, la = 0.12 - 0.02 * i, c = Math.sqrt(1 - la * la), q: P3 = [c * Math.sin(t), -la, c * Math.cos(t)]; if (e.face(q, v) < 0.02) return ''; P.push(v.at(e.pt(q, 1))); } return leaf(P, 3.4, true); });
  const front = mass([D(crown)], CL, { dx: -6, dy: -6, cast: [shift(D(one), 0, -5), shift(D(two), 0, -5)], over: check(crown, [0.2, 0.44, 0.66, 0.84], 5.4, 16) })
    + mass([D(brow)], CL, { dx: -5, dy: -4, cast: [shift(D(one), 1, 4), shift(D(two), 1, 4)], over: check(brow, [-0.42, 0.2], 5.2, 20) })
    + mass([D(one)], CL, { dx: -5, dy: -6, cast: [shift(D(two), 1, 4), ...pull(one, [-70, 30, 120, 210])], over: stripe(one) })
    + mass([D(two)], CL, { dx: -5, dy: -6, cast: pull(two, [-40, 50, 150, 250]), over: stripe(two) });
  // the hanging end, behind the ear on his left: checked, closed by a red line, its fringe under it
  const th = (124 * Math.PI) / 180, P: P3 = [58 * Math.sin(th), 0, 56 * Math.cos(th)], x = v.x(P), z = v.z(P), fc = Math.abs(v.z([Math.sin(th), 0, Math.cos(th)])), w = 13 * (0.55 + 0.45 * fc), sw = swing * 24, up = Math.abs(swing) * 9;
  const Q = (t: number, e: number): P2 => [x + sw * t ** 1.6 + e * w * (1 + 0.14 * t), -34 + 66 * t - up * t * t + e * swing * 3 * t], side = (e: number) => Array.from({ length: 11 }, (_, i) => Q(i / 10, e)), d = poly([...side(-1), ...side(1).reverse()]);
  const dia = (t: number, e: number, k: number) => { const [a, b] = Q(t, e); return `M${n(a)},${n(b - k)}L${n(a + k)},${n(b)}L${n(a)},${n(b + k)}L${n(a - k)},${n(b)}Z`; };
  const tail = line([-0.8, -0.27, 0.27, 0.8].map((e) => { const p = Q(1, e); return `M${n(p[0])},${n(p[1])}l${n(swing * 4)},8`; }).join(''), CHECK, 4.2)
    + mass([d], CL, { dx: -3.4, dy: -2, cast: [shift(D(brow), 0, 6)], over: fill([[0.42, -0.45], [0.42, 0.5], [0.56, 0.02], [0.7, -0.45], [0.7, 0.5]].map(([t, e]) => dia(t, e, 4.6)).join(''), CHECK) + line(`M${Q(0.88, -1.2).map(n).join(',')}L${Q(0.88, 1.2).map(n).join(',')}`, L.sash.c, 4.4) });
  const h = hat, tf = h.x || h.y || h.r || h.k ? ` transform="translate(${n(h.x ?? 0)} ${n(h.y ?? 0)}) rotate(${n(h.r ?? 0)} 0 -34) translate(0 -34) scale(${n(h.k ?? 1)}) translate(0 34)"` : '', G = (s: string) => (s && tf ? `<g${tf}>${s}</g>` : s);
  const end = hat?.bare ? '' : tail; return { back: z < 0 ? G(end) : '', front: G((z >= 0 ? end : '') + front), edge: G([brow, one, two].map((e) => fill(D(e), '#000')).join('')) };
}
