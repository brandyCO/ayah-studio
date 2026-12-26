// The Kurdish woman, round two: spring has come and she has it on. A dress strewn with great flowers, held out wide to
// show them, a long open waistcoat of indigo velvet, sleeves that end in points down to her knees, a twisted band with real
// blossoms on it over a cream scarf; in her hand a crown imperial, the lily of the Kurdish mountains whose bells hang down.
// Its shape in plain black: a tall flower with bells on one side, a great wing of skirt on the other.
// Her feeling: it smells too good to stop. The joke: it makes her sneeze, and the flowers are blown off her dress.
import { Egg, Lathe, View, curve, fill, inside, leaf, line, mass, oval, poly, shift, soften, tube, type P2, type P3, type Tone } from '../../costume3d';
import { HEAD_D, headShade, type Fig } from '../common';
import { HEAD, deepLathe, type Art, type Costume, type Kit, type Now, type Piece } from '../kit/build';
import { D, Frame, flat, grown, mix, near, soft, turned, type Stance, type SuitPose } from '../kit/frame';
import { bareDeep, bareFace, clothCuff, legTube, n2 as n } from '../kit/parts';
import { cuffLine, elbowFolds, inkArm, lit, turned as round, scarfEnd } from '../kit/stuff';
import { shoe } from './kurdish2';
import { reach, type Reach } from '../kit/real';
import { onFloor, step, strides } from '../kit/steps';
import { mat, place, type Mat, type V3 } from '../../rig/skeleton';
import type { Beat, Feel } from '../../rig/act';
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
export function blossom(r: number, kind: number, a: number, leaves: boolean | Tone = true): string {
  const { t, eye, ring } = KINDS[kind], P = petals(r, a), lf = leaves ? [0.62, 3.76].map((q) => { const c = Math.cos(a + q), s = Math.sin(a + q); return leaf([[c * r * 0.5, s * r * 0.5], [c * r * 1.05 - s * r * 0.16, s * r * 1.05 + c * r * 0.16], [c * r * 1.5, s * r * 1.5]], r * 0.36, true); }) : [];
  const vein = [0, 1, 2, 3, 4].map((j) => { const b = a + (j / 5) * 2 * Math.PI; return leaf([[Math.cos(b) * r * 0.34, Math.sin(b) * r * 0.34], [Math.cos(b) * r * 0.74, Math.sin(b) * r * 0.74]], r * 0.07); }).join('');
  return (lf.length ? mass(lf, leaves === true ? LEAF : (leaves as Tone), { dx: -1.4, dy: -1.2, hi: 1.2 }) : '') + P.map((d) => mass([d], t, { dx: -r * 0.14, dy: -r * 0.17, hi: r * 0.09 })).join('') + fill(vein, t.sh, ' fill-opacity=".4"') + mass([poly(oval(0, 0, r * 0.31, r * 0.31, 28))], { c: eye, sh: '#7A1A2E', op: 0.4, ink: t.ink, inkW: 0.9 }, { dx: -r * 0.08, dy: -r * 0.08 }) + [0, 1, 2, 3, 4, 5].map((j) => fill(poly(oval(Math.cos(j * 1.047) * r * 0.16, Math.sin(j * 1.047) * r * 0.16, r * 0.045, r * 0.045, 10)), ring)).join('');
}
/** What is left where a flower was: its place, and the thread that held it. */
const bare = (L: typeof FLOWERS) => L.map(([x, y, r, , a, w]) => `<g transform="translate(${x} ${y}) scale(${w} 1)">${fill(petals(r, a, 0.98).join(''), '#A81E66')}${line(petals(r, a, 0.8).join(''), '#FFC4D4', 1.3, ' stroke-dasharray="3 2.6"')}</g>`).join('');
/** What the belt and the waistcoat throw on it. */
const UNDER = poly([[-70, 90], [80, 90], ...soften([[80, 150], [52, 150], [26, 141], [0, 133], [-26, 131], [-60, 140]], 8)]);
function skirtArt(): string {
  // (the folds: from where the hem turns under up to where the cloth is held, broad below, out to nothing)
  const cr = CUSP.slice(1, 8).map((c, i) => { const f = FROM[i + 1], u = [0.62, 0.74, 0.58, 0.8, 0.66, 0.9, 0.86][i], e: P2 = [mix(c[0], f[0], u), mix(c[1], f[1], u)], m: P2 = [mix(c[0], e[0], 0.5) + (i < 4 ? 2.4 : -1), mix(c[1], e[1], 0.5) + (i < 4 ? 0 : -2.5)]; return leaf(soften([[c[0] - 1, c[1] + 3], m, e], 9), i > 4 ? 6 : 8); });
  const top = [[-30, -50], [-8, -16], [16, 22], [34, 46]].map(([a, b], i) => leaf(soften([[a, 118], [mix(a, b, 0.4), 134], [b * 1.05, 150 + (i % 2) * 8]], 8), 4.6)), drag = [[[143, 111], [112, 125], [66, 126]], [[144, 113], [116, 136], [84, 152]], [[145, 114], [128, 137], [108, 154]], [[146, 115], [138, 130], [129, 141]]].map((q) => leaf(soften(q as P2[], 9), 4));
  const inner = hem(19), low = hem(3.4), band = poly([...hem(-2), ...inner.slice().reverse()]);
  const over = bare(FLOWERS) + fill(band, INDIGO.c) + line(poly(inner, false), ROSE.ink!, 5) + line(poly(inner, false), GOLD.c, 3.2) + line(poly(low, false), GOLD.c, 3);
  return mass([SKIRT], ROSE, { dx: -11, dy: -4, over, cast: [...cr, ...drag, UNDER], glow: [-52, 150, 34], marks: fill([...cr, ...top].map((d) => d).join(''), ROSE.ink!, ' fill-opacity=".3"') });
}
/** The same skirt when she lets its corner go: a plain bell, the wing hanging with the rest. Its own drawing, for cloth folded away cannot be bent out of the other. */
const DCUSP: P2[] = [[-90, 190], [-66, 196], [-36, 199.5], [-2, 200.5], [32, 198.5], [62, 194], [89, 186]], DFROM: P2[] = [[-46, 112], [-38, 112], [-22, 112], [-2, 112], [16, 112], [32, 112], [46, 112]];
const DOWN: typeof FLOWERS = [[-60, 164, 14, 1, 0.3, 0.8], [-24, 158, 20, 0, 0, 1], [10, 177, 13, 1, 0.5, 1], [34, 152, 17.5, 0, 0.9, 0.96], [57, 173, 12.5, 1, 0.6, 0.86], [72, 150, 12, 0, 0.2, 0.7]];
const downHem = (off = 0): P2[] => DCUSP.flatMap((a, i): P2[] => {
  if (i === DCUSP.length - 1) return [[mix(a[0], DFROM[i][0], off / 86), mix(a[1], DFROM[i][1], off / 86)]];
  const b = DCUSP[i + 1], l = Math.hypot(b[0] - a[0], b[1] - a[1]), nx = -(b[1] - a[1]) / l, ny = (b[0] - a[0]) / l;
  return Array.from({ length: 12 }, (_, j): P2 => { const t = j / 12, w = Math.sin(Math.PI * t) ** 0.8 * l * 0.21, x = mix(a[0], b[0], t) + nx * w, y = mix(a[1], b[1], t) + ny * w, fx = mix(DFROM[i][0], DFROM[i + 1][0], t), fy = 112, d = Math.hypot(fx - x, fy - y); return [x + ((fx - x) / d) * off, y + ((fy - y) / d) * off]; });
});
function downArt(): string {
  const all = poly([...soften([[-44, 100], [-52, 122], [-68, 154], [-90, 190]], 8), ...downHem(), ...soften([[89, 186], [69, 154], [55, 122], [46, 100]], 8)]);
  const cr = DCUSP.slice(1, 6).map((c, i) => { const g = DFROM[i + 1], u = [0.62, 0.74, 0.58, 0.8, 0.66][i], e: P2 = [mix(c[0], g[0], u), mix(c[1], g[1], u)]; return leaf(soften([[c[0] - 1, c[1] + 3], [mix(c[0], e[0], 0.5) + (i < 3 ? 2.4 : -2), mix(c[1], e[1], 0.5)], e], 9), 8); });
  const top = [[-30, -50], [-8, -16], [16, 22], [34, 46]].map(([a, b], i) => leaf(soften([[a, 118], [mix(a, b, 0.4), 134], [b * 1.05, 150 + (i % 2) * 8]], 8), 4.6));
  const inner = downHem(19), band = poly([...downHem(-2), ...inner.slice().reverse()]), edge = (Q: P2[], w: number) => line(poly(Q, false), GOLD.c, w);
  return mass([all], ROSE, { dx: -11, dy: -4, over: bare(DOWN) + fill(band, INDIGO.c) + line(poly(inner, false), ROSE.ink!, 5) + edge(inner, 3.2) + edge(downHem(3.4), 3), cast: [...cr, UNDER], glow: [-52, 150, 34], marks: fill([...cr, ...top].join(''), ROSE.ink!, ' fill-opacity=".3"') });
}
/** A cream underskirt, seen under the hem she lifts. */
const POOLHEM: P2[] = [[-138, -16], [-126, 0], [-92, 7], [-50, 11], [-4, 12], [42, 10], [84, 5], [116, -4], [128, -18]];
const poolHem = (off = 0): P2[] => { const Q: P2[] = []; for (let i = 0; i < 8; i++) { const a = POOLHEM[i], b = POOLHEM[i + 1], l = Math.hypot(b[0] - a[0], b[1] - a[1]), nx = -(b[1] - a[1]) / l, ny = (b[0] - a[0]) / l; for (let j = 0; j < 12; j++) { const t = j / 12, w = Math.sin(Math.PI * t) ** 0.8 * l * 0.17, x = mix(a[0], b[0], t) + nx * w, y = mix(a[1], b[1], t) + ny * w, d = Math.hypot(x * 0.4, y + 60) || 1; Q.push([x - (x * 0.4 / d) * off, y - ((y + 60) / d) * off]); } } Q.push(POOLHEM[8]); return Q; };
/** The skirt round her when she sits on the floor: out over her knees, down to the ground on all sides. Round the middle of her seat, on the floor. */
function poolArt(): string {
  const top = soften([[128, -18], [112, -40], [78, -56], [44, -66], [0, -72], [-44, -68], [-84, -66], [-114, -48], [-138, -16]], 9), all = poly([...poolHem(), ...top]), from: P2[] = [[-92, -58], [-78, -60], [-54, -58], [-20, -50], [8, -50], [34, -52], [58, -50]];
  const cr = POOLHEM.slice(1, 8).map((c, i) => leaf(soften([[c[0], c[1] + 2], [mix(c[0], from[i][0], 0.42), mix(c[1], from[i][1], 0.5)], [mix(c[0], from[i][0], 0.72), mix(c[1], from[i][1], 0.8)]], 8), 8));
  const gone: [number, number, number, number, number, number][] = [[-104, -30, 13, 0.3, 0.8, 1], [-64, -34, 18, 0, 1, 0.86], [-20, -18, 13, 0.5, 1, 0.8], [22, -34, 16, 0.9, 1, 0.8], [62, -22, 13, 0.6, 1, 0.8], [98, -28, 12, 0.2, 0.8, 0.9]], holes = gone.map(([x, y, r, a, w, h]) => `<g transform="translate(${x} ${y}) scale(${w} ${h})">${fill(petals(r, a, 0.98).join(''), '#A81E66')}${line(petals(r, a, 0.8).join(''), '#FFC4D4', 1.3, ' stroke-dasharray="3 2.6"')}</g>`).join('');
  const inner = poolHem(17), band = poly([...poolHem(-2), ...inner.slice().reverse()]);
  return mass([all], ROSE, { dx: -9, dy: -7, over: holes + fill(band, INDIGO.c) + line(poly(inner, false), ROSE.ink!, 5) + line(poly(inner, false), GOLD.c, 3.2) + line(poly(poolHem(3), false), GOLD.c, 3), cast: [...cr, poly(soften([[-62, -90], [-58, -60], [-34, -44], [2, -38], [40, -42], [66, -58], [74, -90]], 8))], glow: [-70, -52, 30], marks: fill(cr.join(''), ROSE.ink!, ' fill-opacity=".3"') });
}
/** On her feet, the corner of her skirt in her hand (`skirt`: 0; let go: 1; she sits: 2). */
const wide = { by: 'skirt', is: 0 };
/** Only while she is on her feet. */
const stands = (p: Piece): Piece => ({ ...(p as Art), when: { by: 'sit', is: 0 } });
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
  const trim = ([1, -1] as const).map((d) => line(edge(d, 1), INDIGO.ink!, 9) + line(edge(d, 1), GOLD.c, 6)).join('') + line(hemAt(3.4), GOLD.c, 5);
  return mass([body], INDIGO, { ...lit(round(VEST, v, 0.36), 'cloth', INDIGO, { k: 1 }), cut: hole || undefined, cast: [head, ...cr], over: trim, marks: fill(cr.join(''), INDIGO.ink!, ' fill-opacity=".45"') });
}
/** What is seen between its edges: the dress, a string of gold, the clasp of her belt. */
function front(k: Kit, f: Fig): string {
  const v = k.F.view, head = headShade(f, v, k.F.pose, 3, 13), V = VEST.outline(v, 53, 138), bow = (y: number, q: number) => (th: number) => y + q * Math.cos(((th + v.deg) * Math.PI) / 180);
  const belt = TOP.outline(v, bow(111, 2), bow(126, 3)), at = v.at(TOP.pt(0, 119, 3)), disc = (r: number, x = 0) => poly(oval(at[0] + x, at[1], r * 0.94, r, 40)), drops = [-20, -10, 0, 10, 20].map((t) => { const [x, y] = v.at(TOP.pt(t, bow(95, 3)(t) - Math.abs(t) * 0.28, 1)); return [x, y] as P2; });
  const row = [v.at(TOP.pt(-32, 78)), ...drops, v.at(TOP.pt(32, 78))], neck = line(poly(soften(row, 5), false), GOLD.ink!, 5) + line(poly(soften(row, 5), false), GOLD.c, 3);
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

// ---------- where the cloth is: from her belt, from the hem that swings, from the corner in her hand
const onSkirt = (F: Frame, p: V3): Weights => {
  const [[, y0], [, y1]] = F.body([0, 106, 0], [0, 140, 0]), u = soft((p[1] - y0) / (y1 - y0)), g = 1 - soft((Math.hypot(p[0] - CORNER[0], (p[1] - CORNER[1]) * 0.8) - 5) / 82);
  return [['grab', g], ...F.trunk(p[1]).map(([q, w]): [string, number] => [q, w * (1 - u) * (1 - g)]), ...F.onChain('skirt', p).map(([q, w]): [string, number] => [q, w * u * (1 - g)])];
};
const onDown = (F: Frame, p: V3): Weights => { const [[, y0], [, y1]] = F.body([0, 106, 0], [0, 140, 0]), u = soft((p[1] - y0) / (y1 - y0)); return [...F.trunk(p[1]).map(([q, w]): [string, number] => [q, w * (1 - u)]), ...F.onChain('skirt', p).map(([q, w]): [string, number] => [q, w * u])]; };
/** Specks of gold from the bells, on their way to her nose; the breath of the sneeze. Both round 0,0. */
const pollen = () => ([[0, 0, 3.4], [9, -7, 2.6], [16, 4, 3], [-9, 6, 2.4], [5, 11, 2.2], [23, -4, 2.2], [-3, -12, 2]] as P3[]).map(([x, y, r]) => fill(poly(oval(x, y, r + 1.3, r + 1.3, 16)), '#B85A12') + fill(poly(oval(x, y, r, r, 16)), '#FFD23E')).join('');
const gust = () => ([[[0, -10], [-34, -24], [-78, -30], [-104, -18]], [[-4, 2], [-44, 2], [-96, 6], [-132, 0]], [[0, 14], [-30, 24], [-66, 36], [-88, 32]]] as P2[][]).map((q, i) => fill(leaf(soften(q, 8), [10, 13, 9][i], true), '#FFFFFF')).join('');

// ---------- the scene
const O = 2.15, LOOP = 13.3;
const T = { stop: 1.05, pop: 0.92, grow: 1.42, smell: O + 0.26, tickle: O + 1.2, in1: O + 1.74, in2: O + 2.08, sneeze: O + 3.1, off: O + 3.26, sit: O + 3.52, daze: O + 4.1, look: O + 4.72, gasp: O + 5.62, call: O + 6.12, rise: O + 6.82, shake: O + 7.02, up: O + 8.34, count: O + 9.36, sky: O + 9.74, nose: O + 10.12, hold: O + 10.44, hop: O + 11.46, laugh: O + 12.1, back: O + 12.86 };
/** From when to when she sits on the floor, her skirt spread round her. */
const SITS = [T.sit + 0.05, T.rise + 0.1];
const FRAME = new Frame(STANCE, [0, 32], [16]);
type Q = Record<string, number>;
const TRUNK: Q = { px: 0, py: 0, up: 0, roll: 0, bend: 0, bend2: 0, twist: 0, tall: 1.06, dr: 0, press: 0, hr: 0, hy: 0, hp: 0, hx: 0, hh: 0, s0: 0, s1: 0 };
/** A whole pose: her body, and where her hands are. */
const pose = (at: number, d: number, feel: Feel, body: Q, h0: Reach, h1: Reach, lag?: Q): Beat<string> => ({ at, in: d, feel, to: reach(FRAME, { ...TRUNK, ...body }, [h0, h1]), lag });
const feet = (at: number, d: number, feel: Feel, to: Q): Beat<string> => ({ at, in: d, feel, to });
const SMELL: [Q, Reach, Reach] = [{ px: -34, py: -4, tall: 1.07, roll: -15, bend: -6, bend2: -5, hr: -8 }, { at: [-124, 52], z: 14, turn: 8 }, { at: [118, 92], z: -6 }];

/** Where each flower goes when it is blown off, and how it comes home: hops from place to place, each in its own way. */
type Way = 'home' | 'nose' | 'lily' | 'band' | 'other' | P2;
interface Hop { at: number; in: number; to: Way; high: number; /** Turns it makes on the way. */ spin?: number; /** How hard it lands. */ hit?: number }
const blown = (d: number, to: P2, high: number, spin: number, long = 0.44): Hop => ({ at: T.sneeze + 0.05 + d, in: long, to, high, spin, hit: 1.2 });
const FLOOR = 199, WAYS: Hop[][] = [
  // (quick and small: does not wait to be called, three little hops)
  [blown(0, [-134, FLOOR], 14, -1), { at: T.call - 0.22, in: 0.2, to: [-118, FLOOR], high: 26 }, { at: T.call + 0.04, in: 0.2, to: [-92, FLOOR], high: 26 }, { at: T.call + 0.3, in: 0.26, to: 'home', high: 34 }],
  // (the big one: gathers itself, one great leap, lands so that she feels it)
  [blown(0.03, [-176, FLOOR + 3], 24, -2, 0.5), { at: T.shake + 0.3, in: 0.44, to: 'home', high: 170, spin: 1, hit: 2.2 }],
  // (goes to the wrong place first, looks, hops over)
  [blown(0.05, [206, FLOOR + 1], 96, 2, 0.5), { at: T.shake + 0.1, in: 0.3, to: [112, FLOOR], high: 44 }, { at: T.shake + 0.46, in: 0.34, to: 'other', high: 90 }, { at: T.shake + 1.12, in: 0.22, to: 'home', high: 26 }],
  // (by way of the lily and her headband, and down past her hand that feels for it)
  [blown(0.02, [-214, FLOOR - 6], 30, -2, 0.54), { at: T.shake + 0.52, in: 0.4, to: 'lily', high: 60, spin: -1 }, { at: T.shake + 1.2, in: 0.3, to: 'band', high: 46 }, { at: T.shake + 1.86, in: 0.36, to: 'home', high: 30, spin: 1 }],
  // (blown up out of sight; the last, she misses it; it comes down on her nose)
  [{ at: T.sneeze + 0.06, in: 0.5, to: [70, -330], high: 20, spin: 2 }, { at: T.nose - 0.46, in: 0.46, to: 'nose', high: -40, spin: 1, hit: 0.7 }, { at: T.hop, in: 0.4, to: 'home', high: 64, spin: -1 }],
  [blown(0.07, [-246, FLOOR + 2], 60, -2, 0.54), { at: T.shake + 0.2, in: 0.28, to: [-150, FLOOR + 3], high: 40 }, { at: T.shake + 0.56, in: 0.36, to: 'home', high: 110, spin: 1 }],
];
/** The place where each flower goes that goes to the wrong one first. */
const OTHER = 4;
const spring = (u: number, k = 1) => (u <= 0 ? 0 : Math.exp(-u * 9) * Math.sin(u * 30) * k);
function flowers({ t, P, p, K, F, C }: Now) {
  const M = (b: string): Mat => { const [c, j] = b.split('.'); return j ? K[c].m[+j] : P[b]; }, at = (q: V3): V3 => { const o: V3 = [0, 0, 0]; for (const [b, w] of p.skirt ? onDown(F, q) : onSkirt(F, q)) if (w > 1e-4) { const x = place(M(b), F.rests[b], q); o[0] += x[0] * w; o[1] += x[1] * w; } return o; };
  const home = (i: number): [V3, number] => { const [x, y] = (p.skirt ? DOWN : FLOWERS)[i], a = at([x, y, 0]), b = at([x + 8, y, 0]); return [a, Math.atan2(b[1] - a[1], b[0] - a[0]) / D]; }, inHead = (x: number, y: number): V3 => { const [q] = F.inHead([x, y, 56]); return place(P.head, F.head, [q[0], q[1], 0]); };
  const lily = place(P.hand0, F.rests.hand0, holdAt(F)), stand = (w: Way, i: number): [V3, number] => w === 'home' ? home(i) : w === 'other' ? home(OTHER) : w === 'nose' ? [inHead(0, 14), C.hr * 0.5] : w === 'band' ? [add3(inHead(-6, -66), 0, -10), C.hr] : w === 'lily' ? [[lily[0] + 6, lily[1] - 118, 0], 0] : [[w[0], w[1], 0], 0];
  FLOWERS.forEach(([, , r, , , w], i) => {
    const say = (n: 0 | 1 | 2 | 3, q: V3 = [0, 0, 0], a = 0, sx = 1, sy = 1) => { p[`fs${i}`] = n; P[`fly${i}`] = mat(grown(turned(a), sx, sy), q); };
    if (t < O) {
      // (she comes in a plain dress; they come out on it one after another, from the hem up)
      const u = (t - T.pop - i * 0.075) / 0.2; if (u <= 0) return say(0); if (u > 2.2) return say(p.skirt === 1 ? 3 : 1); const s = Math.min(1, u * 1.5) + spring(u * 0.22, 0.9), [q, a] = home(i); return say(2, q, a - 60 * Math.max(0, 1 - u), s * w, s);
    }
    const W = WAYS[i], k = W.findIndex((h) => t < h.at + h.in); let n = k < 0 ? W.length : k; const h = W[n];
    const last = W[n - 1], rest = last ? t - last.at - last.in : 9, going = h && t >= h.at;
    if (!going) {
      const to = last?.to ?? 'home', [q, a] = stand(to, i); if (to === 'home' && rest > 0.4) return say(p.skirt === 1 ? 3 : 1);
      const sq = spring(rest, 0.5 * (last?.hit ?? 1)), floor = Array.isArray(to), lies = floor && n === 1 ? 1 - soft((t - (T.gasp + 0.3 + i * 0.07)) / 0.16) : 0, gather = h ? soft((t - h.at + 0.14) / 0.12) * 0.3 : 0, up = 1 - 0.36 * lies, sy = up * (1 - sq - gather), sx = 1 + (sq + gather) * 0.6 + lies * 0.12;
      // (on the floor it sits with its lower edge down, and rocks a little: it lives)
      return say(2, [q[0], q[1] - (floor ? r * sy * 0.92 : 0), 0], floor ? Math.sin(t * 9 + i * 2) * 5 * (1 - lies) : a, sx * (to === 'home' ? w : 1), sy);
    }
    const u = (t - h.at) / h.in, [a0, r0] = stand(last?.to ?? 'home', i), [b0, r1] = stand(h.to, i), low = (x: Way | undefined) => (Array.isArray(x) ? r * 0.92 : 0), e = h.high < 0 ? u ** 1.6 : u, x = mix(a0[0], b0[0], u), y = mix(a0[1] - low(last?.to), b0[1] - low(h.to), e) - Math.abs(h.high) * 4 * u * (1 - u) * (h.high < 0 ? 0 : 1), sp = h.spin ?? 0, tip = Math.cos(u * Math.PI * 2 * Math.abs(sp)), long = 0.16 * Math.abs(1 - 2 * u);
    say(2, [x + (h.high < 0 ? 26 * Math.sin(u * 9) * (1 - u) : 0), y, 0], mix(r0, r1, u) + sp * 200 * soft(u) + (sp ? 0 : (b0[0] - a0[0]) * 0.25 * Math.sin(Math.PI * u)), Math.max(0.5, Math.abs(tip)) * (1 - long * 0.5), 1 + long);
  });
}
/** Her hand lets the corner of the skirt go (channel `dr`, 1): it swings down round her hip and hangs with the rest. */
const HIP: V3 = [54, 114, 0], HANGS = [80, 82, 64];
function letGo({ P, F, C }: Now): void {
  const u = C.dr ?? 0; if (Math.abs(u) < 0.001) return;
  const h = place(P.pelvis, F.pelvis, HIP), G = P.grab, x = G[9] - h[0], y = G[10] - h[1], a = Math.atan2(y, x) / D, w = Math.atan2(G[3], G[0]) / D, A = mix(a, HANGS[0] + (C.roll ?? 0) * 0.3, u) * D, r = mix(Math.hypot(x, y), HANGS[1], Math.min(1, u));
  P.grab = mat(turned(mix(w, HANGS[2], u)), [h[0] + Math.cos(A) * r, h[1] + Math.sin(A) * r, 0]);
}
const add3 = (q: V3, x: number, y: number): V3 => [q[0] + x, q[1] + y, 0];

const TIGHT = { l: [0.7, 0.7] as [number, number], r: [0.7, 0.7] as [number, number], shut: true, tight: true }, SHUT = (arch: number, a = 0.7) => ({ l: [a, a] as [number, number], r: [a, a] as [number, number], arch, shut: true });
const arrives = (i: number) => { const h = WAYS[i][WAYS[i].length - 1]; return h.at + h.in; };
const PLAY: Costume['play'] = {
  open: O, loop: LOOP, base: {}, breaths: 3,
  beats: [
    // ---- in on her own feet, the skirt swept along; stop; the flowers come out, the lily grows out of her fist
    pose(0.001, 0.01, 'soft', { roll: -9, bend: -3, bend2: -2, tall: 1.04, hr: 4 }, { at: [-92, 86], z: 18 }, { at: [116, 96], z: -16 }),
    pose(T.stop - 0.12, 0.26, 'pop', { px: 16, py: 16, roll: 12, bend: 5, bend2: 3, tall: 0.98, hr: -6 }, { at: [-104, 84], z: 18 }, { at: [126, 92], z: -6 }), feet(T.stop - 0.1, 0.2, 'soft', { heel0: -24, x0: -16 }), feet(T.grow - 0.14, 0.12, 'soft', { heel0: 0 }),
    pose(T.grow - 0.1, 0.28, 'pop', { px: -4, py: -26, tall: 1.16, roll: -2, bend: -3, bend2: -2, hr: 3, hh: -4, s0: -4 }, { at: [-114, -28], z: 8, turn: 0 }, { at: [132, 44], z: -4 }), feet(T.grow - 0.08, 0.24, 'pop', { heel0: 42, heel1: 42, x0: 6, x1: -8 }),
    pose(T.grow + 0.44, 0.32, 'soft', ...SMELL), ...step(0, T.grow + 0.42, -28, { in: 0.26, lift: 16 }), feet(T.grow + 0.5, 0.26, 'soft', { x1: 20, heel1: 42 }),
    // ---- it smells too good to stop: nearer, up on her toes, her shoulders up to her ears
    pose(T.smell, 0.42, 'soft', { px: -44, py: -15, tall: 1.14, roll: -19, bend: -8, bend2: -7, hr: -11, hh: -3, s0: -8, s1: -8 }, { at: [-116, 44], z: 14, turn: 14 }, { at: [124, 78], z: -6 }), feet(T.smell, 0.4, 'soft', { heel0: 22, heel1: 56, y1: -10 }),
    // ---- something tickles: the lily as far off as her arm goes, the skirt is let go
    pose(T.tickle, 0.26, 'pop', { px: 26, py: 6, tall: 1.02, roll: 14, bend: 3, bend2: 1, hr: -7, dr: 1 }, { at: [-140, 62], z: 6, turn: -10 }, { at: [128, 40], z: 4 }), feet(T.tickle, 0.2, 'soft', { heel0: -24, x0: -12, heel1: 0, y1: 0, x1: 32 }),
    // ---- in ... and IN: up and back on one foot, both arms go up with the air; held, quite still
    pose(T.in1, 0.16, 'soft', { px: 8, py: 12, tall: 0.96, roll: 4, bend: -2, bend2: -3, hr: -6, hh: 4, s0: 4, s1: 4, dr: 1 }, { at: [-124, 78], z: 12, turn: -12 }, { at: [118, 92], z: 4 }), feet(T.in1, 0.16, 'soft', { heel0: 0 }),
    pose(T.in2, 0.34, 'soft', { px: 12, py: -26, tall: 1.18, roll: 13, bend: 8, bend2: 6, hr: 13, hh: -5, s0: -11, s1: -11, dr: 1 }, { at: [-110, -20], z: 8, turn: 6 }, { at: [122, -18], z: -6 }), feet(T.in2, 0.3, 'soft', { y0: -36, x0: 6, heel0: -10, heel1: 36, x1: 16 }),
    // ---- TSHOO: down in the middle, everything else thrown out behind her ...
    pose(T.sneeze, 0.1, 'snap', { px: -16, py: 28, tall: 0.9, roll: -25, bend: -10, bend2: -8, hr: -11, hh: 7, press: 0.02, dr: 1 }, { at: [-160, 124], on: 'world', z: 8, turn: -34 }, { at: [132, 34], z: -14 }, { s0: 0, s1: 0, a0: 0.02, b0: 0.04, w0: 0.06, a1: 0.03, b1: 0.05, w1: 0.08 }), feet(T.sneeze, 0.1, 'soft', { x0: -46, y0: 0, heel0: 0, x1: 14, heel1: 50 }),
    // ---- ... and it throws her back, off her feet, and down she sits
    pose(T.off, 0.2, 'soft', { px: 50, py: -6, up: 26, tall: 1.1, roll: 15, bend: 7, bend2: 4, hr: -10, s0: -10, s1: -10, dr: 1 }, { at: [-134, 0], z: 4, turn: -4 }, { at: [128, 6], z: -10 }), feet(T.off, 0.2, 'soft', { x0: 14, x1: 10, y0: -44, y1: -28, heel0: -34, heel1: -30 }),
    pose(T.sit - 0.02, 0.09, 'snap', { px: 62, py: 58, tall: 0.86, roll: 9, bend: 3, bend2: -4, hr: -8, hh: 9, s0: 4, s1: 6, dr: 1 }, { at: [-128, 30], z: 6, turn: -10 }, { at: [108, 96], z: -14 }), feet(T.sit - 0.04, 0.1, 'soft', { x0: -34, x1: -128, y0: 0, y1: 0, heel0: -58, heel1: -52 }),
    pose(T.sit + 0.1, 0.22, 'soft', { px: 64, py: 45, tall: 1.03, roll: 12, bend: 5, bend2: 3, hr: 4, hh: -2, s0: -2, s1: -2, dr: 1 }, { at: [-128, 52], z: 10, turn: -10 }, { at: [116, 122], z: -10 }),
    // ---- all in a daze; one eye first; then down at her bare dress, a long while, the lily hangs its head too
    pose(T.look, 0.32, 'soft', { px: 58, py: 47, tall: 0.98, roll: -5, bend: -6, bend2: -8, hr: -6, hy: 8, hp: 16, hh: 9, s0: 6, s1: 5, dr: 1 }, { at: [-124, 104], z: 14, turn: -58 }, { at: [86, 134], z: 10 }),
    pose(T.gasp, 0.2, 'pop', { px: 66, py: 38, tall: 1.14, roll: 10, bend: 4, bend2: 3, hr: -5, hh: -4, s0: -10, s1: -10, hp: 8, dr: 1 }, { at: [-122, 0], z: 8, turn: -4 }, { at: [122, 4], z: -4 }),
    // ---- she leans over to them and holds the lily out: come!
    pose(T.call, 0.26, 'soft', { px: 42, py: 44, tall: 1.06, twist: -14, roll: -18, bend: -9, bend2: -7, hr: 6, hh: 0, s0: -5, dr: 1 }, { at: [-142, 74], z: 12, turn: -52 }, { at: [124, 60], z: -6 }),
    // ---- gathers herself, up in one go, and the skirt flies up high
    pose(T.rise, 0.16, 'soft', { px: 30, py: 46, tall: 0.92, twist: -6, roll: -9, bend: -7, bend2: -4, hr: 5, hh: 5, s0: 4, s1: 4, dr: 1 }, { at: [-120, 62], z: 14, turn: -12 }, { at: [104, 120], z: -4 }), feet(T.rise, 0.16, 'soft', { x0: -14, x1: 16, heel0: 0, heel1: 20 }),
    pose(T.shake, 0.24, 'pop', { px: 4, py: -30, tall: 1.16, roll: -3, bend: -4, bend2: -3, hr: 5, hh: -3, s0: -4, s1: -4 }, { at: [-116, -30], z: 8, turn: 4 }, { at: [134, 38], z: -4 }, { a1: 0, b1: 0.03, w1: 0.09 }), feet(T.shake, 0.2, 'pop', { heel0: 44, heel1: 44, x1: -12, x0: 12 }),
    // ---- the big one: she runs under it with her skirt held out; it lands, and her knees give
    pose(arrives(1) - 0.2, 0.2, 'soft', { px: 30, py: 4, tall: 1.04, roll: 15, bend: 5, bend2: 2, hr: -6 }, { at: [-126, 6], z: 12, turn: -4 }, { at: [134, 78], z: 4 }), feet(arrives(1) - 0.22, 0.2, 'soft', { x0: 22, x1: 66, heel0: 0, heel1: -20 }),
    pose(arrives(1) - 0.02, 0.12, 'snap', { px: 44, py: 32, tall: 0.92, roll: 20, bend: 6, bend2: 1, hr: -9, hh: 5, press: 0.03 }, { at: [-130, 0], z: 12, turn: -8 }, { at: [132, 114], z: 4 }), feet(arrives(1) - 0.04, 0.1, 'soft', { heel1: 0 }),
    // ---- one went to the lily, and on to her headband: up after it on one foot, her hand feels for it
    pose(T.up, 0.28, 'pop', { px: -26, py: -18, tall: 1.13, roll: -12, bend: -2, bend2: 2, hr: 9, hh: -3, dr: 1 }, { at: [-140, 66], z: 8, turn: -12 }, { at: [106, -30], z: 2 }), feet(T.up, 0.26, 'soft', { x0: -26, heel0: 24, x1: 34, y1: -40, heel1: 34 }),
    // ---- one is missing: she counts, looks up ...
    pose(T.count, 0.28, 'soft', { px: 8, py: 16, tall: 0.97, roll: 5, bend: -3, bend2: -5, hr: -3, hp: 12, hh: 5, dr: 1 }, { at: [-128, 80], z: 14, turn: -20 }, { at: [104, 122], z: 8 }), ...step(1, T.count - 0.02, 30, { in: 0.24, lift: 20 }), feet(T.count, 0.24, 'soft', { x0: -18, heel0: 0 }),
    pose(T.sky, 0.22, 'soft', { px: 20, py: 2, tall: 1.05, roll: 11, bend: 4, bend2: 3, hr: 10, hy: 8, dr: 1 }, { at: [-126, 88], z: 14, turn: -20 }, { at: [126, 74], z: 4 }),
    // ---- ... and there it is, on her nose
    pose(T.nose, 0.1, 'snap', { px: 12, py: 26, tall: 0.92, roll: 1, bend: -1, bend2: -2, hr: -3, hh: 5, s0: -5, s1: -5, dr: 1 }, { at: [-138, 62], z: 6, turn: -14 }, { at: [136, 62], z: -4 }), feet(T.nose, 0.1, 'soft', { x0: -28, x1: 34 }),
    // ---- not again: she holds her breath on one leg, her hand says: nobody move
    pose(T.hold, 0.32, 'soft', { px: 30, py: -12, tall: 1.14, roll: 15, bend: 5, bend2: 4, hr: 5, hh: -4, s0: -11, s1: -11, dr: 1 }, { at: [-136, 44], z: 4, turn: -6 }, { at: [122, 8], z: -10 }), feet(T.hold, 0.28, 'soft', { y0: -54, x0: 14, heel0: -6, x1: 10 }),
    // ---- it hops home by itself; all the air goes out of her
    pose(T.hop + 0.06, 0.36, 'soft', { px: -10, py: 30, tall: 0.9, roll: -9, bend: -8, bend2: -8, hr: -8, hh: 9, s0: 9, s1: 9, dr: 1 }, { at: [-112, 116], z: 16, turn: -62 }, { at: [104, 130], z: 4 }), feet(T.hop + 0.06, 0.26, 'soft', { y0: 0, x0: -30, heel0: 0, x1: 18 }),
    // ---- and laughs at herself
    pose(T.laugh, 0.28, 'pop', { px: 28, py: -8, tall: 1.09, roll: 15, bend: 5, bend2: 5, hr: 9, hh: -2, s0: -3, s1: -3 }, { at: [-132, 14], z: 10, turn: -4 }, { at: [128, 72], z: 0 }), feet(T.laugh, 0.24, 'soft', { x0: -8, heel0: -26, x1: 22 }),
    pose(T.back, 0.36, 'soft', ...SMELL), feet(T.back, 0.2, 'soft', { heel0: 0, x0: -28 }), feet(T.back + 0.1, 0.26, 'soft', { heel1: 42, x1: 20 }),
  ],
  faces: {
    warm: { xp: 'happy', gaze: [-0.62, -0.08], act: { mouth: 'cheer' } }, near: { xp: 'happy', gaze: [-0.95, 0.1], act: { mouth: 'smile' } }, bliss: { xp: 'happy', act: { mouth: 'smile', lids: SHUT(1) } }, tickle: { xp: 'wow', gaze: [-0.8, 0.5], act: { mouth: 'wobble' } },
    in1: { xp: 'wow', gaze: [-0.3, -0.95], act: { mouth: 'gasp' } }, in2: { xp: 'happy', act: { mouth: 'gasp', lids: SHUT(-0.5) } }, tshoo: { xp: 'happy', act: { mouth: 'gasp', lids: TIGHT } }, sniff: { xp: 'happy', act: { mouth: 'wobble', lids: TIGHT } },
    daze: { xp: 'wow', gaze: [-0.7, -0.3], act: { mouth: 'wobble' } }, peek: { xp: 'wow', gaze: [0.7, -0.2], act: { mouth: 'part' } }, look: { xp: 'wow', gaze: [0.05, 0.95], act: { mouth: 'worry' } }, gasp: { xp: 'wow', gaze: [-0.3, 0.9], act: { mouth: 'gasp' } }, there: { xp: 'wow', gaze: [-0.95, 0.75], act: { mouth: 'oh' } },
    whoa: { xp: 'wow', gaze: [-0.4, -0.7], act: { mouth: 'gasp' } }, call: { xp: 'excited', gaze: [-0.9, 0.6], act: { mouth: 'cheer' } }, joy: { xp: 'excited', gaze: [0.1, 0.9], act: { mouth: 'cheer' } }, count: { xp: 'wow', gaze: [0.3, 0.9], act: { mouth: 'part' } }, sky: { xp: 'wow', gaze: [-0.3, -0.95], act: { mouth: 'part' } }, sky2: { xp: 'excited', gaze: [0.2, -0.95], act: { mouth: 'oh' } }, nose: { xp: 'wow', gaze: [0, 0.6], act: { mouth: 'flat' } },
    hold: { xp: 'happy', act: { mouth: 'puff', lids: TIGHT } }, phew: { xp: 'happy', act: { mouth: 'blow', lids: SHUT(1) } }, oof: { xp: 'excited', gaze: [-0.1, 0.9], act: { mouth: 'grin' } }, there2: { xp: 'excited', gaze: [-0.75, -0.8], act: { mouth: 'cheer' } }, laugh: { xp: 'happy', act: { mouth: 'cheer', lids: SHUT(1) } },
  },
  mood: [[0, 'warm'], [T.pop, 'joy'], [T.grow, 'warm'], [O, 'near'], [T.smell, 'bliss'], [T.tickle - 0.04, 'tickle'], [T.in1 - 0.02, 'in1'], [T.in2 + 0.02, 'in2'], [T.sneeze - 0.02, 'tshoo'], [T.off + 0.02, 'whoa'], [T.sit - 0.02, 'sniff'], [T.daze, 'daze'], [T.daze + 0.28, 'peek'], [T.look - 0.06, 'look'], [T.gasp - 0.04, 'gasp'], [T.gasp + 0.3, 'there'], [T.call - 0.04, 'call'], [T.shake - 0.04, 'joy'], [arrives(1) - 0.02, 'oof'], [T.shake + 1.0, 'there2'], [T.up + 0.1, 'sky2'], [T.count - 0.04, 'count'], [T.sky - 0.06, 'sky'], [T.nose, 'nose'], [T.hold - 0.02, 'hold'], [T.hop + 0.1, 'phew'], [T.laugh - 0.04, 'laugh'], [T.back, 'near']],
  hands: [[[0, 'fist']], [[0, 'fist'], [T.tickle, 'open'], [T.look, 'on'], [T.gasp, 'open'], [T.rise + 0.06, 'fist'], [T.up, 'open'], [T.count, 'point'], [T.sky, 'open'], [T.hold, 'flat'], [T.hop + 0.1, 'loose'], [T.laugh, 'fist']]],
  play({ t, C, beats: go }) {
    if (t < T.stop + 0.1) { const u = Math.min(1, t / T.stop); strides(t, C, 350 * (1 - u) ** 1.4, [[360, [0.02, 0.24, 210], [0.46, 0.68, 44], [0.9, 1.06, 0]], [290, [0.24, 0.46, 116], [0.68, 0.9, 0]]]); C.py -= 7 * Math.abs(Math.sin((t / 0.22) * Math.PI)) * (1 - u); }
    // (the breath held: it trembles more and more)
    const held = Math.max(0, Math.min(1, (t - T.in2 - 0.4) / 0.45)) * (t < T.sneeze ? 1 : 0) + Math.max(0, Math.min(1, (t - T.hold - 0.2) / 0.4)) * (t < T.hop ? 1 : 0), s = Math.sin(t * 2 * Math.PI * 13) * held; C.px += s * 1.5; C.hr += s * 1.2; C.w0 += s * 3; C.b1 += s * 1.5;
    const ha = go(T.laugh + 0.2, 3, 0.18); C.py += ha * 2.4; C.s0 -= ha * 3; C.s1 -= ha * 3; C.hh += ha * 2;
    // (each one that comes home is felt)
    for (let i = 0; i < 6; i++) { const q = spring(t - arrives(i), i === 1 ? 13 : 5); C.py += q; C.px += q * 0.3; }
  },
  own(q) {
    const { t, P, p, F, C } = q; p.sit = t > SITS[0] && t < SITS[1] ? 1 : 0; { const u = t - SITS[0], s = u > 0 ? Math.exp(-u * 11) * Math.sin(u * 26 - 0.9) * 0.24 : 0; const top = place(P.pelvis, F.pelvis, [F.pelvis[0], F.pelvis[1] - 18, 0])[1], y = F.ground - 4, high = Math.max(1 - s * 1.3, (y - top) / 70); P.pool = mat(grown(turned(0), 1 + s - Math.max(0, high - 1) * 0.3, high), [P.pelvis[9], y, 0]); }
    letGo(q); p.skirt = p.sit ? 2 : (C.dr ?? 0) > 0.5 ? 1 : 0; p.corner = p.skirt === 0 ? 1 : 0;
    const held = (x: number, most: number) => x / (1 + Math.abs(x) / most); flowers(q);
    // (however fast she goes, what hangs swings like weights on threads: never over its own top)
    p.drops = held(p.drops, 0.5); p.bells = held(p.bells, 1.1);
    // (down on her knee, the points of her sleeves and the end of her scarf lie on the floor)
    onFloor(q, 'bell0', 1, 12); onFloor(q, 'bell1', 1, 12); onFloor(q, 'veil', 1, 14);
    // ---- the lily grows out of her fist; its bells hang, each by its own thread
    const g = t < O ? soft((t - T.grow) / 0.16) * (1 + spring(t - T.grow - 0.1, 0.5)) : 1, k = Math.max(0.001, g), L = P.lily, a = Math.atan2(L[3], L[0]) / D;
    P.lily = Float64Array.from(L, (x, i) => (i < 9 ? x * k : x)); HUNG.forEach(([, , , s], j) => { P[`bl${j}`] = mat(grown(turned(a + near((p.bells / D) * (0.6 + 0.2 * ((j * 3) % 5)), 0) * 0.8), k, k), place(P.lily, F.rests.lily, F.rests[`bl${j}`])); void s; });
    const b = t < O ? Math.max(0, Math.min(1, (t - T.pop - 0.5) / 0.14)) : 1, B = P.bloom, bs = Math.max(0.001, b * (1 + (t < O ? spring(t - T.pop - 0.58, 0.5) : 0))); P.bloom = Float64Array.from(B, (x, i) => (i < 9 ? x * bs : x));
    // ---- gold dust from the bells to her nose, and what comes out of it
    const nose = place(P.head, F.head, [...F.inHead([0, 14, 58])[0].slice(0, 2), 0] as V3), bell = place(P.lily, F.rests.lily, [holdAt(F)[0] + 14, holdAt(F)[1] - 50, 0]), u = (t - T.smell - 0.4) / (T.tickle - T.smell - 0.38);
    p.pollen = u > 0 && u < 1.1 ? Math.min(1, u * 5) * Math.min(1, (1.1 - u) * 6) : 0; P.pollen = mat(grown(turned(u * 70), 1 - 0.45 * Math.max(0, u), 1 - 0.45 * Math.max(0, u)), [mix(bell[0], nose[0] - 4, soft(u)), mix(bell[1], nose[1], soft(u)) + Math.sin(u * 7) * 5, 0]);
    const w = (t - T.sneeze - 0.09) / 0.3; p.gust = w > 0 && w < 1 ? 0.92 * (1 - w * w) : 0; P.gust = mat(grown(turned(-34 + C.hr * 0.2), 0.45 + 0.8 * soft(w), 0.7 + 0.3 * w), [nose[0] - 26 - 60 * Math.max(0, w), nose[1] + 24 + 30 * Math.max(0, w), 0]);
  },
};

export const woman3: Costume = {
  id: 'kurdishDress3', who: { body: 1, skin: 2, hair: 0, beard: 0 }, stance: STANCE, heads: [0, 32], swaps: [16],
  chains: (F) => ({
    skirt: { on: 'pelvis', s: { pts: F.body([0, 118, 0], [0, 140, 0], [0, 162, 0], [0, 184, 0], [0, 207, 0]).map(flat), firm: [21, 13], keep: 0.34, most: 0.4, weight: 420, hangs: true, turn: 0.08 } },
    veil: { on: 'neck', s: { pts: veilLine(F), firm: [15, 9], keep: 0.62, most: 0.6, weight: 560, hangs: true, turn: 0.6 } }, bell0: bellChain(F, 0), bell1: bellChain(F, 1),
    bells: { on: 'lily', swing: 'bells', s: { pts: [-84, -66, -48].map((y): V3 => [holdAt(F)[0] + 4, holdAt(F)[1] + y, 0]), firm: [9, 7], keep: 0.22, most: 1.1, weight: 700, hangs: true } },
    drops: { on: 'head', swing: 'drops', s: { pts: F.inHead([0, -37, 60], [0, -27, 60], [0, -17, 60]).map(flat), firm: [10, 8], keep: 0.3, most: 0.8, weight: 700 } },
  }),
  own: (F) => ({
    crown: { on: 'head', at: F.inHead([0, -52, 0])[0] }, bloom: { on: 'head', at: F.inHead([30, -56, 56])[0] }, lily: { on: 'hand0', at: holdAt(F) }, grab: { on: 'hand1', at: [CORNER[0], CORNER[1], 0] },
    ...Object.fromEntries(HUNG.map(([x, y], j) => [`bl${j}`, { on: 'lily', at: [holdAt(F)[0] + x, holdAt(F)[1] + y, 0] as V3 }])), ...Object.fromEntries(FLOWERS.map(([x, y], i) => [`fly${i}`, { on: 'pelvis', at: [x, y, 0] as V3 }])), pool: { on: 'world', at: [0, 0, 0] }, pollen: { on: 'world', at: [0, 0, 0] }, gust: { on: 'world', at: [0, 0, 0] },
  }),
  body(f, F, k) {
    const v = F.view, W: [number, number, number] = [18, 17, 14], near = F.near, far = F.far;
    const skirtOn = (p: V3) => onSkirt(F, p);
    const side = (i: 0 | 1): 1 | -1 => { const [a, e, w] = F.arms[i]; return (e[0] - a[0]) * (w[1] - e[1]) - (e[1] - a[1]) * (w[0] - e[0]) > 0 ? 1 : -1; };
    const falls = [fall(k, 0, LONG[0], 8, -14.5), fall(k, 1, LONG[1], -14, 2)], cuff = (i: 0 | 1) => clothCuff(k, i, { tone: CREAM, trim: GOLD.c, w: [11.5, 12.8], long: 13 });
    const sleeve = (i: 0 | 1): Piece[] => [...inkArm(k, i, W, ROSE), k.arm(i, W, ROSE, { band: [2.6, 11] }), elbowFolds(k, i, 17, ROSE.ink!, side(i)), ...cuffLine(k, i, 13, ROSE)];
    // (the waistcoat's armhole over the sleeve's round top)
    const strap = (i: 0 | 1): Piece => { const d = i ? 1 : -1, ho = VESTX.patch(oval(94 * d, 88, 44, 29, 72), v), keep = VESTX.patch([[80 * d, 44], [30 * d, 44], [30 * d, 118], [80 * d, 118]], v), rim = VEST.line([...oval(94 * d, 88, 44, 29, 72), [94 * d + 44, 88]] as P2[], v); return { name: `strap${i}`, svg: keep && ho ? inside(keep, inside(`M-260,-260H260V360H-260Z${ho}`.replace('M-260', 'M-260'), '') + `<g>${vestCut(k, f, ho)}</g>`) + inside(VEST.outline(v, 52, 120), inside(keep, line(rim, INDIGO.ink!, 6.4) + line(rim, GOLD.c, 4))) : undefined, on: (p) => F.trunk(p[1]), deep: deepLathe(TOP, v), cell: 9, morph: [k.breath()] }; };
    const arm = (i: 0 | 1): Piece[] => [...(i ? [{ name: 'corner', svg: tuftArt(), on: 'grab', cell: 9, placed: true, when: { by: 'corner', is: 1 } } as Art] : [falls[i][0]]), ...k.hand(i, { k: 1.02, tone: SKIN, part: i ? undefined : 'back' }), ...(i ? [] : lily(F)), ...(i ? [] : k.hand(0, { k: 1.02, tone: SKIN, part: 'front' })), cuff(i), ...sleeve(i), strap(i), ...(i ? [] : [falls[i][1]])];
    return [
      ...k.floor({ rx: 92 }), k.hang('veil', scarfEnd(veilLine(F).map(([x, y]) => [x, y] as P2), [17, 20], CREAM, INDIGO.c, GOLD), { cell: 9, placed: true }),
      ...falls[1], shoe(k, far, INDIGO.c), ...trouser(k, far).map(stands), shoe(k, near, INDIGO.c), ...trouser(k, near).map(stands), ...[{ name: 'within', svg: within(), on: skirtOn, cell: 9, when: wide }, { name: 'petti', svg: petti(), on: (p: V3) => onDown(F, p), cell: 8, when: { by: 'sit', is: 0 } }, { name: 'skirt', svg: skirtArt(), on: skirtOn, cell: 7, when: wide }, { name: 'down', svg: downArt(), on: (p: V3) => onDown(F, p), cell: 9, when: { by: 'skirt', is: 1 } }].map((p) => p as Art), ...(k.still ? [] : [{ name: 'pool', svg: poolArt(), on: 'pool', cell: 12, placed: true, plain: true, when: { by: 'sit', is: 1 } } as Art]),
      ...FLOWERS.map(([x, y, r, kind, a, w], i): Art => ({ name: `fl${i}`, svg: `<g transform="translate(${x} ${y}) scale(${w} 1)">${blossom(r, kind, a)}</g>`, on: skirtOn, cell: 9, ...(k.still ? {} : { when: { by: `fs${i}`, is: 1 } }) })),
      ...(k.still ? [] : DOWN.map(([x, y, r, kind, a, w], i): Art => ({ name: `fd${i}`, svg: `<g transform="translate(${x} ${y}) scale(${w} 1)">${blossom(r, kind, a)}</g>`, on: (p) => onDown(F, p), cell: 9, when: { by: `fs${i}`, is: 3 } }))),
      { name: 'front', svg: front(k, f), on: (p) => F.trunk(p[1]), deep: deepLathe(TOP, v), cell: 8, morph: [k.breath()] }, { name: 'vest', svg: vest(k, f), on: (p) => F.trunk(p[1]), deep: deepLathe(TOP, v), cell: 8, morph: [k.breath()] },
      ...arm(far), { name: 'cowl', svg: cowl(v, f, k), on: (p) => { const u = soft((p[1] - 50) / 26); return [['neck', 1 - u], ['chest', u]]; }, deep: deepLathe(COWL, v), cell: 8 }, ...arm(near),
      HEAD,
      ...(k.still ? [] : [
        // (on their own: hers as well, but they go where they like)
        ...FLOWERS.map(([x, y, r, kind, a], i): Art => ({ name: `fly${i}`, svg: `<g transform="translate(${x} ${y})">${blossom(r, kind, a)}</g>`, on: `fly${i}`, cell: 40, placed: true, plain: true, when: { by: `fs${i}`, is: 2 } })),
        { name: 'pollen', svg: pollen(), on: 'pollen', cell: 40, placed: true, plain: true, fade: 'pollen' } as Art, { name: 'gust', svg: gust(), on: 'gust', cell: 40, placed: true, plain: true, fade: 'gust' } as Art,
      ]),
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
      { name: 'band', svg: band(v), deep: deepR, on: 'crown', cell: 12 }, { name: 'blooms', svg: bloomAt(74, -62, 16, 1, 0.4) + bloomAt(8, -62, 15, 1, 0.2) + bloomAt(40, -65, 22, 0, 0), deep: deepR, on: 'bloom', cell: 9 },
    ];
  },
  play: PLAY,
  film: { bg: 'BDE6DC', at: [4, -10], high: 586 },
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
const lily = (F: Frame): Piece[] => { const [x, y] = holdAt(F), at = (svg: string) => `<g transform="translate(${n(x)} ${n(y)})">${svg}</g>`, bells = (js: number[], back: boolean): Piece[] => js.map((j) => ({ name: `bl${j}`, svg: at(bellArt(HUNG[j], back)), on: `bl${j}`, cell: 40, placed: true })); return [{ name: 'lily', svg: at(lilyStem()), on: 'lily', cell: 40, placed: true }, ...bells([0, 1], true), { name: 'tuft0', svg: at(tuft()), on: 'lily', cell: 12, placed: true }, ...bells([2, 3, 4], false)]; };
/** The scarf's long end, out behind her on the wind. */
const veilLine = (F: Frame): V3[] => { const [x, y] = F.neck; return ([[8, -24], [42, -24], [74, -10], [94, 18], [101, 52], [100, 88]] as P2[]).map(([a, b]): V3 => [x + a, y + b, 0]); };
