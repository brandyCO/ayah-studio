// The Kurdish woman, round two: spring has come and she has it on. A dress strewn with great flowers, held out wide to
// show them, a long open waistcoat of indigo velvet, sleeves that end in points down to her knees, a twisted band with real
// blossoms on it over a cream scarf; in her hand a crown imperial, the lily of the Kurdish mountains whose bells hang down.
// Its shape in plain black: a tall flower with bells on one side, a great wing of skirt on the other.
// Her feeling: it smells too good to stop. The joke: it makes her sneeze, and the flowers are blown off her dress.
import { Egg, Lathe, View, curve, fill, inside, leaf, line, mass, oval, poly, shift, soften, tube, type P2, type P3, type Tone } from '../../costume3d';
import { HEAD_D, headShade, type Fig } from '../common';
import { HEAD, deepLathe, type Art, type Costume, type Kit, type Piece, type Pose } from '../kit/build';
import { D, flat, mix, soft, type Frame, type Stance, type SuitPose } from '../kit/frame';
import { bareDeep, bareFace, clothCuff, legTube, n2 as n } from '../kit/parts';
import { cuffLine, elbowFolds, inkArm, lit, turned as round } from '../kit/stuff';
import { shoe } from './kurdish2';
import type { V3 } from '../../rig/skeleton';
import type { Weights } from '../../rig/mesh';

const ROSE: Tone = { c: '#E8437F', sh: '#560A55', op: 0.46, hi: '#FFA6BE', back: '#C452A6', ink: '#470A38' }, INDIGO: Tone = { c: '#3F42B0', sh: '#150B4E', op: 0.52, hi: '#8E9BF2', back: '#6E5AD0', ink: '#170E45' }, GOLD: Tone = { c: '#FBB43E', sh: '#8A2A1C', op: 0.5, hi: '#FFE9A8', back: '#E88A4E', ink: '#4A1420', inkW: 1.1 };
const CREAM: Tone = { c: '#FFF8EA', sh: '#8A62A8', op: 0.32, hi: '#FFFFFF', back: '#EFCBCB', ink: '#3E2A55' }, SKIN: Tone = { c: '#F5B092', sh: '#B4566A', op: 0.55, hi: '#FFD9C2', back: '#EE9C8C', ink: '#6B2A2C' }, LEAF: Tone = { c: '#3FAE7C', sh: '#0E4A5C', op: 0.5, hi: '#9BE3A8', back: '#3B8FA0', ink: '#0C3A40', inkW: 1.1 };
const BELLS: Tone = { c: '#FF7A2B', sh: '#A1163A', op: 0.5, hi: '#FFC27A', back: '#F0587A', ink: '#5E0F22', inkW: 1.1 };
/** The flowers of the cloth: their petals, their middle. */
const KINDS: { t: Tone; eye: string; ring: string }[] = [
  { t: { ...CREAM, inkW: 1.1, ink: '#5A1846' }, eye: '#FFB52E', ring: '#E8437F' }, { t: { c: '#FFCB3D', sh: '#B4461C', op: 0.42, hi: '#FFF0A6', ink: '#5A1846', inkW: 1.1 }, eye: '#C22B4E', ring: '#FFF3D6' }, { t: { c: '#7FD0F2', sh: '#3A3FA8', op: 0.42, hi: '#D6F3FF', ink: '#4A1050', inkW: 1.1 }, eye: '#FFE07A', ring: '#FFFFFF' },
];

const STANCE: Stance<SuitPose> = { deg: -26, pose: {
  still: true, xp: 'happy', post: { hip: 6, chest: -4, hips: -0.05, shoulders: 0.08 },
  arms: [{ s: [-39, 84, 0], e: [-84, 118, 24], h: [-112, 74, 40] }, { s: [39, 84, 0], e: [90, 82, -12], h: [131, 101, 4] }],
  legs: [[[-17, 138, 0], [-38, 168, 20], [-54, 198, 24]], [[17, 138, 0], [38, 168, -8], [64, 197, -22]]], feet: [{ yaw: 6 }, { yaw: 24 }],
  head: { turn: 3, tilt: -4, gaze: [-0.4, -0.1] },
} };

// ---------- the skirt: gathered under the waistcoat, its right side held out by her hand; drawn as it hangs
/** The places where its hem turns under, from her right round to the corner she holds; where the cloth of each comes from. */
const CUSP: P2[] = [[-90, 190], [-66, 196], [-36, 199], [-2, 198], [32, 192], [66, 181], [98, 166], [128, 146], [148, 117]];
const FROM: P2[] = [[-46, 112], [-38, 112], [-22, 112], [-4, 112], [14, 112], [36, 112], [72, 117], [110, 116], [141, 113]], CORNER: P2 = [146, 111];
const hem = (off = 0): P2[] => { const Q: P2[] = []; for (let i = 0; i < CUSP.length - 1; i++) { const [a, b] = [CUSP[i], CUSP[i + 1]], l = Math.hypot(b[0] - a[0], b[1] - a[1]), nx = -(b[1] - a[1]) / l, ny = (b[0] - a[0]) / l; for (let j = 0; j < 12; j++) { const t = j / 12, w = Math.sin(Math.PI * t) ** 0.8 * l * 0.21, x = a[0] + (b[0] - a[0]) * t + nx * w, y = a[1] + (b[1] - a[1]) * t + ny * w, k = i + t, m = Math.floor(k), f: P2 = [mix(FROM[m][0], FROM[Math.min(8, m + 1)][0], t), mix(FROM[m][1], FROM[Math.min(8, m + 1)][1], t)], d = Math.hypot(f[0] - x, f[1] - y) || 1, o = Math.min(off, d * 0.62); Q.push([x + ((f[0] - x) / d) * o, y + ((f[1] - y) / d) * o]); } } Q.push(off ? [CORNER[0] - 3, CORNER[1] - 1] : CUSP[8]); return Q; };
const SKIRT = ((): string => poly([...soften([[-44, 100], [-52, 122], [-68, 154], [-90, 190]], 8), ...hem(), ...soften([[148, 117], [149, 111], [144, 108], [118, 118], [86, 121], [60, 113], [44, 100]], 8)]))();
/** Its flowers: where, how big, which kind, how far turned round, how narrow they look where the cloth goes round. */
const FLOWERS: [x: number, y: number, r: number, kind: number, a: number, w: number][] = [[-60, 164, 14, 1, 0.3, 0.8], [-24, 158, 20, 0, 0, 1], [10, 177, 13, 1, 0.5, 1], [32, 146, 17.5, 0, 0.9, 1], [66, 158, 14, 1, 0.6, 0.96], [97, 141, 14.5, 0, 0.2, 0.88]];
const petals = (r: number, a: number, k = 1) => [0, 1, 2, 3, 4].map((j) => { const b = a + (j / 5) * 2 * Math.PI, c = Math.cos(b), s = Math.sin(b); return poly(soften([[0.1, 0], [0.42, -0.34], [0.86, -0.42], [1.02, -0.13], [0.95, 0], [1.02, 0.13], [0.86, 0.42], [0.42, 0.34], [0.1, 0]].map(([x, y]): P2 => [(x * c - y * s) * r * k, (x * s + y * c) * r * k]), 4)); });
/** One of them, round 0,0. */
export function blossom(r: number, kind: number, a: number, leaves = true): string {
  const { t, eye, ring } = KINDS[kind], P = petals(r, a), lf = leaves ? [0.62, 3.76].map((q) => { const c = Math.cos(a + q), s = Math.sin(a + q); return leaf([[c * r * 0.5, s * r * 0.5], [c * r * 1.05 - s * r * 0.16, s * r * 1.05 + c * r * 0.16], [c * r * 1.5, s * r * 1.5]], r * 0.36, true); }) : [];
  const vein = [0, 1, 2, 3, 4].map((j) => { const b = a + (j / 5) * 2 * Math.PI; return leaf([[Math.cos(b) * r * 0.34, Math.sin(b) * r * 0.34], [Math.cos(b) * r * 0.74, Math.sin(b) * r * 0.74]], r * 0.07); }).join('');
  return (lf.length ? mass(lf, LEAF, { dx: -1.4, dy: -1.2, hi: 1.2 }) : '') + P.map((d) => mass([d], t, { dx: -r * 0.14, dy: -r * 0.17, hi: r * 0.09 })).join('') + fill(vein, t.sh, ' fill-opacity=".4"') + mass([poly(oval(0, 0, r * 0.31, r * 0.31, 28))], { c: eye, sh: '#7A1A2E', op: 0.4, ink: t.ink, inkW: 0.9 }, { dx: -r * 0.08, dy: -r * 0.08 }) + [0, 1, 2, 3, 4, 5].map((j) => fill(poly(oval(Math.cos(j * 1.047) * r * 0.16, Math.sin(j * 1.047) * r * 0.16, r * 0.045, r * 0.045, 10)), ring)).join('');
}
function skirtArt(): string {
  // (the folds: from where the hem turns under up to where the cloth is held, broad below, out to nothing)
  const cr = CUSP.slice(1, 8).map((c, i) => { const f = FROM[i + 1], u = [0.62, 0.74, 0.58, 0.8, 0.66, 0.9, 0.86][i], e: P2 = [mix(c[0], f[0], u), mix(c[1], f[1], u)], m: P2 = [mix(c[0], e[0], 0.5) + (i < 4 ? 2.4 : -1), mix(c[1], e[1], 0.5) + (i < 4 ? 0 : -2.5)]; return leaf(soften([[c[0] - 1, c[1] + 3], m, e], 9), i > 4 ? 6 : 8); });
  const top = [[-30, -50], [-8, -16], [16, 22], [34, 46]].map(([a, b], i) => leaf(soften([[a, 118], [mix(a, b, 0.4), 134], [b * 1.05, 150 + (i % 2) * 8]], 8), 4.6)), drag = [[[143, 111], [112, 125], [66, 126]], [[144, 113], [116, 136], [84, 152]], [[145, 114], [128, 137], [108, 154]], [[146, 115], [138, 130], [129, 141]]].map((q) => leaf(soften(q as P2[], 9), 4));
  // (what is left where a flower was: its place, and the thread that held it)
  const holes = FLOWERS.map(([x, y, r, , a, w]) => { const d = petals(r, a, 0.98).join(''); return `<g transform="translate(${x} ${y}) scale(${w} 1)">${fill(d, '#A81E66')}${line(petals(r, a, 0.8).join(''), '#FFC4D4', 1.3, ' stroke-dasharray="3 2.6"')}</g>`; }).join('');
  const inner = hem(19), low = hem(3.4), band = poly([...hem(-2), ...inner.slice().reverse()]), mid = hem(10.6), dia = mid.filter((_, i) => i % 6 === 3 && i < 88).map(([x, y]) => fill(poly([[x, y - 4], [x + 4, y], [x, y + 4], [x - 4, y]]), '#FFE07A')).join('');
  const over = holes + fill(band, INDIGO.c) + line(poly(inner, false), ROSE.ink!, 5) + line(poly(inner, false), GOLD.c, 3.2) + line(poly(low, false), GOLD.c, 3) + dia;
  return mass([SKIRT], ROSE, { dx: -11, dy: -4, over, cast: [...cr, ...drag, poly([[-60, 96], [70, 96], [58, 140], [-52, 138]])], glow: [-52, 150, 34], marks: fill([...cr, ...top].map((d) => d).join(''), ROSE.ink!, ' fill-opacity=".3"') });
}
/** A cream underskirt, seen under the hem she lifts. */
const PETTI = poly([...soften([[-72, 170], [-78, 198]], 4), ...([[-78, 198], [-54, 203], [-26, 206], [4, 207], [34, 206], [62, 203], [88, 196]] as P2[]).flatMap((a, i, L) => (i === L.length - 1 ? [a] : Array.from({ length: 8 }, (_, j): P2 => { const t = j / 8, b = L[i + 1]; return [mix(a[0], b[0], t), mix(a[1], b[1], t) + Math.sin(Math.PI * t) * 4.2]; }))), [84, 160], [60, 130]]);
const petti = () => mass([PETTI], CREAM, { dx: -9, dy: -2, cast: [shift(SKIRT, 2, 7), ...[[-40, 170], [6, 180], [48, 160], [70, 150]].map(([x, y], i) => leaf(soften([[x + [-14, -2, 14, 14][i], 206], [x, y]], 6), 6))] });
/** The far side of the skirt, seen from inside under the hem she lifts. */
const INSIDE = poly([...soften([[-84, 180], [-86, 192]], 3), ...soften([[-86, 192], [-30, 204], [30, 203], [84, 186], [124, 160], [146, 118]], 10), [100, 116], [20, 130]]);
const within = () => mass([INSIDE], { ...ROSE, c: '#A32268', hi: '#C8457F' }, { dx: -4, dy: 4, hi: 0, cast: [shift(SKIRT, -2, 6)] });

// ---------- above the belt
const TOP = new Lathe([[52, 28, 25], [64, 41, 35], [78, 49, 41], [96, 49, 41], [118, 50, 43], [134, 56, 48]]);
/** The waistcoat: long, open, wide at its hem. */
const VEST = new Lathe([[52, 31, 28], [62, 45, 39], [76, 53.5, 46], [94, 55, 47], [114, 59, 50], [134, 66, 56], [140, 67, 57]]), VESTX = new Lathe([[50, 33, 30], [62, 47, 41], [76, 55.5, 48], [94, 57, 49], [114, 61, 52], [134, 68, 58], [146, 70, 60]]);
const slit = (d: 1 | -1): P2[] => soften([[20 * d, 46], [22 * d, 70], [20 * d, 98], [27 * d, 124], [34 * d, 146]], 7);
const vestHem = (v: View) => (th: number) => 136 + 3.4 * Math.cos(((th + v.deg) * Math.PI) / 180) + 1.8 * Math.cos((th * 6 * Math.PI) / 180);
function vest(k: Kit, f: Fig): string {
  const v = k.F.view, body = VEST.outline(v, 53, vestHem(v)), hole = VESTX.patch([...slit(1), ...slit(-1).reverse()], v), head = headShade(f, v, k.F.pose, 3, 16);
  const cr = [[[-120, 134], [-116, 112], [-104, 92]], [[-70, 134], [-72, 116], [-80, 100]], [[62, 134], [64, 114], [74, 96]], [[104, 134], [100, 112], [92, 94]]].map((q) => VEST.fold(q as P2[], v, 6));
  const edge = (d: 1 | -1, a: number) => VESTX.line(slit(d).map(([t, y]) => [t + a * d, y] as P2), v), hemAt = (o: number) => VEST.ring((t) => vestHem(v)(t) - o, v);
  const trim = ([1, -1] as const).map((d) => line(edge(d, 1), INDIGO.ink!, 9) + line(edge(d, 1), GOLD.c, 6)).join('') + line(hemAt(3.4), GOLD.c, 5) + line(hemAt(9.4), GOLD.c, 1.7);
  const coins = ([1, -1] as const).flatMap((d) => [66, 80, 94, 108, 122].map((y) => { const t = (22 + Math.max(0, (y - 98) / 5)) * d + 15 * d; return VEST.face(t, y, v) > 0.25 ? fill(VEST.decal(t, y, oval(0, 0, 4, 4, 24), v), GOLD.c) + fill(VEST.decal(t, y, oval(0.8, 0.8, 1.7, 1.7, 14), v), '#8A2A1C') : ''; })).join('');
  return mass([body], INDIGO, { ...lit(round(VEST, v, 0.36), 'cloth', INDIGO, { k: 1 }), cut: hole || undefined, cast: [head, ...cr], over: coins + trim, marks: fill(cr.join(''), INDIGO.ink!, ' fill-opacity=".45"') });
}
/** What is seen between its edges: the dress, a string of gold, the clasp of her belt. */
function front(k: Kit, f: Fig): string {
  const v = k.F.view, head = headShade(f, v, k.F.pose, 3, 13), V = VEST.outline(v, 53, 138), bow = (y: number, q: number) => (th: number) => y + q * Math.cos(((th + v.deg) * Math.PI) / 180);
  const belt = TOP.outline(v, bow(111, 2), bow(126, 3)), at = v.at(TOP.pt(0, 119, 3)), disc = (r: number, x = 0) => poly(oval(at[0] + x, at[1], r * 0.94, r, 40)), drops = [-20, -10, 0, 10, 20].map((t) => { const [x, y] = v.at(TOP.pt(t, bow(95, 3)(t) - Math.abs(t) * 0.28, 1)); return [x, y] as P2; });
  const neck = line(poly([...soften([v.at(TOP.pt(-32, 78)), ...drops, v.at(TOP.pt(32, 78))], 5)], false), GOLD.ink!, 3.4) + line(poly(soften([v.at(TOP.pt(-32, 78)), ...drops, v.at(TOP.pt(32, 78))], 5), false), GOLD.c, 1.8) + drops.map(([x, y], i) => mass([poly(oval(x, y + 3, i === 2 ? 6 : 4.4, i === 2 ? 6.4 : 4.8, 28))], GOLD, { dx: -1.6, dy: -1.6 })).join('');
  return mass([TOP.outline(v, 52, 134)], ROSE, { ...lit(round(TOP, v, 0.36), 'cloth', ROSE), cast: [head, shift(V, 0, -200)] }) + neck + mass([belt], GOLD, { dx: -6, dy: -3 }) + mass([disc(13)], GOLD, { dx: -3.4, dy: -3.4, inner: '' }) + mass([disc(7)], { c: '#E8437F', sh: '#560A55', op: 0.5, hi: '#FFC2D2', ink: GOLD.ink, inkW: 1 }, { dx: -2.4, dy: -2.4 }) + fill(poly(oval(at[0] - 2.4, at[1] - 2.8, 2, 1.5, 14)), '#FFFFFF');
}

// ---------- the sleeves: from the wrist a long point falls to her knees
function fall(k: Kit, i: 0 | 1, long: number, tip: number, top: number): [Piece, Piece] {
  const F = k.F, [, e, w] = F.arms[i], a = Math.atan2(w[1] - e[1], w[0] - e[0]), ux = Math.cos(a), uy = Math.sin(a), f = ux < 0 ? 1 : -1, nx = uy * f, ny = -ux * f;
  const at = (l: number, c: number): P2 => [w[0] + ux * l + nx * c, w[1] + uy * l + ny * c], l0 = Math.hypot(w[0] - e[0], w[1] - e[1]), q = Math.min(34, l0 * 0.74), T: P2 = [w[0] + tip, w[1] + long], back = at(-q, 13), low: P2 = [mix(back[0], T[0], 0.5) - ux * 7, mix(back[1], T[1], 0.5) + 4];
  const lip = (b: number): P2[] => { const h = at(b * 0.9, 18); return [T, [T[0] + ux * b * 0.7 + nx * 5, T[1] - long * 0.3], [mix(T[0], h[0], 0.72) + ux * (2 + b * 0.3) + nx * 6, mix(T[1], h[1], 0.72)], h, at(b, 2), at(1, top)]; };
  const cloth = poly([...soften([at(-q, -13), at(-q - 3, 0), back, [back[0] - ux * 5 - nx * 0, back[1] + long * 0.2], low, [mix(low[0], T[0], 0.62) - ux * 2, mix(low[1], T[1], 0.62)], T], 8), ...soften(lip(3), 8), ...soften([at(1, top), at(-14, Math.min(top, -13)), at(-q, -13)], 5)]), mouth = poly([...soften(lip(3), 8), ...soften(lip(23), 8).reverse()]), on = `bell${i}`;
  const hold = (p: V3): Weights => { const c = (p[0] - w[0]) * nx + (p[1] - w[1]) * ny, q = soft((c - 6) / 24); return [[`fore${i}`, 1 - q], ...F.onChain(on, p).map(([b, x]): [string, number] => [b, x * q])]; };
  const run = (l: number, x: number, to: number): P2[] => { const g = at(l, 9); return soften([g, [mix(g[0], T[0], 0.45) + x, mix(g[1], T[1], 0.45)], [mix(g[0], T[0], to), mix(g[1], T[1], to)]], 8); }, crease = [leaf(run(-22, -ux * 4, 0.8), 5), leaf(run(-6, -ux * 2, 0.9), 4.4)];
  return [{ name: `lining${i}`, svg: mass([mouth], INDIGO, { dx: -3, dy: -14, cast: [shift(cloth, ux * 6, 0)] }) + line(poly(soften(lip(23), 8), false), GOLD.c, 2.6), on: hold, cell: 6, placed: true }, { name: `bell${i}`, svg: mass([cloth], ROSE, { dx: -6, dy: -3, cast: crease, marks: fill(crease.join(''), ROSE.ink!, ' fill-opacity=".35"') }) + line(poly(soften([at(-q + 1, -11.4), at(-q - 2, -4), at(-q - 2, 3)], 4), false), ROSE.c, 5.4) + line(poly(soften(lip(3), 8), false), ROSE.ink!, 5.4) + line(poly(soften(lip(3), 8), false), GOLD.c, 3.4), on: hold, cell: 6, placed: true }];
}
const LONG = [98, 74];
const bellChain = (F: Frame, i: 0 | 1) => { const [, e, w] = F.arms[i], a = Math.atan2(w[1] - e[1], w[0] - e[0]), x = w[0] - Math.cos(a) * 5; return { on: `fore${i}`, s: { pts: [0.08, 0.3, 0.54, 0.78, 1].map((y): V3 => [x, w[1] + y * LONG[i], 0]), firm: [13, 9] as [number, number], keep: 0.4, most: 0.8, weight: 700, hangs: true } }; };

// ---------- the head
const SHELL = new Lathe([[-81, 0, 0], [-77.5, 24, 25, 0, -2], [-64, 44, 45, 0, -2], [-30, 57.5, 57, 0, -2], [0, 59.5, 57, 0, -2], [24, 58, 54, 0, -1], [40, 52.5, 48], [52, 43, 40], [60, 31, 30], [64, 18, 17], [65.5, 0, 0]]);
const OPEN = oval(0, 6, 41, 43, 80), RIM = OPEN.map(([x, y]) => [(Math.asin(Math.max(-1, Math.min(1, x / SHELL.at(y).a))) * 180) / Math.PI, y] as P2);
/** The scarf wound once round under her chin. */
const COWL = new Lathe([[42, 34, 31], [48, 43, 39], [57, 47.5, 42], [66, 47, 41], [74, 41, 36], [80, 33, 29]]);
const cowl = (v: View, f: Fig, k: Kit) => { const cr = [[[-86, 52], [-30, 66], [26, 68], [80, 58]], [[-90, 62], [-40, 74], [4, 77]], [[96, 66], [60, 73], [22, 76]]].map((q) => COWL.fold(q as P2[], v, 4.4, true)); return mass([COWL.outline(v)], CREAM, { ...lit(round(COWL, v, 0.36), 'cloth', CREAM), cast: [headShade(f, v, k.F.pose, 2, 9), ...cr], marks: fill(cr.join(''), CREAM.ink!, ' fill-opacity=".22"') }); };
/** The band round her head: two cloths twisted into one. */
const BAND = new Lathe([[-68, 45, 46, 0, -2], [-65, 55, 55, 0, -2], [-58, 63, 62, 0, -2], [-49, 66.5, 65.5, 0, -2], [-40, 64.5, 63.5, 0, -2], [-34, 58, 57, 0, -2], [-31, 50, 49, 0, -2]]);
const lie = (y: number) => (t: number) => y - 3.4 * Math.cos((t * Math.PI) / 180);
function band(v: View): string {
  const M = 9, wave = (y: number, q: number) => (t: number) => lie(y)(t) + q * Math.abs(Math.sin(((t + 14) * M * Math.PI) / 360)), d = BAND.outline(v, wave(-64, -3.4), lie(-30.5)), tw: string[] = [], edge: string[] = [];
  for (let i = 0; i < M; i++) { const t = (i * 360) / M - 180, side = (a: number): P2[] => soften([[t + a - 14, lie(-67)(t)], [t + a, lie(-57)(t)], [t + a + 9, lie(-43)(t)], [t + a + 24, lie(-32)(t)]], 5); tw.push(BAND.patch([...side(0), ...side(16).reverse()], v)); for (const a of [0, 16]) edge.push(BAND.line(side(a), v)); }
  const folds = Array.from({ length: M }, (_, i) => { const t = (i * 360) / M - 180; return BAND.fold([[t - 10, lie(-65)(t)], [t + 1, lie(-56)(t)], [t + 10, lie(-43)(t)], [t + 22, lie(-33)(t)]], v, 5, true); });
  return mass([d], INDIGO, { ...lit(round(BAND, v, 0.36), 'cloth', INDIGO), over: tw.map((q) => fill(q, GOLD.c)).join(''), cast: folds, marks: edge.map((q) => line(q, INDIGO.ink!, 1.6, ' stroke-opacity=".8"')).join('') });
}
/** Gold drops on her brow, each on its own link. */
function drops(v: View): string {
  return Array.from({ length: 15 }, (_, i) => (i - 7) * 24).map((t) => { const p = BAND.pt(t, lie(-34)(t)), q = BAND.face(t, -36, v); if (q < 0.18) return ''; const [x, y] = v.at(p); return line(`M${n(x)},${n(y - 2)}v5`, GOLD.ink!, 3) + mass([poly(oval(x, y + 6.4, 5 * Math.max(0.5, q), 5.8, 24))], GOLD, { dx: -1.4, dy: -1.6 }); }).join('');
}

// ---------- the crown imperial: a tuft of leaves, a ring of bells hanging under it, a long bare stem; 0,0 where she holds it
const TIP: P2 = [6, -98], STEM: P2[] = [[8, 48], [4, 26], [0, 0], [-1, -46], [2, -78], TIP];
const BELL: P2[] = [[-3, 0], [-8, 5], [-11, 14], [-12.4, 25], [-14.6, 33], [-7.6, 30], [0, 34.6], [7.6, 30], [14.6, 33], [12.4, 25], [11, 14], [8, 5], [3, 0]];
/** Where each bell hangs, how far it leans, how big; the hindmost first. */
const HUNG: [number, number, number, number][] = [[-7, -86, 20, 0.84], [17, -86, -20, 0.84], [-16, -84, 30, 1], [25, -83, -30, 1], [4, -81, 0, 1.08]];
function bellArt([x, y, a, k]: (typeof HUNG)[number], back: boolean): string {
  const t = back ? { ...BELLS, c: '#D9531F' } : BELLS, body = poly([...soften(BELL.slice(0, 5), 5), ...soften(BELL.slice(4, 7), 4), ...soften(BELL.slice(6, 9), 4), ...soften(BELL.slice(8), 5)]), st = [-4.6, 0, 4.6].map((q) => line(`M${q * 0.6},24L${q},39`, '#FFF0B0', 1.9) + fill(poly(oval(q, 40, 2, 2.8, 14)), '#FFC62E')).join('');
  return `<g transform="translate(${x} ${y}) rotate(${a}) scale(${k})">${st}${mass([body], t, { dx: -4.6, dy: -2, over: fill(leaf([[-4.4, 6], [-6, 18], [-7, 29]], 1.4, true), '#A1163A', ' fill-opacity=".55"') + fill(leaf([[4.4, 6], [6, 18], [7, 29]], 1.4, true), '#A1163A', ' fill-opacity=".55"') + line('M0,5V31', '#A1163A', 1.2, ' stroke-opacity=".55"') })}</g>`;
}
function lilyStem(): string {
  const S = soften(STEM, 8);
  return line(poly(S, false), LEAF.ink!, 9.6) + line(poly(S, false), '#4F9E5E', 7) + line(poly(S.map(([x, y]): P2 => [x + 1.9, y]), false), '#2B6E5E', 3);
}
function tuft(): string {
  const [x, y] = [TIP[0] - 1, TIP[1] + 8], L = ([[-74, 34], [74, 34], [-50, 42], [52, 42], [-24, 48], [26, 48], [0, 52]] as P2[]).map(([a, l]) => { const s = Math.sin(a * D), c = Math.cos(a * D), b = Math.sign(a) * 0.16; return leaf(soften([[x, y], [x + s * l * 0.5 - c * l * b * 0.4, y - c * l * 0.5 - Math.abs(s) * 4], [x + s * l + c * l * b, y - c * l + Math.abs(s) * 7]], 9), 10.5, true); });
  return L.map((d) => mass([d], LEAF, { dx: -3, dy: -2 })).join('');
}

export const woman2: Costume = {
  id: 'kurdishDress2', who: { body: 1, skin: 2, hair: 0, beard: 0 }, stance: STANCE, heads: [0, 32], swaps: [16],
  chains: (F) => ({
    skirt: { on: 'pelvis', s: { pts: F.body([0, 118, 0], [0, 140, 0], [0, 162, 0], [0, 184, 0], [0, 207, 0]).map(flat), firm: [21, 13], keep: 0.34, most: 0.4, weight: 420, hangs: true, turn: 0.08 } },
    veil: { on: 'neck', s: { pts: veilLine(F), firm: [15, 9], keep: 0.4, most: 0.6, weight: 560, hangs: true, turn: 0.6 } }, bell0: bellChain(F, 0), bell1: bellChain(F, 1),
    drops: { on: 'head', swing: 'drops', s: { pts: F.inHead([0, -37, 60], [0, -27, 60], [0, -17, 60]).map(flat), firm: [10, 8], keep: 0.3, most: 0.8, weight: 700 } },
  }),
  own: (F) => ({ crown: { on: 'head', at: F.inHead([0, -52, 0])[0] }, lily: { on: 'hand0', at: holdAt(F) }, grab: { on: 'hand1', at: [CORNER[0], CORNER[1], 0] } }),
  body(f, F, k) {
    const v = F.view, W: [number, number, number] = [18, 17, 14], near = F.near, far = F.far, [[, y0], [, y1]] = F.body([0, 106, 0], [0, 140, 0]);
    const skirtOn = (p: V3): Weights => { const u = soft((p[1] - y0) / (y1 - y0)), g = 1 - soft((Math.hypot(p[0] - CORNER[0], (p[1] - CORNER[1]) * 0.8) - 5) / 82); return [['grab', g], ...F.trunk(p[1]).map(([q, w]): [string, number] => [q, w * (1 - u) * (1 - g)]), ...F.onChain('skirt', p).map(([q, w]): [string, number] => [q, w * u * (1 - g)])]; };
    const side = (i: 0 | 1): 1 | -1 => { const [a, e, w] = F.arms[i]; return (e[0] - a[0]) * (w[1] - e[1]) - (e[1] - a[1]) * (w[0] - e[0]) > 0 ? 1 : -1; };
    const falls = [fall(k, 0, LONG[0], 8, -14.5), fall(k, 1, LONG[1], -14, 2)], cuff = (i: 0 | 1) => clothCuff(k, i, { tone: CREAM, trim: GOLD.c, w: [11.5, 12.8], long: 13 });
    const sleeve = (i: 0 | 1): Piece[] => [...inkArm(k, i, W, ROSE), k.arm(i, W, ROSE, { band: [2.6, 11] }), elbowFolds(k, i, 17, ROSE.ink!, side(i)), ...cuffLine(k, i, 13, ROSE)];
    // (the waistcoat's armhole over the sleeve's round top)
    const strap = (i: 0 | 1): Piece => { const d = i ? 1 : -1, ho = VESTX.patch(oval(94 * d, 88, 44, 29, 72), v), keep = VESTX.patch([[80 * d, 44], [30 * d, 44], [30 * d, 118], [80 * d, 118]], v), rim = VEST.line([...oval(94 * d, 88, 44, 29, 72), [94 * d + 44, 88]] as P2[], v); return { name: `strap${i}`, svg: keep && ho ? inside(keep, inside(`M-260,-260H260V360H-260Z${ho}`.replace('M-260', 'M-260'), '') + `<g>${vestCut(k, f, ho)}</g>`) + inside(VEST.outline(v, 52, 120), inside(keep, line(rim, INDIGO.ink!, 6.4) + line(rim, GOLD.c, 4))) : undefined, on: (p) => F.trunk(p[1]), deep: deepLathe(TOP, v), cell: 9, morph: [k.breath()] }; };
    const arm = (i: 0 | 1): Piece[] => [...(i ? [{ name: 'tuft', svg: tuftArt(), on: 'grab', cell: 9, placed: true }] : [falls[i][0]]), ...k.hand(i, { k: 1.02, tone: SKIN, part: i ? undefined : 'back' }), ...(i ? [] : lily(F)), ...(i ? [] : k.hand(0, { k: 1.02, tone: SKIN, part: 'front' })), cuff(i), ...sleeve(i), strap(i), ...(i ? [] : [falls[i][1]])];
    return [
      ...k.floor({ rx: 92 }), k.hang('veil', veil(veilLine(F).map(([x, y]) => [x, y] as P2), [17, 20]), { cell: 9, placed: true }),
      ...falls[1], shoe(k, far, INDIGO.c), ...trouser(k, far), shoe(k, near, INDIGO.c), ...trouser(k, near), { name: 'within', svg: within(), on: skirtOn, cell: 9 }, { name: 'petti', svg: petti(), on: skirtOn, cell: 8 }, { name: 'skirt', svg: skirtArt(), on: skirtOn, cell: 7 },
      ...FLOWERS.map(([x, y, r, kind, a, w], i): Art => ({ name: `fl${i}`, svg: `<g transform="translate(${x} ${y}) scale(${w} 1)">${blossom(r, kind, a)}</g>`, on: skirtOn, cell: 9 })),
      { name: 'front', svg: front(k, f), on: (p) => F.trunk(p[1]), deep: deepLathe(TOP, v), cell: 8, morph: [k.breath()] }, { name: 'vest', svg: vest(k, f), on: (p) => F.trunk(p[1]), deep: deepLathe(TOP, v), cell: 8, morph: [k.breath()] },
      ...arm(far), { name: 'cowl', svg: cowl(v, f, k), on: (p) => { const u = soft((p[1] - 50) / 26); return [['neck', 1 - u], ['chest', u]]; }, deep: deepLathe(COWL, v), cell: 8 }, ...arm(near),
      HEAD,
    ];
  },
  head(f, v) {
    const hole = SHELL.patch(RIM, v), well = RIM.map(([t, y]) => { const p = SHELL.pt(t, y); return [v.x(p), y] as P2; }), cloth = SHELL.outline(v), R = BAND.outline(v, lie(-66), lie(-30.5)), deepH = deepLathe(SHELL, v), deepR = ((d) => (x: number) => d(x, -49))(deepLathe(BAND, v));
    const folds = [[[-66, -16], [-66, 16], [-52, 40], [-20, 56], [8, 61]], [[62, 30], [44, 48], [16, 56]], [[104, 2], [98, 30], [78, 52]], [[-118, 0], [-112, 30], [-92, 52]], [[150, -14], [158, 18], [150, 50]], [[214, -18], [206, 14], [214, 48]]].map((p, i) => SHELL.fold(p as P2[], v, i ? 5 : 6, true));
    const under = `<g opacity=".28"><path fill-rule="evenodd" d="M-200,-200H200V200H-200Z${shift(hole, 4, 7)}" fill="#7A2E3A"/>${fill(shift(R, 1, 9), '#7A2E3A')}</g>`;
    const bloomAt = (t: number, y: number, r: number, kind: number, a: number) => { const [x, Y] = v.at(BAND.pt(t, y, 4)), q = BAND.face(t, y, v); return q < 0.05 ? '' : `<g transform="translate(${n(x)} ${n(Y)}) scale(${n(Math.max(0.55, q))} 1)">${blossom(r, kind, a)}</g>`; };
    return [
      { name: 'well', svg: fill(curve(well, true), '#D08A7C'), deep: () => 20, on: 'head' }, { name: 'face', svg: (q) => `<g transform="translate(${n(v.s * 5)} 0)">${inside(HEAD_D, bareFace(f, v, q, under))}</g>`, deep: bareDeep(v), on: 'head', cell: 9 },
      { name: 'scarf', svg: mass([cloth], CREAM, { ...lit(round(SHELL, v, 0.36), 'cloth', CREAM), cut: v.c > -0.3 ? hole : undefined, cast: [...folds, shift(R, 1, 8)], marks: fill(folds.join(''), CREAM.ink!, ' fill-opacity=".2"') }) + inside(cloth, line(hole, CREAM.ink!, 2.4)), deep: deepH, on: 'head', cell: 9 },
      { name: 'drops', svg: drops(v), deep: deepR, on: 'crown', cell: 8, morph: [{ by: 'drops', d: (_: V3, _x: number, y: number): V3 => [(y + 40) * 0.9, 0, 0] }] },
      { name: 'band', svg: band(v), deep: deepR, on: 'crown', cell: 12 }, { name: 'blooms', svg: bloomAt(74, -62, 16, 1, 0.4) + bloomAt(8, -62, 15, 1, 0.2) + bloomAt(40, -65, 22, 0, 0), deep: deepR, on: 'crown', cell: 9 },
    ];
  },
  play: {
    open: 1, loop: 4, base: { px: -8, roll: -6, bend: -3, bend2: -3, tall: 1.09, heel1: 30, heel0: -10 } as Pose, beats: [], breaths: 2,
    faces: { warm: { xp: 'happy', gaze: [-0.62, -0.08], act: { mouth: 'cheer' } } }, mood: [[0, 'warm']], hands: [[[0, 'fist']], [[0, 'pinch']]],
  },
  film: { bg: 'BDE6DC', at: [0, 40], high: 460 },
};
const vestCut = (k: Kit, f: Fig, ho: string) => { const s = vest(k, f), a = `vc${Math.round(Math.abs(k.F.view.deg) * 10)}${ho.length}`; return `<clipPath id="${a}"><path clip-rule="evenodd" d="M-260,-260H260V360H-260Z${ho}"/></clipPath><g clip-path="url(#${a})">${s}</g>`; };
/** The corner of the skirt, out between her finger and thumb. */
const tuftArt = () => { const [x, y] = CORNER, d = soften([[-5, 3], [-1, -5], [2, -13], [9, -9], [15, -11], [16, -3], [21, 2], [12, 5], [3, 8]], 6).map(([a, b]): P2 => [x + a, y + b]), e = d.slice(6, 40); return mass([poly(d)], ROSE, { dx: -3, dy: -2, cast: [leaf([[x + 2, y - 1], [x + 10, y - 6]], 3)] }) + line(poly(e, false), GOLD.ink!, 4.4) + line(poly(e, false), GOLD.c, 2.6); };
/** Wide white trousers under it all, gathered in a band at the ankle. */
function trouser(k: Kit, i: 0 | 1): Piece[] {
  const v = k.F.view, [h, kn, a] = k.F.pose.legs[i], L = legTube([20, 21, 20, 18, 13]), T = { pts: L.pts([[h[0], h[1] + 6, h[2]], kn, a]), w: L.w }, out = tube(T.pts, T.w, v, 9), [ax, ay] = v.at(a), side = i ? 1 : -1;
  const cr = [[-7, 17, -9], [1, 21, 2], [8, 15, 10]].map(([x, y, b]) => leaf(soften([[ax + x, ay - 3], [ax + (x + b) / 2, ay - y * 0.6], [ax + b, ay - y]], 6), 4));
  const ring = (y: number, w: number): P2[] => soften([[ax - w, ay + y - 1], [ax, ay + y + 3.4], [ax + w, ay + y - 1]], 6);
  return [{ name: `leg${i}`, svg: mass([out], CREAM, { ...lit(round(T, v, 0.4), 'cloth', CREAM), cast: [...cr, ...(i === k.F.near ? [] : [poly(oval(ax + side * 10, ay - 30, 16, 34, 30))])], marks: fill(cr.join(''), CREAM.ink!, ' fill-opacity=".35"') }), on: (p) => k.F.leg(i, p[0], p[1]), cell: 7 },
    { name: `ankle${i}`, svg: mass([poly([...ring(-6, 14.6), ...ring(1.5, 14.6).reverse()])], INDIGO, { dx: -3, dy: -2, over: line(poly(ring(-2.2, 15), false), GOLD.c, 2) }), on: `cuff${i}`, cell: 30 }];
}
const holdAt = (F: Frame): V3 => { const [, e, w] = F.arms[0], l = Math.hypot(w[0] - e[0], w[1] - e[1]); return [w[0] + ((w[0] - e[0]) / l) * 27, w[1] + ((w[1] - e[1]) / l) * 27, 0]; };
const lily = (F: Frame): Piece[] => { const [x, y] = holdAt(F), at = (svg: string) => `<g transform="translate(${n(x)} ${n(y)})">${svg}</g>`; return [{ name: 'lily', svg: at(lilyStem() + HUNG.slice(0, 2).map((h) => bellArt(h, true)).join('') + tuft() + HUNG.slice(2).map((h) => bellArt(h, false)).join('')), on: 'lily', cell: 40, placed: true }]; };
/** The scarf's long end, out behind her on the wind. */
const veilLine = (F: Frame): V3[] => { const [x, y] = F.neck; return ([[8, -24], [40, -15], [72, -23], [106, -25], [136, -46], [158, -80]] as P2[]).map(([a, b]): V3 => [x + a, y + b, 0]); };
function veil(P: P2[], w: [number, number]): string {
  const Q = soften(P, 8), N = Q.length - 1, dir = (i: number): P2 => { const a = Q[Math.max(0, i - 2)], b = Q[Math.min(N, i + 2)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [(b[0] - a[0]) / l, (b[1] - a[1]) / l]; }, at = (i: number, e: number): P2 => { const [ux, uy] = dir(i), k = mix(w[0], w[1], soft((i / N) * 1.2)) ; return [Q[i][0] - uy * k * e, Q[i][1] + ux * k * e]; };
  const rim = (e: number, a = 0, b = N) => Array.from({ length: b - a + 1 }, (_, j) => at(a + j, e)), over = (i: number) => line(poly([at(i, -1.2), at(i, 0), at(i, 1.2)], false), INDIGO.c, 9) + [-6, 6].map((o) => { const [ux, uy] = dir(i), s = [-1.2, 0, 1.2].map((e): P2 => { const q = at(i, e); return [q[0] + ux * o, q[1] + uy * o]; }); return line(poly(s, false), GOLD.c, 2.6); }).join(''), ends = [-0.86, -0.43, 0, 0.43, 0.86].map((e) => { const q = at(N, e), [ux, uy] = dir(N); return poly([[q[0] - ux * 3, q[1] - uy * 3], [q[0] + ux * 10 - uy * e * 3, q[1] + uy * 10 + ux * e * 3]], false); }).join('');
  const fold = [-0.5, 0.12, 0.62].map((e, j) => leaf(rim(e, 2 + j * 3, N - 6 + j).filter((_, i) => i % 3 === 0), 5.6));
  return line(ends, GOLD.ink!, 6.4) + line(ends, GOLD.c, 4) + mass([poly([...rim(-1), ...rim(1).reverse()])], CREAM, { dx: -2, dy: -8, hi: 2, cast: fold, over: over(N - 5) });
}
